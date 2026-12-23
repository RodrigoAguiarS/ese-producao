"""YouTube Data API v3 oficial. OAuth Desktop e protocolo resumable persistente.

Não executa produção nem fecha aprovações. Segredos e journal são cifrados com
Windows DPAPI (usuário atual); nenhum token/URL de sessão vai para o episódio.
"""
import argparse
import ctypes
from ctypes import wintypes
import datetime as dt
import json
import os
from pathlib import Path
import random
import re
import subprocess
import sys
import tempfile
import time
import unicodedata
from urllib.parse import urlparse

import canais
from cache import atomic_json, digest, digest_file, inside, read_json
from check_youtube import blocks
from pipeline import Pipeline, lock, now

ROOT = Path(__file__).resolve().parents[1]
if __name__ == '__main__':
    # Módulos auxiliares compartilham Client/UserError com a CLI executada como script.
    sys.modules['youtube_api'] = sys.modules[__name__]
API = 'https://www.googleapis.com/youtube/v3/'
UPLOAD = 'https://www.googleapis.com/upload/youtube/v3/videos'
SCOPES = ['https://www.googleapis.com/auth/youtube.force-ssl']
CHUNK = 8 * 1024 * 1024  # múltiplo de 256 KiB
PROCESSING_POLL, PROCESSING_LIMIT = 20, 30 * 60  # segundos; espera do processamento antes da capa
# Rótulos do Studio pt-BR. A disponibilidade continua sendo conferida na API.
CATEGORIES = {
    'Animais': '15', 'Automóveis': '2', 'Ciência e tecnologia': '28',
    'Comédia': '23', 'Educação': '27', 'Entretenimento': '24',
    'Esportes': '17', 'Filme e animação': '1', 'Instruções e estilo': '26',
    'Jogos': '20', 'Música': '10', 'Notícias e política': '25',
    'Pessoas e blogs': '22', 'Sem fins lucrativos e ativismo': '29',
    'Viagens e eventos': '19',
}


class UserError(ValueError):
    """Mensagem local controlada, permitida na saída (nunca exceção bruta de SDK)."""


def protect(raw, decrypt=False):
    if os.name != 'nt':
        raise UserError('Armazenamento seguro requer Windows DPAPI neste projeto.')

    class Blob(ctypes.Structure):
        _fields_ = [('size', wintypes.DWORD), ('data', ctypes.POINTER(ctypes.c_ubyte))]

    buf = (ctypes.c_ubyte * len(raw)).from_buffer_copy(raw)
    source, target = Blob(len(raw), buf), Blob()
    crypt = ctypes.WinDLL('crypt32', use_last_error=True)
    kernel = ctypes.WinDLL('kernel32', use_last_error=True)
    kernel.LocalFree.argtypes = [ctypes.c_void_p]
    kernel.LocalFree.restype = ctypes.c_void_p
    fn = crypt.CryptUnprotectData if decrypt else crypt.CryptProtectData
    fn.argtypes = [ctypes.POINTER(Blob), ctypes.c_void_p, ctypes.c_void_p,
                   ctypes.c_void_p, ctypes.c_void_p, wintypes.DWORD, ctypes.POINTER(Blob)]
    fn.restype = wintypes.BOOL
    if not fn(ctypes.byref(source), None, None, None, None, 1, ctypes.byref(target)):
        raise UserError('DPAPI falhou: use o mesmo usuário Windows que criou o cofre.')
    try:
        return ctypes.string_at(target.data, target.size)
    finally:
        kernel.LocalFree(target.data)


class Vault:
    def __init__(self, root):
        self.folder = root / '.youtube'
        self.folder.mkdir(exist_ok=True)

    def read(self, name, default=None):
        p = self.folder / (name + '.dpapi')
        return json.loads(protect(p.read_bytes(), True)) if p.exists() else default

    def write(self, name, value):
        raw = protect(json.dumps(value, ensure_ascii=False).encode('utf-8'))
        fd, tmp = tempfile.mkstemp(dir=self.folder, prefix=name, suffix='.tmp')
        try:
            with os.fdopen(fd, 'wb') as out:
                out.write(raw)
                out.flush()
                os.fsync(out.fileno())
            os.replace(tmp, self.folder / (name + '.dpapi'))
        finally:
            if os.path.exists(tmp):
                os.unlink(tmp)


def dependencies():
    try:
        from google.oauth2.credentials import Credentials
        from google_auth_oauthlib.flow import InstalledAppFlow
        from google.auth.transport.requests import AuthorizedSession, Request
        import requests
    except ImportError as exc:
        raise UserError('Instale requirements/youtube.txt em .venv-youtube; veja README.md.') from exc
    return Credentials, InstalledAppFlow, AuthorizedSession, Request, requests


class Client:
    scopes = SCOPES
    token_name = 'token'
    auth_command = 'youtube auth'
    require_saved_scopes = False

    def __init__(self, vault, auth=False, secrets=None):
        Credentials, Flow, Session, Request, requests = dependencies()
        self.vault, self.network_error = vault, requests.RequestException
        if auth:
            cfg = read_json(secrets)
            installed = cfg.get('installed', {})
            if (not installed.get('client_id') or not installed.get('client_secret')
                    or installed.get('auth_uri') != 'https://accounts.google.com/o/oauth2/auth'
                    or installed.get('token_uri') != 'https://oauth2.googleapis.com/token'):
                raise UserError('Credenciais devem ser OAuth Desktop App com endpoints oficiais Google.')
            flow = Flow.from_client_config(cfg, self.scopes, autogenerate_code_verifier=True)
            self.creds = flow.run_local_server(host='127.0.0.1', port=0, open_browser=True,
                                              access_type='offline', prompt='consent', timeout_seconds=300,
                                              authorization_prompt_message='Autorize o aplicativo no navegador.')
            if not self.creds.refresh_token:
                raise UserError('Google não forneceu refresh token; refaça ' + self.auth_command + '.')
        else:
            saved = vault.read(self.token_name)
            if not saved:
                raise UserError('Sem autenticação: execute ' + self.auth_command + '.')
            if self.require_saved_scopes and not set(self.scopes) <= set(saved.get('scopes', [])):
                raise UserError('Permissões de leitura incompletas; execute ' + self.auth_command + '.')
            self.creds = Credentials.from_authorized_user_info(saved, self.scopes)
        if self.require_saved_scopes:
            granted = self.creds.granted_scopes if self.creds.granted_scopes is not None else self.creds.scopes
            if not set(self.scopes) <= set(granted or []):
                raise UserError('Permissões de leitura não concedidas; execute ' + self.auth_command + '.')
        if not self.creds.valid:
            try:
                self.creds.refresh(Request())
            except Exception as exc:
                raise UserError('Não foi possível renovar OAuth. Confira rede, revogação e ' + self.auth_command + '.') from exc
        vault.write(self.token_name, json.loads(self.creds.to_json()))
        self.http = Session(self.creds)

    def request(self, method, url, **kwargs):
        # Nunca imprimir exceções requests: elas podem conter o URL secreto da sessão.
        try:
            return self.http.request(method, url, timeout=(15, 120), allow_redirects=False, **kwargs)
        finally:
            self.vault.write(self.token_name, json.loads(self.creds.to_json()))

    def get(self, resource, **params):
        response = self.request('GET', API + resource, params=params)
        require_ok(response, (200,))
        return response.json()

    def channel(self):
        items = self.get('channels', part='snippet', mine='true').get('items', [])
        if len(items) != 1:
            raise UserError('OAuth não identificou um único canal YouTube.')
        return {'id': items[0]['id'], 'title': items[0]['snippet']['title']}


def require_ok(response, codes):
    if response.status_code not in codes:
        reason = 'unknown'
        try:
            reason = response.json()['error']['errors'][0]['reason']
        except (ValueError, KeyError, IndexError, TypeError):
            pass
        reason = re.sub(r'[^a-zA-Z0-9_-]', '', str(reason))[:80]
        hints = {401: 'refaça youtube auth', 403: 'confira escopos, cota e permissões do projeto',
                 404: 'recurso não encontrado; confira o ID. Em upload, reconcilie no Studio antes de novo envio',
                 410: 'sessão expirada: reconciliar no Studio antes de novo envio',
                 429: 'limite temporário; retome mais tarde'}
        reason_hint = {'commentsDisabled': 'comentários desativados neste vídeo',
                       'commentNotFound': 'comentário removido, moderado ou ID incorreto',
                       'operationNotSupported': 'não é possível responder a este comentário'}
        raise UserError(f'YouTube HTTP {response.status_code} ({reason}); '
                         + reason_hint.get(reason, hints.get(response.status_code, 'confira parâmetros ou retome a sessão')))


def publish_time(value):
    try:
        parsed = dt.datetime.fromisoformat(value.replace('Z', '+00:00'))
        if parsed.tzinfo is None or parsed <= dt.datetime.now(dt.timezone.utc) + dt.timedelta(minutes=5):
            raise UserError()
    except ValueError as exc:
        raise UserError('--at exige ISO 8601 com fuso, pelo menos 5 minutos no futuro.') from exc
    return parsed.astimezone(dt.timezone.utc).isoformat().replace('+00:00', 'Z')


def category_id(value):
    if type(value) not in (str, int):
        raise UserError('Informe uma categoria pelo nome do Studio ou pelo ID.')
    name = ' '.join(str(value).strip().casefold().split())
    if name.isascii() and name.isdecimal() and int(name) > 0:
        return str(int(name))
    fold = lambda text: ''.join(c for c in unicodedata.normalize('NFKD', text.casefold())
                                if not unicodedata.combining(c))
    aliases = {fold(label): ident for label, ident in CATEGORIES.items()}
    aliases.update({'filmes e desenhos': '1', 'tutoriais e estilo': '26'})
    if fold(name) not in aliases:
        raise UserError('Categoria desconhecida: ' + str(value) + '. Use um nome listado no PROMPT-VIDEO.md ou um ID oficial.')
    return aliases[fold(name)]


def metadata(p, args):
    seo = blocks((p.episode / 'youtube.md').read_text(encoding='utf-8-sig'))
    config = p.manifest.get('youtube', {}).get('config', {})
    title, desc = seo.get('título', '').strip(), seo.get('descrição', '').strip()
    tags = [t.strip() for t in seo.get('tags', '').split(',') if t.strip()]
    category = category_id(args.category if args.category is not None else config.get('category', config.get('category_id')))
    kids = args.made_for_kids if args.made_for_kids is not None else config.get('made_for_kids')
    synthetic = args.synthetic_media if args.synthetic_media is not None else config.get('contains_synthetic_media')
    paid = args.paid_promotion if args.paid_promotion is not None else config.get('has_paid_product_placement')
    if paid is not None and type(paid) is not bool:
        raise UserError('Promoção paga deve ser booleana em youtube.config.has_paid_product_placement ou --paid-promotion yes|no.')
    if not title or title != p.manifest['title'].strip() or len(title) > 100 or '<' in title or '>' in title:
        raise UserError('Título SEO inválido ou diferente do manifesto.')
    if not desc or len(desc.encode('utf-8')) > 5000 or re.search('[<>]', desc):
        raise UserError('Descrição inválida (máximo 5000 bytes UTF-8).')
    if not tags or sum(len(t) + (2 if ' ' in t else 0) for t in tags) + len(tags) - 1 > 500:
        raise UserError('Tags inválidas: teto de 500 caracteres, incluindo vírgulas e aspas para espaços.')
    if not str(category).isdigit() or type(kids) is not bool or type(synthetic) is not bool:
        raise UserError('Defina --category ID, --made-for-kids yes|no e --synthetic-media yes|no '
                         '(ou youtube.config no manifesto). Não inferir decisões editoriais do texto livre.')
    status = {'privacyStatus': args.privacy, 'selfDeclaredMadeForKids': kids,
              'containsSyntheticMedia': synthetic}
    if args.command == 'schedule':
        status.update(privacyStatus='private', publishAt=publish_time(args.at))
    body = {'snippet': {'title': title, 'description': desc, 'tags': tags,
                        'categoryId': str(category), 'defaultLanguage': 'pt-BR'}, 'status': status}
    if paid is not None:
        body['paidProductPlacementDetails'] = {'hasPaidProductPlacement': paid}
    return body


def validate_video(p, video):
    if not inside(video, p.episode) or not video.is_file() or video.suffix.lower() != '.mp4':
        raise UserError('Vídeo deve ser um MP4 existente dentro do episódio.')
    for sid in ('audio-review', 'validate', 'deliver'):
        if sid not in p.by_id or p.inspect(sid)['status'] != 'passed':
            raise UserError('Envio bloqueado: aprovação/validação atual pendente: ' + sid)
    # Só enviar o master que passou pelos validadores existentes, nunca outro MP4 arbitrário.
    validated = p.files(p.by_id['validate']['inputs'])
    if validated.get(str(video.resolve())) != digest_file(video):
        raise UserError('O MP4 não está entre os insumos atuais da etapa validate.')
    ffmpeg = Path(p.env['ffmpeg'])
    ffprobe = str(ffmpeg.with_name('ffprobe.exe' if os.name == 'nt' else 'ffprobe')) if ffmpeg.parent != Path('.') else 'ffprobe'
    result = subprocess.run([ffprobe, '-v', 'error', '-show_streams', '-show_format', '-of', 'json', str(video)],
                            capture_output=True, timeout=60, check=False)
    if result.returncode:
        raise UserError('ffprobe reprovou o MP4; confira a validação técnica.')
    info = json.loads(result.stdout)
    types = {s.get('codec_type') for s in info.get('streams', [])}
    if not {'video', 'audio'} <= types or not float(info.get('format', {}).get('duration', 0)) > 0:
        raise UserError('MP4 sem vídeo, áudio ou duração válida.')


def confirm(plan, approval_note=None):
    public = plan['body']['status'].get('publishAt') or plan['body']['status']['privacyStatus'] == 'public'
    if not public:
        return None
    if approval_note is not None:
        if not isinstance(approval_note, str) or len(approval_note.strip()) < 12:
            raise UserError('Descreva a autorização explícita do usuário em ao menos 12 caracteres.')
        return {'at': now(), 'plan_sha256': digest(plan),
                'method': 'explicit-user-authorization', 'note': approval_note.strip()}
    phrase = 'PUBLICAR ' + plan['slug']
    if not sys.stdin.isatty():
        raise UserError('Publicação pública/agendada exige aprovação humana. Revise com --dry-run e registre a autorização recebida na conversa com --approval-note, ou confirme no terminal.')
    if input(f'Aprovação SOMENTE do usuário. Digite "{phrase}" para autorizar este plano: ').strip() != phrase:
        raise UserError('Publicação não aprovada.')
    return {'at': now(), 'plan_sha256': digest(plan), 'method': 'interactive-user-confirmation'}


def session_url(value):
    u = urlparse(value)
    if u.scheme != 'https' or u.hostname != 'www.googleapis.com' or u.port not in (None, 443) or u.username or u.fragment or not u.path.startswith('/upload/youtube/v3/videos'):
        raise UserError('API devolveu URL de sessão fora do endpoint oficial permitido.')
    return value


def transfer(client, record, save, video, sleep=time.sleep):
    """Sempre consultar o offset remoto na retomada; nunca reiniciar videos.insert."""
    size = video.stat().st_size
    if not record.get('session'):
        if record.get('phase'):
            raise UserError('Criação anterior incerta. Confira o Studio; não será criado outro vídeo automaticamente.')
        record['phase'] = 'initiating'
        save()
        parts = 'snippet,status'
        if 'paidProductPlacementDetails' in record['plan']['body']:
            parts += ',paidProductPlacementDetails'
        response = client.request('POST', UPLOAD, params={'uploadType': 'resumable', 'part': parts, 'notifySubscribers': 'false'},
                                  json=record['plan']['body'], headers={'X-Upload-Content-Length': str(size),
                                                                     'X-Upload-Content-Type': 'video/mp4'})
        require_ok(response, (200, 201))
        record.update(session=session_url(response.headers.get('Location', '')), phase='uploading')
        save()
    uri = session_url(record['session'])
    probe, offset, failures = True, 0, 0
    with video.open('rb') as stream:
        while True:
            headers = {'Content-Length': '0', 'Content-Range': f'bytes */{size}'}
            payload = b''
            if not probe:
                stream.seek(offset)
                payload = stream.read(CHUNK)
                headers = {'Content-Type': 'video/mp4', 'Content-Length': str(len(payload)),
                           'Content-Range': f'bytes {offset}-{offset + len(payload) - 1}/{size}'}
            try:
                response = None
                response = client.request('PUT', uri, data=payload, headers=headers)
                retry = response.status_code in (429, 500, 502, 503, 504)
            except client.network_error:
                retry = True
            if retry:
                failures += 1
                if failures > 5:
                    raise UserError('Falha de rede/servidor após 5 tentativas. Execute o mesmo comando para retomar.')
                delay = 2 ** failures + random.random()
                if response is not None and response.headers.get('Retry-After', '').isdigit():
                    delay = max(delay, int(response.headers['Retry-After']))
                sleep(min(delay, 32))
                probe = True
                continue
            require_ok(response, (200, 201, 308))
            if response.status_code in (200, 201):
                result = response.json()
                if not re.fullmatch(r'[A-Za-z0-9_-]{11}', result.get('id', '')):
                    raise UserError('Resposta final sem ID válido; manter sessão e reconciliar, sem reinserir.')
                record.update(phase='uploaded', result=result, completed_at=now())
                save()  # primeiro o journal: permite reparar o manifesto após interrupção
                print('Upload: 100% (recebido pelo YouTube; processamento pode continuar).')
                return result
            value = response.headers.get('Range', '')
            match = re.fullmatch(r'bytes=0-(\d+)', value) if value else None
            next_offset = int(match[1]) + 1 if match else 0
            if (value and not match) or not 0 <= next_offset <= size:
                raise UserError('Offset remoto inválido; sessão preservada.')
            if next_offset <= offset and (not probe or offset == size):
                failures += 1
                if failures > 5:
                    raise UserError('Upload sem progresso; sessão preservada para diagnóstico.')
                sleep(min(2 ** failures, 32))
            else:
                failures = 0
            offset = next_offset
            record['bytes_sent'] = offset
            save()
            print(f'Upload: {offset}/{size} bytes ({100 * offset / size:.1f}%)', flush=True)
            probe = offset == size


def persist_result(p, record, show=True):
    manifest = read_json(p.episode / 'episode.json')
    result = record['result']
    manifest.setdefault('youtube', {})['publication'] = {
        'video_id': result['id'], 'url': 'https://www.youtube.com/watch?v=' + result['id'],
        'uploaded_at': record['completed_at'], 'mp4_sha256': record['plan']['mp4_sha256'],
        'requested_status': record['plan']['body']['status'], 'remote_status': result.get('status', {}),
        'channel': record['plan']['channel'], 'approval': record.get('approval'),
        'plan_sha256': digest(record['plan']), 'updates': record.get('updates', []),
        'inputs': {**record['plan']['inputs'], **{a['file']: a['sha256'] for a in record.get('assets', {}).values()}},
        'tools': record['plan']['tools'], 'asset_tools': record.get('asset_tools', {}),
        'assets': record.get('assets', {})}
    if 'paidProductPlacementDetails' in record['plan']['body'] or 'paidProductPlacementDetails' in result:
        manifest['youtube']['publication'].update(
            requested_paid_product_placement_details=record['plan']['body'].get('paidProductPlacementDetails'),
            remote_paid_product_placement_details=result.get('paidProductPlacementDetails'))
    atomic_json(p.episode / 'episode.json', manifest)
    if show:
        print(json.dumps(manifest['youtube']['publication'], ensure_ascii=False, indent=2))


def asset_plan(p, validated=None):
    """Somente arquivos que passaram pela validação existente; sem regenerar mídia."""
    if validated is None:
        validated = p.files(p.by_id['validate']['inputs'])
    result = {}
    for kind, name, limit in (('captions', p.episode.name + '.srt', 20 * 1024 * 1024),
                              ('thumbnail', 'thumbnail.jpg', 50 * 1024 * 1024)):
        path = (p.episode / name).resolve()
        if not inside(path, p.episode) or not path.is_file() or not 0 < path.stat().st_size <= limit:
            raise UserError('Material ausente ou tamanho inválido: ' + name)
        sha = digest_file(path)
        if validated.get(str(path)) != sha:
            raise UserError('Material não está nos insumos atuais de validate: ' + name)
        raw = path.read_bytes()
        if kind == 'captions':
            text = raw.decode('utf-8-sig')
            cues = re.findall(r'^\d+\s*\n(\d{2}:\d{2}:\d{2},\d{3}) --> (\d{2}:\d{2}:\d{2},\d{3})\s*\n(.+?)(?=\n\s*\n|\Z)',
                              text.replace('\r\n', '\n'), re.M | re.S)
            if not cues or any(start >= end or not caption.strip() for start, end, caption in cues):
                raise UserError('SRT sem cues temporizados válidos: ' + name)
        elif not raw.startswith(b'\xff\xd8\xff') or not raw.endswith(b'\xff\xd9'):
            raise UserError('Thumbnail deve ser JPEG válido, já aprovado pela pipeline.')
        result[kind] = {'file': name, 'sha256': sha, 'size': len(raw)}
    return result


def approved_at_upload(p, video, publication, blocked):
    """Retomada de SRT/capa quando a validação deixou de valer (o próprio registro do envio grava episode.json).

    Só aceita MP4, SRT e capa byte a byte iguais aos aprovados no envio; nada é reaprovado.
    """
    if not inside(video, p.episode) or not video.is_file() or digest_file(video) != publication.get('mp4_sha256'):
        raise blocked
    approved = {str((p.episode / name).resolve()): sha for name, sha in (publication.get('inputs') or {}).items()}
    try:
        return asset_plan(p, approved)
    except UserError:
        raise blocked from None


def wait_processing(client, video_id, sleep=None):
    """A capa só é aceita depois que o YouTube termina de processar o vídeo."""
    waited = 0
    while True:
        videos = client.get('videos', part='processingDetails,status', id=video_id).get('items', [])
        state = videos[0].get('processingDetails', {}).get('processingStatus') if videos else None
        if state == 'succeeded':
            return
        if (not videos or state in ('failed', 'terminated')
                or videos[0].get('status', {}).get('uploadStatus') in ('failed', 'rejected', 'deleted')):
            raise UserError('O YouTube não concluiu o processamento do vídeo. Capa pendente; confira no Studio.')
        if waited >= PROCESSING_LIMIT:
            raise UserError(f'O YouTube ainda está processando o vídeo após {PROCESSING_LIMIT // 60} minutos. '
                            'Capa pendente; repita youtube assets mais tarde.')
        print(f'thumbnail: aguardando o YouTube processar o vídeo ({waited // 60} min)...', flush=True)
        (sleep or time.sleep)(PROCESSING_POLL)
        waited += PROCESSING_POLL


def sync_assets(client, p, record, assets, save):
    """Retoma por hash; resposta de caption perdida é reconciliada por nome determinístico."""
    video_id = record['result']['id']
    state = record.setdefault('assets', {})
    record['asset_tools'] = {'tools/youtube_api.py': digest_file(Path(__file__))}
    for kind in ('captions', 'thumbnail'):
        spec = assets[kind]
        prior = state.get(kind, {})
        if prior.get('sha256') == spec['sha256'] and prior.get('state') == 'sent':
            print(kind + ': já enviado (mesmo SHA-256).')
            continue
        path = p.episode / spec['file']
        if digest_file(path) != spec['sha256']:
            raise UserError('Material mudou depois da validação: ' + spec['file'])
        if prior.get('sha256') and prior['sha256'] != spec['sha256']:
            raise UserError('Material difere do envio anterior; revisar a substituição antes de enviar: ' + spec['file'])
        if kind == 'captions':
            name = 'Português (Brasil) — E SE ' + spec['sha256']
            tracks = client.get('captions', part='snippet', videoId=video_id).get('items', [])
            found = [t for t in tracks if t.get('snippet', {}).get('name') == name
                     and t['snippet'].get('language') == 'pt-BR']
            if len(found) > 1:
                raise UserError('Mais de uma faixa correspondente; reconciliar no Studio.')
            if found:
                if found[0]['snippet'].get('status') == 'failed':
                    raise UserError('YouTube recusou o processamento da legenda; confira a faixa no Studio.')
                state[kind] = {**spec, 'state': 'sent', 'id': found[0]['id'], 'at': now(),
                               'remote_status': found[0]['snippet'].get('status')}
                save()
                continue
            if prior.get('state') == 'sending':
                raise UserError('Envio da legenda ficou incerto e a faixa ainda não apareceu. Consulte novamente depois; não será inserida outra faixa automaticamente.')
            boundary = 'ese_' + os.urandom(16).hex()
            metadata = {'snippet': {'videoId': video_id, 'language': 'pt-BR', 'name': name, 'isDraft': False}}
            payload = (f'--{boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'.encode()
                       + json.dumps(metadata, ensure_ascii=False).encode('utf-8')
                       + f'\r\n--{boundary}\r\nContent-Type: application/octet-stream\r\n\r\n'.encode()
                       + path.read_bytes() + f'\r\n--{boundary}--\r\n'.encode())
            state[kind] = {**spec, 'state': 'sending'}
            save()
            response = client.request('POST', 'https://www.googleapis.com/upload/youtube/v3/captions',
                                      params={'uploadType': 'multipart', 'part': 'snippet'}, data=payload,
                                      headers={'Content-Type': 'multipart/related; boundary=' + boundary})
            if 400 <= response.status_code < 500 and response.status_code not in (408, 409):
                state[kind]['state'] = 'failed'
                save()
            require_ok(response, (200, 201))
            result = response.json()
            if not result.get('id'):
                raise UserError('Resposta de legenda sem ID; mantenha o journal para reconciliação.')
            state[kind].update(state='sent', id=result['id'], at=now(),
                               remote_status=result.get('snippet', {}).get('status'))
            if state[kind]['remote_status'] == 'failed':
                state[kind]['state'] = 'failed'
                save()
                raise UserError('YouTube recusou o processamento da legenda; confira a faixa no Studio.')
        else:
            wait_processing(client, video_id)
            state[kind] = {**spec, 'state': 'sending'}
            save()
            response = client.request('POST', 'https://www.googleapis.com/upload/youtube/v3/thumbnails/set',
                                      params={'uploadType': 'media', 'videoId': video_id}, data=path.read_bytes(),
                                      headers={'Content-Type': 'image/jpeg'})
            require_ok(response, (200,))
            if not response.json().get('items'):
                raise UserError('YouTube não confirmou a thumbnail; repita youtube assets.')
            state[kind].update(state='sent', at=now(), response=response.json())
        save()
        print(kind + ': recebido pelo YouTube.')


def assets_command(root, args):
    p = Pipeline(root, args.episode)
    with lock(p.episode):
        p = Pipeline(root, args.episode)
        publication = p.manifest.get('youtube', {}).get('publication', {})
        if not publication.get('video_id'):
            raise UserError('Episódio não possui upload registrado; envie o vídeo primeiro.')
        video = p.episode / (p.episode.name + '.mp4')
        # O caminho do master pode ter sido explicitamente selecionado no upload.
        for name, sha in publication.get('inputs', {}).items():
            if name.lower().endswith('.mp4') and sha == publication.get('mp4_sha256'):
                video = p.episode / name
        blocked = None
        try:
            validate_video(p, video)
            assets = asset_plan(p)
        except UserError as exc:
            blocked = exc
            assets = approved_at_upload(p, video, publication, blocked)
            print('Validação mudou depois do envio; conferidos os mesmos arquivos aprovados no envio.', file=sys.stderr)
        print(json.dumps({'video_id': publication['video_id'], 'assets': assets}, ensure_ascii=False, indent=2))
        if args.dry_run:
            return 0
        vault = Vault(root)
        with lock(vault.folder):
            client = Client(vault)
            channel = client.channel()
            key = digest({'channel': channel['id'], 'mp4': publication['mp4_sha256']})
            journal = vault.read('uploads', {})
            record = journal.get(key)
            if not record or record['slug'] != p.episode_id or record.get('result', {}).get('id') != publication['video_id']:
                raise UserError('Canal, manifesto e journal não correspondem; nenhum material enviado.')
            sent = record.get('plan', {}).get('assets', {})
            if blocked and any(sent.get(kind, {}).get('sha256') != spec['sha256'] for kind, spec in assets.items()):
                raise blocked
            try:
                sync_assets(client, p, record, assets, lambda: vault.write('uploads', journal))
            finally:
                persist_result(p, record)
    return 0


def update_existing(client, record, plan, save, approval_note=None):
    """Reutiliza o ID: altera status e, quando explícita, promoção paga."""
    if record['plan']['body']['snippet'] != plan['body']['snippet']:
        raise UserError('Metadados SEO mudaram; atualização de status exige o mesmo conteúdo já enviado.')
    video_id = record['result']['id']
    items = client.get('videos', part='status,snippet,paidProductPlacementDetails', id=video_id).get('items', [])
    if len(items) != 1 or items[0]['snippet']['channelId'] != plan['channel']['id']:
        raise UserError('Vídeo não encontrado no canal autenticado.')
    current = items[0]['status']
    if plan['body']['status'].get('publishAt') and current.get('privacyStatus') != 'private':
        raise UserError('Agendamento exige vídeo privado e nunca publicado; a API verifica o histórico.')
    approval = confirm(plan, approval_note) if approval_note is not None else confirm(plan)
    status = {k: current[k] for k in ('license', 'embeddable', 'publicStatsViewable') if k in current}
    status.update(plan['body']['status'])
    attempt = {'at': now(), 'status': plan['body']['status'], 'approval': approval, 'state': 'pending'}
    body = {'id': video_id, 'status': status}
    parts = 'status'
    if 'paidProductPlacementDetails' in plan['body']:
        body['paidProductPlacementDetails'] = plan['body']['paidProductPlacementDetails']
        attempt['paidProductPlacementDetails'] = body['paidProductPlacementDetails']
        parts += ',paidProductPlacementDetails'
    record.setdefault('updates', []).append(attempt)
    save()
    response = client.request('PUT', API + 'videos', params={'part': parts}, json=body)
    require_ok(response, (200,))
    result = response.json()
    if result.get('id') != video_id:
        raise UserError('Resposta de atualização inesperada; conferir youtube status --remote.')
    if 'paidProductPlacementDetails' not in body:
        known = items[0].get('paidProductPlacementDetails', record['result'].get('paidProductPlacementDetails'))
        if known is not None:
            result.setdefault('paidProductPlacementDetails', known)
    record.update(result=result, plan=plan, approval=approval)
    attempt['state'] = 'confirmed'
    save()


def yesno(value):
    if value not in ('yes', 'no'):
        raise argparse.ArgumentTypeError('use yes ou no')
    return value == 'yes'


def parser():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--root', type=Path, default=ROOT)
    commands = cli.add_subparsers(dest='command', required=True)
    auth = commands.add_parser('auth', help='OAuth Desktop no navegador; só usuário autoriza')
    auth.add_argument('--client-secrets', type=Path)
    status = commands.add_parser('status', help='estado local; --remote consulta API e renova token')
    status.add_argument('episode', nargs='?')
    status.add_argument('--remote', action='store_true')
    assets = commands.add_parser('assets', help='enviar/retomar SRT e thumbnail do vídeo já registrado, sem reenviar MP4')
    assets.add_argument('episode')
    assets.add_argument('--dry-run', action='store_true')
    from youtube_comments import add_parser as comments_parser
    comments_parser(commands)
    from youtube_videos import add_parser as videos_parser
    videos_parser(commands)
    from youtube_analytics import add_parser as analytics_parser
    analytics_parser(commands)
    for name in ('upload', 'schedule'):
        cmd = commands.add_parser(name)
        cmd.add_argument('episode')
        cmd.add_argument('--video', type=Path, help='MP4 relativo ao episódio (padrão: <slug>.mp4)')
        cmd.add_argument('--category', help='nome em português da categoria (entre aspas) ou ID oficial')
        cmd.add_argument('--made-for-kids', choices=[True, False], type=yesno, metavar='yes|no')
        cmd.add_argument('--synthetic-media', choices=[True, False], type=yesno, metavar='yes|no')
        cmd.add_argument('--paid-promotion', choices=[True, False], type=yesno, metavar='yes|no',
                         help='declarar presença/ausência de promoção paga; ausente preserva o valor remoto')
        cmd.add_argument('--privacy', choices=['private', 'unlisted', 'public'], default='private')
        cmd.add_argument('--dry-run', action='store_true', help='validação e plano local, sem OAuth ou envio')
        cmd.add_argument('--approval-note', help='registrar autorização explícita do usuário já recebida na conversa para este plano')
        cmd.add_argument('--update-existing', action='store_true', help='alterar status/promoção paga do ID já enviado, sem novo upload')
        if name == 'schedule':
            cmd.add_argument('--at', required=True, help='ISO 8601 com fuso; ficará privado até esta data')
    return cli


def main(argv=None):
    channel, argv = canais.pop_channel(sys.argv[1:] if argv is None else argv)
    args = parser().parse_args(argv)
    root = canais.select(args.root, channel)
    if args.command == 'analytics':
        from youtube_analytics import run
        return run(root, args)
    if args.command == 'videos':
        from youtube_videos import run
        return run(root, args)
    if args.command == 'comments':
        from youtube_comments import run
        return run(root, args)
    if args.command == 'assets':
        return assets_command(root, args)
    if args.command == 'status':
        folder = root / '.youtube'
        out = {'authenticated': (folder / 'token.dpapi').exists(), 'storage': 'Windows DPAPI'}
        if args.episode:
            p = Pipeline(root, args.episode)
            out['publication'] = p.manifest.get('youtube', {}).get('publication')
        if folder.exists():
            vault = Vault(root)
            with lock(folder):
                journal = vault.read('uploads', {})
                out['uploads'] = [{k: r.get(k) for k in ('slug', 'phase', 'bytes_sent', 'completed_at')}
                                  for r in journal.values() if not args.episode or r['slug'] == p.episode_id]
                if args.remote:
                    client = Client(vault)
                    out['channel'] = client.channel()
                    if out.get('publication'):
                        out['remote'] = client.get('videos', part='status,processingDetails,paidProductPlacementDetails', id=out['publication']['video_id'])
                        if out['publication'].get('assets', {}).get('captions'):
                            out['captions'] = client.get('captions', part='snippet', videoId=out['publication']['video_id'])
        elif args.remote:
            raise UserError('Sem autenticação: execute youtube auth.')
        print(json.dumps(out, ensure_ascii=False, indent=2))
        return 0
    if args.command == 'auth':
        vault = Vault(root)
        secrets = args.client_secrets or root / 'client_secrets.json'
        if not args.client_secrets and not secrets.exists():
            secrets = root / 'client_secrets.json.json'
        with lock(vault.folder):
            client = Client(vault, auth=True, secrets=secrets)
            print(json.dumps({'authenticated': True, 'channel': client.channel()}, ensure_ascii=False))
        return 0
    p = Pipeline(root, args.episode)
    with lock(p.episode):
        p = Pipeline(root, args.episode)
        video = (p.episode / (args.video or (p.episode.name + '.mp4'))).resolve()
        validate_video(p, video)
        body = metadata(p, args)
        assets = asset_plan(p)
        plan = {'slug': p.episode_id, 'mp4_sha256': digest_file(video), 'size': video.stat().st_size,
                'operation': 'update-status' if args.update_existing else 'upload',
                'body': body, 'inputs': {str(video.relative_to(p.episode)): digest_file(video),
                                       'youtube.md': digest_file(p.episode / 'youtube.md')},
                'tools': {f'tools/{name}': digest_file(canais.engine_root(root) / 'tools' / name)
                          for name in ('youtube_api.py', 'youtube_comments.py', 'youtube_videos.py', 'pipeline.py', 'cache.py', 'check_youtube.py')}}
        plan['tools']['requirements/youtube.txt'] = digest_file(canais.engine_root(root) / 'requirements/youtube.txt')
        plan['assets'] = assets
        plan['inputs'].update({spec['file']: spec['sha256'] for spec in assets.values()})
        print(json.dumps(plan, ensure_ascii=False, indent=2))
        if args.dry_run:
            return 0
        vault = Vault(root)
        with lock(vault.folder):
            client = Client(vault)
            plan['channel'] = client.channel()
            print('Canal de destino: ' + plan['channel']['title'] + ' (' + plan['channel']['id'] + ')')
            journal = vault.read('uploads', {})
            key = digest({'channel': plan['channel']['id'], 'mp4': plan['mp4_sha256']})
            record = journal.get(key)
            if record and record.get('result'):
                if record['slug'] != p.episode_id:
                    raise UserError('Este MP4 já foi enviado por outro episódio. Nenhuma duplicata criada.')
                if args.update_existing:
                    update_existing(client, record, plan, lambda: vault.write('uploads', journal), approval_note=args.approval_note)
                elif record['plan']['body'] != plan['body']:
                    raise UserError('Vídeo já enviado. Para alterar privacidade/agendamento/promoção paga, use --update-existing; nenhum novo upload foi feito.')
                try:
                    sync_assets(client, p, record, assets, lambda: vault.write('uploads', journal))
                finally:
                    persist_result(p, record)
                return 0
            if args.update_existing:
                raise UserError('--update-existing exige envio concluído no journal local; não cria vídeos.')
            if p.manifest.get('youtube', {}).get('publication'):
                raise UserError('Episódio já tem vídeo registrado; não será duplicado ou substituído automaticamente.')
            if record:
                if record['plan'] != plan:
                    raise UserError('Plano difere da sessão pendente. Retome com os mesmos arquivos e opções.')
                # Aprovação pública é renovada em cada execução que possa concluir um envio.
                record['approval'] = confirm(plan, args.approval_note)
            else:
                if any(r['slug'] == p.episode_id for r in journal.values()):
                    raise UserError('Episódio já tem tentativa registrada; reconciliar antes de outro envio.')
                categories = client.get('videoCategories', part='snippet', regionCode='BR').get('items', [])
                if not any(c['id'] == body['snippet']['categoryId'] and c['snippet'].get('assignable') for c in categories):
                    raise UserError('Categoria inválida ou indisponível para envio no Brasil.')
                record = {'slug': p.episode_id, 'plan': plan, 'approval': confirm(plan, args.approval_note)}
                journal[key] = record
            save = lambda: vault.write('uploads', journal)
            save()
            transfer(client, record, save, video)
            persist_result(p, record, show=False)  # o ID fica registrado mesmo se a espera pela capa for interrompida
            try:
                sync_assets(client, p, record, assets, save)
            finally:
                persist_result(p, record)
    return 0


if __name__ == '__main__':
    try:
        sys.exit(main())
    except (ValueError, OSError, KeyError, subprocess.TimeoutExpired) as exc:
        # Apenas mensagens controladas; erros de OAuth/rede não expõem tokens nem sessões.
        if isinstance(exc, UserError):
            print('ERRO: ' + str(exc), file=sys.stderr)
        else:
            print('ERRO local: ' + type(exc).__name__ + '; confira arquivos/configuração.', file=sys.stderr)
        sys.exit(1)
    except KeyboardInterrupt:
        print('Interrompido. Journal preservado; repetir o mesmo comando retoma sem reinserir.', file=sys.stderr)
        sys.exit(130)
    except Exception:
        print('ERRO OAuth/rede/API. Sessão preservada; consulte youtube status. Não refaça o envio com outro episódio.', file=sys.stderr)
        sys.exit(1)

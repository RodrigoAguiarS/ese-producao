"""Inventário oficial do canal e conciliação local de Momentos Históricos.

Nunca publica vídeos nem renova aprovações. Shorts são apenas candidatos.
Catálogo só recebe PUBLICADO com estado público remoto e prova local existente.
"""
import datetime as dt
import hashlib
import json
import math
import os
from pathlib import Path
import re
import tempfile
import unicodedata

from cache import atomic_json, digest_file, inside, read_json
from catalogo import catalog_spec, format_row, id_pattern, momentos_path, momentos_proof, momentos_read
from youtube_api import Client, UserError, Vault, lock, now
from youtube_comments import positive, video_id


def add_parser(commands):
    cmd = commands.add_parser('videos', help='listar uploads/Shorts prováveis e conciliar o catálogo do canal')
    actions = cmd.add_subparsers(dest='videos_action', required=True)
    listing = actions.add_parser('list', help='inventário do canal autenticado, sem alterar vídeos ou catálogo')
    listing.add_argument('--all', action='store_true', help='percorrer toda a playlist de uploads')
    listing.add_argument('--limit', type=positive, default=100, help='máximo de uploads examinados (padrão 100)')
    listing.add_argument('--shorts', action='store_true', help='apenas candidatos a Shorts; estimativa por formato/duração')
    sync = actions.add_parser('sync-momentos', help='comparar catálogo com todos os uploads; só grava com --apply')
    mode = sync.add_mutually_exclusive_group()
    mode.add_argument('--dry-run', action='store_true', help='apresentar plano sem editar o catálogo (padrão)')
    mode.add_argument('--apply', action='store_true', help='registrar URLs públicas e status comprovados no catálogo local')
    sync.add_argument('--link', action='append', default=[], metavar='ID_DO_CATALOGO=ID_OU_URL',
                      help='associação explícita para título diferente/ambiguidade; pode repetir')
    legacy = actions.add_parser('receive-legacy', help='registrar recebimento de legado explicitamente confirmado pelo usuário')
    legacy.add_argument('catalog_id', help='ID do catálogo (MH-XXX, FIN-XXX) já vinculado ao episódio')
    legacy.add_argument('--video', type=Path, required=True, help='MP4 local, relativo à raiz do produtor')
    legacy.add_argument('--url', required=True, help='URL pública ou ID do vídeo já publicado')
    legacy.add_argument('--note', required=True, help='registrar a confirmação de recebimento realmente dada pelo usuário')


def seconds(value):
    if not isinstance(value, str):
        return None
    match = re.fullmatch(r'P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?)?', value)
    if not match or not any(match.groups()):
        return None
    result = sum(float(n or 0) * scale for n, scale in zip(match.groups(), (86400, 3600, 60, 1)))
    return result if math.isfinite(result) else None


def shorts_estimate(video):
    duration = seconds(video.get('contentDetails', {}).get('duration'))
    streams = video.get('fileDetails', {}).get('videoStreams', [])
    result = {'classification': 'unknown', 'confirmed_by_youtube': False,
              'duration_seconds': duration, 'reason': 'Formato ou duração indisponível na API.'}
    if duration is not None and duration > 180:
        return {**result, 'classification': 'not_candidate', 'reason': 'Duração acima de 180 segundos.'}
    if len(streams) != 1:
        return result
    stream = streams[0]
    width, height = stream.get('widthPixels'), stream.get('heightPixels')
    if type(width) is not int or type(height) is not int or width <= 0 or height <= 0:
        return result
    rotation = stream.get('rotation', 'none')
    if rotation not in ('none', 'upsideDown', 'clockwise', 'counterClockwise'):
        return result
    ratio = stream.get('aspectRatio', width / height)
    if type(ratio) not in (int, float) or not math.isfinite(ratio) or ratio <= 0:
        return result
    if rotation in ('clockwise', 'counterClockwise'):
        width, height, ratio = height, width, 1 / ratio
    result.update(display_width=width, display_height=height)
    if ratio > 1:
        return {**result, 'classification': 'not_candidate', 'reason': 'Formato horizontal.'}
    if duration is not None and 0 < duration <= 180:
        return {**result, 'classification': 'candidate',
                'reason': 'Quadrado/vertical até 180 s; estimativa, não confirma classificação no Shorts nem exceções históricas/de canais musicais.'}
    return result


def inventory(client, limit=100, shorts=False):
    channels = client.get('channels', part='snippet,contentDetails', mine='true').get('items', [])
    if len(channels) != 1:
        raise UserError('Não foi possível identificar um único canal autenticado.')
    source = channels[0]
    channel = {'id': source['id'], 'title': source['snippet']['title']}
    playlist = source.get('contentDetails', {}).get('relatedPlaylists', {}).get('uploads')
    if not playlist:
        raise UserError('Canal sem playlist de uploads identificada pela API.')
    rows, seen_ids, tokens, token, scanned = [], set(), set(), None, 0
    while True:
        params = {'part': 'snippet,contentDetails', 'playlistId': playlist,
                  'maxResults': min(50, limit - scanned) if limit else 50}
        if token:
            params['pageToken'] = token
        page = client.get('playlistItems', **params)
        entries = page.get('items', [])
        ids = []
        metadata = {}
        for item in entries:
            ident = item.get('contentDetails', {}).get('videoId') or item.get('snippet', {}).get('resourceId', {}).get('videoId')
            scanned += 1
            if not ident or not re.fullmatch(r'[A-Za-z0-9_-]{11}', ident):
                raise UserError('Playlist retornou item sem ID válido; inventário não será considerado completo.')
            if ident not in seen_ids:
                ids.append(ident)
                metadata[ident] = item
                seen_ids.add(ident)
        for start in range(0, len(ids), 50):
            batch = ids[start:start + 50]
            data = client.get('videos', part='snippet,contentDetails,status,fileDetails,processingDetails,statistics',
                              id=','.join(batch))
            videos = {v['id']: v for v in data.get('items', [])}
            if not set(videos) <= set(batch):
                raise UserError('API retornou vídeos fora do lote solicitado.')
            for ident in batch:
                item, remote = metadata[ident], videos.get(ident)
                row = {'video_id': ident, 'url': 'https://www.youtube.com/watch?v=' + ident,
                       'title': item.get('snippet', {}).get('title'), 'availability': 'unavailable',
                       'privacy': None, 'shorts': {'classification': 'unknown', 'confirmed_by_youtube': False}}
                if remote is not None:
                    snippet, status = remote.get('snippet', {}), remote.get('status', {})
                    if snippet.get('channelId') != channel['id']:
                        raise UserError('Um vídeo do inventário não pertence ao canal autenticado.')
                    row.update(title=snippet.get('title'), availability='available',
                               channel_id=snippet['channelId'], published_at=snippet.get('publishedAt'),
                               broadcast_status=snippet.get('liveBroadcastContent'),
                               privacy=status.get('privacyStatus'), publish_at=status.get('publishAt'),
                               upload_status=status.get('uploadStatus'),
                               processing_status=remote.get('processingDetails', {}).get('processingStatus'),
                               duration=remote.get('contentDetails', {}).get('duration'),
                               shorts=shorts_estimate(remote))
                    contagem = remote.get('statistics', {}).get('viewCount')
                    if str(contagem).isdigit():
                        row['views'] = int(contagem)
                rows.append(row)
        token = page.get('nextPageToken')
        if not token or (limit and scanned >= limit):
            break
        if token in tokens:
            raise UserError('Paginação de uploads repetida; inventário incompleto.')
        tokens.add(token)
    return {'channel': channel, 'fetched_at': now(), 'scanned': scanned, 'partial': bool(token),
            'next_page_token': token, 'unavailable_count': sum(r['availability'] != 'available' for r in rows),
            'shorts_unknown_count': sum(r['shorts']['classification'] == 'unknown' for r in rows),
            'shorts_filter_is_estimate': shorts,
            'videos': [r for r in rows if not shorts or r['shorts']['classification'] == 'candidate']}


def title_key(text):
    return ' '.join(unicodedata.normalize('NFC', text or '').casefold().split())


def explicit_links(root, values):
    links = {}
    for value in values:
        key, sep, reference = value.partition('=')
        if not sep or not re.fullmatch(id_pattern(root), key) or key in links:
            raise UserError('--link deve ser ID_DO_CATALOGO=ID_OU_URL (por exemplo MH-001=...), sem repetir o ID.')
        if not reference.startswith(('https://', 'http://')) and not re.fullmatch(r'[A-Za-z0-9_-]{11}', reference):
            raise UserError('--link exige ID de vídeo ou URL oficial explícita.')
        links[key] = video_id(root, reference)
    return links


def sent_and_ready(video):
    """Enviado ao canal: público já publicado ou privado com publicação agendada futura, processado."""
    if (video.get('availability') != 'available'
            or video.get('upload_status') != 'processed'
            or video.get('processing_status') not in (None, 'succeeded')
            or video.get('broadcast_status') in ('live', 'upcoming')):
        return False
    scheduled = video.get('publish_at')
    if not scheduled:
        return video.get('privacy') == 'public'
    try:
        when = dt.datetime.fromisoformat(scheduled.replace('Z', '+00:00'))
    except ValueError:
        return False
    if when.tzinfo is None:
        return False
    future = when > dt.datetime.now(dt.timezone.utc)
    if video.get('privacy') == 'private':
        return future
    return video.get('privacy') == 'public' and not future


def catalog_plan(root, listing, links=None):
    if listing.get('partial') or listing.get('shorts_filter_is_estimate'):
        raise UserError('Conciliação exige inventário completo, sem filtro estimado de Shorts.')
    links = links or {}
    catalog_sha = digest_file(root / catalog_spec(root)['arquivo'])
    _, rows = momentos_read(root)
    if set(links) - {r['ID'] for r in rows}:
        raise UserError('--link menciona um ID inexistente no catálogo.')
    remote = {v['video_id']: v for v in listing['videos']}
    entries, claimed = [], {}
    for row in rows:
        entry = {'id': row['ID'], 'catalog_title': row['Título'], 'current_status': row['Status'],
                 'state': 'unmatched', 'reason': 'Nenhuma correspondência exata e única.'}
        manifest = {}
        if row['Manifesto'] != '—':
            path = momentos_path(root, row['Manifesto'])
            if path.is_file():
                entry['manifest_sha256'] = digest_file(path)
                manifest = read_json(path)
                if digest_file(path) != entry['manifest_sha256']:
                    raise UserError('Manifesto mudou durante a consulta; refaça o plano.')
        known_id = manifest.get('youtube', {}).get('publication', {}).get('video_id')
        existing_id = None
        if row['Publicação'] != '—':
            try:
                existing_id = video_id(root, row['Publicação'])
                claimed.setdefault(existing_id, []).append(row['ID'])
            except UserError:
                entry.update(state='blocked', reason='URL existente não é um vídeo YouTube reconhecido; preservar e conciliar manualmente.')
        chosen = links.get(row['ID']) or existing_id or known_id
        source = 'explicit_link' if row['ID'] in links else 'catalog_url' if existing_id else 'manifest_video_id' if known_id else None
        names = {title_key(row['Título']), title_key(manifest.get('title'))} - {''}
        matches = [v for v in listing['videos'] if title_key(v.get('title')) in names]
        if not chosen and entry['state'] != 'blocked':
            if len(matches) == 1:
                chosen, source = matches[0]['video_id'], 'exact_unique_title'
            elif len(matches) > 1:
                entry.update(state='ambiguous', reason='Mais de um upload com o mesmo título; use --link após conferir.',
                             candidates=[{'video_id': v['video_id'], 'url': v['url'], 'privacy': v['privacy']} for v in matches])
        if chosen:
            entry.update(video_id=chosen, source=source)
            if any(ident and ident != chosen for ident in (known_id, existing_id)):
                entry.update(state='blocked', reason='Associação conflita com ID/URL já registrado; preservar histórico.')
            elif entry['state'] != 'blocked':
                video = remote.get(chosen)
                if not video or not sent_and_ready(video):
                    entry.update(state='blocked', reason='Vídeo não confirmado como público ou agendado/processado; privado sem agendamento, não listado ou indisponível não será marcado PUBLICADO.',
                                 remote_privacy=video.get('privacy') if video else None)
                elif row['Status'] not in ('PRODUZIDO', 'PUBLICADO') or row['Manifesto'] == '—':
                    entry.update(state='blocked', reason='Entrega/vínculo local ainda não comprovado no catálogo; conferir momentos status/sync.')
                else:
                    episode = momentos_path(root, row['Manifesto']).parent
                    proof = momentos_proof(root, row, episode)
                    recorded_sha = manifest.get('youtube', {}).get('publication', {}).get('mp4_sha256')
                    if (not proof or row['Evidência'] != proof[1]
                            or row['Vídeo'] != proof[0].relative_to(root).as_posix()
                            or (recorded_sha and recorded_sha != digest_file(proof[0]))):
                        entry.update(state='blocked', reason='Evidências locais de entrega/mídia não conferem; nenhuma aprovação será renovada.')
                    else:
                        url = row['Publicação'] if existing_id else video['url']
                        entry.update(state='unchanged' if row['Status'] == 'PUBLICADO' and row['Publicação'] == url else 'ready',
                                     reason='Canal confirmado pela API (público ou agendado); entrega local comprovada.',
                                     url=url, remote_title=video['title'], local_evidence=proof[1])
        entries.append(entry)
    chosen_by_id = {}
    for entry in entries:
        if entry.get('video_id'):
            chosen_by_id.setdefault(entry['video_id'], []).append(entry['id'])
    for entry in entries:
        ident = entry.get('video_id')
        if ident and len(set(chosen_by_id.get(ident, []) + claimed.get(ident, []))) > 1:
            entry.update(state='blocked', reason='Mesmo upload associado a mais de uma pauta; conciliar sem duplicar URLs.')
    if digest_file(root / catalog_spec(root)['arquivo']) != catalog_sha:
        raise UserError('Catálogo mudou durante a consulta; refaça o plano.')
    return {'channel': listing['channel'], 'checked_at': listing['fetched_at'],
            'catalog_sha256': catalog_sha,
            'counts': {s: sum(e['state'] == s for e in entries) for s in ('ready', 'unchanged', 'ambiguous', 'blocked', 'unmatched')},
            'entries': entries, 'applied': []}


def revalidate_public(client, plan):
    selected = [e for e in plan['entries'] if e['state'] == 'ready']
    for start in range(0, len(selected), 50):
        batch = selected[start:start + 50]
        data = client.get('videos', part='snippet,status,processingDetails', id=','.join(e['video_id'] for e in batch))
        remote = {v['id']: v for v in data.get('items', [])}
        for entry in batch:
            video = remote.get(entry['video_id'], {})
            snippet, status = video.get('snippet', {}), video.get('status', {})
            current = {'availability': 'available' if video else 'unavailable', 'privacy': status.get('privacyStatus'),
                       'upload_status': status.get('uploadStatus'), 'publish_at': status.get('publishAt'),
                       'broadcast_status': snippet.get('liveBroadcastContent'),
                       'processing_status': video.get('processingDetails', {}).get('processingStatus')}
            if (snippet.get('channelId') != plan['channel']['id'] or not sent_and_ready(current)
                    or (entry['source'] == 'exact_unique_title' and title_key(snippet.get('title')) != title_key(entry['remote_title']))):
                raise UserError('Estado remoto mudou antes da gravação; refaça a conciliação: ' + entry['id'])
    plan['verified_for_apply_at'] = now()


def apply_catalog(root, plan, vault):
    selected = {e['id']: e for e in plan['entries'] if e['state'] == 'ready'}
    if not selected:
        return plan
    path = root / catalog_spec(root)['arquivo']
    with lock(root):
        raw = path.read_bytes()
        if hashlib.sha256(raw).hexdigest() != plan['catalog_sha256']:
            raise UserError('Catálogo mudou durante a consulta; refaça o plano antes de gravar.')
        _, rows = momentos_read(root)
        by_id = {r['ID']: r for r in rows}
        for key, entry in selected.items():
            row = by_id[key]
            if digest_file(momentos_path(root, row['Manifesto'])) != entry['manifest_sha256']:
                raise UserError('Manifesto mudou durante a conciliação; nenhuma linha foi gravada: ' + key)
            proof = momentos_proof(root, row, momentos_path(root, row['Manifesto']).parent)
            if not proof or proof[1] != entry['local_evidence']:
                raise UserError('Entrega local mudou durante a conciliação; nenhuma linha foi gravada: ' + key)
            row.update(Status='PUBLICADO', **{'Publicação': entry['url']})
        def replace(match):
            key = match.group(1)
            return format_row(root, by_id[key]) if key in selected else match.group(0)
        text = re.sub(r'^\| (' + id_pattern(root) + r') \|[^\r\n]*', replace, raw.decode('utf-8'), flags=re.M)
        updated = text.encode('utf-8')
        audit = vault.read('momentos-sync', {'history': []})
        record = {'at': now(), 'state': 'pending', 'channel': plan['channel'],
                  'remote_checked_at': plan.get('verified_for_apply_at', plan['checked_at']),
                  'before_sha256': plan['catalog_sha256'], 'after_sha256': hashlib.sha256(updated).hexdigest(),
                  'catalog_before': raw.decode('utf-8'), 'links': list(selected.values()),
                  'tools': {'tools/' + name: digest_file(Path(__file__).with_name(name))
                            for name in ('youtube_videos.py', 'youtube_api.py', 'youtube_comments.py',
                                         'catalogo.py', 'cache.py', 'pipeline.py', 'episodios.py', 'ambiente.py')}}
        audit['history'].append(record)
        vault.write('momentos-sync', audit)
        fd, tmp = tempfile.mkstemp(prefix=Path(catalog_spec(root)['arquivo']).stem + '.', suffix='.tmp', dir=root)
        try:
            with os.fdopen(fd, 'wb') as out:
                out.write(updated)
                out.flush()
                os.fsync(out.fileno())
            os.replace(tmp, path)
        finally:
            if os.path.exists(tmp):
                os.unlink(tmp)
        record['state'] = 'applied'
        vault.write('momentos-sync', audit)
        plan['applied'] = sorted(selected)
    return plan


def receive_legacy(root, args, client, vault):
    """Registra o pedido explícito; mantém estados/revisões antigas sem alterações."""
    if not args.note.strip() or not re.fullmatch(id_pattern(root), args.catalog_id):
        raise UserError('Informe o ID do catálogo (por exemplo MH-XXX) e a confirmação de recebimento do usuário em --note.')
    ident = explicit_links(root, [args.catalog_id + '=' + args.url])[args.catalog_id]
    channel = client.channel()
    data = client.get('videos', part='snippet,status,processingDetails', id=ident).get('items', [])
    if len(data) != 1:
        raise UserError('Vídeo legado não encontrado na API.')
    remote, status = data[0], data[0].get('status', {})
    candidate = {'availability': 'available', 'privacy': status.get('privacyStatus'),
                 'upload_status': status.get('uploadStatus'), 'publish_at': status.get('publishAt'),
                 'broadcast_status': remote.get('snippet', {}).get('liveBroadcastContent'),
                 'processing_status': remote.get('processingDetails', {}).get('processingStatus')}
    if remote.get('id') != ident or remote.get('snippet', {}).get('channelId') != channel['id'] or not sent_and_ready(candidate):
        raise UserError('Recebimento exige vídeo público/processado do canal autenticado.')
    url = 'https://www.youtube.com/watch?v=' + ident
    path = root / catalog_spec(root)['arquivo']
    with lock(root):
        raw = path.read_bytes()
        _, rows = momentos_read(root)
        row = next((r for r in rows if r['ID'] == args.catalog_id), None)
        if not row or row['Manifesto'] == '—' or not momentos_path(root, row['Manifesto']).is_file():
            raise UserError('Pauta precisa ter manifesto local já vinculado.')
        episode = momentos_path(root, row['Manifesto']).parent
        video = (root / args.video).resolve()
        if not inside(video, episode) or not video.is_file() or video.suffix.lower() != '.mp4' or video.stat().st_size == 0:
            raise UserError('Informe o MP4 local existente dentro do episódio vinculado.')
        if row['Publicação'] not in ('—', url):
            raise UserError('URL existente diferente; não sobrescrever o histórico.')
        if row['Evidência'].startswith(('pipeline:', 'histórico:')):
            raise UserError('Entrega já possui evidência técnica registrada; use sync-momentos para preservá-la.')
        sha = digest_file(video)
        receipt = {'schema_version': 1, 'kind': 'recebimento-legado-confirmado-pelo-usuario',
            'catalog_id': row['ID'], 'manifest': row['Manifesto'], 'video': video.relative_to(root).as_posix(),
            'video_sha256': sha, 'video_size': video.stat().st_size,
            'authorization': {'explicit_user_confirmation': True, 'note': args.note.strip(), 'recorded_at': now()},
            'publication': {'video_id': ident, 'url': url, 'channel_id': channel['id'], 'privacy': 'public',
                            'upload_status': 'processed', 'checked_at': now()},
            'pipeline_approvals_created': False, 'media_playback_performed': False, 'audio_audition_performed': False}
        receipt_file = root / 'historico/recebimentos-legados' / (row['ID'] + '.json')
        if receipt_file.exists():
            existing = read_json(receipt_file)
            if any(existing.get(k) != receipt[k] for k in ('kind', 'catalog_id', 'manifest', 'video', 'video_sha256', 'video_size')) or existing.get('publication', {}).get('url') != url:
                raise UserError('Recibo legado existente difere; preservar e conciliar manualmente.')
            receipt = existing
        else:
            atomic_json(receipt_file, receipt)
        evidence = 'recebido-legado:' + digest_file(receipt_file)
        entry = {'id': row['ID'], 'state': 'ready', 'source': 'explicit_user_legacy_receipt',
                 'video_id': ident, 'url': url, 'remote_title': remote['snippet']['title'], 'local_evidence': evidence}
        audit = vault.read('momentos-sync', {'history': []})
        record = {'at': now(), 'state': 'pending', 'channel': channel, 'before_sha256': hashlib.sha256(raw).hexdigest(),
                  'catalog_before': raw.decode('utf-8'), 'links': [entry],
                  'receipt': receipt_file.relative_to(root).as_posix(), 'authorization': receipt['authorization']}
        row.update(Status='PUBLICADO', **{'Vídeo': receipt['video'], 'Publicação': url, 'Evidência': evidence})
        from catalogo import momentos_legacy_receipt
        if not momentos_legacy_receipt(root, row, episode):
            raise UserError('Recibo legado não passou pela conferência de integridade; catálogo preservado.')
        text = re.sub(r'^\| ' + row['ID'] + r' \|[^\r\n]*', lambda m: format_row(root, row), raw.decode('utf-8'), flags=re.M)
        updated = text.encode('utf-8')
        if updated != raw:
            record['after_sha256'] = hashlib.sha256(updated).hexdigest()
            audit['history'].append(record)
            vault.write('momentos-sync', audit)
            fd, tmp = tempfile.mkstemp(prefix=Path(catalog_spec(root)['arquivo']).stem + '.', suffix='.tmp', dir=root)
            try:
                with os.fdopen(fd, 'wb') as out:
                    out.write(updated)
                    out.flush()
                    os.fsync(out.fileno())
                os.replace(tmp, path)
            finally:
                if os.path.exists(tmp):
                    os.unlink(tmp)
            record['state'] = 'applied'
            vault.write('momentos-sync', audit)
        return {'id': row['ID'], 'status': row['Status'], 'receipt_type': 'recebido-legado',
                'video': receipt['video'], 'url': url, 'evidence': evidence, 'pipeline_approvals_created': False}


def run(root, args):
    vault = Vault(root)
    with lock(vault.folder):
        client = Client(vault)
        if args.videos_action == 'receive-legacy':
            result = receive_legacy(root, args, client, vault)
        elif args.videos_action == 'list':
            result = inventory(client, 0 if args.all else args.limit, args.shorts)
        else:
            links = explicit_links(root, args.link)
            listing = inventory(client, 0)
            result = catalog_plan(root, listing, links)
            if args.apply:
                blocked = [e['id'] for e in result['entries'] if e['id'] in links and e['state'] not in ('ready', 'unchanged')]
                if blocked:
                    print(json.dumps(result, ensure_ascii=False, indent=2))
                    raise UserError('Associação explícita bloqueada; nenhuma alteração aplicada: ' + ', '.join(blocked))
                revalidate_public(client, result)
                result = apply_catalog(root, result, vault)
        print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0

"""Analytics oficial, somente leitura; relatórios em desempenho/, fora da produção.

OAuth de leitura em cofre separado. Não usa chave de API, publica vídeos,
executa etapas de produção ou altera manifestos/aprovações.
"""
import csv
import datetime as dt
import io
import json
import math
from pathlib import Path
import re

import episodios
from cache import atomic_json, digest_file, inside, read_json
from youtube_api import Client, UserError, Vault, lock, now, require_ok
from youtube_comments import video_id
from youtube_videos import seconds

API = 'https://youtubeanalytics.googleapis.com/v2/reports'
SCOPES = ['https://www.googleapis.com/auth/yt-analytics.readonly',
          'https://www.googleapis.com/auth/youtube.readonly']
FORTALEZA = dt.timezone(dt.timedelta(hours=-3))


class AnalyticsClient(Client):
    scopes = SCOPES
    token_name = 'analytics-token'
    auth_command = 'youtube analytics auth'
    require_saved_scopes = True

    def report(self, params):
        response = self.request('GET', API, params=params)
        if response.status_code != 200:
            try:
                error = response.json().get('error', {})
                reasons = {item.get('reason', '') for item in error.get('errors', [])}
                reasons.update(item.get('reason', '') for item in error.get('details', []))
            except (ValueError, AttributeError, TypeError):
                reasons = set()
            if reasons & {'accessNotConfigured', 'SERVICE_DISABLED', 'serviceDisabled'}:
                raise UserError('YouTube Analytics API desativada no projeto OAuth. Habilite-a no Google Cloud e repita a consulta.')
            if reasons & {'insufficientPermissions', 'ACCESS_TOKEN_SCOPE_INSUFFICIENT'} or response.status_code == 401:
                raise UserError('Analytics sem autorização de leitura. Execute youtube analytics auth com a conta proprietária do canal.')
            require_ok(response, (200,))
        return response.json()


def add_parser(commands):
    cmd = commands.add_parser('analytics', help='consultar retenção pela YouTube Analytics API, sem alterar a produção')
    actions = cmd.add_subparsers(dest='analytics_action', required=True)
    auth = actions.add_parser('auth', help='autorizar leitura no navegador, com token separado do envio')
    auth.add_argument('--client-secrets', type=Path)
    status = actions.add_parser('status', help='estado local; --remote confere canal e acesso à Analytics API')
    status.add_argument('--remote', action='store_true')
    retention = actions.add_parser('retencao', help='baixar curva e métricas de um vídeo para desempenho/<slug>/')
    retention.add_argument('episode')
    retention.add_argument('--video', help='ID/URL explícito; necessário se o episódio ainda não tem vínculo de publicação')
    retention.add_argument('--inicio', help='AAAA-MM-DD; padrão: 28 dias terminando em --fim')
    retention.add_argument('--fim', help='AAAA-MM-DD; padrão: ontem no horário de Fortaleza')
    retention.add_argument('--dry-run', action='store_true', help='plano local, sem rede, OAuth ou gravação')
    retention.add_argument('--sobrescrever', action='store_true', help='substituir relatórios existentes do mesmo período')


def today():
    return dt.datetime.now(FORTALEZA).date()


def period(start=None, end=None):
    def parse(value):
        if not re.fullmatch(r'\d{4}-\d{2}-\d{2}', value):
            raise UserError('Datas devem estar em AAAA-MM-DD.')
        try:
            return dt.date.fromisoformat(value)
        except ValueError as exc:
            raise UserError('Data inválida; use AAAA-MM-DD.') from exc
    finish = parse(end) if end else today() - dt.timedelta(days=1)
    begin = parse(start) if start else finish - dt.timedelta(days=27)
    if begin < dt.date(2008, 7, 1) or begin > finish or finish > today():
        raise UserError('Período inválido: início desde 2008-07-01, não posterior ao fim; fim não pode ser futuro.')
    return begin.isoformat(), finish.isoformat()


def local_plan(root, args):
    episode = episodios.resolve(root, args.episode)
    manifest = read_json(episode / 'episode.json')
    ident = episodios.episode_id(root, episode)
    recorded = manifest.get('youtube', {}).get('publication', {}).get('video_id')
    from catalogo import catalog_spec
    if not recorded and (root / catalog_spec(root)['arquivo']).is_file():
        from catalogo import momentos_read
        _, rows = momentos_read(root)
        links = [row['Publicação'] for row in rows
                 if (root / row['Manifesto']).resolve() == (episode / 'episode.json').resolve()
                 and row['Publicação'] != '—']
        if len(links) == 1:
            recorded = video_id(root, links[0])
    chosen = video_id(root, args.video) if args.video else recorded
    if not chosen or not re.fullmatch(r'[A-Za-z0-9_-]{11}', chosen):
        raise UserError('Episódio sem vídeo associado. Informe --video ID_OU_URL; nenhum vínculo será alterado.')
    if recorded and args.video and chosen != recorded:
        raise UserError('--video conflita com a publicação registrada no episódio/catálogo.')
    start, end = period(args.inicio, args.fim)
    folder = (root / 'desempenho' / ident).resolve()
    if not inside(folder, root / 'desempenho') or not inside(folder, root):
        raise UserError('Pasta de relatório fora de desempenho/.')
    name = f'analytics-{start}_{end}'
    files = {ext: folder / (name + '.' + ext) for ext in ('json', 'csv', 'md')}
    if any(path.exists() for path in files.values()) and not args.sobrescrever:
        raise UserError('Já existe relatório desse período. Use --sobrescrever para substituí-lo.')
    params = {'ids': 'channel==MINE', 'startDate': start, 'endDate': end,
              'filters': 'video==' + chosen}
    return episode, files, {'slug': ident, 'video_id': chosen, 'inicio': start, 'fim': end,
                            'report': {**params, 'dimensions': 'elapsedVideoTimeRatio',
                                       'metrics': 'audienceWatchRatio', 'sort': 'elapsedVideoTimeRatio'},
                            'summary': {**params, 'metrics': 'views,engagedViews,averageViewDuration,averageViewPercentage,subscribersGained,subscribersLost'},
                            'outputs': {ext: path.relative_to(root).as_posix() for ext, path in files.items()},
                            'api': API, 'scopes': SCOPES, 'date_basis': 'America/Los_Angeles (dias dos relatórios YouTube)'}


def table(data, required):
    headers = [c.get('name') for c in data.get('columnHeaders', [])]
    rows = data.get('rows', [])
    if not isinstance(rows, list) or len(headers) != len(set(headers)):
        raise UserError('Tabela Analytics inválida.')
    if rows and not set(required) <= set(headers):
        raise UserError('Resposta Analytics sem as colunas esperadas.')
    parsed = []
    for row in rows:
        if not isinstance(row, list) or len(row) != len(headers):
            raise UserError('Linha Analytics inválida.')
        values = dict(zip(headers, row))
        for field in required:
            value = values[field]
            if type(value) not in (int, float) or not math.isfinite(value) or value < 0:
                raise UserError('Métrica Analytics inválida: ' + field)
        parsed.append(values)
    return parsed


def retention_points(data):
    rows = table(data, ('elapsedVideoTimeRatio', 'audienceWatchRatio'))
    points, seen = [], set()
    for row in rows:
        x, y = row['elapsedVideoTimeRatio'], row['audienceWatchRatio']
        if not 0 < x <= 1 or x in seen:
            raise UserError('Posição de retenção inválida ou duplicada.')
        seen.add(x)
        points.append((x * 100, y * 100))
    return sorted(points)


def download(client, root, episode, plan):
    channel = client.channel()
    videos = client.get('videos', part='snippet,contentDetails', id=plan['video_id']).get('items', [])
    if len(videos) != 1 or videos[0].get('snippet', {}).get('channelId') != channel['id']:
        raise UserError('Vídeo indisponível ou não pertence ao canal autenticado para Analytics.')
    video = videos[0]
    raw = client.report(plan['report'])
    points = retention_points(raw)
    summary_raw = client.report(plan['summary'])
    metrics = table(summary_raw, plan['summary']['metrics'].split(','))
    if len(metrics) > 1:
        raise UserError('Resumo Analytics retornou mais de uma linha sem dimensão.')
    notes = ['Período solicitado em dias do YouTube (fuso do Pacífico); dados recentes podem estar incompletos.',
             'Visualizações do período contextualizam a curva; não são uma contagem exata da amostra de retenção.']
    duration = seconds(video.get('contentDetails', {}).get('duration'))
    timeline = episode / 'timeline.json'
    if timeline.is_file() and duration is not None:
        local_duration = read_json(timeline).get('duration')
        if type(local_duration) in (int, float) and abs(duration - local_duration) > 2:
            notes.append('A duração remota difere da timeline local em mais de 2 s; confira a versão antes de correlacionar as falas.')
    if not points:
        notes.append('Sem dados de retenção disponíveis para este vídeo/período. Isso não significa retenção zero; dados novos costumam levar 1–2 dias e dependem de disponibilidade/amostra.')
    if any(y > 200 for _, y in points):
        notes.append('Há trechos acima de 200% por repetição de visualização; o adaptador yt.ps1 retencao atual recusa esses valores. Dados originais preservados.')
    return {'source': 'YouTube Analytics API v2', 'fetched_at': now(), 'channel': channel,
            'video': {'id': plan['video_id'], 'title': video['snippet']['title'], 'duration_seconds': duration},
            'plan': plan, 'status': 'available' if points else 'no-data', 'points_count': len(points),
            'metrics': metrics[0] if metrics else None, 'limitations': notes,
            'raw_retention': raw, 'raw_summary': summary_raw,
            'tools': {'tools/youtube_analytics.py': digest_file(Path(__file__)),
                      'tools/youtube_api.py': digest_file(Path(__file__).with_name('youtube_api.py'))}}


def save_report(files, payload, overwrite):
    points = retention_points(payload['raw_retention'])
    buffer = io.StringIO(newline='')
    writer = csv.writer(buffer, lineterminator='\n')
    writer.writerow(('posicao_pct', 'retencao_pct'))
    writer.writerows((format(x, '.12g'), format(y, '.12g')) for x, y in points)
    plan = payload['plan']
    lines = [f'# Retenção — {plan["slug"]}', '',
             f'Fonte: YouTube Analytics API v2. Vídeo: https://www.youtube.com/watch?v={plan["video_id"]}',
             f'Período solicitado: {plan["inicio"]} a {plan["fim"]} (dias do YouTube, fuso do Pacífico).',
             f'Estado: {payload["status"]}; pontos recebidos: {len(points)}.', '', '## Métricas do período', '']
    labels = {'views': 'Visualizações', 'engagedViews': 'Visualizações engajadas',
              'averageViewDuration': 'Duração média assistida (s)', 'averageViewPercentage': 'Porcentagem média assistida (%)',
              'subscribersGained': 'Inscritos ganhos', 'subscribersLost': 'Inscritos perdidos'}
    if payload['metrics']:
        lines.extend(f'- {labels[k]}: {payload["metrics"][k]}' for k in labels)
    else:
        lines.append('Sem resumo disponível; valores não foram preenchidos com zero.')
    lines += ['', '## Limites', ''] + ['- ' + text for text in payload['limitations']]
    if points:
        csv_path = str(files['csv']).replace('"', '')
        views = payload['metrics'].get('views') if payload['metrics'] else None
        sample = f' --visualizacoes {int(views)}' if type(views) in (int, float) else ''
        lines += ['', '## Análise com a skill existente', '', '```powershell',
                  f'.\\yt.ps1 retencao {plan["slug"]} "{csv_path}" --eixo porcentagem --data {today().isoformat()}{sample}', '```',
                  '', 'O CSV usa posições e retenção em porcentagem, sem interpolar pontos nem limitar repetições.']
    folder = files['json'].parent
    folder.mkdir(parents=True, exist_ok=True)
    with lock(folder):
        if any(not inside(path, folder) for path in files.values()):
            raise UserError('Arquivo de relatório aponta para fora da pasta de destino.')
        if any(path.exists() for path in files.values()) and not overwrite:
            raise UserError('Já existe relatório desse período; nada foi sobrescrito.')
        atomic_json(files['json'], payload)
        files['csv'].write_text(buffer.getvalue(), encoding='utf-8', newline='')
        files['md'].write_text('\n'.join(lines) + '\n', encoding='utf-8')


def run(root, args):
    action = args.analytics_action
    if action == 'status' and not args.remote:
        print(json.dumps({'authenticated': (root / '.youtube/analytics-token.dpapi').is_file(),
                          'storage': 'Windows DPAPI', 'scopes': SCOPES}, ensure_ascii=False, indent=2))
        return 0
    if action == 'retencao':
        episode, files, plan = local_plan(root, args)
        if args.dry_run:
            print(json.dumps(plan, ensure_ascii=False, indent=2))
            return 0
    vault = Vault(root)
    with lock(vault.folder):
        if action == 'auth':
            secrets = args.client_secrets or root / 'client_secrets.json'
            if not args.client_secrets and not secrets.exists():
                secrets = root / 'client_secrets.json.json'
            try:
                client = AnalyticsClient(vault, auth=True, secrets=secrets)
            except UserError:
                raise
            except Exception as exc:
                raise UserError('Autorização Analytics não concluída (cancelamento, expiração ou falha no Google). '
                                'Execute youtube analytics auth para tentar novamente; o login de envio foi preservado.') from exc
            print(json.dumps({'authenticated': True, 'channel': client.channel(), 'scopes': SCOPES}, ensure_ascii=False, indent=2))
            return 0
        client = AnalyticsClient(vault)
        if action == 'status':
            start, end = period()
            client.report({'ids': 'channel==MINE', 'startDate': start, 'endDate': end, 'metrics': 'views'})
            print(json.dumps({'authenticated': True, 'channel': client.channel(), 'analytics_api': 'available'}, ensure_ascii=False, indent=2))
            return 0
        payload = download(client, root, episode, plan)
    save_report(files, payload, args.sobrescrever)
    print(json.dumps({'status': payload['status'], 'video_id': plan['video_id'], 'points': payload['points_count'],
                      'metrics': payload['metrics'], 'files': plan['outputs'], 'limitations': payload['limitations']}, ensure_ascii=False, indent=2))
    return 0

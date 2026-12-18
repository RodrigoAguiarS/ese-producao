"""Pesquisa anônima em listagens públicas; recomenda pautas sem executar produção.

Lê apenas a primeira página de resultados e a aba pública de vídeos dos canais.
Não usa cookies, OAuth, endpoints internos, downloads de mídia ou paginação oculta.
"""
import concurrent.futures
from datetime import datetime, timezone
import hashlib
from http.client import HTTPException
import json
import math
from pathlib import Path
import re
import socket
from statistics import median
import subprocess
import sys
import tempfile
import unicodedata
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode, urlparse
from urllib.request import HTTPRedirectHandler, Request, build_opener
import uuid

import episodios
from catalogo import catalog_spec, momentos_read

MAX_PAGE = 8_000_000
VIDEO_ID = re.compile(r'^[A-Za-z0-9_-]{11}$')
CHANNEL_ID = re.compile(r'^UC[A-Za-z0-9_-]{22}$')
INITIAL_DATA = re.compile(r'(?:var\s+ytInitialData|window\["ytInitialData"\]|ytInitialData)\s*=\s*')
STOP = set('a o as os de da do das dos em no na nos nas e se seu sua um uma para por com '
           'programa evento nascimento historia primeiro primeira voo irmaos'.split())


class ResearchError(ValueError):
    """Erro controlado de pesquisa pública, sem revelar respostas brutas."""


def words(text):
    text = unicodedata.normalize('NFKD', text.lower())
    text = ''.join(c for c in text if not unicodedata.combining(c))
    return re.findall(r'[a-z0-9]+', text)


def related(event, title):
    """Correspondência conservadora e auditável; não é validação histórica."""
    entity = re.split(r'\s+[eE]\s+|\(', event)[0]
    anchors = [w for w in words(entity) if w not in STOP and not re.fullmatch(r'\d{4}', w)]
    have = set(words(title))
    # Números de missão/voo diferenciam acontecimentos; anos não são obrigatórios no título.
    if not anchors or any(w.isdigit() and w not in have for w in anchors):
        return False
    names = [w for w in anchors if not w.isdigit()]
    return bool(names) and sum(w in have for w in names) >= math.ceil(len(names) * .7)


def text_of(value):
    if not isinstance(value, dict):
        return ''
    return value.get('simpleText') or value.get('content') or ''.join(r.get('text', '') for r in value.get('runs', []))


def walk(value, keys):
    if isinstance(value, dict):
        for key, item in value.items():
            if key in {'adSlotRenderer', 'adPlacementRenderer', 'promotedVideoRenderer', 'inFeedAdLayoutRenderer'}:
                continue
            if key in keys:
                yield key, item
            else:
                yield from walk(item, keys)
    elif isinstance(value, list):
        for item in value:
            yield from walk(item, keys)


def view_count(text):
    """Aceita contagem exibida em pt/en; conserva o aviso de arredondamento."""
    normalized = ' '.join(words(text.replace(',', 'decimal')))
    if not re.search(r'visualiza|views?\b', normalized):
        return None
    match = re.search(r'(\d[\d.,\s\u00a0]*)(milh(?:ão|ões|ao|oes)|bilh(?:ão|ões|ao|oes)|mil|million|billion|[kmb])?\s*(?:de\s+)?(?:visualiza\w*|views?)', text, re.I)
    if not match:
        return None
    number, suffix = match.groups()
    number = re.sub(r'\s', '', number)
    if suffix:
        suffix = ''.join(words(suffix))
        multiplier = 1_000_000_000 if suffix.startswith(('bilh', 'billion')) or suffix == 'b' else 1_000_000 if suffix.startswith(('milh', 'million')) or suffix == 'm' else 1_000
        try:
            return int(float(number.replace(',', '.')) * multiplier), True
        except ValueError:
            return None
    digits = number.replace('.', '').replace(',', '')
    return (int(digits), False) if digits.isdigit() else None


def duration(text):
    if not re.fullmatch(r'\d{1,3}:\d{2}(?::\d{2})?', text):
        return None
    result = 0
    for part in text.split(':'):
        result = result * 60 + int(part)
    return result


def published_days(text):
    """Idade aproximada da legenda pública, não data exata de publicação."""
    label = unicodedata.normalize('NFKD', text.lower())
    label = ''.join(c for c in label if not unicodedata.combining(c))
    match = re.search(r'(\d+)\s*(segundos?|seconds?|minutos?|minutes?|horas?|hours?|dias?|days?|semanas?|weeks?|mes(?:es)?|months?|anos?|years?|h|d|s)\b', label)
    if not match:
        return None
    amount, unit = match.groups()
    multiplier = next((factor for prefixes, factor in [
        (('seg', 'sec', 's'), 1 / 86400), (('min',), 1 / 1440), (('hor', 'hour', 'h'), 1 / 24),
        (('dia', 'day', 'd'), 1), (('seman', 'week'), 7), (('mes', 'month'), 30), (('ano', 'year'), 365)]
        if any(unit.startswith(p) for p in prefixes if not (p == 's' and unit != 's'))), None)
    return int(amount) * multiplier if multiplier is not None else None


def parse_cards(data, source, channel=None):
    """Lê os dois layouts públicos atuais; ignora anúncios, lives e cards incompletos."""
    found = {}
    for kind, card in walk(data, {'videoRenderer', 'gridVideoRenderer', 'lockupViewModel'}):
        if kind == 'lockupViewModel':
            if card.get('contentType') != 'LOCKUP_CONTENT_TYPE_VIDEO':
                continue
            vid = card.get('contentId', '')
            meta = card.get('metadata', {}).get('lockupMetadataViewModel', {})
            title = text_of(meta.get('title'))
            parts = [p for row in meta.get('metadata', {}).get('contentMetadataViewModel', {}).get('metadataRows', [])
                     for p in row.get('metadataParts', [])]
            labels = [p.get('accessibilityLabel') or text_of(p.get('text')) for p in parts]
            lengths = [v.get('text', '') for _, v in walk(card.get('contentImage', {}), {'thumbnailBadgeViewModel'})]
            seconds = next((n for s in lengths if (n := duration(s)) is not None), None)
            endpoints = [v for _, v in walk(meta.get('metadata', {}), {'browseEndpoint'})]
            cid = next((e.get('browseId') for e in endpoints if CHANNEL_ID.fullmatch(e.get('browseId', ''))), '')
            name = next((text_of(p.get('text')) for p in parts if list(walk(p, {'browseEndpoint'}))), cid)
            published = next((s for s in labels if re.search(r'\bhá\b|\bago\b', s)), '')
        else:
            vid, title = card.get('videoId', ''), text_of(card.get('title'))
            labels = [text_of(card.get('viewCountText'))]
            seconds = duration(text_of(card.get('lengthText')))
            owner = card.get('ownerText') or card.get('shortBylineText') or card.get('longBylineText') or {}
            endpoints = [v for _, v in walk(owner, {'browseEndpoint'})]
            cid = next((e.get('browseId') for e in endpoints if CHANNEL_ID.fullmatch(e.get('browseId', ''))), '')
            name, published = text_of(owner), text_of(card.get('publishedTimeText'))
        count = next((c for s in labels if (c := view_count(s)) is not None), None)
        if not VIDEO_ID.fullmatch(vid) or not title or count is None or seconds is None:
            continue
        if channel:
            if cid and cid != channel['id']:
                continue
            cid, name = channel['id'], channel['name']
        if not CHANNEL_ID.fullmatch(cid):
            continue
        found.setdefault(vid, {'id': vid, 'title': title, 'views': count[0], 'views_rounded': count[1],
                               'duration': seconds, 'bucket': 'ate-180s' if seconds <= 180 else 'acima-180s',
                               'channel': cid, 'channel_name': name, 'published_text': published,
                               'age_days_approx': published_days(published),
                               'url': 'https://www.youtube.com/watch?v=' + vid, 'source': source})
    return list(found.values())


def initial_data(page):
    match = INITIAL_DATA.search(page)
    if not match:
        raise ResearchError('Listagem pública indisponível ou layout alterado; nenhuma evidência inferida.')
    try:
        data = json.JSONDecoder().raw_decode(page[match.end():])[0]
    except (ValueError, TypeError):
        raise ResearchError('Dados da listagem pública ilegíveis; nenhuma evidência inferida.') from None
    if not isinstance(data, dict):
        raise ResearchError('Formato inesperado na listagem pública.')
    return data


class PublicRedirects(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        if urlparse(newurl).scheme != 'https' or urlparse(newurl).hostname not in {'www.youtube.com', 'youtube.com'}:
            raise ResearchError('YouTube pediu login/consentimento ou redirecionamento externo; pesquisa interrompida nessa página.')
        return super().redirect_request(req, fp, code, msg, headers, newurl)


class PublicListings:
    def __init__(self, timeout=20):
        self.timeout = timeout

    def read(self, url, channel=None):
        req = Request(url, headers={'User-Agent': 'Mozilla/5.0', 'Accept-Language': 'pt-BR,pt;q=0.9,en;q=0.5'})
        try:
            with build_opener(PublicRedirects()).open(req, timeout=self.timeout) as response:
                body = response.read(MAX_PAGE + 1)
                if len(body) > MAX_PAGE:
                    raise ResearchError('Listagem excedeu o limite de leitura.')
                page = body.decode('utf-8')
        except HTTPError as exc:
            raise ResearchError(f'YouTube respondeu HTTP {exc.code}; sem contornar bloqueios.') from None
        except (URLError, TimeoutError, socket.timeout, UnicodeError, OSError, HTTPException):
            raise ResearchError('Não foi possível ler a listagem pública; confira rede/disponibilidade do YouTube.') from None
        try:
            return parse_cards(initial_data(page), url, channel)
        except (TypeError, AttributeError, KeyError):
            raise ResearchError('Layout da listagem pública mudou; nenhuma evidência inferida dessa página.') from None

    def search(self, query):
        return self.read('https://www.youtube.com/results?' + urlencode({'search_query': query, 'hl': 'pt', 'gl': 'BR'}))

    def channel(self, cid, name):
        return self.read(f'https://www.youtube.com/channel/{cid}/videos?hl=pt&gl=BR', {'id': cid, 'name': name})


def eligible(root, rows, ids=None):
    manifests = []
    for folder in episodios.discover(root):
        try:
            manifest = json.loads((folder / 'episode.json').read_text(encoding='utf-8-sig'))
            if (not isinstance(manifest, dict) or not isinstance(manifest.get('title', ''), str)
                    or not isinstance(manifest.get('serie') or {}, dict)):
                raise ValueError()
        except (ValueError, OSError):
            raise ResearchError(f'Manifesto ilegível em {episodios.episode_id(root, folder)}; conferir acervo antes de recomendar.') from None
        manifests.append(manifest)
    known = {r['ID'] for r in rows}
    if ids and not ids <= known:
        raise ResearchError('IDs inexistentes no catálogo: ' + ', '.join(sorted(ids - known)))
    candidates, skipped = [], []
    for row in rows:
        if ids and row['ID'] not in ids:
            continue
        reason = ''
        if row['Status'] not in set(catalog_spec(root)['sem_manifesto']):
            reason = 'já produzido, publicado ou em produção'
        elif any(row[k] != '—' for k in ('Manifesto', 'Vídeo', 'Publicação')):
            reason = 'possui vínculo de produção/publicação'
        elif any((m.get('serie') or {}).get('episodio') == row['ID']
                 or words(m.get('title', '')) == words(row['Título'])
                 or related(row['Acontecimento'], m.get('title', '')) for m in manifests):
            reason = 'possível duplicata no acervo; conferir vínculo'
        (skipped if reason else candidates).append(dict(row, motivo=reason) if reason else row)
    return candidates, skipped


def parallel(items, fn, workers, label):
    results, errors = {}, {}
    with concurrent.futures.ThreadPoolExecutor(max_workers=workers) as pool:
        futures = {pool.submit(fn, item): key for key, item in items}
        for done, future in enumerate(concurrent.futures.as_completed(futures), 1):
            key = futures[future]
            try:
                results[key] = future.result()
            except ResearchError as exc:
                errors[key] = str(exc)
            print(f'{label}: {done}/{len(futures)}', file=sys.stderr, flush=True)
    return results, errors


def analyze(candidates, searches, channels, per_channel, run_tool, min_median=100):
    """Cada comparação usa uploads independentes e no máximo um alvo adicional."""
    cohorts, targets, no_data = [], {}, []
    for row in candidates:
        matches = [v for v in searches.get(row['ID'], []) if related(row['Acontecimento'], v['title'])]
        for target in matches:
            age = target.get('age_days_approx')
            if age is None:
                continue
            baseline = [v for v in channels.get(target['channel'], [])
                        if v['bucket'] == target['bucket'] and v.get('age_days_approx') is not None
                        and .25 <= max(1, v['age_days_approx']) / max(1, age) <= 4][:per_channel]
            if len(baseline) < 4 or median(v['views'] for v in baseline) < min_median:
                continue
            group = row['ID'] + ':' + target['id']
            sample = {v['id']: v for v in baseline}
            sample.setdefault(target['id'], target)
            targets[group] = {'topic': row['ID'], 'target': target, 'baseline_count': len(baseline),
                              'sample_count': len(sample), 'median': median(v['views'] for v in sample.values())}
            cohorts.extend(dict(v, channel=group) for v in sample.values())
        if not any(t['topic'] == row['ID'] for t in targets.values()):
            no_data.append({'id': row['ID'], 'motivo': f'Sem vídeo correspondente com 4 uploads de duração/idade comparáveis e mediana de referência de pelo menos {min_median:g} visualizações.'})
    if not cohorts:
        return {}, no_data, None
    with tempfile.TemporaryDirectory(prefix='ese-recomendar-') as tmp:
        path = Path(tmp) / 'coleta.json'
        path.write_text(json.dumps(cohorts, ensure_ascii=False), encoding='utf-8')
        scored = run_tool('yt-viral', [path, '--min', '0', '--json'], json_out=True)
    evidence = {}
    for result in scored['outliers']:
        target = targets[result['channel']]
        if result['url'] != target['target']['url']:
            continue
        if result['median'] <= 0:
            continue
        evidence.setdefault(target['topic'], []).append(dict(target['target'], multiple=result['multiple'],
                median=target['median'], formula=result['formula'], baseline_count=target['baseline_count'],
                sample_count=target['sample_count']))
    return evidence, no_data, {'tool': 'yt-viral/swipe.py', 'input_sha256': hashlib.sha256(json.dumps(cohorts, sort_keys=True).encode()).hexdigest(),
                               'coleta': cohorts, 'resultado': scored}


def rank(candidates, evidence, minimum):
    ranked = []
    for row in candidates:
        # Uma evidência por canal evita que um único canal conte como várias confirmações.
        best = {}
        for v in evidence.get(row['ID'], []):
            if v['multiple'] >= minimum and v['multiple'] > best.get(v['channel'], {}).get('multiple', -1):
                best[v['channel']] = v
        if not best:
            continue
        refs = sorted(best.values(), key=lambda v: (-v['multiple'], v['url']))
        ranked.append({'id': row['ID'], 'titulo': row['Título'], 'acontecimento': row['Acontecimento'],
                       'status_catalogo': row['Status'], 'multiplo_mediano': median(v['multiple'] for v in refs),
                       'canais': len(refs), 'evidencias': refs,
                       'motivo': f'{len(refs)} canal(is) com vídeo sobre o acontecimento atingindo pelo menos {minimum:g}× a própria mediana amostral.',
                       'producao': 'Conferir fontes primárias, acervo e direitos; disponibilidade de materiais ainda não avaliada.'})
    return sorted(ranked, key=lambda r: (-r['multiplo_mediano'], -r['canais'], r['id']))


def md_text(text):
    import html
    return re.sub(r'([\\`*\[\]])', r'\\\1', html.escape(' '.join(text.split())))


def markdown(report):
    lines = [f'# Recomendações de temas — {report["canal"]}', '', f'Coleta: {report["coletado_em"]}', '',
             f'Pesquisados: {report["temas_pesquisados"]}. Recomendações: {len(report["recomendacoes"])} de {report["top"]} solicitadas.', '']
    for n, rec in enumerate(report['recomendacoes'], 1):
        lines += [f'## {n}. {rec["id"]} — {rec["titulo"]}', '', rec['motivo'],
                  f'Múltiplo mediano entre canais: **{rec["multiplo_mediano"]:.2f}×**. {rec["producao"]}', '']
        for v in rec['evidencias'][:3]:
            lines.append(f'- [{md_text(v["title"])}]({v["url"]}) — {md_text(v["channel_name"])}: **{v["multiple"]:.2f}×**, '
                         f'{v["views"]:,} visualizações' + (' (aproximadas)' if v['views_rounded'] else '') +
                         f'; mediana {v["median"]:,}; {v["baseline_count"]} uploads de referência; '
                         f'fórmula: {v["formula"]}. Faixa: {v["bucket"]}. Publicação: {v["published_text"]}.')
        lines.append('')
    if not report['recomendacoes']:
        lines += ['Sem evidências suficientes para recomendar temas nesta coleta.', '']
    lines += ['## Até cinco referências de maior múltiplo', '']
    for v in report['referencias']:
        lines.append(f'- [{md_text(v["title"])}]({v["url"]}): {v["multiple"]:.2f}×; fórmula: {v["formula"]}.')
    lines += ['', '## Cobertura', '',
              f'- {len(report["excluidos"])} pauta(s) excluídas por vínculo, status ou possível duplicata.',
              f'- {len(report["sem_dados"])} tema(s) sem amostra comparável; {len(report["sinais_limitados"])} sem confirmação mínima em canais distintos.',
              f'- {len(report["erros_busca"])} falha(s) de busca; {len(report["erros_canais"])} falha(s) na leitura de canais.']
    for key, reason in {**report['erros_busca'], **report['erros_canais']}.items():
        lines.append(f'- {key}: {reason}')
    lines += ['', '## Método e limites', ''] + ['- ' + s for s in report['limites']]
    lines += ['', 'Nenhuma produção iniciada. Catálogo e episódios preservados.']
    return '\n'.join(lines) + '\n'


def recommend(root, args, run_tool, skills):
    try:
        for name in ('yt-viral/SKILL.md', 'yt-viral/swipe.py', 'yt-script/hooks.json'):
            if not (skills / name).is_file():
                raise ResearchError('Skill incompleta: ' + name)
        catalog, rows = momentos_read(root)
        ids = {s.upper() for s in re.split(r'[,\s]+', args.ids.strip()) if s} if args.ids else None
        candidates, skipped = eligible(root, rows, ids)
        client = PublicListings(timeout=args.timeout)
        queries = {r['ID']: r['Acontecimento'] + catalog_spec(root)['busca_sufixo'] for r in candidates}
        searches, search_errors = parallel(list(queries.items()),
                                           client.search, args.workers, 'Pesquisando temas')
        public_searches = dict(searches)
        # Apenas resultados correspondentes; coleta por canal deduplicada para todos os temas.
        channels = {}
        for row in candidates:
            hits, seen = [], set()
            for v in searches.get(row['ID'], []):
                if related(row['Acontecimento'], v['title']) and v['channel'] not in seen:
                    seen.add(v['channel'])
                    hits.append(v)
                if len(hits) == args.por_tema:
                    break
            searches[row['ID']] = hits
            for v in hits:
                channels.setdefault(v['channel'], v['channel_name'])
        samples, channel_errors = parallel([(cid, (cid, name)) for cid, name in channels.items()],
                                          lambda pair: client.channel(*pair), args.workers, 'Conferindo canais')
        evidence, no_data, execution = analyze(candidates, searches, samples, args.por_canal, run_tool, args.min_mediana)
        signals = rank(candidates, evidence, args.min_multiplo)
        ranking = [r for r in signals if r['canais'] >= args.min_canais]
        refs = {v['id']: v for values in evidence.values() for v in values if v['multiple'] >= args.min_multiplo}
        report = {'schema_version': 1, 'canal': catalog_spec(root)['rotulo'], 'coletado_em': datetime.now(timezone.utc).isoformat(),
                  'catalogo_sha256': hashlib.sha256(catalog.encode()).hexdigest(), 'top': args.top,
                  'temas_pesquisados': len(candidates), 'recomendacoes': ranking[:args.top], 'ranking': ranking,
                  'sinais_limitados': [{'id': r['ID'], 'motivo': f'Menos de {args.min_canais} canais atingiram {args.min_multiplo:g}×.'}
                                       for r in candidates if r['ID'] not in {item['id'] for item in ranking}
                                       and r['ID'] not in {item['id'] for item in no_data}],
                  'referencias': sorted(refs.values(), key=lambda v: (-v['multiple'], v['url']))[:5],
                  'excluidos': [{'id': r['ID'], 'motivo': r['motivo']} for r in skipped], 'sem_dados': no_data,
                  'erros_busca': search_errors, 'erros_canais': channel_errors, 'buscas': searches, 'amostras_canais': samples,
                  'consultas': queries, 'buscas_publicas': public_searches,
                  'yt_viral': execution, 'limites': [
                      'Potencial relativo na amostra, não probabilidade ou garantia de viralização; não valida fatos históricos.',
                      'Listagens públicas anônimas em pt-BR/BR; primeira página, sem cookies, credenciais, mídia ou endpoints internos.',
                      f'Até {args.por_tema} resultados de canais distintos por tema; até {args.por_canal} uploads da aba vídeos por faixa de duração e canal (mínimo 4).',
                      f'Filtros conservadores locais: mediana dos uploads de referência de pelo menos {args.min_mediana:g} visualizações; idades aproximadas entre 1/4 e 4× a idade do alvo (mínimo de 1 dia para a comparação). Não são limiares estatísticos.',
                      'Cada comparação executada pelo swipe.py inclui a amostra do canal e, se ausente, um único vídeo-alvo, sem duplicatas.',
                      f'Ranking: mediana dos múltiplos que atingem {args.min_multiplo:g}×, com mínimo de {args.min_canais} canais; desempate por quantidade de canais e ID.',
                      'Amostra recente do canal não equivale ao catálogo completo; idade dos vídeos e seleção da busca podem afetar os múltiplos.',
                      'Faixas até/acima de 180 s são comparadas separadamente. Duração não comprova Shorts; abas exclusivas de Shorts não são coletadas.',
                      'Contagens abreviadas são aproximadas (views_rounded). Títulos podem não permitir reconhecer o acontecimento.',
                      'Idioma da interface/consulta não comprova idioma da narração; resultados podem incluir títulos traduzidos ou vídeos de outros idiomas.',
                      'Fórmulas classificadas por padrões ingleses do título: podem ser Unclassified em português e não explicam causalidade do desempenho.',
                      'Padrão estrutural verificável: referências selecionadas nomeiam o acontecimento pesquisado; demais padrões exigem leitura editorial.',
                      'Uma única confirmação por canal é evidência limitada. Fontes, licenças e viabilidade de produção ainda precisam de avaliação.',
                      'A CONFIRMAR continua exigindo conciliação antes de produzir. Erros de rede e ausência de dados não recebem pontuação inventada.']}
        folder = Path(root) / 'desempenho' / 'recomendacoes' / (datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%SZ') + '-' + uuid.uuid4().hex[:8])
        if not folder.resolve().is_relative_to(Path(root).resolve()):
            raise ResearchError('Pasta de relatórios aponta para fora do projeto.')
        folder.mkdir(parents=True, exist_ok=False)
        report['relatorio'] = (folder / 'recomendacoes.md').relative_to(root).as_posix()
        report['skill_sha256'] = hashlib.sha256((skills / 'yt-viral/swipe.py').read_bytes()).hexdigest()
        report['metodo_sha256'] = hashlib.sha256(Path(__file__).read_bytes()).hexdigest()
        report['formulas_sha256'] = hashlib.sha256((skills / 'yt-script/hooks.json').read_bytes()).hexdigest()
        report['parametros'] = vars(args).copy()
        report['parametros'].pop('fn', None)
        (folder / 'recomendacoes.json').write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
        rendered = markdown(report)
        (folder / 'recomendacoes.md').write_text(rendered, encoding='utf-8')
        print(json.dumps(report, ensure_ascii=False, indent=2) if args.json else rendered + '\nRelatório: ' + report['relatorio'])
        return 0 if report['recomendacoes'] else 1
    except (ResearchError, OSError, ValueError, RuntimeError, subprocess.TimeoutExpired) as exc:
        message = str(exc) if not isinstance(exc, OSError) else 'Falha ao ler/gravar arquivos locais da pesquisa.'
        if args.json:
            print(json.dumps({'erro': message, 'recomendacoes': []}, ensure_ascii=False))
        else:
            print('ERRO: ' + message, file=sys.stderr)
        return 1

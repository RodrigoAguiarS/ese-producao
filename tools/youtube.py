"""Adaptador das skills yt-* (youtube-agent-skill) para o canal E SE...?

Somente leitura sobre o catálogo e os episódios. Escreve relatórios em desempenho/ e,
com `voz --sync`, na cópia do perfil de voz que as skills leem. Apenas `recomendar` acessa
listagens públicas na rede. Não publica nem altera MOMENTOS-HISTORICOS.md.

    python tools/youtube.py check                                   # skills, ferramentas Python, voz e catálogo
    python tools/youtube.py voz [--sync]                            # config/voice.md × ~/.claude/youtube/voice.md
    python tools/youtube.py fila [--audiencia coleta.json]          # pendentes do catálogo, duplicatas e evidência
    python tools/youtube.py recomendar [--top 3] [--json]           # pesquisa pública automática + yt-viral
    python tools/youtube.py titulo "E se ...?" | --slug <slug>      # lint de título (adaptado ao português)
    python tools/youtube.py gancho <slug>                           # primeiros 15 s do roteiro, sem nota
    python tools/youtube.py ganchos candidatos.json [--titulo "E se ...?"] [--json]
    python tools/youtube.py roteiro <slug> [--json]                 # executa yt-script e verifica roteiro completo
    python tools/youtube.py retencao <slug> export-studio.csv [--visualizacoes N] [--data AAAA-MM-DD]
                            [--eixo auto|porcentagem|segundos|fracao] [--sobrescrever]
    O <slug> é o identificador do episódio (caminho relativo a episodios/; agrupamentos como trilogia/parte-1 valem).
    python tools/youtube.py auditoria                               # que dados reais existem para o yt-audit
"""
import argparse
import csv
import io
import json
import math
import os
import re
import subprocess
import sys
import tempfile
import unicodedata
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import canais  # noqa: E402
import episodios  # noqa: E402
from catalogo import catalog_spec, momentos_read  # noqa: E402

ROOT = canais.default_root()

SKILLS = ('yt-viral', 'yt-script', 'yt-package', 'yt-seo', 'yt-retention', 'yt-audit',
          'yt-plan', 'yt-shorts', 'yt-chapters', 'yt-edit', 'yt-comment')
TOOLS = {'yt-viral': 'swipe.py', 'yt-script': 'hookscore.py', 'yt-package': 'title.py',
         'yt-retention': 'retention.py', 'yt-chapters': 'chapters.py', 'yt-edit': 'deadair.py'}
VOICE_SOURCE = ROOT / 'config' / 'voice.md'
VOICE_COPY = Path.home() / '.claude' / 'youtube' / 'voice.md'
# Estimativa por caracteres, a mesma do `make_timeline.py --estimativa` dos episódios (len(say ou text) / 17,2 s). Só estima o
# corte de 15 s antes da voz; o tempo real vem de timeline.json. Os roteiros entregues ficam entre 2,0 e 2,6 palavras/s.
CHARS_PER_SECOND = 17.2
ORIGENS = {'real': 'tempos reais da voz (timeline.json)',
           'timeline-estimada': 'timeline.json marcada estimate: estimativa por caracteres, antes da voz',
           'lines-estimada': f'lines.json sem timeline: estimativa por caracteres ({CHARS_PER_SECOND:g} caracteres por segundo), antes da voz'}
STOP = {'de', 'da', 'do', 'das', 'dos', 'e', 'o', 'a', 'os', 'as', 'seu', 'sua', 'programa', 'acidente', 'aereo',
        'evento', 'expedicao', 'primeiro', 'primeira', 'nascimento', 'projeto', 'historia', 'um', 'uma', 'no', 'na', 'em', 'the', 'of', 'and'}


def skills_dir():
    for base in (os.environ.get('YT_SKILLS_DIR'), Path.home() / '.agents' / 'skills', Path.home() / '.claude' / 'skills'):
        if base and (Path(base) / 'yt-viral' / 'SKILL.md').is_file():
            return Path(base)
    return Path.home() / '.agents' / 'skills'


def fold(text, lower=True):
    text = unicodedata.normalize('NFKD', text.lower() if lower else text)
    return ''.join(c for c in text if not unicodedata.combining(c))


def tokens(text):
    return [t for t in re.findall(r'[a-z0-9]+', fold(text)) if t not in STOP and (len(t) > 2 or t.isdigit())]


def run_tool(skill, args, cwd=None, json_out=False):
    script = skills_dir() / skill / TOOLS[skill]
    env = dict(os.environ, PYTHONUTF8='1', PYTHONDONTWRITEBYTECODE='1')
    proc = subprocess.run([sys.executable, '-B', str(script), *map(str, args)], capture_output=True, text=True,
                          encoding='utf-8', errors='replace', cwd=cwd, env=env, timeout=120)
    if proc.returncode:
        raise RuntimeError(f'{script.name} falhou ({proc.returncode}): {(proc.stderr or proc.stdout)[-400:]}')
    return json.loads(proc.stdout) if json_out else proc.stdout


def episode_dir(slug):
    try:
        path = episodios.resolve(ROOT, slug)
    except ValueError as exc:
        raise SystemExit(str(exc))
    if not (path / 'episode.json').is_file():
        raise SystemExit(f'Episódio inexistente: {slug}')
    return path


def read_json(path):
    return json.loads(Path(path).read_text(encoding='utf-8-sig'))


def sha(path):
    import hashlib
    return hashlib.sha256(Path(path).read_bytes().replace(b'\r\n', b'\n')).hexdigest()


# ---------------------------------------------------------------- check

def cmd_check(_):
    base, problems = skills_dir(), []
    ok = lambda msg: print('  ok    ' + msg)
    bad = lambda msg: (problems.append(msg), print('  FALHA ' + msg))
    for skill in SKILLS:
        md = base / skill / 'SKILL.md'
        head = md.read_text(encoding='utf-8')[:300] if md.is_file() else ''
        if re.search(rf'^name:\s*{skill}\s*$', head, re.M):
            ok(f'{skill}: SKILL.md')
        else:
            bad(f'{skill}: SKILL.md ausente ou com nome diferente em {base}')
    with tempfile.TemporaryDirectory(prefix='ese-yt-') as tmp:
        tmp = Path(tmp)
        srt = ''.join(f'{i + 1}\n00:00:{(i * 4) // 1:02d},000 --> 00:00:{(i * 4) + 3:02d},200\nFrase número {i} sobre um tema {"novo" if i % 3 else "antigo"}.\n\n'
                      for i in range(14))
        (tmp / 'a.srt').write_text(srt, encoding='utf-8')
        (tmp / 'ret.csv').write_text('pos,ret\n' + ''.join(f'{i},{100 - i * 0.6 - (14 if i == 5 else 0)}\n' for i in range(0, 101, 5)), encoding='utf-8')
        # Este teste do CLI original usa texto sintético; ganchos reais usam o adaptador pt-BR abaixo.
        (tmp / 'hooks.txt').write_text('Technical fixture sentence used only to confirm that the tool runs.\n', encoding='utf-8')
        coleta = [{'channel': c, 'title': f'Vídeo {n}', 'views': 1000 * (n + 1) * (5 if (c, n) == ('A', 3) else 1), 'url': f'u{c}{n}'}
                  for c in 'AB' for n in range(5)]
        (tmp / 'coleta.json').write_text(json.dumps(coleta), encoding='utf-8')
        smoke = (('yt-viral', ['coleta.json', '--json']), ('yt-script', ['--json', 'hooks.txt']),
                 ('yt-package', ['--title', 'E se um avião pousasse no rio?', '--json']),
                 ('yt-retention', ['ret.csv', '--duration', '120', '--json']), ('yt-chapters', ['a.srt', '--target', '3', '--json']),
                 ('yt-edit', ['a.srt', '--json']))
        for skill, args in smoke:
            try:
                out = run_tool(skill, args, cwd=tmp)
                json.loads(out) if '--json' in args else None
                ok(f'{skill}/{TOOLS[skill]} executa e devolve resultado'
                   + (' (teste técnico com texto sintético; a nota é descartada e não avalia ganchos do canal)'
                      if skill == 'yt-script' else ''))
            except Exception as exc:  # noqa: BLE001 - relatório de diagnóstico
                bad(f'{skill}/{TOOLS[skill]}: {exc}')
    if (skills_dir() / 'yt-script' / 'hooks.json').is_file():
        ok('yt-script/hooks.json (21 fórmulas) lido por hookscore.py e swipe.py')
    else:
        bad('yt-script/hooks.json ausente')
    try:
        from hookscore_pt import score_hooks
        score_hooks('E se uma sonda chegasse a Vênus?', [{'id': 'teste', 'formula': 'the-question',
                    'text': 'Como ela enviaria imagens sob tanta pressão?',
                    'on_screen': '[ON SCREEN: Mostrar a sonda em Vênus.]', 'reason': 'Pergunta concreta com consequência física.'}],
                    read_json(ROOT / 'config/yt-script.json'))
        ok('yt-script: motor original executado com critérios pt-BR (teste sintético)')
    except (ValueError, OSError) as exc:
        bad('yt-script pt-BR: ' + str(exc))
    state = voice_state()
    (ok if state[0] else bad)('voz: ' + state[1])
    try:
        _, rows = momentos_read(ROOT)
        counts = {}
        for row in rows:
            counts[row['Status']] = counts.get(row['Status'], 0) + 1
        ok(f'catálogo {catalog_spec(ROOT)["rotulo"]}: ' + ', '.join(f'{v} {k}' for k, v in sorted(counts.items())))
    except Exception as exc:  # noqa: BLE001
        bad(f'catálogo: {exc}')
    print('\nIntegração íntegra.' if not problems else f'\n{len(problems)} problema(s).')
    return 1 if problems else 0


# ---------------------------------------------------------------- voz

def secondary_channel():
    """Canal que não é o padrão: a voz global (~/.claude/youtube) pertence ao padrão e não é trocada."""
    return ROOT.parent.name == 'canais' and ROOT.name != canais.DEFAULT


def voice_state():
    if secondary_channel():
        return VOICE_SOURCE.is_file(), f'canal {ROOT.name}: ler config/voice.md do canal; a voz global é do {canais.DEFAULT}'
    if not VOICE_SOURCE.is_file():
        return False, 'config/voice.md ausente'
    if not VOICE_COPY.is_file():
        return False, f'{VOICE_COPY} ausente; rodar voz --sync'
    if sha(VOICE_SOURCE) != sha(VOICE_COPY):
        return False, f'{VOICE_COPY} difere de config/voice.md; rodar voz --sync'
    return True, 'config/voice.md sincronizado com ~/.claude/youtube/voice.md'


def cmd_voz(args):
    if args.sync:
        if secondary_channel():
            print(f'voz --sync é só do canal {canais.DEFAULT}; nada foi alterado.')
            return 1
        VOICE_COPY.parent.mkdir(parents=True, exist_ok=True)
        VOICE_COPY.write_text(VOICE_SOURCE.read_text(encoding='utf-8').replace('\r\n', '\n'), encoding='utf-8', newline='\n')
    ok, msg = voice_state()
    print(msg)
    return 0 if ok else 1


# ---------------------------------------------------------------- fila

def normalize_collection(path):
    """Aceita o formato do swipe.py ou o JSON de `yt-dlp --flat-playlist -J` (entries)."""
    data = read_json(path)
    if isinstance(data, dict):
        entries = data.get('videos') or data.get('entries') or []
        channel = data.get('channel') or data.get('uploader') or data.get('title') or '?'
    else:
        entries, channel = data, '?'
    out = []
    for e in entries:
        views = e.get('views', e.get('view_count'))
        if views is None or not e.get('title'):
            continue
        out.append({'channel': e.get('channel') or e.get('uploader') or channel, 'title': e['title'], 'views': views,
                    'url': e.get('url') or e.get('webpage_url') or '', 'duration': e.get('duration')})
    return out


def existing_episodes():
    found = []
    for folder in episodios.discover(ROOT):
        manifest = folder / 'episode.json'
        try:
            data = read_json(manifest)
        except ValueError:
            continue
        found.append({'slug': episodios.episode_id(ROOT, folder), 'title': data.get('title', ''),
                      'mh': (data.get('serie') or {}).get('episodio')})
    return found


def duplicate_hint(row, episodes):
    for ep in episodes:
        if ep['mh'] == row['ID']:
            return f"vinculado a {ep['slug']}"
    wanted = set(tokens(row['Acontecimento'].split('(')[0])) - {'e'}
    for ep in episodes:
        have = set(tokens(ep['title'] + ' ' + ep['slug'].replace('-', ' ')))
        key = max(wanted, key=len) if wanted else None  # o termo mais específico do acontecimento
        if key and key in have and {w for w in wanted if w.isdigit()} <= have:
            return f"possível duplicata: {ep['slug']} (conferir antes de produzir)"
    return ''


def cmd_fila(args):
    _, rows = momentos_read(ROOT)
    wanted = [s.strip().upper() for s in (args.status or ','.join(catalog_spec(ROOT)['sem_manifesto'])).split(',')]
    pending = [r for r in rows if r['Status'] in wanted]
    episodes = existing_episodes()
    videos, thin = [], []
    if args.audiencia:
        videos = normalize_collection(args.audiencia)
        with tempfile.TemporaryDirectory(prefix='ese-yt-') as tmp:
            norm = Path(tmp) / 'coleta.json'
            norm.write_text(json.dumps(videos), encoding='utf-8')
            result = run_tool('yt-viral', [norm, '--min', '0', '--json'], json_out=True)
        scored, thin = result['outliers'], result['skipped_thin_channels']
    table = []
    for pos, row in enumerate(pending):
        name = set(tokens(row['Acontecimento'].split('(')[0]))
        hits = [v for v in (scored if args.audiencia else []) if name and name <= set(tokens(v['title']))]
        best = max(hits, key=lambda v: v['multiple']) if hits else None
        table.append({'id': row['ID'], 'titulo': row['Título'], 'status': row['Status'], 'ordem_catalogo': pos,
                      'aviso': duplicate_hint(row, episodes), 'videos_correspondentes': len(hits),
                      'melhor_multiplo': best['multiple'] if best else None, 'melhor_url': best['url'] if best else None})
    table.sort(key=lambda t: (-(t['melhor_multiplo'] or 0), t['ordem_catalogo']))
    if args.json:
        print(json.dumps({'pendentes': table, 'canais_com_poucos_videos': thin}, ensure_ascii=False, indent=1))
        return 0
    if not args.audiencia:
        print('Sem dados de audiência: a ordem abaixo é a do catálogo, não uma priorização. '
              'Coletar vídeos públicos do nicho (pelo menos 4 por canal) e repetir com --audiencia.\n')
    else:
        print(f'{len(videos)} vídeos coletados. Múltiplo = visualizações ÷ mediana do próprio canal; correspondência por '
              'nome do acontecimento no título, a conferir.\n')
    for t in table:
        ev = (f"{t['melhor_multiplo']:.2f}x em {t['videos_correspondentes']} vídeo(s) {t['melhor_url']}"
              if t['melhor_multiplo'] is not None else ('sem vídeo correspondente na coleta' if args.audiencia else '—'))
        print(f"{t['id']}  {t['status']:<12} {t['titulo']}\n        evidência: {ev}" + (f"\n        AVISO: {t['aviso']}" if t['aviso'] else ''))
    if thin:
        print('\nCanais com menos de 4 vídeos (ignorados): ' + ', '.join(f'{c} ({n})' for c, n in thin))
    print('\nNada foi alterado no catálogo. Mudar a ordem, o status ou os temas depende de aprovação do usuário.')
    return 0


# ---------------------------------------------------------------- título e gancho


def cmd_recomendar(args):
    from youtube_recomendar import recommend
    return recommend(ROOT, args, run_tool, skills_dir())

def cmd_titulo(args):
    title = args.title or read_json(episode_dir(args.slug) / 'episode.json')['title']
    print(f'"{title}"  ({len(title)} caracteres)')
    issues = []
    if len(title) > 100:
        issues.append(f'{len(title)} caracteres: o limite do YouTube é 100')
    elif len(title) > 60:
        print(f'  info  {len(title)} caracteres: a busca no desktop corta perto de 60; o feed móvel, perto de 40')
    caps = [w for w in title.split() if len(w) > 2 and w.isupper()]
    if len(caps) > 2:
        issues.append(f'{len(caps)} palavras em caixa alta: duas é o teto antes de parecer spam')
    if not title.startswith('E se') or not title.endswith('?'):
        issues.append('regra do canal: o título começa com "E se" e termina em "?"')
    if len(title) > 40:
        print(f'  info  o feed móvel mostra cerca de 40 caracteres: "{title[:40].rsplit(" ", 1)[0]}..."; conferir se o assunto aparece')
    for m in issues:
        print('  x     ' + m)
    if not re.search(r'\d|[A-ZÁÉÍÓÚÂÊÔÃÕÇ][a-záéíóúâêôãõç]+', title[5:]):
        print('  info  sem nome próprio, data ou número: considerar um, se o fato permitir')
    print('  info  a thumbnail leva o título integral (PRODUCAO.md); a regra de 3 palavras do yt-package não se aplica')
    print('  info  o lint não mede audiência; o limite de 60 caracteres só afeta a busca no desktop')
    return 1 if issues else 0


def hook_window(ep_dir, seconds=15):
    """(falas iniciadas antes de `seconds`, origem); origem é uma chave de ORIGENS: real, timeline-estimada, lines-estimada."""
    timeline = ep_dir / 'timeline.json'
    if timeline.is_file():
        data = read_json(timeline)
        cues = data.get('cues') or []
        # make_timeline.py --estimativa grava "estimate": true (caracteres, antes da voz); sem a chave, voz real
        origin = 'timeline-estimada' if data.get('estimate') else 'real'
        return [(c['id'], c['t0'], c['text']) for c in cues if c['t0'] < seconds], origin
    lines = read_json(ep_dir / 'lines.json')
    out, elapsed = [], 0.0
    for i, line in enumerate(lines):
        if elapsed >= seconds:
            break
        out.append((line.get('id', i), round(elapsed, 1), line['text']))
        elapsed += len(line.get('say', line['text'])) / CHARS_PER_SECOND
    return out, 'lines-estimada'


def cmd_gancho(args):
    ep = episode_dir(args.slug)
    title = read_json(ep / 'episode.json')['title']
    window, origin = hook_window(ep)
    print(f'Primeiros 15 s de {args.slug} — origem dos tempos: {ORIGENS[origin]}')
    if origin != 'real':
        print('  AVISO: tempos estimados; só a voz real (timeline.json sem estimate) mostra o corte verdadeiro de 15 s.')
    print()
    for cid, t0, text in window:
        print(f'  {t0:6.1f}s  {text}')
    joined = ' '.join(t for _, _, t in window)
    facts = [('primeira fala é o título', bool(window) and fold(window[0][2]).strip() == fold(title).strip()),
             ('âncora de data ou número', bool(re.search(r'\b(1[0-9]{3}|20[0-9]{2})\b|\d', joined))),
             ('pergunta aberta', '?' in joined),
             ('palavras até 15 s', len(joined.split()))]
    print('\nObservações estruturais (não é nota de audiência):')
    for k, v in facts:
        print(f'  {k}: {v if not isinstance(v, bool) else ("sim" if v else "não")}')
    print('\nEsta consulta mostra a abertura e os tempos; pontue as alternativas com `yt.ps1 ganchos` '
          'e confira o roteiro completo com `yt.ps1 roteiro` (adaptador pt-BR do yt-script).')
    return 0


def cmd_ganchos(args):
    from hookscore_pt import score_hooks
    try:
        data = read_json(args.arquivo)
        title = args.titulo or (data.get('title', '') if isinstance(data, dict) else '')
        hooks = data.get('hooks') if isinstance(data, dict) else data
        report = score_hooks(title, hooks, read_json(ROOT / 'config/yt-script.json'))
        if args.json:
            print(json.dumps(report, ensure_ascii=False, indent=2))
        else:
            print('Ganchos em português — notas heurísticas, sem previsão de audiência.\n')
            for hook in report['hooks']:
                print(f'{hook["id"]}: {hook["score"]}/100 — {hook["opening"]}')
                print('  ' + '; '.join(f'{k}: {v}' for k, v in hook['properties'].items()))
                print(f'  {hook["formula_id"]}; {hook["estimated_seconds"]:.2f} s estimados. {hook["formula_reason"]}')
                for key, explanation in hook['explanations'].items():
                    print('  ' + key + ': ' + explanation)
            print('\nDois melhores: ' + ', '.join(report['top_two']))
        return 0
    except (ValueError, OSError) as exc:
        print(json.dumps({'erro': str(exc)}, ensure_ascii=False) if args.json else 'ERRO: ' + str(exc))
        return 1


def cmd_roteiro(args):
    from pipeline import lock
    from yt_script import approve_choice, execute, render_markdown
    try:
        episode = episode_dir(args.slug)
        if args.aprovar_escolha and not args.human:
            raise ValueError('Exceção de escolha exige --human; somente o usuário pode registrar esta aprovação.')
        with lock(episode):
            if args.aprovar_escolha:
                approve_choice(ROOT, episode, args.note or '')
            report = execute(ROOT, episode)
        print(json.dumps(report, ensure_ascii=False, indent=2) if args.json else render_markdown(report))
        return 0 if report['ok'] else 1
    except (ValueError, OSError) as exc:
        print(json.dumps({'erro': str(exc)}, ensure_ascii=False) if args.json else 'ERRO: ' + str(exc))
        return 1


# ---------------------------------------------------------------- retenção

def parse_number(cell):
    cell = cell.strip().replace('%', '').replace(' ', '')
    if re.fullmatch(r'\d+:\d{2}(:\d{2})?', cell):
        parts = [float(p) for p in cell.split(':')]
        return parts[0] * 3600 + parts[1] * 60 + parts[2] if len(parts) == 3 else parts[0] * 60 + parts[1]
    if ',' in cell and '.' in cell:
        cell = cell.replace('.', '').replace(',', '.') if cell.rfind(',') > cell.rfind('.') else cell.replace(',', '')
    else:
        cell = cell.replace(',', '.')
    try:
        return float(cell)
    except ValueError:
        return None


def read_text_any(path):
    """Texto do export em UTF-8 (com ou sem BOM), UTF-16 (BOM) ou, na falta, Windows-1252."""
    raw = Path(path).read_bytes()
    if raw.startswith((b'\xff\xfe', b'\xfe\xff')):
        return raw.decode('utf-16')
    try:
        return raw.decode('utf-8-sig')
    except UnicodeDecodeError:
        return raw.decode('cp1252', errors='replace')


def detect_delimiter(text):
    """Delimitador que produz mais linhas com duas primeiras células numéricas; empate: ';', tabulação, ','.

    Contar caracteres erra com vírgula decimal ("0,5;98,2" ou "0,5<TAB>98,2"); testar a leitura não.
    """
    best, score = ';', -1
    for delimiter in (';', '\t', ','):
        hits = sum(1 for r in csv.reader(io.StringIO(text), delimiter=delimiter)
                   if len(r) >= 2 and parse_number(r[0]) is not None and parse_number(r[1]) is not None)
        if hits > score:
            best, score = delimiter, hits
    return best


def read_studio_csv(path, with_meta=False):
    """Detecta codificação, delimitador, decimal e colunas do export do Studio; devolve (pontos, avisos[, meta])."""
    text = read_text_any(path)
    rows = list(csv.reader(io.StringIO(text), delimiter=detect_delimiter(text)))
    header = next((r for r in rows if r and parse_number(r[0]) is None and len(r) >= 2), [])
    names = [fold(h) for h in header]
    pos_col = next((i for i, n in enumerate(names) if re.search(r'posi|tempo|time|position|segundo', n)), 0)
    ret_col = next((i for i, n in enumerate(names) if re.search(r'reten|audien|watching|retention', n) and 'relativ' not in n), 1)
    if pos_col == ret_col:
        ret_col = 1 if pos_col != 1 else 0
    notes = [f'colunas usadas: "{header[pos_col]}" e "{header[ret_col]}"'] if len(header) > max(pos_col, ret_col) else \
        ['sem cabeçalho: usadas as duas primeiras colunas numéricas']
    points, time_cells = [], False
    for r in rows:
        if len(r) <= max(pos_col, ret_col):
            continue
        x, y = parse_number(r[pos_col]), parse_number(r[ret_col])
        if x is not None and y is not None and math.isfinite(x) and math.isfinite(y):
            points.append((x, y))
            time_cells = time_cells or ':' in r[pos_col]
    meta = {'pos_header': header[pos_col] if len(header) > pos_col else '', 'time_cells': time_cells}
    return (points, notes, meta) if with_meta else (points, notes)


AXES = {'porcentagem': 'porcentagem do vídeo (0–100)', 'fracao': 'fração do vídeo (0–1)', 'segundos': 'segundos'}


def choose_axis(points, duration, requested='auto', pos_header='', time_cells=False):
    """(eixo, motivo) do export: porcentagem, fracao ou segundos. Ambiguidade real exige --eixo (ValueError).

    Ordem de evidência: pedido explícito > células m:ss > cabeçalho (%, segundos) > faixa dos valores (acima de 100 só pode
    ser segundos; até 1 só pode ser fração) > coincidência do último ponto com a duração local ou com 100. Em vídeo de
    cerca de 100 s o último ponto de um eixo em segundos e o de um eixo em porcentagem coincidem: nada decide, pede --eixo.
    """
    top = max(x for x, _ in points)
    if requested != 'auto':
        if requested == 'porcentagem' and top > 100.5:
            raise ValueError(f'--eixo porcentagem, mas há posições até {top:g} (acima de 100): o eixo parece estar em segundos.')
        if requested == 'fracao' and top > 1.0 + 1e-9:
            raise ValueError(f'--eixo fracao, mas há posições até {top:g} (acima de 1).')
        return requested, 'escolhido com --eixo'
    if time_cells:
        return 'segundos', 'posições no formato m:ss'
    header = fold(pos_header)
    if '%' in pos_header or re.search(r'percent|porcent|pct', header):
        if top > 100.5:
            raise ValueError(f'O cabeçalho "{pos_header}" indica porcentagem, mas há posições até {top:g}; informe --eixo.')
        return ('fracao' if top <= 1.0 + 1e-9 else 'porcentagem'), f'cabeçalho "{pos_header}"'
    if re.search(r'segundo|second|\(s\)|\bsec\b', header):
        return 'segundos', f'cabeçalho "{pos_header}"'
    if top > 100.5:
        return 'segundos', f'posições até {top:g}, acima de 100'
    if top <= 1.0 + 1e-9:
        return 'fracao', 'posições entre 0 e 1'
    near_duration, near_hundred = abs(top - duration) <= 2, 97 <= top <= 100.5
    if near_duration and near_hundred:
        raise ValueError(f'Eixo ambíguo: o último ponto ({top:g}) serve como segundos (vídeo de {duration:.0f} s) e como '
                         'porcentagem. Informe --eixo segundos ou --eixo porcentagem.')
    if near_duration:
        return 'segundos', f'último ponto {top:g} coincide com a duração de {duration:.1f} s'
    if near_hundred:
        return 'porcentagem', f'último ponto {top:g} perto de 100'
    raise ValueError(f'Não foi possível identificar o eixo (último ponto {top:g}; vídeo de {duration:.1f} s). Informe --eixo.')


def interpolate(points, pct):
    if pct <= points[0][0]:
        return points[0][1]
    for (x0, y0), (x1, y1) in zip(points, points[1:]):
        if x0 <= pct <= x1:
            return y0 if x1 == x0 else y0 + (y1 - y0) * (pct - x0) / (x1 - x0)
    return points[-1][1]


def parse_report_date(text, today=None):
    """Data AAAA-MM-DD real e não futura; levanta ValueError com a mensagem a mostrar."""
    today = today or date.today()
    if not isinstance(text, str) or not re.fullmatch(r'\d{4}-\d{2}-\d{2}', text):
        raise ValueError(f'Data inválida: "{text}". Use o formato AAAA-MM-DD (por exemplo 2026-12-11).')
    try:
        when = date(int(text[:4]), int(text[5:7]), int(text[8:]))
    except ValueError:
        raise ValueError(f'Data inexistente no calendário: {text}.') from None
    if when > today:
        raise ValueError(f'Data futura: {text}. O relatório registra quando o export foi baixado do Studio.')
    return when.isoformat()


def cmd_retencao(args):
    """Relatório de retenção. Códigos: 0 gravado; 1 dados insuficientes/inválidos ou relatório já existente; 2 uso."""
    ep = episode_dir(args.slug)
    ident = episodios.episode_id(ROOT, ep)
    if not Path(args.csv).is_file():
        print(f'ERRO: export não encontrado: {args.csv}', file=sys.stderr)
        return 1
    try:
        # Data padrão: data local do computador no momento da execução; --data a fixa. Sempre impressa no relatório.
        when = parse_report_date(args.data) if args.data else date.today().isoformat()
        views = getattr(args, 'visualizacoes', None)
        if views is not None and views < 0:
            raise ValueError('--visualizacoes não pode ser negativo.')
    except ValueError as exc:
        print('ERRO: ' + str(exc), file=sys.stderr)
        return 2
    timeline = read_json(ep / 'timeline.json')
    duration = float(timeline['duration'])
    out_dir = ROOT / 'desempenho' / Path(ident)
    targets = [out_dir / f'retencao-{when}{ext}' for ext in ('.csv', '.md', '.json')]
    existing = [t.name for t in targets if t.exists()]
    if existing and not getattr(args, 'sobrescrever', False):
        print(f'ERRO: já existe relatório de {when} em desempenho/{ident}/ ({", ".join(existing)}). Nada foi alterado. '
              'Use --data para outra data de export ou --sobrescrever para substituir.', file=sys.stderr)
        return 1
    srt = next(iter(sorted(ep.glob('*.srt'))), None)
    points, notes, meta = read_studio_csv(args.csv, with_meta=True)
    limits = list(notes)
    if len(points) < 8:
        print(f'Dados insuficientes: {len(points)} pontos legíveis (mínimo 8). Nada foi inferido.')
        return 1
    if any(y < 0 or y > 200 for _, y in points):
        print('Dados inválidos: há retenção negativa ou acima de 200 %. Conferir se a coluna escolhida é a de retenção. Nada foi inferido.')
        return 1
    if any(x < 0 for x, _ in points):
        print('Dados inválidos: há posições negativas. Nada foi inferido.')
        return 1
    points.sort()
    try:
        axis, why = choose_axis(points, duration, getattr(args, 'eixo', 'auto'), meta['pos_header'], meta['time_cells'])
    except ValueError as exc:
        print('ERRO: ' + str(exc), file=sys.stderr)
        return 1
    limits.append(f'eixo do export: {AXES[axis]} ({why})')
    if axis == 'segundos':
        end = max(x for x, _ in points)
        if abs(end - duration) > 2:
            limits.append(f'o eixo do export vai até {end:.1f} s e o vídeo local tem {duration:.1f} s: conferir se é a mesma versão publicada')
        points = [(x / duration * 100, y) for x, y in points]
    elif axis == 'fracao':
        points = [(x * 100, y) for x, y in points]
    span = points[-1][0] - points[0][0]
    if span < 50:
        print(f'Dados insuficientes: o export cobre só {span:.0f} % do vídeo (mínimo 50 %). Nada foi inferido.')
        return 1
    if span < 90:
        limits.append(f'o export cobre {span:.0f} % do vídeo: o final ou o início podem estar cortados')
    if views is None:
        limits.append('número de visualizações não informado: a amostra do gráfico não pôde ser avaliada')
    elif views < 100:
        limits.append(f'só {views} visualizações: amostra pequena, o gráfico oscila muito (limiar conservador, não estatístico)')
    if points[0][1] < 90:
        limits.append(f'a curva começa em {points[0][1]:.1f} %, não em 100 %: conferir a coluna escolhida')
    if max(y for _, y in points) > 100.5:
        limits.append('a curva passa de 100 %: em Shorts isso indica repetição (loop); a leitura de queda é menos direta')
    limits.append('os limiares de retention.py (por exemplo 25 % de perda nos 30 s iniciais) são heurísticas para vídeos longos; '
                  'em um Short de até 180 s, 30 s são 17 % a 33 % do filme. Usar para comparar vídeos do canal, não como meta')
    limits.append(f'data do relatório: {when} ' + ('(informada com --data)' if args.data else '(data local do computador; use --data para fixar)'))
    normalized = 'posicao_pct,retencao_pct\n' + ''.join(f'{x:.4f},{y:.4f}\n' for x, y in points)
    with tempfile.TemporaryDirectory(prefix='ese-yt-') as tmp:  # nada chega a desempenho/ antes de a ferramenta terminar
        norm = Path(tmp) / 'retencao.csv'
        norm.write_text(normalized, encoding='utf-8', newline='')
        tool_args = [norm, '--duration', f'{duration:.3f}', '--json'] + (['--transcript', srt] if srt else [])
        result = run_tool('yt-retention', tool_args, json_out=True)
    if not srt:
        limits.append('SRT do episódio não encontrado: sem a fala em cada queda')
    cues = timeline.get('cues') or []
    scenes = timeline.get('scenes') or []
    scene_of = lambda t: next((s['id'] for s in scenes if s['t0'] <= t < s['t1']), '—')
    per_cue = []
    for cue in cues:
        a, b = interpolate(points, cue['t0'] / duration * 100), interpolate(points, min(cue['t1'], duration) / duration * 100)
        per_cue.append({'cue': cue['id'], 't0': cue['t0'], 'cena': cue.get('scene') or scene_of(cue['t0']), 'perda_pp': round(a - b, 2), 'texto': cue['text']})
    worst = sorted(per_cue, key=lambda c: -c['perda_pp'])[:5]
    outro = (timeline.get('outro') or {}).get('t0')
    lines = [f'# Retenção — {ident} — {when}', '',
             f'Fonte: `{Path(args.csv).name}` (export do YouTube Studio) × `timeline.json` ({duration:.1f} s) × `{srt.name if srt else "sem SRT"}`.', '',
             '## Resultado', '',
             f'- Perda nos primeiros 30 s: {result["hook_leak"]:.1f} pontos percentuais (retention.py: perda no gancho).',
             f'- Retenção final: {result["end"]:.1f} %' + (f'; no início da vinheta ({outro:.1f} s): {interpolate(points, outro / duration * 100):.1f} %.' if outro else '.'),
             f'- Perda média no meio: {result["slide_per_unit"] * 10:.2f} pontos a cada 10 % do vídeo.', '',
             '## Quedas mais fortes', '']
    for c in result['cliffs']:
        said = result['said'].get(str(c['from']), '')
        lines.append(f'- −{c["lost"]:.1f} pp em {c["at_seconds"]:.0f} s (cena {scene_of(c["at_seconds"])}): "{said}"')
    lines += ['' if result['cliffs'] else '- Nenhuma queda isolada acima de 0,8 pp.', '', '## Perda por fala (as cinco maiores)', '',
              '| Fala | Início | Cena | Perda (pp) | Texto |', '|---|---|---|---|---|']
    lines += [f'| {c["cue"]} | {c["t0"]:.1f} s | {c["cena"]} | {c["perda_pp"]:.2f} | {c["texto"][:80]} |' for c in worst]
    lines += ['', '## Limitações', ''] + [f'- {m}' for m in limits]
    lines += ['', '## Leitura', '',
              'Escolher uma única mudança para o próximo roteiro. Se o gancho e o meio estão estáveis, o problema provável é a embalagem (título e thumbnail).']
    out_dir.mkdir(parents=True, exist_ok=True)
    payload = {'.csv': normalized, '.md': '\n'.join(lines) + '\n',
               '.json': json.dumps({'resultado': result, 'por_fala': per_cue, 'limitacoes': limits}, ensure_ascii=False, indent=1)}
    for target in targets:
        target.write_text(payload[target.suffix], encoding='utf-8', newline='')
    print(payload['.md'])
    print(f'\nRelatório gravado em {targets[1].relative_to(ROOT).as_posix()}. Nada foi publicado nem alterado no episódio.')
    return 0


# ---------------------------------------------------------------- auditoria

def cmd_auditoria(_):
    _, rows = momentos_read(ROOT)
    published = [r for r in rows if r['Publicação'] != '—']
    reports = sorted((ROOT / 'desempenho').glob('*/retencao-*.md')) if (ROOT / 'desempenho').is_dir() else []
    produced = [r for r in rows if r['Status'] in ('PRODUZIDO', 'PUBLICADO')]
    print(f'{catalog_spec(ROOT)["rotulo"]}: {len(produced)} produzidos, {len(published)} com URL de publicação registrada.')
    print(f'Relatórios de retenção reais em desempenho/: {len(reports)}.')
    if len(published) < 3 or not reports:
        print('\nLimitação: sem pelo menos 3 vídeos publicados com URL e exportações do Studio, o yt-audit não tem dados '
              'reais do canal. Registrar as URLs no catálogo (somente com a URL do usuário) e exportar retenção, impressões e CTR.')
    print('\nTítulos produzidos, lidos como conjunto (yt-audit, passo 1):')
    for r in produced:
        print(f'  {r["ID"]}  {r["Título"]}  ({len(r["Título"])} caracteres)')
    return 0


def nonnegative_int(text):
    try:
        value = int(text)
    except ValueError:
        raise argparse.ArgumentTypeError(f'"{text}" não é um número inteiro.') from None
    if value < 0:
        raise argparse.ArgumentTypeError('não pode ser negativo.')
    return value


def date_argument(text):
    try:
        return parse_report_date(text)
    except ValueError as exc:
        raise argparse.ArgumentTypeError(str(exc)) from None


def bounded_number(low, high, kind=int):
    def parse(text):
        try:
            value = kind(text)
        except ValueError:
            raise argparse.ArgumentTypeError('informe um número válido.') from None
        if not low <= value <= high:
            raise argparse.ArgumentTypeError(f'o valor deve estar entre {low} e {high}.')
        return value
    return parse


def main(argv=None):
    sys.stdout.reconfigure(encoding='utf-8')
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = parser.add_subparsers(dest='cmd', required=True)
    sub.add_parser('check').set_defaults(fn=cmd_check)
    p = sub.add_parser('voz'); p.add_argument('--sync', action='store_true'); p.set_defaults(fn=cmd_voz)
    p = sub.add_parser('fila'); p.add_argument('--audiencia'); p.add_argument('--json', action='store_true')
    p.add_argument('--status', default=None, help='padrão: status sem manifesto do catálogo do canal'); p.set_defaults(fn=cmd_fila)
    p = sub.add_parser('recomendar', help='pesquisar pautas disponíveis com dados públicos e yt-viral, sem produzir vídeos')
    p.add_argument('--top', type=bounded_number(1, 10), default=3, help='quantidade máxima de recomendações (padrão: 3)')
    p.add_argument('--ids', help='opcional: pesquisar apenas estes IDs do catálogo, separados por vírgula (ex.: MH-009,MH-020 ou FIN-001,FIN-015)')
    p.add_argument('--por-tema', type=bounded_number(1, 10), default=3, help='máximo de vídeos correspondentes por tema (padrão: 3)')
    p.add_argument('--por-canal', type=bounded_number(4, 30), default=12, help='uploads de referência por canal/faixa, mínimo 4 (padrão: 12)')
    p.add_argument('--workers', type=bounded_number(1, 4), default=4, help='leituras públicas simultâneas (padrão: 4)')
    p.add_argument('--timeout', type=bounded_number(3, 45), default=20, help='limite de espera de cada leitura em segundos (padrão: 20)')
    p.add_argument('--min-multiplo', type=bounded_number(1, 100, float), default=2.0, help='múltiplo mínimo sobre a mediana amostral (padrão: 2)')
    p.add_argument('--min-canais', type=bounded_number(1, 10), default=2, help='canais distintos com evidência por recomendação (padrão: 2)')
    p.add_argument('--min-mediana', type=bounded_number(1, 1000000), default=100, help='mediana mínima das visualizações de referência (padrão: 100)')
    p.add_argument('--json', action='store_true', help='resultado estruturado; progresso somente em stderr')
    p.set_defaults(fn=cmd_recomendar)
    p = sub.add_parser('titulo'); p.add_argument('title', nargs='?'); p.add_argument('--slug'); p.set_defaults(fn=cmd_titulo)
    p = sub.add_parser('gancho'); p.add_argument('slug'); p.set_defaults(fn=cmd_gancho)
    p = sub.add_parser('ganchos', help='pontuar alternativas em português com o motor do yt-script')
    p.add_argument('arquivo', help='JSON com title/hooks ou lista de candidatos')
    p.add_argument('--titulo', help='título do episódio; obrigatório se o JSON for uma lista ou plano sem title')
    p.add_argument('--json', action='store_true'); p.set_defaults(fn=cmd_ganchos)
    p = sub.add_parser('roteiro', help='executar yt-script e validar roteiro completo antes da voz')
    p.add_argument('slug'); p.add_argument('--json', action='store_true')
    p.add_argument('--aprovar-escolha', action='store_true', help='aprovar exceção de escolha fora do top 2 (somente usuário)')
    p.add_argument('--human', action='store_true', help='aprovação registrada pelo usuário, nunca pelo agente')
    p.add_argument('--note', help='justificativa concreta da aprovação humana')
    p.set_defaults(fn=cmd_roteiro)
    p = sub.add_parser('retencao'); p.add_argument('slug'); p.add_argument('csv')
    p.add_argument('--visualizacoes', type=nonnegative_int)
    p.add_argument('--data', type=date_argument, help='AAAA-MM-DD, não futura; padrão: data local do computador')
    p.add_argument('--eixo', choices=('auto', 'porcentagem', 'segundos', 'fracao'), default='auto',
                   help='unidade da posição no export; auto pede --eixo quando houver ambiguidade')
    p.add_argument('--sobrescrever', action='store_true', help='substitui o relatório da mesma data (sem isso, recusa)')
    p.set_defaults(fn=cmd_retencao)
    sub.add_parser('auditoria').set_defaults(fn=cmd_auditoria)
    channel, argv = canais.pop_channel(sys.argv[1:] if argv is None else argv)
    if channel is not None:
        global ROOT, VOICE_SOURCE
        ROOT = canais.select(ROOT, channel)
        VOICE_SOURCE = ROOT / 'config' / 'voice.md'
    args = parser.parse_args(argv)
    if args.cmd == 'titulo' and not (args.title or args.slug):
        parser.error('informe o título ou --slug')
    if args.cmd == 'recomendar' and args.min_canais > args.por_tema:
        parser.error('--min-canais não pode superar --por-tema')
    return args.fn(args)


if __name__ == '__main__':
    sys.exit(main())

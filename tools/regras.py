"""Fonte única das regras do canal: perfis de formato, FPS do estilo e checks oficiais da vinheta.

Nenhuma outra ferramenta repete números de formato, duração, FPS ou contagem de cenas. O Lemo continua somente
leitura: os verificadores dele rodam sem alteração e o resultado é reavaliado aqui contra o perfil do episódio.
"""
import json
import math
import re
from pathlib import Path

from cache import digest_file, read_json

# Checks fixos do verificador oficial da vinheta (validate_integration.py) que dependem do perfil do episódio.
OFFICIAL_FORMAT = 'vídeo 1080×1920, 30 fps, H.264'
OFFICIAL_DURATION = 'duração dentro do padrão do canal (90–120 s)'
OFFICIAL_SCENES = 'entre 8 e 12 cenas narrativas'
# Teste de pixels pensado só para as faixas de interface do Shorts (9:16).
OFFICIAL_SHORTS_ONLY = ('nenhum vermelho/ciano da marca nas áreas de interface do Shorts',)
EXCEPTION_KINDS = {'duracao', 'formato', 'fps'}


def canal(root):
    return read_json(Path(root) / 'config/canal.json')


def _exception(manifest, kind):
    """Exceção editorial pedida pelo usuário: {tipo, valor, decisao, pedido_usuario:true}. A decisão é um arquivo real."""
    for item in manifest.get('exceptions', []):
        if isinstance(item, dict) and item.get('tipo') == kind:
            return item
    return None


def perfil(root, manifest, episode=None):
    """Perfil efetivo do episódio: perfil do canal, ampliado somente por exceções estruturadas e documentadas."""
    cfg = canal(root)
    name = manifest.get('perfil') or cfg['perfil_padrao']
    if name not in cfg['perfis']:
        raise ValueError(f'Perfil desconhecido: {name}. Disponíveis: ' + ', '.join(cfg['perfis']))
    result = dict(cfg['perfis'][name], nome=name)
    for kind in EXCEPTION_KINDS:
        item = _exception(manifest, kind)
        if not item:
            continue
        if not item.get('pedido_usuario') or not item.get('decisao'):
            raise ValueError(f'Exceção {kind} exige pedido_usuario=true e o arquivo da decisão.')
        if episode is not None and not (Path(episode) / item['decisao']).is_file():
            raise ValueError(f'Arquivo da decisão ausente: {item["decisao"]}')
        if kind == 'duracao':
            result['duration_range'] = list(item['valor'])
        elif kind == 'formato':
            result['width'], result['height'] = item['valor']
            result['shorts_zones'] = result['height'] > result['width']
        elif kind == 'fps':
            result['fps_excecao'] = item['valor']
    return result


def check_params(root, manifest, episode=None):
    """Lista de (nome, ok, evidência) de coerência entre params e perfil. Não impõe 30 fps."""
    params, out = manifest['params'], []
    prof = perfil(root, manifest, episode)
    out.append(('perfil do episódio', True, prof['nome']))
    out.append(('formato igual ao perfil', (params.get('width'), params.get('height')) == (prof['width'], prof['height']),
                f"{params.get('width')}x{params.get('height')}; perfil {prof['width']}x{prof['height']}"))
    lo, hi = prof['duration_range']
    dur = params.get('preferred_duration')
    out.append(('duração planejada dentro do perfil', isinstance(dur, (int, float)) and math.isfinite(dur) and lo <= dur <= hi,
                f'{dur} s; perfil {lo}–{hi} s'))
    target = params.get('lufs', canal(root)['lufs'])
    out.append(('alvo de loudness compatível com o validador oficial',
                isinstance(target, (int, float)) and math.isfinite(target) and -16.6 < target < -15.4,
                f'{target} LUFS; faixa do validador: -16,6 a -15,4. A medição final continua obrigatória.'))
    return out


def fps_check(root, manifest, lib):
    """O FPS é o que o estilo declara. Exige citação literal do STYLE.md/DEMO.md (ou DIRECTOR.md: padrão 24)."""
    params = manifest['params']
    fps = params.get('fps')
    ev = params.get('fps_evidence')
    if not isinstance(fps, int) or fps <= 0:
        return False, 'params.fps ausente. Definir o FPS de saída do estilo e citar a linha em params.fps_evidence.'
    exc = _exception(manifest, 'fps')
    if exc and exc.get('valor') == fps and exc.get('pedido_usuario') and exc.get('decisao'):
        return True, f'fps={fps} por exceção documentada ({exc["decisao"]}).'
    if not isinstance(ev, dict) or not ev.get('quote') or ev.get('file') not in ('STYLE.md', 'DEMO.md', 'DIRECTOR.md'):
        return False, ('params.fps_evidence deve ser {"file":"STYLE.md|DEMO.md|DIRECTOR.md","quote":"trecho literal"}; '
                       'sem citação o FPS do estilo não foi confirmado. Candidatas: ' + '; '.join(fps_candidates(lib, manifest.get('style'))[:4]))
    path = Path(lib) / ('DIRECTOR.md' if ev['file'] == 'DIRECTOR.md' else f"styles/{manifest.get('style')}/{ev['file']}")
    if not path.is_file() or ev['quote'] not in path.read_text(encoding='utf-8'):
        return False, f'A citação não aparece literalmente em {ev["file"]}.'
    numbers = [int(n) for n in re.findall(r'(\d+)\s*(?:fps|Hz)', ev['quote'], re.I)]
    if fps not in numbers:
        return False, f'A citação não contém {fps} fps.'
    if ev['file'] == 'DIRECTOR.md':
        style_text = (Path(lib) / 'styles' / str(manifest.get('style')) / 'STYLE.md').read_text(encoding='utf-8')
        if re.search(r'output[^\n]{0,60}\d+\s*fps', style_text, re.I) and fps == 24:
            return False, 'O STYLE.md tem linha de FPS de saída; citar o estilo, não o padrão do DIRECTOR.'
    return True, f'fps={fps}; citação de {ev["file"]} conferida.'


def fps_candidates(lib, style):
    """Linhas do estilo que mencionam fps, só para orientar quem escolhe e cita. Não decide nada."""
    found = []
    for name in ('STYLE.md', 'DEMO.md'):
        path = Path(lib) / 'styles' / str(style) / name
        if path.is_file():
            found += [f'{name}: {line.strip()[:140]}' for line in path.read_text(encoding='utf-8').splitlines()
                      if re.search(r'\bfps\b', line, re.I)]
    return found or ['(nenhuma linha de fps; padrão do DIRECTOR.md §1: 24 fps)']


def reclassify_official(root, manifest, episode, raw_checks, video):
    """Reavalia os três checks de formato/duração/cenas do verificador oficial contra o perfil.

    `video` = dict(width, height, fps, codec, duration) medido do MP4 final. Qualquer outra falha continua reprovando;
    as únicas outras dispensadas são as faixas de interface do Shorts, e só em perfil não vertical.
    """
    prof = perfil(root, manifest, episode)
    params = manifest['params']
    timeline = read_json(Path(episode) / 'timeline.json')
    lo, hi = prof['duration_range']
    result = []
    for check in raw_checks:
        name = check['check']
        item = dict(check, official_ok=check['ok'])
        if name == OFFICIAL_FORMAT:
            ok = ((video['width'], video['height'], video['codec']) == (prof['width'], prof['height'], 'h264')
                  and abs(video['fps'] - params['fps']) < .001)
            item.update(ok=ok, detail=f"{video['width']}x{video['height']} {video['fps']:g} fps {video['codec']}; "
                                      f"perfil {prof['nome']}: {prof['width']}x{prof['height']} a {params['fps']} fps")
        elif name == OFFICIAL_DURATION:
            item.update(ok=lo <= video['duration'] <= hi, detail=f"{video['duration']:.2f} s; perfil {lo}–{hi} s")
        elif name == OFFICIAL_SCENES:
            scenes = timeline['scenes']
            rng = prof.get('scenes_range')
            ok = bool(scenes) and (rng is None or rng[0] <= len(scenes) <= rng[1])
            item.update(ok=ok, detail=f'{len(scenes)} cenas; a quantidade vem da direção (planos em TREATMENT.md)')
        elif name.startswith(OFFICIAL_SHORTS_ONLY) and not prof.get('shorts_zones', True):
            item.update(ok=True, detail='não aplicável: perfil sem zonas do Shorts; ' + str(check.get('detail', '')))
        else:
            result.append(item)
            continue
        item['reclassificado_por'] = 'perfil ' + prof['nome']
        result.append(item)
    return result


def outro_checks(root, manifest, timeline):
    """Vinheta na timeline, antes do render: sem `outro`, o verificador oficial a trata como desativada e não a confere."""
    if manifest.get('pipeline_revision', 0) < 8 or not canal(root).get('official_outro'):
        return []
    number = lambda v: type(v) in (int, float) and math.isfinite(v)
    outro = timeline.get('outro')
    outro = outro if isinstance(outro, dict) else {}
    t0, length = outro.get('t0'), outro.get('duration')
    if outro.get('enabled') is not True or not number(t0) or not number(length) or length <= 0:
        return [('vinheta declarada na timeline', False, 'timeline.json exige outro com enabled: true, duration, t0 e question.')]
    out = [('vinheta declarada na timeline', True, f't0={t0}; duração {length} s'),
           ('vinheta ocupa o fim do vídeo', abs(t0 + length - timeline['duration']) < .001,
            f'{t0} + {length}; total {timeline["duration"]} s'),
           ('pergunta final declarada em outro.question', bool(outro.get('question')), str(outro.get('question')))]
    cues = timeline['cues']
    voice = max(c['speech_end'] for c in cues)
    out.append(('fala termina até 0,25 s depois do início da vinheta', voice <= t0 + .251, f'{voice} s; vinheta em {t0} s'))
    text = max(c['t1'] for c in cues)
    out.append(('última legenda sai até 0,5 s depois do início da vinheta', text <= t0 + .501, f'{text} s; vinheta em {t0} s'))
    return out


def seconds_range(text):
    """Lê intervalos m:ss, incluindo frações de segundo."""
    m = re.search(r'(\d{1,2}):(\d{2}(?:[.,]\d+)?)\s*[–—-]\s*(\d{1,2}):(\d{2}(?:[.,]\d+)?)', text)
    if not m:
        return None
    a, b, c, d = m.groups()
    b, d = float(b.replace(',', '.')), float(d.replace(',', '.'))
    if b >= 60 or d >= 60:
        return None
    return int(a) * 60 + b, int(c) * 60 + d


def thumbnail_size(root, manifest):
    """Vertical acompanha o vídeo; horizontal usa a largura de capa do canal."""
    w, h = manifest['params']['width'], manifest['params']['height']
    if w > h:
        width = canal(root)['thumbnail_horizontal_width']
        return width, round(width * h / w)
    return w, h


def treatment_checks(root, manifest, episode):
    """Confere estrutura e intervalos; a revisão de direção avalia o conteúdo."""
    cfg, prof = canal(root), perfil(root, manifest, episode)
    text = (Path(episode) / 'TREATMENT.md').read_text(encoding='utf-8')
    sections, current = {}, None
    for line in text.splitlines():
        if line.startswith('#'):
            current = re.sub(r'^#+\s*', '', line).strip().lower()
            sections[current] = []
        elif current is not None:
            sections[current].append(line)
    def body(*words):
        return '\n'.join(v for k, lines in sections.items() if any(w in k for w in words) for v in lines)
    out = []
    structures = len(re.findall(r'^#+\s*.*estrutura\s*[abc1-3]\b', text, re.I | re.M))
    out.append(('tratamento: três estruturas', structures >= 3, f'{structures} alternativas'))
    study = body('estudo do demo', 'estudo dos demos')
    stamps = set(re.findall(r'\b\d{1,2}:\d{2}\b', study))
    out.append(('tratamento: estudo temporal do demo', len(stamps) >= cfg['estudo_demo_min_instantes'],
                f'{len(stamps)} instantes citados'))
    rows = [(line, seconds_range(line)) for line in body('plano').splitlines()]
    shots = [(line, r) for line, r in rows if r]
    out.append(('tratamento: plano de planos com tempos', bool(shots), f'{len(shots)} planos; sem quantidade fixa'))
    long_shots = [r for line, r in shots if r[1] - r[0] > cfg['plano_max_segundos'] and 'justific' not in line.lower()]
    out.append(('nenhum plano acima do limite sem justificativa', not long_shots,
                f'limite {cfg["plano_max_segundos"]} s; {len(long_shots)} sem justificativa'))
    out.append(('tratamento: adaptação ao formato', bool(body('formato', 'vertical', 'horizontal').strip()),
                'seção preenchida; escala e legibilidade são avaliadas na revisão'))
    out.append(('tratamento: som e música planejados', bool(body('som', 'música', 'musica').strip()),
                'seção preenchida; decisões sonoras são avaliadas na revisão'))
    if manifest.get('pipeline_revision', 0) >= 7:
        ranges = [r for _, r in shots]
        malformed = [line for line, r in rows if re.search(r'\d+:\d+(?:[.,]\d+)?\s*[–—-]', line) and r is None]
        continuous = bool(ranges) and not malformed and abs(ranges[0][0]) < .01
        continuous = continuous and all(b > a >= 0 for a, b in ranges)
        continuous = continuous and all(abs(prev[1] - nxt[0]) < .05 for prev, nxt in zip(ranges, ranges[1:]))
        out.append(('tratamento: planos cobrem o filme sem lacunas ou sobreposições', continuous,
                    'intervalos desde 0:00 até o encerramento, incluindo a vinheta'))
        lo, hi = prof['duration_range']
        out.append(('tratamento: duração planejada no perfil', bool(ranges) and lo <= ranges[-1][1] <= hi,
                    f'último plano termina em {ranges[-1][1] if ranges else 0:g} s; perfil {lo}–{hi} s'))
    return out

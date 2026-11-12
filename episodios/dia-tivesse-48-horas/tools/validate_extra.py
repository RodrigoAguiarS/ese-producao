"""Verificações próprias do episódio (complemento dos checks oficiais): formato, cenas, stems, silêncio real, cues,
coerência roteiro × física × código, técnicas do estilo, provas atuais, determinismo, assinatura, thumbnail e poster.
Gera poster.jpg, VALIDATION.md e validation/extra-checks.json. Cada check traz evidência medida."""
import re
import sys

import numpy as np
import soundfile as sf
from PIL import Image

from common import *

T = read('timeline.json')
mp4 = P / f'{P.name}.mp4'
checks = []


def check(name, ok, evidence):
    checks.append({'name': name, 'ok': bool(ok), 'evidence': str(evidence)})


DUR = T['duration']
info = probe(mp4)
v = next(s for s in info['streams'] if s['codec_type'] == 'video')
dur = float(info['format']['duration'])
check('formato 1080×1920 30 fps H.264', v['width'] == 1080 and v['height'] == 1920 and v['codec_name'] == 'h264' and v['r_frame_rate'] == '30/1', f"{v['width']}x{v['height']} {v['r_frame_rate']} {v['codec_name']}")
check(f'duração {DUR:g} s (±0,1) dentro de 90–120 s', abs(dur - DUR) < .1 and 90 <= dur <= 120, f'{dur:.3f}')
sc = T['scenes']
check('dez cenas contíguas na grade de 0,5 s', len(sc) == 10 and all(abs(s['t0'] * 2 - round(s['t0'] * 2)) < 1e-6 for s in sc) and all(a['t1'] == b['t0'] for a, b in zip(sc, sc[1:])) and sc[-1]['t1'] == DUR, [s['t0'] for s in sc])
check('vinheta nos últimos 3 s, dentro da cena 10', T['outro']['t0'] == DUR - 3 and sc[-1]['t0'] < T['outro']['t0'] and not T['outro_plan'].get('warnings'), T['outro'])
for n in ['narracao', 'musica', 'efeitos', 'ambiencia', 'mix']:
    x, sr = sf.read(P / f'audio/{n}.wav')
    check(f'stem {n}: 48 kHz, {DUR:g} s, finito, sem clipping', sr == 48000 and abs(len(x) / sr - DUR) < .05 and float(abs(x).max()) < .999 and bool(np.isfinite(x).all()), f'pico {abs(x).max():.3f}')
mix, sr = sf.read(P / 'audio/mix.wav')
(a0, b0), (a1, b1) = T['silences']
s0 = float(np.abs(mix[round(a0 * sr):round(b0 * sr)]).max()); s1 = float(np.abs(mix[round(a1 * sr):round(b1 * sr)]).max())
check('silêncio real na chegada do tempo real e quase-silêncio antes da assinatura', s0 == 0 and s1 < .15, f'{a0}-{b0}: {s0}; {a1}-{b1}: {s1:.3f}')
cues = T['cues']
check('legendas sem sobreposição, ≥ 1,8 s e cobrindo a fala', all(b['t0'] >= a['t1'] - 1e-6 for a, b in zip(cues, cues[1:])) and all(c['t1'] - c['t0'] >= 1.8 for c in cues) and all(c['t1'] >= c['speech_end'] - 1e-6 for c in cues), len(cues))
check('fala termina antes da assinatura (t0 + 0,25 s)', cues[-1]['speech_end'] <= T['outro']['t0'] + .25, cues[-1]['speech_end'])
L = {l['id']: l for l in read('lines.json')}
check('pergunta da vinheta = última fala', read('outro.json')['question']['text'] == L['S10C']['text'] == cues[-1]['text'], L['S10C']['text'])
# coerência roteiro × física (fisica.json) × código
F = read('validation/fisica.json')
txt = ' '.join(l['text'] for l in L.values())
pairs = [('dias por ano ≈ 182', round(F['dias_por_ano_48h']) in (182, 183) and '182' in txt),
         ('mês lunar < 15 dias', F['mes_sinodico_em_dias_48h'] < 15 and 'menos de 15 dias' in txt),
         ('preamar a cada ~26 h', round(F['intervalo_preamares_48h_h']) == 26 and '26 horas' in txt and round(F['intervalo_preamares_hoje_h'] * 2) / 2 == 12.5),
         ('raio equatorial − polar 21 → ~5 km', round(F['diferenca_raio_eq_pol_hoje_km']) == 21 and round(F['diferenca_raio_eq_pol_48h_km_equilibrio']) == 5 and '21 quilômetros' in txt and 'uns cinco' in txt),
         ('Coriolis pela metade', F['coriolis_razao'] == .5 and 'pela metade' in txt),
         ('~5 bilhões de anos no ritmo atual', round(F['anos_ate_48h_no_ritmo_atual'] / 1e9) == 5 and '5 bilhões' in txt)]
check('números da narração conferem com validation/fisica.json', all(ok for _, ok in pairs), [n for n, ok in pairs if not ok] or [n for n, _ in pairs])
main = (P / 'src/main.js').read_text(encoding='utf-8'); world = (P / 'src/world.js').read_text(encoding='utf-8'); hud = (P / 'src/hud.js').read_text(encoding='utf-8'); post = (P / 'src/post.js').read_text(encoding='utf-8')
check('maré do código com período = metade do dia lunar de 48 h (fisica.json)', '25.74' in main and abs(F['intervalo_preamares_48h_h'] - 25.74) < .01, F['intervalo_preamares_48h_h'])
check('relógio de sol da praça usa o mesmo modelo do Sol (sunDirAt)', 'sunDirAt(hr)' in world, 'plazaTexture → sunDirAt(hr)')
check('exagero declarado na tela (elipses) e premissa dita na voz', 'ACHATAMENTO EXAGERADO 100×' in world and 'sempre girou assim' in L['S01B']['text'], 'rótulo no gramado + S01B')
tech = {'faixa tilt-shift seguindo o sujeito projetado': 'proj(b.at)' in main and 'bandY' in post,
        'gagueira de time-lapse 10 Hz com câmera lisa': 'Math.floor(u * 10 + 1e-6) / 10' in main,
        'speed drop ×3600 → ×1 (cena 9)': "s09: { h0" in main and '3599' in main,
        'relógio com leitura de velocidade': 'TIME-LAPSE' in hud and 'TEMPO REAL' in hud,
        'sombras de nuvem (só sombra)': 'colorWrite: false' in world and 'castShadow = true' in world,
        'rastros de luz de longa exposição': 'updateTrails' in main and 'AdditiveBlending' in main,
        'títulos no mundo': all(k in world for k in ('plazaTexture', 'parkTexture', 'signTexture'))}
check('técnicas do estilo presentes no código', all(tech.values()), [k for k, ok in tech.items() if ok])
check('sem mapas ou fronteiras (nenhum dado geográfico real no projeto)', not list((P / 'assets').glob('*.json')) and not re.search(r'naturalearth|geojson|topojson', main + world, re.I), 'assets sem dados geográficos')
strips = sorted(p.name for p in (P / 'strips').glob('*.jpg'))
check('tiras críticas geradas pela etapa proof', len(strips) >= 10, strips)
proof = read('validation/proof-index.json')
cur = {x: sha(P / x) for x in proof['source_hashes']}
check('provas atuais (hash das fontes igual ao índice da prova)', cur == proof['source_hashes'], 'proof-index.json × fontes atuais')
tmp1, tmp2 = P / 'stills/final/det1', P / 'stills/final/det2'
for d in (tmp1, tmp2):
    run([ENV['node'], LIB / 'core/render/still.mjs', P, '58.3', '--size', '1080x1920', '--out', d, '--prefix', 'f_'])
h1, h2 = sha(next(tmp1.glob('*.jpg'))), sha(next(tmp2.glob('*.jpg')))
check('determinismo: mesmo instante gera mesmo quadro', h1 == h2, f'{h1[:12]} / {h2[:12]}')
bad = [str(p.relative_to(P)) for p in P.rglob('*') if p.is_file() and p.suffix in ('.js', '.mjs', '.py', '.html', '.md', '.json', '.srt') and p.name not in ('CREDITS', 'validate_extra.py')
       and 'logs' not in p.parts and re.search(r'lemo ?lab|opus 5\.5', p.read_text(encoding='utf-8', errors='ignore'), re.I)]
check('sem assinatura da biblioteca no projeto (busca do DIRECTOR §11)', not bad, bad or 'nenhuma ocorrência')
# thumbnail (regra do canal em PRODUCAO.md)
th = P / 'thumbnail.jpg'; lay = read('validation/thumbnail-layout.json'); im = Image.open(th)
W_, H_ = M['params']['width'], M['params']['height']
check('thumbnail: JPEG no formato do vídeo', im.format == 'JPEG' and im.size == (W_, H_), f'{im.format} {im.size} vs {W_}x{H_}')
lw, mg = round(W_ * .15), round(W_ * .05); lg = lay['logo']
check('thumbnail: logo 15% da largura, margem 5%, canto inferior direito (layout)', (lg['w'], lg['x'], lg['y']) == (lw, W_ - mg - lw, H_ - mg - lw), lg)
logo = Image.open(LIB / 'assets/branding/logo-ese.png').convert('RGBA').resize((lw, lw), Image.LANCZOS)
la = np.asarray(logo, float)
cy_ = lambda a: (a[..., 2] > 200) & (a[..., 1] > 150) & (a[..., 0] < 140)
ys, xs = np.where(cy_(la) & (la[..., 3] > 200))
exp = tuple(int(v) for v in (xs.min() + lg['x'], ys.min() + lg['y'], xs.max() + lg['x'], ys.max() + lg['y']))
ta = np.asarray(im.convert('RGB'), float)[H_ - mg - lw - 10:, W_ - mg - lw - 10:]
ys2, xs2 = np.where(cy_(ta))
got = tuple(int(v) for v in (xs2.min() + W_ - mg - lw - 10, ys2.min() + H_ - mg - lw - 10, xs2.max() + W_ - mg - lw - 10, ys2.max() + H_ - mg - lw - 10)) if len(xs2) else None
check('thumbnail: logo medido em pixels no lugar esperado (anel ciano, ±4 px)', got is not None and max(abs(a - b) for a, b in zip(exp, got)) <= 4, f'esperado {exp}, medido {got}')
norm_ = lambda x: ' '.join(x.upper().split())
want = M['title'] if M['title'].strip().lower().startswith('e se') else 'E SE ' + M['title']
check('thumbnail: texto = "E SE" + título do episode.json (sem reescrever)', norm_(lay['text']) == norm_(want), f"{lay['text']} / título: {M['title']}")
tb = lay['title']
check('thumbnail: título com margem ≥ 58 px e fora das faixas do Shorts (250–1440 px)', tb['x'] >= 58 and tb['x'] + tb['w'] <= W_ - 58 and tb['y'] >= 250 and tb['y'] + tb['h'] <= 1440, tb)
small = np.asarray(im.convert('L').resize((270, round(270 * H_ / W_)), Image.LANCZOS), float)
k = 270 / W_; reg = small[int(tb['y'] * k):int((tb['y'] + tb['h']) * k), int(tb['x'] * k):int((tb['x'] + tb['w']) * k)]
check('thumbnail: contraste do título reduzido a 270 px (p99 − p50 da luma ≥ 120)', float(np.percentile(reg, 99) - np.percentile(reg, 50)) >= 120, f'{np.percentile(reg, 99) - np.percentile(reg, 50):.0f}')
check('thumbnail: recompõe um momento do vídeo (cena 2, praça do relógio)', 'cena 2' in lay.get('moment', '') and 'renderThumb' in main, lay.get('moment'))
run([ENV['ffmpeg'], '-y', '-v', 'error', '-ss', '12.0', '-i', mp4, '-frames:v', '1', '-q:v', '2', P / 'poster.jpg'])
check('poster extraído do MP4 final (cidade inteira com o Sol de 24 h, 12,0 s)', (P / 'poster.jpg').stat().st_size > 20000, (P / 'poster.jpg').stat().st_size)
ok = all(c['ok'] for c in checks)
write('validation/extra-checks.json', {'mp4_sha256': sha(mp4), 'checks': checks})
md = [f'# VALIDATION — {M["title"]}', '', f'Checagens do episódio: {"todas aprovadas" if ok else "HÁ FALHAS"} ({sum(c["ok"] for c in checks)}/{len(checks)}).', '',
      '| Check | Resultado | Evidência |', '|---|---|---|']
md += [f"| {c['name']} | {'ok' if c['ok'] else 'FALHA'} | {c['evidence'][:180].replace('|', '/')} |" for c in checks]
md += ['', 'Checks oficiais (integração da vinheta, layout, blackdetect, loudness, ASR) em `validation/technical-checks.json`.',
       'Ciência: `FACTS.md`. Leitura, comparações e limitações: `validation/visual-review.md`; som (sem audição humana): `validation/audio-review.md`; revisão final: `validation/final-review.md`.', '']
(P / 'VALIDATION.md').write_text('\n'.join(md), encoding='utf-8')
print('Extra:', sum(c['ok'] for c in checks), '/', len(checks))
sys.exit(0 if ok else 1)

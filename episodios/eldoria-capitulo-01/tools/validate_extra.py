"""Verificações próprias do Capítulo 1, com evidência medida: formato, duração, cenas em compasso, vinheta, stems, cues, silêncios reais,
técnicas do estilo no código, cor protegida, match cut, tiras e provas atuais, determinismo, luma mínima e poster.
Gera poster.jpg, VALIDATION.md e validation/extra-checks.json."""
import re
import subprocess
import sys

import numpy as np
import soundfile as sf

from common import *

T = read('timeline.json')
mp4 = P / f'{P.name}.mp4'
checks = []


def check(name, ok, evidence):
    checks.append({'name': name, 'ok': bool(ok), 'evidence': str(evidence)})


info = probe(mp4)
v = next(s for s in info['streams'] if s['codec_type'] == 'video')
dur = float(info['format']['duration'])
check('formato 1080×1920, 30 fps, H.264', (v['width'], v['height'], v['r_frame_rate'], v['codec_name']) == (1080, 1920, '30/1', 'h264'), f"{v['width']}x{v['height']} {v['r_frame_rate']} {v['codec_name']}")
check('duração 102 s (±0,1)', abs(dur - 102) < .1, f'{dur:.3f}')
bar = T['tempo']['bar']
check('dez cenas contíguas cortadas no compasso de 2 s', len(T['scenes']) == 10 and all(abs(s['t0'] / bar - round(s['t0'] / bar)) < 1e-6 for s in T['scenes'])
      and all(abs(a['t1'] - b['t0']) < 1e-9 for a, b in zip(T['scenes'], T['scenes'][1:])) and T['scenes'][-1]['t1'] == 102, [s['t0'] for s in T['scenes']])
check('vinheta dentro da duração (t0 = 99 s, sem avisos)', T['outro']['t0'] == 99 and not T['outro_plan'].get('warnings'), T['outro']['t0'])
for n in ['narracao', 'musica', 'efeitos', 'ambiencia', 'mix']:
    x, sr = sf.read(P / f'audio/{n}.wav')
    check(f'stem {n}: 48 kHz, 102 s, finito, sem clipping', sr == 48000 and abs(len(x) / sr - 102) < .05 and float(np.abs(x).max()) < .999 and bool(np.isfinite(x).all()), f'pico {np.abs(x).max():.3f}')
cues = T['cues']
check('legendas sem sobreposição e ≥ 1,8 s', all(b['t0'] >= a['t1'] - 1e-6 for a, b in zip(cues, cues[1:])) and all(c['t1'] - c['t0'] >= 1.8 for c in cues), len(cues))
mix, sr = sf.read(P / 'audio/mix.wav'); mus, _ = sf.read(P / 'audio/musica.wav')
db = lambda s: 20 * np.log10(np.sqrt(np.mean(s ** 2)) + 1e-12)
seg = mix[round(80.03 * sr):round(80.57 * sr)]
check('silêncio real 80,0–80,6 s antes do agarre (mix < −50 dBFS RMS)', db(seg) < -50, f'{db(seg):.1f} dBFS')
seg = mus[round(56.63 * sr):round(59.57 * sr)]
check('música zerada na hesitação 56,6–59,6 s (< −60 dBFS RMS)', db(seg) < -60, f'{db(seg):.1f} dBFS')
film = (P / 'src/film.js').read_text(encoding='utf-8'); px = (P / 'src/serie/px.js').read_text(encoding='utf-8'); ui = (P / 'src/serie/ui.js').read_text(encoding='utf-8')
tech = {'paleta por tabela (ECLIPSE_STEPS)': 'ECLIPSE_STEPS[n]' in film and 'export function eclipseStep' in px,
        'cor protegida (PROTECT, ouro 38–41)': 'PROTECT = new Set([38, 39, 40, 41])' in px,
        'encounter swirl': 'swirl(u,' in film and 'export function swirl' in px,
        'mosaico': 'mosaic(u,' in film, 'frente dourada por Bayer (pick)': 'const pick = (x, y)' in film,
        'menu com cursor que para na hesitação': 'bob = t < 56.6' in film and 'export function menu' in ui,
        'caixa de diálogo digitada com ▼': "'▼'" in ui, 'tremor 3–2–1 px': '[3, -3, 2, -2, 1, -1, 0, 0]' in film}
check('técnicas do estilo presentes no código', all(tech.values()), tech)
# cor protegida: o ouro nunca muda nas tabelas de eclipse
import json as _j
prot = all(f'#{h}' in px for h in ('b5651d', 'f2a81e', 'ffe066', 'fffbe0'))
check('ouro protegido definido e isento das tabelas (PROTECT.has em ECL)', prot and 'PROTECT.has(i) ? c' in px, 'px.js')
strips = sorted(p.name for p in (P / 'strips').glob('*.jpg'))
check('tiras críticas e match cut gerados', len(strips) >= 10 and 'match-cut-ouro.jpg' in strips, strips)
proof = read('validation/proof-index.json')
cur = {x: sha(P / x) for x in proof['source_hashes']}
check('provas atuais (hash das fontes igual ao índice)', cur == proof['source_hashes'], 'proof-index.json × fontes atuais')
tmp1, tmp2 = P / 'stills/final/det1', P / 'stills/final/det2'
for d in (tmp1, tmp2):
    run([ENV['node'], LIB / 'core/render/still.mjs', P, '83.4', '--size', '1080x1920', '--out', d, '--prefix', 'f_'])
h1, h2 = sha(next(tmp1.glob('*.jpg'))), sha(next(tmp2.glob('*.jpg')))
check('determinismo: o mesmo instante gera o mesmo quadro', h1 == h2, f'{h1[:12]} / {h2[:12]}')
r = subprocess.run([str(ENV['ffmpeg']), '-hide_banner', '-v', 'info', '-i', str(mp4), '-vf', 'signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-', '-an', '-f', 'null', '-'], capture_output=True, text=True, errors='replace')
ys = [float(x) for x in re.findall(r'YAVG=([\d.]+)', r.stdout)]
check('nenhum quadro com luma média < 16 (cenas escuras acima do preto)', ys and min(ys) >= 16, f'mínimo {min(ys) if ys else None:.1f}, {len(ys)} quadros')
run([ENV['ffmpeg'], '-y', '-v', 'error', '-ss', '83.6', '-i', mp4, '-frames:v', '1', '-q:v', '2', P / 'poster.jpg'])
check('poster extraído do MP4 final', (P / 'poster.jpg').stat().st_size > 20000, (P / 'poster.jpg').stat().st_size)
ok = all(c['ok'] for c in checks)
write('validation/extra-checks.json', {'mp4_sha256': sha(mp4), 'checks': checks})
md = ['# VALIDATION — A Última Chama de Eldoria · Capítulo 1', '', f'Checagens próprias do episódio: {"todas aprovadas" if ok else "HÁ FALHAS"}.', '',
      '| Check | Resultado | Evidência |', '|---|---|---|']
md += [f"| {c['name']} | {'ok' if c['ok'] else 'FALHA'} | {c['evidence'][:220].replace('|', '/')} |" for c in checks]
md += ['', 'Checks oficiais (integração da vinheta, layout, loudness, blackdetect, ASR) em `validation/technical-checks.json` e `validation/integration-checks.json`.',
       'Inspeções reais e limitações em `validation/visual-review.md`, `validation/audio-review.md` e `validation/final-review.md`.', '']
(P / 'VALIDATION.md').write_text('\n'.join(md), encoding='utf-8')
print('Extra:', sum(c['ok'] for c in checks), '/', len(checks))
sys.exit(0 if ok else 1)

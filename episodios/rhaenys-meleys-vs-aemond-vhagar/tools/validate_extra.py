"""Verificações próprias do episódio, com evidência medida: formato, stems, cues, silêncios, técnicas no código,
tiras, provas atuais, determinismo e poster. Gera poster.jpg, VALIDATION.md e validation/extra-checks.json."""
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
check('duração 105 s (±0,1)', abs(dur - 105) < .1, f'{dur:.3f}')
bar = T['tempo']['bar']
check('dez cenas cortadas no compasso de 2,5 s', len(T['scenes']) == 10 and all(abs(s['t0'] / bar - round(s['t0'] / bar)) < 1e-6 for s in T['scenes']), [s['t0'] for s in T['scenes']])
check('vinheta dentro da duração (t0 = 102 s, sem avisos)', T['outro']['t0'] == 102 and not T['outro_plan'].get('warnings'), T['outro']['t0'])
for n in ['narracao', 'musica', 'efeitos', 'ambiencia', 'mix']:
    x, sr = sf.read(P / f'audio/{n}.wav')
    check(f'stem {n}: 48 kHz, 105 s, finito, sem clipping', sr == 48000 and abs(len(x) / sr - 105) < .05 and float(np.abs(x).max()) < .999 and bool(np.isfinite(x).all()), f'pico {np.abs(x).max():.3f}')
cues = T['cues']
check('legendas sem sobreposição e ≥ 1,8 s', all(b['t0'] >= a['t1'] - 1e-6 for a, b in zip(cues, cues[1:])) and all(c['t1'] - c['t0'] >= 1.8 for c in cues), len(cues))
mix, sr = sf.read(P / 'audio/mix.wav')
for a, b in [(29.4, 30.0), (80.0, 80.6)]:
    seg = mix[round((a + .03) * sr):round((b - .03) * sr)]
    db = 20 * np.log10(np.sqrt(np.mean(seg ** 2)) + 1e-12)
    check(f'silêncio real {a}–{b} s (mix < −50 dBFS RMS)', db < -50, f'{db:.1f} dBFS')
film = (P / 'src/film.js').read_text(encoding='utf-8')
main = (P / 'src/main.js').read_text(encoding='utf-8')
toon = (P / 'src/toon.js').read_text(encoding='utf-8')
tech = {'impacto (impactFrame)': 'impactFrame(' in film, 'harmony (still)': 'mode.still' in film, 'rim duro (rimShift)': 'rimShift' in toon,
        'faixa de luz (band)': 'band:' in film, 'flare': 'sunFlare' in film, 'tracking de fita': 'crt.track' in main, 'título cromado': 'createLinearGradient' in main}
check('técnicas do estilo presentes no código', all(tech.values()), tech)
strips = sorted(p.name for p in (P / 'strips').glob('*.jpg'))
check('tiras críticas geradas', len(strips) >= 10, strips)
proof = read('validation/proof-index.json')
cur = {x: sha(P / x) for x in proof['source_hashes']}
check('provas atuais (hash das fontes igual ao índice)', cur == proof['source_hashes'], 'proof-index.json × fontes atuais')
tmp1, tmp2 = P / 'stills/final/det1', P / 'stills/final/det2'
for d in (tmp1, tmp2):
    run([ENV['node'], LIB / 'core/render/still.mjs', P, '64.4', '--size', '1080x1920', '--out', d, '--prefix', 'f_'])
h1, h2 = sha(next(tmp1.glob('*.jpg'))), sha(next(tmp2.glob('*.jpg')))
check('determinismo: o mesmo instante gera o mesmo quadro', h1 == h2, f'{h1[:12]} / {h2[:12]}')
r = subprocess.run([str(ENV['ffmpeg']), '-hide_banner', '-v', 'info', '-i', str(mp4), '-vf', 'signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-', '-an', '-f', 'null', '-'], capture_output=True, text=True, errors='replace')
ys = [float(x) for x in re.findall(r'YAVG=([\d.]+)', r.stdout)]
check('nenhum quadro com luma média < 16 (cenas escuras acima do preto)', ys and min(ys) >= 16, f'mínimo {min(ys) if ys else None:.1f}, {len(ys)} quadros')
run([ENV['ffmpeg'], '-y', '-v', 'error', '-ss', '83.5', '-i', mp4, '-frames:v', '1', '-q:v', '2', P / 'poster.jpg'])
check('poster extraído do MP4 final', (P / 'poster.jpg').stat().st_size > 20000, (P / 'poster.jpg').stat().st_size)
ok = all(c['ok'] for c in checks)
write('validation/extra-checks.json', {'mp4_sha256': sha(mp4), 'checks': checks})
md = ['# VALIDATION — Rhaenys e Meleys vs. Aemond e Vhagar', '', f'Checagens próprias do episódio: {"todas aprovadas" if ok else "HÁ FALHAS"}.', '',
      '| Check | Resultado | Evidência |', '|---|---|---|']
md += [f"| {c['name']} | {'ok' if c['ok'] else 'FALHA'} | {c['evidence'][:200].replace('|', '/')} |" for c in checks]
md += ['', 'Checks oficiais (integração da vinheta, layout, loudness, blackdetect, ASR) em `validation/technical-checks.json` e `validation/integration-checks.json`.',
       'Inspeções reais e limitações em `validation/visual-review.md`, `validation/audio-review.md` e `validation/final-review.md`. Não houve audição: ver audio-review.', '']
(P / 'VALIDATION.md').write_text('\n'.join(md), encoding='utf-8')
print('Extra:', sum(c['ok'] for c in checks), '/', len(checks))
sys.exit(0 if ok else 1)

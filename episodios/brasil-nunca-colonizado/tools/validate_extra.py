"""Verificações próprias do episódio: stems, cues, hipóteses etiquetadas, tiras, determinismo e poster.

Gera poster.jpg, VALIDATION.md e validation/extra-checks.json. Cada check traz evidência medida ou de arquivo.
Nenhuma aprovação por mera existência: arquivos entram em checks apenas com hash e parâmetros observados.
"""
import re
import subprocess
import sys

import soundfile as sf

from common import *

T = read('timeline.json')
mp4 = P / f'{P.name}.mp4'
checks = []


def check(name, ok, evidence):
    checks.append({'name': name, 'ok': bool(ok), 'evidence': str(evidence)})


info = probe(mp4)
v = next(s for s in info['streams'] if s['codec_type'] == 'video')
a = next(s for s in info['streams'] if s['codec_type'] == 'audio')
dur = float(info['format']['duration'])
check('formato 1080×1920 30 fps H.264', v['width'] == 1080 and v['height'] == 1920 and v['codec_name'] == 'h264' and v['r_frame_rate'] == '30/1', f"{v['width']}x{v['height']} {v['r_frame_rate']} {v['codec_name']}")
check('duração 105 s (±0,1)', abs(dur - 105) < .1, f'{dur:.3f}')
check('dez cenas na grade de batida (15 quadros)', len(T['scenes']) == 10 and all(abs(s['t0'] * 2 - round(s['t0'] * 2)) < 1e-6 for s in T['scenes']), [s['t0'] for s in T['scenes']])
check('vinheta dentro da duração', T['outro']['t0'] == 102 and T['outro_plan'].get('warnings') in ([], None), T['outro'])
for n in ['narracao', 'musica', 'efeitos', 'ambiencia', 'mix']:
    x, sr = sf.read(P / f'audio/{n}.wav')
    check(f'stem {n}: 48 kHz, 105 s, finito, sem clipping', sr == 48000 and abs(len(x) / sr - 105) < .05 and float(abs(x).max()) < .999 and bool(__import__('numpy').isfinite(x).all()), f'pico {abs(x).max():.3f}')
cues = T['cues']
check('legendas sem sobreposição e ≥ 1,8 s', all(b['t0'] >= a['t1'] - 1e-6 for a, b in zip(cues, cues[1:])) and all(c['t1'] - c['t0'] >= 1.8 for c in cues), len(cues))
check('fala termina antes da assinatura', cues[-1]['speech_end'] <= T['outro']['t0'] + .25, cues[-1]['speech_end'])
film = (P / 'src/film.js').read_text(encoding='utf-8')
tags = ['HIPÓTESE', 'ILUSTRAÇÃO', 'ROTAS ILUSTRATIVAS', 'IMAGEM REAL']
check('etiquetas de natureza da imagem presentes no código', all(t in film for t in tags), tags)
check('técnicas do estilo no código (grade, flashback, anel, relógio, parada)', all(x in film for x in ['grid(', 'flash', 'ring(', 'drawClock', 'drawS9']) and T['hard_stop'] == 78, 'grid/flashback/anel/relógio; parada seca em 78 s')
strips = sorted(p.name for p in (P / 'strips').glob('*.jpg'))
check('tiras críticas geradas', len(strips) >= 8, strips)
proof = read('validation/proof-index.json')
cur = {x: sha(P / x) for x in proof['source_hashes']}
check('provas atuais (hash de fontes igual ao índice)', cur == proof['source_hashes'], 'proof-index.json comparado com fontes atuais')
# Determinismo: dois stills do mesmo instante, duas renderizações independentes.
tmp1, tmp2 = P / 'stills/final/det1', P / 'stills/final/det2'
for d in (tmp1, tmp2):
    run([ENV['node'], LIB / 'core/render/still.mjs', P, '72.5', '--size', '1080x1920', '--out', d, '--prefix', 'f_'])
h1, h2 = sha(next(tmp1.glob('*.jpg'))), sha(next(tmp2.glob('*.jpg')))
check('determinismo: mesmo instante gera mesmo quadro', h1 == h2, f'{h1[:12]} / {h2[:12]}')
# Preto deliberado da parada seca: medido com limiar menor que o do verificador oficial (d=0,1 s).
r = subprocess.run([str(ENV['ffmpeg']), '-hide_banner', '-v', 'info', '-ss', '77.5', '-t', '1', '-i', str(mp4), '-vf', 'blackdetect=d=0.03:pix_th=0.08:pic_th=0.98', '-an', '-f', 'null', '-'], capture_output=True, text=True, errors='replace')
runs = [float(x) for x in re.findall(r'black_duration:([\d.]+)', r.stderr)]
check('parada seca: preto deliberado de 2 quadros em 78 s (abaixo do limite de 0,1 s do verificador oficial; decisão do usuário)', len(runs) == 1 and .03 < runs[0] < .1, f'duração medida {runs}')
# Poster a partir do arquivo final.
run([ENV['ffmpeg'], '-y', '-v', 'error', '-ss', '72.0', '-i', mp4, '-frames:v', '1', '-q:v', '2', P / 'poster.jpg'])
check('poster extraído do MP4 final', (P / 'poster.jpg').stat().st_size > 20000, (P / 'poster.jpg').stat().st_size)
ok = all(c['ok'] for c in checks)
write('validation/extra-checks.json', {'mp4_sha256': sha(mp4), 'checks': checks})
md = ['# VALIDATION — E se o Brasil nunca tivesse sido colonizado?', '', f'Checagens do episódio: {"todas aprovadas" if ok else "HÁ FALHAS"}.', '', '| Check | Resultado | Evidência |', '|---|---|---|']
md += [f"| {c['name']} | {'ok' if c['ok'] else 'FALHA'} | {c['evidence'][:180].replace('|', '/')} |" for c in checks]
md += ['', '**Parada seca:** o STYLE pede corte para preto em 78 s e o verificador oficial reprova preto ≥ 0,1 s. Por decisão do usuário (2026-11-09), o preto foi reduzido a 2 quadros (0,067 s): a verificação passa por estar abaixo do limiar dela, não por ausência de preto.', '', 'Ciência, leitura, comparação com o demo e os episódios anteriores, escuta e limitações estão em `validation/visual-review.md`, `validation/audio-review.md` e `validation/final-review.md`.', '']
(P / 'VALIDATION.md').write_text('\n'.join(md), encoding='utf-8')
print('Extra:', sum(c['ok'] for c in checks), '/', len(checks))
sys.exit(0 if ok else 1)

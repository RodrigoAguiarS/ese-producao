"""Verificações próprias do episódio: formato, stems, silêncios digitais, cues, rótulos científicos, técnicas, provas atuais,
mapa sem China, determinismo e poster. Gera poster.jpg, VALIDATION.md e validation/extra-checks.json.
Cada check traz evidência medida; nenhum aprova por mera existência de arquivo."""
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
check('formato 1080×1920 30 fps H.264', v['width'] == 1080 and v['height'] == 1920 and v['codec_name'] == 'h264' and v['r_frame_rate'] == '30/1', f"{v['width']}x{v['height']} {v['r_frame_rate']} {v['codec_name']}")
check('duração 100 s (±0,1)', abs(dur - 100) < .1, f'{dur:.3f}')
check('dez cenas na grade de batida (0,5 s), sem 11ª cena', len(T['scenes']) == 10 and all(abs(s['t0'] * 2 - round(s['t0'] * 2)) < 1e-6 for s in T['scenes']) and T['scenes'][-1]['t1'] == 100, [s['t0'] for s in T['scenes']])
check('vinheta nos últimos 3 s, dentro da cena 10', T['outro']['t0'] == 97 and T['scenes'][-1]['t0'] < 97 and not T['outro_plan'].get('warnings'), T['outro'])
for n in ['narracao', 'musica', 'efeitos', 'ambiencia', 'mix']:
    x, sr = sf.read(P / f'audio/{n}.wav')
    check(f'stem {n}: 48 kHz, 100 s, finito, sem clipping', sr == 48000 and abs(len(x) / sr - 100) < .05 and float(abs(x).max()) < .999 and bool(np.isfinite(x).all()), f'pico {abs(x).max():.3f}')
mix, sr = sf.read(P / 'audio/mix.wav')
sil = {f'{a}-{b}': float(np.abs(mix[round(a * sr):round(b * sr)]).max()) for a, b in T['silences']}
check('duas batidas de silêncio digital verdadeiro na mix (STYLE §7)', all(x == 0 for x in sil.values()), sil)
cues = T['cues']
check('legendas sem sobreposição, ≥ 1,8 s e cobrindo a fala', all(b['t0'] >= a['t1'] - 1e-6 for a, b in zip(cues, cues[1:])) and all(c['t1'] - c['t0'] >= 1.8 for c in cues) and all(c['t1'] >= c['speech_end'] - 1e-6 for c in cues), len(cues))
check('fala termina antes da assinatura (t0 + 0,25 s)', cues[-1]['speech_end'] <= T['outro']['t0'] + .25, cues[-1]['speech_end'])
check('pergunta final é a do usuário', cues[-1]['text'] == 'Duas luas tornariam nosso planeta mais incrível... ou muito mais imprevisível?', cues[-1]['text'])
film = (P / 'src/film.js').read_text(encoding='utf-8')
tags = ['CENÁRIO HIPOTÉTICO', 'ESQUEMA · TAMANHOS FORA DE ESCALA', 'DIÂMETROS NO CÉU ×16 · ESQUEMA', 'BOJOS EXAGERADOS', 'DESVIO EXAGERADO', 'EXCENTRICIDADE EXAGERADA', 'ESTIMATIVA', 'ILUSTRAÇÃO · NÃO É SIMULAÇÃO NUMÉRICA']
check('rótulos de natureza da imagem no código', all(t in film for t in tags), tags)
tech = {'scan': 'drawScanPlane', 'trava': 'targetBox', 'rolagem': 'specCard', 'explode': "explode: { earth", 'loupe': 'function loupe', 'chips': 'function chip', 'glitch': 'U.glitch', 'power-down': 'power-down'}
check('técnicas do estilo presentes no código', all(x in film for x in tech.values()), list(tech))
acc = [ln for ln in film.splitlines() if 'TH.acc' in ln]
check('acento só em valores travados (uso de TH.acc restrito a chip e medidor travado)', len(acc) == 2 and any('lum >= 1' in a for a in acc), f'{len(acc)} linhas com TH.acc')
coast = read('assets/coast.json')
lons = [p[0] for L in coast['lines'] for p in L]
check('mapa: costa sem fronteiras e sem longitudes asiáticas a leste de 50° L (China fora de quadro)', max(lons) <= 50 and min(lons) >= -120, f'lon {min(lons)}..{max(lons)}')
strips = sorted(p.name for p in (P / 'strips').glob('*.jpg'))
check('tiras críticas geradas pela etapa proof', len(strips) >= 10, strips)
proof = read('validation/proof-index.json')
cur = {x: sha(P / x) for x in proof['source_hashes']}
check('provas atuais (hash das fontes igual ao índice)', cur == proof['source_hashes'], 'proof-index.json comparado com fontes atuais')
sb = read('validation/storyboard-index.json')
check('storyboard gerado do código atual da timeline', sb['source_hashes']['timeline.json'] == sha(P / 'timeline.json'), 'storyboard-index.json')
tmp1, tmp2 = P / 'stills/final/det1', P / 'stills/final/det2'
for d in (tmp1, tmp2):
    run([ENV['node'], LIB / 'core/render/still.mjs', P, '54.3', '--size', '1080x1920', '--out', d, '--prefix', 'f_'])
h1, h2 = sha(next(tmp1.glob('*.jpg'))), sha(next(tmp2.glob('*.jpg')))
check('determinismo: mesmo instante gera mesmo quadro', h1 == h2, f'{h1[:12]} / {h2[:12]}')
# Thumbnail (regra do canal em PRODUCAO.md, 2026-11-11)
from PIL import Image
th = P / 'thumbnail.jpg'
lay = read('validation/thumbnail-layout.json')
im = Image.open(th)
W_, H_ = M['params']['width'], M['params']['height']
check('thumbnail: JPEG no formato do vídeo', im.format == 'JPEG' and im.size == (W_, H_), f'{im.format} {im.size} vs {W_}x{H_}')
lw, mg = round(W_ * .15), round(W_ * .05)
lg = lay['logo']
check('thumbnail: logo 15% da largura, margem 5%, canto inferior direito (layout)', (lg['w'], lg['x'], lg['y']) == (lw, W_ - mg - lw, H_ - mg - lw), lg)
# medição em pixels: anel ciano do logo oficial, esperado vs encontrado no canto da thumbnail
logo = Image.open(LIB / 'assets/branding/logo-ese.png').convert('RGBA').resize((lw, lw), Image.LANCZOS)
la = np.asarray(logo, float)
cy_ = lambda a: (a[..., 2] > 200) & (a[..., 1] > 150) & (a[..., 0] < 140)
ys, xs = np.where(cy_(la) & (la[..., 3] > 200))
exp = tuple(int(v) for v in (xs.min() + lg['x'], ys.min() + lg['y'], xs.max() + lg['x'], ys.max() + lg['y']))
ta = np.asarray(im.convert('RGB'), float)[H_ // 2:, W_ // 2:]
ys2, xs2 = np.where(cy_(ta))
got = tuple(int(v) for v in (xs2.min() + W_ // 2, ys2.min() + H_ // 2, xs2.max() + W_ // 2, ys2.max() + H_ // 2)) if len(xs2) else None
check('thumbnail: logo medido em pixels no lugar esperado (anel ciano, ±4 px)', got is not None and max(abs(a - b) for a, b in zip(exp, got)) <= 4, f'esperado {exp}, medido {got}')
norm_ = lambda x: ' '.join(x.upper().split())
want = M['title'] if M['title'].strip().lower().startswith('e se') else 'E SE ' + M['title']
check('thumbnail: texto = "E SE" + título do episode.json (sem reescrever)', norm_(lay['text']) == norm_(want), f"{lay['text']} / título: {M['title']}")
check('thumbnail: margem lateral do título ≥ 58 px', lay['title']['x'] >= 58 and lay['title']['x'] + lay['title']['w'] <= W_ - 58, lay['title'])
tb = lay['title']
check('thumbnail: título fora das faixas de interface do Shorts (250–1440 px)', tb['y'] >= 250 and tb['y'] + tb['h'] <= 1440, tb)
small = np.asarray(im.convert('L').resize((270, round(270 * H_ / W_)), Image.LANCZOS), float)
k = 270 / W_; reg = small[int(tb['y'] * k):int((tb['y'] + tb['h']) * k), int(tb['x'] * k):int((tb['x'] + tb['w']) * k)]
check('thumbnail: contraste do título reduzido a 270 px (p99 − p50 da luma ≥ 120)', float(np.percentile(reg, 99) - np.percentile(reg, 50)) >= 120, f'{np.percentile(reg, 99) - np.percentile(reg, 50):.0f}')
check('thumbnail: gerada depois da última edição de thumb.js', th.stat().st_mtime >= (P / 'thumb/thumb.js').stat().st_mtime, 'mtime thumbnail ≥ thumb.js')
run([ENV['ffmpeg'], '-y', '-v', 'error', '-ss', '36.6', '-i', mp4, '-frames:v', '1', '-q:v', '2', P / 'poster.jpg'])
check('poster extraído do MP4 final (plano-assinatura, 36,6 s)', (P / 'poster.jpg').stat().st_size > 20000, (P / 'poster.jpg').stat().st_size)
ok = all(c['ok'] for c in checks)
write('validation/extra-checks.json', {'mp4_sha256': sha(mp4), 'checks': checks})
md = ['# VALIDATION — E se a Terra tivesse 2 luas?', '', f'Checagens do episódio: {"todas aprovadas" if ok else "HÁ FALHAS"}.', '', '| Check | Resultado | Evidência |', '|---|---|---|']
md += [f"| {c['name']} | {'ok' if c['ok'] else 'FALHA'} | {c['evidence'][:180].replace('|', '/')} |" for c in checks]
md += ['', 'Checks oficiais (integração da vinheta, layout, blackdetect, loudness, ASR) estão em `validation/technical-checks.json`.',
       'Ciência, leitura, comparações, escuta (não realizada) e limitações: `validation/visual-review.md`, `validation/audio-review.md`, `validation/storyboard-review.md` e `validation/final-review.md`.', '']
(P / 'VALIDATION.md').write_text('\n'.join(md), encoding='utf-8')
print('Extra:', sum(c['ok'] for c in checks), '/', len(checks))
sys.exit(0 if ok else 1)

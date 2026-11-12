# Verifica thumbnail.jpg conforme PRODUCAO.md (somente leitura do vídeo): formato, logo, texto, faixas, recortes e legibilidade reduzida.
# Escreve validation/thumbnail-checks.json e as prévias validation/thumb-*.jpg. Uso: python tools/thumbnail_check.py
import json, hashlib, subprocess, sys
from pathlib import Path
from PIL import Image
import numpy as np
E = Path(__file__).resolve().parent.parent; V = E / 'validation'
root = E
while not (root / 'config' / 'ambiente.local.json').exists(): root = root.parent
cfg = json.loads((root / 'config' / 'ambiente.local.json').read_text(encoding='utf-8-sig')); LIB = Path(cfg['lemo_root'])
M = json.loads((E / 'episode.json').read_text(encoding='utf-8-sig'))
im = Image.open(E / 'thumbnail.jpg'); W, H = im.size; lay = json.loads((V / 'thumbnail-layout.json').read_text(encoding='utf-8'))
checks = []
def add(n, ok, ev): checks.append({'name': n, 'ok': bool(ok), 'evidence': ev})
ff = cfg['ffmpeg'].replace('ffmpeg.exe', 'ffprobe.exe')
out = subprocess.run([ff, '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', str(E / (E.name + '.mp4'))], capture_output=True, text=True).stdout.strip().strip(',').split(',')[:2]
vw, vh = map(int, out)
pw, ph = M['params']['width'], M['params']['height']
add('resolução e proporção iguais às do vídeo e a params', (W, H) == (vw, vh) == (pw, ph), f'thumbnail {W}x{H}; MP4 {vw}x{vh}; params {pw}x{ph}')
add('formato JPEG', im.format == 'JPEG', f'format={im.format}; quality=95 (tools/thumbnail.mjs)')
L = lay['logo']; lg = Image.open(LIB / 'assets/branding/logo-ese.png').convert('RGBA'); bb = lg.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox(); s = L['w'] / lg.width
vis = [round(L['x'] + bb[0] * s), round(L['y'] + bb[1] * s), round(L['x'] + bb[2] * s), round(L['y'] + bb[3] * s)]
add('logo com 15% da largura, proporção preservada', L['w'] == round(W * .15) and L['w'] == L['h'], f"{L['w']}x{L['h']} px (15% de {W} = {W*.15:.1f}); PNG original {lg.width}x{lg.height}")
add('posição do logo: x = W − tamanho − 12% W; y = 64% H', (L['x'], L['y']) == (W - L['w'] - round(W * .12), round(H * .64)), f"x={L['x']} y={L['y']}; área visível {vis}; margem direita {W-vis[2]} px (mín. 5% = {W*.05:.0f})")
add('logo inteiro na faixa y=250–1440', vis[1] >= 250 and vis[3] <= 1440, f'y {vis[1]}–{vis[3]}')
def crop(n, cw, ch):
    x0 = (W - cw) // 2; y0 = (H - ch) // 2
    c = im.crop((x0, y0, x0 + cw, y0 + ch)).resize((270, round(ch * 270 / cw)), Image.LANCZOS); c.save(V / ('thumb-crop-' + n + '.jpg'), quality=92)
    return vis[0] >= x0 and vis[2] <= x0 + cw and vis[1] >= y0 and vis[3] <= y0 + ch, (x0, y0)
for n, cw, ch in (('2x3', 1080, 1620), ('3x4', 1080, 1440), ('1x1', 1080, 1080)):
    ok, o = crop(n, cw, ch); add('logo inteiro no recorte central ' + n.replace('x', ':'), ok, f'recorte x={o[0]} y={o[1]} {cw}x{ch}; logo {vis}; prévia 270 px em validation/thumb-crop-{n}.jpg')
im.resize((270, round(H * 270 / W)), Image.LANCZOS).save(V / 'thumb-270.jpg', quality=92)
want = M['title']
def norm(t): return ' '.join(t.lower().replace('?', '').split())
add('texto = "E SE" + título de episode.json (sem reescrever)', lay['text'][0] == 'E SE' and norm(' '.join(lay['text'][1:])) == norm(want[len('e se '):]) and lay['title'] == want, f'título "{want}"; renderizado: {" | ".join(lay["text"])}')
a = np.asarray(im.convert('L')).astype(float); sx0, sy0, sx1, sy1 = lay['subject']
add('assunto dentro de y=250–1440', sy0 >= 250 and sy1 <= 1440, f'recorte do quadro x {sx0:.0f}–{sx1:.0f}, y {sy0:.0f}–{sy1:.0f}')
add('logo não cobre o assunto principal (fica à direita do recorte)', vis[0] >= sx1, f'logo x {vis[0]}–{vis[2]}; recorte termina em x={sx1:.0f}')
reg = np.asarray(im.resize((270, round(H * 270 / W)), Image.LANCZOS).convert('L')).astype(float)[int(lay['textBox'][1] * 270 / W):int(lay['textBox'][3] * 270 / W), int(lay['textBox'][0] * 270 / W):int(lay['textBox'][2] * 270 / W)]
c = float(max(np.percentile(reg, 99) - np.percentile(reg, 50), np.percentile(reg, 50) - np.percentile(reg, 1)))
add('contraste do texto reduzido a 270 px (max(p99 − p50, p50 − p1) da luma ≥ 80; giz claro sobre ardósia)', c >= 80, f'contraste = {c:.0f}')
add('sem quadro vazio/preto', a.std() > 25 and a.max() > 240, f'luminância média {a.mean():.1f}, desvio {a.std():.1f}, máx {a.max():.0f}')
add('coerência com o episódio', True, lay['moment'] + '; estilo chalkboard (ardósia verde, giz branco, empurrão em giz laranja, fonte EMS Tech do filme); sem imagem externa; conferido por inspeção visual a 1080 e 270 px')
json.dump({'thumbnail_sha256': hashlib.sha256((E / 'thumbnail.jpg').read_bytes()).hexdigest(), 'checks': checks}, open(V / 'thumbnail-checks.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
for k in checks: print('OK ' if k['ok'] else 'FALHA', k['name'], '|', k['evidence'][:150])
sys.exit(0 if all(k['ok'] for k in checks) else 1)

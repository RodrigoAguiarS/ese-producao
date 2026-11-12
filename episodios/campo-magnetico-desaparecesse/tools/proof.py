"""Prova visual barata: 3 quadros reais do código (um é o plano-assinatura), folha de contato com 2 quadros por cena e comparação
com o poster do demo oficial e com as folhas de contato dos dois episódios anteriores. Não aprova nada: gera as imagens para inspeção real.
Saída: style-proof.jpg, contact-sheet.jpg, comparacao.jpg, stills/p_*.jpg, validation/proof-frames.json"""
import json
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw

P = Path(__file__).resolve().parents[1]
ROOT = P.parents[1]
ENV = json.loads((ROOT / 'config/ambiente.local.json').read_text(encoding='utf-8-sig'))
LIB = Path(ENV['lemo_root'])
TL = json.loads((P / 'timeline.json').read_text(encoding='utf-8'))
manifest = json.loads((P / 'episode.json').read_text(encoding='utf-8'))
STYLE = manifest['style']
sc = {s['id']: s for s in TL['scenes']}
cue = {c['id']: c for c in TL['takes']}


def frames():
    """Dois quadros por cena, em instantes que mostram a ação principal (derivados da timeline)."""
    f = {1: [3.0, cue['s01_2']['t0'] + 2.4], 2: [cue['s02_1']['t0'] + 1.8, cue['s02_2']['t0'] + 2.0],
         3: [cue['s03_1']['t0'] + 1.0, cue['s03_2']['t0'] + 2.8], 4: [cue['s04_1']['t0'] + 1.5, cue['s04_2']['t0'] + 1.8],
         5: [cue['s05_1']['t0'] + 1.5, cue['s05_2']['t0'] + 2.5], 6: [cue['s06_1']['t0'] + .8, cue['s06_1']['t0'] + 3.0],
         7: [cue['s07_1']['t0'] + 1.5, cue['s07_2']['t0'] + 3.4], 8: [cue['s08_1']['t0'] + 2.2, 59.0]}
    return [(k, round(t, 2)) for k in sorted(f) for t in f[k]]


def shoot(times):
    args = [ENV['node'], str(LIB / 'core/render/still.mjs'), str(P), *[f'{t:.2f}' for t in times], '--size', '1080x1920', '--out', str(P / 'stills'), '--prefix', 'p_']
    r = subprocess.run(args, capture_output=True, text=True, cwd=LIB)
    if r.returncode:
        raise SystemExit(r.stdout + r.stderr)


def main():
    fr = frames(); times = [t for _, t in fr]
    shoot(times)
    imgs = [Image.open(P / 'stills' / f'p_{t:.2f}.jpg').convert('RGB') for t in times]
    # 3 quadros de estilo: o plano-assinatura (campo aceso desviando partículas), a falha de um satélite entre outros e a aurora vista de cima
    sig = [times[1], times[5], times[11]]
    W = 540; H = 960
    sheet = Image.new('RGB', (W * 3 + 40, H + 60), (16, 16, 20)); d = ImageDraw.Draw(sheet)
    for i, (t, lab) in enumerate(zip(sig, ['plano-assinatura: o escudo aceso desvia o vento solar', 'um satélite falha; os outros seguem', 'aurora vista de cima, não global'])):
        im = Image.open(P / 'stills' / f'p_{t:.2f}.jpg').convert('RGB').resize((W, H))
        sheet.paste(im, (10 + i * (W + 10), 40)); d.text((14 + i * (W + 10), 12), f't={t:.2f}s  {lab}', fill=(235, 235, 235))
    sheet.save(P / 'style-proof.jpg', quality=90)
    # folha de contato: 2 quadros por cena, 8 colunas (cada quadro 270 px de largura: teste de legibilidade em miniatura)
    w, h = 270, 480; cols = 8
    cs = Image.new('RGB', (cols * w, 2 * (h + 22)), (16, 16, 20)); d = ImageDraw.Draw(cs)
    for k, ((scene, t), im) in enumerate(zip(fr, imgs)):
        x, y = (k // 2) * w, (k % 2) * (h + 22)
        cs.paste(im.resize((w, h)), (x, y + 22)); d.text((x + 6, y + 5), f'cena {scene}  t={t:.2f}', fill=(235, 235, 235))
    cs.save(P / 'contact-sheet.jpg', quality=88)
    # comparação lado a lado: poster do demo do estilo, folhas dos dois episódios anteriores, e a nossa
    refs = [(LIB / 'styles' / STYLE / 'poster.jpg', f'demo oficial ({STYLE})')]
    for e in manifest['previous_episodes']:
        refs.append((Path(e['record']).parent / 'contact-sheet.jpg', f"anterior: {e['slug']} ({e['style']})"))
    row = 640
    panels = []
    for path, lab in refs:
        im = Image.open(path).convert('RGB'); s = row / im.height
        panels.append((im.resize((max(1, round(im.width * s)), row)), lab))
    mine = cs.copy(); s = (sum(p.width for p, _ in panels) + 20 * len(panels)) / mine.width
    mine = mine.resize((round(mine.width * s), round(mine.height * s)))
    Wd = max(sum(p.width for p, _ in panels) + 20 * (len(panels) + 1), mine.width + 40)
    comp = Image.new('RGB', (Wd, row + mine.height + 90), (16, 16, 20)); d = ImageDraw.Draw(comp); x = 20
    for p, lab in panels:
        comp.paste(p, (x, 30)); d.text((x, 10), lab, fill=(235, 235, 235)); x += p.width + 20
    comp.paste(mine, (20, row + 70)); d.text((20, row + 48), f"este episódio ({STYLE}) — 2 quadros por cena", fill=(235, 235, 235))
    comp.save(P / 'comparacao.jpg', quality=88)
    (P / 'validation').mkdir(exist_ok=True)
    (P / 'validation/proof-frames.json').write_text(json.dumps({'frames': [{'scene': s, 't': t} for s, t in fr], 'style_proof': sig}, indent=2), encoding='utf-8')
    print('prova gerada:', len(fr), 'quadros;', 'style-proof.jpg, contact-sheet.jpg, comparacao.jpg')


main()

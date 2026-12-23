"""Varredura quadro a quadro de `video-silent.mp4`, logo depois do render e antes de mostrar o vídeo ao usuário.

Procura defeitos que duram um único quadro, que provas, determinismo e blackdetect não veem (no MH-054, um pixel inválido
espalhado pelo brilho virou um quadrado preto em seis quadros soltos, só na qualidade final):

- `mancha escura` / `mancha clara`: área que apaga ou estoura em um quadro e volta no seguinte;
- `quadro solto`: o quadro inteiro destoa dos dois vizinhos, que se parecem entre si.

Esses reprovam a etapa até alguém olhar: `validation/folhas/varredura.jpg` mostra cada um entre os quadros vizinhos.
Defeito se corrige no filme. Movimento rápido ou efeito legítimo, depois de visto, entra em `params.varredura_conferidos`
([{"t": segundos, "motivo": "..."}]). Mudanças bruscas fora de corte e quadros quase pretos só geram aviso.

É medição em miniatura, não revisão visual: defeito menor que a janela ou invisível no escuro pode passar.
Fica num arquivo próprio para não mudar os insumos dos episódios já entregues.
"""
import argparse
import subprocess
import sys
from pathlib import Path

import numpy as np

from cache import atomic_json, digest_file, read_json

LADO = 160          # maior lado da miniatura
JANELA = 12         # lado da janela, em pixels da miniatura (7,5 % do maior lado do vídeo)
QUEDA_MIN = 6.      # quanto a janela escurece em relação aos dois vizinhos (0–255)
QUEDA_CORTE = 15.   # o mesmo junto a um corte, onde rótulo que some antes de plano claro também escurece
RESTO_MAX = .3      # e quanto sobra do brilho anterior: mancha preta apaga quase tudo; movimento, não
ALTA_MIN = 60.      # quanto a janela clareia em relação aos dois vizinhos
CLARO_MIN = 235.    # e o brilho a que chega
SOLTO_MIN = 8.      # diferença média do quadro para o vizinho mais parecido
SOLTO_LEGENDA = 15.  # o mesmo na troca de legenda, cuja caixa pode sumir por um quadro entre dois blocos
VOLTA_MAX = .35     # e quanto os dois vizinhos diferem entre si, em relação a ela: movimento não volta atrás
BRUSCA_MIN = 12.    # diferença média entre quadros seguidos, fora de corte (aviso)
PRETO_MAX = 12.     # média do quadro (aviso)
PERTO_DE_CORTE = 2  # quadros
FOLHA_MAX = 12      # achados mostrados na folha


def miniatura(width, height):
    k = LADO / max(width, height)
    return max(JANELA + 1, round(width * k)), max(JANELA + 1, round(height * k))


def quadros(ffmpeg, video, w, h):
    """Quadros em cinza, um a um; não guarda o vídeo inteiro na memória."""
    proc = subprocess.Popen([str(ffmpeg), '-v', 'error', '-i', str(video), '-an', '-vf', f'scale={w}:{h}:flags=area,format=gray',
                             '-fps_mode', 'passthrough', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE)
    try:
        while len(data := proc.stdout.read(w * h)) == w * h:
            yield np.frombuffer(data, np.uint8).reshape(h, w).astype(np.float32)
    finally:
        proc.stdout.close()
        if proc.wait() and not sys.exc_info()[0]:
            raise ValueError(f'ffmpeg não leu {video} até o fim.')


def janelas(img):
    """Média de cada janela JANELA × JANELA inteira dentro do quadro."""
    s = np.pad(img.cumsum(0, dtype=np.float64).cumsum(1), ((1, 0), (1, 0)))
    n = JANELA
    return (s[n:, n:] - s[:-n, n:] - s[n:, :-n] + s[:-n, :-n]) / (n * n)


def medir(frames):
    """Uma linha por quadro. Só guarda três quadros por vez."""
    rows, prev, cur = [], None, None
    for nxt in frames:
        if cur is not None:
            rows.append(linha(prev, cur, nxt))
        prev, cur = cur, nxt
    if cur is not None:
        rows.append(linha(prev, cur, None))
    return rows


def linha(prev, cur, nxt):
    row = {'media': float(cur.mean()), 'troca': 0. if prev is None else float(np.abs(cur - prev).mean()),
           'solto': 0., 'volta': 1., 'queda': 0., 'resto': 1., 'alta': 0., 'claro': 0., 'onde_escuro': None, 'onde_claro': None}
    if prev is None or nxt is None:
        return row
    row['solto'] = min(row['troca'], float(np.abs(nxt - cur).mean()))
    row['volta'] = float(np.abs(nxt - prev).mean()) / max(row['solto'], 1e-6)
    low, high, now = np.minimum(prev, nxt), np.maximum(prev, nxt), janelas(cur)
    base = janelas(low)
    drop = janelas(low - cur)
    drop = np.where(now <= RESTO_MAX * base, drop, 0.)
    y, x = np.unravel_index(drop.argmax(), drop.shape)
    row.update(queda=float(drop[y, x]), resto=float(now[y, x] / max(base[y, x], 1e-6)), onde_escuro=(int(x), int(y)))
    rise = np.where(now >= CLARO_MIN, janelas(cur - high), 0.)
    y, x = np.unravel_index(rise.argmax(), rise.shape)
    row.update(alta=float(rise[y, x]), claro=float(now[y, x]), onde_claro=(int(x), int(y)))
    return row


def cortes(timeline, fps):
    spans = [s['a'] for s in timeline.get('shots', [])] or [s['t0'] for s in timeline.get('scenes', [])]
    outro = (timeline.get('outro') or {}).get('t0')
    return {round(float(t) * fps) for t in [*spans, *([outro] if outro is not None else [])]}


def trocas_de_legenda(timeline, fps):
    return {round(float(c[k]) * fps) for c in timeline.get('cues', []) for k in ('t0', 't1') if k in c}


def avaliar(rows, fps, cuts=(), conferidos=(), escala=1., legendas=()):
    """Separa defeitos, efeitos já conferidos e avisos. `escala`: pixels do vídeo por pixel da miniatura."""
    perto = lambda i: any(abs(i - c) <= PERTO_DE_CORTE for c in cuts)
    na_troca = {i + k for i in legendas for k in (-1, 0, 1)}
    regiao = lambda p: [round(v * escala) for v in (p[0], p[1], p[0] + JANELA, p[1] + JANELA)]
    achados, bruscas, pretos = [], [], []
    for i, r in enumerate(rows):
        base = {'quadro': i, 't': round(i / fps, 3)}
        # Valem também junto aos cortes, onde um estado mal iniciado dura só o primeiro quadro do plano.
        if r['queda'] >= (QUEDA_CORTE if perto(i) else QUEDA_MIN):
            achados.append({**base, 'tipo': 'mancha escura', 'valor': round(r['queda'], 1), 'regiao': regiao(r['onde_escuro'])})
        elif r['alta'] >= ALTA_MIN:
            achados.append({**base, 'tipo': 'mancha clara', 'valor': round(r['alta'], 1), 'regiao': regiao(r['onde_claro'])})
        elif r['solto'] >= (SOLTO_LEGENDA if i in na_troca else SOLTO_MIN) and r['volta'] <= VOLTA_MAX:
            achados.append({**base, 'tipo': 'quadro solto', 'valor': round(r['solto'], 1), 'regiao': None})
        if r['troca'] > BRUSCA_MIN and not perto(i):
            bruscas.append({**base, 'valor': round(r['troca'], 1)})
        if r['media'] < PRETO_MAX:
            pretos.append(i)
    defeitos, aceitos = [], []
    for a in achados:
        motivo = next((m for t, m in conferidos if abs(round(t * fps) - a['quadro']) <= 1), None)
        (aceitos if motivo else defeitos).append({**a, 'motivo': motivo} if motivo else a)
    return defeitos, aceitos, bruscas, pretos


def ler_conferidos(params):
    result = []
    for c in params.get('varredura_conferidos') or []:
        if not isinstance(c, dict) or not isinstance(c.get('t'), (int, float)) or not str(c.get('motivo') or '').strip():
            raise ValueError('params.varredura_conferidos: cada item precisa de "t" (segundos) e "motivo".')
        result.append((float(c['t']), str(c['motivo']).strip()))
    return result


def folha(ffmpeg, video, achados, fps, destino):
    """Uma linha por achado: dois quadros antes, o quadro e dois depois."""
    import io
    from PIL import Image, ImageDraw
    rows = []
    for a in achados[:FOLHA_MAX]:
        first = max(0, a['quadro'] - 2)
        png = subprocess.run([str(ffmpeg), '-v', 'error', '-ss', f'{max(0., (first - .4) / fps):.4f}', '-i', str(video),
                              '-frames:v', '1', '-vf', 'scale=-2:400,tile=5x1:padding=4', '-f', 'image2pipe', '-c:v', 'png', '-'],
                             capture_output=True, check=True).stdout
        im = Image.open(io.BytesIO(png)).convert('RGB')
        row = Image.new('RGB', (im.width, im.height + 22), '#111'); row.paste(im, (0, 22))
        ImageDraw.Draw(row).text((4, 5), f"{a['t']:.3f} s  quadro {a['quadro']} ({a['quadro'] - first + 1}. da linha)  "
                                         f"{a['tipo']}  valor {a['valor']}  regiao {a['regiao']}", fill='yellow')
        rows.append(row)
    sheet = Image.new('RGB', (max(r.width for r in rows), sum(r.height for r in rows)), '#111')
    y = 0
    for row in rows:
        sheet.paste(row, (0, y)); y += row.height
    destino.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(destino, quality=88)


def varredura(p):
    params = p.manifest['params']; fps = params['fps']
    timeline = read_json(p.episode / 'timeline.json')
    video = p.episode / 'video-silent.mp4'; destino = p.episode / 'validation/folhas/varredura.jpg'
    conferidos = ler_conferidos(params)
    rows = medir(quadros(p.env['ffmpeg'], video, *miniatura(params['width'], params['height'])))
    esperados = round(float(timeline['duration']) * fps)
    if abs(len(rows) - esperados) > 2:
        raise ValueError(f'Varredura: o vídeo tem {len(rows)} quadros; a timeline pede {esperados}.')
    defeitos, aceitos, bruscas, pretos = avaliar(rows, fps, cortes(timeline, fps), conferidos,
                                                 max(params['width'], params['height']) / LADO, trocas_de_legenda(timeline, fps))
    sem_uso = [t for t, _ in conferidos if not any(abs(round(t * fps) - a['quadro']) <= 1 for a in aceitos)]
    destino.unlink(missing_ok=True)
    if defeitos:
        folha(p.env['ffmpeg'], video, defeitos, fps, destino)
    atomic_json(p.episode / 'validation/varredura.json', {
        'ok': not defeitos, 'quadros': len(rows), 'video_sha256': digest_file(video), 'defeitos': defeitos,
        'conferidos': aceitos, 'conferidos_sem_uso': sem_uso,
        'avisos': {'mudancas_bruscas_fora_de_corte': {'total': len(bruscas), 'primeiras': bruscas[:50]},
                   'quadros_quase_pretos': {'total': len(pretos), 'primeiros_s': [round(i / fps, 3) for i in pretos[:50]]}},
        'limiares': {k: globals()[k] for k in ('LADO', 'JANELA', 'QUEDA_MIN', 'QUEDA_CORTE', 'RESTO_MAX', 'ALTA_MIN', 'CLARO_MIN', 'SOLTO_MIN', 'SOLTO_LEGENDA',
                                               'VOLTA_MAX', 'BRUSCA_MIN', 'PRETO_MAX')},
        'limites': 'Medição em miniatura: não vê defeito pequeno, de vários quadros ou apagado no escuro. '
                   'Não substitui a reprodução contínua.'})
    if defeitos:
        raise ValueError(f'Varredura: {len(defeitos)} quadro(s) para olhar: ' +
                         ', '.join(f"{a['t']:.3f} s ({a['tipo']})" for a in defeitos[:8]) +
                         '. Ver validation/folhas/varredura.jpg. Defeito: corrigir o filme e renderizar de novo (quadrado preto '
                         'costuma ser pixel inválido, NaN, espalhado por desfoque ou brilho). Movimento rápido ou efeito '
                         'legítimo: registrar em params.varredura_conferidos com t e motivo.')
    print(f'Varredura: {len(rows)} quadros, nenhum defeito de um quadro; {len(aceitos)} conferido(s). '
          f'Avisos: {len(bruscas)} mudança(s) brusca(s) fora de corte, {len(pretos)} quadro(s) quase preto(s)' +
          (f', {len(sem_uso)} conferido(s) sem uso' if sem_uso else '') + '.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    parser.add_argument('--root', type=Path, required=True)
    parser.add_argument('--episode', required=True)
    args = parser.parse_args()
    try:
        from pipeline import Pipeline
        varredura(Pipeline(args.root, args.episode))
    except (ValueError, OSError, KeyError, subprocess.SubprocessError) as exc:
        sys.exit(str(exc))

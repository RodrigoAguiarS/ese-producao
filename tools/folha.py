"""Folhas de contato reduzidas para inspeção barata: muitos quadros numa imagem só, com o instante em cada quadro.

Substitui scripts PIL improvisados por episódio. Uma folha de 12 quadros a 270 px custa para o agente
mais ou menos o mesmo que UM quadro 1080×1920 aberto inteiro. Abrir o quadro inteiro só quando um detalhe exigir.

    .\\ese.ps1 folha <slug> --video video-silent.mp4 --a-cada 2
    .\\ese.ps1 folha <slug> --video video-silent.mp4 --tempos "3;3.2;3.4" --nome gesto
    .\\ese.ps1 folha <slug> --imagens "strips/*.jpg" --nome tiras
"""
import glob
import subprocess
import tempfile
from pathlib import Path

from cache import atomic_json, digest_file

# Máximo por folha: acima disso a leitura reduz a imagem e o texto dos quadros fica ilegível.
PER_SHEET = 12


def _font(size):
    from PIL import ImageFont
    for name in ('arial.ttf', 'DejaVuSans.ttf'):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            pass
    return ImageFont.load_default()


def sheet(images, out, width=270, columns=None, labels=None):
    """Monta a folha. `images` = caminhos; `labels` = textos curtos sob cada quadro."""
    from PIL import Image, ImageDraw
    if not images:
        raise ValueError('Folha sem quadros.')
    tiles = []
    for path in images:
        with Image.open(path) as im:
            im = im.convert('RGB')
            tiles.append(im.resize((width, max(1, round(im.height * width / im.width))), Image.LANCZOS))
    columns = columns or min(len(tiles), 4 if tiles[0].height > tiles[0].width else 3)
    label_h = 22
    cell_h = max(t.height for t in tiles) + label_h
    rows = -(-len(tiles) // columns)
    canvas = Image.new('RGB', (columns * (width + 6) + 6, rows * (cell_h + 6) + 6), (24, 24, 24))
    draw, font = ImageDraw.Draw(canvas), _font(15)
    for i, tile in enumerate(tiles):
        x, y = 6 + (i % columns) * (width + 6), 6 + (i // columns) * (cell_h + 6)
        canvas.paste(tile, (x, y))
        text = (labels[i] if labels else Path(images[i]).name)[:34]
        draw.text((x + 4, y + tile.height + 3), text, fill=(235, 235, 235), font=font)
    out = Path(out)
    out.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(out, quality=88)
    return out


def frames_from_video(ffmpeg, video, times, folder):
    paths = []
    for t in times:
        target = Path(folder) / f'f_{t:08.3f}.png'
        subprocess.run([str(ffmpeg), '-y', '-v', 'error', '-ss', f'{t:.3f}', '-i', str(video), '-frames:v', '1',
                        str(target)], check=True, capture_output=True)
        if target.is_file():
            paths.append(target)
    return paths


def video_duration(ffmpeg, video):
    probe = Path(ffmpeg).with_name('ffprobe.exe' if str(ffmpeg).lower().endswith('.exe') else 'ffprobe')
    result = subprocess.run([str(probe), '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(video)],
                            capture_output=True, text=True, check=True)
    return float(result.stdout.strip())


def make(p, name, video=None, times=None, every=None, images=None, width=270, columns=None):
    """Gera validation/folhas/<nome>.jpg e registra o hash, para não reabrir a mesma folha sem mudança."""
    if images:
        files = sorted({Path(f) for pattern in images for f in glob.glob(str(p.episode / pattern), recursive=True)
                        if Path(f).is_file()})
        sources = [f.relative_to(p.episode).as_posix() for f in files]
        hashes = {s: digest_file(f) for s, f in zip(sources, files)}
        labels = None
        tmp = None
    else:
        source = p.episode / video
        if every:
            duration = video_duration(p.env['ffmpeg'], source)
            times = [round(i * every, 3) for i in range(int(duration / every) + 1) if i * every < duration - .05]
        if not times:
            raise ValueError('Informe --tempos ou --a-cada para extrair quadros do vídeo.')
        tmp = tempfile.TemporaryDirectory(prefix='folha-')
        files = frames_from_video(p.env['ffmpeg'], source, times, tmp.name)
        labels = [f'{t // 60:.0f}:{t % 60:05.2f}' for t in times[:len(files)]]
        sources = [''] * len(files)
        hashes = {}
    if not files:
        raise ValueError('Nenhum quadro encontrado para a folha.')
    index = p.episode / 'validation/folhas/indice.json'
    try:
        from cache import read_json
        data = read_json(index) if index.exists() else {}
    except ValueError:
        data = {}
    chunks = [range(i, min(i + PER_SHEET, len(files))) for i in range(0, len(files), PER_SHEET)]
    outs = []
    try:
        for n, chunk in enumerate(chunks, 1):
            out = p.episode / 'validation/folhas' / (name + ('' if len(chunks) == 1 else f'-{n}') + '.jpg')
            sheet([files[i] for i in chunk], out, width, columns, [labels[i] for i in chunk] if labels else None)
            data[out.name] = {'sha256': digest_file(out), 'quadros': len(chunk), 'largura': width,
                              'fontes': [sources[i] for i in chunk if sources[i]],
                              'fontes_sha256': {sources[i]: hashes[sources[i]] for i in chunk if sources[i]}}
            outs.append(out)
    finally:
        if tmp:
            tmp.cleanup()
    atomic_json(index, data)
    print(f'Folha: {", ".join(o.relative_to(p.episode).as_posix() for o in outs)} ({len(files)} quadros a {width} px).')
    return outs[0]

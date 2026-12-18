"""Verificação de capas (thumbnail.jpg): contrato atual e contrato legado, com interfaces separadas.

ATUAL (episódios novos; é o que a etapa publicacao-check usa):
    from check_thumbnail import check_episode        # check_episode(episódio, raiz, lemo) -> 0 aprovado | 1 reprovado
    python tools/check_thumbnail.py atual <pasta-do-episódio> [--root RAIZ]
    Lê validation/thumbnail-layout.json e grava validation/thumbnail-checks.json.

LEGADO (capas antigas de trabalho com source_episode; preservado para os consumidores históricos):
    from check_thumbnail import main                 # alias de check_legacy; usado por validate_extra.py de episódios antigos
    python tools/check_thumbnail.py legado <pasta-de-trabalho>
    python tools/check_thumbnail.py <pasta-de-trabalho>   # forma antiga, sem subcomando: equivale a `legado`, com aviso
    Lê validation/thumbnail/ e grava validation/thumbnail/checks.json.

Códigos de saída das duas formas: 0 todos os checks passaram; 1 algum check reprovou; 2 uso incorreto.
"""
import json,hashlib,sys
from pathlib import Path
from PIL import Image
def check_episode(episode, root, lib):
    """Confere imagem e geometria declarada; a revisão visual confirma o conteúdo."""
    import io, math
    from cache import read_json, atomic_json, digest_file
    from regras import thumbnail_size
    P = Path(episode)
    M = read_json(P / 'episode.json')
    L = read_json(P / 'validation/thumbnail-layout.json')
    checks = []

    def check(name, ok, evidence):
        checks.append(dict(name=name, ok=bool(ok), evidence=evidence))
    expected = thumbnail_size(root, M)
    with Image.open(P / 'thumbnail.jpg') as im:
        check('JPEG na resolução de capa', im.format == 'JPEG' and im.size == expected, {'obtido': list(im.size), 'esperado': list(expected)})
        ref = io.BytesIO()
        Image.new('RGB', (8, 8)).save(ref, format='JPEG', quality=90)
        ref.seek(0)
        with Image.open(ref) as sample:
            tables = getattr(im, 'quantization', {})
            quality = bool(tables) and all((k in sample.quantization and len(v) == 64 and all((0 < a <= b for a, b in zip(v, sample.quantization[k]))) for k, v in tables.items()))
        check('quantização JPEG compatível com qualidade mínima 90', quality, 'Comparação com tabelas JPEG de qualidade 90.')
    w, h = expected
    expected_text = M['title'] if M['title'].lower().startswith('e se') else 'E SE ' + M['title']
    check('título integral', L.get('display_text', '').upper() == expected_text.upper(), expected_text)
    logo = L.get('logo', {})
    values = [logo.get(k) for k in ('x', 'y', 'width', 'height')]
    numeric = all((type(v) in (int, float) and math.isfinite(v) for v in values))
    if numeric:
        x, y, lw, lh = values
        margin = w * 0.05
        check('logo quadrado com largura de 15%', lw == lh == round(w * 0.15), values)
        check('logo com margem interna de 5%', x >= margin and y >= margin and (x + lw <= w - margin) and (y + lh <= h - margin), values)
        if h > w:
            safe_top = max((h - w) / 2, 250 * h / 1920)
            safe_bottom = min((h + w) / 2, 1440 * h / 1920)
            check('logo inteiro nos recortes centrais e na zona segura', y >= safe_top and y + lh <= safe_bottom, {'logo': values, 'intervalo': [safe_top, safe_bottom]})
    else:
        check('geometria do logo válida', False, 'logo exige x, y, width e height numéricos e finitos.')
    official = Path(lib) / 'assets/branding/logo-ese.png'
    check('hash declarado corresponde ao logo oficial', official.is_file() and logo.get('sha256') == digest_file(official), str(official))
    report = {'checks': checks, 'thumbnail_sha256': digest_file(P / 'thumbnail.jpg'), 'limits': ['Geometria declarada não prova presença do logo, legibilidade ou composição; exigem inspeção visual.']}
    atomic_json(P / 'validation/thumbnail-checks.json', report)
    print(json.dumps({'checks': len(checks), 'failed': [c['name'] for c in checks if not c['ok']]}, ensure_ascii=False))
    return 0 if all((c['ok'] for c in checks)) else 1


def check_legacy(P):
 """Contrato legado (capas antigas); inalterado, exceto pelo nome."""
 P=Path(P);V=P/'validation/thumbnail';M=json.loads((P/'episode.json').read_text(encoding='utf-8'));EP=Path(M['source_episode']);L=json.loads((V/'layout.json').read_text());probe=json.loads((V/'video-probe.json').read_text());vs=next(s for s in probe['streams'] if s['codec_type']=='video');im=Image.open(P/'thumbnail.jpg');checks=[]
 def check(name,ok,evidence):checks.append(dict(name=name,ok=bool(ok),evidence=evidence))
 check('resolução e proporção',im.size==(vs['width'],vs['height'])==(M['params']['width'],M['params']['height']),str(im.size)+'; FFprobe do master existente')
 check('JPEG qualidade 96',im.format=='JPEG' and max(im.quantization[0])<=10,'Quantização luminância <=10, renderer quality=96')
 expected=M['title'] if M['title'].lower().startswith('e se') else 'E SE '+M['title']
 check('título integral',L['display_text']==expected.upper(),'Apenas caixa e quebras de linha mudam: '+expected)
 x,y,w,h=[L['logo'][k] for k in ['x','y','width','height']]
 check('logo oficial 15%, quadrado',w==h==round(im.width*.15),'PNG oficial original; '+str([x,y,w,h]))
 check('logo na área segura',x>=58 and x+w<=1022 and y>=250 and y+h<=1440,f'x={x}..{x+w}, y={y}..{y+h}; margem direita {im.width-x-w}px e base {im.height-y-h}px')
 for label,ch in [('2x3',1620),('3x4',1440),('1x1',1080)]:
  top=(1920-ch)//2;check('logo inteiro '+label,y>=top and y+h<=top+ch,f'recorte central y={top}..{top+ch}; crop-{label}-270.jpg')
 check('texto dentro da área segura',all(b['x0']>=58 and b['x1']<=1022 and b['y0']>=250 and b['y1']<=1440 for b in L['text_bounds']),L['text_bounds'])
 sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest();before=json.loads((V/'legacy-before.json').read_text());allowed={'CREDITS','REBUILD.md','thumbnail.jpg','episode.json','validation/final-review.md','tools/validate_extra.py'}
 changed=[f for f,h in before.items() if Path(f).as_posix() not in allowed and (not (EP/f).exists() or sha(EP/f)!=h)]
 check('originais protegidos intactos',not changed,{'files':len(before),'changed':changed,'baseline':'legacy-before.json'})
 report={'scope':'thumbnail only; no audiovisual review','checks':checks,'thumbnail_sha256':sha(P/'thumbnail.jpg')};(V/'checks.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8');print(json.dumps({'checks':len(checks),'failed':[c['name'] for c in checks if not c['ok']]},ensure_ascii=False));return 0 if all(c['ok'] for c in checks) else 1

main = check_legacy  # nome histórico, importado por validate_extra.py de episódios antigos


def cli(argv):
    """Interface de linha de comando; devolve o código de saída."""
    import argparse
    from pathlib import Path as _P
    usage = 'uso: check_thumbnail.py atual EPISODIO [--root RAIZ] | check_thumbnail.py legado TRABALHO'
    if not argv or argv[0] in ('-h', '--help'):
        print(__doc__ + '\n' + usage)
        return 0 if argv else 2
    if argv[0] == 'atual':
        parser = argparse.ArgumentParser(prog='check_thumbnail.py atual')
        import canais
        parser.add_argument('episodio'); parser.add_argument('--root', type=_P, default=canais.default_root())
        args = parser.parse_args(argv[1:])
        import ambiente, episodios
        root = args.root.resolve()
        _, resolved = ambiente.load(root)
        return check_episode(episodios.resolve(root, args.episodio), root, resolved['lemo_root'])
    if argv[0] == 'legado':
        if len(argv) != 2:
            print(usage, file=sys.stderr); return 2
        return check_legacy(argv[1])
    if len(argv) == 1 and not argv[0].startswith('-'):
        print('AVISO: forma antiga sem subcomando; executando o contrato LEGADO. Para episódios novos use `atual`.', file=sys.stderr)
        return check_legacy(argv[0])
    print(usage, file=sys.stderr)
    return 2


if __name__=='__main__':raise SystemExit(cli(sys.argv[1:]))

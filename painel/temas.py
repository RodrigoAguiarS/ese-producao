"""Temas novos para o catálogo: o Claude propõe, o YouTube mede e o usuário aprova um a um.

Fica no painel e só reaproveita o motor: mudar `tools/` invalidaria etapas já entregues. Também roda como comando
(`temas.py ENTRADA --raiz CANAL`), para a medição aparecer como tarefa, com os erros em JSON.
"""
import argparse
import datetime as dt
import hashlib
import json
import os
import re
import subprocess
import sys
import tempfile
import uuid
from pathlib import Path

TOOLS = Path(__file__).resolve().parents[1] / 'tools'
if str(TOOLS) not in sys.path:
    sys.path.insert(0, str(TOOLS))

import episodios  # noqa: E402
import youtube  # noqa: E402
import youtube_recomendar as rec  # noqa: E402
from cache import atomic_json, read_json  # noqa: E402
from catalogo import catalog_spec, format_row, momentos_read  # noqa: E402
from pipeline import lock  # noqa: E402

PEDIDOS, MIN_CANAIS, STATUS_NOVO = 30, 2, 'A CONFIRMAR'
# Ao comparar com vídeos já feitos, o que identifica o acontecimento é o nome próprio, não o tipo dele.
GENERICAS = set('acidente queda tragedia desastre implosao explosao incendio naufragio voo aviao'.split())


def pasta(root):
    return Path(root) / 'desempenho' / 'temas-novos'


def disponivel(root):
    """Só catálogos com o status de conciliação recebem tema novo (o de finanças tem colunas próprias)."""
    try:
        return STATUS_NOVO in catalog_spec(root)['status']
    except (OSError, ValueError, KeyError):
        return False


def chave(acontecimento):
    return hashlib.sha1(' '.join(rec.words(acontecimento)).encode()).hexdigest()[:12]


def ler(caminho, padrao):
    try:
        return read_json(caminho)
    except (OSError, ValueError):
        return padrao


def acervo(root, linhas):
    """Tudo o que já existe: pautas do catálogo, títulos e nomes de pasta dos episódios."""
    pautas = [r['Acontecimento'] for r in linhas]
    videos = []
    for folder in episodios.discover(root):
        manifesto = ler(folder / 'episode.json', {})
        videos.append((str(manifesto.get('title') or ''), folder.name.replace('-', ' ')))
    return pautas, videos


def repetido(nome, pautas, videos):
    if any(rec.related(nome, p) or rec.related(p, nome) for p in pautas):
        return True
    proprio = ' '.join(w for w in rec.words(nome.split('(')[0]) if w not in GENERICAS) or nome
    return any(rec.related(proprio, titulo) or rec.related(proprio, slug) for titulo, slug in videos)


def validas(root, propostas):
    """Descarta o que veio torto ou repetido; nada do que o Claude devolve é usado sem passar aqui."""
    _, linhas = momentos_read(root)
    prefixo = catalog_spec(root)['prefixo_titulo'] or ''
    pautas, videos = acervo(root, linhas)
    boas, vistos = [], set()
    for item in propostas if isinstance(propostas, list) else []:
        if not isinstance(item, dict):
            continue
        nome, titulo = item.get('acontecimento'), item.get('titulo')
        if not isinstance(nome, str) or not isinstance(titulo, str):
            continue
        nome, titulo = ' '.join(nome.split()), ' '.join(titulo.split())
        if not (3 <= len(nome) <= 80 and len(titulo) <= 100 and '|' not in nome + titulo
                and titulo.startswith(prefixo) and titulo.endswith('?')):
            continue
        if chave(nome) in vistos or repetido(nome, pautas, videos):
            continue
        vistos.add(chave(nome))
        boas.append({'acontecimento': nome, 'titulo': titulo})
    return boas[:PEDIDOS]


def pedido_ao_claude(root, assunto):
    spec = catalog_spec(root)
    _, linhas = momentos_read(root)
    pautas, videos = acervo(root, linhas)
    ja_medidos = sorted({t['acontecimento'] for t in relatorios_temas(root).values()}
                        | {n for r in relatorios(root) for n in r.get('propostos', [])})
    # Canal com texto próprio (config/temas.json) não herda o nicho nem o formato "E se" do E SE...?.
    proprio = Path(root) / 'config/temas.json'
    texto = read_json(proprio) if proprio.is_file() else None
    regras = [
        'Regras: "acontecimento" é o nome curto como aparece em títulos de vídeo, seguido do ano entre parênteses, '
        'sem a palavra "e" solta e sem barra vertical. "titulo" começa com "E se", termina com "?", tem até 90 '
        'caracteres, respeita as vítimas e não apresenta teoria como fato.',
    ]
    # Com assunto, ele é a única regra sobre o que propor: a série, o nicho e o exemplo de espaço puxariam de volta.
    if texto:
        abertura = [linha.replace('{pedidos}', str(PEDIDOS)).replace('{assunto}', assunto)
                    for linha in texto['abertura_assunto' if assunto else 'abertura']]
        exemplo, regras = texto['exemplo'], texto['regras']
    elif assunto:
        abertura = [
            'Você sugere pautas para vídeos curtos do YouTube em português do Brasil, de 90 a 180 segundos, que '
            'colocam o espectador dentro de um acontecimento real e documentado, com fontes.',
            f'Assunto pedido pelo usuário: {assunto}.',
            f'Proponha {PEDIDOS} acontecimentos reais sobre esse assunto que o público brasileiro costuma procurar no '
            'YouTube. Siga só o assunto, mesmo que ele não tenha relação com as listas abaixo: elas não indicam o que '
            'propor, servem apenas para não repetir nada, nem como variação.',
        ]
        exemplo = '[{"acontecimento": "Nome do acontecimento (ano)", "titulo": "E se você estivesse lá?"}]'
    else:
        abertura = [
            f'Você sugere pautas para a série "{spec["rotulo"]}" de um canal do YouTube em português do Brasil chamado '
            '"E se...?". São vídeos curtos, de 90 a 180 segundos, que colocam o espectador dentro de um acontecimento '
            'real e documentado, com fontes.',
            f'Proponha {PEDIDOS} acontecimentos reais que o público brasileiro costuma procurar no YouTube e que ainda '
            'não estão nas listas abaixo, nem como variação de um deles.',
            'Varie entre os assuntos do canal: espaço, ciência, engenharia, desastres, expedições, descobertas e '
            'história.',
        ]
        exemplo = '[{"acontecimento": "Soyuz 11 (1971)", "titulo": "E se você voltasse do espaço a bordo da Soyuz 11?"}]'
    return '\n'.join(abertura + [
        'Responda somente com um array JSON, sem texto antes ou depois, neste formato:',
        exemplo,
        *regras,
        'Pautas do catálogo: ' + '; '.join(pautas),
        'Vídeos já feitos (título | pasta): ' + '; '.join(f'{t} | {s}' for t, s in videos),
        'Já sugeridos antes: ' + ('; '.join(ja_medidos) or 'nenhum'),
    ])


def propor(engine, root, assunto='', comando=None, conferir=None):
    """Uma chamada ao Claude do usuário, sem ferramentas. Consome um pouco do plano."""
    import sessao_claude
    texto = sessao_claude.perguntar(engine, pedido_ao_claude(root, assunto), 'sonnet', comando, conferir)
    boas = validas(root, sessao_claude.lista_json(texto, 'O Claude não devolveu a lista de temas.'))
    if not boas:
        raise ValueError('O Claude não propôs nenhum tema que ainda não esteja no catálogo ou no acervo.')
    return boas


def medir(root, propostas, assunto='', run_tool=None, skills=None, cliente=None):
    """Mesmo método das pautas do catálogo (busca, mediana de cada canal, swipe.py), aplicado a temas novos."""
    spec = catalog_spec(root)
    run_tool, skills = run_tool or youtube.run_tool, skills or youtube.skills_dir()
    if not (skills / 'yt-viral/swipe.py').is_file():
        raise rec.ResearchError('Skill incompleta: yt-viral/swipe.py')
    cliente = cliente or rec.PublicListings()
    candidatos = [{'ID': chave(p['acontecimento']), 'Acontecimento': p['acontecimento'], 'Título': p['titulo'],
                   'Status': 'NOVO'} for p in validas(root, propostas)]
    if not candidatos:
        raise rec.ResearchError('Nenhum tema novo para medir.')
    sufixo = '' if assunto else spec['busca_sufixo']  # o sufixo é do catálogo (" história"), não do assunto pedido
    buscas, erros = rec.parallel([(c['ID'], c['Acontecimento'] + sufixo) for c in candidatos],
                                 cliente.search, 4, 'Pesquisando temas novos')
    if len(erros) == len(candidatos):
        raise rec.ResearchError('Nenhuma busca no YouTube funcionou: ' + next(iter(erros.values())))
    canais = {}
    for c in candidatos:
        achados, vistos = [], set()
        for v in buscas.get(c['ID'], []):
            if rec.related(c['Acontecimento'], v['title']) and v['channel'] not in vistos:
                vistos.add(v['channel'])
                achados.append(v)
            if len(achados) == 3:
                break
        buscas[c['ID']] = achados
        for v in achados:
            canais.setdefault(v['channel'], v['channel_name'])
    amostras, erros_canais = rec.parallel([(cid, (cid, nome)) for cid, nome in canais.items()],
                                          lambda par: cliente.channel(*par), 4, 'Conferindo canais')
    evidencia, sem_dados, _ = rec.analyze(candidatos, buscas, amostras, 12, run_tool, 100)
    temas = [{'id': r['id'], 'acontecimento': r['acontecimento'], 'titulo': r['titulo'], 'canais': r['canais'],
              'multiplo': round(r['multiplo_mediano'], 1), 'forte': r['canais'] >= MIN_CANAIS,
              'videos': [{'titulo': v['title'], 'canal': v['channel_name'], 'multiplo': round(v['multiple'], 1),
                          'visualizacoes': v['views'], 'url': v['url'], 'publicado': v['published_text']}
                         for v in r['evidencias'][:3]]} for r in rec.rank(candidatos, evidencia, 2.0)]
    agora = dt.datetime.now(dt.timezone.utc)
    relatorio = {'coletado_em': agora.isoformat(), 'assunto': assunto, 'medidos': len(candidatos),
                 'sem_dados': len(sem_dados), 'erros_busca': len(erros), 'erros_canais': len(erros_canais),
                 'propostos': [c['Acontecimento'] for c in candidatos], 'temas': temas}
    atomic_json(pasta(root) / f'{agora:%Y%m%dT%H%M%SZ}-{uuid.uuid4().hex[:8]}' / 'temas.json', relatorio)
    return {'medidos': len(candidatos), 'encontrados': len(temas), 'fortes': sum(t['forte'] for t in temas)}


def relatorios(root):
    lidos = (ler(a, None) for a in sorted(pasta(root).glob('*/temas.json')))
    return [r for r in lidos if isinstance(r, dict) and isinstance(r.get('temas'), list)]


def relatorios_temas(root):
    """Todos os temas já encontrados, por id; a medição mais nova prevalece."""
    return {t['id']: {**t, 'medido_em': r.get('coletado_em')} for r in relatorios(root) for t in r['temas']}


def sugestoes(root):
    """O que a tela mostra: os temas da última busca e, à parte, os das anteriores que ainda não têm catálogo.

    Os da última busca que o usuário acabou de adicionar continuam nela, com o ID, como confirmação do clique.
    """
    if not disponivel(root):
        return {'disponivel': False, 'temas': [], 'anteriores': []}
    descartados = set(ler(pasta(root) / 'descartados.json', []))
    try:
        _, linhas = momentos_read(root)
    except (OSError, ValueError):
        linhas = []
    no_catalogo = {chave(r['Acontecimento']): r['ID'] for r in linhas}
    videos = acervo(root, linhas)[1]
    todos = relatorios(root)
    da_ultima = {t['id'] for t in todos[-1]['temas']} if todos else set()
    temas = [{**t, 'no_catalogo': no_catalogo.get(t['id'])}
             for t in relatorios_temas(root).values() if t['id'] not in descartados
             and (t['id'] in no_catalogo or not repetido(t['acontecimento'], [], videos))]
    temas.sort(key=lambda t: (not t['forte'], -t['canais'], -t['multiplo'], t['acontecimento']))
    ultimo = {k: todos[-1].get(k) for k in ('coletado_em', 'assunto', 'medidos', 'sem_dados')} if todos else None
    return {'disponivel': True, 'ultima': ultimo,
            'temas': [t for t in temas if t['id'] in da_ultima],
            'anteriores': [t for t in temas if t['id'] not in da_ultima and not t['no_catalogo']]}


def sugerido(root, ident):
    tema = relatorios_temas(root).get(ident) if isinstance(ident, str) else None
    if not tema:
        raise ValueError('Sugestão desconhecida; atualize a página.')
    return tema


def descartar(root, ident):
    sugerido(root, ident)
    with lock(Path(root)):
        caminho = pasta(root) / 'descartados.json'
        atomic_json(caminho, sorted({*ler(caminho, []), ident}))
    return {'descartado': ident}


def adicionar(root, ident):
    """Acrescenta uma linha ao catálogo, logo depois da última pauta; o resto do arquivo fica byte a byte igual."""
    root = Path(root)
    if not disponivel(root):
        raise ValueError('Este canal não recebe temas novos pelo painel.')
    tema = sugerido(root, ident)
    spec = catalog_spec(root)
    with lock(root):
        _, linhas = momentos_read(root)
        if repetido(tema['acontecimento'], *acervo(root, linhas)):
            raise ValueError('Este tema já está no catálogo ou no acervo.')
        numero = max(int(r['ID'].rsplit('-', 1)[1]) for r in linhas) + 1
        if numero > 999:
            raise ValueError('O catálogo chegou ao último ID disponível.')
        novo = f'{spec["prefixo_id"]}-{numero:03}'
        valores = dict.fromkeys(spec['colunas'].values(), '—')
        valores.update({'ID': novo, 'Status': STATUS_NOVO, 'Acontecimento': tema['acontecimento'],
                        spec['titulo']: tema['titulo']})
        caminho = root / spec['arquivo']
        original = caminho.read_bytes()
        texto = original.decode('utf-8')
        pautas = list(re.finditer(rf'^\| {re.escape(spec["prefixo_id"])}-\d{{3}} \|[^\r\n]*', texto, re.M))
        fim = pautas[-1].end()
        quebra = '\r\n' if '\r\n' in texto else '\n'
        atualizado = texto[:fim] + quebra + format_row(root, valores) + texto[fim:]
        fd, temporario = tempfile.mkstemp(prefix=caminho.stem + '.', suffix='.tmp', dir=root)
        try:
            with os.fdopen(fd, 'wb') as saida:
                saida.write(atualizado.encode('utf-8'))
                saida.flush()
                os.fsync(saida.fileno())
            os.replace(temporario, caminho)
        finally:
            if os.path.exists(temporario):
                os.unlink(temporario)
        try:
            momentos_read(root)
        except ValueError:
            caminho.write_bytes(original)
            raise
    return {'id': novo, 'titulo': tema['titulo']}


def main(argv=None):
    sys.stdout.reconfigure(encoding='utf-8')
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('entrada', help='JSON com "assunto" e "temas" (acontecimento, titulo)')
    cli.add_argument('--raiz', required=True, help='pasta do canal')
    args = cli.parse_args(argv)
    try:
        entrada = read_json(Path(args.entrada))
        resultado = medir(Path(args.raiz), entrada.get('temas'), str(entrada.get('assunto') or ''))
    except (rec.ResearchError, OSError, ValueError, RuntimeError, subprocess.TimeoutExpired) as exc:
        erro = 'Falha ao ler ou gravar arquivos da pesquisa.' if isinstance(exc, OSError) else str(exc)
        print(json.dumps({'erro': erro}, ensure_ascii=False))
        return 1
    print(json.dumps(resultado, ensure_ascii=False))
    return 0


if __name__ == '__main__':
    sys.exit(main())

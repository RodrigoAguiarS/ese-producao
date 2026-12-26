"""Aprovação humana pela conversa do painel.

O painel reconhece o comando `approve --human` que o Claude escreveu, e quem o roda é o usuário, com um clique
confirmado. Do texto do Claude só se aproveitam o episódio, a etapa, a nota e as listas de evidências, cada um
conferido; o comando é remontado aqui e roda sem shell. Qualquer outro comando é ignorado.
"""
import datetime as dt
import re
import shlex

import dados

# Só linhas que começam pelo atalho do motor: comando citado no meio de uma frase não vira botão.
LINHA = re.compile(r'^\s*(?:\.[\\/])?ese\.ps1\s+approve\s+(.+?)\s*$', re.I)
CONTINUACAO = re.compile(r'[ \t]`[ \t]*\r?\n\s*')
ETAPA = re.compile(r'^[a-z][a-z0-9-]*$')
NOTA_MIN, NOTA_MAX = 12, 600


def interpretar(resto):
    """'slug etapa --human --note "..."' -> dicionário, ou None se houver algo fora do esperado."""
    leitor = shlex.shlex(resto, posix=True)
    leitor.whitespace_split = True
    leitor.escape = ''  # no PowerShell a barra invertida é texto comum
    try:
        partes = list(leitor)
    except ValueError:
        return None
    if len(partes) < 2 or not ETAPA.match(partes[1]):
        return None
    achado = {'slug': partes[0], 'etapa': partes[1], 'canal': 'e_se', 'nota': '', 'inspected': '', 'read': ''}
    opcoes, humano, i = {'--note': 'nota', '--canal': 'canal', '--inspected': 'inspected', '--read': 'read'}, False, 2
    while i < len(partes):
        if partes[i] == '--human':
            humano, i = True, i + 1
        elif partes[i] in opcoes and i + 1 < len(partes) and not partes[i + 1].startswith('-'):
            achado[opcoes[partes[i]]] = partes[i + 1][:4000]
            i += 2
        else:
            return None
    return achado if humano and not achado['slug'].startswith('-') else None


def etapa_humana(engine, achado):
    """Confere canal, episódio e etapa. Devolve (pasta do canal, pasta do episódio) ou None."""
    if achado['canal'] not in {c['id'] for c in dados.lista_canais(engine)}:
        return None
    try:
        root = dados.raiz(achado['canal'], engine)
        pasta = dados.pasta_episodio(root, achado['slug'])
    except (ValueError, OSError):
        return None
    passos = dados.ler(pasta / 'episode.json', {}).get('steps') or []
    humana = any(s.get('id') == achado['etapa'] and s.get('kind') == 'review' and (s.get('review') or {}).get('human')
                 for s in passos)
    return (root, pasta) if humana else None


def comandos(engine, texto):
    """Os comandos de aprovação humana válidos escritos num texto."""
    achados = []
    for linha in CONTINUACAO.sub(' ', str(texto)).splitlines():
        casou = LINHA.match(linha)
        achado = casou and interpretar(casou.group(1))
        local = achado and etapa_humana(engine, achado)
        if not local:
            continue
        feita = (dados.ler(local[1] / 'production-state.json', {}).get('steps') or {}).get(achado['etapa']) or {}
        achado['comando'] = linha.strip()
        achado['registrada_em'] = feita.get('approved_at') if feita.get('by') == 'human' else None
        achados.append(achado)
    return achados


def depois(registrada, mensagem):
    """A aprovação é posterior ao pedido? Se as datas não forem comparáveis, vale como pedido ainda aberto."""
    try:
        return dt.datetime.fromisoformat(registrada) > dt.datetime.fromisoformat(mensagem)
    except (TypeError, ValueError):
        return False


def da_conversa(engine, mensagens):
    """{momento da mensagem: comandos}. Cada etapa aparece só no pedido mais novo; atendido, não volta a ter botão.

    Uma resposta escrita depois do pedido também o encerra: quem pediu ajuste não pode aprovar o material antigo.
    Decisões tomadas em botões durante o turno (marcadas com 'decisao') não contam como resposta.
    """
    vistas, resultado, respondido = set(), {}, False
    for mensagem in reversed(mensagens):
        respondido = respondido or (mensagem['quem'] == 'voce' and not mensagem.get('decisao'))
        if mensagem['quem'] != 'claude':
            continue
        for achado in comandos(engine, mensagem['texto']):
            chave = (achado['canal'], achado['slug'], achado['etapa'])
            if chave in vistas:
                continue
            vistas.add(chave)
            registrada = depois(achado['registrada_em'], mensagem['em'])
            achado['pendente'] = not registrada and not respondido
            achado['respondida'] = respondido and not registrada
            resultado.setdefault(mensagem['em'], []).append(achado)
    return resultado


def argumentos(achado, nota):
    """Argumentos de tools/pipeline.py para a aprovação, com a nota que o usuário confirmou."""
    nota = ' '.join(str(nota or '').split())
    if not NOTA_MIN <= len(nota) <= NOTA_MAX or nota.startswith('-'):
        raise ValueError(f'Escreva uma nota de {NOTA_MIN} a {NOTA_MAX} caracteres sobre o que você conferiu.')
    extras = [v for chave in ('inspected', 'read') if achado[chave] for v in ('--' + chave, achado[chave])]
    return ['approve', achado['slug'], achado['etapa'], '--human', '--note', nota, *extras]

"""Operações do painel que reaproveitam a autorização e a conciliação do motor."""

import tempfile
from pathlib import Path

import dados
from cache import atomic_json, digest
from youtube_analytics import AnalyticsClient, period
from youtube_api import Client, UserError, Vault, lock, now
from youtube_videos import apply_catalog, catalog_plan, explicit_links, inventory, revalidate_public


CONEXOES = {'youtube': Client, 'analytics': AnalyticsClient}


def estado_conexoes(root):
    registradas = dados.ler(dados.pasta_painel(root) / 'conexoes.json', {})
    return {tipo: {'salva': (root / '.youtube' / f'{cliente.token_name}.dpapi').is_file(),
                   'ultima_verificacao': registradas.get(tipo)}
            for tipo, cliente in CONEXOES.items()}


def conferir_canal(root, canal, registradas):
    esperados = [(dados.inventario(root) or {}).get('channel')]
    esperados.extend(x['canal'] for x in registradas.values())
    if any(x and x['id'] != canal['id'] for x in esperados):
        raise UserError(f'O Google retornou o canal “{canal["title"]}”, diferente do canal deste projeto. '
                        'Selecione a conta e o canal corretos no Google e tente novamente.')


def verificar_cliente(root, tipo, client, registradas):
    try:
        canal = client.channel()
        conferir_canal(root, canal, registradas)
        if tipo == 'analytics':
            inicio, fim = period()
            client.report({'ids': 'channel==MINE', 'startDate': inicio, 'endDate': fim, 'metrics': 'views'})
    except UserError:
        raise
    except Exception:
        raise UserError('Não foi possível verificar o canal no Google. Confira a conexão e tente novamente.') from None
    return {'canal': canal, 'verificado_em': now()}


def conexao(root, tipo, autorizar=False):
    classe = CONEXOES[tipo]
    if not autorizar and not (root / '.youtube' / f'{classe.token_name}.dpapi').is_file():
        raise UserError('Conecte este serviço primeiro.')
    segredos = root / 'client_secrets.json'
    if not segredos.is_file():
        segredos = root / 'client_secrets.json.json'
    if autorizar and not segredos.is_file():
        raise UserError('Falta client_secrets.json com o cliente OAuth Desktop na pasta deste canal.')
    vault = Vault(root)
    arquivo = dados.pasta_painel(root) / 'conexoes.json'
    with lock(vault.folder):
        registradas = dados.ler(arquivo, {})
        if autorizar:
            # Só substituir a credencial existente após verificar o canal e a API.
            with tempfile.TemporaryDirectory(prefix='oauth-', dir=vault.folder) as pasta:
                provisoria = Vault(Path(pasta))
                try:
                    client = classe(provisoria, auth=True, secrets=segredos)
                except UserError:
                    raise
                except Exception:
                    raise UserError('Autorização não concluída. Se você cancelou, o prazo expirou ou houve uma '
                                    'falha no Google, tente conectar novamente.') from None
                resultado = verificar_cliente(root, tipo, client, registradas)
                vault.write(classe.token_name, provisoria.read(classe.token_name))
        else:
            resultado = verificar_cliente(root, tipo, classe(vault), registradas)
        atomic_json(arquivo, {**registradas, tipo: resultado})
    return resultado


def envios_pendentes(root):
    # Vault.write troca o arquivo atomicamente. A leitura do progresso pode ocorrer durante uma transferência.
    if not (root / '.youtube' / 'uploads.dpapi').is_file():
        return {}
    pendentes = {}
    for registro in Vault(root).read('uploads', {}).values():
        if registro.get('plan', {}).get('operation') != 'upload':
            continue
        pendentes.setdefault(registro['slug'], []).append(registro)
    return pendentes


def resumo_envio(registros):
    if len(registros) != 1:
        return {'bloqueio': 'Mais de uma tentativa registrada. Confira o histórico antes de retomar.'}
    registro = registros[0]
    plano = registro['plan']
    tamanho = plano['size']
    fase = registro.get('phase')
    bloqueio = 'A tentativa inicial ficou sem confirmação. Confira se o vídeo apareceu no canal.' if fase == 'initiating' else None
    return {'fase': fase, 'tamanho': tamanho, 'bloqueio': bloqueio,
            'bytes': tamanho if registro.get('result') else registro.get('bytes_sent', 0),
            'agendado_para': plano['body']['status'].get('publishAt')}


def plano_pendente(root, slug):
    registros = envios_pendentes(root).get(slug, [])
    if not registros:
        raise UserError('Não há envio pendente para este episódio.')
    resumo = resumo_envio(registros)
    if resumo.get('bloqueio'):
        raise UserError(resumo['bloqueio'])
    return registros[0]['plan']


def argumentos_retomada(plano):
    corpo = plano['body']
    status = corpo['status']
    quando = status.get('publishAt')
    privacidade = status['privacyStatus']
    args = ['schedule' if quando else 'upload', plano['slug'], '--category', corpo['snippet']['categoryId']]
    args += ['--at', quando] if quando else ['--privacy', privacidade]
    sim_nao = {True: 'yes', False: 'no'}
    args += ['--made-for-kids', sim_nao[status['selfDeclaredMadeForKids']],
             '--synthetic-media', sim_nao[status['containsSyntheticMedia']]]
    promocao = corpo.get('paidProductPlacementDetails', {}).get('hasPaidProductPlacement')
    if promocao is not None:
        args += ['--paid-promotion', sim_nao[promocao]]
    videos = [nome for nome in plano['inputs'] if Path(nome).suffix.lower() == '.mp4']
    if len(videos) != 1:
        raise UserError('O MP4 original não pôde ser identificado no plano de envio.')
    args.append('--video=' + videos[0])
    return args, bool(quando or privacidade == 'public'), quando


def vinculo(root, pauta, referencia, revisado=None):
    links = explicit_links(root, [f'{pauta}={referencia}'])
    vault = Vault(root)
    with lock(vault.folder):
        client = Client(vault)
        remoto = inventory(client, 0)
        registradas = dados.ler(dados.pasta_painel(root) / 'conexoes.json', {})
        conferir_canal(root, remoto['channel'], registradas)
        plano = catalog_plan(root, remoto, links)
        entrada = next(e for e in plano['entries'] if e['id'] == pauta)
        # O plano completo detecta conflitos com outras pautas. Só a linha revisada segue para gravação.
        plano['entries'] = [entrada]
        prova = digest({'canal': plano['channel'], 'catalogo': plano['catalog_sha256'], 'entrada': entrada})
        if revisado is not None:
            if prova != revisado or entrada['state'] != 'ready':
                raise UserError('O vídeo, o catálogo ou a entrega mudou desde a revisão. Faça outra simulação.')
            revalidate_public(client, plano)
            dados.salvar_inventario(root, remoto)
            apply_catalog(root, plano, vault)
        return {'canal': plano['channel'], 'entrada': entrada, 'prova': prova, 'aplicado': pauta in plano['applied']}

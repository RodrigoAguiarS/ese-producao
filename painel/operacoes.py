"""Operações do painel que reaproveitam a autorização e a conciliação do motor."""

import json
import tempfile
from pathlib import Path

import dados
import instagram_api
from cache import atomic_json, digest
from youtube_analytics import AnalyticsClient, period
from youtube_api import API, Client, UserError, Vault, lock, now
from youtube_videos import apply_catalog, catalog_plan, explicit_links, inventory, revalidate_public


CONEXOES = {'youtube': Client, 'analytics': AnalyticsClient}
MAX_ORIGINAL = 4000  # o mesmo limite dos textos do formulário de vídeo novo
ENDERECOS_GOOGLE = {'auth_uri': 'https://accounts.google.com/o/oauth2/auth',
                    'token_uri': 'https://oauth2.googleapis.com/token'}


def arquivo_google(root):
    return next((a for a in (root / 'client_secrets.json', root / 'client_secrets.json.json') if a.is_file()), None)


def guardar_cliente(root, conteudo):
    """Guarda no cofre do canal o arquivo do Google enviado pela tela. O login atual não muda."""
    try:
        corpo = json.loads(conteudo.lstrip('\ufeff')) if isinstance(conteudo, str) else None
    except ValueError:
        corpo = None
    if not isinstance(corpo, dict):
        raise UserError('Este arquivo não é o JSON do Google. Baixe-o de novo no Google Cloud, em Clientes.')
    cliente = corpo.get('installed')
    if not isinstance(cliente, dict):
        raise UserError('O cliente precisa ser do tipo “App para computador”. Crie um desse tipo no Google Cloud e '
                        'envie o JSON dele.')
    if (not all(isinstance(cliente.get(c), str) and cliente[c] for c in ('client_id', 'client_secret'))
            or any(cliente.get(c) != v for c, v in ENDERECOS_GOOGLE.items())):
        raise UserError('O arquivo está incompleto ou não é do Google. Baixe-o de novo no Google Cloud, em Clientes.')
    vault = Vault(root)
    with lock(vault.folder):
        vault.write('client', {'installed': cliente})
    return {'guardado': True}


def estado_conexoes(root):
    registradas = dados.ler(dados.pasta_painel(root) / 'conexoes.json', {})
    arquivo = arquivo_google(root)
    return {**{tipo: {'salva': (root / '.youtube' / f'{cliente.token_name}.dpapi').is_file(),
                      'ultima_verificacao': registradas.get(tipo)}
               for tipo, cliente in CONEXOES.items()},
            'cliente_google': {'guardado': (root / '.youtube' / 'client.dpapi').is_file(),
                               'arquivo': arquivo.name if arquivo else None},
            'instagram': {'salva': (root / '.instagram' / 'token.dpapi').is_file(),
                          'ultima_verificacao': dados.ler(arquivo_instagram(root), None)}}


def arquivo_instagram(root):
    # À parte de conexoes.json: conferir_canal compara tudo o que está lá com o canal do YouTube.
    return dados.pasta_painel(root) / 'conexao-instagram.json'


def conexao_instagram(root, chave=None, trocar=False):
    """Com `chave`, valida e guarda a que o usuário colou; sem ela, verifica a que está no cofre."""
    if chave is not None:
        instagram_api.conectar(root, chave, trocar)
    elif not (root / '.instagram' / 'token.dpapi').is_file():
        raise UserError('Conecte o Instagram primeiro.')
    conferida = instagram_api.conferir_conexao(root)
    resultado = {'canal': {'id': conferida['conta']['id'], 'title': '@' + conferida['conta']['username']},
                 'verificado_em': now(), 'vence_em': conferida['vence_em']}
    atomic_json(arquivo_instagram(root), resultado)
    return resultado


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
    segredos = arquivo_google(root)
    guardado = (root / '.youtube' / 'client.dpapi').is_file()
    if autorizar and not guardado and not segredos:
        raise UserError('Falta o arquivo do Google deste canal. Envie-o em “Arquivo do Google”, na linha do YouTube.')
    vault = Vault(root)
    arquivo = dados.pasta_painel(root) / 'conexoes.json'
    with lock(vault.folder):
        registradas = dados.ler(arquivo, {})
        if autorizar:
            # Só substituir a credencial existente após verificar o canal e a API.
            with tempfile.TemporaryDirectory(prefix='oauth-', dir=vault.folder) as pasta:
                provisoria = Vault(Path(pasta))
                if guardado:  # o motor lê o cliente de um arquivo; este some com a pasta ao fim do login
                    segredos = Path(pasta) / 'cliente.json'
                    atomic_json(segredos, vault.read('client'))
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


def texto_da_legenda(srt):
    """Só as falas de um SRT, sem numeração nem tempos."""
    falas = []
    for bloco in srt.replace('\r', '').split('\n\n'):
        linhas = bloco.strip().split('\n')
        inicio = next((i for i, linha in enumerate(linhas) if '-->' in linha), None)
        if inicio is not None:
            falas.extend(x.strip() for x in linhas[inicio + 1:] if x.strip())
    return ' '.join(falas)


def original(root, video_id):
    """Texto narrado de um vídeo do próprio canal, pela legenda do YouTube. Só leitura."""
    dados.video_do_canal(root, video_id)
    vault = Vault(root)
    with lock(vault.folder):
        client = Client(vault)
        faixas = client.get('captions', part='snippet', videoId=video_id).get('items', [])
        faixas = [f for f in faixas if f['snippet'].get('language', '').lower().startswith('pt')]
        if not faixas:
            return {'texto': '', 'automatica': False, 'aviso': 'Este vídeo não tem legenda em português no YouTube.'}
        # A legenda enviada vale mais que a automática.
        faixa = min(faixas, key=lambda f: f['snippet'].get('trackKind', '').lower() == 'asr')
        resposta = client.request('GET', API + 'captions/' + faixa['id'], params={'tfmt': 'srt'})
    if resposta.status_code != 200:
        return {'texto': '', 'automatica': False, 'aviso': 'O YouTube não entregou a legenda deste vídeo.'}
    texto = texto_da_legenda(resposta.content.decode('utf-8-sig', 'replace'))
    return {'texto': texto[:MAX_ORIGINAL], 'automatica': faixa['snippet'].get('trackKind', '').lower() == 'asr',
            'aviso': 'O texto foi cortado no limite do formulário.' if len(texto) > MAX_ORIGINAL else ''}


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

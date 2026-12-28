"""Chave da ElevenLabs informada na tela, criptografada para o usuário atual do Windows (DPAPI).

Vale para as produções abertas pelo painel, que a recebem na variável de ambiente lida por tools/voz.py. Sem chave
guardada, continua valendo a variável do Windows. A chave não volta para a tela, nem em erro ou log.
"""
import os
import re
import tempfile
from pathlib import Path

import creditos
import voz
from youtube_api import UserError, protect

VARIAVEL = 'ELEVENLABS_API_KEY'


def arquivo(engine):
    return Path(engine) / '.conexoes' / 'elevenlabs.dpapi'


def guardada(engine):
    caminho = arquivo(engine)
    if not caminho.is_file():
        return None
    try:
        return protect(caminho.read_bytes(), True).decode('utf-8')
    except (UserError, UnicodeDecodeError):
        raise ValueError('A chave guardada da ElevenLabs não abre neste usuário do Windows. '
                         'Em Conexões, cole a chave de novo ou remova a guardada.') from None


def variaveis(engine):
    """O que a sessão de produção recebe a mais no ambiente."""
    chave = guardada(engine)
    return {VARIAVEL: chave} if chave else {}


def situacao(engine):
    try:
        chave = guardada(engine)
    except ValueError as exc:
        return {'configurada': True, 'origem': 'painel', 'erro': str(exc)}
    resposta = creditos.consultar((lambda: chave) if chave else voz.elevenlabs_api_key)
    return {**resposta, 'origem': 'painel' if chave else 'windows' if resposta['configurada'] else None}


def guardar(engine, chave):
    """Confere a chave na ElevenLabs, sem gastar créditos, e só então substitui a guardada."""
    chave = chave.strip() if isinstance(chave, str) else ''
    if not re.fullmatch(r'[A-Za-z0-9_-]{20,200}', chave):
        raise ValueError('Isto não parece uma chave da ElevenLabs. Copie a chave inteira em API Keys.')
    resposta = creditos.consultar(lambda: chave)
    # Sem a permissão de leitura da conta, a chave existe e narra; só o saldo não aparece.
    if resposta.get('erro') not in (None, creditos.SEM_PERMISSAO):
        raise ValueError(resposta['erro'] + ' Nada foi alterado.')
    destino = arquivo(engine)
    destino.parent.mkdir(exist_ok=True)
    fd, provisorio = tempfile.mkstemp(dir=destino.parent, suffix='.tmp')
    try:
        with os.fdopen(fd, 'wb') as saida:
            saida.write(protect(chave.encode('utf-8')))
        os.replace(provisorio, destino)
    finally:
        if os.path.exists(provisorio):
            os.unlink(provisorio)
    return {**resposta, 'origem': 'painel'}


def esquecer(engine):
    arquivo(engine).unlink(missing_ok=True)
    return situacao(engine)

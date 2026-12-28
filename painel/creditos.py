"""Créditos da conta ElevenLabs, só leitura. A chave não sai daqui: nem na resposta, nem em erro ou log."""
import datetime as dt
import json
import urllib.error
import urllib.request

import dados  # noqa: F401  (põe tools/ no caminho)
import voz

ENDERECO = 'https://api.elevenlabs.io/v1/user/subscription'
SEM_PERMISSAO = ('A sua chave não tem permissão para consultar a conta. No site da ElevenLabs, em API Keys, '
                 'edite a chave, ative User: Read (user_read) e clique em Atualizar. A narração não é afetada.')
RECUSA = 'A ElevenLabs não aceitou a chave. Confira se ela continua válida em API Keys.'


def recusa(erro):
    try:
        situacao = json.load(erro)['detail']['status']
    except (OSError, ValueError, KeyError, TypeError, AttributeError):
        situacao = None
    return SEM_PERMISSAO if situacao == 'missing_permissions' else RECUSA


def consultar(chave=voz.elevenlabs_api_key, abrir=urllib.request.urlopen):
    """Consulta de assinatura: não gera áudio e não gasta créditos."""
    base = {'verificado_em': dt.datetime.now(dt.timezone.utc).isoformat()}
    try:
        segredo = chave()
    except ValueError:
        return {**base, 'configurada': False}
    base['configurada'] = True
    try:
        with abrir(urllib.request.Request(ENDERECO, headers={'xi-api-key': segredo}), timeout=20) as resposta:
            corpo = json.load(resposta)
        usados, limite = int(corpo['character_count']), int(corpo['character_limit'])
        renova = corpo.get('next_character_count_reset_unix')
        renova = dt.datetime.fromtimestamp(renova, dt.timezone.utc).isoformat() if renova else None
    except urllib.error.HTTPError as erro:
        return {**base, 'erro': recusa(erro) if erro.code in (400, 401, 403)
                else f'A ElevenLabs respondeu HTTP {erro.code}.'}
    except (OSError, ValueError, KeyError, TypeError, OverflowError):
        return {**base, 'erro': 'Não foi possível consultar a ElevenLabs. Confira a internet e tente de novo.'}
    return {**base, 'usados': usados, 'limite': limite, 'restantes': max(0, limite - usados),
            'porcentagem': round(100 * usados / limite, 1) if limite else None,
            'plano': str(corpo.get('tier') or ''), 'renova_em': renova}

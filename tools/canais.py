"""Raiz do motor × raiz do canal. Biblioteca padrão apenas.

O motor (tools/, requirements/, documentos comuns) fica na raiz do repositório. Cada canal é uma raiz completa em
canais/<id>/ (config/, episodios/, cache/, historico/...). Uma raiz fora de canais/ é o próprio motor (testes e
instalações de um canal só).
"""
import re
from pathlib import Path

from cache import inside, read_json

ENGINE = Path(__file__).resolve().parents[1]
DEFAULT = 'e_se'
ALIASES = {'ese': DEFAULT}
CHANNEL_ID = re.compile(r'^[a-z0-9][a-z0-9_-]*$')


def engine_root(root):
    """Pasta do motor para uma raiz de canal; a própria raiz quando ela não está em canais/."""
    root = Path(root).resolve()
    return root.parents[1] if root.parent.name == 'canais' else root


def shared_file(root, path):
    """`path` dentro do canal; se não existir lá, o mesmo caminho relativo no motor (nunca para episodios/).

    Mantém válidos os manifestos que declaram {root}/tools/... sem reescrevê-los.
    """
    path, root = Path(path), Path(root).resolve()
    base = engine_root(root)
    if base == root or path.exists():
        return path
    try:
        relative = path.resolve().relative_to(root)
    except ValueError:
        return path
    if not relative.parts or relative.parts[0] == 'episodios':
        return path
    shared = base / relative
    return shared if shared.exists() else path


def default_root(root=ENGINE):
    """Raiz usada sem --canal: o canal padrão quando `root` é o motor separado; senão a própria `root`."""
    root = Path(root).resolve()
    if (root / 'config/canal.json').is_file():
        return root
    candidate = root / 'canais' / DEFAULT
    return candidate if (candidate / 'config/canal.json').is_file() else root


def select(root, channel=None):
    """Raiz do canal pedido com --canal; omitido, `default_root`."""
    if channel is None:
        return default_root(root)
    base = engine_root(root)
    channel = ALIASES.get(channel, channel)
    if not isinstance(channel, str) or not CHANNEL_ID.fullmatch(channel):
        raise ValueError('ID de canal inválido.')
    candidate = (base / 'canais' / channel).resolve()
    if not inside(candidate, base) or candidate == base:
        raise ValueError('Canal deve ficar dentro da pasta canais/.')
    config = candidate / 'config/canal.json'
    if not inside(config.resolve(), candidate) or not config.is_file():
        if channel == DEFAULT and (base / 'config/canal.json').is_file():
            return base
        raise ValueError('Canal inexistente ou configuração fora de sua pasta: ' + channel)
    declared = read_json(config).get('channel_id')
    # O canal padrão nasceu antes de channel_id; o canal.json dele não é alterado só para isso.
    if declared != channel and not (declared is None and channel == DEFAULT):
        raise ValueError('channel_id não corresponde ao canal selecionado.')
    return candidate


def pop_channel(argv):
    """Separa `--canal ID` (ou `--canal=ID`) de qualquer posição, para CLIs com subcomandos aninhados."""
    rest, channel, items = [], None, iter(argv)
    for item in items:
        if item == '--canal':
            channel = next(items, '')
        elif item.startswith('--canal='):
            channel = item.split('=', 1)[1]
        else:
            rest.append(item)
    return channel, rest

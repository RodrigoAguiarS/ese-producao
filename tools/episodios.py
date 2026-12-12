"""Identificação e descoberta de episódios sob episodios/. Biblioteca padrão apenas.

Contrato:
- Episódio é uma pasta de episodios/ que contém episode.json, em qualquer profundidade (agrupamentos como
  episodios/trilogia/parte-1 são válidos).
- O identificador é o caminho relativo a episodios/, com "/" (primeiro nível: o próprio slug). É o que `list` imprime e o
  que os comandos aceitam; nomes de pasta repetidos em agrupamentos diferentes não colidem.
- A descoberta não entra em episódios já encontrados (pastas auxiliares como src/, validation/ ou logs/ nunca são
  episódios), ignora pastas ocultas e links, e descarta qualquer manifesto cujo caminho real saia de episodios/.
"""
import os
import re
from pathlib import Path

from cache import inside

# Letras minúsculas sem acento, números e hífens, sem hífen no começo, no fim ou repetido.
SLUG = re.compile(r'^[a-z0-9]+(?:-[a-z0-9]+)*$')
SLUG_MAX = 80
RESERVED = {'con', 'prn', 'aux', 'nul', *(f'com{i}' for i in range(1, 10)), *(f'lpt{i}' for i in range(1, 10))}
SLUG_MESSAGE = ('Slug inválido: use apenas letras minúsculas sem acento, números e hífens '
                f'(sem hífen no começo, no fim ou repetido; até {SLUG_MAX} caracteres), por exemplo meu-episodio.')
SKIP_DIRS = {'node_modules', '__pycache__'}


def check_slug(slug):
    """Valida o nome de uma pasta nova de episódio; erro objetivo, sem criar nada."""
    if not isinstance(slug, str) or not SLUG.fullmatch(slug) or len(slug) > SLUG_MAX:
        raise ValueError(SLUG_MESSAGE)
    if slug in RESERVED:
        raise ValueError('Slug inválido: o nome é reservado pelo Windows (' + slug + ').')
    return slug


def base(root):
    return Path(root) / 'episodios'


def resolve(root, ref):
    """Pasta do episódio a partir do identificador (ou de um caminho absoluto dentro de episodios/).

    Recusa referências vazias, com ".." ou que saiam de episodios/ (inclusive por link). Não exige que a pasta exista.
    """
    ref = str(ref).strip()
    if not ref:
        raise ValueError('Informe o episódio.')
    raw = Path(ref)
    if not raw.is_absolute() and '..' in raw.parts:
        raise ValueError('Referência de episódio inválida (".." não é permitido): ' + ref)
    path = (raw if raw.is_absolute() else base(root) / raw).resolve()
    if not inside(path, base(root)) or path == base(root).resolve():
        raise ValueError('O episódio deve estar dentro de ese-producao/episodios/.')
    return path


def episode_id(root, path):
    """Identificador estável (relativo a episodios/, com "/") de uma pasta de episódio."""
    return Path(path).resolve().relative_to(base(root).resolve()).as_posix()


def discover(root):
    """Pastas de episódio sob episodios/, ordenadas pelo identificador, sem duplicatas."""
    top = base(root)
    if not top.is_dir():
        return []
    found = {}
    for current, dirs, files in os.walk(top, followlinks=False):
        here = Path(current)
        if 'episode.json' in files and here != top:
            dirs[:] = []  # o interior do episódio é auxiliar
            if inside(here / 'episode.json', top):
                found[episode_id(root, here)] = here.resolve()
            continue
        dirs[:] = sorted(d for d in dirs if not d.startswith('.') and d not in SKIP_DIRS)
    return [found[k] for k in sorted(found)]

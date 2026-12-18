"""Resolução única do ambiente local (Lemo, Python, Node, FFmpeg, navegador). Biblioteca padrão apenas.

Todos os consumidores (runner, doctor, vozes, catálogo e subprocessos) usam este módulo, para que diagnóstico e
produção enxerguem o mesmo ambiente. Os wrappers .ps1 aplicam a mesma regra para o Python (tools/ambiente.ps1).

Precedência, da mais forte para a mais fraca:
  lemo_root  config/ambiente.local.json  >  variável LEMO_OPUSCAR_HOME  >  erro (sem valor padrão)
  python     config                      >  interpretador que executa este código
  node       config                      >  `node` no PATH
  ffmpeg     config                      >  `ffmpeg` no PATH (ffprobe fica ao lado do ffmpeg)
  browser    config                      >  vazio (o doctor procura o Chromium do Playwright)

Um valor configurado e inexistente é erro: nunca há fallback silencioso para outro executável. O arquivo JSON só é
obrigatório quando não há LEMO_OPUSCAR_HOME. O runner exporta LEMO_OPUSCAR_HOME (valor resolvido) para os subprocessos.
Mensagens citam apenas o nome da chave e o caminho configurado; nenhum outro conteúdo do arquivo é impresso.
"""
import json
import os
import shutil
import sys
from pathlib import Path

import canais

CONFIG = 'config/ambiente.local.json'
EXAMPLE = 'config/ambiente.exemplo.json'
HOME_VARIABLE = 'LEMO_OPUSCAR_HOME'
EXECUTABLES = ('python', 'node', 'ffmpeg')
KNOWN = ('schema_version', 'lemo_root') + EXECUTABLES + ('browser',)


def read_config(root):
    """Conteúdo do JSON local ({} se o arquivo não existe). JSON ilegível é erro objetivo.

    Canal (canais/<id>) sem arquivo próprio herda o do motor, com shared_root apontando para ele.
    """
    path, shared = Path(root) / CONFIG, {}
    if not path.is_file():
        base = canais.engine_root(root)
        if base == Path(root).resolve() or not (base / CONFIG).is_file():
            return {}
        path, shared = base / CONFIG, {'shared_root': str(base)}
    try:
        data = json.loads(path.read_text(encoding='utf-8-sig'))
    except ValueError as exc:
        raise ValueError(f'{CONFIG} não é um JSON válido ({exc.__class__.__name__}); corrija a sintaxe.') from None
    if not isinstance(data, dict):
        raise ValueError(f'{CONFIG} deve conter um objeto JSON.')
    return {**shared, **data}


def _text(config, key):
    value = config.get(key)
    if value is None or value == '':
        return ''
    if not isinstance(value, str):
        raise ValueError(f'{CONFIG}: "{key}" deve ser texto (caminho ou nome do executável).')
    return value.strip()


def locate(value):
    """Caminho do executável se `value` é um arquivo existente ou um nome encontrado no PATH; senão None."""
    if not value:
        return None
    if Path(value).is_file():
        return str(Path(value))
    found = shutil.which(value)
    return found


def resolve(root, environ=None):
    """Ambiente efetivo: {nome: valor, 'fonte': {nome: origem}, 'avisos': [...]}. Não exige que os arquivos existam.

    Só falha quando falta o essencial (lemo_root) ou o JSON está ilegível; a existência dos executáveis é verificada por
    `problems` (usada pelo doctor) e pelos wrappers.
    """
    environ = os.environ if environ is None else environ
    config = read_config(root)
    result, source, warnings = {}, {}, []
    configured = _text(config, 'lemo_root')
    home = (environ.get(HOME_VARIABLE) or '').strip()
    if configured:
        result['lemo_root'], source['lemo_root'] = configured, 'config'
        if home and Path(home).resolve() != Path(configured).resolve():
            warnings.append(f'{HOME_VARIABLE} aponta para outra pasta que lemo_root; vale lemo_root do arquivo de configuração.')
    elif home:
        result['lemo_root'], source['lemo_root'] = home, 'ambiente'
    else:
        raise ValueError(f'lemo_root ausente: defina-o em {CONFIG} (modelo em {EXAMPLE}) ou a variável {HOME_VARIABLE}.')
    for name in EXECUTABLES:
        value = _text(config, name)
        if value:
            result[name], source[name] = value, 'config'
        elif name == 'python':
            result[name], source[name] = sys.executable, 'interpretador atual'
        else:
            found = shutil.which(name)
            result[name], source[name] = (found, 'PATH') if found else ('', 'ausente')
    result['browser'], source['browser'] = _text(config, 'browser'), ('config' if _text(config, 'browser') else 'ausente')
    return {**result, 'fonte': source, 'avisos': warnings}


def problems(resolved):
    """Lista de problemas objetivos do ambiente resolvido (vazia se tudo existe)."""
    found = []
    lib = Path(resolved['lemo_root'])
    if not lib.is_dir():
        found.append(f'lemo_root ({resolved["fonte"]["lemo_root"]}) não é uma pasta existente: {lib}')
    for name in EXECUTABLES:
        value = resolved.get(name, '')
        if not value:
            found.append(f'{name} não configurado e ausente do PATH.')
        elif not locate(value):
            found.append(f'{name} ({resolved["fonte"][name]}) não encontrado: {value}')
    if resolved.get('browser') and not Path(resolved['browser']).is_file():
        found.append(f'browser (config) não encontrado: {resolved["browser"]}')
    return found


def load(root, environ=None):
    """Configuração para o motor: o JSON original, com apenas as chaves ausentes preenchidas pela resolução.

    Mantém os valores configurados exatamente como estão (a identidade dos checkpoints depende deles) e acrescenta
    lemo_root/python/node/ffmpeg quando o JSON não os traz. Devolve (env, resolvido).
    """
    resolved = resolve(root, environ)
    env = dict(read_config(root))
    for name in ('lemo_root',) + EXECUTABLES:
        if not _text(env, name) and resolved[name]:
            env[name] = resolved[name]
    return env, resolved

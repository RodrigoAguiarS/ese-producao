"""Rastreio auxiliar dos insumos de um episódio: o que os scripts citam ou importam e nenhuma etapa declara.

A declaração em inputs/outputs de episode.json continua sendo a fonte de verdade. A análise é estática e parcial:

- ERROS (comprovados): caminho literal de arquivo existente (strings reais do código, sem comentários nem docstrings) e
  importação local resolvida (`import`/`from` de Python; `import`/`require` relativos de JavaScript) cujo arquivo existe e
  não está declarado. Bloqueiam o rastreio.
- AVISOS (heurísticos): caminhos montados por f-string, `format`, `%` ou concatenação, resolvidos como padrão (`*`) contra
  arquivos existentes; e chaves de params/manifest lidas por um script de etapa com escopo de cache que não as lista.
  Nunca bloqueiam: podem apontar para arquivos que o script não usa de fato.
- Não coberto: caminhos totalmente calculados (Path(a) / b, arquivos lidos pelo conteúdo de outro arquivo), dependências de
  node_modules/pacotes, parâmetros lidos por módulos importados e acessos por variáveis com outros nomes.
"""
import ast
import glob
import re
from pathlib import Path

import canais
from cache import inside

SKIP = ('validation', 'logs', 'stills', 'prototype', 'strips', 'backups')
EXT = r'(?:png|jpe?g|json|ttf|otf|woff2?|mjs|cjs|js|py|wav|mp3|svg|glsl|frag|vert|md|txt|csv|hdr|obj|glb)'
COMMON = {'pipeline.py', 'cache.py'}  # insumos comuns do motor, já na identidade das etapas
JS_SUFFIXES = {'.js', '.mjs', '.cjs', '.ts', '.html', '.htm'}
LITERAL = re.compile(r"""["'`]([^"'`\n$]{3,200}\.""" + EXT + r""")["'`]""")
TEMPLATE_JS = re.compile(r'`([^`\n]{3,200}\.' + EXT + r')`')
JS_IMPORT = re.compile(r"""(?:\bfrom\s*|\bimport\s*\(\s*|\brequire\s*\(\s*|\bimport\s+)["'](\.{1,2}/[^"'\n]+)["']""")
PARAMS_NAMES = {'params', 'PARAMS', 'P'}
MANIFEST_NAMES = {'M', 'manifest', 'MANIFEST'}
JS_PARAMS = (re.compile(r"""\bparams\s*\.\s*([A-Za-z_]\w*)"""), re.compile(r"""\bparams\s*\[\s*["'](\w+)["']\s*\]"""))
MANIFEST_KEYS = re.compile(r"""\b(?:M|manifest|MANIFEST)\s*\[\s*["'](\w+)["']\s*\]""")


def strip_js_comments(text):
    """Remove comentários // e /* */ de código JS/HTML sem cortar strings (aspas simples, duplas e crases)."""
    out, i, n, quote = [], 0, len(text), None
    while i < n:
        c = text[i]
        if quote:
            out.append(c)
            if c == '\\' and i + 1 < n:
                out.append(text[i + 1]); i += 2; continue
            if c == quote or (c == '\n' and quote != '`'):
                quote = None
            i += 1
        elif c in '"\'`':
            quote = c; out.append(c); i += 1
        elif text.startswith('//', i):
            while i < n and text[i] != '\n':
                i += 1
        elif text.startswith('/*', i):
            end = text.find('*/', i + 2)
            i = n if end < 0 else end + 2
            out.append(' ')
        else:
            out.append(c); i += 1
    return re.sub(r'<!--.*?-->', ' ', ''.join(out), flags=re.S)


def _docstring_ids(tree):
    ids = set()
    for node in ast.walk(tree):
        if isinstance(node, (ast.Module, ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)) and node.body:
            first = node.body[0]
            if isinstance(first, ast.Expr) and isinstance(first.value, ast.Constant) and isinstance(first.value.value, str):
                ids.add(id(first.value))
    return ids


def _template(node):
    """Texto de uma expressão de string com as partes variáveis trocadas por '*'; None se não for string."""
    if isinstance(node, ast.Constant) and isinstance(node.value, str):
        return node.value
    if isinstance(node, ast.JoinedStr):
        return ''.join(v.value if isinstance(v, ast.Constant) else '*' for v in node.values)
    if isinstance(node, ast.BinOp) and isinstance(node.op, ast.Add):
        left, right = _template(node.left), _template(node.right)
        if left is None and right is None:
            return None
        return (left if left is not None else '*') + (right if right is not None else '*')
    return None


def python_references(text):
    """(literais, padrões, importações) de um módulo Python; levanta SyntaxError se não compilar."""
    tree = ast.parse(text)
    skip = _docstring_ids(tree)
    literals, patterns, imports = [], [], []
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            imports.extend((alias.name, ()) for alias in node.names)
        elif isinstance(node, ast.ImportFrom) and node.module and not node.level:
            imports.append((node.module, tuple(a.name for a in node.names)))
        elif isinstance(node, ast.Constant) and isinstance(node.value, str) and id(node) not in skip:
            value = node.value
            if re.search(r'\{[^}]*\}|%[sd]', value):
                patterns.append(re.sub(r'\{[^}]*\}|%[sd]', '*', value))
            else:
                literals.append(value)
        elif isinstance(node, (ast.JoinedStr, ast.BinOp)):
            value = _template(node)
            if value and '*' in value:
                patterns.append(value)
    ext = re.compile(r'\.' + EXT + r'$')
    return ([v for v in literals if 3 <= len(v) <= 200 and ext.search(v) and '\n' not in v and not re.fullmatch(r'\.\w+', v)],
            [v for v in patterns if 3 <= len(v) <= 200 and ext.search(v) and '\n' not in v], imports)


def python_param_keys(text):
    """(chaves de params, chaves do manifesto) lidas por literais em `params[...]`, `params.get(...)`, `M['params'][...]`."""
    found = {'params': set(), 'manifest': set()}

    def target(node):
        if isinstance(node, ast.Name):
            return 'params' if node.id in PARAMS_NAMES else 'manifest' if node.id in MANIFEST_NAMES else None
        if (isinstance(node, ast.Subscript) and isinstance(node.slice, ast.Constant) and node.slice.value == 'params'
                and isinstance(node.value, ast.Name) and node.value.id in MANIFEST_NAMES):
            return 'params'
        return None
    for node in ast.walk(ast.parse(text)):
        key = kind = None
        if isinstance(node, ast.Subscript) and isinstance(node.slice, ast.Constant) and isinstance(node.slice.value, str):
            key, kind = node.slice.value, target(node.value)
        elif (isinstance(node, ast.Call) and isinstance(node.func, ast.Attribute) and node.func.attr == 'get'
              and node.args and isinstance(node.args[0], ast.Constant) and isinstance(node.args[0].value, str)):
            key, kind = node.args[0].value, target(node.func.value)
        if kind and key and key.isidentifier():
            found[kind].add(key)
    found['manifest'] -= {'params', 'steps'}
    return found['params'], found['manifest']


def text_references(text, suffix):
    """(literais, padrões, importações relativas) de JS/HTML/JSON e outros textos, por expressões regulares."""
    if suffix in JS_SUFFIXES:
        text = strip_js_comments(text)
    patterns = [re.sub(r'\$\{[^}]*\}', '*', m) for m in TEMPLATE_JS.findall(text) if '${' in m]
    return LITERAL.findall(text), patterns, JS_IMPORT.findall(text) if suffix in JS_SUFFIXES else []


class Analysis:
    def __init__(self, p):
        self.p, self.errors, self.warnings, self.limits = p, [], [], []
        self.declared = self.declared_files()
        self.bases = tuple(dict.fromkeys((p.episode, p.root, canais.engine_root(p.root), p.episode / 'src', p.episode / 'tools')))

    def declared_files(self):
        found = set()
        for step in self.p.steps:
            for key in ('inputs', 'outputs'):
                for pattern in step[key]:
                    try:
                        found.update(self.p.files([pattern], output=(key == 'outputs')))
                    except (ValueError, OSError, KeyError):
                        pass  # ainda não gerado ou sem estilo definido; a própria etapa acusa a ausência
        return found

    def sources(self):
        p = self.p
        return sorted({f for pattern in ('tools/*', 'src/**/*', 'index.html', '*.mjs', '*.js', '*.py')
                       for f in p.episode.glob(pattern) if f.is_file()})

    def relevant(self, file):
        """Arquivo que conta como insumo não declarado (dentro do episódio fora das pastas geradas, ou do produtor)."""
        p = self.p
        file = Path(file)
        if str(file.resolve()) in self.declared or not (inside(file, p.episode) or inside(file, canais.engine_root(p.root))):
            return False
        if inside(file, p.episode) and file.relative_to(p.episode).parts[0] in SKIP:
            return False
        return file.name not in ('production-state.json', '.production.lock')

    def find(self, ref):
        clean = ref
        while clean.startswith('./'):
            clean = clean[2:]
        for base in self.bases:
            candidate = (base / clean).resolve()
            if candidate.is_file():
                return candidate
        return None

    def run(self):
        for source in self.sources():
            try:
                text = source.read_text(encoding='utf-8')
            except (OSError, UnicodeDecodeError):
                continue
            if source.suffix == '.py':
                try:
                    literals, patterns, imports = python_references(text)
                except SyntaxError:
                    self.limits.append(f'{source.name}: sintaxe Python não analisável; usada varredura textual.')
                    literals, patterns, imports = text_references(text, '.py')
            else:
                literals, patterns, imports = text_references(text, source.suffix.lower())
            self.literal_errors(source, literals)
            self.import_errors(source, imports)
            self.pattern_warnings(source, patterns)
        self.parameter_warnings()
        # Mesma ordem e deduplicação do rastreio original: um erro por arquivo.
        seen, unique = set(), []
        for item in self.errors:
            if item[0] not in seen:
                seen.add(item[0]); unique.append(item)
        self.errors = [text for _, text in unique]
        return {'erros': self.errors, 'avisos': sorted(dict.fromkeys(self.warnings)), 'limites': self.limits}

    def short(self, file):
        file = Path(file).resolve()
        base = self.p.root if inside(file, self.p.root) else canais.engine_root(self.p.root)
        return file.relative_to(base).as_posix()

    def add_error(self, source, file):
        if self.relevant(file):
            self.errors.append((str(Path(file).resolve()), f'{source.name} → {self.short(file)}'))

    def literal_errors(self, source, literals):
        for ref in dict.fromkeys(literals):
            found = self.find(ref)
            if found:
                self.add_error(source, found)

    def import_errors(self, source, imports):
        for item in imports:
            if source.suffix == '.py':
                found = self.python_module(source, *item)
            else:
                found = self.js_module(source, item)
            for file in found:
                if file.name not in COMMON:
                    self.add_error(source, file)

    def python_module(self, source, module, names):
        parts = module.split('.')
        roots = (source.parent, self.p.episode / 'tools', self.p.episode / 'src', self.p.episode, canais.engine_root(self.p.root) / 'tools')
        hits = []
        for base in roots:
            for candidate in (base.joinpath(*parts).with_suffix('.py'), base.joinpath(*parts, '__init__.py')):
                if candidate.is_file():
                    hits.append(candidate.resolve())
            for name in names:
                candidate = base.joinpath(*parts, name).with_suffix('.py')
                if candidate.is_file():
                    hits.append(candidate.resolve())
            if hits:
                break
        return hits

    def js_module(self, source, specifier):
        base = (source.parent / specifier).resolve()
        for candidate in (base, *(base.with_name(base.name + e) for e in ('.js', '.mjs', '.cjs', '.json')),
                          *(base / ('index' + e) for e in ('.js', '.mjs', '.cjs'))):
            if candidate.is_file():
                return [candidate]
        return []

    def pattern_warnings(self, source, patterns):
        for pattern in dict.fromkeys(patterns):
            if pattern.lstrip('./').startswith('*') and '/' not in pattern:
                continue  # amplo demais para dizer algo útil
            for base in self.bases:
                pending = []
                for hit in glob.glob(str(base / pattern.lstrip('./') if pattern.startswith('./') else base / pattern), recursive=True):
                    if Path(hit).is_file() and self.relevant(hit):
                        pending.append(self.short(hit))
                if pending:
                    self.warnings.append(f'{source.name}: caminho dinâmico "{pattern}" corresponde a {len(pending)} arquivo(s) '
                                         f'sem declaração (ex.: {pending[0]}); confirmar se são consumidos.')
                    break

    def parameter_warnings(self):
        p = self.p
        for step in p.steps:
            scope = step.get('cache')
            if not isinstance(scope, dict):
                continue
            try:
                files = p.files(step['inputs'])
            except (ValueError, OSError, KeyError):
                continue
            for path in files:
                file = Path(path)
                if file.suffix not in ('.py', '.js', '.mjs', '.cjs') or not inside(file, p.episode):
                    continue
                try:
                    text = file.read_text(encoding='utf-8')
                except (OSError, UnicodeDecodeError):
                    continue
                if file.suffix == '.py':
                    try:
                        used, keys = python_param_keys(text)
                    except SyntaxError:
                        continue  # já registrado em limites pela varredura de referências
                else:
                    text = strip_js_comments(text)
                    used = {k for pattern in JS_PARAMS for k in pattern.findall(text)}
                    keys = {k for k in MANIFEST_KEYS.findall(text) if k not in ('params', 'steps')}
                for key in sorted(used - set(scope.get('params', []))):
                    self.warnings.append(f'etapa {step["id"]}: {file.name} lê params["{key}"], que não está em cache.params; '
                                         'confirmar o escopo (a leitura pode ser de outro objeto).')
                for key in sorted(keys - set(scope.get('manifest', []))):
                    self.warnings.append(f'etapa {step["id"]}: {file.name} lê manifest["{key}"], que não está em cache.manifest; '
                                         'confirmar o escopo.')


def analyze(p):
    """Análise somente leitura: {'erros': [...], 'avisos': [...], 'limites': [...]}."""
    return Analysis(p).run()

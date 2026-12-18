"""Contratos de manutenção: run --json, criação de episódios, ambiente, catálogo, thumbnails/históricos e episódios aninhados.

Tudo em pastas temporárias com dados sintéticos: sem produção, TTS, render, download ou toque nos episódios reais.
"""
import contextlib
import io
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import unittest
import unittest.mock
from pathlib import Path

ORIGINAL = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ORIGINAL / 'tools'))
import ambiente
import catalogo
import check_thumbnail
import episodios
import historico
import pipeline
import youtube
from cache import atomic_json, read_json


def cli(root, *argv):
    """Executa pipeline.main() como o __main__ faz; devolve (código, stdout, stderr)."""
    out, err, old = io.StringIO(), io.StringIO(), sys.argv
    sys.argv = ['pipeline.py', '--root', str(root), *argv]
    try:
        with contextlib.redirect_stdout(out), contextlib.redirect_stderr(err):
            try:
                code = pipeline.main()
            except (ValueError, OSError, KeyError, json.JSONDecodeError) as exc:
                print('ERRO: ' + str(exc), file=sys.stderr)
                code = 1
            except SystemExit as exc:
                code = exc.code
    finally:
        sys.argv = old
    return code, out.getvalue(), err.getvalue()


class Base(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(prefix='ese-contratos-')
        self.root = Path(self.tmp.name)
        self.addCleanup(self.tmp.cleanup)

    def config(self, **values):
        (self.root / 'config').mkdir(exist_ok=True)
        data = {'lemo_root': str(self.root / 'lib'), 'python': sys.executable}
        data.update(values)
        atomic_json(self.root / 'config/ambiente.local.json', data)

    def channel_files(self):
        (self.root / 'config').mkdir(exist_ok=True)
        for name in ('canal.json', 'pipeline-template.json'):
            shutil.copyfile(ORIGINAL / 'canais/e_se/config' / name, self.root / 'config' / name)

    def episode(self, ident, steps=None, title='Episódio'):
        folder = self.root / 'episodios' / ident
        folder.mkdir(parents=True)
        atomic_json(folder / 'episode.json', {'schema_version': 1, 'title': title, 'params': {}, 'steps': steps or []})
        return folder


# ------------------------------------------------------------------ A. run --json

class RunJson(Base):
    def setUp(self):
        super().setUp()
        self.config()
        self.script = "from pathlib import Path\nPath('out.txt').write_text(Path('in.txt').read_text())\n"
        self.make('ok', self.script)
        self.make('falha', "import sys\nprint('boom')\nsys.exit(3)\n", out=False)

    def make(self, name, code, out=True):
        folder = self.episode(name, [{'id': 'build', 'inputs': ['in.txt', 'build.py'], 'outputs': ['out.txt'],
                                      'command': ['{python}', 'build.py']}])
        (folder / 'in.txt').write_text('x')
        (folder / 'build.py').write_text(code)

    def test_execucao_json_e_um_unico_objeto_sem_linhas_de_progresso(self):
        code, out, err = cli(self.root, 'run', 'ok', 'build', '--json')
        self.assertEqual(code, 0, err)
        data = json.loads(out)  # a saída padrão inteira é JSON
        self.assertTrue(data['ok'])
        self.assertEqual((data['episode'], data['stage']), ('ok', 'build'))
        self.assertEqual([(s['id'], s['status']) for s in data['steps']], [('build', 'passed')])
        self.assertTrue(Path(data['steps'][0]['log']).is_file())
        self.assertNotIn('RUN ', out)
        code, out, _ = cli(self.root, 'run', 'ok', 'build', '--json')
        self.assertEqual([s['status'] for s in json.loads(out)['steps']], ['cached'])

    def test_falha_da_etapa_devolve_json_com_log_e_codigo_1(self):
        code, out, err = cli(self.root, 'run', 'falha', 'build', '--json')
        self.assertEqual(code, 1)
        data = json.loads(out)
        self.assertFalse(data['ok'])
        self.assertEqual(data['failed_step'], 'build')
        self.assertEqual(data['steps'][-1]['status'], 'failed')
        self.assertIn('Código de saída 3', data['error'])
        self.assertIn('boom', Path(data['log']).read_text(encoding='utf-8'))
        self.assertTrue(err.startswith('ERRO:'))

    def test_falha_antes_da_execucao_usa_o_mesmo_formato(self):
        code, out, err = cli(self.root, 'run', 'inexistente', 'build', '--json')
        self.assertEqual(code, 1)
        data = json.loads(out)
        self.assertFalse(data['ok'])
        self.assertEqual(data['steps'], [])
        self.assertTrue(data['error'])
        code, out, _ = cli(self.root, 'run', 'ok', 'etapa-que-nao-existe', '--json')
        self.assertEqual((code, json.loads(out)['ok']), (1, False))

    def test_usos_existentes_continuam_iguais(self):
        code, out, _ = cli(self.root, 'run', 'ok', 'build')
        self.assertEqual(code, 0)
        self.assertTrue(out.startswith('RUN build') and 'PASS build' in out)
        with self.assertRaises(ValueError):
            json.loads(out)
        code, out, _ = cli(self.root, 'run', 'ok', 'build', '--dry-run', '--json')
        self.assertEqual(code, 0)
        self.assertEqual(json.loads(out), [{'id': 'build', 'status': 'passed',
                                            'reason': 'Insumos e saídas conferidos por SHA-256.'}])
        code, out, _ = cli(self.root, 'status', 'ok', '--json')
        self.assertIsInstance(json.loads(out), list)


# ------------------------------------------------------------------ B. criação de episódios

class NovoEpisodio(Base):
    def setUp(self):
        super().setUp()
        self.channel_files()

    def new(self, slug, **kw):
        with contextlib.redirect_stdout(io.StringIO()):
            pipeline.new_episode(self.root, slug, **kw)

    def test_slug_aceita_so_letras_minusculas_numeros_e_hifens(self):
        for slug in ('meu-episodio', 'a1', 'nobel-fisica-2020-x'):
            self.assertEqual(episodios.check_slug(slug), slug)
        invalid = ['meu_episodio', 'Meu-Episodio', 'a--b', '-a', 'a-', 'a b', 'áê', 'a/b', '../x', 'con', 'nul', 'x' * 81, '', '.']
        for slug in invalid:
            with self.subTest(slug=slug), self.assertRaisesRegex(ValueError, 'Slug inválido'):
                episodios.check_slug(slug)
        with self.assertRaisesRegex(ValueError, 'letras minúsculas.*números e hífens'):
            self.new('com_underscore')

    def test_checkout_sem_pasta_episodios_e_inicializado(self):
        self.assertFalse((self.root / 'episodios').exists())
        self.new('primeiro')
        self.assertTrue((self.root / 'episodios/primeiro/episode.json').is_file())
        self.assertEqual(read_json(self.root / 'episodios/primeiro/lines.json'), [])

    def test_erro_de_validacao_nao_cria_nada(self):
        for slug, kw in (('Invalido', {}), ('valido', {'perfil': 'inexistente'}), ('a/b', {})):
            with self.subTest(slug=slug), self.assertRaises(ValueError):
                self.new(slug, **kw)
            self.assertFalse((self.root / 'episodios').exists())

    def test_nao_sobrescreve_e_recusa_episodios_que_e_arquivo(self):
        self.new('novo')
        (self.root / 'episodios/novo/marca.txt').write_text('minha')
        with self.assertRaisesRegex(ValueError, 'já existe'):
            self.new('novo')
        self.assertEqual((self.root / 'episodios/novo/marca.txt').read_text(), 'minha')
        other = Path(tempfile.mkdtemp(prefix='ese-arquivo-'))
        self.addCleanup(shutil.rmtree, other, True)
        shutil.copytree(self.root / 'config', other / 'config')
        (other / 'episodios').write_text('arquivo')
        with self.assertRaisesRegex(ValueError, 'não é uma pasta'):
            pipeline.new_episode(other, 'x')

    def test_pastas_aninhadas_nao_sao_criadas_por_new(self):
        with self.assertRaises(ValueError):
            self.new('grupo/parte-1')
        self.assertFalse((self.root / 'episodios').exists())


# ------------------------------------------------------------------ C. ambiente

class Ambiente(Base):
    def test_precedencia_do_lemo_config_depois_variavel(self):
        self.config(lemo_root=str(self.root / 'a'))
        found = ambiente.resolve(self.root, {'LEMO_OPUSCAR_HOME': str(self.root / 'a')})
        self.assertEqual((found['fonte']['lemo_root'], found['avisos']), ('config', []))
        found = ambiente.resolve(self.root, {'LEMO_OPUSCAR_HOME': str(self.root / 'b')})
        self.assertEqual(Path(found['lemo_root']), self.root / 'a')
        self.assertIn('LEMO_OPUSCAR_HOME aponta para outra pasta', found['avisos'][0])
        atomic_json(self.root / 'config/ambiente.local.json', {'python': sys.executable})
        found = ambiente.resolve(self.root, {'LEMO_OPUSCAR_HOME': str(self.root / 'b')})
        self.assertEqual((found['lemo_root'], found['fonte']['lemo_root']), (str(self.root / 'b'), 'ambiente'))

    def test_sem_lemo_o_erro_diz_o_que_fazer(self):
        with self.assertRaisesRegex(ValueError, r'lemo_root ausente.*LEMO_OPUSCAR_HOME'):
            ambiente.resolve(self.root, {})

    def test_python_vazio_usa_o_interpretador_atual_e_valor_invalido_e_erro(self):
        self.config(python='')
        found = ambiente.resolve(self.root, {})
        self.assertEqual((found['python'], found['fonte']['python']), (sys.executable, 'interpretador atual'))
        self.config(python=str(self.root / 'nao' / 'existe' / 'python.exe'))
        found = ambiente.resolve(self.root, {})
        self.assertEqual(found['fonte']['python'], 'config')  # sem fallback silencioso
        text = '\n'.join(ambiente.problems(found))
        self.assertIn('python (config) não encontrado', text)

    def test_mensagens_nao_revelam_conteudo_do_arquivo(self):
        secret = 'sk-NAO-VAZAR-123'
        (self.root / 'config').mkdir()
        (self.root / 'config/ambiente.local.json').write_text('{"token": "' + secret + '", ', encoding='utf-8')
        with self.assertRaises(ValueError) as caught:
            ambiente.resolve(self.root, {})
        self.assertNotIn(secret, str(caught.exception))
        self.assertIn('JSON válido', str(caught.exception))
        self.config(python=123)
        with self.assertRaisesRegex(ValueError, '"python" deve ser texto'):
            ambiente.resolve(self.root, {})

    def test_load_preserva_valores_configurados_e_preenche_so_o_que_falta(self):
        self.config(python='meu-python', extra='ficou')
        env, _ = ambiente.load(self.root, {})
        self.assertEqual((env['python'], env['extra']), ('meu-python', 'ficou'))
        self.config(python='')
        atomic_json(self.root / 'config/ambiente.local.json', {'lemo_root': str(self.root / 'lib')})
        env, _ = ambiente.load(self.root, {})
        self.assertEqual(env['python'], sys.executable)

    def test_runner_e_diagnostico_usam_o_mesmo_ambiente(self):
        atomic_json(self.root / 'config/ambiente.local.json', {'lemo_root': str(self.root / 'lib')})
        self.episode('ep', [{'id': 's', 'inputs': ['a'], 'outputs': ['b'], 'command': ['{python}', 'x.py']}])
        p = pipeline.Pipeline(self.root, 'ep')
        self.assertEqual(p.expand('{python}'), sys.executable)
        self.assertEqual(p.environment()['LEMO_OPUSCAR_HOME'], str(self.root / 'lib'))
        self.assertEqual(p.environment()['ESE_PIPELINE'], '1')

    def doctor(self, provider='elevenlabs'):
        out = io.StringIO()
        with contextlib.redirect_stdout(out):
            code = pipeline.doctor(self.root, provider)
        return code, {c['item']: c for c in json.loads(out.getvalue())['checks']}

    def test_doctor_aponta_executavel_configurado_inexistente_e_versoes_minimas(self):
        self.config(node=str(self.root / 'sem-node'), ffmpeg=sys.executable)
        code, checks = self.doctor()
        self.assertEqual(code, 1)
        self.assertFalse(checks['node']['ok'])
        self.assertIn(f'python >= {pipeline.MIN_PYTHON[0]}.{pipeline.MIN_PYTHON[1]}', checks)
        self.assertEqual(checks['python']['origem'], 'config')
        self.assertFalse(checks['lemo_root (pasta)']['ok'])

    def test_doctor_sem_configuracao_nenhuma_explica(self):
        out = io.StringIO()
        with contextlib.redirect_stdout(out), unittest.mock.patch.dict(os.environ, {}, clear=False):
            os.environ.pop('LEMO_OPUSCAR_HOME', None)
            code = pipeline.doctor(self.root, 'elevenlabs')
        self.assertEqual(code, 1)
        self.assertIn('lemo_root ausente', out.getvalue())

    @unittest.skipUnless(os.name == 'nt' and shutil.which('powershell'), 'Windows PowerShell 5.1 indisponível')
    def test_wrapper_usa_a_mesma_regra_e_nao_cai_para_outro_python(self):
        for name in ('tools/ese.ps1', 'tools/ambiente.ps1'):
            (self.root / name).parent.mkdir(exist_ok=True)
            shutil.copyfile(ORIGINAL / name, self.root / name)
        for source in (ORIGINAL / 'tools').glob('*.py'):
            shutil.copyfile(source, self.root / 'tools' / source.name)
        self.channel_files()
        (self.root / 'episodios').mkdir()

        def wrapper(*args):
            return subprocess.run(['powershell', '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File',
                                   str(self.root / 'tools/ese.ps1'), *args], capture_output=True, text=True,
                                  encoding='utf-8', errors='replace', timeout=120)
        self.config()
        self.assertEqual(wrapper('list').returncode, 0)
        self.config(python=str(self.root / 'nao-existe' / 'python.exe'))
        result = wrapper('list')
        self.assertEqual(result.returncode, 1)
        self.assertIn('python configurado', result.stderr)
        self.assertNotIn(str(self.root), result.stdout)
        self.config(python='')  # nada configurado: PATH, como o motor (interpretador atual)
        self.assertEqual(wrapper('list').returncode, 0)


# ------------------------------------------------------------------ D. preparação do ambiente

class PreparacaoDoAmbiente(unittest.TestCase):
    def test_exemplo_versionado_nao_tem_dados_pessoais_e_usa_so_chaves_conhecidas(self):
        text = (ORIGINAL / 'config/ambiente.exemplo.json').read_text(encoding='utf-8')
        data = json.loads(text)
        self.assertLessEqual(set(data), set(ambiente.KNOWN))
        for key in ('lemo_root', 'python', 'node', 'ffmpeg'):
            self.assertIn('CAMINHO', data[key])
        self.assertNotRegex(text, r'(?i)users[\\/]|rodri|[a-z]:/(?!CAMINHO)')
        ignored = (ORIGINAL / '.gitignore').read_text(encoding='utf-8')
        self.assertIn('config/ambiente.local.json', ignored)
        self.assertNotIn('ambiente.exemplo', ignored)

    def test_requirements_declaram_exatamente_os_modulos_que_o_doctor_procura(self):
        names = {}
        for file in ('base', 'edge'):
            for line in (ORIGINAL / 'requirements' / f'{file}.txt').read_text(encoding='utf-8').splitlines():
                line = line.strip()
                if line and not line.startswith('#'):
                    match = re.fullmatch(r'([A-Za-z0-9_.-]+)(?:(?:>=|==|~=)[0-9][0-9A-Za-z.]*)?', line)
                    self.assertIsNotNone(match, line)
                    names[file] = names.get(file, []) + [match.group(1)]
        modules = {'Pillow': 'PIL', 'faster-whisper': 'faster_whisper', 'edge-tts': 'edge_tts'}
        as_modules = lambda pkgs: {modules.get(n, n) for n in pkgs}
        self.assertEqual(as_modules(names['base']), set(pipeline.REQUIRED_MODULES))
        self.assertEqual(as_modules(names['edge']), set(pipeline.EDGE_MODULES))


# ------------------------------------------------------------------ E. catálogo de estilos

README_STYLES = """# Estilos
## Documentário · categoria A
| Nome Um | descrição | [`um`](um/STYLE.md) | demo-um |
| Nome Dois | descrição | [`dois`](dois/STYLE.md) | *demo-dois* |
## Outra · categoria B
| Nome Três | descrição | [`tres`](tres/STYLE.md) | demo-tres |
"""


class CatalogoDeEstilos(Base):
    def setUp(self):
        super().setUp()
        self.lib = self.root / 'lib'
        for slug in ('um', 'dois', 'tres', 'sem-linha'):
            (self.lib / 'styles' / slug).mkdir(parents=True)
            (self.lib / 'styles' / slug / 'STYLE.md').write_text('x')
        (self.lib / 'styles/README.md').write_text(README_STYLES, encoding='utf-8')
        (self.lib / 'output').mkdir()
        (self.lib / 'output/CATALOGO-ESTILOS-E-SE.md').write_text('use `um` e `dois`', encoding='utf-8')
        (self.root / 'config').mkdir()
        self.path = self.root / 'config/catalogo-estilos.json'
        atomic_json(self.path, catalogo.build(self.root, self.lib))

    def mutate(self, fn):
        data = read_json(self.path)
        fn(data)
        atomic_json(self.path, data)

    def test_catalogo_igual_ao_gerado_passa(self):
        ok, evidence = catalogo.check(self.root, self.lib)
        self.assertTrue(ok, evidence)
        styles = {s['slug']: s for s in read_json(self.path)['estilos']}
        self.assertEqual(styles['dois']['categoria'], 'Documentário')
        self.assertTrue(styles['um']['recomendacao_editorial'] and not styles['tres']['recomendacao_editorial'])
        self.assertEqual(styles['sem-linha']['categoria'], 'sem categoria no índice')

    def test_cada_campo_derivado_participa_da_comparacao(self):
        cases = {
            'nome': lambda d: d['estilos'][0].__setitem__('nome', 'Outro'),
            'categoria': lambda d: d['estilos'][1].__setitem__('categoria', 'Errada'),
            'demo': lambda d: d['estilos'][1].__setitem__('demo', 'outro-demo'),
            'recomendacao_editorial': lambda d: d['estilos'][2].__setitem__('recomendacao_editorial', True),
            'total': lambda d: d.__setitem__('total', 99),
            'fonte': lambda d: d.__setitem__('fonte', 'antiga'),
        }
        for field, change in cases.items():
            with self.subTest(campo=field):
                atomic_json(self.path, catalogo.build(self.root, self.lib))
                self.mutate(change)
                ok, evidence = catalogo.check(self.root, self.lib)
                self.assertFalse(ok)
                self.assertIn(field, evidence)
        atomic_json(self.path, catalogo.build(self.root, self.lib))
        self.mutate(lambda d: d['estilos'].pop())
        ok, evidence = catalogo.check(self.root, self.lib)
        self.assertFalse(ok)
        self.assertIn('faltam estilos', evidence)

    def test_verificacao_e_somente_leitura_e_deterministica(self):
        self.mutate(lambda d: d['estilos'][0].__setitem__('nome', 'Outro'))
        before = (self.path.read_bytes(), self.path.stat().st_mtime_ns, sorted(p.name for p in (self.root / 'config').iterdir()))
        results = [catalogo.check(self.root, self.lib) for _ in range(3)]
        self.assertEqual(len(set(results)), 1)
        after = (self.path.read_bytes(), self.path.stat().st_mtime_ns, sorted(p.name for p in (self.root / 'config').iterdir()))
        self.assertEqual(before, after)

    def test_ausencias_dao_mensagem_objetiva(self):
        (self.lib / 'styles/README.md').unlink()
        ok, evidence = catalogo.check(self.root, self.lib)
        self.assertFalse(ok)
        self.assertIn('índice de estilos do Lemo', evidence)
        self.path.unlink()
        self.assertEqual(catalogo.check(self.root, self.lib)[0], False)
        self.path.write_text('{ruim', encoding='utf-8')
        self.assertIn('ilegível', catalogo.check(self.root, self.lib)[1])


# ------------------------------------------------------------------ G. thumbnails e ferramentas históricas

class ThumbnailEHistoricas(Base):
    def test_nome_legado_continua_importavel_e_cli_distingue_os_contratos(self):
        self.assertIs(check_thumbnail.main, check_thumbnail.check_legacy)
        calls = []
        with unittest.mock.patch.object(check_thumbnail, 'check_legacy', lambda p: calls.append(('legado', p)) or 0), \
                unittest.mock.patch.object(check_thumbnail, 'check_episode',
                                           lambda ep, root, lib: calls.append(('atual', Path(ep).name, Path(lib).name)) or 1):
            err = io.StringIO()
            with contextlib.redirect_stderr(err):
                self.assertEqual(check_thumbnail.cli(['legado', 'trabalho']), 0)
                self.assertEqual(check_thumbnail.cli(['trabalho']), 0)  # forma antiga, com aviso
            self.assertIn('LEGADO', err.getvalue())
            self.config(lemo_root=str(self.root / 'minha-lib'))
            self.episode('ep-novo')
            self.assertEqual(check_thumbnail.cli(['atual', 'ep-novo', '--root', str(self.root)]), 1)
        self.assertEqual(calls, [('legado', 'trabalho'), ('legado', 'trabalho'), ('atual', 'ep-novo', 'minha-lib')])
        with contextlib.redirect_stderr(io.StringIO()), contextlib.redirect_stdout(io.StringIO()):
            self.assertEqual(check_thumbnail.cli([]), 2)
            self.assertEqual(check_thumbnail.cli(['legado']), 2)
            self.assertEqual(check_thumbnail.cli(['--x', 'y']), 2)

    def test_trava_das_ferramentas_historicas(self):
        keep = {k: v for k, v in os.environ.items() if k not in ('ESE_HISTORICO', 'ESE_PIPELINE')}
        for env, via_runner, allowed in (({}, True, False), ({}, False, False), ({'ESE_PIPELINE': '1'}, False, False),
                                         ({'ESE_PIPELINE': '1'}, True, True), ({'ESE_HISTORICO': '1'}, False, True)):
            with self.subTest(env=env, via_runner=via_runner), unittest.mock.patch.dict(os.environ, keep, clear=True):
                os.environ.update(env)
                if allowed:
                    historico.exigir('x.py', via_runner)
                else:
                    with contextlib.redirect_stderr(io.StringIO()) as err, self.assertRaises(SystemExit) as caught:
                        historico.exigir('x.py', via_runner)
                    self.assertEqual(caught.exception.code, 2)
                    self.assertIn('ESE_HISTORICO=1', err.getvalue())

    def test_toda_ferramenta_historica_chama_a_trava_antes_de_qualquer_efeito(self):
        names = ('native_extra', 'native_extra_v2', 'native_preflight', 'native_proof', 'native_timeline', 'native_validate',
                 'thumbnail_stage', 'publish_thumbnail', 'prepare_part2', 'prepare_part2_qa', 'prepare_part3')
        for name in names:
            with self.subTest(name=name):
                text = (ORIGINAL / 'tools' / f'{name}.py').read_text(encoding='utf-8')
                guard = text.index('_historico.exigir(')
                for effect in ('write_text', 'write_bytes', 'subprocess.', 'mkdir', 'open(', 'shutil.', 'atomic_json'):
                    if effect in text:
                        self.assertLess(guard, text.index(effect), effect)
                self.assertIn(f"'{name}.py'", text)
        for name in ('prepare_part2', 'prepare_part2_qa', 'prepare_part3'):
            self.assertIn('via_runner=False', (ORIGINAL / 'tools' / f'{name}.py').read_text(encoding='utf-8'))

    def config(self, **values):
        (self.root / 'config').mkdir(exist_ok=True)
        atomic_json(self.root / 'config/ambiente.local.json', values)

    def episode(self, ident):
        folder = self.root / 'episodios' / ident
        folder.mkdir(parents=True)
        return folder


# ------------------------------------------------------------------ J. episódios aninhados

MOMENTOS = """# Momentos
| ID | Título | Acontecimento | Fontes | Status | Manifesto | Vídeo | Publicação | Evidência |
|---|---|---|---|---|---|---|---|---|
| MH-001 | E se um avião pousasse no rio? | Voo (2009) | — | PENDENTE | — | — | — | — |
## Diretrizes permanentes da série
Texto.
"""


class EpisodiosAninhados(Base):
    def setUp(self):
        super().setUp()
        self.channel_files()
        self.config_json()
        self.episode('simples')
        self.episode('grupo/parte-1', title='E se um avião pousasse no rio?')
        self.episode('grupo/parte-2')
        (self.root / 'episodios/grupo/parte-1/src').mkdir()
        atomic_json(self.root / 'episodios/grupo/parte-1/src/episode.json', {'schema_version': 1})  # auxiliar, não é episódio
        (self.root / 'episodios/.oculto').mkdir()
        atomic_json(self.root / 'episodios/.oculto/episode.json', {'schema_version': 1})
        (self.root / 'episodios/vazio').mkdir()

    def config_json(self):
        atomic_json(self.root / 'config/ambiente.local.json', {'lemo_root': str(self.root / 'lib'), 'python': sys.executable})

    def test_descoberta_sem_duplicatas_nem_pastas_auxiliares(self):
        ids = [episodios.episode_id(self.root, p) for p in episodios.discover(self.root)]
        self.assertEqual(ids, ['grupo/parte-1', 'grupo/parte-2', 'simples'])

    def test_links_para_fora_de_episodios_nao_entram(self):
        outside = Path(tempfile.mkdtemp(prefix='ese-fora-'))
        self.addCleanup(shutil.rmtree, outside, True)
        atomic_json(outside / 'episode.json', {'schema_version': 1})
        link = self.root / 'episodios/externo'
        try:
            os.symlink(outside, link, target_is_directory=True)
        except (OSError, NotImplementedError):
            made = os.name == 'nt' and subprocess.run(['cmd', '/c', 'mklink', '/J', str(link), str(outside)],
                                                      capture_output=True).returncode == 0  # junção: sem privilégio
            if not made:
                self.skipTest('sem permissão para criar link ou junção')
        self.assertNotIn('externo', [episodios.episode_id(self.root, p) for p in episodios.discover(self.root)])

    def test_resolve_recusa_escapes(self):
        for ref in ('', '..', '../lib', 'grupo/../../x', str(self.root), str(self.root / 'episodios')):
            with self.subTest(ref=ref), self.assertRaises(ValueError):
                episodios.resolve(self.root, ref)
        self.assertEqual(episodios.resolve(self.root, 'grupo/parte-1'), (self.root / 'episodios/grupo/parte-1').resolve())
        self.assertEqual(episodios.resolve(self.root, str(self.root / 'episodios/simples')), (self.root / 'episodios/simples').resolve())

    def test_list_imprime_identificadores_inequivocos(self):
        code, out, _ = cli(self.root, 'list')
        self.assertEqual(code, 0)
        self.assertEqual([json.loads(line)['episode'] for line in out.splitlines()], ['grupo/parte-1', 'grupo/parte-2', 'simples'])
        (self.root / 'episodios/simples/episode.json').write_text('{ruim')
        code, out, _ = cli(self.root, 'list')
        self.assertEqual(code, 0)
        self.assertIn('ilegível', next(l for l in out.splitlines() if '"simples"' in l))

    def test_comandos_aceitam_o_identificador_aninhado(self):
        self.assertEqual(pipeline.Pipeline(self.root, 'grupo/parte-1').episode_id, 'grupo/parte-1')
        with contextlib.redirect_stdout(io.StringIO()):
            pipeline.decide(self.root, 'grupo/parte-2', 'Decisão sobre o episódio aninhado.', 'decisao')
        self.assertTrue((self.root / 'episodios/grupo/parte-2/DECISOES.md').is_file())
        self.assertFalse((self.root / 'episodios/grupo/parte-1/DECISOES.md').exists())
        text = pipeline.context(self.root)  # sem slug: o mais recente com decisões, mesmo aninhado
        self.assertIn('CONTEXTO DO EPISÓDIO grupo/parte-2', text)
        self.assertNotIn('ilegível', text)
        self.assertIn('CONTEXTO DO EPISÓDIO grupo/parte-2', pipeline.context(self.root, 'grupo/parte-2'))
        with self.assertRaisesRegex(ValueError, 'inválida|dentro'):
            pipeline.decide(self.root, '../lib', 'Texto longo o bastante.', 'decisao')
        with self.assertRaisesRegex(ValueError, 'inexistente'):
            pipeline.decide(self.root, 'grupo', 'Texto longo o bastante.', 'decisao')

    def test_backup_nao_confunde_episodios_de_mesmo_nome(self):
        (self.root / 'backups').mkdir()
        for ident in ('grupo/parte-1', 'grupo/parte-2'):
            with contextlib.redirect_stdout(io.StringIO()):
                pipeline.backup(pipeline.Pipeline(self.root, ident))
        names = sorted(p.name for p in (self.root / 'backups').iterdir())
        self.assertTrue(names[0].startswith('grupo__parte-1-') and names[1].startswith('grupo__parte-2-'))

    def test_duplicata_de_titulo_em_episodio_aninhado_e_detectada(self):
        (self.root / 'MOMENTOS-HISTORICOS.md').write_text(MOMENTOS, encoding='utf-8')
        with self.assertRaisesRegex(ValueError, 'Título já existe'):
            catalogo.momentos_prepare(self.root, 'MH-001')

    def test_adaptador_do_youtube_enxerga_aninhados(self):
        old = youtube.ROOT
        youtube.ROOT = self.root
        self.addCleanup(setattr, youtube, 'ROOT', old)
        slugs = [e['slug'] for e in youtube.existing_episodes()]
        self.assertEqual(slugs, ['grupo/parte-1', 'grupo/parte-2', 'simples'])
        self.assertEqual(youtube.episode_dir('grupo/parte-1'), (self.root / 'episodios/grupo/parte-1').resolve())
        with self.assertRaises(SystemExit):
            youtube.episode_dir('../lib')


if __name__ == '__main__':
    unittest.main()

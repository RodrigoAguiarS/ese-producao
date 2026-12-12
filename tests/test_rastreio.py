"""Rastreio de insumos: erros comprovados × avisos heurísticos, e falsos positivos relevantes. Fixtures sintéticas."""
import contextlib
import io
import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'tools'))
import rastreio
import tecnico
from cache import atomic_json, read_json
from pipeline import Pipeline


class Fixture(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(prefix='ese-rastreio-')
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        (self.root / 'config').mkdir()
        (self.root / 'tools').mkdir()
        atomic_json(self.root / 'config/ambiente.local.json', {'lemo_root': str(self.root / 'lib'), 'python': sys.executable})
        self.ep = self.root / 'episodios/ep'
        for name in ('tools', 'src', 'audio', 'assets'):
            (self.ep / name).mkdir(parents=True)
        for name in ('declarado.png', 'nao-declarado.png', 'audio/a.wav', 'assets/b.png'):
            (self.ep / name).write_bytes(b'x')
        self.inputs = ['tools/build.py', 'declarado.png']
        self.scope = {'params': ['width'], 'manifest': []}

    def write(self, name, text):
        (self.ep / name).write_text(text, encoding='utf-8')

    def analyze(self, steps=None):
        manifest = {'schema_version': 1, 'params': {}, 'steps': steps or [
            {'id': 'build', 'inputs': self.inputs, 'outputs': ['out.txt'], 'command': ['{python}', 'tools/build.py'],
             'cache': self.scope}]}
        atomic_json(self.ep / 'episode.json', manifest)
        return rastreio.analyze(Pipeline(self.root, 'ep'))

    def names(self, items):
        return ' | '.join(items)


class Literais(Fixture):
    def test_literal_real_e_erro_mas_comentario_e_docstring_nao(self):
        self.write('tools/build.py', '"""Usa nao-declarado.png apenas na documentação."""\n'
                                     '# veja nao-declarado.png\n'
                                     'x = "assets/b.png"\n')
        result = self.analyze()
        self.assertEqual(result['erros'], ['build.py → episodios/ep/assets/b.png'])
        self.assertNotIn('nao-declarado.png', self.names(result['erros']))

    def test_arquivo_declarado_nao_e_erro(self):
        self.write('tools/build.py', 'a = "declarado.png"\nb = "./declarado.png"\n')
        self.assertEqual(self.analyze()['erros'], [])

    def test_comentarios_js_nao_geram_erro_mas_strings_sim(self):
        self.write('tools/build.py', 'pass\n')
        self.write('src/page.mjs', "// ver nao-declarado.png\n/* assets/b.png */\n"
                                   "const a = 'http://exemplo.com/x.png'; // audio/a.wav\n"
                                   "const b = `${base}/nao-declarado.png`;\nconst c = 'assets/b.png';\n")
        result = self.analyze()
        self.assertEqual(result['erros'], ['page.mjs → episodios/ep/assets/b.png'])

    def test_fragmentos_de_extensao_nao_contam(self):
        self.write('tools/build.py', 'ext = ".png"\nname = "x" + ".json"\n')
        result = self.analyze()
        self.assertEqual((result['erros'], result['avisos']), ([], []))

    def test_sintaxe_invalida_nao_derruba_a_analise(self):
        self.write('tools/build.py', 'def (:\n x = "assets/b.png"\n')
        result = self.analyze()
        self.assertIn('assets/b.png', self.names(result['erros']))
        self.assertTrue(any('sintaxe' in text for text in result['limites']))

    def test_strip_js_preserva_urls_e_strings_com_barras(self):
        text = rastreio.strip_js_comments("a = 'http://x.com/a.png'; b = \"//nao-e-comentario.png\"; // fim\n/* x */c = 1")
        self.assertIn('http://x.com/a.png', text)
        self.assertIn('//nao-e-comentario.png', text)
        self.assertNotIn('fim', text)


class Importacoes(Fixture):
    def test_importacao_python_local_nao_declarada_e_erro_mas_stdlib_e_comuns_nao(self):
        self.write('tools/helper.py', 'X = 1\n')
        self.write('tools/build.py', 'import json, os\nimport cache, pipeline\nimport helper\nfrom pathlib import Path\n')
        result = self.analyze()
        self.assertEqual(result['erros'], ['build.py → episodios/ep/tools/helper.py'])

    def test_importacao_declarada_passa(self):
        self.write('tools/helper.py', 'X = 1\n')
        self.write('tools/build.py', 'from helper import X\n')
        self.inputs.append('tools/helper.py')
        self.assertEqual(self.analyze()['erros'], [])

    def test_importacao_relativa_de_js_resolve_extensao_e_index(self):
        (self.ep / 'src/lib').mkdir()
        self.write('src/lib/index.js', 'export const a = 1')
        self.write('src/util.mjs', 'export const b = 2')
        self.write('tools/build.py', 'pass\n')
        self.write('src/page.mjs', "import { b } from './util';\nimport a from './lib';\nimport x from 'three';\n")
        result = self.analyze()
        self.assertEqual(sorted(result['erros']), ['page.mjs → episodios/ep/src/lib/index.js', 'page.mjs → episodios/ep/src/util.mjs'])


class Heuristicas(Fixture):
    def test_caminho_dinamico_e_aviso_nunca_erro(self):
        self.write('tools/build.py', 'for i in range(3):\n    p = f"audio/{i}.wav"\nq = "assets/" + name + ".png"\n'
                                     'r = "audio/%s.wav" % i\n')
        result = self.analyze()
        self.assertEqual(result['erros'], [])
        self.assertTrue(any('audio/*.wav' in w and 'episodios/ep/audio/a.wav' in w for w in result['avisos']))
        self.assertTrue(any('assets/*.png' in w for w in result['avisos']))

    def test_padrao_sem_arquivo_correspondente_ou_declarado_nao_avisa(self):
        self.write('tools/build.py', 'a = f"outra-pasta/{i}.wav"\nb = f"{i}.png"\nc = f"declarado{i}.png"\n')
        self.assertEqual(self.analyze()['avisos'], [])

    def test_parametros_fora_do_escopo_de_cache_avisam_sem_bloquear(self):
        self.write('tools/build.py', 'w = params["width"]\nf = params.get("fps")\nt = M["params"]["voice"]\n'
                                     'x = P["fps"]\ny = M["title"]\n# params["comentario"]\n')
        result = self.analyze()
        text = self.names(result['avisos'])
        self.assertIn('params["fps"]', text)
        self.assertIn('params["voice"]', text)
        self.assertIn('manifest["title"]', text)
        self.assertNotIn('params["width"]', text)
        self.assertNotIn('comentario', text)
        self.assertEqual(result['erros'], [])

    def test_etapa_sem_escopo_de_cache_nao_gera_aviso_de_parametro(self):
        self.write('tools/build.py', 'f = params["fps"]\n')
        steps = [{'id': 'build', 'inputs': self.inputs, 'outputs': ['out.txt'], 'command': ['{python}', 'tools/build.py']}]
        self.assertEqual(self.analyze(steps)['avisos'], [])


class Etapa(Fixture):
    def run_trace(self):
        out = io.StringIO()
        with contextlib.redirect_stdout(out):
            tecnico.traceability(Pipeline(self.root, 'ep'))
        return out.getvalue()

    def test_avisos_sao_gravados_e_mostrados_sem_bloquear(self):
        self.write('tools/build.py', 'p = f"audio/{i}.wav"\n')
        self.analyze()
        output = self.run_trace()
        self.assertIn('AVISO (heurístico)', output)
        report = read_json(self.ep / 'validation/rastreabilidade.json')
        self.assertTrue(report['ok'])
        self.assertEqual(report['sem_declaracao'], [])
        self.assertTrue(report['avisos'] and report['limites'])

    def test_erro_comprovado_bloqueia_e_fica_no_relatorio(self):
        self.write('tools/build.py', 'x = "assets/b.png"\n')
        self.analyze()
        with self.assertRaisesRegex(ValueError, 'não declarados.*assets/b.png'), contextlib.redirect_stdout(io.StringIO()):
            tecnico.traceability(Pipeline(self.root, 'ep'))
        report = read_json(self.ep / 'validation/rastreabilidade.json')
        self.assertFalse(report['ok'])
        self.assertEqual(report['sem_declaracao'], ['build.py → episodios/ep/assets/b.png'])


if __name__ == '__main__':
    unittest.main()

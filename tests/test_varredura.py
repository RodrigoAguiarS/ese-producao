"""Varredura quadro a quadro depois do render (tools/varredura.py), com imagens e vídeo sintéticos."""
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from types import SimpleNamespace

import numpy as np

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / 'tools'))
import ambiente
import varredura as v
from cache import atomic_json, read_json

FPS = 30


def filme(n=30, w=90, h=160, brilho=1., passo=0):
    """Cena com textura; `passo` desloca a imagem a cada quadro, como uma panorâmica."""
    cena = np.random.default_rng(7).uniform(60, 180, (h // 5, (w + passo * n) // 5 + 1))
    cena = np.kron(cena, np.ones((5, 5))) * brilho
    return [cena[:h, i * passo:i * passo + w].astype(np.float32) for i in range(n)]


def avaliar(frames, **kw):
    return v.avaliar(v.medir(frames), FPS, **kw)


class Defeitos(unittest.TestCase):
    def test_quadrado_preto_de_um_quadro(self):
        for nome, w, h, brilho in (('vertical', 90, 160, 1.), ('horizontal', 160, 90, 1.), ('cena escura', 90, 160, .15)):
            with self.subTest(nome):
                frames = filme(w=w, h=h, brilho=brilho)
                frames[12] = frames[12].copy(); frames[12][40:70, 30:60] = 0
                defeitos, _, _, _ = avaliar(frames, escala=12)
                self.assertEqual([(d['quadro'], d['t'], d['tipo']) for d in defeitos], [(12, .4, 'mancha escura')])
                x0, y0, x1, y1 = defeitos[0]['regiao']
                self.assertTrue(30 * 12 <= x0 < x1 <= 60 * 12 and 40 * 12 <= y0 < y1 <= 70 * 12, defeitos[0])

    def test_quadrado_preto_com_camera_em_movimento_e_junto_ao_corte(self):
        frames = filme(passo=2)
        frames[1] = frames[1].copy(); frames[1][40:70, 30:60] = 0
        self.assertEqual([d['quadro'] for d in avaliar(frames, cuts={0, 1})[0]], [1])

    def test_mancha_clara(self):
        frames = filme(brilho=.5)
        frames[9] = frames[9].copy(); frames[9][100:130, 10:40] = 255
        self.assertEqual([(d['quadro'], d['tipo']) for d in avaliar(frames)[0]], [(9, 'mancha clara')])

    def test_quadro_solto(self):
        frames = filme()
        frames[20] = frames[20] * .7
        self.assertEqual([(d['quadro'], d['tipo']) for d in avaliar(frames)[0]], [(20, 'quadro solto')])


class Legitimos(unittest.TestCase):
    def test_cena_parada_panoramica_e_corte(self):
        cenas = filme(15) + [255 - f for f in filme(15)]
        for nome, frames in (('parada', filme()), ('panorâmica', filme(passo=3)), ('corte', cenas)):
            with self.subTest(nome):
                self.assertEqual(avaliar(frames, cuts={15})[0], [])
        self.assertEqual(avaliar(cenas, cuts={15})[2], [])

    def test_rotulo_que_some_antes_de_plano_claro(self):
        frames = [f * 0 + 4 for f in filme(10)] + [f * 0 + 150 for f in filme(10)]
        for i in range(8):
            frames[i][40:70, 30:60] = 16
        frames[8][40:70, 30:60] = 14; frames[9][40:70, 30:60] = 4
        self.assertEqual(avaliar(frames, cuts={10})[0], [])
        self.assertEqual([d['quadro'] for d in avaliar(frames)[0]], [9])   # sem o corte declarado, seria suspeito

    def test_caixa_de_legenda_que_some_entre_dois_blocos(self):
        frames = filme()
        frames[20] = frames[20] + 10
        trocas = v.trocas_de_legenda({'cues': [{'t0': 0, 't1': .66}, {'t0': .69, 't1': 1}]}, FPS)
        self.assertEqual(avaliar(frames, legendas=trocas)[0], [])
        self.assertEqual([d['quadro'] for d in avaliar(frames)[0]], [20])

    def test_defeito_que_dura_varios_quadros_nao_e_visto(self):
        # Limite conhecido: a medida é de um quadro só. O relatório declara isso.
        frames = filme()
        for i in (12, 13, 14):
            frames[i] = frames[i].copy(); frames[i][40:70, 30:60] = 0
        self.assertEqual(avaliar(frames)[0], [])

    def test_clarao_e_preto_so_avisam(self):
        frames = filme(10) + [f * 0 + 250 for f in filme(10)] + [f * 0 for f in filme(10)]
        defeitos, _, bruscas, pretos = avaliar(frames)
        self.assertEqual(defeitos, [])
        self.assertEqual([b['quadro'] for b in bruscas], [10, 20])
        self.assertEqual(pretos, list(range(20, 30)))

    def test_conferido_vale_so_para_o_seu_instante(self):
        frames = filme()
        for i in (8, 20):
            frames[i] = frames[i].copy(); frames[i][40:70, 30:60] = 0
        defeitos, aceitos, _, _ = avaliar(frames, conferidos=[(8 / FPS, 'vulto passa na frente da câmera')])
        self.assertEqual([d['quadro'] for d in defeitos], [20])
        self.assertEqual([(a['quadro'], a['motivo']) for a in aceitos], [(8, 'vulto passa na frente da câmera')])

    def test_conferido_exige_motivo(self):
        self.assertEqual(v.ler_conferidos({}), [])
        self.assertEqual(v.ler_conferidos({'varredura_conferidos': [{'t': 2, 'motivo': ' visto '}]}), [(2., 'visto')])
        for item in ({'t': 2}, {'t': 2, 'motivo': ' '}, {'motivo': 'x'}, 2.):
            with self.subTest(item=item), self.assertRaises(ValueError):
                v.ler_conferidos({'varredura_conferidos': [item]})


class Etapa(unittest.TestCase):
    """A etapa inteira num vídeo pequeno: relatório, folha para inspeção e conferidos."""

    def setUp(self):
        try:
            self.ffmpeg = ambiente.load(RAIZ / 'canais/e_se')[0]['ffmpeg']
        except (ValueError, OSError, KeyError) as exc:
            self.skipTest(f'ffmpeg não configurado: {exc}')
        tmp = tempfile.TemporaryDirectory(); self.addCleanup(tmp.cleanup)
        self.ep = Path(tmp.name)
        self.params = {'width': 180, 'height': 320, 'fps': FPS}
        self.p = SimpleNamespace(episode=self.ep, env={'ffmpeg': self.ffmpeg}, manifest={'params': self.params})
        atomic_json(self.ep / 'timeline.json', {'duration': 1., 'shots': [{'a': 0, 'b': 1}], 'cues': []})

    def gravar(self, frames):
        raw = b''.join(np.kron(f, np.ones((2, 2))).astype(np.uint8).tobytes() for f in frames)
        subprocess.run([self.ffmpeg, '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'gray', '-s', '180x320', '-r', str(FPS),
                        '-i', '-', '-pix_fmt', 'yuv420p', str(self.ep / 'video-silent.mp4')], input=raw, check=True)

    def test_reprova_mostra_e_aceita_depois_de_conferido(self):
        frames = filme(); frames[12] = frames[12].copy(); frames[12][40:70, 30:60] = 0
        self.gravar(frames)
        folha = self.ep / 'validation/folhas/varredura.jpg'
        with self.assertRaisesRegex(ValueError, r'0\.400 s \(mancha escura\)'):
            v.varredura(self.p)
        report = read_json(self.ep / 'validation/varredura.json')
        self.assertFalse(report['ok']); self.assertEqual(report['quadros'], 30); self.assertTrue(folha.is_file())
        self.params['varredura_conferidos'] = [{'t': .4, 'motivo': 'teste'}, {'t': .9, 'motivo': 'nada aqui'}]
        v.varredura(self.p)
        report = read_json(self.ep / 'validation/varredura.json')
        self.assertTrue(report['ok']); self.assertEqual(len(report['conferidos']), 1)
        self.assertEqual(report['conferidos_sem_uso'], [.9]); self.assertFalse(folha.exists())

    def test_video_incompleto_reprova(self):
        self.gravar(filme(20))
        with self.assertRaisesRegex(ValueError, '20 quadros'):
            v.varredura(self.p)


class Modelos(unittest.TestCase):
    def test_etapa_entre_render_e_o_que_o_usuario_ve(self):
        for canal, raiz, depois in (('e_se', '{root}', ('master',)), ('financas_explicador', '{shared_root}', ('preview', 'master'))):
            with self.subTest(canal):
                lista = read_json(RAIZ / f'canais/{canal}/config/pipeline-template.json')['steps']
                ids = [s['id'] for s in lista]; steps = {s['id']: s for s in lista}
                self.assertEqual(steps['varredura']['deps'], ['render'])
                self.assertIn('video-silent.mp4', steps['varredura']['inputs'])
                self.assertIn(raiz + '/tools/varredura.py', steps['varredura']['inputs'])
                self.assertIn('varredura_conferidos', steps['varredura']['cache']['params'])
                self.assertLess(ids.index('render'), ids.index('varredura'))
                for sid in depois:
                    self.assertIn('varredura', steps[sid]['deps'])
                    self.assertLess(ids.index('varredura'), ids.index(sid))


if __name__ == '__main__':
    unittest.main()

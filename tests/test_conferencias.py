"""Conferências antecipadas (tools/conferencias.py) e separação de gravações originais (tools/faixas.py), com sinais sintéticos."""
import sys
import unittest
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'tools'))
from cache import read_json
from conferencias import avaliar_asr, comparar, instantes, onsets
from faixas import janelas_originais, separar_falas_originais

SR = 48000


def timeline_com_gravacao():
    return {'duration': 10., 'historic': {'HIST_A': {'t': 4., 'win': [1., 4.], 'file': 'x.wav'}},
            'cues': [{'id': 'FALA_001', 't0': 1., 'text': 'a'},
                     {'id': 'HIST_A1', 't0': 4.1, 'text': 'b', 'historic': 'HIST_A'},
                     {'id': 'HIST_A2', 't0': 5.5, 'text': 'c', 'historic': 'HIST_A'}]}


class Faixas(unittest.TestCase):
    def test_janelas(self):
        self.assertEqual(janelas_originais(timeline_com_gravacao()), [(4., 7., [4.1, 5.5])])
        self.assertEqual(janelas_originais({'cues': []}), [])

    def test_mix_preservada_e_inicio_das_legendas_na_voz(self):
        rng = np.random.default_rng(1)
        voz = rng.normal(0, .1, (10 * SR, 2)).astype(np.float32)
        efeitos = rng.normal(0, .05, (10 * SR, 2)).astype(np.float32)
        nova_voz, novos_efeitos = separar_falas_originais(voz, efeitos, timeline_com_gravacao(), SR)
        np.testing.assert_allclose(nova_voz + novos_efeitos, voz + efeitos, atol=1e-6)
        s = lambda t: round(t * SR)
        # Início de cada legenda da gravação continua na voz (de −0,25 s a +0,5 s).
        np.testing.assert_array_equal(nova_voz[s(3.9):s(4.6)], voz[s(3.9):s(4.6)])
        np.testing.assert_array_equal(nova_voz[s(5.3):s(6.0)], voz[s(5.3):s(6.0)])
        # O resto da gravação sai da voz; fora dela nada muda.
        self.assertFalse(nova_voz[s(4.7):s(5.2)].any())
        self.assertFalse(nova_voz[s(6.1):s(7.)].any())
        np.testing.assert_array_equal(nova_voz[:s(3.9)], voz[:s(3.9)])
        np.testing.assert_array_equal(nova_voz[s(7.):], voz[s(7.):])
        # Entradas não são alteradas.
        self.assertTrue(voz[s(4.8)].any())

    def test_formatos_diferentes(self):
        with self.assertRaises(ValueError):
            separar_falas_originais(np.zeros((10, 2)), np.zeros((10, 1)), timeline_com_gravacao(), SR)


class Sincronia(unittest.TestCase):
    def test_inicio_audivel(self):
        voz = np.zeros(10 * SR, np.float32)
        voz[round(1.03 * SR):round(2 * SR)] = .2      # 0,03 s depois da legenda
        voz[round(4.3 * SR):round(5 * SR)] = .2       # 0,2 s: fora do limite
        cues = [{'id': 'A', 't0': 1.}, {'id': 'B', 't0': 4.1}, {'id': 'C', 't0': 8.}]
        desvio = onsets(voz, SR, cues)
        self.assertAlmostEqual(desvio['A'], .03, places=2)
        self.assertAlmostEqual(desvio['B'], .2, places=2)
        self.assertNotIn('C', desvio)                # sem voz: fica de fora, como no verificador oficial

    def test_gravacao_separada_mantem_sincronia(self):
        voz = np.zeros((10 * SR, 2), np.float32)
        for t0 in (1., 4.1, 5.5):                    # cada fala começa no instante da legenda
            voz[round(t0 * SR):round((t0 + 1.2) * SR)] = .2
        nova_voz, _ = separar_falas_originais(voz, np.zeros_like(voz), timeline_com_gravacao(), SR)
        desvio = onsets(nova_voz, SR, timeline_com_gravacao()['cues'])
        self.assertEqual(set(desvio), {'FALA_001', 'HIST_A1', 'HIST_A2'})
        self.assertLessEqual(max(map(abs, desvio.values())), .08)


class Asr(unittest.TestCase):
    def test_criterios_do_final_asr(self):
        igual = lambda a, b: 1. if a == b else .9
        self.assertTrue(avaliar_asr('x', 'x', 'x', igual)[0])
        # voz × mix abaixo de 0,95 reprova mesmo com voz e mix acima de 0,85 contra o texto (caso do MH-031)
        ok, notas = avaliar_asr('x', 'y', 'x', igual)
        self.assertFalse(ok)
        self.assertEqual(notas['voz_mix'], .9)


class Determinismo(unittest.TestCase):
    def test_instantes_por_plano_antes_da_vinheta(self):
        t = {'duration': 20., 'outro': {'t0': 17.}, 'scenes': [{'t0': 0, 't1': 20}],
             'shots': [{'a': 0, 'b': 4}, {'a': 4, 'b': 16}, {'a': 16, 'b': 20}]}
        self.assertEqual(instantes(t, 60), [2., 10., 16.5])
        sem_planos = {'duration': 10., 'scenes': [{'t0': 0, 't1': 5}, {'t0': 5, 't1': 10}]}
        self.assertEqual(instantes(sem_planos, 30), [2.5, 7.5])

    def test_comparar(self):
        a = np.zeros((20, 30, 3), np.uint8)
        b = a.copy(); b[5:8, 10:12] = 112
        self.assertEqual(comparar(a, a), (0, None))
        self.assertEqual(comparar(a, b), (112, [10, 5, 11, 7]))
        c = a.copy(); c[0, 0] = 3                      # ruído de compressão abaixo do limiar não marca região
        self.assertEqual(comparar(a, c), (3, None))


class Template(unittest.TestCase):
    def test_conferencias_antes_das_revisoes(self):
        template = read_json(Path(__file__).resolve().parents[1] / 'canais/e_se/config/pipeline-template.json')
        steps = {s['id']: s for s in template['steps']}
        ids = [s['id'] for s in template['steps']]
        self.assertIn('audio-asr', steps['audio-review']['deps'])
        self.assertIn('determinism', steps['visual-review']['deps'])
        self.assertLess(ids.index('audio-asr'), ids.index('audio-review'))
        self.assertLess(ids.index('determinism'), ids.index('visual-review'))
        self.assertIn('{root}/tools/faixas.py', steps['audio']['inputs'])
        for sid in ('audio-asr', 'determinism'):
            self.assertIn('{root}/tools/conferencias.py', steps[sid]['inputs'])


if __name__ == '__main__':
    unittest.main()

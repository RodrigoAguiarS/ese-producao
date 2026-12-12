"""Testes do adaptador das skills yt-*: dados sintéticos em pastas temporárias, sem rede e sem tocar nos episódios."""
import contextlib
import io
import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'tools'))
import youtube

SKILLS_OK = (youtube.skills_dir() / 'yt-viral' / 'swipe.py').is_file()

CATALOG = """# Momentos
| ID | Título | Acontecimento | Fontes | Status | Manifesto | Vídeo | Publicação | Evidência |
|---|---|---|---|---|---|---|---|---|
| MH-001 | E se um avião pousasse no rio? | Voo Hudson (2009) | — | PRODUZIDO | episodios/hudson/episode.json | — | — | x |
| MH-002 | E se um dirigível pegasse fogo? | Hindenburg (1937) | — | PENDENTE | — | — | — | — |
| MH-003 | E se uma nave fosse à Lua? | Apollo 13 (1970) | — | PENDENTE | — | — | — | — |
| MH-004 | E se um rio fosse cruzado? | Voo Hudson (2009) | — | A CONFIRMAR | — | — | — | — |
"""


def run(fn, *args):
    out = io.StringIO()
    with contextlib.redirect_stdout(out):
        code = fn(*args)
    return code, out.getvalue()


class Fixture(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(prefix='ese-yt-teste-')
        self.root = Path(self.tmp.name)
        (self.root / 'MOMENTOS-HISTORICOS.md').write_text(CATALOG, encoding='utf-8')
        ep = self.root / 'episodios' / 'hudson'
        ep.mkdir(parents=True)
        (ep / 'episode.json').write_text(json.dumps({'title': 'E se um avião pousasse no rio?', 'serie': {'episodio': 'MH-001'}}), encoding='utf-8')
        cues = [{'id': f'F{i}', 'scene': 's1', 't0': i * 10.0, 't1': i * 10.0 + 9, 'text': f'Fala {i} em 1972.' if i == 1 else f'Fala {i}.'} for i in range(10)]
        cues[0]['text'] = 'E se um avião pousasse no rio?'
        (ep / 'timeline.json').write_text(json.dumps({'duration': 100.0, 'cues': cues, 'scenes': [{'id': 's1', 't0': 0, 't1': 100}],
                                                      'outro': {'t0': 97.0}}), encoding='utf-8')
        (ep / 'hudson.srt').write_text(''.join(f'{i + 1}\n00:00:{i * 10:02d},000 --> 00:00:{i * 10 + 9:02d},000\nFala {i}.\n\n' for i in range(9)), encoding='utf-8')
        self.old = youtube.ROOT
        youtube.ROOT = self.root

    def tearDown(self):
        youtube.ROOT = self.old
        self.tmp.cleanup()


class Pequenas(unittest.TestCase):
    def test_numeros_do_studio_em_portugues(self):
        self.assertEqual(youtube.parse_number('98,5 %'), 98.5)
        self.assertEqual(youtube.parse_number('1.234,5'), 1234.5)
        self.assertEqual(youtube.parse_number('1,234.5'), 1234.5)
        self.assertEqual(youtube.parse_number('1:30'), 90)
        self.assertIsNone(youtube.parse_number('Posição'))

    def test_acentos_nao_quebram_correspondencia(self):
        self.assertEqual(youtube.tokens('Hindenburg (1937)'), ['hindenburg', '1937'])
        self.assertIn('avião'.replace('ã', 'a'), youtube.fold('Avião'))


class Studio(Fixture):
    def test_csv_ponto_e_virgula_e_virgula_decimal(self):
        csv = Path(self.root / 'e.csv')
        csv.write_text('Posição do vídeo (%);Retenção absoluta (%);Retenção relativa\n' + ''.join(f'{i},0;{100 - i / 2:.1f};60,0\n'.replace('.', ',', 1) if False else f'{i},0;{str(100 - i / 2).replace(".", ",")};60,0\n' for i in range(0, 101, 10)), encoding='utf-8-sig')
        points, notes = youtube.read_studio_csv(csv)
        self.assertEqual(points[0], (0.0, 100.0))
        self.assertEqual(points[-1], (100.0, 50.0))
        self.assertIn('Retenção absoluta', notes[0])

    @unittest.skipUnless(SKILLS_OK, 'skills yt-* não instaladas')
    def test_relatorio_de_retencao_correlaciona_com_fala_e_registra_limites(self):
        csv = self.root / 'e.csv'
        csv.write_text('Posição (%),Retenção (%)\n' + ''.join(f'{i},{100 - i * 0.3 - (20 if i >= 10 else 0)}\n' for i in range(0, 101, 5)), encoding='utf-8')
        code, out = run(youtube.cmd_retencao, type('A', (), {'slug': 'hudson', 'csv': str(csv), 'visualizacoes': None, 'data': '2030-01-01'})())
        self.assertEqual(code, 0)
        report = (self.root / 'desempenho' / 'hudson' / 'retencao-2030-01-01.md').read_text(encoding='utf-8')
        self.assertIn('F1', report)
        self.assertIn('visualizações não informado', report)
        self.assertIn('heurísticas', report)
        self.assertFalse((self.root / 'episodios' / 'hudson' / 'desempenho').exists())

    def test_poucos_pontos_nao_geram_conclusao(self):
        csv = self.root / 'e.csv'
        csv.write_text('0,100\n50,80\n100,60\n', encoding='utf-8')
        code, out = run(youtube.cmd_retencao, type('A', (), {'slug': 'hudson', 'csv': str(csv), 'visualizacoes': 500, 'data': None})())
        self.assertEqual(code, 1)
        self.assertIn('Dados insuficientes', out)
        self.assertFalse((self.root / 'desempenho').exists())


class Fila(Fixture):
    def args(self, **kw):
        base = dict(audiencia=None, json=True, status='PENDENTE,A CONFIRMAR')
        base.update(kw)
        return type('A', (), base)()

    def test_sem_dados_nao_prioriza_e_aponta_duplicata(self):
        code, out = run(youtube.cmd_fila, self.args())
        data = json.loads(out)
        self.assertEqual([t['id'] for t in data['pendentes']], ['MH-002', 'MH-003', 'MH-004'])
        self.assertTrue(all(t['melhor_multiplo'] is None for t in data['pendentes']))
        self.assertIn('possível duplicata', next(t for t in data['pendentes'] if t['id'] == 'MH-004')['aviso'])
        self.assertEqual((self.root / 'MOMENTOS-HISTORICOS.md').read_text(encoding='utf-8'), CATALOG)

    @unittest.skipUnless(SKILLS_OK, 'skills yt-* não instaladas')
    def test_audiencia_ordena_pelo_multiplo_do_proprio_canal(self):
        entries = [{'title': f'Canal A vídeo {n}', 'view_count': 1000, 'channel': 'A', 'url': f'a{n}'} for n in range(4)]
        entries += [{'title': 'Hindenburg: o desastre', 'view_count': 9000, 'channel': 'A', 'url': 'a-h'}]
        entries += [{'title': f'Canal B {n}', 'view_count': 50000, 'channel': 'B', 'url': f'b{n}'} for n in range(4)]
        entries += [{'title': 'Apollo 13 em 10 minutos', 'view_count': 60000, 'channel': 'B', 'url': 'b-a'},
                    {'title': 'Canal C curto', 'view_count': 1, 'channel': 'C', 'url': 'c'}]
        coleta = self.root / 'coleta.json'
        coleta.write_text(json.dumps({'entries': entries}), encoding='utf-8')
        code, out = run(youtube.cmd_fila, self.args(audiencia=str(coleta)))
        data = json.loads(out)
        ordem = [t['id'] for t in data['pendentes']]
        self.assertEqual(ordem[:2], ['MH-002', 'MH-003'])
        self.assertGreater(data['pendentes'][0]['melhor_multiplo'], 5)
        self.assertEqual(data['canais_com_poucos_videos'], [['C', 1]])


class Gancho(Fixture):
    def test_gancho_informa_estrutura_sem_nota(self):
        code, out = run(youtube.cmd_gancho, type('A', (), {'slug': 'hudson'})())
        self.assertEqual(code, 0)
        self.assertIn('primeira fala é o título: sim', out)
        self.assertNotIn('VERDICT', out)
        self.assertIn('(tempos reais)', out)

    def test_gancho_avisa_quando_a_timeline_e_estimativa(self):
        tl = self.root / 'episodios' / 'hudson' / 'timeline.json'
        data = json.loads(tl.read_text(encoding='utf-8')); data['estimate'] = True; tl.write_text(json.dumps(data), encoding='utf-8')
        code, out = run(youtube.cmd_gancho, type('A', (), {'slug': 'hudson'})())
        self.assertEqual(code, 0)
        self.assertIn('estimativa por caracteres, antes da voz', out)
        self.assertNotIn('tempos reais', out)


class Titulo(unittest.TestCase):
    def test_regras_do_canal(self):
        code, out = run(youtube.cmd_titulo, type('A', (), {'title': 'Segredo ENORME do MEGA voo', 'slug': None})())
        self.assertEqual(code, 1)
        self.assertIn('começa com "E se"', out)
        code, out = run(youtube.cmd_titulo, type('A', (), {'title': 'E se um avião pousasse no rio Hudson em 2009?', 'slug': None})())
        self.assertEqual(code, 0)


class Integracao(unittest.TestCase):
    @unittest.skipUnless(SKILLS_OK, 'skills yt-* não instaladas')
    def test_ferramentas_python_das_skills(self):
        code, out = run(youtube.cmd_check, None)
        self.assertNotIn('FALHA  yt-', out.replace('FALHA ', 'FALHA  '))


if __name__ == '__main__':
    unittest.main()

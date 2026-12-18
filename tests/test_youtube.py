"""Testes do adaptador das skills yt-*: dados sintéticos em pastas temporárias, sem rede e sem tocar nos episódios."""
import contextlib
import io
import json
import sys
import tempfile
import unittest
import unittest.mock
from datetime import date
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
        code, out = run(youtube.cmd_retencao, type('A', (), {'slug': 'hudson', 'csv': str(csv), 'visualizacoes': None, 'data': '2026-01-01'})())
        self.assertEqual(code, 0)
        report = (self.root / 'desempenho' / 'hudson' / 'retencao-2026-01-01.md').read_text(encoding='utf-8')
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
        self.assertIn('origem dos tempos: tempos reais da voz', out)
        self.assertNotIn('AVISO: tempos estimados', out)

    def test_gancho_avisa_quando_a_timeline_e_estimativa(self):
        tl = self.root / 'episodios' / 'hudson' / 'timeline.json'
        data = json.loads(tl.read_text(encoding='utf-8')); data['estimate'] = True; tl.write_text(json.dumps(data), encoding='utf-8')
        code, out = run(youtube.cmd_gancho, type('A', (), {'slug': 'hudson'})())
        self.assertEqual(code, 0)
        self.assertIn('estimativa por caracteres, antes da voz', out)
        self.assertIn('AVISO: tempos estimados', out)
        self.assertNotIn('tempos reais da voz', out)

    def test_sem_timeline_a_estimativa_e_por_caracteres_e_usa_say(self):
        ep = self.root / 'episodios' / 'hudson'
        (ep / 'timeline.json').unlink()
        # 86 caracteres = 5,0 s; o 2º texto tem 258 caracteres, mas o say (86) é o que a voz fala: 5,0 s; o 3º começa em 10,0 s
        lines = [{'id': 'a', 'text': 'E se um avião pousasse no rio?'.ljust(86, '.')},
                 {'id': 'b', 'text': 'x' * 258, 'say': 'y' * 86},
                 {'id': 'c', 'text': 'z' * 172}, {'id': 'd', 'text': 'fora da janela'}]
        (ep / 'lines.json').write_text(json.dumps(lines), encoding='utf-8')
        window, origin = youtube.hook_window(ep)
        self.assertEqual(origin, 'lines-estimada')
        self.assertEqual([(i, t) for i, t, _ in window], [('a', 0.0), ('b', 5.0), ('c', 10.0)])
        code, out = run(youtube.cmd_gancho, type('A', (), {'slug': 'hudson'})())
        self.assertIn('estimativa por caracteres (17.2 caracteres por segundo)', out)
        self.assertIn('AVISO: tempos estimados', out)
        self.assertNotIn('palavras por segundo', out)

    def test_origens_dos_tempos_sao_identificadas(self):
        ep = self.root / 'episodios' / 'hudson'
        self.assertEqual(youtube.hook_window(ep)[1], 'real')
        data = json.loads((ep / 'timeline.json').read_text(encoding='utf-8')); data['estimate'] = True
        (ep / 'timeline.json').write_text(json.dumps(data), encoding='utf-8')
        self.assertEqual(youtube.hook_window(ep)[1], 'timeline-estimada')
        self.assertEqual(set(youtube.ORIGENS), {'real', 'timeline-estimada', 'lines-estimada'})


class DiagnosticoEditorial(Fixture):
    def test_check_separa_cli_ingles_sintetico_do_adaptador_portugues(self):
        base = self.root / 'skills'
        for skill in youtube.SKILLS:
            (base / skill).mkdir(parents=True)
            (base / skill / 'SKILL.md').write_text(f'---\nname: {skill}\n---\n', encoding='utf-8')
        (base / 'yt-script').joinpath('hooks.json').write_text('[]', encoding='utf-8')
        seen = {}
        (self.root / 'config').mkdir()
        original = Path(__file__).resolve().parents[1]
        import shutil
        shutil.copyfile(original / 'canais/e_se/config/yt-script.json', self.root / 'config/yt-script.json')

        def fake(skill, args, cwd=None, json_out=False):
            if skill == 'yt-script':
                seen['hooks'] = (Path(cwd) / 'hooks.txt').read_text(encoding='utf-8')
            return '{}'
        with unittest.mock.patch.object(youtube, 'skills_dir', lambda: base), unittest.mock.patch.object(youtube, 'run_tool', fake), \
                unittest.mock.patch.object(youtube, 'voice_state', lambda: (True, 'ok')), \
                unittest.mock.patch('hookscore_pt.score_hooks', return_value={}) as portuguese:
            code, out = run(youtube.cmd_check, None)
        self.assertEqual(code, 0, out)
        self.assertNotRegex(seen['hooks'], r'(?i)\bE se\b|[ãõáéíóúç]')  # texto sintético neutro, nunca um gancho do canal
        self.assertIn('a nota é descartada', out)
        self.assertNotRegex(out, r'\d+/100|WEAK|VERDICT')
        portuguese.assert_called_once()
        self.assertIn('pt-BR', out)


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


def csv_lines(rows, delimiter=',', decimal='.', header=None):
    text = (delimiter.join(header) + '\n') if header else ''
    for x, y in rows:
        text += delimiter.join(str(v).replace('.', decimal) for v in (x, y)) + '\n'
    return text


PCT = [(i, round(100 - i * 0.4, 1)) for i in range(0, 101, 10)]


class LeituraDoExport(unittest.TestCase):
    def read(self, data, encoding='utf-8', name='e.csv'):
        with tempfile.TemporaryDirectory(prefix='ese-csv-') as tmp:
            path = Path(tmp) / name
            path.write_bytes(data if isinstance(data, bytes) else data.encode(encoding))
            return youtube.read_studio_csv(path, with_meta=True)

    def test_delimitadores_e_decimais(self):
        header = ['Posição do vídeo (%)', 'Retenção (%)']
        cases = {'ponto e vírgula + vírgula decimal': csv_lines(PCT, ';', ',', header),
                 'tabulação + vírgula decimal': csv_lines(PCT, '\t', ',', header),
                 'vírgula + ponto decimal': csv_lines(PCT, ',', '.', header),
                 'sem cabeçalho': csv_lines(PCT, ';', ',')}
        for name, text in cases.items():
            with self.subTest(name):
                points, _, meta = self.read(text)
                self.assertEqual(points, PCT_FLOAT)
        points, _, _ = self.read('"Posição","Retenção"\n' + ''.join(f'"{str(x).replace(".", ",")}","{str(y).replace(".", ",")}"\n' for x, y in PCT))
        self.assertEqual(points, PCT_FLOAT)

    def test_codificacoes(self):
        text = csv_lines(PCT, ';', ',', ['Posição do vídeo (%)', 'Retenção'])
        for label, data in (('utf-8-sig', text.encode('utf-8-sig')), ('utf-16', text.encode('utf-16')), ('cp1252', text.encode('cp1252'))):
            with self.subTest(label):
                points, notes, meta = self.read(data)
                self.assertEqual(points, PCT_FLOAT)
                self.assertEqual(meta['pos_header'], 'Posição do vídeo (%)')

    def test_tempo_em_minutos_e_segundos(self):
        rows = [(f'{s // 60}:{s % 60:02d}', 100 - s / 2) for s in range(0, 61, 5)]
        points, _, meta = self.read(csv_lines(rows, ';', ',', ['Tempo', 'Retenção']))
        self.assertTrue(meta['time_cells'])
        self.assertEqual(points[-1], (60.0, 70.0))

    def test_linhas_invalidas_sao_ignoradas(self):
        points, _, _ = self.read('Posição;Retenção\n0;100\nnan;90\ninf;80\nabc;70\n50;\n100;60\n')
        self.assertEqual(points, [(0.0, 100.0), (100.0, 60.0)])


PCT_FLOAT = [(float(x), float(y)) for x, y in PCT]


class EixoDaRetencao(unittest.TestCase):
    def axis(self, top, duration, **kw):
        points = [(top * i / 10, 100 - i) for i in range(11)]
        return youtube.choose_axis(points, duration, **kw)

    def test_evidencias_em_ordem(self):
        self.assertEqual(self.axis(60, 60, time_cells=True)[0], 'segundos')
        self.assertEqual(self.axis(100, 100, pos_header='Posição do vídeo (%)')[0], 'porcentagem')
        self.assertEqual(self.axis(1, 90, pos_header='Posição (%)')[0], 'fracao')
        self.assertEqual(self.axis(100, 100, pos_header='Tempo (segundos)')[0], 'segundos')
        self.assertEqual(self.axis(250, 250)[0], 'segundos')  # acima de 100 não é porcentagem
        self.assertEqual(self.axis(1.0, 120)[0], 'fracao')
        self.assertEqual(self.axis(45, 45)[0], 'segundos')  # último ponto coincide com a duração
        self.assertEqual(self.axis(100, 150)[0], 'porcentagem')  # coincide com 100, não com a duração

    def test_ambiguidade_real_exige_escolha_explicita(self):
        with self.assertRaisesRegex(ValueError, 'ambíguo.*--eixo'):
            self.axis(100, 100)
        with self.assertRaisesRegex(ValueError, 'Informe --eixo'):
            self.axis(70, 120)
        self.assertEqual(self.axis(100, 100, requested='segundos')[0], 'segundos')
        self.assertEqual(self.axis(100, 100, requested='porcentagem')[0], 'porcentagem')

    def test_escolha_incompativel_com_os_dados_e_recusada(self):
        with self.assertRaisesRegex(ValueError, 'acima de 100'):
            self.axis(200, 200, requested='porcentagem')
        with self.assertRaisesRegex(ValueError, 'acima de 1'):
            self.axis(50, 50, requested='fracao')
        with self.assertRaisesRegex(ValueError, 'indica porcentagem'):
            self.axis(300, 300, pos_header='Posição (%)')


class DatasDoRelatorio(unittest.TestCase):
    def test_formato_calendario_e_futuro(self):
        today = date(2026, 12, 11)
        self.assertEqual(youtube.parse_report_date('2026-12-11', today), '2026-12-11')
        self.assertEqual(youtube.parse_report_date('2024-02-29', today), '2024-02-29')
        for bad in ('2026/12/01', '20261201', '2026-1-1', '11-12-2026', '', 'hoje', '2026-12-11 '):
            with self.subTest(bad=bad), self.assertRaisesRegex(ValueError, 'formato AAAA-MM-DD'):
                youtube.parse_report_date(bad, today)
        for bad in ('2026-13-01', '2026-02-30', '2025-02-29'):
            with self.subTest(bad=bad), self.assertRaisesRegex(ValueError, 'inexistente'):
                youtube.parse_report_date(bad, today)
        with self.assertRaisesRegex(ValueError, 'futura'):
            youtube.parse_report_date('2026-12-12', today)

    def test_argumentos_invalidos_saem_com_codigo_2_antes_de_qualquer_leitura(self):
        for argv in (['--data', '2026-13-40'], ['--visualizacoes', '-3'], ['--visualizacoes', 'muitas'], ['--eixo', 'minutos']):
            with self.subTest(argv=argv), contextlib.redirect_stderr(io.StringIO()), self.assertRaises(SystemExit) as caught:
                youtube.main(['retencao', 'hudson', 'x.csv'] + argv)
            self.assertEqual(caught.exception.code, 2)


class RelatorioDeRetencao(Fixture):
    def call(self, text, **kw):
        csv = self.root / 'e.csv'
        csv.write_text(text, encoding='utf-8')
        base = dict(slug='hudson', csv=str(csv), visualizacoes=500, data='2026-01-01', eixo='auto', sobrescrever=False)
        base.update(kw)
        err = io.StringIO()
        with contextlib.redirect_stderr(err):
            code, out = run(youtube.cmd_retencao, type('A', (), base)())
        return code, out, err.getvalue()

    def nothing_written(self):
        self.assertFalse((self.root / 'desempenho').exists())

    def test_entradas_invalidas_nao_escrevem_nada(self):
        header = ['Posição (%)', 'Retenção (%)']
        code, out, err = self.call(csv_lines(PCT, ',', '.', header), data='2026-02-30')
        self.assertEqual((code, 'inexistente' in err), (2, True))
        code, out, err = self.call(csv_lines(PCT, ',', '.', header), data='2999-01-01')
        self.assertEqual((code, 'futura' in err), (2, True))
        code, out, err = self.call(csv_lines(PCT, ',', '.', header), visualizacoes=-1)
        self.assertEqual(code, 2)
        code, out, err = self.call('Posição (%),Retenção (%)\n0,100\n50,80\n')
        self.assertEqual((code, 'Dados insuficientes' in out), (1, True))
        code, out, err = self.call(csv_lines([(i * 4, 100 - i) for i in range(11)], ',', '.', header))
        self.assertEqual((code, 'cobre só 40 %' in out), (1, True))
        code, out, err = self.call(csv_lines([(i * 10, 100 - i * 20) for i in range(11)], ',', '.', header))
        self.assertEqual((code, 'retenção negativa' in out), (1, True))
        code, out, err = self.call(csv_lines(PCT))  # sem cabeçalho, 100 s: ambíguo
        self.assertEqual((code, '--eixo' in err), (1, True))
        code, out, err = self.call('x', csv=str(self.root / 'nao-existe.csv'))
        self.assertEqual((code, 'não encontrado' in err), (1, True))
        self.nothing_written()

    @unittest.skipUnless(SKILLS_OK, 'skills yt-* não instaladas')
    def test_eixo_explicito_resolve_a_ambiguidade_e_fica_no_relatorio(self):
        for eixo, label in (('porcentagem', 'porcentagem do vídeo'), ('segundos', 'segundos')):
            with self.subTest(eixo=eixo):
                code, out, err = self.call(csv_lines(PCT), eixo=eixo, sobrescrever=True)
                self.assertEqual(code, 0, err)
                report = (self.root / 'desempenho/hudson/retencao-2026-01-01.md').read_text(encoding='utf-8')
                self.assertIn(f'eixo do export: {label}', report)
                self.assertIn('escolhido com --eixo', report)

    @unittest.skipUnless(SKILLS_OK, 'skills yt-* não instaladas')
    def test_relatorio_existente_so_e_substituido_com_sobrescrever(self):
        text = csv_lines(PCT, ',', '.', ['Posição (%)', 'Retenção (%)'])
        self.assertEqual(self.call(text)[0], 0)
        folder = self.root / 'desempenho/hudson'
        before = {p.name: p.read_bytes() for p in folder.iterdir()}
        self.assertEqual(sorted(before), ['retencao-2026-01-01.csv', 'retencao-2026-01-01.json', 'retencao-2026-01-01.md'])
        code, out, err = self.call(text.replace('100.0', '99.0'))
        self.assertEqual(code, 1)
        self.assertIn('--sobrescrever', err)
        self.assertEqual({p.name: p.read_bytes() for p in folder.iterdir()}, before)
        self.assertEqual(self.call(text.replace('100.0', '99.0'), sobrescrever=True)[0], 0)
        self.assertNotEqual((folder / 'retencao-2026-01-01.csv').read_bytes(), before['retencao-2026-01-01.csv'])
        self.assertEqual(self.call(text, data='2026-01-02')[0], 0)  # outra data convive com a anterior

    @unittest.skipUnless(SKILLS_OK, 'skills yt-* não instaladas')
    def test_data_padrao_e_a_data_local_e_aparece_no_relatorio(self):
        class Hoje(date):
            @classmethod
            def today(cls):
                return cls(2026, 12, 5)
        with unittest.mock.patch.object(youtube, 'date', Hoje):
            code, out, err = self.call(csv_lines(PCT, ',', '.', ['Posição (%)', 'Retenção (%)']), data=None)
        self.assertEqual(code, 0, err)
        report = (self.root / 'desempenho/hudson/retencao-2026-12-05.md').read_text(encoding='utf-8')
        self.assertIn('data local do computador', report)

    @unittest.skipUnless(SKILLS_OK, 'skills yt-* não instaladas')
    def test_formatos_do_studio_geram_o_mesmo_resultado(self):
        seconds = [(round(i * 10, 1), round(100 - i * 4, 1)) for i in range(11)]  # 0–100 s em segundos, vídeo de 100 s
        variants = {
            'pt-BR com cabeçalho em segundos': csv_lines(seconds, ';', ',', ['Tempo (segundos)', 'Retenção (%)']),
            'm:ss': ''.join(f'{int(x) // 60}:{int(x) % 60:02d};{str(y).replace(".", ",")}\n' for x, y in seconds),
        }
        results = []
        for name, text in variants.items():
            with self.subTest(name):
                code, out, err = self.call(text, sobrescrever=True)
                self.assertEqual(code, 0, err)
                results.append(json.loads((self.root / 'desempenho/hudson/retencao-2026-01-01.json').read_text(encoding='utf-8'))['resultado']['end'])
        self.assertEqual(len(set(results)), 1)


if __name__ == '__main__':
    unittest.main()

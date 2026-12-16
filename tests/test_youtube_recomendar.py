"""Pesquisa/recomendação com listagens sintéticas; sem rede ou produção."""
import contextlib
import io
import json
from pathlib import Path
import sys
import tempfile
from types import SimpleNamespace
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'tools'))
import youtube
import youtube_recomendar as rec

CID = 'UC' + 'A' * 22
CID2 = 'UC' + 'B' * 22


def video(vid='A' * 11, channel=CID, title='O desastre de Hindenburg', views=10000, seconds=600):
    return {'id': vid, 'title': title, 'views': views, 'views_rounded': False,
            'duration': seconds, 'bucket': 'ate-180s' if seconds <= 180 else 'acima-180s',
            'channel': channel, 'channel_name': channel, 'published_text': 'há 1 ano',
            'age_days_approx': 365,
            'url': 'https://www.youtube.com/watch?v=' + vid, 'source': 'https://www.youtube.com/results?search_query=teste'}


def row(key='MH-001', event='Hindenburg (1937)', status='A CONFIRMAR'):
    return {'ID': key, 'Título': 'E se você visse ' + event + '?', 'Acontecimento': event,
            'Fontes': '—', 'Status': status, 'Manifesto': '—', 'Vídeo': '—', 'Publicação': '—', 'Evidência': '—'}


def write_catalog(root, rows):
    columns = ['ID', 'Título', 'Acontecimento', 'Fontes', 'Status', 'Manifesto', 'Vídeo', 'Publicação', 'Evidência']
    text = '# Catálogo\n| ' + ' | '.join(columns) + ' |\n| ' + ' | '.join(['---'] * len(columns)) + ' |\n'
    text += ''.join('| ' + ' | '.join(r[c] for c in columns) + ' |\n' for r in rows)
    (root / 'MOMENTOS-HISTORICOS.md').write_text(text, encoding='utf-8')


class PublicData(unittest.TestCase):
    def test_counts_are_not_invented_or_misread(self):
        for label, expected in [('1.046.167 visualizações', (1046167, False)),
                                ('1,046,167 views', (1046167, False)),
                                ('5,2\xa0mil visualizações', (5200, True)),
                                ('1,2 milhão de visualizações', (1200000, True)),
                                ('2.4M views', (2400000, True)), ('0 visualizações', (0, False))]:
            with self.subTest(label=label):
                self.assertEqual(rec.view_count(label), expected)
        for label in ('há 2 anos', 'Sem visualizações', '10 mil inscritos', 'Assistindo agora'):
            self.assertIsNone(rec.view_count(label))

    def test_renderer_and_new_channel_layout(self):
        old = {'videoId': 'A' * 11, 'title': {'runs': [{'text': 'Hindenburg'}]},
               'viewCountText': {'simpleText': '1.234 visualizações'}, 'lengthText': {'simpleText': '12:34'},
               'ownerText': {'runs': [{'text': 'Canal', 'navigationEndpoint': {'browseEndpoint': {'browseId': CID}}}]}}
        new = {'contentId': 'B' * 11, 'contentType': 'LOCKUP_CONTENT_TYPE_VIDEO',
               'metadata': {'lockupMetadataViewModel': {'title': {'content': 'Outro vídeo'},
                  'metadata': {'contentMetadataViewModel': {'metadataRows': [{'metadataParts': [
                      {'text': {'content': '5,2 mil'}, 'accessibilityLabel': '5,2 mil visualizações'},
                      {'text': {'content': 'há 2 dias'}}]}]}}}},
               'contentImage': {'overlays': [{'thumbnailBadgeViewModel': {'text': '10:00'}}]}}
        cards = rec.parse_cards({'contents': [{'videoRenderer': old}, {'lockupViewModel': new},
                                             {'videoRenderer': old}]}, 'source', {'id': CID, 'name': 'Canal'})
        self.assertEqual(len(cards), 2)
        self.assertEqual(cards[0]['views'], 1234)
        self.assertEqual(cards[1]['duration'], 600)
        self.assertEqual(cards[1]['published_text'], 'há 2 dias')
        self.assertTrue(cards[1]['views_rounded'])
        old.pop('viewCountText')
        self.assertEqual(rec.parse_cards({'videoRenderer': old}, 'source'), [])

    def test_json_is_decoded_without_evaluating_script(self):
        self.assertEqual(rec.initial_data('<script>var ytInitialData = {"contents": []}; arbitrary();</script>'), {'contents': []})
        for html in ('<html>Sign in</html>', 'var ytInitialData = not_json', 'var ytInitialData = []'):
            with self.assertRaises(rec.ResearchError):
                rec.initial_data(html)

    def test_does_not_follow_external_or_login_redirects(self):
        for url in ('https://accounts.google.com/login', 'https://consent.youtube.com/', 'http://www.youtube.com/results'):
            with self.assertRaises(rec.ResearchError):
                rec.PublicRedirects().redirect_request(None, None, 302, '', {}, url)

    def test_changed_public_card_layout_is_a_controlled_error(self):
        response = unittest.mock.MagicMock()
        response.__enter__.return_value.read.return_value = b'var ytInitialData = {"videoRenderer": null};'
        opener = unittest.mock.MagicMock()
        opener.open.return_value = response
        with patch.object(rec, 'build_opener', return_value=opener):
            with self.assertRaises(rec.ResearchError):
                rec.PublicListings().read('https://www.youtube.com/results?search_query=teste')
        headers = dict(opener.open.call_args.args[0].header_items())
        self.assertFalse(any(k.lower() in ('cookie', 'authorization') for k in headers))

    def test_event_matching_respects_mission_numbers_and_accents(self):
        self.assertTrue(rec.related('Césio-137 em Goiânia (1987)', 'O acidente com césio 137 em Goiânia'))
        self.assertTrue(rec.related('Hubble e seu reparo', 'Como o Hubble foi consertado'))
        self.assertTrue(rec.related('Tunguska (1908)', 'O mistério de Tunguska'))
        self.assertFalse(rec.related('Apollo 13 (1970)', 'Apollo 11: o primeiro pouso'))
        self.assertFalse(rec.related('Tunguska (1908)', 'Os mistérios da Lua'))

    def test_relative_publication_age(self):
        for label, days in [('há 2 anos', 730), ('há 4 h', 1 / 6), ('3 months ago', 90), ('há 2 semanas', 14), ('há 1 mês', 30)]:
            self.assertEqual(rec.published_days(label), days)
        self.assertIsNone(rec.published_days('data desconhecida'))


class Evidence(unittest.TestCase):
    @unittest.skipUnless((youtube.skills_dir() / 'yt-viral/swipe.py').is_file(), 'yt-viral não instalada')
    def test_actual_skill_uses_independent_baselines_and_deduplicates_target(self):
        candidate = row()
        target = video(views=10000)
        samples = [video(vid=str(n) * 11, views=100) for n in range(4)]
        evidence, missing, execution = rec.analyze([candidate], {'MH-001': [target]}, {CID: samples}, 12, youtube.run_tool)
        self.assertEqual(missing, [])
        self.assertEqual(evidence['MH-001'][0]['multiple'], 100)
        self.assertEqual(evidence['MH-001'][0]['baseline_count'], 4)
        self.assertEqual(len(execution['coleta']), 5)
        evidence, _, execution = rec.analyze([candidate], {'MH-001': [target]}, {CID: samples + [target]}, 12, youtube.run_tool)
        self.assertEqual(len(execution['coleta']), 5)
        self.assertEqual(evidence['MH-001'][0]['multiple'], 100)

    def test_no_skill_run_with_insufficient_or_incompatible_sample(self):
        target = video()
        with patch.object(youtube, 'run_tool') as run:
            evidence, missing, execution = rec.analyze([row()], {'MH-001': [target]},
                {CID: [video(str(n) * 11, seconds=90) for n in range(6)]}, 12, run)
            run.assert_not_called()
        self.assertEqual(evidence, {})
        self.assertEqual(len(missing), 1)
        self.assertIsNone(execution)

    def test_tiny_medians_and_incompatible_ages_are_not_viral_evidence(self):
        with patch.object(youtube, 'run_tool') as run:
            for baseline in ([video(str(n) * 11, views=2) for n in range(4)],
                             [dict(video(str(n) * 11), age_days_approx=1) for n in range(4)]):
                evidence, _, execution = rec.analyze([row()], {'MH-001': [video()]}, {CID: baseline}, 12, run)
                self.assertEqual(evidence, {})
                self.assertIsNone(execution)
            run.assert_not_called()

    def test_only_one_confirmation_per_channel_and_deterministic_ranking(self):
        v = dict(video(), multiple=8, median=1000, formula='Unclassified', baseline_count=12)
        ranked = rec.rank([row(), row('MH-002', 'Tunguska')],
                          {'MH-001': [v, dict(v, multiple=6)], 'MH-002': [dict(v, multiple=9)]}, 2)
        self.assertEqual([r['id'] for r in ranked], ['MH-002', 'MH-001'])
        self.assertEqual(ranked[1]['canais'], 1)
        self.assertEqual(ranked[1]['multiplo_mediano'], 8)
        self.assertEqual(rec.rank([row()], {'MH-001': [dict(v, multiple=1.5)]}, 2), [])


class Recommendation(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(prefix='ese-recomendar-teste-')
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        self.rows = [row(), row('MH-002', 'Tunguska (1908)'), row('MH-003', 'Carrington (1859)')]
        write_catalog(self.root, self.rows)
        self.args = SimpleNamespace(ids=None, timeout=3, workers=1, por_tema=3, por_canal=12,
                                    min_multiplo=2.0, min_canais=2, min_mediana=100, top=3, json=True)

    def run_command(self, searches, channels):
        out, err = io.StringIO(), io.StringIO()
        with patch.object(rec.PublicListings, 'search', side_effect=lambda query: searches[query.split()[0]]), \
             patch.object(rec.PublicListings, 'channel', side_effect=lambda cid, name: channels[cid]), \
             contextlib.redirect_stdout(out), contextlib.redirect_stderr(err):
            code = rec.recommend(self.root, self.args, youtube.run_tool, youtube.skills_dir())
        return code, json.loads(out.getvalue()), err.getvalue()

    @unittest.skipUnless((youtube.skills_dir() / 'yt-viral/swipe.py').is_file(), 'yt-viral não instalada')
    def test_end_to_end_top_three_real_skill_json_reports_and_no_production(self):
        original = (self.root / 'MOMENTOS-HISTORICOS.md').read_bytes()
        searches = {name: [video(str(n) * 11, CID, name + ' história', 10000 + n * 1000),
                           video(chr(68 + n) * 11, CID2, name + ' documentário', 15000 + n * 1000)]
                    for n, name in enumerate(('Hindenburg', 'Tunguska', 'Carrington'), 1)}
        channels = {cid: [video(str(n) * 11, cid, 'Outro assunto', 100) for n in range(4, 8)] for cid in (CID, CID2)}
        code, report, progress = self.run_command(searches, channels)
        self.assertEqual(code, 0)
        self.assertEqual(len(report['recomendacoes']), 3)
        self.assertEqual(report['recomendacoes'][0]['id'], 'MH-003')
        self.assertTrue(all(r['canais'] == 2 for r in report['recomendacoes']))
        self.assertEqual(report['yt_viral']['tool'], 'yt-viral/swipe.py')
        self.assertTrue((self.root / report['relatorio']).is_file())
        self.assertEqual(len(report['consultas']), 3)
        self.assertEqual(json.loads((self.root / report['relatorio']).with_suffix('.json').read_text(encoding='utf-8')), report)
        self.assertEqual((self.root / 'MOMENTOS-HISTORICOS.md').read_bytes(), original)
        self.assertFalse((self.root / 'episodios').exists())
        self.assertIn('Pesquisando temas', progress)

    @unittest.skipUnless((youtube.skills_dir() / 'yt-viral/swipe.py').is_file(), 'yt-viral não instalada')
    def test_network_failures_produce_no_invented_recommendation(self):
        out = io.StringIO()
        with patch.object(rec.PublicListings, 'search', side_effect=rec.ResearchError('offline')), \
             contextlib.redirect_stdout(out), contextlib.redirect_stderr(io.StringIO()):
            code = rec.recommend(self.root, self.args, youtube.run_tool, youtube.skills_dir())
        report = json.loads(out.getvalue())
        self.assertEqual(code, 1)
        self.assertEqual(report['recomendacoes'], [])
        self.assertEqual(len(report['erros_busca']), 3)
        self.assertIsNone(report['yt_viral'])

    @unittest.skipUnless((youtube.skills_dir() / 'yt-viral/swipe.py').is_file(), 'yt-viral não instalada')
    def test_minimum_channels_does_not_fill_slots_with_weak_evidence(self):
        searches = {n: [video(str(i) * 11, title=n + ' história')] for i, n in enumerate(('Hindenburg', 'Tunguska', 'Carrington'), 1)}
        channels = {CID: [video(str(n) * 11, views=100) for n in range(4, 8)]}
        code, report, _ = self.run_command(searches, channels)
        self.assertEqual(code, 1)
        self.assertEqual(report['recomendacoes'], [])
        self.assertEqual(len(report['sinais_limitados']), 3)

    def test_existing_manifest_and_ambiguous_acervo_are_excluded(self):
        folder = self.root / 'episodios' / 'antigo'
        folder.mkdir(parents=True)
        manifest = folder / 'episode.json'
        manifest.write_text(json.dumps({'title': 'E se o Hindenburg caísse?'}), encoding='utf-8')
        original = manifest.read_bytes()
        candidates, skipped = rec.eligible(self.root, self.rows)
        self.assertEqual(len(candidates), 2)
        self.assertEqual(skipped[0]['ID'], 'MH-001')
        self.assertEqual(manifest.read_bytes(), original)
        manifest.write_text('broken', encoding='utf-8')
        with self.assertRaises(rec.ResearchError):
            rec.eligible(self.root, self.rows)

    def test_published_and_in_production_never_become_candidates(self):
        candidates, skipped = rec.eligible(self.root, [dict(row(), Status='PUBLICADO'),
                                                       dict(row('MH-002'), Status='EM PRODUÇÃO'),
                                                       dict(row('MH-003'), Manifesto='episodios/a/episode.json')])
        self.assertEqual(candidates, [])
        self.assertEqual(len(skipped), 3)

    def test_invalid_id_fails_before_network(self):
        with self.assertRaises(rec.ResearchError):
            rec.eligible(self.root, self.rows, {'MH-999'})


if __name__ == '__main__':
    unittest.main()

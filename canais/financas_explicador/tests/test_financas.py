"""Regressões em temporários; sem síntese paga e sem escrita no acervo E SE."""
import base64
import contextlib
import copy
import importlib.util
import io
import json
import math
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch
import urllib.error

PROFILE = Path(__file__).resolve().parents[1]
SHARED = PROFILE.parents[1]
sys.path.insert(0, str(SHARED / 'tools'))
sys.path.insert(0, str(PROFILE / 'tools'))
import stages
import pipeline
import hookscore_pt
from cache import atomic_json, digest_file, read_json


def aligned(text='Uma conta simples.'):
    chars = list(text)
    return {'characters': chars, 'character_start_times_seconds': [i * .04 for i in range(len(chars))],
            'character_end_times_seconds': [(i + 1) * .04 for i in range(len(chars))]}


class AlignmentTests(unittest.TestCase):
    def test_characters_become_real_word_offsets(self):
        result = stages.alignment_words(aligned('Três juros crescem.'))
        self.assertEqual([w['word'] for w in result], ['Três', 'juros', 'crescem.'])
        self.assertEqual(result[0]['start'], 0)
        self.assertAlmostEqual(result[1]['start'], .2)
        self.assertAlmostEqual(result[-1]['end'], len('Três juros crescem.') * .04)

    def test_rejects_missing_damaged_or_non_finite_alignment(self):
        cases = [None, {}, dict(aligned(), character_end_times_seconds=[]),
                 dict(aligned(), characters=['duas'] * len(aligned()['characters']))]
        for value in (float('nan'), float('inf'), -.1):
            item = aligned()
            item['character_start_times_seconds'][0] = value
            cases.append(item)
        item = aligned()
        item['character_start_times_seconds'][4] = .01
        cases.append(item)
        for item in cases:
            with self.subTest(item=item), self.assertRaises(ValueError):
                stages.alignment_words(item)

    def test_grouping_keeps_all_words_order_and_three_or_four(self):
        for count in range(6, 151):
            words = [{'word': str(i), 'start': i / 3, 'end': i / 3 + .2} for i in range(count)]
            groups = stages.group_words(words)
            self.assertEqual([word for group in groups for word in group], words)
            self.assertTrue(all(len(group) in (3, 4) for group in groups))

    def test_impossible_small_partition_is_explicit(self):
        with self.assertRaises(ValueError):
            stages.group_words([{'word': str(i)} for i in range(5)])
        self.assertEqual(len(stages.group_words([{'word': 'curto'}])[0]), 1)

    def test_visual_data_must_be_finite_labeled_and_sourced(self):
        good = {'type': 'bar_chart', 'title': 'Exemplo', 'unit': 'R$', 'illustrative': True,
                'data': [{'label': 'A', 'value': 100}, {'label': 'B', 'value': 110}]}
        self.assertEqual(stages.validate_visual(good), good)
        for update in ({'type': 'unknown'}, {'unit': ''}, {'unit': True}, {'illustrative': False},
                       {'data': [{'label': 'A', 'value': float('nan')}, {'label': 'B', 'value': 1}]}):
            with self.subTest(update=update), self.assertRaises(ValueError):
                stages.validate_visual(dict(good, **update))

    def test_text_and_diagram_components_normalize_missing_data(self):
        for kind in ('animated_text', 'simple_diagram'):
            self.assertEqual(stages.validate_visual({'type': kind, 'title': 'Texto'})['data'], [])
        with self.assertRaises(ValueError):
            stages.validate_visual({'type': 'simple_diagram', 'data': [{'label': ''}]})


# Página mínima de episódio: o visual real é escrito a cada vídeo, no estilo do Lemo; aqui só importa o contrato.
PAGE = '''<!doctype html><html><body style="margin:0"><canvas id="film" width="1080" height="1920"></canvas>
<script type="module">
import { drawSubtitles, subtitleState } from './src/legendas.mjs';
const data = await (await fetch('film-data.json')).json();
const g = document.getElementById('film').getContext('2d', { alpha: false });
let boxes = [];
window.DUR = data.timeline.duration;
window.render = t => {
  g.fillStyle = '#202428'; g.fillRect(0, 0, 1080, 1920);
  g.fillStyle = '#ffffff'; g.font = '700 60px Arial'; g.fillText('Teste', 100, 400);
  boxes = [{ id: 'teste', text: 'Teste', x0: 100, y0: 350, x1: 300, y1: 410 }];
  drawSubtitles(g, data, t);
};
window.TEXTS = () => boxes;
window.SUBTITLE_STATE = t => subtitleState(data.timeline, t);
window.FILM_CONTRACT = { channel: 'financas_explicador', logo: false, openingSting: false, burnIn: true };
window.render(0);
window.READY = true;
</script></body></html>'''


class Fixture(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory(prefix='financas-test-')
        self.addCleanup(self.temporary.cleanup)
        self.root = Path(self.temporary.name)
        shutil.copytree(PROFILE / 'config', self.root / 'config')
        shutil.copytree(PROFILE / 'templates', self.root / 'templates')
        with contextlib.redirect_stdout(io.StringIO()):
            pipeline.new_episode(self.root, 'teste')
            self.c = stages.Context(self.root, 'teste')
            stages.init(self.c)
        self.c = stages.Context(self.root, 'teste')
        self.lines = [{'id': 'H', 'text': 'Uma conta simples.'},
                      {'id': 'B1', 'text': 'Outro texto sintético.'},
                      {'id': 'B2', 'text': 'Outro texto sintético.'}]
        atomic_json(self.c.path('lines.json'), self.lines)
        atomic_json(self.c.path('editorial/yt-script.json'),
                    {'beats': [{'phase': 'hook', 'line_ids': ['H']}, {'phase': 'body', 'line_ids': ['B1', 'B2']}]})

    def jobs(self):
        with patch.object(self.c, 'current') as current:
            jobs, plan = stages.voice_jobs(self.c)
            current.assert_called_once()
        return jobs, plan

    def fill_cache(self, job):
        job['source'].parent.mkdir(parents=True, exist_ok=True)
        job['source'].write_bytes(b'purchased-test-bytes')
        atomic_json(job['alignment'], aligned())
        atomic_json(job['meta'], {'sha256': digest_file(job['source']),
                    'alignment_sha256': digest_file(job['alignment'])})


class ChannelTests(Fixture):
    def test_initialization_leaves_style_and_fps_to_the_lemo_style(self):
        self.assertIsNone(self.c.manifest['params'].get('fps'))
        self.assertIsNone(self.c.manifest.get('style'))
        self.assertNotIn('fps', self.c.visual)
        self.assertNotIn('style_id', self.c.visual)
        self.assertEqual(self.c.manifest['params']['voice_max_new_characters'], 0)
        self.assertEqual(read_json(pipeline.select_channel_root(SHARED) / 'config/canal.json')['perfis']['short-vertical']['duration_range'], [90, 180])

    def test_template_uses_lemo_style_like_the_ese_channel(self):
        p = pipeline.Pipeline(self.root, 'teste')
        ids = [step['id'] for step in p.steps]
        self.assertIn('film-data', ids)
        self.assertNotIn('page', ids)
        direction = p.by_id['direction']
        for guide in ('STYLE.md', 'DEMO.md', 'DIRECTOR.md', 'TECHNIQUE.md'):
            self.assertTrue(any(guide in item for item in direction['inputs']), guide)
        self.assertEqual(direction['review']['checks'], ['tratamento', 'yt-script'])
        self.assertFalse(any('QUALITY-GUIDELINES-E-SE' in item or 'PROMPT-MESTRE-E-SE' in item
                             for item in direction['inputs']))
        for step in p.steps:
            self.assertFalse({'film.mjs', 'style.css'} & set(step['inputs']), step['id'])
        for sid in ('readcheck', 'proof', 'render', 'validate'):
            self.assertIn('src', p.by_id[sid]['inputs'], sid)
        self.assertEqual(p.by_id['film-data']['outputs'], ['film-data.json', 'src/legendas.mjs'])

    def test_final_asr_compares_numbers_in_a_single_spelling(self):
        cases = {'8,5% ao ano': 'oito vírgula cinco por cento ao ano', '0,5% ao mês': 'meio por cento ao mês',
                 'em 13,75%.': 'em treze vírgula setenta e cinco por cento.', 'seriam 116,': 'seriam cento e dezesseis,',
                 'R$ 1.000': 'R$ mil', '100% da Selic': 'cem por cento da Selic', '2.500': 'dois mil e quinhentos',
                 '1,05': 'um vírgula zero cinco', 'texto sem número': 'texto sem número'}
        for raw, spoken in cases.items():
            with self.subTest(raw=raw):
                self.assertEqual(stages.numeros_por_extenso(raw), spoken)
        source = (PROFILE / 'tools/stages.py').read_text(encoding='utf-8')
        self.assertIn("pair < .95", source)
        self.assertIn("< .85", source)

    def test_publication_texts_use_episode_options_and_honest_defaults(self):
        manifest = {'title': 'Pergunta sintética?', 'style': 'estilo-x'}
        default = stages.publication_options(manifest)
        self.assertEqual((default['t'], default['titulo_pela_pagina']), (2.0, False))
        youtube, credits = stages.publication_texts(manifest, self.c.cfg, 'Fonte: https://exemplo.gov.br/a.', default)
        self.assertIn('Pergunta sintética?', youtube)
        self.assertIn('https://exemplo.gov.br/a.', youtube)
        # O envio lê título e descrição apenas dentro de blocos ```text.
        self.assertIn('## Título\n\n```text\nPergunta sintética?\n```', youtube)
        self.assertIn('## Descrição\n\n```text\n', youtube)
        self.assertNotIn('fonte de sistema', credits)
        self.assertIn('não declarados', credits)
        manifest['publicacao'] = {'capa': {'t': 1.5, 'titulo_pela_pagina': True}, 'descricao': 'Texto.',
                                  'fontes': [{'nome': 'Lei sintética', 'url': 'https://exemplo.gov.br/lei'}],
                                  'creditos': ['Tipografia: fonte sintética (OFL).'], 'hashtags': ['#Teste']}
        opts = stages.publication_options(manifest)
        youtube, credits = stages.publication_texts(manifest, self.c.cfg, '', opts)
        self.assertIn('- Lei sintética: https://exemplo.gov.br/lei', youtube)
        self.assertIn('#Teste', youtube)
        self.assertIn('Tipografia: fonte sintética (OFL).', credits)
        for bad in ({'extra': 1}, {'capa': {'t': -1}}, {'fontes': [{'nome': 'x', 'url': 'ftp://x'}]},
                    {'hashtags': ['sem cerquilha']}):
            with self.subTest(bad=bad), self.assertRaises(ValueError):
                stages.publication_options({'title': 'x', 'publicacao': bad})

    def test_publication_renders_page_in_cover_mode_and_tracks_options(self):
        p = pipeline.Pipeline(self.root, 'teste')
        step = p.by_id['publicacao']
        for item in ('index.html', 'src', 'film-data.json'):
            self.assertIn(item, step['inputs'])
        self.assertIn('publicacao', step['cache']['manifest'])
        source = (PROFILE / 'tools/stages.py').read_text(encoding='utf-8')
        self.assertIn("'--q', 'capa=1'", source)

    def test_visual_config_has_no_style_of_its_own(self):
        for key in ('style_id', 'fps', 'background', 'foreground', 'accent', 'components'):
            self.assertNotIn(key, self.c.visual)
        self.assertFalse(self.c.visual['logo'])
        self.assertTrue((self.c.root / 'config/catalogo-estilos.json').is_file())

    def test_cannot_write_outside_episode(self):
        with self.assertRaises(ValueError):
            self.c.text('../outside.txt', 'not allowed')

    def test_adapter_refuses_legacy_root(self):
        with self.assertRaisesRegex(ValueError, 'exclusivo'):
            stages.Context(pipeline.select_channel_root(SHARED), 'inexistente')

    def test_original_cli_root_is_default(self):
        default = pipeline.select_channel_root(SHARED)
        self.assertEqual(pipeline.select_channel_root(SHARED, 'ese'), default)
        self.assertEqual(pipeline.select_channel_root(SHARED, 'e_se'), default)
        self.assertEqual(pipeline.select_channel_root(SHARED, 'financas_explicador'), PROFILE)

    def test_selector_rejects_paths_and_unknown_channel(self):
        for value in ('../elsewhere', r'C:\elsewhere', 'a/b', '', 'no-such-channel'):
            with self.subTest(value=value), self.assertRaises(ValueError):
                pipeline.select_channel_root(SHARED, value)

    def test_new_episode_does_not_silently_approve_reviews(self):
        p = pipeline.Pipeline(self.root, 'teste')
        self.assertEqual(p.state['steps'], {})
        for name in ('audio-review.md', 'visual-review.md', 'final-review.md'):
            self.assertIn('Não inspecionado', self.c.path('validation/' + name).read_text(encoding='utf-8'))

    def test_render_and_master_gates_preserved(self):
        p = pipeline.Pipeline(self.root, 'teste')
        self.assertEqual(set(p.by_id['render']['deps']), {'audio-check', 'visual-review'})
        self.assertIn('audio-review', p.by_id['master']['deps'])
        self.assertTrue(p.by_id['audio-review']['review']['human'])
        self.assertNotIn('audio-review', p.order(['preview-check']))

    def test_all_stage_commands_inputs_and_outputs_validate(self):
        p = pipeline.Pipeline(self.root, 'teste')
        self.assertEqual(len(p.order(['deliver'])), 22)
        for step in p.steps:
            self.assertTrue(step['inputs'])
            self.assertTrue(step['outputs'])
            for arg in step.get('command', []):
                self.assertNotIn('{', p.expand(arg))
            for output in step['outputs']:
                self.assertTrue(stages.inside(self.c.path(p.expand(output)), self.c.episode))
        self.assertIn('{shared_root}/tools/*.py', p.by_id['voice']['inputs'])
        self.assertNotIn('voice_max_new_characters', p.by_id['voice']['cache']['params'])


class VoiceTests(Fixture):
    def test_hook_override_fixed_voice_speed_and_unique_budget(self):
        jobs, plan = self.jobs()
        self.assertEqual(jobs[0]['payload']['voice_settings']['stability'], .38)
        self.assertEqual(jobs[1]['payload']['voice_settings']['stability'], .5)
        self.assertTrue(all(j['payload']['voice_settings']['speed'] == 1 for j in jobs))
        self.assertTrue(all(j['voice'] == self.c.cfg['voice'] for j in jobs))
        self.assertEqual(plan['new_requests'], 2)
        self.assertEqual(plan['new_characters'], len(self.lines[0]['text']) + len(self.lines[1]['text']))
        self.assertTrue(all(stages.inside(j['source'], self.root) for j in jobs))

    def test_plan_has_no_writes_or_remote_calls(self):
        before = {str(p.relative_to(self.root)): digest_file(p) for p in self.root.rglob('*') if p.is_file()}
        with patch.object(self.c, 'current'), patch.object(stages.urllib.request, 'urlopen') as request:
            with contextlib.redirect_stdout(io.StringIO()):
                stages.voice(self.c, plan_only=True)
            request.assert_not_called()
        after = {str(p.relative_to(self.root)): digest_file(p) for p in self.root.rglob('*') if p.is_file()}
        self.assertEqual(before, after)

    def test_zero_budget_stops_before_api(self):
        with patch.object(self.c, 'current'), patch.object(stages.urllib.request, 'urlopen') as request:
            with contextlib.redirect_stdout(io.StringIO()), self.assertRaisesRegex(ValueError, 'teto'):
                stages.voice(self.c)
            request.assert_not_called()

    def test_failed_batch_also_resets_character_authorization(self):
        self.c.manifest['params']['voice_max_new_characters'] = 1
        self.c.write('episode.json', self.c.manifest)
        with patch.object(self.c, 'current'), patch.object(stages.urllib.request, 'urlopen') as request:
            with contextlib.redirect_stdout(io.StringIO()), self.assertRaisesRegex(ValueError, 'teto'):
                stages.voice(self.c)
            request.assert_not_called()
        self.assertEqual(read_json(self.c.path('episode.json'))['params']['voice_max_new_characters'], 0)

    def test_plan_preserves_existing_authorization_without_writes(self):
        self.c.manifest['params']['voice_max_new_characters'] = 500
        self.c.write('episode.json', self.c.manifest)
        before = digest_file(self.c.path('episode.json'))
        with patch.object(self.c, 'current'), contextlib.redirect_stdout(io.StringIO()):
            stages.voice(self.c, plan_only=True)
        self.assertEqual(digest_file(self.c.path('episode.json')), before)

    def test_rejects_changed_voice_model_and_line_settings(self):
        for target, value in (('voice', 'A' * 20), ('voice_provider', 'edge'),
                              ('elevenlabs', dict(self.c.cfg['elevenlabs'], model_id='other'))):
            before = self.c.manifest['params'][target]
            self.c.manifest['params'][target] = value
            with self.subTest(target=target), self.assertRaises(ValueError):
                self.jobs()
            self.c.manifest['params'][target] = before
        self.lines[1]['elevenlabs_voice_settings'] = {'speed': 1.2}
        atomic_json(self.c.path('lines.json'), self.lines)
        with self.assertRaises(ValueError):
            self.jobs()

    def test_cached_alignment_and_audio_are_both_required(self):
        jobs, _ = self.jobs()
        for job in jobs:
            self.fill_cache(job)
        _, plan = self.jobs()
        self.assertEqual(plan['new_requests'], 0)
        jobs[0]['alignment'].write_text('{}', encoding='utf-8')
        with self.assertRaisesRegex(ValueError, 'Cache incompleto'):
            self.jobs()

    def test_uncertain_request_never_retries(self):
        jobs, _ = self.jobs()
        atomic_json(jobs[0]['pending'], {'request': 'uncertain'})
        with self.assertRaisesRegex(ValueError, 'Cobrança incerta'):
            self.jobs()

    def test_endpoint_and_success_response_saved_together(self):
        jobs, _ = self.jobs()
        job = jobs[0]
        result = {'audio_base64': base64.b64encode(b'audio-synthetic').decode(), 'normalized_alignment': aligned()}
        class Response:
            headers = {'request-id': 'test-request', 'character-cost': '17'}
            def __enter__(self): return self
            def __exit__(self, *_): pass
            def read(self): return json.dumps(result).encode()
        with patch.object(stages.urllib.request, 'urlopen', return_value=Response()) as request:
            stages.download_timestamps(job, 'test-key')
        self.assertIn('/with-timestamps?', request.call_args[0][0].full_url)
        self.assertTrue(stages.cached_job(job))
        self.assertFalse(job['pending'].exists())
        self.assertEqual(read_json(job['meta'])['request_id'], 'test-request')

    def test_missing_alignment_keeps_purchased_audio_and_blocks_retry(self):
        jobs, _ = self.jobs()
        job = jobs[0]
        class Response:
            headers = {}
            def __enter__(self): return self
            def __exit__(self, *_): pass
            def read(self): return json.dumps({'audio_base64': base64.b64encode(b'purchased').decode()}).encode()
        with patch.object(stages.urllib.request, 'urlopen', return_value=Response()), self.assertRaises(ValueError):
            stages.download_timestamps(job, 'test-key')
        self.assertEqual(job['source'].read_bytes(), b'purchased')
        self.assertTrue(job['pending'].exists())
        with self.assertRaisesRegex(ValueError, 'Cobrança incerta'):
            self.jobs()

    def test_timeout_and_exclusive_pending_avoid_double_purchase(self):
        jobs, _ = self.jobs()
        job = jobs[0]
        with patch.object(stages.urllib.request, 'urlopen', side_effect=TimeoutError()), self.assertRaises(ValueError):
            stages.download_timestamps(job, 'test-key')
        self.assertTrue(job['pending'].exists())
        with patch.object(stages.urllib.request, 'urlopen') as request, self.assertRaisesRegex(ValueError, 'já pendente'):
            stages.download_timestamps(job, 'test-key')
        request.assert_not_called()


class EditorialTests(unittest.TestCase):
    def test_financial_options_consumed_by_actual_yt_script(self):
        # Reuse an existing explicitly synthetic fixture; this is not a production script.
        sys.path.insert(0, str(SHARED / 'tests'))
        from test_yt_script import ScriptTests
        fixture = ScriptTests('test_all_five_scored_full_script_and_reports_are_current')
        fixture.setUp()
        try:
            cfg = read_json(PROFILE / 'config/yt-script.json')
            atomic_json(fixture.root / 'config/yt-script.json', cfg)
            fixture.cfg = cfg
            fixture.title = 'Contagem sintética'
            fixture.manifest['title'] = fixture.title
            texts = ['Como contar 3 itens?', 'Qual dos 3?', 'Por que contar?', 'Três pontos na tela.', 'Uma conta simples.']
            for hook, text in zip(fixture.hooks, texts):
                hook['text'] = text
            selected = hookscore_pt.score_hooks(fixture.title, fixture.hooks, cfg)['top_two'][0]
            fixture.select(selected)
            fixture.lines = [line for line in fixture.lines if line['id'] not in ('F1', 'F6')]
            fixture.lines[2]['text'] = 'Você confere este exemplo sintético.'
            fixture.plan['opening_line_ids'] = ['F2']
            fixture.plan['beats'][0]['line_ids'] = ['F2']
            fixture.plan['beats'][-1]['line_ids'] = ['F7']
            fixture.save()
            atomic_json(fixture.episode / 'episode.json', fixture.manifest)
            report = stages.yt_script.execute(fixture.root, fixture.episode)
            self.assertTrue(report['ok'], [item for item in report['checks'] if not item['ok']])
            stages.yt_script.assert_current(fixture.root, fixture.episode)
            self.assertEqual(report['scores']['hooks'][0]['opening'], report['scores']['hooks'][0]['text'])
            cfg['allow_second_person'] = False
            atomic_json(fixture.root / 'config/yt-script.json', cfg)
            self.assertFalse(stages.yt_script.build_report(fixture.root, fixture.episode)['ok'])
        finally:
            fixture.doCleanups()


class MediaIntegrationTests(Fixture):
    def test_real_timeline_audio_srt_browser_and_readcheck(self):
        import numpy as np
        import soundfile as sf
        from PIL import Image
        for line, seconds in zip(self.lines, (2., 26., 26.)):
            at = np.arange(round(seconds * 24000)) / 24000
            samples = .08 * np.sin(2 * np.pi * 180 * at)
            path = self.c.path('audio/voice/' + line['id'] + '.wav')
            path.parent.mkdir(parents=True, exist_ok=True)
            sf.write(path, samples, 24000, subtype='PCM_16')
        timed = {}
        for line, count, seconds in zip(self.lines, (3, 84, 84), (1.5, 25.5, 25.5)):
            step = seconds / count
            timed[line['id']] = [{'word': 'teste' + str(i), 'start': i * step, 'end': i * step + step * .8}
                                  for i in range(count)]
        atomic_json(self.c.path('audio/voice/words-elevenlabs.json'), timed)
        visual = {'type': 'bar_chart', 'title': 'Contagem', 'unit': 'itens', 'illustrative': True,
                  'data': [{'label': 'A', 'value': 10}, {'label': 'B', 'value': 20}, {'label': 'C', 'value': 30}]}
        atomic_json(self.c.path('editorial/yt-script.json'),
                    {'opening_line_ids': ['H'],
                     'beats': [{'phase': 'hook', 'line_ids': ['H'], 'on_screen': '[ON SCREEN: Pontos sintéticos.]',
                                'visual': {'type': 'animated_text', 'title': '', 'data': []}},
                               {'phase': 'body', 'line_ids': ['B1', 'B2'],
                                'on_screen': '[ON SCREEN: Gráfico sintético de contagem.]', 'visual': visual}]})
        self.c.manifest['title'] = 'Contagem sintética'
        self.c.manifest['params']['fps'] = 30
        self.c.write('episode.json', self.c.manifest)
        with contextlib.redirect_stdout(io.StringIO()):
            stages.timeline(self.c)
            stages.audio(self.c)
            stages.subtitles(self.c)
            stages.film_data(self.c)
            self.c.path('index.html').write_text(PAGE, encoding='utf-8')
            stages.tecnico.readcheck(self.c.pipeline())
            from audio_check import audio_check
            audio_check(self.c.pipeline())
        tl = read_json(self.c.path('timeline.json'))
        self.assertTrue(45 <= tl['duration'] <= 65)
        self.assertTrue(all(len(cue['words']) in (3, 4) for cue in tl['cues']))
        self.assertTrue(self.c.path('teste.srt').is_file())
        self.assertTrue(read_json(self.c.path('validation/audio-checks.json'))['ok'])
        self.assertTrue(read_json(self.c.path('validation/readcheck.json'))['ok'])
        screenshot = self.c.path('active.png')
        script = ("import {openDemo,closeServer} from " +
                  json.dumps((self.c.lib / 'core/render/page.mjs').as_uri()) + ";\n"
                  "const {browser,page}=await openDemo(" + json.dumps(str(self.c.episode)) +
                  ",{w:1080,h:1920,gl:false});\n"
                  "await page.evaluate(()=>window.render(.1));\n"
                  "console.log(JSON.stringify(await page.evaluate(()=>({"
                  "contract:window.FILM_CONTRACT,first:window.SUBTITLE_STATE(.1),"
                  "second:window.SUBTITLE_STATE(.6),"
                  "boxes:window.TEXTS().every(b=>b.x0>=0&&b.x1<=1080&&b.y0>=0&&b.y1<1300)}))));\n"
                  "await page.screenshot({path:" + json.dumps(str(screenshot)) + "});\n"
                  "await browser.close();closeServer();")
        result = self.c.call([self.c.env['node'], '--input-type=module', '-e', script])
        states = json.loads(result.stdout.strip().splitlines()[-1])
        self.assertEqual(states['contract']['channel'], 'financas_explicador')
        self.assertFalse(states['contract']['logo'])
        self.assertTrue(states['contract']['burnIn'])
        self.assertEqual(states['first']['active'], 0)
        self.assertEqual(states['second']['active'], 1)
        self.assertTrue(states['boxes'])
        pixels = np.asarray(Image.open(screenshot).convert('RGB'))
        self.assertGreater(int(np.all(pixels == (214, 173, 85), axis=2).sum()), 1000)


CATALOG = """# Finanças — Catálogo

## Diretrizes permanentes do canal

- Fatos conferidos em fontes oficiais.

## Catálogo

| ID | Cluster | Pauta | Gancho sugerido (0–3 s) | Fontes | Status | Manifesto | Vídeo | Publicação | Evidência |
|---|---|---|---|---|---|---|---|---|---|
| FIN-001 | 1 | Quanto guardar de reserva (3 vs 6 meses) | “3 ou 6 meses?” | — | PENDENTE | — | — | — | — |
| FIN-002 | 1 | Onde deixar a reserva (liquidez diária) | “Qualquer lugar não serve.” | — | PENDENTE | — | — | — | — |
| FIN-003 | 2 | Poupança ainda vale a pena? | “Depende do prazo.” | — | PENDENTE | — | — | — | — |
"""


class CatalogTests(unittest.TestCase):
    """O catálogo de finanças usa o mesmo motor do Momentos Históricos, com colunas e regras próprias."""

    def setUp(self):
        import catalogo
        self.catalogo = catalogo
        self.temporary = tempfile.TemporaryDirectory(prefix='financas-catalogo-')
        self.addCleanup(self.temporary.cleanup)
        self.root = Path(self.temporary.name)
        shutil.copytree(PROFILE / 'config', self.root / 'config')
        (self.root / 'FINANCAS_VIDEOS.md').write_text(CATALOG, encoding='utf-8')

    def create(self, slug, key):
        with contextlib.redirect_stdout(io.StringIO()):
            pipeline.new_episode(self.root, slug, momentos=key)

    def test_rows_use_the_channel_columns_and_keep_extra_ones(self):
        spec = self.catalogo.catalog_spec(self.root)
        self.assertEqual((spec['arquivo'], spec['prefixo_id'], spec['sem_manifesto']), ('FINANCAS_VIDEOS.md', 'FIN', ['PENDENTE']))
        _, rows = self.catalogo.momentos_read(self.root)
        self.assertEqual([r['ID'] for r in rows], ['FIN-001', 'FIN-002', 'FIN-003'])
        self.assertEqual(rows[0]['Título'], 'Quanto guardar de reserva (3 vs 6 meses)')
        self.assertEqual(rows[0]['_Cluster'], '1')
        self.assertEqual(self.catalogo.format_row(self.root, rows[0]), CATALOG.splitlines()[-3])

    def test_new_episode_links_row_without_touching_other_lines_or_style(self):
        self.create('reserva', 'FIN-001')
        manifest = read_json(self.root / 'episodios/reserva/episode.json')
        self.assertEqual(manifest['serie'], {'id': 'financas', 'episodio': 'FIN-001'})
        self.assertIsNone(manifest['style'])
        self.assertEqual(manifest['perfil'], 'short-vertical')
        self.assertIn('Série Finanças; ID FIN-001; pauta: Quanto guardar', (self.root / 'episodios/reserva/DECISOES.md').read_text(encoding='utf-8'))
        lines = (self.root / 'FINANCAS_VIDEOS.md').read_text(encoding='utf-8').splitlines()
        original = CATALOG.splitlines()
        changed = [i for i, (a, b) in enumerate(zip(original, lines)) if a != b]
        self.assertEqual(len(changed), 1)
        row = lines[changed[0]]
        self.assertIn('| EM PRODUÇÃO | episodios/reserva/episode.json |', row)
        self.assertIn('| 1 | Quanto guardar de reserva (3 vs 6 meses) | “3 ou 6 meses?” |', row)

    def test_linked_or_foreign_ids_are_refused_and_nothing_is_created(self):
        self.create('reserva', 'FIN-001')
        with self.assertRaises(ValueError):
            self.create('outra', 'FIN-001')
        with self.assertRaises(ValueError):
            self.create('outra', 'MH-001')
        self.assertFalse((self.root / 'episodios/outra').exists())

    def test_invalid_catalog_declaration_is_rejected(self):
        path = self.root / 'config/canal.json'
        channel = read_json(path)
        channel['catalogo']['prefixo_id'] = 'f'
        atomic_json(path, channel)
        with self.assertRaises(ValueError):
            self.catalogo.catalog_spec(self.root)

    def test_recommendation_skips_linked_rows_and_matches_plain_language_titles(self):
        import youtube_recomendar as recommend
        self.create('reserva', 'FIN-001')
        _, rows = self.catalogo.momentos_read(self.root)
        candidates, skipped = recommend.eligible(self.root, rows)
        self.assertEqual([r['ID'] for r in candidates], ['FIN-002', 'FIN-003'])
        self.assertEqual([r['ID'] for r in skipped], ['FIN-001'])
        self.assertTrue(recommend.related('Poupança ainda vale a pena?', 'A poupança vale a pena em 2026?'))
        self.assertFalse(recommend.related('Poupança ainda vale a pena?', 'Como investir em ações'))
        self.assertTrue(self.catalogo.catalog_spec(self.root)['busca_sufixo'].strip())


if __name__ == '__main__':
    unittest.main()

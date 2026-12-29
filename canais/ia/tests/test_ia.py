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
        result = stages.alignment_words(aligned('Três ideias crescem.'))
        self.assertEqual([w['word'] for w in result], ['Três', 'ideias', 'crescem.'])
        self.assertEqual(result[0]['start'], 0)
        self.assertAlmostEqual(result[1]['start'], .2)
        self.assertAlmostEqual(result[-1]['end'], len('Três ideias crescem.') * .04)

    def test_caption_shows_text_spelling_on_spoken_times(self):
        def spoken(sentence):
            return stages.alignment_words(aligned(sentence))
        words = spoken('O tchat gê pê tê errou.')
        result = stages.caption_words('O ChatGPT errou.', words)
        self.assertEqual([w['word'] for w in result], ['O', 'ChatGPT', 'errou.'])
        self.assertEqual((result[1]['start'], result[1]['end']), (words[1]['start'], words[4]['end']))
        self.assertEqual((result[0]['start'], result[2]['end']), (words[0]['start'], words[-1]['end']))
        # Sem `say`, nada muda; número escrito volta aos algarismos; troca um por um mantém o tempo.
        same = spoken('Uma conta simples.')
        self.assertIs(stages.caption_words('Uma conta simples.', same), same)
        number = stages.caption_words('São 70% hoje.', spoken('São setenta por cento hoje.'))
        self.assertEqual([w['word'] for w in number], ['São', '70%', 'hoje.'])
        name = spoken('Pergunte ao Clód agora.')
        swapped = stages.caption_words('Pergunte ao Claude agora.', name)
        self.assertEqual([(w['word'], w['start']) for w in swapped][2], ('Claude', name[2]['start']))

    def test_caption_keeps_every_text_word_and_rejects_a_rewritten_say(self):
        def spoken(sentence):
            return stages.alignment_words(aligned(sentence))
        for text, say in (('Erro — de novo.', 'Erro de novo.'), ('Use o GPT.', 'Então use o gê pê tê.'),
                          ('IA ajuda muito.', 'i á ajuda muito.')):
            with self.subTest(text=text):
                result = stages.caption_words(text, spoken(say))
                self.assertEqual(' '.join(w['word'] for w in result), text)
                self.assertTrue(all(w['end'] > w['start'] for w in result))
                self.assertTrue(all(a['end'] <= b['start'] + .05 for a, b in zip(result, result[1:])))
        with self.assertRaisesRegex(ValueError, 'difere demais'):
            stages.caption_words('Esta frase inteira não bate com nada.', spoken('Outra coisa qualquer.'))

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
window.FILM_CONTRACT = { channel: 'ia', logo: false, openingSting: false, burnIn: true };
window.render(0);
window.READY = true;
</script></body></html>'''


def register(root, rules=None):
    """Dicionário sintético já cadastrado; nenhum teste chama a ElevenLabs."""
    data = read_json(root / 'config/pronuncia.json')
    data['regras'] = rules or data['regras']
    data['elevenlabs'] = {'pronunciation_dictionary_id': 'dicionario-teste', 'version_id': 'versao-teste',
                          'regras_sha256': stages.rules_digest(data)}
    atomic_json(root / 'config/pronuncia.json', data)


class Fixture(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory(prefix='ia-test-')
        self.addCleanup(self.temporary.cleanup)
        self.root = Path(self.temporary.name)
        shutil.copytree(PROFILE / 'config', self.root / 'config')
        shutil.copytree(PROFILE / 'templates', self.root / 'templates')
        register(self.root)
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
    def test_initialization_fixes_the_channel_style_and_leaves_fps_to_it(self):
        self.assertIsNone(self.c.manifest['params'].get('fps'))
        self.assertEqual(self.c.manifest.get('style'), 'living-screencast')
        self.assertTrue((self.c.lib / 'styles/living-screencast/STYLE.md').is_file())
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
                 'modelo 5.2': 'modelo cinco ponto dois', 'GPT-4.5.': 'GPT-quatro ponto cinco.',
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

    def test_preflight_refuses_another_style(self):
        self.c.manifest['style'] = 'hd-2d'
        with patch.object(self.c, 'current'), patch.object(stages, 'check_profile'), \
                self.assertRaisesRegex(ValueError, 'living-screencast'):
            stages.preflight(self.c)

    def test_short_cta_does_not_ask_for_subscription(self):
        invite = self.c.editorial['closing_invite']
        self.assertEqual(invite, 'Salva e comenta sua dúvida.')
        self.assertNotIn('inscrev', invite.casefold())

    def test_loop_compares_first_and_last_frame_ignoring_captions(self):
        from PIL import Image, ImageDraw
        def frame(name, box=None, size=(1080, 1920)):
            image = Image.new('RGB', size, (20, 22, 26))
            if box:
                ImageDraw.Draw(image).rectangle(box, fill=(240, 240, 240))
            image.save(self.root / name)
            return self.root / name
        base = frame('a.png')
        self.assertTrue(stages.loop_difference(base, frame('b.png'), 420)['ok'])
        self.assertTrue(stages.loop_difference(base, frame('c.png', (100, 1320, 900, 1490)), 420)['ok'])
        self.assertFalse(stages.loop_difference(base, frame('d.png', (100, 300, 900, 900)), 420)['ok'])

    def test_loop_reads_the_real_first_and_last_frames_of_a_video(self):
        def video(name, filters):
            target = self.c.path(name)
            self.c.call([self.c.env['ffmpeg'], '-y', '-v', 'error', '-f', 'lavfi', '-i',
                         'color=c=0x14161a:s=270x480:r=30:d=2', '-vf', filters, '-c:v', 'libx264',
                         '-pix_fmt', 'yuv420p', target])
            return target
        white = 'drawbox=x=40:y=40:w=190:h=150:color=white:t=fill'
        self.assertTrue(stages.loop_check(self.c, video('igual.mp4', white + ":enable='between(t,0.5,1.5)'"))['ok'])
        self.assertFalse(stages.loop_check(self.c, video('salto.mp4', white + ":enable='gte(t,1.9)'"))['ok'])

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
        self.assertEqual(pipeline.select_channel_root(SHARED, 'ia'), PROFILE)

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
        self.assertEqual(jobs[0]['payload']['voice_settings']['stability'], .4)
        self.assertEqual(self.c.cfg['voice'], 'jkiD8IhCU1i2V7VvmNwi')
        for job in jobs:
            settings = job['payload']['voice_settings']
            self.assertEqual((settings['similarity_boost'], settings['style'], settings['use_speaker_boost']),
                             (.75, .15, True))
        self.assertEqual(jobs[1]['payload']['voice_settings']['stability'], .5)
        self.assertTrue(all(j['payload']['voice_settings']['speed'] == 1 for j in jobs))
        self.assertTrue(all(j['voice'] == self.c.cfg['voice'] for j in jobs))
        self.assertEqual(plan['new_requests'], 2)
        self.assertEqual(plan['new_characters'], len(self.lines[0]['text']) + len(self.lines[1]['text']))
        self.assertTrue(all(stages.inside(j['source'], self.root) for j in jobs))

    def test_neighbor_lines_give_context_without_changing_the_take(self):
        jobs, _ = self.jobs()
        first, last = jobs[0]['payload'], jobs[-1]['payload']
        self.assertNotIn('previous_text', first)
        self.assertNotIn('next_text', last)
        self.assertEqual(first['next_text'], self.lines[1].get('say', self.lines[1]['text']))
        self.assertEqual(jobs[1]['payload']['previous_text'], self.lines[0].get('say', self.lines[0]['text']))
        self.lines[1]['text'] = 'Outra fala no meio do roteiro.'
        atomic_json(self.c.path('lines.json'), self.lines)
        changed, _ = self.jobs()
        self.assertEqual(changed[0]['key'], jobs[0]['key'])
        self.assertNotEqual(changed[1]['key'], jobs[1]['key'])
        self.assertEqual(changed[0]['payload']['next_text'], 'Outra fala no meio do roteiro.')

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


class PronunciationTests(Fixture):
    def test_repository_rules_cover_the_asked_terms(self):
        rules = stages.pronunciation(PROFILE)['regras']
        self.assertEqual((rules['LLM'], rules['token'], rules['GPT']), ('él-él-ême', 'tôquen', 'gê-pê-tê'))

    def test_only_lines_with_a_rule_carry_the_dictionary(self):
        before, _ = self.jobs()
        self.lines[1]['text'] = 'O LLM lê cada token.'
        atomic_json(self.c.path('lines.json'), self.lines)
        jobs, _ = self.jobs()
        locator = [{'pronunciation_dictionary_id': 'dicionario-teste', 'version_id': 'versao-teste'}]
        self.assertEqual(jobs[1]['payload']['pronunciation_dictionary_locators'], locator)
        self.assertNotIn('pronunciation_dictionary_locators', jobs[0]['payload'])
        self.assertEqual(jobs[0]['key'], before[0]['key'])
        # Palavra nova no dicionário não recompra a tomada que não a usa.
        register(self.root, dict(stages.pronunciation(self.root)['regras'], prompt='prompti'))
        again, _ = self.jobs()
        self.assertEqual([j['key'] for j in again], [j['key'] for j in jobs])
        self.assertEqual(stages.applied_rules(stages.pronunciation(self.root), 'tokenizar LLMs'),
                         {'LLMs': 'él-él-êmes'})

    def test_unregistered_or_outdated_dictionary_blocks_the_voice(self):
        data = stages.pronunciation(self.root)
        for change in ({'elevenlabs': None}, {'regras': {'LLM': 'outra'}}):
            with self.subTest(change=change):
                atomic_json(self.root / 'config/pronuncia.json', dict(data, **change))
                with self.assertRaisesRegex(ValueError, 'ia.ps1 pronuncia'):
                    self.jobs()

    def test_registration_sends_alias_rules_once(self):
        atomic_json(self.root / 'config/pronuncia.json',
                    {'nome': 'teste', 'regras': {'GPT': 'gê-pê-tê'}, 'elevenlabs': None})
        class Response:
            def __enter__(self): return self
            def __exit__(self, *_): pass
            def read(self): return json.dumps({'id': 'novo', 'version_id': 'v1'}).encode()
        with patch.object(stages.voz, 'elevenlabs_api_key', return_value='chave-teste'), \
                patch.object(stages.urllib.request, 'urlopen', return_value=Response()) as request, \
                contextlib.redirect_stdout(io.StringIO()):
            stages.register_pronunciation(self.root)
            stages.register_pronunciation(self.root)
        self.assertEqual(request.call_count, 1)
        sent = json.loads(request.call_args[0][0].data)
        self.assertEqual(sent['rules'], [{'type': 'alias', 'string_to_replace': 'GPT', 'alias': 'gê-pê-tê'}])
        self.assertEqual(stages.locators(stages.pronunciation(self.root))[0]['version_id'], 'v1')


class EffectsTests(unittest.TestCase):
    def test_effects_are_short_tonal_quiet_and_deterministic(self):
        import numpy as np
        for kind, peak in stages.SFX_PEAK_DB.items():
            with self.subTest(kind=kind):
                sound = stages.sfx_sound(kind, 48000)
                self.assertTrue(-22 <= peak <= -18)
                self.assertAlmostEqual(20 * np.log10(np.max(np.abs(sound))), peak, places=3)
                self.assertLess(len(sound) / 48000, .08)
                self.assertTrue(np.array_equal(sound, stages.sfx_sound(kind, 48000)))

    def test_effects_fit_inside_the_gap(self):
        events = stages.sfx_events([10.])
        self.assertEqual({e['kind'] for e in events}, {'key', 'enter', 'output'})
        ends = [e['t'] + len(stages.sfx_sound(e['kind'], 48000)) / 48000 for e in events]
        self.assertLess(max(ends), 10. + stages.BLOCK_GAP)


class EditorialTests(unittest.TestCase):
    def test_channel_options_consumed_by_actual_yt_script(self):
        # Reuse an existing explicitly synthetic fixture; this is not a production script.
        sys.path.insert(0, str(SHARED / 'tests'))
        from test_yt_script import ScriptTests
        fixture = ScriptTests('test_all_five_scored_full_script_and_reports_are_current')
        fixture.setUp()
        try:
            cfg = read_json(PROFILE / 'config/yt-script.json')
            atomic_json(fixture.root / 'config/yt-script.json', cfg)
            shutil.copyfile(PROFILE / 'tools/cta.py', fixture.root / 'tools/cta.py')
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

            def failures():
                fixture.save()
                return [c['name'] for c in stages.yt_script.build_report(fixture.root, fixture.episode)['checks']
                        if not c['ok']]
            own = 'Salva e comenta se já aconteceu com você.'
            standard = fixture.lines[-1]['text']
            fixture.lines[-1]['text'] = own
            self.assertIn('convite do canal no fechamento', failures())
            fixture.plan['closing_invite'] = {'text': own, 'reason': 'Pedido do usuário só para este teste.'}
            self.assertEqual(failures(), [])
            fixture.plan['closing_invite']['reason'] = ''
            self.assertIn('convite próprio do episódio justificado', failures())
            del fixture.plan['closing_invite']
            fixture.lines[-1]['text'] = standard
            self.assertEqual(failures(), [])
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
        # As falas são as próprias palavras cronometradas: a legenda mostra o texto, nos tempos do áudio.
        counts = (3, 84, 84)
        for line, count in zip(self.lines, counts):
            line['text'] = ' '.join('teste' + str(i) for i in range(count))
        atomic_json(self.c.path('lines.json'), self.lines)
        for line, seconds in zip(self.lines, (2., 26., 26.)):
            at = np.arange(round(seconds * 24000)) / 24000
            samples = .08 * np.sin(2 * np.pi * 180 * at)
            path = self.c.path('audio/voice/' + line['id'] + '.wav')
            path.parent.mkdir(parents=True, exist_ok=True)
            sf.write(path, samples, 24000, subtype='PCM_16')
        timed = {}
        for line, count, seconds in zip(self.lines, counts, (1.5, 25.5, 25.5)):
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
        # Um bloco novo (B1): um respiro com efeitos, sem encostar em nenhuma palavra.
        self.assertEqual(len(tl['sfx']), len(stages.SFX_PATTERN))
        effects, rate = sf.read(self.c.path('audio/efeitos.wav'))
        self.assertGreater(float(np.max(np.abs(effects))), .05)
        for cue in tl['cues']:
            for word in cue['words']:
                slot = effects[round(word['start'] * rate):round(word['start'] * rate) + round(.05 * rate)]
                self.assertEqual(float(np.max(np.abs(slot))), 0.)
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
        self.assertEqual(states['contract']['channel'], 'ia')
        self.assertFalse(states['contract']['logo'])
        self.assertTrue(states['contract']['burnIn'])
        self.assertEqual(states['first']['active'], 0)
        self.assertEqual(states['second']['active'], 1)
        self.assertTrue(states['boxes'])
        pixels = np.asarray(Image.open(screenshot).convert('RGB'))
        self.assertGreater(int(np.all(pixels == (214, 173, 85), axis=2).sum()), 1000)


CATALOG = """# Inteligência Artificial — Catálogo

## Diretrizes permanentes do canal

- Fatos conferidos em fontes primárias.

## Catálogo

| ID | Cluster | Pauta | Título | Gancho sugerido (0–3 s) | Fontes | Status | Manifesto | Vídeo | Publicação | Evidência |
|---|---|---|---|---|---|---|---|---|---|---|
| IA-001 | 1 | Como um chatbot escreve uma resposta | Como um chatbot escreve? | “Ele monta.” | — | PENDENTE | — | — | — | — |
| IA-002 | 1 | O que são tokens | O que a IA lê? | “Em pedaços.” | — | PENDENTE | — | — | — | — |
| IA-003 | 2 | Golpe com voz clonada de um parente | E se a voz não for dele? | “A voz é igual.” | — | A CONFIRMAR | — | — | — | — |
"""


class CatalogTests(unittest.TestCase):
    """O catálogo de IA usa o mesmo motor do Momentos Históricos, com colunas e regras próprias."""

    def setUp(self):
        import catalogo
        self.catalogo = catalogo
        self.temporary = tempfile.TemporaryDirectory(prefix='ia-catalogo-')
        self.addCleanup(self.temporary.cleanup)
        self.root = Path(self.temporary.name)
        shutil.copytree(PROFILE / 'config', self.root / 'config')
        (self.root / 'IA_VIDEOS.md').write_text(CATALOG, encoding='utf-8')

    def create(self, slug, key):
        with contextlib.redirect_stdout(io.StringIO()):
            pipeline.new_episode(self.root, slug, momentos=key)

    def test_real_catalog_reads_and_has_unique_pautas_and_titles(self):
        _, rows = self.catalogo.momentos_read(PROFILE)
        self.assertTrue(rows)
        for key in ('Acontecimento', 'Título'):
            self.assertEqual(len({r[key].casefold() for r in rows}), len(rows), key)
        self.assertTrue(all(r['Título'].endswith('?') for r in rows))

    def test_rows_use_the_channel_columns_and_keep_extra_ones(self):
        spec = self.catalogo.catalog_spec(self.root)
        self.assertEqual((spec['arquivo'], spec['prefixo_id'], spec['sem_manifesto']),
                         ('IA_VIDEOS.md', 'IA', ['PENDENTE', 'A CONFIRMAR']))
        _, rows = self.catalogo.momentos_read(self.root)
        self.assertEqual([r['ID'] for r in rows], ['IA-001', 'IA-002', 'IA-003'])
        self.assertEqual((rows[0]['Acontecimento'], rows[0]['Título']),
                         ('Como um chatbot escreve uma resposta', 'Como um chatbot escreve?'))
        self.assertEqual(rows[0]['_Cluster'], '1')
        self.assertEqual(self.catalogo.format_row(self.root, rows[0]), CATALOG.splitlines()[-3])

    def test_new_episode_links_row_without_touching_other_lines_or_style(self):
        self.create('chatbot', 'IA-001')
        manifest = read_json(self.root / 'episodios/chatbot/episode.json')
        self.assertEqual(manifest['serie'], {'id': 'ia', 'episodio': 'IA-001'})
        self.assertEqual(manifest['title'], 'Como um chatbot escreve?')
        self.assertEqual(manifest['style'], 'living-screencast')
        self.assertEqual(manifest['perfil'], 'short-vertical')
        self.assertIn('Série Inteligência Artificial; ID IA-001; pauta: Como um chatbot',
                      (self.root / 'episodios/chatbot/DECISOES.md').read_text(encoding='utf-8'))
        lines = (self.root / 'IA_VIDEOS.md').read_text(encoding='utf-8').splitlines()
        original = CATALOG.splitlines()
        changed = [i for i, (a, b) in enumerate(zip(original, lines)) if a != b]
        self.assertEqual(len(changed), 1)
        self.assertIn('| EM PRODUÇÃO | episodios/chatbot/episode.json |', lines[changed[0]])

    def test_linked_unconfirmed_or_foreign_ids_are_refused_and_nothing_is_created(self):
        self.create('chatbot', 'IA-001')
        for key in ('IA-001', 'IA-003', 'MH-001'):
            with self.subTest(key=key), self.assertRaises(ValueError):
                self.create('outra', key)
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
        self.create('chatbot', 'IA-001')
        _, rows = self.catalogo.momentos_read(self.root)
        candidates, skipped = recommend.eligible(self.root, rows)
        self.assertIn('IA-002', [r['ID'] for r in candidates])
        self.assertEqual([r['ID'] for r in skipped], ['IA-001'])
        self.assertTrue(self.catalogo.catalog_spec(self.root)['busca_sufixo'].strip())


if __name__ == '__main__':
    unittest.main()

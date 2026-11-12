import contextlib
import io
import json
import shutil
import sys
import tempfile
import unittest
import wave
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'tools'))
from cache import atomic_json, read_json
from pipeline import Pipeline, backup, lock, new_episode


class PipelineTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(prefix='ese-tests-')
        self.root = Path(self.tmp.name)
        for d in ('config', 'episodios/teste', 'tools', 'library'):
            (self.root / d).mkdir(parents=True)
        self.episode = self.root / 'episodios/teste'
        atomic_json(self.root / 'config/ambiente.local.json', {
            'lemo_root': str(self.root / 'library'), 'python': sys.executable,
            'node': sys.executable, 'ffmpeg': sys.executable})
        (self.episode / 'input.txt').write_text('one')
        # Fixture writes only inside its temporary episode, never renders anything.
        self.script = self.episode / 'build.py'
        self.script.write_text('from pathlib import Path\n'
                               'p=Path("count.txt");p.write_text(str(int(p.read_text())+1) if p.exists() else "1")\n'
                               'Path("out.txt").write_text(Path("input.txt").read_text())\n')
        self.steps = [{'id': 'build', 'inputs': ['input.txt', 'build.py'], 'outputs': ['out.txt'],
                       'command': ['{python}', 'build.py']}]
        self.write_manifest()

    def tearDown(self):
        self.tmp.cleanup()

    def write_manifest(self):
        atomic_json(self.episode / 'episode.json', {'schema_version': 1, 'params': {}, 'steps': self.steps})

    def pipeline(self):
        return Pipeline(self.root, 'teste')

    def run_step(self, name='build'):
        p = self.pipeline()
        with contextlib.redirect_stdout(io.StringIO()):
            with lock(p.episode):
                p.run(name)
        return p

    def test_cache_and_resume_across_instances(self):
        self.run_step(); self.run_step()
        self.assertEqual((self.episode / 'count.txt').read_text(), '1')
        self.assertEqual(self.pipeline().inspect('build')['status'], 'passed')

    def test_source_change_invalidates(self):
        self.run_step(); (self.episode / 'input.txt').write_text('two')
        self.assertEqual(self.pipeline().inspect('build')['status'], 'stale')
        self.run_step()
        self.assertEqual((self.episode / 'out.txt').read_text(), 'two')

    def test_output_tamper_invalidates(self):
        self.run_step(); (self.episode / 'out.txt').write_text('tamper')
        self.assertEqual(self.pipeline().inspect('build')['status'], 'stale')

    def test_missing_output_invalidates(self):
        self.run_step(); (self.episode / 'out.txt').unlink()
        self.assertEqual(self.pipeline().inspect('build')['status'], 'stale')

    def test_missing_input_does_not_run(self):
        (self.episode / 'input.txt').unlink()
        with self.assertRaisesRegex(ValueError, 'ausente'):
            self.run_step()
        self.assertFalse((self.episode / 'count.txt').exists())

    def test_failed_command_is_not_cached_and_diagnostic_is_bounded(self):
        self.script.write_text('print("x"*10000)\nraise SystemExit(7)')
        with self.assertRaises(ValueError) as caught:
            self.run_step()
        self.assertLess(len(str(caught.exception)), 2800)
        self.assertEqual(self.pipeline().state['steps']['build']['status'], 'failed')

    def test_interrupted_state_never_passes(self):
        p = self.run_step(); p.state['steps']['build']['status'] = 'running'; p.save()
        self.assertEqual(self.pipeline().inspect('build')['status'], 'stale')
        self.run_step()
        self.assertEqual((self.episode / 'count.txt').read_text(), '2')

    def test_reviews_block_and_invalidate_with_evidence(self):
        self.steps.append({'id': 'qa', 'kind': 'review', 'deps': ['build'],
                           'inputs': ['out.txt', 'review.md'], 'outputs': ['review.md']})
        self.write_manifest(); (self.episode / 'review.md').write_text('Inspeção detalhada.')
        with self.assertRaisesRegex(ValueError, 'Revisão necessária'):
            self.run_step('qa')
        p = self.pipeline(); p.approve('qa', 'Conferi as evidências de teste.')
        self.assertEqual(self.pipeline().inspect('qa')['status'], 'passed')
        (self.episode / 'input.txt').write_text('changed')
        self.assertEqual(self.pipeline().inspect('qa')['status'], 'blocked')

    def test_unrelated_audio_change_preserves_visual_stage(self):
        (self.episode / 'audio.txt').write_text('music one')
        self.steps.append({'id': 'audio', 'inputs': ['audio.txt'], 'outputs': ['mix.txt'],
                           'command': ['{python}', '-c', 'from pathlib import Path;Path("mix.txt").write_text(Path("audio.txt").read_text())']})
        self.write_manifest(); self.run_step(); self.run_step('audio')
        (self.episode / 'audio.txt').write_text('music two')
        self.assertEqual(self.pipeline().inspect('build')['status'], 'passed')
        self.assertEqual(self.pipeline().inspect('audio')['status'], 'stale')

    def test_scoped_cache_tracks_only_declared_params_and_tools(self):
        self.steps[0]['cache'] = {'params': ['width'], 'env': ['python']}
        self.write_manifest()
        data = read_json(self.episode / 'episode.json')
        data['params'] = {'width': 1080, 'lufs': -16}
        atomic_json(self.episode / 'episode.json', data)
        self.run_step()
        (self.root / 'tools/audio_helper.py').write_text('# unrelated audio change')
        data['params']['lufs'] = -15.8
        atomic_json(self.episode / 'episode.json', data)
        self.assertEqual(self.pipeline().inspect('build')['status'], 'passed')
        data['params']['width'] = 720
        atomic_json(self.episode / 'episode.json', data)
        self.assertEqual(self.pipeline().inspect('build')['status'], 'stale')

    def test_declared_shared_tool_change_invalidates_scoped_stage(self):
        helper = self.root / 'tools/helper.py'
        helper.write_text('one')
        self.steps[0]['inputs'].append('{root}/tools/helper.py')
        self.steps[0]['cache'] = {}
        self.write_manifest(); self.run_step()
        helper.write_text('two')
        self.assertEqual(self.pipeline().inspect('build')['status'], 'stale')

    def test_legacy_manifest_retains_conservative_cache_and_is_not_migrated(self):
        self.run_step()
        before = (self.episode / 'episode.json').read_bytes()
        (self.root / 'tools/audio_helper.py').write_text('# conservative legacy invalidation')
        self.assertEqual(self.pipeline().inspect('build')['status'], 'stale')
        self.run_step()
        self.assertEqual((self.episode / 'episode.json').read_bytes(), before)

    def test_audio_review_gates_render_without_invalidating_cached_video(self):
        (self.episode / 'audio.txt').write_text('music one')
        (self.episode / 'audio-review.md').write_text('Fixture: inspeção simulada para teste do bloqueio.')
        self.steps = [
            {'id': 'audio', 'inputs': ['audio.txt'], 'outputs': ['mix.txt'], 'cache': {},
             'command': ['{python}', '-c', 'from pathlib import Path;Path("mix.txt").write_text(Path("audio.txt").read_text())']},
            {'id': 'audio-review', 'kind': 'review', 'deps': ['audio'], 'cache': {},
             'inputs': ['mix.txt', 'audio-review.md'], 'outputs': ['audio-review.md']},
            {**self.steps[0], 'deps': ['audio-review'], 'cache': {'deps': []}}]
        self.write_manifest()
        with self.assertRaisesRegex(ValueError, 'Revisão necessária'):
            self.run_step()
        self.assertFalse((self.episode / 'count.txt').exists())
        self.pipeline().approve('audio-review', 'Registro de revisão de fixture para teste.')
        self.run_step()
        (self.episode / 'audio.txt').write_text('music two')
        self.assertEqual(self.pipeline().inspect('build')['status'], 'blocked')
        with self.assertRaisesRegex(ValueError, 'Revisão necessária'):
            self.run_step()
        self.pipeline().approve('audio-review', 'Nova revisão da fixture de áudio alterada.')
        self.run_step()
        self.assertEqual((self.episode / 'count.txt').read_text(), '1')
        (self.episode / 'input.txt').write_text('visual changed')
        self.run_step()
        self.assertEqual((self.episode / 'count.txt').read_text(), '2')

    def test_invalid_cache_scope_rejected(self):
        for scope in (None, {'deps': ['unknown']}, {'params': 'fps'}, {'env': ['python', 'python']},
                      {'typo': []}, {'manifest': ['params']}):
            with self.subTest(scope=scope):
                self.steps[0]['cache'] = scope
                self.write_manifest()
                with self.assertRaises(ValueError):
                    self.pipeline()

    def test_cycles_rejected(self):
        self.steps[0]['deps'] = ['build']; self.write_manifest()
        with self.assertRaisesRegex(ValueError, 'Ciclo'):
            self.pipeline()

    def test_external_output_rejected_before_execution(self):
        self.steps[0]['outputs'] = ['../../outside.txt']; self.write_manifest()
        self.assertEqual(self.pipeline().inspect('build')['status'], 'missing')
        self.assertFalse((self.episode / 'count.txt').exists())

    def test_lock_excludes_concurrent_writer(self):
        with lock(self.episode):
            with self.assertRaisesRegex(ValueError, 'bloqueado'):
                with lock(self.episode):
                    pass
        with lock(self.episode):
            pass

    def test_timeout_is_checkpointed(self):
        self.script.write_text('import time;time.sleep(30)')
        self.steps[0]['timeout_seconds'] = .1; self.write_manifest()
        with self.assertRaises(ValueError):
            self.run_step()
        self.assertEqual(self.pipeline().state['steps']['build']['status'], 'failed')

    def test_input_mutation_is_rejected(self):
        self.script.write_text('from pathlib import Path;Path("input.txt").write_text("changed");Path("out.txt").write_text("ok")')
        with self.assertRaisesRegex(ValueError, 'alterados durante'):
            self.run_step()

    def test_backup_contains_source_and_checkpoint(self):
        import zipfile
        p = self.run_step()
        with contextlib.redirect_stdout(io.StringIO()):
            backup(p)
        z = next((self.root / 'backups').glob('*.zip'))
        with zipfile.ZipFile(z) as archive:
            self.assertIn('production-state.json', archive.namelist())
            self.assertIn('build.py', archive.namelist())
            self.assertIsNone(archive.testzip())

    def test_status_does_not_write(self):
        self.pipeline().inspect('build')
        self.assertFalse((self.episode / 'production-state.json').exists())

    @unittest.skipUnless(sys.platform == 'win32', 'Windows PowerShell wrapper')
    def test_powershell_entrypoint_argument_forwarding_and_dry_run(self):
        import subprocess
        entry = Path(__file__).resolve().parents[1] / 'ese.ps1'
        result = subprocess.run(['powershell', '-NoProfile', '-ExecutionPolicy', 'Bypass',
                                 '-File', str(entry), '--root', str(self.root),
                                 'run', 'teste', 'build', '--dry-run'],
                                capture_output=True, text=True, encoding='utf-8', errors='replace')
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn('stale', result.stdout)
        self.assertFalse((self.episode / 'production-state.json').exists())


class VoiceTests(unittest.TestCase):
    def test_per_take_cache_and_pitch_invalidation_without_network(self):
        from voz import generate
        with tempfile.TemporaryDirectory(prefix='ese-voice-tests-') as tmp:
            root = Path(tmp); episode = root / 'episodios/teste'; episode.mkdir(parents=True)
            (root / 'config').mkdir(); (root / 'tools').mkdir()
            lib = root / 'library'; (lib / 'core/tts').mkdir(parents=True)
            for name in ('voz.py', 'cache.py'):
                shutil.copyfile(Path(__file__).resolve().parents[1] / 'tools' / name, root / 'tools' / name)
            counter = root / 'calls.txt'
            # Fake service: emits PCM silence locally; never contacts Edge or loads a model.
            code = ('import sys,json,wave\nfrom pathlib import Path\n'
                    f'p=Path({str(counter)!r});p.write_text(str(int(p.read_text())+1) if p.exists() else "1")\n'
                    'out=Path(sys.argv[2]);out.mkdir(parents=True)\n'
                    'with wave.open(str(out/"take.wav"),"wb") as w:\n'
                    ' w.setnchannels(1);w.setsampwidth(2);w.setframerate(24000);w.writeframes(b"\\0\\0"*2400)\n')
            (lib / 'core/tts/tts_zh.py').write_text(code)
            fakeff = root / 'ffmpeg.cmd'
            fakeff.write_text('@echo off\necho ffmpeg fixture\n')
            atomic_json(root / 'config/ambiente.local.json', {
                'lemo_root': str(lib), 'python': sys.executable, 'ffmpeg': str(fakeff)})
            atomic_json(episode / 'episode.json', {'params': {'voice': 'test', 'rate': '+0%', 'pitch': '-2Hz'}})
            lines = [{'id': 'a', 'text': 'Primeira fala.'}, {'id': 'b', 'text': 'Segunda fala.'}]
            atomic_json(episode / 'lines.json', lines)
            with contextlib.redirect_stdout(io.StringIO()):
                generate(root, episode); generate(root, episode)
                self.assertEqual(counter.read_text(), '2')
                lines[0]['text'] = 'Fala alterada.'; atomic_json(episode / 'lines.json', lines)
                generate(root, episode)
                self.assertEqual(counter.read_text(), '3')
                lines[1]['pitch'] = '-3Hz'; atomic_json(episode / 'lines.json', lines)
                generate(root, episode)
                self.assertEqual(counter.read_text(), '4')


class TechnicalTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(prefix='ese-technical-tests-')
        self.path = Path(self.tmp.name)
        from types import SimpleNamespace
        self.p = SimpleNamespace(episode=self.path)

    def tearDown(self):
        self.tmp.cleanup()

    def test_subtitles_written_without_render(self):
        from tecnico import subtitles
        atomic_json(self.path / 'timeline.json', {'duration': 5, 'cues': [
            {'t0': 0, 't1': 2, 'text': 'Olá.'}, {'t0': 2, 't1': 5, 'text': 'Outra fala.'}]})
        with contextlib.redirect_stdout(io.StringIO()):
            subtitles(self.p)
        text = (self.path / (self.path.name + '.srt')).read_text(encoding='utf-8')
        self.assertIn('00:00:00,000 --> 00:00:02,000', text)
        self.assertIn('Olá.', text)

    def test_short_subtitles_rejected(self):
        from tecnico import subtitles
        atomic_json(self.path / 'timeline.json', {'duration': 2, 'cues': [{'t0': 0, 't1': 1, 'text': 'Rápido.'}]})
        with self.assertRaisesRegex(ValueError, '1,8'):
            subtitles(self.p)

    def test_readcheck_failure_does_not_create_pass_report(self):
        from tecnico import readcheck
        from unittest.mock import patch
        self.p.manifest = {'params': {'width': 1080, 'height': 1920}}
        self.p.env = {'node': 'node'}; self.p.lib = self.path
        with patch('tecnico.call', side_effect=ValueError('failed')):
            with self.assertRaises(ValueError):
                readcheck(self.p)
        self.assertFalse((self.path / 'validation/readcheck.json').exists())

    def test_final_validation_rejects_fps_conflict(self):
        from tecnico import validate
        self.p.manifest = {'params': {'fps': 24}}
        with self.assertRaisesRegex(ValueError, '30 fps'):
            validate(self.p)

    def test_template_has_only_intentional_author_adapters(self):
        root = Path(__file__).resolve().parents[1]
        template = read_json(root / 'config/pipeline-template.json')
        by_id = {s['id']: s for s in template['steps']}
        for sid in ('voice-check', 'subtitles', 'readcheck', 'master', 'final-asr', 'validate'):
            self.assertIn('{root}/tools/tecnico.py', by_id[sid]['command'])
        self.assertEqual(by_id['audio']['deps'], ['events'])
        self.assertIn('visual-review', by_id['render']['deps'])
        self.assertIn('audio-review', by_id['render']['deps'])
        self.assertNotIn('audio-review', by_id['render']['cache']['deps'])
        self.assertIn('preflight', by_id['voice']['deps'])
        self.assertIn('{root}/tools/audio_check.py', by_id['audio-check']['inputs'])
        self.assertEqual(by_id['deliver']['kind'], 'review')

    def test_preflight_blocks_known_conflicts_before_production(self):
        from preflight import preflight
        from unittest.mock import patch
        self.p.root = self.path
        self.p.lib = self.path / 'library'
        self.p.manifest = {'style': 'test', 'params': {'fps': 24, 'width': 1080, 'height': 1920}}
        def fake_doctor(root):
            print(json.dumps({'checks': [{'item': 'fixture diagnostic', 'ok': True}]}))
            return 0
        with patch('preflight.doctor', side_effect=fake_doctor):
            with self.assertRaisesRegex(ValueError, '30 fps'):
                preflight(self.p)
        self.assertFalse(read_json(self.path / 'validation/preflight.json')['ok'])
        self.assertFalse((self.path / 'audio').exists())

    def make_audio_fixture(self):
        import numpy as np
        import soundfile as sf
        from types import SimpleNamespace
        self.p.env = {'ffmpeg': 'fixture-ffmpeg'}
        (self.path / 'audio').mkdir()
        sr, duration = 8000, 90
        base = np.sin(2 * np.pi * 220 * np.arange(sr * duration) / sr)
        for name, gain in [('narracao', .2), ('musica', .02), ('efeitos', .03), ('ambiencia', .014), ('mix', .25)]:
            sf.write(self.path / 'audio' / (name + '.wav'), base * gain, sr, subtype='FLOAT')
        atomic_json(self.path / 'timeline.json', {'duration': duration,
            'scenes': [{'t0': i * 11.25, 't1': (i + 1) * 11.25} for i in range(8)],
            'cues': [{'id': 'a', 't0': 0, 'speech_end': 89, 't1': 90, 'text': 'Fixture.'}]})
        return SimpleNamespace(stderr=json.dumps({'input_i': '-20', 'input_tp': '-10',
                                                  'input_lra': '2', 'input_thresh': '-30'}))

    def test_audio_check_measures_coincident_speech_and_does_not_claim_audition(self):
        from audio_check import audio_check
        from unittest.mock import patch
        result = self.make_audio_fixture()
        with patch('tecnico.call', return_value=result), contextlib.redirect_stdout(io.StringIO()):
            audio_check(self.p)
        report = read_json(self.path / 'validation/audio-checks.json')
        self.assertTrue(report['ok'])
        self.assertAlmostEqual(report['files']['music']['relative_to_voice_db'], -20, places=3)
        self.assertIn('Nenhuma audição', report['limits'])
        self.assertIn('sha256', report['files']['mix'])

    def test_audio_check_rejects_clipped_mix_and_records_failure(self):
        import numpy as np
        import soundfile as sf
        from audio_check import audio_check
        from unittest.mock import patch
        result = self.make_audio_fixture()
        sf.write(self.path / 'audio/mix.wav', np.ones(8000 * 90) * 1.1, 8000, subtype='FLOAT')
        with patch('tecnico.call', return_value=result):
            with self.assertRaisesRegex(ValueError, 'clipping'):
                audio_check(self.p)
        self.assertFalse(read_json(self.path / 'validation/audio-checks.json')['ok'])

    def test_audio_check_rejects_missing_speech_end(self):
        from audio_check import audio_check
        self.make_audio_fixture()
        data = read_json(self.path / 'timeline.json')
        del data['cues'][0]['speech_end']
        atomic_json(self.path / 'timeline.json', data)
        with self.assertRaisesRegex(ValueError, 'speech_end'):
            audio_check(self.p)

    def test_audio_check_rejects_positive_full_scale_pcm16(self):
        import numpy as np
        import soundfile as sf
        from audio_check import audio_check
        from unittest.mock import patch
        result = self.make_audio_fixture()
        sf.write(self.path / 'audio/mix.wav', np.ones(8000 * 90), 8000, subtype='PCM_16')
        with patch('tecnico.call', return_value=result):
            with self.assertRaisesRegex(ValueError, 'clipping'):
                audio_check(self.p)

    def test_audio_check_with_real_ffmpeg_on_synthetic_wavs(self):
        import os
        from audio_check import audio_check
        root = Path(__file__).resolve().parents[1]
        config = read_json(root / 'config/ambiente.local.json')
        if not Path(config['ffmpeg']).is_file():
            self.skipTest('FFmpeg local indisponível')
        self.make_audio_fixture()
        self.p.env = {'ffmpeg': config['ffmpeg']}
        self.p.environment = lambda: os.environ.copy()
        with contextlib.redirect_stdout(io.StringIO()):
            audio_check(self.p)
        report = read_json(self.path / 'validation/audio-checks.json')
        self.assertTrue(report['ok'])
        self.assertTrue(float(report['loudnorm_analysis']['input_tp']) < 0)

    def test_new_episode_never_overwrites_existing_folder(self):
        root = self.path
        (root / 'config').mkdir(); (root / 'episodios').mkdir()
        original = Path(__file__).resolve().parents[1]
        for name in ('canal.json', 'pipeline-template.json'):
            shutil.copyfile(original / 'config' / name, root / 'config' / name)
        with contextlib.redirect_stdout(io.StringIO()):
            new_episode(root, 'novo')
        with self.assertRaisesRegex(ValueError, 'já existe'):
            new_episode(root, 'novo')
        self.assertTrue((root / 'episodios/novo/episode.json').is_file())


if __name__ == '__main__':
    unittest.main()

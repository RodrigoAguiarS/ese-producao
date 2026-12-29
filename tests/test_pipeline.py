import contextlib
import copy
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
from pipeline import Pipeline, backup, decide, lock, new_episode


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

    def decided_chain(self, review_scope):
        """direction (lê DECISOES.md) → voice (identidade inclui direction) → audio-review humano."""
        (self.episode / 'DECISOES.md').write_text('- D001 [pedido]: fixture\n', encoding='utf-8')
        (self.episode / 'TREATMENT.md').write_text('Tratamento de fixture.', encoding='utf-8')
        (self.episode / 'line.txt').write_text('fala um', encoding='utf-8')
        (self.episode / 'audio-review.md').write_text('Fixture: medições simuladas para teste.', encoding='utf-8')
        self.steps = [
            {'id': 'direction', 'kind': 'review', 'inputs': ['TREATMENT.md', 'DECISOES.md'], 'outputs': ['TREATMENT.md'], 'cache': {}},
            {'id': 'voice', 'deps': ['direction'], 'inputs': ['line.txt'], 'outputs': ['voice.txt'], 'cache': {'deps': ['direction']},
             'command': ['{python}', '-c', 'from pathlib import Path;Path("voice.txt").write_text(Path("line.txt").read_text())']},
            {'id': 'audio-review', 'kind': 'review', 'deps': ['voice'], 'cache': review_scope,
             'inputs': ['voice.txt', 'audio-review.md'], 'outputs': ['audio-review.md'], 'review': {'human': True}}]
        self.write_manifest()
        self.pipeline().approve('direction', 'Direção da fixture revista.')
        self.run_step('voice')
        self.pipeline().approve('audio-review', 'Audição simulada da fixture.', human=True)
        self.assertEqual(self.pipeline().inspect('audio-review')['status'], 'passed')
        with contextlib.redirect_stdout(io.StringIO()):
            decide(self.root, 'teste', 'Decisão registrada depois da audição.')
        self.pipeline().approve('direction', 'Direção igual; só registro de decisão.')
        self.run_step('voice')
        return self.pipeline()

    def test_decision_after_direction_keeps_human_audio_review_when_audio_is_identical(self):
        p = self.decided_chain({'deps': []})
        self.assertEqual(p.inspect('audio-review')['status'], 'passed')
        (self.episode / 'line.txt').write_text('fala dois', encoding='utf-8')
        self.run_step('voice')
        self.assertEqual(self.pipeline().inspect('audio-review')['status'], 'stale')

    def test_pendencia_e_avaliacao_nao_reabrem_a_direcao(self):
        self.decided_chain({'deps': []})
        with contextlib.redirect_stdout(io.StringIO()):
            decide(self.root, 'teste', 'Usuário elogiou a trilha sonora.', 'avaliacao')
            decide(self.root, 'teste', 'Aguardando o usuário ver a capa.', 'pendencia')
        p = self.pipeline()
        self.assertEqual({s: p.inspect(s)['status'] for s in p.by_id},
                         {'direction': 'passed', 'voice': 'passed', 'audio-review': 'passed'})
        self.assertIn('P002 [pendencia]', (self.episode / 'PENDENCIAS.md').read_text(encoding='utf-8'))

    def test_decision_after_direction_drops_review_that_inherits_dep_identity(self):
        # comportamento dos manifestos antigos: a identidade da direção atravessa a cadeia
        self.assertEqual(self.decided_chain({}).inspect('audio-review')['status'], 'stale')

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


class TemplateCacheTests(unittest.TestCase):
    """Actual template graph, synthetic bytes and historical checkpoints only.

    No media, inspection, audition or production approval occurs in this fixture.
    """
    tearDown = PipelineTests.tearDown
    write_manifest = PipelineTests.write_manifest
    pipeline = PipelineTests.pipeline
    run_step = PipelineTests.run_step

    def setUp(self):
        PipelineTests.setUp(self)
        # Os caminhos de skills são insumos externos: nunca materializar fixtures na instalação real.
        from unittest.mock import patch
        isolated_skills = patch('hookscore_pt.skills_root', return_value=self.root / 'skills')
        isolated_skills.start()
        self.addCleanup(isolated_skills.stop)
        template = read_json(Path(__file__).resolve().parents[1] / 'canais/e_se/config/pipeline-template.json')
        self.steps = copy.deepcopy(template['steps'])
        # Compatibilidade de manifestos históricos: não reinserir estas etapas no template atual.
        self.steps[2:2] = [{'id': 'prototype',
          'deps': ['preflight'],
          'inputs': ['index.html',
                     'src',
                     'tools/prototype.py',
                     'lines.json',
                     '{lib}/core/render/*.mjs',
                     '{root}/tools/regras.py'],
          'outputs': ['prototype/prototype.mp4'],
          'command': ['{python}', '-B', 'tools/prototype.py'],
          'timeout_seconds': 3600,
          'cache': {'params': ['width', 'height', 'fps', 'voice', 'rate', 'pitch', 'lufs'],
                    'env': ['python', 'node', 'browser', 'ffmpeg'],
                    'manifest': ['style', 'perfil']}},
         {'id': 'prototype-check',
          'deps': ['prototype'],
          'inputs': ['prototype/prototype.mp4', '{root}/tools/tecnico.py', '{root}/tools/regras.py'],
          'outputs': ['validation/prototype-checks.json', 'prototype/frames/*.png', 'prototype/folha.jpg'],
          'command': ['{python}',
                      '-B',
                      '{root}/tools/tecnico.py',
                      'prototype-check',
                      '--root',
                      '{root}',
                      '--episode',
                      '{episode}'],
          'cache': {'params': ['width', 'height', 'fps'], 'env': ['python', 'ffmpeg'], 'manifest': []}},
         {'id': 'prototype-review',
          'kind': 'review',
          'deps': ['prototype-check'],
          'inputs': ['validation/prototype-checks.json',
                     'TREATMENT.md',
                     'validation/estudo-demo.json',
                     'validation/prototype-review.md',
                     'prototype/folha.jpg'],
          'outputs': ['validation/prototype-review.md'],
          'review': {'inspected_min': 1, 'coverage': ['prototype/folha.jpg']},
          'cache': {'params': [], 'env': [], 'manifest': ['style']}}]
        next(s for s in self.steps if s['id'] == 'voice')['deps'].append('prototype-review')
        self.write_manifest()
        data = read_json(self.episode / 'episode.json')
        data.update(style='fixture', params={'width': 1080, 'height': 1920, 'fps': 24})
        atomic_json(self.episode / 'episode.json', data)
        p = self.pipeline()
        # Materialize declarations, including globs; no real Lemo paths are used.
        for step in self.steps:
            for pattern in step['inputs'] + step['outputs']:
                raw = Path(p.expand(pattern).replace('*', 'sample'))
                path = raw if raw.is_absolute() else self.episode / raw
                if path.name in ('src', 'audio'):
                    path = path / 'sample.txt'
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_text('fixture: ' + path.name, encoding='utf-8')
        (self.episode / 'src/used.js').write_text('used module')
        (self.episode / 'src/later.js').write_text('outside prototype')
        (self.episode / 'assets').mkdir()
        (self.episode / 'assets/used.png').write_bytes(b'visual fixture')
        # Episode-specific resources must be declared by their actual consumers.
        p.by_id['render']['inputs'].append('assets/used.png')
        atomic_json(self.episode / 'episode.json', p.manifest)
        self.seed_all()

    def seed(self, p, sid):
        step = p.by_id[sid]
        p.state['steps'][sid] = {'status': 'passed', 'fingerprint': p.fingerprint(step),
                                'outputs': p.files(step['outputs'], output=True)}

    def seed_all(self):
        p = self.pipeline()
        for sid in p.order(list(p.by_id)):
            self.seed(p, sid)
        p.save()

    def renew_fixture(self, sid):
        p = self.pipeline()
        self.seed(p, sid)
        p.save()

    def test_combined_report_blocks_but_preserves_render_and_downstream_cache(self):
        p = self.pipeline()
        keys = {sid: p.fingerprint(p.by_id[sid]) for sid in ('render', 'master', 'final-asr', 'validate')}
        (self.episode / 'validation/visual-review.md').write_text('changed report')
        p = self.pipeline()
        self.assertEqual(p.inspect('visual-review')['status'], 'stale')
        for sid in ('render', 'master', 'final-asr', 'validate', 'deliver'):
            self.assertEqual(p.inspect(sid)['status'], 'blocked', sid)
        with self.assertRaisesRegex(ValueError, 'Revisão necessária: visual-review'):
            self.run_step('deliver')
        self.renew_fixture('visual-review')
        p = self.pipeline()
        for sid, key in keys.items():
            self.assertEqual(p.fingerprint(p.by_id[sid]), key, sid)
            self.assertEqual(p.inspect(sid)['status'], 'passed', sid)
        self.assertEqual(p.inspect('deliver')['status'], 'stale')
        # Any attempted command execution would fail: all expensive steps must hit cache.
        from unittest.mock import patch
        with patch('pipeline.execute', side_effect=AssertionError('Unexpected processing')):
            self.run_step('validate')

    def test_documentos_da_direcao_bloqueiam_mas_nao_refazem_voz_som_e_provas(self):
        # Grafo do template atual, sem as etapas históricas inseridas em setUp.
        p = self.pipeline()
        p.manifest['steps'] = [s for s in p.manifest['steps'] if not s['id'].startswith('prototype')]
        next(s for s in p.manifest['steps'] if s['id'] == 'voice')['deps'].remove('prototype-review')
        atomic_json(self.episode / 'episode.json', p.manifest)
        automatic = ('voice', 'voice-check', 'timeline', 'events', 'audio', 'audio-check', 'subtitles', 'readcheck', 'proof')
        kept = automatic + ('audio-review', 'render', 'master', 'final-asr')
        for name in ('FACTS.md', 'TREATMENT.md', 'DECISOES.md'):
            with self.subTest(document=name):
                self.seed_all()
                path = self.episode / name
                path.write_text(path.read_text(encoding='utf-8') + ' alterado', encoding='utf-8')
                p = self.pipeline()
                if name != 'DECISOES.md':
                    self.assertEqual(p.inspect('script-check')['status'], 'stale')
                    self.assertEqual(p.inspect('direction')['status'], 'blocked')
                    self.renew_fixture('script-check')
                    p = self.pipeline()
                self.assertEqual(p.inspect('direction')['status'], 'stale')
                for sid in kept + ('deliver',):
                    self.assertEqual(p.inspect(sid)['status'], 'blocked', sid)
                with self.assertRaisesRegex(ValueError, 'Revisão necessária: direction'):
                    self.run_step('voice')
                self.renew_fixture('direction')
                self.assertEqual(self.pipeline().inspect('preflight')['status'], 'stale')
                self.renew_fixture('preflight')
                p = self.pipeline()
                for sid in automatic + ('audio-review',):
                    self.assertEqual(p.inspect(sid)['status'], 'passed', sid)
                if name == 'TREATMENT.md':  # a revisão visual compara as provas com o tratamento
                    self.assertEqual(p.inspect('visual-review')['status'], 'stale')
                    self.assertEqual(p.inspect('render')['status'], 'blocked')
                    self.renew_fixture('visual-review')
                    p = self.pipeline()
                for sid in kept:
                    self.assertEqual(p.inspect(sid)['status'], 'passed', sid)
                self.assertNotEqual(p.inspect('deliver')['status'], 'passed')
        self.seed_all()
        (self.episode / 'lines.json').write_text('fala alterada', encoding='utf-8')
        self.assertEqual(self.pipeline().inspect('voice')['status'], 'blocked')
        self.renew_fixture('script-check')
        self.renew_fixture('direction')
        self.renew_fixture('preflight')
        self.assertEqual(self.pipeline().inspect('voice')['status'], 'stale')

    def test_render_effective_inputs_still_invalidate(self):
        p = self.pipeline()
        key = p.fingerprint(p.by_id['render'])
        for pattern in ('src/used.js', 'assets/used.png', 'timeline.json', 'outro.json',
                        '{lib}/core/render/sample.mjs',
                        '{lib}/core/branding/ese-outro/ese-outro.js',
                        '{lib}/core/branding/ese-outro/ese-outro.config.json',
                        '{lib}/core/branding/ese-outro/fonts/BarlowCondensed-SemiBold.ttf',
                        '{lib}/assets/branding/logo-ese.png'):
            with self.subTest(input=pattern):
                path = Path(p.expand(pattern))
                path = path if path.is_absolute() else self.episode / path
                before = path.read_bytes()
                path.write_bytes(before + b'changed')
                self.assertNotEqual(p.fingerprint(p.by_id['render']), key)
                self.assertNotEqual(p.inspect('render')['status'], 'passed')
                path.write_bytes(before)
        p.manifest['params']['fps'] = 60
        self.assertNotEqual(p.fingerprint(p.by_id['render']), key)
        p.manifest['params']['fps'] = 24
        p.env['browser'] = 'different-browser'
        self.assertNotEqual(p.fingerprint(p.by_id['render']), key)

    def scope_prototype(self):
        p = self.pipeline()
        # Dedicated entry + complete module/resource closure, not a time range
        # of the full page: importing later.js would require declaring it too.
        step = p.by_id['prototype']
        step['inputs'].remove('src')
        step['inputs'] += ['src/used.js', 'assets/used.png']
        atomic_json(self.episode / 'episode.json', p.manifest)
        self.seed_all()

    def test_precise_prototype_ignores_unconsumed_module(self):
        self.scope_prototype()
        (self.episode / 'src/later.js').write_text('later scene changed')
        p = self.pipeline()
        for sid in ('prototype', 'prototype-check', 'prototype-review'):
            self.assertEqual(p.inspect(sid)['status'], 'passed', sid)
        self.assertEqual(p.inspect('events')['status'], 'stale')
        self.assertNotEqual(p.inspect('render')['status'], 'passed')

    def test_precise_prototype_real_input_invalidates_checks_and_reviews(self):
        self.scope_prototype()
        for name in ('src/used.js', 'assets/used.png', 'tools/prototype.py'):
            with self.subTest(input=name):
                path = self.episode / name
                before = path.read_bytes()
                path.write_bytes(before + b'changed')
                p = self.pipeline()
                self.assertEqual(p.inspect('prototype')['status'], 'stale')
                for sid in ('prototype-check', 'prototype-review', 'voice', 'deliver'):
                    self.assertEqual(p.inspect(sid)['status'], 'blocked', sid)
                # Even byte-identical regenerated media must renew its dependent
                # checks: their identities also include the producer fingerprint.
                self.renew_fixture('prototype')
                self.assertEqual(self.pipeline().inspect('prototype-check')['status'], 'stale')
                self.renew_fixture('prototype-check')
                self.assertEqual(self.pipeline().inspect('prototype-review')['status'], 'stale')
                path.write_bytes(before)
                self.seed_all()

    def test_prototype_default_remains_conservative(self):
        (self.episode / 'src/later.js').write_text('later scene changed')
        p = self.pipeline()
        self.assertEqual(p.inspect('prototype')['status'], 'stale')
        self.assertEqual(p.inspect('prototype-check')['status'], 'blocked')

    def test_audio_report_does_not_rebuild_master_or_asr_but_renews_validation(self):
        (self.episode / 'validation/audio-review.md').write_text('changed measurements')
        self.assertEqual(self.pipeline().inspect('master')['status'], 'blocked')
        self.renew_fixture('audio-review')
        p = self.pipeline()
        self.assertEqual(p.inspect('master')['status'], 'passed')
        self.assertEqual(p.inspect('final-asr')['status'], 'passed')
        # Validation adapters may consume this report; preserve conservative inputs.
        self.assertEqual(p.inspect('validate')['status'], 'stale')
        self.assertEqual(p.inspect('deliver')['status'], 'blocked')

    def test_human_audio_gate_blocks_even_with_reusable_master(self):
        p = self.pipeline()
        before = p.fingerprint(p.by_id['master'])
        p.state['steps']['audio-review']['status'] = 'agent-reviewed'
        p.save()
        for sid in ('master', 'final-asr', 'validate', 'deliver'):
            self.assertEqual(p.inspect(sid)['status'], 'blocked', sid)
        self.assertEqual(p.inspect('audio-review')['status'], 'pending-human')
        self.assertEqual(p.fingerprint(p.by_id['master']), before)
        with self.assertRaisesRegex(ValueError, 'humana'):
            self.run_step('deliver')


class VoiceTests(unittest.TestCase):
    def test_new_episode_inherits_channel_voice_and_requires_explicit_spending_limit(self):
        original = Path(__file__).resolve().parents[1]
        channel = read_json(original / 'canais/e_se/config/canal.json')
        with tempfile.TemporaryDirectory(prefix='ese-voice-default-') as tmp:
            root = Path(tmp); (root / 'config').mkdir(); (root / 'episodios').mkdir()
            for name in ('canal.json', 'pipeline-template.json'):
                shutil.copyfile(original / 'canais/e_se/config' / name, root / 'config' / name)
            with contextlib.redirect_stdout(io.StringIO()):
                new_episode(root, 'voice-default')
            manifest = read_json(root / 'episodios/voice-default/episode.json')
            self.assertEqual(manifest['params']['voice_provider'], 'elevenlabs')
            self.assertEqual(manifest['params']['voice'], channel['voice'])
            self.assertEqual(manifest['params']['elevenlabs']['max_new_characters'], 0)
            step = next(step for step in manifest['steps'] if step['id'] == 'voice')
            self.assertTrue({'voice_provider', 'elevenlabs'}.issubset(step['cache']['params']))
            self.assertIn('validation/voice-usage.json', step['outputs'])

    def test_context_sends_neighbor_lines_without_rebuying_takes(self):
        import voz
        with tempfile.TemporaryDirectory(prefix='ese-voice-context-') as tmp:
            params = {'voice': 'A' * 20, 'elevenlabs': {'model_id': 'eleven_multilingual_v2'}}
            lines = [{'id': 'a', 'text': 'Primeira fala.'}, {'id': 'b', 'text': 'Meio.', 'say': 'Meio dito.'},
                     {'id': 'c', 'text': 'Última fala.'}]
            def jobs(context):
                cfg = dict(params['elevenlabs'], **({'context': True} if context else {}))
                return voz._elevenlabs_jobs(Path(tmp), dict(params, elevenlabs=cfg), lines)[0]
            alone = jobs(False)
            self.assertNotIn('previous_text', alone[1]['payload'])
            with_context = jobs(True)
            self.assertEqual((with_context[1]['payload']['previous_text'], with_context[1]['payload']['next_text']),
                             ('Primeira fala.', 'Última fala.'))
            self.assertEqual(with_context[0]['payload']['next_text'], 'Meio dito.')
            self.assertNotIn('previous_text', with_context[0]['payload'])
            self.assertNotIn('next_text', with_context[2]['payload'])
            self.assertNotEqual(with_context[0]['key'], alone[0]['key'])
            lines[1]['say'] = 'Outro meio.'
            changed = jobs(True)
            self.assertEqual(changed[0]['key'], with_context[0]['key'])
            self.assertNotEqual(changed[1]['key'], with_context[1]['key'])

    def test_spending_limit_stays_out_of_voice_identity_in_new_episodes(self):
        original = Path(__file__).resolve().parents[1]
        with tempfile.TemporaryDirectory(prefix='ese-voice-limit-') as tmp:
            root = Path(tmp); (root / 'config').mkdir(); (root / 'library').mkdir()
            for name in ('config/canal.json', 'config/pipeline-template.json', 'tools/voz.py', 'tools/voz_lote.py',
                         'tools/cache.py', 'tools/canais.py', 'tools/yt_script.py', 'tools/hookscore_pt.py', 'tools/cta.py'):
                (root / name).parent.mkdir(exist_ok=True)
                own = name.startswith('config/') or name == 'tools/cta.py'  # arquivos do canal
                shutil.copyfile(original / ('canais/e_se/' + name if own else name), root / name)
            atomic_json(root / 'config/ambiente.local.json', {
                'lemo_root': str(root / 'library'), 'python': sys.executable, 'node': sys.executable, 'ffmpeg': sys.executable})
            with contextlib.redirect_stdout(io.StringIO()):
                new_episode(root, 'teto')
            path = root / 'episodios/teto/episode.json'
            self.assertIs(read_json(path)['params']['elevenlabs']['context'], True)  # episódios novos do E SE
            atomic_json(path.parent / 'lines.json', [{'id': 'a', 'text': 'Fala.'}])

            def fingerprint(change=lambda params: None):
                manifest = read_json(path); change(manifest['params']); atomic_json(path, manifest)
                p = Pipeline(root, 'teto')
                return p.fingerprint(p.by_id['voice'])
            before = fingerprint()
            self.assertEqual(fingerprint(lambda q: q.update(voice_max_new_characters=2835)), before)
            self.assertEqual(fingerprint(lambda q: q.update(voice_max_new_characters=0)), before)
            self.assertNotEqual(fingerprint(lambda q: q['elevenlabs']['voice_settings'].update(speed=1.0)), before)
            step = Pipeline(root, 'teto').by_id['voice']
            self.assertIn('{root}/tools/voz_lote.py', step['command'])
            self.assertTrue({'{root}/tools/voz_lote.py', '{root}/tools/voz.py', '{root}/tools/cache.py'} <= set(step['inputs']))

    def test_per_take_cache_and_pitch_invalidation_without_network(self):
        from voz import generate
        with tempfile.TemporaryDirectory(prefix='ese-voice-tests-') as tmp:
            root = Path(tmp); episode = root / 'episodios/teste'; episode.mkdir(parents=True)
            (root / 'config').mkdir(); (root / 'tools').mkdir()
            lib = root / 'library'; (lib / 'core/tts').mkdir(parents=True)
            for name in ('voz.py', 'cache.py', 'canais.py'):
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


class ElevenLabsTests(unittest.TestCase):
    """Remote replies and decoder are simulated; never spends API credits."""
    def setUp(self):
        from unittest.mock import patch
        import subprocess
        self.real_run = subprocess.run
        self.tmp = tempfile.TemporaryDirectory(prefix='ese-eleven-tests-')
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        self.episode = self.root / 'episodios/teste'; self.episode.mkdir(parents=True)
        (self.root / 'config').mkdir()
        self.params = {'voice_provider': 'elevenlabs', 'voice': 'JBFqnCBsd6RMkjVDRZzb',
                       'elevenlabs': {'max_new_characters': 1000}}
        self.lines = [{'id': 'a', 'text': 'Primeira fala.'}, {'id': 'b', 'text': 'Segunda fala.'}]
        atomic_json(self.root / 'config/ambiente.local.json', {
            'lemo_root': str(self.root / 'readonly-lib'), 'ffmpeg': 'fake-ffmpeg'})
        self.save()
        self.net = patch('voz.urllib.request.urlopen', side_effect=self.reply).start()
        self.key = patch('voz.elevenlabs_api_key', return_value='test-only-secret').start()
        self.local = patch('voz.subprocess.run', side_effect=self.decode).start()
        self.addCleanup(patch.stopall)

    def save(self):
        atomic_json(self.episode / 'episode.json', {'params': self.params})
        atomic_json(self.episode / 'lines.json', self.lines)

    def reply(self, request, timeout):
        response = io.BytesIO(b'fake-mp3')
        response.headers = {'Content-Type': 'audio/mpeg', 'character-cost': '13', 'request-id': 'fixture'}
        self.assertEqual(request.get_method(), 'POST')
        self.assertEqual(json.loads(request.data)['model_id'], self.params['elevenlabs'].get('model_id', 'eleven_multilingual_v2'))
        return response

    def decode(self, command, **kwargs):
        from types import SimpleNamespace
        if '-version' in command:
            return SimpleNamespace(stdout='ffmpeg fixture\n')
        with wave.open(command[-1], 'wb') as audio:
            audio.setnchannels(1); audio.setsampwidth(2); audio.setframerate(24000)
            audio.writeframes(b'\0\0' * 2400)
        return SimpleNamespace(returncode=0)

    def run_voice(self, plan=False):
        from voz import generate
        with contextlib.redirect_stdout(io.StringIO()) as output:
            generate(self.root, self.episode, plan_only=plan)
        return output.getvalue()

    def test_plan_is_read_only_and_never_uses_network_or_secret(self):
        before = sorted(str(p) for p in self.root.rglob('*'))
        plan = json.loads(self.run_voice(plan=True))
        self.assertEqual(plan['new_characters'], sum(len(line['text']) for line in self.lines))
        self.assertEqual(before, sorted(str(p) for p in self.root.rglob('*')))
        self.net.assert_not_called(); self.key.assert_not_called(); self.local.assert_not_called()

    def test_budget_blocks_entire_batch_before_any_paid_request(self):
        for limit in (0, len(self.lines[0]['text'])):
            self.params['elevenlabs']['max_new_characters'] = limit; self.save()
            with self.assertRaisesRegex(ValueError, 'teto autorizado'):
                self.run_voice()
        self.net.assert_not_called(); self.key.assert_not_called()

    def run_batch(self, plan=False):
        from voz_lote import generate
        with contextlib.redirect_stdout(io.StringIO()) as output:
            generate(self.root, self.episode, plan_only=plan)
        return output.getvalue()

    def test_batch_limit_uses_its_own_key_and_blocks_before_any_paid_request(self):
        import voz
        real = voz.generate_elevenlabs
        self.params['elevenlabs']['max_new_characters'] = 0
        total = sum(len(line['text']) for line in self.lines)
        for limit in (None, 0, total - 1):
            self.params.pop('voice_max_new_characters', None)
            if limit is not None:
                self.params['voice_max_new_characters'] = limit
            self.save()
            with self.assertRaisesRegex(ValueError, r'teto autorizado .*definir params\.voice_max_new_characters'):
                self.run_batch()
        self.net.assert_not_called(); self.key.assert_not_called()
        self.params['voice_max_new_characters'] = total; self.save()
        plan = json.loads(self.run_batch(plan=True))
        self.assertEqual((plan['new_characters'], plan['max_new_characters']), (total, total))
        self.net.assert_not_called()
        self.run_batch()
        self.assertEqual(self.net.call_count, 2)
        self.params['voice_max_new_characters'] = 0; self.save(); self.run_batch()   # só cache
        self.assertEqual(self.net.call_count, 2)
        self.assertIs(voz.generate_elevenlabs, real)

    def test_batch_rejects_limit_in_the_identity_key_or_invalid(self):
        self.save()      # 1000 em params.elevenlabs, como nos episódios antigos
        with self.assertRaisesRegex(ValueError, 'params.voice_max_new_characters'):
            self.run_batch()
        self.params['elevenlabs']['max_new_characters'] = 0
        for limit in (-1, True, '10', 1.5):
            self.params['voice_max_new_characters'] = limit; self.save()
            with self.assertRaisesRegex(ValueError, 'inteiro não negativo'):
                self.run_batch()
        self.net.assert_not_called(); self.key.assert_not_called()

    def test_cache_reuses_speech_and_regenerates_only_changed_line(self):
        self.run_voice(); self.run_voice()
        self.assertEqual(self.net.call_count, 2)
        self.lines[0]['say'] = 'Texto falado corrigido.'; self.save(); self.run_voice()
        self.assertEqual(self.net.call_count, 3)
        self.params['elevenlabs']['max_new_characters'] = 0; self.save()
        self.key.side_effect = ValueError('key must not be needed for cached speech')
        self.run_voice()
        self.assertEqual(self.net.call_count, 3)
        self.assertEqual(read_json(self.episode / 'audio/voice/dur.json'), {'a': 0.1, 'b': 0.1})
        for path in (self.root / 'cache').rglob('*.json'):
            self.assertNotIn('test-only-secret', path.read_text())
        self.assertNotIn('test-only-secret', (self.episode / 'validation/voice-usage.json').read_text())

    def test_model_voice_and_settings_participate_in_cache_identity(self):
        self.run_voice()
        self.params['elevenlabs']['model_id'] = 'eleven_flash_v2_5'; self.save(); self.run_voice()
        self.assertEqual(self.net.call_count, 4)
        self.params['elevenlabs']['voice_settings'] = {'speed': 1.1}; self.save(); self.run_voice()
        self.assertEqual(self.net.call_count, 6)
        self.lines[0]['voice'] = 'EXAVITQu4vr4xnSDxMaL'; self.save(); self.run_voice()
        self.assertEqual(self.net.call_count, 7)

    def test_identical_takes_are_purchased_only_once(self):
        self.lines[1]['text'] = self.lines[0]['text']
        self.params['elevenlabs']['max_new_characters'] = len(self.lines[0]['text']); self.save()
        self.run_voice()
        self.assertEqual(self.net.call_count, 1)

    def test_failed_conversion_keeps_purchased_audio_for_resume(self):
        good_decode = self.decode
        def fail_decode(command, **kwargs):
            if '-version' not in command:
                raise subprocess_error
            return good_decode(command, **kwargs)
        import subprocess
        subprocess_error = subprocess.CalledProcessError(1, 'fake-ffmpeg')
        self.local.side_effect = fail_decode
        with self.assertRaises(subprocess.CalledProcessError):
            self.run_voice()
        self.assertEqual(self.net.call_count, 1)
        self.local.side_effect = good_decode
        self.run_voice()
        self.assertEqual(self.net.call_count, 2)  # only the second line is still missing

    def test_unknown_network_result_blocks_paid_retry(self):
        import urllib.error
        self.net.side_effect = urllib.error.URLError('timeout')
        with self.assertRaisesRegex(ValueError, 'incertos'):
            self.run_voice()
        with self.assertRaisesRegex(ValueError, 'histórico/consumo'):
            self.run_voice()
        self.assertEqual(self.net.call_count, 1)

    def test_server_failure_also_blocks_automatic_paid_retry(self):
        import urllib.error
        self.net.side_effect = urllib.error.HTTPError('https://api.elevenlabs.io', 500, 'Server error', {}, None)
        with self.assertRaisesRegex(ValueError, 'HTTP 500'):
            self.run_voice()
        with self.assertRaisesRegex(ValueError, 'histórico/consumo'):
            self.run_voice()
        self.assertEqual(self.net.call_count, 1)

    def test_payment_failure_does_not_retry_or_switch_provider(self):
        import urllib.error
        self.net.side_effect = urllib.error.HTTPError('https://api.elevenlabs.io', 402, 'Payment required', {}, None)
        with self.assertRaisesRegex(ValueError, 'HTTP 402'):
            self.run_voice()
        self.assertEqual(self.net.call_count, 1)
        self.assertFalse((self.episode / 'audio/voice/dur.json').exists())

    def test_settings_and_edge_line_overrides_are_validated_before_spending(self):
        self.params['elevenlabs']['voice_settings'] = {'speed': float('nan')}
        # Write without atomic_json, which intentionally rejects NaN itself.
        (self.episode / 'episode.json').write_text(json.dumps({'params': self.params}), encoding='utf-8')
        with self.assertRaisesRegex(ValueError, 'inválido'):
            self.run_voice()
        self.params['elevenlabs'].pop('voice_settings'); self.lines[0]['pitch'] = '-2Hz'; self.save()
        with self.assertRaisesRegex(ValueError, 'rate/pitch'):
            self.run_voice()
        self.net.assert_not_called()

    def test_real_ffmpeg_decodes_speech_fixture_and_trims_only_edges(self):
        import math
        import struct
        cfg = read_json(Path(__file__).resolve().parents[1] / 'config/ambiente.local.json')
        ffmpeg = cfg.get('ffmpeg', '')
        if not Path(ffmpeg).is_file():
            self.skipTest('FFmpeg local não disponível')
        source = self.root / 'synthetic.wav'
        samples = [0] * 4800 + [int(6000 * math.sin(2 * math.pi * 440 * i / 24000)) for i in range(24000)] + [0] * 4800
        with wave.open(str(source), 'wb') as audio:
            audio.setnchannels(1); audio.setsampwidth(2); audio.setframerate(24000)
            audio.writeframes(struct.pack('<' + 'h' * len(samples), *samples))
        mp3 = self.root / 'synthetic.mp3'
        self.real_run([ffmpeg, '-y', '-v', 'error', '-i', str(source), str(mp3)], check=True, capture_output=True)
        def reply(request, timeout):
            response = io.BytesIO(mp3.read_bytes())
            response.headers = {'Content-Type': 'audio/mpeg'}
            return response
        self.net.side_effect = reply
        self.local.side_effect = lambda command, **kw: self.real_run([ffmpeg] + command[1:], **kw)
        self.run_voice()
        for lid in ('a', 'b'):
            with wave.open(str(self.episode / 'audio/voice' / (lid + '.wav')), 'rb') as audio:
                self.assertEqual((audio.getnchannels(), audio.getsampwidth(), audio.getframerate()), (1, 2, 24000))
                self.assertGreater(audio.getnframes() / audio.getframerate(), 0.9)
                self.assertLess(audio.getnframes() / audio.getframerate(), 1.3)


class TechnicalTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(prefix='ese-technical-tests-')
        self.path = Path(self.tmp.name)
        from types import SimpleNamespace
        (self.path / 'config').mkdir()
        shutil.copyfile(Path(__file__).resolve().parents[1] / 'canais/e_se/config/canal.json', self.path / 'config/canal.json')
        self.p = SimpleNamespace(episode=self.path, root=self.path, manifest={'params': {}})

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
        self.p.lib = self.path / 'library'
        self.p.manifest = {'style': 'test', 'params': {'fps': 24}}
        with self.assertRaisesRegex(ValueError, 'FPS do estilo não confirmado'):
            validate(self.p)

    def test_template_has_only_intentional_author_adapters(self):
        root = Path(__file__).resolve().parents[1]
        template = read_json(root / 'canais/e_se/config/pipeline-template.json')
        by_id = {s['id']: s for s in template['steps']}
        for sid in ('voice-check', 'subtitles', 'readcheck', 'master', 'final-asr', 'validate'):
            self.assertIn('{root}/tools/tecnico.py', by_id[sid]['command'])
        self.assertEqual(by_id['audio']['deps'], ['events'])
        self.assertIn('visual-review', by_id['render']['deps'])
        self.assertNotIn('audio-review', by_id['render']['deps'])
        # O som é medido antes do render, sem entrar na identidade do vídeo mudo.
        self.assertIn('audio-check', by_id['render']['deps'])
        self.assertEqual(by_id['render']['cache']['deps'], [])
        self.assertNotIn('TREATMENT.md', by_id['audio-review']['inputs'])
        self.assertIn('audio-review', by_id['master']['deps'])
        self.assertTrue(by_id['audio-review']['review']['human'])
        # revisões: identidade = arquivos revisados; dependências só bloqueiam (decidir não derruba a audição humana)
        for sid in ('audio-review', 'visual-review'):
            self.assertEqual(by_id[sid]['cache']['deps'], [], sid)
        # voz: lines.json e parâmetros já definem o áudio; a direção só bloqueia
        self.assertIn('direction', by_id['voice']['deps'])
        self.assertEqual(by_id['voice']['cache']['deps'], [])
        self.assertIn('validation/proof-index.json', by_id['visual-review']['inputs'])
        self.assertNotIn('prototype-review', by_id['voice']['deps'])
        self.assertNotIn('optional_steps', template)
        self.assertFalse(any(s['id'].startswith('prototype') for s in template['steps']))
        self.assertIn('preflight', by_id['voice']['deps'])
        self.assertIn('{root}/tools/audio_check.py', by_id['audio-check']['inputs'])
        self.assertEqual(by_id['deliver']['kind'], 'review')

    def test_preflight_blocks_known_conflicts_before_production(self):
        from preflight import preflight
        from unittest.mock import patch
        self.p.root = self.path
        self.p.lib = self.path / 'library'
        self.p.manifest = {'style': 'test', 'params': {'fps': None, 'width': 1080, 'height': 1920,
                                                       'preferred_duration': 90, 'lufs': -16}}
        def fake_doctor(root, provider=None):
            print(json.dumps({'checks': [{'item': 'fixture diagnostic', 'ok': True}]}))
            return 0
        with patch('preflight.doctor', side_effect=fake_doctor):
            with self.assertRaisesRegex(ValueError, 'params.fps ausente'):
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
        self.assertEqual(len(report['por_cena']), 8)
        self.assertAlmostEqual(report['por_cena'][0]['musica_rel_voz_db'], -20, places=0)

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

    def test_audio_check_exige_vinheta_na_timeline_so_em_episodio_novo(self):
        from audio_check import audio_check
        from unittest.mock import patch
        result = self.make_audio_fixture()
        base = read_json(self.path / 'timeline.json')
        base['cues'][0].update(speech_end=87.2, t1=87.4)
        outro = {'enabled': True, 'duration': 3, 't0': 87, 'question': 'E você?'}
        casos = ((7, None, {}, None), (8, outro, {}, None), (8, None, {}, 'vinheta declarada'),
                 (8, dict(outro, enabled=False), {}, 'vinheta declarada'), (8, dict(outro, t0=80), {}, 'fim do vídeo'),
                 (8, dict(outro, question=''), {}, 'pergunta final'),
                 (8, outro, {'speech_end': 87.3}, 'fala termina'), (8, outro, {'t1': 87.6}, 'última legenda'))
        for revision, value, cue, error in casos:
            with self.subTest(revision=revision, error=error, outro=value), patch('tecnico.call', return_value=result), \
                    contextlib.redirect_stdout(io.StringIO()):
                self.p.manifest['pipeline_revision'] = revision
                data = dict(base, cues=[dict(base['cues'][0], **cue)], **({'outro': value} if value else {}))
                atomic_json(self.path / 'timeline.json', data)
                if error:
                    with self.assertRaisesRegex(ValueError, error):
                        audio_check(self.p)
                else:
                    audio_check(self.p)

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
        (root / 'config').mkdir(exist_ok=True); (root / 'episodios').mkdir()
        original = Path(__file__).resolve().parents[1]
        for name in ('canal.json', 'pipeline-template.json'):
            shutil.copyfile(original / 'canais/e_se/config' / name, root / 'config' / name)
        with contextlib.redirect_stdout(io.StringIO()):
            new_episode(root, 'novo')
        with self.assertRaisesRegex(ValueError, 'já existe'):
            new_episode(root, 'novo')
        self.assertTrue((root / 'episodios/novo/episode.json').is_file())


class MomentosCatalogTests(unittest.TestCase):
    def setUp(self):
        from catalogo import MOMENTOS_COLUMNS
        self.tmp = tempfile.TemporaryDirectory(prefix='ese-momentos-tests-')
        self.root = Path(self.tmp.name)
        for name in ('config', 'episodios', 'tools', 'library'):
            (self.root / name).mkdir()
        atomic_json(self.root / 'config/ambiente.local.json', {
            'lemo_root': str(self.root / 'library'), 'python': sys.executable})
        original = Path(__file__).resolve().parents[1]
        for name in ('canal.json', 'pipeline-template.json'):
            shutil.copyfile(original / 'canais/e_se/config' / name, self.root / 'config' / name)
        self.columns = MOMENTOS_COLUMNS
        self.row = dict(zip(MOMENTOS_COLUMNS, ('MH-001', 'E se um marco mudasse a história?',
            'Evento histórico de teste', 'https://example.org/fonte', 'PENDENTE', '—', '—', '—', '—')))
        self.write_catalog()

    def tearDown(self):
        self.tmp.cleanup()

    def write_catalog(self):
        header = '| ' + ' | '.join(self.columns) + ' |\n'
        row = '| ' + ' | '.join(self.row[c] for c in self.columns) + ' |\n'
        (self.root / 'MOMENTOS-HISTORICOS.md').write_text(
            '# Série\n\n## Diretrizes permanentes da série\n\n- Fotografias reais identificadas.\n\n'
            '## Catálogo inicial aprovado\n\n' + header + row +
            '\n## Outra categoria\n\nNota editorial preservada.\n', encoding='utf-8')

    def rows(self):
        from catalogo import momentos_read
        return momentos_read(self.root)[1]

    def cli(self, *args):
        from unittest.mock import patch
        from pipeline import main
        with patch.object(sys, 'argv', ['pipeline.py', '--root', str(self.root), *args]), \
                contextlib.redirect_stdout(io.StringIO()):
            return main()

    def make_delivered_fixture(self):
        """Mídia sintética: teste de estados/hashes, sem render ou aprovação de produção."""
        ep = self.root / 'episodios/teste'
        ep.mkdir()
        (ep / 'validation').mkdir()
        (ep / 'input.txt').write_text('initial')
        (ep / 'fixture.py').write_text(
            'from pathlib import Path\nimport sys,json,hashlib\n'
            'if sys.argv[1]=="master": Path("teste.mp4").write_bytes(b"synthetic-video")\n'
            'else: Path("validation/extra-checks.json").write_text(json.dumps('
            '{"mp4_sha256":hashlib.sha256(Path("teste.mp4").read_bytes()).hexdigest()}))\n')
        (ep / 'validation/final-review.md').write_text('Synthetic final review')
        scope = {'params': [], 'env': [], 'manifest': []}
        steps = [
            {'id': 'master', 'inputs': ['input.txt', 'fixture.py'], 'outputs': ['teste.mp4'],
             'command': ['{python}', 'fixture.py', 'master'], 'cache': scope},
            {'id': 'validate', 'deps': ['master'], 'inputs': ['teste.mp4', 'fixture.py'],
             'outputs': ['validation/extra-checks.json'],
             'command': ['{python}', 'fixture.py', 'validate'], 'cache': scope},
            {'id': 'deliver', 'kind': 'review', 'deps': ['validate'],
             'inputs': ['teste.mp4', 'validation/extra-checks.json'],
             'outputs': ['validation/final-review.md'], 'cache': scope}]
        atomic_json(ep / 'episode.json', {'schema_version': 1, 'title': self.row['Título'],
            'params': {}, 'serie': {'id': 'momentos-historicos', 'episodio': 'MH-001'}, 'steps': steps})
        self.cli('run', 'teste', 'validate')
        return ep

    def test_status_is_read_only_and_categories_are_not_episodes(self):
        from catalogo import momentos_summary
        path = self.root / 'MOMENTOS-HISTORICOS.md'
        before = path.read_bytes()
        self.assertEqual(self.cli('momentos', 'status'), 0)
        self.assertEqual(path.read_bytes(), before)
        self.assertEqual(momentos_summary(self.rows())['proximo']['ID'], 'MH-001')
        self.assertEqual(len(self.rows()), 1)

    def test_new_links_once_and_records_brief_without_running(self):
        self.cli('new', 'marco', '--momentos', 'MH-001')
        ep = self.root / 'episodios/marco'
        manifest = read_json(ep / 'episode.json')
        self.assertEqual(manifest['serie']['episodio'], 'MH-001')
        self.assertEqual(manifest['perfil'], 'short-vertical')
        self.assertEqual(manifest['params']['duration_range'], [90, 180])
        self.assertFalse(read_json(ep / 'production-state.json')['steps'])
        self.assertIn('Evento histórico de teste', (ep / 'DECISOES.md').read_text(encoding='utf-8'))
        self.assertIn('Fotografias reais identificadas.', (ep / 'DECISOES.md').read_text(encoding='utf-8'))
        self.assertEqual(self.rows()[0]['Status'], 'EM PRODUÇÃO')
        with self.assertRaisesRegex(ValueError, 'já vinculada'):
            self.cli('new', 'duplicado', '--momentos', 'MH-001')
        self.assertFalse((self.root / 'episodios/duplicado').exists())

    def test_wrong_profile_rejected_before_creating_folder(self):
        with self.assertRaisesRegex(ValueError, 'short-vertical'):
            self.cli('new', 'errado', '--momentos', 'MH-001', '--perfil', 'horizontal')
        self.assertFalse((self.root / 'episodios/errado').exists())

    def test_validate_alone_is_not_produced_deliver_updates_automatically(self):
        ep = self.make_delivered_fixture()
        self.assertEqual(self.rows()[0]['Status'], 'EM PRODUÇÃO')
        self.cli('approve', 'teste', 'deliver', '--note', 'Synthetic review for tests only')
        row = self.rows()[0]
        self.assertEqual(row['Status'], 'PRODUZIDO')
        self.assertEqual(row['Vídeo'], 'episodios/teste/teste.mp4')
        self.assertEqual(self.cli('momentos', 'check'), 0)
        before = (self.root / 'MOMENTOS-HISTORICOS.md').read_bytes()
        self.cli('momentos', 'sync')
        self.assertEqual((self.root / 'MOMENTOS-HISTORICOS.md').read_bytes(), before)
        self.assertIn('Evento histórico de teste', before.decode('utf-8'))
        self.assertIn('Nota editorial preservada.', before.decode('utf-8'))
        (ep / 'teste.mp4').write_bytes(b'tampered')
        with self.assertRaisesRegex(ValueError, 'Evidência de conclusão inválida'):
            self.cli('momentos', 'check')
        self.cli('momentos', 'sync')
        self.assertEqual(self.rows()[0]['Status'], 'EM PRODUÇÃO')

    def test_mudanca_de_ferramenta_nao_desfaz_entrega_registrada(self):
        ep = self.make_delivered_fixture()
        self.cli('approve', 'teste', 'deliver', '--note', 'Synthetic review for tests only')
        self.assertTrue(self.rows()[0]['Evidência'].startswith('pipeline:'))
        with (ep / 'fixture.py').open('a') as out:
            out.write('# ferramenta alterada depois da entrega\n')
        self.assertEqual(self.cli('momentos', 'check'), 0)
        self.cli('momentos', 'sync')
        self.assertEqual(self.rows()[0]['Status'], 'PRODUZIDO')
        (ep / 'validation/final-review.md').write_text('changed review')
        self.cli('momentos', 'sync')
        self.assertEqual(self.rows()[0]['Status'], 'EM PRODUÇÃO')

    def test_stale_input_is_not_first_completion_historical_import_keeps_prior_delivery(self):
        ep = self.make_delivered_fixture()
        # Aprovação sem sincronizar: o primeiro registro da entrega exige checkpoints atuais.
        from pipeline import Pipeline
        Pipeline(self.root, 'teste').approve('deliver', 'Synthetic review for tests only')
        (ep / 'input.txt').write_text('changed after delivery')
        self.cli('momentos', 'sync')
        self.assertEqual(self.rows()[0]['Status'], 'EM PRODUÇÃO')
        self.cli('momentos', 'sync', '--importar-historico')
        self.assertEqual(self.rows()[0]['Status'], 'PRODUZIDO')
        self.assertTrue(self.rows()[0]['Evidência'].startswith('histórico:'))
        self.cli('momentos', 'sync')
        self.assertEqual(self.rows()[0]['Status'], 'PRODUZIDO')
        (ep / 'validation/final-review.md').write_text('changed review')
        self.cli('momentos', 'sync')
        self.assertEqual(self.rows()[0]['Status'], 'EM PRODUÇÃO')

    def test_publication_requires_explicit_valid_url_and_completed_delivery(self):
        self.make_delivered_fixture()
        self.cli('approve', 'teste', 'deliver', '--note', 'Synthetic review for tests only')
        self.row = self.rows()[0]
        self.row['Publicação'] = 'not-a-url'
        self.write_catalog()
        with self.assertRaisesRegex(ValueError, 'URL de publicação inválida'):
            self.cli('momentos', 'sync')
        self.row['Publicação'] = 'https://www.youtube.com/watch?v=fixture'
        self.write_catalog()
        self.cli('momentos', 'sync')
        self.assertEqual(self.rows()[0]['Status'], 'PUBLICADO')

    def test_duplicate_manifest_for_same_entry_fails_without_changing_catalog(self):
        self.make_delivered_fixture()
        other = self.root / 'episodios/duplicado'
        other.mkdir()
        atomic_json(other / 'episode.json', {'serie': {'id': 'momentos-historicos', 'episodio': 'MH-001'}})
        before = (self.root / 'MOMENTOS-HISTORICOS.md').read_bytes()
        with self.assertRaisesRegex(ValueError, 'Dois manifestos'):
            self.cli('momentos', 'sync')
        self.assertEqual((self.root / 'MOMENTOS-HISTORICOS.md').read_bytes(), before)

    def test_check_rejects_missing_manifest_and_unknown_series_id(self):
        self.row['Manifesto'] = 'episodios/ausente/episode.json'
        self.write_catalog()
        with self.assertRaisesRegex(ValueError, 'Manifesto.*ausente'):
            self.cli('momentos', 'check')
        self.row['Manifesto'] = '—'
        self.write_catalog()
        ep = self.root / 'episodios/entrada'
        ep.mkdir()
        atomic_json(ep / 'episode.json', {'serie': {'id': 'momentos-historicos', 'episodio': 'MH-999'}})
        with self.assertRaisesRegex(ValueError, 'ID.*desconhecido'):
            self.cli('momentos', 'check')

    def test_a_confirmar_blocks_new_without_writing_episode(self):
        self.row['Status'] = 'A CONFIRMAR'
        self.write_catalog()
        with self.assertRaisesRegex(ValueError, 'a conciliar'):
            self.cli('new', 'novo', '--momentos', 'MH-001')
        self.assertFalse((self.root / 'episodios/novo').exists())

    def test_existing_title_blocks_duplicate_without_series_metadata(self):
        ep = self.root / 'episodios/antigo'
        ep.mkdir()
        atomic_json(ep / 'episode.json', {'title': self.row['Título']})
        with self.assertRaisesRegex(ValueError, 'Título já existe'):
            self.cli('new', 'novo', '--momentos', 'MH-001')
        self.assertFalse((self.root / 'episodios/novo').exists())

    def test_catalog_links_old_episode_without_editing_its_manifest(self):
        ep = self.make_delivered_fixture()
        self.cli('approve', 'teste', 'deliver', '--note', 'Synthetic review for tests only')
        manifest = read_json(ep / 'episode.json')
        manifest.pop('serie')
        atomic_json(ep / 'episode.json', manifest)
        before = (ep / 'episode.json').read_bytes()
        self.cli('momentos', 'sync', '--importar-historico')
        self.assertEqual((ep / 'episode.json').read_bytes(), before)
        self.assertEqual(self.rows()[0]['Status'], 'PRODUZIDO')
        # A sincronização automática também reconhece o vínculo na tabela.
        (ep / 'validation/final-review.md').write_text('changed review')
        self.cli('run', 'teste', 'master')
        self.assertEqual(self.rows()[0]['Status'], 'EM PRODUÇÃO')

    def test_malformed_id_and_external_path_are_rejected(self):
        for key, value in (('ID', 'MH-X'), ('Manifesto', '../outside.json')):
            original = self.row[key]
            self.row[key] = value
            self.write_catalog()
            with self.assertRaises(ValueError):
                self.cli('momentos', 'check')
            self.row[key] = original

    def test_unlinked_episode_does_not_sync_or_depend_on_catalog(self):
        ep = self.make_delivered_fixture()
        manifest = read_json(ep / 'episode.json')
        manifest.pop('serie')
        atomic_json(ep / 'episode.json', manifest)
        catalog = self.root / 'MOMENTOS-HISTORICOS.md'
        catalog.write_text('not a valid catalog', encoding='utf-8')
        self.cli('run', 'teste', 'master')
        self.assertEqual(catalog.read_text(encoding='utf-8'), 'not a valid catalog')


if __name__ == '__main__':
    unittest.main()

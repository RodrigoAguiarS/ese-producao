"""Pontuação pt-BR, evidências editoriais, cache e bloqueio pré-TTS. Só fixtures temporárias."""
import contextlib
import copy
import io
import os
from pathlib import Path
import shutil
import sys
import tempfile
import unittest
from unittest.mock import patch

ORIGINAL = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ORIGINAL / 'tools'))
from cache import atomic_json, digest_file, read_json
import hookscore_pt as scoring
from pipeline import Pipeline, StepFailed, new_episode
import yt_script as script
import voz

SKILLS = scoring.skills_root()


@unittest.skipUnless((SKILLS / 'yt-script/hookscore.py').is_file(), 'yt-script não instalada')
class ScriptTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(prefix='ese-yt-script-test-')
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        self.episode = self.root / 'episodios/teste'
        self.episode.mkdir(parents=True)
        self.base = self.root / 'skills'
        (self.base / 'yt-script').mkdir(parents=True)
        for name in ('SKILL.md', 'hookscore.py', 'hooks.json'):
            shutil.copyfile(SKILLS / 'yt-script' / name, self.base / 'yt-script' / name)
        self.env = patch.dict(os.environ, {'YT_SKILLS_DIR': str(self.base)})
        self.env.start(); self.addCleanup(self.env.stop)
        (self.root / 'config').mkdir()
        for name in ('voice.md', 'yt-script.json', 'canal.json', 'pipeline-template.json'):
            shutil.copyfile(ORIGINAL / 'canais/e_se/config' / name, self.root / 'config' / name)
        (self.root / 'tools').mkdir()
        for name in ('yt_script.py', 'hookscore_pt.py', 'cache.py', 'ambiente.py', 'canais.py'):
            shutil.copyfile(ORIGINAL / 'tools' / name, self.root / 'tools' / name)
        shutil.copyfile(ORIGINAL / 'canais/e_se/tools/cta.py', self.root / 'tools/cta.py')
        atomic_json(self.root / 'config/ambiente.local.json', {'lemo_root': str(self.root / 'library'), 'python': sys.executable})
        self.cfg = read_json(self.root / 'config/yt-script.json')
        self.title = 'E se 33 mineiros ficassem presos?'
        texts = ['Como retirar todos, a 700 metros de profundidade?',
                 'O resgate começa sem saber se ainda há sobreviventes.',
                 'No Chile, uma cápsula precisa atravessar 700 metros de rocha.',
                 'Trinta e três homens esperam enquanto as perfurações avançam.',
                 'Uma cápsula estreita separa os mineiros da superfície.']
        self.hooks = [{'id': chr(65 + n), 'text': text, 'formula': 'the-question',
                       'on_screen': '[ON SCREEN: Mostrar 33 luzes no fundo da mina e a cápsula descendo.]',
                       'reason': 'A pergunta apresenta uma dificuldade concreta de resgate.'} for n, text in enumerate(texts)]
        self.manifest = {'schema_version': 1, 'pipeline_revision': 9, 'title': self.title, 'perfil': 'short-vertical',
                         'style': 'hd-2d', 'params': {'voice_provider': 'edge'}, 'steps': []}
        atomic_json(self.episode / 'episode.json', self.manifest)
        (self.episode / 'FACTS.md').write_text('# Fatos sintéticos para teste de estrutura.\n', encoding='utf-8')
        (self.episode / 'TREATMENT.md').write_text('# Tratamento sintético, sem produção.\n', encoding='utf-8')
        self.select(scoring.score_hooks(self.title, self.hooks, self.cfg)['top_two'][0])

    def select(self, selected):
        hook = next(h for h in self.hooks if h['id'] == selected)
        self.lines = [{'id': f'F{n}', 'text': text} for n, text in enumerate([
            self.title, hook['text'], 'Chile, 2010. As equipes iniciam a perfuração.',
            'Uma sonda encontra os mineiros e confirma que estão vivos.',
            'A cápsula retira os 33 mineiros, um por vez.',
            'Que decisão parece mais importante naquele resgate?', self.cfg['closing_invite']], 1)]
        self.plan = script.blank_plan()
        self.plan.update(hooks=copy.deepcopy(self.hooks), selected_hook=selected,
                         selection_reason='A abertura combina a dificuldade do resgate com sua solução visual.',
                         opening_line_ids=['F1', 'F2'], facts_review='Afirmações sintéticas para teste; avaliação real usa as fontes de FACTS.md.')
        self.plan['opening_review'] = {key: {'line_ids': ['F2'], 'note': note} for key, note in {
            'confirms_title': 'A continuação desenvolve o resgate prometido no título.',
            'opens_question': 'A dificuldade da retirada mantém aberta a pergunta inicial.',
            'proves_payoff': 'A imagem da cápsula indica a existência de uma solução concreta.'}.items()}
        self.plan['payoff_review'] = {'line_ids': ['F5'], 'note': 'A retirada de todos entrega a resposta sobre o resgate.'}
        self.plan['beats'] = [{'phase': phase, 'line_ids': ids, 'on_screen': hook['on_screen'],
                               'purpose': 'Uma unidade concreta para avançar a história.'}
                              for phase, ids in [('hook', ['F1', 'F2']), ('turn', ['F3']), ('body', ['F4']),
                                                 ('payoff', ['F5']), ('close', ['F6', 'F7'])]]
        self.save()

    def save(self):
        atomic_json(self.episode / script.PLAN, self.plan)
        atomic_json(self.episode / 'lines.json', self.lines)

    def test_cta_rule_comes_from_the_channel_folder(self):
        engine = (ORIGINAL / 'tools/yt_script.py').read_text(encoding='utf-8')
        for word in ('closing_invite', 'require_final_question', 'inscreva'):
            self.assertNotIn(word, engine)
        def failures():
            self.save()
            return [c['name'] for c in script.build_report(self.root, self.episode)['checks'] if not c['ok']]
        self.assertEqual(failures(), [])
        self.lines[-1]['text'] = 'Outro convite qualquer.'
        self.assertIn('pergunta final e convite oficial', failures())
        # Outro canal, outra regra: o motor só repassa o que o arquivo do canal devolver.
        (self.root / 'tools/cta.py').write_text(
            "def checks(lines, plan, cfg):\n    return [('regra deste canal', True, 'ok')]\n", encoding='utf-8')
        self.assertEqual(failures(), [])
        (self.root / 'tools/cta.py').unlink()
        self.save()
        with self.assertRaisesRegex(ValueError, 'tools/cta.py'):
            script.build_report(self.root, self.episode)

    def test_unicode_and_actual_original_score_execution_without_skill_writes(self):
        before = {p: digest_file(p) for p in (self.base / 'yt-script').iterdir()}
        engine, _, _ = scoring.load_engine(self.base)
        original = engine['score']
        with patch.object(scoring, 'load_engine', return_value=(engine, {f['id']: f for f in engine['FORMULAS']}, {})), \
             patch.dict(engine, {'score': unittest.mock.Mock(wraps=original)}):
            report = scoring.score_hooks(self.title, self.hooks, self.cfg)
            self.assertEqual(engine['score'].call_count, 5)
        self.assertEqual(scoring.words('Você vê São José?'), ['Você', 'vê', 'São', 'José'])
        self.assertEqual(report['language'], 'pt-BR')
        for h in report['hooks']:
            values = list(h['properties'].values())
            self.assertEqual(h['score'], round(.6 * sum(values) / len(values) + .4 * min(values)))
        self.assertEqual(before, {p: digest_file(p) for p in (self.base / 'yt-script').iterdir()})

    def test_does_not_reward_you_or_death_and_penalizes_vague_hype(self):
        base = self.hooks[0]
        def score(text):
            return scoring.score_hooks(self.title, [dict(base, text=text)], self.cfg)['hooks'][0]
        plain = score('Como retirar os mineiros a 700 metros?')
        address = score('Como você pode retirar os mineiros a 700 metros?')
        self.assertNotIn('ADDRESS', plain['properties'])
        self.assertEqual(plain['properties']['CURIOSIDADE'], address['properties']['CURIOSIDADE'])
        sensational = score('Inacreditável! Como retirar os mineiros a 700 metros?')
        self.assertLess(sensational['properties']['CLAREZA_TEMPO'], plain['properties']['CLAREZA_TEMPO'])

    def test_all_five_scored_full_script_and_reports_are_current(self):
        report = script.execute(self.root, self.episode)
        self.assertTrue(report['ok'], [c for c in report['checks'] if not c['ok']])
        self.assertEqual(len(report['scores']['hooks']), 5)
        self.assertEqual(len(report['scores']['top_two']), 2)
        script.assert_current(self.root, self.episode)
        rendered = (self.episode / script.MARKDOWN).read_text(encoding='utf-8')
        self.assertIn('[ON SCREEN:', rendered)
        self.assertIn('Dois melhores', rendered)

    def test_sources_lines_and_report_tampering_require_new_execution(self):
        for target in ('lines.json', 'FACTS.md', 'TREATMENT.md'):
            with self.subTest(target=target):
                script.execute(self.root, self.episode)
                path = self.episode / target
                original = path.read_bytes()
                path.write_bytes(original + b'\n')
                with self.assertRaisesRegex(ValueError, 'desatualizado'):
                    script.assert_current(self.root, self.episode)
                path.write_bytes(original)
        script.execute(self.root, self.episode)
        report = read_json(self.episode / script.REPORT)
        report['scores']['hooks'][0]['score'] = 100
        atomic_json(self.episode / script.REPORT, report)
        with self.assertRaises(ValueError):
            script.assert_current(self.root, self.episode)

    def test_incomplete_method_and_identity_changes_are_blocked(self):
        scenarios = [('five', lambda: self.plan['hooks'].pop()),
                     ('visual', lambda: self.plan['beats'][2].update(on_screen='Sem indicação')),
                     ('coverage', lambda: self.plan['beats'][2].update(line_ids=['F3'])),
                     ('close', lambda: self.lines[-1].update(text='Curta e compartilhe!')),
                     ('opening', lambda: self.lines[1].update(text='Uma abertura diferente.')),
                     ('phases', lambda: self.plan['beats'][1].update(phase='body')),
                     ('review', lambda: self.plan['opening_review']['opens_question'].update(note='PENDENTE'))]
        for name, mutate in scenarios:
            with self.subTest(name=name):
                saved_plan, saved_lines = copy.deepcopy(self.plan), copy.deepcopy(self.lines)
                mutate(); self.save()
                report = script.execute(self.root, self.episode)
                self.assertFalse(report['ok'])
                self.plan, self.lines = saved_plan, saved_lines
                self.save()

    def test_human_exception_is_bound_to_content_and_method(self):
        ranked = scoring.score_hooks(self.title, self.hooks, self.cfg)['hooks']
        self.select(ranked[-1]['id'])
        self.assertFalse(script.execute(self.root, self.episode)['ok'])
        script.approve_choice(self.root, self.episode, 'Usuário escolheu esta abertura pelo acervo histórico disponível.')
        self.assertTrue(script.execute(self.root, self.episode)['ok'])
        self.lines[3]['text'] += ' Mais um detalhe.'
        atomic_json(self.episode / 'lines.json', self.lines)
        self.assertFalse(script.build_report(self.root, self.episode)['ok'])

    def test_pipeline_blocks_voice_then_cache_invalidates_on_script_change(self):
        step = copy.deepcopy(read_json(self.root / 'config/pipeline-template.json')['steps'][0])
        self.manifest['steps'] = [step,
            {'id': 'direction', 'kind': 'review', 'deps': ['script-check'],
             'inputs': ['TREATMENT.md', script.REPORT, script.MARKDOWN], 'outputs': ['TREATMENT.md'],
             'review': {'checks': ['yt-script']}, 'cache': {}},
            {'id': 'voice', 'deps': ['direction'], 'inputs': ['lines.json'], 'outputs': ['voice-marker.txt'],
             'command': ['{python}', '-c', 'from pathlib import Path;Path("voice-marker.txt").write_text("fixture")'], 'cache': {}}]
        atomic_json(self.episode / 'episode.json', self.manifest)
        self.plan['beats'][0]['on_screen'] = 'ausente'; self.save()
        with contextlib.redirect_stdout(io.StringIO()):
            with self.assertRaises(StepFailed):
                Pipeline(self.root, 'teste').run('voice')
        self.assertFalse((self.episode / 'voice-marker.txt').exists())
        self.plan['beats'][0]['on_screen'] = self.hooks[0]['on_screen']; self.save()
        with contextlib.redirect_stdout(io.StringIO()):
            p = Pipeline(self.root, 'teste'); p.run('script-check')
            p.approve('direction', 'Estrutura editorial sintética conferida para este teste.')
            p.run('voice')
        self.lines[3]['text'] += ' Alteração.'; self.save()
        self.assertEqual(Pipeline(self.root, 'teste').inspect('voice')['status'], 'blocked')
        with patch.object(voz.subprocess, 'run') as tts:
            with self.assertRaisesRegex(ValueError, 'desatualizado'):
                voz.generate(self.root, self.episode)
            tts.assert_not_called()

    def test_legacy_requires_no_retroactive_files_and_new_episode_has_plan(self):
        script.assert_current(self.root, self.episode, {'pipeline_revision': 8})
        with contextlib.redirect_stdout(io.StringIO()):
            new_episode(self.root, 'novo')
        new = self.root / 'episodios/novo'
        self.assertEqual(read_json(new / 'episode.json')['pipeline_revision'], 9)
        self.assertEqual(len(read_json(new / script.PLAN)['hooks']), 5)
        self.assertFalse((new / script.REPORT).exists())


if __name__ == '__main__':
    unittest.main()

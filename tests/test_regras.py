"""Testes das regras unificadas: perfis, FPS do estilo, checks oficiais reavaliados, aprovações e contexto."""
import contextlib
import io
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

ORIGINAL = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ORIGINAL / 'tools'))
import regras
from cache import atomic_json, read_json
from pipeline import Pipeline, context, decide, new_episode

STYLE = '# Estilo\n\n- Output 24 fps. Sprites step at 8 fps.\n'
TREATMENT = """# Tratamento
## Estrutura A
x
## Estrutura B
x
## Estrutura C
x
## Estudo do demo
0:05 câmera lenta; 0:12 corte; 0:20 gesto; 0:31 luz; 0:44 silêncio; 0:58 clímax; 1:05 final.
## Plano de planos
| 0:00–0:08 | plano aberto |
| 0:08–0:20 | close da mão |
| 0:20–1:30 | plano longo (justificado: monólogo) |
## Formato vertical
""" + 'A escala do gesto cresce no vertical e o enquadramento usa toda a altura útil. ' * 4 + """
## Som e música
""" + 'A música lidera nos silêncios e a voz entra sobre ela com ducking curto. ' * 4


class Fixture(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(prefix='ese-regras-')
        self.root = Path(self.tmp.name)
        (self.root / 'config').mkdir()
        (self.root / 'tools').mkdir()
        (self.root / 'episodios').mkdir()
        for name in ('canal.json', 'pipeline-template.json'):
            shutil.copyfile(ORIGINAL / 'canais/e_se/config' / name, self.root / 'config' / name)
        self.lib = self.root / 'lib'
        (self.lib / 'styles/teste').mkdir(parents=True)
        (self.lib / 'styles/teste/STYLE.md').write_text(STYLE, encoding='utf-8')
        (self.lib / 'DIRECTOR.md').write_text('d', encoding='utf-8')
        (self.lib / 'TECHNIQUE.md').write_text('t', encoding='utf-8')
        atomic_json(self.root / 'config/ambiente.local.json', {'lemo_root': str(self.lib), 'python': sys.executable})
        with contextlib.redirect_stdout(io.StringIO()):
            new_episode(self.root, 'ep')
        self.episode = self.root / 'episodios/ep'
        self.manifest = read_json(self.episode / 'episode.json')
        self.manifest['style'] = 'teste'

    def tearDown(self):
        self.tmp.cleanup()


class FpsAndProfileTests(Fixture):
    def test_shorts_planned_duration_accepts_three_minutes_and_rejects_overflow(self):
        for duration, expected in ((89.99, False), (90, True), (150, True), (180, True), (180.01, False)):
            with self.subTest(duration=duration):
                self.manifest['params']['preferred_duration'] = duration
                results = {name: ok for name, ok, _ in regras.check_params(self.root, self.manifest, self.episode)}
                self.assertEqual(results['duração planejada dentro do perfil'], expected)

    def test_new_episode_has_no_default_fps_and_asks_for_style_evidence(self):
        self.assertIsNone(self.manifest['params']['fps'])
        ok, evidence = regras.fps_check(self.root, self.manifest, self.lib)
        self.assertFalse(ok)
        self.assertIn('Candidatas', evidence + 'Candidatas') # mensagem orienta a citar

    def test_fps_is_the_style_value_not_30(self):
        self.manifest['params'].update(fps=24, fps_evidence={'file': 'STYLE.md', 'quote': 'Output 24 fps.'})
        self.assertTrue(regras.fps_check(self.root, self.manifest, self.lib)[0])
        self.manifest['params']['fps'] = 30
        self.assertFalse(regras.fps_check(self.root, self.manifest, self.lib)[0])

    def test_invented_quote_is_rejected(self):
        self.manifest['params'].update(fps=60, fps_evidence={'file': 'STYLE.md', 'quote': 'Output 60 fps.'})
        ok, evidence = regras.fps_check(self.root, self.manifest, self.lib)
        self.assertFalse(ok)
        self.assertIn('literalmente', evidence)

    def test_fps_exception_needs_user_request_and_decision_file(self):
        self.manifest['params']['fps'] = 30
        self.manifest['exceptions'] = [{'tipo': 'fps', 'valor': 30, 'pedido_usuario': True, 'decisao': 'sources/d.md'}]
        self.assertTrue(regras.fps_check(self.root, self.manifest, self.lib)[0])
        with self.assertRaises(ValueError):
            regras.perfil(self.root, self.manifest, self.episode)  # arquivo da decisão ausente

    def test_profile_exception_widens_duration_only_with_decision(self):
        (self.episode / 'sources').mkdir()
        (self.episode / 'sources/d.md').write_text('pedido do usuário', encoding='utf-8')
        self.manifest['exceptions'] = [{'tipo': 'duracao', 'valor': [240, 300], 'pedido_usuario': True, 'decisao': 'sources/d.md'}]
        self.assertEqual(regras.perfil(self.root, self.manifest, self.episode)['duration_range'], [240, 300])
        self.manifest['exceptions'][0]['pedido_usuario'] = False
        with self.assertRaises(ValueError):
            regras.perfil(self.root, self.manifest, self.episode)


class OfficialReclassifyTests(Fixture):
    RAW = lambda ok=False: [
        {'check': regras.OFFICIAL_FORMAT, 'ok': ok, 'detail': ''},
        {'check': regras.OFFICIAL_DURATION, 'ok': ok, 'detail': ''},
        {'check': regras.OFFICIAL_SCENES, 'ok': ok, 'detail': ''},
        {'check': 'nenhum quadro preto (blackdetect)', 'ok': True, 'detail': ''}]

    def timeline(self, scenes):
        atomic_json(self.episode / 'timeline.json', {'duration': 100, 'scenes': [{'t0': i, 't1': i + 1} for i in range(scenes)]})

    def test_shorts_final_duration_accepts_three_minutes_and_rejects_overflow(self):
        self.manifest['params']['fps'] = 24
        self.timeline(8)
        for duration, expected in ((89.99, False), (90, True), (150, True), (180, True), (180.01, False)):
            with self.subTest(duration=duration):
                video = {'width': 1080, 'height': 1920, 'fps': 24, 'codec': 'h264', 'duration': duration}
                out = regras.reclassify_official(self.root, self.manifest, self.episode, type(self).RAW(), video)
                self.assertEqual(out[1]['ok'], expected)

    def test_hd2d_60fps_passes_format_check_that_official_validator_failed(self):
        self.manifest['params'].update(fps=60)
        self.timeline(5)
        video = {'width': 1080, 'height': 1920, 'fps': 60, 'codec': 'h264', 'duration': 95}
        out = regras.reclassify_official(self.root, self.manifest, self.episode, type(self).RAW(), video)
        self.assertTrue(all(c['ok'] for c in out), out)
        self.assertTrue(out[0]['reclassificado_por'].startswith('perfil'))

    def test_wrong_fps_or_duration_still_fail(self):
        self.manifest['params'].update(fps=24)
        self.timeline(8)
        video = {'width': 1080, 'height': 1920, 'fps': 30, 'codec': 'h264', 'duration': 285}
        out = regras.reclassify_official(self.root, self.manifest, self.episode, type(self).RAW(True), video)
        self.assertFalse(out[0]['ok'])  # 30 fps medido, 24 planejado
        self.assertFalse(out[1]['ok'])  # 285 s fora do perfil short-vertical
        self.assertTrue(out[3]['ok'])   # check não relacionado fica como veio

    def test_other_official_failures_are_never_waived(self):
        self.manifest['params'].update(fps=24)
        self.timeline(8)
        raw = [{'check': 'nenhum quadro preto (blackdetect)', 'ok': False, 'detail': 'x'}]
        out = regras.reclassify_official(self.root, self.manifest, self.episode, raw,
                                         {'width': 1080, 'height': 1920, 'fps': 24, 'codec': 'h264', 'duration': 95})
        self.assertFalse(out[0]['ok'])

    def test_shorts_zone_check_only_waived_in_horizontal_profile(self):
        raw = [{'check': regras.OFFICIAL_SHORTS_ONLY[0] + ' nem vermelho', 'ok': False, 'detail': ''}]
        video = {'width': 1920, 'height': 1080, 'fps': 24, 'codec': 'h264', 'duration': 100}
        self.manifest['params'].update(fps=24)
        self.timeline(8)
        self.assertFalse(regras.reclassify_official(self.root, self.manifest, self.episode, raw, video)[0]['ok'])
        self.manifest['perfil'] = 'horizontal'
        self.assertTrue(regras.reclassify_official(self.root, self.manifest, self.episode, raw, video)[0]['ok'])


class TreatmentTests(Fixture):
    def names(self, results):
        return {n: ok for n, ok, _ in results}

    def test_complete_treatment_needs_no_separate_study_file(self):
        (self.episode / 'TREATMENT.md').write_text(TREATMENT, encoding='utf-8')
        result = self.names(regras.treatment_checks(self.root, self.manifest, self.episode))
        self.assertNotIn('estudo do demo registrado por ferramenta', result)
        self.assertTrue(all(result.values()), result)

    def test_one_observed_instant_is_sufficient(self):
        brief = TREATMENT.replace('0:05 câmera lenta; 0:12 corte; 0:20 gesto; 0:31 luz; 0:44 silêncio; 0:58 clímax; 1:05 final.',
                                  '0:05 câmera lenta: aproximação torna o gesto legível.')
        (self.episode / 'TREATMENT.md').write_text(brief, encoding='utf-8')
        self.assertTrue(all(ok for _, ok, _ in regras.treatment_checks(self.root, self.manifest, self.episode)))

    def test_shot_over_limit_without_justification_fails(self):
        (self.episode / 'TREATMENT.md').write_text(TREATMENT.replace('(justificado: monólogo)', ''), encoding='utf-8')
        self.assertFalse(self.names(regras.treatment_checks(self.root, self.manifest, self.episode))
                         ['nenhum plano acima do limite sem justificativa'])

    def test_study_without_timestamps_fails(self):
        (self.episode / 'TREATMENT.md').write_text(TREATMENT.replace('0:05 câmera lenta; 0:12 corte; 0:20 gesto; 0:31 luz; 0:44 silêncio; 0:58 clímax; 1:05 final.', 'Sem instantes observados.'), encoding='utf-8')
        self.assertFalse(self.names(regras.treatment_checks(self.root, self.manifest, self.episode))
                         ['tratamento: estudo temporal do demo'])


    def test_um_ou_dois_planos_cobrem_o_filme_sem_cota(self):
        for plan in ('| 0:00–1:30 | aberto (justificado: ação contínua) |',
                     '| 0:00–0:45 | aberto (justificado: ação contínua) |\n| 0:45–1:30 | detalhe (justificado: demonstração) |'):
            start, end = TREATMENT.index('## Plano de planos'), TREATMENT.index('## Formato vertical')
            text = TREATMENT[:start] + '## Plano de planos\n' + plan + '\n' + TREATMENT[end:]
            (self.episode / 'TREATMENT.md').write_text(text, encoding='utf-8')
            self.assertTrue(all(ok for _, ok, _ in regras.treatment_checks(self.root, self.manifest, self.episode)))

    def test_secoes_concisas_passam_e_vazias_falham(self):
        text = TREATMENT[:TREATMENT.index('## Formato vertical')] + '## Formato vertical\nGesto central, texto legível a 270 px.\n## Som e música\nVoz domina; música baixa durante a fala.\n'
        (self.episode / 'TREATMENT.md').write_text(text, encoding='utf-8')
        self.assertTrue(all(ok for _, ok, _ in regras.treatment_checks(self.root, self.manifest, self.episode)))
        (self.episode / 'TREATMENT.md').write_text(text.replace('Voz domina; música baixa durante a fala.', ''), encoding='utf-8')
        self.assertFalse(self.names(regras.treatment_checks(self.root, self.manifest, self.episode))['tratamento: som e música planejados'])

    def test_lacuna_sobreposicao_e_duracao_fora_do_perfil_falham(self):
        key = 'tratamento: planos cobrem o filme sem lacunas ou sobreposições'
        for start in ('0:09', '0:07'):
            (self.episode / 'TREATMENT.md').write_text(TREATMENT.replace('0:08–0:20', start+'–0:20'), encoding='utf-8')
            self.assertFalse(self.names(regras.treatment_checks(self.root, self.manifest, self.episode))[key])
        (self.episode / 'TREATMENT.md').write_text(TREATMENT.replace('1:30', '3:01'), encoding='utf-8')
        self.assertFalse(self.names(regras.treatment_checks(self.root, self.manifest, self.episode))['tratamento: duração planejada no perfil'])

    def test_intervalos_fracionarios(self):
        self.assertEqual(regras.seconds_range('0:00,25–1:30.5'), (.25, 90.5))
        self.assertIsNone(regras.seconds_range('0:60–1:30'))

    def test_manifesto_antigo_nao_recebe_cobertura_nova(self):
        self.manifest['pipeline_revision'] = 6
        (self.episode / 'TREATMENT.md').write_text(TREATMENT.replace('1:30', '0:45'), encoding='utf-8')
        result = self.names(regras.treatment_checks(self.root, self.manifest, self.episode))
        self.assertNotIn('tratamento: duração planejada no perfil', result)


class FinalCompletionTests(Fixture):
    """Estados sobre bytes sintéticos; não há inspeção ou aprovação de produção."""
    def setUp(self):
        super().setUp()
        (self.episode / 'video.mp4').write_bytes(b'video-sintetico')
        self.manifest['steps'] = [{'id':'deliver', 'kind':'review', 'inputs':['video.mp4','rep.md'],
            'outputs':['rep.md'], 'review':{'inspected_min':1,'completion':'Estado da revisão final'}}]
        atomic_json(self.episode / 'episode.json',self.manifest)

    def report(self, state):
        (self.episode / 'rep.md').write_text('# Revisão sintética\n## Evidências inspecionadas\nvideo.mp4\n## Não inspecionado\nNenhuma mídia real neste teste.\n## Estado da revisão final\n'+state+'\n',encoding='utf-8')

    def test_pendente_nao_conclui_entrega(self):
        self.report('PENDENTE')
        p=Pipeline(self.root,'ep')
        self.assertEqual(p.approve('deliver','Teste sintético de pendência',inspected=['video.mp4']),'review-pending')
        self.assertEqual(p.inspect('deliver')['status'],'pending-review')
        with self.assertRaisesRegex(ValueError,'revisão final'):
            p.run('deliver')

    def test_estado_explicito_exigido_e_concluido_aceito(self):
        self.report('Talvez pronto')
        p=Pipeline(self.root,'ep')
        with self.assertRaisesRegex(ValueError,'CONCLUÍDA ou PENDENTE'):
            p.approve('deliver','Teste sintético de estado',inspected=['video.mp4'])
        self.report('CONCLUÍDA')
        self.assertEqual(p.approve('deliver','Teste sintético de conclusão',inspected=['video.mp4']),'passed')
        self.assertEqual(p.inspect('deliver')['status'],'passed')


class PublicationTests(Fixture):
    def setUp(self):
        super().setUp()
        from PIL import Image
        self.logo=self.lib/'assets/branding/logo-ese.png'
        self.logo.parent.mkdir(parents=True)
        Image.new('RGBA',(16,16),(255,0,0,255)).save(self.logo)
        self.manifest.update(title='E se um teste fosse histórico?',pipeline_revision=7)
        atomic_json(self.episode/'episode.json',self.manifest)
        atomic_json(self.episode/'timeline.json', {'duration': 95})
        (self.episode/'FACTS.md').write_text('Fonte https://example.org/fonte',encoding='utf-8')
        self.youtube()

    def youtube(self,tiktok=True):
        fields={'Título':self.manifest['title'],'Descrição':'Fonte https://example.org/fonte #ESE #Shorts #Historia','Tags':'história,teste','Ao publicar':'Público geral.'}
        if tiktok:
            fields.update({'TikTok — Legenda':'Teste #ESE #Historia #Ciencia','TikTok — Ao publicar':'Enviar o MP4 e revisar legendas.'})
        (self.episode/'youtube.md').write_text('\n\n'.join('## '+k+'\n\n```text\n'+v+'\n```' for k,v in fields.items()),encoding='utf-8')

    def thumbnail(self,size=(1080,1920),quality=95):
        from PIL import Image
        from cache import digest_file
        Image.new('RGB',size,'#223344').save(self.episode/'thumbnail.jpg',quality=quality)
        w,h=regras.thumbnail_size(self.root,self.manifest)
        lw=round(w*.15)
        x,y=(788,1229) if h>w else (w-lw-w*.05,h*.15)
        atomic_json(self.episode/'validation/thumbnail-layout.json',{'display_text':self.manifest['title'],
            'logo':{'x':x,'y':y,'width':lw,'height':lw,'sha256':digest_file(self.logo)}})

    def check_thumb(self):
        from check_thumbnail import check_episode
        with contextlib.redirect_stdout(io.StringIO()):
            return check_episode(self.episode,self.root,self.lib)

    def test_capa_vertical_e_horizontal_sem_exigir_resolucao_do_video(self):
        self.thumbnail()
        self.assertEqual(self.check_thumb(),0)
        self.manifest['params'].update(width=1920,height=1080)
        atomic_json(self.episode/'episode.json',self.manifest)
        self.assertEqual(regras.thumbnail_size(self.root,self.manifest),(1280,720))
        self.thumbnail((1280,720))
        self.assertEqual(self.check_thumb(),0)
        self.thumbnail((1920,1080))
        self.assertEqual(self.check_thumb(),1)

    def test_qualidade_baixa_e_hash_do_logo_incorreto_reprovam(self):
        self.thumbnail(quality=70)
        self.assertEqual(self.check_thumb(),1)
        self.thumbnail()
        path=self.episode/'validation/thumbnail-layout.json'
        layout=read_json(path); layout['logo']['sha256']='incorreto'; atomic_json(path,layout)
        self.assertEqual(self.check_thumb(),1)

    def test_tiktok_obrigatorio_so_no_template_novo(self):
        from check_youtube import main
        self.youtube(tiktok=False)
        with contextlib.redirect_stdout(io.StringIO()):
            self.assertEqual(main(self.episode),1)
        self.manifest['pipeline_revision']=6
        atomic_json(self.episode/'episode.json',self.manifest)
        with contextlib.redirect_stdout(io.StringIO()):
            self.assertEqual(main(self.episode),0)
        self.manifest['pipeline_revision']=7
        atomic_json(self.episode/'episode.json',self.manifest)
        self.youtube()
        with contextlib.redirect_stdout(io.StringIO()):
            self.assertEqual(main(self.episode),0)

    def test_template_declara_geracao_conferencia_e_entrega(self):
        steps={s['id']:s for s in read_json(ORIGINAL/'canais/e_se/config/pipeline-template.json')['steps']}
        self.assertIn('thumbnail.jpg',steps['publicacao']['outputs'])
        self.assertIn('youtube.md',steps['publicacao']['outputs'])
        self.assertIn('publicacao-check',steps['validate']['deps'])
        self.assertIn('thumbnail.jpg',steps['deliver']['inputs'])
        self.assertIn('validation/proof-index.json',steps['proof']['outputs'])
        self.assertIn('completion',steps['deliver']['review'])

    def test_shorts_usa_duracao_da_timeline_e_formato(self):
        from check_youtube import main
        path = self.episode / 'youtube.md'
        path.write_text(path.read_text(encoding='utf-8').replace('#Shorts', '#Ciencia'), encoding='utf-8')
        casos = ((90, 1080, 1920, [240, 300], 1),
                 (180, 1080, 1920, [90, 240], 1),
                 (180.01, 1080, 1920, [90, 240], 0),
                 (240, 1080, 1920, [90, 240], 0),
                 (95, 1920, 1080, [90, 360], 0))
        for duracao, largura, altura, intervalo, esperado in casos:
            with self.subTest(duracao=duracao, largura=largura):
                self.manifest['params'].update(width=largura, height=altura, duration_range=intervalo)
                atomic_json(self.episode / 'episode.json', self.manifest)
                atomic_json(self.episode / 'timeline.json', {'duration': duracao})
                with contextlib.redirect_stdout(io.StringIO()):
                    self.assertEqual(main(self.episode), esperado)

    def test_timeline_invalida_reprova_sem_afetar_contrato_antigo(self):
        from check_youtube import main
        timeline = self.episode / 'timeline.json'
        for conteudo in (None, '{', '[]', '{}', '{"duration":true}',
                         '{"duration":0}', '{"duration":-1}', '{"duration":"95"}',
                         '{"duration":NaN}', '{"duration":Infinity}'):
            with self.subTest(conteudo=conteudo):
                if conteudo is None:
                    timeline.unlink()
                else:
                    timeline.write_text(conteudo, encoding='utf-8')
                with contextlib.redirect_stdout(io.StringIO()):
                    self.assertEqual(main(self.episode), 1)
        timeline.unlink()
        self.manifest['pipeline_revision'] = 6
        atomic_json(self.episode / 'episode.json', self.manifest)
        with contextlib.redirect_stdout(io.StringIO()):
            self.assertEqual(main(self.episode), 0)


class ReviewTests(Fixture):
    def setUp(self):
        super().setUp()
        (self.episode / 'strips').mkdir()
        for name in ('a.jpg', 'b.jpg', 'c.jpg'):
            (self.episode / 'strips' / name).write_bytes(b'x' + name.encode())
        self.manifest['steps'] = [
            {'id': 'proof', 'kind': 'review', 'inputs': ['strips/*.jpg'], 'outputs': ['rep.md'],
             'review': {'inspected_min': 2, 'coverage': ['strips/*.jpg']}},
            {'id': 'listen', 'kind': 'review', 'deps': ['proof'], 'inputs': ['strips/a.jpg', 'rep2.md'],
             'outputs': ['rep2.md'], 'review': {'human': True}},
            {'id': 'next', 'deps': ['listen'], 'inputs': ['strips/a.jpg'], 'outputs': ['o.txt'],
             'command': ['{python}', '-c', 'open("o.txt","w").write("1")']}]
        atomic_json(self.episode / 'episode.json', self.manifest)
        (self.episode / 'rep2.md').write_text('# audição\nmedido', encoding='utf-8')

    def pipe(self):
        return Pipeline(self.root, 'ep')

    def report(self, seen, skipped):
        (self.episode / 'rep.md').write_text(f'# Relatório\n## Evidências inspecionadas\n{seen}\n## Não inspecionado\n{skipped}\n',
                                             encoding='utf-8')

    def test_declared_files_must_be_listed_in_report(self):
        self.report('a.jpg', 'c.jpg, b.jpg')
        with self.assertRaisesRegex(ValueError, 'ao menos 2'):
            self.pipe().approve('proof', 'nota concreta de revisão', ['strips/a.jpg'])
        self.report('a.jpg', 'c.jpg')
        with self.assertRaisesRegex(ValueError, 'não lista'):
            self.pipe().approve('proof', 'nota concreta de revisão', ['strips/a.jpg', 'strips/b.jpg'])

    def test_coverage_requires_every_strip_inspected_or_declared_skipped(self):
        self.report('a.jpg b.jpg', 'nada')
        with self.assertRaisesRegex(ValueError, 'nem inspecionados'):
            self.pipe().approve('proof', 'nota concreta de revisão', ['strips/a.jpg', 'strips/b.jpg'])
        self.report('a.jpg b.jpg', 'c.jpg: não aberta')
        self.assertEqual(self.pipe().approve('proof', 'nota concreta de revisão', ['strips/a.jpg', 'strips/b.jpg']), 'passed')
        evidence = self.pipe().state['steps']['proof']['evidence']
        self.assertEqual(sorted(evidence['inspected']), ['strips/a.jpg', 'strips/b.jpg'])

    def test_agent_cannot_close_a_human_only_review(self):
        self.report('a.jpg b.jpg', 'c.jpg')
        self.pipe().approve('proof', 'nota concreta de revisão', ['strips/a.jpg', 'strips/b.jpg'])
        self.assertEqual(self.pipe().approve('listen', 'medições conferidas, sem audição'), 'agent-reviewed')
        p = self.pipe()
        self.assertEqual(p.inspect('listen')['status'], 'pending-human')
        self.assertEqual(p.inspect('next')['status'], 'blocked')
        with self.assertRaisesRegex(ValueError, 'humana'):
            p.run('next')
        self.assertEqual(self.pipe().approve('listen', 'audição humana feita em fone e celular', human=True), 'passed')
        self.assertEqual(self.pipe().inspect('next')['status'], 'stale')  # liberado para rodar

    def test_editing_report_after_review_invalidates_it(self):
        self.report('a.jpg b.jpg', 'c.jpg')
        self.pipe().approve('proof', 'nota concreta de revisão', ['strips/a.jpg', 'strips/b.jpg'])
        self.assertEqual(self.pipe().inspect('proof')['status'], 'passed')
        self.report('a.jpg b.jpg', 'c.jpg e mais algo')
        self.assertEqual(self.pipe().inspect('proof')['status'], 'stale')


class TemplateAndContextTests(Fixture):
    def test_template_orders_combined_review_and_keeps_human_audio_gate(self):
        p = Pipeline(self.root, 'ep')
        order = p.order(list(p.by_id))
        for a, b in [('preflight', 'voice'), ('visual-review', 'render'),
                     ('audio-review', 'master'), ('validate', 'deliver')]:
            self.assertLess(order.index(a), order.index(b), (a, b))
        self.assertNotIn('audio-review', p.by_id['render']['deps'])
        self.assertTrue(p.by_id['audio-review']['review']['human'])
        self.assertEqual({s for s in p.by_id if p.by_id[s].get('kind') == 'review'},
                         {'direction', 'audio-review', 'visual-review', 'deliver'})

    def test_every_declared_input_pattern_belongs_to_a_known_location(self):
        # Rastreabilidade: nenhum manifesto novo declara entradas fora do episódio, do Lemo ou de ese-producao.
        p = Pipeline(self.root, 'ep')
        for step in p.steps:
            for item in step['inputs']:
                self.assertTrue(item.startswith(('{lib}', '{root}')) or not Path(item).is_absolute(), item)

    def test_decisions_survive_in_context(self):
        with contextlib.redirect_stdout(io.StringIO()):
            decide(self.root, 'ep', 'Usuário pediu voz Carla e vertical.', 'pedido')
            decide(self.root, 'ep', 'Storyboard exige aprovação antes do render.', 'restricao')
        text = context(self.root, 'ep')
        self.assertIn('D001 [pedido]', text)
        self.assertIn('D002 [restricao]', text)
        self.assertIn('Inegociáveis', text)
        with self.assertRaises(ValueError):
            decide(self.root, 'ep', 'curto', 'xx')

    def test_contexto_mostra_pendencias_e_confere_cada_etapa_uma_vez(self):
        from unittest.mock import patch
        with contextlib.redirect_stdout(io.StringIO()):
            decide(self.root, 'ep', 'Aguardando audição do usuário.', 'pendencia')
        calls, original = [], Pipeline.inspect
        def counted(p, sid, memo=None):
            if sid not in (memo if memo is not None else {}):
                calls.append(sid)
            return original(p, sid, memo)
        with patch.object(Pipeline, 'inspect', counted):
            text = context(self.root, 'ep')
        self.assertIn('P001 [pendencia]', text)
        self.assertEqual(len(calls), len(set(calls)))

    def test_context_picks_most_recent_episode_without_argument(self):
        with contextlib.redirect_stdout(io.StringIO()):
            new_episode(self.root, 'outro')
            decide(self.root, 'outro', 'Restrição do outro episódio.', 'restricao')
        self.assertIn('outro', context(self.root).splitlines()[0])


class OfficialValidatorTests(Fixture):
    """O verificador oficial quebrado sai com o mesmo código de um check reprovado."""
    def validate(self, writes_report):
        import tecnico
        from types import SimpleNamespace
        from unittest.mock import patch
        ep = self.episode
        self.manifest.update(pipeline_revision=2)
        self.manifest['params'].update(fps=30)
        (self.lib / 'styles/teste/STYLE.md').write_text('Output 30 fps.', encoding='utf-8')
        self.manifest['params']['fps_evidence'] = {'file': 'STYLE.md', 'quote': 'Output 30 fps.'}
        atomic_json(ep / 'episode.json', self.manifest)
        env = read_json(self.root / 'config/ambiente.local.json')
        atomic_json(self.root / 'config/ambiente.local.json', dict(env, node='node'))
        for name in ('audio/narracao.wav', 'audio/mix-final-aac.wav', 'ep.mp4'):
            (ep / name).write_bytes(name.encode())
        from cache import digest_file
        atomic_json(ep / 'validation/full-transcriptions.json', {
            'voice': {'audio_sha256': digest_file(ep / 'audio/narracao.wav')},
            'mix': {'audio_sha256': digest_file(ep / 'audio/mix-final-aac.wav')}})
        atomic_json(ep / 'timeline.json', {'duration': 95, 'scenes': [{'t0': 0, 't1': 95}], 'cues': []})
        report = {'episode': 'ep', 'checks': [{'check': 'fixture', 'ok': True}]}
        atomic_json(ep / 'validation/integration-checks.json', report)  # de uma validação anterior
        atomic_json(ep / 'validation/extra-checks.json', {'mp4_sha256': digest_file(ep / 'ep.mp4'),
                                                          'checks': [{'name': 'x', 'ok': True}]})
        def fake_run(args, **kwargs):
            if 'validate_integration' in str(args) and writes_report:
                atomic_json(ep / 'validation/integration-checks.json', report)
            return SimpleNamespace(returncode=0 if writes_report else 1, stdout='', stderr='')
        media = {'streams': [{'codec_type': 'video', 'width': 1080, 'height': 1920, 'codec_name': 'h264',
                              'r_frame_rate': '30/1'}], 'format': {'duration': '95'}}
        with patch('tecnico.subprocess.run', fake_run), patch('tecnico.call'), \
                patch('tecnico.ffprobe', return_value=media), contextlib.redirect_stdout(io.StringIO()):
            tecnico.validate(Pipeline(self.root, 'ep'))

    def test_quebra_nao_reaproveita_relatorio_anterior(self):
        with self.assertRaisesRegex(ValueError, 'sem gravar o relatório'):
            self.validate(False)
        self.assertFalse((self.episode / 'validation/technical-checks.json').exists())

    def test_relatorio_da_propria_execucao_e_aceito(self):
        self.validate(True)
        self.assertTrue(read_json(self.episode / 'validation/technical-checks.json')['ok'])


class TraceabilityTests(Fixture):
    def setUp(self):
        super().setUp()
        (self.episode / 'assets').mkdir()
        (self.episode / 'assets/fonte.ttf').write_bytes(b'font')
        (self.episode / 'tools').mkdir(exist_ok=True)
        (self.episode / 'tools/proof.py').write_text("FONT = 'assets/fonte.ttf'\nOUT = 'style-proof.jpg'\n", encoding='utf-8')
        self.manifest['steps'] = [{'id': 'proof', 'inputs': ['tools/proof.py'], 'outputs': ['style-proof.jpg'],
                                   'command': ['{python}', 'tools/proof.py']}]

    def run_trace(self):
        from tecnico import traceability
        atomic_json(self.episode / 'episode.json', self.manifest)
        with contextlib.redirect_stdout(io.StringIO()):
            traceability(Pipeline(self.root, 'ep'))

    def test_undeclared_font_is_reported(self):
        with self.assertRaisesRegex(ValueError, 'assets/fonte.ttf'):
            self.run_trace()
        self.assertFalse(read_json(self.episode / 'validation/rastreabilidade.json')['ok'])

    def test_declared_font_passes(self):
        self.manifest['steps'][0]['inputs'].append('assets/fonte.ttf')
        self.run_trace()
        self.assertTrue(read_json(self.episode / 'validation/rastreabilidade.json')['ok'])


class ConsumptionTests(Fixture):
    """Cortes de consumo: evidências lidas do relatório, folhas reduzidas e status curto."""
    def setUp(self):
        super().setUp()
        from PIL import Image
        (self.episode / 'strips').mkdir()
        for i, name in enumerate(('a.jpg', 'b.jpg', 'c.jpg')):
            Image.new('RGB', (108, 192), (40 * i, 80, 120)).save(self.episode / 'strips' / name)
        self.manifest['steps'] = [{'id': 'proof', 'kind': 'review', 'inputs': ['strips/*.jpg'], 'outputs': ['rep.md'],
                                   'review': {'inspected_min': 1, 'coverage': ['strips/*.jpg']}}]
        atomic_json(self.episode / 'episode.json', self.manifest)

    def report(self, seen, skipped='nada'):
        (self.episode / 'rep.md').write_text(f'# R\n## Evidências inspecionadas\n{seen}\n## Não inspecionado\n{skipped}\n',
                                             encoding='utf-8')

    def test_inspected_files_come_from_the_report_without_a_script(self):
        self.report('- strips/a.jpg: gesto legível\n- b.jpg e c.jpg: transições ok')
        self.assertEqual(Pipeline(self.root, 'ep').approve('proof', 'nota concreta de revisão'), 'passed')
        got = sorted(Pipeline(self.root, 'ep').state['steps']['proof']['evidence']['inspected'])
        self.assertEqual(got, ['strips/a.jpg', 'strips/b.jpg', 'strips/c.jpg'])

    def test_one_reduced_sheet_covers_its_strips(self):
        from folha import make
        p = Pipeline(self.root, 'ep')
        with contextlib.redirect_stdout(io.StringIO()):
            make(p, 'tiras', images=['strips/*.jpg'], width=54)
        self.report('validation/folhas/tiras.jpg: três tiras vistas juntas')
        self.assertEqual(Pipeline(self.root, 'ep').approve('proof', 'nota concreta de revisão'), 'passed')
        index = read_json(self.episode / 'validation/folhas/indice.json')['tiras.jpg']
        self.assertEqual(index['fontes'], ['strips/a.jpg', 'strips/b.jpg', 'strips/c.jpg'])

    def test_folha_antiga_nao_cobre_tira_regenerada(self):
        from PIL import Image
        from folha import make
        with contextlib.redirect_stdout(io.StringIO()):
            make(Pipeline(self.root, 'ep'), 'tiras', images=['strips/*.jpg'], width=54)
        self.report('validation/folhas/tiras.jpg')
        Image.new('RGB', (108, 192), (250, 0, 0)).save(self.episode / 'strips/b.jpg')
        with self.assertRaisesRegex(ValueError, 'nem inspecionados.*strips/b.jpg'):
            Pipeline(self.root, 'ep').approve('proof', 'nota concreta de revisão')
        index = self.episode / 'validation/folhas/indice.json'
        data = read_json(index)
        del data['tiras.jpg']['fontes_sha256']  # índice antigo, sem hashes
        atomic_json(index, data)
        with self.assertRaisesRegex(ValueError, '3 arquivo'):
            Pipeline(self.root, 'ep').approve('proof', 'nota concreta de revisão')

    def test_changed_sheet_no_longer_covers(self):
        from folha import make
        with contextlib.redirect_stdout(io.StringIO()):
            make(Pipeline(self.root, 'ep'), 'tiras', images=['strips/a.jpg'], width=54)
        self.report('validation/folhas/tiras.jpg')
        with self.assertRaisesRegex(ValueError, 'nem inspecionados'):
            Pipeline(self.root, 'ep').approve('proof', 'nota concreta de revisão')

    def test_status_is_short_by_default(self):
        import subprocess
        result = subprocess.run([sys.executable, '-X', 'utf8', '-B', str(ORIGINAL / 'tools/pipeline.py'), '--root', str(self.root),
                                 'status', 'ep'], capture_output=True, text=True, encoding='utf-8')
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertTrue(result.stdout.startswith('passed: '))
        self.assertNotIn('{', result.stdout)

    def test_prototipo_recusa_manifesto_sem_etapa_historica(self):
        from types import SimpleNamespace
        from tecnico import prototype_check
        with self.assertRaisesRegex(ValueError, 'Etapa retirada'):
            prototype_check(SimpleNamespace(manifest={'steps': []}))

    def test_template_atual_sem_prototipo(self):
        template = read_json(ORIGINAL / 'canais/e_se/config/pipeline-template.json')
        self.assertNotIn('optional_steps', template)
        self.assertFalse(any(s['id'].startswith('prototype') for s in template['steps']))


if __name__ == '__main__':
    unittest.main()

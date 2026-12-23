"""Regressões offline: nenhuma publicação, aprovação de episódio ou OAuth real."""
import argparse
import contextlib
import copy
import io
import json
import os
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch, MagicMock

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'tools'))
import youtube_api as yt


class Response:
    def __init__(self, code, data=None, headers=None):
        self.status_code, self.data, self.headers = code, data or {}, headers or {}

    def json(self):
        return self.data


class FakeClient:
    network_error = ConnectionError

    def __init__(self, responses):
        self.responses, self.calls = list(responses), []

    def request(self, method, url, **kw):
        self.calls.append((method, url, kw))
        response = self.responses.pop(0)
        if isinstance(response, Exception):
            raise response
        return response


class YoutubeAPITests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(prefix='ese-youtube-test-')
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        self.video = self.root / 'teste.mp4'
        self.video.write_bytes(b'0123456789')
        self.uri = yt.UPLOAD + '?upload_id=secret-session'
        self.result = {'id': 'abcdefghijk', 'status': {'privacyStatus': 'private'}}
        self.record = {'slug': 'teste', 'plan': {'body': {'snippet': {}, 'status': {'privacyStatus': 'private'}}}}
        self.saved = []

    def save(self):
        self.saved.append(copy.deepcopy(self.record))

    def transfer(self, responses):
        client = FakeClient(responses)
        with contextlib.redirect_stdout(io.StringIO()):
            out = yt.transfer(client, self.record, self.save, self.video, sleep=lambda _: None)
        return client, out

    def test_first_upload_journals_before_post_and_persists_id(self):
        client, result = self.transfer([Response(200, headers={'Location': self.uri}), Response(308), Response(200, self.result)])
        self.assertEqual(self.saved[0]['phase'], 'initiating')
        self.assertNotIn('session', self.saved[0])
        self.assertEqual(self.saved[1]['session'], self.uri)
        self.assertEqual(result['id'], 'abcdefghijk')
        self.assertEqual(self.saved[-1]['phase'], 'uploaded')
        self.assertEqual([c[0] for c in client.calls], ['POST', 'PUT', 'PUT'])

    def test_resume_queries_remote_offset_then_sends_remaining_bytes(self):
        self.record.update(session=self.uri, phase='uploading', bytes_sent=0)
        client, _ = self.transfer([Response(308, headers={'Range': 'bytes=0-4'}), Response(201, self.result)])
        self.assertEqual(client.calls[0][2]['headers']['Content-Range'], 'bytes */10')
        self.assertEqual(client.calls[1][2]['data'], b'56789')
        self.assertEqual(client.calls[1][2]['headers']['Content-Range'], 'bytes 5-9/10')
        self.assertTrue(all(c[0] != 'POST' for c in client.calls))

    def test_lost_completion_response_recovers_id_without_insert(self):
        self.record.update(session=self.uri, phase='uploading')
        client, _ = self.transfer([Response(308), ConnectionError('secret-session'), Response(200, self.result)])
        self.assertEqual(client.calls[-1][2]['headers']['Content-Range'], 'bytes */10')
        self.assertEqual(self.record['result'], self.result)

    def test_server_503_queries_status_before_retrying_chunk(self):
        self.record.update(session=self.uri, phase='uploading')
        client, _ = self.transfer([Response(308), Response(503), Response(308, headers={'Range': 'bytes=0-4'}), Response(200, self.result)])
        self.assertEqual(client.calls[2][2]['headers']['Content-Range'], 'bytes */10')
        self.assertEqual(client.calls[3][2]['data'], b'56789')

    def test_uncertain_session_creation_is_not_repeated(self):
        self.record['phase'] = 'initiating'
        with self.assertRaisesRegex(ValueError, 'incerta'):
            self.transfer([])

    def test_expired_session_does_not_reinsert(self):
        self.record.update(session=self.uri, phase='uploading')
        with self.assertRaisesRegex(ValueError, '404'):
            self.transfer([Response(404)])
        self.assertEqual(self.record['session'], self.uri)

    def test_exhausted_network_retries_preserve_session(self):
        self.record.update(session=self.uri, phase='uploading')
        with self.assertRaisesRegex(ValueError, '5 tentativas'):
            self.transfer([ConnectionError()] * 6)
        self.assertEqual(self.record['phase'], 'uploading')

    def test_no_progress_at_full_size_is_bounded(self):
        self.record.update(session=self.uri, phase='uploading')
        with self.assertRaisesRegex(ValueError, 'sem progresso'):
            self.transfer([Response(308, headers={'Range': 'bytes=0-9'})] * 8)

    def test_invalid_range_or_id_preserves_journal(self):
        for response in (Response(308, headers={'Range': 'bytes=0-99'}), Response(200, {'id': 'bad'})):
            with self.subTest(response=response.status_code):
                self.record.update(session=self.uri, phase='uploading')
                with self.assertRaises(ValueError):
                    self.transfer([response])
                self.assertNotIn('result', self.record)

    def test_official_session_endpoint_only(self):
        for url in ('http://www.googleapis.com/upload/youtube/v3/videos',
                    'https://evil.example/upload/youtube/v3/videos',
                    'https://www.googleapis.com.evil.example/upload/youtube/v3/videos',
                    'https://user@www.googleapis.com/upload/youtube/v3/videos',
                    'https://www.googleapis.com:444/upload/youtube/v3/videos'):
            with self.subTest(url=url), self.assertRaises(ValueError):
                yt.session_url(url)

    def test_public_and_schedule_require_terminal_user(self):
        for status in ({'privacyStatus': 'public'}, {'privacyStatus': 'private', 'publishAt': 'future'}):
            with patch.object(sys.stdin, 'isatty', return_value=False), self.assertRaisesRegex(ValueError, 'humana'):
                yt.confirm({'slug': 'teste', 'body': {'status': status}})
        self.assertIsNone(yt.confirm(self.record['plan']))

    def test_public_confirmation_binds_exact_plan(self):
        plan = {'slug': 'teste', 'body': {'status': {'privacyStatus': 'public'}}}
        with patch.object(sys.stdin, 'isatty', return_value=True), patch('builtins.input', return_value='PUBLICAR teste'):
            self.assertEqual(yt.confirm(plan)['plan_sha256'], yt.digest(plan))
        with patch.object(sys.stdin, 'isatty', return_value=True), patch('builtins.input', return_value='yes'):
            with self.assertRaises(ValueError):
                yt.confirm(plan)

    def test_conversation_authorization_for_public_and_schedule_without_terminal(self):
        note = 'Usuário autorizou este plano revisado na conversa.'
        for command in ('upload', 'schedule'):
            argv = [command, 'teste', '--approval-note', note]
            status = {'privacyStatus': 'public'}
            if command == 'schedule':
                argv += ['--at', '2099-01-01T12:00:00-03:00']
                status = {'privacyStatus': 'private', 'publishAt': '2099-01-01T15:00:00Z'}
            args = yt.parser().parse_args(argv)
            plan = {'slug': 'teste', 'body': {'status': status}}
            with patch.object(sys.stdin, 'isatty', return_value=False), patch('builtins.input') as prompt:
                approval = yt.confirm(plan, args.approval_note)
            prompt.assert_not_called()
            self.assertEqual(approval['method'], 'explicit-user-authorization')
            self.assertEqual(approval['note'], note)
            self.assertEqual(approval['plan_sha256'], yt.digest(plan))
            changed = copy.deepcopy(plan)
            changed['slug'] = 'outro'
            self.assertNotEqual(approval['plan_sha256'], yt.digest(changed))
            for invalid in ('', 'sim', ' ' * 12):
                with self.assertRaisesRegex(ValueError, '12 caracteres'):
                    yt.confirm(plan, invalid)

    def test_schedule_requires_future_time_with_timezone(self):
        self.assertEqual(yt.publish_time('2099-01-01T12:00:00-03:00'), '2099-01-01T15:00:00Z')
        for value in ('2099-01-01T12:00:00', '2000-01-01T00:00:00Z', 'bad'):
            with self.assertRaises(ValueError):
                yt.publish_time(value)

    def metadata_fixture(self):
        (self.root / 'youtube.md').write_text('## Título\n\n```text\nE se testar?\n```\n'
            '## Descrição\n\n```text\nDescrição fiel. #ESE\n```\n## Tags\n\n```text\nciência, teste\n```\n', encoding='utf-8')
        p = argparse.Namespace(episode=self.root, manifest={'title': 'E se testar?'})
        args = yt.parser().parse_args(['upload', 'teste', '--category', '27', '--made-for-kids', 'no', '--synthetic-media', 'yes'])
        return p, args

    def test_seo_fields_and_private_default(self):
        p, args = self.metadata_fixture()
        body = yt.metadata(p, args)
        self.assertEqual(body['snippet']['title'], 'E se testar?')
        self.assertEqual(body['snippet']['tags'], ['ciência', 'teste'])
        self.assertEqual(body['status'], {'privacyStatus': 'private', 'selfDeclaredMadeForKids': False, 'containsSyntheticMedia': True})

    def test_all_studio_category_names_map_to_expected_api_ids(self):
        expected = [('Animais', '15'), ('Automóveis', '2'), ('Ciência e tecnologia', '28'),
                    ('Comédia', '23'), ('Educação', '27'), ('Entretenimento', '24'), ('Esportes', '17'),
                    ('Filme e animação', '1'), ('Instruções e estilo', '26'), ('Jogos', '20'),
                    ('Música', '10'), ('Notícias e política', '25'), ('Pessoas e blogs', '22'),
                    ('Sem fins lucrativos e ativismo', '29'), ('Viagens e eventos', '19')]
        p, args = self.metadata_fixture()
        for label, ident in expected:
            with self.subTest(label=label):
                args.category = label
                self.assertEqual(yt.metadata(p, args)['snippet']['categoryId'], ident)

    def test_category_name_normalization_and_official_aliases(self):
        for value, expected in [('  CIENCIA   E TECNOLOGIA  ', '28'), ('Comedia', '23'),
                                ('Filmes e desenhos', '1'), ('Tutoriais e estilo', '26'),
                                ('27', '27'), (27, '27')]:
            with self.subTest(value=value):
                self.assertEqual(yt.category_id(value), expected)
        for value in ('Categoria inventada', '', None, False, 0, -1, {}, '٢٧'):
            with self.subTest(value=value), self.assertRaises(yt.UserError):
                yt.category_id(value)

    def test_category_name_config_and_cli_precedence(self):
        p, args = self.metadata_fixture()
        p.manifest['youtube'] = {'config': {'category': 'Jogos', 'category_id': '27'}}
        args.category = None
        self.assertEqual(yt.metadata(p, args)['snippet']['categoryId'], '20')
        args.category = 'Música'
        self.assertEqual(yt.metadata(p, args)['snippet']['categoryId'], '10')
        del p.manifest['youtube']['config']['category']
        args.category = None
        self.assertEqual(yt.metadata(p, args)['snippet']['categoryId'], '27')

    def test_editorial_settings_are_explicit_and_config_can_supply_them(self):
        p, args = self.metadata_fixture()
        args.made_for_kids = None
        with self.assertRaisesRegex(ValueError, 'Defina'):
            yt.metadata(p, args)
        p.manifest['youtube'] = {'config': {'made_for_kids': False}}
        self.assertFalse(yt.metadata(p, args)['status']['selfDeclaredMadeForKids'])

    def test_schedule_is_private_and_has_publish_at(self):
        p, args = self.metadata_fixture()
        args.command, args.at, args.privacy = 'schedule', '2099-01-01T00:00:00Z', 'public'
        self.assertEqual(yt.metadata(p, args)['status']['privacyStatus'], 'private')
        self.assertEqual(yt.metadata(p, args)['status']['publishAt'], args.at)

    def test_paid_promotion_yes_and_no_are_explicit_in_upload_and_schedule(self):
        p, args = self.metadata_fixture()
        for command in ('upload', 'schedule'):
            args.command, args.at = command, '2099-01-01T00:00:00Z'
            for value in (True, False):
                with self.subTest(command=command, paid=value):
                    args.paid_promotion = value
                    self.assertEqual(yt.metadata(p, args)['paidProductPlacementDetails'],
                                     {'hasPaidProductPlacement': value})

    def test_paid_promotion_omission_preserves_legacy_behavior(self):
        p, args = self.metadata_fixture()
        self.assertNotIn('paidProductPlacementDetails', yt.metadata(p, args))

    def test_paid_promotion_config_strict_boolean_and_cli_precedence(self):
        p, args = self.metadata_fixture()
        p.manifest['youtube'] = {'config': {'has_paid_product_placement': True}}
        self.assertTrue(yt.metadata(p, args)['paidProductPlacementDetails']['hasPaidProductPlacement'])
        args.paid_promotion = False
        self.assertFalse(yt.metadata(p, args)['paidProductPlacementDetails']['hasPaidProductPlacement'])
        args.paid_promotion = None
        for value in ('false', 0, 1, [], {}):
            p.manifest['youtube']['config']['has_paid_product_placement'] = value
            with self.subTest(value=value), self.assertRaisesRegex(ValueError, 'Promoção paga'):
                yt.metadata(p, args)

    def test_paid_promotion_insert_includes_part_and_false_value(self):
        details = {'hasPaidProductPlacement': False}
        self.record['plan']['body']['paidProductPlacementDetails'] = details
        client, _ = self.transfer([Response(200, headers={'Location': self.uri}), Response(308), Response(200, self.result)])
        request = client.calls[0][2]
        self.assertIn('paidProductPlacementDetails', request['params']['part'].split(','))
        self.assertEqual(request['json']['paidProductPlacementDetails'], details)

    def test_paid_promotion_update_reuses_id_and_preserves_other_status(self):
        self.record['result'] = self.result
        details = {'hasPaidProductPlacement': False}
        plan = copy.deepcopy(self.record['plan'])
        plan.update(slug='teste', channel={'id': 'channel'})
        plan['body']['paidProductPlacementDetails'] = details
        result = {**self.result, 'paidProductPlacementDetails': details}
        client = FakeClient([Response(200, result)])
        client.get = lambda *a, **kw: {'items': [{'snippet': {'channelId': 'channel'},
            'status': {'privacyStatus': 'private', 'embeddable': True, 'publicStatsViewable': True, 'license': 'youtube'},
            'paidProductPlacementDetails': {'hasPaidProductPlacement': True}}]}
        yt.update_existing(client, self.record, plan, self.save)
        method, url, request = client.calls[0]
        self.assertEqual(method, 'PUT')
        self.assertEqual(request['params']['part'], 'status,paidProductPlacementDetails')
        self.assertEqual(request['json']['paidProductPlacementDetails'], details)
        self.assertEqual(request['json']['id'], 'abcdefghijk')
        self.assertTrue(request['json']['status']['embeddable'])
        self.assertTrue(request['json']['status']['publicStatsViewable'])
        self.assertNotIn('snippet', request['json'])
        self.assertEqual(self.record['updates'][-1]['paidProductPlacementDetails'], details)

    def test_omitted_paid_promotion_update_preserves_remote_declaration(self):
        self.record['result'] = self.result
        plan = copy.deepcopy(self.record['plan'])
        plan['channel'] = {'id': 'channel'}
        details = {'hasPaidProductPlacement': True}
        client = FakeClient([Response(200, self.result)])
        client.get = lambda *a, **kw: {'items': [{'snippet': {'channelId': 'channel'},
            'status': {'privacyStatus': 'private'}, 'paidProductPlacementDetails': details}]}
        yt.update_existing(client, self.record, plan, self.save)
        self.assertNotIn('paidProductPlacementDetails', client.calls[0][2]['json'])
        self.assertEqual(client.calls[0][2]['params']['part'], 'status')
        self.assertEqual(self.record['result']['paidProductPlacementDetails'], details)

    def test_paid_promotion_manifest_records_request_and_response_separately(self):
        yt.atomic_json(self.root / 'episode.json', {'title': 'Teste', 'steps': []})
        details = {'hasPaidProductPlacement': False}
        self.record['plan']['body']['paidProductPlacementDetails'] = details
        self.record['plan'].update(mp4_sha256='hash', channel={'id': 'channel'}, inputs={}, tools={})
        self.record.update(result=self.result, completed_at='now')
        with contextlib.redirect_stdout(io.StringIO()):
            yt.persist_result(argparse.Namespace(episode=self.root), self.record)
        publication = yt.read_json(self.root / 'episode.json')['youtube']['publication']
        self.assertEqual(publication['requested_paid_product_placement_details'], details)
        self.assertIsNone(publication['remote_paid_product_placement_details'])

    def test_paid_promotion_is_bound_to_human_approval(self):
        plan = {'slug': 'teste', 'body': {'status': {'privacyStatus': 'public'},
                                         'paidProductPlacementDetails': {'hasPaidProductPlacement': True}}}
        with patch.object(sys.stdin, 'isatty', return_value=True), patch('builtins.input', return_value='PUBLICAR teste'):
            approved = yt.confirm(plan)
        plan['body']['paidProductPlacementDetails']['hasPaidProductPlacement'] = False
        self.assertNotEqual(approved['plan_sha256'], yt.digest(plan))

    def test_validation_never_bypasses_pending_reviews(self):
        p = MagicMock()
        p.episode = self.root
        p.by_id = {'audio-review': {}}
        p.inspect.return_value = {'status': 'pending-human'}
        with self.assertRaisesRegex(ValueError, 'audio-review'):
            yt.validate_video(p, self.video)

    def test_unvalidated_mp4_rejected(self):
        p = MagicMock()
        p.episode = self.root
        p.by_id = {s: {'inputs': ['other.mp4']} for s in ('audio-review', 'validate', 'deliver')}
        p.inspect.return_value = {'status': 'passed'}
        p.files.return_value = {}
        with self.assertRaisesRegex(ValueError, 'insumos'):
            yt.validate_video(p, self.video)

    def test_error_messages_do_not_include_response_secrets(self):
        with self.assertRaises(ValueError) as caught:
            yt.require_ok(Response(403, {'message': self.uri}), (200,))
        self.assertNotIn('secret-session', str(caught.exception))

    def test_manifest_result_preserves_original_fields_and_declares_inputs(self):
        original = {'title': 'Teste', 'steps': [{'id': 'old'}], 'youtube': {'config': {'made_for_kids': False}}}
        yt.atomic_json(self.root / 'episode.json', original)
        self.record.update(result=self.result, completed_at='now')
        self.record['plan'].update(mp4_sha256='hash', channel={'id': 'channel'}, inputs={'teste.mp4': 'hash'}, tools={'youtube_api.py': 'hash'})
        with contextlib.redirect_stdout(io.StringIO()):
            yt.persist_result(argparse.Namespace(episode=self.root), self.record)
        saved = yt.read_json(self.root / 'episode.json')
        self.assertEqual(saved['steps'], original['steps'])
        self.assertEqual(saved['youtube']['config'], original['youtube']['config'])
        self.assertEqual(saved['youtube']['publication']['url'], 'https://www.youtube.com/watch?v=abcdefghijk')
        self.assertEqual(saved['youtube']['publication']['inputs'], {'teste.mp4': 'hash'})

    def test_update_private_test_video_uses_same_id_and_human_confirmation(self):
        self.record.update(result=self.result)
        oldplan = copy.deepcopy(self.record['plan'])
        plan = copy.deepcopy(oldplan)
        plan.update(slug='teste', channel={'id': 'channel'})
        plan['body']['status'] = {'privacyStatus': 'public'}
        client = FakeClient([Response(200, {'id': 'abcdefghijk', 'status': {'privacyStatus': 'public'}})])
        client.get = lambda *a, **kw: {'items': [{'snippet': {'channelId': 'channel'}, 'status': {'privacyStatus': 'private', 'embeddable': True, 'license': 'youtube'}}]}
        with patch.object(yt, 'confirm', return_value={'approved': True}) as confirmation:
            yt.update_existing(client, self.record, plan, self.save)
        confirmation.assert_called_once_with(plan)
        self.assertEqual(client.calls[0][0], 'PUT')
        self.assertEqual(client.calls[0][2]['json']['id'], 'abcdefghijk')
        self.assertTrue(client.calls[0][2]['json']['status']['embeddable'])
        self.assertEqual(self.record['updates'][0]['state'], 'confirmed')

    @unittest.skipUnless(os.name == 'nt', 'DPAPI Windows')
    def test_dpapi_encrypts_token_and_session_on_disk(self):
        vault = yt.Vault(self.root)
        secrets = {'refresh_token': 'secret-token-for-test', 'session': self.uri}
        vault.write('test', secrets)
        raw = (vault.folder / 'test.dpapi').read_bytes()
        self.assertNotIn(b'secret-token-for-test', raw)
        self.assertNotIn(b'secret-session', raw)
        self.assertEqual(vault.read('test'), secrets)
        self.assertEqual(list(vault.folder.glob('*.tmp')), [])

    def test_bad_boolean_is_argparse_error(self):
        with self.assertRaises(argparse.ArgumentTypeError):
            yt.yesno('false')

    def test_refresh_token_is_renewed_and_saved(self):
        credentials, flow, session, request, requests = [MagicMock() for _ in range(5)]
        creds = credentials.from_authorized_user_info.return_value
        creds.valid = False
        creds.to_json.return_value = '{"refresh_token": "refreshed-test-token"}'
        vault = MagicMock()
        vault.read.return_value = {'refresh_token': 'old-test-token'}
        with patch.object(yt, 'dependencies', return_value=(credentials, flow, session, request, requests)):
            yt.Client(vault)
        creds.refresh.assert_called_once_with(request.return_value)
        vault.write.assert_called_once_with('token', {'refresh_token': 'refreshed-test-token'})

    def test_oauth_uses_desktop_browser_loopback_offline_and_pkce(self):
        secrets = self.root / 'client_secrets.json'
        yt.atomic_json(secrets, {'installed': {'client_id': 'fixture', 'client_secret': 'fixture',
            'auth_uri': 'https://accounts.google.com/o/oauth2/auth', 'token_uri': 'https://oauth2.googleapis.com/token'}})
        credentials, flow, session, request, requests = [MagicMock() for _ in range(5)]
        creds = flow.from_client_config.return_value.run_local_server.return_value
        creds.to_json.return_value = '{"refresh_token": "test-token"}'
        creds.valid, creds.refresh_token = True, 'test-token'
        with patch.object(yt, 'dependencies', return_value=(credentials, flow, session, request, requests)):
            yt.Client(MagicMock(), auth=True, secrets=secrets)
        self.assertTrue(flow.from_client_config.call_args.kwargs['autogenerate_code_verifier'])
        options = flow.from_client_config.return_value.run_local_server.call_args.kwargs
        self.assertEqual(options['host'], '127.0.0.1')
        self.assertEqual(options['port'], 0)
        self.assertEqual(options['access_type'], 'offline')
        self.assertTrue(options['open_browser'])

    @unittest.skipUnless(os.name == 'nt', 'journal DPAPI Windows')
    def test_cli_duplicate_is_not_reuploaded_and_manifest_can_be_repaired(self):
        p, _ = self.metadata_fixture()
        p.episode_id = 'teste'
        yt.atomic_json(self.root / 'episode.json', p.manifest)
        (self.root / 'tools').mkdir()
        for name in ('youtube_api.py', 'youtube_comments.py', 'youtube_videos.py', 'pipeline.py', 'cache.py', 'check_youtube.py'):
            (self.root / 'tools' / name).write_text('fixture')
        (self.root / 'requirements').mkdir()
        (self.root / 'requirements/youtube.txt').write_text('fixture')
        client = FakeClient([Response(200, headers={'Location': self.uri}), Response(308), Response(200, self.result)])
        client.channel = lambda: {'id': 'channel', 'title': 'Test channel'}
        client.get = lambda *a, **kw: {'items': [{'id': '27', 'snippet': {'assignable': True}}]}
        args = ['--root', str(self.root), 'upload', 'teste', '--video', 'teste.mp4', '--category', '27', '--made-for-kids', 'no', '--synthetic-media', 'yes']
        registered = []

        def during_assets(*_):
            manifest = yt.read_json(self.root / 'episode.json')
            registered.append(manifest.get('youtube', {}).get('publication', {}).get('video_id'))

        with patch.object(yt, 'Pipeline', return_value=p), patch.object(yt, 'validate_video'), patch.object(yt, 'asset_plan', return_value={}), patch.object(yt, 'sync_assets', side_effect=during_assets), patch.object(yt, 'Client', return_value=client), contextlib.redirect_stdout(io.StringIO()):
            denied_args = list(args)
            denied_args[denied_args.index('--category') + 1] = 'Sem fins lucrativos e ativismo'
            with self.assertRaisesRegex(ValueError, 'Categoria inválida'):
                yt.main(denied_args)
            self.assertEqual(client.calls, [])
            self.assertEqual(yt.main(args), 0)
            self.assertEqual(registered, ['abcdefghijk'])  # já registrado enquanto a capa espera
            # Simula queda entre gravação do journal e manifesto: repara sem POST.
            yt.atomic_json(self.root / 'episode.json', p.manifest)
            self.assertEqual(yt.main(args), 0)
            self.assertEqual(yt.read_json(self.root / 'episode.json')['youtube']['publication']['video_id'], 'abcdefghijk')
            self.assertEqual(sum(c[0] == 'POST' for c in client.calls), 1)
            # Outro episódio com bytes idênticos também não cria duplicata.
            p.episode_id = 'outro'
            with self.assertRaisesRegex(ValueError, 'outro episódio'):
                yt.main(args)

    def test_dry_run_does_not_create_vault_or_connect(self):
        p, _ = self.metadata_fixture()
        p.episode_id = 'teste'
        (self.root / 'tools').mkdir()
        for name in ('youtube_api.py', 'youtube_comments.py', 'youtube_videos.py', 'pipeline.py', 'cache.py', 'check_youtube.py'):
            (self.root / 'tools' / name).write_text('fixture')
        (self.root / 'requirements').mkdir()
        (self.root / 'requirements/youtube.txt').write_text('fixture')
        args = ['--root', str(self.root), 'upload', 'teste', '--video', 'teste.mp4', '--category', '27', '--made-for-kids', 'no', '--synthetic-media', 'yes', '--paid-promotion', 'no', '--dry-run']
        args[args.index('--category') + 1] = 'Ciência e tecnologia'
        output = io.StringIO()
        with patch.object(yt, 'Pipeline', return_value=p), patch.object(yt, 'validate_video'), patch.object(yt, 'asset_plan', return_value={}), patch.object(yt, 'Client') as client, patch.object(yt, 'Vault') as vault, contextlib.redirect_stdout(output):
            self.assertEqual(yt.main(args), 0)
        self.assertIs(json.loads(output.getvalue())['body']['paidProductPlacementDetails']['hasPaidProductPlacement'], False)
        self.assertEqual(json.loads(output.getvalue())['body']['snippet']['categoryId'], '28')
        client.assert_not_called()
        vault.assert_not_called()

    def assets_fixture(self):
        (self.root / 'teste.srt').write_text('1\n00:00:00,000 --> 00:00:02,000\nTeste.\n', encoding='utf-8')
        (self.root / 'thumbnail.jpg').write_bytes(b'\xff\xd8\xfffixture\xff\xd9')
        # Nome do episódio sintético acompanha o contrato padrão do SRT.
        srt = self.root / (self.root.name + '.srt')
        srt.write_bytes((self.root / 'teste.srt').read_bytes())
        p = MagicMock()
        p.episode = self.root
        p.by_id = {'validate': {'inputs': ['*']}}
        p.files.return_value = {str(f.resolve()): yt.digest_file(f) for f in (srt, self.root / 'thumbnail.jpg')}
        assets = yt.asset_plan(p)
        self.record.update(result=self.result, completed_at='now')
        return p, assets

    def test_asset_plan_requires_approved_files_and_timed_srt(self):
        p, assets = self.assets_fixture()
        self.assertEqual(assets['captions']['file'], self.root.name + '.srt')
        p.files.return_value = {}
        with self.assertRaisesRegex(ValueError, 'insumos'):
            yt.asset_plan(p)

    def test_asset_upload_uses_official_endpoints_and_skips_sent_hashes(self):
        p, assets = self.assets_fixture()
        client = FakeClient([Response(200, {'id': 'caption-id', 'snippet': {'status': 'serving'}}),
                             Response(200, {'items': [{'default': {'url': 'https://i.ytimg.com/example'}}]})])
        client.get = lambda resource, **kw: {'items': []} if resource == 'captions' else {'items': [{'processingDetails': {'processingStatus': 'succeeded'}}]}
        with contextlib.redirect_stdout(io.StringIO()):
            yt.sync_assets(client, p, self.record, assets, self.save)
            yt.sync_assets(client, p, self.record, assets, self.save)
        self.assertEqual(len(client.calls), 2)
        self.assertEqual(client.calls[0][1], 'https://www.googleapis.com/upload/youtube/v3/captions')
        payload = client.calls[0][2]['data']
        self.assertIn(b'"language": "pt-BR"', payload)
        self.assertIn(b'00:00:02,000', payload)
        self.assertEqual(client.calls[1][1], 'https://www.googleapis.com/upload/youtube/v3/thumbnails/set')
        self.assertEqual(client.calls[1][2]['params']['videoId'], 'abcdefghijk')
        self.assertEqual(self.record['assets']['captions']['id'], 'caption-id')

    def test_caption_response_lost_is_reconciled_by_track_name(self):
        p, assets = self.assets_fixture()
        self.record['assets'] = {'captions': {**assets['captions'], 'state': 'sending'},
                                 'thumbnail': {**assets['thumbnail'], 'state': 'sent'}}
        client = FakeClient([])
        client.get = lambda *a, **kw: {'items': [{'id': 'recovered-id', 'snippet': {
            'name': 'Português (Brasil) — E SE ' + assets['captions']['sha256'], 'language': 'pt-BR', 'status': 'serving'}}]}
        with contextlib.redirect_stdout(io.StringIO()):
            yt.sync_assets(client, p, self.record, assets, self.save)
        self.assertEqual(self.record['assets']['captions']['id'], 'recovered-id')
        self.assertEqual(client.calls, [])

    def test_uncertain_caption_not_reinserted(self):
        p, assets = self.assets_fixture()
        self.record['assets'] = {'captions': {**assets['captions'], 'state': 'sending'}}
        client = FakeClient([])
        client.get = lambda *a, **kw: {'items': []}
        with self.assertRaisesRegex(ValueError, 'incerto'):
            yt.sync_assets(client, p, self.record, assets, self.save)
        self.assertEqual(client.calls, [])

    def test_thumbnail_waits_for_processing_and_preserves_caption(self):
        p, assets = self.assets_fixture()
        self.record['assets'] = {'captions': {**assets['captions'], 'state': 'sent'}}
        client = FakeClient([])
        client.get = lambda *a, **kw: {'items': [{'processingDetails': {'processingStatus': 'processing'}}]}
        with patch.object(yt.time, 'sleep') as sleep, contextlib.redirect_stdout(io.StringIO()), \
                self.assertRaisesRegex(ValueError, 'processando'):
            yt.sync_assets(client, p, self.record, assets, self.save)
        self.assertEqual(sleep.call_count, yt.PROCESSING_LIMIT // yt.PROCESSING_POLL)
        self.assertEqual(client.calls, [])
        self.assertEqual(self.record['assets']['captions']['state'], 'sent')

    def test_thumbnail_is_sent_when_processing_finishes(self):
        p, assets = self.assets_fixture()
        self.record['assets'] = {'captions': {**assets['captions'], 'state': 'sent'}}
        client = FakeClient([Response(200, {'items': [{}]})])
        states = iter(['processing', 'processing', 'succeeded'])
        client.get = lambda *a, **kw: {'items': [{'processingDetails': {'processingStatus': next(states)}}]}
        with patch.object(yt.time, 'sleep') as sleep, contextlib.redirect_stdout(io.StringIO()):
            yt.sync_assets(client, p, self.record, assets, self.save)
        self.assertEqual(sleep.call_count, 2)
        self.assertEqual(self.record['assets']['thumbnail']['state'], 'sent')

    def test_failed_video_processing_stops_without_waiting(self):
        p, assets = self.assets_fixture()
        self.record['assets'] = {'captions': {**assets['captions'], 'state': 'sent'}}
        client = FakeClient([])
        client.get = lambda *a, **kw: {'items': [{'processingDetails': {'processingStatus': 'failed'}}]}
        with patch.object(yt.time, 'sleep') as sleep, self.assertRaisesRegex(ValueError, 'não concluiu'):
            yt.sync_assets(client, p, self.record, assets, self.save)
        sleep.assert_not_called()
        self.assertEqual(client.calls, [])

    def test_thumbnail_failure_keeps_caption_success(self):
        p, assets = self.assets_fixture()
        self.record['assets'] = {'captions': {**assets['captions'], 'state': 'sent'}}
        client = FakeClient([Response(403)])
        client.get = lambda *a, **kw: {'items': [{'processingDetails': {'processingStatus': 'succeeded'}}]}
        with contextlib.redirect_stdout(io.StringIO()), self.assertRaisesRegex(ValueError, '403'):
            yt.sync_assets(client, p, self.record, assets, self.save)
        self.assertEqual(self.record['assets']['captions']['state'], 'sent')
        self.assertEqual(self.record['assets']['thumbnail']['state'], 'sending')

    def test_changed_asset_blocks_silent_replacement(self):
        p, assets = self.assets_fixture()
        self.record['assets'] = {'captions': {'sha256': 'old-hash', 'state': 'sent'}}
        with self.assertRaisesRegex(ValueError, 'difere'):
            yt.sync_assets(FakeClient([]), p, self.record, assets, self.save)

    def test_assets_command_dry_run_never_connects(self):
        p, assets = self.assets_fixture()
        p.manifest = {'youtube': {'publication': {'video_id': 'abcdefghijk', 'mp4_sha256': 'hash'}}}
        args = argparse.Namespace(episode='teste', dry_run=True)
        with patch.object(yt, 'Pipeline', return_value=p), patch.object(yt, 'validate_video'), patch.object(yt, 'Vault') as vault, patch.object(yt, 'Client') as client, contextlib.redirect_stdout(io.StringIO()):
            self.assertEqual(yt.assets_command(self.root, args), 0)
        vault.assert_not_called()
        client.assert_not_called()

    def test_assets_retry_accepts_only_files_approved_at_upload(self):
        p, assets = self.assets_fixture()
        video = self.root / (self.root.name + '.mp4')
        video.write_bytes(b'video')
        inputs = {a['file']: a['sha256'] for a in assets.values()}
        p.manifest = {'youtube': {'publication': {'video_id': 'abcdefghijk', 'mp4_sha256': yt.digest_file(video),
                                                  'inputs': inputs}}}
        args = argparse.Namespace(episode='teste', dry_run=True)
        stale = patch.object(yt, 'validate_video', side_effect=yt.UserError('pendente: validate'))
        with patch.object(yt, 'Pipeline', return_value=p), stale, patch.object(yt, 'Vault') as vault, \
                contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(io.StringIO()):
            self.assertEqual(yt.assets_command(self.root, args), 0)
            (self.root / 'thumbnail.jpg').write_bytes(b'\xff\xd8\xffoutra\xff\xd9')
            with self.assertRaisesRegex(ValueError, 'pendente: validate'):
                yt.assets_command(self.root, args)
        vault.assert_not_called()

    def test_assets_command_rejects_unmatched_channel_journal(self):
        p, assets = self.assets_fixture()
        p.episode_id = 'teste'
        p.manifest = {'youtube': {'publication': {'video_id': 'abcdefghijk', 'mp4_sha256': 'hash'}}}
        args = argparse.Namespace(episode='teste', dry_run=False)
        vault_folder = self.root / '.youtube'
        vault_folder.mkdir()
        vault = MagicMock(folder=vault_folder)
        vault.read.return_value = {}
        client = MagicMock()
        client.channel.return_value = {'id': 'wrong-channel'}
        with patch.object(yt, 'Pipeline', return_value=p), patch.object(yt, 'validate_video'), patch.object(yt, 'Vault', return_value=vault), patch.object(yt, 'Client', return_value=client), patch.object(yt, 'sync_assets') as sync, contextlib.redirect_stdout(io.StringIO()):
            with self.assertRaisesRegex(ValueError, 'não correspondem'):
                yt.assets_command(self.root, args)
        sync.assert_not_called()

    def test_failed_caption_processing_does_not_send_thumbnail(self):
        p, assets = self.assets_fixture()
        client = FakeClient([Response(200, {'id': 'failed-id', 'snippet': {'status': 'failed'}})])
        client.get = lambda *a, **kw: {'items': []}
        with self.assertRaisesRegex(ValueError, 'recusou'):
            yt.sync_assets(client, p, self.record, assets, self.save)
        self.assertEqual(self.record['assets']['captions']['state'], 'failed')
        self.assertEqual(len(client.calls), 1)


if __name__ == '__main__':
    unittest.main()

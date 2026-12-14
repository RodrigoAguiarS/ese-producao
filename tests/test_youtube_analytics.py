"""Analytics em fixtures temporárias: nenhuma consulta, OAuth ou publicação real."""
import contextlib
import datetime as dt
import io
import json
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import MagicMock, patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'tools'))
import youtube_api as yt
import youtube_analytics as analytics


def response(headers, rows):
    return {'columnHeaders': [{'name': name} for name in headers], 'rows': rows}


class AnalyticsTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory(prefix='ese-analytics-')
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.ep = self.root / 'episodios/teste'
        self.ep.mkdir(parents=True)
        yt.atomic_json(self.ep / 'episode.json', {
            'title': 'E se testar?', 'youtube': {'publication': {'video_id': 'abcdefghijk'}}})
        yt.atomic_json(self.ep / 'timeline.json', {'duration': 120})
        self.before = (self.ep / 'episode.json').read_bytes()
        self.args = yt.parser().parse_args(['analytics', 'retencao', 'teste',
                                         '--inicio', '2026-12-01', '--fim', '2026-12-10'])

    def plan(self):
        return analytics.local_plan(self.root, self.args)

    def client(self, points=None):
        client = MagicMock()
        client.channel.return_value = {'id': 'UCtest', 'title': 'Canal Teste'}
        client.get.return_value = {'items': [{'id': 'abcdefghijk', 'snippet': {
            'channelId': 'UCtest', 'title': 'E se testar?'}, 'contentDetails': {'duration': 'PT2M'}}]}
        fields = ['views', 'engagedViews', 'averageViewDuration', 'averageViewPercentage', 'subscribersGained', 'subscribersLost']
        client.report.side_effect = [response(['elapsedVideoTimeRatio', 'audienceWatchRatio'],
                                             [[0.01, 1.1], [0.5, 0.8], [1.0, 0.6]] if points is None else points),
                                     response(fields, [[1000, 800, 80, 66.7, 4, 1]])]
        return client

    def test_parser_and_read_only_scopes(self):
        args = yt.parser().parse_args(['analytics', 'auth'])
        self.assertEqual(args.analytics_action, 'auth')
        self.assertEqual(analytics.AnalyticsClient.token_name, 'analytics-token')
        self.assertEqual(yt.Client.token_name, 'token')
        self.assertEqual(yt.SCOPES, ['https://www.googleapis.com/auth/youtube.force-ssl'])
        self.assertTrue(all(scope.endswith('.readonly') for scope in analytics.SCOPES))

    def test_dry_run_has_no_network_credentials_or_writes(self):
        self.args.dry_run = True
        with patch.object(analytics, 'Vault') as vault, patch.object(analytics, 'AnalyticsClient') as client:
            with contextlib.redirect_stdout(io.StringIO()) as out:
                self.assertEqual(analytics.run(self.root, self.args), 0)
            plan = json.loads(out.getvalue())
        vault.assert_not_called()
        client.assert_not_called()
        self.assertEqual(plan['report']['filters'], 'video==abcdefghijk')
        self.assertEqual(plan['report']['dimensions'], 'elapsedVideoTimeRatio')
        self.assertFalse((self.root / 'desempenho').exists())
        self.assertEqual((self.ep / 'episode.json').read_bytes(), self.before)

    def test_local_status_does_not_create_vault(self):
        args = yt.parser().parse_args(['analytics', 'status'])
        with patch.object(analytics, 'Vault') as vault, contextlib.redirect_stdout(io.StringIO()) as out:
            analytics.run(self.root, args)
        vault.assert_not_called()
        self.assertFalse(json.loads(out.getvalue())['authenticated'])

    def test_period_defaults_and_invalid_dates(self):
        with patch.object(analytics, 'today', return_value=dt.date(2026, 12, 13)):
            self.assertEqual(analytics.period(), ('2026-11-15', '2026-12-12'))
            for start, end in [('2026-12-11', '2026-12-10'), ('2026-12-01', '2026-12-14'),
                               ('2026-2-01', None), ('2026-02-30', None)]:
                with self.subTest(start=start, end=end), self.assertRaises(yt.UserError):
                    analytics.period(start, end)

    def test_explicit_id_does_not_replace_registered_publication(self):
        self.args.video = 'ZZZZZZZZZZZ'
        with self.assertRaisesRegex(ValueError, 'conflita'):
            self.plan()

    def test_catalog_link_for_older_episode_without_publication_field(self):
        yt.atomic_json(self.ep / 'episode.json', {'title': 'E se testar?'})
        (self.root / 'MOMENTOS-HISTORICOS.md').write_text(
            '| MH-001 | E se testar? | Teste | — | PUBLICADO | episodios/teste/episode.json | — | '
            'https://www.youtube.com/watch?v=abcdefghijk | histórico:fixture |\n', encoding='utf-8')
        self.assertEqual(self.plan()[2]['video_id'], 'abcdefghijk')

    def test_no_link_requires_explicit_video(self):
        yt.atomic_json(self.ep / 'episode.json', {'title': 'E se testar?'})
        with self.assertRaisesRegex(ValueError, 'sem vídeo associado'):
            self.plan()
        self.args.video = 'https://youtu.be/abcdefghijk'
        self.assertEqual(self.plan()[2]['video_id'], 'abcdefghijk')

    def test_foreign_channel_blocks_before_analytics_query(self):
        client = self.client()
        client.channel.return_value['id'] = 'other'
        episode, _, plan = self.plan()
        with self.assertRaisesRegex(ValueError, 'não pertence'):
            analytics.download(client, self.root, episode, plan)
        client.report.assert_not_called()

    def test_curve_conversion_preserves_rewatches_and_column_order(self):
        data = response(['audienceWatchRatio', 'elapsedVideoTimeRatio'], [[2.5, 1.0], [1.1, 0.01]])
        self.assertEqual(analytics.retention_points(data), [(1.0, 110.00000000000001), (100.0, 250.0)])

    def test_bad_metrics_and_duplicate_positions_are_rejected(self):
        for rows in ([[0, 1]], [[1.1, 1]], [[0.5, -1]], [[0.5, float('nan')]], [[0.5, True]],
                     [[0.5, 1], [0.5, 0.5]], [[0.5]], [['0.5', 1]]):
            with self.subTest(rows=rows), self.assertRaises(ValueError):
                analytics.retention_points(response(['elapsedVideoTimeRatio', 'audienceWatchRatio'], rows))

    def test_empty_rows_are_no_data_not_zero(self):
        episode, files, plan = self.plan()
        payload = analytics.download(self.client(points=[]), self.root, episode, plan)
        self.assertEqual(payload['status'], 'no-data')
        analytics.save_report(files, payload, False)
        self.assertEqual(files['csv'].read_text(encoding='utf-8').strip(), 'posicao_pct,retencao_pct')
        self.assertIn('não significa retenção zero', files['md'].read_text(encoding='utf-8'))

    def test_report_saves_outside_episode_and_refuses_overwrite(self):
        episode, files, plan = self.plan()
        client = self.client()
        payload = analytics.download(client, self.root, episode, plan)
        analytics.save_report(files, payload, False)
        self.assertEqual(payload['metrics']['views'], 1000)
        self.assertIn('50,80', files['csv'].read_text(encoding='utf-8'))
        self.assertTrue(files['json'].is_file())
        self.assertTrue(all(p.is_relative_to(self.root / 'desempenho') for p in files.values()))
        self.assertEqual((self.ep / 'episode.json').read_bytes(), self.before)
        with self.assertRaisesRegex(ValueError, 'Já existe'):
            self.plan()
        with self.assertRaisesRegex(ValueError, 'Já existe'):
            analytics.save_report(files, payload, False)
        self.args.sobrescrever = True
        self.plan()

    def test_changed_duration_is_reported(self):
        episode, _, plan = self.plan()
        client = self.client()
        client.get.return_value['items'][0]['contentDetails']['duration'] = 'PT3M'
        payload = analytics.download(client, self.root, episode, plan)
        self.assertTrue(any('duração remota difere' in note for note in payload['limitations']))

    def test_analytics_refresh_never_reads_or_writes_upload_token(self):
        credentials, flow, session, request, requests = [MagicMock() for _ in range(5)]
        creds = credentials.from_authorized_user_info.return_value
        creds.valid = False
        creds.scopes, creds.granted_scopes = analytics.SCOPES, None
        creds.to_json.return_value = json.dumps({'refresh_token': 'fixture', 'scopes': analytics.SCOPES})
        vault = MagicMock()
        vault.read.return_value = {'refresh_token': 'fixture', 'scopes': analytics.SCOPES}
        with patch.object(yt, 'dependencies', return_value=(credentials, flow, session, request, requests)):
            analytics.AnalyticsClient(vault)
        vault.read.assert_called_once_with('analytics-token')
        self.assertTrue(all(call.args[0] == 'analytics-token' for call in vault.write.call_args_list))
        creds.refresh.assert_called_once()

    def test_missing_analytics_scope_requires_auth(self):
        mocks = [MagicMock() for _ in range(5)]
        vault = MagicMock()
        vault.read.return_value = {'refresh_token': 'fixture', 'scopes': yt.SCOPES}
        with patch.object(yt, 'dependencies', return_value=tuple(mocks)), self.assertRaisesRegex(ValueError, 'analytics auth'):
            analytics.AnalyticsClient(vault)
        vault.write.assert_not_called()

    def test_partial_consent_does_not_replace_existing_credentials(self):
        secrets = self.root / 'client_secrets.json'
        yt.atomic_json(secrets, {'installed': {'client_id': 'fixture', 'client_secret': 'fixture',
            'auth_uri': 'https://accounts.google.com/o/oauth2/auth', 'token_uri': 'https://oauth2.googleapis.com/token'}})
        credentials, flow, session, request, requests = [MagicMock() for _ in range(5)]
        creds = flow.from_client_config.return_value.run_local_server.return_value
        creds.valid, creds.refresh_token = True, 'fixture'
        creds.granted_scopes = [analytics.SCOPES[1]]
        vault = MagicMock()
        with patch.object(yt, 'dependencies', return_value=(credentials, flow, session, request, requests)):
            with self.assertRaisesRegex(ValueError, 'não concedidas'):
                analytics.AnalyticsClient(vault, auth=True, secrets=secrets)
        vault.write.assert_not_called()
        self.assertEqual(flow.from_client_config.call_args.args[1], analytics.SCOPES)

    def test_refresh_after_request_stays_in_analytics_vault(self):
        client = object.__new__(analytics.AnalyticsClient)
        client.vault, client.creds, client.http = MagicMock(), MagicMock(), MagicMock()
        client.creds.to_json.return_value = '{"refresh_token":"fixture"}'
        client.request('GET', analytics.API, params={'metrics': 'views'})
        client.vault.write.assert_called_once_with('analytics-token', {'refresh_token': 'fixture'})

    def test_expired_consent_has_analytics_error_without_upload_or_secret_details(self):
        args = yt.parser().parse_args(['analytics', 'auth'])
        with patch.object(analytics, 'AnalyticsClient', side_effect=TimeoutError('secret-test-code')):
            with self.assertRaisesRegex(ValueError, 'Autorização Analytics não concluída') as error:
                analytics.run(self.root, args)
        self.assertNotIn('secret-test-code', str(error.exception))
        self.assertFalse((self.root / '.youtube/token.dpapi').exists())

    def test_disabled_api_error_is_controlled_without_echoing_secrets(self):
        client = object.__new__(analytics.AnalyticsClient)
        reply = MagicMock(status_code=403)
        reply.json.return_value = {'error': {'message': 'secret', 'details': [{'reason': 'SERVICE_DISABLED'}]}}
        client.request = MagicMock(return_value=reply)
        with self.assertRaisesRegex(ValueError, 'desativada') as error:
            client.report({'metrics': 'views'})
        self.assertNotIn('secret', str(error.exception))

    def test_analytics_report_uses_only_official_get_endpoint(self):
        client = object.__new__(analytics.AnalyticsClient)
        reply = MagicMock(status_code=200)
        reply.json.return_value = {'rows': []}
        client.request = MagicMock(return_value=reply)
        self.assertEqual(client.report({'ids': 'channel==MINE'}), {'rows': []})
        client.request.assert_called_once_with('GET', analytics.API, params={'ids': 'channel==MINE'})


if __name__ == '__main__':
    unittest.main()

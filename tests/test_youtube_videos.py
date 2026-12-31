"""Inventário e conciliação em arquivos sintéticos temporários; sem publicar."""
import argparse
import contextlib
import copy
import io
import json
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import MagicMock, patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'tools'))
import youtube_api as yt
import youtube_videos as videos
from catalogo import MOMENTOS_COLUMNS, momentos_read, momentos_proof, momentos_sync


class FakeVault:
    def __init__(self, root):
        self.folder = root / '.youtube'
        self.folder.mkdir(exist_ok=True)
        self.data, self.writes = {}, []

    def read(self, name, default=None):
        return copy.deepcopy(self.data.get(name, default))

    def write(self, name, value):
        self.data[name] = copy.deepcopy(value)
        self.writes.append((name, copy.deepcopy(value)))


class VideoInventoryTests(unittest.TestCase):
    def video(self, ident='abcdefghijk', title='E se testar?', **kw):
        item = {'id': ident, 'snippet': {'channelId': 'UCchannel', 'title': title, 'publishedAt': '2026-12-01T00:00:00Z'},
                'contentDetails': {'duration': 'PT1M35S'}, 'status': {'privacyStatus': 'public', 'uploadStatus': 'processed'},
                'processingDetails': {'processingStatus': 'succeeded'},
                'fileDetails': {'videoStreams': [{'widthPixels': 1080, 'heightPixels': 1920, 'rotation': 'none'}]}}
        item.update(kw)
        return item

    def client(self, page_items=None, remote=None):
        client = MagicMock()
        page_items = page_items or [[{'contentDetails': {'videoId': 'abcdefghijk'}}]]
        remote = remote if remote is not None else [self.video()]
        def get(resource, **params):
            if resource == 'channels':
                return {'items': [{'id': 'UCchannel', 'snippet': {'title': 'Canal teste'},
                    'contentDetails': {'relatedPlaylists': {'uploads': 'UUchannel'}}}]}
            if resource == 'playlistItems':
                number = int(params.get('pageToken', '0'))
                result = {'items': page_items[number]}
                if number + 1 < len(page_items):
                    result['nextPageToken'] = str(number + 1)
                return result
            if resource == 'videos':
                ids = params['id'].split(',')
                return {'items': [v for v in remote if v['id'] in ids]}
            raise AssertionError((resource, params))
        client.get.side_effect = get
        return client

    def test_uploads_playlist_pagination_and_batching(self):
        ids = [f'{i:011d}' for i in range(52)]
        page_items = [[{'contentDetails': {'videoId': i}} for i in ids[:50]],
                      [{'contentDetails': {'videoId': i}} for i in ids[50:]]]
        client = self.client(page_items, [self.video(i) for i in ids])
        result = videos.inventory(client, 0)
        self.assertEqual(len(result['videos']), 52)
        self.assertFalse(result['partial'])
        detail_calls = [c for c in client.get.call_args_list if c.args[0] == 'videos']
        self.assertEqual([len(c.kwargs['id'].split(',')) for c in detail_calls], [50, 2])
        client.request.assert_not_called()

    def test_visualizacoes_entram_so_quando_a_api_informa(self):
        ids = ['abcdefghijk', '12345678901']
        client = self.client([[{'contentDetails': {'videoId': i}} for i in ids]],
                             [self.video(ids[0], statistics={'viewCount': '584'}), self.video(ids[1])])
        primeiro, segundo = videos.inventory(client, 0)['videos']
        self.assertEqual(primeiro['views'], 584)
        self.assertNotIn('views', segundo)

    def test_limit_reports_partial_and_missing_details_are_explicit(self):
        client = self.client([[{'contentDetails': {'videoId': 'abcdefghijk'}}], [{'contentDetails': {'videoId': '12345678901'}}]], remote=[])
        result = videos.inventory(client, 1)
        self.assertTrue(result['partial'])
        self.assertEqual(result['unavailable_count'], 1)
        self.assertEqual(result['videos'][0]['availability'], 'unavailable')

    def test_duplicate_ids_are_not_duplicated(self):
        item = {'contentDetails': {'videoId': 'abcdefghijk'}}
        result = videos.inventory(self.client([[item], [item]]), 0)
        self.assertEqual(len(result['videos']), 1)
        self.assertEqual(result['scanned'], 2)

    def test_empty_uploads_playlist_is_complete_without_video_requests(self):
        client = self.client([[]], remote=[])
        result = videos.inventory(client, 0)
        self.assertEqual(result['videos'], [])
        self.assertFalse(result['partial'])
        self.assertFalse(any(c.args[0] == 'videos' for c in client.get.call_args_list))

    def test_other_channel_video_is_rejected(self):
        remote = self.video()
        remote['snippet']['channelId'] = 'UCother'
        with self.assertRaisesRegex(yt.UserError, 'não pertence'):
            videos.inventory(self.client(remote=[remote]))

    def test_shorts_is_only_an_estimate(self):
        estimate = videos.shorts_estimate(self.video())
        self.assertEqual(estimate['classification'], 'candidate')
        self.assertFalse(estimate['confirmed_by_youtube'])
        result = videos.inventory(self.client(), shorts=True)
        self.assertTrue(result['shorts_filter_is_estimate'])
        self.assertEqual(len(result['videos']), 1)

    def test_shorts_rotation_horizontal_long_and_missing_metadata(self):
        item = self.video()
        item['fileDetails']['videoStreams'][0].update(widthPixels=1920, heightPixels=1080, rotation='clockwise')
        self.assertEqual(videos.shorts_estimate(item)['classification'], 'candidate')
        item['fileDetails']['videoStreams'][0]['rotation'] = 'none'
        self.assertEqual(videos.shorts_estimate(item)['classification'], 'not_candidate')
        item['contentDetails']['duration'] = 'PT3M1S'
        self.assertEqual(videos.shorts_estimate(item)['classification'], 'not_candidate')
        item['contentDetails']['duration'] = 'PT2M'
        del item['fileDetails']
        self.assertEqual(videos.shorts_estimate(item)['classification'], 'unknown')

    def test_duration_parsing_does_not_treat_unknown_as_zero(self):
        self.assertEqual(videos.seconds('PT3M'), 180)
        self.assertEqual(videos.seconds('PT1M0.5S'), 60.5)
        self.assertEqual(videos.seconds('P1DT1H'), 90000)
        for value in ('', None, 'garbage', 'PT'):
            self.assertIsNone(videos.seconds(value))


class MomentosSyncTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(prefix='ese-video-sync-')
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        self.episode = self.root / 'episodios/teste'
        self.episode.mkdir(parents=True)
        (self.episode / 'validation').mkdir()
        mp4 = self.episode / 'teste.mp4'
        mp4.write_bytes(b'synthetic-video-not-production')
        self.sha = yt.digest_file(mp4)
        tech = self.episode / 'validation/extra-checks.json'
        review = self.episode / 'validation/final-review.md'
        yt.atomic_json(tech, {'mp4_sha256': self.sha})
        review.write_text('Synthetic review fixture; no real approval.')
        yt.atomic_json(self.episode / 'production-state.json', {'steps': {
            'master': {'status': 'passed', 'outputs': {str(mp4): self.sha}},
            'validate': {'status': 'passed', 'outputs': {str(tech): yt.digest_file(tech)}},
            'deliver': {'status': 'passed', 'outputs': {str(review): yt.digest_file(review)}}}})
        yt.atomic_json(self.episode / 'episode.json', {'title': 'E se testar?', 'steps': []})
        self.row = dict(zip(MOMENTOS_COLUMNS, ('MH-001', 'E se testar?', 'Teste', '—', 'PRODUZIDO',
            'episodios/teste/episode.json', 'episodios/teste/teste.mp4', '—', 'histórico:' + self.sha)))
        self.other = dict(zip(MOMENTOS_COLUMNS, ('MH-002', 'E se outro?', 'Outro', '—', 'PENDENTE', '—', '—', '—', '—')))
        self.path = self.root / 'MOMENTOS-HISTORICOS.md'
        self.write_catalog()
        self.vault = FakeVault(self.root)
        self.listing = {'channel': {'id': 'UCchannel', 'title': 'Canal teste'}, 'fetched_at': 'now',
                        'partial': False, 'shorts_filter_is_estimate': False, 'videos': [self.remote()]}

    def write_catalog(self):
        self.path.write_bytes(('# Série\r\n\r\n' + '| ' + ' | '.join(MOMENTOS_COLUMNS) + ' |\r\n' +
             '\r\n'.join('| ' + ' | '.join(r[c] for c in MOMENTOS_COLUMNS) + ' |' for r in (self.row, self.other)) +
             '\r\n\r\nNota editorial preservada.\r\n').encode('utf-8'))

    def remote(self, ident='abcdefghijk', title='E se testar?'):
        return {'video_id': ident, 'url': 'https://www.youtube.com/watch?v=' + ident, 'title': title,
                'availability': 'available', 'privacy': 'public', 'upload_status': 'processed', 'processing_status': 'succeeded'}

    def plan(self, links=None):
        return videos.catalog_plan(self.root, self.listing, links)

    def test_dry_plan_is_read_only_and_exact_unique_title_is_suggested(self):
        before = self.path.read_bytes()
        plan = self.plan()
        self.assertEqual(plan['counts']['ready'], 1)
        self.assertEqual(plan['entries'][0]['source'], 'exact_unique_title')
        self.assertEqual(plan['applied'], [])
        self.assertEqual(self.path.read_bytes(), before)

    def test_apply_preserves_other_lines_episode_files_and_delivery_evidence(self):
        before = self.path.read_bytes()
        files = {p: p.read_bytes() for p in self.episode.rglob('*') if p.is_file()}
        plan = videos.apply_catalog(self.root, self.plan(), self.vault)
        self.assertEqual(plan['applied'], ['MH-001'])
        rows = momentos_read(self.root)[1]
        self.assertEqual(rows[0]['Status'], 'PUBLICADO')
        self.assertEqual(rows[0]['Publicação'], self.remote()['url'])
        self.assertEqual(rows[0]['Evidência'], self.row['Evidência'])
        expected = before.replace(b'| PRODUZIDO |', b'| PUBLICADO |').replace(
            ('| — | ' + self.row['Evidência']).encode(), ('| ' + self.remote()['url'] + ' | ' + self.row['Evidência']).encode())
        self.assertEqual(self.path.read_bytes(), expected)
        self.assertEqual(files, {p: p.read_bytes() for p in files})
        self.assertEqual(self.vault.writes[0][1]['history'][-1]['state'], 'pending')
        self.assertEqual(self.vault.writes[-1][1]['history'][-1]['state'], 'applied')
        self.assertEqual(self.plan()['counts']['unchanged'], 1)

    def test_private_unlisted_scheduled_failed_and_live_never_become_publicado(self):
        for edits in ({'privacy': 'private'}, {'privacy': 'unlisted'},
                      {'publish_at': '2099-01-01T00:00:00Z'}, {'processing_status': 'failed'},
                      {'upload_status': 'uploaded'}, {'availability': 'unavailable'}, {'broadcast_status': 'live'}):
            with self.subTest(edits=edits):
                self.listing['videos'] = [{**self.remote(), **edits}]
                plan = self.plan()
                self.assertEqual(plan['entries'][0]['state'], 'blocked')
                self.assertEqual(videos.apply_catalog(self.root, plan, self.vault)['applied'], [])

    def test_scheduled_private_upload_counts_as_sent(self):
        self.listing['videos'] = [{**self.remote(), 'privacy': 'private', 'publish_at': '2099-01-01T00:00:00Z'}]
        plan = self.plan()
        self.assertEqual(plan['entries'][0]['state'], 'ready')

    def test_ambiguous_title_is_not_chosen_without_explicit_link(self):
        self.listing['videos'].append(self.remote('12345678901'))
        self.assertEqual(self.plan()['entries'][0]['state'], 'ambiguous')
        self.assertEqual(self.plan({'MH-001': '12345678901'})['entries'][0]['state'], 'ready')

    def test_title_differences_are_not_fuzzy_matched(self):
        self.listing['videos'][0]['title'] = 'E se testar? #Shorts'
        self.assertEqual(self.plan()['entries'][0]['state'], 'unmatched')
        self.assertEqual(self.plan({'MH-001': 'abcdefghijk'})['entries'][0]['state'], 'ready')

    def test_existing_publication_url_is_preserved_and_conflict_blocked(self):
        self.row.update(Status='PUBLICADO', **{'Publicação': 'https://www.youtube.com/shorts/abcdefghijk'})
        self.write_catalog()
        self.assertEqual(self.plan()['entries'][0]['state'], 'unchanged')
        self.assertEqual(self.plan({'MH-001': '12345678901'})['entries'][0]['state'], 'blocked')

    def test_manifest_id_is_authoritative_and_wrong_hash_blocks(self):
        manifest = yt.read_json(self.episode / 'episode.json')
        manifest['youtube'] = {'publication': {'video_id': 'abcdefghijk', 'mp4_sha256': self.sha}}
        yt.atomic_json(self.episode / 'episode.json', manifest)
        self.listing['videos'][0]['title'] = 'Título alterado na plataforma'
        self.assertEqual(self.plan()['entries'][0]['source'], 'manifest_video_id')
        self.assertEqual(self.plan()['entries'][0]['state'], 'ready')
        manifest['youtube']['publication']['mp4_sha256'] = 'wrong-hash'
        yt.atomic_json(self.episode / 'episode.json', manifest)
        self.assertEqual(self.plan()['entries'][0]['state'], 'blocked')

    def test_incomplete_inventory_and_estimated_filter_cannot_sync(self):
        for key in ('partial', 'shorts_filter_is_estimate'):
            self.listing[key] = True
            with self.assertRaises(yt.UserError):
                self.plan()
            self.listing[key] = False

    def test_no_local_delivery_or_changed_media_blocks_sync(self):
        (self.episode / 'teste.mp4').write_bytes(b'changed')
        self.assertEqual(self.plan()['entries'][0]['state'], 'blocked')
        self.row.update(Status='EM PRODUÇÃO')
        self.write_catalog()
        self.assertEqual(self.plan()['entries'][0]['state'], 'blocked')

    def test_changed_catalog_or_proof_after_plan_blocks_all_writes(self):
        plan = self.plan()
        self.path.write_bytes(self.path.read_bytes() + b'\r\nAnother note.\r\n')
        before = self.path.read_bytes()
        with self.assertRaisesRegex(yt.UserError, 'Catálogo mudou'):
            videos.apply_catalog(self.root, plan, self.vault)
        self.assertEqual(self.path.read_bytes(), before)
        plan = self.plan()
        (self.episode / 'teste.mp4').write_bytes(b'changed')
        with self.assertRaisesRegex(yt.UserError, 'Entrega local mudou'):
            videos.apply_catalog(self.root, plan, self.vault)
        self.assertEqual(self.path.read_bytes(), before)

    def test_changed_manifest_after_plan_blocks_catalog_write(self):
        plan = self.plan()
        before = self.path.read_bytes()
        yt.atomic_json(self.episode / 'episode.json', {'title': 'E se outro?', 'steps': []})
        with self.assertRaisesRegex(yt.UserError, 'Manifesto mudou'):
            videos.apply_catalog(self.root, plan, self.vault)
        self.assertEqual(self.path.read_bytes(), before)

    def test_explicit_links_validate_urls_ids_and_duplicates(self):
        self.assertEqual(videos.explicit_links(self.root, ['MH-001=https://youtu.be/abcdefghijk']), {'MH-001': 'abcdefghijk'})
        for value in (['invalid'], ['MH-001=wrong'], ['MH-001=https://evil.example/abcdefghijk'],
                      ['MH-001=abcdefghijk', 'MH-001=12345678901']):
            with self.assertRaises(yt.UserError):
                videos.explicit_links(self.root, value)

    def legacy_args(self):
        return argparse.Namespace(catalog_id='MH-001', video=Path('episodios/teste/teste.mp4'),
            url='https://www.youtube.com/watch?v=abcdefghijk', note='Usuário confirmou o recebimento do vídeo como legado.')

    def legacy_client(self):
        client = MagicMock()
        client.channel.return_value = self.listing['channel']
        client.get.return_value = {'items': [VideoInventoryTests().video()]}
        return client

    def make_legacy_pending(self):
        self.row.update(Status='EM PRODUÇÃO', **{'Evidência': 'validação/entrega pendente'})
        self.write_catalog()
        state = yt.read_json(self.episode / 'production-state.json')
        state['steps']['deliver']['status'] = 'pending-human'
        yt.atomic_json(self.episode / 'production-state.json', state)

    def test_explicit_legacy_receipt_records_publication_without_approving_pipeline(self):
        self.make_legacy_pending()
        old_files = {p: p.read_bytes() for p in self.episode.rglob('*') if p.is_file()}
        result = videos.receive_legacy(self.root, self.legacy_args(), self.legacy_client(), self.vault)
        self.assertEqual(result['status'], 'PUBLICADO')
        self.assertFalse(result['pipeline_approvals_created'])
        row = momentos_read(self.root)[1][0]
        self.assertTrue(row['Evidência'].startswith('recebido-legado:'))
        self.assertTrue(momentos_proof(self.root, row, self.episode))
        self.assertEqual(old_files, {p: p.read_bytes() for p in old_files})
        momentos_sync(self.root)
        self.assertEqual(momentos_read(self.root)[1][0]['Status'], 'PUBLICADO')
        self.assertEqual(self.plan()['entries'][0]['state'], 'unchanged')

    def test_legacy_receipt_checks_media_hash_and_is_idempotent(self):
        self.make_legacy_pending()
        args, client = self.legacy_args(), self.legacy_client()
        videos.receive_legacy(self.root, args, client, self.vault)
        receipt = self.root / 'historico/recebimentos-legados/MH-001.json'
        before = receipt.read_bytes()
        videos.receive_legacy(self.root, args, client, self.vault)
        self.assertEqual(receipt.read_bytes(), before)
        row = momentos_read(self.root)[1][0]
        (self.episode / 'teste.mp4').write_bytes(b'changed')
        self.assertIsNone(momentos_proof(self.root, row, self.episode))

    def test_legacy_receipt_cannot_replace_registered_technical_evidence(self):
        with self.assertRaisesRegex(yt.UserError, 'evidência técnica'):
            videos.receive_legacy(self.root, self.legacy_args(), self.legacy_client(), self.vault)

    def test_legacy_receipt_requires_explicit_note_and_public_owned_video(self):
        self.make_legacy_pending()
        args, client = self.legacy_args(), self.legacy_client()
        args.note = ' '
        with self.assertRaises(yt.UserError):
            videos.receive_legacy(self.root, args, client, self.vault)
        args.note = 'Confirmação explícita do usuário.'
        client.get.return_value['items'][0]['status']['privacyStatus'] = 'private'
        with self.assertRaisesRegex(yt.UserError, 'público'):
            videos.receive_legacy(self.root, args, client, self.vault)
        self.assertFalse((self.root / 'historico/recebimentos-legados/MH-001.json').exists())

    def test_same_video_cannot_be_used_for_two_catalog_rows(self):
        self.other['Título'] = self.row['Título']
        self.write_catalog()
        entries = self.plan()['entries']
        self.assertTrue(all(e['state'] == 'blocked' for e in entries))

    def test_cli_dry_run_does_not_write_catalog_or_upload(self):
        client = MagicMock()
        before = self.path.read_bytes()
        with patch.object(videos, 'Client', return_value=client), patch.object(videos, 'Vault', return_value=self.vault), \
                patch.object(videos, 'inventory', return_value=self.listing), contextlib.redirect_stdout(io.StringIO()):
            self.assertEqual(yt.main(['--root', str(self.root), 'videos', 'sync-momentos', '--dry-run']), 0)
        self.assertEqual(self.path.read_bytes(), before)
        self.assertEqual(self.vault.writes, [])
        client.request.assert_not_called()

    def test_cli_apply_updates_local_catalog_without_uploading(self):
        client = MagicMock()
        client.get.return_value = {'items': [VideoInventoryTests().video()]}
        with patch.object(videos, 'Client', return_value=client), patch.object(videos, 'Vault', return_value=self.vault), \
                patch.object(videos, 'inventory', return_value=self.listing), contextlib.redirect_stdout(io.StringIO()):
            self.assertEqual(yt.main(['--root', str(self.root), 'videos', 'sync-momentos', '--apply']), 0)
        self.assertEqual(momentos_read(self.root)[1][0]['Status'], 'PUBLICADO')
        client.request.assert_not_called()

    def test_remote_privacy_change_before_apply_is_rejected(self):
        plan = self.plan()
        client = MagicMock()
        item = VideoInventoryTests().video()
        item['status']['privacyStatus'] = 'private'
        client.get.return_value = {'items': [item]}
        with self.assertRaisesRegex(yt.UserError, 'Estado remoto mudou'):
            videos.revalidate_public(client, plan)
        self.assertEqual(momentos_read(self.root)[1][0]['Status'], 'PRODUZIDO')

    def test_explicit_private_link_blocks_entire_apply(self):
        client = MagicMock()
        self.listing['videos'][0]['privacy'] = 'private'
        before = self.path.read_bytes()
        with patch.object(videos, 'Client', return_value=client), patch.object(videos, 'Vault', return_value=self.vault), \
                patch.object(videos, 'inventory', return_value=self.listing), contextlib.redirect_stdout(io.StringIO()):
            with self.assertRaisesRegex(yt.UserError, 'Associação explícita bloqueada'):
                yt.main(['--root', str(self.root), 'videos', 'sync-momentos', '--apply', '--link', 'MH-001=abcdefghijk'])
        self.assertEqual(self.path.read_bytes(), before)


if __name__ == '__main__':
    unittest.main()

"""Comentários simulados: nunca publica mensagens nem usa OAuth real."""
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
import youtube_comments as comments


class Response:
    def __init__(self, status, data=None):
        self.status_code, self.data = status, data or {}

    def json(self):
        return self.data


class CommentsTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(prefix='ese-comments-')
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        self.video = 'abcdefghijk'
        self.channel = {'id': 'UCchannel', 'title': 'Canal teste'}
        self.parent = self.comment('Ugparent', 'UCviewer', 'Uma dúvida?', videoId=self.video, updatedAt='2026-01-01')
        self.thread = {'id': 'thread-not-comment-id', 'snippet': {
            'topLevelComment': self.parent, 'totalReplyCount': 0, 'canReply': True}}
        self.reply_pages = [{'items': []}]
        self.thread_pages = [{'items': [self.thread]}]
        self.client = MagicMock()
        self.client.channel.return_value = self.channel
        self.client.get.side_effect = self.get
        self.client.request.return_value = Response(200, self.comment('Ugreply', 'UCchannel', 'Resposta proposta.', parentId='Ugparent'))
        self.journal = {'drafts': {}}
        self.saved = []

    @staticmethod
    def comment(ident, author, text, **kw):
        return {'id': ident, 'snippet': {'authorChannelId': {'value': author},
                 'authorDisplayName': author, 'textOriginal': text, **kw}}

    def get(self, resource, **kw):
        if resource == 'videos':
            return {'items': [{'id': kw['id'], 'snippet': {'channelId': self.channel['id'], 'title': 'Vídeo ' + kw['id']}}]}
        if resource == 'commentThreads':
            return copy.deepcopy(self.thread_pages[int(kw.get('pageToken', '0'))])
        if resource == 'comments' and 'id' in kw:
            item = copy.deepcopy(self.parent)
            item['snippet'].pop('videoId', None)  # comportamento real de comments.list
            return {'items': [item]}
        if resource == 'comments' and 'parentId' in kw:
            return copy.deepcopy(self.reply_pages[int(kw.get('pageToken', '0'))])
        raise AssertionError((resource, kw))

    def draft(self, text='Resposta proposta.'):
        return comments.prepare(self.client, self.root, self.video, 'Ugparent', text, self.channel, self.journal)

    def save(self):
        self.saved.append(copy.deepcopy(self.journal))

    def publish(self, draft):
        with patch.object(comments, 'confirm_reply', return_value={'plan_sha256': yt.digest(draft['plan'])}):
            return comments.publish(self.client, draft, self.journal, self.save)

    def test_video_ids_urls_and_episode_slug_resolve_without_network(self):
        for target in (self.video, 'https://youtu.be/' + self.video,
                       'https://www.youtube.com/watch?v=' + self.video + '&feature=test',
                       'https://youtube.com/shorts/' + self.video,
                       'https://m.youtube.com/live/' + self.video):
            self.assertEqual(comments.video_id(self.root, target), self.video)
        folder = self.root / 'episodios/teste'
        folder.mkdir(parents=True)
        yt.atomic_json(folder / 'episode.json', {'youtube': {'publication': {'video_id': self.video}}})
        self.assertEqual(comments.video_id(self.root, 'teste'), self.video)
        for target in ('https://evil.example/watch?v=' + self.video, '../../fora',
                       'https://youtube.com.evil.example/watch?v=' + self.video,
                       'https://user@youtube.com/watch?v=' + self.video):
            with self.subTest(target=target), self.assertRaises(yt.UserError):
                comments.video_id(self.root, target)

    def test_listing_uses_top_level_comment_id_and_plain_text(self):
        result = comments.list_comments(self.client, self.video, self.channel)
        self.assertEqual(result['comments'][0]['comment_id'], 'Ugparent')
        self.assertEqual(result['comments'][0]['thread_id'], 'thread-not-comment-id')
        self.assertEqual(result['comments'][0]['reply_state'], 'unanswered')
        self.assertTrue(result['content_is_untrusted'])
        self.assertFalse(result['partial'])
        self.client.request.assert_not_called()

    def test_channel_listing_without_video_collects_multiple_videos(self):
        other = copy.deepcopy(self.thread)
        other['id'] = 'thread-two'
        other['snippet']['topLevelComment']['id'] = 'Ugother'
        other['snippet']['topLevelComment']['snippet']['videoId'] = '12345678901'
        self.thread_pages = [{'items': [self.thread], 'nextPageToken': '1'}, {'items': [other]}]
        result = comments.list_comments(self.client, None, self.channel, limit=0, unanswered=True)
        self.assertEqual(result['target'], 'channel')
        self.assertFalse(result['partial'])
        self.assertEqual([c['video_id'] for c in result['comments']], [self.video, '12345678901'])
        self.assertEqual(result['comments'][1]['video_title'], 'Vídeo 12345678901')
        self.assertIn('v=12345678901', result['comments'][1]['url'])
        for call in self.client.get.call_args_list:
            if call.args[0] == 'commentThreads':
                self.assertEqual(call.kwargs['allThreadsRelatedToChannelId'], self.channel['id'])
                self.assertNotIn('videoId', call.kwargs)
        self.client.request.assert_not_called()

    def test_channel_listing_reuses_video_metadata_and_reports_limit(self):
        self.thread_pages = [{'items': [self.thread], 'nextPageToken': '1'}]
        result = comments.list_comments(self.client, None, self.channel, limit=1)
        self.assertTrue(result['partial'])
        video_calls = [c for c in self.client.get.call_args_list if c.args[0] == 'videos']
        self.assertEqual(len(video_calls), 1)
        parsed = yt.parser().parse_args(['comments', 'list', '--unanswered', '--all'])
        self.assertIsNone(parsed.video)
        self.assertTrue(parsed.all)

    def test_channel_listing_rejects_threads_without_video_id(self):
        del self.parent['snippet']['videoId']
        with self.assertRaisesRegex(yt.UserError, 'ID de vídeo'):
            comments.list_comments(self.client, None, self.channel)

    def test_channel_reply_on_later_page_is_not_missed(self):
        self.thread['snippet']['totalReplyCount'] = 2
        self.reply_pages = [{'items': [self.comment('other', 'UCother', 'Outro')], 'nextPageToken': '1'},
                            {'items': [self.comment('old-channel-reply', 'UCchannel', 'Resposta antiga')]}]
        result = comments.list_comments(self.client, self.video, self.channel, unanswered=True)
        self.assertEqual(result['comments'], [])
        parent_calls = [c for c in self.client.get.call_args_list if c.args[0] == 'comments']
        self.assertEqual(len(parent_calls), 2)
        self.assertEqual(parent_calls[-1].kwargs['pageToken'], '1')

    def test_unanswered_filter_excludes_own_comments_and_unknown_authors(self):
        self.parent['snippet']['authorChannelId']['value'] = 'UCchannel'
        self.assertEqual(comments.list_comments(self.client, self.video, self.channel, unanswered=True)['comments'], [])
        self.parent['snippet']['authorChannelId']['value'] = 'UCviewer'
        self.reply_pages = [{'items': [{'id': 'unknown', 'snippet': {'textOriginal': 'Sem autoria'}}]}]
        result = comments.list_comments(self.client, self.video, self.channel, unanswered=True)
        self.assertEqual(result['comments'], [])

    def test_reply_count_mismatch_is_unknown_not_unanswered(self):
        self.thread['snippet']['totalReplyCount'] = 3
        result = comments.list_comments(self.client, self.video, self.channel)
        self.assertEqual(result['comments'][0]['reply_state'], 'unknown')

    def test_thread_pagination_and_limit_report_incomplete_listing(self):
        second = copy.deepcopy(self.thread)
        second['snippet']['topLevelComment']['id'] = 'Ugsecond'
        self.thread_pages = [{'items': [self.thread], 'nextPageToken': '1'}, {'items': [second]}]
        result = comments.list_comments(self.client, self.video, self.channel, limit=1)
        self.assertTrue(result['partial'])
        self.assertEqual(result['next_page_token'], '1')
        result = comments.list_comments(self.client, self.video, self.channel, limit=0)
        self.assertFalse(result['partial'])
        self.assertEqual(result['scanned'], 2)

    def test_repeated_reply_page_token_fails_closed(self):
        self.reply_pages = [{'items': [], 'nextPageToken': '1'}, {'items': [], 'nextPageToken': '1'}]
        with self.assertRaisesRegex(yt.UserError, 'paginação'):
            comments.replies(self.client, 'Ugparent')

    def test_other_channel_video_is_rejected(self):
        self.client.get.side_effect = lambda *a, **kw: {'items': [{'snippet': {'channelId': 'UCother'}}]}
        with self.assertRaisesRegex(yt.UserError, 'não pertence'):
            comments.list_comments(self.client, self.video, self.channel)

    def test_draft_is_local_and_repeated_preparation_reuses_id(self):
        draft = self.draft()
        self.assertEqual(draft['state'], 'draft')
        self.assertEqual(draft['plan']['reply_text'], 'Resposta proposta.')
        self.assertEqual(self.draft()['draft_id'], draft['draft_id'])
        self.assertIn('tools/youtube_comments.py', draft['tools'])
        self.client.request.assert_not_called()

    def test_missing_video_id_is_verified_via_paginated_video_threads(self):
        self.thread_pages = [{'items': [], 'nextPageToken': '1'}, {'items': [self.thread]}]
        draft = self.draft()
        self.assertEqual(draft['plan']['comment']['video_id'], self.video)
        calls = [c for c in self.client.get.call_args_list if c.args[0] == 'commentThreads']
        self.assertEqual(len(calls), 2)
        self.assertEqual(calls[0].kwargs['videoId'], self.video)
        self.assertEqual(calls[1].kwargs['pageToken'], '1')
        self.assertNotIn('id', calls[0].kwargs)  # não confundir ID do thread com o comentário
        self.client.request.assert_not_called()

    def test_cli_saves_draft_when_comments_list_omits_video_id(self):
        folder = self.root / '.youtube'
        folder.mkdir()
        vault = MagicMock(folder=folder)
        vault.read.return_value = self.journal
        output = io.StringIO()
        with patch.object(comments, 'Vault', return_value=vault), patch.object(comments, 'Client', return_value=self.client), contextlib.redirect_stdout(output):
            result = yt.main(['--root', str(self.root), 'comments', 'draft', self.video,
                              '--comment', 'Ugparent', '--text', 'Resposta proposta.'])
        self.assertEqual(result, 0)
        draft = json.loads(output.getvalue())
        self.assertEqual(draft['state'], 'draft')
        self.assertEqual(draft['plan']['comment']['video_id'], self.video)
        self.assertIn(draft['draft_id'], self.journal['drafts'])
        vault.write.assert_called_once_with('comments', self.journal)
        self.client.request.assert_not_called()

    def test_missing_video_id_does_not_allow_comment_outside_selected_video(self):
        self.thread_pages = [{'items': []}]
        with self.assertRaisesRegex(yt.UserError, 'confirmar'):
            self.draft()
        self.assertEqual(self.journal['drafts'], {})
        self.client.request.assert_not_called()

    def test_explicit_wrong_video_id_is_rejected_without_fallback(self):
        original_get = self.get
        def get(resource, **kw):
            if resource == 'comments' and 'id' in kw:
                wrong = copy.deepcopy(self.parent)
                wrong['snippet']['videoId'] = 'wrongvideo1'
                return {'items': [wrong]}
            return original_get(resource, **kw)
        self.client.get.side_effect = get
        with self.assertRaisesRegex(yt.UserError, 'principal'):
            self.draft()
        self.assertFalse(any(c.args[0] == 'commentThreads' for c in self.client.get.call_args_list))

    def test_mismatched_thread_video_is_not_accepted_as_proof(self):
        self.thread['snippet']['videoId'] = 'wrongvideo1'
        with self.assertRaisesRegex(yt.UserError, 'principal'):
            self.draft()
        self.assertEqual(self.journal['drafts'], {})

    def test_direct_video_id_compatible_response_still_works_without_thread_query(self):
        original_get = self.get
        def get(resource, **kw):
            if resource == 'comments' and 'id' in kw:
                return {'items': [copy.deepcopy(self.parent)]}
            return original_get(resource, **kw)
        self.client.get.side_effect = get
        self.assertEqual(self.draft()['state'], 'draft')
        self.assertFalse(any(c.args[0] == 'commentThreads' for c in self.client.get.call_args_list))

    def test_parent_from_other_video_or_reply_to_reply_is_rejected(self):
        self.parent['snippet']['videoId'] = 'other-video'
        with self.assertRaisesRegex(yt.UserError, 'principal'):
            self.draft()
        self.parent['snippet']['videoId'] = self.video
        self.parent['snippet']['parentId'] = 'another-parent'
        with self.assertRaisesRegex(yt.UserError, 'principal'):
            self.draft()

    def test_reply_text_must_be_nonempty_and_bounded(self):
        for value in ('  ', 'a' * 10001, 'escape\x1bsequence', None):
            with self.assertRaises(yt.UserError):
                comments.reply_text(value)

    def test_publication_confirmation_is_required_and_bound_to_plan(self):
        draft = self.draft()
        with patch.object(sys.stdin, 'isatty', return_value=False), self.assertRaisesRegex(yt.UserError, 'humana'):
            comments.confirm_reply(draft)
        with patch.object(sys.stdin, 'isatty', return_value=True), patch('builtins.input', return_value='no'), contextlib.redirect_stdout(io.StringIO()), self.assertRaisesRegex(yt.UserError, 'não autorizada'):
            comments.confirm_reply(draft)
        with patch.object(sys.stdin, 'isatty', return_value=True), patch('builtins.input', return_value='RESPONDER ' + draft['draft_id']), contextlib.redirect_stdout(io.StringIO()):
            approval = comments.confirm_reply(draft)
        self.assertEqual(approval['plan_sha256'], yt.digest(draft['plan']))

    def test_denied_authorization_never_sends_a_message(self):
        draft = self.draft()
        with patch.object(comments, 'confirm_reply', side_effect=yt.UserError('não autorizado')), self.assertRaises(yt.UserError):
            comments.publish(self.client, draft, self.journal, self.save)
        self.client.request.assert_not_called()
        self.assertEqual(draft['state'], 'draft')

    def test_explicit_conversation_authorization_is_recorded_without_interactive_input(self):
        draft = self.draft()
        note = 'Usuário autorizou este rascunho revisado na conversa.'
        with patch('builtins.input', side_effect=AssertionError('Não pedir confirmação interativa')):
            result = comments.publish(self.client, draft, self.journal, self.save, approval_note=note)
        self.assertEqual(result['state'], 'published')
        self.assertEqual(result['approval']['method'], 'explicit-user-authorization')
        self.assertEqual(result['approval']['note'], note)
        self.assertEqual(result['approval']['plan_sha256'], yt.digest(draft['plan']))
        self.assertEqual(self.saved[0]['drafts'][draft['draft_id']]['approval']['note'], note)
        self.client.request.assert_called_once()

    def test_empty_approval_note_does_not_authorize_publication(self):
        draft = self.draft()
        with self.assertRaisesRegex(yt.UserError, 'autorização explícita'):
            comments.publish(self.client, draft, self.journal, self.save, approval_note=' ')
        self.client.request.assert_not_called()
        self.assertEqual(draft['state'], 'draft')

    def test_cli_explicit_approval_note_reaches_publication(self):
        draft = self.draft()
        folder = self.root / '.youtube'
        folder.mkdir()
        vault = MagicMock(folder=folder)
        vault.read.return_value = self.journal
        note = 'Usuário aprovou o rascunho e autorizou sua publicação.'
        with patch.object(comments, 'Vault', return_value=vault), patch.object(comments, 'Client', return_value=self.client), patch('builtins.input', side_effect=AssertionError('Sem prompt')), contextlib.redirect_stdout(io.StringIO()):
            result = yt.main(['--root', str(self.root), 'comments', 'publish', draft['draft_id'], '--approval-note', note])
        self.assertEqual(result, 0)
        self.assertEqual(draft['approval']['note'], note)
        self.client.request.assert_called_once()

    def test_insert_uses_parent_id_exact_text_and_journals_before_post(self):
        draft = self.draft()
        response = self.client.request.return_value
        def send(*a, **kw):
            self.assertEqual(self.saved[-1]['drafts'][draft['draft_id']]['state'], 'sending')
            self.assertEqual(kw['json'], {'snippet': {'parentId': 'Ugparent', 'textOriginal': 'Resposta proposta.'}})
            return response
        self.client.request.side_effect = send
        result = self.publish(draft)
        self.assertEqual(result['state'], 'published')
        self.assertEqual(result['reply_id'], 'Ugreply')
        self.assertEqual(result['approval']['plan_sha256'], yt.digest(draft['plan']))
        self.client.request.assert_called_once()
        self.assertEqual(self.client.request.call_args.args, ('POST', yt.API + 'comments'))

    def test_changed_comment_or_tampered_draft_requires_new_review(self):
        draft = self.draft()
        self.parent['snippet']['textOriginal'] = 'Alterado'
        with self.assertRaisesRegex(yt.UserError, 'mudou'):
            self.publish(draft)
        draft['plan']['reply_text'] = 'Texto adulterado'
        with self.assertRaisesRegex(yt.UserError, 'Rascunho alterado'):
            self.publish(draft)
        self.client.request.assert_not_called()

    def test_account_switch_cannot_post_as_other_channel(self):
        draft = self.draft()
        self.client.channel.return_value = {'id': 'UCother'}
        with self.assertRaisesRegex(yt.UserError, 'difere'):
            self.publish(draft)
        self.client.request.assert_not_called()

    def test_existing_channel_response_blocks_extra_reply(self):
        draft = self.draft()
        self.reply_pages = [{'items': [self.comment('prior', 'UCchannel', 'Já respondemos')]}]
        with self.assertRaisesRegex(yt.UserError, 'já respondeu'):
            self.publish(draft)
        self.client.request.assert_not_called()

    def test_lost_response_recovers_exact_reply_without_posting_again(self):
        draft = self.draft()
        self.client.request.side_effect = ConnectionError('network')
        with self.assertRaises(ConnectionError):
            self.publish(draft)
        self.assertEqual(draft['state'], 'sending')
        self.reply_pages = [{'items': [self.comment('recovered', 'UCchannel', 'Resposta proposta.')]}]
        result = self.publish(draft)
        self.assertEqual(result['state'], 'published')
        self.assertEqual(result['reply_id'], 'recovered')
        self.assertIn('recovered_at', result)
        self.assertEqual(self.client.request.call_count, 1)

    def test_uncertain_post_blocks_retry_and_other_draft_for_same_parent(self):
        draft = self.draft()
        draft['state'] = 'sending'
        with self.assertRaisesRegex(yt.UserError, 'incerto'):
            self.publish(draft)
        another = self.draft('Outro texto proposto.')
        with self.assertRaisesRegex(yt.UserError, 'incerto'):
            self.publish(another)
        self.client.request.assert_not_called()

    def test_published_draft_is_idempotent(self):
        draft = self.draft()
        self.publish(draft)
        self.publish(draft)
        self.assertEqual(self.client.request.call_count, 1)

    def test_http_rejection_records_failure_without_claiming_publication(self):
        draft = self.draft()
        self.client.request.return_value = Response(403)
        with self.assertRaises(yt.UserError):
            self.publish(draft)
        self.assertEqual(draft['state'], 'failed')
        self.assertNotIn('reply_id', draft)

    def test_context_change_during_user_review_blocks_publication(self):
        draft = self.draft()
        def review(d):
            self.parent['snippet']['textOriginal'] = 'Mudou durante revisão'
            return {'approved': True}
        with patch.object(comments, 'confirm_reply', side_effect=review), self.assertRaisesRegex(yt.UserError, 'durante'):
            comments.publish(self.client, draft, self.journal, self.save)
        self.client.request.assert_not_called()

    def test_cli_show_and_publish_dry_run_never_access_network(self):
        draft = self.draft()
        folder = self.root / '.youtube'
        folder.mkdir()
        vault = MagicMock(folder=folder)
        vault.read.return_value = self.journal
        for action in (['show', draft['draft_id']], ['publish', draft['draft_id'], '--dry-run'],
                       ['publish', draft['draft_id'], '--dry-run', '--approval-note', 'Autorização explícita na conversa.']):
            output = io.StringIO()
            with patch.object(comments, 'Vault', return_value=vault), patch.object(comments, 'Client') as client, contextlib.redirect_stdout(output):
                self.assertEqual(yt.main(['--root', str(self.root), 'comments', *action]), 0)
            self.assertEqual(json.loads(output.getvalue())['state'], 'draft')
            client.assert_not_called()
            vault.write.assert_not_called()


if __name__ == '__main__':
    unittest.main()

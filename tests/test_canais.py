"""Raiz do motor × raiz do canal (tools/canais.py), em pastas temporárias."""
import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'tools'))
import ambiente  # noqa: E402
import canais  # noqa: E402


class ChannelRootTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.base = Path(self.tmp.name).resolve()
        for name, data in (('e_se', {}), ('outro', {'channel_id': 'outro'}), ('errado', {'channel_id': 'x'})):
            self.write(f'canais/{name}/config/canal.json', json.dumps(data))
        self.write('tools/tecnico.py', '')
        self.write('config/ambiente.local.json', json.dumps({'lemo_root': 'X:/lemo'}))

    def write(self, name, text):
        path = self.base / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding='utf-8')
        return path

    def test_default_and_alias(self):
        default = self.base / 'canais/e_se'
        for channel in (None, 'e_se', 'ese'):
            self.assertEqual(canais.select(self.base, channel), default)
        self.assertEqual(canais.select(default, 'outro'), self.base / 'canais/outro')

    def test_rejects_unknown_or_mismatched_channel(self):
        for channel in ('errado', 'ausente', '../x', ''):
            with self.subTest(channel=channel), self.assertRaises(ValueError):
                canais.select(self.base, channel)

    def test_shared_file_falls_back_to_engine_but_never_for_episodes(self):
        root = self.base / 'canais/outro'
        self.assertEqual(canais.shared_file(root, root / 'tools/tecnico.py'), self.base / 'tools/tecnico.py')
        own = root / 'config/canal.json'
        self.assertEqual(canais.shared_file(root, own), own)
        self.write('episodios/a/x.txt', '')
        self.assertEqual(canais.shared_file(root, root / 'episodios/a/x.txt'), root / 'episodios/a/x.txt')

    def test_environment_inherited_from_engine(self):
        config = ambiente.read_config(self.base / 'canais/outro')
        self.assertEqual((config['lemo_root'], config['shared_root']), ('X:/lemo', str(self.base)))

    def test_pop_channel_anywhere(self):
        self.assertEqual(canais.pop_channel(['videos', '--canal', 'outro', 'list']), ('outro', ['videos', 'list']))
        self.assertEqual(canais.pop_channel(['--canal=outro']), ('outro', []))


if __name__ == '__main__':
    unittest.main()

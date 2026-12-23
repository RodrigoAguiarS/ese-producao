"""Seleção do backend e isolamento do cache ASR, sem modelo/rede/GPU."""
from pathlib import Path
import sys
import tempfile
from types import SimpleNamespace
import unittest
from unittest.mock import Mock, patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'tools'))
from tecnico import transcribe


class AsrDevice(unittest.TestCase):
    def test_cpu_cuda_cache_and_invalid_device(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            audio = root / 'sample.wav'
            audio.write_bytes(b'test audio')
            p = SimpleNamespace(root=root, env={}, manifest={'params': {}})
            factory = Mock()
            factory.return_value.transcribe.return_value = ([], None)
            with patch.dict(sys.modules, faster_whisper=SimpleNamespace(WhisperModel=factory)), \
                    patch('tecnico.importlib.metadata.version', return_value='test'):
                cpu = transcribe(p, [('sample', audio)])
                factory.assert_called_once_with('small', device='cpu', compute_type='int8')
                p.env['asr_device'] = 'cuda'
                cuda = transcribe(p, [('sample', audio)])
                self.assertEqual(factory.call_count, 2)
                factory.assert_called_with('small', device='cuda', compute_type='float16')
                transcribe(p, [('sample', audio)])
                self.assertEqual(factory.call_count, 2)
                self.assertNotEqual(cpu['sample']['settings'], cuda['sample']['settings'])
                p.env['asr_device'] = 'invalid'
                with self.assertRaisesRegex(ValueError, 'asr_device'):
                    transcribe(p, [('sample', audio)])


if __name__ == '__main__':
    unittest.main()

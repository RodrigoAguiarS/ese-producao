"""Per-take cache around Lemo's existing Edge TTS tool; no Lemo writes.

Downloads occur ONLY when invoked for production with missing/invalid takes.
The orchestrator's own Python needs only the standard library.
"""
import argparse
import importlib.metadata
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

from cache import atomic_json, digest, digest_file, inside, read_json


def valid_wav(path):
    try:
        with wave.open(str(path), 'rb') as audio:
            return audio.getnframes() > 0 and audio.getframerate() > 0
    except (wave.Error, EOFError, OSError):
        return False


def generate(root, episode):
    root = Path(root).resolve(); episode = Path(episode).resolve()
    if not inside(episode, root / 'episodios'):
        raise ValueError('Episódio fora da pasta de produção.')
    env = read_json(root / 'config/ambiente.local.json')
    lib = Path(env['lemo_root']).resolve()
    if inside(episode, lib):
        raise ValueError('Não gerar dentro do Lemo.')
    params = read_json(episode / 'episode.json')['params']
    lines = read_json(episode / 'lines.json')
    if not isinstance(lines, list) or not lines:
        raise ValueError('lines.json precisa conter falas, com id e text.')
    ids = set()
    for line in lines:
        if not re.fullmatch(r'[a-zA-Z0-9_-]+', str(line.get('id', ''))) or line['id'] in ids:
            raise ValueError('ID inválido ou duplicado em lines.json.')
        if not isinstance(line.get('text'), str) or not line['text'].strip():
            raise ValueError('Texto vazio em ' + line['id'])
        ids.add(line['id'])
    generator = lib / 'core/tts/tts_zh.py'
    tools = [generator, root / 'tools/voz.py', root / 'tools/cache.py']
    engine = {str(p): digest_file(p) for p in tools}
    try:
        engine['edge-tts-version'] = importlib.metadata.version('edge-tts')
    except importlib.metadata.PackageNotFoundError:
        engine['edge-tts-version'] = 'not-installed'
    engine['python-version'] = sys.version
    ff = subprocess.run([env['ffmpeg'], '-version'], capture_output=True, text=True, check=True)
    environment = os.environ.copy()
    environment.update(PYTHONUTF8='1', PYTHONIOENCODING='utf-8', PYTHONDONTWRITEBYTECODE='1')
    environment['PATH'] = str(Path(env['ffmpeg']).parent) + os.pathsep + environment.get('PATH', '')
    voice_dir = episode / 'audio/voice'; voice_dir.mkdir(parents=True, exist_ok=True)
    cache_dir = root / 'cache/voice'; cache_dir.mkdir(parents=True, exist_ok=True)
    durations = {}; hits = 0
    for line in lines:
        voice = line.get('voice', params['voice'])
        rate = line.get('rate', params['rate'])
        pitch = line.get('pitch', params['pitch'])
        say = line.get('say', line['text'])
        if not isinstance(say, str) or not say.strip():
            raise ValueError('say inválido em ' + line['id'])
        key = digest({'say': say, 'voice': voice, 'rate': rate, 'pitch': pitch,
                      'engine': engine, 'python': env['python'], 'ffmpeg': ff.stdout.splitlines()[0]})
        cached = cache_dir / (key + '.wav'); meta = cache_dir / (key + '.json')
        good = False
        if cached.exists() and meta.exists() and valid_wav(cached):
            try:
                good = read_json(meta)['sha256'] == digest_file(cached)
            except (ValueError, KeyError, OSError):
                pass
        if good:
            hits += 1
        else:
            # Unique workdir prevents collisions and never stores inputs in the library.
            with tempfile.TemporaryDirectory(prefix='voice-', dir=cache_dir) as work:
                work = Path(work)
                atomic_json(work / 'lines.json', [{'id': 'take', 'text': line['text'], 'say': say,
                                                 'voice': voice, 'rate': rate, 'pitch': pitch}])
                command = [env['python'], '-B', str(generator), str(work / 'lines.json'), str(work / 'out')]
                subprocess.run(command, env=environment, check=True, timeout=180)
                wav = work / 'out/take.wav'
                if not valid_wav(wav):
                    raise ValueError('TTS não produziu WAV válido: ' + line['id'])
                # Core's output is normal PCM. Cache is published only after success.
                tmp = work / 'complete.wav'; shutil.copyfile(wav, tmp); os.replace(tmp, cached)
                atomic_json(meta, {'sha256': digest_file(cached), 'voice': voice, 'rate': rate, 'pitch': pitch})
        destination = voice_dir / (line['id'] + '.wav')
        if not destination.exists() or digest_file(destination) != digest_file(cached):
            fd, tmp = tempfile.mkstemp(prefix=line['id'] + '-', suffix='.tmp', dir=voice_dir)
            os.close(fd)
            try:
                shutil.copyfile(cached, tmp); os.replace(tmp, destination)
            finally:
                if os.path.exists(tmp):
                    os.unlink(tmp)
        with wave.open(str(destination), 'rb') as wav:
            durations[line['id']] = round(wav.getnframes() / wav.getframerate(), 6)
    atomic_json(voice_dir / 'dur.json', durations)
    print(json.dumps({'takes': len(lines), 'cache_hits': hits, 'generated': len(lines) - hits}, ensure_ascii=False))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root', type=Path, required=True)
    parser.add_argument('--episode', type=Path, required=True)
    args = parser.parse_args()
    try:
        generate(args.root, args.episode)
    except (ValueError, OSError, subprocess.SubprocessError) as exc:
        sys.exit(str(exc))

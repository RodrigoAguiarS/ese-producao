"""Edge TTS or ElevenLabs, with per-take cache; no Lemo writes.

Downloads occur ONLY when invoked for production with missing/invalid takes.
The orchestrator's own Python needs only the standard library.
"""
import argparse
import importlib.metadata
import json
import math
import os
import re
import shutil
import subprocess
import sys
import tempfile
import wave
import urllib.error
import urllib.request
from pathlib import Path

import canais
import ambiente
from cache import atomic_json, digest, digest_file, inside, read_json


def valid_wav(path):
    try:
        with wave.open(str(path), 'rb') as audio:
            return audio.getnframes() > 0 and audio.getframerate() > 0
    except (wave.Error, EOFError, OSError):
        return False


def elevenlabs_api_key():
    """Read the secret without copying it into manifests, logs or cache keys."""
    key = os.environ.get('ELEVENLABS_API_KEY', '').strip()
    if not key and os.name == 'nt':
        import winreg
        try:
            with winreg.OpenKey(winreg.HKEY_CURRENT_USER, 'Environment') as reg:
                key = winreg.QueryValueEx(reg, 'ELEVENLABS_API_KEY')[0].strip()
        except OSError:
            pass
    if not key:
        raise ValueError('Configure ELEVENLABS_API_KEY no ambiente local; não coloque a chave no episódio.')
    return key


def _cached_file(path, meta):
    try:
        return path.is_file() and path.stat().st_size > 0 and read_json(meta)['sha256'] == digest_file(path)
    except (OSError, ValueError, KeyError):
        return False


def _elevenlabs_jobs(root, params, lines):
    cfg = params.get('elevenlabs') or {}
    if not isinstance(cfg, dict) or set(cfg) - {'model_id', 'voice_settings', 'max_new_characters', 'context'}:
        raise ValueError('params.elevenlabs aceita model_id, voice_settings, max_new_characters e context.')
    context = cfg.get('context', False)
    if type(context) is not bool:
        raise ValueError('params.elevenlabs.context deve ser true ou false.')
    model = cfg.get('model_id', 'eleven_multilingual_v2')
    if not isinstance(model, str) or not re.fullmatch(r'[a-z0-9_]+', model):
        raise ValueError('model_id da ElevenLabs inválido.')
    limit = cfg.get('max_new_characters', 0)
    if type(limit) is not int or limit < 0:
        raise ValueError('max_new_characters deve ser inteiro não negativo.')
    jobs = []
    for n, line in enumerate(lines):
        voice = line.get('voice', params.get('voice'))
        if not isinstance(voice, str) or not re.fullmatch(r'[a-zA-Z0-9]{20,64}', voice):
            raise ValueError('ElevenLabs exige voice ID em params.voice ou na fala ' + line['id'])
        if 'rate' in line or 'pitch' in line:
            raise ValueError('ElevenLabs usa elevenlabs_voice_settings.speed, não rate/pitch: ' + line['id'])
        overrides = line.get('elevenlabs_voice_settings', {})
        settings = cfg.get('voice_settings', {})
        if not isinstance(settings, dict) or not isinstance(overrides, dict):
            raise ValueError('voice_settings precisa ser um objeto.')
        settings = dict(stability=0.5, similarity_boost=0.75, speed=1.0) | settings | overrides
        ranges = {'stability': (0, 1), 'similarity_boost': (0, 1), 'style': (0, 1), 'speed': (0.7, 1.2)}
        for name, value in settings.items():
            if name == 'use_speaker_boost' and isinstance(value, bool):
                continue
            if name not in ranges or type(value) not in (int, float) or not math.isfinite(value):
                raise ValueError('Ajuste de voz ElevenLabs inválido: ' + name)
            lo, hi = ranges[name]
            if not lo <= value <= hi:
                raise ValueError(f'{name} deve ficar entre {lo} e {hi}.')
        say = line.get('say', line['text'])
        if not isinstance(say, str) or not say.strip():
            raise ValueError('say inválido em ' + line['id'])
        payload = {'text': say, 'model_id': model, 'voice_settings': settings}
        # Stable remote identity: changes to orchestration code must not buy the same speech again.
        identity = {'provider': 'elevenlabs', 'voice': voice, 'payload': payload,
                    'output_format': 'mp3_44100_128'}
        if context:
            identity['context'] = True  # tomada com contexto não se confunde com a gravada sem ele
        key = digest(identity)
        if context:
            # As falas vizinhas dão continuidade de entonação. Entram depois da chave: refazer uma fala
            # não recompra as duas ao lado.
            for field, near in (('previous_text', n - 1), ('next_text', n + 1)):
                if 0 <= near < len(lines):
                    payload[field] = lines[near].get('say', lines[near]['text'])
        folder = root / 'cache/voice/elevenlabs'
        source = folder / (key + '.mp3')
        source_meta = folder / (key + '.json')
        pending = folder / (key + '.pending.json')
        cached = _cached_file(source, source_meta)
        if pending.exists() and not cached:
            raise ValueError('Requisição anterior sem resultado confirmado: ' + line['id'] +
                             '. Confira o histórico/consumo na ElevenLabs antes de remover ' + str(pending))
        jobs.append({'id': line['id'], 'voice': voice, 'payload': payload, 'key': key,
                     'source': source, 'meta': source_meta, 'pending': pending, 'cached': cached})
    unique = {job['key']: job for job in jobs if not job['cached']}
    plan = {'provider': 'elevenlabs', 'takes': len(jobs),
            'cached_takes': sum(job['cached'] for job in jobs), 'new_requests': len(unique),
            'new_characters': sum(len(job['payload']['text']) for job in unique.values()),
            'max_new_characters': limit,
            'note': 'Caracteres enviados, não estimativa de créditos; o custo depende do modelo/voz.'}
    return jobs, plan


def _download_elevenlabs(job, api_key):
    source = job['source']; source.parent.mkdir(parents=True, exist_ok=True)
    atomic_json(job['pending'], {'id': job['id'], 'voice': job['voice'], 'request': job['key']})
    request = urllib.request.Request(
        'https://api.elevenlabs.io/v1/text-to-speech/' + job['voice'] + '?output_format=mp3_44100_128',
        data=json.dumps(job['payload'], ensure_ascii=False).encode('utf-8'),
        headers={'xi-api-key': api_key, 'Content-Type': 'application/json', 'Accept': 'audio/mpeg'}, method='POST')
    try:
        with urllib.request.urlopen(request, timeout=120) as response:
            audio = response.read()
            if not audio or 'audio/' not in response.headers.get('Content-Type', ''):
                raise ValueError('ElevenLabs não retornou áudio; conferir consumo antes de repetir.')
            request_id = response.headers.get('request-id')
            credit_cost = response.headers.get('character-cost')
    except urllib.error.HTTPError as exc:
        # An explicit rejection is not retried or silently replaced with another voice/provider.
        if 400 <= exc.code < 500:
            job['pending'].unlink(missing_ok=True)
        hints = {401: 'chave inválida ou sem permissão Text to Speech',
                 402: 'plano/créditos insuficientes ou voz indisponível na API',
                 429: 'limite de requisições atingido'}
        raise ValueError(f'ElevenLabs HTTP {exc.code}: ' + hints.get(exc.code, 'requisição recusada') +
                         '; fala ' + job['id'] + '. Sem repetição automática.') from None
    except (urllib.error.URLError, TimeoutError, OSError):
        raise ValueError('Falha de conexão ElevenLabs na fala ' + job['id'] +
                         '; resultado/cobrança incertos. Confira o histórico antes de repetir.') from None
    fd, tmp = tempfile.mkstemp(prefix='eleven-', suffix='.mp3', dir=source.parent)
    try:
        with os.fdopen(fd, 'wb') as stream:
            stream.write(audio)
        os.replace(tmp, source)
        atomic_json(job['meta'], {'sha256': digest_file(source), 'provider': 'elevenlabs',
                                  'voice': job['voice'], 'model': job['payload']['model_id'],
                                  'request_id': request_id, 'reported_credit_cost': credit_cost})
        job['pending'].unlink(missing_ok=True)
    finally:
        if os.path.exists(tmp):
            os.unlink(tmp)


def generate_elevenlabs(root, episode, params, lines, env, plan_only=False):
    jobs, plan = _elevenlabs_jobs(root, params, lines)
    print(json.dumps(plan, ensure_ascii=False), flush=True)
    if plan_only:
        return
    if plan['new_characters'] > plan['max_new_characters']:
        raise ValueError('Geração bloqueada: faltam ' + str(plan['new_characters']) +
                         ' caracteres novos; teto autorizado ' + str(plan['max_new_characters']) +
                         '. Informe o consumo ao usuário antes de definir params.elevenlabs.max_new_characters.')
    api_key = elevenlabs_api_key() if plan['new_requests'] else None
    ff = subprocess.run([env['ffmpeg'], '-version'], capture_output=True, text=True, check=True)
    ff_version = ff.stdout.splitlines()[0]
    voice_dir = episode / 'audio/voice'; voice_dir.mkdir(parents=True, exist_ok=True)
    durations, usage = {}, []
    for job in jobs:
        generated = False
        if not _cached_file(job['source'], job['meta']):
            _download_elevenlabs(job, api_key)
            generated = True
        # Keep the purchased MP3: failed local decoding must not trigger another paid request.
        wav_key = digest({'source': digest_file(job['source']), 'conversion': 'pcm16_mono_24k_trim_v1', 'ffmpeg': ff_version})
        cached_wav = job['source'].with_name(wav_key + '.wav')
        wav_meta = cached_wav.with_suffix('.json')
        if not (_cached_file(cached_wav, wav_meta) and valid_wav(cached_wav)):
            with tempfile.TemporaryDirectory(prefix='decode-', dir=job['source'].parent) as work:
                wav = Path(work) / 'take.wav'
                subprocess.run([env['ffmpeg'], '-y', '-v', 'error', '-i', str(job['source']),
                                '-vn', '-ac', '1', '-ar', '24000', '-af',
                                'silenceremove=start_periods=1:start_duration=0.02:start_threshold=-55dB:start_silence=0.03,'
                                'areverse,silenceremove=start_periods=1:start_duration=0.02:start_threshold=-55dB:'
                                'start_silence=0.1,areverse', '-c:a', 'pcm_s16le', str(wav)],
                               check=True, capture_output=True, timeout=120)
                if not valid_wav(wav):
                    raise ValueError('Áudio ElevenLabs inválido na fala ' + job['id'])
                os.replace(wav, cached_wav)
                atomic_json(wav_meta, {'sha256': digest_file(cached_wav)})
        destination = voice_dir / (job['id'] + '.wav')
        if not destination.exists() or digest_file(destination) != digest_file(cached_wav):
            fd, tmp = tempfile.mkstemp(prefix=job['id'] + '-', suffix='.wav', dir=voice_dir)
            os.close(fd)
            try:
                shutil.copyfile(cached_wav, tmp); os.replace(tmp, destination)
            finally:
                if os.path.exists(tmp):
                    os.unlink(tmp)
        with wave.open(str(destination), 'rb') as audio:
            durations[job['id']] = round(audio.getnframes() / audio.getframerate(), 6)
        usage.append({'id': job['id'], 'voice': job['voice'], 'generated': generated,
                      'source_sha256': digest_file(job['source']),
                      'reported_credit_cost': read_json(job['meta']).get('reported_credit_cost') if generated else None})
        print(job['id'] + (': gerada' if generated else ': cache'), flush=True)
    atomic_json(voice_dir / 'dur.json', durations)
    atomic_json(episode / 'validation/voice-usage.json', dict(plan, lines=usage))


def generate(root, episode, plan_only=False):
    root = Path(root).resolve(); episode = Path(episode).resolve()
    if not inside(episode, root / 'episodios'):
        raise ValueError('Episódio fora da pasta de produção.')
    env, _ = ambiente.load(root)  # mesma resolução do runner (tools/ambiente.py)
    lib = Path(env['lemo_root']).resolve()
    if inside(episode, lib):
        raise ValueError('Não gerar dentro do Lemo.')
    manifest = read_json(episode / 'episode.json')
    from yt_script import assert_current
    assert_current(root, episode, manifest)
    params = manifest['params']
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
    provider = params.get('voice_provider', 'edge')
    if provider == 'elevenlabs':
        return generate_elevenlabs(root, episode, params, lines, env, plan_only)
    if provider != 'edge':
        raise ValueError('voice_provider deve ser edge ou elevenlabs.')
    if plan_only:
        raise ValueError('--plan está disponível para ElevenLabs; nenhuma chamada foi feita.')
    generator = lib / 'core/tts/tts_zh.py'
    shared = canais.engine_root(root) / 'tools'
    tools = [generator, shared / 'voz.py', shared / 'cache.py']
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
    atomic_json(episode / 'validation/voice-usage.json', {'provider': 'edge', 'takes': len(lines),
                'cache_hits': hits, 'generated': len(lines) - hits})
    print(json.dumps({'takes': len(lines), 'cache_hits': hits, 'generated': len(lines) - hits}, ensure_ascii=False))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root', type=Path, required=True)
    parser.add_argument('--episode', type=Path, required=True)
    parser.add_argument('--plan', action='store_true', help='Mostra consumo ElevenLabs sem gerar áudio nem escrever arquivos.')
    args = parser.parse_args()
    try:
        generate(args.root, args.episode, args.plan)
    except (ValueError, OSError, subprocess.SubprocessError) as exc:
        sys.exit(str(exc))

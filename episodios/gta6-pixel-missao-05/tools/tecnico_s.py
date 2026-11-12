"""Cópia local do tecnico.py compartilhado, SÓ para a Missão 05 (episódio especial de 10 cenas e ~80 s).
Diferenças em relação ao compartilhado, e nada mais: contagem de cenas e faixa de duração vêm do manifesto do episódio (padrão 8 cenas, 60–70 s do canal);
preflight/audio-check usam as cópias locais; o validador oficial roda inalterado e suas 3 reprovações previstas (60–70 s, oito cenas, oito capítulos) são
aceitas SOMENTE se estiverem em params.official_exceptions, com checks equivalentes no validate_extra do episódio."""
import argparse
import importlib.metadata
import json
import math
import os
import re
import subprocess
import sys
import tempfile
import unicodedata
import uuid
from difflib import SequenceMatcher
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = next(q for q in HERE.parents if (q / 'config/ambiente.local.json').is_file())
sys.path.insert(0, str(ROOT / 'tools'))
sys.path.insert(0, str(HERE))
from cache import atomic_json, digest, digest_file, read_json
from pipeline import Pipeline


def norm(text):
    return re.sub('[^a-z0-9]', '', unicodedata.normalize('NFKD', text.lower()))


def similarity(a, b):
    return SequenceMatcher(None, norm(a), norm(b), autojunk=False).ratio()


def call(p, args):
    result = subprocess.run([str(a) for a in args], env=p.environment(), cwd=p.episode,
                            capture_output=True, text=True, encoding='utf-8', errors='replace')
    if result.returncode:
        # Full stderr is kept in the stage log by the outer orchestrator.
        print(result.stdout); print(result.stderr, file=sys.stderr)
        raise ValueError('Ferramenta falhou, código ' + str(result.returncode))
    return result


def ffprobe(p, path):
    ff = Path(p.env['ffmpeg'])
    probe = ff.with_name('ffprobe.exe' if os.name == 'nt' else 'ffprobe')
    return json.loads(call(p, [probe, '-v', 'error', '-show_streams', '-show_format',
                               '-show_chapters', '-of', 'json', path]).stdout)


def transcribe(p, files):
    from faster_whisper import WhisperModel
    params = p.manifest['params']
    options = {'language': 'pt', 'beam_size': 5, 'word_timestamps': True,
               'initial_prompt': params.get('asr_prompt', 'Português brasileiro. Canal E SE.')}
    model_name = params.get('asr_model', 'small')
    settings = {'model': model_name, 'options': options,
                'faster_whisper': importlib.metadata.version('faster-whisper'), 'compute_type': 'int8',
                'ctranslate2': importlib.metadata.version('ctranslate2'),
                'adapter': digest_file(Path(__file__))}
    # Custom model folders must be declared as inputs; fingerprint their content too.
    if Path(model_name).is_dir():
        settings['model_files'] = {str(f): digest_file(f) for f in Path(model_name).rglob('*') if f.is_file()}
    cache = p.root / 'cache/asr'; cache.mkdir(parents=True, exist_ok=True)
    model = None; results = {}
    for name, source in files:
        source = Path(source)
        audio_hash = digest_file(source)
        key = digest({'audio': audio_hash, 'settings': settings})
        entry = cache / (key + '.json')
        cached = None
        if entry.exists():
            try:
                candidate = read_json(entry)
                if candidate.get('key') == key and candidate.get('checksum') == digest(candidate['result']):
                    cached = candidate['result']
            except (OSError, ValueError, KeyError):
                pass
        if cached is None:
            if model is None:
                model = WhisperModel(model_name, device='cpu', compute_type='int8')
            segments, _ = model.transcribe(str(source), **options)
            segments = list(segments)
            cached = {'text': ' '.join(s.text.strip() for s in segments),
                      'segments': [{'t0': s.start, 't1': s.end, 'text': s.text,
                                    'words': [{'w': w.word, 't0': w.start, 't1': w.end} for w in (s.words or [])]}
                                   for s in segments], 'audio_sha256': audio_hash, 'settings': settings}
            atomic_json(entry, {'key': key, 'result': cached, 'checksum': digest(cached)})
        results[name] = cached
    return results


def voice_check(p):
    lines = read_json(p.episode / 'lines.json')
    transcripts = transcribe(p, [(line['id'], p.episode / 'audio/voice' / (line['id'] + '.wav')) for line in lines])
    reports, words, bad = [], {}, []
    for line in lines:
        result = transcripts[line['id']]
        expected = line.get('asr', line['text']); score = similarity(expected, result['text'])
        # Numeric digits are checked separately, never hidden by a high global similarity.
        numeric_ok = re.findall(r'\d+(?:[.,]\d+)?', expected) == re.findall(r'\d+(?:[.,]\d+)?', result['text'])
        critical_ok = all(norm(term) in norm(result['text']) for term in line.get('critical_terms', []))
        ok = score >= .92 and numeric_ok and critical_ok
        reports.append({'id': line['id'], 'expected': expected, 'heard': result['text'],
                        'similarity': score, 'numeric_ok': numeric_ok, 'critical_ok': critical_ok,
                        'ok': ok, 'audio_sha256': result['audio_sha256']})
        words[line['id']] = [{'word': w['w'], 'start': w['t0'], 'end': w['t1']}
                             for segment in result['segments'] for w in segment['words']]
        if not ok:
            bad.append(line['id'])
    atomic_json(p.episode / 'validation/takes-asr.json', reports)
    atomic_json(p.episode / 'audio/voice/words-pt.json', words)
    if bad:
        raise ValueError('ASR divergente em ' + ', '.join(bad) + '. Diagnosticar/escutar; não regenerar cegamente. Ver takes-asr.json.')
    print(f'ASR: {len(lines)} tomadas conferidas.')


def subtitles(p):
    timeline = read_json(p.episode / 'timeline.json')
    cues = timeline['cues']
    def stamp(value):
        ms = round(float(value) * 1000)
        if ms < 0:
            raise ValueError('Tempo de legenda negativo.')
        return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
    previous = -1
    blocks = []
    for i, cue in enumerate(cues, 1):
        a, b = cue['t0'], cue['t1']
        if not 0 <= a < b <= timeline['duration'] or a < previous:
            raise ValueError('Cues inválidos ou sobrepostos.')
        if b - a < 1.8 - .002:
            raise ValueError('Legenda abaixo de 1,8 s: ' + str(cue.get('id', i)))
        previous = b
        blocks.append(f'{i}\n{stamp(a)} --> {stamp(b)}\n{cue["text"]}\n')
    if not blocks:
        raise ValueError('Timeline sem legendas.')
    (p.episode / (p.episode.name + '.srt')).write_text('\n'.join(blocks), encoding='utf-8')
    print(f'SRT: {len(blocks)} cues.')


def readcheck(p):
    params = p.manifest['params']
    result = call(p, [p.env['node'], p.lib / 'core/render/readcheck.mjs', p.episode,
                      '--size', f'{params["width"]}x{params["height"]}'])
    atomic_json(p.episode / 'validation/readcheck.json', {'ok': True, 'tool': 'core/render/readcheck.mjs',
                                                       'stdout': result.stdout, 'stderr': result.stderr})
    print('Readcheck aprovado; detalhes em validation/readcheck.json.')


def master(p):
    source = p.episode / 'video-silent.mp4'
    timeline = read_json(p.episode / 'timeline.json')
    params = p.manifest['params']; channel = read_json(p.root / 'config/canal.json')
    info = ffprobe(p, source)
    video = next(s for s in info['streams'] if s['codec_type'] == 'video')
    rate_a, rate_b = map(float, video['r_frame_rate'].split('/'))
    if (video['width'], video['height'], video['codec_name']) != (params['width'], params['height'], 'h264') or abs(rate_a / rate_b - params['fps']) > .001:
        raise ValueError('Vídeo silencioso incompatível; não recodificar automaticamente para esconder divergência.')
    duration = float(timeline['duration'])
    if abs(float(info['format']['duration']) - duration) > .05:
        raise ValueError('Duração do vídeo silencioso difere da timeline.')
    scenes = timeline['scenes']
    if len(scenes) != params.get('scenes', channel['scenes']):
        raise ValueError('Quantidade de cenas diverge do manifesto do episódio (params.scenes).')
    def escape(text):
        return re.sub(r'([\\=;#])', r'\\\1', str(text)).replace('\n', ' ')
    meta = ';FFMETADATA1\ntitle=' + escape(p.manifest.get('title', p.episode.name)) + '\n'
    for scene in scenes:
        meta += f'[CHAPTER]\nTIMEBASE=1/1000\nSTART={round(scene["t0"]*1000)}\nEND={round(scene["t1"]*1000)}\ntitle={escape(scene.get("title", scene["id"]))}\n'
    (p.episode / 'chapters.ffmeta').write_text(meta, encoding='utf-8')
    ff = p.env['ffmpeg']; mix = p.episode / 'audio/mix.wav'
    target = params.get('lufs', channel['lufs'])
    analysis = call(p, [ff, '-hide_banner', '-nostats', '-i', mix, '-af',
                        f'loudnorm=I={target}:TP=-1.3:LRA=7:print_format=json', '-f', 'null', '-'])
    measured = json.loads(re.findall(r'\{[^{}]*\}', analysis.stderr, re.S)[-1])
    if not all(math.isfinite(float(measured[k])) for k in ('input_i', 'input_tp', 'input_lra', 'input_thresh', 'target_offset')):
        raise ValueError('Mix silenciosa ou medição loudnorm inválida.')
    af = (f'loudnorm=I={target}:TP=-1.3:LRA=7:measured_I={measured["input_i"]}:'
          f'measured_TP={measured["input_tp"]}:measured_LRA={measured["input_lra"]}:'
          f'measured_thresh={measured["input_thresh"]}:offset={measured["target_offset"]}:linear=true')
    final = p.episode / (p.episode.name + '.mp4')
    temp = p.episode / ('.master-' + uuid.uuid4().hex + '.mp4')
    try:
        call(p, [ff, '-y', '-v', 'error', '-i', source, '-i', mix, '-i', p.episode / 'chapters.ffmeta',
                 '-map', '0:v:0', '-map', '1:a:0', '-map_metadata', '2', '-map_chapters', '2',
                 '-c:v', 'copy', '-af', af, '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
                 '-t', str(duration), '-movflags', '+faststart', temp])
        os.replace(temp, final)
    finally:
        temp.unlink(missing_ok=True)
    call(p, [ff, '-y', '-v', 'error', '-i', final, '-vn', '-ar', '48000', p.episode / 'audio/mix-final-aac.wav'])
    atomic_json(p.episode / 'validation/loudnorm-pass1.json', measured)
    print('Master concluído com cópia do vídeo, AAC 48 kHz e loudnorm em duas passagens.')


def final_asr(p):
    timeline = read_json(p.episode / 'timeline.json')
    result = transcribe(p, [('voice', p.episode / 'audio/narracao.wav'),
                            ('mix', p.episode / 'audio/mix-final-aac.wav')])
    expected = ' '.join(cue['text'] for cue in timeline['cues'])
    for value in result.values():
        value['similarity'] = similarity(expected, value['text'])
    atomic_json(p.episode / 'validation/full-transcriptions.json', result)
    if min(value['similarity'] for value in result.values()) < .85 or similarity(result['voice']['text'], result['mix']['text']) < .95:
        raise ValueError('ASR final divergente: diagnosticar validation/full-transcriptions.json.')
    print('ASR final concluído e comparado; a revisão de termos científicos permanece obrigatória.')


def validate(p):
    params = p.manifest['params']
    if params['fps'] != 30:
        raise ValueError('Validador oficial fixa 30 fps. Resolver o conflito explicitamente, sem alterar o STYLE.md nem ignorar o check.')
    full = read_json(p.episode / 'validation/full-transcriptions.json')
    for key, filename in [('voice', 'audio/narracao.wav'), ('mix', 'audio/mix-final-aac.wav')]:
        if full[key]['audio_sha256'] != digest_file(p.episode / filename):
            raise ValueError('Transcrição desatualizada: ' + key)
    # validador oficial inalterado: não usa call() porque reprovará, por desenho, três itens de 8 cenas/60–70 s; o JSON é conferido item a item abaixo
    subprocess.run([str(p.env['python']), '-B', str(p.lib / 'core/branding/ese-outro/tools/validate_integration.py'), str(p.episode)], env=p.environment(), cwd=p.episode,
                   capture_output=True, text=True, encoding='utf-8', errors='replace')
    call(p, [p.env['node'], p.lib / 'core/branding/ese-outro/tools/check_layout.mjs', p.episode,
             '--size', f'{params["width"]}x{params["height"]}'])
    checks = read_json(p.episode / 'validation/integration-checks.json')
    allowed = set(params.get('official_exceptions', []))
    failed = [c for c in checks.get('checks', []) if not c['ok']]
    if not checks.get('checks') or any(c['check'] not in allowed for c in failed):
        raise ValueError('Validação oficial incompleta ou reprovada fora das exceções registradas: ' + str([c['check'] for c in failed if c['check'] not in allowed]))
    if len(failed) != len(allowed):
        raise ValueError('As exceções registradas não coincidem com as reprovações oficiais; revisar params.official_exceptions.')
    # Supplemental checks belong to the episode. Their result must be current.
    call(p, [p.env['python'], '-B', p.episode / 'tools/validate_extra.py'])
    extra = read_json(p.episode / 'validation/extra-checks.json')
    if not extra.get('checks') or not all(c.get('ok') is True for c in extra['checks']):
        raise ValueError('Checks complementares incompletos ou reprovados.')
    if extra.get('mp4_sha256') != digest_file(p.episode / (p.episode.name + '.mp4')):
        raise ValueError('Checks complementares sem hash do MP4 atual.')
    report = {'ok': True, 'official': checks, 'extra': extra,
              'mp4_sha256': digest_file(p.episode / (p.episode.name + '.mp4')),
              'note': 'Checks técnicos não substituem a revisão cinematográfica e auditiva.'}
    atomic_json(p.episode / 'validation/technical-checks.json', report)
    print('Checks oficiais e complementares aprovados. Revisão final ainda obrigatória.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=['preflight', 'audio-check', 'voice-check', 'subtitles', 'readcheck', 'master', 'final-asr', 'validate'])
    parser.add_argument('--root', type=Path, required=True)
    parser.add_argument('--episode', required=True)
    args = parser.parse_args()
    try:
        p = Pipeline(args.root, args.episode)
        if args.action == 'preflight':
            from preflight_s import preflight
            preflight(p)
        elif args.action == 'audio-check':
            from audio_check_s import audio_check
            audio_check(p)
        else:
            globals()[args.action.replace('-', '_')](p)
    except (ValueError, OSError, KeyError, subprocess.SubprocessError) as exc:
        sys.exit(str(exc))

"""Adaptadores técnicos compartilhados; decisões artísticas pertencem ao episódio."""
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
import unicodedata
import uuid
from difflib import SequenceMatcher
from pathlib import Path

import regras
from cache import atomic_json, digest, digest_file, inside, read_json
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
    if not scenes:
        raise ValueError('Timeline sem cenas para os capítulos.')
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


def traceability(p):
    """Arquivos que os scripts do episódio citam, existem e não estão declarados em nenhuma etapa (inputs ou outputs)."""
    declared = set()
    for step in p.steps:
        for key in ('inputs', 'outputs'):
            for pattern in step[key]:
                try:
                    declared.update(p.files([pattern], output=(key == 'outputs')))
                except (ValueError, OSError, KeyError):
                    pass  # ainda não gerado ou sem estilo definido; a própria etapa acusa ausência
    skip = ('validation', 'logs', 'stills', 'prototype', 'strips', 'backups')
    ext = r'(?:png|jpe?g|json|ttf|otf|woff2?|mjs|cjs|js|py|wav|mp3|svg|glsl|frag|vert|md|txt|csv|hdr|obj|glb)'
    refs = {}
    sources = [f for pattern in ('tools/*', 'src/**/*', 'index.html', '*.mjs', '*.js', '*.py')
               for f in p.episode.glob(pattern) if f.is_file()]
    for source in sources:
        try:
            text = source.read_text(encoding='utf-8')
        except (OSError, UnicodeDecodeError):
            continue
        for ref in re.findall(r"""["'`]([^"'`
$]{3,200}\.""" + ext + r""")["'`]""", text):
            clean = ref.lstrip('./') if ref.startswith('./') else ref
            for base in (p.episode, p.root, p.episode / 'src', p.episode / 'tools'):
                candidate = (base / clean).resolve()
                if candidate.is_file():
                    refs.setdefault(str(candidate), source.name)
                    break
    undeclared = []
    for path, who in sorted(refs.items()):
        file = Path(path)
        if path in declared or not (inside(file, p.episode) or inside(file, p.root)):
            continue
        if inside(file, p.episode) and file.relative_to(p.episode).parts[0] in skip:
            continue
        if file.name in ('production-state.json', '.production.lock'):
            continue
        undeclared.append(f'{who} → {file.relative_to(p.root).as_posix()}')
    atomic_json(p.episode / 'validation/rastreabilidade.json', {'ok': not undeclared, 'sem_declaracao': undeclared})
    if undeclared:
        raise ValueError('Arquivos consumidos e não declarados em inputs: ' + '; '.join(undeclared[:10]))
    print('Rastreabilidade: todos os arquivos citados pelos scripts estão declarados nas etapas.')


def validate(p):
    params = p.manifest['params']
    ok, evidence = regras.fps_check(p.root, p.manifest, p.lib)
    if not ok:
        raise ValueError('FPS do estilo não confirmado: ' + evidence)
    full = read_json(p.episode / 'validation/full-transcriptions.json')
    for key, filename in [('voice', 'audio/narracao.wav'), ('mix', 'audio/mix-final-aac.wav')]:
        if full[key]['audio_sha256'] != digest_file(p.episode / filename):
            raise ValueError('Transcrição desatualizada: ' + key)
    if p.manifest.get('pipeline_revision', 0) >= 3:
        traceability(p)
    prof = regras.perfil(p.root, p.manifest, p.episode)
    # Verificadores oficiais da vinheta rodam sem alteração; o código 1 (falha de check) é reavaliado pelo perfil.
    tools = p.lib / 'core/branding/ese-outro/tools'
    # Python também sai com 1 quando o verificador quebra: sem apagar, o relatório da validação anterior seria aceito.
    integration = p.episode / 'validation/integration-checks.json'
    integration.unlink(missing_ok=True)
    target = p.episode
    mirror = None
    if 1 / params['fps'] > 0.04:
        # O verificador oficial lê o último quadro com -sseof -0.04; abaixo de 25 fps o último quadro começa mais de
        # 0,04 s antes do fim e a busca não acha quadro (o script quebra). Sem alterar o Lemo nem o MP4 entregue, ele
        # roda numa pasta-espelho com uma cópia de verificação reamostrada a 30 fps (quadros repetidos, áudio copiado)
        # e os mesmos arquivos de apoio. Formato, FPS, duração e cenas continuam reavaliados contra o MP4 real abaixo.
        mirror = Path(tempfile.mkdtemp(prefix='ese-verif-')) / p.episode.name
        (mirror / 'audio').mkdir(parents=True); (mirror / 'validation').mkdir()
        for rel in ('timeline.json', 'events.json', 'outro.json', p.episode.name + '.srt', 'audio/narracao.wav',
                    'validation/full-transcriptions.json'):
            if (p.episode / rel).is_file():
                shutil.copy2(p.episode / rel, mirror / rel)
        call(p, [p.env['ffmpeg'], '-y', '-v', 'error', '-i', p.episode / (p.episode.name + '.mp4'), '-map', '0:v:0', '-map', '0:a:0',
                 # tpad stop=1: um quadro repetido (1/30 s) cobre o fim do áudio quando a duração não é múltiplo de
                 # 1/30 s (sem isso a busca -sseof -0.04 do verificador cai depois do último quadro e ele quebra)
                 '-vf', 'fps=30,tpad=stop_mode=clone:stop=1', '-c:v', 'libx264', '-preset', 'veryfast',
                 '-crf', '12', '-c:a', 'copy', '-movflags', '+faststart', mirror / (p.episode.name + '.mp4')])
        target = mirror
    try:
        official = subprocess.run([str(p.env['python']), '-B', str(tools / 'validate_integration.py'), str(target)],
                                  env=p.environment(), cwd=target, capture_output=True, text=True,
                                  encoding='utf-8', errors='replace')
        (p.episode / 'validation/integration-official.log').write_text(official.stdout + '\n' + official.stderr, encoding='utf-8')
        if mirror is not None:
            for rel in ('validation/integration-checks.json', 'validation/integration-decode.log'):
                if (mirror / rel).is_file():
                    shutil.copy2(mirror / rel, p.episode / rel)
            atomic_json(p.episode / 'validation/integration-verification-copy.json', {
                'motivo': 'FPS do estilo abaixo de 25: validate_integration.py usa -sseof -0.04 para o último quadro',
                'metodo': 'cópia temporária reamostrada a 30 fps (filtro fps, libx264 crf 12) com áudio copiado; '
                          'formato/FPS/duração/cenas reavaliados contra o MP4 entregue',
                'mp4_entregue_sha256': digest_file(p.episode / (p.episode.name + '.mp4')),
                'copia_sha256': digest_file(mirror / (p.episode.name + '.mp4'))})
    finally:
        if mirror is not None:
            shutil.rmtree(mirror.parent, ignore_errors=True)
    if official.returncode not in (0, 1):
        raise ValueError('validate_integration.py terminou com erro; ver validation/integration-official.log')
    if not integration.is_file():
        raise ValueError('validate_integration.py parou sem gravar o relatório; ver validation/integration-official.log')
    layout = subprocess.run([str(p.env['node']), str(tools / 'check_layout.mjs'), str(p.episode),
                             '--size', f'{params["width"]}x{params["height"]}'], env=p.environment(), cwd=p.episode,
                            capture_output=True, text=True, encoding='utf-8', errors='replace')
    (p.episode / 'validation/layout-official.log').write_text(layout.stdout + '\n' + layout.stderr, encoding='utf-8')
    layout_applies = prof.get('shorts_zones', True)
    if layout.returncode and layout_applies:
        raise ValueError('check_layout.mjs reprovado; ver validation/layout-official.log')
    raw = read_json(integration)
    info = ffprobe(p, p.episode / (p.episode.name + '.mp4'))
    video = next(s for s in info['streams'] if s['codec_type'] == 'video')
    num, den = map(float, video['r_frame_rate'].split('/'))
    measured = {'width': video['width'], 'height': video['height'], 'codec': video['codec_name'], 'fps': num / den,
                'duration': float(info['format']['duration'])}
    checks = regras.reclassify_official(p.root, p.manifest, p.episode, raw['checks'], measured)
    if not checks or not all(c['ok'] for c in checks):
        raise ValueError('Validação oficial reprovada: ' + '; '.join(c['check'] for c in checks if not c['ok']))
    # Supplemental checks belong to the episode. Their result must be current.
    call(p, [p.env['python'], '-B', p.episode / 'tools/validate_extra.py'])
    extra = read_json(p.episode / 'validation/extra-checks.json')
    if not extra.get('checks') or not all(c.get('ok') is True for c in extra['checks']):
        raise ValueError('Checks complementares incompletos ou reprovados.')
    mp4_hash = digest_file(p.episode / (p.episode.name + '.mp4'))
    if extra.get('mp4_sha256') != mp4_hash:
        raise ValueError('Checks complementares sem hash do MP4 atual.')
    report = {'ok': True, 'perfil': prof['nome'], 'official': {'episode': raw.get('episode'), 'checks': checks},
              'official_raw_all_ok': all(c['ok'] for c in raw['checks']), 'layout_oficial_aplicavel': layout_applies,
              'layout_exit_code': layout.returncode, 'extra': extra, 'mp4_sha256': mp4_hash,
              'note': 'Aprovação técnica apenas. Não substitui as aprovações visual, artística e sonora.'}
    atomic_json(p.episode / 'validation/technical-checks.json', report)
    print('Checks técnicos aprovados (oficiais reavaliados pelo perfil + complementares). Revisões perceptuais seguem separadas.')


def publicacao_check(p):
    """Confere capa e campos de publicação gerados pela etapa autoral."""
    from check_thumbnail import check_episode
    from check_youtube import main as check_youtube
    thumb = check_episode(p.episode, p.root, p.lib)
    youtube = check_youtube(p.episode)
    if thumb or youtube:
        raise ValueError('Publicação reprovada; consultar thumbnail-checks.json e youtube-checks.json.')
    print('Capa e campos de publicação conferidos; composição e fidelidade exigem revisão final.')


def prototype_check(p):
    """Compatibilidade de reconstrução: mede a etapa declarada em manifestos antigos."""
    # Compatibilidade exclusiva com manifestos históricos; fora do fluxo atual.
    if not any(s.get('id') == 'prototype-check' for s in p.manifest.get('steps', [])):
        raise ValueError('Etapa retirada do fluxo atual; disponível apenas para reconstrução de episódios antigos.')
    lo, hi = regras.canal(p.root).get('prototipo_segundos', [10, 15])
    params = p.manifest['params']
    mp4 = p.episode / 'prototype/prototype.mp4'
    info = ffprobe(p, mp4)
    video = next(s for s in info['streams'] if s['codec_type'] == 'video')
    has_audio = any(s['codec_type'] == 'audio' for s in info['streams'])
    duration = float(info['format']['duration'])
    num, den = map(float, video['r_frame_rate'].split('/'))
    checks = [
        (f'duração entre {lo:g} e {hi:g} s', lo <= duration <= hi, f'{duration:.2f} s'),
        ('formato e FPS iguais aos do episódio', (video['width'], video['height']) == (params['width'], params['height'])
         and abs(num / den - params['fps']) < .001, f"{video['width']}x{video['height']} {num / den:g} fps"),
        ('contém áudio (voz, música e efeitos)', has_audio, 'stream de áudio presente'),
    ]
    frames = p.episode / 'prototype/frames'
    frames.mkdir(parents=True, exist_ok=True)
    for old in frames.glob('*.png'):
        old.unlink()
    # Um quadro por segundo no tamanho real e uma tira de 0,2 s no meio, onde costuma estar o gesto difícil.
    times = list(range(int(duration))) + [round(duration / 2 + k * .2, 1) for k in range(-2, 3)]
    for t in sorted(set(times)):
        call(p, [p.env['ffmpeg'], '-y', '-v', 'error', '-ss', str(t), '-i', mp4, '-frames:v', '1', frames / f'f_{t:06.2f}.png'])
    ok = all(c[1] for c in checks)
    # Folha reduzida: a revisão abre esta imagem; quadros inteiros só quando um detalhe exigir.
    from folha import sheet
    pngs = sorted(frames.glob('*.png'))
    sheet(pngs, p.episode / 'prototype/folha.jpg', 270, labels=[f.stem[2:] + ' s' for f in pngs])
    atomic_json(p.episode / 'validation/prototype-checks.json', {
        'ok': ok, 'mp4_sha256': digest_file(mp4), 'frames': sorted(f.name for f in frames.glob('*.png')),
        'checks': [{'name': n, 'ok': o, 'evidence': e} for n, o, e in checks],
        'folha': 'prototype/folha.jpg',
        'note': 'Medição. A revisão abre prototype/folha.jpg (quadros inteiros só para detalhe); a audição fica pendente para humano.'})
    if not ok:
        raise ValueError('Protótipo reprovado: ' + '; '.join(n for n, o, _ in checks if not o))
    print(f'Protótipo medido: {duration:.1f} s, {len(list(frames.glob("*.png")))} quadros para inspeção.')


def estudo_demo(p):
    """Estudo temporal do demo do estilo a partir dos dados dele (fala, eventos, quadros), comparável ao episódio."""
    style_dir = p.lib / 'styles' / p.manifest['style']
    folder = style_dir / 'demo'
    report = {'style': p.manifest['style'], 'demo_files': {}}
    for name in ('vo_times.json', 'sfx_events.json', 'events.json', 'timeline.json', 'lines.json'):
        if (folder / name).is_file():
            report['demo_files'][name] = digest_file(folder / name)
    stills = sorted((folder / 'stills').glob('*.jp*g')) + sorted((folder / 'stills').glob('*.png')) + list(style_dir.glob('poster.*'))
    report['stills'] = [str(s.relative_to(p.lib)) for s in stills]
    metrics = {}
    if (folder / 'timeline.json').is_file():
        data = read_json(folder / 'timeline.json')
        if isinstance(data, dict) and 'cues' in data and data.get('duration'):
            metrics['ocupacao_fala_demo'] = round(sum(c.get('speech_end', c['t1']) - c['t0'] for c in data['cues']) / data['duration'], 3)
            metrics['duracao_demo'] = data['duration']
            metrics['cenas_demo'] = len(data.get('scenes', []))
    if (folder / 'vo_times.json').is_file():
        times = [x['t'] for x in read_json(folder / 'vo_times.json')]
        metrics['falas_demo'] = len(times)
        metrics['instante_primeira_fala_demo'] = min(times) if times else None
    report['metricas'] = metrics
    if (p.episode / 'timeline.json').is_file():
        mine = read_json(p.episode / 'timeline.json')
        report['ocupacao_fala_episodio'] = round(sum(c.get('speech_end', c['t1']) - c['t0'] for c in mine['cues']) / mine['duration'], 3)
    report['instrucao'] = ('Citar no TREATMENT.md, seção "Estudo do demo", instantes m:ss do demo e o que cada um ensina '
                           '(câmera, atuação, luz, ritmo, som). Comparar em escala equivalente, não só posters.')
    atomic_json(p.episode / 'validation/estudo-demo.json', report)
    print(f'Estudo do demo registrado: {len(report["stills"])} quadros de referência, métricas {metrics}.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    legacy_actions = ['prototype-check'] if len(sys.argv) > 1 and sys.argv[1] == 'prototype-check' else []
    parser.add_argument('action', choices=legacy_actions + ['preflight', 'audio-check', 'voice-check', 'subtitles', 'readcheck', 'master', 'final-asr', 'validate', 'publicacao-check', 'estudo-demo', 'rastreio'])
    parser.add_argument('--root', type=Path, required=True)
    parser.add_argument('--episode', required=True)
    args = parser.parse_args()
    try:
        p = Pipeline(args.root, args.episode)
        if args.action == 'preflight':
            from preflight import preflight
            preflight(p)
        elif args.action == 'audio-check':
            from audio_check import audio_check
            audio_check(p)
        elif args.action == 'publicacao-check':
            publicacao_check(p)
        elif args.action == 'prototype-check':
            prototype_check(p)
        elif args.action == 'estudo-demo':
            estudo_demo(p)
        elif args.action == 'rastreio':
            traceability(p)
        else:
            globals()[args.action.replace('-', '_')](p)
    except (ValueError, OSError, KeyError, subprocess.SubprocessError) as exc:
        sys.exit(str(exc))

"""Measurements before expensive rendering. Never claims a subjective audition."""
import json
import math
import re

import regras
from cache import atomic_json, digest_file, read_json


def audio_check(p):
    import numpy as np
    import soundfile as sf
    from tecnico import call

    timeline = read_json(p.episode / 'timeline.json')
    duration = float(timeline['duration'])
    checks, warnings = [], []

    def check(name, ok, evidence):
        checks.append({'name': name, 'ok': bool(ok), 'evidence': evidence})

    prof = regras.perfil(p.root, p.manifest, p.episode)
    lo, hi = prof['duration_range']
    check(f'duração real dentro do perfil {prof["nome"]} ({lo}–{hi} s)', math.isfinite(duration) and lo <= duration <= hi, str(duration))
    scenes = timeline['scenes']
    contiguous = bool(scenes) and abs(scenes[0]['t0']) < .001 and abs(scenes[-1]['t1'] - duration) < .001
    contiguous = contiguous and all(0 <= s['t0'] < s['t1'] <= duration for s in scenes)
    contiguous = contiguous and all(abs(a['t1'] - b['t0']) < .001 for a, b in zip(scenes, scenes[1:]))
    check('cenas contíguas cobrindo toda a duração', contiguous, f'{len(scenes)} cenas (quantidade definida pela direção)')

    # speech_end excludes the subtitle's reading tail. Never infer it from t1.
    windows = []
    for cue in timeline['cues']:
        if 'speech_end' not in cue:
            raise ValueError('Cue sem speech_end (fim real da fala): ' + str(cue.get('id')) + '. Não usar t1 como substituto.')
        a, b = float(cue['t0']), float(cue['speech_end'])
        if not (math.isfinite(a) and math.isfinite(b) and 0 <= a < b <= duration):
            raise ValueError('Intervalo de fala inválido: ' + str(cue.get('id')))
        windows.append((a, b))
    if not windows:
        raise ValueError('Timeline sem intervalos de fala (t0/speech_end).')
    for name, ok, evidence in regras.outro_checks(p.root, p.manifest, timeline):
        check(name, ok, evidence)
    merged = []
    for a, b in sorted(windows):
        if merged and a <= merged[-1][1]:
            merged[-1] = (merged[-1][0], max(b, merged[-1][1]))
        else:
            merged.append((a, b))

    # Segmentos por cena: trechos com fala e trechos sem fala, para o balanço por cena (evita medições improvisadas).
    segments = []
    for index, scene in enumerate(scenes):
        a0, b0 = float(scene['t0']), float(scene['t1'])
        cursor = a0
        for a, b in merged:
            a, b = max(a, a0), min(b, b0)
            if b <= a:
                continue
            if a > cursor:
                segments.append((index, 'gap', cursor, a))
            segments.append((index, 'speech', a, b))
            cursor = b
        if cursor < b0:
            segments.append((index, 'gap', cursor, b0))
    per_scene = {}

    measured = {}
    filenames = {'voice': 'narracao.wav', 'music': 'musica.wav', 'effects': 'efeitos.wav',
                 'ambience': 'ambiencia.wav', 'mix': 'mix.wav'}
    for name, filename in filenames.items():
        path = p.episode / 'audio' / filename
        power, count, peak, finite = 0., 0, 0., True
        acc = {}
        with sf.SoundFile(path) as source:
            sr, channels = source.samplerate, source.channels
            subtype = source.subtype
            bits = {'PCM_U8': 8, 'PCM_S8': 8, 'PCM_16': 16, 'PCM_24': 24, 'PCM_32': 32}.get(subtype)
            limit = 1. - 2. ** -(bits - 1) if bits else 1.
            actual_duration = source.frames / sr
            offset = 0
            for block in source.blocks(blocksize=65536, dtype='float64', always_2d=True):
                if not np.isfinite(block).all():
                    finite = False
                    break
                peak = max(peak, float(np.max(np.abs(block))))
                for a, b in merged:
                    first = max(0, round(a * sr) - offset)
                    last = min(len(block), round(b * sr) - offset)
                    if last > first:
                        chunk = block[first:last]
                        power += float(np.sum(chunk * chunk))
                        count += chunk.size
                for index, kind, a, b in segments:
                    first = max(0, round(a * sr) - offset)
                    last = min(len(block), round(b * sr) - offset)
                    if last > first:
                        chunk = block[first:last]
                        item = acc.setdefault((index, kind), [0., 0])
                        item[0] += float(np.sum(chunk * chunk))
                        item[1] += chunk.size
                offset += len(block)
        for key, (pw, n) in acc.items():
            per_scene.setdefault(key, {})[name] = 20 * math.log10(math.sqrt(pw / n)) if n and pw > 0 else None
        rms = math.sqrt(power / count) if count else 0.
        measured[name] = {'sha256': digest_file(path), 'duration': actual_duration,
                          'sample_rate': sr, 'channels': channels, 'subtype': subtype, 'sample_peak': peak,
                          'speech_rms_dbfs': 20 * math.log10(rms) if rms > 0 else None}
        check(name + ': amostras finitas e sem clipping', finite and peak < limit,
              f'pico linear={peak}; limite digital={limit} ({subtype}). Amostras no limite exigem correção/diagnóstico.')
        check(name + ': duração igual à timeline (±0,05 s)', abs(actual_duration - duration) <= .05,
              f'{actual_duration:.6f} s')
        if name in ('voice', 'mix'):
            check(name + ': áudio presente durante fala', rms > 1e-6, f'RMS={rms}')

    voice_db = measured['voice']['speech_rms_dbfs']
    for name, reference in [('music', [-23, -17]), ('effects', [-18, -12]), ('ambience', [-24, -20])]:
        level = measured[name]['speech_rms_dbfs']
        delta = level - voice_db if level is not None and voice_db is not None else None
        measured[name]['relative_to_voice_db'] = delta
        measured[name]['reference_db'] = reference
        if delta is not None and not reference[0] <= delta <= reference[1]:
            warnings.append(f'{name}: {delta:.2f} dB em relação à voz; referência {reference}. Inspecionar contexto e impactos.')

    table = []
    for index, scene in enumerate(scenes):
        speech, gap = per_scene.get((index, 'speech'), {}), per_scene.get((index, 'gap'), {})
        rel = lambda k: (round(speech[k] - speech['voice'], 1)
                         if speech.get(k) is not None and speech.get('voice') is not None else None)
        talk = sum(b - a for i, kind, a, b in segments if i == index and kind == 'speech')
        table.append({'cena': scene.get('id', index + 1), 't0': scene['t0'], 't1': scene['t1'],
                      'fala_fracao': round(talk / (scene['t1'] - scene['t0']), 2),
                      'voz_dbfs': round(speech['voice'], 1) if speech.get('voice') is not None else None,
                      'musica_rel_voz_db': rel('music'), 'efeitos_rel_voz_db': rel('effects'),
                      'musica_sem_fala_dbfs': round(gap['music'], 1) if gap.get('music') is not None else None,
                      'mix_sem_fala_dbfs': round(gap['mix'], 1) if gap.get('mix') is not None else None})

    result = call(p, [p.env['ffmpeg'], '-hide_banner', '-nostats', '-i', p.episode / 'audio/mix.wav',
                      '-af', 'loudnorm=I=-16:TP=-1.3:LRA=7:print_format=json', '-f', 'null', '-'])
    matches = re.findall(r'\{[^{}]*\}', result.stderr, re.S)
    loudness = json.loads(matches[-1]) if matches else {}
    valid_loudness = bool(loudness) and all(math.isfinite(float(loudness.get(k, '-inf')))
                                          for k in ('input_i', 'input_tp', 'input_lra', 'input_thresh'))
    check('medição de loudness/true peak disponível', valid_loudness, str(loudness))
    report = {'ok': all(c['ok'] for c in checks), 'checks': checks, 'warnings': warnings,
              'files': measured, 'timeline_sha256': digest_file(p.episode / 'timeline.json'),
              'speech_windows': merged, 'loudnorm_analysis': loudness, 'por_cena': table,
              'ocupacao_fala': round(sum(b - a for a, b in merged) / duration, 3),
              'method': 'RMS por canal nos mesmos intervalos t0/speech_end, unidos sem dupla contagem; pico em todo o arquivo.',
              'limits': 'Níveis relativos são referências para revisão, não prova de inteligibilidade. Mix ainda não masterizada. Nenhuma audição ou ASR realizado nesta etapa.'}
    atomic_json(p.episode / 'validation/audio-checks.json', report)
    if not report['ok']:
        raise ValueError('Áudio reprovado: ' + ', '.join(c['name'] for c in checks if not c['ok']))
    print(f'Áudio medido; {len(warnings)} avisos; fala em {report["ocupacao_fala"]:.0%} do tempo. '
          'Balanço por cena em validation/audio-checks.json ("por_cena"); não medir de novo com scripts próprios.')

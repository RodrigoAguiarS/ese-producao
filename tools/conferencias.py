"""Conferências antecipadas: falhas que só o validate final acharia, rodadas antes das revisões humanas.

- `audio-asr` (antes de `audio-review`): ASR da faixa de voz e da mix (pela cadeia de áudio do master) com os critérios
  do `final-asr`, mais a sincronia oficial das legendas (início audível da voz ≤ 0,08 s do t0). Evita pedir a audição
  de uma mix cujas faixas vão reprovar depois do master e derrubar o `--human` (MH-031).
- `determinism` (antes de `visual-review`): os mesmos instantes renderizados em duas ordens têm de dar os mesmos quadros.
  Estado que vaza entre planos ou recurso que usa a câmera do quadro anterior aparecia só no validate, depois do render.

São medições, não aprovações. Ficam num arquivo próprio para não mudar `tecnico.py`, que é insumo de quase todas as etapas
e invalidaria os episódios já entregues.
"""
import argparse
import json
import math
import re
import shutil
import subprocess
import sys
from pathlib import Path

import numpy as np

from cache import atomic_json, digest_file, read_json

# Os mesmos limites do final-asr (tecnico.py) e do verificador oficial da vinheta (validate_integration.py).
ASR_MIN_TEXTO = .85
ASR_MIN_VOZ_MIX = .95
ONSET_DB = -42.
ONSET_MAX = .08


def onsets(voice, sr, cues):
    """Desvio entre o t0 de cada legenda e o início audível da voz, como o verificador oficial: RMS em janelas de 10 ms,
    limiar −42 dBFS, procurando de t0 − 0,2 s a t0 + 0,6 s. Legenda sem voz audível fica fora do resultado."""
    mono = voice.mean(axis=1) if voice.ndim > 1 else voice
    frame = sr // 100
    count = max(0, (len(mono) - frame) // frame)
    if not count:
        return {}
    blocks = mono[:count * frame].reshape(count, frame).astype(np.float64)
    energy = 20 * np.log10(np.sqrt((blocks ** 2).mean(axis=1) + 1e-12))
    result = {}
    for cue in cues:
        i0 = max(0, int((cue['t0'] - .2) * 100)); i1 = int((cue['t0'] + .6) * 100)
        hit = np.where(energy[i0:i1] > ONSET_DB)[0]
        if len(hit):
            result[cue['id']] = round((i0 + hit[0]) / 100 - cue['t0'], 3)
    return result


def avaliar_asr(expected, voz, mix, similarity):
    """Notas e veredito com os critérios do final-asr."""
    notas = {'voz_texto': similarity(expected, voz), 'mix_texto': similarity(expected, mix), 'voz_mix': similarity(voz, mix)}
    ok = min(notas['voz_texto'], notas['mix_texto']) >= ASR_MIN_TEXTO and notas['voz_mix'] >= ASR_MIN_VOZ_MIX
    return ok, notas


def emular_master(p, destino):
    """Áudio de `audio/mix.wav` pela mesma cadeia do master (tecnico.py): loudnorm em duas passagens, AAC 192k 48 kHz e
    decodificação para WAV. O ASR muda com o nível e a compressão; transcrever a mix crua não prevê o final-asr."""
    from tecnico import call
    params = p.manifest['params']
    target = params.get('lufs', read_json(p.root / 'config/canal.json')['lufs'])
    ff = p.env['ffmpeg']; mix = p.episode / 'audio/mix.wav'
    analysis = call(p, [ff, '-hide_banner', '-nostats', '-i', mix, '-af',
                        f'loudnorm=I={target}:TP=-1.3:LRA=7:print_format=json', '-f', 'null', '-'])
    m = json.loads(re.findall(r'\{[^{}]*\}', analysis.stderr, re.S)[-1])
    if not all(math.isfinite(float(m[k])) for k in ('input_i', 'input_tp', 'input_lra', 'input_thresh', 'target_offset')):
        raise ValueError('Mix silenciosa ou medição loudnorm inválida.')
    af = (f'loudnorm=I={target}:TP=-1.3:LRA=7:measured_I={m["input_i"]}:measured_TP={m["input_tp"]}:'
          f'measured_LRA={m["input_lra"]}:measured_thresh={m["input_thresh"]}:offset={m["target_offset"]}:linear=true')
    aac = destino.with_suffix('.m4a')
    call(p, [ff, '-y', '-v', 'error', '-i', mix, '-af', af, '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', aac])
    call(p, [ff, '-y', '-v', 'error', '-i', aac, '-vn', '-ar', '48000', destino])
    aac.unlink(missing_ok=True)
    return destino


def audio_asr(p):
    import tempfile
    import soundfile as sf
    from tecnico import similarity, transcribe

    timeline = read_json(p.episode / 'timeline.json')
    cues = timeline['cues']
    voice, sr = sf.read(str(p.episode / 'audio/narracao.wav'), dtype='float32', always_2d=True)
    desvios = onsets(voice, sr, cues)
    sem_voz = [c['id'] for c in cues if c['id'] not in desvios]
    fora = {k: v for k, v in desvios.items() if abs(v) > ONSET_MAX}
    sync_ok = not sem_voz and not fora
    # Mesmo transcritor e configuração do final-asr: a transcrição da narração fica no cache e é reaproveitada lá.
    with tempfile.TemporaryDirectory(prefix='ese-master-') as tmp:
        emulada = emular_master(p, Path(tmp) / 'mix-master.wav')
        result = transcribe(p, [('voice', p.episode / 'audio/narracao.wav'), ('mix', emulada)])
    expected = ' '.join(cue['text'] for cue in cues)
    asr_ok, notas = avaliar_asr(expected, result['voice']['text'], result['mix']['text'], similarity)
    originais = sorted({c['historic'] for c in cues if c.get('historic')})
    report = {'ok': asr_ok and sync_ok, 'asr': {'ok': asr_ok, **{k: round(v, 4) for k, v in notas.items()},
                                                 'limites': {'texto': ASR_MIN_TEXTO, 'voz_mix': ASR_MIN_VOZ_MIX},
                                                 'voz': result['voice']['text'], 'mix': result['mix']['text']},
              'sincronia': {'ok': sync_ok, 'limite_s': ONSET_MAX, 'desvio_max_s': max(map(abs, desvios.values()), default=None),
                            'fora_do_limite': fora, 'sem_voz_audivel': sem_voz},
              'gravacoes_originais': originais,
              'arquivos': {k: digest_file(p.episode / 'audio' / k) for k in ('narracao.wav', 'mix.wav')},
              'mix_emulada': 'audio/mix.wav com loudnorm em duas passagens e AAC, como no master',
              'limites': 'Emulação do áudio do master; o final-asr repete a medição no arquivo entregue. '
                         'Não substitui a audição humana.'}
    atomic_json(p.episode / 'validation/audio-asr.json', report)
    if report['ok']:
        print(f"ASR antecipado: voz {notas['voz_texto']:.3f}, mix {notas['mix_texto']:.3f}, voz × mix {notas['voz_mix']:.3f}; "
              f'sincronia de {len(cues)} legendas dentro de {ONSET_MAX} s.')
        return
    motivos = []
    if not asr_ok:
        motivos.append(f"ASR abaixo do final-asr (voz {notas['voz_texto']:.3f}, mix {notas['mix_texto']:.3f}, "
                       f"voz × mix {notas['voz_mix']:.3f})")
    if not sync_ok:
        motivos.append('legendas sem voz audível no início na narração: ' + ', '.join(sem_voz + sorted(fora))[:300])
    dica = (' Há gravações originais (' + ', '.join(originais) + '): usar tools/faixas.py, separar_falas_originais, no '
            'make_audio.py (a mix não muda).') if originais else ''
    raise ValueError('Conferência antecipada reprovada: ' + '; '.join(motivos) + '.' + dica +
                     ' Corrigir antes de pedir a audição; ver validation/audio-asr.json.')


def instantes(timeline, fps):
    """Meio de cada plano (ou de cada cena, sem planos), antes da vinheta e alinhado ao quadro."""
    end = float((timeline.get('outro') or {}).get('t0', timeline['duration']))
    spans = [(s['a'], s['b']) for s in timeline.get('shots', [])] or [(s['t0'], s['t1']) for s in timeline['scenes']]
    result = []
    for a, b in spans:
        b = min(float(b), end)
        if b > float(a):
            result.append(round(round((float(a) + b) / 2 * fps) / fps, 3))
    return sorted(set(result))


def comparar(a, b):
    """Diferença máxima (0–255) e caixa [x0, y0, x1, y1] dos pixels com diferença acima de 4."""
    diff = np.abs(a.astype(np.int16) - b.astype(np.int16))
    diff = diff.max(axis=2) if diff.ndim == 3 else diff
    ys, xs = np.where(diff > 4)
    box = [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())] if len(xs) else None
    return int(diff.max()), box


def determinism(p):
    from PIL import Image
    from tecnico import call

    params = p.manifest['params']
    timeline = read_json(p.episode / 'timeline.json')
    times = [round(float(t), 3) for t in params.get('determinism_times') or instantes(timeline, params['fps'])]
    tolerance = int(params.get('determinism_tolerance', 4))
    if len(times) < 2:
        raise ValueError('Determinismo precisa de pelo menos dois instantes (planos ou params.determinism_times).')
    base = p.episode / 'stills/determinismo'
    shutil.rmtree(base, ignore_errors=True)
    size = f'{params["width"]}x{params["height"]}'
    for folder, order in (('a', times), ('b', times[::-1])):
        call(p, [p.env['node'], p.lib / 'core/render/still.mjs', p.episode, *[f'{t:.3f}' for t in order],
                 '--size', size, '--out', base / folder, '--prefix', 'f_'])
    rows = []
    for t in times:
        name = f'f_{t:.3f}.jpg'
        a = np.asarray(Image.open(base / 'a' / name).convert('RGB'))
        b = np.asarray(Image.open(base / 'b' / name).convert('RGB'))
        worst, box = comparar(a, b)
        rows.append({'t': t, 'diferenca_max': worst, 'regiao': box, 'ok': worst <= tolerance})
    bad = [r for r in rows if not r['ok']]
    atomic_json(p.episode / 'validation/determinism.json', {
        'ok': not bad, 'tolerancia': tolerance, 'instantes': rows,
        'metodo': 'still.mjs em ordem crescente (a) e decrescente (b); diferença máxima por canal, quadro a quadro',
        'limites': 'Amostra de um quadro por plano; o validate do episódio repete o teste no fim. Não é revisão visual.'})
    if bad:
        raise ValueError('Determinismo reprovado em ' + ', '.join(f"{r['t']:.3f} s ({r['diferenca_max']}/255, região {r['regiao']})"
                                                                  for r in bad[:8]) +
                         '. Causas comuns: estado de um plano que vaza para o seguinte (restaurar no base() do cenário) '
                         'ou recurso que usa a câmera do quadro anterior (atualizar luzes/halos depois de posicionar a '
                         'câmera). Quadros em stills/determinismo/a e b.')
    print(f'Determinismo: {len(times)} instantes iguais nas duas ordens (máx. {max(r["diferenca_max"] for r in rows)}/255).')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    parser.add_argument('action', choices=['audio-asr', 'determinism'])
    parser.add_argument('--root', type=Path, required=True)
    parser.add_argument('--episode', required=True)
    args = parser.parse_args()
    try:
        from pipeline import Pipeline
        p = Pipeline(args.root, args.episode)
        audio_asr(p) if args.action == 'audio-asr' else determinism(p)
    except (ValueError, OSError, KeyError, subprocess.SubprocessError) as exc:
        sys.exit(str(exc))

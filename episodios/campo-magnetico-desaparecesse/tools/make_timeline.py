"""Timeline autoral do episódio: oito cenas, 64 s com a vinheta dentro do total.

Entrada : lines.json, audio/voice/*.wav, dur.json, words-pt.json (já validados)
Saída   : timeline.json, outro.json, audio/narracao-raw.wav
O planejamento da vinheta vem de plan.mjs (fonte única). A cena 8 é montada de trás para a frente:
convite termina em t0 + 0,10 s, a pergunta o precede com respiro, as outras tomadas se distribuem antes.
"""
import json
import subprocess
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import resample_poly

P = Path(__file__).resolve().parents[1]
ROOT = P.parents[1]
ENV = json.loads((ROOT / 'config/ambiente.local.json').read_text(encoding='utf-8-sig'))
LIB = Path(ENV['lemo_root'])
SR, TOTAL, FPS = 48000, 64.0, 30
SCENE_TITLES = ['O escudo invisível', 'O desaparecimento', 'Satélites em risco', 'Navegação e bússolas',
                'A radiação espacial', 'As auroras', 'As 24 horas sem proteção', 'O retorno do campo']
LEAD = 0.12                     # silêncio de câmara antes da primeira fala
IN_GAP = 0.16                   # respiro entre tomadas da mesma cena
BETWEEN = [1.0, 0.66, 0.66, 0.64, 0.64, 0.66, 0.64]   # entre cenas 1→2 … 7→8 (1→2: o apagão do campo, com silêncio)
SCENE_LEAD = 0.4                # a imagem da cena nova chega antes da voz


def main():
    lines = json.loads((P / 'lines.json').read_text(encoding='utf-8'))
    dur = json.loads((P / 'audio/voice/dur.json').read_text(encoding='utf-8'))
    words = json.loads((P / 'audio/voice/words-pt.json').read_text(encoding='utf-8'))
    outro_cfg = {'question': {'text': 'E você, imaginava que a Terra possuía um escudo invisível?', 'lead': 7.0, 'highlight': 'last'}}
    node = ENV['node']
    plan = json.loads(subprocess.run([node, str(LIB / 'core/branding/ese-outro/tools/plan.mjs'), '--total', str(TOTAL), '--duration', '3'],
                                     capture_output=True, text=True, check=True, cwd=LIB).stdout)
    t0_outro = plan['t0']
    voice_end = t0_outro + 0.10
    by_scene = {}
    for ln in lines:
        by_scene.setdefault(ln['scene'], []).append(ln)
    assert sorted(by_scene) == list(range(1, 9)), 'o roteiro precisa ter as oito cenas'
    # posição de cada tomada, de frente para trás, a partir de LEAD; depois confere com o fim exigido
    starts, t = {}, LEAD
    for s in range(1, 9):
        for k, ln in enumerate(by_scene[s]):
            starts[ln['id']] = t
            t += dur[ln['id']] + (IN_GAP if k < len(by_scene[s]) - 1 else (BETWEEN[s - 1] if s < 8 else 0))
    end = t
    slack = voice_end - end
    if slack < -0.02:
        raise SystemExit(f'roteiro longo demais: a fala termina {-slack:.2f} s depois do limite da vinheta')
    # distribui a folga restante em partes iguais entre as seis passagens internas, sem mexer na ancoragem final
    shift = {}
    extra = slack  # soma ao respiro entre cenas (7 passagens) de forma uniforme
    cum = 0.0
    for s in range(1, 9):
        for ln in by_scene[s]:
            starts[ln['id']] += cum
        if s < 8:
            cum += extra / 7
    # a última tomada precisa terminar exatamente em voice_end
    last = lines[-1]['id']
    starts_end = starts[last] + dur[last]
    assert abs(starts_end - voice_end) < 0.02, (starts_end, voice_end)

    # tomadas (uma por frase falada): usadas pelas cenas, pela partitura e pelo áudio
    takes, order = [], [ln['id'] for ln in lines]
    for i, ln in enumerate(lines):
        cid = ln['id']; a = starts[cid]
        w = [{'w': x['word'].strip(), 't0': round(a + x['start'], 3), 't1': round(a + x['end'], 3)} for x in words.get(cid, [])]
        takes.append({'id': cid, 'scene': ln['scene'], 't0': round(a, 4), 'speech_end': round(a + dur[cid], 4), 'text': ln['text'],
                      'duration': dur[cid], 'wav': f'audio/voice/{cid}.wav', 'words': w})
    # legendas (cues): uma por cena, juntando as frases da cena (fala + 0,6 s, sem sobreposição). A pergunta final NÃO é legendada:
    # ela aparece na tela como texto da vinheta (as mesmas palavras não aparecem duas vezes).
    groups = []
    for sc_id in range(1, 9):
        ts = [t for t in takes if t['scene'] == sc_id]
        if sc_id == 8:
            groups += [[ts[0]], [ts[2]]]
        else:
            groups.append(ts)
    cues = []
    for gi, g in enumerate(groups):
        a, end = g[0]['t0'], g[-1]['speech_end']
        nxt = groups[gi + 1][0]['t0'] if gi + 1 < len(groups) else None
        t1 = max(end + 0.6, a + 1.8)
        t1 = min(t1, nxt - 0.04) if nxt is not None else min(t1, t0_outro + 0.30)
        cues.append({'id': 'c' + str(gi + 1), 'scene': g[0]['scene'], 't0': round(a, 4), 'speech_end': round(end, 4), 't1': round(t1, 4),
                     'text': ' '.join(t['text'] for t in g), 'duration': round(end - a, 4), 'takes': [t['id'] for t in g]})
    scenes = []
    for s in range(1, 9):
        a = 0.0 if s == 1 else min(c['t0'] for c in takes if c['scene'] == s) - SCENE_LEAD
        scenes.append({'id': s, 'title': SCENE_TITLES[s - 1], 't0': round(a, 4)})
    for i, sc in enumerate(scenes):
        sc['t1'] = scenes[i + 1]['t0'] if i + 1 < len(scenes) else TOTAL
        sc['t1'] = round(sc['t1'], 4)
    out = np.zeros(round(TOTAL * SR), np.float32)
    for c in takes:
        y, sr = sf.read(P / c['wav'], dtype='float32')
        if y.ndim > 1:
            y = y.mean(axis=1)
        if sr != SR:
            g = np.gcd(SR, sr)
            y = resample_poly(y, SR // g, sr // g).astype(np.float32)
        a = round(c['t0'] * SR)
        out[a:a + len(y)] += y[:len(out) - a]
    sf.write(P / 'audio/narracao-raw.wav', out, SR, subtype='PCM_24')
    tl = {'duration': TOTAL, 'fps': FPS, 'voice': 'pt-BR-AntonioNeural', 'scenes': scenes, 'cues': cues, 'takes': takes,
          'outro': {'enabled': True, 'duration': 3.0, 't0': t0_outro, 'narrative_end': t0_outro,
                    'question': outro_cfg['question']['text']}}
    (P / 'timeline.json').write_text(json.dumps(tl, ensure_ascii=False, indent=2), encoding='utf-8')
    (P / 'outro.json').write_text(json.dumps(outro_cfg, ensure_ascii=False, indent=2), encoding='utf-8')
    print('cenas:', [(s['id'], round(s['t1'] - s['t0'], 2)) for s in scenes])
    print('legendas:', [(c['id'], c['t0'], c['t1'], round(c['t1'] - c['speech_end'], 2)) for c in cues])
    print('fala final termina em', round(max(c['speech_end'] for c in cues), 3), '| vinheta em', t0_outro)


main()

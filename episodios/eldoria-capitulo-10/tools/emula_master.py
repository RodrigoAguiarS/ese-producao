"""Diagnóstico do ASR final (uso interno, memória do Cap. 8): recombina os stems com ganhos por trecho, passa cada variante pela emulação EXATA
do master compartilhado (loudnorm em duas passagens, vídeo copiado, capítulos, AAC 192k, -t) e transcreve o arquivo com as mesmas opções do
final-asr (faster-whisper small int8, beam 5, palavras, prompt do manifesto). Imprime a semelhança com o texto esperado e com a voz isolada.
Uso: python tools/emula_master.py nome:musica_db:efeitos_db:ambiencia_db:t0:t1[,...] ...  (sem argumentos: só a mix atual)"""
import json, re, sys, difflib
import numpy as np
import soundfile as sf
from faster_whisper import WhisperModel
from common import *

T = read('timeline.json'); exp = ' '.join(c['text'] for c in T['cues']); par = M['params']
import unicodedata
norm = lambda s: re.sub('[^a-z0-9 ]', '', unicodedata.normalize('NFKD', s.lower()))
sim = lambda a, b: difflib.SequenceMatcher(None, norm(a).replace(' ', ''), norm(b).replace(' ', ''), autojunk=False).ratio()   # mesma métrica de tecnico.similarity
S = {n: sf.read(P / f'audio/{n}.wav')[0] for n in ('narracao', 'musica', 'efeitos', 'ambiencia')}
MIX = sf.read(P / 'audio/mix.wav')[0]
ff = ENV['ffmpeg']; out = P / 'stills/emula'; out.mkdir(parents=True, exist_ok=True)
model = WhisperModel(par['asr_model'], device='cpu', compute_type='int8')
voice_txt = read('validation/full-transcriptions.json')['voice']['text'] if (P / 'validation/full-transcriptions.json').is_file() else exp
VID = P / 'video-silent.mp4'
if not VID.is_file():   # antes do render: vídeo preto provisório só para a emulação do áudio (mesma duração, H.264)
    VID = out / 'preto.mp4'
    if not VID.is_file(): run([ff, '-y', '-v', 'error', '-f', 'lavfi', '-i', f"color=c=black:s=180x320:r=30:d={T['duration']}", '-c:v', 'libx264', '-pix_fmt', 'yuv420p', VID])
CH = P / 'chapters.ffmeta'
variants = sys.argv[1:] or ['atual']
for v in variants:
    name, *specs = v.split(',')
    g = {k: np.ones(len(S['narracao'])) for k in ('musica', 'efeitos', 'ambiencia')}
    for sp in [name] + specs:
        parts = sp.split(':')
        if len(parts) < 6: continue
        _, gm, ge, ga, a, b = parts; i, j = int(float(a) * SR), int(float(b) * SR)
        for k, d in (('musica', gm), ('efeitos', ge), ('ambiencia', ga)): g[k][i:j] *= 10 ** (float(d) / 20)
    mix = MIX + sum(S[k] * (g[k] - 1)[:, None] for k in g)   # parte da mix.wav exata (o ASR é caótico: somar os stems já muda o resultado)
    wav = out / f'{name.split(":")[0]}.wav'; sf.write(wav, mix.astype(np.float32), SR, subtype='PCM_24')
    an = run([ff, '-hide_banner', '-nostats', '-i', wav, '-af', f"loudnorm=I={par['lufs']}:TP=-1.3:LRA=7:print_format=json", '-f', 'null', '-']).stderr
    m = json.loads(re.findall(r'\{[^{}]*\}', an, re.S)[-1])
    af = (f"loudnorm=I={par['lufs']}:TP=-1.3:LRA=7:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:"
          f"measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
    mp4 = out / f'{name.split(":")[0]}.mp4'; aac = out / f'{name.split(":")[0]}-aac.wav'
    run([ff, '-y', '-v', 'error', '-i', VID, '-i', wav, *(['-i', CH, '-map_metadata', '2', '-map_chapters', '2'] if CH.is_file() else []), '-map', '0:v:0', '-map', '1:a:0',
         '-c:v', 'copy', '-af', af, '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-t', str(T['duration']), '-movflags', '+faststart', mp4])
    run([ff, '-y', '-v', 'error', '-i', mp4, '-vn', '-ar', '48000', aac])
    segs, _ = model.transcribe(str(aac), language='pt', beam_size=5, word_timestamps=True, initial_prompt=par['asr_prompt'])
    txt = ' '.join(s.text.strip() for s in segs)
    print(f"== {v}\n   esperado {sim(exp, txt):.3f} · voz×mix {sim(voice_txt, txt):.3f}\n   fim: {txt[-260:]}")
    missing = [c['id'] for c in T['cues'] if sim(c['text'], txt) < 1 and norm(c['text']).split()[-1] not in norm(txt)]
    print('   possíveis faltas:', missing)

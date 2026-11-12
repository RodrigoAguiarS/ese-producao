"""Checks complementares do episódio. Reprova se faltar evidência; não inventa aprovação."""
import re

import numpy as np
import soundfile as sf
from PIL import Image

from common import *

T = read('timeline.json')
MP4 = P / (P.name + '.mp4')
checks = []


def check(name, ok, evidence):
    checks.append({'name': name, 'ok': bool(ok), 'evidence': evidence})


idx = read('validation/proof-index.json')
sound = read('validation/sound-metrics.json')
full = read('validation/full-transcriptions.json')
check('Provas correspondem às fontes atuais', all(sha(P / n) == h for n, h in idx['source_hashes'].items()), idx['source_hashes'])
check('Folhas e tiras correspondem às provas', all(sha(P / n) == h for n, h in idx['outputs'].items()), list(idx['outputs']))
S = T['scenes']
cues = T['cues']
check('Dez cenas contíguas', len(S) == 10 and S[0]['t0'] == 0 and S[-1]['t1'] == T['duration'] and all(a['t1'] == b['t0'] for a, b in zip(S, S[1:])), [s['t0'] for s in S])
check('Duração de 102 s', abs(T['duration'] - 102) < .01, T['duration'])
check('Vinheta nos últimos três segundos da cena 10', T['outro']['t0'] == 99 and S[-1]['t0'] < 99, T['outro'])
check('Cortes de cena na grade de 0,5 s a partir do sting', all(abs(((s['t0'] - T['tempo']['grid_zero']) / .5) - round((s['t0'] - T['tempo']['grid_zero']) / .5)) < .02 for s in S[1:]), [s['t0'] for s in S[1:]])
check('Cues com mínimo de 1,8 s', all(c['t1'] - c['t0'] >= 1.8 for c in cues), [(c['id'], round(c['t1'] - c['t0'], 2)) for c in cues])
check('Cues sem sobreposição', all(a['t1'] <= b['t0'] + 1e-6 for a, b in zip(cues, cues[1:])), len(cues))
check('Timeline usa palavras do ASR aprovado', T.get('asr_words_present') is True, T.get('asr_words_present'))
src = '\n'.join((P / x).read_text(encoding='utf-8') for x in ['src/main.js', 'src/film.js', 'index.html'])
check('Etiqueta permanente de cenário hipotético', "'CENÁRIO HIPOTÉTICO'" in src and 'corner(g, s, t)' in src, 'corner() em drawShot')
check('Etiqueta SIMULAÇÃO em imagem da nave', src.count("tag: 'SIMULAÇÃO") >= 6, src.count("tag: 'SIMULAÇÃO"))
check('Gráfico separa dado real e ficção', all(k in src for k in ['REAL · NOAA', 'DEPOIS DE 2025: FICÇÃO', 'FICÇÃO DO CENÁRIO']), 'Rótulos no gráfico da cena 9')
check('Sem queima de legenda', 'subtitle' not in src, 'Tarja + .srt, conforme STYLE §1.5')
check('Técnicas do estilo presentes', all(k in src for k in ['shotSting', 'function rundown', 'flapBoard', 'shotSpec', 'stamp(', 'shotMapDoc', 'shotChart']), 'sting, rundown, split-flap, spec card, stamps, cidade envia documentos, limiar')
check('Série CO2 real', len((P / 'sources/co2_annmean_mlo.csv').read_text().strip().split('\n')) == 68, 'NOAA 1959-2025, 67 linhas')
said = ' '.join(c['text'] for c in cues)
check('Narração atribui a pesquisa e mantém ressalva', 'pesquisa sugere' in said and 'mais de dez Luas' in said, said[:200])
facts = (P / 'FACTS.md').read_text(encoding='utf-8')
check('FACTS registra alcance e fontes', all(u in facts for u in ['esa.int', 'itu.int', 'iaaseti.org', 'cboe.com', 'counterbalance.org', 'seti.org', 'gml.noaa.gov', 'climate.gov', 'science.nasa.gov']), 'URLs presentes')
check('Comparações incluem demo e dois anteriores', all(Path(x).is_file() for x in [LIB / 'styles/news-package/poster.jpg'] + [Path(e['path']) / 'contact-sheet.jpg' for e in M['previous_episodes']]), 'poster + 2 folhas')
for name, h in sound['audio_sha256'].items():
    check('Stem atual: ' + name, sha(P / f'audio/{name}.wav') == h, h)
stems = [sf.read(P / f'audio/{n}.wav', always_2d=True)[0] for n in ['narracao', 'musica', 'efeitos', 'ambiencia']]
mix, sr = sf.read(P / 'audio/mix.wav', always_2d=True)
err = float(np.max(np.abs(sum(stems) - mix)))
check('Mix = soma dos quatro stems', err < 1e-4, err)
pd = probe(MP4)
vs = next(x for x in pd['streams'] if x['codec_type'] == 'video')
fmt = pd['format']
check('ffprobe: 1080×1920, 30 fps, 102 s', vs['width'] == 1080 and vs['height'] == 1920 and vs['r_frame_rate'] == '30/1' and abs(float(fmt['duration']) - 102) < .06, {'dur': fmt['duration']})
smp = idx['samples']
mv = []
for i in range(10):
    a = np.asarray(Image.open(P / f'stills/proof/f_{smp[2 * i]:.3f}.jpg').convert('L').resize((270, 480)), float)
    b = np.asarray(Image.open(P / f'stills/proof/f_{smp[2 * i + 1]:.3f}.jpg').convert('L').resize((270, 480)), float)
    mv.append({'cena': i + 1, 'pct': round(float((np.abs(a - b) > 12).mean() * 100), 1)})
check('Transformação visível em cada cena (não é estática)', all(x['pct'] > 3 for x in mv), mv)
dd = P / 'stills/det'
dd.mkdir(parents=True, exist_ok=True)
for n in ('a', 'b'):
    run([ENV['node'], LIB / 'core/render/still.mjs', P, '60.200', '--size', '1080x1920', '--out', dd, '--prefix', n + '_'])
A = np.asarray(Image.open(dd / 'a_60.200.jpg').convert('RGB'), float)
B2 = np.asarray(Image.open(dd / 'b_60.200.jpg').convert('RGB'), float)
e = float(np.abs(A - B2).max())
check('Render determinístico', e <= 2, e)
fr = P / 'stills/final'
fr.mkdir(parents=True, exist_ok=True)
f = fr / 'poster.jpg'
poster_t = idx['style_frames'][0]
run([ENV['ffmpeg'], '-y', '-v', 'error', '-ss', str(poster_t), '-i', MP4, '-frames:v', '1', f])
Image.open(f).convert('RGB').save(P / 'poster.jpg', quality=92)
check('Pôster extraído do vídeo final', Image.open(P / 'poster.jpg').size == (1080, 1920), poster_t)
check('ASR atual da voz e da mix', full['voice']['audio_sha256'] == sha(P / 'audio/narracao.wav') and full['mix']['audio_sha256'] == sha(P / 'audio/mix-final-aac.wav'), {k: v['similarity'] for k, v in full.items()})
ok = sum(c['ok'] for c in checks)
write('validation/extra-checks.json', {'mp4_sha256': sha(MP4), 'checks': checks})
official = read('validation/integration-checks.json')
lines = [f'# Validação — {M["title"]}', '', f'MP4 `{MP4.name}`, SHA-256 `{sha(MP4)}`.', f'Oficiais: {sum(c["ok"] for c in official["checks"])}/{len(official["checks"])}. Complementares: {ok}/{len(checks)}.', '', '## Complementares']
lines += [f'- {"PASS" if c["ok"] else "FAIL"} — {c["name"]}: `{str(c["evidence"])[:400]}`' for c in checks]
lines += ['', 'Inspeções: `validation/visual-review.md`, `validation/audio-review.md`, `validation/final-review.md`. Não houve audição humana salvo declaração nessas revisões.']
(P / 'VALIDATION.md').write_text('\n'.join(lines), encoding='utf-8')
print('Complementares', ok, '/', len(checks))
if ok != len(checks):
    raise SystemExit(1)

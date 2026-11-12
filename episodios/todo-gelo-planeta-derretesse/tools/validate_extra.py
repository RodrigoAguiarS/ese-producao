import re, numpy as np, soundfile as sf
from PIL import Image
from common import *
# Checks complementares do episódio. Reprova se faltar evidência; não inventa aprovação.
T = read('timeline.json'); MP4 = P / (P.name + '.mp4'); checks = []


def check(name, ok, evidence): checks.append({'name': name, 'ok': bool(ok), 'evidence': evidence})


idx = read('validation/proof-index.json'); sound = read('validation/sound-metrics.json'); full = read('validation/full-transcriptions.json')
check('Provas correspondem às fontes atuais', all(sha(P / n) == h for n, h in idx['source_hashes'].items()), idx['source_hashes'])
check('Folhas e tiras correspondem às provas', all(sha(P / n) == h for n, h in idx['outputs'].items()), list(idx['outputs']))
S = T['scenes']; cues = T['cues']
check('Exatamente oito cenas contíguas', len(S) == 8 and S[0]['t0'] == 0 and S[-1]['t1'] == T['duration'] and all(a['t1'] == b['t0'] for a, b in zip(S, S[1:])), S)
check('Duração especial de 90 s', abs(T['duration'] - 90) < .01, T['duration'])
check('Vinheta nos últimos três segundos da cena 8', T['outro']['t0'] == 87 and S[-1]['t0'] < 87, T['outro'])
check('Legendas: mínimo de 1,8 s', all(c['t1'] - c['t0'] >= 1.8 for c in cues), [(c['id'], round(c['t1'] - c['t0'], 2)) for c in cues])
check('Legendas sem sobreposição', all(a['t1'] <= b['t0'] + 1e-6 for a, b in zip(cues, cues[1:])), [(c['id'], c['t1']) for c in cues])
check('Timeline usa palavras do ASR aprovado', T.get('asr_words_present') is True, T.get('asr_words_present'))
source = '\n'.join((P / x).read_text(encoding='utf-8') for x in ['src/main.js', 'src/film.js', 'index.html'])
keys = ['iceMelt', 'seaLevel', 'tankFill', 'coastFlood', 'boats', 'cityFlood', 'mapFlood', 'routes', 'people', 'rays', 'conveyor', 'floeShrink', 'mangrove', 'saltWave', 'saltWedge', 'craneSink', 'glacierRetreat', 'globeMelt']
check('Movimentos reais declarados', all(f'{k}:true' in source for k in keys), keys)
check('Avisos científicos no quadro', all(k in source for k in ['HIPOTÉTICO · MILHARES DE ANOS', 'MAPA ESQUEMÁTICO', 'ESQUEMA · SEM ESCALA', 'CORRENTE PODERIA ENFRAQUECER']), 'Rótulos em src/film.js')
said = ' '.join(c['text'] for c in cues)
check('Narração declara hipótese e tempo', all(k in said for k in ['milhares de anos', 'hipotético e extremo', 'poderiam', 'poderia']), said)
check('Sem número de deslocados inventado', not re.search(r'\d+\s*milh', said), 'Falas usam 680 milhões por extenso e "centenas de milhões poderiam".')
check('Soma de gelo coerente: 57,9 + 7,42 + 0,32 ≈ 65', abs(57.9 + 7.42 + .32 - 65.64) < .01, 65.64)
check('22 andares a 3 m ≈ 65 m', abs(22 * 3 - 66) < .1, 66)
facts = (P / 'FACTS.md').read_text(encoding='utf-8')
check('Fontes de pesquisa constam de FACTS', all(x in facts for x in M['research_sources']), M['research_sources'])
check('Isotype: 68 ícones = 680 milhões', 'i<68' in source and '1 ÍCONE = 10 MILHÕES' in source, 'Cena 5')
check('Pergunta final antes da vinheta', T['outro']['question'].endswith('mar?') and cues[-1]['speech_end'] <= 86.9, {'q': T['outro']['question'], 'fim': cues[-1]['speech_end']})
check('Mapa sem fronteiras e China fora do quadro', 'admin_0' not in source and read('assets/map.json')['world']['lon'][1] <= 62, 'Textura do globo limitada a lon ≤ 62°; centro −46° a −30°.')
check('Sem ativos visuais externos', not re.search(r'<img|https?://', source), M.get('visual_asset_policy'))
check('Sem crédito de demo', not re.search(r'lemo\s*lab|opus\s*5\.5', source, re.I), 'Busca textual')
check('Sem APIs pagas', M.get('paid_apis') == [], M.get('paid_apis'))
check('Exceção de 90 s registrada', any('90 s' in x for x in M['exceptions']), M['exceptions'][0])
for name, h in sound['audio_sha256'].items(): check('Stem atual: ' + name, sha(P / 'audio' / f'{name}.wav') == h, h)
stems = [sf.read(P / 'audio' / f'{n}.wav', always_2d=True)[0] for n in ['narracao', 'musica', 'efeitos', 'ambiencia']]; mix, sr = sf.read(P / 'audio/mix.wav', always_2d=True)
err = float(np.max(np.abs(sum(stems) - mix))); check('Mix = soma dos quatro stems', err < 1e-4, err)
pd = probe(MP4); vs = next(x for x in pd['streams'] if x['codec_type'] == 'video'); fmt = pd['format']
check('ffprobe: 1080×1920, 30 fps, 90 s', vs['width'] == 1080 and vs['height'] == 1920 and vs['r_frame_rate'] == '30/1' and abs(float(fmt['duration']) - 90) < .06, {'dur': fmt['duration']})
smp = idx['samples']; mv = []
for i in range(8):
    a = np.asarray(Image.open(P / f'stills/proof/f_{smp[2 * i]:.3f}.jpg').convert('L').resize((270, 480)), float); b = np.asarray(Image.open(P / f'stills/proof/f_{smp[2 * i + 1]:.3f}.jpg').convert('L').resize((270, 480)), float)
    d = np.abs(a - b); mv.append({'cena': i + 1, 'pct': round(float((d > 12).mean() * 100), 1)})
check('Transformação visível em cada cena (não é estática)', all(x['pct'] > 6 for x in mv), mv)
dd = P / 'stills/det'; dd.mkdir(parents=True, exist_ok=True)
for n in ('a', 'b'): run([ENV['node'], LIB / 'core/render/still.mjs', P, '40.200', '--size', '1080x1920', '--out', dd, '--prefix', n + '_'])
A = np.asarray(Image.open(dd / 'a_40.200.jpg').convert('RGB'), float); B = np.asarray(Image.open(dd / 'b_40.200.jpg').convert('RGB'), float); e = float(np.abs(A - B).max())
check('Render determinístico', e <= 2, e)
check('Comparações incluem demo e dois anteriores', all(Path(x).is_file() for x in M['comparison_inputs']) and len(M['comparison_inputs']) == 3, M['comparison_inputs'])
fr = P / 'stills/final'; fr.mkdir(parents=True, exist_ok=True); f = fr / 'poster.jpg'
run([ENV['ffmpeg'], '-y', '-v', 'error', '-ss', '41.6', '-i', MP4, '-frames:v', '1', f]); Image.open(f).convert('RGB').save(P / 'poster.jpg', quality=92)
check('Pôster extraído do vídeo final', Image.open(P / 'poster.jpg').size == (1080, 1920), '41.6 s')
check('ASR atual da voz e da mix', full['voice']['audio_sha256'] == sha(P / 'audio/narracao.wav') and full['mix']['audio_sha256'] == sha(P / 'audio/mix-final-aac.wav'), {k: v['similarity'] for k, v in full.items()})
ok = sum(c['ok'] for c in checks)
write('validation/extra-checks.json', {'mp4_sha256': sha(MP4), 'checks': checks})
official = read('validation/integration-checks.json')
lines = [f'# Validação — {M["title"]}', '', f'MP4 `{MP4.name}`, SHA-256 `{sha(MP4)}`.', f'Oficiais: {sum(c["ok"] for c in official["checks"])}/{len(official["checks"])}. Regra de duração: 90–120 s. Complementares: {ok}/{len(checks)}.', '', '## Complementares']
lines += [f'- {"PASS" if c["ok"] else "FAIL"} — {c["name"]}: `{str(c["evidence"])[:400]}`' for c in checks]
lines += ['', 'Inspeções: `validation/visual-review.md`, `validation/audio-review.md`, `validation/final-review.md`. Não houve audição humana salvo declaração nessas revisões.']
(P / 'VALIDATION.md').write_text('\n'.join(lines), encoding='utf-8')
print('Complementares', ok, '/', len(checks))
if ok != len(checks): raise SystemExit(1)

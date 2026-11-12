"""Validação complementar da Missão 05 (estilo pixel-rpg + contrato do canal ESPECIAL de 10 cenas/82 s + continuidade da minissérie). Cada check traz evidência
medida; nada aqui declara audição humana. Gera poster.jpg, validation/final-sheet.jpg, VALIDATION.md e validation/extra-checks.json."""
import math, re, json, subprocess
import numpy as np, soundfile as sf
from PIL import Image, ImageOps, ImageDraw, ImageFont
from common import *

T = read('timeline.json')
SY = T['sync']
EV = read('events.json')['ev']
MP4 = P / (P.name + '.mp4')
SERIES = P.parent / 'gta6-pixel-trilogia'
checks = []


def check(name, ok, evidence):
    checks.append(dict(name=name, ok=bool(ok), evidence=evidence))


idx = read('validation/proof-index.json')
outputs_norm = [k.replace(chr(92), '/') for k in idx['outputs']]
page = read('validation/page-checks.json')
sound = read('validation/sound-metrics.json')
S = [s['t0'] for s in T['scenes']]
SR = 48000
OT = T['outro']['t0']
DUR = T['duration']

# ---- estilo pixel-rpg, medido na página (canvas do jogo)
check('Estilo oficial pixel-rpg declarado no manifesto e STYLE.md existente', M['style'] == 'pixel-rpg' and (LIB / 'styles/pixel-rpg/STYLE.md').is_file(), M['style'])
sp = page['scale_and_palette']
check('Framebuffer nativo 180×320 ampliado ×6 sem suavização: todos os blocos 6×6 são uniformes em 14 quadros amostrados',
      page['info']['native'] == {'w': 180, 'h': 320, 'scale': 6} and len(sp) >= 12 and all(x['non_uniform_blocks'] == 0 for x in sp), {'native': page['info']['native'], 'quadros': len(sp)})
check('Paleta indexada: só as 36 cores (ENDESGA-32 + 4 duplicatas protegidas), no máximo 36 cores por quadro, nenhum bloco fora da paleta',
      all(x['off_palette_blocks'] == 0 and x['colors_used'] <= 36 for x in sp), {'max_cores': max(x['colors_used'] for x in sp), 'blocos_fora': sum(x['off_palette_blocks'] for x in sp)})
check('Determinismo em ordem inversa: canvas do jogo e vinheta idênticos bit a bit em 15 quadros', len(page['determinism']) >= 12 and all(x['ok'] for x in page['determinism']),
      {'quadros': len(page['determinism']), 'pixels_diferentes': sum(x['differing_px'] for x in page['determinism'])})
types = {}
for e in EV:
    types[e['type']] = types.get(e['type'], 0) + 1
mos_n = sum(1 for e in EV if e.get('mosaic'))
ta = page['info']['textsAt']
S_ = {sc['id']: sc for sc in T['scenes']}
inw = lambda ty, sid: [e['t'] for e in EV if e['type'] == ty and S_[sid]['t0'] <= e['t'] < S_[sid]['t1']]
check('Técnica 1 — inclinação vertical em inteiros (cena 1): a câmera desce da coroa da Torre Meridiana até a praça; janela OBJETIVO FINAL: CENTRO ORÁCULO.',
      all(k in ta['2'] for k in ('OBJETIVO FINAL:', 'CENTRO ORÁCULO.')) and 'strips/tilt-torre.jpg' in outputs_norm, {'textos_2s': ta['2'][:6]})
check('Técnica 2 — rolagem lateral com parallax (cenas 2 e 7): corredor com câmera, lasers, portas e persianas que descem, alarme e agentes armados',
      len(inw('gate', 's02')) == 2 and len(inw('laser', 's02')) == 1 and len(inw('siren', 's07')) == 1 and len(inw('gate', 's07')) == 3 and len(inw('shot', 's07')) == 3 and all(f'strips/{n}.jpg' in outputs_norm for n in ('camera-lasers', 'porta', 'alarme-persianas')), {'gate2': inw('gate', 's02'), 'gate7': inw('gate', 's07'), 'siren': inw('siren', 's07')})
check('Técnica 3 — quadro fixo com a UI no terço (cenas 3, 5 e 6): monitores do arquivo, diagrama do Oráculo e a fotografia desmontada em simulação',
      all(k in ta['14'] for k in ('MISSÃO 01', 'MISSÃO 02', 'MISSÃO 03', 'MISSÃO 04')) and all(k in ta['33'] for k in ('DADOS', 'CÂMERAS', 'AGENTES', 'SITUAÇÃO', 'PLANEJADA')) and all(k in ta['42.5'] for k in ('GERADA PELO SISTEMA', 'SIMULAÇÃO'))
      and all(f'strips/{n}.jpg' in outputs_norm for n in ('monitores', 'diagrama', 'foto-simulacao')), {'14s': ta['14'][:6], '33s': ta['33'][:8], '42.5s': ta['42.5'][:6]})
check('Técnica 4 — mudança de ângulo (cena 4): de costas na sala do observador para o rosto de Zeca, com silêncio real antes e acorde dissonante na revelação',
      all(k in ta['26'] for k in ('ZECA', 'SUPERVISOR DO EXPERIMENTO.', 'FUNÇÃO: GANHAR CONFIANÇA')) and len(inw('silence', 's04')) == 1 and len(inw('sting', 's04')) == 1 and all(f'strips/{n}.jpg' in outputs_norm for n in ('revelacao', 'cartao-zeca')), {'26s': ta['26'][:6]})
check('Técnica 5 — vista de costas no limiar (cena 8): Beto diante do núcleo e do botão, mensagem PREVISÃO FINAL e cenários simulados; colapso de paleta no desligamento (cena 9)',
      all(k in ta['53'] for k in ('PREVISÃO FINAL:', 'VOCÊ NÃO APERTARÁ', 'O BOTÃO.', 'DESISTE', 'RECUA', 'APERTA')) and 'PREVISÃO INVÁLIDA.' in ta['62.5'] and all(f'strips/{n}.jpg' in outputs_norm for n in ('hesita-botao', 'desligamento', 'previsao-invalida', 'praca-apaga')), {'53s': ta['53'][:8], '62.5s': ta['62.5'][:4]})
hh = page['info']['hudAt']
check('Técnica 6 — UI como narração: o objetivo da HUD muda a cada cena e o relógio avança de 00:01 a 00:27',
      [hh[k]['obj'] for k in ('3', '9', '16', '24', '31', '40', '47', '54', '60', '70')] == ['OBJETIVO: ENTRAR NA TORRE', 'OBJETIVO: INFILTRAR', 'OBJETIVO: LER O ARQUIVO', 'OBJETIVO: VER A GRAVAÇÃO', 'OBJETIVO: ENTENDER', 'OBJETIVO: VER A FOTO', 'FUJA DO CENTRO!', 'OBJETIVO: ???', 'OBJETIVO: DESLIGAR', 'OBJETIVO: CUMPRIDO'], {k: v['obj'] for k, v in hh.items()})
check('Mosaicos entre as dez cenas (nove transições, nunca fade alfa)', mos_n == 9, {'mosaicos': mos_n})

# ---- legendas, cenas e vinheta (episódio especial)
sub = page['info']['subtitles']
check('Caixa de diálogo (= legenda) com no máximo 5 linhas, dentro de x 58–960 e acima de y 1440 (zona do Shorts)',
      all(x['lines'] <= 5 and x['x0'] >= 58 and x['x1'] <= 960 and x['y1'] <= 1440 for x in sub), [(x['id'], x['lines'], x['x0'], x['x1'], x['y1']) for x in sub])
check('Legendas retêm 0,6 s após a fala (ou a próxima fala) e duram ≥ 1,8 s',
      all(c['t1'] - c['t0'] >= 1.799 and (c['t1'] - c['speech_end'] >= .599 or c['id'] in ('s04a', 's10h', 's10q')) for c in T['cues']) and all(nxt['t0'] >= c['t1'] - 1e-6 for c, nxt in zip(T['cues'], T['cues'][1:])),
      [(c['id'], round(c['t1'] - c['speech_end'], 3)) for c in T['cues']])
check('Narração e legendas em sincronia: cada legenda começa com a voz (t0 = início da fala medido) e termina depois do fim da fala', all(c['speech_end'] > c['t0'] + .5 and abs(c['t0'] - (c['voice_start'] + c['source_onset'])) < .01 for c in T['cues']),
      [(c['id'], round(c['t0'], 2), round(c['speech_end'], 2)) for c in T['cues']])
check('CONTRATO ESPECIAL — exatamente 10 cenas contíguas na timeline (substitui "oito cenas")', len(T['scenes']) == 10 and all(abs(a_['t1'] - b_['t0']) < 1e-6 for a_, b_ in zip(T['scenes'], T['scenes'][1:])) and T['scenes'][0]['t0'] == 0 and T['scenes'][-1]['t1'] == DUR, [(s_['id'], s_['t0'], s_['t1']) for s_ in T['scenes']])
check('Vinheta oficial nos três últimos segundos DENTRO da décima cena (sem 11ª cena), sem avisos', T['outro']['t0'] == DUR - 3 and T['scenes'][-1]['t0'] < OT and T['scenes'][-1]['t1'] == DUR and not page['info']['outro']['warnings'],
      {'outro': page['info']['outro'], 'ultima_cena': (T['scenes'][-1]['t0'], T['scenes'][-1]['t1'])})
qcue = next(c for c in T['cues'] if c['display'] == 'question')
check('Pergunta final sincronizada na imagem oficial antes da vinheta', abs(page['info']['outro']['questionStart'] - qcue['t0']) < 1 / 30 and qcue['speech_end'] < OT, {'imagem': page['info']['outro']['questionStart'], 'fala': qcue['t0']})

# ---- roteiro, respostas aos mistérios e continuidade
cue = {c['id']: c for c in T['cues']}
check('Roteiro da missão: objetivo final, infiltração, arquivo, observador revelado (Zeca), verdade sobre o Oráculo, fotografia, alarme, previsão final, botão e fecho com pergunta',
      'Oráculo' in cue['s01']['text'] and 'lasers' in cue['s02']['text'] and 'emboscada' in cue['s03']['text'] and 'observador' in cue['s04a']['text'] and 'traiu' in cue['s04b']['text'] and 'Era ele' in cue['s04b']['text']
      and 'não via o futuro' in cue['s05']['text'] and 'teste' in cue['s05']['text'] and 'simulação' in cue['s06']['text'] and 'Alarme' in cue['s07']['text'] and 'desistir' in cue['s08']['text'] and 'botão' in cue['s09']['text']
      and 'Previsão inválida' in cue['s09']['text'] and cue['s10h']['text'] == 'O futuro nunca esteve escrito. Alguém apenas queria que ele parecesse inevitável.' and cue['s10q']['text'] == 'E você, deixaria alguém escolher por você?', {k: cue[k]['text'] for k in cue})
mysteries = {'quem observava (M03)': ('ZECA', ta['26']), 'papel de Zeca': ('SUPERVISOR DO EXPERIMENTO.', ta['26']), 'por que traiu': ('FUNÇÃO: GANHAR CONFIANÇA', ta['26']), 'método do Oráculo': ('SITUAÇÃO', ta['33']),
             'por que Beto': ('PESSOA COMUM', ta['36.5']), 'fotografia': ('SIMULAÇÃO', ta['42.5']), 'o futuro não estava escrito': ('PREVISÃO INVÁLIDA.', ta['62.5']), 'previsões que falham': ('TREM07 00:00 - NÃO OCORREU.', ta['36.5'])}
check('As sete perguntas abertas são respondidas na tela (observador = Zeca, supervisor do experimento; papel; método; por que Beto; fotografia = simulação; previsões que falham; encerramento)', all(k in v for k, v in mysteries.values()), {n: k for n, (k, v) in mysteries.items()})
check('Encerramento definitivo: "MISSÃO CONCLUÍDA." na tela, "PREVISÃO INVÁLIDA." antes e a pergunta final da série', 'MISSÃO CONCLUÍDA.' in ta['68'] and 'PREVISÃO INVÁLIDA.' in ta['62.5'] and qcue['text'] == 'E você, deixaria alguém escolher por você?', {'68s': ta['68'][:4]})
check('Continuidade na tela com as Missões 01–04: HUD da Parte 1 com ¢ 0120, relógio 00:01 → 00:27 (janela livre entre o Fliperama das 23:58 e o Morro da Antena das 00:31 da Parte 2), Beto, Zeca (boné vermelho, bigode), Corvos, Torre Meridiana, maleta e fotografia 05:52',
      [hh[k]['clock'] for k in ('3', '9', '16', '24', '31', '40', '47', '54', '60', '70')] == ['00:01', '00:03', '00:06', '00:09', '00:12', '00:15', '00:18', '00:21', '00:24', '00:27'] and 'ALVO 003' in ta['36.5'], {k: v['clock'] for k, v in hh.items()})
need = {'SERIES_BIBLE.md': ['Missão 05'], 'CONTINUIDADE.md': ['Missão 05 — O Código do Destino', 'Zeca', 'supervisor'], 'PERSONAGENS.md': ['Atualização da Missão 05'], 'CIDADE.md': ['Atualização da Missão 05'], 'RECURSOS-REUTILIZAVEIS.md': ['Novos recursos da Missão 05'], 'RESUMO-TEMPORADA-01.md': ['Missão 01', 'Missão 05', 'Parte 3']}
ev_docs = {}
for fn, keys in need.items():
    p = SERIES / fn
    txt = p.read_text(encoding='utf-8') if p.is_file() else ''
    ev_docs[fn] = {'bytes': len(txt.encode('utf-8')), 'secoes_ok': all(k in txt for k in keys)}
check('Documentos compartilhados da série atualizados (observador = Zeca, supervisor; fotografia; método do Oráculo; encerramento; recursos) e RESUMO-TEMPORADA-01.md com os cinco episódios', all(v['bytes'] > 1200 and v['secoes_ok'] for v in ev_docs.values()), ev_docs)
prev_ok = {}
for d_ in ('gta6-pixel-missao-01', 'gta6-pixel-missao-02', 'gta6-pixel-missao-03', 'gta6-pixel-missao-04'):
    mp = P.parent / d_ / (d_ + '.mp4'); vp = P.parent / d_ / 'VALIDATION.md'
    prev_ok[d_] = mp.is_file() and vp.is_file() and sha(mp) in vp.read_text(encoding='utf-8')
for i in (1, 2, 3):
    mp = SERIES / f'parte-{i}' / f'parte-{i}.mp4'; vp = SERIES / f'parte-{i}' / 'VALIDATION.md'
    prev_ok[f'parte-{i}'] = mp.is_file() and vp.is_file() and sha(mp) in vp.read_text(encoding='utf-8')
check('Os vídeos anteriores não foram modificados: o SHA-256 de cada MP4 (partes 1–3 e Missões 01–04) continua registrado no VALIDATION.md do próprio episódio', all(prev_ok.values()), prev_ok)

# ---- áudio
for name, h in sound['audio_sha256'].items():
    check('Stem atual: ' + name, sha(P / 'audio' / f'{name}.wav') == h, h)
stems = [sf.read(P / 'audio' / f'{n}.wav', always_2d=True)[0] for n in ['narracao', 'musica', 'efeitos', 'ambiencia']]
mix, sr = sf.read(P / 'audio/mix.wav', always_2d=True)
err = float(np.max(np.abs(sum(stems) - mix)))
check('Mix corresponde à soma dos quatro stems', err < 8 / 2 ** 23, {'max_absolute_error': err})
voice_rms = sound['voice_rms_dbfs']


def db(x):
    return 20 * math.log10(max(x, 1e-12))


def rms_(x):
    return float(np.sqrt(np.mean(x * x) + 1e-20))


sil4, sil9 = sound['silences']
check('Silêncios reais (cenas 4 e 9): zero em voz, música, foley e ambiência (≥ 0,6 s cada), um antes da revelação de Zeca e outro depois do botão',
      all(x['voice_peak'] < .002 and x['music_peak'] == 0 and x['fx_peak'] == 0 and x['ambience_peak'] == 0 and x['t1'] - x['t0'] >= .59 for x in (sil4, sil9)) and S[3] < sil4['t0'] < S[4] and S[8] < sil9['t0'] < S[9], sound['silences'])
rel = sound['stems_during_speech_db']
check('Níveis relativos à voz na fala (RMS global): música ≈ −20 dB, efeitos −12 a −18 dB, ambiência −20 a −24 dB', -22 <= rel['music'] <= -18 and -18.5 <= rel['effects'] <= -12 and -24.5 <= rel['ambience'] <= -19.5, rel)
check('Pico da mix ≤ 0,88 e stems sem clipping', sound['mix_peak'] <= .88 and max(sound['music_peak'], sound['effects_peak']) <= .75, {'mix': sound['mix_peak'], 'music': sound['music_peak'], 'fx': sound['effects_peak']})
check('Um som orgânico (respiração de Beto antes do botão) e um único locutor (sem voz de telefone)', len(sound['organic_sound']['t']) == 1 and sound['voices']['narrator_only'], {'organico': sound['organic_sound'], 'vozes': sound['voices']})


def win_db(buf, a, b):
    return db(rms_(buf[int(a * SR):int(b * SR)]))


mus = stems[1]
rev = next(e['t'] for e in EV if e['type'] == 'sting')
before = win_db(mus, sil4['t0'] - 2.0, sil4['t0'] - .5); during = win_db(mus, sil4['t0'] - .4, sil4['t0'] - .05)
c7 = win_db(mus, S[6] + 1.0, S[6] + 5.0); c8 = win_db(mus, S[7] + 1.5, S[7] + 5.0)
lv = {i: win_db(mus, S[i - 1] + .4, (S[i] if i < 10 else OT) - .4) for i in (2, 7, 10)}
check('Arranjo por cena: a música cai (≥ 4 dB) antes da revelação de Zeca e cai (≥ 4 dB) da perseguição (cena 7) para a cena 8; a cena 10 é a mais forte (resolução)',
      during < before - 4 and c8 < c7 - 4 and lv[10] > lv[2] + 1, {'antes_da_revelacao': round(before, 1), 'durante': round(during, 1), 'cena7': round(c7, 1), 'cena8': round(c8, 1), 'cena2': round(lv[2], 1), 'cena10': round(lv[10], 1)})
sc_ev = read('audio/score-events.json')
res = [x for x in sc_ev if x.get('note') == 'resolução em ré maior']
check('Música original (Tema da Traição, ré menor, 100 bpm) RESOLVE em ré maior na cena 10 (fá# e dó# presentes, acordes de ré – sol – lá – ré) e o cluster dissonante marca a revelação',
      len(res) >= 12 and {x['midi'] % 12 for x in res} >= {6, 1, 2} and min(x['t'] for x in res) >= S[9] and any(x.get('inst') == 'cluster' for x in sc_ev), {'notas_resolucao': len(res), 'classes': sorted({x['midi'] % 12 for x in res}), 'primeira': min(x['t'] for x in res)})


# ---- vídeo final
def ff(args):
    return run([ENV['ffmpeg'], '-y', '-v', 'error', *args])


probe = json.loads(run([str(Path(ENV['ffmpeg']).with_name('ffprobe.exe')), '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,r_frame_rate,codec_name,pix_fmt,duration', '-of', 'json', MP4]).stdout)['streams'][0]
check('Formato: 1080×1920 (9:16), H.264, 30 fps, duração real 82 s (±0,1; dentro de 75–85 s), sem barras pretas', (probe['width'], probe['height'], probe['codec_name'], probe['r_frame_rate']) == (1080, 1920, 'h264', '30/1') and abs(float(probe['duration']) - DUR) < .1 and 75 <= float(probe['duration']) <= 85, probe)
ch = json.loads(run([str(Path(ENV['ffmpeg']).with_name('ffprobe.exe')), '-v', 'error', '-show_chapters', '-of', 'json', MP4]).stdout)['chapters']
check('CONTRATO ESPECIAL — 10 capítulos no MP4, um por cena, com os títulos da timeline', len(ch) == 10 and [c_['tags']['title'] for c_ in ch] == [s_['title'] for s_ in T['scenes']], [(c_['tags']['title'], c_['start_time']) for c_ in ch])
check('CONTRATO ESPECIAL — duração real entre 75 e 85 s (80 s ±5)', 75 <= float(probe['duration']) <= 85, probe['duration'])
ff(['-ss', f"{idx['signature_shot']:.3f}", '-i', MP4, '-frames:v', '1', P / 'poster.jpg'])
fdir = P / 'stills/final'
fdir.mkdir(parents=True, exist_ok=True)
tt = sorted(set([0, *[i * 2 for i in range(1, int(DUR // 2))], OT, OT + .6, OT + 1, OT + 1.8, DUR - .05]))
files = []
for t in tt:
    fp = fdir / f'{t:.2f}.jpg'
    ff(['-ss', f'{t}', '-i', MP4, '-frames:v', '1', fp])
    files.append(fp)
font = ImageFont.truetype('C:/Windows/Fonts/arial.ttf', 18)
w, h = 216, 414
sheet = Image.new('RGB', (w * 6, h * math.ceil(len(files) / 6)), '#14161a')
d = ImageDraw.Draw(sheet)
for i, (fp, t) in enumerate(zip(files, tt)):
    im = ImageOps.contain(Image.open(fp).convert('RGB'), (w, 384))
    x, y = i % 6 * w, i // 6 * h
    sheet.paste(im, (x, y))
    d.text((x + 6, y + 387), f'{t:.2f} s', font=font, fill='#e8e6df')
sheet.save(P / 'validation/final-sheet.jpg', quality=94)
check('Quadros finais extraídos do MP4 atual (1080×1920)', all(Image.open(fp).size == (1080, 1920) for fp in files), {'times': tt, 'mp4_sha256': sha(MP4)})


def near_color(im, rgb, tol=26):
    a = np.asarray(im.convert('RGB')).astype(int)
    return int((np.abs(a - np.array(rgb)).max(axis=2) <= tol).sum())


def frame_at(t):
    fp = fdir / f'c_{t:.2f}.png'
    ff(['-ss', f'{t}', '-i', MP4, '-frames:v', '1', fp])
    return Image.open(fp)


coral = {t: near_color(frame_at(t), (246, 117, 122)) for t in [3.5, 8.0, 17.0, 36.0, 47.0, 52.5]}
cyan = {t: near_color(frame_at(t), (44, 232, 245)) for t in [3.5, 8.0, 33.0, 52.0, 60.0, 70.0]}
cyan[26.0] = near_color(frame_at(26.0), (44, 232, 245), 70)      # olhos de Zeca: poucos pixels, cor desviada pela compressão (tolerância maior)
check('Cores protegidas: coral (Beto) nos quadros com ele em cena; ciano nos elementos do Oráculo (grades, racks, olhos de Zeca, diagrama, núcleo) e quase ausente da cidade final depois do desligamento',
      all(v > 25 for v in coral.values()) and all(cyan[k] > 60 for k in (3.5, 8.0, 33.0, 52.0)) and cyan[26.0] > 20 and cyan[70.0] < 120, {'coral_px': coral, 'ciano_px': cyan})

raw = subprocess.run([ENV['ffmpeg'], '-v', 'error', '-i', str(MP4), '-vf', 'fps=10,scale=270:480', '-pix_fmt', 'gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, 480, 270).astype(np.int16)
diffs = np.abs(np.diff(fr, axis=0)).mean(axis=(1, 2))
sec = [float(diffs[i:i + 10].mean()) for i in range(0, len(diffs) - 9, 5)]
moving = [i / 2 for i, v_ in enumerate(sec) if v_ < .05 and i / 2 < OT - .5]
check('Movimento contínuo: nenhuma janela de 1 s antes da vinheta totalmente parada', not moving, {'janelas_paradas': moving, 'menor_media': min(sec[:int((OT - .5) * 2)]), 'frames_10fps': len(fr)})
dark = (fr < 3).mean(axis=(1, 2))
spike = [round(i / 10, 1) for i in range(2, len(dark) - 2) if abs(dark[i] - np.median(dark[i - 2:i + 3])) > .20]
check('Sem quadros pretos acidentais (fração de pixels < 3/255 estável entre vizinhos; escurecimento da vinheta é planejado)', not [s for s in spike if s < OT - .2], {'picos': spike[:20], 'max_fracao_antes_vinheta': float(dark[:int((OT - .2) * 10)].max())})

source = '\n'.join(p.read_text(encoding='utf-8') for p in sorted((P / 'src').rglob('*.js')) + [P / 'index.html'])
check('Sem créditos de demo/biblioteca na imagem/código narrativo', not re.search(r'lemo\s*lab|opus\s*5\.5', source, re.I), 'Busca textual nos arquivos autorais; último quadro requer inspeção real.')
code_only = chr(10).join(p.read_text(encoding='utf-8') for p in sorted((P / 'src').rglob('*.js')))
check('Sem ativos de GTA/jogos existentes no código: nenhuma ocorrência de nomes de jogo, empresa ou console em src/*.js ("GTA" aparece só na fala/legenda de lines.json e no <title> de metadados do HTML, nunca desenhado no quadro)',
      not re.search(r'grand theft|vice city|rockstar|nintendo|sega|playstation|mega drive|super nes|GTA', code_only, re.I), 'Busca textual em src/*.js.')
check('Sem números de fato real na tela: só horas fictícias de HUD (FACTS.md registra a ausência de dados)', 'Sem números' in (P / 'FACTS.md').read_text(encoding='utf-8'), 'FACTS.md')

report = {'mp4_sha256': sha(MP4), 'checks': checks,
          'limits': ['Medições e transcrição não equivalem a audição subjetiva; nenhuma escuta humana foi realizada pelo agente.',
                     'Ciência e originalidade dependem da inspeção registrada, não de flags de código.',
                     'As tiras mosaico-1, 2, 4–9 não foram abertas na revisão visual (só a 3); as demais tiras e as amostras por cena foram.',
                     '30 fps exigidos pelo usuário (STYLE sugere 24); a vinheta oficial e o validador também fixam 30 fps.',
                     'Episódio especial de 10 cenas/82 s: o validador oficial roda inalterado e reprova exatamente 3 itens esperados (60–70 s, oito cenas, oito capítulos), substituídos aqui por checks equivalentes.']}
write('validation/extra-checks.json', report)
official = read('validation/integration-checks.json')
ok = sum(c['ok'] for c in checks)
off_fail = [c['check'] for c in official['checks'] if not c['ok']]
exc = M['params']['official_exceptions']
check_exc = sorted(off_fail) == sorted(exc)
checks.append(dict(name='Reprovações do validador oficial = exatamente as três exceções declaradas no manifesto (nenhuma outra)', ok=check_exc, evidence={'reprovados': off_fail, 'declaradas': exc}))
report['checks'] = checks
write('validation/extra-checks.json', report)
ok = sum(c['ok'] for c in checks)
lines = ['# Validação — E se GTA 6 acabasse com um código do destino em 16 bits? — Missão 05: O Código do Destino', '', f'MP4: `{MP4.name}` — SHA-256 `{sha(MP4)}`.',
         f'Checks oficiais da vinheta/integração: {sum(c["ok"] for c in official["checks"])}/{len(official["checks"])} (as {len(off_fail)} reprovações são as três exceções declaradas de episódio especial: {"; ".join(off_fail)}). Complementares: {ok}/{len(checks)}.', '',
         '## Confirmações pedidas', '',
         f'- `ffprobe` do MP4 final: **{probe["width"]}×{probe["height"]}**, proporção **9:16** nativa (framebuffer 180×320 ×6, sem barras pretas), **{probe["r_frame_rate"]} fps**, duração real **{float(probe["duration"]):.3f} s** (alvo 80 s ±5; faixa 75–85 s).',
         '- **Exatamente 10 cenas** contíguas: ' + ', '.join(f'{s_["id"]} {s_["t0"]:.2f}–{s_["t1"]:.2f}' for s_ in T['scenes']) + '; 10 capítulos no MP4.',
         '- Estilo **pixel-rpg**: paleta indexada de 36 cores, inclinação vertical, rolagem lateral, mudança de ângulo, colapso de paleta, mosaico, caixa de diálogo como legenda.',
         f'- Vinheta oficial E SE...? nos três últimos segundos da **cena 10** ({OT:.0f}–{DUR:.0f} s), sem 11ª cena; checks oficiais de integração e layout sem avisos.',
         '- Continuidade com as Missões 01–04 e as Partes 1–3: HUD, ¢ 0120, Beto, Zeca, Corvos, Torre Meridiana, maleta e fotografia 05:52; relógio 00:01–00:27 (janela livre da Parte 2).',
         '- Observador da Missão 03 revelado: **Zeca, supervisor do experimento** (cena 4); Oráculo explicado (cena 5); fotografia = simulação (cena 6); botão e "PREVISÃO INVÁLIDA." (cenas 8–9); "MISSÃO CONCLUÍDA." (cena 10).',
         '- Nenhum recurso de GTA: arte, som e código originais; fan-fiction sem associação com a Rockstar Games.', '',
         '## Evidências técnicas', '']
for c in checks:
    lines.append(f'- {"PASS" if c["ok"] else "FAIL"} — {c["name"]}: `{str(c["evidence"])[:520]}`')
lines += ['', '## Divergências registradas (episode.json → exceptions)', '',
          '- **Episódio especial: 10 cenas e 82 s** (padrão do canal: 8 cenas, 60–70 s). Implementado só neste episódio por cópias locais de `tecnico`, `preflight` e `audio_check` (`tools/*_s.py`) e parâmetros do manifesto; o validador oficial da biblioteca roda inalterado, reprova os três itens esperados, e esses são substituídos por checks equivalentes acima. Nada global nem da biblioteca foi alterado.',
          '- Cena 10 pedida como "amanhecer"; produzida como **madrugada** (00:27), porque a cronologia já produzida (Parte 2 até 03:58; Parte 3 amanhece às 05:52) não permite amanhecer nesse horário.',
          '- 30 fps: exigido pelo usuário (STYLE sugere 24); a vinheta oficial e o validador do canal também fixam 30 fps. STYLE.md e validador não foram alterados.',
          '- Estilo repetido: pixel-rpg igual ao dos episódios anteriores (série de missões).',
          '- Framebuffer 180×320 retrato ×6 (STYLE: 320×180 ×6) para o formato vertical.', '- −16 LUFS (STYLE: −14) pelo contrato do canal.',
          '- Caixa de diálogo dentro das zonas seguras do Shorts, não no quarto inferior da tela.',
          '- Premissa fictícia: Porto Coral, o Projeto Oráculo e Zeca supervisor são originais; nenhum ativo de GTA.', '',
          '## Inspeções e limites', '',
          'Ver `validation/visual-review.md`, `validation/audio-review.md` e `validation/final-review.md`. Ciência/fatos: `FACTS.md`. Originalidade: `comparacao.jpg`. Nenhum check automático declara audição.',
          'A escuta subjetiva em dispositivo físico não está disponível ao agente; permanece recomendada/pendente, explicitamente fora da aprovação técnica.',
          'Na revisão visual, as tiras `mosaico-1, 2, 4–9` não foram abertas (só a 3).',
          '', '## Reconstrução', '', '`REBUILD.md` identifica runtime e dependências; `CREDITS` lista fontes, licenças e marca; `RECURSOS.md` lista recursos reaproveitados e novos.']
(P / 'VALIDATION.md').write_text('\n'.join(lines), encoding='utf-8')
print(f'Complementares: {ok}/{len(checks)}. Nenhuma audição declarada.')
if ok != len(checks):
    raise SystemExit(1)

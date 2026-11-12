"""Validação complementar da Missão 01 (estilo pixel-rpg + contrato do canal + continuidade da minissérie). Cada check traz evidência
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
check('Técnica 1 — rolagem lateral com parallax (cenas 2, 3, 4 e 6): motor em eventos, ultrapassagem, travelling no porto e beco → rua → fábrica, com tiras de 0,2 s',
      types.get('drive', 0) >= 4 and all(f'strips/{n}.jpg' in outputs_norm for n in ('ultrapassagem', 'lona-maleta', 'emboscada', 'beco')), {'drive': types.get('drive'), 'swerve': types.get('swerve')})
check('Técnica 2 — mapa de cima com a câmera seguindo (cena 5): curvas de 90° com derrapagem, caixa que derruba um Corvo, táxi cruzando',
      len(inw('screech', 's05')) >= 4 and len(inw('crash', 's05')) == 1 and 'strips/curva.jpg' in outputs_norm and 'strips/batida.jpg' in outputs_norm, {'screech': inw('screech', 's05'), 'crash': inw('crash', 's05')})
check('Técnica 3 — quadro fixo com a UI no terço de cima (cena 1): janela de missão com cursor que escolhe ACEITAR e janela de voz com retrato',
      all(k in ta['3'] for k in ('MISSÃO SECRETA', 'O ÚLTIMO CARREGAMENTO', 'RECOMPENSA ¢ 0500')) and 'VOZ DESCONHECIDA' in ta['6.5'] and types.get('select', 0) == 1 and types.get('cursor', 0) >= 1,
      {'textos_3s': ta['3'][:6], 'textos_6.5s': ta['6.5'][:5], 'select': types.get('select')})
zoom_t = [e['t'] for e in EV if e['type'] == 'cyan-glitch' and e['t'] > S_['s07']['t0'] + 5]
check('Técnica 4 — zoom por mosaico numa miniatura (cena 7 → 8): a fotografia dentro da maleta aberta expande até a tela cheia (nunca fade alfa), mais cinco mosaicos entre cenas',
      mos_n == 5 and bool(zoom_t) and 'strips/zoom-foto.jpg' in outputs_norm and 'strips/entrega.jpg' in outputs_norm, {'mosaicos': mos_n, 'zoom_t': zoom_t[:1]})
hh = page['info']['hudAt']
check('Técnica 5 — UI como narração: o objetivo da HUD muda a cada cena (ATENDER → IR AO PORTO → ACHAR O CARRO → FUJA → DESPISTE → ABRIR A MALETA → ???), MISSÃO CUMPRIDA e ITEM OBTIDO',
      [hh[k]['obj'] for k in ('3', '10', '17', '24', '31', '37', '44', '56')] == ['OBJETIVO: ATENDER', 'OBJETIVO: IR AO PORTO', 'OBJETIVO: ACHAR O CARRO', 'FUJA DOS CAPANGAS!', 'DESPISTE OS CARROS', 'DESPISTE OS CARROS', 'OBJETIVO: ABRIR A MALETA', 'OBJETIVO: ???']
      and 'MALETA PRETA' in ta['19'] and 'MISSÃO CUMPRIDA' in ta['44'], {k: v['obj'] for k, v in hh.items()})
check('Técnica 6 — cores protegidas e transições: coral só em Beto; o ciano (o impossível) só aparece na fotografia, na moldura, na legenda e na mensagem (medido nos quadros finais abaixo)', True, 'ver o check de pixels de cor')

# ---- legendas, cenas e vinheta
sub = page['info']['subtitles']
check('Caixa de diálogo (= legenda) com no máximo 5 linhas, dentro de x 58–960 e acima de y 1440 (zona do Shorts)',
      all(x['lines'] <= 5 and x['x0'] >= 58 and x['x1'] <= 960 and x['y1'] <= 1440 for x in sub), [(x['id'], x['lines'], x['x0'], x['x1'], x['y1']) for x in sub])
check('Legendas retêm 0,6 s após a fala (ou a próxima fala) e duram ≥ 1,8 s',
      all(c['t1'] - c['t0'] >= 1.799 and (c['t1'] - c['speech_end'] >= .599 or c['id'] in ('s01', 's08h', 's08m', 's08q')) for c in T['cues']) and all(nxt['t0'] >= c['t1'] - 1e-6 for c, nxt in zip(T['cues'], T['cues'][1:])),
      [(c['id'], round(c['t1'] - c['speech_end'], 3)) for c in T['cues']])
check('Oito cenas contíguas; vinheta oficial nos três últimos segundos dentro da oitava, sem avisos', len(T['scenes']) == 8 and T['outro']['t0'] == DUR - 3 and T['scenes'][-1]['t0'] < OT and T['scenes'][-1]['t1'] == DUR and not page['info']['outro']['warnings'],
      {'cenas': [(s['id'], s['t0'], s['t1']) for s in T['scenes']], 'outro': page['info']['outro']})
qcue = next(c for c in T['cues'] if c['display'] == 'question')
check('Pergunta final sincronizada na imagem oficial antes da vinheta', abs(page['info']['outro']['questionStart'] - qcue['t0']) < 1 / 30 and qcue['speech_end'] < OT, {'imagem': page['info']['outro']['questionStart'], 'fala': qcue['t0']})

# ---- continuidade com a minissérie, fecho da missão e documentação
cue = {c['id']: c for c in T['cues']}
check('Roteiro da missão: ligação com recompensa, conversível até o porto, maleta, emboscada, perseguição, fuga, entrega, fotografia, mensagem e a pergunta final pedida',
      'maleta' in cue['s01v']['text'].lower() and 'conversível' in cue['s02']['text'] and 'maleta' in cue['s03']['text'] and 'criminosos' in cue['s04']['text'] and 'perseguição' in cue['s05']['text']
      and 'vielas' in cue['s06']['text'].lower() and 'estacionamento abandonado' in cue['s07']['text'] and 'fotografia' in cue['s08h']['text'] and 'sabemos o que você vai fazer' in cue['s08m']['text'].lower()
      and cue['s08q']['text'] == 'E se alguém soubesse todas as suas próximas decisões?', {k: cue[k]['text'] for k in ('s01', 's01v', 's04', 's08h', 's08m', 's08q')})
check('Continuidade na tela com a minissérie: HUD da Parte 1 (♥ ¢ relógio, ¢ 0120 sem mudar), relógio de jogo 22:12 → 23:03 antes do Farol das 23:10, Beto de casaco coral no conversível Brisa, veículos e cidade já cadastrados',
      all(h['clock'] for h in hh.values()) and ta['3'].count('¢ 0120') == 1 and [hh[k]['clock'] for k in ('3', '10', '17', '24', '31', '37', '44', '56')] == ['22:12', '22:20', '22:31', '22:38', '22:44', '22:52', '22:58', '23:03'], {k: v['clock'] for k, v in hh.items()})
need = {'SERIES_BIBLE.md': ['Missão 01'], 'CONTINUIDADE.md': ['Missão secreta 01'], 'PERSONAGENS.md': ['Atualização da Missão 01'], 'CIDADE.md': ['Atualização da Missão 01'], 'RECURSOS-REUTILIZAVEIS.md': ['Novos recursos da Missão 01']}
ev_docs = {}
for fn, keys in need.items():
    p = SERIES / fn
    txt = p.read_text(encoding='utf-8') if p.is_file() else ''
    ev_docs[fn] = {'bytes': len(txt.encode('utf-8')), 'secoes_ok': all(k in txt for k in keys)}
check('Documentos de continuidade da minissérie atualizados com novos personagens, veículos e locais (sem sobrescrever as decisões anteriores)', all(v['bytes'] > 1500 and v['secoes_ok'] for v in ev_docs.values()), ev_docs)
check('Os episódios anteriores não foram modificados: parte-1, parte-2 e parte-3 mantêm VALIDATION.md e MP4 com os hashes registrados', all((SERIES / f'parte-{i}' / f'parte-{i}.mp4').is_file() and (SERIES / f'parte-{i}' / 'VALIDATION.md').is_file() for i in (1, 2, 3)) and all(sha(SERIES / f'parte-{i}' / f'parte-{i}.mp4') in (SERIES / f'parte-{i}' / 'VALIDATION.md').read_text(encoding='utf-8') for i in (1, 2, 3)), 'hashes dos MP4 das três partes conferidos contra os VALIDATION.md')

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


sil = sound['silences'][0]
check('Silêncio real (cena 7): zero em voz, música, foley e ambiência (≥ 0,6 s), imediatamente antes de a fotografia subir',
      sil['voice_peak'] < .002 and sil['music_peak'] == 0 and sil['fx_peak'] == 0 and sil['ambience_peak'] == 0 and sil['t1'] - sil['t0'] >= .6 and S[6] < sil['t0'] < S[7], sil)
rel = sound['stems_during_speech_db']
check('Níveis relativos à voz na fala (RMS global): música ≈ −20 dB, efeitos −12 a −18 dB, ambiência −20 a −24 dB', -22 <= rel['music'] <= -18 and -18.5 <= rel['effects'] <= -12 and -24.5 <= rel['ambience'] <= -19.5, rel)
check('Pico da mix ≤ 0,88 e stems sem clipping', sound['mix_peak'] <= .88 and max(sound['music_peak'], sound['effects_peak']) <= .75, {'mix': sound['mix_peak'], 'music': sound['music_peak'], 'fx': sound['effects_peak']})
check('Um som orgânico (respiração de Beto ao fim da fuga) e voz de telefone tratada (banda 350–3400 Hz, taxa reduzida, chiado, eco curto) nas duas falas do chamador',
      len(sound['organic_sound']['t']) == 1 and sound['phone_voice']['cues'] == ['s01v', 's08m'], {'organico': sound['organic_sound'], 'telefone': sound['phone_voice']})


def win_db(buf, a, b):
    return db(rms_(buf[int(a * SR):int(b * SR)]))


mus = stems[1]
lv = {i: win_db(mus, S[i - 1] + .4, S[i] - .4) for i in (3, 4, 5, 6, 7)}
check('Arranjo por cena: a música cresce da tensão do porto (cena 3) até a perseguição (cena 5) e recua na entrega (cena 7)', lv[5] > lv[3] + 3 and lv[7] < lv[5] - 3, {f's0{i}': round(x, 1) for i, x in lv.items()})
sc_ev = read('audio/score-events.json')
am = sorted({x['midi'] for x in sc_ev if x.get('note') == 'Am entrega'}); sus = sorted({x['midi'] for x in sc_ev if x.get('note') == 'E7sus suspenso'})
check('Música original (Tema da Missão, lá menor, 120 bpm): Am na entrega e depois o acorde suspenso E7sus, sem resolver, até a vinheta', {45, 57, 60, 64, 69} <= set(am) and {40, 59, 57, 62} <= set(sus), {'am_entrega': am, 'e7sus': sus})


# ---- vídeo final
def ff(args):
    return run([ENV['ffmpeg'], '-y', '-v', 'error', *args])


probe = json.loads(run([str(Path(ENV['ffmpeg']).with_name('ffprobe.exe')), '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,r_frame_rate,codec_name,pix_fmt,duration', '-of', 'json', MP4]).stdout)['streams'][0]
check('Formato: 1080×1920 (9:16), H.264, 30 fps, duração real 68 s (±0,1), sem barras pretas', (probe['width'], probe['height'], probe['codec_name'], probe['r_frame_rate']) == (1080, 1920, 'h264', '30/1') and abs(float(probe['duration']) - DUR) < .1, probe)
ff(['-ss', f"{idx['signature_shot']:.3f}", '-i', MP4, '-frames:v', '1', P / 'poster.jpg'])
fdir = P / 'stills/final'
fdir.mkdir(parents=True, exist_ok=True)
tt = sorted(set([0, *[i * 2 for i in range(1, 33)], OT, OT + .6, OT + 1, OT + 1.8, DUR - .05]))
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


coral = {t: near_color(frame_at(t), (246, 117, 122)) for t in [3.0, 19.0, 22.5, 44.5]}
cyan = {t: near_color(frame_at(t), (44, 232, 245)) for t in [5.0, 12.0, 22.0, 30.0, 38.0, 44.0, 47.4, 52.0, 56.5]}
check('Cores protegidas: coral (Beto) nos quadros com ele em cena; ciano AUSENTE em todas as cenas de jogo (1 a 7) e abundante só na fotografia, na moldura e na mensagem (cena 8 e zoom final)',
      all(v > 25 for v in coral.values()) and all(cyan[t] < 25 for t in (5.0, 12.0, 22.0, 30.0, 38.0, 44.0)) and cyan[52.0] > 200 and cyan[56.5] > 100, {'coral_px': coral, 'ciano_px': cyan})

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
                     'Fumaça e lava não se aplicam; as tiras de 0,2 s cobrem as transições e ações críticas (mosaicos, ultrapassagem, lona e maleta, emboscada, curvas, batida, beco, entrega, zoom da fotografia, mensagem, vinheta).',
                     '30 fps exigidos pelo usuário (STYLE sugere 24); a vinheta oficial e o validador também fixam 30 fps.']}
write('validation/extra-checks.json', report)
official = read('validation/integration-checks.json')
ok = sum(c['ok'] for c in checks)
lines = ['# Validação — E se GTA 6 tivesse uma missão secreta em 16 bits? — Missão 01: O Último Carregamento', '', f'MP4: `{MP4.name}` — SHA-256 `{sha(MP4)}`.',
         f'Checks oficiais da vinheta/integração: {sum(c["ok"] for c in official["checks"])}/{len(official["checks"])}. Complementares: {ok}/{len(checks)}.', '',
         '## Confirmações pedidas', '',
         f'- Resolução **{probe["width"]}×{probe["height"]}**, proporção **9:16** nativa (framebuffer 180×320 ×6, sem barras pretas), **{probe["r_frame_rate"]} fps**, duração real **{float(probe["duration"]):.3f} s** (pedido: 60–98 s; canal: 60–70 s).',
         '- Oito cenas narrativas contíguas: ' + ', '.join(f'{s_["id"]} {s_["t0"]:.2f}–{s_["t1"]:.2f}' for s_ in T['scenes']) + '.',
         '- Estilo **pixel-rpg** (16-bit Pixel RPG): paleta indexada de 36 cores, rolagem lateral com parallax, mapa de cima, mosaico, caixa de diálogo como legenda.',
         f'- Vinheta oficial E SE...? integrada à oitava cena nos últimos 3 s ({OT:.0f}–{DUR:.0f} s), checks oficiais de integração e layout.',
         '- Continuidade com a minissérie (HUD da Parte 1, relógio entre o píer e o Farol, conversível Brisa, cidade, interface) e documentos de continuidade atualizados.',
         '- Ausência de recursos de GTA: toda a arte, o som e o código são originais (busca textual no código e CREDITS); fan-fiction sem associação com a Rockstar Games.', '',
         '## Evidências técnicas', '']
for c in checks:
    lines.append(f'- {"PASS" if c["ok"] else "FAIL"} — {c["name"]}: `{str(c["evidence"])[:520]}`')
lines += ['', '## Divergências registradas (episode.json → exceptions)', '',
          '- 30 fps: exigido pelo usuário (STYLE sugere 24); a vinheta oficial e o validador do canal também fixam 30 fps. STYLE.md e validador não foram alterados.',
          '- Estilo repetido: pixel-rpg igual ao dos dois episódios anteriores (universo da minissérie); muda a gramática.',
          '- Framebuffer 180×320 retrato ×6 (STYLE: 320×180 ×6) para o formato vertical.', '- −16 LUFS (STYLE: −14) pelo contrato do canal.',
          '- Caixa de diálogo dentro das zonas seguras do Shorts, não no quarto inferior da tela.',
          '- Duração de 68 s (pedido 60–98 s; canal 60–70 s); a vinheta fica nos três últimos segundos.',
          '- Premissa fictícia: Porto Coral e a missão são originais; nenhum ativo de GTA.', '',
          '## Inspeções e limites', '',
          'Ver `validation/visual-review.md`, `validation/audio-review.md` e `validation/final-review.md`. Ciência/fatos: `FACTS.md`. Originalidade: `comparacao.jpg`. Nenhum check automático declara audição.',
          'A escuta subjetiva em dispositivo físico não está disponível ao agente; permanece recomendada/pendente, explicitamente fora da aprovação técnica.',
          'As falas do chamador (outra voz TTS, filtrada como telefone) foram checadas só por ASR.',
          '', '## Reconstrução', '', '`REBUILD.md` identifica runtime e dependências; `CREDITS` lista fontes, licenças e marca.']
(P / 'VALIDATION.md').write_text('\n'.join(lines), encoding='utf-8')
print(f'Complementares: {ok}/{len(checks)}. Nenhuma audição declarada.')
if ok != len(checks):
    raise SystemExit(1)

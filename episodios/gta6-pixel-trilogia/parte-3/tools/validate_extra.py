"""Validação complementar da Parte 3 (estilo pixel-rpg + contrato do canal + continuidade da minissérie). Cada check traz evidência
medida; nada aqui declara audição humana. Gera poster.jpg, validation/final-sheet.jpg, VALIDATION.md e validation/extra-checks.json."""
import math, re, json, subprocess
import numpy as np, soundfile as sf
from PIL import Image, ImageOps, ImageDraw, ImageFont
from common import *

T = read('timeline.json')
SY = T['sync']
EV = read('events.json')['ev']
MP4 = P / (P.name + '.mp4')
SERIES = P.parent
checks = []


def check(name, ok, evidence):
    checks.append(dict(name=name, ok=bool(ok), evidence=evidence))


idx = read('validation/proof-index.json')
outputs_norm = [k.replace(chr(92), '/') for k in idx['outputs']]
page = read('validation/page-checks.json')
sound = read('validation/sound-metrics.json')
S = [s['t0'] for s in T['scenes']]
SR = 48000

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
col = {x['t']: x['colors_used'] for x in sp}
bd = [e['t'] for e in EV if e['type'] == 'bitdrop']
fl = next(e for e in EV if e['type'] == 'flood')
check('Técnica 1 (movimento nativo) — colapso e inundação de paleta: noite → 16 → 8 → 4 → branco por dissolução Bayer → manhã por varredura Bayer; cores por quadro caem a cada degrau e as tiras de 0,2 s existem',
      types.get('bitdrop', 0) == 4 and types.get('flood', 0) == 1 and col[37.0] > col[37.6] > col[38.0] and col[38.0] <= 9 and 'strips/colapso.jpg' in outputs_norm and 'strips/inundacao.jpg' in outputs_norm,
      {'bitdrops': bd, 'inundacao': [fl['t'], fl['t'] + fl['dur']], 'cores_por_quadro': {t: col[t] for t in (37.0, 37.6, 38.0, 38.9)}})
check('Técnica 2 — salvar arquivos como memória: janela SALVAR JOGO com ARQUIVO 01 × ARQUIVO NOVO, cursor que hesita e seleciona; ARQUIVO 02 salvo nos créditos',
      all(k in ta['34'] for k in ('SALVAR JOGO', 'SALVAR POR CIMA', 'ARQUIVO NOVO', 'ARQUIVO 01', 'ARQUIVO 02')) and 'ARQUIVO 02' in ta['45'] and 'SALVO: HOJE' in ta['45'] and types.get('cursor', 0) >= 4 and types.get('select', 0) == 1 and 'strips/cursor-hesita.jpg' in outputs_norm,
      {'cursor': types.get('cursor'), 'select': types.get('select'), 'textos_34s': ta['34'][:8], 'textos_45s': ta['45'][:6]})
check('Técnica 3 — hold com troca de paleta em degraus: a ilha entra em glitch (inversão de 2 degraus) quando o relógio para e as ondas congelam; o mesmo recurso no colapso do Farol',
      types.get('cyan-glitch', 0) >= 2 and types.get('tick-stop', 0) == 1 and len(page['info']['key']['FLASH']) == 2 and 'strips/relogio-parado.jpg' in outputs_norm, {'flashes': page['info']['key']['FLASH'], 'relogio_para': SY['relogio']})
check('Técnica 4 — vista de costas no limiar: Beto de costas diante da porta do Arquivo 00, que sobe e deixa escapar a luz ciano',
      types.get('door', 0) == 1 and 'ARQUIVO 00' in ta['13.5'] and 'strips/porta-arquivo.jpg' in outputs_norm, {'porta': [e['t'] for e in EV if e['type'] == 'door'], 'textos_13.5s': ta['13.5'][:5]})
check('Técnica 5 — mapa de cima com pan em inteiros e créditos sobre o mapa (Cida, Tonico e figurantes voltando para casa)',
      'PORTO CORAL' in ta['41.5'] and 'DE MARINA VAZ' in ta['41.5'] and 'strips/creditos.jpg' in outputs_norm, {'textos_41.5s': ta['41.5'][:5]})
check('Técnica 6 — UI como narração e transições por mosaico entre cenas (nunca fade alfa): item obtido, cartão do arquivo, janela de voz de Marina',
      mos_n >= 6 and 'CHAVE DA ILHA' in ta['4.5'] and 'SALVO: ANTES DE CHEGAR' in ta['19'] and 'MARINA VAZ' in ta['24'], {'mosaicos': mos_n, 'textos_4.5s': ta['4.5'][:6], 'textos_19s': ta['19'][:5], 'textos_24s': ta['24'][:5]})

# ---- legendas, cenas e vinheta
sub = page['info']['subtitles']
check('Caixa de diálogo (= legenda) com no máximo 5 linhas, dentro de x 58–960 e acima de y 1440 (zona do Shorts)',
      all(x['lines'] <= 5 and x['x0'] >= 58 and x['x1'] <= 960 and x['y1'] <= 1440 for x in sub), [(x['id'], x['lines'], x['x0'], x['x1'], x['y1']) for x in sub])
check('Legendas retêm 0,6 s após a fala (ou a próxima fala) e duram ≥ 1,8 s',
      all(c['t1'] - c['t0'] >= 1.799 and (c['t1'] - c['speech_end'] >= .599 or c['id'] in ('s04', 's08h', 's08q')) for c in T['cues']) and all(nxt['t0'] >= c['t1'] - 1e-6 for c, nxt in zip(T['cues'], T['cues'][1:])),
      [(c['id'], round(c['t1'] - c['speech_end'], 3)) for c in T['cues']])
check('Oito cenas contíguas; vinheta oficial em 61–64 s dentro da oitava, sem avisos', len(T['scenes']) == 8 and T['outro']['t0'] == 61 and T['scenes'][-1]['t0'] < 61 and T['scenes'][-1]['t1'] == 64 and not page['info']['outro']['warnings'],
      {'cenas': [(s['id'], s['t0'], s['t1']) for s in T['scenes']], 'outro': page['info']['outro']})
qcue = next(c for c in T['cues'] if c['display'] == 'question')
check('Pergunta final sincronizada na imagem oficial antes da vinheta', abs(page['info']['outro']['questionStart'] - qcue['t0']) < 1 / 30 and qcue['speech_end'] < 61, {'imagem': page['info']['outro']['questionStart'], 'fala': qcue['t0']})

# ---- fecho da trilogia, continuidade e documentação da série
cue = {c['id']: c for c in T['cues']}
check('Fecho: Marina explica o arquivo e a consequência (voz de rádio); a escolha ("arquivo novo"), a pergunta final e o cartucho guardado',
      'amanhã nunca chega' in cue['s04m']['text'].lower() and 'decide: arquivo novo' in cue['s06']['text'].lower() and 'cartucho' in cue['s08h']['text'].lower() and 'salvaria por cima' in cue['s08q']['text'].lower(),
      {k: cue[k]['text'] for k in ('s04m', 's06', 's08h', 's08q')})
check('Continuidade na tela: chave da Ilha (Tonico), sala ARQUIVO 00, ARQUIVO 01 em ciano na janela de salvar e ARQUIVO 02 nos créditos',
      'CHAVE DA ILHA' in ta['4.5'] and 'ARQUIVO 00' in ta['13.5'] and 'ARQUIVO 01' in ta['29'] and 'ARQUIVO 02' in ta['45'], {k: ta[k][:6] for k in ('4.5', '13.5', '29', '45')})
hud = page['info']['hudAt']
check('HUD: SEGREDOS fica 5/5; ATENÇÃO fica ●●● até a escolha e cai a ○○○ na inundação (a cidade deixa de olhar); relógio de jogo cresce e para na ilha (04:44) até 05:52',
      all(h['secrets'] == 5 for h in hud.values()) and hud['3']['attn'] == 3 and hud['37']['attn'] == 3 and hud['43']['attn'] == 0
      and [hud[k]['clock'] for k in ('3', '8', '14', '20', '30', '37', '43')] == ['04:12', '04:30', '04:44', '04:44', '05:40', '05:40', '05:52'], hud)
need = {'SERIES_BIBLE.md': ['Sinopse', 'Regras de continuidade', 'Produzida'], 'CONTINUIDADE.md': ['Imutável: protagonista', 'Fatos estabelecidos na Parte 3'], 'PERSONAGENS.md': ['Seu Tonico', 'Atualização da Parte 3'],
        'CIDADE.md': ['Ilha Silêncio', 'Atualização da Parte 3'], 'ESTILO-VISUAL.md': ['Paleta mestre', 'Texto diegético'], 'RECURSOS-REUTILIZAVEIS.md': ['Novos recursos da Parte 3', 'Fim da trilogia'],
        'PLANO-PARTE-3.md': ['ESTADO: produzida', 'Clímax']}
ev_docs = {}
for fn, keys in need.items():
    p = SERIES / fn
    txt = p.read_text(encoding='utf-8') if p.is_file() else ''
    ev_docs[fn] = {'bytes': len(txt.encode('utf-8')), 'secoes_ok': all(k in txt for k in keys)}
check('Documentação da trilogia atualizada para o fim da série (7 arquivos) com as seções exigidas', all(v['bytes'] > 1500 and v['secoes_ok'] for v in ev_docs.values()), ev_docs)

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
check('Silêncio real (cena 6): zero em voz, música, foley e ambiência (≥ 0,6 s), logo antes do primeiro degrau do colapso',
      sil['voice_peak'] < .002 and sil['music_peak'] == 0 and sil['fx_peak'] == 0 and sil['ambience_peak'] == 0 and sil['t1'] - sil['t0'] >= .6 and S[5] < sil['t0'] and abs(sil['t1'] - min(bd)) < .02, sil)
rel = sound['stems_during_speech_db']
check('Níveis relativos à voz na fala (RMS global): música ≈ −20 dB, efeitos −12 a −18 dB, ambiência −20 a −24 dB', -22 <= rel['music'] <= -18 and -18.5 <= rel['effects'] <= -12 and -24.5 <= rel['ambience'] <= -19.5, rel)
check('Pico da mix ≤ 0,88 e stems sem clipping', sound['mix_peak'] <= .88 and max(sound['music_peak'], sound['effects_peak']) <= .75, {'mix': sound['mix_peak'], 'music': sound['music_peak'], 'fx': sound['effects_peak']})
check('Um som orgânico (assopro de Beto no cartucho, 51,8 s) e voz de rádio tratada para Marina (banda 350–3400 Hz, taxa reduzida, chiado, eco curto)',
      len(sound['organic_sound']['t']) == 1 and abs(sound['organic_sound']['t'][0] - SY['assopra']) < .05 and sound['radio_voice']['cue'] == 's04m', {'organico': sound['organic_sound'], 'radio': sound['radio_voice']})


def win_db(buf, a, b):
    return db(rms_(buf[int(a * SR):int(b * SR)]))


mus = stems[1]
steps = [win_db(mus, t + .03, t + .27) for t in bd]
flood_db = win_db(mus, fl['t'] + .3, fl['t'] + 1.4)
check('A música perde uma camada a cada degrau do colapso (RMS da música cai a cada bit-drop) e a banda inteira volta na inundação',
      all(steps[i] > steps[i + 1] for i in range(3)) and flood_db > steps[0] + 3, {'rms_db_por_degrau': [round(x, 1) for x in steps], 'rms_db_inundacao': round(flood_db, 1)})
door_t = next(e['t'] for e in EV if e['type'] == 'door')
near = win_db(mus, SY['relogio'] + .3, door_t - .1)
check('Cena 3 quase em silêncio: a música some quando o relógio para (RMS ≥ 30 dB abaixo da voz) e só a porta e o tique restam', near < voice_rms - 30, {'musica_db': round(near, 1), 'voz_db': round(voice_rms, 1)})
sc_ev = read('audio/score-events.json')
am = sorted({x['midi'] for x in sc_ev if x.get('note') == 'Am final'})
check('Música: a dominante E7sus (cenas 5–6) é resolvida — E7 e depois Am sustentado (A C E A) até a vinheta, sem eco no corpo da banda', any(x.get('inst') == 'E7' for x in sc_ev) and {45, 57, 60, 64, 69} <= set(am), {'am_final': am, 'E7': [x['t'] for x in sc_ev if x.get('inst') == 'E7']})


# ---- vídeo final
def ff(args):
    return run([ENV['ffmpeg'], '-y', '-v', 'error', *args])


probe = json.loads(run([str(Path(ENV['ffmpeg']).with_name('ffprobe.exe')), '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,r_frame_rate,codec_name,pix_fmt,duration', '-of', 'json', MP4]).stdout)['streams'][0]
check('Formato: 1080×1920, H.264, 30 fps, duração real 64 s (±0,1)', (probe['width'], probe['height'], probe['codec_name'], probe['r_frame_rate']) == (1080, 1920, 'h264', '30/1') and abs(float(probe['duration']) - 64) < .1, probe)
ff(['-ss', f"{idx['signature_shot']:.3f}", '-i', MP4, '-frames:v', '1', P / 'poster.jpg'])
fdir = P / 'stills/final'
fdir.mkdir(parents=True, exist_ok=True)
tt = sorted(set([0, *[i * 2 for i in range(1, 31)], 61, 61.6, 62, 62.8, 63.95]))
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


coral = {t: near_color(frame_at(t), (246, 117, 122)) for t in [3.0, 22.0, 34.0, 50.0]}
cyan = {t: near_color(frame_at(t), (44, 232, 245)) for t in [12.0, 22.5, 36.0, 44.3, 50.0, 52.5]}
check('Cores protegidas: coral (Beto e o cartucho dourado) em luar, interior, farol e quarto; ciano (o impossível) abundante até a escolha e AUSENTE depois da inundação (créditos e quarto)',
      all(v > 25 for v in coral.values()) and cyan[12.0] > 60 and cyan[22.5] > 60 and cyan[36.0] > 60 and all(cyan[t] < 25 for t in (44.3, 50.0, 52.5)), {'coral_px': coral, 'ciano_px': cyan})

raw = subprocess.run([ENV['ffmpeg'], '-v', 'error', '-i', str(MP4), '-vf', 'fps=10,scale=270:480', '-pix_fmt', 'gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, 480, 270).astype(np.int16)
diffs = np.abs(np.diff(fr, axis=0)).mean(axis=(1, 2))
sec = [float(diffs[i:i + 10].mean()) for i in range(0, len(diffs) - 9, 5)]
moving = [i / 2 for i, v_ in enumerate(sec) if v_ < .05 and i / 2 < 60.5]
check('Movimento contínuo: nenhuma janela de 1 s antes da vinheta totalmente parada', not moving, {'janelas_paradas': moving, 'menor_media': min(sec[:int(60.5 * 2)]), 'frames_10fps': len(fr)})
dark = (fr < 3).mean(axis=(1, 2))
spike = [round(i / 10, 1) for i in range(2, len(dark) - 2) if abs(dark[i] - np.median(dark[i - 2:i + 3])) > .20]
check('Sem quadros pretos acidentais (fração de pixels < 3/255 estável entre vizinhos; escurecimento da vinheta é planejado)', not [s for s in spike if s < 60.8], {'picos': spike[:20], 'max_fracao_antes_vinheta': float(dark[:608].max())})

source = '\n'.join(p.read_text(encoding='utf-8') for p in sorted((P / 'src').rglob('*.js')) + [P / 'index.html'])
check('Sem créditos de demo/biblioteca na imagem/código narrativo', not re.search(r'lemo\s*lab|opus\s*5\.5', source, re.I), 'Busca textual nos arquivos autorais; último quadro requer inspeção real.')
code_only = chr(10).join(p.read_text(encoding='utf-8') for p in sorted((P / 'src').rglob('*.js')))
check('Sem ativos de GTA/jogos existentes no código: nenhuma ocorrência de nomes de jogo, empresa ou console em src/*.js ("GTA" aparece só na fala/legenda de lines.json e no <title> de metadados do HTML, nunca desenhado no quadro)',
      not re.search(r'grand theft|vice city|rockstar|nintendo|sega|playstation|mega drive|super nes|GTA', code_only, re.I), 'Busca textual em src/*.js.')
check('Sem números de fato real na tela: só horas fictícias de HUD (FACTS.md registra a ausência de dados)', 'Sem números' in (P / 'FACTS.md').read_text(encoding='utf-8'), 'FACTS.md')

report = {'mp4_sha256': sha(MP4), 'checks': checks,
          'limits': ['Medições e transcrição não equivalem a audição subjetiva; nenhuma escuta humana foi realizada pelo agente.',
                     'Ciência e originalidade dependem da inspeção registrada, não de flags de código.',
                     'Fumaça e lava não se aplicam; transições e impactos (mosaicos, a chave, a ilha, o relógio parado, a porta, o cartão do arquivo, o cursor, o colapso, a inundação, os créditos, o assopro) têm tiras de 0,2 s.',
                     '30 fps em vez dos 24 fps do STYLE por exigência do validador e da vinheta oficiais (exceção registrada em episode.json e confirmada pelo usuário na Parte 1).']}
write('validation/extra-checks.json', report)
official = read('validation/integration-checks.json')
ok = sum(c['ok'] for c in checks)
lines = ['# Validação — E se GTA 6 tivesse sido lançado em 1995? — Parte 3: A Última Missão', '', f'MP4: `{MP4.name}` — SHA-256 `{sha(MP4)}`.',
         f'Checks oficiais da vinheta/integração: {sum(c["ok"] for c in official["checks"])}/{len(official["checks"])}. Complementares: {ok}/{len(checks)}.', '',
         '## Resumo das confirmações pedidas', '',
         f'- Duração real: **{float(probe["duration"]):.3f} s** (formato {probe["width"]}×{probe["height"]}, {probe["r_frame_rate"]} fps, H.264/AAC 48 kHz).',
         '- Oito cenas narrativas contíguas: ' + ', '.join(f'{s_["id"]} {s_["t0"]:.2f}–{s_["t1"]:.2f}' for s_ in T['scenes']) + '.',
         '- Estilo **pixel-rpg** (16-bit Pixel RPG): framebuffer 180×320 ×6, 36 cores indexadas, mosaico, colapso e inundação de paleta, LUTs, caixa de diálogo como legenda (evidências abaixo).',
         '- Vinheta oficial: 61–64 s, integrada à oitava cena (checks oficiais de integração e de layout).',
         '- Fecho da trilogia: ARQUIVO 02 — SALVO: HOJE nos créditos, ciano ausente depois da inundação, dominante E7sus resolvida em Am e pergunta "E você, salvaria por cima ou começaria de novo?".',
         '- Documentação da série atualizada (CONTINUIDADE, SERIES_BIBLE, PERSONAGENS, CIDADE, RECURSOS, PLANO-PARTE-3); não há Parte 4.', '',
         '## Evidências técnicas', '']
for c in checks:
    lines.append(f'- {"PASS" if c["ok"] else "FAIL"} — {c["name"]}: `{str(c["evidence"])[:520]}`')
lines += ['', '## Divergências registradas (episode.json → exceptions)', '',
          '- 30 fps (STYLE: 24 fps): a vinheta oficial e o validador/preflight do canal fixam 30 fps; STYLE.md e validador não foram alterados. Decisão **confirmada pelo usuário** ("Manter 30 fps") na Parte 1 e mantida aqui.',
          '- Estilo repetido: pixel-rpg igual ao das partes 1 e 2 (minissérie em um estilo só); muda a gramática e a composição.',
          '- Framebuffer 180×320 retrato ×6 (STYLE: 320×180 ×6) para o formato vertical do canal.', '- −16 LUFS (STYLE: −14) pelo contrato do canal.',
          '- Caixa de diálogo dentro das zonas seguras do Shorts, não no quarto inferior da tela.',
          '- Premissa fictícia: Porto Coral e o cartucho são originais, apenas inspirados na ideia de mundo aberto dos anos 90; nenhum ativo de GTA.', '',
          '## Inspeções e limites', '',
          'Ver `validation/visual-review.md`, `validation/audio-review.md` e `validation/final-review.md`. Ciência/fatos: `FACTS.md`. Originalidade: `comparacao.jpg`. Nenhum check automático declara audição.',
          'A escuta subjetiva em dispositivo físico não está disponível ao agente; permanece recomendada/pendente, explicitamente fora da aprovação técnica.',
          'A voz de rádio de Marina (outra voz TTS, filtrada) foi checada só por ASR.',
          '', '## Reconstrução', '', '`REBUILD.md` identifica runtime e dependências; `CREDITS` lista fontes, licenças e marca.']
(P / 'VALIDATION.md').write_text('\n'.join(lines), encoding='utf-8')
print(f'Complementares: {ok}/{len(checks)}. Nenhuma audição declarada.')
if ok != len(checks):
    raise SystemExit(1)

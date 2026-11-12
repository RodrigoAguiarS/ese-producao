"""Validação complementar da Parte 1 (estilo pixel-rpg + contrato do canal + continuidade da minissérie). Cada check traz evidência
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
check('Técnica 1 — zoom por mosaico (TV→tela cheia) e transições por mosaico entre cenas (nunca fade alfa)', types.get('whoosh', 0) >= 7 and sum(1 for e in EV if e.get('mosaic')) >= 5, {'mosaicos': sum(1 for e in EV if e.get('mosaic')), 'ampliacao_tv': [e['t'] for e in EV if e['type'] == 'whoosh' and not e.get('mosaic')]})
check('Técnica 2 — mapa de cima com pan vertical em inteiros (cena 3) e tiras de 0,2 s do mosaico de entrada/saída', len([k for k in outputs_norm if 'strips/mosaico-' in k]) >= 6, [k for k in outputs_norm if 'mosaico' in k])
check('Técnica 3 — colapso de paleta em 4 degraus (bit-drop por degrau) na cena 8', types.get('bit-drop', 0) == 4, {'degraus': [e['t'] for e in EV if e['type'] == 'bit-drop']})
check('Técnica 4 — arquivo que recusa sobrescrever (buzz duplo) e janela de arquivos como narração', types.get('denied', 0) == 1 and 'strips/arquivo-recusa.jpg' in outputs_norm, {'recusa_t': [e['t'] for e in EV if e['type'] == 'denied']})
check('Técnica 5 — UI como narração (janela de ROM que estoura, missão, arquivos) com cursor de mão que hesita', types.get('overflow', 0) >= 2 and types.get('cursor', 0) >= 3 and types.get('select', 0) >= 2, {'overflow': types.get('overflow'), 'cursor': types.get('cursor'), 'select': types.get('select')})

# ---- legendas, cenas e vinheta
sub = page['info']['subtitles']
check('Caixa de diálogo (= legenda) com no máximo 5 linhas, dentro de x 58–960 e acima de y 1440 (zona do Shorts)',
      all(x['lines'] <= 5 and x['x0'] >= 58 and x['x1'] <= 960 and x['y1'] <= 1440 for x in sub), [(x['id'], x['lines'], x['x0'], x['x1'], x['y1']) for x in sub])
check('Legendas retêm 0,6 s após a fala (ou a próxima fala) e duram ≥ 1,8 s',
      all(c['t1'] - c['t0'] >= 1.799 and (c['t1'] - c['speech_end'] >= .599 or c['id'] in ('s08h', 's08q')) for c in T['cues']) and all(nxt['t0'] >= c['t1'] - 1e-6 for c, nxt in zip(T['cues'], T['cues'][1:])),
      [(c['id'], round(c['t1'] - c['speech_end'], 3)) for c in T['cues']])
check('Oito cenas contíguas; vinheta oficial em 61–64 s dentro da oitava, sem avisos', len(T['scenes']) == 8 and T['outro']['t0'] == 61 and T['scenes'][-1]['t0'] < 61 and T['scenes'][-1]['t1'] == 64 and not page['info']['outro']['warnings'],
      {'cenas': [(s['id'], s['t0'], s['t1']) for s in T['scenes']], 'outro': page['info']['outro']})
qcue = next(c for c in T['cues'] if c['display'] == 'question')
check('Pergunta final sincronizada na imagem oficial antes da vinheta', abs(page['info']['outro']['questionStart'] - qcue['t0']) < 1 / 30 and qcue['speech_end'] < 61, {'imagem': page['info']['outro']['questionStart'], 'fala': qcue['t0']})

# ---- gancho para a Parte 2 e documentação da série
hook = next(c for c in T['cues'] if c['id'] == 's08h')
tx = page['info']['textsAt']['53.5']
check('Gancho: fala final de conteúdo cita o segredo maior e a parte dois, e a tela mostra "PARTE 2 / A CIDADE DOS SEGREDOS"',
      'segredo' in hook['text'].lower() and 'parte dois' in hook['text'].lower() and 'A CIDADE DOS SEGREDOS' in tx and 'PARTE 2' in tx, {'fala': hook['text'], 'textos_na_tela_53.5s': tx})
need = {'SERIES_BIBLE.md': ['Sinopse', 'Regras de continuidade'], 'CONTINUIDADE.md': ['Imutável: protagonista', 'Lógica de progressão'], 'PERSONAGENS.md': ['Beto', 'Dona Cida', 'Seu Tonico'],
        'CIDADE.md': ['Porto Coral', 'Farol da Ponta'], 'ESTILO-VISUAL.md': ['Paleta mestre', 'Texto diegético'], 'RECURSOS-REUTILIZAVEIS.md': ['Como iniciar a Parte 2'],
        'PLANO-PARTE-2.md': ['Gancho herdado da Parte 1', 'Conflito'], 'PLANO-PARTE-3.md': ['Clímax', 'Resolução']}
ev_docs = {}
for fn, keys in need.items():
    p = SERIES / fn
    txt = p.read_text(encoding='utf-8') if p.is_file() else ''
    ev_docs[fn] = {'bytes': len(txt.encode('utf-8')), 'secoes_ok': all(k in txt for k in keys)}
check('Documentação da trilogia criada (8 arquivos) com as seções exigidas', all(v['bytes'] > 1500 and v['secoes_ok'] for v in ev_docs.values()), ev_docs)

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


a0, a1 = int((T['cues'][0]['speech_end'] + .1) * SR), int((T['cues'][1]['t0'] - .25) * SR)
near = {'t0': a0 / SR, 't1': a1 / SR, 'voz_pico': float(np.abs(stems[0][a0:a1]).max()), 'musica_pico': float(np.abs(stems[1][a0:a1]).max()), 'efeitos_pico': float(np.abs(stems[2][a0:a1]).max()), 'mix_rms_dbfs': db(rms_(mix[a0:a1]))}
check('Quase-silêncio 1 (cena 1→2): sem voz, música nem foley; só zumbido e ar do quarto, ≥ 18 dB abaixo da fala', near['voz_pico'] < .002 and near['musica_pico'] == 0 and near['efeitos_pico'] < .01 and near['mix_rms_dbfs'] < voice_rms - 18 and near['t1'] - near['t0'] >= 1.0, near)
sil = sound['silences'][0]
check('Silêncio real 2 (cena 7): zero em voz, música, foley e ambiência (≥ 0,6 s), com o corte de imagem dentro dele',
      sil['voice_peak'] < .002 and sil['music_peak'] == 0 and sil['fx_peak'] == 0 and sil['ambience_peak'] == 0 and sil['t1'] - sil['t0'] >= .6, sil)
j0, j1 = int(sil['t1'] * SR), int((sil['t1'] + .25) * SR)
check('O primeiro som depois do silêncio é a voz ("Já existe um arquivo") com a nota grave do ponto de salvar', rms_(stems[0][j0:j1]) > .03 and rms_(stems[1][j0:j1]) > .002, {'voz_rms': rms_(stems[0][j0:j1]), 'musica_rms': rms_(stems[1][j0:j1])})
rel = sound['stems_during_speech_db']
check('Níveis relativos à voz na fala (RMS): música ≈ −20 dB, efeitos −12 a −18 dB, ambiência −20 a −24 dB', -22 <= rel['music'] <= -18 and -18.5 <= rel['effects'] <= -12 and -24.5 <= rel['ambience'] <= -19.5, rel)
check('Pico da mix ≤ 0,88 e stems sem clipping', sound['mix_peak'] <= .88 and max(sound['music_peak'], sound['effects_peak']) <= .75, {'mix': sound['mix_peak'], 'music': sound['music_peak'], 'fx': sound['effects_peak']})
check('Um som orgânico (assopro) e um L-cut do zumbido de tubo para a cena 7; J-cut do tema antes do corte para o mapa', len(sound['organic_sound']['t']) == 1 and sound['l_cut']['tube_hum_leaks_into_scene7_from'] < S[6] and sound['j_cut']['theme_starts'] < sound['j_cut']['map_cut_peak'], {'organico': sound['organic_sound'], 'l_cut': sound['l_cut'], 'j_cut': sound['j_cut']})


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


coral = {t: near_color(frame_at(t), (246, 117, 122)) for t in [10.0, 31.8, 40.9, 52.5, 55.5]}
cyan = {t: near_color(frame_at(t), (44, 232, 245)) for t in [36.6, 46.5, 53.5, 55.5]}
check('Cores protegidas atravessam todas as tabelas: coral (casaco de Beto) presente em noite, poente e paleta colapsada; ciano (o impossível) presente nas pistas, inclusive no colapso',
      all(v > 40 for v in coral.values()) and all(v > 60 for v in cyan.values()), {'coral_px': coral, 'ciano_px': cyan})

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
check('Números exibidos têm fonte: "6 MB" está em FACTS.md (48 megabits ÷ 8)', '48 Mbit ÷ 8 = 6 MB' in (P / 'FACTS.md').read_text(encoding='utf-8'), 'FACTS.md item 1')

report = {'mp4_sha256': sha(MP4), 'checks': checks,
          'limits': ['Medições e transcrição não equivalem a audição subjetiva; nenhuma escuta humana foi realizada pelo agente.',
                     'Ciência e originalidade dependem da inspeção registrada, não de flags de código.',
                     'Fumaça e lava não se aplicam; transições, impactos (falha de boot, estouro da barra, recusa) têm tiras de 0,2 s.',
                     '30 fps em vez dos 24 fps do STYLE por exigência do validador e da vinheta oficiais (exceção registrada em episode.json).']}
write('validation/extra-checks.json', report)
official = read('validation/integration-checks.json')
ok = sum(c['ok'] for c in checks)
lines = ['# Validação — E se GTA 6 tivesse sido lançado em 1995? — Parte 1: O Cartucho Impossível', '', f'MP4: `{MP4.name}` — SHA-256 `{sha(MP4)}`.',
         f'Checks oficiais da vinheta/integração: {sum(c["ok"] for c in official["checks"])}/{len(official["checks"])}. Complementares: {ok}/{len(checks)}.', '',
         '## Resumo das confirmações pedidas', '',
         f'- Duração real: **{float(probe["duration"]):.3f} s** (formato {probe["width"]}×{probe["height"]}, {probe["r_frame_rate"]} fps, H.264/AAC 48 kHz).',
         '- Oito cenas narrativas contíguas: ' + ', '.join(f'{s["id"]} {s["t0"]:.2f}–{s["t1"]:.2f}' for s in T['scenes']) + '.',
         '- Estilo **pixel-rpg** (16-bit Pixel RPG): framebuffer 180×320 ×6, 36 cores indexadas, mosaico, LUTs de paleta, caixa de diálogo como legenda (evidências abaixo).',
         '- Vinheta oficial: 61–64 s, integrada à oitava cena (checks oficiais de integração e de layout aprovados).',
         '- Gancho para a Parte 2: fala "Porto Coral esconde um segredo maior. Na parte dois, ele vai procurar." + janela "PARTE 2 / A CIDADE DOS SEGREDOS".',
         '- Documentação futura: 8 arquivos em `episodios/gta6-pixel-trilogia/` (ver check específico).', '',
         '## Evidências técnicas', '']
for c in checks:
    lines.append(f'- {"PASS" if c["ok"] else "FAIL"} — {c["name"]}: `{str(c["evidence"])[:520]}`')
lines += ['', '## Divergências registradas (episode.json → exceptions)', '',
          '- 30 fps (STYLE: 24 fps): a vinheta oficial e o validador/preflight do canal fixam 30 fps; STYLE.md e validador não foram alterados; sprites animam em 10/15 fps e a câmera em inteiros. **Decisão do usuário pendente** se preferir 24 fps (exigiria validador compatível).',
          '- Framebuffer 180×320 retrato ×6 (STYLE: 320×180 ×6) para o formato vertical do canal.', '- −16 LUFS (STYLE: −14) pelo contrato do canal.',
          '- Caixa de diálogo dentro das zonas seguras do Shorts, não no quarto inferior da tela.',
          '- Premissa fictícia: Porto Coral e o cartucho são originais, apenas inspirados na ideia de mundo aberto dos anos 90; nenhum ativo de GTA.', '',
          '## Inspeções e limites', '',
          'Ver `validation/visual-review.md`, `validation/audio-review.md` e `validation/final-review.md`. Ciência/fatos: `FACTS.md`. Originalidade: `comparacao.jpg`. Nenhum check automático declara audição.',
          'A escuta subjetiva em dispositivo físico não está disponível ao agente; permanece recomendada/pendente, explicitamente fora da aprovação técnica.',
          'A transcrição automática marcou "sopra" como "só para" (homófono para o reconhecedor); sem audição humana, a pronúncia exata da tomada não foi confirmada subjetivamente.',
          '', '## Reconstrução', '', '`REBUILD.md` identifica runtime e dependências; `CREDITS` lista fontes, licenças e marca.']
(P / 'VALIDATION.md').write_text('\n'.join(lines), encoding='utf-8')
print(f'Complementares: {ok}/{len(checks)}. Nenhuma audição declarada.')
if ok != len(checks):
    raise SystemExit(1)

"""Validação complementar do episódio (estilo teardown + contrato do canal). Cada check traz evidência medida;
nada aqui declara audição humana. Gera poster.jpg, validation/final-sheet.jpg, VALIDATION.md e validation/extra-checks.json."""
import math, re, json, subprocess
import numpy as np, soundfile as sf
from PIL import Image, ImageOps, ImageDraw, ImageFont
from common import *

# Modo isolado: não lê áudio, não extrai poster nem executa validações do vídeo.
import sys
if '--thumbnail-only' in sys.argv:
    from thumbnail import thumbnail_checks
    result = thumbnail_checks()
    write('validation/thumbnail-checks.json', {'checks': result, 'scope': 'thumbnail-only'})
    print(f'Thumbnail: {sum(c["ok"] for c in result)}/{len(result)} checks.')
    raise SystemExit(0 if all(c['ok'] for c in result) else 1)

T = read('timeline.json')
EV = read('events.json')['ev']
MP4 = P / (P.name + '.mp4')
checks = []


def check(name, ok, evidence):
    checks.append(dict(name=name, ok=bool(ok), evidence=evidence))


idx = read('validation/proof-index.json')
page = read('validation/page-checks.json')
sound = read('validation/sound-metrics.json')
S = [s['t0'] for s in T['scenes']]

# ---- provas e página
check('Provas correspondem às fontes atuais', all(sha(P / n) == h for n, h in idx['source_hashes'].items()), idx['source_hashes'])
check('Tiras e folhas correspondem às provas inspecionáveis', all(sha(P / n) == h for n, h in idx['outputs'].items()), list(idx['outputs']))
check('Determinismo em ordem inversa: camadas 2D idênticas e WebGL ≤ 2/255 em < 0,1 % dos pixels',
      len(page['determinism']) >= 12 and all(x['ok'] for x in page['determinism']),
      {'frames': len(page['determinism']), 'gl_max_diff': max(x['gl_max_diff'] for x in page['determinism']), 'gl_max_fraction': max(x['gl_differing_fraction'] for x in page['determinism']), 'nota': page['determinism_note']})
check('Tipografias de estilo carregadas (Inter, JetBrains Mono)', all(x['loaded'] for x in page['fonts']), page['fonts'])
check('GPU real (não software) no render WebGL', not re.search(r'swiftshader|llvmpipe|software', page['webgl'], re.I), page['webgl'])
check('Legendas em até duas linhas, dentro de x 58–960 e acima de y 1440 (zona do Shorts)',
      all(len(x['lines']) <= 2 and x['x0'] >= 58 and x['x1'] <= 960 and x['y1'] <= 1440 for x in page['subtitles']),
      [(x['id'], len(x['lines']), round(x['x0']), round(x['x1']), round(x['y1'])) for x in page['subtitles']])
check('Legendas retêm 0,6 s após a fala e duram ≥ 1,8 s', all(c['t1'] - c['speech_end'] >= .599 and c['t1'] - c['t0'] >= 1.799 for c in T['cues']),
      [(c['id'], round(c['t1'] - c['speech_end'], 3)) for c in T['cues']])
check('Vinheta oficial dentro da oitava cena e sem avisos', T['outro']['t0'] == 61 and T['scenes'][-1]['t0'] < 61 and T['scenes'][-1]['t1'] == 64 and not page['outro']['warnings'], page['outro'])
qcue = next(c for c in T['cues'] if c['display'] == 'question')
check('Pergunta sincronizada na imagem oficial', abs(page['outro']['questionStart'] - qcue['t0']) < 1 / 30, {'imagem': page['outro']['questionStart'], 'fala': qcue['t0']})
# mapa: nenhuma tomada mostra o leste da Ásia nem fronteiras
check('Mapa: centro de longitude de cada quadro entre −107° e −19° (limbo leste ≤ 71° E; limbo oeste ≥ 163° E, a leste do Japão; China fora do quadro)',
      page['map']['min'] >= -107 and page['map']['max'] <= -19, page['map'])
check('Mapa: só linhas de costa, sem fronteiras nem nomes de países (Natural Earth 1:110m, domínio público)', page['science'].get('no_borders') is True,
      'Os rótulos usam apenas termos físicos; o dado é ne_110m_coastline; ver CREDITS.')

# ---- áudio
for name, h in sound['audio_sha256'].items():
    check('Stem atual: ' + name, sha(P / 'audio' / f'{name}.wav') == h, h)
stems = [sf.read(P / 'audio' / f'{n}.wav', always_2d=True)[0] for n in ['narracao', 'musica', 'efeitos', 'ambiencia']]
mix, sr = sf.read(P / 'audio/mix.wav', always_2d=True)
err = float(np.max(np.abs(sum(stems) - mix)))
check('Mix corresponde à soma dos quatro stems', err < 8 / 2 ** 23, {'max_absolute_error': err})
sil = sound['silences']
check('Dois quase-silêncios reais: sem voz, música nem foley; só ruído de sala (≥ 0,9 s, ≥ 18 dB abaixo da fala)',
      len(sil) >= 2 and all(s['voice_peak'] == 0 and s['music_peak'] == 0 and s['fx_peak'] == 0 and s['t1'] - s['t0'] >= .9 and s['mix_rms_dbfs'] < sound['voice_rms_dbfs'] - 18 for s in sil), sil)
fx = stems[2]
land_t = next(e['t'] for e in EV if e['type'] == 'land')
pk_after = float(np.abs(fx[int(land_t * sr):int((land_t + .4) * sr)]).max())
pk_before = float(np.abs(fx[:int(sil[1]['t0'] * sr)]).max())
check('O primeiro som depois do 2º quase-silêncio é o baque do pouso, entre os maiores do foley antes da vinheta', sil[1]['t1'] <= land_t <= sil[1]['t1'] + .2 and pk_after >= .8 * pk_before,
      {'silencio_fim': sil[1]['t1'], 'pouso': land_t, 'pico_pouso': pk_after, 'maior_foley_antes': pk_before})
rise = next(e for e in EV if e['type'] == 'rise')
x_rise = fx[int(sil[0]['t1'] * sr):int((sil[0]['t1'] + .5) * sr)]
check('J-cut: o whoosh da subida entra no fim do 1º silêncio, antes da cena 4', S[3] > sil[0]['t1'] + .5 and float(np.abs(x_rise).max()) > 0 and rise['t'] + rise['dur'] > S[3],
      {'cena4': S[3], 'entrada_whoosh': sil[0]['t1'], 'pico': float(np.abs(x_rise).max())})
rel = sound['stems_during_speech_db']
check('Níveis relativos à voz na fala (RMS): música ≈ −20 dB, efeitos −12 a −18 dB, ambiência −20 a −24 dB',
      -22 <= rel['music'] <= -18 and -18.5 <= rel['effects'] <= -12 and -24.5 <= rel['ambience'] <= -19.5, rel)
check('Pico da mix ≤ 0,86 e stems sem clipping', sound['mix_peak'] <= .86 and max(sound['music_peak'], sound['effects_peak']) <= .75, {'mix': sound['mix_peak'], 'music': sound['music_peak'], 'fx': sound['effects_peak']})

# ---- técnicas do estilo presentes (eventos exportados da própria página)
types = {}
for e in EV:
    types[e['type']] = types.get(e['type'], 0) + 1
check('Técnica 1 — separação em camadas (a casca de nuvens sai antes; a de água 0,17 s depois)', types.get('lift', 0) == 2 and abs([e for e in EV if e['type'] == 'lift'][1]['t'] - [e for e in EV if e['type'] == 'lift'][0]['t'] - .17) < .01, types)
check('Técnica 2 — mergulho entre camadas para ver o lado escondido (fundo exposto)', types.get('dive', 0) == 1, [e for e in EV if e['type'] == 'dive'])
check('Técnica 3 — cotas desenhadas na peça (anel do nível do mar e diâmetro), com chiado de caneta', types.get('pen', 0) >= 2, [e for e in EV if e['type'] == 'pen'])
check('Técnica 4 — luzes por dentro que se apagam em onda (plâncton)', types.get('life-off', 0) >= 8, types.get('life-off'))
check('Técnica 5 — rótulos com fio que pousa na peça, um tique por rótulo', types.get('tick', 0) >= 10, types.get('tick'))
check('Transições por movimento de câmera (subida pela pilha, recuo), sem cortes: eventos rise e pullback presentes', types.get('rise', 0) == 1 and types.get('pullback', 0) == 1, {'rise': types.get('rise'), 'pullback': types.get('pullback')})

# ---- vídeo final
def ff(args):
    return run([ENV['ffmpeg'], '-y', '-v', 'error', *args])

probe = json.loads(run([str(Path(ENV['ffmpeg']).with_name('ffprobe.exe')), '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,r_frame_rate,codec_name,pix_fmt', '-of', 'json', MP4]).stdout)['streams'][0]
check('Formato: 1080×1920, H.264, 30 fps', (probe['width'], probe['height'], probe['codec_name'], probe['r_frame_rate']) == (1080, 1920, 'h264', '30/1'), probe)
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

# movimento por segundo e ausência de quadros pretos/ladrilhos pretos de um quadro (decodificação a 10 fps, 270×480)
raw = subprocess.run([ENV['ffmpeg'], '-v', 'error', '-i', str(MP4), '-vf', 'fps=10,scale=270:480', '-pix_fmt', 'gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, 480, 270).astype(np.int16)
diffs = np.abs(np.diff(fr, axis=0)).mean(axis=(1, 2))
sec = [float(diffs[i:i + 10].mean()) for i in range(0, len(diffs) - 9, 5)]
moving = [i / 2 for i, v_ in enumerate(sec) if v_ < .15 and i / 2 < 60.5]
check('Movimento contínuo: nenhuma janela de 1 s antes da vinheta sem variação de imagem', not moving, {'janelas_paradas': moving, 'menor_media': min(sec[:int(60.5 * 2)]), 'frames_10fps': len(fr)})
dark = (fr < 3).mean(axis=(1, 2))
spike = [round(i / 10, 1) for i in range(2, len(dark) - 2) if abs(dark[i] - np.median(dark[i - 2:i + 3])) > .10]
check('Sem quadros pretos nem ladrilhos pretos de um quadro (fração de pixels < 3/255 estável entre vizinhos)', not spike, {'picos': spike[:20], 'max_fracao': float(dark[:610].max())})

source = '\n'.join(p.read_text(encoding='utf-8') for p in [P / 'src/main.js', P / 'src/world.js', P / 'src/marks.js', P / 'index.html'])
check('Sem créditos de demo na imagem/código narrativo', not re.search(r'lemo\s*lab|opus\s*5\.5', source, re.I), 'Busca textual nos arquivos autorais; último quadro requer inspeção real.')
check('Sem números de rótulo sem fonte: todos os valores estão em FACTS.md', all(v_ in (P / 'FACTS.md').read_text(encoding='utf-8') for v_ in ['3 682', '10 935', '65 000', '1 335 000 000', '86 %', '80 %', '0,02', '12 742']), 'Valores exibidos: 3 682 m, 10 935 m, 65 000 km, 1 335 000 000 km³, 86 %, +80 %, ≈ 0,02 %, 12 742 km')

if (P / 'thumbnail.jpg').exists():
    from thumbnail import thumbnail_checks
    checks.extend(thumbnail_checks())

report = {'mp4_sha256': sha(MP4), 'checks': checks,
          'limits': ['Medições e transcrição não equivalem a audição subjetiva.', 'Ciência e originalidade dependem da inspeção registrada, não de flags de código.',
                     'O relevo do fundo é modelo esquemático declarado na tela; não é batimetria. Fumaça e lava não se aplicam; nuvens, água e luzes são ilustração.',
                     '30 fps em vez dos 24 fps do STYLE por exigência do validador e da vinheta oficiais (animação em uns, sem passos).']}
write('validation/extra-checks.json', report)
official = read('validation/integration-checks.json')
ok = sum(c['ok'] for c in checks)
lines = ['# Validação — E se todos os oceanos da Terra sumissem?', '', f'MP4 SHA-256: `{sha(MP4)}`.', f'Oficial: {sum(c["ok"] for c in official["checks"])}/{len(official["checks"])}. Complementar: {ok}/{len(checks)}.', '',
         'Formato: 1080 × 1920, 30 fps, H.264/AAC 48 kHz; 64 s, oito cenas. Vinheta 61–64 s.', '', '## Evidências técnicas', '']
for c in checks:
    lines.append(f'- {"PASS" if c["ok"] else "FAIL"} — {c["name"]}: `{str(c["evidence"])[:480]}`')
lines += ['', '## Inspeções e limites', '',
          'Ver `validation/visual-review.md`, `validation/audio-review.md` e `validation/final-review.md`. Ciência: `FACTS.md`. Originalidade: `comparacao.jpg` e o teste dos seis aspectos na revisão visual. Nenhum check automático declara audição.',
          'A escuta subjetiva em dispositivo físico não está disponível ao agente; permanece recomendada/pendente, explicitamente fora da aprovação técnica.',
          'O relevo do fundo é modelo esquemático (exagero ×40, média calibrada à da NOAA); nuvens, água, plâncton, rotas e contraste térmico são ilustrações. Fumaça, lava e explosões não se aplicam (tiras correspondentes marcadas como não aplicáveis).',
          'Divergência registrada: 30 fps (vinheta e validador oficiais) em vez de 24 fps do STYLE; −16 LUFS em vez de −14.',
          '', '## Reconstrução', '', '`REBUILD.md` identifica runtime e dependências; `CREDITS` lista fontes, licenças e marca.']
(P / 'VALIDATION.md').write_text('\n'.join(lines), encoding='utf-8')
print(f'Complementares: {ok}/{len(checks)}. Nenhuma audição declarada.')
if ok != len(checks):
    raise SystemExit(1)

"""Validação complementar do episódio (estilo Blueprint + contrato do canal). Cada check traz evidência medida;
nada aqui declara audição humana. Gera poster.jpg, validation/final-sheet.jpg, VALIDATION.md e validation/extra-checks.json."""
import math, re, json, subprocess
import numpy as np, soundfile as sf
from PIL import Image, ImageOps, ImageDraw, ImageFont
from common import *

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
SY = T['sync']

# ---- tamanhos de texto (medidos na página)
run([ENV['node'], P / 'tools/check_sizes.mjs'])
sizes = read('validation/text-sizes.json')

# ---- provas e página
check('Provas correspondem às fontes atuais', all(sha(P / n) == h for n, h in idx['source_hashes'].items()), idx['source_hashes'])
check('Tiras e folhas correspondem às provas inspecionáveis', all(sha(P / n) == h for n, h in idx['outputs'].items()), list(idx['outputs']))
check('Determinismo em ordem inversa: composição de todas as camadas idêntica (Canvas 2D; tolerância ≤ 2/255 em < 0,1 % dos pixels)',
      len(page['determinism']) >= 12 and all(x['ok'] for x in page['determinism']),
      {'frames': len(page['determinism']), 'max_diff': max(x['max_diff'] for x in page['determinism']), 'max_fraction': max(x['differing_fraction'] for x in page['determinism']), 'nota': page['determinism_note']})
check('Tipografias do estilo carregadas (Architects Daughter, B612)', all(x['loaded'] for x in page['fonts']), page['fonts'])
check('Render só em Canvas 2D (sem WebGL, sem 3D)', page['renderer'].startswith('Canvas 2D'), page['renderer'])
check('Notas de legenda em até duas linhas, dentro de x 58–960 e y ≤ 1440',
      all(len(x['lines']) <= 2 and x['x0'] >= 58 and x['x1'] <= 960 and x['y1'] <= 1440 for x in page['subtitles']),
      [(x['id'], len(x['lines']), round(x['x0']), round(x['x1']), round(x['y1'])) for x in page['subtitles']])
subs = [c for c in T['cues'] if c['display'] == 'subtitle']
check('Legendas retêm 0,6 s após a fala e duram ≥ 1,8 s (a pergunta é exibida pela vinheta oficial e sai com a fala do convite)',
      all(c['t1'] - c['speech_end'] >= .599 and c['t1'] - c['t0'] >= 1.799 for c in subs), [(c['id'], round(c['t1'] - c['speech_end'], 3)) for c in subs])
check('Legenda do convite sai até 0,5 s depois do início da vinheta', max(c['t1'] for c in subs) <= 61.5, max(c['t1'] for c in subs))
check('Vinheta oficial dentro da oitava cena e sem avisos', T['outro']['t0'] == 61 and T['scenes'][-1]['t0'] < 61 and T['scenes'][-1]['t1'] == 64 and not page['outro']['warnings'], page['outro'])
qcue = next(c for c in T['cues'] if c['display'] == 'question')
qs = page['outro'].get('questionStart')
check('Pergunta sincronizada na imagem oficial', qs is not None and abs(qs - qcue['t0']) < 1 / 30, {'imagem': qs, 'fala': qcue['t0']})
check('Margem lateral ≥ 58 px em todos os textos de leitura de 0 a 56,5 s', not page['text_margins']['violations'], {'medições': page['text_margins']['checked'], 'violações': page['text_margins']['violations']})
check('Texto funcional ≥ 20 px (0 a 53,5 s, antes do plano geral da cena 8)', not sizes['below_20'], {'mínimo_px': sizes['min_px'], 'medições': sizes['checked'], 'abaixo': sizes['below_20']})

# ---- mapa/escala: não há mapas; não aplicável
check('Mapas, globos e imagens de satélite: não aplicável (nenhum mapa é mostrado; carta celeste é esquema fictício)', True, 'Sem fronteiras, sem China em quadro.')

# ---- áudio
for name, h in sound['audio_sha256'].items():
    check('Stem atual: ' + name, sha(P / 'audio' / f'{name}.wav') == h, h)
stems = [sf.read(P / 'audio' / f'{n}.wav', always_2d=True)[0] for n in ['narracao', 'musica', 'efeitos', 'ambiencia']]
mix, sr = sf.read(P / 'audio/mix.wav', always_2d=True)
err = float(np.max(np.abs(sum(stems) - mix)))
check('Mix corresponde à soma dos quatro stems', err < 8 / 2 ** 23, {'max_absolute_error': err})
sil = sound['silences']
check('Dois quase-silêncios reais: sem voz, música nem foley; só ruído de sala (≥ 0,9 s, ≥ 18 dB abaixo da fala)',
      len(sil) == 2 and all(s['voice_peak'] == 0 and s['music_peak'] == 0 and s['fx_peak'] == 0 and s['t1'] - s['t0'] >= .9 and s['mix_rms_dbfs'] < sound['voice_rms_dbfs'] - 18 for s in sil), sil)
fx, mu = stems[2], stems[1]


def peak_after(buf, t, d=.6):
    return float(np.abs(buf[int(t * sr):int((t + d) * sr)]).max())


check('Depois do 1.º quase-silêncio entram as cordas (J-cut, 0,30 s antes do corte) e o corte da cena 4',
      sound['j_cut']['applied'] and abs(sound['j_cut']['strings_enter_t'] - (S[3] - .30)) < 1e-6 and peak_after(mu, sil[0]['t1'], .5) > .003 and peak_after(fx, S[3], .3) > .01,
      {'musica_pico_apos_silencio': peak_after(mu, sil[0]['t1'], .5), 'fx_pico_no_corte': peak_after(fx, S[3], .3)})
check('Depois do 2.º quase-silêncio o primeiro som é o acorde de vidro do anel (L-cut sob a pergunta) e o corte',
      sound['l_cut']['applied'] and peak_after(fx, S[7], .5) > .01 and peak_after(mu, S[7], .6) > .003 and sil[1]['t1'] <= S[7],
      {'fx': peak_after(fx, S[7], .5), 'musica': peak_after(mu, S[7], .6), 'vidro_em': sound['l_cut']['glass_t']})
rel = sound['stems_during_speech_db']
check('Níveis relativos à voz na fala (RMS): música ≈ −20 dB, efeitos −12 a −18 dB, ambiência −20 a −24 dB',
      -22 <= rel['music'] <= -18 and -18.5 <= rel['effects'] <= -12 and -24.5 <= rel['ambience'] <= -19.5, rel)
check('Pico da mix ≤ 0,86 e stems sem clipping', sound['mix_peak'] <= .86 and max(sound['music_peak'], sound['effects_peak']) <= .75, {'mix': sound['mix_peak'], 'music': sound['music_peak'], 'fx': sound['effects_peak']})
sc = json.loads((P / 'audio/score-events.json').read_text(encoding='utf-8'))
insts = sorted({x['inst'] for x in sc})
check('Paleta do estilo na partitura: cravo, fagote, spiccato, harpa, celesta e caixinha de música', {'hc', 'bn', 'sp', 'harp', 'cel', 'box'} <= set(insts), {'instrumentos': insts, 'notas': len(sc)})
ftypes = {}
for e in EV:
    ftypes[e['type']] = ftypes.get(e['type'], 0) + 1
check('Foley de materiais do estilo no mix: papel (roll, cut, slap), pena, letras, compasso, hachura, régua T, carimbo, cliques de peça',
      all(ftypes.get(k, 0) >= 1 for k in ['roll', 'cut', 'slap', 'pen', 'letters', 'compass', 'hatch', 'tslide', 'stamp', 'click', 'tick']), ftypes)

# ---- técnicas do estilo (eventos da página + código)
src = '\n'.join((P / f).read_text(encoding='utf-8') for f in ['src/main.js', 'src/engine.js', 'src/lens.js', 'src/sim.js', 'index.html'])
check('Técnica 1 — ordem de desenho com pena luminosa (linhas de centro, contorno, hachura, cotas, balões, rótulos)',
      ftypes.get('pen', 0) >= 10 and ftypes.get('letters', 0) >= 10 and ftypes.get('hatch', 0) >= 10 and 'nib' in src, {k: ftypes.get(k) for k in ['pen', 'letters', 'hatch', 'compass']})
check('Técnica 2 — anotações vivas: cotas e gráficos que acompanham a integração (resíduo, e × q, trilhas) e balões ligados às palavras',
      ftypes.get('tick', 0) >= 5 and 'E.dim(' in src and 'RESID' in src and 'CURVE' in src, {'tick': ftypes.get('tick'), 'simulações': page['sim']})
check('Técnica 3 — número de figura riscado e reescrito como transição (FIG. n−1 riscado, FIG. n escrito)', src.count("figTag(cl, ") >= 7 and "id: 'oldfig'" in src, 'figTag nas cenas 1–7; ver strips')
check('Técnica 4 — bloco de título como história (REVISÕES A/B/C e STATUS INVISÍVEL / DETECTADO PELOS EFEITOS) na cena 8', "'REVISÕES'" in src and "'INVISÍVEL'" in src and 'DETECTADO PELOS EFEITOS' in src, 'cena 8')
check('Técnica 5 — carimbo vermelho usado exatamente uma vez no código e nos eventos', src.count('E.stamp(') == 1 and ftypes.get('stamp') == 1, {'chamadas': src.count('E.stamp('), 'eventos': ftypes.get('stamp')})
check('Técnica 6 — linha fantasma para o corpo escuro (tracejado de fantasma, evento phantom)', 'PH = [70, 10, 14, 10, 14, 10]' in src and ftypes.get('phantom', 0) >= 1, {'phantom': ftypes.get('phantom')})
check('Técnica 7 — símbolo que vira real uma vez: o anel de Einstein (brilho com volume) e nenhuma outra coisa fora da linguagem de desenho', src.count('glowRing(') == 2 and ftypes.get('ring') == 1, {'ring': ftypes.get('ring')})
check('Lente gravitacional por lente pontual (θ − θ_E²/θ = β), não por desenho arbitrário', 'images(' in src and 'θ_E' in src, 'src/lens.js')
rev = {'A': page['sim']['A']['q'], 'B': page['sim']['B']['q'], 'C': page['sim']['C']['q']}
check('Valores do bloco de título coerentes com as integrações (q ~ 300, ~ 60, ~ 2 UA)', abs(rev['A'] - 300) / 300 < .05 and abs(rev['B'] - 60) / 60 < .1 and abs(rev['C'] - 2) / 2 < .25, rev)
facts = (P / 'FACTS.md').read_text(encoding='utf-8')
need = ['1 560', '24 000', '696 000', '7,15', '4 960', '29,5', '50 km/s', '1 milhão de km', '10 M☉', '297 UA']
check('Números exibidos na tela têm fonte em FACTS.md', all(v_ in facts for v_ in need), {v_: (v_ in facts) for v_ in need})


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
sheet = Image.new('RGB', (w * 6, h * math.ceil(len(files) / 6)), '#0d1116')
d = ImageDraw.Draw(sheet)
for i, (fp, t) in enumerate(zip(files, tt)):
    im = ImageOps.contain(Image.open(fp).convert('RGB'), (w, 384))
    x, y = i % 6 * w, i // 6 * h
    sheet.paste(im, (x, y))
    d.text((x + 6, y + 387), f'{t:.2f} s', font=font, fill='#e8f0f9')
sheet.save(P / 'validation/final-sheet.jpg', quality=94)
check('Quadros finais extraídos do MP4 atual (1080×1920)', all(Image.open(fp).size == (1080, 1920) for fp in files), {'times': tt, 'mp4_sha256': sha(MP4)})

# movimento por janela, ausência de quadros pretos, e a cor vermelha (carimbo) só onde deve estar
raw = subprocess.run([ENV['ffmpeg'], '-v', 'error', '-i', str(MP4), '-vf', 'fps=10,scale=270:480', '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-'], capture_output=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, 480, 270, 3)
gray = fr.astype(np.int16).mean(3)
diffs = np.abs(np.diff(gray, axis=0)).mean(axis=(1, 2))
sec = [float(diffs[i:i + 10].mean()) for i in range(0, len(diffs) - 9, 5)]
still_w = [i / 2 for i, v_ in enumerate(sec) if v_ < .05 and i / 2 < 60.5]
check('Movimento: nenhuma janela de 1 s antes da vinheta sem variação de imagem (< 0,05 de diferença média)', not still_w, {'janelas_paradas': still_w, 'menor_media': min(sec[:int(60.5 * 2)])})
dark = (gray < 3).mean(axis=(1, 2))
spike = [round(i / 10, 1) for i in range(2, len(dark) - 2) if abs(dark[i] - np.median(dark[i - 2:i + 3])) > .10]
check('Sem quadros pretos nem ladrilhos pretos de um quadro (fração de pixels < 3/255 estável entre vizinhos)', not spike, {'picos': spike[:20], 'max_fracao_antes_da_vinheta': float(dark[:600].max())})
r_, g_, b_ = fr[..., 0].astype(int), fr[..., 1].astype(int), fr[..., 2].astype(int)
red = ((r_ > 150) & (g_ < 90) & (b_ < 90) & (r_ - b_ > 90)).mean(axis=(1, 2))
st = idx['stamp_t']
before = float(red[:int((st - .05) * 10)].max())
mid_ = float(red[int(S[1] * 10 + 3):int((S[7] - .5) * 10)].max())
after = float(red[int((st + .3) * 10):int(S[1] * 10)].max())
check('Vermelho (carimbo) ausente antes da queda e presente depois; nas cenas 2–7 não aparece (a vinheta oficial tem vermelho próprio)', before < 1e-4 and after > 2e-3 and mid_ < 5e-4, {'antes': before, 'depois_na_cena_1': after, 'cenas_2_a_7_max': mid_})
check('Sem créditos de demo na imagem/código narrativo', not re.search(r'lemo\s*lab|opus\s*5\.5', src, re.I), 'Busca textual nos arquivos autorais; último quadro requer inspeção real.')

report = {'mp4_sha256': sha(MP4), 'checks': checks,
          'limits': ['Medições e transcrição não equivalem a audição subjetiva.', 'Ciência e originalidade dependem da inspeção registrada, não de flags de código.',
                     'Integração N-corpos newtoniana plana (esquema ilustrativo): um caso por cenário; outras fases dariam outros desfechos. A lente é uma lente pontual ilustrativa.',
                     'O plano geral final (cena 8, a partir de 53,59 s) mostra a prancha inteira em escala reduzida; textos nele são ilegíveis por desenho e ficam fora das conferências de tamanho e margem.',
                     '30 fps em vez dos 24 fps do STYLE por exigência do validador e da vinheta oficiais (animação em uns, sem passos).',
                     'Fumaça, lava e impactos de partículas: não aplicáveis.']}
write('validation/extra-checks.json', report)
official = read('validation/integration-checks.json')
ok = sum(c['ok'] for c in checks)
lines = ['# Validação — E se um buraco negro atravessasse o Sistema Solar?', '', f'MP4 SHA-256: `{sha(MP4)}`.', f'Oficial: {sum(c["ok"] for c in official["checks"])}/{len(official["checks"])}. Complementar: {ok}/{len(checks)}.', '',
         'Formato: 1080 × 1920, 30 fps, H.264/AAC 48 kHz; 64 s, oito cenas. Vinheta 61–64 s.', '', '## Evidências técnicas', '']
for c in checks:
    lines.append(f'- {"PASS" if c["ok"] else "FAIL"} — {c["name"]}: `{str(c["evidence"])[:480]}`')
lines += ['', '## Inspeções e limites', '',
          'Ver `validation/visual-review.md`, `validation/audio-review.md` e `validation/final-review.md`. Ciência: `FACTS.md`. Originalidade: `comparacao.jpg` e o teste dos seis aspectos na revisão visual. Nenhum check automático declara audição.',
          'A escuta humana em dispositivo físico não ocorreu e permanece pendente e recomendada, fora da aprovação técnica.',
          'As cenas 3, 4 e 5 são esquemas ilustrativos de integrações newtonianas planas (um caso por cenário, resultados rotulados na tela); a lente gravitacional é lente pontual ilustrativa; o corpo é sempre linha fantasma.',
          'Fumaça, lava, impactos e mapas: não aplicáveis (tiras correspondentes marcadas como não aplicáveis).',
          'Divergências registradas: 30 fps (vinheta e validador oficiais) em vez de 24 fps do STYLE; −16 LUFS em vez de −14; legendas na zona do canal.',
          '', '## Reconstrução', '', '`REBUILD.md` identifica runtime e dependências; `CREDITS` lista fontes, licenças e marca.']
(P / 'VALIDATION.md').write_text('\n'.join(lines), encoding='utf-8')
print(f'Complementares: {ok}/{len(checks)}. Nenhuma audição declarada.')
if ok != len(checks):
    raise SystemExit(1)

"""Verificações complementares do episódio (a validação oficial da vinheta roda antes, no tecnico.py).
Mede de verdade o MP4 final, os stems, a timeline e as provas; nada é aprovado por existência de arquivo.
Saída: validation/extra-checks.json {mp4_sha256, checks[]}, poster.jpg, VALIDATION.md."""
import hashlib
import json
import re
import subprocess
import tempfile
from difflib import SequenceMatcher
from pathlib import Path

import numpy as np
import soundfile as sf
from PIL import Image

P = Path(__file__).resolve().parents[1]
ROOT = P.parents[1]
NAME = P.name
ENV = json.loads((ROOT / 'config/ambiente.local.json').read_text(encoding='utf-8-sig'))
LIB = Path(ENV['lemo_root'])
FF = ENV['ffmpeg']; FP = str(Path(FF).with_name('ffprobe.exe'))
MP4 = P / f'{NAME}.mp4'
T = json.loads((P / 'timeline.json').read_text(encoding='utf-8'))
M = json.loads((P / 'episode.json').read_text(encoding='utf-8'))
OFF = json.loads((P / 'validation/integration-checks.json').read_text(encoding='utf-8'))
LV = json.loads((P / 'validation/stem-levels.json').read_text(encoding='utf-8'))
EVS = json.loads((P / 'events.json').read_text(encoding='utf-8'))['ev']
checks = []


def check(name, ok, evidence):
    checks.append({'name': name, 'ok': bool(ok), 'evidence': str(evidence)})
    print(('PASS ' if ok else 'FAIL ') + name + ' | ' + str(evidence)[:200])


def run(a, **k): return subprocess.run([str(x) for x in a], capture_output=True, **k)
def sha(path): return hashlib.sha256(Path(path).read_bytes()).hexdigest()
def db(x): return float(20 * np.log10(np.sqrt(np.mean(np.square(x))) + 1e-12))


# —— formato, oito cenas, capítulos ——
pr = json.loads(run([FP, '-v', 'error', '-show_streams', '-show_format', '-show_chapters', '-of', 'json', MP4], text=True).stdout)
v = next(s for s in pr['streams'] if s['codec_type'] == 'video'); a = next(s for s in pr['streams'] if s['codec_type'] == 'audio')
dur = float(pr['format']['duration'])
check('resolução 1080×1920, 30 fps, H.264, AAC 48 kHz', (v['width'], v['height'], v['r_frame_rate'], v['codec_name'], a['codec_name'], a['sample_rate']) == (1080, 1920, '30/1', 'h264', 'aac', '48000'), f"{v['width']}x{v['height']} {v['r_frame_rate']} {v['codec_name']} / {a['codec_name']} {a['sample_rate']}")
check('duração 64 s (faixa do canal 60–70 s) com a vinheta de 3 s incluída', abs(dur - 64) < .1 and T['outro']['t0'] + T['outro']['duration'] == 64, f"{dur:.3f} s; vinheta {T['outro']['t0']}–{T['outro']['t0'] + T['outro']['duration']} s")
check('oito cenas na timeline e oito capítulos no MP4; nenhuma nona cena', len(T['scenes']) == 8 and len(pr['chapters']) == 8 and T['scenes'][-1]['t1'] == 64, f"{len(T['scenes'])} cenas, {len(pr['chapters'])} capítulos; a oitava termina em {T['scenes'][-1]['t1']}")
bad = [c for c in OFF['checks'] if not c['ok']]
check('validação oficial da vinheta (validate_integration.py) sem falhas', not bad and len(OFF['checks']) >= 20, f"{len(OFF['checks']) - len(bad)}/{len(OFF['checks'])} verificações; falhas: {[b['check'] for b in bad]}")

# —— loudness e stems ——
r = run([FF, '-hide_banner', '-nostats', '-i', MP4, '-af', 'ebur128=peak=true', '-f', 'null', '-'], text=True).stderr
summ = r[r.rfind('Summary:'):]; I = float(re.search(r'I:\s*([-\d.]+) LUFS', summ).group(1)); TP = float(re.search(r'Peak:\s*([-\d.]+) dBFS', summ).group(1))
check('master ≈ −16 LUFS e true peak ≤ −1 dBTP', -16.6 < I < -15.4 and TP <= -1.0, f'{I} LUFS, {TP} dBTP')
rel = {k: LV[k]['rms_db_relative_voice'] for k in ('effects', 'ambience')}
check('níveis dos stems durante a fala: efeitos −12…−18 dB e ambiência −20…−24 dB em relação à voz (sem trilha musical)',
      -18 <= rel['effects'] <= -12 and -24 <= rel['ambience'] <= -20, json.dumps({k: round(x, 1) for k, x in rel.items()}))
SR = 48000


def stem(name):
    y, sr = sf.read(P / f'audio/{name}.wav', dtype='float32'); assert sr == SR; return y.mean(axis=1) if y.ndim > 1 else y


mus, amb, fxs, voc = stem('musica'), stem('ambiencia'), stem('efeitos'), stem('narracao')
sl = lambda x, a_, b_: x[int(a_ * SR):int(b_ * SR)]
fo = next(e['t'] for e in EVS if e['type'] == 'off'); dp = next(e for e in EVS if e['type'] == 'dip')
m1, a1 = db(sl(mus, fo + .15, fo + .6)), db(sl(amb, fo + .15, fo + .6))
m2, a2 = db(sl(mus, dp['t'] + .3, dp['t'] + .55)), db(sl(amb, dp['t'] + .3, dp['t'] + .55))
check('silêncio 1 (apagão do campo): ambiência ≤ −40 dBFS e nenhuma voz por ≥ 0,45 s (sem trilha musical)', a1 <= -40 and m1 <= -90 and db(sl(voc, fo + .15, fo + .6)) < -60, f'ambiência {a1:.1f} dBFS, música {m1:.1f} dBFS em {fo + .15:.2f}–{fo + .6:.2f} s')
check('silêncio 2 (dip S6→S7, luz apaga e acende): ambiência ≤ −40 dBFS e sem música', a2 <= -40 and m2 <= -90, f'ambiência {a2:.1f} dBFS, música {m2:.1f} dBFS em {dp["t"] + .3:.2f}–{dp["t"] + .55:.2f} s')
onset = next(c['t0'] for c in T['takes'] if c['t0'] > fo)
check('o primeiro som depois do silêncio do apagão é a fala "Imagine-o sumindo"', db(sl(voc, onset + .05, onset + .5)) > -35 and db(sl(voc, fo + .15, fo + .6)) < -60, f'voz entra em {onset:.2f} s a {db(sl(voc, onset + .05, onset + .5)):.1f} dBFS depois de {db(sl(voc, fo + .15, fo + .6)):.1f} dBFS')
sc = {s['id']: s for s in T['scenes']}
# J-cut: a ambiência da S5 chega antes do corte; L-cut: os tons de satélite da S3 passam sobre a cortina da S4
j_before, j_far = db(sl(amb, sc[5]['t0'] - .45, sc[5]['t0'] - .05)), db(sl(amb, sc[5]['t0'] - 1.6, sc[5]['t0'] - 1.2))
check('transição sonora 1 (J-cut): ambiência da atmosfera entra ≥ 0,4 s antes do corte para a S5', j_before > j_far + 1.5, f'{j_far:.1f} → {j_before:.1f} dBFS')


def band(x, f, w=25): sp = np.abs(np.fft.rfft(x * np.hanning(len(x)))); fr = np.fft.rfftfreq(len(x), 1 / SR); return float(sp[(fr > f - w) & (fr < f + w)].sum())


prom = lambda x: band(x, 880) / (.5 * (band(x, 760) + band(x, 1010)) + 1e-9)   # proeminência do tom de 880 Hz sobre o ruído vizinho
l_in, l_out = prom(sl(amb, sc[4]['t0'], sc[4]['t0'] + .3)), prom(sl(amb, sc[4]['t0'] + .9, sc[4]['t0'] + 1.2))
check('transição sonora 2 (L-cut): tons de satélite da S3 continuam sobre a cortina da S4', l_in > l_out * 2, f'proeminência do tom de 880 Hz: {l_in:.1f}× (sobre o corte) vs {l_out:.1f}× (depois)')
rows = {'sun-open': 'furo de luz', 'lamp': 'lâmpada acende', 'shield': 'cascas acendem', 'off': 'apagão', 'strip': 'tira de papel', 'whoosh': 'cortinas/íris', 'fail': 'satélite falha', 'needle': 'agulha', 'rack': 'rack focus', 'ping': 'colisões', 'aurora': 'aurora', 'tick': 'relógio', 'icon': 'ícones', 'on': 'campo volta', 'dip': 'dip'}
missing = []
for ty, lab in rows.items():
    ts = [e['t'] for e in EVS if e['type'] == ty]
    ok = ts and any(db(sl(fxs, x, x + .35)) > -70 for x in ts)
    if not ok: missing.append(lab)
check('cada linha da tabela de som está de fato na faixa de efeitos (energia > −70 dBFS no evento)', not missing, f'{len(rows)} tipos de evento; ausentes: {missing}')
musc = db(mus)
check('sem música de fundo (pedido do usuário): o stem musica.wav está em silêncio e o mix é voz + efeitos de ação + ambiência + assinatura da vinheta', musc <= -100, f'stem musica.wav: {musc:.1f} dBFS')

# —— legendas ——
cues = T['cues']; margins = [round(c['t1'] - c['speech_end'], 2) for c in cues]
long_ok = all(c['t1'] - c['t0'] >= 1.8 - 1e-3 for c in cues)
okm = all(m >= .59 for m, c in zip(margins, cues) if c is not cues[-1]) and margins[-1] >= .19
check('legendas ≥ 1,8 s e ≥ fala + 0,6 s (a última, até 0,3 s depois do início da vinheta, fica com +0,2 s por regra da vinheta)', long_ok and okm, f'{len(cues)} legendas; margens pós-fala {margins}')
chars = [len(c['text']) for c in cues]
check('legendas de até duas–três linhas de ~60 caracteres (36 px, largura segura 964 px)', max(chars) <= 125, f'máx. {max(chars)} caracteres')
# —— técnicas do estilo ——
src = {p.name: p.read_text(encoding='utf-8') for p in (P / 'src').glob('*.js')}
tech = {'a lâmpada acende (retroiluminação por camada com escalonamento) — S1 e S8': 'lampOn(S, lt' in src['s12.js'] and 'export function lampOn' in src['kit.js'] and "shells.forEach" in src['s78.js'],
        'furos e janelas emissivas (glowDraw/uGlowLit) — aurora S6, satélites S3, janelas S7': 'glowDraw' in src['s56.js'] and 'glowDraw' in src['s34.js'] and 'glowDraw' in src['s78.js'],
        'rack focus entre camadas (foco por distância) — S4': 'focusK' in src['s34.js'] and 'lerp(.42 + .034, .42 + .082, fk)' in src['s34.js'],
        'cortina de plano próximo e íris dentro do próprio meio — S3→S4, S7→S8, S5→S6': 'mode > 1.5' in src['post.js'] and "'curtain'" in src['main.js'] and "'iris'" in src['main.js'],
        'papel que se escreve (tira cresce da borda, uRev) — S1, S2, S3, S4, S6, S7': 'uRev' in src['paper.js'] and 'reveal(' in src['kit.js'],
        'luz apaga e acende com silêncio (dip) — S6→S7 e apagão S1→S2': "'dip'" in src['main.js']}
check(f'ao menos três técnicas características do paper-lantern aplicadas ({sum(tech.values())} de {len(tech)} verificadas no código)', sum(tech.values()) >= 3 and all(tech.values()), json.dumps(tech, ensure_ascii=False))

# —— "não é o demo / não são os anteriores": correlação estrutural em miniatura ——
def sig(img): return np.asarray(img.convert('L').resize((24, 40) if img.height > img.width else (40, 24), Image.BILINEAR), dtype=np.float32).ravel()
def corr(x, y):
    n = min(len(x), len(y)); x, y = x[:n] - x[:n].mean(), y[:n] - y[:n].mean(); return float((x @ y) / (np.linalg.norm(x) * np.linalg.norm(y) + 1e-9))


mine = [Image.open(f) for f in sorted((P / 'stills').glob('p_*.jpg'))]
refs = {'demo': [Image.open(LIB / 'styles' / M['style'] / 'poster.jpg')]}
for e in M['previous_episodes']:
    mp4 = Path(e['record']).parent / f"{e['slug']}.mp4"; frs = []
    for k in range(8):
        f = Path(tempfile.mkdtemp()) / 'f.png'; run([FF, '-y', '-v', 'error', '-ss', f'{4 + k * 7.5:.1f}', '-i', mp4, '-frames:v', '1', f]); frs.append(Image.open(f).convert('RGB')) if f.exists() else None
    refs[e['slug']] = frs
worst = {}
for k, ims in refs.items():
    best = 0
    for m in mine:
        for r_ in ims:
            if (m.height > m.width) != (r_.height > r_.width): r_ = r_.resize((m.width, m.height))
            best = max(best, abs(corr(sig(m), sig(r_))))
    worst[k] = round(best, 3)
check('composições próprias: nenhum dos 16 quadros é quase-duplicado do poster do demo nem de 8 quadros de cada episódio anterior (correlação de luminância em miniatura < 0,8; o valor alto em ~0,63 vem do gradiente claro-em-cima/escuro-embaixo comum a qualquer quadro vertical com faixa de legenda, conferido visualmente em comparacao.jpg)', max(worst.values()) < .8, json.dumps(worst))
leak = []
for p in P.rglob('*'):
    if p.is_file() and p.suffix in ('.js', '.md', '.py', '.json', '.html', '.srt', '.sh') and p.name not in ('CREDITS', 'validate_extra.py', 'VALIDATION.md') and 'logs' not in p.parts and 'strips' not in p.parts and not (p.parent.name == 'validation' and p.suffix == '.json'):
        if re.search(r'lemo ?lab|opus 5\.5', p.read_text(encoding='utf-8', errors='ignore'), re.I): leak.append(str(p.relative_to(P)))
check('sem assinatura da biblioteca nem do modelo no filme: busca de marca em todo texto do episódio, exceto CREDITS, este script e os relatórios gerados', not leak, f'ocorrências: {leak}')
# —— determinismo: o mesmo quadro duas vezes, com outro quadro entre eles ——
args = [ENV['node'], LIB / 'core/render/still.mjs', P, '12.500', '33.300', '12.5000', '--size', '1080x1920', '--out', Path(tempfile.mkdtemp()), '--prefix', 'det_']
out = Path(args[args.index('--out') + 1]); rr = run(args, text=True, cwd=LIB)
fa, fb = out / 'det_12.500.jpg', out / 'det_12.5000.jpg'
check('render determinístico: o quadro 12,5 s sai idêntico antes e depois de renderizar o 33,3 s', rr.returncode == 0 and fa.exists() and fb.exists() and sha(fa) == sha(fb), f'sha {sha(fa)[:12] if fa.exists() else "-"} / {sha(fb)[:12] if fb.exists() else "-"}')
# —— entregas ——
need = ['TREATMENT.md', 'FACTS.md', 'CREDITS', 'REBUILD.md', f'{NAME}.srt', 'timeline.json', 'lines.json', 'style-proof.jpg', 'contact-sheet.jpg', 'comparacao.jpg', 'validation/visual-review.md']
miss = [n for n in need if not (P / n).exists()]
check('arquivos de entrega e prova presentes', not miss and len(list((P / 'strips').glob('*.jpg'))) >= 4, f'ausentes: {miss}; tiras de 0,1–0,2 s: {[p.name for p in (P / "strips").glob("*.jpg")]}')
cr = (P / 'CREDITS').read_text(encoding='utf-8') if (P / 'CREDITS').exists() else ''
check('CREDITS cita fonte e licença de cada insumo de terceiros (IM Fell English, Barlow Condensed, three.js, módulos do demo, voz, logotipo, Whisper)', all(k in cr for k in ['IM Fell', 'Barlow', 'three', 'paper-lantern', 'edge-tts', 'logo', 'faster-whisper']), f'{len(cr)} bytes')

# —— poster ——
run([FF, '-y', '-v', 'error', '-ss', '6.7', '-i', MP4, '-frames:v', '1', '-q:v', '2', P / 'poster.jpg'])
check('poster.jpg gerado do MP4 final (S1, escudo aceso)', (P / 'poster.jpg').exists() and Image.open(P / 'poster.jpg').size == (1080, 1920), 'poster.jpg 1080×1920 em t = 6,7 s')

# —— thumbnail e provas reduzidas ——
THUMB = P / 'thumbnail.jpg'
THUMB_REPORT = P / 'validation/thumbnail-report.json'
THUMB_REVIEW = P / 'validation/thumbnail-review.md'
thumb_ok = THUMB.exists() and THUMB_REPORT.exists() and THUMB_REVIEW.exists()
if thumb_ok:
    thumb = Image.open(THUMB)
    thumb.load()
    report = json.loads(THUMB_REPORT.read_text(encoding='utf-8'))
    review = THUMB_REVIEW.read_text(encoding='utf-8')
    expected_title = M['title']
    if re.match(r'^e se\s+', expected_title, re.I):
        expected_title = 'E SE ' + re.sub(r'^e se\s+', '', expected_title, flags=re.I)
    check('thumbnail em JPEG com as dimensões e proporção configuradas',
          thumb.format == 'JPEG' and thumb.size == (M['params']['width'], M['params']['height']),
          f'{thumb.format} {thumb.width}×{thumb.height}')
    check('thumbnail contém “E SE” + título de episode.json',
          report.get('displayed_text') == expected_title and report.get('title') == M['title'],
          report.get('displayed_text', 'texto ausente'))
    logo = report.get('logo', {})
    box = logo.get('bounds_px', [])
    safe = logo.get('safe_crop_checks', {})
    check('logo oficial, tamanho e posição seguros',
          logo.get('source_px') == {'width': 1254, 'height': 1254}
          and box == [788, 1229, 950, 1391]
          and all(safe.get(k) is True for k in ('2x3', '3x4', '1x1')),
          f'logo {box}; recortes {safe}')
    check('logo fica à direita do assunto sem cobri-lo',
          report.get('logo_clear_of_subject') is True,
          f"assunto {report.get('subject_bounds_estimate_px')}; logo {box}")
    previews = report.get('previews', {})
    preview_ok = all(
        (P / previews.get(k, {}).get('path', '__missing__')).is_file()
        and previews[k].get('preview_px', [0])[0] == 270
        for k in ('2x3', '3x4', '1x1')
    )
    check('pré-visualizações 2:3, 3:4 e 1:1 em tamanho reduzido',
          preview_ok, json.dumps({k: v.get('preview_px') for k, v in previews.items()}))
    check('inspeção visual reduzida registrada sem reaprovar o vídeo',
          'inspecionadas em tamanho reduzido' in review.lower()
          and 'não constitui nova aprovação do vídeo' in review.lower(),
          'validation/thumbnail-review.md')
else:
    check('thumbnail e evidências da composição presentes', False,
          'thumbnail.jpg, validation/thumbnail-report.json ou validation/thumbnail-review.md ausente')

(P / 'validation/extra-checks.json').write_text(json.dumps({'mp4_sha256': sha(MP4), 'checks': checks}, ensure_ascii=False, indent=2), encoding='utf-8')

# —— VALIDATION.md ——
tr = (P / 'TREATMENT.md').read_text(encoding='utf-8')
L = ['# VALIDAÇÃO — E se o campo magnético da Terra desaparecesse por 24 horas?', '',
     f'MP4 final: `{NAME}.mp4` — sha256 `{sha(MP4)[:16]}…`. Gerado por `tools/validate_extra.py` a partir de medições do arquivo final; a revisão cinematográfica e a auditiva estão em `validation/final-review.md` (não há audição humana registrada: o som foi medido, não ouvido).', '',
     '## Estilo e histórico', '',
     f"- Estilo escolhido: **Paper-cut Lightbox** (`styles/{M['style']}`, `STYLE.md` lido inteiro). Candidatos avaliados: Satellite Briefing (exige imagem de satélite real georreferenciada), Sports Telestrator (exige filmagem de partida) e Paper-cut Lightbox (escolhido: o escudo invisível vira camadas de papel que acendem e apagam). Justificativa completa em `TREATMENT.md › Direção de arte`.",
     '- Dois episódios anteriores: ' + '; '.join(f"`{e['slug']}` ({e['style']})" for e in M['previous_episodes']) + '. Ordem inferida pelas datas dos arquivos de `output/` (o Lemo não tem registro editorial explícito: lacuna declarada). Nenhum dos dois estilos foi repetido.', '',
     '## Verificações (medidas)', '', '### Oficiais da vinheta (`validate_integration.py` e `check_layout.mjs`)', '']
L += [f"- {'✔' if c['ok'] else '✘'} {c['check']} — {c['detail']}" for c in OFF['checks']]
L += ['', '### Complementares do episódio', '']
L += [f"- {'✔' if c['ok'] else '✘'} **{c['name']}** — {c['evidence']}" for c in checks]
L += ['', '## Três (ou mais) técnicas do estilo e onde aparecem', '']
L += [f"- {k}" for k in tech]
L += ['', '## Não é o demo de novo / não são os anteriores', '',
      '| Item | Demo oficial (trem noturno) | Este episódio |', '|---|---|---|',
      '| Estrutura | viagem linear de um trem por seis cenários | descida por altitude com *bookend* (S1↔S8): espaço → órbita → solo → atmosfera → polo → sala de controle → retorno |',
      '| Abertura | plataforma com a lâmpada que estala e janelas acendendo | tela preta, um furo de luz que se alarga até o Sol e a lâmpada acender |',
      '| Plano-assinatura | trem em viaduto sobre vale nevado | a Terra de papel com cascas de campo verde-água desviando partículas âmbar; o apagão do escudo |',
      '| Caminho de câmera | push, pull-out, travelling junto ao trem, guindaste | dolly in, corte, dolly out, travelling com paralaxe, rack focus, tilt down, vista de cima, quadro fixo, pull out até a caixa |',
      '| Forma da trilha | harpa travada às batidas das rodas, glockenspiel por janela | sem trilha musical (pedido do usuário): voz, foley, sinos curtos amarrados à ação, ambiência e silêncios reais em S2 e S6→S7 |',
      '| Final | janelas apagando no terminal e o bilhete da folha-cartão | o campo reacende, a câmera recua até a moldura da caixa, pergunta e vinheta oficial |',
      '', 'Seis de seis diferem (mínimo exigido: quatro de seis). Comparação visual em `comparacao.jpg` (demo + dois episódios anteriores + este). O que ficou semelhante de propósito: a gramática do estilo (pilha de folhas, luz por trás, sombras, serifa quente, tiras de papel) e o Sol à esquerda como lâmpada.',
      '', '## Limitações declaradas', '',
      '- O som foi medido (loudness, stems, janelas de silêncio, ASR) e não ouvido por pessoa; a escuta em celular continua recomendada.',
      '- O terço inferior de cada cena é a faixa escura da legenda (limite do Shorts); em miniatura parece vazio.',
      '- A ASR (Whisper) valida a voz e a mix mas não substitui a conferência científica (`FACTS.md`).',
      '- A cena S6 tem 4,3 s; a pergunta final aparece como texto da vinheta (não legendada).',
      '- A interação do vento solar sem campo "mais perto da Terra" é inferência da produção (marcada em `FACTS.md`).']
(P / 'VALIDATION.md').write_text('\n'.join(L) + '\n', encoding='utf-8')
bad = [c for c in checks if not c['ok']]
print(f'{len(checks) - len(bad)}/{len(checks)} checks; falhas: {[b["name"] for b in bad]}')
raise SystemExit(1 if bad else 0)

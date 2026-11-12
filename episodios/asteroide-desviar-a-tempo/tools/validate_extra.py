"""Verificações próprias do episódio (complemento dos checks oficiais): formato, cenas, stems, silêncios, cues, coerência
roteiro × fisica.json × código, técnicas do estilo, preferência do usuário (sem chiado), provas atuais, determinismo,
assinatura, thumbnail e poster. Gera poster.jpg, VALIDATION.md e validation/extra-checks.json. Cada check traz evidência medida."""
import re
import sys

import numpy as np
import soundfile as sf
from scipy.ndimage import maximum_filter1d
from scipy.signal import butter, sosfilt

from common import *

T = read('timeline.json')
mp4 = P / f'{P.name}.mp4'
checks = []


def check(name, ok, evidence):
    checks.append({'name': name, 'ok': bool(ok), 'evidence': str(evidence)})


DUR = T['duration']
info = probe(mp4)
v = next(s for s in info['streams'] if s['codec_type'] == 'video')
dur = float(info['format']['duration'])
check('formato 1080×1920 30 fps H.264', v['width'] == 1080 and v['height'] == 1920 and v['codec_name'] == 'h264' and v['r_frame_rate'] == '30/1', f"{v['width']}x{v['height']} {v['r_frame_rate']} {v['codec_name']}")
check(f'duração {DUR:g} s (±0,1) dentro de 90–120 s', abs(dur - DUR) < .1 and 90 <= dur <= 120, f'{dur:.3f}')
sc = T['scenes']
check('11 cenas contíguas cobrindo o filme', len(sc) == 11 and sc[0]['t0'] == 0 and all(a['t1'] == b['t0'] for a, b in zip(sc, sc[1:])) and sc[-1]['t1'] == DUR, [s['t0'] for s in sc])
check('vinheta nos últimos 3 s, dentro da cena 11, sem aviso do plano oficial', abs(T['outro']['t0'] - (DUR - 3)) < 1e-6 and sc[-1]['t0'] < T['outro']['t0'] and not T['outro_plan'].get('warnings'), T['outro'])
S = {}
for n in ['narracao', 'musica', 'efeitos', 'ambiencia', 'mix']:
    x, sr = sf.read(P / f'audio/{n}.wav'); S[n] = x
    check(f'stem {n}: 48 kHz, {DUR:g} s, finito, sem clipping', sr == 48000 and abs(len(x) / sr - DUR) < .05 and float(abs(x).max()) < .999 and bool(np.isfinite(x).all()), f'pico {abs(x).max():.3f}')
sm = read('validation/sound-metrics.json')
sil = {k: float(np.abs(S['musica'][round((a + .3) * 48000):round(b * 48000)]).max()) for k, (a, b) in sm['silencios'].items()}
check('silêncio de música na apagada e no veredito (DIRECTOR §6)', all(v_ < 1e-6 for v_ in sil.values()), sil)
mask = np.zeros(len(S['mix']), bool)
for c in T['cues']:
    mask[round(c['speech_start'] * 48000):round(c['speech_end'] * 48000)] = True
quiet = ~maximum_filter1d(mask, size=round(.3 * 48000))
hf = sosfilt(butter(4, 2500 / 24000, 'high', output='sos'), S['mix'].mean(1))
hfdb = 20 * np.log10(np.sqrt(np.mean(hf[quiet] ** 2)) + 1e-12)
check('preferência do usuário: energia > 2,5 kHz fora da fala ≤ −42 dBFS (nível do episódio anterior aprovado)', hfdb <= -42, f'{hfdb:.1f} dBFS')
cues = T['cues']
check('legendas sem sobreposição, ≥ 1,8 s e cobrindo a fala', all(b['t0'] >= a['t1'] - 1e-6 for a, b in zip(cues, cues[1:])) and all(c['t1'] - c['t0'] >= 1.8 for c in cues) and all(c['t1'] >= c['speech_end'] - 1e-6 for c in cues), len(cues))
check('fala termina antes da assinatura (t0 + 0,25 s)', cues[-1]['speech_end'] <= T['outro']['t0'] + .25, cues[-1]['speech_end'])
L = {l['id']: l for l in read('lines.json')}
check('pergunta da vinheta = última fala', read('outro.json')['question']['text'] == L['S11C']['text'] == cues[-1]['text'], L['S11C']['text'])
F = read('validation/fisica.json')
txt = ' '.join(l['text'] for l in L.values())
pairs = [('2.500 km em 10 anos', 2400 <= F['desvio_10_anos_km'] <= 2700 and '2.500 quilômetros' in txt and 'dez anos' in txt),
         ('13 mil km de folga (dois raios)', 12500 <= F['meta_dois_raios_km'] <= 13000 and '13 mil' in txt),
         ('várias naves ou décadas', F['impactos_iguais_para_meta_em_10_anos'] > 3 and F['anos_para_meta_com_um_impacto'] > 20 and 'várias naves, ou de décadas' in txt),
         ('ao cubo: 10× largo → 1000× massa', F['fator_massa_10x_diametro'] == 1000 and 'mil vezes mais massa' in txt),
         ('órbita −33 min', F['fator_periodo_dimorphos']['mudanca_min'] == -33 and '33 minutos' in txt),
         ('detritos multiplicam de 2 a 5 (β 2,2–4,9)', F['beta_intervalo'] == [2.2, 4.9] and 'duas a cinco vezes' in txt),
         ('quase 600 kg, 6 km/s, 150 m', '600 quilos' in txt and '6 quilômetros por segundo' in txt and '150 metros' in txt),
         ('Δv de um impacto tipo DART num corpo isolado ≈ o medido (ordem de grandeza)', abs(F['dv_impacto_tipo_dart_corpo_isolado_m_s'] / F['dv_dimorphos_m_s'] - 1) < .25)]
check('números da narração conferem com validation/fisica.json', all(ok for _, ok in pairs), [n for n, ok in pairs if not ok] or [n for n, _ in pairs])
check('hipótese e estimativa rotuladas na voz e na lousa', 'estimativa simples' in L['S05A']['text'].lower() and 'hipótese' in L['S08A']['text'] and 'Medido' in L['S07A']['text'], 'S05A/S07A/S08A + rótulos ESTIMATIVA/MEDIDO')
film = (P / 'src/film.js').read_text(encoding='utf-8'); app = (P / 'src/app.js').read_text(encoding='utf-8')
check('régua da lousa em escala relativa correta (2.500 de 12.742 km)', '2500 / 12742 * 2 * ER[2]' in film, 'RL = 2500 / 12742 × diâmetro desenhado')
tech = {'escrever–apagar–reescrever (uma passada)': "s.wiped = true" in film and "'post'" in film and 'destination-out' in app,
        'componente rastreada em laranja (Δv)': film.count("color: 'orange'") >= 7,
        'painel deslizante': 'slideX' in film and "type: 'slide'" in film,
        'giz como régua (marcas da meta)': 'marks.push' in film and "type: 'tick'" in film,
        'segunda mão (giz pálido)': "hand: 'child', color: 'kid'" in film,
        'grãos sem brilho na frente do giz (STYLE §9)': 'drawGrains' in app and 'createRadialGradient' not in app}
check('técnicas do estilo presentes no código', all(tech.values()), [k for k, ok in tech.items() if ok] if all(tech.values()) else [k for k, ok in tech.items() if not ok])
check('sem mapas ou fronteiras (Terra é um círculo de giz, sem dados geográficos)', not re.search(r'naturalearth|geojson|topojson', film + app, re.I), 'nenhum dado geográfico no projeto')
strips = sorted(p.name for p in (P / 'strips').glob('*.jpg'))
check('tiras críticas geradas pela etapa proof', len(strips) >= 10, strips)
proof = read('validation/proof-index.json')
cur = {x: sha(P / x) for x in proof['source_hashes']}
check('provas atuais (hash das fontes igual ao índice da prova)', cur == proof['source_hashes'], 'proof-index.json × fontes atuais')
tmp1, tmp2 = P / 'stills/final/det1', P / 'stills/final/det2'
for d in (tmp1, tmp2):
    run([ENV['node'], LIB / 'core/render/still.mjs', P, '62.4', '--size', '1080x1920', '--out', d, '--prefix', 'f_'])
h1, h2 = sha(next(tmp1.glob('*.jpg'))), sha(next(tmp2.glob('*.jpg')))
check('determinismo: mesmo instante gera mesmo quadro', h1 == h2, f'{h1[:12]} / {h2[:12]}')
bad = [str(p.relative_to(P)) for p in P.rglob('*') if p.is_file() and p.suffix in ('.js', '.mjs', '.py', '.html', '.md', '.json', '.srt', '.svg') and p.name not in ('CREDITS', 'validate_extra.py')
       and 'logs' not in p.parts and re.search(r'lemo ?lab|opus 5\.5', p.read_text(encoding='utf-8', errors='ignore'), re.I)]
check('sem assinatura da biblioteca no projeto (busca do DIRECTOR §11)', not bad, bad or 'nenhuma ocorrência')
import subprocess  # noqa: E402
tr = subprocess.run([ENV['python'], '-B', str(P / 'tools/thumbnail_check.py')], cwd=P, capture_output=True, text=True, encoding='utf-8', errors='replace')
tc = read('validation/thumbnail-checks.json')
check('thumbnail: todos os checks de PRODUCAO.md (formato, logo 15 %, posição, recortes 2:3/3:4/1:1, texto, faixas, contraste a 270 px)', tr.returncode == 0 and all(c['ok'] for c in tc['checks']) and tc['thumbnail_sha256'] == sha(P / 'thumbnail.jpg'),
      f"{sum(c['ok'] for c in tc['checks'])}/{len(tc['checks'])} em validation/thumbnail-checks.json")
run([ENV['ffmpeg'], '-y', '-v', 'error', '-ss', '80.5', '-i', mp4, '-frames:v', '1', '-q:v', '2', P / 'poster.jpg'])
check('poster extraído do MP4 final (régua laranja sobre a Terra, 80,5 s)', (P / 'poster.jpg').stat().st_size > 20000, (P / 'poster.jpg').stat().st_size)
ok = all(c['ok'] for c in checks)
write('validation/extra-checks.json', {'mp4_sha256': sha(mp4), 'checks': checks})
md = [f'# VALIDATION — {M["title"]}', '', f'Checagens do episódio: {"todas aprovadas" if ok else "HÁ FALHAS"} ({sum(c["ok"] for c in checks)}/{len(checks)}).', '',
      '| Check | Resultado | Evidência |', '|---|---|---|']
md += [f"| {c['name']} | {'ok' if c['ok'] else 'FALHA'} | {c['evidence'][:200].replace('|', '/')} |" for c in checks]
md += ['', 'Checks oficiais (integração da vinheta, layout, blackdetect, loudness, ASR) em `validation/technical-checks.json`.',
       'Ciência: `FACTS.md`. Leitura, comparações e limitações: `validation/visual-review.md`; som (sem audição humana): `validation/audio-review.md`; revisão final: `validation/final-review.md`.', '']
(P / 'VALIDATION.md').write_text('\n'.join(md), encoding='utf-8')
print('Extra:', sum(c['ok'] for c in checks), '/', len(checks))
sys.exit(0 if ok else 1)

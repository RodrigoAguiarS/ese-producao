"""Verificações próprias do Capítulo 6, com evidência medida: formato, duração, cenas no meio compasso, vinheta, stems, cues, silêncios reais,
técnicas do estilo no código (revelação por tabela, interface que falha, caixa muda), cor protegida (índices do framebuffer), hashes da série (Caps. 1–5 intactos),
roteiro editável, tiras e provas atuais, determinismo, luma mínima e poster. Gera poster.jpg, VALIDATION.md e validation/extra-checks.json."""
import re
import subprocess
import sys

import numpy as np
import soundfile as sf

from common import *

T = read('timeline.json')
mp4 = P / f'{P.name}.mp4'
DUR = 110.0
checks = []


def check(name, ok, evidence):
    checks.append({'name': name, 'ok': bool(ok), 'evidence': str(evidence)})


info = probe(mp4)
v = next(s for s in info['streams'] if s['codec_type'] == 'video')
dur = float(info['format']['duration'])
check('formato 1080×1920, 30 fps, H.264', (v['width'], v['height'], v['r_frame_rate'], v['codec_name']) == (1080, 1920, '30/1', 'h264'), f"{v['width']}x{v['height']} {v['r_frame_rate']} {v['codec_name']}")
check('duração 110 s (±0,1)', abs(dur - DUR) < .1, f'{dur:.3f}')
half = T['tempo']['bar'] / 2
check('onze cenas contíguas cortadas no meio compasso (1 s a 120 bpm)', len(T['scenes']) == 11 and all(abs(s['t0'] / half - round(s['t0'] / half)) < 1e-6 for s in T['scenes'])
      and all(abs(a['t1'] - b['t0']) < 1e-9 for a, b in zip(T['scenes'], T['scenes'][1:])) and T['scenes'][-1]['t1'] == DUR, [s['t0'] for s in T['scenes']])
check('vinheta dentro da duração (t0 = 107 s, sem avisos)', T['outro']['t0'] == 107 and not T['outro_plan'].get('warnings'), T['outro']['t0'])
for n in ['narracao', 'musica', 'efeitos', 'ambiencia', 'mix']:
    x, sr = sf.read(P / f'audio/{n}.wav')
    check(f'stem {n}: 48 kHz, 110 s, finito, sem clipping', sr == 48000 and abs(len(x) / sr - DUR) < .05 and float(np.abs(x).max()) < .999 and bool(np.isfinite(x).all()), f'pico {np.abs(x).max():.3f}')
cues = T['cues']
check('legendas sem sobreposição e ≥ 1,8 s', all(b['t0'] >= a['t1'] - 1e-6 for a, b in zip(cues, cues[1:])) and all(c['t1'] - c['t0'] >= 1.8 for c in cues), len(cues))
mix, sr = sf.read(P / 'audio/mix.wav')
db = lambda s: 20 * np.log10(np.sqrt(np.mean(s ** 2)) + 1e-12)
for a, b in [(e['t'], e['t'] + e['d']) for e in read('events.json')['ev'] if e['type'] == 'silence']:
    seg = mix[round((a + .03) * sr):round((b - .03) * sr)]
    check(f'silêncio real {a:.1f}–{b:.1f} s (mix < −50 dBFS RMS)', db(seg) < -50, f'{db(seg):.1f} dBFS')
film = (P / 'src/film.js').read_text(encoding='utf-8'); px = (P / 'src/serie/px.js').read_text(encoding='utf-8'); ui = (P / 'src/serie/ui.js').read_text(encoding='utf-8')
world = (P / 'src/world.js').read_text(encoding='utf-8'); cor = (P / 'src/serie/coroa.js').read_text(encoding='utf-8')
tech = {'troca de paleta por tabela em degraus (hora vermelha ECLIPSE_STEPS[n]; céu escurecendo DK[dk])': 'ECLIPSE_STEPS[n]' in film and 'DK[dk]' in film,
        'revelação do Arauto por tabela numa região (máscara por pixel + revealLut em 4 degraus)': 'export function revealLut' in cor and 'applyReveal(u, fb.d, MASK, lut, r.reveal)' in film and 'REV8' in film and 'BACK10' in film,
        'cor protegida (PROTECT, ouro 38–41) isenta das tabelas de revelação e de escurecimento': 'PROTECT = new Set([38, 39, 40, 41])' in px and 'if (PROTECT.has(i)) { O[i] = v; continue; }' in cor and 'darkenKeep(LUT.full' in film,
        'luz por índice: espinhos translúcidos da coroa (LIGHT[LIGHT[c]])': 'LIGHT[LIGHT[c]]' in cor,
        'UI do jogo como narração: relógio do céu, menu sem hesitação, contador, janela de inimigo ?????, caixa muda': all(k in film for k in ('skyClock(', "'IR AGORA'", 'MORADORES A SALVO! 12/12', 'bossWin(', 'silentBox(')),
        'mosaico e redemoinho de encontro': 'mosaic(u,' in film and 'swirl(u,' in film,
        'batalha lateral com mensagens': 'Wd.bridgeSide(' in film and 'msgWin(t' in film,
        'caixa de diálogo digitada com ▼ e retratos': "'▼'" in ui and 'portrait: face(' in film,
        'tremor 3–2–1 px': '[3, -3, 2, -2, 1, -1, 0, 0]' in film, 'pós-processamento preserva a interface legível': 'const keep = UI.length' in film}
check('técnicas do estilo presentes no código', all(tech.values()), tech)
check('cenários não usam os índices do ouro (world.js sem goldD/gold/goldL/goldW)', not re.search(r'C\.gold', world), 'world.js')
REF = {'px.js': '809d8a93bf9803b009d53ab4914cb57fe8a9d72b2a2ffe0fd3c571b77deb1ece', 'font.js': 'dca3efcdc098c8f24c87712925a150f988391a13be7f79a0c646592571a26da5',
       'ui.js': '51e636207d8f2e61bde0acd7d3ef36911e8c329bccda066ce5860a5f28fb396d', 'chars.js': 'b17051a4453ff04655f76e2c12538575a60c8b84ac5ff4f8108ba18d384d4bc4',
       'sheet.js': '6e44fe443d158f18b535b3a42b4b2afa9c5f17c400c1ec02ebd10a315617ce4c', 'grupo.js': '27c68859b1243bdc0a74dbde496c5c3cd1cc097bd21365050b7480bcb2b67707',
       'sheet2.js': 'eb94847853239653b4ab362c2a72595018c37e1ab3b1c5d9e2daf9bc0896edd7', 'ceu.js': '90b49c370cf768c03e0317e2d1d0219776837dee1a512bbf8216235bb33e9532',
       'sheet3.js': 'f1c07d0e1ef71b45f432d0c3d061066de2366c237bf1332a3f2e3dff0f1a10ae',
       'muralha.js': 'f12aeec53d38d41c3f235577bfee5dd9028fccf8c52d9e232b45adcf283ee64e', 'sheet4.js': '6284d99e7442f93373664bdfa9838942cefe87515dfde335b86239ff14cd418e',
       'avesso.js': 'cd3134e3f6d2f657d547c7c6702967c5a76e9a18732ae33840342a9f7ce0d65c', 'sheet5.js': '49dda010694ea92f759049b8cdec06cbd230fe79862d98624624d2c6907ac012'}
cur = {k: sha(P / 'src/serie' / k) for k in REF}
check('motor e personagens da série idênticos aos Capítulos 1–5 (hash)', cur == REF, {k: v[:12] for k, v in cur.items()})
gc = read('validation/gold-check.json')
check('cor protegida medida no framebuffer: no geral noturno final, o ouro só está na brasa de Ignira', gc.get('final_only_ember'), {'t': gc['final_t'], 'final': gc['frames'][-1]})
rot = (P / 'ROTEIRO-EDITAVEL.md').read_text(encoding='utf-8'); L = {l['id']: l for l in read('lines.json')}
check('todas as falas (narrador e personagens) no ROTEIRO-EDITAVEL.md com ORIGINAL, NOVO e PRONÚNCIA', all(f"NOVO: {c['text']}" in rot and f"ORIGINAL: {c['text']}" in rot and f"PRONÚNCIA: {L[c['id']].get('say', '')}" in rot for c in cues) and 'Tempos medidos nas tomadas reais' in rot,
      f"{len(cues)} falas ({sum(c['speaker'] != 'narrador' for c in cues)} de personagens)")
strips = sorted(p.name for p in (P / 'strips').glob('*.jpg'))
check('tiras críticas geradas', len(strips) >= 19, strips)
sil = T.get('silent_box'); check('caixa muda de Ignira fora da legenda e antes da pergunta', sil and sil[1] <= cues[-1]['t0'] and not any(c['speaker'] == 'ignira' for c in cues), sil)
proof = read('validation/proof-index.json')
curp = {x: sha(P / x) for x in proof['source_hashes']}
check('provas atuais (hash das fontes igual ao índice)', curp == proof['source_hashes'], 'proof-index.json × fontes atuais')
tmp1, tmp2 = P / 'stills/final/det1', P / 'stills/final/det2'
for d in (tmp1, tmp2):
    run([ENV['node'], LIB / 'core/render/still.mjs', P, '73.4', '--size', '1080x1920', '--out', d, '--prefix', 'f_'])
h1, h2 = sha(next(tmp1.glob('*.jpg'))), sha(next(tmp2.glob('*.jpg')))
check('determinismo: o mesmo instante gera o mesmo quadro', h1 == h2, f'{h1[:12]} / {h2[:12]}')
r = subprocess.run([str(ENV['ffmpeg']), '-hide_banner', '-v', 'info', '-i', str(mp4), '-vf', 'signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-', '-an', '-f', 'null', '-'], capture_output=True, text=True, errors='replace')
ys = [float(x) for x in re.findall(r'YAVG=([\d.]+)', r.stdout)]
check('nenhum quadro com luma média < 16 (cenas escuras acima do preto)', ys and min(ys) >= 16, f'mínimo {min(ys) if ys else float("nan"):.1f}, {len(ys)} quadros')
run([ENV['ffmpeg'], '-y', '-v', 'error', '-ss', '73.4', '-i', mp4, '-frames:v', '1', '-q:v', '2', P / 'poster.jpg'])
check('poster extraído do MP4 final (plano-assinatura: o Arauto revelado)', (P / 'poster.jpg').stat().st_size > 20000, (P / 'poster.jpg').stat().st_size)
check('sem thumbnail gerado (pedido do usuário)', not (P / 'thumbnail.png').exists() or (P / 'thumbnail.png').stat().st_mtime > mp4.stat().st_mtime, 'thumbnail.png ausente ou adicionado pelo usuário')
ok = all(c['ok'] for c in checks)
write('validation/extra-checks.json', {'mp4_sha256': sha(mp4), 'checks': checks})
md = ['# VALIDATION — A Última Chama de Eldoria · Capítulo 6', '', f'Checagens próprias do episódio: {"todas aprovadas" if ok else "HÁ FALHAS"}.', '',
      '| Check | Resultado | Evidência |', '|---|---|---|']
md += [f"| {c['name']} | {'ok' if c['ok'] else 'FALHA'} | {c['evidence'][:240].replace('|', '/')} |" for c in checks]
md += ['', 'Checks oficiais (integração da vinheta, layout, loudness, blackdetect, ASR) em `validation/technical-checks.json` e `validation/integration-checks.json`.',
       'Inspeções reais e limitações em `validation/visual-review.md`, `validation/audio-review.md` e `validation/final-review.md`.', '']
(P / 'VALIDATION.md').write_text('\n'.join(md), encoding='utf-8')
print('Extra:', sum(c['ok'] for c in checks), '/', len(checks))
sys.exit(0 if ok else 1)

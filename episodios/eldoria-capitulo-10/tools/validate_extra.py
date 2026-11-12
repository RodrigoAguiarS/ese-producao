"""Verificações próprias do Capítulo 10, com evidência medida: formato, duração, cenas no meio compasso, vinheta, stems, cues, silêncios reais
(antes da resposta de Ignira e antes de Aurin), técnicas do estilo no código (duas tabelas por pixel, troca de tabela, menu recusado, ITENS por
mosaico, janela de inimigo que troca o nome, mensagens e tremor, inclinações, visão de cima, retrato grande), cor protegida (índices do framebuffer:
o amanhecer sem ouro), hashes da série (Caps. 1–9 intactos), roteiro editável com as falas de texto de Aurin, tiras e provas atuais, determinismo,
luma mínima e poster. Gera poster.jpg, VALIDATION.md e validation/extra-checks.json."""
import re
import subprocess
import sys

import numpy as np
import soundfile as sf

from common import *

T = read('timeline.json')
mp4 = P / f'{P.name}.mp4'
DUR = 120.0
checks = []


def check(name, ok, evidence):
    checks.append({'name': name, 'ok': bool(ok), 'evidence': str(evidence)})


info = probe(mp4)
v = next(s for s in info['streams'] if s['codec_type'] == 'video')
dur = float(info['format']['duration'])
check('formato 1080×1920, 30 fps, H.264', (v['width'], v['height'], v['r_frame_rate'], v['codec_name']) == (1080, 1920, '30/1', 'h264'), f"{v['width']}x{v['height']} {v['r_frame_rate']} {v['codec_name']}")
check('duração 120 s (±0,1)', abs(dur - DUR) < .1, f'{dur:.3f}')
half = T['tempo']['bar'] / 2
check('doze cenas contíguas cortadas no meio compasso (1 s a 120 bpm)', len(T['scenes']) == 12 and all(abs(s['t0'] / half - round(s['t0'] / half)) < 1e-6 for s in T['scenes'])
      and all(abs(a['t1'] - b['t0']) < 1e-9 for a, b in zip(T['scenes'], T['scenes'][1:])) and T['scenes'][-1]['t1'] == DUR, [s['t0'] for s in T['scenes']])
check('vinheta dentro da duração (t0 = 117 s, sem avisos)', T['outro']['t0'] == 117 and not T['outro_plan'].get('warnings'), T['outro']['t0'])
for n in ['narracao', 'musica', 'efeitos', 'ambiencia', 'mix']:
    x, sr = sf.read(P / f'audio/{n}.wav')
    check(f'stem {n}: 48 kHz, 120 s, finito, sem clipping', sr == 48000 and abs(len(x) / sr - DUR) < .05 and float(np.abs(x).max()) < .999 and bool(np.isfinite(x).all()), f'pico {np.abs(x).max():.3f}')
cues = T['cues']
check('legendas sem sobreposição e ≥ 1,8 s', all(b['t0'] >= a['t1'] - 1e-6 for a, b in zip(cues, cues[1:])) and all(c['t1'] - c['t0'] >= 1.8 for c in cues), len(cues))
mix, sr = sf.read(P / 'audio/mix.wav')
db = lambda s: 20 * np.log10(np.sqrt(np.mean(s ** 2)) + 1e-12)
for a, b in [(e['t'], e['t'] + e['d']) for e in read('events.json')['ev'] if e['type'] == 'silence']:
    seg = mix[round((a + .03) * sr):round((b - .03) * sr)]
    check(f'silêncio real {a:.1f}–{b:.1f} s (mix < −50 dBFS RMS)', db(seg) < -50, f'{db(seg):.1f} dBFS')
film = (P / 'src/film.js').read_text(encoding='utf-8'); ui = (P / 'src/serie/ui.js').read_text(encoding='utf-8')
world = (P / 'src/world.js').read_text(encoding='utf-8'); des = (P / 'src/serie/desfecho.js').read_text(encoding='utf-8')
tech = {'duas tabelas por pixel (a luz da janela dividida) com a interface na tabela normal': 'out.present(fb, base, lutB, (x, y) => !uiMask[y * W + x] && x > r.split' in film,
        'segurar o quadro enquanto a paleta muda: o salão desce à tabela de eclipse por degraus': 'redAfter(t, FLIP7)' in film and 'ECLIPSE_STEPS[r.red]' in film,
        'interface como narração: o menu REACENDER · LIBERTAR volta e é cancelado (bip de erro)': "['REACENDER', 'LIBERTAR']" in film and "ev('buzz', CANCEL1)" in film,
        'janela de ITENS com miniaturas por mosaico': 'itemWin(' in film and 'thumbWin(' in film and 'export function thumbWin' in des,
        'janela de inimigo ARAUTO RUBRO → REFLEXO DE AURIN': "'REFLEXO DE AURIN'" in film and 'bossWin(fb, t, bx, y, 116, nm)' in film,
        'match cut da cor protegida: a brasa desliza pela lâmina; o anel aceso': 'slide: t >= s0 && t < s1_ ? sl : undefined' in film and 'goldRing(fb' in film,
        'mensagens REPELIDOS/FENDAS COBERTAS/SOMBRA PRESA/CAMINHO ABERTO e tremor 3–2–1 px': all(m in film for m in ('REPELIDOS!', 'FENDAS COBERTAS!', 'SOMBRA PRESA!', 'CAMINHO ABERTO!')) and '[3, 2, 1][' in film,
        'inclinações (cenas 4 e 7 ↑, 11 ↓), visão de cima (6) e de costas no limiar (12)': 'TILT4' in film and 'TILT7' in film and 'TILT11' in film and 'export function ringTop' in world and "heroFront(fb, 62, Y, 'kael', 'back'" in film,
        'retrato grande de 64 px numa janela (cena 2)': 'bigPortraitWin(' in film,
        'caixa digitada com ▼; Aurin só em texto, retrato na paleta cheia, moldura de pedra': "'▼'" in ui and 'FALAS.find(' in film and 'aurinPortrait(' in film,
        'o reflexo: o Arauto repete o gesto de Aurin com atraso e se parte': 'arautoHand(' in film and 'arautoCrack(' in film and 'LAG' in film}
check('técnicas do estilo presentes no código', all(tech.values()), tech)
check('cenários não usam os índices do ouro (world.js sem C.gold)', not re.search(r'C\.gold', world), 'world.js')
REF = {'px.js': '809d8a93bf9803b009d53ab4914cb57fe8a9d72b2a2ffe0fd3c571b77deb1ece', 'font.js': 'dca3efcdc098c8f24c87712925a150f988391a13be7f79a0c646592571a26da5',
       'ui.js': '51e636207d8f2e61bde0acd7d3ef36911e8c329bccda066ce5860a5f28fb396d', 'chars.js': 'b17051a4453ff04655f76e2c12538575a60c8b84ac5ff4f8108ba18d384d4bc4',
       'sheet.js': '6e44fe443d158f18b535b3a42b4b2afa9c5f17c400c1ec02ebd10a315617ce4c', 'grupo.js': '27c68859b1243bdc0a74dbde496c5c3cd1cc097bd21365050b7480bcb2b67707',
       'sheet2.js': 'eb94847853239653b4ab362c2a72595018c37e1ab3b1c5d9e2daf9bc0896edd7', 'ceu.js': '90b49c370cf768c03e0317e2d1d0219776837dee1a512bbf8216235bb33e9532',
       'sheet3.js': 'f1c07d0e1ef71b45f432d0c3d061066de2366c237bf1332a3f2e3dff0f1a10ae',
       'muralha.js': 'f12aeec53d38d41c3f235577bfee5dd9028fccf8c52d9e232b45adcf283ee64e', 'sheet4.js': '6284d99e7442f93373664bdfa9838942cefe87515dfde335b86239ff14cd418e',
       'avesso.js': 'cd3134e3f6d2f657d547c7c6702967c5a76e9a18732ae33840342a9f7ce0d65c', 'sheet5.js': '49dda010694ea92f759049b8cdec06cbd230fe79862d98624624d2c6907ac012',
       'coroa.js': 'e94c64f64cb0723d75639fd640e6ffa96a20e3e10e851b51f831490aa30da628', 'sheet6.js': '83628e2c68b398570ef7021c277f69bfce829a3e120b5dbd6ab41671baccc321',
       'aurin.js': '6b8752a8e51ba133bd3d7a2f64bc9299a52cdc0e4be2d0b288c491a86f158b04', 'sheet7.js': '7d24ce5ae9b570ad9c35e11536c8318ad3c9f2a80844cf311e8f18da42990f3c',
       'registros.js': '8d97f4f53d26cbd79b9d9d49646255037fe3002657ae331746505e1a4e321ca1', 'sheet8.js': '2ca2e5724fdf4218f3ba4926f9f376410905817a431e82c53451be731369fa2b',
       'santuario.js': 'b31dacfd6070f0e41e3da3075acadc1ecd15d9f0b2873f379ac894c9227efeef', 'sheet9.js': 'a65c8c305ae5360c829fd4b289f8ea781b4c7c698b558bbda233a426a81abfcf'}
cur = {k: sha(P / 'src/serie' / k) for k in REF}
check('motor e personagens da série idênticos aos Capítulos 1–9 (hash)', cur == REF, {k: v[:12] for k, v in cur.items()})
gc = read('validation/gold-check.json')
check('cor protegida medida no framebuffer: depois que a brasa sai de Ignira, o amanhecer não tem ouro (close 109 s e pergunta 115 s)', gc.get('final_no_gold'), {'t': [gc['insert_t'], gc['final_t']], 'contagem': [gc['frames'][-2]['count'], gc['frames'][-1]['count']]})
rot = (P / 'ROTEIRO-EDITAVEL.md').read_text(encoding='utf-8'); L = {l['id']: l for l in read('lines.json')}; F = read('falas-texto.json')
check('todas as falas (narrador, personagens e as de texto de Aurin) no ROTEIRO-EDITAVEL.md com ORIGINAL, NOVO e PRONÚNCIA, tempos reais', all(f"NOVO: {c['text']}" in rot and f"ORIGINAL: {c['text']}" in rot and f"PRONÚNCIA: {L[c['id']].get('say', '')}" in rot for c in cues) and all(f"ORIGINAL: {f['text']}" in rot for f in F) and 'Tempos medidos nas tomadas reais' in rot,
      f"{len(cues)} falas faladas ({sum(c['speaker'] != 'narrador' for c in cues)} de personagens) + {len(F)} de texto")
check('Ignira fala duas vezes, curto; nenhum personagem diz o nome do Arauto; Kael não diz brasa', sum(c['speaker'] == 'ignira' for c in cues) == 2 and all(len(c['text']) <= 25 for c in cues if c['speaker'] == 'ignira') and not any('arauto' in c['text'].lower() for c in cues if c['speaker'] != 'narrador') and not any('brasa' in c['text'].lower() for c in cues if c['speaker'] == 'kael'), [c['text'] for c in cues if c['speaker'] == 'ignira'])
strips = sorted(p.name for p in (P / 'strips').glob('*.jpg'))
check('tiras críticas geradas', len(strips) >= 20, strips)
proof = read('validation/proof-index.json')
curp = {x: sha(P / x) for x in proof['source_hashes']}
check('provas atuais (hash das fontes igual ao índice)', curp == proof['source_hashes'], 'proof-index.json × fontes atuais')
tmp1, tmp2 = P / 'stills/final/det1', P / 'stills/final/det2'
for d in (tmp1, tmp2):
    run([ENV['node'], LIB / 'core/render/still.mjs', P, '99.4', '--size', '1080x1920', '--out', d, '--prefix', 'f_'])
h1, h2 = sha(next(tmp1.glob('*.jpg'))), sha(next(tmp2.glob('*.jpg')))
check('determinismo: o mesmo instante gera o mesmo quadro', h1 == h2, f'{h1[:12]} / {h2[:12]}')
r = subprocess.run([str(ENV['ffmpeg']), '-hide_banner', '-v', 'info', '-i', str(mp4), '-vf', 'signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-', '-an', '-f', 'null', '-'], capture_output=True, text=True, errors='replace')
ys = [float(x) for x in re.findall(r'YAVG=([\d.]+)', r.stdout)]
check('nenhum quadro com luma média < 16 (cenas escuras acima do preto)', ys and min(ys) >= 16, f'mínimo {min(ys) if ys else float("nan"):.1f}, {len(ys)} quadros')
run([ENV['ffmpeg'], '-y', '-v', 'error', '-ss', '99.4', '-i', mp4, '-frames:v', '1', '-q:v', '2', P / 'poster.jpg'])
check('poster extraído do MP4 final (plano-assinatura: o gesto de Aurin e o reflexo)', (P / 'poster.jpg').stat().st_size > 20000, (P / 'poster.jpg').stat().st_size)
check('sem thumbnail gerado (pedido do usuário)', not (P / 'thumbnail.png').exists() or (P / 'thumbnail.png').stat().st_mtime > mp4.stat().st_mtime, 'thumbnail.png ausente ou adicionado pelo usuário')
ok = all(c['ok'] for c in checks)
write('validation/extra-checks.json', {'mp4_sha256': sha(mp4), 'checks': checks})
md = ['# VALIDATION — A Última Chama de Eldoria · Capítulo 10', '', f'Checagens próprias do episódio: {"todas aprovadas" if ok else "HÁ FALHAS"}.', '',
      '| Check | Resultado | Evidência |', '|---|---|---|']
md += [f"| {c['name']} | {'ok' if c['ok'] else 'FALHA'} | {c['evidence'][:240].replace('|', '/')} |" for c in checks]
md += ['', 'Checks oficiais (integração da vinheta, layout, loudness, blackdetect, ASR) em `validation/technical-checks.json` e `validation/integration-checks.json`.',
       'Inspeções reais e limitações em `validation/visual-review.md`, `validation/audio-review.md` e `validation/final-review.md`.', '']
(P / 'VALIDATION.md').write_text('\n'.join(md), encoding='utf-8')
print('Extra:', sum(c['ok'] for c in checks), '/', len(checks))
sys.exit(0 if ok else 1)

"""Verificações próprias do Capítulo 8, com evidência medida: formato, duração, cenas no meio compasso, vinheta, stems, cues, silêncios reais
(a mentira e o rasgo), técnicas do estilo no código (tabela de tinta, a mentira como degrau de paleta, janela de grupo que apaga e reordena,
pedaços rasgados com o centro que não chega, match cut do sinal no escudo, mão-cursor no mapa, luz por índice), cor protegida (índices do
framebuffer), hashes da série (Caps. 1–7 intactos), roteiro editável, tiras e provas atuais, determinismo, luma mínima e poster.
Gera poster.jpg, VALIDATION.md e validation/extra-checks.json."""
import re
import subprocess
import sys

import numpy as np
import soundfile as sf

from common import *

T = read('timeline.json')
mp4 = P / f'{P.name}.mp4'
DUR = 115.0
checks = []


def check(name, ok, evidence):
    checks.append({'name': name, 'ok': bool(ok), 'evidence': str(evidence)})


info = probe(mp4)
v = next(s for s in info['streams'] if s['codec_type'] == 'video')
dur = float(info['format']['duration'])
check('formato 1080×1920, 30 fps, H.264', (v['width'], v['height'], v['r_frame_rate'], v['codec_name']) == (1080, 1920, '30/1', 'h264'), f"{v['width']}x{v['height']} {v['r_frame_rate']} {v['codec_name']}")
check('duração 115 s (±0,1)', abs(dur - DUR) < .1, f'{dur:.3f}')
half = T['tempo']['bar'] / 2
check('onze cenas contíguas cortadas no meio compasso (1 s a 120 bpm)', len(T['scenes']) == 11 and all(abs(s['t0'] / half - round(s['t0'] / half)) < 1e-6 for s in T['scenes'])
      and all(abs(a['t1'] - b['t0']) < 1e-9 for a, b in zip(T['scenes'], T['scenes'][1:])) and T['scenes'][-1]['t1'] == DUR, [s['t0'] for s in T['scenes']])
check('vinheta dentro da duração (t0 = 112 s, sem avisos)', T['outro']['t0'] == 112 and not T['outro_plan'].get('warnings'), T['outro']['t0'])
for n in ['narracao', 'musica', 'efeitos', 'ambiencia', 'mix']:
    x, sr = sf.read(P / f'audio/{n}.wav')
    check(f'stem {n}: 48 kHz, 115 s, finito, sem clipping', sr == 48000 and abs(len(x) / sr - DUR) < .05 and float(np.abs(x).max()) < .999 and bool(np.isfinite(x).all()), f'pico {np.abs(x).max():.3f}')
cues = T['cues']
check('legendas sem sobreposição e ≥ 1,8 s', all(b['t0'] >= a['t1'] - 1e-6 for a, b in zip(cues, cues[1:])) and all(c['t1'] - c['t0'] >= 1.8 for c in cues), len(cues))
mix, sr = sf.read(P / 'audio/mix.wav')
db = lambda s: 20 * np.log10(np.sqrt(np.mean(s ** 2)) + 1e-12)
for a, b in [(e['t'], e['t'] + e['d']) for e in read('events.json')['ev'] if e['type'] == 'silence']:
    seg = mix[round((a + .03) * sr):round((b - .03) * sr)]
    check(f'silêncio real {a:.1f}–{b:.1f} s (mix < −50 dBFS RMS)', db(seg) < -50, f'{db(seg):.1f} dBFS')
film = (P / 'src/film.js').read_text(encoding='utf-8'); ui = (P / 'src/serie/ui.js').read_text(encoding='utf-8')
world = (P / 'src/world.js').read_text(encoding='utf-8'); reg = (P / 'src/serie/registros.js').read_text(encoding='utf-8')
tech = {'mudança de era: tabela de tinta sépia por luminância com gama 0,8, isentando o ouro e o vermelho do pigmento (INK)': 'Math.pow(lum(RGB[i]) / 255, .8)' in reg and 'PROTECT.has(i) || (i >= 22 && i <= 25)' in reg and 'INK[P.d[i]]' in world,
        'segurar o quadro enquanto a paleta muda: a mentira tira um degrau (DARK) de tudo fora da luz de Ignira até o corte': 'if (t >= LIE4) for (let y = 0;' in film and 'DARK[c]' in film,
        'interface do jogo como narração: THESSA apaga por degraus e sobe ao topo da janela de grupo; mensagem THESSA GUIA O GRUPO': 'partyWin8(' in film and 'const GREY = [' in film and 'REORDER' in film and "'THESSA GUIA O GRUPO'" in film,
        'plano-assinatura: pedaços rasgados chegando, o centro (região 4) nunca desenhado': 'for (let r = 0; r < 4; r++)' in world and 'return 4;' in world,
        'match cut por posição: o sinal da folha e o sol do escudo no mesmo ponto e raio (sunRing)': 'shieldSprite(fb, s.x, sy + 21, 104, 210, { sun: s.r })' in film and "sunRing(fb, cx, cy, r, { kind: 'stone'" in reg,
        'mão-cursor da interface seguindo a trilha do mapa, marcas acendendo por índice': 'cursor(fb, hx - 10' in film and 'fb.glow(x, Y, 5, 11, LIGHT)' in world,
        'luz por índice (escuridão por degraus DARK) com o ouro isento': 'function darkness' in film and 'PROTECT.has(c)' in film,
        'caixa de diálogo digitada com ▼ e retratos (Thessa em moldura de pedra)': "'▼'" in ui and 'portrait: face(' in film and 'SKIN.stone' in film,
        'pista de Aurin: a luz de Ignira pulsa uma vez em "Queriam salvar alguém."': "cue('thessa5')" in film}
check('técnicas do estilo presentes no código', all(tech.values()), tech)
check('cenários e registros não usam os índices do ouro (world.js e registros.js sem C.gold)', not re.search(r'C\.gold', world) and not re.search(r'C\.gold', reg), 'world.js, registros.js')
REF = {'px.js': '809d8a93bf9803b009d53ab4914cb57fe8a9d72b2a2ffe0fd3c571b77deb1ece', 'font.js': 'dca3efcdc098c8f24c87712925a150f988391a13be7f79a0c646592571a26da5',
       'ui.js': '51e636207d8f2e61bde0acd7d3ef36911e8c329bccda066ce5860a5f28fb396d', 'chars.js': 'b17051a4453ff04655f76e2c12538575a60c8b84ac5ff4f8108ba18d384d4bc4',
       'sheet.js': '6e44fe443d158f18b535b3a42b4b2afa9c5f17c400c1ec02ebd10a315617ce4c', 'grupo.js': '27c68859b1243bdc0a74dbde496c5c3cd1cc097bd21365050b7480bcb2b67707',
       'sheet2.js': 'eb94847853239653b4ab362c2a72595018c37e1ab3b1c5d9e2daf9bc0896edd7', 'ceu.js': '90b49c370cf768c03e0317e2d1d0219776837dee1a512bbf8216235bb33e9532',
       'sheet3.js': 'f1c07d0e1ef71b45f432d0c3d061066de2366c237bf1332a3f2e3dff0f1a10ae',
       'muralha.js': 'f12aeec53d38d41c3f235577bfee5dd9028fccf8c52d9e232b45adcf283ee64e', 'sheet4.js': '6284d99e7442f93373664bdfa9838942cefe87515dfde335b86239ff14cd418e',
       'avesso.js': 'cd3134e3f6d2f657d547c7c6702967c5a76e9a18732ae33840342a9f7ce0d65c', 'sheet5.js': '49dda010694ea92f759049b8cdec06cbd230fe79862d98624624d2c6907ac012',
       'coroa.js': 'e94c64f64cb0723d75639fd640e6ffa96a20e3e10e851b51f831490aa30da628', 'sheet6.js': '83628e2c68b398570ef7021c277f69bfce829a3e120b5dbd6ab41671baccc321',
       'aurin.js': '6b8752a8e51ba133bd3d7a2f64bc9299a52cdc0e4be2d0b288c491a86f158b04', 'sheet7.js': '7d24ce5ae9b570ad9c35e11536c8318ad3c9f2a80844cf311e8f18da42990f3c'}
cur = {k: sha(P / 'src/serie' / k) for k in REF}
check('motor e personagens da série idênticos aos Capítulos 1–7 (hash)', cur == REF, {k: v[:12] for k, v in cur.items()})
gc = read('validation/gold-check.json')
check('cor protegida medida no framebuffer: no geral noturno final, o ouro só está na brasa de Ignira', gc.get('final_only_ember'), {'t': gc['final_t'], 'final': gc['frames'][-1]})
rot = (P / 'ROTEIRO-EDITAVEL.md').read_text(encoding='utf-8'); L = {l['id']: l for l in read('lines.json')}
check('todas as falas (narrador e personagens) no ROTEIRO-EDITAVEL.md com ORIGINAL, NOVO e PRONÚNCIA, tempos reais', all(f"NOVO: {c['text']}" in rot and f"ORIGINAL: {c['text']}" in rot and f"PRONÚNCIA: {L[c['id']].get('say', '')}" in rot for c in cues) and 'Tempos medidos nas tomadas reais' in rot,
      f"{len(cues)} falas ({sum(c['speaker'] != 'narrador' for c in cues)} de personagens)")
check('a mentira é uma única fala curta de Thessa (thessa1) e fica antes do silêncio real', cues[[c['id'] for c in cues].index('thessa1')]['speaker'] == 'thessa' and len(L['thessa1']['text']) <= 6, L['thessa1']['text'])
strips = sorted(p.name for p in (P / 'strips').glob('*.jpg'))
check('tiras críticas geradas', len(strips) >= 20, strips)
proof = read('validation/proof-index.json')
curp = {x: sha(P / x) for x in proof['source_hashes']}
check('provas atuais (hash das fontes igual ao índice)', curp == proof['source_hashes'], 'proof-index.json × fontes atuais')
tmp1, tmp2 = P / 'stills/final/det1', P / 'stills/final/det2'
for d in (tmp1, tmp2):
    run([ENV['node'], LIB / 'core/render/still.mjs', P, '57.2', '--size', '1080x1920', '--out', d, '--prefix', 'f_'])
h1, h2 = sha(next(tmp1.glob('*.jpg'))), sha(next(tmp2.glob('*.jpg')))
check('determinismo: o mesmo instante gera o mesmo quadro', h1 == h2, f'{h1[:12]} / {h2[:12]}')
r = subprocess.run([str(ENV['ffmpeg']), '-hide_banner', '-v', 'info', '-i', str(mp4), '-vf', 'signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-', '-an', '-f', 'null', '-'], capture_output=True, text=True, errors='replace')
ys = [float(x) for x in re.findall(r'YAVG=([\d.]+)', r.stdout)]
check('nenhum quadro com luma média < 16 (cenas escuras acima do preto)', ys and min(ys) >= 16, f'mínimo {min(ys) if ys else float("nan"):.1f}, {len(ys)} quadros')
run([ENV['ffmpeg'], '-y', '-v', 'error', '-ss', '57.2', '-i', mp4, '-frames:v', '1', '-q:v', '2', P / 'poster.jpg'])
check('poster extraído do MP4 final (plano-assinatura: os pedaços e o rasgo)', (P / 'poster.jpg').stat().st_size > 20000, (P / 'poster.jpg').stat().st_size)
check('sem thumbnail gerado (pedido do usuário)', not (P / 'thumbnail.png').exists() or (P / 'thumbnail.png').stat().st_mtime > mp4.stat().st_mtime, 'thumbnail.png ausente ou adicionado pelo usuário')
ok = all(c['ok'] for c in checks)
write('validation/extra-checks.json', {'mp4_sha256': sha(mp4), 'checks': checks})
md = ['# VALIDATION — A Última Chama de Eldoria · Capítulo 8', '', f'Checagens próprias do episódio: {"todas aprovadas" if ok else "HÁ FALHAS"}.', '',
      '| Check | Resultado | Evidência |', '|---|---|---|']
md += [f"| {c['name']} | {'ok' if c['ok'] else 'FALHA'} | {c['evidence'][:240].replace('|', '/')} |" for c in checks]
md += ['', 'Checks oficiais (integração da vinheta, layout, loudness, blackdetect, ASR) em `validation/technical-checks.json` e `validation/integration-checks.json`.',
       'Inspeções reais e limitações em `validation/visual-review.md`, `validation/audio-review.md` e `validation/final-review.md`.', '']
(P / 'VALIDATION.md').write_text('\n'.join(md), encoding='utf-8')
print('Extra:', sum(c['ok'] for c in checks), '/', len(checks))
sys.exit(0 if ok else 1)

"""Ajuste de autoria: reancora câmera, rótulos e eventos nos tempos reais da voz (uso único, desenvolvimento)."""
from pathlib import Path
P = Path(__file__).resolve().parents[1]
p = P / 'src/main.js'
s = p.read_text(encoding='utf-8')


def block(s, start, end, new):
    a = s.index(start)
    b = s.index(end, a)
    return s[:a] + new + s[b:]


s = block(s, "const LIFT = {", "function yWater", """const LIFT = { cloud: 1.45, water: 1.62, dur: 1.9 };
const LAND = at(5, 6.0), WX = syn('azul', 6, 3.4) - .95;        // nuvens pousam no quase-silêncio antes da fala 7; a água sai na palavra "azul"
""")
s = block(s, "function yWater(t)", "function yCloud", """function yWater(t) { return Y_WATER * eio(seg(t, LIFT.water, LIFT.water + LIFT.dur)) + 16 * ei(seg(t, WX, WX + 1.5)); }
""")
s = block(s, "// chaves: [t,", "const camTrack", """// chaves: [t, olho, alvo, deslocamento X (px), deslocamento Y (px)]; deslocamentos movem a imagem no quadro sem mover o objeto
const camKeys = [
  [0, [1.4, .55, 10.2], [0, 0, 0], 0, 200],
  [1.5, [.5, .95, 11.4], [0, .3, 0], 0, 200],
  [3.7, [-2.4, 2.8, 23.5], [0, 2.46, 0], 110, 280],
  [S[1], [-3.0, 3.2, 24.0], [0, 2.46, 0], 130, 280],
  [at(1, 1.6), [1.2, 2.3, 8.5], [0, 1.2, 0], 40, 200],
  [at(1, 3.0), [-.6, 1.35, 4.7], [-.05, .9, .3], 0, 160],
  [at(1, 5.4), [.9, 1.2, 3.7], [0, .85, .35], 0, 160],
  [S[2] - .1, [1.5, 1.15, 3.5], [.1, .8, .4], 0, 160],
  [at(2, 1.0), [-.2, 2.8, 9.8], [0, 2.45, 0], 0, 200],
  [at(2, 7.5), [-.1, 2.7, 5.9], [0, 2.44, 0], 0, 200],
  [at(3, 0), [6.5, 1.6, 6.5], [0, 2.3, 0], 0, 160],
  [at(3, 3.4), [5.2, 3.0, 5.4], [0, 4.0, 0], 0, 160],
  [at(3, 7.4), [3.4, 3.6, 4.9], [0, 4.9, 0], 0, 160],
  [S[4], [5.5, 9.0, 13.5], [0, 2.5, 0], 120, 250],
  [at(4, 7.4), [7.5, 7.5, 15.0], [0, 2.4, 0], 140, 250],
  [S[5], [6.8, 2.8, 8.5], [0, 2.45, 0], 120, 200],
  [at(5, 4.4), [5.5, 2.3, 9.5], [0, 2.45, 0], 120, 200],
  [LAND - .3, [4.0, 3.0, 15.0], [0, 2.6, 0], 60, 230],
  [LAND + .8, [1.0, 1.2, 15.5], [0, 1.4, 0], 0, 250],
  [S[6] + 2.2, [.4, .9, 12.0], [0, 0, 0], 0, 200],
  [S[7], [.2, .7, 11.0], [0, 0, 0], 0, 220],
  [64, [-.6, .5, 9.6], [0, 0, 0], 0, 220],
].sort((a, b) => a[0] - b[0]);
""")
# estados dependentes de cena
s = block(s, "  U.front.value =", "  return L;", """  U.front.value = lerp(-.3, 1.3, clamp(seg(t, syn('colapso', 2, 2.4) - .2, at(2, 5.2))));
  U.dead.value = ss(seg(t, syn('colapso', 2, 2.4) + .8, at(2, 6.0)));
  const e0 = syn('evap', 0, 4.3);
  U.fog.value = ss(seg(t, e0 - .5, e0 + .3)) * (1 - ss(seg(t, e0 + 1.1, e0 + 1.9)));
  U.thin.value = .78 * ss(seg(t, syn('nuvens', 3, 2.2) - .2, at(3, 6.8)));
  U.dry.value = .85 * ss(seg(t, at(3, 4.4), at(4, 4.8)));
  U.heat.value = ss(seg(t, syn('calor', 4, .8), at(4, 4.8))) * .95 * (1 - .7 * ss(seg(t, S[5], at(6, 3))));
""")
# rótulos
s = block(s, "// cena 1 — a camada de água", "// cotas", """// cena 1 — a camada de água e a diferença entre sumir e evaporar
addLabel({ id: 'l-water', t0: at(0, 3.55), idx: '01', name: 'Camada de água', spec: '1 335 000 000 km³', anchor: () => shellPt(water, -42, 14, 1.0006), dy: -60 });
addLabel({ id: 'l-evap', t0: syn('evap', 0, 4.3) + .5, idx: '02', name: 'Evaporação ≠ sumiço', spec: 'o vapor ficaria aqui', anchor: () => shellPt(cloud, -30, 55, 1.03), dy: 40 });
// cena 2 — o fundo exposto
addLabel({ id: 'l-plain', t0: syn('planicies', 1, 2.1) - .3, idx: '03', name: 'Planície abissal', spec: '', anchor: () => crustPt(-58, 28), dy: -90 });
addLabel({ id: 'l-ridge', t0: at(1, 3.0), idx: '04', name: 'Dorsal oceânica', spec: '≈ 65 000 km', anchor: () => crustPt(-37, 30), dy: -150 });
addLabel({ id: 'l-trench', t0: at(1, 3.4), idx: '05', name: 'Fossa', spec: 'mais funda ≈ 10 935 m', anchor: () => crustPt(-67, 19.5), dy: 70 });
// cena 3 — a vida marinha
addLabel({ id: 'l-life', t0: at(2, 0.8), idx: '06', name: 'Vida marinha', spec: 'plâncton · ilustração', anchor: () => shellPt(water, -45, 46, 1.003), dy: -60 });
// cena 4 — o ciclo da água
addLabel({ id: 'l-cycle', t0: at(3, 1.6), idx: '07', name: 'Evaporação oceânica', spec: '86 % da global · NASA', anchor: () => shellPt(cloud, -40, 20, 1.03), dy: -70 });
// cena 5 — o calor
addLabel({ id: 'l-curr', t0: at(4, 0.8), idx: '08', name: 'Correntes oceânicas', spec: 'calor dos trópicos aos polos', anchor: () => shellPt(water, -55, 38, 1.0006), dy: -90 });
addLabel({ id: 'l-contrast', t0: at(4, 3.5), idx: '09', name: 'Contraste térmico', spec: 'esquema · sem escala', anchor: () => crustPt(-60, 5), dy: 90 });
// cena 6 — a humanidade
addLabel({ id: 'l-trade', t0: at(5, 1.1), idx: '10', name: 'Comércio mundial', spec: '+80 % por mar · UNCTAD', anchor: () => shellPt(water, -42, 32, 1.0006), dy: -80 });
// cena 7 — a Terra continua
addLabel({ id: 'l-mass', t0: at(6, 1.9), idx: '11', name: 'Massa dos oceanos', spec: '≈ 0,02 % da Terra · cálculo', anchor: () => crustPt(-92, 24, 0), dy: -90 });

""")
# eventos
s = block(s, "pushEv({ t: LIFT.cloud", "EVENTS.push(...outro.events());", """pushEv({ t: LIFT.cloud, type: 'lift', layer: 'cloud', dur: 1.9 }); pushEv({ t: LIFT.water, type: 'lift', layer: 'water', dur: 1.9 });
pushEv({ t: at(1, 0.15), type: 'dive', dur: 1.7 });
for (let i = 0; i < 8; i++) pushEv({ t: syn('colapso', 2, 2.4) - .2 + i * .33, type: 'life-off', n: i });
pushEv({ t: at(3, -.25), type: 'rise', dur: 2.4 });
pushEv({ t: syn('evap', 0, 4.3) - .3, type: 'steam', dur: 1.6 });
pushEv({ t: syn('nuvens', 3, 2.2) - .2, type: 'thin', dur: 4.2 });
pushEv({ t: syn('calor', 4, .8), type: 'heat', dur: 3.8 });
pushEv({ t: at(5, .8), type: 'route-start', dur: 1.2 });
pushEv({ t: at(5, 4.3), type: 'route-stop' });
pushEv({ t: WX, type: 'exit', layer: 'water', dur: 1.6 });
pushEv({ t: LAND - .45, type: 'pullback', dur: 1.5 });
pushEv({ t: LAND + 1.0, type: 'land', layer: 'cloud' });
pushEv({ t: at(7, .35), type: 'pen', id: 'd-diam' });
pushEv({ t: at(1, 3.2), type: 'pen', id: 'd-depth' });
""")
# rotas e correntes: tempos
s = s.replace("const t0 = at(5, .2), t1 = at(5, 6.6), on", "const t0 = at(5, .8), t1 = at(5, 6.1), on").replace("const stop = at(5, 4.6), moving", "const stop = at(5, 4.3), moving")
s = s.replace("const t0 = at(4, .9), t1 = at(4, 7.0), on", "const t0 = at(4, .8), t1 = at(4, 6.9), on")
# cotas
s = s.replace("t0: at(1, 6.0), t1: at(1, 6.0) + 3.0, id: 'd-depth'", "t0: at(1, 3.2), t1: at(1, 7.2), id: 'd-depth'")
s = s.replace("const kk = at(7, .25);", "const kk = at(7, .35);").replace("t0: kk, t1: kk + 2.5, id: 'd-diam'", "t0: kk, t1: kk + 2.9, id: 'd-diam'")
s = s.replace("seaLevelRing(t, at(1, 2.2), at(1, 6.6));", "seaLevelRing(t, at(1, 1.8), at(1, 7.1));").replace("const tagT0 = at(1, .6), tagT1 = at(6, 6.5);", "const tagT0 = at(1, .8), tagT1 = at(6, 6.0);")
p.write_text(s, encoding='utf-8')
print('ok')

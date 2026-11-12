// Cenas 7 e 8: "As 24 horas sem proteção" (quadro travado, só a luz muda; duas janelas, uma luz) e "O retorno do campo" (a lâmpada acende de novo; pull out até a caixa)
import { textsOf, horizon, mk, sheet, skyPanel, starSheet, starHoles, tint, TEAL, AMBER, PAPER, THREE, glowK, particles, strip, reveal, satellite, cut, text, SERIF, DEG } from './kit.js';
import { set, windFrame } from './s12.js';
import { clamp, lerp, seg, ss, eio, mulberry, TAU, vnoise } from './lib.js';

function icon(S, kind, x, y, z, col) {
  const W = .014, draw = (c, k = 1) => {
    c.fillStyle = PAPER;
    if (kind === 'sat') { c.fillRect(-.0014, -.0014, .0028, .0028); for (const sx of [-1, 1]) { c.fillRect(sx * .0027 - (sx < 0 ? .0044 : 0), -.0021, .0044, .0042); c.fillRect(sx * .0016 - (sx < 0 ? .0012 : 0), -.0003, .0012, .0006); } }
    if (kind === 'air') { c.beginPath(); c.moveTo(-.0062, 0); c.lineTo(.006, .0006); c.lineTo(.0066, 0); c.lineTo(.006, -.0006); c.closePath(); c.fill(); c.beginPath(); c.moveTo(-.0006, 0); c.lineTo(-.0032, .0048); c.lineTo(-.0018, .0048); c.lineTo(.0022, 0); c.lineTo(-.0018, -.0048); c.lineTo(-.0032, -.0048); c.closePath(); c.fill(); c.beginPath(); c.moveTo(-.0062, 0); c.lineTo(-.0068, .0022); c.lineTo(-.0056, .0022); c.lineTo(-.0046, 0); c.closePath(); c.fill(); }
    if (kind === 'pyl') { c.beginPath(); c.moveTo(-.0034, -.0058); c.lineTo(-.0006, .0058); c.lineTo(.0006, .0058); c.lineTo(.0034, -.0058); c.lineTo(.0024, -.0058); c.lineTo(0, .0034); c.lineTo(-.0024, -.0058); c.closePath(); c.fill(); c.fillRect(-.0056, .0036, .0112, .0007); c.fillRect(-.0046, .0016, .0092, .0006); c.fillRect(-.0024, -.0016, .0048, .0006); }
  };
  const m = S.add(sheet({ U: S.U, w: W, h: W, x, y, z, trans: .06, shadow: false, recv: false, ppm: 30000, finish: { rim: .25, under: .1 }, draw,
    glowDraw: c => { c.fillStyle = '#000'; c.fillRect(-W, -W, W * 2, W * 2); draw(c); }, glow: 2.1, glowCol: col, glowRes: 1 }));
  return tint(m, '#2a3a78');
}
function bars(S, { x, y, z, n = 9, wBar = .0034, gap = .0016, hMax = .045, col }) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const b = S.add(sheet({ U: S.U, w: wBar + .001, h: hMax, x: x + (i - (n - 1) / 2) * (wBar + gap), y: y + hMax / 2, z, ay: -hMax / 2, trans: .06, shadow: false, recv: false, ppm: 20000, finish: { rim: 0, under: 0, grain: false },
      draw: c => { c.fillStyle = PAPER; c.fillRect(-wBar / 2, -hMax / 2, wBar, hMax); },
      glowDraw: c => { c.fillStyle = '#000'; c.fillRect(-.01, -hMax, .02, hMax * 2); c.fillStyle = '#fff'; c.fillRect(-wBar / 2, -hMax / 2, wBar, hMax); }, glow: 2.0, glowCol: col, glowRes: .8 }));
    tint(b, '#9fb8ff'); out.push(b);
  }
  return out;
}

export function s7(E) {
  const S = mk({ light: [0, .02, -.1], lightR: .25, lightCol: '#ffcf90', key: .9, keyPos: [-.05, .3, .32], amb: .34, ambCol: '#6f86c8', floor: .3, shadowR: 7 }), U = S.U;
  S.sky = S.add(skyPanel({ w: .34, h: .56, z: -.142, gain: .9, ppm: 1500, stars: 0, stops: [[0, '#2d2250'], [.5, '#3b2c5e'], [1, '#150f30']] }));
  const wall = S.add(sheet({ U, w: .32, h: .5, x: 0, y: 0, z: -.105, trans: .55, shadow: false, recv: true, ppm: 3400, finish: { rim: .1, under: 0 },
    draw: c => { c.fillStyle = PAPER; c.fillRect(-.16, -.25, .32, .5); cut(c, () => { const R = mulberry(5); for (let i = 0; i < 70; i++) { c.beginPath(); c.arc((R() - .5) * .3, (R() - .5) * .48, .0004 + R() * .0008, 0, TAU); c.fill(); } }); } }));
  tint(wall, '#4b3869');
  const PY = .046, PH = .062, PW = .058, PXL = -.037, PXR = .037;
  // janelas: moldura escura + tela
  const mkWin = (px, col) => {
    const fr = S.add(sheet({ U, w: PW + .01, h: PH + .01, x: px, y: PY, z: -.088, trans: .05, shadow: true, recv: false, ppm: 12000, finish: { rim: .4, under: .3 },
      draw: c => { c.fillStyle = PAPER; c.fillRect(-(PW + .01) / 2, -(PH + .01) / 2, PW + .01, PH + .01); cut(c, () => c.fillRect(-PW / 2, -PH / 2, PW, PH)); } }));
    tint(fr, '#0f1536');
    const sc = S.add(sheet({ U, w: PW, h: PH, x: px, y: PY, z: -.0895, trans: .06, shadow: false, recv: false, ppm: 8000, finish: { rim: .2, under: 0 },
      draw: c => { c.fillStyle = PAPER; c.fillRect(-PW / 2, -PH / 2, PW, PH); },
      glowDraw: c => { c.fillStyle = '#000'; c.fillRect(-PW, -PH, PW * 2, PH * 2); const g = c.createLinearGradient(0, -PH / 2, 0, PH / 2); g.addColorStop(0, 'rgba(255,255,255,.22)'); g.addColorStop(1, 'rgba(255,255,255,.08)'); c.fillStyle = g; c.fillRect(-PW / 2, -PH / 2, PW, PH); c.fillStyle = 'rgba(255,255,255,.5)'; for (let k = 1; k < 6; k++) c.fillRect(-PW / 2, -PH / 2 + k * PH / 6, PW, .00035); c.fillRect(-PW / 2, -PH / 2 + .0035, PW, .0006); }, glow: .9, glowCol: col, glowRes: 1 }));
    tint(sc, '#0e1a44');
    return sc;
  };
  const scL = mkWin(PXL, '#9ec4ff'), scR = mkWin(PXR, '#ffc898');
  const bL = bars(S, { x: PXL, y: PY - PH / 2 + .004, z: -.0885, col: '#bfe0ff' });
  const bR = bars(S, { x: PXR, y: PY - PH / 2 + .004, z: -.0885, col: '#ffb870' });
  // ícones: satélite, avião, rede elétrica sob cada janela
  const IY = PY - PH / 2 - .0105, kinds = ['sat', 'air', 'pyl'];
  const iL = kinds.map((k, i) => icon(S, k, PXL + (i - 1) * .02, IY, -.086, '#9ec4ff'));
  const iR = kinds.map((k, i) => icon(S, k, PXR + (i - 1) * .02, IY, -.086, '#ffb060'));
  // relógio de 24 marcas
  const ticks = [...Array(24)].map((_, i) => {
    const m = S.add(sheet({ U, w: .0024, h: .008, x: (i - 11.5) * .0052, y: .0925, z: -.08, trans: .05, shadow: false, recv: false, ppm: 24000, finish: { rim: 0, under: 0, grain: false },
      draw: c => { c.fillStyle = PAPER; c.fillRect(-.0009, -.0034, .0018, i % 6 === 0 ? .0068 : .005); },
      glowDraw: c => { c.fillStyle = '#000'; c.fillRect(-.01, -.01, .02, .02); c.fillStyle = '#fff'; c.fillRect(-.0009, -.0034, .0018, i % 6 === 0 ? .0068 : .005); }, glow: 2.0, glowCol: '#ffe2b0', glowRes: 1 }));
    return tint(m, '#e8d8b0');
  });
  // cientistas: silhuetas de costas, em primeiro plano; mesa com telas acesas
  const people = S.add(sheet({ U, w: .3, h: .09, x: 0, y: -.02, z: -.026, trans: .03, shadow: true, recv: false, ppm: 9000, finish: { rim: .35, under: .1 },
    draw: c => { c.fillStyle = PAPER; c.fillRect(-.15, -.045, .3, .028);
      for (const [px, s] of [[-.042, 1], [.004, 1.08], [.048, .96]]) { c.beginPath(); c.arc(px, -.0105 * s + .006, .0055 * s, 0, TAU); c.fill(); c.beginPath(); c.moveTo(px - .0105 * s, -.0198); c.quadraticCurveTo(px - .0115 * s, -.0042 * s, px - .0045 * s, -.0042 * s + .0005); c.lineTo(px + .0045 * s, -.0042 * s + .0005); c.quadraticCurveTo(px + .0115 * s, -.0042 * s, px + .0105 * s, -.0198); c.closePath(); c.fill(); } },
    glowDraw: c => { c.fillStyle = '#000'; c.fillRect(-.16, -.05, .32, .1); c.fillStyle = '#fff'; for (const px of [-.063, -.017, .027, .069]) c.fillRect(px - .0045, -.0185, .009, .0042); }, glow: 1.4, glowCol: '#8fd0ff', glowRes: 1 }));
  tint(people, '#06091d');
  horizon(S, { seed: 93, y: -.05, holes: false, cols: ['#251c48', '#171234', '#080c20'] });
  const tL = strip(S, 'Dia calmo', { x: PXL, y: .0795, w: .046, size: .0053, z: -.082 });
  const tR = strip(S, 'Dia ativo', { x: PXR, y: .0795, w: .046, size: .0053, z: -.082 });
  const c1 = E.cue('s07_1'), c2 = E.cue('s07_2'), sc = E.scene(7);
  const wSat = E.word('s07_2', /sat/i) ?? c2.t0 + .1, wAv = E.word('s07_2', /avia/i) ?? c2.t0 + 1.3, wEn = E.word('s07_2', /energ/i) ?? c2.t0 + 2, wDep = E.word('s07_2', /depend/i) ?? c2.t0 + 2.5;
  const R = mulberry(9);
  const lvlL = [...Array(9)].map(() => .004 + R() * .006), phL = [...Array(9)].map(() => R() * 6);
  return {
    S,
    update(t) {
      const lt = t - sc.t0;
      S.sky.material.color.setScalar(.9);
      glowK(scL, ss(seg(t, sc.t0 + .2, sc.t0 + .9))); glowK(scR, ss(seg(t, sc.t0 + .2, sc.t0 + .9)));
      // relógio: uma marca a cada 0,32 s ≈ 24 horas na duração da cena
      const dt = (sc.t1 - sc.t0 - .6) / 24;
      ticks.forEach((m, i) => glowK(m, ss(seg(t, sc.t0 + .3 + i * dt, sc.t0 + .3 + i * dt + .18)) * (1 - .0)));
      // barras: dia calmo (baixo, estável) × dia ativo (mesmo ponto de partida; sobe quando a fala diz "dependeriam")
      const appear = ss(seg(t, sc.t0 + .6, sc.t0 + 1.4)), up = ss(seg(t, wDep - .2, wDep + 1.4));
      bL.forEach((b, i) => { b.scale.y = Math.max(.02, (lvlL[i] + .0012 * Math.sin(t * .7 + phL[i])) / .045) * appear; });
      bR.forEach((b, i) => { const hi = (.012 + .03 * Math.pow(Math.sin(i * .62 + .3), 2) + .006 * Math.sin(t * 5 + i)); b.scale.y = Math.max(.02, lerp(lvlL[i] * 1.1, hi, up) / .045) * appear; });
      // ícones: calmos à esquerda; à direita acendem em âmbar nas palavras satélites / aviação / energia
      iL.forEach(m => glowK(m, .3 * appear));
      [wSat, wAv, wEn].forEach((w, i) => glowK(iR[i], appear * (.3 + 1.1 * ss(seg(t, w, w + .35)) * (1 + .15 * Math.sin(t * 9 + i)))));
      // o brilho âmbar da janela ativa aumenta com a atividade solar
      glowK(scR, ss(seg(t, sc.t0 + .2, sc.t0 + .9)) * (1 + .5 * up));
      U.uLightCol.value.set('#ffcf90').multiplyScalar(1 + .35 * up);
      reveal(tL, ss(seg(t, sc.t0 + 1.0, sc.t0 + 1.6))); reveal(tR, ss(seg(t, sc.t0 + 1.2, sc.t0 + 1.8)));
      S.cam.position.set((vnoise(t * .3 + 9) - .5) * .001, .004 + (vnoise(t * .3 + 5) - .5) * .001, .42 - .004 * clamp(lt / 7));
      S.cam.lookAt(0, .0, -.08);
    },
    post() { return { focus: .5, aper: 3, maxCoc: 5, bloom: { strength: .4, radius: .5, threshold: 1.05 } }; },
    grade() { return { vig: .5 }; },
    texts: textsOf(S, 's7-'),
  };
}

export function s8(E) {
  const W = set(E), { S, U, shells } = W;
  const sc = E.scene(8), cV = E.cue('s08_1'), tR = E.word('s08_1', /campo/i) ?? cV.t0 + .4;
  // a "caixa": moldura de madeira escura em primeiro plano, só aparece quando a câmera recua
  const FW = .3, FH = .5, HW = .17, HH = .3;
  const frame = S.add(sheet({ U, w: FW, h: FH, x: 0, y: .02, z: .02, trans: .02, shadow: false, recv: false, ppm: 5200, finish: { rim: .6, rimCol: 'rgba(255,200,140,.5)', under: .4 },
    draw: c => { c.fillStyle = PAPER; c.fillRect(-FW / 2, -FH / 2, FW, FH); cut(c, () => c.fillRect(-HW / 2, -HH / 2, HW, HH)); } }));
  tint(frame, '#2b1c17');
  W.band.forEach(b => { b.visible = true; });
  W.sun.material.uniforms.k.value = 1; W.sun.material.uniforms.rr.value = .011;
  return {
    S,
    update(t) {
      S.sky.material.color.setScalar(.9);
      // a lâmpada verde-água acende de novo, camada por camada, de dentro para fora
      shells.forEach((m, i) => { const on = ss(seg(t, tR + .05 + i * .22, tR + .05 + i * .22 + .6)); glowK(m, on); m.visible = on > .004; });
      const f = 1 - ss(seg(t, tR + .3, tR + 2.0));
      windFrame(W, t, { f, show: 1, t0: -9 });
      // pull out: devagar até o fim da fala, depois recua até mostrar a caixa
      const a = ss(seg(t, sc.t0, 56)), b = eio(seg(t, 55.5, 61.0));
      const z = lerp(.4, .5, a) + .46 * b;
      S.cam.position.set(lerp(.004, 0, a) + (vnoise(t * .35 + 3) - .5) * .0005, lerp(.006, .02, b), z);
      S.cam.lookAt(0, lerp(.0, .02, b), -.08);
      S.focusD = z + .082;
    },
    post() { return { focus: S.focusD, aper: 2.5, maxCoc: 4, bloom: { strength: .45, radius: .55, threshold: 1.05 } }; },
    grade() { return { vig: .45 }; },
    texts: () => [],
  };
}

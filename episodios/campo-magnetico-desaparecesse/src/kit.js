// Kit autoral do episódio "campo magnético": palco vertical, folhas de papel, partículas, tiras de texto em papel, Terra, satélites.
// Infraestrutura do paper-lantern (paper.js, stage.js, post.js, lib.js) vem do demo oficial; tudo aqui é próprio do episódio.
import * as THREE from 'three';
import { sheet, skyPanel, text, paint } from './paper.js';
import { stage } from './stage.js';
import { clamp, lerp, seg, ss, mulberry, TAU, vnoise } from './lib.js';

export const PAPER = '#9a9a9a', BASE = new THREE.Color(PAPER).r;
export const SERIF = "'IM Fell English', Georgia, serif";
export const tint = (m, hex, k = 1) => { m.material.color.set(hex).multiplyScalar(k / BASE); return m; };
export const cut = (x, fn) => { x.save(); x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000'; x.strokeStyle = '#000'; fn(); x.restore(); };
export const TEAL = '#4df0c4', AMBER = '#ffb862';
export const VW = 1080, VH = 1920;

// palco em retrato (9:16); fov 30° vertical
export function mk(o = {}) {
  const S = stage({ fov: 30, ...o });
  S.cam.aspect = VW / VH; S.cam.updateProjectionMatrix();
  S.sheets = []; S.strips = [];
  const add = S.add.bind(S);
  S.add = (...ms) => { for (const m of ms) if (m.material?.userData?.u) { m.userData.trans0 = m.material.userData.u.uTrans.value; S.sheets.push(m); } return add(...ms); };
  S.lit = k => { S.U.uLit.value = k; };
  return S;
}
// translucidez de uma folha, relativa à original (a lâmpada acende camada por camada)
export const setTrans = (m, k) => { m.material.userData.u.uTrans.value = (m.userData.trans0 ?? .2) * k; };
export const glowK = (m, k) => { m.material.userData.u.uGlowLit.value = k; };
export const reveal = (m, k) => { m.material.userData.u.uRev.value = k; };
// escada "lâmpada acende": cada folha, do fundo para a frente, atrasada 0,4 s/N
export function lampOn(S, t, t0, dur = 1.6, stagger = .09) {
  const n = S.sheets.length;
  S.sheets.forEach((m, i) => { const k = ss(seg(t, t0 + i * stagger, t0 + i * stagger + dur)); setTrans(m, k); });
}

// cartela do cenário: horizonte de papel quase preto (faixa da legenda), borda superior irregular própria de cada cena
export function frontBand(S, { z = -.02, y = -.045, seed = 3, col = '#080c20', amp = .006, w = .26, items, ppm = 6000 } = {}) {
  const R = mulberry(seed);
  const m = S.add(sheet({
    U: S.U, w, h: .16, z, x: 0, y: y - .08, trans: .02, shadow: false, recv: false, ppm, finish: { rim: .25, under: 0 },
    draw: c => {
      c.fillStyle = PAPER; c.beginPath(); c.moveTo(-w / 2, -.1);
      let yy = .08 + R() * .001;
      for (let u = -w / 2; u <= w / 2 + .001; u += .004) { yy = .08 + (vnoise(u * 90 + seed * 7) - .5) * amp * 2 + Math.sin(u * 40 + seed) * amp * .4; c.lineTo(u, yy); }
      c.lineTo(w / 2, -.1); c.closePath(); c.fill();
      if (items) items(c);
    },
  }));
  return tint(m, col);
}

// partículas âmbar (discos de papel autoiluminados), instanciadas; posições dadas por função determinística
export function particles(S, { n, z = -.05, size = .0013, color = AMBER, gain = 2.4 }) {
  const geo = new THREE.CircleGeometry(1, 10);
  const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(gain), toneMapped: false });
  const im = new THREE.InstancedMesh(geo, mat, n);
  im.frustumCulled = false; im.position.z = z; im.renderOrder = 6;
  const d = new THREE.Object3D();
  const api = {
    mesh: im,
    // fn(i) → [x, y, s] (s: escala relativa; 0 = oculta)
    update(fn) { for (let i = 0; i < n; i++) { const p = fn(i); d.position.set(p[0], p[1], 0); const s = size * (p[2] ?? 1); d.scale.set(s * (p[4] ?? 1), s, 1); d.rotation.z = p[3] ?? 0; d.updateMatrix(); im.setMatrixAt(i, d.matrix); } im.instanceMatrix.needsUpdate = true; },
    setColor(c, g = gain) { mat.color.set(c).multiplyScalar(g); },
  };
  S.scene.add(im);
  return api;
}

// tira de texto em papel: faixa escura com letras em luz quente (mapa emissivo); cresce da borda esquerda (uRev). Registra a caixa p/ readcheck.
export function strip(S, str, o) {
  const lines = Array.isArray(str) ? str : [str];
  const fs = o.size ?? .0046, w = o.w ?? .082, h = fs * 1.5 * lines.length + .006;
  const m = S.add(sheet({
    U: S.U, w, h, x: o.x, y: o.y, z: o.z ?? -.012, trans: .04, shadow: false, recv: false, ppm: 14000, finish: { rim: .3, under: .3 },
    draw: c => {
      c.fillStyle = PAPER; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, .0012); c.fill();
      lines.forEach((s, i) => text(c, s, 0, (lines.length - 1) * fs * .75 - i * fs * 1.5 + 0, fs, SERIF, { fill: '#f3e6c8', weight: 400 }));
    },
    glowDraw: c => {
      c.fillStyle = '#000'; c.fillRect(-w / 2 - .01, -h / 2 - .01, w + .02, h + .02);
      lines.forEach((s, i) => text(c, s, 0, (lines.length - 1) * fs * .75 - i * fs * 1.5, fs, SERIF, { fill: '#ffd9a0', weight: 400 }));
    },
    glow: 1.15, glowCol: '#ffe2b0', glowRes: 1,
  }));
  // a folha é desenhada em cinza e tingida; as letras claras seguem por cima (o tint atinge só o mapa base)
  tint(m, '#1a2146');
  m.userData.strip = { text: lines.join(' '), w, h }; S.strips.push(m);
  reveal(m, 0);
  return m;
}
// projeta a caixa de uma folha na tela (px) para o readcheck
export function screenBox(S, m, w, h) {
  const v = new THREE.Vector3(), xs = [], ys = [];
  for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    v.set(m.position.x + sx * w / 2, m.position.y + sy * h / 2, m.position.z).project(S.cam);
    xs.push((v.x * .5 + .5) * VW); ys.push((1 - (v.y * .5 + .5)) * VH);
  }
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
}

// Terra de papel: disco (oceano) + continentes recortados + lado noturno + anel de atmosfera emissivo
export function earth(S, { x, y, r, z, seed = 11, rot = 0, ppm = 9000, nightLights = true }) {
  const R = mulberry(seed), g = new THREE.Group(), pad = r * .16;
  const D = r * 2 + pad * 2;
  const oc = S.add(sheet({
    U: S.U, w: D, h: D, x, y, z, trans: .95, shadow: false, recv: false, ppm, finish: { rim: .2, under: .15 },
    draw: c => { c.fillStyle = PAPER; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); },
  }));
  tint(oc, '#3d96c4');
  // continentes: blocos irregulares (ruído em coordenadas polares) fora do tom do oceano
  const land = S.add(sheet({
    U: S.U, w: D, h: D, x, y, z: z + .0012, trans: .35, shadow: false, recv: false, ppm, finish: { rim: .35, under: .2 },
    draw: c => {
      c.save(); c.beginPath(); c.arc(0, 0, r * .995, 0, TAU); c.clip(); c.fillStyle = PAPER;
      const blobs = [[-.35, .35, .34], [.18, .12, .30], [.05, -.42, .26], [-.5, -.18, .2], [.5, -.35, .2], [.38, .55, .17]];
      for (const [bx, by, br] of blobs) {
        c.beginPath();
        const n = 26, ph = R() * 6;
        for (let i = 0; i <= n; i++) {
          const a = i / n * TAU, rr = br * r * (.62 + .55 * vnoise(Math.cos(a) * 1.7 + ph) * vnoise(Math.sin(a) * 1.7 + ph * 1.3 + 3));
          const px = (bx + rot) * r + Math.cos(a) * rr, py = by * r + Math.sin(a) * rr * .9;
          i ? c.lineTo(px, py) : c.moveTo(px, py);
        }
        c.closePath(); c.fill();
      }
      c.restore();
    },
    glowDraw: nightLights ? c => {
      c.fillStyle = '#000'; c.fillRect(-D / 2, -D / 2, D, D);
      c.save(); c.beginPath(); c.arc(0, 0, r * .98, 0, TAU); c.clip();
      const Q = mulberry(seed + 4); c.fillStyle = '#fff';
      for (let i = 0; i < 90; i++) { const px = r * (.1 + Q() * .85), py = (Q() - .5) * r * 1.5; if (Math.hypot(px, py) < r * .97) { c.beginPath(); c.arc(px, py, .00035 + Q() * .0004, 0, TAU); c.fill(); } }
      c.restore();
    } : undefined,
    glow: .9, glowCol: '#ffc878', glowRes: 1,
  }));
  tint(land, '#2c7466');
  // nuvens: faixas curvas de papel claro
  const cl = S.add(sheet({
    U: S.U, w: D, h: D, x, y, z: z + .002, trans: .45, shadow: false, recv: false, ppm: ppm * .8, finish: { rim: .3, under: .1 },
    draw: c => {
      c.save(); c.beginPath(); c.arc(0, 0, r * .99, 0, TAU); c.clip(); c.fillStyle = PAPER; c.strokeStyle = PAPER; c.lineCap = 'round';
      const Q = mulberry(seed + 9);
      for (let i = 0; i < 11; i++) { const cy = (Q() - .5) * r * 1.6, cx = (Q() - .5) * r * 1.4, rx = r * (.12 + Q() * .2), ry = r * (.02 + Q() * .03); c.beginPath(); c.ellipse(cx, cy, rx, ry, (Q() - .5) * .5, 0, TAU); c.fill(); c.beginPath(); c.ellipse(cx + rx * .5, cy - ry * .8, rx * .5, ry * 1.1, 0, 0, TAU); c.fill(); }
      c.restore();
    },
  }));
  tint(cl, '#e4f1ff');
  // sombra do lado noturno (folha escura semitransparente por cima, lado direito)
  const night = S.add(sheet({
    U: S.U, w: D, h: D, x, y, z: z + .0026, trans: .04, shadow: false, recv: false, ppm: ppm * .5, finish: { rim: 0, under: 0, grain: false },
    draw: c => {
      c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip();
      const gr = c.createLinearGradient(-r * .4, 0, r * .95, 0); gr.addColorStop(0, 'rgba(154,154,154,0)'); gr.addColorStop(1, 'rgba(154,154,154,.82)');
      c.fillStyle = gr; c.fillRect(-r, -r, r * 2, r * 2); c.restore();
    },
  }));
  tint(night, '#050818');
  const atm = S.add(sheet({
    U: S.U, w: D, h: D, x, y, z: z - .0008, trans: .5, shadow: false, recv: false, ppm: ppm * .6, finish: { rim: 0, under: 0, grain: false },
    draw: c => { c.fillStyle = PAPER; c.beginPath(); c.arc(0, 0, r * 1.05, 0, TAU); c.fill(); },
    glowDraw: c => { c.fillStyle = '#000'; c.fillRect(-D / 2, -D / 2, D, D); const gr = c.createRadialGradient(0, 0, r * .97, 0, 0, r * 1.06); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.35, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.beginPath(); c.arc(0, 0, r * 1.07, 0, TAU); c.fill(); },
    glow: .9, glowCol: '#7fd6ff', glowRes: 1,
  }));
  tint(atm, '#8fc4e4');
  return { ocean: oc, land, night, atm, clouds: cl, x, y, r, z, all: [atm, oc, land, cl, night] };
}

// satélite de papel: corpo + dois painéis + janela acesa; desenhado para x = 0..
export function satellite(S, { x, y, z, s = 1, lit = true, glowCol = '#ffd08a', rot = 0 }) {
  const w = .03 * s, h = .02 * s;
  const m = S.add(sheet({
    U: S.U, w, h, x, y, z, trans: .08, shadow: false, recv: false, ppm: 22000 / s, finish: { rim: .3, under: .25 },
    draw: c => {
      c.rotate(rot); c.fillStyle = PAPER;
      c.fillRect(-.0034 * s, -.0034 * s, .0068 * s, .0068 * s);
      for (const sx of [-1, 1]) { c.fillRect(sx * .0045 * s - .0001 * s, -.0004 * s, sx * .0015 * s, .0008 * s); c.fillRect(sx * .0075 * s - (sx < 0 ? .0082 * s : 0) + .0001 * s, -.0036 * s, .0082 * s, .0072 * s); }
      cut(c, () => { c.fillRect(-.0012 * s, -.0012 * s, .0024 * s, .0024 * s); for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) c.fillRect(sx * .0075 * s + (sx < 0 ? -.0082 * s : 0) + .0003 * s + i * .0026 * s, -.0031 * s, .0021 * s, .0062 * s); });
      c.fillStyle = PAPER; c.fillRect(-.0012 * s, -.0012 * s, .0024 * s, .0024 * s);
    },
    glowDraw: c => { c.rotate(rot); c.fillStyle = '#000'; c.fillRect(-w, -h, w * 2, h * 2); c.fillStyle = '#fff'; c.fillRect(-.0012 * s, -.0012 * s, .0024 * s, .0024 * s); },
    glow: 2.2, glowCol,
  }));
  tint(m, '#6a82cc');
  return m;
}

export const DEG = Math.PI / 180;
// horizonte em três cristas de papel (fundo claro → frente quase preta); a da frente carrega a legenda e leva furos de estrela
export function horizon(S, { seed = 5, y = -.03, cols = ['#1f2c6e', '#121b4c', '#080c20'], holes = true, amp = .005, z = -.02, ppm = 5200 } = {}) {
  const out = [];
  [[-.034, y + .022, cols[0], 0], [-.026, y + .009, cols[1], 1], [z, y, cols[2], 2]].forEach(([zz, yy, col, i]) => {
    out.push(frontBand(S, { z: zz, y: yy, seed: seed + i * 3, col, amp: amp * (1 + .5 * (2 - i)), ppm, items: i === 2 && holes ? starHoles(seed + 40, 90, -.15, .15, -.07, .04, .0005, .0014) : undefined }));
  });
  return out;
}
// furos de estrela numa folha (coordenadas locais): y0..y1 (m), densidade n
export const starHoles = (seed, n, x0, x1, y0, y1, rmin = .0004, rmax = .0012) => c => {
  const R = mulberry(seed); cut(c, () => { for (let i = 0; i < n; i++) { c.beginPath(); c.arc(lerp(x0, x1, R()), lerp(y0, y1, R()), rmin + R() * R() * (rmax - rmin), 0, TAU); c.fill(); } });
};
// folha de estrelas: papel escuro com furos de alfinete; a luz de trás atravessa
export function starSheet(S, { z = -.125, w = .3, h = .5, seed = 3, n = 360, col = '#101a52', trans = .9, ppm = 4500 }) {
  const m = S.add(sheet({ U: S.U, w, h, z, x: 0, y: 0, trans, shadow: false, recv: false, ppm, finish: { rim: 0, under: 0 },
    draw: c => { c.fillStyle = PAPER; c.fillRect(-w / 2, -h / 2, w, h); starHoles(seed, n, -w / 2, w / 2, -h / 2, h / 2, .00035, .0011)(c); } }));
  return tint(m, col);
}
export const lerpHex = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), clamp(k)).getStyle();
// textos em papel visíveis (totalmente revelados) → caixas em px, para o readcheck
export const textsOf = (S, pre) => () => S.strips.filter(m => m.visible && m.material.userData.u.uRev.value > .995).map(m => ({ id: pre + m.userData.strip.text, text: m.userData.strip.text, ...screenBox(S, m, m.userData.strip.w, m.userData.strip.h) }));
// palco de cenas no espaço: céu, folha de estrelas
export function spaceStage(o = {}) {
  const S = mk({ light: o.light || [-.07, .12, -.1], lightR: o.lightR ?? .17, lightCol: AMBER, key: 1.1, keyPos: [-.05, .3, .32], amb: .3, ambCol: '#6f86c8', floor: .2, shadowR: 7 });
  S.sky = S.add(skyPanel({ w: o.w ?? .34, h: .52, z: -.142, stops: o.stops || [[0, '#4a62c0'], [.55, '#2b3f93'], [1, '#101a52']], stars: 0, seed: 9, gain: .9, ppm: 1600 }));
  starSheet(S, { z: -.125, w: (o.w ?? .34) + .06, h: .5, seed: o.seed ?? 3, n: o.stars ?? 520, col: '#0d164a' });
  return S;
}
export function sunGlow(S, x, y, z = -.1, rr = .011) {
  const sun = new THREE.Mesh(new THREE.PlaneGeometry(.4, .4), new THREE.ShaderMaterial({
    uniforms: { col: { value: new THREE.Color('#ffc46a') }, k: { value: 1 }, rr: { value: rr } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 vUv; uniform vec3 col; uniform float k, rr; void main(){ float r = length(vUv - .5) * .4; float core = smoothstep(rr, rr * .55, r); float halo = pow(max(0., 1. - r / (rr * 16.)), 2.6) * .55; gl_FragColor = vec4(col * k * (core * 3. + halo), 1.); }',
  }));
  sun.position.set(x, y, z); sun.renderOrder = 3; S.scene.add(sun); return sun;
}
export { sheet, skyPanel, text, paint, THREE };

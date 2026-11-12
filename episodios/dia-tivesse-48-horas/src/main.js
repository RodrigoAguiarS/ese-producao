// E se o dia tivesse 48 horas? — página do episódio (contrato: READY, render(t), DUR, EV, TEXTS).
// Um único dia de 48 h numa cidade-miniatura: cada cena é um clipe de time-lapse com relógio e velocidade próprios.
import * as THREE from 'three';
import { EseOutro } from '/core/branding/ese-outro/ese-outro.js';
import { makePost } from './post.js';
import { makeSky, sunElevDeg } from './sky.js';
import * as Wd from './world.js';
import { drawHud } from './hud.js';

const QS = new URLSearchParams(location.search);
const W = innerWidth || 1080, H = innerHeight || 1920;
const T = await (await fetch('timeline.json')).json();
const cfg = await (await fetch('outro.json')).json();
await Promise.all([document.fonts.load('600 60px "Barlow Condensed"'), document.fonts.load('500 40px "JetBrains Mono"')]);
await document.fonts.ready;

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('stage').appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(28, W / H, 1, 9000);
const post = makePost(renderer, scene, camera, W, H, QS.has('ss1') ? 1 : 2);
const sky = makeSky(scene, renderer);

scene.add(Wd.buildTerrain()); Wd.buildTown(scene); Wd.buildDesert(scene);
const plaza = Wd.buildPlaza(scene), park = Wd.buildPark(scene), harbor = Wd.buildHarbor(scene), fields = Wd.buildFields(scene);
const clouds = Wd.buildClouds(scene), hero = Wd.buildHero(scene), act = Wd.buildActors(scene), lamps = Wd.buildLamps(scene);
const { heightAt, ZONES } = Wd;

// —— relógio do mundo: cada cena tem hora inicial e velocidade (×N = N segundos do mundo por segundo de tela) ——
const SC = Object.fromEntries(T.scenes.map(s => [s.id, s]));
const CLOCK = {
  s01: { h0: 11.62, rate: u => u < 2.6 ? 1 : (u < 3.6 ? 1 + 599 * ((u - 2.6) ** 2) : 600) },
  s02: { h0: 12.9, rate: () => 5400 },
  s03: { h0: 25.0, rate: () => 1200 },
  s04: { h0: 29.6, rate: () => 300 },
  s05: { h0: 31.0, rate: () => 600 },
  s06: { h0: 32.0, rate: () => 1800 },
  s07: { h0: 42.0, rate: () => 3600 },
  s08: { h0: 48.5, rate: () => 2400 },
  s09: { h0: 55.2, rate: u => u < 1.4 ? 3600 : (u < 3.4 ? 1 + 3599 * (1 - (u - 1.4) / 2) ** 3 : 1) },
  s10: { h0: 58.6, rate: () => 600 },
};
const LABEL = { s01: u => u < 2.9 ? 1 : 600, s09: u => u < 2.6 ? 3600 : 1 };
// integra a hora (tabela a 1/240 s) — determinístico, independente da ordem dos quadros
const TAB = {};
for (const s of T.scenes) {
  const c = CLOCK[s.id], n = Math.ceil((s.t1 - s.t0) * 240) + 2, a = new Float64Array(n); a[0] = c.h0;
  for (let i = 1; i < n; i++) { const u = (i - .5) / 240; a[i] = a[i - 1] + c.rate(u) / 3600 / 240; }
  TAB[s.id] = a;
}
const sceneAt = t => T.scenes.find(s => t >= s.t0 && t < s.t1) || T.scenes[T.scenes.length - 1];
function hourAt(s, u) { const a = TAB[s.id], x = Math.max(0, u * 240), i = Math.min(a.length - 2, Math.floor(x)), f = x - i; return a[i] + (a[i + 1] - a[i]) * f; }
// gagueira de time-lapse: o MUNDO atualiza a 10 Hz (3 quadros a 30 fps) em alta velocidade, 15 Hz entre ×2 e ×6, liso abaixo de ×2;
// a câmera é lisa em todos os quadros (STYLE §5)
function worldU(s, u) {
  const r = CLOCK[s.id].rate(u);
  if (r >= 6) return Math.floor(u * 10 + 1e-6) / 10;
  if (r >= 2) return Math.floor(u * 15 + 1e-6) / 15;
  return u;
}

// —— câmera: alvo + guinada/arfagem/distância (graus, metros), interpolados com suavização ——
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ss = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
const eio = x => x <= 0 ? 0 : x >= 1 ? 1 : (x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
const seg = (u, a, b) => Math.min(1, Math.max(0, (u - a) / (b - a)));
const lerp = (a, b, k) => a + (b - a) * k;
const truckX = u => -230 + 460 * (Math.floor(u * 10) / 10) / 13.5;   // caminhão-herói: caminho roteirizado, passo de 10 Hz (brinquedo de corda)
const P0 = ZONES.pier, HX = ZONES.hero;

const SHOT = {
  s01: u => { const k = eio(seg(u, 4.4, 8)); return { tgt: V(0, plaza.y, lerp(0, -4, k)), yaw: lerp(28, 8, ss(u / 8)), pitch: lerp(89.4, 50, k), dist: lerp(250, 300, k), fov: 30,
    band: { at: V(0, plaza.y, 0), w: lerp(.16, .07, k), mix: lerp(.35, .62, k) }, azOff: 0, span: 140, moonAz: 200 }; },
  s02: u => ({ tgt: V(-6, 0, 6), yaw: lerp(32, 36, u / 8), pitch: 47, dist: 640, fov: 27, band: { at: V(0, plaza.y, 0), w: .075, mix: .6 }, azOff: 28, span: 300 }),
  s03: u => { const S = hourAt(SC.s03, worldU(SC.s03, u)) * 3600, k = ss(seg(u, 6.0, 7.6));
    const tr = V(truckX(u), heightAt(truckX(u), ZONES.roadN) + 2, ZONES.roadN);
    const tgt = V(lerp(-60, 0, u / 13.5), 0, ZONES.roadN + 120);
    return { tgt, yaw: lerp(196, 190, u / 13.5), pitch: 31, dist: 560, fov: 30, band: { at: k < .5 ? tr : V(0, 1, 112), w: lerp(.06, .05, k), mix: .62, rack: k }, bandFrom: tr, bandTo: V(0, 1, 112), azOff: -40, span: 380, fog: .00016 }; },
  s04: u => { const k = eio(seg(u, 4.0, 7.2)); return { tgt: V(park.cx, park.y, park.cz + lerp(30, 14, k)), yaw: 0, pitch: lerp(56, 89.4, eio(seg(u, 1.0, 6.0))), dist: Math.exp(lerp(Math.log(150), Math.log(330), k)), fov: 30,
    band: { at: u < 5 ? gardener(u) : V(park.cx, park.y, park.cz), w: lerp(.07, .2, k), mix: lerp(.62, .3, k) }, azOff: 10, span: 220 }; },
  s05: u => { const k = eio(seg(u, 0, 11.5)); return { tgt: V(10, 0, 0), yaw: lerp(140, 70, k), pitch: lerp(86, 58, k), dist: lerp(1100, 820, k), fov: 30, band: { at: V(0, 4, 10), w: .1, mix: .5 }, azOff: 0, span: 900, hemiMul: .5, sunMul: 1.15 }; },
  s06: u => { const k = ss(u / 10.5); return { tgt: V(P0.x1, 1, P0.z0 + 44), yaw: lerp(64, 54, k), pitch: lerp(38, 30, k), dist: lerp(230, 150, k), fov: 28,
    band: { at: V(P0.x1, 2, P0.z0 + 42), w: lerp(.07, .055, k), mix: .62 }, azOff: 150, span: 200 }; },
  s07: u => { const k = ss(u / 6.5); return { tgt: V(lerp(-160, -40, k), 0, 70), yaw: 8, pitch: 40, dist: 520, fov: 29, band: { at: V(lerp(-160, -40, k), 1, 98), w: .09, mix: .55 }, azOff: 0, moonAz: 150, span: 300 }; },
  s08: u => { const k = ss(u / 10); return { tgt: V(lerp(292, 300, k), 2, lerp(-30, -44, k)), yaw: lerp(194, 204, k), pitch: lerp(34, 25, k), dist: lerp(200, 125, k), fov: 28,
    band: { at: V(lerp(292, 300, k), 2.2, lerp(-30, -44, k)), w: lerp(.08, .028, ss(seg(u, 3, 9))), mix: .66 }, azOff: 0, moonAz: 250, span: 140 }; },
  s09: u => { const k = eio(seg(u, 0, 4.4)); const win = hero.window;
    const dist = Math.exp(lerp(Math.log(420), Math.log(12.5), k)), pitch = lerp(72, 4, Math.pow(k, .8));
    return { tgt: V(win.x + lerp(0, -.25, k), win.y - lerp(0, .15, k), win.z), yaw: lerp(14, -6, k) + Math.sin(u * .4) * .6 * k, pitch, dist, fov: lerp(28, 25, k),
      band: { at: V(win.x - .1, win.y, win.z - .6), w: lerp(.1, .04, k), mix: lerp(.5, .58, k) }, near: k > .6 ? .08 : 1, azOff: 0, moonAz: 200, span: lerp(240, 30, k) }; },
  s10: u => { const k = eio(seg(u, 0, 11.5)); return { tgt: V(0, plaza.y, lerp(-6, 0, k)), yaw: lerp(-16, 28, k), pitch: lerp(48, 89.4, k), dist: lerp(320, 250, k), fov: 30,
    band: { at: V(0, plaza.y, 0), w: lerp(.07, .16, k), mix: lerp(.62, .35, k) }, azOff: 0, span: 150 }; },
};
const gard = [0, 1].map(i => { const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.CapsuleGeometry(.3, 1.0, 3, 8), new THREE.MeshStandardMaterial({ color: i ? '#ff7f2a' : '#ffd23a', roughness: .6 })); b.position.y = .8;
  const cart = new THREE.Mesh(new THREE.BoxGeometry(.9, .6, 1.2), new THREE.MeshStandardMaterial({ color: '#d63a2b', roughness: .5 })); cart.position.set(0, .35, 1.1);
  b.castShadow = cart.castShadow = true; g.add(b, cart); g.scale.setScalar(1.6); scene.add(g); return g; });
function placeGardeners(u) {
  gard.forEach((g, i) => {
    if (u < 0) { g.visible = false; return; }
    g.visible = true; const p = seg(Math.floor(u * 10) / 10, .4, 5.0), a = (p * .95 + i * .5) * 6.283, b = i ? .916 : .665;
    const x = park.cx + Math.cos(a) * park.a * park.W / park.W, z = park.cz - .03 * park.W + Math.sin(a) * park.a * b;
    g.position.set(x, park.y, z); g.rotation.y = -a;
  });
}
function gardener(u) {             // ponta da tinta (os jardineiros pintam as elipses em ~6 s)
  const p = seg(u, .4, 5.0), a = p * 6.283 * .95;
  return V(park.cx + Math.cos(a) * park.a, park.y, park.cz - .03 * park.W + Math.sin(a) * park.a * .665);
}
function place(sh) {
  const p = sh.pitch * Math.PI / 180, y = sh.yaw * Math.PI / 180;
  camera.position.set(sh.tgt.x + sh.dist * Math.cos(p) * Math.sin(y), sh.tgt.y + sh.dist * Math.sin(p), sh.tgt.z + sh.dist * Math.cos(p) * Math.cos(y));
  camera.up.set(0, 1, 0); camera.lookAt(sh.tgt); camera.fov = sh.fov; camera.near = sh.near || 1; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
}
const proj = v => { const q = v.clone().project(camera); return { x: (q.x + 1) / 2, y: (q.y + 1) / 2, z: q.z }; };

// —— atores (funções fechadas do tempo do mundo S, em segundos) ——
const R = Wd.mulberry(77);
const dust = Array.from({ length: 9 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(3, 12, 8), new THREE.MeshStandardMaterial({ color: '#e6c995', roughness: 1, transparent: true, opacity: .3, depthWrite: false })); scene.add(m); return m; });
const PEOPLE = Array.from({ length: act.n }, (_, i) => {
  const zone = i < 220 ? 'plaza' : (i < 300 ? 'pier' : (i < 360 ? 'park' : 'street'));
  return { zone, P: 260 + R() * 900, off: R() * 5000, a: R() * 6.283, b: R() * 6.283, r1: 8 + R() * 22, r2: 8 + R() * 22, sp: 1.2 + R() * .4, on: .35 + R() * .5 };
});
const dummy = new THREE.Object3D();
function updatePeople(S, h) {
  const el = sunElevDeg(h), busy = el > -2 ? .55 + .45 * Math.min(1, el / 25) : .12;      // à noite, quase ninguém na rua
  PEOPLE.forEach((q, i) => {
    const cyc = Math.floor((S + q.off) / q.P), f = ((S + q.off) / q.P) - cyc, rr = Wd.mulberry(i * 977 + cyc);
    const vis = rr() < busy * q.on * 1.6 && f < .85;
    let x, z;
    if (q.zone === 'plaza') { const a0 = q.a + rr() * 6.283, a1 = a0 + (rr() - .5) * 2.6; const r0 = 6 + rr() * 22, r1 = 6 + rr() * 22; const a = lerp(a0, a1, f), r = lerp(r0, r1, f); x = Math.cos(a) * r; z = Math.sin(a) * r; }
    else if (q.zone === 'pier') { x = lerp(P0.x0 + 1, P0.x1 - 1, rr()); z = lerp(P0.z0 + 2, P0.z1 - 4, (rr() + f * .3) % 1); }
    else if (q.zone === 'park') { const a = q.a + f * 1.5 + rr() * 6.283; x = park.cx + Math.cos(a) * park.W * .46; z = park.cz + Math.sin(a) * park.W * .46; }
    else { x = (rr() - .5) * 320; z = 108.5 + (rr() - .5) * 4; }
    const y = q.zone === 'pier' ? 2.75 : (q.zone === 'street' ? 2.05 : heightAt(x, z) + .66);
    dummy.position.set(x, vis ? y : -50, z); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1); dummy.updateMatrix();
    act.people.setMatrixAt(i, dummy.matrix);
  });
  act.people.instanceMatrix.needsUpdate = true;
}
// carros: laços fechados pelas ruas (orla, leste-oeste, transversais)
const LOOPS = [
  { kind: 'x', z: 96.5, x0: -420, x1: 420, dir: 1 }, { kind: 'x', z: 99.5, x0: -420, x1: 420, dir: -1 },
  { kind: 'x', z: -58.5, x0: -400, x1: 600, dir: 1 }, { kind: 'x', z: -61.5, x0: -400, x1: 600, dir: -1 },
  { kind: 'z', x: -27.5 - 1.5, z0: -150, z1: 95, dir: 1 }, { kind: 'z', x: 27.5 + 1.5, z0: -150, z1: 95, dir: -1 },
];
const CARS = Array.from({ length: 80 }, (_, i) => ({ L: LOOPS[i % LOOPS.length], off: R(), v: 11 + R() * 4 }));
function carPos(c, S) {
  const L = c.L, len = L.kind === 'x' ? L.x1 - L.x0 : L.z1 - L.z0, s = ((c.off * len + c.v * S * L.dir) % len + len) % len;
  return L.kind === 'x' ? V(L.x0 + s, 0, L.z) : V(L.x, 0, L.z0 + s);
}
function updateCars(S, h) {
  const el = sunElevDeg(h), dens = el > -3 ? 1 : .45;
  CARS.forEach((c, i) => {
    const p = carPos(c, S), on = (i * .618) % 1 < dens;
    dummy.position.set(p.x, on ? heightAt(p.x, p.z) + .05 : -50, p.z);
    dummy.rotation.set(0, c.L.kind === 'x' ? (c.L.dir > 0 ? Math.PI / 2 : -Math.PI / 2) : (c.L.dir > 0 ? 0 : Math.PI), 0); dummy.updateMatrix();
    act.cars.setMatrixAt(i, dummy.matrix);
  });
  act.cars.instanceMatrix.needsUpdate = true;
}
// rastros de luz de longa exposição (cena 7): faróis brancos / lanternas vermelhas ao longo da orla
const TR = { n: 0 };
const trailGeo = new THREE.BufferGeometry(); const TRMAX = 80 * 70 * 6;
trailGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(TRMAX * 3), 3));
trailGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(TRMAX * 3), 3));
const trails = new THREE.Mesh(trailGeo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
trails.frustumCulled = false; scene.add(trails);
function updateTrails(S, amt) {
  const P = trailGeo.attributes.position.array, C = trailGeo.attributes.color.array; let k = 0;
  if (amt > 0) CARS.forEach((c, i) => {
    if (c.L.kind !== 'x' || (i * .618) % 1 >= .45) return;
    const head = c.L.dir > 0 ? [1.6, 1.25, .7] : [2.2, .2, .12];
    const len = 90, N = 30, wdt = .45;
    for (let j = 0; j < N; j++) {
      const a = carPos(c, S - len * j / N), b = carPos(c, S - len * (j + 1) / N);
      if (Math.abs(a.x - b.x) > 50 || Math.abs(a.z - b.z) > 50) continue;
      const y = heightAt(a.x, a.z) + .9, f = (1 - j / N) * amt;
      const quad = [[a.x, y, a.z - wdt], [b.x, y, b.z - wdt], [b.x, y, b.z + wdt], [a.x, y, a.z - wdt], [b.x, y, b.z + wdt], [a.x, y, a.z + wdt]];
      for (const q of quad) { if (k >= TRMAX) break; P.set(q, k * 3); C.set(head.map(v => v * f), k * 3); k++; }
    }
  });
  TR.n = k; trailGeo.setDrawRange(0, k); trailGeo.attributes.position.needsUpdate = trailGeo.attributes.color.needsUpdate = true;
}
const tideAt = h => -1.5 * Math.cos(2 * Math.PI * (h - 31.5) / 25.74);   // preamar a cada 25,7 h (dia lunar / 2); fase e altura ilustrativas

// —— um quadro ——
let last = null;
function frame(t, ov = null) {
  t = Math.max(0, Math.min(T.duration - 1e-3, t));
  const s = ov ? SC[ov.sid] : sceneAt(t), u = ov ? ov.u : t - s.t0, uw = ov ? u : worldU(s, u);
  const h = ov ? ov.h : hourAt(s, uw), S = h * 3600;
  const sh = ov ? ov.sh : SHOT[s.id](u);
  place(sh);
  const st = sky.apply(h, { focus: sh.tgt, span: sh.span, azOff: sh.azOff, moonAz: sh.moonAz, fog: sh.fog, hemiMul: sh.hemiMul, sunMul: sh.sunMul });
  const night = st.night;
  Wd.U.night.value = night; Wd.U.lit.value = night * (h >= 36 && h < 41 ? .5 : (h >= 41 && h < 44 ? lerp(.5, .2, (h - 41) / 3) : (h >= 44 && h < 57 ? .2 : .32)));
  // geada: cresce na noite longa (horas desde o pôr do sol), some com o Sol
  const since = h >= 36 ? h - 36 : 0; const fr = Math.min(1, Math.max(0, (since - 2.5) / 5)); Wd.U.frost.value = st.e < 0 ? fr : Math.max(0, 1 - (st.e + 1) / 6) * fr;
  Wd.U.paint.value = s.id === 's04' ? seg(u, .4, 5.0) : (T.scenes.indexOf(s) > 3 ? 1 : 0);
  lamps.poolM.opacity = 0; lamps.pools.visible = false;   // poças de luz liam como bolhas (STYLE §9): removidas lamps.bulbs.visible = night > .2;
  harbor.water.position.y = tideAt(h);
  harbor.boats.forEach((b, i) => { const d = b.userData; b.position.set(d.x, tideAt(h) + .25 + Math.sin(S / 7 + d.phase) * .05, d.z); b.rotation.set(Math.sin(S / 9 + d.phase) * .02, d.rot, 0); });
  harbor.gauge.position.y = -1.4;
  clouds.visible = s.id === 's05' || s.id === 's02';
  clouds.position.set(-500 + (u * 85) + (s.id === 's02' ? 200 : 0), 300, -120 + u * 18);
  const tx = s.id === 's03' ? truckX(u) : -900; act.truck.position.set(tx, heightAt(tx, ZONES.roadN) + .1, ZONES.roadN - 2); act.truck.rotation.y = Math.PI / 2;
  dust.forEach((d, i) => { const k = i + 1, uu = Math.floor(u * 10) / 10; d.position.set(tx - 9 - k * 7 - Math.sin(k * 3.1 + uu) * 1.5, heightAt(tx, ZONES.roadN) + 1.5 + k * .55, ZONES.roadN - 2 + Math.sin(k * 1.7) * 2); d.scale.setScalar(1 + k * .45); d.material.opacity = .32 * (1 - k / (dust.length + 1)); d.visible = s.id === 's03'; });
  placeGardeners(s.id === 's04' ? u : -1);
  Wd.aimFields(fields, h, sh.azOff);
  fields.inner.intensity = night * 60;
  // a janela: a sala acende na noite; a pessoa vive em tempo real na cena 9
  hero.lamp.intensity = night > .3 ? 38 : 0; hero.shade.material.emissiveIntensity = night > .3 ? 1.2 : 0;
  posePerson(s.id === 's09' ? u : 0);
  updatePeople(S, h); updateCars(S, h);
  updateTrails(S, s.id === 's07' ? night * 1.1 : (s.id === 's09' && u < 2 ? night * .6 : 0));
  // faixa nítida: projeta o sujeito na tela a cada quadro; foco físico na distância dele
  const b = sh.band; let bp = proj(b.at), fd = camera.position.distanceTo(b.at);
  if (sh.bandFrom) { const p1 = proj(sh.bandFrom), p2 = proj(sh.bandTo), k = b.rack; bp = { x: 0, y: lerp(p1.y, p2.y, k) }; fd = lerp(camera.position.distanceTo(sh.bandFrom), camera.position.distanceTo(sh.bandTo), k); }
  Object.assign(post.tilt.p, { y: Math.min(.95, Math.max(.05, bp.y)), w: b.w, mix: b.mix, focus: fd, aper: fd * (sh.dist < 30 ? 9 : 34), amp: 28, maxCoc: 28 });
  post.grade.uniforms.expo.value = st.expo; post.grade.uniforms.night.value = night * .9;
  post.bloom.strength = s.id === 's09' && u > 3 ? .12 : .16 + night * .32;
  post.composer.render();
  last = { t, s, u, h, rate: CLOCK[s.id].rate(u), label: (LABEL[s.id] || CLOCK[s.id].rate)(u), sh };
  return last;
}
function posePerson(u) {
  // olha o relógio de pulso (≈81,3–84 s), bebe da caneca (≈86–88,6 s), volta a olhar pela janela; antecipação e acomodação
  const look = ss(seg(u, 1.8, 2.5)) * (1 - ss(seg(u, 4.4, 5.1)));
  const drink = ss(seg(u, 6.4, 7.0)) * (1 - ss(seg(u, 8.4, 9.1)));
  const ant = Math.sin(Math.PI * seg(u, 1.55, 1.8)) * .12 + Math.sin(Math.PI * seg(u, 6.15, 6.4)) * .1;
  hero.armR.rotation.set(-(look * 1.25 + drink * 1.05) + ant, 0, .1 + look * .25 - drink * .15);
  hero.fore.rotation.set(-(look * 1.5 + drink * 1.75), 0, 0);
  hero.head.rotation.set(look * .55 - drink * .2, lerp(.0, -.35, ss(seg(u, 9.4, 10.5))), 0);
  hero.person.position.y = Wd.heightAt(HX.x, HX.z) - .2 + 3.0 + Math.sin(u * 1.7) * .006;
}

// —— página ——
const hud = document.getElementById('ov'); hud.width = W; hud.height = H; const g = hud.getContext('2d');
const outro = await EseOutro.mount({ total: T.duration, config: cfg, voiceEnd: Math.max(...T.cues.map(c => c.speech_end)) });
let texts = [];
function render(t) {
  const f = frame(t);
  texts = drawHud(g, W, H, f, T, worldLabels(f));
  outro.render(t);
}
// rótulos pintados no mundo que carregam informação (projeção dos cantos → caixa na tela); só nas janelas em que o plano os enquadra
function worldLabels(f) {
  const out = [];
  const box = pts => { const q = pts.map(proj); const xs = q.map(p => p.x * W), ys = q.map(p => (1 - p.y) * H); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
  if (f.s.id === 's04' && f.u > 7.3) for (const L of park.labels) {
    const cx = park.cx - park.W / 2 + L.u * park.W, cz = park.cz - park.W / 2 + L.v * park.W, hx = L.hw * park.W, hz = L.hh * park.W;
    const [x0, y0, x1, y1] = box([V(cx - hx, park.y, cz - hz), V(cx + hx, park.y, cz - hz), V(cx - hx, park.y, cz + hz), V(cx + hx, park.y, cz + hz)]);
    out.push({ id: L.id, text: L.text, x0, y0, x1, y1 });
  }
  if (f.s.id === 's06' && f.u > 3.5) { const c = harbor.board.position; const [x0, y0, x1, y1] = box([V(c.x, c.y - 1.6, c.z - 3.2), V(c.x, c.y + 1.6, c.z + 3.2), V(c.x, c.y - 1.6, c.z + 3.2), V(c.x, c.y + 1.6, c.z - 3.2)]); out.push({ id: harbor.boardLabel.id, text: harbor.boardLabel.text, x0, y0, x1, y1 }); }
  if ((f.s.id === 's01' && f.u < 4.2) || (f.s.id === 's10' && f.u > 9)) { const y = plaza.y, r = ZONES.plaza.r; const [x0, y0, x1, y1] = box([V(-.32 * r, y, .1 * r), V(.32 * r, y, .1 * r), V(-.32 * r, y, .3 * r), V(.32 * r, y, .3 * r)]); out.push({ id: 'praca-48', text: '48 HORAS', x0, y0, x1, y1 }); }
  return out;
}
// eventos sonoros (exportados para o make_audio): cortes, relés de velocidade, horas, pôr/nascer do Sol, preamar, tinta, caminhão, rajadas, janela
function makeEvents() {
  const ev = [];
  for (const s of T.scenes) {
    ev.push({ t: s.t0, type: 'cut', scene: s.id, rate: CLOCK[s.id].rate(0) });
    let prevH = hourAt(s, 0), prevQ = -1;
    for (let u = 0; u < s.t1 - s.t0; u += 1 / 30) {
      const t = s.t0 + u, uw = worldU(s, u), h = hourAt(s, uw);
      if (uw !== prevQ && CLOCK[s.id].rate(u) >= 6) { ev.push({ t, type: 'step', scene: s.id }); prevQ = uw; }
      if (Math.floor(h) !== Math.floor(prevH)) ev.push({ t, type: 'hour', scene: s.id, h: Math.floor(h) });
      for (const [hh, type] of [[36, 'sunset'], [60, 'sunrise'], [12, 'sunrise']]) if (prevH < hh && h >= hh) ev.push({ t, type, scene: s.id });
      prevH = h;
    }
  }
  const at = (id, u) => SC[id].t0 + u;
  ev.push({ t: at('s01', 2.6), type: 'speedup', from: 1, to: 600 });
  ev.push({ t: at('s03', 6.0), type: 'rack' }, { t: at('s03', 2.0), type: 'truck' });
  ev.push({ t: at('s04', .4), type: 'paint-start' }, { t: at('s04', 5.0), type: 'paint-end' }, { t: at('s04', 4.0), type: 'rise' });
  for (const u of [1.2, 4.0, 6.8, 9.5]) ev.push({ t: at('s05', u), type: 'gust' });
  ev.push({ t: at('s06', 9.9), type: 'tide-bell' });
  ev.push({ t: at('s08', 8.8), type: 'tape-stop' });
  ev.push({ t: at('s09', 1.4), type: 'drop' }, { t: at('s09', 3.4), type: 'realtime' }, { t: at('s09', 2.2), type: 'watch' }, { t: at('s09', 6.9), type: 'mug' }, { t: at('s09', 8.9), type: 'mug-down' });
  ev.push({ t: at('s10', 0), type: 'birds' });
  return ev.sort((a, b) => a.t - b.t);
}
window.DUR = T.duration;
window.EV = [...makeEvents(), ...outro.events()].sort((a, b) => a.t - b.t);
window.OUTRO_LAYOUT = outro.layout();
window.render = render;
window.TEXTS = t => { render(t); return t >= T.outro.t0 ? outro.texts(t) : [...texts, ...outro.texts(t)]; };
window.DBG = { scene, camera, post, frame, THREE, hero };
// —— thumbnail (?thumb): recomposição do plano-sistema da cena 2 (cidade inteira, praça do relógio, Sol de fim de tarde),
// com a mesma cidade, a mesma lente e o mesmo céu do filme; texto e logo oficiais desenhados por cima ——
if (QS.has('thumb')) {
  const logo = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = '/assets/branding/logo-ese.png'; });
  window.renderThumb = async () => {
    const sh = { tgt: V(-4, 0, 14), yaw: 30, pitch: 50, dist: 420, fov: 27, band: { at: V(0, plaza.y, 0), w: .07, mix: .62 }, azOff: 28, span: 300 };
    frame(SC.s03.t0 + 4, { sid: 's03', u: 4, h: 29.2, sh });
    const M = { w: W, h: H }; g.clearRect(0, 0, W, H);
    // título na linguagem das placas do lugar (mesma placa das legendas), "E SE" em destaque
    const title = (await (await fetch('episode.json')).json()).title;
    const rest = title.replace(/^E se\s*/i, '').toUpperCase();
    const x = 64, y = 280, w = W - 128;
    g.font = '600 150px "Barlow Condensed"'; const l1 = 'E SE';
    g.font = '600 112px "Barlow Condensed"';
    // quebra equilibrada em duas linhas (menor largura máxima), sem reescrever o título
    const words = rest.split(' '); let lines = [rest];
    if (g.measureText(rest).width > w - 80) { let best = 1e9; for (let i = 1; i < words.length; i++) { const L = [words.slice(0, i).join(' '), words.slice(i).join(' ')], m = Math.max(...L.map(x => g.measureText(x).width)); if (m < best) { best = m; lines = L; } } }
    const h = 40 + 150 + lines.length * 118 + 40;
    g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 30; g.shadowOffsetY = 8; g.fillStyle = '#1c4f9e';
    const rr = (X, Y, Wd, Hd, r) => { g.beginPath(); g.moveTo(X + r, Y); g.arcTo(X + Wd, Y, X + Wd, Y + Hd, r); g.arcTo(X + Wd, Y + Hd, X, Y + Hd, r); g.arcTo(X, Y + Hd, X, Y, r); g.arcTo(X, Y, X + Wd, Y, r); g.closePath(); };
    rr(x, y, w, h, 30); g.fill(); g.shadowColor = 'transparent';
    g.strokeStyle = '#fff'; g.lineWidth = 7; rr(x + 14, y + 14, w - 28, h - 28, 20); g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.fillStyle = '#ffd23a'; g.font = '600 150px "Barlow Condensed"'; g.fillText(l1, W / 2, y + 40 + 128);
    g.fillStyle = '#fff'; g.font = '600 112px "Barlow Condensed"';
    lines.forEach((ln, i) => g.fillText(ln, W / 2, y + 40 + 150 + 98 + i * 118));
    const lw = Math.round(W * .15), mg = Math.round(W * .05);
    g.drawImage(logo, W - mg - lw, H - mg - lw, lw, lw);
    window.THUMB = { text: l1 + ' ' + rest, words: [l1, ...lines], title: { x, y, w, h }, logo: { x: W - mg - lw, y: H - mg - lw, w: lw, h: lw }, moment: 'cena 2: cidade inteira com a praça do relógio de 48 h, fim de tarde (29:12)' };
    return window.THUMB;
  };
  window.READY = true;
} else {
  render(0);
  window.READY = true;
}

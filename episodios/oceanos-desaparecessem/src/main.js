// E SE...? — E se todos os oceanos da Terra sumissem? Exploded Teardown: a Terra como peça de três camadas.
// Tudo é função do tempo: render(t) calcula estado, câmera, luzes e marcas sem depender do quadro anterior.
import * as THREE from 'three';
import { makePost } from '/core/three/post.js';
import { track, clamp, seg, ss, eio, eo, ei, lerp } from '/core/lib.js';
import { EseOutro } from '/core/branding/ese-outro/ese-outro.js';
import { buildWorld, unitLL, EX, R_KM, U } from './world.js';
import { Marks, SAFE } from './marks.js';

const W = 1080, H = 1920, D2R = Math.PI / 180;
const T = await (await fetch('timeline.json')).json(), cfg = await (await fetch('outro.json')).json();
await Promise.all([document.fonts.load('500 30px "Inter"'), document.fonts.load('400 20px "JetBrains Mono"'), document.fonts.load('500 26px "JetBrains Mono"'), document.fonts.load('500 42px "Inter"')]);
await document.fonts.ready;

const renderer = new THREE.WebGLRenderer({ canvas: document.querySelector('#gl'), antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = .95;
window.__renderer = renderer;
const camera = new THREE.PerspectiveCamera(26, W / H, .05, 90);
const wd = await buildWorld();
const { scene, crust, water, cloud, key, rim, shadow, heightAt } = wd;
const post = makePost(renderer, scene, camera, W, H, { ssaa: 1.5, ao: true, aoRadius: .5, aoThickness: 1.5, aoScale: 1.6, aoAmt: .55 });
post.bloom.strength = .32; post.bloom.radius = .55; post.bloom.threshold = 1.5; post.dof.maxCoc = 14;
post.vig.uniforms.amt.value = .3; post.vig.uniforms.contrast.value = .05; post.vig.uniforms.sat.value = 1.04;
const marks = new Marks(document.querySelector('#ov'), camera, W, H);
const outro = await EseOutro.mount({ total: T.duration, config: cfg, voiceEnd: Math.max(...T.cues.map(c => c.speech_end)) });

// ---------------------------------------------------------------- tempo
const S = T.scenes.map(s => s.t0), SE = T.scenes.map(s => s.t1), SY = T.sync || {};
const Y_WATER = 2.45, Y_CLOUD = 4.9;
const at = (i, o) => S[i] + o;
const syn = (name, i, fallback) => SY[name] ?? at(i, fallback);

// ---------------------------------------------------------------- estados (funções puras de t)
// a casca de nuvens sai primeiro, a de água 0,17 s depois (cada uma leva 1,9 s: começo suave, meio rápido, assentamento longo)
const LIFT = { cloud: 1.45, water: 1.62, dur: 1.9 };
const LAND = at(5, 6.0), WX = syn('azul', 6, 3.4) - .95;        // nuvens pousam no quase-silêncio antes da fala 7; a água sai na palavra "azul"
function yWater(t) { return Y_WATER * eio(seg(t, LIFT.water, LIFT.water + LIFT.dur)) + 16 * ei(seg(t, WX, WX + 1.5)); }
function yCloud(t) {
  const down = eio(seg(t, LAND, LAND + 1.0)), up = eio(seg(t, LIFT.cloud, LIFT.cloud + LIFT.dur));
  let y = Y_CLOUD * up * (1 - down);
  const u = t - (LAND + 1.0);
  if (u > 0 && u < .9) y += -.014 * Math.exp(-7 * u) * Math.sin(u * 2 * Math.PI * 4.2);   // resposta mecânica do pouso (sem borracha)
  return y;
}
const faceLon = track([[0, [-34]], [S[1], [-37]], [at(1, 4), [-46]], [S[2], [-50]], [S[3], [-52]], [S[4], [-62]], [S[5], [-72]], [S[6], [-80]], [S[7], [-90]], [64, [-104.5]]]);
// vazamento: nenhuma tomada pode mostrar o leste da Ásia; verificado em MAPCHECK
// chaves: [t, olho, alvo, deslocamento X (px), deslocamento Y (px)]; deslocamentos movem a imagem no quadro sem mover o objeto
const camKeys = [
  [0, [1.4, .55, 10.2], [0, 0, 0], 0, 200],
  [1.5, [.5, .95, 11.4], [0, .3, 0], 0, 200],
  [3.7, [-2.4, 2.8, 23.5], [0, 2.46, 0], 110, 280],
  [S[1], [-3.0, 3.2, 24.0], [0, 2.46, 0], 130, 280],
  [at(1, 1.6), [1.2, 2.2, 8.5], [0, 1.0, 0.4], 40, 200],
  [at(1, 3.0), [-.9, 1.25, 4.2], [-.05, .5, 1.0], 0, 150],
  [at(1, 5.4), [.8, 1.0, 3.5], [0, .45, 1.0], 0, 150],
  [S[2] - .1, [1.4, .95, 3.4], [.1, .4, 1.0], 0, 150],
  [at(2, 1.0), [-.2, 2.8, 9.8], [0, 2.45, 0], 0, 200],
  [at(2, 5.4), [-.1, 2.7, 5.9], [0, 2.44, 0], 0, 200],
  [S[3] + .3, [3.8, 5.9, 6.4], [0, 4.7, 0], 0, 170],
  [at(3, 7.4), [2.6, 6.3, 5.4], [0, 4.7, 0], 0, 170],
  [S[4], [4.5, 4.6, 11.8], [0, 1.45, 0], 100, 170],
  [at(4, 7.4), [6.0, 3.4, 10.8], [0, 1.45, 0], 120, 170],
  [S[5], [3.9, 3.6, 10.8], [0, 2.3, 0], 60, 20],
  [at(5, 4.4), [3.0, 3.2, 10.0], [0, 2.3, 0], 60, 20],
  [LAND - .3, [4.0, 3.0, 15.0], [0, 2.6, 0], 60, 200],
  [LAND + .8, [1.0, 1.2, 15.5], [0, 1.4, 0], 0, 250],
  [S[6] + 2.2, [.6, 1.4, 14.5], [0, 1.3, 0], 0, 230],
  [WX + 1.7, [.5, 1.3, 14.0], [0, 1.2, 0], 0, 230],
  [S[6] + 5.9, [.3, .9, 13.0], [0, 0, 0], 0, 220],
  [S[7], [.2, .7, 12.5], [0, 0, 0], 0, 220],
  [S[7] + 1.2, [.5, .8, 19.0], [0, 0, 0], 0, 640],
  [S[7] + 3.4, [-.1, .85, 17.2], [0, 0, 0], 0, 650],
  [64, [-.4, .9, 14.8], [0, 0, 0], 0, 640],
].sort((a, b) => a[0] - b[0]);
const camTrack = track(camKeys.map(k => [k[0], [...k[1], ...k[2], k[3], k[4]]]));

const rotY = L => (-90 - L) * D2R;
function worldPoint(group, lon, lat, r) { const v = unitLL(lon, lat, r); return group.localToWorld(v); }
function worldNormal(group, lon, lat) { return unitLL(lon, lat, 1).applyQuaternion(group.quaternion).normalize(); }
const crustPt = (lon, lat, extra = 0) => ({ pos: worldPoint(crust, lon, lat, 1 + EX * heightAt(lon, lat) / R_KM + extra), nrm: worldNormal(crust, lon, lat) });
const shellPt = (g, lon, lat, r) => ({ pos: worldPoint(g, lon, lat, r), nrm: worldNormal(g, lon, lat) });

// posição das camadas
function applyState(t) {
  const L = faceLon(t)[0], a = rotY(L);
  crust.rotation.y = a; crust.position.y = 0;
  water.rotation.y = a; water.position.y = yWater(t);
  cloud.rotation.y = a + t * .02; cloud.position.y = yCloud(t);
  water.visible = yWater(t) < 14.5;
  // estados visuais
  U.time.value = t;
  U.front.value = lerp(-.3, 1.3, clamp(seg(t, syn('colapso', 2, 2.4) - .2, at(2, 5.2))));
  U.dead.value = ss(seg(t, syn('colapso', 2, 2.4) + .2, syn('colapso', 2, 2.4) + 3.2));
  const e0 = syn('evap', 0, 4.3);
  U.fog.value = ss(seg(t, e0 - .5, e0 + .3)) * (1 - ss(seg(t, e0 + 1.1, e0 + 1.9)));
  U.thin.value = .85 * ss(seg(t, syn('nuvens', 3, 2.2) - .2, at(3, 6.8)));
  U.dry.value = .85 * ss(seg(t, at(3, 4.4), at(4, 4.8)));
  U.heat.value = ss(seg(t, syn('calor', 4, .8), at(4, 4.8))) * .95 * (1 - .7 * ss(seg(t, S[5], at(6, 3))));
  return L;
}

// ---------------------------------------------------------------- câmera e luzes
function applyCamera(t) {
  const k = camTrack(Math.min(t, 63.999));
  camera.position.set(k[0], k[1], k[2]);
  camera.up.set(0, 1, 0); camera.lookAt(k[3], k[4], k[5]);
  const shift = k[6];
  camera.setViewOffset(W, H, shift, k[7], W, H);
  camera.updateMatrixWorld(true);
  // luzes presas à câmera (relação fixa): chave quente em cima à frente, recorte frio atrás
  const tgt = new THREE.Vector3(k[3], k[4], k[5]), eye = camera.position.clone(), f = tgt.clone().sub(eye).normalize();
  const r = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize(), u = new THREE.Vector3().crossVectors(r, f).normalize();
  const dist = eye.distanceTo(tgt);
  key.position.copy(tgt).addScaledVector(f, -12).addScaledVector(r, -7).addScaledVector(u, 8); key.target.position.copy(tgt);
  rim.position.copy(tgt).addScaledVector(f, 10).addScaledVector(r, 8).addScaledVector(u, 3); rim.target.position.copy(tgt);
  U.light.value.copy(key.position).sub(tgt).normalize();
  post.dof.focus = dist; post.dof.aper = 3.2;
  // sombra de contato: piso invisível sob a pilha; some quando a câmera está abaixo dele
  shadow.material.opacity = ss(clamp((eye.y + 1.0) / 2.5));
  shadow.visible = eye.y > -1.4;
  return { eye, tgt, dist };
}

// ---------------------------------------------------------------- marcas (conteúdo por cena)
const LX = 612, LABELS = [], DIMS = [], EVENTS = [];
const dur = (name, spec) => ((name + (spec || '')).length / 15 + 2.7);
const SCENE_OF = t => Math.max(0, S.findIndex((x, i) => t >= x && (i === S.length - 1 || t < S[i + 1])));
function addLabel(o) { const sc = SCENE_OF(o.t0), end = sc === S.length - 1 ? 60.6 : SE[sc] - .25; o.t1 = Math.min(o.t1 ?? (o.t0 + dur(o.name, o.spec)), end); LABELS.push(o); EVENTS.push({ t: o.t0, type: 'tick', id: o.id }); }

// cena 1 — a camada de água e a diferença entre sumir e evaporar
addLabel({ id: 'l-water', t0: at(0, 3.55), idx: '01', name: 'Camada de água', spec: '1 335 000 000 km³', anchor: () => shellPt(water, -42, 14, 1.0006), dy: -60 });
addLabel({ id: 'l-evap', t0: syn('evap', 0, 4.3) + .1, idx: '02', name: 'Evaporar não é sumir', spec: '', anchor: () => shellPt(cloud, -30, 55, 1.03), dy: 40 });
// cena 2 — o fundo exposto
addLabel({ id: 'l-plain', t0: syn('planicies', 1, 2.1) - .3, idx: '03', name: 'Planície abissal', spec: '', anchor: () => crustPt(-58, 28), dy: -90 });
addLabel({ id: 'l-ridge', t0: at(1, 3.0), idx: '04', name: 'Dorsal oceânica', spec: '≈ 65 000 km', anchor: () => crustPt(-37, 30), dy: -150 });
addLabel({ id: 'l-trench', t0: at(1, 3.4), idx: '05', name: 'Fossa', spec: 'mais funda ≈ 10 935 m', anchor: () => crustPt(-67, 19.5), dy: 70 });
addLabel({ id: 'l-sea', t0: at(1, 3.2), idx: '06', name: 'Nível do mar', spec: 'média 3 682 m', anchor: () => shellPt(crust, -78, 0, 1.0006), dy: 80 });
// cena 3 — a vida marinha
addLabel({ id: 'l-life', t0: at(2, 0.8), idx: '07', name: 'Vida marinha', spec: 'plâncton · ilustração', anchor: () => shellPt(water, -45, 46, 1.003), dy: -60 });
// cena 4 — o ciclo da água
addLabel({ id: 'l-cycle', t0: at(3, 1.6), idx: '08', name: 'Evaporação oceânica', spec: '86 % da global · NASA', anchor: () => shellPt(cloud, -40, 20, 1.03), dy: -70 });
// cena 5 — o calor
addLabel({ id: 'l-curr', t0: at(4, 0.8), idx: '09', name: 'Correntes oceânicas', spec: 'calor dos trópicos aos polos', anchor: () => shellPt(water, -55, 38, 1.0006), dy: -90 });
addLabel({ id: 'l-contrast', t0: at(4, 3.0), idx: '10', name: 'Contraste térmico', spec: 'esquema', anchor: () => crustPt(-60, 5), dy: 90 });
// cena 6 — a humanidade
addLabel({ id: 'l-trade', t0: at(5, 1.1), idx: '11', name: 'Comércio mundial', spec: '+80 % por mar · UNCTAD', anchor: () => shellPt(water, -42, 32, 1.0006), dy: -80 });
// cena 7 — a Terra continua
addLabel({ id: 'l-mass', t0: at(6, 1.5), idx: '12', name: 'Massa dos oceanos', spec: '≈ 0,02 % da Terra · cálculo', anchor: () => crustPt(-92, 24, 0), dy: -90 });

// cotas
function seaLevelRing(t, t0, t1) {
  const k = ss(seg(t, t0, t0 + .8)) * (1 - ss(seg(t, t1 - .4, t1))); if (k <= 0) return;
  const pts = []; for (let lon = -140; lon <= 60; lon += 2) pts.push(shellPt(crust, lon, 0, 1.0006));
  marks.surfaceLine(pts, { color: 'rgba(13,14,16,.55)', width: 6.5, alpha: k, dash: [14, 8] });
  marks.surfaceLine(pts, { color: '#ff6b3d', width: 3.2, alpha: k, dash: [14, 8] });
}
let TEXTS_EXTRA = [];

// ---------------------------------------------------------------- eventos para o áudio
function pushEv(o) { EVENTS.push(o); }
pushEv({ t: LIFT.cloud, type: 'lift', layer: 'cloud', dur: 1.9 }); pushEv({ t: LIFT.water, type: 'lift', layer: 'water', dur: 1.9 });
pushEv({ t: at(1, 0.15), type: 'dive', dur: 1.7 });
for (let i = 0; i < 8; i++) pushEv({ t: syn('colapso', 2, 2.4) - .2 + i * .33, type: 'life-off', n: i });
pushEv({ t: at(2, 5.6), type: 'rise', dur: 2.4 });
pushEv({ t: syn('evap', 0, 4.3) - .3, type: 'steam', dur: 1.6 });
pushEv({ t: syn('nuvens', 3, 2.2) - .2, type: 'thin', dur: 4.2 });
pushEv({ t: syn('calor', 4, .8), type: 'heat', dur: 3.8 });
pushEv({ t: at(5, .8), type: 'route-start', dur: 1.2 });
pushEv({ t: at(5, 4.3), type: 'route-stop' });
pushEv({ t: WX, type: 'exit', layer: 'water', dur: 1.6 });
pushEv({ t: LAND - .45, type: 'pullback', dur: 1.5 });
pushEv({ t: LAND + 1.0, type: 'land', layer: 'cloud' });
pushEv({ t: at(7, .45), type: 'pen', id: 'd-diam' });
pushEv({ t: at(1, 1.8), type: 'pen', id: 'ring' });
EVENTS.push(...outro.events());
window.DUR = T.duration; window.EV = EVENTS.sort((a, b) => a.t - b.t); window.OUTRO_LAYOUT = outro.layout(); window.OUTRO_INFO = outro.info();

// ---------------------------------------------------------------- rotas e correntes (linhas sobre a casca de água)
const ROUTES = [[[-74, 40], [-8, 50]], [[-74, 40], [-43, -23]], [[-43, -23], [18, -34]], [[-5, 36], [-43, -23]], [[-80, 9], [-74, 40]], [[-8, 50], [18, -34]]];
function gc(a, b, n = 60) { const u = unitLL(a[0], a[1]), v = unitLL(b[0], b[1]); const om = Math.acos(clamp(u.dot(v), -1, 1)); const out = [];
  for (let i = 0; i <= n; i++) { const s = i / n, p = u.clone().multiplyScalar(Math.sin((1 - s) * om)).add(v.clone().multiplyScalar(Math.sin(s * om))).divideScalar(Math.sin(om)); out.push(p); } return out; }
const ROUTE_PTS = ROUTES.map(r => gc(r[0], r[1]));
const STREAM = [[-80, 25], [-77, 30], [-72, 36], [-62, 41], [-48, 46], [-32, 52], [-18, 58], [-8, 63]];
function pathPts(list, n = 40) { const out = []; for (let i = 0; i < list.length - 1; i++) out.push(...gc(list[i], list[i + 1], n).slice(i ? 1 : 0)); return out; }
const STREAM_PTS = pathPts(STREAM, 14);
const asSurf = (g, vs, r) => vs.map(v => { const p = v.clone().multiplyScalar(r); return { pos: g.localToWorld(p), nrm: v.clone().applyQuaternion(g.quaternion).normalize() }; });

function drawRoutes(t) {
  const t0 = at(5, .8), t1 = at(5, 6.1), on = ss(seg(t, t0, t0 + .8)) * (1 - ss(seg(t, t1 - .5, t1))); if (on <= 0) return;
  const stop = at(5, 4.3), moving = t < stop, alive = moving ? 1 : 1 - ss(seg(t, stop, stop + 1.5)) * .72;
  ROUTE_PTS.forEach((r, i) => {
    const surf = asSurf(water, r, 1.004);
    marks.surfaceLine(surf, { color: '#f1efe9', width: 2.2, alpha: on * (.42 + .38 * alive), dash: moving ? [10, 8] : [3, 16], phase: moving ? (t - t0) * 38 : (stop - t0) * 38, grow: ss(seg(t, t0 + i * .1, t0 + .9 + i * .1)) });
    const g = marks.g, n = 3;
    for (let k = 0; k < n; k++) { const s = ((moving ? (t - t0) : (stop - t0)) * .11 + k / n + i * .19) % 1, j = Math.floor(s * (surf.length - 1)), p = surf[j]; if (!p) continue; const vis = marks.facing(p.pos, p.nrm); if (vis < .5) continue;
      const [x, y] = marks.proj(p.pos); g.save(); g.globalAlpha = on * vis * (moving ? 1 : .5); g.fillStyle = moving ? '#ffffff' : 'rgba(241,239,233,.55)'; g.beginPath(); g.arc(x, y, moving ? 5 : 4, 0, 7); g.fill(); g.restore(); }
  });
}
function drawStream(t) {
  const t0 = at(4, .8), t1 = at(4, 6.9), on = ss(seg(t, t0, t0 + .8)) * (1 - ss(seg(t, t1 - 1.0, t1))); if (on <= 0) return;
  marks.surfaceLine(asSurf(water, STREAM_PTS, 1.004), { color: '#ffd9a0', width: 3, alpha: on, dash: [16, 10], phase: (t - t0) * 60, grow: ss(seg(t, t0, t0 + 1.4)) });
}

// ---------------------------------------------------------------- render(t)
let SUBS = [];
function render(t) {
  t = clamp(t, 0, T.duration - 1 / 300);
  const L = applyState(t); crust.updateMatrixWorld(true); water.updateMatrixWorld(true); cloud.updateMatrixWorld(true);
  const cam = applyCamera(t);
  post.composer.render();
  // marcas
  marks.begin();
  marks.scrim();
  const tagT0 = at(1, .8), tagT1 = at(6, 6.0);
  marks.tag(t, { t0: tagT0, t1: tagT1, id: 'model-tag', text: 'MODELO ESQUEMÁTICO · RELEVO ×40', x: SAFE.x0 + 12, y: 300 });
  seaLevelRing(t, at(1, 1.8), at(1, 7.1));
  drawStream(t); drawRoutes(t);
  for (const l of LABELS) if (t > l.t0 - .05 && t < l.t1 + .1) marks.label(t, l);
  // cotas: profundidade média (limite da crosta), diâmetro (fim)
  { const kk = at(7, .4); const R = 1.03, y = 0; const A = new THREE.Vector3(-R, y, 0.9), B = new THREE.Vector3(R, y, 0.9);
    marks.dimension(t, { t0: kk, t1: kk + 4.3, id: 'd-diam', A, B, text: '12 742 km', sub: 'diâmetro da Terra', flip: true,
      ext: [[new THREE.Vector3(-R, y, 0.9), new THREE.Vector3(-R, y + 0.55, 0.9)], [new THREE.Vector3(R, y, 0.9), new THREE.Vector3(R, y + 0.55, 0.9)]] }); }
  SUBS = marks.subtitle(t, T.cues.filter(c => c.display === 'subtitle'), outro.plan.t0 + .3);
  outro.render(t);
  window.__last = { t, L, cam };
}
window.render = render; window.__post = post;
window.TEXTS = t => { render(t); return [...marks.texts, ...outro.texts(t)]; };
window.SUBTITLE_METRICS = (() => { const out = []; for (const c of T.cues.filter(c => c.display === 'subtitle')) { const m = marks.subtitle(c.t0 + .5, [c]); marks.begin(); out.push(...m); } return out; })();
window.OUTRO_INFO = outro.info();
// verificação de mapa: centro de longitude e extensão visível por quadro (nunca o leste da Ásia; sem fronteiras)
window.MAPCHECK = () => {
  const rows = []; for (let t = 0; t < T.duration; t += .25) { const L = faceLon(t)[0]; const k = camTrack(Math.min(t, 63.99)); const az = Math.atan2(k[0] - k[3], k[2] - k[5]) / D2R; rows.push({ t, viewLon: L + az }); }
  return { min: Math.min(...rows.map(r => r.viewLon)), max: Math.max(...rows.map(r => r.viewLon)), rows };
};
window.SCIENCE = { representation: 'modelo esquemático ×40', ocean_removed: true, evaporation_contrasted: true, not_instant_extinction: true, no_borders: true };
window.READY = false;
render(0);
window.READY = true;

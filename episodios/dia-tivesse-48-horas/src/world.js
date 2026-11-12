// A cidade-miniatura do episódio: costa inventada (sem marcos reais), praça do relógio de 48 h, porto com régua de maré,
// parque com elipses pintadas, campos de girassóis, orla de deserto atrás do morro e a casa da janela acesa.
// Tudo procedural e determinístico (semente fixa). Unidades em metros; x = leste, z = sul, y = cima.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { sunDirAt } from './sky.js';

export const U = { night: { value: 0 }, lit: { value: 0 }, frost: { value: 0 }, paint: { value: 0 }, wet: { value: 0 } };
export function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const R = mulberry(4848);
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// —— relevo ——
export const SHORE = 112;                      // muro da orla
export function heightAt(x, z) {
  let y = .6;
  y += 22 * Math.exp(-((z + 235) ** 2) / (2 * 42 ** 2)) * (1 - .25 * Math.cos(x / 90));        // morro ao norte
  if (z < -275) y += 1.6 * Math.sin(x / 23 + Math.sin(z / 31)) * Math.sin(z / 17) * smooth(-275, -320, z);   // dunas
  if (z > SHORE) y = Math.min(y, 1.9 - (z - SHORE) * .085);                                     // praia em rampa até o mar
  return y;
}
export const ZONES = {
  plaza: { x: 0, z: 0, r: 32 },
  park: { x0: -300, x1: -176, z0: -70, z1: 70 },
  fields: { x0: 178, x1: 340, z0: -95, z1: 95 },
  pier: { x0: 26, x1: 38, z0: 104, z1: 216 },
  hero: { x: -34, z: 86 },
  roadN: -332,
};

function terrainMaterial() {
  const m = new THREE.MeshStandardMaterial({ roughness: .92, metalness: 0, vertexColors: false });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uNight: U.night, uFrost: U.frost, uWet: U.wet });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvW = (modelMatrix * vec4(transformed, 1.)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vW; uniform float uNight, uFrost, uWet;
      float hh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
        return mix(mix(hh(i), hh(i+vec2(1,0)), f.x), mix(hh(i+vec2(0,1)), hh(i+vec2(1,1)), f.x), f.y); }
      float fbm(vec2 p){ return .5*vn(p) + .25*vn(p*2.1) + .125*vn(p*4.3) + .0625*vn(p*8.7); }`)
      .replace('vec4 diffuseColor = vec4( diffuse, opacity );', `
      vec2 p = vW.xz; float n = fbm(p * .05), n2 = fbm(p * .9);
      vec3 grass = mix(vec3(.25,.52,.13), vec3(.42,.62,.18), n) * (.85 + .3*n2);
      vec3 sand = mix(vec3(.86,.70,.45), vec3(.93,.80,.56), n) * (.92 + .12*n2);
      vec3 soil = mix(vec3(.42,.29,.17), vec3(.52,.37,.22), n2);
      vec3 pave = mix(vec3(.80,.75,.66), vec3(.88,.84,.76), n2);
      vec3 col = grass;
      float town = (1. - smoothstep(150., 175., abs(p.x))) * (1. - smoothstep(-160., -185., -p.y)) ;
      town *= 1. - smoothstep(-155., -180., p.y);
      col = mix(col, pave, step(abs(p.x), 160.) * step(-165., p.y) * step(p.y, 112.));
      col = mix(col, sand, smoothstep(-268., -290., p.y));
      col = mix(col, sand * vec3(1.02,.98,.92), step(112., p.y));                 // praia
      float wetb = smoothstep(126., 150., p.y); col = mix(col, col * vec3(.62,.6,.58), wetb);
      float fld = step(178., p.x) * step(p.x, 340.) * step(abs(p.y), 95.);
      float rows = smoothstep(.35, .5, abs(fract(p.y / 2.2) - .5) * 2.);
      col = mix(col, mix(soil, grass * .9, rows * .65), fld);
      float frostMask = smoothstep(150., 200., p.x) + smoothstep(-200., -260., p.y);
      col = mix(col, mix(vec3(.86,.9,.95), vec3(.97,.98,1.), n2), clamp(frostMask, 0., 1.) * uFrost * (.75 + .25*n));
      vec4 diffuseColor = vec4(col, 1.);`);
  };
  return m;
}

export function buildTerrain() {
  const g = new THREE.PlaneGeometry(2400, 2400, 300, 300); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, heightAt(p.getX(i), p.getZ(i)));
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, terrainMaterial()); m.receiveShadow = true;
  return m;
}

// —— fachadas: janelas por baia e andar, persianas, luz das janelas à noite (sorteio estável por janela) ——
function facadeMaterial() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85, metalness: 0 });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uNight: U.night, uLit: U.lit, uFrost: U.frost });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aSeed; attribute float aKind; varying vec3 vW; varying vec3 vN; varying float vSeed; varying float vKind;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvW = (modelMatrix * vec4(transformed, 1.)).xyz; vN = normalize(mat3(modelMatrix) * objectNormal); vSeed = aSeed; vKind = aKind;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vW; varying vec3 vN; varying float vSeed; varying float vKind; uniform float uNight, uLit, uFrost;
      float h1(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }`)
      .replace('vec4 diffuseColor = vec4( diffuse, opacity );', `
      vec3 base = vColor; float glass = 0.; float lamp = 0.;
      bool wall = abs(vN.y) < .5 && vKind < .5;
      if (wall) {
        float u = abs(vN.x) > abs(vN.z) ? vW.z : vW.x;
        float bay = 2.7, fl = 3.1;
        float bi = floor(u / bay), fi = floor((vW.y - .4) / fl);
        vec2 q = vec2(fract(u / bay), fract((vW.y - .4) / fl));
        float win = step(.3, q.x) * step(q.x, .7) * step(.26, q.y) * step(q.y, .78) * step(.0, fi);
        float shut = (step(.17, q.x) * step(q.x, .3) + step(.7, q.x) * step(q.x, .83)) * step(.26, q.y) * step(q.y, .78) * step(.0, fi);
        float sh = h1(vec3(vSeed, 3., 1.));
        vec3 shutC = sh < .45 ? vec3(.10,.25,.62) : (sh < .7 ? vec3(.12,.44,.38) : vec3(.62,.28,.14));
        base = mix(base, shutC, shut * step(.25, h1(vec3(bi, fi, vSeed))));
        base *= .78 + .22 * smoothstep(0., 2.4, vW.y);                   // parede escurece junto ao chão
        base *= 1. - .05 * step(.93, q.y);                               // friso entre andares
        float r = h1(vec3(bi, fi, vSeed * 7.1));
        lamp = win * step(r, uLit) * uNight;
        glass = win;
        base = mix(base, vec3(.09,.12,.17), win);
      }
      if (vKind > 1.5) base = mix(base, vec3(.92,.95,1.), uFrost * .35);
      vec4 diffuseColor = vec4(base, 1.);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .12, glass);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1., .62, .28) * lamp * 2.4;');
  };
  return m;
}

const WALLS = ['#f3ede2', '#efe6d2', '#f6f1e8', '#ead9b9', '#f0d7c2', '#e9e4d6', '#f4e7c8', '#dfe8e4'];
const ROOFS = ['#b8552e', '#c4643a', '#a94a2a', '#cf7444'];

class Builder {
  constructor() { this.parts = []; }
  add(geo, color, seed = 0, kind = 0) {
    const g = geo.toNonIndexed ? (geo.index ? geo.toNonIndexed() : geo) : geo;
    const n = g.attributes.position.count, c = new THREE.Color(color), cols = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) c.toArray(cols, i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    g.setAttribute('aSeed', new THREE.BufferAttribute(new Float32Array(n).fill(seed), 1));
    g.setAttribute('aKind', new THREE.BufferAttribute(new Float32Array(n).fill(kind), 1));
    if (g.attributes.uv) g.deleteAttribute('uv');
    this.parts.push(g);
  }
  box(x, y, z, w, h, d, color, seed = 0, kind = 0) { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y + h / 2, z); this.add(g, color, seed, kind); }
  mesh(mat) { const m = new THREE.Mesh(mergeGeometries(this.parts), mat); m.castShadow = m.receiveShadow = true; return m; }
}

function roofPrism(x, y, z, w, d, rise, alongX) {
  const s = new THREE.Shape(); const half = (alongX ? d : w) / 2;
  s.moveTo(-half - .35, 0); s.lineTo(half + .35, 0); s.lineTo(0, rise); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: (alongX ? w : d) + .7, bevelEnabled: false });
  g.translate(0, 0, -((alongX ? w : d) + .7) / 2);
  if (alongX) g.rotateY(Math.PI / 2);
  g.translate(x, y, z); return g;
}

function house(B, x, z, w, d, floors, seed, roofKind) {
  const y0 = heightAt(x, z) - .2, h = floors * 3.1 + .6;
  B.box(x, y0, z, w, h, d, WALLS[Math.floor(seed * 97) % WALLS.length], seed, 0);
  if (roofKind < .62) B.add(roofPrism(x, y0 + h, z, w, d, Math.min(w, d) * .32, w > d), ROOFS[Math.floor(seed * 31) % ROOFS.length], seed, 2);
  else {
    B.box(x, y0 + h, z, w, .5, d, '#e8e2d6', seed, 2);
    if (roofKind > .8) B.box(x + (seed - .5) * w * .4, y0 + h + .5, z, Math.min(2.2, w * .3), 1.8, Math.min(2.2, d * .3), '#cfc7b8', seed, 1);  // casinha de caixa d'água
  }
}

export function buildTown(scene) {
  const B = new Builder(), streets = [];
  const BL = 46, ST = 9;
  for (let bx = -3; bx <= 3; bx++) for (let bz = -3; bz <= 2; bz++) {
    const cx = bx * (BL + ST), cz = bz * (BL + ST) + 8;
    if (Math.hypot(cx, cz - 8) < 30) continue;            // a praça ocupa o centro
    if (cz + BL / 2 > SHORE - 22) continue;
    let s = cx - BL / 2;
    for (const side of [-1, 1]) {                           // fileiras ao longo de x (fachadas para norte e sul)
      let x = cx - BL / 2;
      while (x < cx + BL / 2 - 4) {
        const w = Math.min(cx + BL / 2 - x, 6 + R() * 7), d = 9 + R() * 3, seed = R();
        const z = cz + side * (BL / 2 - d / 2);
        if (Math.hypot(x + w / 2, z) > ZONES.plaza.r + 8) house(B, x + w / 2, z, w - .15, d, 2 + Math.floor(R() * 2.6), seed, R());
        x += w;
      }
    }
    for (const side of [-1, 1]) {                           // fileiras ao longo de z
      let z = cz - BL / 2 + 12;
      while (z < cz + BL / 2 - 13) {
        const d = Math.min(cz + BL / 2 - 12 - z, 6 + R() * 6), w = 9 + R() * 2, seed = R();
        const x = cx + side * (BL / 2 - w / 2);
        if (Math.hypot(x, z + d / 2) > ZONES.plaza.r + 8) house(B, x, z + d / 2, w, d - .15, 2 + Math.floor(R() * 2.4), seed, R());
        z += d;
      }
    }
    if (R() < .55) for (let k = 0; k < 5; k++) {          // árvores no pátio interno (copas como blocos arredondados)
      const tx = cx + (R() - .5) * 14, tz = cz + (R() - .5) * 14;
      const g = new THREE.IcosahedronGeometry(2.4 + R() * 1.4, 1); g.translate(tx, heightAt(tx, tz) + 3.6, tz); B.add(g, '#3f7d22', R(), 1);
    }
  }
  // casas da orla (frente para o mar) — entre elas, a casa da janela (feita à parte)
  for (let x = -150; x < 150; x += 0) {
    const w = 7 + R() * 6; const cx = x + w / 2;
    if (Math.abs(cx - ZONES.hero.x) > 7 && Math.abs(cx - 32) > 9) house(B, cx, 82, w - .2, 10, 2 + Math.floor(R() * 2.2), R(), R());
    x += w;
  }
  const town = B.mesh(facadeMaterial()); scene.add(town);
  // ruas (faixas escuras) e calçadão
  const roads = new Builder();
  for (let i = -3; i <= 4; i++) { const x = i * (BL + ST) - (BL + ST) / 2; roads.box(x, .62, -40, ST - 1, .06, 300, '#4a4d52'); }
  for (let j = -3; j <= 3; j++) { const z = j * (BL + ST) + 8 - (BL + ST) / 2; if (z < SHORE - 25) roads.box(0, .62, z, 330, .06, ST - 1, '#4a4d52'); }
  roads.box(0, .62, 98, 900, .06, 10, '#45484d');                  // avenida da orla
  roads.box(0, 1.9, 108.5, 900, .3, 7, '#d9d2c4');                 // calçadão
  roads.box(0, .62, -60, 1200, .06, 9, '#4a4d52');                 // estrada leste-oeste (até os campos)
  const roadMesh = roads.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95 })); roadMesh.castShadow = false; scene.add(roadMesh);
  return { town, streets };
}

// —— estrada do deserto e postes (fora do morro) ——
export function buildDesert(scene) {
  const B = new Builder();
  const pts = [];
  for (let x = -800; x <= 800; x += 8) { const y = heightAt(x, ZONES.roadN) + .08; pts.push([x, y]); }
  for (let i = 0; i < pts.length - 1; i++) {
    const [x, y] = pts[i]; B.box(x + 4, y - .1, ZONES.roadN, 8.2, .12, 8, '#3c3e42');
    if (i % 2 === 0) B.box(x + 4, y + .03, ZONES.roadN, 3, .02, .25, '#e8e2c8', 0, 1);
  }
  for (let x = -760; x <= 760; x += 38) { const y = heightAt(x, ZONES.roadN - 9); B.box(x, y, ZONES.roadN - 9, .35, 8, .35, '#6b5a44', 0, 1); B.box(x, y + 7.4, ZONES.roadN - 9, 2.4, .2, .2, '#6b5a44', 0, 1); }
  for (let k = 0; k < 140; k++) { const x = (R() - .5) * 1500, z = ZONES.roadN - 20 - R() * 260; const g = new THREE.IcosahedronGeometry(.8 + R() * 1.2, 0); g.scale(1, .6, 1); g.translate(x, heightAt(x, z) + .3, z); B.add(g, R() < .5 ? '#7a7a3c' : '#8c7a52', 0, 1); }
  const m = B.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9 })); scene.add(m);
  return m;
}

// —— texturas pintadas (relógio da praça, elipses do parque, régua de maré) ——
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function plazaTexture() {
  return canvasTex(2048, 2048, (g, W) => {
    const c = W / 2, R0 = W * .48;
    g.fillStyle = '#dcd2bf'; g.fillRect(0, 0, W, W);
    for (let i = 0; i < 2600; i++) { const a = R() * 6.283, r = Math.sqrt(R()) * R0; g.fillStyle = R() < .5 ? 'rgba(160,140,110,.10)' : 'rgba(255,255,255,.12)'; g.fillRect(c + Math.cos(a) * r, c + Math.sin(a) * r, 10 + R() * 18, 10 + R() * 18); }
    g.strokeStyle = '#8f3f22'; g.lineWidth = 34; g.beginPath(); g.arc(c, c, R0 * .97, 0, 6.283); g.stroke();
    g.strokeStyle = '#2d4f8c'; g.lineWidth = 14; g.beginPath(); g.arc(c, c, R0 * .885, 0, 6.283); g.stroke();
    // linhas de hora do relógio de sol: azimute da sombra do gnômon calculado pelo mesmo modelo do Sol (equador, 48 h)
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let hr = 12; hr <= 36; hr++) {
      const d = sunDirAt(hr); const ang = Math.atan2(-d.z, -d.x);   // sombra = oposto do Sol no plano (x, z)
      const big = hr % 2 === 0, r1 = R0 * (big ? .55 : .66), r2 = R0 * .86;
      g.strokeStyle = big ? '#2b2724' : '#5a5148'; g.lineWidth = big ? 16 : 8;
      g.beginPath(); g.moveTo(c + Math.cos(ang) * r1, c + Math.sin(ang) * r1); g.lineTo(c + Math.cos(ang) * r2, c + Math.sin(ang) * r2); g.stroke();
      if (big) { g.save(); g.translate(c + Math.cos(ang) * R0 * .45, c + Math.sin(ang) * R0 * .45); g.rotate(ang + Math.PI / 2); g.fillStyle = '#2b2724'; g.font = '600 64px "Barlow Condensed"'; g.fillText(String(hr), 0, 0); g.restore(); }
    }
    g.save(); g.translate(c, c); g.fillStyle = '#8f3f22'; g.font = '600 150px "Barlow Condensed"';
    const txt = '48 HORAS'; g.fillText(txt, 0, R0 * .2); g.restore();
    g.fillStyle = '#efe7d6'; g.beginPath(); g.arc(c, c, R0 * .1, 0, 6.283); g.fill();
  });
}
function parkTexture() {
  return canvasTex(2048, 2048, (g, W) => {
    g.clearRect(0, 0, W, W);
    const cx = W / 2, cy = W * .47, a = W * .3;
    g.lineCap = 'round';
    const ell = (b, col, lw) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.ellipse(cx, cy, a, b, 0, 0, 6.283); g.stroke(); };
    ell(a * (1 - 0.003353 * 100), '#ffffff', 26);           // hoje, achatamento ×100
    ell(a * (1 - 0.003353 * 100 / 4), '#ffd23a', 26);       // dia de 48 h: achatamento ¼
    g.setLineDash([30, 30]); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 10;
    g.beginPath(); g.moveTo(cx - a - 40, cy); g.lineTo(cx + a + 40, cy); g.stroke(); g.setLineDash([]);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 118px "Barlow Condensed"';
    g.fillStyle = '#ffffff'; g.fillText('HOJE: 21 KM', cx, cy - 170);
    g.fillStyle = '#ffd23a'; g.fillText('48 H: ~5 KM', cx, cy + 150);
    g.fillStyle = '#ffffff'; g.font = '600 64px "Barlow Condensed"'; g.fillText('ACHATAMENTO EXAGERADO 100×', cx, cy + 300);
  });
}
function gaugeTexture() {
  return canvasTex(256, 2048, (g, w, h) => {
    g.fillStyle = '#f2efe6'; g.fillRect(0, 0, w, h);
    for (let i = 0; i <= 40; i++) { const y = h - i * h / 40; g.fillStyle = i % 5 ? '#2a2a2a' : '#c0281e'; g.fillRect(0, y - 6, i % 5 ? w * .45 : w, 12); }
  });
}
function signTexture(lines, bg = '#1f4f9c') {
  return canvasTex(1024, 512, (g, w, h) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 14; g.strokeRect(20, 20, w - 40, h - 40);
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    lines.forEach((l, i) => { g.font = `600 ${l[1]}px "Barlow Condensed"`; g.fillText(l[0], w / 2, l[2] * h); });
  });
}

export function buildPlaza(scene) {
  const grp = new THREE.Group();
  const y = heightAt(0, 0) + .66;
  const disc = new THREE.Mesh(new THREE.CircleGeometry(ZONES.plaza.r, 96), new THREE.MeshStandardMaterial({ map: plazaTexture(), roughness: .8 }));
  disc.rotation.x = -Math.PI / 2; disc.position.set(0, y, 0); disc.receiveShadow = true;   // textura: x → +x, y da imagem → +z (sul)
  grp.add(disc);
  const ob = new THREE.Mesh(new THREE.CylinderGeometry(.35, 1.1, 12, 4, 1), new THREE.MeshStandardMaterial({ color: '#efe6d6', roughness: .6 }));
  ob.position.set(0, y + 6, 0); ob.rotation.y = Math.PI / 4; ob.castShadow = true; grp.add(ob);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(.5, 1.2, 4), new THREE.MeshStandardMaterial({ color: '#c79a3a', roughness: .4, metalness: .6 }));
  cap.position.set(0, y + 12.6, 0); cap.rotation.y = Math.PI / 4; cap.castShadow = true; grp.add(cap);
  // bancos e árvores no anel da praça
  const B = new Builder();
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + .2, r = ZONES.plaza.r + 3.5; const tx = Math.cos(a) * r, tz = Math.sin(a) * r;
    const g = new THREE.IcosahedronGeometry(2.6, 1); g.translate(tx, y + 4.2, tz); B.add(g, '#3a7a1f', 0, 1);
    B.box(tx, y, tz, .4, 2.6, .4, '#5e4630', 0, 1); }
  grp.add(B.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9 })));
  scene.add(grp);
  return { grp, y };
}

export function buildPark(scene) {
  const Z = ZONES.park, cx = (Z.x0 + Z.x1) / 2, cz = (Z.z0 + Z.z1) / 2, W = Z.x1 - Z.x0;
  const y = heightAt(cx, cz) + .05;
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(W, W), new THREE.MeshStandardMaterial({ color: '#4f8f2a', roughness: .95 }));
  lawn.rotation.x = -Math.PI / 2; lawn.position.set(cx, y, cz); lawn.receiveShadow = true; scene.add(lawn);
  const tex = parkTexture();
  const mat = new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: .9, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  mat.onBeforeCompile = sh => {   // a tinta aparece por varredura angular (os jardineiros vão pintando)
    sh.uniforms.uPaint = U.paint;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uPaint;')
      .replace('#include <map_fragment>', `#include <map_fragment>
        vec2 q = vMapUv - vec2(.5, .53); float ang = fract(atan(q.y, q.x) / 6.2831 + 1.);
        float rev = smoothstep(uPaint * 1.25 - .05, uPaint * 1.25, ang * .8 + (1. - step(length(q), .4)) * .45 + step(.23, -q.y) * .3);
        diffuseColor.a *= 1. - rev;`);
  };
  const paint = new THREE.Mesh(new THREE.PlaneGeometry(W, W), mat);
  paint.rotation.x = -Math.PI / 2; paint.position.set(cx, y + .06, cz); paint.receiveShadow = true; scene.add(paint);
  const B = new Builder();
  for (let k = 0; k < 40; k++) { const a = k / 40 * 6.283, tx = cx + Math.cos(a) * (W * .5 + 4), tz = cz + Math.sin(a) * (W * .5 + 4);
    const g = new THREE.IcosahedronGeometry(3 + R() * 1.5, 1); g.translate(tx, heightAt(tx, tz) + 4.5, tz); B.add(g, R() < .5 ? '#2f6f1c' : '#3f8524', 0, 1); }
  scene.add(B.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9 })));
  return { cx, cz, y, W, a: W * .3, labels: [
    { id: 'park-hoje', text: 'HOJE: 21 KM', u: .5, v: .47 - 170 / 2048, hw: .17, hh: .03 },
    { id: 'park-48', text: '48 H: ~5 KM', u: .5, v: .47 + 150 / 2048, hw: .17, hh: .03 },
    { id: 'park-escala', text: 'ACHATAMENTO EXAGERADO 100×', u: .5, v: .47 + 300 / 2048, hw: .2, hh: .018 },
  ] };
}

export function buildHarbor(scene) {
  const Z = ZONES.pier, grp = new THREE.Group();
  const water = new THREE.Mesh(new THREE.PlaneGeometry(2400, 1200, 1, 1), new THREE.MeshPhysicalMaterial({ color: '#1fa3b3', roughness: .12, metalness: 0, transmission: 0, clearcoat: .6, clearcoatRoughness: .2, transparent: true, opacity: .9 }));
  water.rotation.x = -Math.PI / 2; water.position.set(0, 0, SHORE + 600); water.receiveShadow = true; grp.add(water);
  const B = new Builder();
  B.box((Z.x0 + Z.x1) / 2, -6, (Z.z0 + Z.z1) / 2, Z.x1 - Z.x0, 8.6, Z.z1 - Z.z0, '#9a948a', 0, 1);           // píer de pedra (topo em +2,6)
  B.box((Z.x0 + Z.x1) / 2, 2.6, (Z.z0 + Z.z1) / 2, Z.x1 - Z.x0 + .4, .25, Z.z1 - Z.z0, '#cfc6b4', 0, 1);
  for (let z = Z.z0 + 8; z < Z.z1; z += 12) for (const x of [Z.x0 - .3, Z.x1 + .3]) B.box(x, 2.6, z, .5, .7, .5, '#3a3a3a', 0, 1);   // cabeços
  B.box(-120, -6, 150, 14, 8.8, 70, '#9a948a', 0, 1); B.box(-120, 2.8, 150, 14.4, .25, 70, '#cfc6b4', 0, 1); // molhe
  grp.add(B.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9 })));
  const gauge = new THREE.Mesh(new THREE.BoxGeometry(.5, 6, .12), new THREE.MeshStandardMaterial({ map: gaugeTexture(), roughness: .6 }));
  gauge.position.set(Z.x1 + .45, -1.4, Z.z0 + 46); gauge.castShadow = true; grp.add(gauge);
  const board = new THREE.Mesh(new THREE.PlaneGeometry(12, 6), new THREE.MeshStandardMaterial({ map: signTexture([['PREAMAR', 120, .28], ['A CADA 26 H', 150, .58], ['(HOJE: 12 H 25)', 74, .83]]), roughness: .6, side: THREE.DoubleSide }));
  board.position.set(Z.x1 + .1, 7.4, Z.z0 + 40); board.rotation.y = Math.PI / 2; grp.add(board);
  const post = new THREE.Mesh(new THREE.BoxGeometry(.3, 4.4, .3), new THREE.MeshStandardMaterial({ color: '#555' })); post.position.set(Z.x1 + .05, 4.8, Z.z0 + 40); grp.add(post);
  scene.add(grp);
  // barcos (casco + cabine); boiam com a maré
  const boats = [];
  const hullG = new THREE.CapsuleGeometry(1.2, 5, 4, 10); hullG.rotateX(Math.PI / 2); hullG.scale(1, .55, 1);
  const cabG = new THREE.BoxGeometry(1.6, 1.3, 2.2);
  const cols = ['#e23b2e', '#f4f1ea', '#1d5fb8', '#f2c230', '#2f9e6a', '#f4f1ea', '#e8742a', '#1d5fb8'];
  for (let i = 0; i < 12; i++) {
    const b = new THREE.Group();
    const hull = new THREE.Mesh(hullG, new THREE.MeshStandardMaterial({ color: cols[i % cols.length], roughness: .5 }));
    const cab = new THREE.Mesh(cabG, new THREE.MeshStandardMaterial({ color: '#f6f3ec', roughness: .6 })); cab.position.set(0, 1.1, -.6);
    hull.castShadow = cab.castShadow = true; b.add(hull, cab);
    const side = i % 2 ? 1 : -1, z = Z.z0 + 22 + Math.floor(i / 2) * 13;
    b.userData = { x: (side > 0 ? Z.x1 + 3.2 : Z.x0 - 3.2), z, rot: .05 * side, phase: R() * 6.28 };
    grp.add(b); boats.push(b);
  }
  return { water, boats, gauge, board, boardLabel: { id: 'mare-placa', text: 'PREAMAR A CADA 26 H (HOJE: 12 H 25)' } };
}

// —— campos de girassóis e estufa ——
export function buildFields(scene) {
  const Z = ZONES.fields, N = [];
  for (let x = Z.x0 + 6; x < Z.x1 - 6; x += 2.2) for (let z = Z.z0 + 6; z < Z.z1 - 6; z += 2.2) if (!(x > 290 && z < -30)) N.push([x + (R() - .5) * .6, z + (R() - .5) * .6, .85 + R() * .3]);
  const stemG = new THREE.CylinderGeometry(.05, .08, 2.1, 5); stemG.translate(0, 1.05, 0);
  const headG = new THREE.CylinderGeometry(.42, .42, .12, 12); headG.rotateX(Math.PI / 2);
  const petalG = new THREE.CylinderGeometry(.62, .62, .06, 14); petalG.rotateX(Math.PI / 2); petalG.translate(0, 0, -.04);
  const leafG = new THREE.SphereGeometry(.35, 6, 4); leafG.scale(1, .2, .6);
  const mk = (g, c) => { const m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color: c, roughness: .7 }), N.length); m.castShadow = true; m.receiveShadow = true; scene.add(m); return m; };
  const stems = mk(stemG, '#4c8a24'), heads = mk(headG, '#5a3514'), petals = mk(petalG, '#ffc21a'), leaves = mk(leafG, '#3f7e1e');
  const o = new THREE.Object3D();
  N.forEach(([x, z, s], i) => {
    const y = heightAt(x, z); o.position.set(x, y, z); o.rotation.set(0, R() * 6.28, 0); o.scale.setScalar(s); o.updateMatrix();
    stems.setMatrixAt(i, o.matrix); o.position.y = y + 1.1 * s; o.updateMatrix(); leaves.setMatrixAt(i, o.matrix);
  });
  // estufa
  const gh = new THREE.Group(), gx = 312, gz = -62;
  const glass = new THREE.Mesh(new THREE.BoxGeometry(34, 6, 20), new THREE.MeshPhysicalMaterial({ color: '#d8eef0', roughness: .08, transparent: true, opacity: .35, metalness: 0 }));
  glass.position.set(gx, heightAt(gx, gz) + 3, gz); gh.add(glass);
  const fr = new Builder();
  for (let x = -17; x <= 17; x += 3.4) { fr.box(gx + x, heightAt(gx, gz), gz - 10, .15, 6, .15, '#f2f2f2', 0, 1); fr.box(gx + x, heightAt(gx, gz), gz + 10, .15, 6, .15, '#f2f2f2', 0, 1); fr.box(gx + x, heightAt(gx, gz) + 6, gz, .15, .15, 20, '#f2f2f2', 0, 1); }
  gh.add(fr.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5 })));
  const inner = new THREE.PointLight('#ffd9a0', 0, 40, 2); inner.position.set(gx, heightAt(gx, gz) + 4, gz); gh.add(inner);
  scene.add(gh);
  return { N, heads, petals, o, inner };
}
// cabeças voltadas para o Sol de dia; à noite giram devagar de volta ao nascente (ilustração)
export function aimFields(F, h, azOff) {
  const d = sunDirAt(h, azOff), east = sunDirAt(12.5, azOff);
  const night = d.y < .02;
  const tgt = night ? east : d;
  const yaw = Math.atan2(tgt.x, tgt.z), pitch = night ? -.15 : -Math.asin(Math.min(.85, Math.max(0, tgt.y))) * .7;
  const { o } = F;
  F.N.forEach(([x, z, s], i) => {
    const y = heightAt(x, z) + 2.15 * s;
    o.position.set(x, y, z); o.rotation.set(pitch, yaw + Math.sin(i * 1.7) * .08, 0, 'YXZ'); o.scale.setScalar(s); o.updateMatrix();
    F.heads.setMatrixAt(i, o.matrix); F.petals.setMatrixAt(i, o.matrix);
  });
  F.heads.instanceMatrix.needsUpdate = F.petals.instanceMatrix.needsUpdate = true;
}

// —— nuvens que só projetam sombra (STYLE §8, sombras de nuvem varrendo a maquete) ——
export function buildClouds(scene) {
  const parts = [];
  for (let k = 0; k < 14; k++) {
    const cx = (R() - .5) * 1800, cz = (R() - .5) * 1800, big = 3 + R() * 2.5;
    for (let j = 0; j < 9; j++) { const g = new THREE.IcosahedronGeometry((16 + R() * 20) * big, 1); g.scale(1.4, .35, 1); g.translate(cx + (R() - .5) * 50 * big, 0, cz + (R() - .5) * 34 * big); parts.push(g); }
  }
  const m = new THREE.Mesh(mergeGeometries(parts), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
  m.castShadow = true; m.receiveShadow = false; m.position.y = 300; m.visible = false; m.frustumCulled = false; scene.add(m);
  return m;
}

// —— a casa da janela (cena 9): parede com abertura real, sala iluminada e uma pessoa (figura maior, brilho suave) ——
export function buildHero(scene) {
  const { x, z } = ZONES.hero, y0 = heightAt(x, z) - .2, grp = new THREE.Group();
  const wallM = new THREE.MeshStandardMaterial({ color: '#efe4cc', roughness: .85 });
  const W = 9, H = 9.9, D = 10, fz = z + D / 2;                  // fachada voltada para o sul (+z)
  const wx0 = x - .75, wx1 = x + .75, wy0 = y0 + 3.9, wy1 = y0 + 5.7;   // janela do 2º andar
  const piece = (x0, x1, yA, yB) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, yB - yA, .3), wallM); m.position.set((x0 + x1) / 2, (yA + yB) / 2, fz); m.castShadow = m.receiveShadow = true; grp.add(m); };
  piece(x - W / 2, wx0, y0, y0 + H); piece(wx1, x + W / 2, y0, y0 + H); piece(wx0, wx1, y0, wy0); piece(wx0, wx1, wy1, y0 + H);
  const back = new THREE.Mesh(new THREE.BoxGeometry(W, H, D - 2.6), wallM); back.position.set(x, y0 + H / 2, z - 1.3); back.castShadow = true; grp.add(back);
  const roof = new THREE.Mesh(roofPrism(x, y0 + H, z, W, D, 3, true), new THREE.MeshStandardMaterial({ color: '#b8552e', roughness: .8 })); roof.castShadow = true; grp.add(roof);
  // outras janelas pintadas (escuras) da fachada
  const darkM = new THREE.MeshStandardMaterial({ color: '#141a22', roughness: .2 }), shutM = new THREE.MeshStandardMaterial({ color: '#1c4e9e', roughness: .7 });
  for (const [cx, cy] of [[x - 2.9, y0 + 1.8], [x + 2.9, y0 + 1.8], [x - 2.9, y0 + 4.8], [x + 2.9, y0 + 4.8], [x - 2.9, y0 + 7.9], [x, y0 + 7.9], [x + 2.9, y0 + 7.9]]) {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.7), darkM); w.position.set(cx, cy, fz + .16); grp.add(w);
    for (const s of [-1, 1]) { const sh = new THREE.Mesh(new THREE.PlaneGeometry(.45, 1.7), shutM); sh.position.set(cx + s * .85, cy, fz + .17); grp.add(sh); }
  }
  for (const s of [-1, 1]) { const sh = new THREE.Mesh(new THREE.BoxGeometry(.7, 1.8, .06), shutM); sh.position.set(x + s * 1.1, (wy0 + wy1) / 2, fz + .3); sh.rotation.y = s * .5; grp.add(sh); }
  const sill = new THREE.Mesh(new THREE.BoxGeometry(1.9, .14, .5), new THREE.MeshStandardMaterial({ color: '#e0d6c2' })); sill.position.set(x, wy0 - .07, fz + .2); grp.add(sill);
  // sala: paredes internas quentes, luminária, quadro, prateleira
  const roomM = new THREE.MeshStandardMaterial({ color: '#d9b98c', roughness: .9, side: THREE.BackSide });
  const room = new THREE.Mesh(new THREE.BoxGeometry(W - .8, 3, D - 1), roomM); room.position.set(x, y0 + 4.6, z - .3); grp.add(room);
  const lamp = new THREE.PointLight('#ffb766', 0, 12, 1.6); lamp.position.set(x + .9, y0 + 5.2, fz - .2); grp.add(lamp);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(.35, .4, 16, 1, true), new THREE.MeshStandardMaterial({ color: '#fff1d6', emissive: '#ffb766', emissiveIntensity: 0, side: THREE.DoubleSide })); shade.position.copy(lamp.position); grp.add(shade);
  const frame = new THREE.Mesh(new THREE.PlaneGeometry(1, .7), new THREE.MeshStandardMaterial({ color: '#3d6fa8' })); frame.position.set(x - 2, y0 + 5.1, z - 4.6); grp.add(frame);
  // pessoa: corpo e cabeça com brilho de tecido (sheen), 25 % maior; braço com caneca
  const skin = new THREE.MeshPhysicalMaterial({ color: '#c98d66', roughness: .6, sheen: 1, sheenRoughness: .55, sheenColor: new THREE.Color('#ffd2b0') });
  const shirt = new THREE.MeshPhysicalMaterial({ color: '#2f7fd0', roughness: .8, sheen: 1, sheenRoughness: .5, sheenColor: new THREE.Color('#bfe0ff') });
  const person = new THREE.Group(); person.position.set(x - .1, y0 + 3.0, fz - .75); person.scale.setScalar(1.25);
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(.24, .7, 6, 12), shirt); body.position.y = .95; person.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.17, 20, 14), skin); head.position.y = 1.62; person.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(.175, 20, 14, 0, 6.283, 0, 1.5), new THREE.MeshStandardMaterial({ color: '#2b1d14', roughness: .7 })); hair.position.y = 1.64; hair.rotation.x = -.35; person.add(hair);
  const armR = new THREE.Group(); armR.position.set(.27, 1.28, 0); person.add(armR);
  const upper = new THREE.Mesh(new THREE.CapsuleGeometry(.07, .3, 4, 8), shirt); upper.position.y = -.2; armR.add(upper);
  const fore = new THREE.Group(); fore.position.y = -.38; armR.add(fore);
  const lower = new THREE.Mesh(new THREE.CapsuleGeometry(.06, .26, 4, 8), skin); lower.position.y = -.15; fore.add(lower);
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(.07, .065, .14, 14), new THREE.MeshStandardMaterial({ color: '#f2efe8', roughness: .4 })); mug.position.set(0, -.33, .05); fore.add(mug);
  const watch = new THREE.Mesh(new THREE.TorusGeometry(.065, .018, 6, 14), new THREE.MeshStandardMaterial({ color: '#d8b04a', metalness: .7, roughness: .3 })); watch.position.y = -.22; watch.rotation.x = Math.PI / 2; fore.add(watch);
  const armL = new THREE.Mesh(new THREE.CapsuleGeometry(.065, .55, 4, 8), shirt); armL.position.set(-.28, .98, 0); armL.rotation.z = -.08; person.add(armL);
  [body, head, upper, lower, mug, armL].forEach(m => { m.castShadow = true; });
  grp.add(person);
  scene.add(grp);
  return { grp, lamp, shade, person, head, armR, fore, window: new THREE.Vector3(x, (wy0 + wy1) / 2, fz) };
}

// —— figurinhas (cápsulas de ferromodelismo) e veículos ——
export function buildActors(scene, n = 420) {
  const g = new THREE.CapsuleGeometry(.24, .9, 3, 8); g.translate(0, .7, 0);
  const people = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: .7 }), n);
  const pal = ['#e63946', '#f1c40f', '#2e86de', '#ffffff', '#27ae60', '#ff7f50', '#8e44ad', '#f39c12', '#1abc9c', '#ecf0f1'];
  const c = new THREE.Color();
  for (let i = 0; i < n; i++) people.setColorAt(i, c.set(pal[i % pal.length]));
  people.castShadow = true; scene.add(people);
  const carG = new THREE.BoxGeometry(1.8, 1.3, 4.2); carG.translate(0, .75, 0);
  const cars = new THREE.InstancedMesh(carG, new THREE.MeshStandardMaterial({ roughness: .35, metalness: .3 }), 80);
  const cp = ['#f4f4f4', '#c9ccd1', '#1c1c1c', '#d6312b', '#2a5db0', '#f2c230', '#f4f4f4', '#3c8c5a'];
  for (let i = 0; i < 80; i++) cars.setColorAt(i, c.set(cp[i % cp.length]));
  cars.castShadow = true; scene.add(cars);
  const truck = new THREE.Group();
  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.5, 3, 2.8), new THREE.MeshStandardMaterial({ color: '#d6312b', roughness: .4 })); cab.position.set(0, 1.9, 5.2);
  const box = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.4, 9), new THREE.MeshStandardMaterial({ color: '#f4f1ea', roughness: .6 })); box.position.set(0, 2.1, -1);
  cab.castShadow = box.castShadow = true; truck.add(cab, box); scene.add(truck);
  return { people, cars, truck, n };
}

export function buildLamps(scene) {
  // postes da orla e das ruas: só emissivo + poça de luz (círculos aditivos grandes e fracos)
  const pts = [];
  for (let x = -300; x <= 300; x += 16) pts.push([x, 104]);
  for (let i = -3; i <= 4; i++) for (let z = -120; z < 80; z += 22) pts.push([i * 55 - 27.5 + 4.5, z]);
    const bulbG = new THREE.SphereGeometry(.35, 8, 6);
  const bulbs = new THREE.InstancedMesh(bulbG, new THREE.MeshBasicMaterial({ color: '#ffcf8a' }), pts.length);
  const poolG = new THREE.CircleGeometry(9, 24); poolG.rotateX(-Math.PI / 2);
  const poolM = new THREE.MeshBasicMaterial({ color: '#ffb35c', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const pools = new THREE.InstancedMesh(poolG, poolM, pts.length);
  const o = new THREE.Object3D();
  pts.forEach(([x, z], i) => { const y = heightAt(x, z); o.position.set(x, y + 6, z); o.updateMatrix(); bulbs.setMatrixAt(i, o.matrix); o.position.set(x, y + .75, z); o.updateMatrix(); pools.setMatrixAt(i, o.matrix); });
  scene.add(bulbs, pools);
  return { bulbs, pools, poolM };
}

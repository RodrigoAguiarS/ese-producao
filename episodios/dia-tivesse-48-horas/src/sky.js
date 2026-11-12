// Céu e luz de um dia de 48 h no equador. Relógio h (horas, 0–48; h ≥ 48 = dia 2) → Sol (ângulo horário em 48 h),
// cores do céu por elevação, luz da Lua à noite. Azimute "trapaceado" por plano (STYLE §2): rotação em torno da vertical.
import * as THREE from 'three';

const DEC = 12 * Math.PI / 180;            // declinação do Sol na estação filmada (o Sol culmina 12° ao norte do zênite)
export const DAY = 48;
export function sunDirAt(h, azOff = 0) {   // vetor unitário (x = leste, y = cima, z = sul)
  const H = ((h % DAY) - DAY / 2) / DAY * Math.PI * 2;
  const E = -Math.cos(DEC) * Math.sin(H), N = Math.sin(DEC), U = Math.cos(DEC) * Math.cos(H);
  const v = new THREE.Vector3(E, U, -N);
  return v.applyAxisAngle(new THREE.Vector3(0, 1, 0), azOff * Math.PI / 180);
}
export const sunElevDeg = h => Math.asin(Math.max(-1, Math.min(1, sunDirAt(h).y))) * 180 / Math.PI;

// quadros-chave por elevação (°): zênite, horizonte do lado do Sol, horizonte oposto, cor/força do Sol, hemisfério, noite
const K = [
  { e: -90, zen: '#060b1c', hs: '#141d3a', ha: '#0e1630', sun: '#9fb4ff', si: .55, hs2: '#3a4f8c', hg: '#141620', hi: .55, night: 1, fog: '#121a33', expo: 1.65 },
  { e: -12, zen: '#0a1230', hs: '#2a2f5a', ha: '#141d3d', sun: '#a9bcff', si: .5, hs2: '#41569a', hg: '#191b26', hi: .62, night: 1, fog: '#1a2445', expo: 1.6 },
  { e: -5, zen: '#1d2e64', hs: '#c07a7a', ha: '#2c3a6a', sun: '#ff8a5c', si: .05, hs2: '#5a6fae', hg: '#2a2a34', hi: .9, night: .75, fog: '#4a5684', expo: 1.45 },
  { e: 0, zen: '#33539c', hs: '#f4a06a', ha: '#6a78a8', sun: '#ff9550', si: 1.6, hs2: '#7486bc', hg: '#463d36', hi: .85, night: .45, fog: '#8f92ae', expo: 1.18 },
  { e: 6, zen: '#4778c0', hs: '#f6c389', ha: '#a1b2d2', sun: '#ffb56e', si: 3.3, hs2: '#8aa3d4', hg: '#5e5446', hi: .72, night: .08, fog: '#b6bfd4', expo: 1.05 },
  { e: 18, zen: '#3f84d6', hs: '#ecdcc0', ha: '#c0d1e6', sun: '#ffd6a0', si: 4.3, hs2: '#a9c0de', hg: '#86765e', hi: .62, night: 0, fog: '#c6d3e2', expo: 1.0 },
  { e: 45, zen: '#3a80dc', hs: '#dde6ec', ha: '#cbdbec', sun: '#fff0d8', si: 4.9, hs2: '#b7cbe2', hg: '#90806a', hi: .6, night: 0, fog: '#cfdbe8', expo: .97 },
  { e: 90, zen: '#3479da', hs: '#d6e3ee', ha: '#d0deee', sun: '#fff6e8', si: 5.1, hs2: '#bcd0e6', hg: '#94846c', hi: .6, night: 0, fog: '#d2dde9', expo: .96 },
];
const ca = new THREE.Color(), cb = new THREE.Color();
const lc = (a, b, u, f) => ca.set(a[f]).lerp(cb.set(b[f]), u).clone();
const lerp = (a, b, u) => a + (b - a) * u;

export function skyState(h, azOff = 0) {
  const dir = sunDirAt(h, azOff), e = Math.asin(dir.y) * 180 / Math.PI;
  let i = 0; while (i < K.length - 2 && e > K[i + 1].e) i++;
  const a = K[i], b = K[i + 1], u = Math.min(1, Math.max(0, (e - a.e) / (b.e - a.e)));
  const o = { e, dir };
  for (const f of ['zen', 'hs', 'ha', 'sun', 'hs2', 'hg', 'fog']) o[f] = lc(a, b, u, f);
  for (const f of ['si', 'hi', 'night', 'expo']) o[f] = lerp(a[f], b[f], u);
  return o;
}

const skyMat = new THREE.ShaderMaterial({
  uniforms: { zen: { value: new THREE.Color() }, hs: { value: new THREE.Color() }, ha: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color() }, glow: { value: 1 }, night: { value: 0 } },
  vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position = p.xyww; }`,
  fragmentShader: `varying vec3 vD; uniform vec3 zen, hs, ha, sunDir, sunCol; uniform float glow, night;
    float h21(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
    void main(){ vec3 d = normalize(vD); float t = max(d.y, 0.);
      float side = clamp(dot(normalize(d.xz + 1e-5), normalize(sunDir.xz + 1e-5)) * .5 + .5, 0., 1.);
      vec3 hor = mix(ha, hs, pow(side, 2.2)); vec3 c = mix(hor, zen, pow(t, .5));
      float s = max(dot(d, normalize(sunDir)), 0.);
      c += sunCol * (pow(s, 10.) * .3 + pow(s, 80.) * .5) * glow * (1. - night);
      vec2 g = floor(d.xz / (max(d.y, 0.) + .25) * 260.); float st = d.y > .05 ? step(.9965, h21(g)) * night * smoothstep(.05, .4, d.y) : 0.;
      c += vec3(st) * .8;
      if (d.y < 0.) c = hor * .8;
      gl_FragColor = vec4(c, 1.); }`,
  side: THREE.BackSide, depthWrite: false, fog: false,
});

export function makeSky(scene, renderer) {
  const dome = new THREE.Mesh(new THREE.SphereGeometry(8000, 32, 16), skyMat);
  dome.frustumCulled = false; dome.renderOrder = -1; scene.add(dome);
  const key = new THREE.DirectionalLight('#fff', 3); key.castShadow = true;
  key.shadow.mapSize.set(4096, 4096); key.shadow.bias = -.0004; key.shadow.normalBias = .5; key.shadow.radius = 2;
  scene.add(key, key.target);
  const hemi = new THREE.HemisphereLight('#a9c0de', '#86765e', .6); scene.add(hemi);
  const dawn = new THREE.DirectionalLight('#ffb48c', 0); scene.add(dawn, dawn.target);   // luz baixa do lado do nascente
  scene.fog = new THREE.FogExp2('#c6d3e2', .0002);
  const envScene = new THREE.Scene(); envScene.add(new THREE.Mesh(new THREE.SphereGeometry(100, 32, 16), skyMat));
  const pm = new THREE.PMREMGenerator(renderer), cache = new Map();
  const env = e => { const k = Math.round(e / 2) * 2; if (!cache.has(k)) cache.set(k, pm.fromScene(envScene, 0, .1, 200).texture); return cache.get(k); };
  // shot: { focus: Vector3, span: m, azOff: °, moonAz: °, sunMul, fog }
  function apply(h, shot) {
    const s = skyState(h, shot.azOff || 0), U = skyMat.uniforms;
    U.zen.value.copy(s.zen); U.hs.value.copy(s.hs); U.ha.value.copy(s.ha); U.sunDir.value.copy(s.dir); U.sunCol.value.copy(s.sun);
    U.glow.value = 1; U.night.value = s.night;
    // de dia a luz-chave é o Sol; abaixo de −5° vira a Lua (azul, fraca, do azimute do plano)
    let d;
    if (s.e > -4) { d = s.dir.clone(); if (d.y < .07) { d.y = .07; d.normalize(); } }
    else { const a = (shot.moonAz ?? 220) * Math.PI / 180; d = new THREE.Vector3(Math.sin(a) * .62, .78, -Math.cos(a) * .62).normalize(); }
    key.color.copy(s.sun); key.intensity = s.si * (shot.sunMul ?? 1);
    const f = shot.focus, span = shot.span || 260;
    key.position.copy(f).addScaledVector(d, 1600); key.target.position.copy(f); key.target.updateMatrixWorld();
    Object.assign(key.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 200, far: 3400 });
    key.shadow.camera.updateProjectionMatrix();
    hemi.color.copy(s.hs2); hemi.groundColor.copy(s.hg); hemi.intensity = s.hi * (shot.hemiMul ?? 1);
    const gi = Math.max(0, Math.min(1, (4 - Math.abs(s.e - 1)) / 4)) * 1.1;
    const east = sunDirAt(12, shot.azOff || 0); east.y = .2; east.normalize();
    dawn.intensity = gi; dawn.position.copy(f).addScaledVector(east, 600); dawn.target.position.copy(f); dawn.target.updateMatrixWorld();
    scene.fog.color.copy(s.fog); scene.fog.density = shot.fog ?? .00022;
    scene.environment = env(s.e); scene.environmentIntensity = .3 + .3 * (1 - s.night);
    return s;
  }
  return { key, hemi, apply };
}

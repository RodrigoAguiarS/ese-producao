// Mundo: plates aerografados pintados uma única vez no load (céu, chão, convés de nuvens) + par emissivo,
// projetados por um shader de raio a partir da mesma câmera dos cels. Nuvens, castelo e fumaça são camadas 3D reais.
import { W, H, TAU, dot, sub, add, mul, norm, project, hashn, clamp, mixn } from './m3.js';
import { canvas, airbrush, rgba, mix, rng } from '/styles/cel-anime-80s/demo/cel.js';
import { tint } from './toon.js';

export const CM = {   // modelos de cor por altitude (STYLE §3: cada luz tem o seu, nunca um filtro sobre o quadro)
  // entardecer de OVA: zênite índigo, faixa violeta, horizonte em brasa; sombras frias e roxas, luz quente, rim laranja
  high: { lit: [1.06, .9, .84], shade: [.62, .5, .92], line: [.8, .62, 1], sun: [-.82, .13, .5], skyTop: '#14164a', skyMid: '#56307e', skyHor: '#ff8a58', haze: '#b0587a', deckTop: '#ffc79c', deckLit: '#ff8a72', deckShade: '#3a2c6c', ground: .85, rim: '#ffb46a' },
  under: { lit: [1.0, .78, .66], shade: [.5, .38, .66], line: [.7, .55, .85], sun: [-.82, .1, .5], skyTop: '#261c40', skyMid: '#5a2c4c', skyHor: '#e8603a', haze: '#7a3a4a', deckTop: '#94586c', deckLit: '#d8704e', deckShade: '#2a2040', ground: .75, rim: '#ff9a50' },
  smoke: { lit: [.98, .72, .56], shade: [.44, .32, .54], line: [.62, .48, .75], sun: [-.82, .08, .5], skyTop: '#22162c', skyMid: '#4c2232', skyHor: '#d8502a', haze: '#5e2a30', deckTop: '#704048', deckLit: '#c85a38', deckShade: '#26182a', ground: .65, rim: '#ff8a3a' },
};
export const DECK = 900;          // altitude do convés de nuvens (m)

// —— plates ——
function skyPlate(cm, seed) {
  const [c, g] = canvas(4096, 2048), R = rng(seed);
  const gr = g.createLinearGradient(0, 0, 0, 2048);
  gr.addColorStop(0, mix(cm.skyTop, '#000000', .1)); gr.addColorStop(.3, mix(cm.skyTop, cm.skyMid, .35)); gr.addColorStop(.43, cm.skyMid); gr.addColorStop(.5, cm.skyHor); gr.addColorStop(.53, mix(cm.skyHor, cm.haze, .6)); gr.addColorStop(1, mix(cm.haze, '#202030', .5));
  g.fillStyle = gr; g.fillRect(0, 0, 4096, 2048);
  // sol a oeste: azimute do vetor sun
  const sa = Math.atan2(-cm.sun[2], cm.sun[0]), sx = ((sa / TAU) % 1 + 1) % 1 * 4096, sy = (.5 - Math.asin(norm(cm.sun)[1]) / Math.PI) * 2048;
  for (const dx of [-4096, 0, 4096]) {
    airbrush(g, sx + dx, sy, 1400, 420, mix(cm.skyHor, '#ffd0a0', .35), .6, 1);
    airbrush(g, sx + dx, sy, 520, 300, mix(cm.skyHor, '#fff0c8', .55), .7, .9);
    g.fillStyle = '#fff2cc'; g.beginPath(); g.arc(sx + dx, sy, 34, 0, TAU); g.fill();   // disco do sol: forma dura, como cel pintado
  }
  // estratos atravessando o sol: silhuetas violetas com a borda de baixo acesa (luz por baixo)
  for (let i = 0; i < 70; i++) {
    const x = R() * 4096, y = 900 + R() * 130, w = 260 + R() * 900, h = 6 + R() * 16;
    for (const dx of [-4096, 0, 4096]) {
      g.fillStyle = mix(cm.skyMid, cm.deckShade, .5); g.beginPath(); g.ellipse(x + dx, y, w, h, 0, 0, TAU); g.fill();
      g.fillStyle = mix(cm.skyHor, '#ffe0b0', .3); g.beginPath(); g.ellipse(x + dx + w * .05, y + h * .55, w * .85, h * .32, 0, 0, TAU); g.fill();
    }
  }
  for (let i = 0; i < 50; i++) {   // cirros altos aerografados
    const x = R() * 4096, y = 500 + R() * 380, w = 200 + R() * 600, h = 10 + R() * 26;
    for (const dx of [-4096, 0, 4096]) { airbrush(g, x + dx, y, w, h, mix(cm.skyMid, cm.skyHor, .35), .45, 1); airbrush(g, x + dx, y + h * .5, w * .8, h * .35, cm.skyHor, .4, 1); }
  }
  for (let i = 0; i < 26; i++) {   // torres de cúmulo no horizonte
    const x = R() * 4096, s = 50 + R() * 120;
    for (const dx of [-4096, 0, 4096]) for (let k = 0; k < 6; k++) { const px = x + dx + (R() - .5) * s * 2, py = 1010 - R() * s * 1.6; airbrush(g, px, py, s * (.6 + R() * .5), s * (.5 + R() * .4), mix(cm.deckShade, cm.deckTop, .55), .7, .55); airbrush(g, px - s * .2, py - s * .25, s * .45, s * .35, cm.deckTop, .6, .5); }
  }
  const [ce, e] = canvas(1024, 512);
  e.fillStyle = '#000'; e.fillRect(0, 0, 1024, 512);
  for (const dx of [-1024, 0, 1024]) { airbrush(e, sx / 4 + dx, sy / 4, 360, 60, '#ff9050', .5, 1); airbrush(e, sx / 4 + dx, sy / 4, 90, 60, '#ffd8a0', .8, 1); airbrush(e, sx / 4 + dx, sy / 4, 14, 14, '#ffffff', 1, .3); }
  const hz = e.createLinearGradient(0, 220, 0, 300); hz.addColorStop(0, 'rgba(0,0,0,0)'); hz.addColorStop(.6, rgba('#ff6a3a', .32)); hz.addColorStop(1, 'rgba(0,0,0,0)'); e.fillStyle = hz; e.fillRect(0, 220, 1024, 80);
  return [c, ce];
}
function groundPlate(cm, seed) {
  // 6000 m × 6000 m em 4096²: castelo na origem, mar a leste, bosque a oeste
  const S = 4096, M = 6000, [c, g] = canvas(S, S), R = rng(seed), px = x => (x / M + .5) * S;
  g.fillStyle = '#6f7a46'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 900; i++) { const x = R() * S, y = R() * S, w = 40 + R() * 180, h = 30 + R() * 140; g.fillStyle = ['#7d8a4e', '#8a8a52', '#a39a5e', '#66753f', '#94895a'][Math.floor(R() * 5)]; g.save(); g.translate(x, y); g.rotate((R() - .5) * .4); g.fillRect(-w / 2, -h / 2, w, h); g.restore(); }
  for (let i = 0; i < 1600; i++) { const x = R() * S * .45, y = R() * S; airbrush(g, x, y, 30 + R() * 50, 30 + R() * 50, R() < .5 ? '#2f4a2c' : '#3b5733', .8, .5); }   // bosque a oeste
  g.fillStyle = '#2f5f7a'; g.beginPath(); g.moveTo(px(700), 0);   // costa e mar a leste
  for (let y = 0; y <= S; y += 64) g.lineTo(px(700) + Math.sin(y * .004) * 120 + Math.sin(y * .013) * 40, y);
  g.lineTo(S, S); g.lineTo(S, 0); g.closePath(); g.fill();
  g.strokeStyle = '#d8c79a'; g.lineWidth = 26; g.beginPath(); for (let y = 0; y <= S; y += 64) g[y ? 'lineTo' : 'moveTo'](px(700) + Math.sin(y * .004) * 120 + Math.sin(y * .013) * 40 - 8, y); g.stroke();
  for (let i = 0; i < 300; i++) airbrush(g, px(900) + R() * S * .4, R() * S, 60 + R() * 120, 8 + R() * 10, '#5f8fa6', .35, 1);
  airbrush(g, px(0), px(0), 140, 120, '#8b7b5c', 1, .6);   // colina do castelo e cicatrizes de queima
  for (let i = 0; i < 40; i++) airbrush(g, px((R() - .5) * 900), px((R() - .5) * 900), 30 + R() * 80, 20 + R() * 60, '#2a2220', .75, .7);
  g.strokeStyle = '#a8946a'; g.lineWidth = 9; g.beginPath(); g.moveTo(px(-3000), px(400)); g.bezierCurveTo(px(-1500), px(200), px(-500), px(100), px(0), px(0)); g.stroke();
  if (cm.ground < 1) { g.fillStyle = rgba('#3a2a30', 1 - cm.ground); g.fillRect(0, 0, S, S); }
  const [ce, e] = canvas(1024, 1024); e.fillStyle = '#000'; e.fillRect(0, 0, 1024, 1024);
  const R2 = rng(seed + 7);
  for (let i = 0; i < 140; i++) { const a = R2() * TAU, rr = 6 + R2() * 70, x = 512 + Math.cos(a) * rr, y = 512 + Math.sin(a) * rr; airbrush(e, x, y, .8 + R2() * 1.4, .8 + R2() * 1.4, R2() < .5 ? '#ff7a2a' : '#ffb04a', .55, .6); }   // focos de incêndio pequenos em volta do castelo
  return [c, ce];
}
function deckPlate(cm, seed) {
  // ladrilho 2048² (4000 m) com alfa: aerografado, base sombreada, topo iluminado; borda dura o suficiente para ler como pintura
  const S = 2048, [c, g] = canvas(S, S), R = rng(seed);
  const blobs = []; for (let i = 0; i < 520; i++) blobs.push([R() * S, R() * S, 40 + R() * 160]);
  const each = (fn) => { for (const [x, y, r] of blobs) for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) fn(x + dx, y + dy, r); };
  each((x, y, r) => airbrush(g, x, y, r, r * .8, cm.deckShade, .9, .35));
  each((x, y, r) => airbrush(g, x - r * .18, y - r * .2, r * .78, r * .62, mix(cm.deckShade, cm.deckLit, .6), .9, .3));
  each((x, y, r) => airbrush(g, x - r * .3, y - r * .32, r * .5, r * .4, cm.deckTop, .85, .25));
  return c;
}

// —— shader de fundo ——
const VS = `#version 300 es
in vec2 p; out vec2 uv; void main(){ uv=p*.5+.5; gl_Position=vec4(p,0,1); }`;
const FS = `#version 300 es
precision highp float; in vec2 uv; out vec4 o;
uniform sampler2D sky, ground, deck; uniform vec3 cp, cf, cr, cu, haze, deckShade; uniform vec2 res; uniform float focal, deckY, deckA, emis, gScale, time, deckOff;
const float PI=3.14159265;
void main(){
  vec2 px = vec2(uv.x*res.x, (1.0-uv.y)*res.y);
  vec3 d = normalize(cf + cr*((px.x-res.x*.5)/focal) + cu*((res.y*.5-px.y)/focal));
  float az = atan(-d.z, d.x); float el = asin(clamp(d.y,-1.,1.));
  vec3 col = texture(sky, vec2(fract(az/(2.*PI)), .5 - el/PI)).rgb;
  if (d.y < 0.0) {
    float tg = -cp.y/d.y; vec3 q = cp + d*tg;
    vec2 gu = q.xz/gScale + .5;
    vec3 gc = (gu.x>0.&&gu.x<1.&&gu.y>0.&&gu.y<1.) ? texture(ground, gu).rgb : (emis>.5? vec3(0): vec3(.38,.42,.28));
    float f = 1.0 - exp(-tg/ (emis>.5? 9000.: 5200.));
    col = mix(gc, emis>.5 ? vec3(0) : haze, clamp(f*1.05,0.,1.));
    if (emis<.5) col = mix(col, texture(sky, vec2(fract(az/(2.*PI)), .5 - el/PI)).rgb, smoothstep(.0, -.03, d.y)*.0 + smoothstep(-0.06, 0.0, d.y));
  }
  bool above = cp.y > deckY;
  if (deckA > 0.0 && ((above && d.y < 0.0) || (!above && d.y > 0.0))) {
    float td = (deckY - cp.y)/d.y; vec3 q = cp + d*td;
    vec4 c = texture(deck, q.xz/4000. + vec2(deckOff, 0));
    float fade = exp(-td/14000.);
    float a = smoothstep(.15, .55, c.a) * deckA * fade * smoothstep(260., 620., length(q.xz));   // abertura nas nuvens sobre Pouso das Gralhas
    vec3 dc = above ? c.rgb : mix(c.rgb, deckShade, .65);
    if (emis > .5) dc = vec3(0); else dc = mix(dc, haze, 1.0-fade);
    col = mix(col, dc, a);
  }
  o = vec4(col, 1);
}`;
export function makeWorld() {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const gl = cv.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false });
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  const tex = (src, wrap) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8); return t; };
  const P = {};
  for (const [k, cm] of Object.entries(CM)) {
    const [s, se] = skyPlate(cm, 11 + k.length), [gp, ge] = groundPlate(cm, 5), dk = deckPlate(cm, 3);
    P[k] = { sky: tex(s, true), skyE: tex(se, true), ground: tex(gp), groundE: tex(ge), deck: tex(dk, true), deckE: null };
  }
  const blank = (() => { const [c, g] = canvas(4, 4); g.clearRect(0, 0, 4, 4); return tex(c, true); })();
  const U = n => gl.getUniformLocation(pr, n);
  const hx = c => { const n = parseInt(c.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
  function draw(g, e, cam, cmName, o = {}) {
    const cm = CM[cmName], T = P[cmName];
    gl.viewport(0, 0, W, H); gl.useProgram(pr);
    gl.uniform3fv(U('cp'), cam.p); gl.uniform3fv(U('cf'), cam.f); gl.uniform3fv(U('cr'), cam.r); gl.uniform3fv(U('cu'), cam.u);
    gl.uniform2f(U('res'), W, H); gl.uniform1f(U('focal'), cam.focal); gl.uniform1f(U('deckY'), o.deckY ?? DECK); gl.uniform1f(U('deckA'), o.deckA ?? 1);
    gl.uniform1f(U('gScale'), 6000); gl.uniform1f(U('deckOff'), (o.t || 0) * .0006); gl.uniform3fv(U('haze'), hx(cm.haze)); gl.uniform3fv(U('deckShade'), hx(cm.deckShade));
    ['sky', 'ground', 'deck'].forEach((n, i) => gl.uniform1i(U(n), i));
    const pass = (emis, texs) => { texs.forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); }); gl.uniform1f(U('emis'), emis); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    pass(0, [T.sky, T.ground, T.deck]);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(cv, 0, 0); g.restore();
    if (e) { pass(1, [T.skyE, T.groundE, blank]); e.save(); e.setTransform(1, 0, 0, 1, 0, 0); e.globalCompositeOperation = 'lighter'; e.drawImage(cv, 0, 0); e.restore(); }
  }
  return { draw };
}

// —— nuvens 3D (sprites pintados) ——
// Cúmulo de OVA ao entardecer: massa violeta aerografada, lado do sol com crescente de luz quente de borda dura
// e um fio de luz transmitida na borda (vai também para o canal emissivo → halação).
const PUFFS = {};
function puffSprite(cmName, v) {
  const key = cmName + v; if (PUFFS[key]) return PUFFS[key];
  const cm = CM[cmName], S = 512, [c, g] = canvas(S, S), [ce, e] = canvas(S, S), R = rng(100 + v * 17);
  const lobes = []; for (let i = 0; i < 18; i++) { const a = R() * TAU, r = Math.sqrt(R()) * .28; lobes.push([S / 2 + Math.cos(a) * r * S * 1.15, S * .56 + Math.sin(a) * r * S * .38 - (r < .12 ? .07 * S : 0), (.1 + R() * .12) * S]); }
  const shape = new Path2D(); for (const [x, y, r] of lobes) { shape.moveTo(x + r, y); shape.arc(x, y, r, 0, TAU); }
  const lit = new Path2D(); for (const [x, y, r] of lobes) { lit.moveTo(x - r * .14 + r * .9, y + r * .05); lit.arc(x - r * .14, y + r * .05, r * .9, 0, TAU); }
  g.save(); g.clip(shape);
  const gr = g.createLinearGradient(0, S * .2, 0, S * .85); gr.addColorStop(0, mix(cm.deckShade, cm.skyMid, .35)); gr.addColorStop(1, cm.deckShade); g.fillStyle = gr; g.fillRect(0, 0, S, S);
  g.restore();
  // crescente = forma − forma deslocada (destination-out; preenchimento nonzero, sem anéis entre lóbulos)
  const cresc = (col, dx, dy) => { const [tc, tg] = canvas(S, S); tg.fillStyle = col; tg.fill(shape); tg.globalCompositeOperation = 'destination-out'; tg.translate(dx, dy); tg.fill(shape); return tc; };
  g.drawImage(cresc(cm.deckLit, S * .05, -S * .012), 0, 0);                               // lado do sol, duro como cel
  e.drawImage(cresc(rgba(cm.deckTop, .9), S * .016, -S * .01), 0, 0);                    // fio de luz transmitida
  g.save(); g.globalAlpha = .6; g.drawImage(ce, 0, 0); g.restore();
  PUFFS[key] = { c, e: ce }; return PUFFS[key];
}
export function cloudField(seed, cx, cz, rad, y0, y1, n, size) {
  const R = rng(seed), out = [];
  for (let i = 0; i < n; i++) out.push({ p: [cx + (R() - .5) * 2 * rad, y0 + R() * (y1 - y0), cz + (R() - .5) * 2 * rad], s: size * (.6 + R() * .9), v: Math.floor(R() * 6), drift: R() * 2 - 1 });
  return out;
}
export function cloudItems(list, cam, cmName, t = 0, o = {}) {
  const out = [];
  for (const c of list) {
    const p = add(c.p, [t * (2 + c.drift * 2), 0, 0]);
    const q = project(cam, p); if (!q) continue;
    const r = c.s * q[3]; if (r < 6 || q[0] < -r * 1.3 || q[0] > W + r * 1.3 || q[1] < -r * 1.3 || q[1] > H + r * 1.3) continue;
    const near = clamp((q[2] - 2) / 30) * clamp(1.8 - r / H);    // atravessar a nuvem: some antes de cobrir a câmera
    // sol à esquerda ou à direita na tela: o sprite espelha para manter a luz coerente
    const sx = dot(norm(CM[cmName].sun), cam.r) < 0 ? 1 : -1;
    out.push({ z: q[2], draw: (g, e) => { const P = puffSprite(cmName, c.v), a = near * (o.alpha ?? 1);
      for (const [ctx, img, k] of [[g, P.c, 1], [e, P.e, .55 * clamp(380 / r, .15, 1)]]) { if (!ctx) continue; ctx.save(); ctx.globalAlpha = a * k; if (ctx === e) ctx.globalCompositeOperation = 'lighter'; ctx.translate(q[0], q[1]); ctx.rotate(-cam.roll || 0); ctx.scale(sx, 1); ctx.drawImage(img, -r, -r * .9, r * 2, r * 2); ctx.restore(); } } });
  }
  return out;
}

// —— castelo de Pouso das Gralhas (malha pintada, sem contorno pesado; janelas no emissivo) ——
function boxQ(cx, cz, y0, y1, w, d) { const x0 = cx - w / 2, x1 = cx + w / 2, z0 = cz - d / 2, z1 = cz + d / 2; return [[[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]]]; }
function cylQ(cx, cz, y0, y1, r, n = 12) { const q = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU; q.push([[cx + Math.cos(a) * r, y0, cz + Math.sin(a) * r], [cx + Math.cos(b) * r, y0, cz + Math.sin(b) * r], [cx + Math.cos(b) * r, y1, cz + Math.sin(b) * r], [cx + Math.cos(a) * r, y1, cz + Math.sin(a) * r]]); } return q; }
function crenels(cx, cz, y, r, n = 14) { const q = []; for (let i = 0; i < n; i += 2) { const a = i / n * TAU, b = (i + 1) / n * TAU; q.push([[cx + Math.cos(a) * r, y, cz + Math.sin(a) * r], [cx + Math.cos(b) * r, y, cz + Math.sin(b) * r], [cx + Math.cos(b) * r, y + 2.4, cz + Math.sin(b) * r], [cx + Math.cos(a) * r, y + 2.4, cz + Math.sin(a) * r]]); } return q; }
export const CASTLE = (() => {
  const parts = [];
  const tower = (x, z, h, r, roof) => { parts.push({ q: cylQ(x, z, 0, h, r), c: [x, h / 2, z], kind: 'stone', win: h }); parts.push({ q: crenels(x, z, h, r * 1.06), c: [x, h, z], kind: 'stone' }); if (roof) parts.push({ q: cylQ(x, z, h, h + .1, r * 1.06).map(qq => [qq[0], qq[1], [x, h + r * 1.7, z], [x, h + r * 1.7, z]]), c: [x, h + r, z], kind: 'roof' }); };
  tower(0, 0, 62, 9, true);            // torre de menagem
  tower(-38, 26, 40, 6, false); tower(36, 30, 44, 6.5, true); tower(-34, -32, 38, 6, false); tower(40, -28, 36, 5.5, false);
  for (const [a, b] of [[[-38, 26], [36, 30]], [[36, 30], [40, -28]], [[40, -28], [-34, -32]], [[-34, -32], [-38, 26]]]) {
    const cx = (a[0] + b[0]) / 2, cz = (a[1] + b[1]) / 2, L = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const q = boxQ(0, 0, 0, 22, L, 4).map(f => f.map(([x, y, z]) => [cx + x * Math.cos(ang) - z * Math.sin(ang), y, cz + x * Math.sin(ang) + z * Math.cos(ang)]));
    parts.push({ q, c: [cx, 11, cz], kind: 'stone' });
  }
  parts.push({ q: boxQ(-6, 4, 0, 30, 30, 22), c: [-6, 15, 4], kind: 'hall' });
  return parts;
})();
export function castleItems(cam, cmName, L, o = {}) {
  const cm = CM[cmName], out = [];
  const pal = { stone: tint({ f: '#b9a58a', s: '#6e6170', h: '#e6d4b4', l: '#3c3040' }, cm), roof: tint({ f: '#5a6b8a', s: '#2e3550', l: '#141826' }, cm), hall: tint({ f: '#a8927a', s: '#5e5262', l: '#3c3040' }, cm) };
  const hz = CM[cmName].haze;
  for (const part of CASTLE) {
    const pc = add(part.c, o.at || [0, 0, 0]);
    const zc = dot(sub(pc, cam.p), cam.f); if (zc < 2) continue;
    out.push({ z: zc, draw: (g, e) => {
      const fog = clamp(zc / 7000) * .85, P = pal[part.kind];
      const faces = [];
      for (const f of part.q) {
        const w = f.map(v => add(v, o.at || [0, 0, 0])); const s = w.map(v => project(cam, v)); if (s.some(x => !x)) continue;
        const n = norm(crossv(sub(w[1], w[0]), sub(w[3], w[0]))); if (dot(n, sub(cam.p, w[0])) <= 0) continue;
        faces.push({ s, lit: dot(n, L), z: dot(sub(w[0], cam.p), cam.f) });
      }
      faces.sort((a, b) => b.z - a.z);
      for (const F of faces) {
        const col = mix(F.lit > .05 ? P.f : P.s, hz, fog);
        g.fillStyle = col; g.strokeStyle = col; g.lineWidth = 1; g.beginPath(); F.s.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.closePath(); g.fill(); g.stroke();
        if (e) { e.fillStyle = '#000'; e.fill(); }
        if (fog < .5) { g.strokeStyle = rgba(P.l, .5 * (1 - fog * 2)); g.lineWidth = 1.2; g.stroke(); }
      }
      if (part.win && e) {   // janelas acesas (透過光)
        // janelas de 1,2 × 2,4 m na face voltada para a câmera
        const toCam = norm(sub(cam.p, part.c)), r0 = part.q[0] ? Math.hypot(part.q[0][0][0] - part.c[0], part.q[0][0][2] - part.c[2]) : 6;
        for (let k = 0; k < 3; k++) { const wp = add(add(part.c, o.at || [0, 0, 0]), [toCam[0] * r0 * 1.01, part.win * (.05 + k * .2), toCam[2] * r0 * 1.01]); const q = project(cam, wp); if (!q) continue;
          const ww = Math.max(1.5, 1.2 * q[3]), hh = Math.max(2.5, 2.4 * q[3]); g.fillStyle = '#ffd890'; g.fillRect(q[0] - ww / 2, q[1] - hh / 2, ww, hh); e.fillStyle = 'rgba(255,170,80,.9)'; e.fillRect(q[0] - ww, q[1] - hh * .8, ww * 2, hh * 1.6); }
      }
    } });
  }
  return out;
}
const crossv = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// —— fumaça: colunas presas à fonte, lóbulos de cel em 2 tons, sobem, derivam a leste, expandem e dissipam (12 fps) ——
const SMK = {};
function smokeSprite(cmName, v) {
  const key = cmName + v; if (SMK[key]) return SMK[key];
  const cm = CM[cmName], S = 256, [c, g] = canvas(S, S), R = rng(900 + v * 13);
  const lob = []; for (let i = 0; i < 9; i++) { const a = R() * TAU, r = R() * .22; lob.push([S / 2 + Math.cos(a) * r * S, S / 2 + Math.sin(a) * r * S, (.13 + R() * .1) * S]); }
  // dois tons de cel com borda dura; a sombra é a própria massa (sem anel escuro em volta de cada lóbulo)
  const base = mix('#463a40', cm.haze, .3), lit = mix('#6e5c62', cm.deckLit, .22);
  g.fillStyle = base; g.beginPath(); for (const [x, y, r] of lob) { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } g.fill();
  g.fillStyle = lit; g.beginPath(); for (const [x, y, r] of lob) { if (y > S * .62) continue; g.moveTo(x - r * .18 + r * .72, y - r * .2); g.arc(x - r * .18, y - r * .2, r * .72, 0, TAU); } g.fill();
  SMK[key] = c; return c;
}
export function smokeItems(cols, cam, cmName, t, o = {}) {
  const out = [], tc = Math.floor(t * 12) / 12;
  for (const col of cols) {
    const n = col.n || 60;
    for (let i = 0; i < n; i++) {
      const life = col.life || 14, age = ((tc + i / n * life + col.seed * 3.1) % life), a = age / life;
      const rise = col.h * (1 - Math.pow(1 - a, 1.4));
      const p = add(col.p, [col.wind[0] * a * a * col.h * .7 + (hashn(i + col.seed) - .5) * col.r * (.6 + a * 2), rise, col.wind[1] * a * a * col.h * .6 + (hashn(i * 3 + col.seed) - .5) * col.r]);
      const q = project(cam, p); if (!q) continue;
      const r = col.r * (1.1 + a * 3.4) * q[3]; if (r < 2) continue;
      const fade = clamp(a < .08 ? a / .08 : 1) * clamp((1 - a) / .35);
      const v = (i + col.seed) % 5;
      out.push({ z: q[2], draw: (g) => { g.save(); g.globalAlpha = fade * (o.alpha ?? 1); g.drawImage(smokeSprite(cmName, v), q[0] - r, q[1] - r, r * 2, r * 2); g.restore(); } });
    }
  }
  return out;
}

// —— sopro de fogo: línguas de cel em 4 tons, núcleo branco no emissivo ——
export function flameItem(cam, from, dir, length, r0, r1, t, o = {}) {
  const tc = Math.floor(t * 12), pts = [], n = 18;
  for (let i = 0; i <= n; i++) {
    const u = i / n, p = add(from, mul(dir, u * length));
    const wob = [(hashn(tc * 7 + i) - .5) * r1 * .5 * u, (hashn(tc * 3 + i * 5) - .5) * r1 * .5 * u, 0];
    const q = project(cam, add(p, wob)); if (q) pts.push([q[0], q[1], mixn(r0, r1, Math.pow(u, .8)) * q[3], u]);
  }
  if (pts.length < 3) return null;
  const z = dot(sub(add(from, mul(dir, length * .4)), cam.p), cam.f);
  const env = (k, jag) => { const L = [], R = []; for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d; const j = 1 + (hashn(tc * 11 + i * 13 + k * 3) - .5) * jag; const w = pts[i][2] * k * j * (pts[i][3] > .92 ? (1 - pts[i][3]) * 12 : 1); L.push([pts[i][0] - dy * w, pts[i][1] + dx * w]); R.push([pts[i][0] + dy * w, pts[i][1] - dx * w]); } return [...L, ...R.reverse()]; };
  return { z, draw: (g, e) => {
    const layers = [[1, '#b8221c', .6], [.74, '#ff6a1a', .5], [.5, '#ffc23a', .4], [.24, '#fff4c8', .3]];
    for (const [k, c, jag] of layers) {
      const P = env(k, jag); g.fillStyle = c; g.beginPath(); P.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.closePath(); g.fill();
      if (e) { e.fillStyle = k < .3 ? '#fff0c0' : k < .6 ? '#ffb040' : 'rgba(255,90,30,.9)'; e.fill(); }
    }
  } };
}

// —— flare do sol: estrela, risco anamórfico e fantasmas hexagonais pelo centro do quadro (STYLE §2) ——
export function sunFlare(e, g, cam, cmName, k = 1) {
  const L = norm(CM[cmName].sun), q = project(cam, add(cam.p, mul(L, 1e5)));
  if (!q || k <= 0) return null;
  const x = q[0], y = q[1], s = k;
  if (x < -600 || x > W + 600 || y < -600 || y > H + 600) return [x, y];
  e.save(); e.globalCompositeOperation = 'lighter';
  const core = e.createRadialGradient(x, y, 0, x, y, 170 * s); core.addColorStop(0, rgba('#ffffff', .7)); core.addColorStop(.12, rgba('#ffd8a0', .4)); core.addColorStop(1, rgba('#ff7040', 0));
  e.fillStyle = core; e.beginPath(); e.arc(x, y, 170 * s, 0, TAU); e.fill();
  const Ls = 1300 * s, gr = e.createLinearGradient(x - Ls, 0, x + Ls, 0); gr.addColorStop(0, rgba('#ff8050', 0)); gr.addColorStop(.5, rgba('#fff0d0', .85)); gr.addColorStop(1, rgba('#ff8050', 0));
  e.fillStyle = gr; e.fillRect(x - Ls, y - 4 * s, Ls * 2, 8 * s);
  for (let i = 0; i < 6; i++) { const a = .35 + i * TAU / 6, ln = (i % 2 ? 180 : 360) * s; e.save(); e.translate(x, y); e.rotate(a); const sg = e.createLinearGradient(0, 0, ln, 0); sg.addColorStop(0, rgba('#ffffff', .85)); sg.addColorStop(1, rgba('#ffb070', 0)); e.fillStyle = sg; e.beginPath(); e.moveTo(0, -3 * s); e.lineTo(ln, 0); e.lineTo(0, 3 * s); e.fill(); e.restore(); }
  const cx = W / 2, cy = H / 2, dx = cx - x, dy = cy - y;
  for (const [kk, r, c, a] of [[.35, 50, '#ff9fe0', .16], [.62, 26, '#ffd08a', .22], [1.15, 90, '#9a8aff', .1], [1.4, 34, '#ffe08a', .18], [1.75, 140, '#c08aff', .07]]) {
    const gx = x + dx * kk * 2, gy = y + dy * kk * 2; e.fillStyle = rgba(c, a * s); e.beginPath();
    for (let j = 0; j < 6; j++) { const aa = j * TAU / 6 + .3; e[j ? 'lineTo' : 'moveTo'](gx + Math.cos(aa) * r * s, gy + Math.sin(aa) * r * s); } e.fill();
  }
  e.restore();
  return [x, y];
}
// smear de fundo em movimento (~16 px na direção do deslocamento), só no plate, antes dos cels
const [SMC, SMG] = canvas(W, H);
export function smearBG(g, dx, dy) {
  const L = Math.hypot(dx, dy); if (L < 2) return;
  SMG.setTransform(1, 0, 0, 1, 0, 0); SMG.clearRect(0, 0, W, H); SMG.drawImage(g.canvas, 0, 0);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  for (let k = 1; k <= 4; k++) { g.globalAlpha = .22; g.drawImage(SMC, dx * k / 4, dy * k / 4); g.globalAlpha = .22; g.drawImage(SMC, -dx * k / 4, -dy * k / 4); }
  g.restore();
}
// riscos de vento (a "chuva" do céu alto): finos, a 24 fps, sempre na direção do vento aparente
export function windStreaks(g, t, ang, o = {}) {
  const fr = Math.floor(t * 24), R = rng(4100 + fr * 7), n = o.n ?? 70, ca = Math.cos(ang), sa = Math.sin(ang);
  g.save(); g.lineCap = 'round';
  for (let i = 0; i < n; i++) { const x = R() * (W + 600) - 300, y = R() * (H + 600) - 300, Ln = (o.len ?? 140) * (.5 + R()), near = R();
    g.strokeStyle = rgba(o.col || '#ffe6d0', (o.a ?? .3) * (.35 + near * .65)); g.lineWidth = .8 + near * 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + ca * Ln, y + sa * Ln); g.stroke(); }
  g.restore();
}
// brasas e cinza incandescente subindo (12 fps), núcleo no cel e brilho no emissivo
export function embers(g, e, t, o = {}) {
  const tc = Math.floor(t * 12) / 12, n = o.n ?? 60;
  for (let i = 0; i < n; i++) {
    const sp = 40 + hashn(i * 3.3) * 120, x0 = hashn(i * 1.7) * (W + 200) - 100, ph = hashn(i * 9.1) * 40;
    const y = H + 60 - ((tc * sp + ph * sp) % (H + 160)), x = x0 + Math.sin(tc * 1.3 + i) * 30 + (o.drift ?? 20) * tc;
    const r = (1.2 + hashn(i * 5.5) * 2.6) * (o.size ?? 1), c = hashn(i) < .5 ? '#ffb040' : '#ff6a2a';
    g.fillStyle = mix(c, '#fff2c0', .5); g.beginPath(); g.arc(((x % (W + 200)) + W + 200) % (W + 200) - 100, y, r, 0, TAU); g.fill();
    if (e) { e.fillStyle = rgba(c, .85); e.beginPath(); e.arc(((x % (W + 200)) + W + 200) % (W + 200) - 100, y, r * 3.2, 0, TAU); e.fill(); }
  }
}
export function sunScreenDir(cam, cmName) { const L = norm(CM[cmName].sun); const x = dot(L, cam.r), y = -dot(L, cam.u), l = Math.hypot(x, y) || 1; return [x / l, y / l]; }

// —— linhas de velocidade e quadro de impacto, no formato vertical ——
export function speedLines(g, drawing, o) {
  const R = rng(3000 + drawing * 31 + (o.seed || 0)), col = o.col || '#ffffff';
  g.save();
  if (o.type === 'radial') {
    for (let i = 0; i < (o.n || 110); i++) {
      const a = R() * TAU, w = (.004 + R() * .016) * (o.wmul || 1), r0 = (o.r0 || 220) + R() * 300, r1 = 2600;
      g.fillStyle = rgba(col, (o.a || .8) * (.4 + R() * .6)); g.beginPath(); g.moveTo(o.cx + Math.cos(a) * r0, o.cy + Math.sin(a) * r0); g.lineTo(o.cx + Math.cos(a - w) * r1, o.cy + Math.sin(a - w) * r1); g.lineTo(o.cx + Math.cos(a + w) * r1, o.cy + Math.sin(a + w) * r1); g.fill();
    }
  } else {   // ao longo de um ângulo (mergulho vertical por padrão)
    const ang = o.ang ?? Math.PI / 2, ca = Math.cos(ang), sa = Math.sin(ang);
    for (let i = 0; i < (o.n || 60); i++) {
      const s = (R() - .5) * 2400, L = 300 + R() * 1200, k = (R() - .5) * 2400, w = 1.5 + R() * (o.hmax || 6);
      const x0 = W / 2 + ca * k - sa * s, y0 = H / 2 + sa * k + ca * s;
      const gr = g.createLinearGradient(x0, y0, x0 + ca * L, y0 + sa * L); gr.addColorStop(0, rgba(col, 0)); gr.addColorStop(.4, rgba(col, (o.a || .6) * (.4 + R() * .6))); gr.addColorStop(1, rgba(col, 0));
      g.strokeStyle = gr; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + ca * L, y0 + sa * L); g.stroke();
    }
  }
  g.restore();
}

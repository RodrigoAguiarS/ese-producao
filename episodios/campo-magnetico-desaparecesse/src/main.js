// E se o campo magnético da Terra desaparecesse por 24 horas? — uma timeline (timeline.json) conduz imagem, legendas e mix.
// Contrato da página: window.READY, window.DUR, window.render(t) determinístico, window.EV, window.TEXTS(t).
import * as THREE from 'three';
import { EseOutro } from '/core/branding/ese-outro/ese-outro.js';
import { Pipe } from './post.js';
import { dispose } from './stage.js';
import { ss, seg, clamp } from './lib.js';
import { s1 } from './s12.js';
import { hits } from './hits.js';
import { SCENES } from './scenes.js';

const Q = new URLSearchParams(location.search), SSAA = +(Q.get('ssaa') || 2);
const T = await (await fetch('timeline.json')).json();
const OC = await (await fetch('outro.json')).json();
const voiceEnd = Math.max(...T.cues.map(c => c.speech_end));
const outro = await EseOutro.mount({ total: T.duration, config: OC, voiceEnd });
window.DUR = T.duration;
const HIT = hits(T);
window.EV = [...HIT.events, ...outro.events()];

// transições de entrada de cada cena: cut | dissolve | curtain (modo 2) | iris (modo 1)
const TR = [null, { type: 'cut', dur: 0 }, { type: 'dissolve', dur: .7 }, { type: 'curtain', dur: 1.0 }, { type: 'dissolve', dur: .7 }, { type: 'iris', dur: .9 }, { type: 'dip', dur: .8 }, { type: 'curtain', dur: 1.0 }];
const plan = T.scenes.map((s, i) => ({ id: s.id, start: s.t0, end: s.t1, in: TR[i] }));
// sobreposição: a cena anterior continua desenhada durante a transição da seguinte (fim dela = início + dur)
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
renderer.setPixelRatio(SSAA); renderer.setSize(1080, 1920, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
const pipe = new Pipe(renderer, 1080, 1920, SSAA);
pipe.fin.material.uniforms.aspect.value = 1080 / 1920;
await Promise.all([document.fonts.load("40px 'IM Fell English'", 'ãçéíóúêâõ'), document.fonts.load("italic 40px 'IM Fell English'", 'a')]);

const cueById = Object.fromEntries(T.takes.map(c => [c.id, c]));
const E = {
  T, HIT, fieldOff: HIT.fieldOff,
  cue: id => cueById[id],
  word: (id, re) => { const w = cueById[id].words.find(x => re.test(x.w)); return w ? w.t0 : null; },
  scene: i => T.scenes[i - 1],
};
const live = new Map();
function get(i) { if (!live.has(i)) live.set(i, SCENES[i](E, plan[i])); return live.get(i); }
function gc(keep) { for (const [i, s] of live) if (!keep.includes(i)) { dispose(s.S.scene); live.delete(i); } }
function draw(i, t, target) { const s = get(i); s.update(t); pipe.shot(s.S.scene, s.S.cam, s.post(), target); return s.grade(); }

const sub = document.getElementById('sub'), tx = sub.querySelector('.tx');
let current = [0];
function R(t) {
  let i = plan.findIndex(p => t >= p.start && t < p.end); if (i < 0) i = plan.length - 1;
  const p = plan[i], tl = t - p.start;
  let g, mixB = 0, mode = 0, dipK = 1; current = [i];
  const tr = p.in;
  if (i > 0 && tr && tr.type === 'dip' && tl < tr.dur) {   // luz apaga e acende: a cena anterior escurece, a nova acende
    const half = tr.dur / 2;
    if (tl < half) { g = draw(i - 1, t, pipe.rtA); dipK = Math.max(.35, 1 - ss(tl / half)); current = [i - 1]; gc([i - 1]); }
    else { g = draw(i, t, pipe.rtA); dipK = Math.max(.35, ss((tl - half) / half)); gc([i]); }
  } else if (i > 0 && tr && tr.type !== 'cut' && tl < tr.dur) {
    draw(i - 1, t, pipe.rtA); g = draw(i, t, pipe.rtB); mixB = ss(tl / tr.dur); mode = tr.type === 'curtain' ? 2 : tr.type === 'iris' ? 1 : 0; current = [i - 1, i]; gc([i - 1, i]);
  } else { g = draw(i, t, pipe.rtA); gc([i]); }
  pipe.final({ ...g, mixB, mode, center: [.5, .42], fade: (g.fade ?? 1) * (.8 + .2 * ss(clamp(t / .35))) * dipK });
  let c = null, a = 0;
  for (const q of T.cues) if (t > q.t0 && t < q.t1) { c = q; a = Math.min(ss(seg(t, q.t0, q.t0 + .2)), 1 - ss(seg(t, q.t1 - .22, q.t1))); }
  tx.textContent = c ? c.text : ''; sub.style.opacity = Q.has('nosub') ? 0 : a;
  outro.render(t);
}
window.render = t => R(t);
// textos em papel (readcheck): só os já totalmente revelados; pergunta e legendas pela vinheta/.srt
window.TEXTS = t => {
  const out = [];
  for (const i of current) { const s = live.get(i); if (s?.texts) out.push(...s.texts(t)); }
  return [...out, ...outro.texts(t)];
};
window.OUTRO_LAYOUT = outro.layout();
window.READY = true;

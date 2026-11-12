import { EseOutro } from '/core/branding/ese-outro/ese-outro.js';
import { setup, drawFilm, makeEvents, frameTexts, W, H } from './film.js';

const T = await (await fetch('timeline.json')).json();
const cfg = await (await fetch('outro.json')).json();
const MAP = await (await fetch('assets/map.json')).json();
const SITES = await (await fetch('assets/sites.json')).json();

await document.fonts.load('60px BC');
const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const IM = {};
for (const n of ['relogio_2023', 'relogio_2022', 'relogio_noite', 'floresta', 'rio_iss', 'brasilia', 'rio', 'urna'])
  IM[n] = await load(`assets/plates/${n}.jpg`);
for (let i = 0; i < 8; i++) IM['orbita_' + i] = await load(`assets/plates/orbita_${i}.jpg`);
for (let i = 0; i < 6; i++) IM['grain' + i] = await load(`assets/plates/grain${i}.png`);
IM.nuvens = await load('assets/plates/nuvens.png');
await document.fonts.ready;

const C = document.querySelector('#film');
const g = C.getContext('2d');
setup(T, MAP, SITES, IM, g);
const outro = await EseOutro.mount({ total: T.duration, config: cfg, voiceEnd: Math.max(...T.cues.map(c => c.speech_end)) });

function draw(t) {
  t = Math.max(0, Math.min(T.duration - .001, t));
  g.setTransform(1, 0, 0, 1, 0, 0);
  drawFilm(g, t);
  outro.render(t);
}
window.DUR = T.duration;
window.EV = [...makeEvents(), ...outro.events()].sort((a, b) => a.t - b.t);
window.OUTRO_LAYOUT = outro.layout();
window.OUTRO_INFO = outro.info();
window.render = draw;
window.TEXTS = t => { draw(t); return t >= T.outro.t0 ? outro.texts(t) : [...frameTexts(), ...outro.texts(t)]; };
draw(0);
window.READY = true;

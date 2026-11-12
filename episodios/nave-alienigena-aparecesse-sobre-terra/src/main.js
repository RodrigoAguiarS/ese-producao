import { EseOutro } from '/core/branding/ese-outro/ese-outro.js';
import { setup, drawFilm, makeEvents, frameTexts, W, H } from './film.js';

const T = await (await fetch('timeline.json')).json();
const cfg = await (await fetch('outro.json')).json();
const MAP = await (await fetch('assets/map.json')).json();
const CO2 = (await (await fetch('sources/co2_annmean_mlo.csv')).text()).trim().split('\n').slice(1).map(l => l.split(',').map(Number));

await Promise.all([document.fonts.load('60px BC'), document.fonts.load('24px Mono')]);
const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const names = ['dawn_bg', 'sea_bg', 'dunes_bg', 'peaks_bg', 'street_bg', 'orbit_bg', 'antenna_bg'];
const fgs = ['dawn_fg', 'street_fg', 'clouds'];
const IM = {};
for (const n of names) IM[n] = await load(`assets/plates/${n}.jpg`);
for (const n of fgs) IM[n] = await load(`assets/plates/${n}.png`);
for (let i = 0; i < 6; i++) IM['grain' + i] = await load(`assets/plates/grain${i}.png`);
await document.fonts.ready;

const C = document.querySelector('#film');
const g = C.getContext('2d');
setup(T, MAP, CO2, IM, g);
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

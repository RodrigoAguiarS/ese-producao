import { EseOutro } from '/core/branding/ese-outro/ese-outro.js';
import { setup, drawFilm, makeEvents, frameTexts } from './film.js';

const T = await (await fetch('timeline.json')).json();
const cfg = await (await fetch('outro.json')).json();
const COAST = await (await fetch('assets/coast.json')).json();
await Promise.all([document.fonts.load('400 40px Rajdhani'), document.fonts.load('600 40px Rajdhani'), document.fonts.load('20px ShareTechMono')]);
await document.fonts.ready;

const C = document.querySelector('#film');
const g = C.getContext('2d');
setup(T, COAST);
const outro = await EseOutro.mount({ total: T.duration, config: cfg, voiceEnd: Math.max(...T.cues.map(c => c.speech_end)) });

function draw(t) {
  t = Math.max(0, Math.min(T.duration - .001, t));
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

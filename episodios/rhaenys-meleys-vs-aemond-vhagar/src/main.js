// Página do episódio: filme (padrão), amostra aprovada (?sample=1) ou folha de modelos (?test=model).
import { canvas, rgba } from '/styles/cel-anime-80s/demo/cel.js';
import { makePost } from '/styles/cel-anime-80s/demo/post.js';
import { EseOutro } from '/core/branding/ese-outro/ese-outro.js';
import { W, H, TAU, clamp, hashn } from './m3.js';
const qs = new URLSearchParams(location.search);
const [sc, g] = canvas(W, H), [gc, e] = canvas(W, H), [ovc, ov] = canvas(W, H);
const post = makePost(document.getElementById('gl'));
const RAW = { bloom: 0, halo: 0, soft: 0, flick: 0, lift: 0, contrast: 0, fade: 0, sat: 1, tint: [1, 1, 1], scan: 0, grille: 0, bleed: 1, rshift: 0, glow: 0, corner: 0, noiseA: 0, power: 1, track: 0, expo: 1 };
const FILM = !qs.get('test') && !qs.get('sample');
const mod = await import(qs.get('test') === 'model' ? './modelsheet.js' : qs.get('sample') ? './sample.js' : './film.js');
await mod.init?.(g, e);
const ff = new FontFace('ESE Barlow', 'url(/core/branding/ese-outro/fonts/BarlowCondensed-SemiBold.ttf)', { weight: '600' });
document.fonts.add(await ff.load()); await document.fonts.load('600 54px "ESE Barlow"');

let T = null, outro = null;
if (FILM) {
  T = await (await fetch('timeline.json')).json();
  const cfg = await (await fetch('outro.json')).json();
  outro = await EseOutro.mount({ total: T.duration, config: cfg, voiceEnd: Math.max(...T.cues.map(c => c.speech_end)) });
  window.OUTRO_LAYOUT = outro.layout();
}

// —— legendas na fita (STYLE §4): creme, contorno escuro grosso, sombra suave; duas linhas no máximo, fora da coluna de ícones ——
const SUB = { size: 56, y: 1330, maxW: 820, cx: 500 };
function wrap(ctx, text) { const words = text.split(' '), out = []; let cur = ''; for (const w of words) { const t2 = cur ? cur + ' ' + w : w; if (ctx.measureText(t2).width > SUB.maxW && cur) { out.push(cur); cur = w; } else cur = t2; } if (cur) out.push(cur); return out; }
function subtitles(t) {
  ov.clearRect(0, 0, W, H);
  if (!T || qs.get('nosub')) return;
  const c = T.cues.find(c => c.display !== 'question' && t >= c.t0 && t < c.t1); if (!c) return;
  ov.font = `600 ${SUB.size}px "ESE Barlow"`; ov.textAlign = 'center'; ov.textBaseline = 'middle'; ov.lineJoin = 'round';
  const lines = wrap(ov, c.text), lh = SUB.size * 1.12, y0 = SUB.y - (lines.length - 1) * lh;
  lines.forEach((l, i) => { const y = y0 + i * lh;
    ov.fillStyle = 'rgba(10,4,18,.55)'; ov.fillText(l, SUB.cx + 4, y + 5);
    ov.strokeStyle = '#1a0c22'; ov.lineWidth = 10; ov.strokeText(l, SUB.cx, y); ov.fillStyle = '#fff0a0'; ov.fillText(l, SUB.cx, y); });
}
// —— título cromado acendendo a 12 fps, com faixa de luz e glint em estrela (STYLE §4) ——
const TITLE = ['A QUEDA DA', 'RAINHA VERMELHA'], TB = { x: 540, y: 560 };
let titleBox = null;
function title(t, k0 = mod.KEY?.title, k1 = mod.KEY?.titleEnd) {
  titleBox = null; if (!FILM || t < k0 || t >= k1) return;
  const lt = t - k0, step = Math.floor(lt * 12), on = step < 6 ? (hashn(step * 7.3) > .45 ? 1 : 0) : 1;
  const out = clamp((k1 - t) / .25);
  if (!on) return;
  g.save(); e.save();
  const sizes = [78, 112], ys = [TB.y - 70, TB.y + 40];
  let x0 = W, x1 = 0, y0 = H, y1 = 0;
  TITLE.forEach((s, i) => {
    for (const ctx of [g, e]) { ctx.save(); ctx.translate(TB.x, ys[i]); ctx.transform(1, 0, -.22, 1, 0, 0); ctx.font = `600 ${sizes[i]}px "ESE Barlow"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.globalAlpha = out;
      if (ctx === g) {
        ctx.strokeStyle = '#ff3a7a'; ctx.lineWidth = 16; ctx.strokeText(s, 0, 0);
        ctx.strokeStyle = '#1a0a2a'; ctx.lineWidth = 9; ctx.strokeText(s, 0, 0);
        const gr = ctx.createLinearGradient(0, -sizes[i] * .5, 0, sizes[i] * .5);   // céu → linha branca → violeta → rosa → ouro
        gr.addColorStop(0, '#7fc8ff'); gr.addColorStop(.46, '#e8f4ff'); gr.addColorStop(.5, '#ffffff'); gr.addColorStop(.54, '#7a4ab8'); gr.addColorStop(.78, '#ff6aa8'); gr.addColorStop(1, '#ffd070');
        ctx.fillStyle = gr; ctx.fillText(s, 0, 0);
        const sweep = ((lt * .9) % 1.4) - .2, wd = ctx.measureText(s).width;   // faixa de luz
        ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(-wd / 2 + sweep * wd, -sizes[i], 26, sizes[i] * 2);
      } else { ctx.strokeStyle = 'rgba(255,90,150,.9)'; ctx.lineWidth = 22; ctx.strokeText(s, 0, 0); ctx.fillStyle = 'rgba(255,220,240,.6)'; ctx.fillText(s, 0, 0); }
      ctx.restore(); }
    g.font = `600 ${sizes[i]}px "ESE Barlow"`; const wd = g.measureText(s).width;
    x0 = Math.min(x0, TB.x - wd / 2 - 30); x1 = Math.max(x1, TB.x + wd / 2 + 30); y0 = Math.min(y0, ys[i] - sizes[i] * .6); y1 = Math.max(y1, ys[i] + sizes[i] * .6);
  });
  const gl = clamp(1 - Math.abs(lt - 1.1) / .25);   // glint em estrela
  if (gl > 0) { const gx = TB.x + 300, gy = ys[1] - 40; e.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { e.save(); e.translate(gx, gy); e.rotate(i * Math.PI / 4); e.fillStyle = rgba('#ffffff', gl); e.beginPath(); e.moveTo(-160 * gl, 0); e.lineTo(0, -4); e.lineTo(160 * gl, 0); e.lineTo(0, 4); e.fill(); e.restore(); } }
  g.restore(); e.restore();
  // o título só conta como lido depois de firmar (o acendimento piscante a 12 fps vem antes)
  if (step >= 6) titleBox = { id: 'titulo', text: TITLE.join(' '), x0: Math.max(0, x0), y0: Math.max(0, y0), x1: Math.min(W, x1), y1: Math.min(H, y1) };
}
function render(t) {
  for (const x of [g, e]) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none'; }
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H); e.fillStyle = '#000'; e.fillRect(0, 0, W, H);
  const over = mod.draw(t, g, e, ov) || {};
  title(t);
  subtitles(t);
  const crt = {};
  if (FILM && mod.KEY) { const k = mod.KEY.tape; if (t >= k && t < k + .3) crt.track = 1 - (t - k) / .3; }   // ruído de tracking no corte 8 → 9
  post.render(sc, gc, Math.round(t * 30), ovc, qs.get('raw') ? RAW : { ...crt, ...over });
  if (outro) outro.render(t);
}
// —— eventos de som (lidos por make_audio.py a partir de events.json) ——
function events() {
  if (!FILM) return [];
  const K = mod.KEY, ev = [], add = (type, t, o = {}) => ev.push({ type, t: +t.toFixed(3), ...o });
  add('wings', 0, { who: 'M', d: 3.2, f: 2.3, v: 1 }); add('wings', 6.0, { who: 'M', d: 4, f: 2.3, v: .35 });
  add('whoosh', .25, { v: .9 }); add('title', K.title); add('rumble', 8.6, { d: 4, v: .8 });                     // J-cut: o grave de Vhagar entra antes do corte
  add('wings', 10, { who: 'V', d: 7.5, f: .35, v: 1 }); add('breath', 11.4, { who: 'V', v: .8 }); add('roar', K.roarV1, { who: 'V', d: 2.6, v: 1 });
  add('strap', 25.6); add('strap', 26.2, { v: .7 }); add('ember', 27.6, { d: 1.8, v: .8 });
  add('roar', K.scream3, { who: 'M', d: 1.6, v: 1 }); add('wings', 30, { who: 'M', d: 7.5, f: 2.7, v: .9 });
  add('whoosh', 33.0, { v: 1 }); add('dive', 34.2, { d: 2.4 }); add('fire', K.fireDive, { who: 'M', d: 1.4 });
  add('burst', K.burst, { v: .9 }); add('fire', 37.6, { who: 'M', d: 1.8 }); add('wings', 37.5, { who: 'V', d: 10, f: .5, v: .8 });
  add('roar', 40.4, { who: 'V', d: 1.8, v: 1 }); add('impact', K.impact1, { v: 1.3 }); add('claw', 41.8, { d: 1.6 }); add('roar', 42.2, { who: 'M', d: 1.2, v: .9 });
  add('fire', 42.8, { who: 'M', d: 1.6 }); add('fire', 43.6, { who: 'V', d: 1.1 }); add('whoosh', 45.1, { v: 1.1 }); add('impact', K.slam1, { v: 1.1 }); add('roar', 45.9, { who: 'M', d: .9, v: .7 });
  add('wings', 47.5, { who: 'M', d: 10, f: 2.8, v: .7 }); add('wings', 47.5, { who: 'V', d: 10, f: .32, v: .8 });
  for (let k = 0; k < 5; k++) add('pass', 48.2 + k * 1.15, { v: .6 + .1 * k });
  add('fire', K.fire6, { who: 'M', d: .8 }); add('whoosh', 54.6, { v: 1.2 }); add('impact', K.strike6, { v: 1 }); add('rip', K.strike6 + .02); add('roar', 55.2, { who: 'M', d: 1.2, v: 1 });
  add('roar', 58.2, { who: 'V', d: 2.2, v: 1.1 }); add('impact', K.grab7, { v: .9 }); add('claw', 58.6, { d: 1.2 });
  add('spiral', 60, { d: 7 }); add('fire', 61.8, { who: 'M', d: .8 }); add('fire', 64.6, { who: 'M', d: .8 }); add('roar', 63.0, { who: 'V', d: 1.6, v: .9 }); add('roar', 65.6, { who: 'M', d: 1.3, v: .9 });
  add('impact', K.split7, { v: 1.2 }); add('whoosh', 68.7, { v: 1.2 }); add('wings', 70, { who: 'M', d: 7.5, f: .7, v: .5, torn: 1 });
  add('ember', 70, { d: 10, v: .8 }); add('breath', 75.4, { who: 'R', v: .6 }); add('rumble', 77.6, { d: 2.4, v: .7 }); add('tape', K.tape, { d: .3 });
  add('wings', 80.6, { who: 'V', d: 1.4, f: .6, v: .9 }); add('bite', K.bite, { v: 1.3 }); add('roar', K.bite + .05, { who: 'M', d: 2.4, v: 1.2, scream: 1 });
  add('crack', 84.0, { v: .8 }); add('ember', 82.2, { d: 7.6, v: .6 });
  add('roar', 89.2, { who: 'M', d: 1.9, v: .45, scream: 1 });   // L-cut: o último grito atravessa o corte 9 → 10
  add('fallwind', K.fallStart, { d: 4.6 }); add('thud', K.ground, { v: .8 }); add('ember', 95, { d: 7, v: .5 }); add('wings', 98, { who: 'V', d: 4, f: .38, v: .25 });
  for (const o of outro.events()) ev.push(o);
  return ev.sort((a, b) => a.t - b.t);
}
window.EV = events();
window.TEXTS = t => { return [...(titleBox ? [titleBox] : []), ...(outro ? outro.texts(t) : [])]; };
window.render = render; window.DUR = FILM ? T.duration : (mod.DUR ?? 10);
render(parseFloat(qs.get('t') ?? '0'));
window.READY = true;

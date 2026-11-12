// E SE...? — E se um asteroide estivesse vindo em direção à Terra? O filme inteiro como dados: cada traço de giz e
// seu tempo, o painel que desliza, a única apagada, a câmera, os textos para o readcheck, as legendas e os eventos de som.
// Unidades: mundo = a lousa (x 0…6400, y 0…1700). O painel da frente (camada 'FL', unidades do painel) guarda as
// cenas 1–5 e desliza para a direita na cena 6, revelando a lousa de trás ('BK', unidades do mundo), onde ficam as
// cenas 6–11 numa grade de 3 × 2 células. Os tempos vêm da fala medida (timeline.json) e das palavras do ASR.
import { clamp, lerp, ss, eio } from '/core/lib.js';
import { Stroke, catmull, smoothKeepCorners, n1, rng, arc } from './chalk.js';
import { writeChar, writeLatin } from './hand.js';
import { PW } from './stage.js';

const SYM = { 'Δ': .86, '≈': .92, '−': .66, '↓': .62, '→': 1.02, '✓': .9, '÷': .8 };   // avanço em alturas de maiúscula

export function build(TL, W = 1080, H = 1920) {
  const S = [], TX = [], EV = [], T = {};
  const add = (arr, layer, phase = 'pre') => { for (const s of arr) { s.layer = layer; s.phase = phase; S.push(s); } return arr; };
  const text = (id, txt, layer, strokes, t1 = 1e9, pad = 8) => {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const s of strokes) for (const [x, y] of s.pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    TX.push({ id, text: txt, layer, box: [x0 - pad, y0 - pad, x1 + pad, y1 + pad], t0: Math.min(...strokes.map(s => s.t0)), t1 });
    return strokes;
  };
  // ── a fala: tempo absoluto de uma palavra (início da tomada + deslocamento do ASR)
  const CUE = Object.fromEntries(TL.cues.map(c => [c.id, c]));
  const word = (id, frag, k = 0) => {
    const c = CUE[id], w = c.words || [], base = w.length ? w[0].start : 0;
    const hits = w.filter(x => x.word.toLowerCase().includes(frag.toLowerCase()));
    if (!hits.length) throw new Error(`palavra "${frag}" não encontrada em ${id}`);
    return +(c.t0 + hits[Math.min(k, hits.length - 1)].start - base).toFixed(3);
  };
  const SC = Object.fromEntries(TL.scenes.map(s => [s.id, s]));

  // ── escrita: letras latinas pela fonte de traço único; símbolos (Δ ≈ − → ✓ ↓) pelos dados de traço (hz.js)
  const say = (txt, x, by, cap, t, o = {}) => {
    const out = []; let X = x, tt = t, i = 0;
    for (const ch of [...txt]) {
      i++;
      if (SYM[ch]) {
        const size = cap / .62, adv = cap * SYM[ch];
        const s = writeChar(ch, X + adv / 2, by - .3 * size, size, tt, { seed: (o.seed ?? 1) * 17 + i, speed: o.sspeed ?? 12, color: o.color, w: o.sw ?? .044 });
        out.push(...s); tt = s.end + .015; X += adv;
      } else {
        const s = writeLatin(ch, X, by, cap, tt, { lspeed: 60, ...o, seed: (o.seed ?? 1) * 17 + i });
        out.push(...s); if (s.length) tt = s.end + .012; X = s.x;
      }
    }
    out.end = tt; out.x = X; return out;
  };
  const sayW = (txt, cap, o = {}) => say(txt, 0, 0, cap, 0, o).x;           // largura de um texto
  const kw = { lspeed: 46 }, lab = { lspeed: 78, lw: .082 };                // palavras-chave e rótulos (rótulo mais grosso)
  // ── traços desenhados (giz branco por padrão)
  const L = (pts, t0, dur, o = {}) => { const s = new Stroke(o.smooth ? catmull(pts, 10) : pts, { kind: 'write', w: 8, color: 'white', taper: .18, taperLen: .2, land: .6, skip: .12, endSpecks: true, specks: .6, wob: 1.4, ...o }); s.t0 = t0; s.t1 = t0 + dur; return s; };
  const head = (tip, from, t0, size = 34, o = {}) => { const a = Math.atan2(tip[1] - from[1], tip[0] - from[0]); return L([[tip[0] + Math.cos(a + 2.55) * size, tip[1] + Math.sin(a + 2.55) * size], tip, [tip[0] + Math.cos(a - 2.55) * size, tip[1] + Math.sin(a - 2.55) * size]], t0, .1, { taper: .1, ...o }); };
  const arrow = (p0, p1, t0, dur, o = {}) => { const s = L([p0, p1], t0, dur, o); return [s, head(p1, p0, t0 + dur + .01, o.hs ?? 34, o)]; };
  const circle = (cx, cy, r, t0, dur, o = {}) => { const s = arc(cx, cy, r, -2.2, -2.2 + Math.PI * 2 + .12, { kind: 'write', w: 8, color: 'white', taper: .1, land: .5, skip: .1, endSpecks: true, specks: .5, wob: 1.2, seed: o.seed ?? 3, ...o }); s.t0 = t0; s.t1 = t0 + dur; return s; };
  const blob = (cx, cy, r, t0, dur, seed, o = {}) => {          // contorno irregular de rocha
    const n = 26, p = [];
    for (let i = 0; i <= n; i++) { const a = -2 + i / n * Math.PI * 2, k = 1 + .16 * (n1(i * .55, seed) - .5) * 2 + .06 * Math.sin(3 * a + seed); p.push([cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k * (o.flat ?? .9)]); }
    p.push([p[1][0] * .5 + p[0][0] * .5, p[1][1] * .5 + p[0][1] * .5]);
    return L(catmull(p, 4), t0, dur, { taper: .08, ...o });
  };
  const dashes = (p0, p1, n, t0, dur, o = {}) => {             // linha tracejada: um traço curto por segmento
    const out = []; for (let i = 0; i < n; i++) { const a = i / n, b = (i + .55) / n; out.push(L([[lerp(p0[0], p1[0], a), lerp(p0[1], p1[1], a)], [lerp(p0[0], p1[0], b), lerp(p0[1], p1[1], b)]], t0 + dur * a, dur / n * .6, { w: 6, taper: .05, ...o })); }
    return out;
  };
  const ellipseDash = (cx, cy, rx, ry, n, t0, dur, o = {}) => {
    const out = []; for (let i = 0; i < n; i++) { const a0 = i / n * Math.PI * 2, a1 = (i + .5) / n * Math.PI * 2, p = [];
      for (let k = 0; k <= 6; k++) { const a = lerp(a0, a1, k / 6); p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
      out.push(L(p, t0 + dur * i / n, dur / n * .7, { w: 6, taper: .05, ...o })); }
    return out;
  };
  const ellipse = (cx, cy, rx, ry, t0, dur, o = {}) => { const p = []; for (let k = 0; k <= 60; k++) { const a = -1.2 + k / 60 * (Math.PI * 2 + .1); p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return L(p, t0, dur, { w: 7, ...o }); };
  const rect = (x0, y0, x1, y1, t0, dur, o = {}) => L([[x0, y0 + 4], [x1, y0], [x1 + 3, y1], [x0, y1 + 2], [x0 + 2, y0 - 6]], t0, dur, { w: 6, taper: .05, ...o });
  const rectDash = (x0, y0, x1, y1, t0, dur, o = {}) => [...dashes([x0, y0], [x1, y0], 9, t0, dur * .35, o), ...dashes([x1, y0], [x1, y1], 3, t0 + dur * .35, dur * .15, o),
    ...dashes([x1, y1], [x0, y1], 9, t0 + dur * .5, dur * .35, o), ...dashes([x0, y1], [x0, y0], 3, t0 + dur * .85, dur * .15, o)];

  // ════════ CENA 1 · alarme real (painel da frente, célula A)
  const yr = add(say('2024 YR4', 130, 226, 94, .3, { ...kw, seed: 2 }), 'FL'); text('yr4', '2024 YR4', 'FL', yr);
  add([circle(915, 196, 60, yr.end + .1, .5, { seed: 5 })], 'FL');
  const orb = L([[130, 322], [420, 310], [680, 285], [838, 240]], word('S01A', 'asteroide'), .55, { smooth: true, w: 6 });
  add([orb, head([848, 236], [720, 280], orb.t1 + .02, 30)], 'FL');
  const pct = add(say('3,1 %', 170, 520, 150, word('S01A', '3') - .15, { ...kw, lspeed: 40, seed: 3 }), 'FL'); text('pct', '3,1 %', 'FL', pct);
  const ch1 = add(say('de chance', 182, 604, 54, word('S01A', 'chance') - .1, { ...lab, seed: 4 }), 'FL'); text('chance', 'de chance', 'FL', ch1);
  const yr32 = add(say('em 2032', ch1.x + 34, 604, 56, word('S01A', '2032') - .3, { ...lab, seed: 6 }), 'FL'); text('y2032', 'em 2032', 'FL', yr32);

  // ════════ CENA 2 · descartado; a segunda mão pergunta
  const strike = L([[150, 458], [420, 452], [670, 440]], word('S02A', 'descartaram') - .05, .3, { w: 9, smooth: true });
  add([strike], 'FL');
  const desc = add(say('DESCARTADO', 182, 740, 70, strike.t1 + .05, { ...kw, lspeed: 60, seed: 7 }), 'FL'); text('descartado', 'DESCARTADO', 'FL', desc);
  T.bell = word('S02A', 'Mas') - .55; EV.push({ t: T.bell, type: 'bell' });
  const kid = add(say('E SE NÃO?', 240, 905, 84, word('S02A', 'Mas') - .55, { hand: 'child', color: 'kid', lspeed: 44, seed: 8 }), 'FL');
  text('kid', 'E SE NÃO?', 'FL', kid);
  EV.push({ t: kid.end, type: 'twang' });                         // a primeira nota nasce do ponto de interrogação

  // ════════ CENA 3 · o equívoco: destruir (célula B)
  const AST = [1420, 330, 150];
  const ast = blob(AST[0], AST[1], AST[2], word('S03A', 'cinema') - .1, .6, 23, { w: 9, flat: .84 });
  const cr = [circle(1488, 392, 24, ast.t1 + .02, .14, { w: 5, seed: 12, ry: 18 })];
  const EARTH_B = [2010, 650, 74];
  const eB = circle(EARTH_B[0], EARTH_B[1], EARTH_B[2], ast.t1 + .3, .45, { seed: 14 });
  add([ast, ...cr, eB], 'FL');
  const destr = add(say('DESTRUIR', 1210, 770, 92, word('S03A', 'explodir') - .2, { ...kw, seed: 9 }), 'FL');
  text('destruir', 'DESTRUIR', 'FL', destr);
  const rays = [], frag = [], fragArr = [];
  { const R = rng(41), t0 = word('S03A', 'rocha') - .05;
    // a rocha racha: quatro fissuras em zigue-zague do centro até a borda (sem raios, que liam como patas)
    [[-2.6, 0], [-.9, .05], [.5, .1], [1.9, .15]].forEach(([a, dt], i) => { const p = []; for (let k = 0; k <= 5; k++) { const r = AST[2] * (.08 + .9 * k / 5), j = (k % 2 ? 1 : -1) * .22 * (k > 0 && k < 5); p.push([AST[0] + Math.cos(a + j) * r, AST[1] + Math.sin(a + j) * r * .9]); }
      rays.push(L(p, t0 + dt * 1.2, .16, { w: 6, taper: .2 })); });
    const FP = [[1640, 210, 30], [1700, 330, 24], [1660, 440, 34], [1770, 260, 20], [1790, 400, 26], [1600, 520, 22]];
    const tf = word('S03A', 'Mas') + .1;
    FP.forEach(([x, y, r], i) => frag.push(blob(x, y, r, tf + i * .09, .1, 50 + i, { w: 6 })));
    const ta = word('S03A', 'espalhar') + .2;
    FP.forEach(([x, y], i) => { const dx = EARTH_B[0] - x, dy = EARTH_B[1] - y, d = Math.hypot(dx, dy), u = (d - EARTH_B[2] - 26) / d;
      fragArr.push(...arrow([x + dx * .18, y + dy * .18], [x + dx * u, y + dy * u], ta + i * .2, .22, { w: 5, hs: 22 })); });
  }
  add(rays, 'FL'); add(frag, 'FL'); add(fragArr, 'FL');
  EV.push({ t: rays[0].t0, type: 'burst' });

  // ════════ CENA 4 · uma passada do apagador; no mesmo lugar: desviar, e o empurrão em laranja
  T.wipe0 = +(CUE.S03A.speech_end + .22).toFixed(3); T.wipe1 = T.wipe0 + .95;
  EV.push({ t: T.wipe0, type: 'wipe', d: .95 });
  const WP = [[1160, 742], [1500, 752], [1840, 726], [1900, 560], [1780, 400], [1720, 200], [1560, 110], [1330, 95], [1180, 200], [1170, 420], [1300, 400], [1420, 300], [1540, 420], [1560, 560], [1880, 460], [1960, 590]];
  const wipe = { t0: T.wipe0, t1: T.wipe1, w: 280, path: catmull(WP, 10) };
  [destr, rays, frag, fragArr].forEach(a => a.forEach(s => s.wiped = true));
  TX.find(q => q.id === 'destruir').t1 = T.wipe0 + .3;
  // a rota de colisão, tracejada, enquanto a voz diz qual é a estratégia (a nova rota vai se afastar dela)
  add(dashes([1560, 410], [1938, 610], 7, word('S04A', 'estratégia'), .7, { w: 5 }), 'FL', 'post');
  const desv = add(say('DESVIAR', 1210, 770, 92, word('S04A', 'desviar') - .05, { ...kw, seed: 10 }), 'FL', 'post'); text('desviar', 'DESVIAR', 'FL', desv);
  const push = arrow([1228, 548], [1300, 454], word('S04B', 'empurr') - .05, .2, { color: 'orange', w: 9, hs: 28 });
  add(push, 'FL', 'post');
  const newPath = dashes([1585, 300], [2160, 470], 8, word('S04B', 'pequeno'), .6, {});
  add(newPath, 'FL', 'post');
  const pc = add(say('pequeno e cedo', 1215, 860, 50, word('S04B', 'pequeno') + .1, { ...lab, seed: 15 }), 'FL', 'post'); text('cedo', 'pequeno e cedo', 'FL', pc);

  // ════════ CENA 5 · a conta do tempo (linha de baixo do painel da frente)
  const est = add(say('estimativa simples', 232, 1150, 56, Math.max(word('S05A', 'estimativa') + .05, SC.s05.t0 + .95), { ...lab, seed: 20 }), 'FL'); text('estim', 'estimativa simples', 'FL', est);
  const FY = 1340, FC = 124;
  let fx = 230;
  const fDes = add(say('desvio', fx, FY, FC, word('S05A', 'desvio') - .1, { ...kw, seed: 21 }), 'FL'); fx = fDes.x + FC * .35;
  const fAp = add(say('≈', fx, FY, FC, word('S05A', 'cerca') - .05, { seed: 22 }), 'FL'); fx = fAp.x + FC * .3;
  const f3 = add(say('3', fx, FY, FC, word('S05A', 'três') - .05, { ...kw, seed: 23 }), 'FL'); fx = f3.x + FC * .3;
  const fx1 = add(say('×', fx, FY, FC, word('S05A', 'vezes') - .02, { ...kw, seed: 24 }), 'FL'); fx = fx1.x + FC * .3;
  const dvX = fx;
  const fDv = add(say('Δv', fx, FY, FC, word('S05A', 'mudança') - .05, { ...kw, color: 'orange', seed: 25 }), 'FL'); fx = fDv.x + FC * .3;
  const fx2 = add(say('×', fx, FY, FC, word('S05A', 'vezes', 1) - .02, { ...kw, seed: 26 }), 'FL'); fx = fx2.x + FC * .3;
  const tX = fx;
  const fT = add(say('t', fx, FY, FC, word('S05A', 'tempo') - .05, { ...kw, seed: 27 }), 'FL');
  text('f-desvio', 'desvio ≈ 3 ×', 'FL', [...fDes, ...fAp, ...f3, ...fx1]); text('f-dv', 'Δv × t', 'FL', [...fDv, ...fx2, ...fT]);
  const uV = add(say('velocidade', dvX - 30, FY + 112, 52, word('S05A', 'velocidade') - .1, { ...lab, seed: 28 }), 'FL'); text('l-vel', 'velocidade', 'FL', uV);
  const uT = add(say('tempo', tX - 40, FY + 196, 52, word('S05A', 'tempo') + .05, { ...lab, seed: 29 }), 'FL'); text('l-tempo', 'tempo', 'FL', uT);
  add([L([[dvX, FY + 34], [dvX + 160, FY + 30]], uV[0].t0 - .12, .12, { color: 'orange', w: 6 })], 'FL');
  T.fEnd = Math.max(fx + 80, uT.x + 40);

  // ════════ CENA 6 · o painel desliza: a prova, DART (lousa de trás, célula D)
  T.slide0 = SC.s06.t0 + .05; T.slide1 = T.slide0 + .9;
  EV.push({ t: T.slide0, type: 'slide', d: .9 });
  const y22 = add(say('2022', 150, 220, 90, word('S06A', '2022') + .05, { ...kw, seed: 30 }), 'BK'); text('y2022', '2022', 'BK', y22);
  const DID = [430, 540, 196];
  const did = circle(DID[0], DID[1], DID[2], word('S06A', '2022') + .55, .6, { seed: 31, w: 9 });
  const orbD = ellipseDash(DID[0], DID[1], 440, 140, 18, did.t1 + .05, .7);
  const DIM = [DID[0] + 440 * Math.cos(-.44), DID[1] + 140 * Math.sin(-.44), 40];
  const dim = circle(DIM[0], DIM[1], DIM[2], orbD[orbD.length - 1].t1 + .03, .25, { seed: 32 });
  add([did, ...orbD, dim], 'BK');
  const ts = word('S06A', 'sonda');                                   // a nave: um corpo e dois painéis
  const DX = 990, DY = 760, dart = [rect(DX - 22, DY - 20, DX + 22, DY + 20, ts, .28, { w: 6 }), rect(DX - 100, DY - 9, DX - 30, DY + 9, ts + .3, .2, { w: 5 }), rect(DX + 30, DY - 9, DX + 100, DY + 9, ts + .52, .2, { w: 5 })];
  add(dart, 'BK');
  const dName = add(say('DART', 600, 875, 58, word('S06A', 'DART'), { ...kw, seed: 33 }), 'BK'); text('dart', 'DART', 'BK', dName);
  const dKg = add(say('~600 kg', dName.x + 36, 875, 50, word('S06A', '600') - .05, { ...lab, seed: 34 }), 'BK'); text('dkg', '~600 kg', 'BK', dKg);
  const hit = arrow([DX - 18, DY - 34], [DIM[0] + 18, DIM[1] + 46], word('S06A', 'acertou') - .05, .26, { color: 'orange', w: 9, hs: 30 });
  add(hit, 'BK'); EV.push({ t: hit[1].t1, type: 'impact' });
  const kms = add(say('6 km/s', 900, 610, 50, word('S06A', 'segundo') - .55, { ...lab, seed: 35 }), 'BK'); text('kms', '6 km/s', 'BK', kms);
  const dimN = add(say('Dimorphos', 470, 330, 48, word('S06A', 'Dimorphos') - .05, { ...lab, seed: 36 }), 'BK'); text('dimn', 'Dimorphos', 'BK', dimN);
  const dimM = add(say('≈ 150 m', dimN.x + 22, 330, 48, word('S06B', '150') - .05, { ...lab, seed: 37 }), 'BK'); text('dimm', '≈ 150 m', 'BK', dimM);
  const sr = add(say('teste: sem risco', 500, 220, 48, word('S06B', 'metros') + .15, { ...lab, seed: 38 }), 'BK'); text('semrisco', 'teste: sem risco', 'BK', sr);

  // ════════ CENA 7 · medido (célula E)
  const med = add(say('MEDIDO', 1300, 222, 80, word('S07A', 'Medido') - .05, { ...kw, seed: 40 }), 'BK'); text('medido', 'MEDIDO', 'BK', med);
  add([rect(1270, 120, med.x + 30, 262, med.end + .04, .35, { w: 6 })], 'BK');
  const orbL = add(say('órbita:', 1290, 400, 64, word('S07A', 'órbita') - .05, { ...lab, seed: 41 }), 'BK');
  const orbV = add(say('−33 min', orbL.x + 30, 400, 64, word('S07A', '33') - .1, { ...kw, seed: 42 }), 'BK');
  text('orbita', 'órbita: −33 min', 'BK', [...orbL, ...orbV]);
  const OC = [1560, 600], o1 = ellipseDash(OC[0], OC[1], 270, 88, 16, word('S07A', 'encurtou') - .1, .55, { w: 5 }), o2 = ellipse(OC[0], OC[1], 225, 72, o1[o1.length - 1].t1 + .04, .4);
  const odid = circle(OC[0], OC[1], 34, o1[0].t0 - .2, .18, { seed: 43, w: 6 });
  add([odid, ...o1, o2], 'BK');
  const ex = add(say('exagerado', 1830, 610, 40, o2.t1 + .1, { ...lab, seed: 44 }), 'BK'); text('exag', 'exagerado', 'BK', ex);
  const dP = [OC[0] + 225, OC[1] - 6];
  add([circle(dP[0], dP[1], 18, word('S07A', 'detritos') - .3, .12, { w: 5, seed: 45 })], 'BK');
  const spray = []; for (let i = 0; i < 6; i++) { const a = -1.9 + i * .34; spray.push(L([[dP[0] + Math.cos(a) * 28, dP[1] + Math.sin(a) * 28], [dP[0] + Math.cos(a) * 70, dP[1] + Math.sin(a) * 70]], word('S07A', 'detritos') - .1 + i * .05, .06, { w: 4 })); }
  add(spray, 'BK');
  const detr = add(say('detritos', 1840, 470, 44, word('S07A', 'detritos') + .15, { ...lab, seed: 46 }), 'BK'); text('detritos', 'detritos', 'BK', detr);
  const m1 = add(say('Δv', 1290, 830, 88, word('S07A', 'multiplicaram') - .1, { ...kw, color: 'orange', seed: 47 }), 'BK');
  const m2 = add(say('× 2 a 5', m1.x + 30, 830, 88, word('S07A', 'duas') - .1, { ...kw, seed: 48 }), 'BK');
  text('mult', 'Δv × 2 a 5', 'BK', [...m1, ...m2]);

  // ════════ CENA 8 · a hipótese (célula F): o giz laranja como régua sobre o diâmetro da Terra
  T.whip = SC.s08.t0 + .02; EV.push({ t: T.whip, type: 'whip' });
  const ER = [2770, 560, 260];
  const earth = circle(ER[0], ER[1], ER[2], T.whip + .45, .6, { seed: 50, w: 9 });
  add([earth], 'BK');
  const hyp = add(say('ESTIMATIVA', 2350, 196, 60, word('S08A', 'hipótese') - .1, { ...kw, lspeed: 60, seed: 51 }), 'BK'); text('estimativa', 'ESTIMATIVA', 'BK', hyp);
  add(rectDash(2322, 118, hyp.x + 28, 224, hyp.end + .05, .5), 'BK');
  const ten = add(say('10 anos', 2330, 304, 68, word('S08A', '10') - .1, { ...kw, seed: 52 }), 'BK'); text('10anos', '10 anos', 'BK', ten);
  const dia = L([[ER[0] - ER[2] + 4, ER[1]], [ER[0] + ER[2] - 4, ER[1] - 3]], word('S08A', 'golpe') - .1, .4, { w: 6 });
  add([dia], 'BK');
  const RL = 2500 / 12742 * 2 * ER[2], RX0 = ER[0] - ER[2] + 6, RY = ER[1] + 26;       // a régua: 2.500 km sobre 12.742 km
  const tr = word('S08A', '2') - .1;
  const ruler = [L([[RX0, RY], [RX0 + RL, RY - 1]], tr, .22, { color: 'orange', w: 9, taper: .02 }),
    L([[RX0, RY - 22], [RX0, RY + 22]], tr + .24, .06, { w: 5 }), L([[RX0 + RL, RY - 22], [RX0 + RL, RY + 22]], tr + .32, .06, { w: 5 })];
  add(ruler, 'BK'); EV.push({ t: tr + .24, type: 'tick' }, { t: tr + .32, type: 'tick' });
  const km25 = add(say('~2.500 km', 2552, RY + 78, 48, tr + .45, { ...lab, seed: 53 }), 'BK'); text('km2500', '~2.500 km', 'BK', km25);
  const t13 = word('S08B', '13') - .15;
  const meta = add(say('≈ 13.000 km', ER[0] - sayW('≈ 13.000 km', 46) / 2, ER[1] - 40, 46, t13, { ...lab, seed: 54 }), 'BK'); text('meta', '≈ 13.000 km', 'BK', meta);
  const marks = []; for (let k = 2; k <= 5; k++) { const x = RX0 + RL * k; marks.push(L([[x, RY - 16], [x, RY + 16]], meta.end + .05 + (k - 2) * .16, .05, { w: 5 })); EV.push({ t: meta.end + .05 + (k - 2) * .16, type: 'tick', soft: 1 }); }
  add(marks, 'BK');
  const nav = add(say('várias naves ou décadas', 2330, 905, 42, word('S08B', 'várias') - .45, { ...lab, seed: 55 }), 'BK'); text('naves', 'várias naves ou décadas', 'BK', nav);

  // ════════ CENA 9 · ao cubo (célula G, linha de baixo)
  const sA = blob(220, 1140, 36, word('S09A', 'tamanho') - .05, .2, 60, { w: 6 });
  const sD = add(say('D', 205, 1240, 54, sA.t1 + .05, { ...kw, seed: 61 }), 'BK'); text('d1', 'D', 'BK', sD);
  const bA = blob(520, 1335, 196, word('S09A', 'dez') - .05, .55, 62, { w: 9 });
  add([sA, bA], 'BK');
  const bD = add(say('10 D', 450, 1612, 56, bA.t1 + .02, { ...kw, seed: 63 }), 'BK'); text('d10', '10 D', 'BK', bD);
  const fe = add(say('fora de escala', 760, 1640, 40, word('S09A', 'largo') + .15, { ...lab, seed: 64 }), 'BK'); text('escala', 'fora de escala', 'BK', fe);
  const ms = add(say('massa', 770, 1150, 56, word('S09A', 'massa') - .25, { ...lab, seed: 65 }), 'BK');
  const ms2 = add(say('× 1000', 770, 1252, 70, word('S09A', 'mil') - .05, { ...kw, seed: 66 }), 'BK'); text('massa', 'massa × 1000', 'BK', [...ms, ...ms2]);
  const g1 = add(say('Δv', 770, 1420, 60, word('S09A', 'rende') - .1, { ...kw, color: 'orange', seed: 67 }), 'BK');
  const g2 = add(say('÷ 1000', g1.x + 16, 1420, 60, word('S09A', 'mil', 1) - .1, { ...kw, seed: 68 }), 'BK'); text('dv1000', 'Δv ÷ 1000', 'BK', [...g1, ...g2]);

  // ════════ CENA 10 · composição (célula H)
  const dimH = add(say('≈ Dimorphos', 1300, 1566, 48, word('S10A', 'Dimorphos') - .05, { ...lab, seed: 70 }), 'BK'); text('dimh', '≈ Dimorphos', 'BK', dimH);
  const rub = []; { const R = rng(71), tR = word('S10A', 'cascalho') - .55, C = [1460, 1290];
    const PTS = [[0, 0, 34], [-58, -22, 26], [52, -30, 28], [-20, 52, 30], [44, 46, 24], [-80, 40, 22], [90, 12, 22], [6, -78, 24], [-60, -84, 20], [70, -84, 18], [-104, -18, 18], [112, -40, 16], [-30, 104, 20], [40, 102, 18], [-96, 86, 16], [100, 82, 16]];
    PTS.forEach(([dx, dy, r], i) => rub.push(blob(C[0] + dx * 1.1, C[1] + dy, r, tR + i * .045, .06, 80 + i, { w: 5, flat: .95 }))); }
  add(rub, 'BK'); EV.push({ t: rub[0].t0, type: 'gravel', d: rub[rub.length - 1].t1 - rub[0].t0 });
  const cas = add(say('cascalho solto', 1300, 1496, 50, word('S10A', 'solto') - .05, { ...lab, seed: 72 }), 'BK'); text('cascalho', 'cascalho solto', 'BK', cas);
  const hD = add(say('Δv', 1310, 1080, 58, word('S10A', 'ajudou') - .2, { ...kw, color: 'orange', seed: 73 }), 'BK');
  const hD2 = add(say('maior', hD.x + 20, 1080, 58, hD.end, { ...lab, seed: 74 }), 'BK'); text('dvmaior', 'Δv maior', 'BK', [...hD, ...hD2]);
  const rock = blob(1975, 1290, 140, word('S10B', 'rocha') - .1, .5, 75, { w: 9 });
  const hatch = []; for (let i = 0; i < 7; i++) { const o = -105 + i * 35, k = Math.sqrt(Math.max(0, 1 - (o / 130) ** 2)) * 104; hatch.push(L([[1975 + o - k * .7, 1290 + k * .7], [1975 + o + k * .7, 1290 - k * .7]], rock.t1 + .02 + i * .05, .06, { w: 4 })); }
  add([rock, ...hatch], 'BK');
  const mac = add(say('rocha maciça', 1820, 1500, 46, word('S10B', 'maciça') - .2, { ...lab, seed: 76 }), 'BK'); text('macica', 'rocha maciça', 'BK', mac);
  const qm = add(say('?', 1950, 1140, 120, word('S10B', 'resposta') - .05, { ...kw, seed: 77 }), 'BK'); text('qm', '?', 'BK', qm);
  const nm = add(say('não medido', 1830, 1572, 46, word('S10B', 'medida') - .45, { ...lab, seed: 78 }), 'BK'); text('naomed', 'não medido', 'BK', nm);

  // ════════ CENA 11 · daria tempo? (célula I) → a sala inteira
  T.panI = Math.max(nm[0].t0 + 2.25, SC.s11.t0 + .2); T.panI1 = T.panI + .5;
  const a1 = add(say('anos', 2340, 1130, 64, Math.max(T.panI1 - .05, word('S11A', 'aviso') - .3), { ...kw, seed: 80 }), 'BK');
  const a2 = add(say('→ desviar ✓', a1.x + 20, 1130, 64, Math.max(a1.end + .05, word('S11A', 'desviar') - .1), { ...kw, seed: 81 }), 'BK');
  text('anos', 'anos → desviar ✓', 'BK', [...a1, ...a2]);
  const b1 = add(say('meses', 2340, 1262, 64, word('S11A', 'meses') - .3, { ...kw, seed: 82 }), 'BK');
  const b2 = add(say('→ só simulação', 2420, 1360, 54, word('S11A', 'sobrariam') - .1, { ...lab, lspeed: 70, seed: 83 }), 'BK');
  text('meses', 'meses → só simulação', 'BK', [...b1, ...b2]);
  const tt = word('S11B', 'primeira') - .2, TC = [2880, 1520];          // um telescópio de linhas simples
  const tube = L([[TC[0] - 150, TC[1] + 30], [TC[0] + 130, TC[1] - 100], [TC[0] + 155, TC[1] - 50], [TC[0] - 125, TC[1] + 80], [TC[0] - 150, TC[1] + 30]], tt, .45, { w: 7, taper: .05 });
  const lens = L([[TC[0] + 130, TC[1] - 100], [TC[0] + 160, TC[1] - 112], [TC[0] + 186, TC[1] - 58], [TC[0] + 155, TC[1] - 50]], tt + .47, .16, { w: 6 });
  const legs = [L([[TC[0] - 10, TC[1] + 40], [TC[0] - 80, TC[1] + 160]], tt + .65, .1, { w: 6 }), L([[TC[0] - 10, TC[1] + 40], [TC[0] + 10, TC[1] + 166]], tt + .76, .1, { w: 6 }), L([[TC[0] - 10, TC[1] + 40], [TC[0] + 80, TC[1] + 158]], tt + .87, .1, { w: 6 })];
  add([tube, lens, ...legs], 'BK');
  const vc = add(say('ver cedo', 2330, 1600, 54, word('S11B', 'telescópio') - .15, { ...lab, seed: 84 }), 'BK'); text('vercedo', 'ver cedo', 'BK', vc);
  T.wide0 = TL.question_at + .05; T.wide1 = T.wide0 + 1.3;
  T.DUR = TL.duration;

  // ── o painel da frente: desliza para a direita na cena 6 e fica sobre o painel direito
  const slideX = t => PW * eio(clamp((t - T.slide0) / (T.slide1 - T.slide0)));

  // ── câmera: chaves [t, caixa no mundo] → enquadramento frontal que cabe a caixa na faixa de leitura (y 300–1240 da tela)
  const ZT = 300, ZB = 1240, ZW = 940;
  const fit = ([x0, y0, x1, y1]) => { const s = Math.min(ZW / (x1 - x0), (ZB - ZT) / (y1 - y0)); return [(x0 + x1) / 2, (y0 + y1) / 2 + (H / 2 - (ZT + ZB) / 2) / s, s]; };
  const WIDE = [3200, 850 + (H / 2 - 400) * 6900 / 1000, 1000 / 6900];   // lousa no terço de cima; a pergunta da vinheta fica abaixo
  const BOX = {
    c1: [120, 100, 760, 300], A: [100, 95, 1010, 960], A2: [130, 110, 990, 955], B: [1150, 95, 2200, 890],
    F1: [170, 1060, 1180, 1500], F2: [170, 1050, Math.max(1700, T.fEnd), 1560],
    D: [100, 90, 1160, 920], D2: [440, 250, 1170, 900], E: [1210, 90, 2260, 900], F: [2290, 100, 3270, 940],
    G: [110, 990, 1160, 1680], Hh: [1200, 990, 2250, 1680], I: [2290, 990, 3270, 1690],
  };
  const K = (t, b) => [t, ...(Array.isArray(b) && b.length === 3 ? b : fit(BOX[b] || b))];
  const s3 = SC.s03.t0, s5 = Math.max(SC.s05.t0 + .5, pc[0].t0 + 2.6), s6 = SC.s06.t0 - .02, s7 = SC.s07.t0, s9 = Math.max(SC.s09.t0, nav[0].t0 + 3.15);
  const shots = [
    { t0: 0, keys: [K(0, 'c1'), K(yr.end - .2, 'c1'), K(yr.end + 1.4, 'A'), K(SC.s02.t0 + .4, 'A'), K(s3 + .2, 'A2'), K(s3 + .45, 'A2'), K(s3 + 1.35, 'B'), K(s5, 'B')] },
    { t0: s5, keys: [K(s5, 'F1'), K(word('S05A', 'mudança') - .45, 'F1'), K(word('S05A', 'mudança') + .35, 'F2'), K(s6, 'F2')] },
    { t0: s6, keys: [K(s6, 'D'), K(word('S06A', 'acertou') - .8, 'D'), K(word('S06A', 'acertou') + .1, 'D2'), K(word('S06B', 'pequena') + .4, 'D2'), K(word('S06B', '150') - .3, 'D'), K(s7 + .05, 'D'), K(s7 + .85, 'E'), K(SC.s08.t0, 'E')] },
    { t0: T.whip, keys: [K(T.whip, 'E'), K(T.whip + .42, 'F'), K(s9, 'F')] },
    { t0: s9, keys: [K(s9, 'G'), K(SC.s10.t0 + .25, 'G'), K(SC.s10.t0 + 1.0, 'Hh'), K(T.panI, 'Hh'), K(T.panI1, 'I'), K(T.wide0, 'I'), K(T.wide1, WIDE), K(T.DUR, WIDE)] },
  ];
  shots.forEach((s, i) => s.t1 = i + 1 < shots.length ? shots[i + 1].t0 : 1e9);
  T.shots = shots.map(s => +s.t0.toFixed(2));
  const camAt = t => {
    let i = 0; while (i + 1 < shots.length && t >= shots[i + 1].t0) i++;
    const Kk = shots[i].keys; let k = 0; while (k + 1 < Kk.length - 1 && t > Kk[k + 1][0]) k++;
    const a = Kk[k], b = Kk[Math.min(Kk.length - 1, k + 1)], u = b[0] > a[0] ? eio(clamp((t - a[0]) / (b[0] - a[0]))) : 1;
    // na puxada final a escala muda em log, para o movimento parecer constante
    const s = Math.exp(lerp(Math.log(a[3]), Math.log(b[3]), u));
    return { cx: lerp(a[1], b[1], u), cy: lerp(a[2], b[2], u), s, shot: i };
  };

  // ── legendas: cada fala em blocos de até duas linhas, divididos em fim de frase/vírgula, tempo pela parcela de caracteres
  const SUBS = [];
  for (const c of TL.cues) {
    if (c.display === 'question') continue;
    const parts = c.text.split(/(?<=[.:?!])\s+/).map(s => s.trim()).filter(Boolean);       // ponto seguido de espaço (2.500 não quebra)
    const blocks = []; for (const p of parts) { const last = blocks[blocks.length - 1]; if (last && (last + ' ' + p).length <= 62) blocks[blocks.length - 1] = last + ' ' + p; else blocks.push(p); }
    const tot = blocks.reduce((a, b) => a + b.length, 0); let acc = 0;
    blocks.forEach((b, k) => { const a = k ? c.t0 + (c.speech_end - c.t0) * acc / tot - .05 : c.t0; acc += b.length; SUBS.push({ id: c.id + '-' + k, t0: a, t1: c.t1, text: b }); });
  }
  for (let i = 0; i + 1 < SUBS.length; i++) SUBS[i].t1 = Math.min(SUBS[i].t1, SUBS[i + 1].t0);

  // ── som: um evento por traço visível, com comprimento, cor e posição no quadro
  for (const st of S) {
    if (st.t1 <= 0 || st.t0 >= T.DUR) continue;
    const c = camAt((st.t0 + st.t1) / 2), p = st.at(st.len / 2), x = p[0] + (st.layer === 'FL' ? slideX(st.t0) : 0);
    const sx = (x - c.cx) * c.s / W * 2, sy = (p[1] - c.cy) * c.s / H * 2;
    if (Math.abs(sx) > 1.15 || Math.abs(sy) > 1.1) continue;                     // fora do quadro: não se ouve
    EV.push({ t: +st.t0.toFixed(3), type: 'chalk', d: +(st.t1 - st.t0).toFixed(3), len: Math.round(st.len * c.s), color: st.color, pan: +clamp(sx * .5, -.6, .6).toFixed(2), big: st.w > 8.5 ? 1 : 0 });
  }
  for (const c of TL.cues) EV.push({ t: c.t0, type: 'vo', id: c.id });
  EV.push({ t: T.wide0, type: 'wide' });
  EV.sort((a, b) => a.t - b.t);
  return { S, TX, EV, SUBS, T, wipe, slideX, camAt, shots, DUR: T.DUR };
}

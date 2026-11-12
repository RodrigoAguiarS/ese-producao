// Eventos sonoros e instantes de ação do episódio, derivados da timeline (fonte única de tempos para a imagem e para o áudio).
// Os tipos são interpretados por tools/make_audio.py; os eventos da vinheta (ese-*) vêm do componente oficial.
export function hits(T) {
  const cue = id => T.takes.find(c => c.id === id);
  const word = (id, re) => { const w = cue(id).words.find(x => re.test(x.w)); return w ? w.t0 : null; };
  const scene = i => T.scenes[i - 1];
  const ev = [];
  const add = (t, type, o = {}) => ev.push({ t: +t.toFixed(3), type, ...o });
  const fieldOff = cue('s02_1').t0 - .8;
  // cena 1: o furo de luz abre, a lâmpada acende, as cascas verde-água acendem em sequência na palavra "escudo"
  add(.05, 'sun-open'); add(.45, 'lamp');
  const tShield = word('s01_2', /escudo/i) ?? cue('s01_2').t0 + .3;
  for (let i = 0; i < 6; i++) add(tShield + i * .16, 'shield', { i });
  add(2.3, 'strip');
  // virada: a lâmpada verde-água apaga (silêncio logo depois)
  add(fieldOff, 'off');
  // cena 2
  add(cue('s02_1').t0 + .1, 'strip'); add(cue('s02_2').t0 + .2, 'strip');
  // cena 3: um satélite falha (os outros seguem)
  add(scene(3).t0, 'whoosh', { dur: .7, kind: 'dissolve' });
  const tF = word('s03_2', /falhar/i) ?? cue('s03_2').t0 + 1.5;
  add(cue('s03_2').t0 + .3, 'strip'); add(tF, 'fail');
  // cena 4: curtain, a agulha perde a referência, rack focus para o GPS
  add(scene(4).t0, 'whoosh', { dur: 1.0, kind: 'curtain' });
  add(cue('s04_1').t0 + .1, 'strip'); add(cue('s04_1').t0 + .15, 'needle');
  add(cue('s04_2').t0 + .1, 'rack'); add(cue('s04_2').t0 + .2, 'strip');
  // cena 5: colisões na alta atmosfera (pontos determinísticos)
  add(scene(5).t0, 'whoosh', { dur: .7, kind: 'dissolve' });
  for (let i = 0; i < 14; i++) add(scene(5).t0 + .8 + i * .43 + ((i * 7) % 5) * .05, 'ping', { v: (i * 3) % 4 });
  // cena 6: íris, aurora muda
  add(scene(6).t0, 'whoosh', { dur: .9, kind: 'iris' });
  add(cue('s06_1').t0 + .5, 'aurora'); add(cue('s06_1').t0 + 1.2, 'strip');
  // cena 7: luz apaga e acende (dip), relógio de 24 marcas, ícones nas palavras
  add(scene(7).t0 - .05, 'dip', { dur: .8 });
  const s7 = scene(7), dt = (s7.t1 - s7.t0 - .6) / 24;
  for (let i = 0; i < 24; i++) add(s7.t0 + .3 + i * dt, 'tick', { i, big: i % 6 === 0 });
  add(s7.t0 + 1.0, 'strip'); add(s7.t0 + 1.2, 'strip');
  for (const [k, re] of [[0, /sat/i], [1, /avia/i], [2, /energ/i]]) add(word('s07_2', re) ?? cue('s07_2').t0 + k * .8, 'icon', { i: k });
  // cena 8: curtain; a lâmpada acende de novo (cascas de dentro para fora)
  add(scene(8).t0, 'whoosh', { dur: 1.0, kind: 'curtain' });
  const tR = word('s08_1', /campo/i) ?? cue('s08_1').t0 + .4;
  for (let i = 0; i < 6; i++) add(tR + .05 + i * .22, 'on', { i });
  return { fieldOff, tShield, tF, tR, events: ev };
}

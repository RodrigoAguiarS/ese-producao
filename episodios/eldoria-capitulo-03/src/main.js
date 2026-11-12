// Página do episódio: filme (padrão) ou folhas de modelo da série (?sheet=1|2 do Cap. 1; ?sheet=3|4 do grupo, Cap. 2; ?sheet=5 céu e Iros, Cap. 3).
const qs = new URLSearchParams(location.search), s = +qs.get('sheet');
if (s >= 5) await import('./serie/sheet3.js'); else if (s >= 3) await import('./serie/sheet2.js'); else if (s) await import('./serie/sheet.js'); else await import('./film.js');

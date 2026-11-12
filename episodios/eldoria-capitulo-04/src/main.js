// Página do episódio: filme (padrão) ou folhas de modelo da série (?sheet=1|2 do Cap. 1; ?sheet=3|4 Cap. 2; ?sheet=5 Cap. 3; ?sheet=6 Thessa e a muralha, Cap. 4).
const qs = new URLSearchParams(location.search), s = +qs.get('sheet');
if (s >= 6) await import('./serie/sheet4.js'); else if (s >= 5) await import('./serie/sheet3.js'); else if (s >= 3) await import('./serie/sheet2.js'); else if (s) await import('./serie/sheet.js'); else await import('./film.js');

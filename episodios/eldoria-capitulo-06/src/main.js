// Página do episódio: filme (padrão) ou folhas de modelo da série (?sheet=1|2 Cap. 1; 3|4 Cap. 2; 5 Cap. 3; 6 Cap. 4; 7|8 Cap. 5; 9|10 Cap. 6: o Arauto e Vau-do-Ferro).
const qs = new URLSearchParams(location.search), s = +qs.get('sheet');
if (s >= 9) await import('./serie/sheet6.js'); else if (s >= 7) await import('./serie/sheet5.js'); else if (s >= 6) await import('./serie/sheet4.js'); else if (s >= 5) await import('./serie/sheet3.js'); else if (s >= 3) await import('./serie/sheet2.js'); else if (s) await import('./serie/sheet.js'); else await import('./film.js');

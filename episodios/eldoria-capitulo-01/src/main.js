// Página do episódio: filme (padrão) ou folha de modelo da série (?sheet=1|2).
const qs = new URLSearchParams(location.search);
if (qs.get('sheet')) await import('./serie/sheet.js'); else await import('./film.js');

"""Costa Natural Earth 1:110m (domínio público, já presente no Lemo) recortada à face atlântica: lon -120..50.
Sem países nem fronteiras; nenhuma linha a leste de 50° L, então a China nunca aparece em nenhuma rotação."""
from common import *
src = LIB / 'output/terra-com-aneis/src/coastlines.geojson'
G = json.loads(src.read_text(encoding='utf-8'))
lines = []
for f in G['features']:
    geo = f['geometry']
    parts = geo['coordinates'] if geo['type'] == 'MultiLineString' else [geo['coordinates']]
    for ln in parts:
        cur = []
        for lon, lat in ln:
            if -120 <= lon <= 50 and -58 <= lat <= 78:
                cur.append([round(lon, 2), round(lat, 2)])
            else:
                if len(cur) > 2: lines.append(cur)
                cur = []
        if len(cur) > 2: lines.append(cur)
# simplificação leve (a cada 2 pontos), mantendo extremos
lines = [l[::2] + ([l[-1]] if len(l) % 2 == 0 else []) for l in lines]
write('assets/coast.json', {'source': 'Natural Earth 1:110m coastline, domínio público (arquivo do Lemo)', 'clip': 'lon -120..50, lat -58..78', 'lines': lines})
print(len(lines), sum(len(l) for l in lines), 'pontos;', sha(src)[:16])

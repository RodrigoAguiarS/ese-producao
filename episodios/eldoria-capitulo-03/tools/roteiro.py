"""Gera ROTEIRO-EDITAVEL.md a partir de timeline.json (narração com tempos reais), lines.json (pronúncia) e falas-texto.json (falas de texto)."""
from common import *

T = read('timeline.json'); F = read('falas-texto.json'); L = {l['id']: l for l in read('lines.json')}
fmt = lambda x: f"{int(x // 60):02d}:{x % 60:06.3f}".replace('.', ',')
B = [s['t0'] for s in T['scenes']] + [T['duration']]
out = ['# Roteiro editável — A Última Chama de Eldoria · Capítulo 3', '',
       f"Episódio: `eldoria-capitulo-03` · duração {T['duration']:.0f} s · {len(T['scenes'])} cenas · {len(T['cues'])} falas narradas · {len(F)} falas de texto", '',
       '## Como editar', '',
       '- Altere **somente** as linhas que começam com `NOVO:`. A linha `ORIGINAL:` é referência e não deve ser mudada.',
       '- `NOVO:` é o texto exibido na caixa de diálogo. Se a pronúncia precisar ser diferente do texto, preencha `PRONÚNCIA:`; deixe vazio para falar exatamente o texto.',
       '- Não mude IDs, tempos ou a ordem. Os inícios são âncoras fixas da timeline (`tools/make_timeline.py`); as cenas visuais não dependem do texto.',
       '- **Duração máxima da fala**: cada fala narrada precisa terminar antes da fala seguinte da mesma cena ou do corte da cena (−0,2 s). Se ficar longa demais, a etapa `timeline` falha e eu aviso antes de seguir; nada é renderizado sem sua autorização.',
       '- **Falas de texto** (Iros, Nara) não têm voz: aparecem digitadas com bipes. O texto delas fica em `falas-texto.json`; trocá-lo não mexe na animação, só exige novo render e nova revisão visual (os bipes seguem o número de letras). Mantenha o tamanho parecido: cada uma precisa caber no tempo de leitura da caixa.',
       '- `l12` é a pergunta final: o mesmo texto aparece na vinheta de encerramento.',
       '- Ao terminar, salve o arquivo e me avise. Eu mostro as diferenças e só então peço autorização para gerar a narração, as legendas e o vídeo novo.', '', '---', '']
for i, s in enumerate(T['scenes']):
    out += [f"## Cena {i + 1:02d} — {s['title']}  ({fmt(s['t0'])} → {fmt(s['t1'])})", '']
    items = [('n', c) for c in T['cues'] if c['scene'] == s['id']] + [('f', f) for f in F if f['cena'] == i + 1]
    for k, it in sorted(items, key=lambda x: x[1]['t0']):
        if k == 'n':
            nxt = [c['t0'] for c in T['cues'] if c['t0'] > it['t0'] and c['scene'] == s['id']]; lim = (min(nxt) if nxt else s['t1']) - .2 - it['t0']
            l = L[it['id']]
            out += [f"### {it['id']} · Narrador" + (' · pergunta final' if it['display'] == 'question' else ''), '',
                    f"Legenda {fmt(it['t0'])} → {fmt(it['t1'])} · fala atual {it['speech_end'] - it['t0']:.2f} s · máximo ≈ {lim:.2f} s", '',
                    f"ORIGINAL: {l['text']}", f"NOVO: {l['text']}", f"PRONÚNCIA: {l.get('say', '')}", '']
            if l.get('critical_terms'): out += [f"<!-- termos conferidos pelo ASR: {', '.join(l['critical_terms'])} -->", '']
        else:
            out += [f"### {it['id']} · {it['who'].capitalize()} (texto de jogo, sem voz)", '', f"Na tela {fmt(it['t0'])} → {fmt(it['t1'])}", '', f"ORIGINAL: {it['text']}", f"NOVO: {it['text']}", '']
out += ['---', '', '## Textos de interface (somente referência)', '', 'Fazem parte das cenas em `src/film.js`. Se quiser trocar algum, me diga antes: muda só a string no código, mas exige nova revisão visual e novo readcheck.', '',
        '| Cena | Texto |', '|---|---|', '| 03 | O CÉU-ALTO · CAPÍTULO 3 (título) |', '| 05 | REGISTRO DO CÉU |', '| 06 | FORA DE HORA! |',
        '| 08 | TRÊS RASGADOS! · SOL: 2 TURNOS · NARA PROTEGE! · SOMBRA PRESA! |', '| 08 | menus: IGNIRA · DEFENDER · ITEM / ASTROLÁBIO · RUNA · ITEM / RUNA · ASTROLÁBIO · ITEM |',
        '| 08 | grupo: KAEL 40 · NARA 32 · IROS 28 |', '']
(P / 'ROTEIRO-EDITAVEL.md').write_text('\n'.join(out), encoding='utf-8'); print('ROTEIRO-EDITAVEL.md')

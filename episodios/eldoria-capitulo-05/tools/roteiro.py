"""Gera ROTEIRO-EDITAVEL.md a partir da timeline (real, ou a provisória do storyboard com --provisorio) e de lines.json (texto, pronúncia e voz)."""
import sys
from common import *
from plano import BOUNDS

PROV = '--provisorio' in sys.argv
T = read('storyboard/timeline-provisoria.json' if PROV else 'timeline.json'); L = {l['id']: l for l in read('lines.json')}
fmt = lambda x: f"{int(x // 60):02d}:{x % 60:06.3f}".replace('.', ',')
NOME = {'narrador': 'Narrador', 'kael': 'Kael', 'nara': 'Nara', 'iros': 'Iros', 'thessa': 'Thessa', 'ignira': 'Ignira'}
nn = sum(1 for c in T['cues'] if c['speaker'] == 'narrador')
out = ['# Roteiro editável — A Última Chama de Eldoria · Capítulo 5', '',
       f"Episódio: `eldoria-capitulo-05` · duração {T['duration']:.0f} s · {len(T['scenes'])} cenas · {len(T['cues'])} falas ({nn} do narrador, {len(T['cues']) - nn} de personagens)", '',
       ('> **Versão provisória (storyboard):** os tempos são estimados; a versão final sai das tomadas de voz reais.' if PROV else '> Tempos medidos nas tomadas reais (`timeline.json`).'), '',
       '## Como editar', '',
       '- Altere **somente** as linhas que começam com `NOVO:`. A linha `ORIGINAL:` é referência e não deve ser mudada.',
       '- `NOVO:` é o texto exibido na caixa de diálogo. Se a pronúncia precisar ser diferente do texto, preencha `PRONÚNCIA:`; deixe vazio para falar exatamente o texto.',
       '- Não mude IDs, tempos ou a ordem. Os inícios são âncoras fixas (`tools/plano.py`); as cenas visuais não dependem do texto, então trocar uma fala exige só nova voz, timeline, render e revisões.',
       '- **Duração máxima da fala**: cada fala precisa terminar antes da fala seguinte e do corte da cena (−0,2 s). Se ficar longa demais, a etapa `timeline` falha e eu aviso antes de seguir; nada é renderizado sem sua autorização.',
       '- `l07` é a pergunta final: o mesmo texto aparece na vinheta de encerramento.',
       '- Ao terminar, salve o arquivo e me avise. Eu mostro as diferenças e só então peço autorização para gerar a voz, as legendas e o vídeo novo.', '', '---', '']
for i, s in enumerate(T['scenes']):
    out += [f"## Cena {i + 1:02d} — {s['title']}  ({fmt(s['t0'])} → {fmt(s['t1'])})", '']
    for c in [c for c in T['cues'] if c['scene'] == s['id']]:
        nxt = [x['t0'] for x in T['cues'] if x['t0'] > c['t0'] and x['scene'] == s['id']]; lim = (min(nxt) if nxt else s['t1']) - .2 - c['t0']
        l = L[c['id']]; who = NOME[c['speaker']] + (' (fora de quadro)' if c.get('offscreen') else '')
        voz = l.get('voice', 'pt-BR-AntonioNeural (narrador do canal)')
        out += [f"### {c['id']} · {who}" + (' · pergunta final' if c['display'] == 'question' else ''), '',
                f"Legenda {fmt(c['t0'])} → {fmt(c['t1'])} · fala {'estimada' if PROV else 'atual'} {c['speech_end'] - c['t0']:.2f} s · máximo ≈ {lim:.2f} s · voz `{voz}`", '',
                f"ORIGINAL: {l['text']}", f"NOVO: {l['text']}", f"PRONÚNCIA: {l.get('say', '')}", '']
        if l.get('critical_terms'): out += [f"<!-- termos conferidos pelo ASR: {', '.join(l['critical_terms'])} -->", '']
out += ['---', '', '## Textos de interface (somente referência)', '', 'Fazem parte das cenas em `src/film.js`. Se quiser trocar algum, me diga antes: muda só a string no código, mas exige nova revisão visual e novo readcheck.', '',
        '| Cena | Texto |', '|---|---|', '| 02 | O PRIMEIRO PASSO NO AVESSO · CAPÍTULO 5 (título) |', '| 03 | janela de leitura do astrolábio: EM ELDORIA · NO AVESSO · COINCIDEM |',
        '| 08 | RASGADOS SURGIRAM! · REPELIDOS! · CAMINHO SEGURO! · SEM ESTRELAS! · DESFEITOS! |', '| 08 | menus: ESCUDO · LANÇA · ITEM / SEIVA · ARCO · ITEM / IGNIRA · DEFESA · ITEM |',
        '| 08 | grupo: KAEL · NARA · IROS · THESSA (HP/MP) |', '| 11 | janela SEPARAÇÃO (barra, sem números) |', '']
(P / 'ROTEIRO-EDITAVEL.md').write_text(chr(10).join(out), encoding='utf-8'); print('ROTEIRO-EDITAVEL.md', 'provisório' if PROV else '')

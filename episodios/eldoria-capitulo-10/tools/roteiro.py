"""Gera ROTEIRO-EDITAVEL.md a partir da timeline (real, ou a provisória do storyboard com --provisorio), de lines.json (texto, pronúncia e voz)
(Capítulo 10: com as falas só de texto de Aurin, falas-texto.json)."""
import sys
from common import *
from plano import BOUNDS

PROV = '--provisorio' in sys.argv
T = read('storyboard/timeline-provisoria.json' if PROV else 'timeline.json'); L = {l['id']: l for l in read('lines.json')}; F = read('falas-texto.json')
fmt = lambda x: f"{int(x // 60):02d}:{x % 60:06.3f}".replace('.', ',')
NOME = {'narrador': 'Narrador', 'kael': 'Kael', 'nara': 'Nara', 'iros': 'Iros', 'thessa': 'Thessa', 'ignira': 'Ignira', 'aurin': 'Aurin'}
nn = sum(1 for c in T['cues'] if c['speaker'] == 'narrador')
out = ['# Roteiro editável — A Última Chama de Eldoria · Capítulo 10', '',
       f"Episódio: `eldoria-capitulo-10` · duração {T['duration']:.0f} s · {len(T['scenes'])} cenas · {len(T['cues'])} falas com voz ({nn} do narrador, {len(T['cues']) - nn} de personagens) ", '',
       ('> **Versão provisória (storyboard):** os tempos são estimados; a versão final sai das tomadas de voz reais.' if PROV else '> Tempos medidos nas tomadas reais (`timeline.json`).'), '',
       '## Como editar', '',
       '- Altere **somente** as linhas que começam com `NOVO:`. A linha `ORIGINAL:` é referência e não deve ser mudada.',
       '- `NOVO:` é o texto exibido na caixa de diálogo. Se a pronúncia precisar ser diferente do texto, preencha `PRONÚNCIA:`; deixe vazio para falar exatamente o texto.',
       '- Não mude IDs, tempos ou a ordem. Os inícios são âncoras fixas (`tools/plano.py`); as cenas visuais não dependem do texto, então trocar uma fala exige só nova voz, timeline, render e revisões.',
       '- **Duração máxima da fala**: cada fala precisa terminar antes da fala seguinte e do corte da cena (−0,2 s). Se ficar longa demais, a etapa `timeline` falha e eu aviso antes de seguir; nada é renderizado sem sua autorização.',
       '- `l06` é a pergunta final: o mesmo texto aparece na vinheta de encerramento.',
       '- `aurin1` e `aurin2` são falas **só de texto** (Aurin não tem voz, cânone do Cap. 7): aparecem na caixa com blips e não entram no `.srt`. Mantenha-as curtas (a caixa precisa ficar legível no tempo indicado).',
       '- Ignira fala pouco e nunca mente: mantenha as falas dela curtas e verdadeiras, sem revelar o que ela não poderia saber.',
       '- Personagens não dizem o nome "Arauto" (só o narrador e a interface do jogo, bíblia §5). Evite "brasa" nas falas de Kael (o ASR ouve "Brás").',
       '- Ao terminar, salve o arquivo e me avise. Eu mostro as diferenças e só então peço autorização para gerar a voz, as legendas e o vídeo novo.', '', '---', '']
for i, s in enumerate(T['scenes']):
    out += [f"## Cena {i + 1:02d} — {s['title']}  ({fmt(s['t0'])} → {fmt(s['t1'])})", '']
    items = [('v', c['t0'], c) for c in T['cues'] if c['scene'] == s['id']] + [('t', f['t0'], f) for f in F if f['cena'] == i + 1]
    for kind, _, c in sorted(items, key=lambda x: x[1]):
        if kind == 't':
            out += [f"### {c['id']} · Aurin (só texto, sem voz)", '', f"Caixa {fmt(c['t0'])} → {fmt(c['t1'])} · sem voz · blips de texto", '',
                    f"ORIGINAL: {c['text']}", f"NOVO: {c['text']}", 'PRONÚNCIA: ', '']
            continue
        nxt = [x['t0'] for x in T['cues'] if x['t0'] > c['t0'] and x['scene'] == s['id']]; lim = (min(nxt) if nxt else s['t1']) - .2 - c['t0']
        l = L[c['id']]; who = NOME[c['speaker']] + (' (fora de quadro)' if c.get('offscreen') else '')
        voz = l.get('voice', 'pt-BR-AntonioNeural (narrador do canal)')
        out += [f"### {c['id']} · {who}" + (' · pergunta final' if c['display'] == 'question' else ''), '',
                f"Legenda {fmt(c['t0'])} → {fmt(c['t1'])} · fala {'estimada' if PROV else 'atual'} {c['speech_end'] - c['t0']:.2f} s · máximo ≈ {lim:.2f} s · voz `{voz}`", '',
                f"ORIGINAL: {l['text']}", f"NOVO: {l['text']}", f"PRONÚNCIA: {l.get('say', '')}", '']
        if l.get('critical_terms'): out += [f"<!-- termos conferidos pelo ASR: {', '.join(l['critical_terms'])} -->", '']
out += ['---', '', '## Textos de interface (somente referência)', '', 'Fazem parte das cenas em `src/film.js`. Se quiser trocar algum, me diga antes: muda só a string no código, mas exige nova revisão visual e novo readcheck.', '',
        '| Cena | Texto |', '|---|---|', '| 01 | A ÚLTIMA CHAMA · CAPÍTULO 10 (título) · menu REACENDER · LIBERTAR |', '| 05 | ITENS: REGISTRO RASGADO · ESCUDO DE THESSA · ÚLTIMA BRASA |', '| 07 | ARAUTO RUBRO · HP ????? |', '| 08 | REPELIDOS! · FENDAS COBERTAS! · SOMBRA PRESA! · CAMINHO ABERTO! |', '| 11 | ARAUTO RUBRO → REFLEXO DE AURIN |', '']
(P / 'ROTEIRO-EDITAVEL.md').write_text(chr(10).join(out), encoding='utf-8'); print('ROTEIRO-EDITAVEL.md', 'provisório' if PROV else '')

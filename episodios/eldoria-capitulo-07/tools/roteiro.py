"""Gera ROTEIRO-EDITAVEL.md a partir da timeline (real, ou a provisória do storyboard com --provisorio), de lines.json (texto, pronúncia e voz)
e de falas-texto.json (as falas só de texto de Aurin)."""
import sys
from common import *
from plano import BOUNDS

PROV = '--provisorio' in sys.argv
T = read('storyboard/timeline-provisoria.json' if PROV else 'timeline.json'); L = {l['id']: l for l in read('lines.json')}; F = read('falas-texto.json')
fmt = lambda x: f"{int(x // 60):02d}:{x % 60:06.3f}".replace('.', ',')
NOME = {'narrador': 'Narrador', 'kael': 'Kael', 'nara': 'Nara', 'iros': 'Iros', 'thessa': 'Thessa', 'ignira': 'Ignira', 'aurin': 'Aurin'}
nn = sum(1 for c in T['cues'] if c['speaker'] == 'narrador')
out = ['# Roteiro editável — A Última Chama de Eldoria · Capítulo 7', '',
       f"Episódio: `eldoria-capitulo-07` · duração {T['duration']:.0f} s · {len(T['scenes'])} cenas · {len(T['cues'])} falas com voz ({nn} do narrador, {len(T['cues']) - nn} de personagens) + {len(F)} falas só de texto (Aurin)", '',
       ('> **Versão provisória (storyboard):** os tempos são estimados; a versão final sai das tomadas de voz reais.' if PROV else '> Tempos medidos nas tomadas reais (`timeline.json`).'), '',
       '## Como editar', '',
       '- Altere **somente** as linhas que começam com `NOVO:`. A linha `ORIGINAL:` é referência e não deve ser mudada.',
       '- `NOVO:` é o texto exibido na caixa de diálogo. Se a pronúncia precisar ser diferente do texto, preencha `PRONÚNCIA:`; deixe vazio para falar exatamente o texto.',
       '- Não mude IDs, tempos ou a ordem. Os inícios são âncoras fixas (`tools/plano.py`); as cenas visuais não dependem do texto, então trocar uma fala exige só nova voz, timeline, render e revisões.',
       '- **Duração máxima da fala**: cada fala precisa terminar antes da fala seguinte e do corte da cena (−0,2 s). Se ficar longa demais, a etapa `timeline` falha e eu aviso antes de seguir; nada é renderizado sem sua autorização.',
       '- `l10` é a pergunta final: o mesmo texto aparece na vinheta de encerramento.',
       '- **Aurin não tem voz** (existe só na memória): as duas falas dela são caixas de texto com blips, em `falas-texto.json`, e não entram na legenda `.srt`. A `PRONÚNCIA` delas fica vazia; se quiser que Aurin fale, me avise antes da voz para escolhermos uma.',
       '- Ao terminar, salve o arquivo e me avise. Eu mostro as diferenças e só então peço autorização para gerar a voz, as legendas e o vídeo novo.', '', '---', '']
for i, s in enumerate(T['scenes']):
    out += [f"## Cena {i + 1:02d} — {s['title']}  ({fmt(s['t0'])} → {fmt(s['t1'])})", '']
    items = [('v', c['t0'], c) for c in T['cues'] if c['scene'] == s['id']] + [('t', f['t0'], f) for f in F if f['cena'] == i + 1]
    for kind, _, c in sorted(items, key=lambda x: x[1]):
        if kind == 't':
            out += [f"### {c['id']} · Aurin (só texto, na memória)", '', f"Caixa {fmt(c['t0'])} → {fmt(c['t1'])} · sem voz · blips de texto", '',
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
        '| Cena | Texto |', '|---|---|', '| 01 | O NOME DE AURIN · CAPÍTULO 7 (título) |', '| 04 | PASSAGEM ANTIGA! |', '| 06 | AURIN (gravado na base da estátua) |', '']
(P / 'ROTEIRO-EDITAVEL.md').write_text(chr(10).join(out), encoding='utf-8'); print('ROTEIRO-EDITAVEL.md', 'provisório' if PROV else '')

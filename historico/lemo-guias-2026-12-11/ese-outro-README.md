# Vinheta de encerramento oficial — canal E SE...?

Componente reutilizável de identidade visual e sonora: uma animação de ~3 s (1080 × 1920, 30 fps) que fecha **todo** episódio novo do canal, com o logotipo oficial, o botão **INSCREVA-SE**, partículas, a Terra no horizonte e uma assinatura sonora própria. Funciona sobre qualquer estilo do Lemo-Opuscar, porque é uma camada (canvas) por cima da página do episódio e escurece o fundo dele.

Regra do canal (também em `output/PROMPT-MESTRE-E-SE.md` e `output/QUALITY-GUIDELINES-E-SE.md`): **todo novo episódio usa esta vinheta, salvo pedido expresso em contrário; a duração dela está incluída na duração total do episódio; episódios antigos não são reprocessados.**

## Em um minuto

```text
              0 s                                                         87 s      90 s
episódio:     |── cena 1 ── … ── cena 7 ──|──────── cena 8 (narrativa) ───|─ vinheta ─|
                                                   pergunta na tela ▲▲▲▲▲▲|  3 s      |
```

- O vídeo tem **de 8 a 12 cenas**; a vinheta **não é uma cena extra**: ocupa os últimos 3 s da última, dentro da duração total (90 s = ~87 s de conteúdo + 3 s de vinheta).
- A **pergunta final** ("E você, sobreviveria?") aparece nos últimos segundos da narrativa, **antes** da vinheta; a vinheta em si fica limpa: logotipo + INSCREVA-SE.
- A narração termina logo antes da assinatura sonora (que começa em `t0 + 0,35 s`).

## O que há na pasta

| Caminho | O que é |
|---|---|
| `ese-outro.js` | O componente (módulo ES, Canvas 2D). API: `EseOutro.mount`, `render(t)`, `events()`, `texts(t)`, `layout()`, `info()`; e `plan()` (puro, sem DOM) |
| `ese-outro.config.json` | Padrões (duração, logotipo, rótulo, escurecimento, semente) |
| `fonts/` | Barlow Condensed SemiBold (SIL OFL; já usada em `output/sol-apagasse-agora`) e sua licença |
| `audio/ese_outro_audio.py` | Síntese da identidade sonora + ajudantes de mixagem. Gera `ese-signature.wav` (1,8 s), `ese-pop.wav` e `ese-glint.wav` |
| `tools/plan.mjs` | Planejamento: onde começa a vinheta e se a narração cabe |
| `tools/build_preview.py` | Renderiza a prévia (3 s, ou pergunta + vinheta) com áudio |
| `tools/validate_integration.py` | Valida um episódio já renderizado (duração, 8 a 12 cenas, voz, legendas, loudness, quadros) |
| `tools/check_layout.mjs` | Confere zonas seguras do Shorts por geometria |
| `tools/selftest.py` | Testes do componente (duração, desativar, logotipo, determinismo, som) |
| `tools/render_overlay.mjs`, `tools/apply_outro.py` | Modo de montagem final: aplica a vinheta sobre um MP4 já renderizado |
| `preview/index.html` | Página de prévia (fundo de exemplo claro, para mostrar o escurecimento) |
| `examples/episodio-teste/` | Episódio **fictício** de 64 s, oito cenas, com voz: exemplo completo de integração, anterior à regra atual de 90–120 s |
| `VALIDATION.md` | Relatório de validação (testes realmente executados) |

Arquivos de marca: `assets/branding/logo-ese.png` e `encerramento-ese.png` (originais, não alterados), `assets/branding/ese-outro-preview.mp4` (prévia de 3 s), `ese-outro-preview-com-pergunta.mp4` e `ese-signature.wav` (assinatura sonora separada).

### Decisão de arquitetura (onde fica e por quê)

- **`core/branding/ese-outro/`**, como sugerido. É uma pasta **nova**: nenhum arquivo existente de `core/`, `styles/` ou dos episódios foi alterado. O guia do canal proíbe editar `core/` *para um filme*; aqui o componente é infraestrutura do canal e os episódios só o **usam**, sem copiar nem editar.
- **Camada de página, não pós-processamento**, como caminho principal: o contrato do projeto é "página com `render(t)` determinístico" (`core/README.md`). O componente é só mais uma camada dessa página, entra em `window.EV` (som), `window.TEXTS` (readcheck) e no mesmo `video.mjs`/`mux` de sempre. Zero mudanças no fluxo de render.
- **Camadas do logotipo derivadas do PNG por cor e geometria** (anel ciano, vermelhos, prata do texto), em tempo de carregamento: trocar o logotipo não exige regenerar nada.
- **Som por síntese local** (numpy/scipy + `core/audio/sfx.py`), sem downloads, sem licenças a registrar.
- **Montagem final** (`apply_outro.py`) existe como alternativa para material renderizado fora do fluxo normal; tem limites (ver abaixo).

## Integração em um episódio novo (modo principal)

1. **Planejar o tempo.** Duração total do episódio (padrão 90 s; 90–120 s). A narrativa termina em `t0 = total − duration`:

   ```powershell
   node core/branding/ese-outro/tools/plan.mjs --total 90
   # t0 = 87, assinatura sonora em 87,35 s, narração deve terminar até 87,25 s
   node core/branding/ese-outro/tools/plan.mjs --total 90 --voice-end 87.1   # confere a narração (código 1 = não cabe)
   ```

2. **Roteiro.** De 8 a 12 cenas. Na última, a **penúltima fala é a pergunta final** (opcional) e a **última é o convite** ("Inscreva-se no E SE...? e descubra mais cenários incríveis!"), que **termina até `t0 + 0,25 s`** (a assinatura entra em `t0 + 0,35 s` e nunca cobre a voz). `timeline.json` registra `outro: {enabled, duration, t0, question}` e a última cena termina em `total`.

3. **Configuração do episódio** (`outro.json` na pasta do episódio; só o que muda em relação ao padrão):

   ```json
   { "question": { "text": "E você, viveria nesse mundo?" } }
   ```

4. **Página** (`index.html` + `main.js` do episódio):

   ```js
   import { EseOutro } from '/core/branding/ese-outro/ese-outro.js';
   const cfg = await (await fetch('outro.json')).json();
   const voiceEnd = Math.max(...T.cues.map(c => c.speech_end));
   const outro = await EseOutro.mount({ total: T.duration, config: cfg, voiceEnd });   // antes de window.READY
   window.DUR = T.duration;                                  // a vinheta já está DENTRO desse total
   window.EV  = [...eventosDoEpisodio, ...outro.events()];   // ese-signature, ese-lock, ese-pop, ese-glint
   // no fim de window.render(t):   outro.render(t);
   // em window.TEXTS(t):           return [...textosDaCena, ...outro.texts(t)];   // a pergunta passa no readcheck
   // opcional (para checar as zonas seguras):  window.OUTRO_LAYOUT = outro.layout();
   ```

   O canvas da vinheta usa `z-index: 1000`; legendas e cenas ficam abaixo. Se o episódio tem legenda na reta final, **ela deve sair até ~0,3 s depois do início da vinheta**.

5. **Áudio** (`make_audio.py` do episódio, depois de normalizar os stems; `eo` = `ese_outro_audio`):

   ```python
   sys.path.insert(0, f'{LIB}/core/branding/ese-outro/audio'); import ese_outro_audio as eo
   env = eo.music_envelope(N, SR, T0, DUR_VINHETA)          # trilha e ambiência: ducking suave (−6 dB) e fade no fim
   music *= env[:, None]; amb *= env[:, None]
   eo.add_outro_sounds(fx, [e for e in EV if e['type'].startswith('ese-')], SR, voice_rms=vr)   # assinatura ~8 dB abaixo da voz (RMS)
   ```

   Mantenha a sequência: `events.mjs` **antes** de `make_audio.py` (os eventos `ese-*` vêm da página). Master, como sempre, −16 LUFS / TP ≤ −1 dBTP.

6. **`build.ps1`**: acrescente nada além do que o episódio já faz (`events.mjs → make_audio → readcheck → video.mjs → master`) e, no fim, `validate_integration.py <pasta>` (modelo completo em `examples/episodio-teste/build.ps1`).

7. **CREDITS** do episódio: `Barlow Condensed SemiBold — SIL OFL 1.1 (core/branding/ese-outro/fonts)`; `Logotipo E SE...? — material do canal`; `Assinatura sonora — síntese própria (ese_outro_audio.py)`.

## Como…

**Ativar / desativar.** Padrão: ativada. Para um episódio sem a vinheta (só mediante pedido expresso): `outro.json` com `{ "enabled": false }`. Com `enabled: false`, `mount()` devolve um componente inerte (`render`, `events` e `texts` não fazem nada, `narrativeEnd = total`) e a narrativa pode usar o tempo todo. Pelo planejamento: `plan.mjs --total 90 --off`.

**Ajustar a duração.** `{ "duration": 3.5 }` (de 2,4 a 6 s; padrão 3,0). Todos os tempos escalam proporcionalmente; `t0 = total − duration`, então a duração **continua dentro** do total. A assinatura sonora tem tamanho fixo (1,8 s) e o impacto continua alinhado ao instante em que o logotipo "trava".

**Alterar a pergunta final.** `{ "question": { "text": "Como seria viver sem a Lua?" } }`. Opções: `lead` (segundos em tela antes da vinheta; `"auto"` = `caracteres/15 + 2`, entre 3 e 5,2 s, para passar no readcheck), `highlight` (`"last"` = última palavra em amarelo; um número = as N últimas; `"none"`), `maxLines` (3), `fadeOut` (0,4 s). Texto vazio = sem pergunta. Perguntas até ~45 caracteres cabem bem; o componente reduz a fonte para caber em 3 linhas dentro das zonas seguras. Exemplos testados: "E você, sobreviveria?", "E você, viveria nesse mundo?", "Você gostaria de saber seu futuro?", "Como seria viver sem a Lua?".

**Substituir o logotipo.** Troque `assets/branding/logo-ese.png` (mesmo nome) **ou** aponte outro arquivo: `{ "logo": "/assets/branding/novo-logo.png" }`. Requisitos: PNG com transparência fora do círculo; círculo com contorno ciano (o componente acha o centro e o raio pelo canal alfa e pela cor ciano), detalhes vermelhos e texto prateado. Se o texto prateado ficar fora da faixa padrão, ajuste `fx.silverRegion` (frações `[x0, y0, x1, y1]` do logotipo; padrão `[0.12, 0.40, 0.88, 0.62]`). Sem círculo ciano, o raio é estimado; o resultado é válido mas sem a volta de luz exata no contorno. Teste feito com um PNG de outra proporção (ver `VALIDATION.md`).

**Rótulo do botão.** `{ "label": "INSCREVA-SE" }` (padrão). O texto do botão é marca gráfica; não passa pelo readcheck.

**Escurecimento e final.** `dim` (0,965: o fundo do episódio vira ~3,5 % visível); `endFade` (segundos de fade-out no fim; padrão 0 = o último quadro fica composto e estável).

**Sincronizar com a voz.** `voiceEnd` (instante absoluto, em s, em que a última fala termina). Se a fala passar de `t0 + 0,25 s`, o logotipo/botão e a assinatura deslizam até 0,15 s (para `duration = 3`); acima disso há aviso (`plan.mjs`, `info().warnings`): encurte a fala, comece a vinheta antes (`startAt`) ou aumente `duration`.

**Renderizar a prévia.**

```powershell
.venv\Scripts\python.exe core\branding\ese-outro\tools\build_preview.py                    # assets\branding\ese-outro-preview.mp4 (3 s)
.venv\Scripts\python.exe core\branding\ese-outro\tools\build_preview.py --mode completo    # pergunta + vinheta
.venv\Scripts\python.exe core\branding\ese-outro\audio\ese_outro_audio.py                  # regenera os WAVs de som
.venv\Scripts\python.exe core\branding\ese-outro\tools\selftest.py                         # testes do componente
```

## A animação (3 s, padrão)

| Momento | Tempo | O que acontece |
|---|---|---|
| 1 — Revelação | 0–1,1 s | O fundo escurece suavemente; estrelas e partículas discretas surgem; a Terra nasce no horizonte com o clarão do amanhecer e as luzes das cidades; o contorno azul se **desenha** (sentido horário, com ponta luminosa); o disco (Terra, Lua e texto) emerge com revelação radial, escala e foco |
| 2 — Identidade | 1,0–2,0 s | O logotipo "trava" (clarão + uma onda de choque fina), sobe para a posição de destaque; uma **volta de luz** percorre o contorno azul; os **vermelhos** pulsam com brilho discreto; um **reflexo prateado** cruza as letras |
| 3 — Inscrição | 1,6–2,8 s | O botão vermelho **INSCREVA-SE** pousa com mola; brilho passa pelo botão; o sino toca (ondas vermelhas); pequeno **brilho final** em estrela; o quadro termina estável |

Zonas seguras (1080 × 1920): lados ≥ 58 px, topo ≥ 250 px, base ≤ 1440 px, e nada abaixo de y = 900 além de x = 960 (coluna de ícones do Shorts). `tools/check_layout.mjs` confere.

Som (`ese-signature.wav`, 1,8 s): crescendo de brilho que sobe → impacto suave (subgrave com queda de tom) → sinos de vidro em quintas empilhadas (B – F♯ – C♯) → uma nota final suspensa (G♯), que **não resolve**: o gesto musical de uma pergunta. `ese-pop.wav` marca o botão; `ese-glint.wav`, o brilho final. Pico −3 dBFS (assinatura); na mix ficam ~8 dB abaixo da voz.

## Modo alternativo: montagem final sobre um MP4

```powershell
.venv\Scripts\python.exe core\branding\ese-outro\tools\apply_outro.py --video episodio.mp4 --out episodio-com-vinheta.mp4 --question "E você, sobreviveria?" --voice-end 87.1
```

Renderiza a vinheta com transparência (PNG) e compõe sobre os **últimos** segundos do vídeo (1080 × 1920, 30 fps), **sem mudar a duração**, somando a assinatura ao áudio. Não altera o arquivo de entrada. **Limites:** com a mix já fechada não há ducking da trilha sob a vinheta; prefira a integração na página para episódios novos.

## Limitações conhecidas

- Desenhada só para **9:16** (1080 × 1920). Em outra proporção a composição é centralizada e o componente avisa no console.
- A assinatura sonora foi verificada por medição (decodificação, picos, espectrograma, posição do impacto, ausência de cliques) e não por audição subjetiva: ouça em celular antes de adotá-la como definitiva.
- As camadas do logotipo vêm de heurísticas de cor/geometria; um logotipo muito diferente pode exigir ajustar `fx.silverRegion`.
- O ASR (Whisper) erra "sóis" e "E SE...?" ao transcrever; a validação usa a transcrição da voz isolada como referência da mix e mede a sincronia das legendas pela energia da voz.

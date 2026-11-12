# Revisão final — A Última Chama de Eldoria · Capítulo 4: A Muralha

Data: 2026-11-10. Revisor: agente (Claude).

## Entrega

| Arquivo | Estado |
|---|---|
| `eldoria-capitulo-04.mp4` | 1080×1920, 30 fps, H.264 + AAC 48 kHz, 105,000 s, 10 capítulos; −16,0 LUFS, true peak −1,3 dBTP; sha256 `0ec5471e021a7369…` |
| `eldoria-capitulo-04.srt` | 23 legendas (9 do narrador, 14 de personagens) |
| `poster.jpg` | extraído do MP4 em 75,95 s (Kael descendo pelo cipó com o risco dourado) |
| `ROTEIRO-EDITAVEL.md` | 23 falas por cena com ORIGINAL / NOVO / PRONÚNCIA, tempos das tomadas reais e duração máxima de cada fala |
| `TREATMENT.md`, `FACTS.md`, `CREDITS`, `REBUILD.md`, `VALIDATION.md` | atualizados |
| `thumbnail.png` | **não gerado**, a pedido do usuário |
| Série | `eldoria-temporada/CONTINUIDADE.md` (Cap. 4: acontecimentos, estado, regras, fios, música, vozes); `REFERENCIA-VISUAL.md` (Thessa, sinal dos guardiões, prata, cipó, guardas); `serie/muralha.js`, `serie/sheet4.js` e `ref/folha-muralha-cap4.jpg`, com hashes registrados |

## Checks

- Oficiais: 34/34 (`validation/technical-checks.json`):
  - formato, duração, cenas e capítulos;
  - vinheta no fim, com eventos sonoros e sem passar do nível da fala;
  - decodificação e blackdetect;
  - loudness e true peak;
  - mix preserva a fala (0,995);
  - voz reproduz o roteiro (0,998);
  - pergunta inteira na transcrição da mix;
  - SRT.
- Do episódio: 23/23 (`VALIDATION.md`):
  - silêncios reais em zero digital (26,0 e 55,0 s);
  - hashes dos nove módulos da série dos Caps. 1–3 intactos;
  - ouro só na brasa de Ignira no quadro final (medido no framebuffer);
  - todas as falas no roteiro editável;
  - determinismo;
  - luma mínima 24,7;
  - sem thumbnail.
- Lemo-Opuscar não foi alterado: somente leitura de `core/render`, `core/branding/ese-outro`, logo e poster do estilo.

## Inspeções reais

- `validation/visual-review.md`:
  - folha de contato, quadros-estilo, comparação, 18 tiras e folha de modelo;
  - quadros do MP4 final conferidos em 40,70, 75,95, 85,10 e 93,5 s (caixas legíveis durante o mosaico, risco dourado, mensagem do grupo).
- `validation/audio-review.md`:
  - medições, espectrograma inspecionado e ASR fala a fala na mix;
  - **sem audição**: o agente não reproduz som.

## O que o brief pediu e onde está

| Pedido | Onde |
|---|---|
| Kael, Nara e Iros chegam à muralha ao entardecer e conhecem Thessa | cenas 1–4 |
| Thessa reconhece Ignira e esconde o motivo | cena 5 ("Conheço histórias.", rosto desviado) |
| Luz vermelha abre fendas; Rasgados atacam | cenas 6–7 (Iros prevê os três pontos) |
| Batalha com os quatro e cada um com sua função | cena 8 (Kael: ouro; Nara: protege e move com o cipó; Iros: prevê a luz; Thessa: organiza a defesa com lança e escudo) |
| Símbolo dos guardiões do Santuário de Aurin; Thessa reconhece e oculta | cena 9 (match cut com o escudo) |
| Thessa entra no grupo; escuridão estranha no horizonte | cena 10 |
| Progressão: 10 itens, um por cena | cada cena tem título próprio (capítulos do MP4) e uma mudança de estado |
| Escudo de Thessa reconhecível | escudo-torre de aço com sol mostarda, nas costas, na mão, na ficha e no match cut |
| Cores mágicas por personagem | ouro (Kael/Ignira), azul (Iros), verde (Nara), branco-prata (Thessa), vermelho (Avesso) |
| Não revelar a origem da Chama nem a família de Thessa; não antecipar Caps. 5, 7 e 8 | ninguém entra no Avesso; Thessa não mente, só cala; Aurin aparece só como "Santuário" no sinal |
| Diálogos curtos entre os protagonistas | 14 falas de personagens com vozes próprias (aprovado no storyboard) |
| Storyboard antes da produção | aprovado pelo usuário em 2026-11-10, depois da troca da fala de Iros |

## Ajustes depois da aprovação do storyboard

Todos registrados em TREATMENT §15. Nenhum mudou a estrutura aprovada.

**Falas e pronúncia**
- "Apaguem as brasas!" virou "Guardas, apaguem as brasas!": o ASR ouvia "Apaguei".
- "Conheço histórias." ganhou a pronúncia "Conheço... histórias.": o ASR ouvia "Conheça".
- "…guardiã das fronteiras…" virou "…que guarda as fronteiras…".

**Tempos**
- Tempos da cena 5 e do gesto de Iros na cena 1.
- Marcadores e silêncio da cena 6 encaixados na fala nova de Iros.
- O golpe de Kael passou para depois de "Agora, Kael!" e o sol se põe em 77,5 s.
- Fim da cena 10 reorganizado pelo readcheck.

**Mix e imagem**
- O sino para na ordem de Thessa; o crepitar do fogo cai a cada braseiro apagado.
- Teto de nível por fala; fala fora de quadro com fundos a −20 dB.
- O mosaico não pixela mais a interface.

## Pendências declaradas para o usuário

1. **Escuta em celular.** Nenhuma audição aconteceu; níveis e inteligibilidade foram medidos.
2. **Sotaque das vozes multilíngues** de Kael (Brian) e Iros (Giuseppe) lendo pt-BR: o ASR acerta, mas a naturalidade depende do seu ouvido. Se não agradar, trocar `voice` em `lines.json` e refazer a partir de `voice`.
3. "Ignira" é ouvida como "guinira"/"dinheira" em algumas rodadas do ASR sobre a mix (confusão conhecida desde o Cap. 3; a tomada isolada acerta e o nome aparece escrito na caixa).
4. Detalhes visuais de 1–2 quadros:
   - faixa cinza sob a caixa em 40,70 s;
   - flash do pouso clareando a caixa em 76,25 s;
   - a fundação na cena 9 lê como base de torre.
5. Thumbnail: adicionar `thumbnail.png` manualmente.

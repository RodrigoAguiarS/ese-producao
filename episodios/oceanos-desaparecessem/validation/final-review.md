# Revisão final — E se todos os oceanos da Terra sumissem?

MP4 inspecionado: `oceanos-desaparecessem.mp4`, SHA-256 `026de3f64a56bb61b691390b783ba639ede870b9cc906096c528d3a760729daa` (o mesmo de `VALIDATION.md` e `technical-checks.json`).

## O que foi inspecionado de fato

- **Quadros extraídos do MP4 final** (`validation/final-sheet.jpg`, 36 quadros: a cada 2 s, mais 61, 61,6, 62, 62,8 e 63,95 s) e `poster.jpg` (plano-assinatura em 12,3 s). Todos os 36 quadros têm 1080 × 1920. A sequência confirma as oito cenas, o gancho, o fundo exposto rotulado, a onda das luzes, as nuvens rareando, as rotas, a saída da água, o planeta fechado sem azul, a cota do diâmetro, a pergunta e a vinheta oficial com o último quadro estável.
- **Relatórios**: `VALIDATION.md` (oficial 34/34; complementar 34/34), `integration-checks.json`, `technical-checks.json`, `audio-checks.json`, `sound-metrics.json`, `full-transcriptions.json`, `takes-asr.json`, `page-checks.json`, o `.srt`.
- **Números do arquivo final**: 1080 × 1920, H.264, 30 fps, AAC 48 kHz, 64,000 s, 8 capítulos; −16,0 LUFS integrado, true peak −3,6 dBTP; narração termina em 60,42 s, 0,93 s antes da assinatura sonora (61,35 s); legendas sincronizadas (desvio máximo de 9 ms em 9 falas); vinheta em 61–64 s dentro da oitava cena; logotipo e botão presentes e sem elementos da marca nas zonas do Shorts.

## Divergências, falhas e limitações (sem esconder nada)

1. **Não houve reprodução contínua do MP4 com som nem audição.** A revisão visual é de quadros estáticos e tiras; a sonora, de medições (`audio-review.md`). A aprovação desta entrega é **técnica**, não audiovisual subjetiva. Recomenda-se assistir em celular.
2. **ASR final**: a transcrição da mix trouxe "Não **há** evaporação, a água sai do planeta" onde o roteiro diz "Não **é** evaporação". A transcrição da tomada isolada (`takes-asr.json`) reconheceu "Não **é** evaporação", com similaridade 1,0, e a similaridade do final é 0,993 (mix e voz). Interpretei como variação do reconhecedor em fala contínua e não alterei o texto nem a voz; **não confirmei por audição** qual das duas palavras é pronunciada. "E SE...?" foi lido pelo ASR como "IC", conhecido.
3. **FPS**: 30 fps, não os 24 fps do STYLE (a vinheta oficial e o validador fixam 30 fps). Movimento sempre em uns, sem passos. Exceção registrada em `episode.json` e `TREATMENT.md`. Pode-se pedir uma versão a 24 fps; ela não passaria pela validação oficial.
4. **Loudness** −16 LUFS (contrato do canal) em vez de −14 (STYLE).
5. **Objeto sem CAD**: planeta modelado de dimensões publicadas; relevo do fundo é **modelo esquemático** (exagero ×40, média calibrada à da NOAA) declarado na tela. A "fossa" rotulada é um traço escuro de bordas retas no modelo (artefato do traçado esquemático); o valor de 10 935 m é o da fossa real mais funda, não o do modelo, e o rótulo diz "mais funda".
6. **Premissa**: o sumiço instantâneo da água é fictício; nada no filme afirma que isso seja possível. Não se afirma o fim imediato de toda a vida, a perda da atmosfera nem mudança de órbita; os efeitos climáticos usam "poderiam" e não trazem números sem fonte. O "≈ 0,02 % da Terra" e o "centenas de vezes" (vapor) são cálculos declarados em `FACTS.md`; o valor de ~270 bar para a atmosfera de vapor **não foi confirmado em texto integral** (fica só como "centenas de vezes" e não aparece no filme).
7. **UNCTAD (+80 % do comércio por mar)**: número do resumo da edição de 2024; capítulos em PDF não puderam ser lidos como texto. NASA GPM (86 %): página sem data.
8. **Preservação**: episódios anteriores e a biblioteca Lemo não foram alterados. `src/gltest.js` é um teste de WebGL de uso único, não referenciado pela página; foi mantido para não invalidar as etapas já validadas.
9. **Sem checagem de LemoLab**: a busca textual passou (check complementar); o último quadro foi visto na folha final e é a vinheta oficial.

## Resultado

Entrega tecnicamente validada pelos verificadores oficiais e complementares, com as ressalvas acima. Pendências obrigatórias sem evidência: nenhuma além das inspeções subjetivas declaradas como não realizadas (escuta em dispositivo e reprodução contínua).

## Adendo de thumbnail — 2026-11-11 (escopo isolado)

Criada somente `thumbnail.jpg`, identificada pelo SHA-256 em `validation/thumbnail-build.json` e conferida por `validation/thumbnail-checks.json`. O hash está no relatório do build porque pequenas diferenças de arredondamento da GPU podem mudar o JPEG numa reconstrução. Esta inspeção não renova nem aprova revisões do vídeo. O status consultado antes de editar já indicava `direction: stale`, com demais etapas bloqueadas; não foram executadas. Permanecem as limitações audiovisuais anteriores.

Inspecionei de fato a folha `validation/final-sheet.jpg` e as novas extrações do MP4 em 4 s, 12 s e 48 s. Escolha: a retirada da casca azul em 4 s revela o fundo oceânico. Recompus as duas peças na mesma orientação, encurtei o intervalo vertical e excluí a camada superior de nuvens do enquadramento para liberar o título. Não são dois planetas nem uma nova catástrofe: são a camada de água e a crosta do modelo desmontado existente no filme. Materiais, relevo e texturas vêm de `src/world.js` e `assets/`, sem alterar esses arquivos.

Inspecionei a imagem final completa (1080 × 1920) e `validation/thumbnail-270.jpg` (270 × 480). O título integral, em caixa alta, está legível, sem cortes nem sobreposição com as peças. `E SE` tem 112 px, demais linhas 66 px, Inter 800. Texto principal entre y=260 e 602; peças aproximadamente entre y=634 e 1426, dentro da faixa do assunto principal do Shorts. A anotação secundária do modelo fica em y=1470, fora do assunto/título principal. Não vi ladrilhos pretos, deformação do logo, serrilhado grosseiro ou falhas de carregamento na versão final. Na primeira composição, nuvens e título se sobrepunham; no refinamento, o GTAO produziu placas retangulares de sombra no fundo. A composição final exclui a nuvem do recorte e desliga apenas o GTAO desta imagem estática; mantém PBR, iluminação quente/fria, ambiente procedural, supersampling 2×, bloom restrito, profundidade e vinheta. O vídeo não foi modificado.

Verificações determinísticas: 7/7 em `validation/thumbnail-checks.json`, pelo modo `tools/validate_extra.py --thumbnail-only`. JPEG qualidade 96, 4:4:4, 1080 × 1920, proporção 9:16 igual ao vídeo medido com ffprobe. Texto igual a `title`, com caixa alta e quebras de linha; não se duplicou o prefixo E SE. Logo oficial original em caixa quadrada de 162 × 162 px (15% de 1080), x=864, y=1704, margens direita e inferior de 54 px (5%), sem cobrir o assunto. Layout em `validation/thumbnail-layout.json`; hashes, recursos e versão preservada em `validation/thumbnail-build.json`.

Não havia thumbnail anterior no início. As versões intermediárias foram preservadas automaticamente em `stills/thumbnail-history/`. MP4 final mantém SHA-256 `026de3f64a56bb61b691390b783ba639ede870b9cc906096c528d3a760729daa`. O vídeo silencioso, todos os WAVs (incluindo narração e mix), SRT e poster mantêm os hashes registrados antes da execução. Só a etapa independente `thumbnail` foi executada pelo `ese.ps1`; não houve render de vídeo, TTS, legendagem, mixagem, audição nem aprovação de revisão do vídeo.


## Corre??o de posi??o solicitada pelo usu?rio

A captura fornecida mostra o logo inferior cortado no cart?o de exibi??o. Ela foi inspecionada e preservada em `sources/thumbnail-corte-relatado.png`. A especifica??o anterior (x=864, y=1704, margens 54 px) no adendo acima ? hist?rica e fica substitu?da por x=788, y=1229, tamanho 162 ? 162 px, margem direita 130 px e inferior 529 px. Logo ? direita da crosta, acima do rodap?, inteiramente no quadrado central e na faixa y=250?1440. Regras atualizadas em PRODUCAO.md e AGENTS.md.

A etapa isolada gera as provas `validation/thumbnail-crop-2x3.jpg`, `thumbnail-crop-3x4.jpg` e `thumbnail-crop-1x1.jpg`. Resultado da inspe??o desta revis?o em `validation/thumbnail-placement-review.md`; medi??es e preserva??o das m?dias em `thumbnail-checks.json`. Os recortes s?o aproxima??es conservadoras de exibi??o, n?o teste ao vivo no YouTube. A thumbnail anterior ser? preservada pelo script em `stills/thumbnail-history/`; nenhuma revis?o do v?deo ? aprovada.

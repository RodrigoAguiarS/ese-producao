# Revisão final — inspeção real do MP4 entregue

Arquivo examinado: `campo-magnetico-desaparecesse.mp4` (64,000 s, 1080 × 1920, 30 fps, H.264 + AAC 48 kHz, 8 capítulos). Feito nesta sessão: extração de quadros do próprio MP4 (`stills/final/final-mp4-sheet.jpg`: abertura, apagão, cortina, dip, pergunta final, vinheta em 61,2 / 62,0 / 62,8 / 63,95 s), leitura do `.srt`, das transcrições (voz isolada e mix), do relatório oficial da vinheta (34 de 34 verificações) e dos 22 checks complementares (`VALIDATION.md`), mais as tiras de 0,10–0,20 s de `strips/`.

## O que foi conferido de fato

- **Picture.** A abertura mostra o céu escuro com o furo de luz; as camadas e a Terra entram com a lâmpada. O apagão do campo (S1→S2) é legível em tira de 0,1 s. A falha de um satélite, o rack focus bússola → GPS, o *dip* S6→S7 e o retorno das cascas (S8) aparecem nas tiras. A pergunta final e a vinheta oficial aparecem no MP4 renderizado; o último quadro é estável (diferença média 1,5/255 entre 63,6 s e 64 s) e o logotipo, o botão INSCREVA-SE e o sino estão dentro das zonas seguras (check oficial e check de geometria).
- **Oito cenas, 64 s, vinheta dentro do total.** Capítulos do MP4: 0–8,02, 8,02–15,74, 15,74–22,93, 22,93–29,16, 29,16–36,49, 36,49–40,81, 40,81–48,51, 48,51–64,00 s. A vinheta ocupa 61–64 s dentro da oitava cena.
- **Sincronia.** O início audível de cada fala fica a ≤ 0,034 s do instante da legenda (9 de 9). A narração termina em 61,00 s; a assinatura entra em 61,35 s (folga +0,35 s). A última legenda sai em 61,30 s.
- **Som medido.** −15,9 LUFS, true peak −2,2 dBTP, sem clipping; sem trilha musical (stem de música zerado a pedido); stems durante a fala: efeitos −15,0 dB e ambiência −23,0 dB em relação à voz; dois silêncios de ambiência (valores exatos em `VALIDATION.md`); J-cut da atmosfera e L-cut do tom de satélite medidos.
- **Ciência.** Cada fala foi comparada com `FACTS.md`: todas as afirmações têm fonte lida por completo ou estão marcadas como inferência. O roteiro não diz que todos os satélites falham, que há apagão global, que a atmosfera some, que oceanos evaporam, que a humanidade seria extinta ou que haja dose letal; não confunde o desaparecimento com inversão de polos (a fala e uma tira de texto dizem que não é); diz "poderia/dependendo" onde a fonte é incerta; separa efeito imediato (24 h) de escalas longas na última fala.

## O que não foi feito ou ficou incerto (sem maquiar)

- **Nenhuma audição humana.** O som foi medido e transcrito, não ouvido. A escuta em celular continua pendente.
- **ASR da mix.** A transcrição do trecho completo grafa "Imagine o sumindo. Não é. Em versão de polos", mas a tomada isolada (`s02_1`, com vírgula em `say` para separar "é" de "inversão") é transcrita corretamente como "Não é inversão de polos" (similaridade 1,0). Não consegui ouvir qual das duas leituras corresponde ao áudio real; trata-se de uma divergência de ASR registrada, não de uma correção feita. Também aparecem "Inscreva-se no IC" (ASR sobre "E SE...?", já documentado na biblioteca) e "sumindo" sem hífen.
- **A inferência** "o vento solar poderia agir bem mais perto da Terra" não vem literalmente de nenhuma página lida (só do paralelo com Marte/Vênus). "GPS usa sinais de rádio de satélites, sem depender diretamente do campo" também não foi encontrado em página NOAA lida como frase explícita (a página lida só descreve o sinal de rádio e a ionosfera); a independência é premissa do pedido. Ambas estão em `FACTS.md › Pendências`.
- **Visualização contínua em velocidade real** não foi feita; a verificação de movimento foi por tiras e por quadros isolados. Tiras de 0,2 s para fumaça/lava não se aplicam (não há).
- **A ordem dos episódios anteriores** foi inferida por data de arquivo (o Lemo não registra ordem editorial).
- **Limitações visuais aceitas:** o terço inferior fica escuro por ser a faixa da legenda; nuvens da S5 repetitivas; o caminhante da S4 é fraco; a legenda da S5 fica sobre um pedaço de nuvem clara com contraste menor.

## Decisão

Entrega aprovada para publicação como versão 1, com as pendências acima (escuta em celular e verificação do "inversão de polos" por ouvido) registradas para quem for publicar.

## Atualização: remoção da música de fundo

A pedido do usuário a música de fundo foi retirada do mix (o stem `audio/musica.wav` ficou em silêncio; o mix é voz + efeitos de ação + ambiência + assinatura oficial da vinheta). O filme foi remasterizado, a ASR final refeita e a validação oficial e complementar reexecutadas. Continuam presentes os sinos curtos de efeito amarrados a ações (cascas acendendo, ícones, colisões, aurora); se também forem indesejados, basta removê-los na lista de eventos de `tools/make_audio.py`. A escuta humana continua pendente.

## Registro posterior: thumbnail

Inspeção limitada à thumbnail criada em 2026-11-11, documentada em `validation/thumbnail-review.md`, com relatório de dimensões, título, logo e recortes em `validation/thumbnail-report.json`. Esta anotação não constitui nova aprovação do vídeo nem altera a revisão anterior. O MP4, a narração, as legendas e a mix não foram alterados ou renderizados novamente.

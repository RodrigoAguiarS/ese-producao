# Missão 02 — A Ligação do Amanhã

## Três estruturas, antes do demo

1. Contagem regressiva: ligação no Cine Aurora → saída → bloqueio → perseguição → ponte → inspeção → Oráculo → previsão do trem. Escolhida: objetivo espacial claro, gameplay real e prazo de três minutos motivam cada ação.
2. Investigação reversa: abrir com trem, recuar à ligação, remontar pistas. Recusada: antecipa o gancho e enfraquece a continuidade imediata.
3. Diálogo bifurcado: aceitar/recusar previsões, testar cada uma. Recusada: exigiria mais leitura e reduziria direção e interação.

Logline: segundos depois da fotografia, uma voz envia Beto à Ponte do Estaleiro; ao impedir que um caminhão vermelho avance, ele encontra o Projeto Oráculo e uma previsão de um trem explodindo.

## Continuidade e referências

Lidos SERIES_BIBLE, CONTINUIDADE, PERSONAGENS, CIDADE, ESTILO-VISUAL e RECURSOS-REUTILIZAVEIS da gta6-pixel-trilogia; Missão 01, tratamento e validação. Missão 01 é o antecessor editorial direto; Parte 3 é o anterior a ela, embora posterior na cronologia ficcional. Comparar imagens de ambos e demo oficial. pixel-rpg escolhido explicitamente: repetição deliberada da série.

Referências de gramática: missões de interceptação em mundo aberto (clareza de rota, câmera segue agente, ameaça visível); suspense por informação antecipada (uma previsão confirmada abre uma pergunta maior). Aprender causalidade e ritmo; nenhum plano, ativo ou melodia de jogo/filme externo será utilizado.

Continua no estacionamento do Cine Aurora às 23:03; ponte 23:06, antes do Farol às 23:10. Tempo diegético acelerado e indicado na HUD: três minutos de jogo, 64 segundos de filme. Foto permanece guardada, maleta preservada; voz anônima não é identificada como Marina. Nenhum SEGREDOS/ATENÇÃO antes da Parte 2, recompensa anterior ainda aguardando, moedas ¢0120. Oráculo é um nome encontrado em equipamento, não explicação definitiva do cartucho ou prova científica de prever o futuro. Previsão do trem não é mostrada como evento consumado.

## Plano de oito cenas / beat sheet

| Cena | Tempo | Ação, enquadramento, câmera e motivo | Som |
|---|---|---|---|
| 1 | 0–8 | Cine Aurora reutilizado como local; Beto ao lado do Brisa guarda foto, rádio-telefone toca, pega receptor; plano médio lateral com deslocamento curto, janela da voz ?. Missão e prazo visíveis. | Ligação chip, clique, dois falantes, pulso rarefeito |
| 2 | 8–14 | Beto salta no Brisa, acelera pela avenida existente; câmera acompanha para direita, tráfego em sentido contrário, seta de rota. | Porta, partida, marcha, buzina; tema abre |
| 3 | 14–21 | Bloqueio dos Corvos na grade de ruas: vista de cima, câmera avança para norte; Brisa desvia à esquerda entre carros, cones e táxi. | Freada, pneus, alerta; bateria cresce |
| 4 | 21–28 | Perseguição pela marginal industrial: lateral com parallax, Corvo tenta fechar a faixa; Beto muda de pista e passa entre barreiras. | Motor rival, raspão, buzina, whoosh |
| 5 | 28–36 | Plano-assinatura: ponte vista de cima, travelling seguindo Brisa; caminhão vermelho avança para trecho avariado, Beto ultrapassa e freia à frente, caminhão para. Marca de frenagem, sinal de perigo. | Dois motores, freada longa, impacto leve sem explosão, silêncio breve |
| 6 | 36–43 | Ponte lateral em plano médio: Beto salta do carro, caminha até a traseira do caminhão, alcança alavanca e levanta porta; racks surgem, cabos e monitores. | Passos sincronizados, porta metálica, ventilação |
| 7 | 43–50 | Interior da carga em recorte de cenário; aproximação em passos inteiros da câmera. Beto toca dispositivo, LEDs acendem em sequência, nome PROJETO ORÁCULO em janela ciano, item lido. | Clique, arpejo original, silêncio antes da identificação |
| 8 | 50–64 | Previsão no monitor: trem animado passa por trilhos e explode em pixels dentro da moldura de previsão; volta a Beto olhando o dispositivo, pergunta até convite, vinheta oficial 61–64, dentro da cena 8. | Trilhos em J-cut, explosão chip abafada, dominante suspensa, assinatura oficial |

Tempos finais preservados em 64 s; falas ajustadas às tomadas sem acelerar artificialmente. Voz AntonioNeural +0% −2Hz; voz desconhecida ThalitaMultilingualNeural filtrada, mesma da Missão 01. Última fala: convite oficial.

## Técnicas, performance e câmera

Framebuffer indexado retrato 180×320 ×6, LUT de noite para mundo e sprites iluminados; coral exclusivo de Beto, ciano nas pistas impossíveis. Walk rig original em 4 poses a 10 fps, carros com rodas a 15 fps. Câmera inteira, cada camada arredondada. Ações novas calculadas por tempo: entrar no carro, trocar faixa, frear, descer, caminhar, alcançar e abrir porta, tocar console. Sem importar cenas prontas de gameplay.

Técnicas identificáveis: rolagem lateral com parallax (2,4), mapa de cima com follow camera (3,5), UI de inventário/narração (1,7), transições mosaico/Bayer (cortes), preview dentro de monitor (8). Ampliação da previsão por blocos, não zoom de imagem estática. Geometria do mundo, veículos e sprites se movem independentemente.

Exceções oficiais preservadas da Missão 01: 30 fps por exigência do usuário em vez de 24; framebuffer retrato em vez de paisagem; caixa de legenda na zona segura y174–238; master −16 LUFS em vez de −14. Não alterar STYLE nem validadores.

## Cue map / som / leitura

120 BPM, semicolcheias 0,125 s. Tema original novo de perseguição em lá menor sobre instrumentos chip compartilhados; não copiar partitura de cenas anteriores. Intro escassa → trânsito → baixo ostinato no bloqueio → bateria na perseguição → suspensão na ponte → racks quase silenciosos → arpejo Oráculo → E7sus não resolvido. Foley emitido da mesma agenda de ações de render. Ambiência cidade, água sob ponte, máquinas da carga. J-cut motor na saída e trilhos antes da previsão; L-cut freada no desembarque. Dois intervalos reais sem stems antes da abertura e da revelação. Respiração sintética não esmagada na inspeção.

Legenda é caixa azul do framebuffer, fonte original existente, palavras nos tempos ASR; mínimo 1,8 s e cauda de 0,6 s. SRT da mesma timeline. Pergunta curta: “Você tentaria mudar esse futuro?” Convite oficial antes de 60,85 s; vinheta 61–64 s. HUD mantém ♥, ¢0120, relógio; objetivo curto, seta de rota e barra de prazo sem texto fugaz. Marcar cena 8 como PREVISÃO para distinguir da realidade.

## Reutilização e autoria

Usar sem regeneração px/font/ui/sprites/extra da Missão 01, cenários como biblioteca de desenho (Cine Aurora, orla, grade urbana, estruturas industriais) sem copiar tomada, trajetória ou animação. Novos: caminhão vermelho Sinaleiro, Ponte do Estaleiro, porta/racks/terminal Oráculo, trem de carga e previsão de explosão. Todos declarados no manifesto com proveniência. Lemo e episódios anteriores somente leitura; documentação compartilhada recebe seção aditiva ao finalizar.

## Revisão

Provas: dois frames por cena, model sheet, tiras 0,2 s de manobra/frenagem/porta/monitor/explosão/transições; comparação com demo e dois antecessores. Validar determinismo fora de ordem, paleta, legibilidade móvel, ASR por tomada e final, stems, vinheta oficial, ffprobe e decodificação integral. Registrar limites de audição; nunca declarar escuta não realizada. Usuário dispensou aprovação intermediária.

# TREATMENT — E se o Brasil nunca tivesse sido colonizado?

## 1. Brief, histórico e conflitos

Vertical 1080×1920, 30 fps, **105 s**, **10 cenas**, narração pt-BR, vinheta oficial nos últimos 3 s (t0 = 102 s). Estilo imposto: `city-symphony` (`styles/city-symphony`), lido inteiro. Sem storyboard solicitado. `~/lemo-my-styles` não existe nesta máquina.

**Histórico editorial** (manifestos, sem mtime): depois de `nave-alienigena-aparecesse-sobre-terra` (`news-package`) e `todo-gelo-planeta-derretesse` (`iso-infographic`). O `city-symphony` não repete nenhum dos dois: sem pacote gráfico, sem ilustração isométrica clara.

**Decisão do usuário (2026-11-09):** imagem **híbrida**. O que é real aparece em imagem real; o que é hipótese é desenhado em código e etiquetado. Oito arquivos autorizados e baixados.

### Conflitos e decisões

| Conflito | Decisão |
|---|---|
| STYLE: só filmagem, nunca imagem gerada | Exceção aprovada pelo usuário. Fotos reais são a base; a hipótese é camada desenhada, sempre com etiqueta. Busca não achou vídeo do território. Sem imagem fotorrealista gerada. |
| STYLE: sem narrador; canal: narração obrigatória | Narração mantida, em frases curtas sobre a grade. Trechos só de música no freio e na parada seca. |
| STYLE: 1.85:1 horizontal; canal: 9:16 | Vertical sem barras de matte; zona segura do Shorts prevalece. Grade 35 mm mantida. |
| STYLE: 30–90 s; pedido: 105 s | 105 s, conforme pedido e faixa do canal. |
| STYLE: −14 LUFS; canal: −16 | −16 LUFS, master compartilhado. |
| STYLE: fonte Michroma; não instalada, nada baixado | Barlow Condensed SemiBold, presente no Lemo, em caixa alta com tracking largo. |
| STYLE: chinês + inglês | Português em primeiro plano; inglês só em fonte de card. |
| STYLE: orquestra amostrada; bibliotecas não instaladas | Síntese própria em numpy com a mesma orquestração: órgão, madeiras, cordas spiccato, trompas, bumbo, prato, glockenspiel. |
| STYLE: mapas sem fronteiras (DIRECTOR §13); pedido: várias nações | Áreas como manchas difusas e móveis, sem linha, sem nome, recorte regional, sem China. Etiqueta HIPÓTESE. |
| Sem "lower thirds" no estilo; canal pede legendas | Legendas integradas, alinhadas à esquerda, sem caixa, com escurecimento elíptico suave. |
| Voz do convite na vinheta | Fala termina na pergunta final; botão INSCREVA-SE continua na vinheta, como no precedente. |

## 2. Três estruturas candidatas

**A — Linha do tempo em capítulos.** Datas em cartões, século a século. Claro, mas vira slideshow e contraria "cards com transição de página".

**B — Dois mundos em tela dividida do início ao fim.** Real à esquerda, hipótese à direita. Forte no contraste, mas gasta a revelação nos primeiros segundos, e em 9:16 cada metade fica estreita demais por 100 s.

**C — Um relógio de rio (escolhida).** Um único ponto do território, o arquipélago do Rio Negro em quadro fixo, volta várias vezes e marca 526 anos num anel de séculos. A cada retorno há mais assentamentos, rotas e luz. Cortes para outras escalas (órbita, mapa, urna, grade) são os movimentos da partitura. O filme só mostra a tela dividida depois da parada seca, quando já se viu o mundo alternativo inteiro.

**Por quê C:** a continuidade geográfica pedida no brief vira a gramática do filme, e a regra do estilo de "uma câmera longa é o relógio" passa a ter função narrativa.

**Logline:** num trecho real do Rio Negro, cinco séculos de um mundo sem conquista crescem em luz, até um corte seco devolver a imagem do que de fato aconteceu.

**Arco:** apagar o presente (1) → o território povoado (2–5) → o risco (6, freio) → muitas nações e a revelação (7–8, clímax e parada seca) → o real (9) → a pergunta (10).

## 3. Referências de direção

- **Séries longas de imagens Landsat de rios e cidades** (gramática). Aprender: posição fixa faz o olho medir o tempo sem legenda. Não tirar: imagens ou sequências específicas.
- **Mapa etno-histórico de Curt Nimuendajú** (1944, gramática de mapa). Aprender: um território pode conter centenas de povos sem virar um bloco. Não tirar: traçado, grafia ou desenho.

Nada de imagens de pessoas indígenas: pessoas só como trilhas de luz, conforme o estilo.

## 4. Plano das cenas

Grade: 120 BPM, compasso = 2 s, cortes por `bar(n, beat)`.

| # | Tempo | Função | Enquadramento e câmera | Técnica | Som |
|---|---|---|---|---|---|
| 1 | 0–10 | Caravelas não chegam | **1a** órbita noturna real, câmera fixa; as luzes das cidades apagam na grade, como um filme rebobinado até antes de 1500. **1b** mapa de costa em escuro, rota de luz vinda do Atlântico que se apaga antes da costa | Luz que apaga, rio de luz | Golpe de órgão, colcheias |
| 2 | 10–20 | Povos e diversidade | **2a** rio real da ISS, plano alto com deriva. **2b** grade 1×2→2×2 de tipologias desenhadas em plano zenital. Card 500 MIL–1 MILHÃO | Number lock, grade | Colcheias + madeiras, glock nos dígitos |
| 3 | 20–30 | Alianças, disputas, comércio | **3a** mapa em plano médio: rotas viram rios de luz (ROTAS ILUSTRATIVAS). **3b** close zenital: aldeia ganha valeta e paliçada desenhadas | Rio de luz | Tercinas contra colcheias |
| 4 | 30–40 | Centros urbanos | **4a** primeiro retorno do relógio: rio real e assentamentos nascendo, anel em 1600–1700. **4b** close: praça, estradas, jardins, com pull-out contínuo | Plano-relógio, anel | Cordas spiccato entram |
| 5 | 40–52 | Ciência e saberes | **5a** manchas de terra escura brotam em raios ao redor dos assentamentos. **5b** céu desenhado com trilhas de estrelas e Lua em fases, tomada baixa | Trilhas longa exposição | Semicolcheias leves, céu rarefeito |
| 6 | 52–64 | Contato, riscos | **6a** mapa: rotas de navio chegam em semicolcheias, a tela acelera até 57,5 s. **6b FREIO** urna real, plano único de ~6 s com push mínimo, card ≈90 % | Freio, anel para e escurece | Arpejos param num acorde maj9 longo; só o acorde |
| 7 | 64–72 | Várias nações | **7a** golpe de órgão, mapa com manchas móveis sem limites. **7b** grade 2×2→3×3→4×4 de assentamentos em séculos diferentes | Grade 4×4 | Reacelera, semicolcheias, tutti |
| 8 | 72–84 | Revelação em 2026 | **8a** relógio à noite: rede de luz densa (HIPÓTESE), o anel em 2026, flicker dia/noite. **8b** retorno dos planos em flashback reverso. **Parada seca em 84** | Flicker, flashback reverso, corte para preto | Clímax com trompas, corte seco e reverb |
| 9 | 84–96 | Contraste sem idealização | **9a** split em contraponto: real (Brasília/Rio à noite) e hipótese. **9b** par real 2022/2023 do mesmo ponto em alternância a cada 2 quadros. Card 1.694.836 | Split, foto que se move | Coda, acorde suave |
| 10 | 96–105 | Autonomia e pergunta | Rio real sem camadas, push lento 1,00–1,05; citação de Caminha, pergunta, vinheta | Citação sobre último plano | Figura de abertura em semínimas, sem resolver; assinatura |

**Plano-assinatura:** 8a, o mesmo quadro do arquipélago, agora uma rede de luz, com o anel fechando em 2026.

**Movimentos de câmera:** fixa (1a), deriva (2a), zoom in (3b), pull-out (4b), push mínimo (6b), push lento (10). Nunca duas cenas seguidas com a mesma direção.

**Não é o demo de novo** (após ler `DEMO.md`): estrutura diferente (rio-relógio de séculos, não um dia), abertura diferente (câmera fixa e luzes que apagam, não queda sobre a foto da órbita), plano-assinatura diferente (rede noturna hipotética sobre o Rio Negro), caminho de câmera diferente e final diferente (citação de Caminha, pergunta do canal e vinheta). A forma da partitura segue o arco que o STYLE fixa e não conta como diferença.

## 5. Grade e som

Compasso de 2 s (`bar(n,beat) = 2n + 0,5·beat`). Bumbo em inícios de seção; prato sobe para 7a e para o golpe de 64 s. Arpejos sobre progressão de um acorde por compasso; camadas aditivas colcheias → tercinas → semicolcheias. Silêncios reais: 57,5–64 só com acorde sustentado, e 84–84,5 de preto e reverb. Sem foley: o estilo não tem efeitos, e os efeitos do canal ficam reservados aos travamentos de números e à vinheta. Ambiência leve de água e mata é síntese própria.

## 6. Texto em quadro

Barlow Condensed em caixa alta, à esquerda, margem 90 px. Legendas 44–48 px com escurecimento elíptico. Etiquetas `HIPÓTESE`, `ILUSTRAÇÃO`, `ROTAS ILUSTRATIVAS`, `IMAGEM REAL · LANDSAT` em laranja-sódio ou branco quente, 26–30 px, permanentes enquanto a camada estiver visível. Cards: número grande, fio laranja, descrição curta e fonte. Máximo de três cards.

## 7. Pergunta final e encerramento

Pergunta: **"Quem deveria decidir esse futuro?"** Aparece na reta final da cena 10, antes da vinheta (t0 = 102 s, assinatura em 102,35 s; a voz termina até 102,25 s). Conferir com `plan.mjs --total 105`.

## 8. Técnicas características (ao menos três)

1. **Plano-relógio** de câmera fixa (cenas 4, 5, 8, 10), adaptado de "dia" para "séculos", com anel.
2. **Rio de luz** e trilhas de longa exposição (1b, 3a, 5b, 8a).
3. **Freio** com acordes parados e anel congelado (6b).
4. **Grade** 1×2→4×4 (2b, 7b).
5. **Flashback reverso e parada seca** (8b, 84 s).
6. **Split em contraponto** e **foto que se move** (9).
7. **Number lock** (2b, 6b, 9).

## 9. Roteiro

Ver `lines.json`. 10 cenas, cerca de 165 palavras, com trechos só de música.

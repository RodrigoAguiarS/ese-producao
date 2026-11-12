# Revisão visual — E se um buraco negro atravessasse o Sistema Solar? (Blueprint)

Inspeção feita pelo agente sobre as imagens reais geradas por `tools/proof.py` a partir da página atual (`contact-sheet.jpg`, `style-proof.jpg`, `comparacao.jpg`, tiras de 0,2 s em `strips/`). Não houve inspeção do vídeo final nesta etapa; isso fica para `final-review.md`.

## O que foi aberto e visto

- `contact-sheet.jpg` (16 quadros, dois por cena), `style-proof.jpg` (carimbo, cometas, anel), `comparacao.jpg` (episódio atual, poster do demo, os dois anteriores).
- Tiras: `stamp`, `orbits-canon`, `lens-sky`, `inner-chaos`, `comets-deflect`, `tide`, `ring-ignition`, `lights-off`, `outro` (todas as nove). A tira `orbits-canon` também foi aberta: a bolinha da órbita avança em passos na grade de colcheias (ease-out curto), igual nos painéis A e B; o Sol hachurado se desenha com raios; “FIG. 1” riscada aparece sobre “FIG. 2 · MESMA MASSA”.
- Verificações automáticas da página (`validation/page-checks.json`): determinismo em 16 quadros, ordem direta e inversa, diferença 0/255; margem lateral ≥ 58 px dos textos de leitura de 0 a 56,5 s (nenhuma violação); notas em ≤ 2 linhas.

## Estilo (STYLE.md) — conferência

- Uma única prancha cianótipo sobre pano escuro, linhas branco-azuladas, fundo azul da Prússia desigual (fbm, estrias, vincos em 3 × 3 nos limites das células): sim. Aparece a mesa só no plano geral final.
- Larguras de linha = folha × zoom^0,65, três tracejados convencionais (centro, oculta, fantasma): sim.
- Ordem de desenho (centro → contorno → detalhe → hachura → cotas → balões → rótulos) com pena luminosa: visto nas cenas 1, 2, 3 e 6.
- 2D sempre; lente por mapeamento de lente pontual; nenhum 3D: sim.
- Apenas azul e branco, mais **uma** cor fora do azul: o carimbo vermelho “MITO”, que cai uma vez (tira `stamp`: seco no quadro 6,16 s, com tranco de câmera) e permanece na prancha; vermelho aparece depois só no logotipo e botão da vinheta oficial (componente do canal).
- O “objeto real” opcional: o anel de Einstein da cena 7 ganha brilho e volume; é a única coisa fora da linguagem de desenho (tira `ring-ignition`: acende em ~1 s, sem voz).
- Notas como legenda: caixa translúcida com regras duplas, célula “NOTA n”, letrada em ~0,35 s, tique de chamada; também lançadas na coluna GENERAL NOTES (cena 8). A coluna fica ilegível no plano geral final (escala 0,33): é um plano de escala/veredito, sem leitura prevista.

## Matriz de planos e continuidade

Cenas com ancoragem distinta: 1 (linha de centro, setas), 2 (dois painéis), 3 (planta circular + gráfico), 4 (planta + gráfico log-log), 5 (carta celeste + sistema interno), 6 (maré + escala), 7 (carta + anel), 8 (prancha inteira). Variam escala e função; a silhueta dominante repete o círculo de visor nas cenas 3, 4, 5 e 7 (quatro de oito), o que é a consequência do tema (planta de órbitas / céu) e está justificado como mudança de função (planta, planta com intruso, carta, anel). Uma cena de duas câmeras (2 e 6) usa pan no meio; as demais têm movimento lento e contínuo. Transições com “FIG. n − 1 riscado e n escrito” no início de cada cena.

Segunda passagem de revisão: a janela 9,5–10,5 s ficava quase parada (só a bolinha andava); a câmera da cena 2 ganhou deriva lenta (zoom 1,10 → 1,13) e a prova foi refeita. Defeitos encontrados e corrigidos em uma rodada: mesa visível no topo (câmera abaixo do limite da folha), notas cobrindo a figura-chave, rótulos sobrepostos à etiqueta de figura, textos curtos demais para o readcheck, margens laterais < 58 px, pré-aparecimento de conteúdo antes do visor ser traçado, texto da pergunta sobre a coluna de notas na cena 8 (a cena 8 passou a abrir no plano geral).

## Tiras críticas (0,2 s)

- `stamp`: carimbo some em um quadro, escala 1,55 → 1 em ~0,2 s, sem quadros vazios.
- `comets-deflect`: trilhas dos cometas se alongam e se curvam à passagem do fantasma tracejado; alguns seguem em linha reta (órbita aberta em relação ao Sol); os pontos nunca saltam.
- `inner-chaos`: trilhas dos planetas internos (Terra em linha grossa) e o fantasma curvado entram; planetas se espalham a partir do periélio do intruso.
- `lens-sky`: grade e estrelas deformadas pela lente enquanto o fantasma atravessa a carta; imagens secundárias discretas.
- `tide`: o corpo se alonga em elipse, depois se parte em fragmentos ao cruzar o raio de maré (ilustração: a ruptura é desenhada como cinco fragmentos, não como simulação).
- `lights-off` e `outro`: o veredito (INVISÍVEL / DETECTADO PELOS EFEITOS) aparece no bloco de título; luzes se apagam; a pergunta da vinheta fica legível sobre a prancha reduzida; vinheta nos últimos 3 s sem sobreposição de notas.
- Fumaça, lava e impactos de partículas: **não aplicáveis** a este tema.

## Ciência × imagens

- O buraco negro nunca é um disco: é linha fantasma (cenas 1 a 5) ou ausência com luz curvada (cena 7). Não há sucção desenhada como fato: as setas do mito são carimbadas.
- Equivalência de gravidade, quatro parâmetros (balões 1 a 4), sinal sutil (resíduo de Netuno/Urano), cometas e órbita da Terra (gráfico e × q: só muda com passagem muito próxima), lente, maré (raio de maré ~ 1 milhão de km), Sol vs horizonte (1 : 24 000), planetas “continuam”, precedente OGLE-2011-BLG-0462 e Gaia BH1 a ~1 560 anos-luz: todos têm fonte em `FACTS.md`.
- Rótulos “esquema ilustrativo” aparecem nas cenas 3, 4 e 5. A cena 5 mostra um caso (uma semente e plano único); outros casos dariam outros desfechos. Não se afirma que a Terra seja ejetada.
- Limitação conhecida: a imagem do sistema interno na cena 5 é pequena (visor de raio 260 unidades); o desfecho é lido pelas trilhas, não por rótulos.

## Comparação com o demo e os dois anteriores

Teste dos seis aspectos (DIRECTOR §11), depois de ler `DEMO.md` (Patent Pending: The Cloud Catcher):

| Aspecto | Demo | Este episódio | Difere |
|---|---|---|---|
| Estrutura | máquina é desenhada, explodida, funciona, falha, revisão faz o símbolo virar chuva | mito carimbado → mesma gravidade e quatro parâmetros → três passagens (REV. A, B, C) → maré e escala → o invisível vira anel | sim |
| Abertura | prancha inteira sobre a mesa, rolo se abre, régua T | linha de centro cruzando a folha vazia, sem a mesa | sim |
| Plano-assinatura | 2× close-up em engrenagem e corrente | anel de Einstein aceso em silêncio (e o carimbo) | sim |
| Caminho de câmera | acompanha a corrente de força até o braço, rede e flor | cortes por células, pan entre dois painéis, planta circular estática, recuo à prancha | sim |
| Forma da trilha | invenção barroca G maior, 108 bpm; queda e silêncio; acorde Dsus4 sem resolução | cravo e celesta em cânone, Ré dórico, 96 bpm; fagote pedal; dois silêncios; acorde de vidro suspenso | parcial (mesma ideia de silêncio e acorde suspenso) |
| Final | carimbo no plano geral e bloco de título | luzes apagam no plano geral, carimbo já no início, pergunta e vinheta | sim |

Cinco de seis diferem totalmente e um parcialmente: critério ≥ 4/6 atendido. Contra os dois anteriores (`oceanos-desaparecessem`: globo 3D PBR escuro com rótulos; `oceano-no-interior-da-terra`: painéis creme de gravura): linguagem, material, câmera e estrutura são distintos nos seis aspectos pelo que a folha `comparacao.jpg` mostra; a partitura deles não foi ouvida nem lida nesta sessão, então a comparação sonora é impossível e não se registra aprovação para ela.

## Resultado

Provas visuais aceitas, com as limitações acima. Nenhuma audição ou inspeção do MP4 final é alegada aqui.

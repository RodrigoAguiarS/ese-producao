# Recursos da Missão 02

Reutilizados sem regeneração: framebuffer/LUTs/dither/mosaico (`src/shared/px.js`), fonte original PT-BR (`font.js`), sprites Beto/Brisa/trânsito/Corvos (`sprites.js`), retratos e carros de cima (`extra.js`), janelas/HUD (`ui.js`, única extensão local: digitação por palavras ASR). Proveniência e hashes das fontes na Missão 01: `sources/reuse.json`. Originais preservados em sua pasta.

Desenho de ambientes existente reutilizado: Cine Aurora (`src/scenes/lot.js`, só drawLot), Avenida da Orla (`orla.js`), telhados/grade de Porto Coral (`chase.js`, só drawCity, sem pathAt/traçado anterior), Distrito das Fábricas (`alley.js`, só cenário, sem minimapa/rota anterior). A encenação e os percursos novos são funções de tempo em `src/main.js`.

Novos recursos reutilizáveis, todos desenhados em índices da paleta oficial em `src/mission.js`:

- `truck(f,open)`: Sinaleiro vermelho, 86×49, três eixos, roda em quatro quadros, porta traseira.
- `truckTop(f)`: Sinaleiro visto de cima, 25×49, frente orientada ao norte.
- `bridgeTop(fb,t,cam)` e `bridgeSide(fb,t,cam,lut)`: Ponte do Estaleiro, água, cabos, postes, trecho avariado e barreiras. Compor outra missão com novas trajetórias; não copiar a animação de interceptação.
- `racks(fb,t,x,y,active)`: três módulos com LEDs e cabos; usados também no interior da carga.
- `trainForecast(fb,t,u)`: locomotiva de carga original e vagões sobre trilhos, deslocamento/rodas/efeito de explosão. O plano atual é uma previsão em monitor, não um acidente consumado.
- Partitura original em `tools/make_audio.py`; instrumentos compartilhados extraídos do episódio anterior em `src/shared/chip.py`, sem copiar sua partitura. Agenda desta missão em events.json e audio/score-events.json.

Legendas: `timeline.json` possui t0, speech_end, t1 e palavras ASR; `gta6-pixel-missao-02.srt` exporta os mesmos cues. HUD mantém ♥♥♥, ¢0120, relógio e linha de objetivo; seta de rota e barra de prazo usam a gramática existente.

Nenhuma imagem externa, shader externo ou fonte adicional no gameplay. Logotipo, Barlow Condensed e áudio oficial da vinheta vêm da biblioteca oficial somente leitura. CREDITS lista motores e licenças. Nenhum arquivo de episódios anteriores foi alterado.

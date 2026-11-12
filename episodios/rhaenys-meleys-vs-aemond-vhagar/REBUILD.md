# Reconstrução — rhaenys-meleys-vs-aemond-vhagar

## Dependências externas (não copiadas para o episódio)

- Biblioteca Lemo-Opuscar, somente leitura, localizada por `lemo_root` em `config/ambiente.local.json` ou por `LEMO_OPUSCAR_HOME`:
  - `styles/cel-anime-80s/demo/cel.js` e `post.js`;
  - `core/render/*.mjs` e `core/render/sheet.py`;
  - `core/branding/ese-outro/` (componente, áudio, ferramentas e a fonte Barlow Condensed SemiBold);
  - `.venv` com numpy, scipy, soundfile, Pillow, edge-tts e faster-whisper.
- Node.js, Chromium (via Playwright Core) e FFmpeg 9, nos caminhos de `config/ambiente.local.json`.
- Rede só para a voz (edge-tts) e para baixar o modelo Whisper `small` na primeira execução.

## Um comando

Na pasta de produção, em PowerShell:

```powershell
.\ese.ps1 run rhaenys-meleys-vs-aemond-vhagar validate
```

O runner executa, com cache por SHA-256, a sequência:
1. `preflight → voice → voice-check → timeline`;
2. `events → audio → audio-check`;
3. `subtitles → readcheck → proof`;
4. `render → master → final-asr → validate`.

As revisões `direction`, `visual-review`, `audio-review` e `deliver` exigem inspeção real e `approve` com nota. Se os insumos mudarem, o runner para e pede a revisão de novo.

## Arquivos do episódio

| Caminho | Papel |
|---|---|
| `lines.json` | Seis falas (`text` exibido, `say` com pronúncia dos nomes, `rate` explícito) |
| `tools/make_timeline.py` | Grade de 96 BPM, 10 cenas, âncoras das falas, `outro.json` |
| `index.html`, `src/main.js` | Página: legendas na fita, título cromado, vinheta oficial, `TEXTS`, eventos de som |
| `src/film.js` | 32 planos das 10 cenas |
| `src/dragon.js`, `src/toon.js` | Rig 3D único (Meleys/Vhagar, cavaleiros) e sombreamento cel com terminador duro, rim e segunda sombra |
| `src/world.js` | Plates pintados (céu, chão, convés) com shader de raio, nuvens, castelo, fumaça, fogo, flare, smear, vento, brasas |
| `src/portrait.js` | Retratos 80s de Rhaenys e Aemond |
| `src/sample.js`, `src/modelsheet.js` | Amostra aprovada pelo usuário (`?sample=1`) e folha de modelos (`?test=model`) |
| `tools/make_audio.py` | Trilha, efeitos, ambiência, mix e vinheta |
| `tools/proof.py`, `tools/validate_extra.py`, `tools/common.py` | Provas, checks próprios e ajudantes |

Determinismo: todo estado visual é função de `t`; a aleatoriedade usa sementes fixas. O check confere dois renders do mesmo instante (64,4 s) com hash idêntico.

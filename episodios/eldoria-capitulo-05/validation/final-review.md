# Revisão final — Capítulo 5: O Primeiro Passo no Avesso

Data: 2026-11-10. Revisor: agente (Claude). MP4 revisado: `eldoria-capitulo-05.mp4` (SHA-256 em `validation/extra-checks.json`), 110,0 s, 1080×1920, 30 fps, H.264 + AAC 48 kHz.

## O que foi inspecionado de verdade

- **Checks oficiais** (`validation/technical-checks.json`, `integration-checks.json`): todos aprovados — decodificação integral, sem quadros pretos, 11 cenas e 11 capítulos no MP4, vinheta em 107 s, loudness −16,0 LUFS, true peak −1,3 dBTP, voz isolada 0,996 e mix 0,981 de similaridade na transcrição, convite final inteiro na mix, SRT com 27 legendas sincronizadas (desvio máximo 0,05 s), logotipo e botão no último quadro, nada da marca nas zonas do Shorts.
- **Checks do episódio** (`VALIDATION.md`): 26 de 26 — silêncios reais em 42,2–42,9 s e 92,0–92,8 s (mix a −240 dBFS), técnicas do estilo presentes no código, ouro só na brasa no geral final, hashes da série (Caps. 1–4 intactos), determinismo, luma mínima 24,7.
- **Quadros extraídos do MP4 final** (e não só do código): título e fenda (16,6 s), o primeiro passo (44,6 s, assinatura), a cúpula dourada (74,8 s), a pergunta com a silhueta (104,2 s), a vinheta (108,6 s e 109,9 s), o pôster.
- **Silhueta do gancho:** a primeira versão lia como poste; redesenhada (cabeça, ombros, manto) e conferida no quadro do MP4 e em recorte ampliado: figura em pé, sem rosto, sem coroa, à direita, fora da área da pergunta.
- **Continuidade:** ouro de Ignira preservado em todas as tabelas; Aurin, a família de Thessa e o Arauto Rubro **não** aparecem; Ignira fala só três frases curtas e verdadeiras; as vozes da série foram mantidas.

## Ajustes tardios (registrados aqui e em TREATMENT §15)

Depois do render inicial: silhueta redesenhada (`avesso.js`, `film.js` cena 11); `avesso.js` recopiado para `eldoria-temporada/serie/` com o hash novo em `REFERENCIA-VISUAL.md`; rodada refeita (provas, revisão visual, render, master, ASR final, validação). Revisão sonora renovada: stems e silêncios idênticos, ASR da mix idêntico.

## Limitações e pendências (não encobertas)

- **Nenhuma audição humana nem exibição em tempo real por mim.** O som foi avaliado por medição, espectrograma e ASR; o movimento, por quadros e tiras. Falta a escuta em celular.
- Falta o julgamento do usuário sobre: o sotaque das vozes multilíngues de Kael (Brian) e Iros (Giuseppe) lendo pt-BR; o efeito "abafado" do Avesso (passa-baixa na mix e leve na voz); a visibilidade e a leitura do anel de ondulação da bota (sutil nas tiras).
- Variações do ASR sem efeito no sentido, mantidas no texto: "Fiquei na minha luz", "Pisa em onde", "Não Havento", "a um mundo", "que é Eldoria".
- O master compartilhado opera em modo dinâmico (LRA da mix 12,5 contra alvo 7), como nos Caps. 1–4; o check de assinatura da vinheta passou (máximo −19,8 dBFS contra fala p95 −13,5 dBFS).
- Thumbnail **não** gerado (o usuário insere `thumbnail.png`). A folha de modelo 8 serve só de referência (sobreposições de montagem).

# Continuidade de encerramento — O terceiro pulso

Master canônico: **parte-3.mp4**,64,000s,1080×1920,24fps,H264/AAC48kHz,−14,0LUFS,TP−1,2dBTP. Cópia para assistir parte-3-shorts.mp4 idêntica por SHA256 `995538f05f5fbb13e680f1ca5d7bda9ca99e9084ba2ac714bf78415677d25e58`. Revisão por quadros reais/tiras/dados; audição humana pendente. Encerramento narrativo da trilogia, semP4.

Este checkpoint sucede o plano atualizado daP2. Os documentos históricos da raiz e os episódiosP1/P2 permanecem intocados; frases antigas “P3 somente planejada” descrevem as sessões anteriores.

| Cena | Intervalo real | Ação e consequência |
|---|---|---|
| 1 — O golpe retorna |0–8s| Pergunta, aviso ficcional e título; espada avança, impacto volta e Nilo recua. A força isolada piora o pulso. |
| 2 — O animal e os canais |8–16,5s| Revelação única de corpo inteiro do Ressonante, animal mineral de três placas; Bren identifica os ritmos e a necessidade de água. Não há barra deHP a zerar. |
| 3 — A via elevada |16,5–23,5s| Iara/Fio sobem; flecha gira trava e a comporta desliza. Canal elevado libera fluxo parcial. Sem repetir a ponte/contrapeso daP2. |
| 4 — Proteger |23,5–29,5s| Duas guardas de Nilo absorvem ondas; braçadeira âmbar participa da defesa e aliados ficam atrás do escudo. |
| 5 — Ligar e curar |29,5–36,5s| Bren liga colunas por raio e cura Nilo; custos e barras coerentes. |
| 6 — Três comandos |36,5–44,5s| Guarda/arco/raio ativam três pips; selo estabiliza, água atravessa ramificações e dreno. Vista da confluência e flood de índices próprios. |
| 7 — O vale em paz |44,5–51,5s| Detalhe da placa perde o pulso vermelho; água une a volta à vila. Roda gira; Nilo entrega a chave e Ada a recebe. |
| 8 — Aventura salva |51,5–64s| Arquivo com três retratos,nível3,HP/recursos finais e chave devolvida. Pergunta de despedida,convite,save. Vinheta oficial61–64s dentro da cena8. |

## Ledger final

Entrada canônica daP2: Nilo60HP/36VG; Iara46HP/28FO; Bren40HP/48MA, todosNV3. Espada6,escudoDEF2,braçadeiraDEF+2,chave e mapa. Valores ficcionais de design, sem interpretação médica/física real.

| Tempo | Evento | Resultado |
|---|---|---|
|3,20s| Espada |VG36→32 |
|4,40s| Impacto devolvido |HP60→54 |
|20,14s| Flecha da comporta |FO28→24 |
|25,30/27,40s| Duas guardas,8HP e3VG cada |HP54→46→38;VG32→29→26 |
|31,25s| Raio |MA48→39 |
|33,56s| Cura12HP,8MA |HP38→50;MA39→31 |
|38,26s| Comando de guarda |VG26→23;primeiro pip |
|40,18s| Comando de arco |FO24→20;segundo pip |
|42,10s| Comando de raio |MA31→22;terceiro pip |
|43,06s| Selo |Três pips ativos,fluxo total e sono do Ressonante |
|49,75s| Entrega |Chave sai do inventário de Nilo e aparece na mão de Ada |
|53,78s| Save |Estado final gravado na UI |

Saída: **NiloNV3,50/60HP,23/36VG; IaraNV3,46/46HP,20/28FO; BrenNV3,40/40HP,22/48MA**. Nenhuma recompensa de nível ou descanso oculto; XP da continuidade não recebe novo ganho. Braçadeira permanece equipada, mapa retido; chave devolvida. Fio permanece com Iara. Ada está na vila; Sálvia não acompanhou o trio. Os valores são amostrados de window.STATE e usados pela mesma lógica que desenha as barras/arquivo, não só declarados em um plano.

O Ressonante adormece, não morre. O Vigia Oco derrotado naP2 era outro ser. Canais restaurados,roda da vila em movimento,ameaça encerrada. A resolução responde à missão inicial pela devolução da ferramenta. Não anunciar outra parte ou criar um novo chefe após o save.

## Recursos e reconstrução

Arte canônicav2 e formatoShorts persistem. assets/identity contém quatro rigs,retratos e Fio; src/palette.json mantém as32cores/duplicatas protegidas. assets/dungeon contém quatro vistas originais e o novo rig mineral de quatro poses, com hashes e model sheet. Gerador tools/build_finale.py. Encenação e reducer em src/film.js; partitura/foley novos em tools/make_audio.py; cue map,stems e fontes preservados. Infraestrutura comum em ../recursos/rpg-core-v2.js e G:\ese-producao\tools; Lemo somente leitura.

Validação técnica do perfil42/42,layout oficial3/3. Integração oficial26/28 emitidos positivos, com diferenças30fps/−16 e erro do seek final preservados, sem falsa aprovação oficial. ASR final passou por similaridade com divergências lexicais registradas; nenhuma audição inventada. Ver VALIDATION,voice-diagnosis e final-review. Para qualquer revisão futura, começar por PRODUCAO e status explícito desta pasta; não tratar um arquivo existente como prova de conclusão.

# Continuidade verificada — Parte 2: Ecos sob a pedra

Arquivo canônico: parte-2.mp4. Exportação idêntica: parte-2-shorts.mp4. SHA256 `1ef1f753d53b07d1fc0e49ed4fce070a263ec16387a32c64ee85a0f878034371`. Duração real **64,000 s**, Shorts1080×1920,24fps,−14LUFS. Inspeção por quadros reais, tiras e medições; não houve escuta humana ou playback contínuo com som.

Este checkpoint sucede os planos históricos da raiz da série. Não modificar a P1 para atualizar esses documentos: seus insumos são protegidos por hash. Arte canônica dos personagens continua sendo v2; v1 foi rejeitada. Cenários e boss da P2 são novos.

| Cena | Intervalo | Estado e ação |
|---|---|---|
| 1 — O limiar | 0–8 s | Portal já aberto; Nilo entra. Pergunta imediata e aviso “Ficção não oficial”. Sem console ou nova abertura da porta. |
| 2 — A caçadora | 8–15 s | Iara e Fio juntam-se ao guerreiro; passagem sob grade, grupo2/3. |
| 3 — O xamã | 15–21 s | Lasca tira4HP de Nilo, Bren cura4; três retratos confirmam grupo3/3. Mana40→32. |
| 4 — O contrapeso | 21–27 s | Nilo segura placa, flecha libera mecanismo, peso desce e ponte alinha. Nilo e Bren avançam; Iara permanece no extremo do vão. A cena seguinte reúne o trio na galeria. |
| 5 — O Vigia Oco | 27–36,25 s | Guarda reduz golpe a3HP. Duas rodadas espada6/flecha8/raio10:48→42→34→24→18→10→0HP. Vigia colapsa. |
| 6 — A recompensa | 36,25–43 s | +50XP, trio nível3; recursos restaurados visíveis. Mapa das Três Vias, sem nova arma. Comando “Formação” apresentado no cabeçalho. |
| 7 — O terceiro ritmo | 43–51 s | Mapa e inscrições têm três vias/pulsos. Sombra gigantesca respira; sem rosto ou criatura inteira. |
| 8 — Não era o fim | 51–64 s | Trio de costas diante da parede; pergunta/convite paraP3. Vinheta oficial61–64 s, dentro da oitava cena. |

## Estado de saída

Nilo: guerreiro, nível3,60/60HP, vigor36/36, XP0/80. Espada comum ATQ6, escudo base DEF2 e Braçadeira de Âmbar DEF+2 preservados. Chave da Eclusa continua no inventário; não foi gasta na porta ou na ponte. Novo item do grupo: Mapa das Três Vias. Iara: caçadora, nível3,46/46HP,foco28/28, arco preservado. Bren: xamã, nível3,40/40HP,mana48/48, bastão preservado. Fio acompanha Iara.

Antes da restauração: Nilo47HP,19VG; Iara16FO; Bren14MA. Esses recursos vêm das duas rodadas de combate e da cura/guarda, não de dano posterior ao nível3. Nenhum dano após a recompensa. O ledger exportado e a UI relacionam ações e recursos; a aritmética é uma regra ficcional de design.

O Vigia Oco não é o Ressonante. Foi derrotado, mas os três canais ainda não foram restaurados. Não houve luta com a ameaça principal, revelação completa, volta à vila nem devolução da chave. Sálvia e Ada continuam fora da masmorra. O fim prepara uma solução cooperativa; não concluir que eliminar o guardião resolveu a ressonância.

## Recursos e retomada

Identidades locais em assets/identity:3rigs,Fio,retratos; paleta em src/palette.json. Originais canônicos v2 permanecem na P1. Nova masmorra em assets/dungeon e gerador tools/build_dungeon.py. O boss, inscrições,mapa e animações são desenhados em src/film.js. Infraestrutura genérica em ../recursos/rpg-core.js e G:\ese-producao\tools. Nova partitura/foley em tools/make_audio.py, com eventos e cinco stems preservados.

Para P3, ler PRODUCAO, status explícito da P2, este checkpoint, PLANO-PARTE-3-ATUALIZADO.md, regras oficiais e STYLE inteiro em uma sessão nova. Prioridade persistente: Shorts1080×1920,180×320×6,24fps e−14LUFS; fantasia medieval detalhada e personagens expressivos. Criar três estruturas antes do demo e novos enquadramentos/arranjo. P3 segue somente planejada.

Validação:41/41 checks nativos e layout oficial3/3. Integração30fps/−16 incompatível por decisão de estilo; log preservado com26/28 positivos e falha na extração oficial do último frame. Ver VALIDATION e final-review para alcance e pendência auditiva. Não presumir aprovação estética do usuário.

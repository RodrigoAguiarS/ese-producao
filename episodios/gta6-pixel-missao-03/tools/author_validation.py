"""Adapta a infraestrutura de medição anterior; não altera os arquivos-fonte anteriores."""
from pathlib import Path
P=Path(__file__).resolve().parents[1];OLD=P.parent/'gta6-pixel-missao-02'
raw=(OLD/'tools/validate_extra.py').read_text(encoding='utf-8')
raw=raw.replace('gta6-pixel-missao-01/gta6-pixel-missao-01.mp4','gta6-pixel-missao-02/gta6-pixel-missao-02.mp4').replace('ffprobe-missao-01','ffprobe-missao-02').replace('MP4 real da Missão 01','MP4 real da Missão 02')
raw=raw.replace("P.parent/'gta6-pixel-missao-01/src/shared'","P.parent/'gta6-pixel-missao-02/src/shared'")
raw=raw.replace("['bloqueio','interceptacao','abrir-carga','oraculo','trem-explosao','vinheta']","['moto','aproximacao','embarque','servidores','registro','ameaca','observador','vinheta']")
raw=raw.replace("'-ss','33.8'","'-ss','23.7'")
raw=raw.replace('Missão 02: A Ligação do Amanhã','Missão 03: O Trem Fantasma')
raw=raw.replace('demo, Missão 01, Parte 3','demo, Missão 02, Missão 01')
start=raw.index(" '## Continuidade e reconstrução'") if " '## Continuidade e reconstrução'" in raw else -1
old='Continua às 23:03 após a fotografia da Missão 01; termina às 23:06 antes do Farol e da resolução da trilogia. Voz anônima preservada; ¢0120; sem SEGREDOS/ATENÇÃO. PROJETO ORÁCULO não recebe autoria ou explicação científica. Trem explode apenas dentro de PREVISÃO. Gancho da Missão 03: tentar impedir o evento previsto. Documentação aditiva compartilhada: `../gta6-pixel-trilogia/`.'
new='Acontece23:37–23:39, após Farol23:10 e antes da Parte2 às23:40. O prazo00:00 passa a ser decodificado do dispositivo; faltam23min no início. Beto embarca no Trem07, descobre milhares de perfis, seu nome e os registros das missões; PREVISÃO003 anuncia sua eliminação na Missão04, AMANHÃ00:04. Observador sem identidade; autoria do Oráculo desconhecida. Explosão e morte não se consumam. Gancho: Missão04 — Traição na Cidade. HUD0120 e semSEGREDOS/ATENÇÃO preservados. Adições compartilhadas em `../gta6-pixel-trilogia/`.'
assert old in raw;raw=raw.replace(old,new)
(P/'tools/validate_extra.py').write_text(raw,encoding='utf-8')
print('Adaptador complementar baseado na infraestrutura existente; novos trechos e continuidade.')

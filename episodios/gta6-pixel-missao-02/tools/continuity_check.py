"""Verifica adições à documentação sem apagar linhas anteriores; registra hash e escopo."""
from common import *
import re
names=['SERIES_BIBLE.md','CONTINUIDADE.md','PERSONAGENS.md','CIDADE.md','RECURSOS-REUTILIZAVEIS.md']
records=[]
for name in names:
 old=P/'sources/continuity'/name;new=P.parent/'gta6-pixel-trilogia'/name
 before=old.read_text(encoding='utf-8-sig').splitlines();after=new.read_text(encoding='utf-8-sig').splitlines();cur=0
 for line in before:
  while cur<len(after) and after[cur]!=line:cur+=1
  if cur==len(after):raise ValueError('Linha anterior não preservada em '+name+': '+line)
  cur+=1
 raw='\n'.join(after)
 if not re.search(r'Missão(?: secreta)? 02',raw,re.I) or 'oráculo' not in raw.casefold():raise ValueError('Adição insuficiente: '+name)
 records.append(dict(file=str(new),initial_snapshot=str(old),before_sha256=sha(old),after_sha256=sha(new),original_lines_preserved=True,new_lines=len(after)-len(before)))
write('sources/continuity-update.json',dict(episode='gta6-pixel-missao-02',mp4_sha256=sha(P/(P.name+'.mp4')),mode='adições; todas as linhas prévias mantidas em ordem',documents=records,open_items=['Audição subjetiva e visualização audiovisual integral em velocidade normal não efetuadas. deliver permanece pendente, sem aprovação fictícia.']))
print('Continuidade atualizada em cinco documentos, todas as linhas originais preservadas.')

"""Inspeciona adições à documentação compartilhada sem remover linhas originais."""
from common import *
import re
names=['SERIES_BIBLE.md','CONTINUIDADE.md','PERSONAGENS.md','CIDADE.md','RECURSOS-REUTILIZAVEIS.md'];out=[]
for name in names:
 old=P/'sources/continuity'/name;new=P.parent/'gta6-pixel-trilogia'/name
 before=old.read_text(encoding='utf-8-sig').splitlines();after=new.read_text(encoding='utf-8-sig').splitlines();cur=0
 for line in before:
  while cur<len(after) and after[cur]!=line:cur+=1
  if cur==len(after):raise ValueError('Linha anterior não preservada: '+name+' / '+line)
  cur+=1
 raw='\n'.join(after)
 assert re.search(r'Missão(?: secreta)? 03',raw,re.I) and 'oráculo' in raw.casefold(),name
 if name in ['SERIES_BIBLE.md','CONTINUIDADE.md']:assert '04' in raw,name
 out.append(dict(file=str(new),initial_snapshot=str(old),before_sha256=sha(old),after_sha256=sha(new),original_lines_preserved=True,new_lines=len(after)-len(before)))
write('sources/continuity-update.json',dict(episode=P.name,mp4_sha256=sha(P/(P.name+'.mp4')),mode='adições, linhas anteriores mantidas em ordem',documents=out,open_items=['Audição subjetiva e reprodução audiovisual integral com som não efetuadas; deliver permanece pendente.']))
print('Cinco documentos verificados, todas as linhas anteriores preservadas.')

"""Author Part3 manifest/additive generic adapters. Not a rebuild entry point."""
# FERRAMENTA HISTÓRICA/ESPECIALIZADA (tools/historico.py): não é um comando genérico; execução direta exige ESE_HISTORICO=1.
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
import historico as _historico; _historico.exigir('prepare_part3.py', via_runner=False)
from pathlib import Path
import json,hashlib,copy
R=Path(__file__).resolve().parents[1];S=R/'episodios/mmorpg-pixel-trilogia';E=S/'parte-3';P=S/'parte-2';P1=S/'parte-1'
def put(p,v):
    p.parent.mkdir(parents=True,exist_ok=True);p.write_text(v if isinstance(v,str) else json.dumps(v,ensure_ascii=False,indent=2),encoding='utf-8')
texts=[(1,'Uma espada pode piorar tudo?'),(1,'Nilo golpeia. A montanha devolve o impacto.'),(2,'Bren entende: a criatura responde a três ritmos.'),(2,'É preciso devolver água aos canais.'),(3,'Iara e Fio alcançam a comporta.'),(3,'Uma flecha libera o canal elevado.'),(4,'Nilo protege o grupo com a braçadeira.'),(5,'Bren liga as colunas com um raio.'),(5,'E cura Nilo entre os pulsos.'),(6,'Três comandos no mesmo ritmo.'),(6,'A água retorna. O selo se estabiliza.'),(7,'O Ressonante adormece.'),(7,'Na vila, Nilo devolve a chave a Ada.'),(8,'Que aventura você viveria nesse mundo?'),(8,'Inscreva-se no E SE...?')]
put(E/'lines.json',[{'id':f'p3_{i+1:02d}','scene':s,'text':t} for i,(s,t) in enumerate(texts)])
put(E/'ROTEIRO.md','# O terceiro pulso — roteiro\n\n'+'\n\n'.join(f'Cena{s} — {t}' for s,t in texts)+'\n\nInterpretação hipotética e não oficial; história original. Durações medidas da voz, não aceleradas.\n')
story={'targets':[8,8,7,6,7,8,7,8],'titles':['O golpe retorna','O animal e os canais','A via elevada','Proteger','Ligar e curar','Três comandos','O vale em paz','Aventura salva'],'silence_scenes':[2,6],'question':'Que aventura você viveria nesse mundo?','critical':[0,2,3,5,6],'style_frames':[[1,.73],[5,.73],[6,.73]],'final_state':{'nilo':{'hp':50,'vg':23},'iara':{'hp':46,'fo':20},'bren':{'hp':40,'ma':22},'gateOpen':True,'pulses':7,'seal':True,'asleep':True,'key':False,'saved':True}}
put(E/'src/story.json',story)
# Extend only the shared generic identity renderer; previous core stays immutable.
core=(S/'recursos/rpg-core.js').read_text(encoding='utf-8').replace("'actors/bren']","'actors/bren','actors/ada']").replace("['nilo','iara','bren']","['nilo','iara','bren','ada']")
put(S/'recursos/rpg-core-v2.js',core)
# Technical proof generator, parameterized by a story specification.
txt=(P/'tools/proof.py').read_text(encoding='utf-8').replace('EP=Path(__file__).resolve().parents[1];ROOT=EP.parents[2]',"import sys\nROOT=Path(sys.argv[1]).resolve();EP=Path(sys.argv[2]).resolve();ST=json.loads((EP/'src/story.json').read_text(encoding='utf-8'))")
txt=txt.replace('for si,frac in ((2,.5),(3,.5),(4,.5),(6,.5)):',"for si in ST['critical']:\n    frac=.5")
txt=txt.replace('style=[pairs[3][1],pairs[4][0],pairs[6][1]]',"style=[round(T['scenes'][i]['t0']+(T['scenes'][i]['narrative_end']-T['scenes'][i]['t0'])*f,3) for i,f in ST['style_frames']]")
txt=txt.replace('times+=[round(T[\'duration\']-.05,3),round(T[\'outro\'][\'t0\']+.8,3)]',"times+=[round(T['duration']-.05,3),round(T['outro']['t0']+.8,3)]+[round(T['scenes'][i]['t0']+(T['scenes'][i]['narrative_end']-T['scenes'][i]['t0'])*f,3) for i,f in ST['style_frames']]")
txt=txt.replace("(path(pairs[4][0]),'PARTE2 / NOVA MASMORRA')","(path(pairs[5][1]),'PARTE3 / SELO RESTAURADO')").replace("(EP.parent/'parte-1/contact-sheet.jpg','ANTERIOR / PARTE1')","(EP.parent/'parte-2/contact-sheet.jpg','ANTERIOR / PARTE2')").replace("(ROOT/'episodios/buraco-negro-sistema-solar/contact-sheet.jpg','ANTERIOR / BLUEPRINT')","(EP.parent/'parte-1/contact-sheet.jpg','ANTERIOR / PARTE1')")
txt=txt.replace("ROOT/'tools/native_page.mjs'","ROOT/'tools/native_page_v2.mjs'")
put(R/'tools/native_proof.py',txt)
txt=(R/'tools/native_extra.py').read_text(encoding='utf-8').replace('tiras críticas a 0.2s, incluindo cura/ponte/combate/respiração','tiras críticas de ação e transição a 0.2s').replace("len(proof['critical'])==4","len(proof['critical'])>=4")
put(R/'tools/native_extra_v2.py',txt)
txt=(R/'tools/native_page.mjs').read_text(encoding='utf-8')
txt=txt.replace("if(p[i+k]!==p[j+k])same=false;","if(p[i+k]!==p[j+k])same=false;")
end=txt.index(' const layout=')
txt=txt[:end]+''' const st=await page.evaluate(()=>{
  const events=window.EV.filter(e=>e.delta||e.flags),ts=[0,...events.flatMap(e=>[Math.max(0,e.t-1/24),e.t+1/24]),window.DUR-.05];
  return {events,samples:ts.map(t=>({t,state:window.STATE(t)})),final:window.STATE(window.DUR-.05)};
 });
 const spec=JSON.parse(fs.readFileSync(path.join(ep,'src/story.json'),'utf8')).final_state;
 const equal=(got,want)=>Object.entries(want).every(([k,v])=>typeof v==='object'?equal(got[k],v):got[k]===v);
 const bounds=st.samples.every(s=>s.state.nilo.hp>=0&&s.state.nilo.hp<=60&&s.state.nilo.vg>=0&&s.state.iara.fo>=0&&s.state.bren.ma>=0);
 st.ok=equal(st.final,spec)&&bounds;fs.writeFileSync(path.join(ep,'validation/state-samples.json'),JSON.stringify(st,null,2));
 checks.push({name:'estado final real da página e limites dos recursos',ok:st.ok});
''' +txt[end:]
put(R/'tools/native_page_v2.mjs',txt)
M=json.loads((P/'episode.json').read_text(encoding='utf-8'));M=copy.deepcopy(M)
M.update(title='E se World of Warcraft fosse um RPG de 16 bits? — Parte 3: O terceiro pulso',editorial_order=5,previous_episodes=[{'slug':f'mmorpg-pixel-trilogia/parte-{i}','style':'pixel-rpg','record':str(S/f'parte-{i}/TREATMENT.md'),'proof':str(S/f'parte-{i}/contact-sheet.jpg'),'external':False} for i in [2,1]],production_status='Produção da conclusão autorizada; ainda sem revisão do master.')
M['validation_profile']['decision_sha256']=hashlib.sha256((E/'sources/decisao-perfil.md').read_bytes()).hexdigest()
M['params']['asr_prompt']='Português brasileiro. Nilo, Iara, Fio, Bren, Ada, Ressonante, braçadeira, comporta, selo. Canal E Se.'
M['authoring_tools']=['{root}/tools/prepare_part3.py: autoria inicial, não é comando de rebuild','apply_patch/PowerShell/view_image: autoria e inspeção; sem subagentes','P2/episode.json e tools/proof.py como infraestrutura técnica; nenhuma cena, animação temporal ou partitura anterior copiada']
M['dependencies'].update(identity='Nilo/Iara/Bren/Ada/Fio/retratos canônicosv2,P1 somente leitura',native='rpg-core-v2.js genérico; FB/font.js oficiais; film.js inteiramente novo',audio='Novo arranjo do motivo, nova síntese foley; chiptune genérico compartilhado e assinatura oficial')
M['stage_consumption']={'direction':'Guias oficiais,STYLE completo,3estruturas,brief,checkpointP2,planos e bíblia','identity':'4rigs,retratos,Fio/paleta v2;core genérico com Ada;gerador3ambientes novos','visual':'film.js novo,3placas/6apoios,4estados da água,UI causal;sem shader externo','audio':'Nova partitura/foley via chip_audio.py;TTS gratuito,ASR small,5stems;vinheta oficial','qa':'Provas atuais,5tiras,comparaçõesP2/P1/demo;estado realSTATE,FFmpeg/ffprobe,ASR e hashes'}
steps={s['id']:s for s in M['steps']}
steps['direction']['inputs']=['TREATMENT.md','FACTS.md','sources/BRIEF.md','sources/decisao-perfil.md','ROTEIRO.md','{root}/AGENTS.md','{root}/PRODUCAO.md','{root}/config/canal.json','{lib}/AGENTS.md','{lib}/DIRECTOR.md','{lib}/TECHNIQUE.md','{lib}/core/README.md','{lib}/styles/pixel-rpg/STYLE.md','{lib}/output/QUALITY-GUIDELINES-E-SE.md','{lib}/output/PROMPT-MESTRE-E-SE.md','{lib}/core/branding/ese-outro/README.md']+[str(S/n) for n in ['SERIES_BIBLE.md','PERSONAGENS.md','MUNDO.md','ESTILO-VISUAL.md','RECURSOS-REUTILIZAVEIS.md','CONTINUIDADE-PARTE-2.md']]+[str(P/n) for n in ['TREATMENT.md','CONTINUIDADE-FINAL.md','PLANO-PARTE-3-ATUALIZADO.md','validation/final-review.md']]
steps['identity']['inputs']=[str(S/'recursos/rpg-core-v2.js'),str(P1/'assets/v2/portraits.px'),str(P1/'assets/v2/fio.px'),str(P1/'src/palette.json')]+[str(P1/f'assets/v2/actors/{n}.px') for n in ['nilo','iara','bren','ada']]+['tools/build_finale.py']
steps['identity']['command']=['{python}','-B','tools/build_finale.py']
steps['voice-check']['inputs']=[x for x in steps['voice-check']['inputs'] if 'voice-diagnosis' not in x]
steps['proof']['command']=['{python}','-B','{root}/tools/native_proof.py','{root}','{episode}']
steps['proof']['inputs']=[x for x in steps['proof']['inputs'] if x not in ['tools/proof.py','{root}/tools/native_page.mjs'] and 'buraco-negro' not in x]+['{root}/tools/native_proof.py','{root}/tools/native_page_v2.mjs',str(P/'contact-sheet.jpg')]
steps['proof']['outputs']+=['validation/state-samples.json']
steps['validate']['inputs']=[x.replace('{root}/tools/native_extra.py','{root}/tools/native_extra_v2.py') for x in steps['validate']['inputs']]+['validation/state-samples.json',str(P/'parte-2.mp4')]
steps['export-short']['outputs']=['parte-3-shorts.mp4','validation/export.json']
steps['deliver']['inputs']=[x.replace('parte-2-shorts.mp4','parte-3-shorts.mp4') for x in steps['deliver']['inputs'] if 'PLANO-PARTE-3-ATUALIZADO' not in x and 'CONTINUIDADE-PARTE-2.md' not in x]
put(E/'episode.json',M)
put(E/'index.html',"<!doctype html><html lang='pt-BR'><meta charset='UTF-8'><meta name='viewport' content='width=device-width,initial-scale=1'><title>O terceiro pulso — Parte3</title><style>*{box-sizing:border-box}html,body{margin:0;width:100%;height:100%;overflow:hidden;background:#10121c}canvas{display:block;width:100vw;height:100vh;image-rendering:pixelated}</style><canvas id='game' width='1080' height='1920'></canvas><script type='module' src='src/film.js'></script></html>")
print('Roteiro15falas,perfil persistente e infraestrutura aditiva preparados; P1/P2 intocados.')

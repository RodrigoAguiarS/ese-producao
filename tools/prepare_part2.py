"""One-time manifest authoring; no rendering, no library writes."""
# FERRAMENTA HISTÓRICA/ESPECIALIZADA (tools/historico.py): não é um comando genérico; execução direta exige ESE_HISTORICO=1.
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
import historico as _historico; _historico.exigir('prepare_part2.py', via_runner=False)
from pathlib import Path
import json,hashlib
R=Path(__file__).resolve().parents[1];S=R/'episodios/mmorpg-pixel-trilogia';E=S/'parte-2';P=S/'parte-1'
def put(path,value):
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_text(value if isinstance(value,str) else json.dumps(value,ensure_ascii=False,indent=2),encoding='utf-8')
lines=[(1,'Você entraria sozinho nessa masmorra?'),(1,'Nilo descobre que precisa de aliados.'),(2,'Iara chega com seu arco.'),(2,'Fio fareja uma passagem entre as pedras.'),(3,'Bren cura uma ferida de Nilo. O grupo está completo.'),(4,'Nilo sustenta a ponte. Iara acerta o contrapeso.'),(5,'Um guardião de pedra bloqueia a galeria.'),(5,'Escudo, flecha e raio: três ataques, um só ritmo.'),(6,'Vitória! Nível 3. Mas a recompensa é um mapa, não uma espada.'),(7,'O mapa revela três canais.'),(7,'E uma criatura imensa respira atrás da parede.'),(8,'E se vencer não fosse a solução? Continue na Parte 3.'),(8,'Inscreva-se no E SE...?')]
L=[{'id':f'p2_{i+1:02d}','scene':s,'text':t} for i,(s,t) in enumerate(lines)]
L[8]['say']=lines[8][1].replace('3','três');L[11]['say']=lines[11][1].replace('3','três')
put(E/'lines.json',L)
put(E/'ROTEIRO.md','# Parte 2 — Ecos sob a pedra\n\n'+'\n\n'.join(f'Cena {s} — {t}' for s,t in lines)+'\n\nAs durações serão medidas das tomadas reais. Toda ação dramática é ficção original.\n')
decision='''# Decisões herdadas e escopo atual

O usuário determinou: “então use para resolver o conflito use o estilo obrigatório, não gostei da arte.” Escolheu “Fantasia medieval detalhada, com cenários ricos e personagens expressivos” e corrigiu: “video precisa está no formato de shorts igual ao demais videos.”

Pedido atual: “crie a segunda parte.” Mantêm-se 1080×1920, framebuffer180×320 com escala6,24fps e−14LUFS. Reutilizar apenas identidades e infraestrutura; criar cenários, composição, movimentos e arranjo próprios. A autorização não transforma falhas dos validadores30fps/−16 em aprovação oficial. Biblioteca e Parte1 preservadas. Sem produção da Parte3.
'''
put(E/'sources/decisao-perfil.md',decision)
M=json.loads((E/'episode.json').read_text(encoding='utf-8'));old=json.loads((P/'episode.json').read_text(encoding='utf-8'))
M.update(title='E se World of Warcraft fosse um RPG de 16 bits? — Parte 2: Ecos sob a pedra',style='pixel-rpg',editorial_order=4,previous_episodes=[{'slug':'mmorpg-pixel-trilogia/parte-1','style':'pixel-rpg','record':str(P/'TREATMENT.md'),'proof':str(P/'contact-sheet.jpg'),'external':False},old['previous_episodes'][0]],exceptions=old['exceptions'],validation_profile={'id':'pixel-rpg-shorts','decision':'sources/decisao-perfil.md','decision_sha256':hashlib.sha256(decision.encode()).hexdigest(),'official_compatibility':False},series_root=str(S))
M['params'].update(fps=24,lufs=-14,native_width=180,native_height=320,asr_model='small',asr_prompt='Português brasileiro. Nilo, Iara, Bren, Fio, Vigia Oco, nível três, Parte três. Canal E Se.')
M['dependencies']={'identity':'Nilo/Iara/Bren/Fio e retratos da arte v2 da Parte1, stage identity; nenhuma cena importada','native':'FB/font.js genéricos do Lemo somente leitura; rpg-core.js compartilhado; film.js autoral','runtime':'Python3.11.9, Pillow13,numpy,scipy,soundfile,edge-tts,faster-whisper small; Node24.13,playwright-core/Chrome,FFmpeg9.0.1','fonts':'pixel font.js MIT; Barlow Condensed OFL da vinheta oficial','audio':'Nova partitura/foley sintéticos, cinco stems; assinatura oficial imutável','inspection':'Medições, ASR e quadros reais; não equivale a escuta humana'}
for src,dest in [('preflight_style.py','native_preflight.py'),('validate_style.py','native_validate.py'),('check_page.mjs','native_page.mjs')]:
    txt=(P/'tools'/src).read_text(encoding='utf-8')
    if src=='preflight_style.py':txt=txt.replace("HERE=Path(__file__).resolve().parents[1]\nROOT=HERE.parents[2]","ROOT=Path(sys.argv[1]).resolve();HERE=Path(sys.argv[2]).resolve()")
    elif src=='validate_style.py':
        txt=txt.replace("EP=Path(__file__).resolve().parents[1];ROOT=EP.parents[2]","ROOT=Path(sys.argv[1]).resolve();EP=Path(sys.argv[2]).resolve()")
        txt=txt.replace("EP/'parte-1.mp4'","EP/(EP.name+'.mp4')").replace("'loudness integrado','pergunta final visível antes da vinheta'","'loudness integrado'")
    put(R/'tools'/dest,txt)
story={'targets':[8,7,6,6,9,6,8,9],'titles':['O limiar','A caçadora','O xamã','O contrapeso','O Vigia Oco','A recompensa','O terceiro ritmo','Não era o fim'],'silence_scenes':[5,7],'question':'E se vencer não fosse a solução? Continue na Parte 3.','motif':[62,69,72,76]}
put(E/'src/story.json',story)
# Share only deterministic timing mechanics, parameterized by episode/story.
txt=(P/'tools/make_timeline.py').read_text(encoding='utf-8')
txt=txt.replace('import json','import json\nimport sys',1).replace('EP=Path(__file__).resolve().parents[1]',"EP=Path(sys.argv[1]).resolve();ST=json.loads((EP/'src/story.json').read_text(encoding='utf-8'))")
txt=txt.replace('(.5 if s in (5,7) else .08)','(.5 if s+1 in ST["silence_scenes"] else .08)').replace('targets=[10,6,6,6,7,6,9,11]','targets=ST["targets"]')
start=txt.index("titles=['");end=txt.index('\n',start);txt=txt[:start]+"titles=ST['titles']"+txt[end:]
txt=txt.replace('(.5 if s in (5,7) else .04)','(.5 if s+1 in ST["silence_scenes"] else .04)')
txt=txt.replace("'Você vem descobrir na Parte 2?'","ST['question']").replace("[[scenes[5]['t0'],scenes[5]['t0']+.45],[scenes[7]['t0'],scenes[7]['t0']+.45]]","[[scenes[s-1]['t0'],scenes[s-1]['t0']+.45] for s in ST['silence_scenes']]")
put(R/'tools/native_timeline.py',txt)
# Generic drawing helpers only: no scenes, camera, event timings or score copied.
txt=(P/'src/film.js').read_text(encoding='utf-8');start=txt.index('const clip=');end=txt.index('function status(')
helpers=txt[start:end].replace('const ACT={};',"const ACT={};").replace("['nilo','ada','iara','bren','salvia']","['nilo','iara','bren']")
helpers=helpers.replace("const EN=Array.from({length:16},(_,i)=>crop(A.enemies,i%8*48,Math.floor(i/8)*48,48,48));\n",'')
helpers=helpers.replace('y+uiY','y').replace('y+=uiY;','')
core="import {FB,hash,bayer} from '/styles/pixel-rpg/demo/px.js';\nimport {text as baseText,glyphW} from '/styles/pixel-rpg/demo/font.js';\nexport {hash,bayer};\nexport async function makeRPG(P){\nconst NW=180,NH=320;const fb=new FB(NW,NH);let texts=[];\nconst A={};for(const name of ['portraits','fio','actors/nilo','actors/iara','actors/bren']){const b=await(await fetch('assets/identity/'+name+'.px')).arrayBuffer(),v=new DataView(b),w=v.getUint16(0,true),h=v.getUint16(2,true);A[name]={w,h,d:new Uint8Array(b,4),get(x,y){return x>=0&&y>=0&&x<w&&y<h?this.d[(y|0)*w+(x|0)]:255;}};}\n"+helpers+"\nconst colors=P.colors.map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)));colors.push(colors[0],colors[18],colors[11]);const LUT=new Uint32Array(256);colors.forEach((c,i)=>LUT[i]=(255<<24)|(c[2]<<16)|(c[1]<<8)|c[0]);\nconst canvas=document.querySelector('#game'),ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;const low=document.createElement('canvas');low.width=NW;low.height=NH;const lc=low.getContext('2d'),pixels=lc.createImageData(NW,NH),words=new Uint32Array(pixels.data.buffer);\nreturn {fb,A,clip,ease,txt,tw,wrap,box,label,crop,actor,portrait,bar,blitScaled,begin(){texts=[];},getTexts(){return texts;},pushText(r){texts.push(r);},present(){for(let i=0;i<57600;i++)words[i]=LUT[fb.d[i]];lc.putImageData(pixels,0,0);ctx.drawImage(low,0,0,1080,1920);}};}\n"
put(S/'recursos/rpg-core.js',core)
# Additive shared infrastructure; previous episode is untouched.
steps={x['id']:x for x in M['steps']}
steps['direction']['inputs']+=['sources/BRIEF.md','sources/decisao-perfil.md','ROTEIRO.md','{root}/PRODUCAO.md','{lib}/AGENTS.md','{lib}/DIRECTOR.md','{lib}/TECHNIQUE.md','{lib}/core/README.md',str(S/'BIBLIA.md'),str(S/'CONTINUIDADE.md'),str(P/'CONTINUIDADE-FINAL.md')]
# Only append paths that exist; naming of archived continuity is recorded explicitly below.
steps['direction']['inputs']=[x for x in steps['direction']['inputs'] if '{' in x or not Path(x).is_absolute() or Path(x).exists()]
for f in S.glob('*.md'):steps['direction']['inputs'].append(str(f))
steps['preflight']['command']=['{python}','-B','{root}/tools/native_preflight.py','{root}','{episode}'];steps['preflight']['inputs']+=['{root}/tools/native_preflight.py','sources/decisao-perfil.md'];steps['preflight']['cache']['manifest']+=['validation_profile']
steps['timeline']['inputs']=['lines.json','audio/voice','src/story.json','{root}/tools/native_timeline.py'];steps['timeline']['command']=['{python}','-B','{root}/tools/native_timeline.py','{episode}']
identity={'id':'identity','deps':['direction'],'inputs':[str(S/'recursos/rpg-core.js'),str(P/'assets/v2/portraits.px'),str(P/'assets/v2/fio.px'),str(P/'src/palette.json')]+[str(P/f'assets/v2/actors/{x}.px') for x in ['nilo','iara','bren']]+['tools/build_dungeon.py'],'outputs':['assets/identity','assets/dungeon','src/core.js','src/palette.json'],'command':['{python}','-B','tools/build_dungeon.py'],'cache':{'params':[],'env':['python'],'manifest':[]},'runtime_dependencies':['Python stdlib, Pillow, numpy']}
M['steps'].insert(2,identity)
for sid in ['events','readcheck','proof','render']:
    steps[sid]['inputs']+=['assets','{lib}/styles/pixel-rpg/demo/px.js','{lib}/styles/pixel-rpg/demo/font.js','{lib}/styles/pixel-rpg/DEMO.md','{lib}/core/branding/ese-outro/assets','{lib}/package-lock.json']
steps['events']['deps']+=['identity']
steps['proof']['inputs']+=['{root}/tools/native_page.mjs',str(P/'contact-sheet.jpg'),str(R/'episodios/buraco-negro-sistema-solar/contact-sheet.jpg')];steps['proof']['outputs']+=['strips','validation/page-checks.json','validation/proof-index.json']
steps['validate']['command']=['{python}','-B','{root}/tools/native_validate.py','{root}','{episode}'];steps['validate']['inputs']+=['{root}/tools/native_validate.py','{root}/tools/cache.py','{root}/tools/pipeline.py','sources/decisao-perfil.md','validation/page-checks.json','validation/proof-index.json','assets'];steps['validate']['cache']['manifest']+=['validation_profile']
for sid in ['audio']:
    steps[sid]['outputs']+=['audio/score-events.json','validation/sound-metrics.json']
    steps[sid]['inputs']+=['{lib}/core/audio/sfx.py','{lib}/core/branding/ese-outro/ese-outro.config.json']
M['stage_consumption']={'direction':'Brief atual, tratamento3estruturas, guias, bíblia/continuidade e regras de estilo lidas','identity':'Somente3rigs, retratos e Fio; paleta/core genéricos; masmorra original gerada por build_dungeon.py','visual':'film.js autoral, identity/dungeon, font/FB, render oficial e vinheta/fonts; não importar cenas de P1','audio':'TTS gratuito, takes reais, nova partitura procedural e foley, scipy/numpy/soundfile, vinheta oficial','qa':'Quadros da página/MP4,tiras,comparaçãoP1/blueprint/demo,ffprobe/FFmpeg,Whisper e relatórios de hash'}
put(E/'episode.json',M)
print('Parte2: roteiro, perfil persistente, infraestrutura genérica e manifesto preparados. P1 não alterada.')

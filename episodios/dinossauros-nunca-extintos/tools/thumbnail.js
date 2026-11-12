import {B,C,sheet,newScene,figure,treeFig,tint,engraveText} from '/episode/src/kit.js';
import {HD} from '/episode/src/scenes.js';
import {measure} from '/episode/src/engine/plate.js';
const M=await(await fetch('/work/episode.json')).json(),c=document.getElementById('c'),g=c.getContext('2d');
for(const [url,style] of [['f7.woff2','normal'],['f6.woff2','italic']]){const f=new FontFace('IM Fell English',`url(/library/core/fonts/${url})`,{weight:'400',style});await f.load();document.fonts.add(f);}
// Entirely new static layout, reusing only this episode's creatures and engraving tools.
const S=newScene();sheet(g);
const tree=treeFig(S,'tree',C.broadleaf({h:380,w:300,seed:5}),{x:180,y:1210,s:.8},{t0:0,t1:1,seed:121});
const small=figure(S,'small',HD.C(),{x:305,y:1400,s:.43},{t0:0,t1:1,seed:131});
const hero=figure(S,'hero',HD.D(),{x:510,y:1310,s:.90},{t0:0,t1:1,seed:151,spacing:3.2});
// Flat transparent mineral/earth washes are under the engraved ink, as in plate V.
tint(S,tree,'#6b8f4e',0,1,{alpha:.55,seed:4});
tint(S,small,'#b07a4b',0,1,{alpha:.6,seed:6});
tint(S,hero,'#a2523a',0,1,{alpha:.62,seed:8});
// Same grass vocabulary as the episode, a small grounded foreground without new scenery.
S.ink.group('grass');for(let i=0;i<9;i++)C.grassTuft(S.ink,{x:90+i*110,y:1435-(i%3)*15,s:.85,seed:140+i});S.ink.schedule('grass',0,1,{conc:6});
S.wash.draw(g,99);S.ink.draw(g,99);
const lines=[['E SE',140,410],['OS DINOSSAUROS',85,520],['NUNCA TIVESSEM',79,620],['SIDO EXTINTOS?',87,730]],bounds=[];
for(const [text,size,y] of lines){engraveText(g,text,540,y,{size,track:.015,p:1});const m=measure(g,text,{size,track:.015});bounds.push({text,x0:540-m.tw/2-3,x1:540+m.tw/2+3,y0:y-size,y1:y+6,size});}
engraveText(g,'formas hipotéticas',540,810,{size:42,italic:true,track:.01,p:1});
const logo=new Image();logo.src='/logo';await logo.decode();g.drawImage(logo,788,1229,162,162);
const display=lines.map(x=>x[0]).join(' ');if(display!==M.title.toUpperCase())throw Error('Title mismatch');
window.THUMBNAIL={title:M.title,display_text:display,text_bounds:bounds,logo:{x:788,y:1229,width:162,height:162},source_scene:5,subject:'original hypothetical descendant D, quadruped C and broadleaf tree from plate V',hero_box:hero.box,secondary_box:small.box,science_note:'formas hipotéticas',ink:'#1c1510',paper:'#f1e8d2'};window.READY=true;

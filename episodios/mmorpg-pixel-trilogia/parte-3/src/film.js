import {makeRPG,hash,bayer} from './core.js';
import {EseOutro} from '/core/branding/ese-outro/ese-outro.js';
const T=await(await fetch('timeline.json')).json(),P=await(await fetch('src/palette.json')).json();
const R=await makeRPG(P),{fb,A,clip,ease,txt,tw,wrap,box,crop,actor,portrait,bar}=R;
const ART={};for(const n of ['chamber','elevated','confluence','village','ressonante']){const b=await(await fetch('assets/dungeon/'+n+'.px')).arrayBuffer(),v=new DataView(b);ART[n]={w:v.getUint16(0,true),h:v.getUint16(2,true),d:new Uint8Array(b,4)};}
const beast=Array.from({length:4},(_,i)=>crop({get(x,y){return ART.ressonante.d[(y|0)*512+(x|0)];}},i*128,0,128,96));
const FIO=Array.from({length:4},(_,i)=>crop(A.fio,i*32,0,32,32));
const dark=Uint8Array.from({length:256},(_,i)=>i),light=dark.slice();for(const ramp of P.light_ramps)ramp.forEach((c,i)=>{dark[c]=ramp[Math.max(0,i-1)];light[c]=ramp[Math.min(ramp.length-1,i+1)];});
const EV=[],add=(t,type,data={})=>EV.push({t:+t.toFixed(6),type,...data}),at=(s,f)=>T.scenes[s].t0+(T.scenes[s].narrative_end-T.scenes[s].t0)*f;
T.scenes.forEach((s,i)=>add(s.t0,'scene',{scene:i+1}));
add(at(0,.4),'sword',{delta:{nilo:{vg:-4}}});add(at(0,.55),'rebound',{delta:{nilo:{hp:-6}}});
add(at(2,.52),'arrow',{delta:{iara:{fo:-4}}});add(at(2,.74),'sluice',{flags:{gateOpen:true}});
for(const f of [.3,.65])add(at(3,f),'guard',{delta:{nilo:{hp:-8,vg:-3}}});
add(at(4,.25),'lightning',{delta:{bren:{ma:-9}}});add(at(4,.58),'heal',{delta:{nilo:{hp:12},bren:{ma:-8}}});
add(at(5,.22),'sync-guard',{delta:{nilo:{vg:-3}},flags:{pulses:1}});add(at(5,.46),'sync-arrow',{delta:{iara:{fo:-4}},flags:{pulses:3}});add(at(5,.7),'sync-ray',{delta:{bren:{ma:-9}},flags:{pulses:7}});
add(at(5,.82),'seal',{flags:{seal:true,asleep:true}});add(at(6,.75),'key',{flags:{key:false}});add(at(7,.24),'save',{flags:{saved:true}});
for(const [si,start,end] of [[0,.08,.37],[2,.05,.47],[6,.31,.64]])for(let t=at(si,start);t<at(si,end);t+=.36)add(t,'step');
add(at(1,.08),'breath');add(at(6,.08),'sleep');add(T.scenes[3].t0-.35,'water-jcut');add(T.scenes[7].t0-.45,'water-lcut');
for(const c of T.cues)for(let t=c.t0;t<Math.min(c.speech_end,c.t0+c.text.length/40);t+=.13)add(t,'text-blip',{speaker:c.scene===3?'iara':c.scene===5?'bren':'nilo'});
EV.sort((a,b)=>a.t-b.t);
function stateAt(t){
 const s={nilo:{level:3,hp:60,vg:36},iara:{level:3,hp:46,fo:28},bren:{level:3,hp:40,ma:48},gateOpen:false,pulses:0,seal:false,asleep:false,key:true,saved:false};
 for(const e of EV){if(e.t>t)break;if(e.delta)for(const [name,ds]of Object.entries(e.delta))for(const [k,v]of Object.entries(ds))s[name][k]+=v;if(e.flags)Object.assign(s,e.flags);}return s;
}
function world(name,cx=40,cy=0){cx=Math.round(cx);cy=Math.round(cy);fb.blit(ART[name],-cx,-cy);return {x:x=>Math.round(x)-cx,y:y=>Math.round(y)-cy};}
function top(s){box(10,44,150,20);txt(s,16,50,14,1,'heading');}
function title(s,x,y,id){for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(dx||dy)txt(s,x+dx,y+dy,0,2);txt(s,x,y,15,2,id);for(let yy=y;yy<y+14;yy++)for(let xx=x;xx<x+tw(s,2);xx++){let i=yy*180+xx;if(fb.d[i]===15)fb.d[i]=yy-y<5?15:yy-y<10?24:23;}}
function floyd(t,x,y){fb.blit(FIO[Math.floor(t*8)%4],Math.round(x)-16,Math.round(y)-26);}
function spark(t,t0,x,y,c=13){const u=t-t0;if(u<0||u>.7)return;for(let i=0;i<10;i++){let a=i*Math.PI/5,r=3+u*20;fb.rect(Math.round(x+Math.cos(a)*r),Math.round(y+Math.sin(a)*r-u*8),i%2+1,2,c);}}
function bolt(x,y,xx,yy,t){let px=x,py=y;for(let j=1;j<=8;j++){const nx=Math.round(x+(xx-x)*j/8)+(j<8?Math.floor(hash(Math.floor(t*12),j)*9)-4:0),ny=Math.round(y+(yy-y)*j/8);fb.line(px,py,nx,ny,28);fb.line(px+1,py,nx+1,ny,15);px=nx;py=ny;}}
function arrow(x,y,xx,yy){fb.line(x,y,xx,yy,13);fb.line(xx-4,yy-2,xx,yy,15);fb.line(xx-1,yy+4,xx,yy,15);}
function stats(s,which='nilo',x=11,y=75){
 const v=s[which],lab={nilo:['NILO','VG','vg',36,60],iara:['IARA','FO','fo',28,46],bren:['BREN','MA','ma',48,40]}[which];
 box(x,y,61,46);txt(lab[0]+' NV3',x+6,y+6,14,1,'stat-name');txt('HP',x+6,y+19,15,1,'stat-hp');bar(x+21,y+19,33,v.hp/lab[4],30);txt(lab[1],x+6,y+32,28,1,'stat-resource');bar(x+21,y+32,33,v[lab[2]]/lab[3],27);
}
function wave(x,y,r,t){for(let j=0;j<4;j++){const rr=r+j*3;for(let a=-2.6;a<-.45;a+=.055){const xx=Math.round(x+Math.cos(a)*rr),yy=Math.round(y+Math.sin(a)*rr);fb.px(xx,yy,j%2?31:29);}}}
function plateDetail(t,x,y,calm=false){const idx=Math.floor(t*(calm?1:8))%4,sp=crop({get(x,y){return beast[idx].d[(y|0)*128+(x|0)];}},13,13,51,64);if(calm)for(let i=0;i<sp.d.length;i++)if(sp.d[i]===29)sp.d[i]=21;fb.blit(sp,x,y);if(calm)for(let j=0;j<4;j++)fb.line(x+14+j,y+29,x+22+j,y+30,23);}
function channel(x,y,xx,yy,c,progress=1){const steps=Math.max(Math.abs(xx-x),Math.abs(yy-y));for(let j=0;j<=steps*clip(progress,0,1);j++){let px=Math.round(x+(xx-x)*j/steps),py=Math.round(y+(yy-y)*j/steps);fb.rect(px-2,py-2,5,5,c);}}
function key(x,y){x=Math.round(x);y=Math.round(y);fb.line(x-3,y-2,x+3,y-2,13);fb.line(x-3,y-2,x,y+2,13);fb.line(x+3,y-2,x,y+2,13);fb.line(x,y+2,x,y+7,14);fb.line(x,y+6,x+3,y+6,12);}
function runoff(t,full=false){
 for(let i=0;i<25;i++){const y=178+(i*13+Math.floor(t*13))%142,x=7+Math.floor((y-178)*.06);fb.line(x,y,x+5,y,full?28:26);fb.line(167-x/8|0,y,172-x/8|0,y,full?27:25);}
}
function drawWheel(x,y,t,on){
 fb.disc(x,y,18,8);fb.disc(x,y,15,9);fb.disc(x,y,11,26);const a=on?Math.floor(t*12)/12*.8:0;
 for(let j=0;j<10;j++){let k=a+j*Math.PI/5;const xx=Math.round(x+Math.cos(k)*17),yy=Math.round(y+Math.sin(k)*17);fb.line(x,y,xx,yy,12);fb.rect(xx-2,yy-2,5,4,11);fb.px(xx-1,yy-2,14);}fb.disc(x,y,3,8);fb.px(x-1,y-1,14);
}
function village(t,q,s){
 const cam=Math.round(35+ease(clip((q-.25)/.6,0,1))*10),w=world('village',cam,0);drawWheel(193-cam,130,t,s.seal);
 if(s.seal){for(let j=0;j<25;j++){let x=(j*19+Math.floor(t*23))%260-cam;fb.line(x,221+j%4*5,x+8,221+j%4*5,28);}for(let j=0;j<8;j++){let y=147+(j*11+Math.floor(t*18))%68;fb.line(163-cam,y,168-cam,y,28);}}
 const a=ease(clip((q-.3)/.32,0,1)),nx=44+Math.round(a*52),y=165;
 actor('ada',123,y,'idle',t*3,'left');actor('nilo',nx,y,a<1?'walk':'idle',t*8,'right');actor('iara',38+Math.round(a*16),173,a<1?'walk':'idle',t*8,'right');actor('bren',20+Math.round(a*15),170,a<1?'walk':'idle',t*8,'right');floyd(t,69,175);
 if(q>=.63){const transfer=ease(clip((q-.65)/.1,0,1));key(104+transfer*10,149-Math.round(Math.sin(transfer*Math.PI)*2));}
 top('VARDÉLIA EM PAZ');
}
function scene(si,u,L,t,s){
 const q=clip(u/L,0,1);
 if(si===0){
  world('chamber',40+Math.round(q*8),0);plateDetail(t,141,91);const atk=clip((q-.29)/.17,0,1),advance=q<.44?Math.round(Math.sin(atk*Math.PI)*28):0,hurt=q>=.55&&q<.8;
  actor('nilo',83+advance-(hurt?Math.round(ease((q-.55)/.1)*10):0),168,q>.29&&q<.46?'attack':hurt?'hurt':q<.29?'walk':'idle',q>.29&&q<.46?atk*6:t*8,'right');actor('iara',31,173,'idle',t*3);actor('bren',52,174,'idle',t*3);
  if(q>.48&&q<.82)wave(151,173,Math.floor((q-.48)*230),t);spark(t,at(0,.4),134,139,31);
  if(t<4.1){title('TERCEIRO',15,49,'title-a');title('PULSO',15,70,'title-b');}else top('O GOLPE RETORNA');
  if(t<5.5){box(10,94,150,20);txt('FICÇÃO NÃO OFICIAL',16,101,24,1,'fiction');}
  if(q>.54&&q<.59){const shifts=[3,-3,2,-2,1,-1,0,0],dx=shifts[Math.floor((q-.54)*L*24)]??0,src=fb.d.slice();for(let y=115;y<176;y++)for(let x=0;x<180;x++)fb.d[y*180+x]=src[y*180+clip(x+dx,0,179)];}
 }
 if(si===1){
  const cy=20-Math.round(ease(q/.5)*20);world('chamber',40,cy);fb.blit(beast[Math.floor(t*8)%4],45,75-cy);
  for(let j=0;j<3;j++){const px=75+j*26,py=120-cy+(j===1?-5:0);if(Math.floor(t*3)%3===j)fb.line(px-2,py-5,px+2,py+5,31);}
  actor('nilo',21,174,'idle',t*3,'back');actor('bren',42,175,'cast',t*8,'right');top('O RESSONANTE');
 }
 if(si===2){
  const cx=Math.round(ease(q)*18),w=world('elevated',cx,0),run=clip(q/.47,0,1),wx=29+Math.round(ease(run)*102),wy=168-Math.round(ease(run)*39);
  const bow=q>.45&&q<.6;actor('iara',w.x(wx),wy,bow?'attack':run<1?'walk':'idle',bow?(q-.45)/.15*6:t*8,'right');floyd(t,w.x(wx-22),wy+7);
  fb.rect(w.x(159),77,23,43,25);const open=ease(clip((q-.54)/.2,0,1));fb.rect(w.x(160+Math.round(open*23)),77,19,42,21);for(let y=82;y<118;y+=7)fb.line(w.x(162+Math.round(open*23)),y,w.x(176+Math.round(open*23)),y,24);
  const angle=clip((q-.5)/.15,0,1)*Math.PI/2;fb.line(w.x(167),72,w.x(167+Math.round(Math.sin(angle)*11)),72-Math.round(Math.cos(angle)*11),13);
  if(q>.47&&q<.55){const p=(q-.47)/.08;arrow(w.x(wx+10+Math.round(p*24)),wy-22-Math.round(p*26),w.x(167),72);}
  if(q>.6){const reach=clip((q-.6)/.26,0,1);for(let x=180-Math.round(reach*75);x<260;x++){fb.line(w.x(x),105,w.x(x),113,26);if((x+Math.floor(t*18))%17<7)fb.line(w.x(x),108,w.x(x+3),108,28);}}
  top('A VIA ELEVADA');
 }
 if(si===3){
  world('chamber',42,0);runoff(t,s.gateOpen);plateDetail(t,141,74);top('PROTEGER');stats(s);
  const pulse=[.3,.65].find(f=>q>f-.13&&q<f+.17),hit=pulse!==undefined?clip((q-pulse+.13)/.3,0,1):0;
  actor('iara',52,174,'idle',t*3,'back');actor('bren',31,171,'idle',t*3,'back');actor('nilo',93-(hit>.43?Math.round(Math.sin(hit*Math.PI)*3):0),173,'guard',t*8,'right');
  fb.line(104,141,111,143,12);fb.line(104,142,109,146,13);fb.line(104,144,109,148,11); // three-cut amber bracelet
  if(pulse!==undefined){wave(151,181,Math.round(hit*85),t);spark(t,at(3,pulse),109,149,13);}
 }
 if(si===4){
  world('chamber',55,0);runoff(t,s.gateOpen);top('LIGAR E CURAR');stats(s,'bren');
  for(const x of [92,148]){fb.rect(x,91,12,66,1);fb.rect(x+2,94,8,60,23);fb.line(x+3,96,x+3,151,24);fb.disc(x+6,91,8,9);fb.disc(x+6,91,5,q>.25?28:12);}
  actor('bren',123,174,q>.15&&q<.8?'cast':'idle',t*12,'back');actor('nilo',76,172,'idle',t*3);actor('iara',39,173,'idle',t*3,'back');
  if(q>.19&&q<.5){bolt(128,139,98,91,t);bolt(98,91,154,91,t);}
  if(q>.52&&q<.91){for(let i=0;i<8;i++){let x=68+i%3*5,y=165-Math.floor(((q-.52)*90+i*7)%34);fb.line(x,y,x+3,y,20);fb.line(x+1,y-1,x+1,y+2,20);}txt('+12 HP',78,127,20,1,'heal');}
 }
 if(si===5){
  world('confluence',40,0);top('TRÊS COMANDOS');
  // This is the actual distributor, not the parchment reward map fromP2.
  const nodes=[[38,98],[90,83],[143,98]],bits=[1,2,4],cols=[13,20,28];
  for(let j=0;j<3;j++){const [x,y]=nodes[j],on=(s.pulses&bits[j])!==0;fb.line(x,y+10,x,127,8);fb.line(x,127,90,152,8);fb.line(x+1,y+10,x+1,127,on?cols[j]:9);fb.line(x+1,127,90,152,on?cols[j]:9);if(s.seal){const f=clip((q-.82)/.15,0,1);channel(x,y+10,x,127,27,Math.min(1,f*2));if(f>.5)channel(x,127,90,152,27,(f-.5)*2);}fb.disc(x,y,13,1);fb.disc(x,y,10,22);fb.disc(x,y,7,on?cols[j]:9);fb.disc(x-2,y-2,3,on?15:11);}
  fb.disc(90,152,12,1);fb.disc(90,152,9,s.seal?28:29);fb.line(90,164,90,177,s.seal?27:8);
  actor('nilo',27,175,q>.15&&q<.31?'guard':'idle',t*8,'back');actor('iara',71,176,q>.39&&q<.54?'attack':'idle',clip((q-.39)/.15,0,1)*6,'right');actor('bren',145,175,q>.62&&q<.79?'cast':'idle',t*12,'left');
  if(q>.44&&q<.51)arrow(79,152,90,94);if(q>.66&&q<.76)bolt(143,140,143,98,t);
  if(s.seal){const front=clip((q-.82)/.15,0,1)*180;for(let y=65;y<178;y++)for(let x=0;x<180;x++){let i=y*180+x,c=fb.d[i];if(c!==33&&c!==34&&x<front&&bayer(x,y)<.5)fb.d[i]=light[c];}for(let j=0;j<15;j++){const y=167+(j*13+Math.floor(t*18))%153;fb.line(85,y,94,y,28);}runoff(t,true);}
 }
 if(si===6){
  if(q<.25){world('chamber',40,0);plateDetail(t,87,93,true);for(let y=119;y<136;y+=4)fb.line(106,y,116,y+1,23);actor('nilo',57,172,'idle',t*2,'back');top('VARDÉLIA EM PAZ');}
  else village(t,q,s);
 }
 if(si===7){
  world('village',44,0);for(let i=0;i<fb.d.length;i++)if(fb.d[i]!==33&&fb.d[i]!==34)fb.d[i]=dark[fb.d[i]];
  top('AVENTURA CONCLUÍDA');box(10,74,150,100);
  ['nilo','iara','bren'].forEach((n,j)=>{const x=17+j*47;portrait(n,x,82,1);txt(['NILO','IARA','BREN'][j],x+3,119,14,1,'archive-'+n);txt('NV3',x+5,130,24,1,'level-'+n);txt('HP'+s[n].hp,x+3,141,15,1,'hp-'+n);});
  txt('VG23   FO20   MA22',17,154,28,1,'resources-final');txt('CHAVE DEVOLVIDA',17,165,13,1,'key-returned');
  if(s.saved){box(13,69,143,12);txt('PROGRESSO SALVO',27,72,20,1,'saved');}
 }
}
function dialogue(t){const c=T.cues.find(c=>t>=c.t0&&t<c.t1);if(!c||t>=T.outro.t0+.3)return;
 const dy=Math.round(3*(1-ease((t-c.t0)/.3))),who=c.scene===2||c.scene===5?'bren':c.scene===3?'iara':c.id==='p3_13'?'ada':'nilo';
 box(10,178+dy,150,61);portrait(who,14,188+dy,c.scene===1?2:1);let used=0,typed=Math.floor((t-c.t0)*40),ls=wrap(c.text,101);if(ls.length>5)throw Error('Dialogue overflow '+c.id);
 ls.forEach((l,j)=>{txt(l.slice(0,Math.max(0,typed-used)),52,185+dy+j*10,15);used+=l.length+1;});R.pushText({id:c.id,text:c.text,x0:312,y0:(181+dy)*6,x1:936,y1:(237+dy)*6});if(typed>=c.text.length&&Math.floor(t*3)%2)txt('▼',150,227+dy,13);
}
const outro=await EseOutro.mount({total:T.duration,config:await(await fetch('outro.json')).json(),voiceEnd:Math.max(...T.cues.map(c=>c.speech_end))});
window.DUR=T.duration;window.SUBS=T.cues;window.EV=[...EV,...outro.events()].sort((a,b)=>a.t-b.t);window.OUTRO_LAYOUT=outro.layout();window.STATE=stateAt;
window.render=t=>{R.begin();fb.clear(1);const si=Math.max(0,T.scenes.findIndex(s=>Math.min(t,T.duration-.00001)>=s.t0&&Math.min(t,T.duration-.00001)<s.t1)),s=T.scenes[si];scene(si,t-s.t0,s.narrative_end-s.t0,t,stateAt(t));dialogue(t);R.present();outro.render(t);};
window.TEXTS=t=>{window.render(t);return [...R.getTexts(),...outro.texts(t)];};window.ART_PROFILE={version:'parte3-shorts',native:[180,320],scale:6,fps:24,palette:32,protected:[33,34],identity:'v2',environments:'new-dungeon'};window.READY=true;window.render(0);

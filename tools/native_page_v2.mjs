import fs from 'fs';
import crypto from 'crypto';
import {pathToFileURL} from 'url';
import path from 'path';
const ep=process.argv[2],lib=process.env.LEMO_OPUSCAR_HOME;
const M=JSON.parse(fs.readFileSync(path.join(ep,'episode.json'),'utf8')),W=M.params.width,H=M.params.height;
const {openDemo,closeServer}=await import(pathToFileURL(path.join(lib,'core/render/page.mjs')));
const {browser,page}=await openDemo(ep,{w:W,h:H,q:'',warnings:true});
try{
 const T=JSON.parse(fs.readFileSync(path.join(ep,'timeline.json'),'utf8'));
 const times=[0,...T.scenes.map(s=>s.t0+(s.narrative_end-s.t0)*.62),T.duration-.05];
 const first=[];const info=[];
 for(const t of times){await page.evaluate(t=>window.render(t),t);const shot=await page.screenshot({type:'png'});first.push(crypto.createHash('sha256').update(shot).digest('hex'));
  const state=await page.evaluate(t=>{
   window.render(t);const c=document.querySelector('#game'),g=c.getContext('2d'),p=g.getImageData(0,0,c.width,c.height).data;
   const [nw,nh]=window.ART_PROFILE.native,W=c.width;
   let same=true;const colors=new Set();
   for(let y=0;y<nh;y++)for(let x=0;x<nw;x++){const i=(y*6*W+x*6)*4,j=((y*6+5)*W+x*6+5)*4;for(let k=0;k<3;k++)if(p[i+k]!==p[j+k])same=false;colors.add(`${p[i]},${p[i+1]},${p[i+2]}`);}
   return {integer_scale:same,color_count:colors.size,profile:window.ART_PROFILE,texts:window.TEXTS(t)};
  },t);info.push({t,...state});
 }
 let deterministic=true;
 for(let i=times.length-1;i>=0;i--){await page.evaluate(t=>window.render(t),times[i]);const shot=await page.screenshot({type:'png'});if(crypto.createHash('sha256').update(shot).digest('hex')!==first[i])deterministic=false;}
 const safe=info.every(i=>i.texts.every(b=>b.x0>=58&&b.x1<=1022&&b.y0>=250&&b.y1<=1440&&(b.y1<=900||b.x1<=960)));
 const checks=[{name:'determinismo em ordem inversa, incluindo vinheta',ok:deterministic},{name:'cada pixel narrativo ocupa bloco inteiro 6x6',ok:info.every(i=>i.integer_scale)},{name:'paleta visível <=32 cores narrativas',ok:info.every(i=>i.color_count<=32)},{name:'textos nas zonas seguras de Shorts',ok:safe}];
 const st=await page.evaluate(()=>{
  const events=window.EV.filter(e=>e.delta||e.flags),ts=[0,...events.flatMap(e=>[Math.max(0,e.t-1/24),e.t+1/24]),window.DUR-.05];
  return {events,samples:ts.map(t=>({t,state:window.STATE(t)})),final:window.STATE(window.DUR-.05)};
 });
 const spec=JSON.parse(fs.readFileSync(path.join(ep,'src/story.json'),'utf8')).final_state;
 const equal=(got,want)=>Object.entries(want).every(([k,v])=>typeof v==='object'?equal(got[k],v):got[k]===v);
 const bounds=st.samples.every(s=>s.state.nilo.hp>=0&&s.state.nilo.hp<=60&&s.state.nilo.vg>=0&&s.state.iara.fo>=0&&s.state.bren.ma>=0);
 st.ok=equal(st.final,spec)&&bounds;fs.writeFileSync(path.join(ep,'validation/state-samples.json'),JSON.stringify(st,null,2));
 checks.push({name:'estado final real da página e limites dos recursos',ok:st.ok});
 const layout=await page.evaluate(()=>window.OUTRO_LAYOUT);
 fs.writeFileSync(path.join(ep,'validation/page-checks.json'),JSON.stringify({ok:checks.every(c=>c.ok),checks,outro_layout:layout,samples:info},null,2));
 if(checks.some(c=>!c.ok))throw Error('Page checks failed');
 console.log('Determinismo, paleta e escala inteira conferidos em quadros reais.');
}finally{await browser.close();closeServer();}

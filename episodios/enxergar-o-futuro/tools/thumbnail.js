import * as THREE from 'three';
import {s6} from '/episode/src/s6.js';
import {Pipe} from '/episode/src/post.js';
import {aim} from '/episode/src/stage.js';
import {sheet,text2,tint} from '/episode/src/kit.js';
import {tex} from '/episode/src/paper.js';
const M=await(await fetch('/work/episode.json')).json(),W=1080,H=1920;
const f=new FontFace('IM Fell English','url(/library/core/fonts/f7.woff2)',{weight:'400'});await f.load();document.fonts.add(f);
const T=await(await fetch('/episode/timeline.json')).json(),words=await(await fetch('/episode/audio/voice/words-pt.json')).json();
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'');
const wt=(id,pre)=>T.cues.find(c=>c.id===id).t0+words[id].find(w=>norm(w.word).startsWith(norm(pre))).start;
const sc=i=>T.scenes[i-1],K={sc,s6:{pin:sc(6).t0+.5,cascade:wt('s06_1','parad')-1.2,fig:wt('s06_1','parad')-.35,swap:wt('s06_1','se')}};
const t=41.7,shot=s6.build(K);shot.update(t);
// Isolated static composition: original six paper rings and four figures, new camera and light balance.
const cam=shot.S.cam;aim(cam,[.012,.030,.67,.012,.030,-.10],0,{hand:0});
// Keep the center translucent and its silhouettes visible at thumbnail size.
shot.S.scene.traverse(o=>{
 // Extend the solid margins of the original paper sheets for the wider static framing.
 // UV density preserves the cut circles and figures at their original proportions.
 if(o.geometry?.parameters?.width===.24&&o.geometry.parameters.height===.34){
  o.geometry.dispose();o.geometry=new THREE.PlaneGeometry(.24,.52);
  for(const field of ['map','emissiveMap'])if(o.material[field]){
   const old=o.material[field],image=old.image,cc=document.createElement('canvas');cc.width=image.width;cc.height=Math.ceil(image.height*.52/.34);
   const cx=cc.getContext('2d'),oy=Math.floor((cc.height-image.height)/2);cx.fillStyle=field==='map'?'#9a9a9a':'#000';cx.fillRect(0,0,cc.width,cc.height);cx.clearRect(0,oy,image.width,image.height);cx.drawImage(image,0,oy);
   o.material[field]=tex(cc);if(field==='map')o.customDepthMaterial.map=o.material[field];
  }
 }
 if(o.material?.uniforms?.k)o.material.uniforms.k.value*=.14;
 if(o.material?.type==='MeshBasicMaterial')o.material.color.multiplyScalar(.35);
 if(o.material?.userData?.u){const u=o.material.userData.u;if(u.uGlowLit)u.uGlowLit.value*=.65;if(u.uTrans)u.uTrans.value*=.65;}
});
const c=document.getElementById('c'),renderer=new THREE.WebGLRenderer({canvas:c,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:true});
renderer.setPixelRatio(2);renderer.setSize(W,H,false);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.VSMShadowMap;renderer.toneMapping=THREE.NoToneMapping;renderer.outputColorSpace=THREE.LinearSRGBColorSpace;
const lines=[['E SE',140,350],['OS SERES HUMANOS',70,465],['CONSEGUISSEM',82,570],['ENXERGAR',105,675],['O FUTURO?',100,790]],bounds=[];
const mc=document.createElement('canvas').getContext('2d');
for(const [text,size,cy] of lines){
 mc.font=`400 ${size}px 'IM Fell English'`;const metrics=mc.measureText(text),px=2*Math.tan(cam.fov*Math.PI/360)*(cam.position.z-.005)/H,fs=size*px,w=(metrics.width+24)*px,h=size*1.45*px;
 const m=sheet({U:shot.S.U,w,h,z:.005,x:cam.position.x,y:cam.position.y+(960-cy)*px,trans:.02,ppm:14000,shadow:false,recv:false,finish:{rim:.25,under:.2,grainA:.5},draw:x=>{text2(x,text,0,0,fs,"'IM Fell English'",'#f6ead6');}});
 m.material.emissive.set('#f6ead6');m.material.emissiveIntensity=1.5;shot.S.add(m);
 bounds.push({text,x0:540-metrics.width/2-12,x1:540+metrics.width/2+12,y0:cy-size*.6,y1:cy+size*.6,size});
}
const pipe=new Pipe(renderer,W,H,2);pipe.shot(shot.S.scene,cam,{focus:.73,aper:3,maxCoc:3,bloom:{strength:.2,radius:.6,threshold:.95}},pipe.rtA);pipe.final({vig:.38,expo:1.0});
const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info'),gpu=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER);
await document.getElementById('logo').decode();
const display=lines.map(x=>x[0]).join(' ');if(display!==M.title.toUpperCase())throw Error('Title mismatch');
window.THUMBNAIL={title:M.title,display_text:display,text_bounds:bounds,logo:{x:788,y:1229,width:162,height:162},source_scene:6,source_time:t,subject:'original nested paper visions and articulated silhouettes',camera:cam.position.toArray(),gpu,ssaa:2,paper_layers:6};window.READY=true;

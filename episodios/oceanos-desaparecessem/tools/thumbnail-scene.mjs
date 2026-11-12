// Reenquadramento da separação azul do episódio, sem modificar sua página ou animação.
import * as THREE from 'three';
import {makePost} from '/core/three/post.js';
import {buildWorld,U} from '../src/world.js';
const M=await (await fetch('episode.json')).json(), W=M.params.width,H=M.params.height;
await Promise.all([document.fonts.load('800 100px Inter'),document.fonts.load('500 24px Mono')]);
const r=new THREE.WebGLRenderer({canvas:document.querySelector('#gl'),antialias:false,preserveDrawingBuffer:true});
r.setPixelRatio(1);r.setSize(W,H,false);r.toneMapping=THREE.NeutralToneMapping;r.toneMappingExposure=.95;window.__renderer=r;
const wd=await buildWorld(),{scene,crust,water,cloud,key,rim,shadow}=wd;
// Água e nuvens já destacadas como em 4 s; a nuvem fica fora do recorte, acima da peça azul.
crust.rotation.y=water.rotation.y=cloud.rotation.y=(-90+40)*Math.PI/180;
water.position.y=2.2;cloud.position.y=4.9;cloud.visible=false;U.time.value=4;
const camera=new THREE.PerspectiveCamera(26,W/H,.05,90);
camera.position.set(0,1.25,22.2);camera.lookAt(0,1.25,0);
camera.setViewOffset(W,H,0,-40,W,H);camera.updateMatrixWorld(true);
key.position.set(-7,9,12);key.target.position.set(0,1.25,0);rim.position.set(8,4,-10);rim.target.position.set(0,1.25,0);U.light.value.copy(key.position).sub(key.target.position).normalize();
shadow.visible=false;
const post=makePost(r,scene,camera,W,H,{ssaa:2,ao:false});
post.bloom.strength=.32;post.bloom.threshold=1.5;post.dof.focus=22.2;post.dof.aper=3.2;post.dof.maxCoc=14;post.vig.uniforms.amt.value=.3;
const g=document.querySelector('#type').getContext('2d');
const title=M.title, text=/^e se\b/i.test(title)?title:'E SE '+title;
const lines=['E SE','TODOS OS OCEANOS','DA TERRA','SUMISSEM?'];
if(lines.join(' ').toLocaleLowerCase('pt-BR')!==text.toLocaleLowerCase('pt-BR'))throw Error('Título alterado');
const logo=new Image();logo.src='/assets/branding/logo-ese.png';await logo.decode();
function render(){
 post.composer.render();g.clearRect(0,0,W,H);
 // Título sobre o grafite; não cobre as superfícies das duas peças.
 g.textAlign='center';g.textBaseline='top';g.fillStyle='#f1efe9';
 const textBoxes=[];let y=260;
 for(let i=0;i<lines.length;i++){
  const size=i===0?112:66;g.font=`800 ${size}px Inter`;
  const m=g.measureText(lines[i]);g.fillText(lines[i],W/2,y);
  textBoxes.push({text:lines[i],x:(W-m.width)/2,y,width:m.width,height:size});y+=i===0?124:76;
 }
 g.font='500 22px Mono';g.textAlign='center';g.fillStyle='rgba(241,239,233,.7)';
 g.fillText('MODELO ESQUEMÁTICO · RELEVO ×40',W/2,1470);
 const width=Math.round(W*.15),margin=Math.round(W*.12),x=W-width-margin,ly=Math.round(H*.64);
 g.drawImage(logo,x,ly,width,width);
 window.THUMBNAIL={title,text:lines.join(' '),textBoxes,logo:{x,y:ly,width,height:width,marginRight:margin,marginBottom:H-ly-width},sourceMoment:4,fonts:['Inter','Mono'],representation:'modelo esquemático · relevo ×40'};
}
window.render=render;render();window.READY=true;

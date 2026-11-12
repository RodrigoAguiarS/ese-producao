import * as THREE from 'three';
import {makeWorld} from '/episode/src/world.js';
import {makePost} from '/episode/src/post.js';
const M=await(await fetch('/work/episode.json')).json(),T=await(await fetch('/episode/timeline.json')).json(),W=1080,H=1920;
for(const [family,file] of [['Josefin','JosefinSans.ttf'],['Quicksand','Quicksand.ttf']]){const f=new FontFace(family,`url(/episode/fonts/${file})`,{weight:'100 700'});await f.load();document.fonts.add(f);}
const renderer=new THREE.WebGLRenderer({canvas:document.getElementById('c'),antialias:false,preserveDrawingBuffer:true});renderer.setSize(W,H,false);renderer.setPixelRatio(1);renderer.toneMapping=THREE.NeutralToneMapping;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-5,5,10,-10,1,500);
const post=makePost(renderer,scene,camera,W,H,{ssaa:2,aoRadius:.45,aoScale:1.1,aoThickness:.7});post.bloom.strength=.15;post.bloom.threshold=1.05;post.grade.vig.value=.08;post.grade.sat.value=1.02;post.tilt.maxR.value=2.8;
scene.add(new THREE.HemisphereLight('#e9f5ed','#c1a6a0',1.6));const sun=new THREE.DirectionalLight('#fff0d6',2.6);sun.position.set(-15,25,12);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0003;sun.shadow.normalBias=.025;Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:1,far:80});sun.shadow.camera.updateProjectionMatrix();scene.add(sun,sun.target);
const world=makeWorld(scene,T),v=2.6,u=v/(T.scenes[1].t1-T.scenes[1].t0);world.update(1,v,u);
// Same cutaway, canopy and root/fungal models. New orthographic framing for a single image.
const fh=23.3,az=2*Math.PI/180,el=28*Math.PI/180,D=110,target=[0,.7,.4];
camera.position.set(target[0]+D*Math.cos(el)*Math.sin(az),target[1]+D*Math.sin(el),target[2]+D*Math.cos(el)*Math.cos(az));camera.lookAt(...target);
camera.left=-fh*W/H/2+.8;camera.right=fh*W/H/2+.8;camera.top=fh/2+1.62;camera.bottom=-fh/2+1.62;camera.far=D+300;camera.updateProjectionMatrix();camera.updateMatrixWorld();
post.comp.camDist.value=D;post.comp.hz0.value=fh*1.5;post.comp.hz1.value=fh*3;post.tilt.fy.value=.5;post.tilt.band.value=.34;post.comp.zen.value.set('#9ebfc4');post.comp.hor.value.set('#e1e9d9');post.comp.time.value=8.8045;post.comp.stars.value=0;post.composer.render();
const g=document.getElementById('ov').getContext('2d'),lines=[['E SE',132,330],['TODOS OS FUNGOS',80,435],['DESAPARECESSEM',78,540],['DA TERRA?',110,650]],bounds=[];
for(const [text,size,y] of lines){g.font=`600 ${size}px Josefin`;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#355e58';g.fillText(text,540,y);const m=g.measureText(text);bounds.push({text,x0:540-m.width/2-3,x1:540+m.width/2+3,y0:y-size*.6,y1:y+size*.6,size});}
g.font='600 27px Quicksand';g.fillStyle='#456b65';g.fillText('Corte ampliado · micorrizas',540,735);
const logo=new Image();logo.src='/logo';await logo.decode();g.drawImage(logo,788,1229,162,162);
const display=lines.map(x=>x[0]).join(' ');if(display!==M.title.toUpperCase())throw Error('Title mismatch');
const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');
window.THUMBNAIL={title:M.title,display_text:display,text_bounds:bounds,logo:{x:788,y:1229,width:162,height:162},source_scene:2,source_time:T.scenes[1].t0+v,subject:'original canopy, roots and amber fungal hyphae in exploded soil cutaway',camera:'orthographic, frustum height 23.3, azimuth 2°, elevation 28°',gtao:true,ssaa:2,gpu:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unknown',science_note:'Corte ampliado · micorrizas; amber is identification color, not bioluminescence'};window.READY=true;

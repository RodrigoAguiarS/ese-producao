import * as THREE from 'three';
const c=document.querySelector('#c');const r=new THREE.WebGLRenderer({canvas:c,antialias:true});r.setSize(1080,1920,false);
const gl=r.getContext();const e=gl.getExtension('WEBGL_debug_renderer_info');window.GLINFO=e?gl.getParameter(e.UNMASKED_RENDERER_WEBGL):'?';
const s=new THREE.Scene();const cam=new THREE.PerspectiveCamera(30,1080/1920,.1,100);cam.position.set(0,0,6);
const m=new THREE.Mesh(new THREE.SphereGeometry(1,64,64),new THREE.MeshPhysicalMaterial({color:0x3377cc,roughness:.4}));s.add(m);
s.add(new THREE.DirectionalLight(0xffffff,3).translateX(3).translateY(3).translateZ(3));
window.DUR=1;window.render=t=>{m.rotation.y=t;r.render(s,cam)};window.READY=true;

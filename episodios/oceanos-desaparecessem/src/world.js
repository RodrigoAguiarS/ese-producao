// O objeto: a Terra como peça desmontável em três camadas (crosta com relevo, casca de água, casca de nuvens).
// Geometria e cores vêm de assets/ (gerados por tools/prepare_assets.py a partir de dimensões publicadas e costas Natural Earth).
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const EX = 40, R_KM = 6371;
const D2R = Math.PI / 180;

export const U = { dry: { value: 0 }, heat: { value: 0 }, dead: { value: 0 }, front: { value: -.3 }, time: { value: 0 }, thin: { value: 0 }, fog: { value: 0 }, light: { value: new THREE.Vector3(-.5, .7, .6).normalize() } };

const loadTex = (url, srgb, aniso = 8) => new Promise((res, rej) => {
  new THREE.TextureLoader().load(url, t => {
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = aniso; t.needsUpdate = true; res(t);
  }, undefined, rej);
});
const loadImg = url => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });

// mesmo mapeamento de SphereGeometry: u = (lon + 180) / 360, v = 0 no sul, 1 no norte
export function unitLL(lon, lat, r = 1) {
  const p = (lon + 180) * D2R, la = lat * D2R;
  return new THREE.Vector3(-Math.cos(p) * Math.cos(la) * r, Math.sin(la) * r, Math.sin(p) * Math.cos(la) * r);
}

export async function buildWorld() {
  const [color, normal, water, plank, clouds, hImg] = await Promise.all([
    loadTex('assets/color.png', true), loadTex('assets/normal.png', false), loadTex('assets/water.png', true),
    loadTex('assets/plankton.png', false, 4), loadTex('assets/clouds.png', false, 4).then(t => { t.wrapT = THREE.RepeatWrapping; return t; }), loadImg('assets/height_rg.png')]);
  const model = await (await fetch('assets/model.json')).json();

  // altura em km (R*256+G → -9..+5 km)
  const hc = document.createElement('canvas'); hc.width = hImg.width; hc.height = hImg.height;
  const hx = hc.getContext('2d', { willReadFrequently: true }); hx.drawImage(hImg, 0, 0);
  const hd = hx.getImageData(0, 0, hc.width, hc.height).data, HW = hc.width, HH = hc.height;
  const hkm = new Float32Array(HW * HH);
  for (let i = 0; i < HW * HH; i++) hkm[i] = ((hd[i * 4] * 256 + hd[i * 4 + 1]) / 65535) * 14 - 9;
  const heightAt = (lon, lat) => {      // bilinear, km
    const x = ((lon + 180) / 360) * HW - .5, y = ((90 - lat) / 180) * HH - .5;
    const x0 = Math.floor(x), y0 = Math.max(0, Math.min(HH - 2, Math.floor(y))), fx = x - x0, fy = Math.max(0, Math.min(1, y - y0));
    const g = (xx, yy) => hkm[yy * HW + ((xx % HW) + HW) % HW];
    return (g(x0, y0) * (1 - fx) + g(x0 + 1, y0) * fx) * (1 - fy) + (g(x0, y0 + 1) * (1 - fx) + g(x0 + 1, y0 + 1) * fx) * fy;
  };

  // ------------------------------------------------------------------ crosta
  const cg = new THREE.SphereGeometry(1, 640, 320);
  { const pos = cg.attributes.position, uv = cg.attributes.uv, v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      const lon = uv.getX(i) * 360 - 180, lat = uv.getY(i) * 180 - 90;
      const r = 1 + EX * heightAt(lon, lat) / R_KM;
      v.fromBufferAttribute(pos, i).normalize().multiplyScalar(r); pos.setXYZ(i, v.x, v.y, v.z);
    } }
  const crustMat = new THREE.MeshStandardMaterial({ map: color, normalMap: normal, normalScale: new THREE.Vector2(1, 1), roughness: .78, metalness: .02 });
  crustMat.onBeforeCompile = sh => {
    sh.uniforms.uDry = U.dry; sh.uniforms.uHeat = U.heat;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vObj;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvObj = normalize(position);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vObj; uniform float uDry, uHeat;')
      .replace('#include <map_fragment>', `#include <map_fragment>
        float landM = diffuseColor.a;
        float lum0 = dot(diffuseColor.rgb, vec3(.299,.587,.114));
        float iceM = smoothstep(.55,.75,lum0);
        vec3 desert = vec3(.40,.29,.17) * (.75 + .9 * lum0);
        diffuseColor.rgb = mix(diffuseColor.rgb, desert, uDry * landM * (1. - iceM) * .9);
        float Tq = 1. - abs(vObj.y);
        float hf = (Tq - .45) * 2.2;
        vec3 hotC = vec3(1., .50, .06), coldC = vec3(.07, .30, .95);
        float hk = clamp(abs(hf), 0., 1.) * uHeat * .72;
        diffuseColor.rgb = mix(diffuseColor.rgb, (hf > 0. ? hotC : coldC) * (.30 + 1.1 * lum0), hk);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += vec3(1., .42, .04) * max(hf, 0.) * uHeat * .30 + vec3(.04,.18,.6) * max(-hf, 0.) * uHeat * .10;`);
  };
  const crust = new THREE.Mesh(cg, crustMat);

  // ------------------------------------------------------------------ água (casca)
  const wg = new THREE.SphereGeometry(1.0006, 256, 128);
  const waterMat = new THREE.MeshPhysicalMaterial({ map: water, transparent: true, opacity: .9, alphaTest: .12, roughness: .24, metalness: 0, clearcoat: .35, clearcoatRoughness: .2, envMapIntensity: .3, side: THREE.FrontSide });
  waterMat.onBeforeCompile = sh => {
    sh.uniforms.uDead = U.dead;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uDead;')
      .replace('#include <map_fragment>', `#include <map_fragment>
        float wl = dot(diffuseColor.rgb, vec3(.299,.587,.114));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(wl) * vec3(.62,.66,.72) + .01, uDead * .85);`);
  };
  waterMat.color.setRGB(1.5, 1.5, 1.5);
  const waterFront = new THREE.Mesh(wg, waterMat);
  const waterBackMat = new THREE.MeshStandardMaterial({ map: water, transparent: true, opacity: .55, alphaTest: .12, roughness: .5, side: THREE.BackSide, color: 0x6a7f99 });
  const waterBack = new THREE.Mesh(wg, waterBackMat); waterBack.renderOrder = -1;
  // plâncton: emissores aditivos
  const lightsMat = new THREE.ShaderMaterial({
    uniforms: { map: { value: plank }, uFront: U.front, uTime: U.time },
    vertexShader: 'varying vec2 vUv; varying vec3 vN; void main(){ vUv = uv; vN = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 vUv; varying vec3 vN; uniform sampler2D map; uniform float uFront, uTime;
      void main(){ float p = texture2D(map, vUv).r; if (p < .02) discard;
        float sc = dot(vN, normalize(vec3(-.55,-.8,.25))) * .5 + .5;
        float alive = smoothstep(uFront - .14, uFront + .02, sc);
        float edge = 1. - alive; float fl = (1. - edge * (.4 + .6 * step(.5, fract(sin(p * 91. + uTime * 7.) * 43758.5))));
        float tw = .8 + .2 * sin(uTime * 2.6 + p * 53.);
        vec3 col = vec3(.18,1.,.82) * p * tw * alive * 3.4 * fl;
        gl_FragColor = vec4(col, 1.); }`,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const lights = new THREE.Mesh(new THREE.SphereGeometry(1.0022, 256, 128), lightsMat); lights.renderOrder = 2;
  const waterGroup = new THREE.Group(); waterGroup.add(waterBack, waterFront, lights);

  // ------------------------------------------------------------------ nuvens (casca)
  const cloudMat = new THREE.ShaderMaterial({
    uniforms: { map: { value: clouds }, uThin: U.thin, uFog: U.fog, uTime: U.time, uLight: U.light },
    vertexShader: 'varying vec2 vUv; varying vec3 vN; varying vec3 vW; void main(){ vUv = uv; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vW; uniform sampler2D map; uniform float uThin, uFog, uTime; uniform vec3 uLight;
      float oct(vec2 uv){ return texture2D(map, uv).r; }
      void main(){
        vec2 u0 = vUv + vec2(uTime * .0012, 0.);
        vec2 wv = vec2(oct(u0 * 2.1 + vec2(.13,.41)), oct(u0 * 2.1 + vec2(.57,.22))) - .5;
        vec2 uw = u0 + wv * .035;
        float c = oct(uw), d = oct(uw * 3.7 + .3), e = oct(uw * 9.3 + .7), f = oct(uw * 21. + .2);
        float cc = c * .38 + d * .30 + e * .20 + f * .12;
        float thr = mix(.485, .625, uThin) - uFog * .55;
        float dens = smoothstep(thr, thr + .24, cc);
        float a = dens * mix(.86, 1., uFog);
        if (a < .04) discard;
        vec3 N = normalize(vN);
        float df = max(dot(N, normalize(uLight)), 0.) * .62 + .5;
        float rim = pow(1. - max(dot(N, normalize(cameraPosition - vW)), 0.), 3.);
        float tex = .86 + .5 * (cc - thr);
        vec3 body = mix(vec3(.70,.76,.87), vec3(.98,.99,1.), smoothstep(.1,.8,dens)) * clamp(tex, .75, 1.1);
        vec3 col = body * df + vec3(.25,.4,.7) * rim * .45;
        gl_FragColor = vec4(col, a); }`,
    transparent: true, side: THREE.FrontSide, depthWrite: true });
  const cloud = new THREE.Mesh(new THREE.SphereGeometry(1.03, 256, 128), cloudMat);

  // ------------------------------------------------------------------ cena
  const scene = new THREE.Scene();
  const crustG = new THREE.Group(), waterG = new THREE.Group(), cloudG = new THREE.Group();
  crustG.add(crust); waterG.add(waterGroup); cloudG.add(cloud);
  scene.add(crustG, waterG, cloudG);

  // fundo: varredura grafite (gradiente em espaço de tela) e sombra de contato suave do "piso invisível"
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, .9999, 1.); }',
    fragmentShader: `varying vec2 vUv; void main(){ vec2 d = (vUv - vec2(.5,.5)) * vec2(1.,1.45); float k = smoothstep(.0,.95,length(d));
      vec3 a = pow(vec3(.204,.212,.227), vec3(2.2)), b = pow(vec3(.051,.055,.063), vec3(2.2)); gl_FragColor = vec4(mix(a,b,k),1.); }`,
    depthTest: false, depthWrite: false }));
  bg.frustumCulled = false; bg.renderOrder = -1000; scene.add(bg);

  const sc = document.createElement('canvas'); sc.width = sc.height = 256; { const g = sc.getContext('2d'); const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(0,0,0,.62)'); gr.addColorStop(.5, 'rgba(0,0,0,.22)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -1.9; shadow.scale.set(6.2, 6.2, 1); shadow.renderOrder = -500; scene.add(shadow);

  // luzes: chave quente no alto à frente, recorte frio atrás; ambas seguem a câmera (relação fixa)
  const key = new THREE.DirectionalLight(0xfff0dc, 3.1), rim = new THREE.DirectionalLight(0x8ab6ff, 2.1), top = new THREE.HemisphereLight(0xb8ccff, 0x1a1b20, .55);
  scene.add(key, key.target, rim, rim.target, top);
  const pm = new THREE.PMREMGenerator(window.__renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .3;

  return { scene, crust: crustG, water: waterG, cloud: cloudG, key, rim, shadow, heightAt, model, U, lightsMesh: lights };
}

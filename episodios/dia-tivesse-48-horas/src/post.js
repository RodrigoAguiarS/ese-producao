// Pós-processo tilt-shift do episódio. Técnica (CoC = mistura de DOF física e faixa em espaço de tela, STYLE §2)
// aprendida em core/three/post.js e no post.js do demo tilt-shift; reescrita aqui com a gradação própria do episódio
// (noite dessaturada, luz quente do fim de tarde) e sem os parâmetros do demo.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

const VS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;

const cocMat = () => new THREE.ShaderMaterial({
  uniforms: {
    tColor: { value: null }, tDepth: { value: null }, focus: { value: 150 }, aper: { value: 6000 }, maxCoc: { value: 28 },
    near: { value: 1 }, far: { value: 9000 }, srcRes: { value: new THREE.Vector2(2160, 3840) },
    bandY: { value: .5 }, bandW: { value: .06 }, bandAmp: { value: 28 }, bandMix: { value: .6 }, bandPow: { value: 1.25 },
  },
  vertexShader: VS,
  fragmentShader: `
    #include <packing>
    varying vec2 vUv; uniform sampler2D tColor, tDepth; uniform vec2 srcRes;
    uniform float focus, aper, maxCoc, near, far, bandY, bandW, bandAmp, bandMix, bandPow;
    float cocAt(vec2 uv){ float z = -perspectiveDepthToViewZ(texture2D(tDepth, uv).x, near, far); return aper * (1.0/focus - 1.0/z); }
    void main(){
      vec2 h = .5 / srcRes;
      float cp = .25 * (cocAt(vUv + vec2(-h.x,-h.y)) + cocAt(vUv + vec2(h.x,-h.y)) + cocAt(vUv + vec2(-h.x,h.y)) + cocAt(vUv + vec2(h.x,h.y)));
      float dy = vUv.y - bandY;
      float cb = sign(dy) * bandAmp * pow(max(0., abs(dy) - bandW) / .5, bandPow);
      float c = clamp(mix(cp, cb, bandMix), -maxCoc, maxCoc);
      gl_FragColor = vec4(texture2D(tColor, vUv).rgb, c);
    }`,
});

const gatherMat = () => new THREE.ShaderMaterial({
  uniforms: { tIn: { value: null }, res: { value: new THREE.Vector2(1080, 1920) }, maxCoc: { value: 28 } },
  vertexShader: VS,
  fragmentShader: `
    varying vec2 vUv; uniform sampler2D tIn; uniform vec2 res; uniform float maxCoc;
    float h12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
    void main(){
      vec4 c0 = texture2D(tIn, vUv); float a0 = abs(c0.a);
      if (maxCoc < .5) { gl_FragColor = vec4(c0.rgb, 1.); return; }
      vec3 acc = c0.rgb / (a0*a0 + 1.); float ws = 1. / (a0*a0 + 1.);
      float rot = h12(gl_FragCoord.xy) * 6.2832;
      const int N = 112;
      for (int i = 0; i < N; i++) {
        float r = maxCoc * sqrt((float(i) + .5) / float(N));
        float th = float(i) * 2.39996 + rot;
        vec4 s = texture2D(tIn, vUv + vec2(cos(th), sin(th)) * r / res);
        float sa = abs(s.a);
        if (s.a > c0.a) sa = min(sa, max(a0, 0.));
        float w = smoothstep(r - 1.5, r + .5, sa) / (sa*sa + 1.);
        acc += s.rgb * w; ws += w;
      }
      gl_FragColor = vec4(acc / ws, 1.);
    }`,
});

class TiltPass extends Pass {
  constructor(scene, camera, w, h, ssaa) {
    super(); this.scene = scene; this.camera = camera; this.needsSwap = true;
    const W = w * ssaa, H = h * ssaa;
    this.rt = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(W, H, THREE.FloatType) });
    this.rt.texture.minFilter = this.rt.texture.magFilter = THREE.LinearFilter;
    this.rtC = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType });
    this.coc = new FullScreenQuad(cocMat()); this.coc.material.uniforms.srcRes.value.set(W, H);
    this.gat = new FullScreenQuad(gatherMat()); this.gat.material.uniforms.res.value.set(w, h);
    this.p = { focus: 150, aper: 6000, maxCoc: 28, y: .5, w: .06, amp: 28, mix: .6, pow: 1.25 };
  }
  render(renderer, writeBuffer) {
    renderer.setRenderTarget(this.rt); renderer.clear(); renderer.render(this.scene, this.camera);
    const u = this.coc.material.uniforms, p = this.p;
    u.tColor.value = this.rt.texture; u.tDepth.value = this.rt.depthTexture;
    u.focus.value = p.focus; u.aper.value = p.aper; u.maxCoc.value = p.maxCoc; u.near.value = this.camera.near; u.far.value = this.camera.far;
    u.bandY.value = p.y; u.bandW.value = p.w; u.bandAmp.value = p.amp; u.bandMix.value = p.mix; u.bandPow.value = p.pow;
    renderer.setRenderTarget(this.rtC); this.coc.render(renderer);
    const g = this.gat.material.uniforms; g.tIn.value = this.rtC.texture; g.maxCoc.value = p.maxCoc;
    renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer); this.gat.render(renderer);
  }
}

// gradação: saturação forte de maquete, contraste suave, realces quentes, vinheta; à noite a saturação cai (STYLE §2/§3)
const gradeShader = {
  uniforms: { tDiffuse: { value: null }, vig: { value: .32 }, sat: { value: 1.5 }, contrast: { value: .38 }, warm: { value: .35 }, expo: { value: 1 }, night: { value: 0 }, fade: { value: 1 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
  fragmentShader: `varying vec2 vUv; uniform sampler2D tDiffuse; uniform float vig, sat, contrast, warm, expo, night, fade;
    void main(){ vec3 c = max(texture2D(tDiffuse, vUv).rgb, 0.) * expo;
      vec2 d = vUv - .5; d.y *= .62; c *= 1. - vig * smoothstep(.18, .62, length(d));
      float l = dot(c, vec3(.2126, .7152, .0722));
      c *= mix(vec3(1.), vec3(1.06, 1., .9), warm * smoothstep(.15, .9, l));
      float s = mix(sat, .72, night); c = max(mix(vec3(l), c, s), 0.);
      c = c * (1. + contrast) / (1. + contrast * c / (c + .5));
      c = mix(c, c * vec3(.86, .93, 1.12), night * .55);
      gl_FragColor = vec4(c * fade, 1.); }`,
};

export function makePost(renderer, scene, camera, w, h, ssaa = 2) {
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType }));
  const tilt = new TiltPass(scene, camera, w, h, ssaa);
  const bloom = new UnrealBloomPass(new THREE.Vector2(w, h), .2, .5, 1.1);
  const grade = new ShaderPass(gradeShader);
  composer.addPass(tilt); composer.addPass(bloom); composer.addPass(grade); composer.addPass(new OutputPass());
  return { composer, tilt, bloom, grade };
}

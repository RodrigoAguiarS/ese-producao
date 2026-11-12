from pathlib import Path
P = Path(__file__).resolve().parents[1]
w = P / 'src/world.js'
t = w.read_text(encoding='utf-8')
a = t.index("    fragmentShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vW; uniform sampler2D map;")
b = t.index("    transparent: true, side: THREE.FrontSide, depthWrite: true });")
new = """    fragmentShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vW; uniform sampler2D map; uniform float uThin, uFog, uTime; uniform vec3 uLight;
      float oct(vec2 uv){ return texture2D(map, uv).r; }
      void main(){
        vec2 u0 = vUv + vec2(uTime * .0012, 0.);
        vec2 wv = vec2(oct(u0 * 2.1 + vec2(.13,.41)), oct(u0 * 2.1 + vec2(.57,.22))) - .5;
        vec2 uw = u0 + wv * .07;
        float c = oct(uw), d = oct(uw * 3.7 + .3), e = oct(uw * 9.3 + .7), f = oct(uw * 21. + .2);
        float cc = c * .38 + d * .30 + e * .20 + f * .12;
        float thr = mix(.455, .60, uThin) - uFog * .55;
        float dens = smoothstep(thr, thr + .13, cc);
        float a = dens * mix(.9, 1., uFog);
        if (a < .04) discard;
        vec3 N = normalize(vN);
        float df = max(dot(N, normalize(uLight)), 0.) * .62 + .5;
        float rim = pow(1. - max(dot(N, normalize(cameraPosition - vW)), 0.), 3.);
        float tex = .86 + .5 * (cc - thr);
        vec3 body = mix(vec3(.70,.76,.87), vec3(.98,.99,1.), smoothstep(.1,.8,dens)) * clamp(tex, .75, 1.1);
        vec3 col = body * df + vec3(.25,.4,.7) * rim * .45;
        gl_FragColor = vec4(col, a); }`,
"""
t = t[:a] + new + t[b:]
t = t.replace("  const waterFront = new THREE.Mesh(wg, waterMat);", "  waterMat.color.setRGB(1.5, 1.5, 1.5);\n  const waterFront = new THREE.Mesh(wg, waterMat);")
w.write_text(t, encoding='utf-8')
print('ok')

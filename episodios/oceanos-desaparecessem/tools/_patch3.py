from pathlib import Path
P = Path(__file__).resolve().parents[1]
w = P / 'src/world.js'
t = w.read_text(encoding='utf-8')
t = t.replace("float a = smoothstep(thr, thr + .16, cc) * mix(.92, 1., uFog);", "float dens = smoothstep(thr, thr + .34, cc); float a = dens * mix(.88, 1., uFog);")
t = t.replace("vec3 col = vec3(.95,.97,1.) * df + vec3(.25,.4,.7) * rim * .5;", "vec3 body = mix(vec3(.58,.64,.76), vec3(.97,.98,1.), smoothstep(.15,.9,dens)); vec3 col = body * df + vec3(.25,.4,.7) * rim * .5;")
w.write_text(t, encoding='utf-8')
m = P / 'src/main.js'
s = m.read_text(encoding='utf-8')
s = s.replace("[at(1, 4), [-40]]", "[at(1, 4), [-46]]").replace("[S[2], [-46]]", "[S[2], [-50]]").replace("[S[1], [-30]]", "[S[1], [-34]]")
s = s.replace("marks.surfaceLine(pts, { color: '#ff6b3d', width: 2.2, alpha: .95 * k, dash: [14, 8] });",
              "marks.surfaceLine(pts, { color: 'rgba(13,14,16,.55)', width: 6.5, alpha: k, dash: [14, 8] });\n  marks.surfaceLine(pts, { color: '#ff6b3d', width: 3.2, alpha: k, dash: [14, 8] });")
m.write_text(s, encoding='utf-8')
print('ok')

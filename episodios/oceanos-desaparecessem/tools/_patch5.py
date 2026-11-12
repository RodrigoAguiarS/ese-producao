from pathlib import Path
P = Path(__file__).resolve().parents[1]
m = P / 'src/main.js'
s = m.read_text(encoding='utf-8')
s = s.replace("[S[3] + .3, [3.8, 4.3, 5.8], [0, 4.85, 0], 0, 170]", "[S[3] + .3, [3.8, 5.9, 6.4], [0, 4.7, 0], 0, 170]")
s = s.replace("[at(3, 7.4), [2.4, 5.6, 5.4], [0, 4.9, 0], 0, 170]", "[at(3, 7.4), [2.6, 6.3, 5.4], [0, 4.7, 0], 0, 170]")
s = s.replace("[S[4], [4.5, 5.0, 10.8], [0, 1.3, 0], 100, 250]", "[S[4], [4.5, 4.6, 11.8], [0, 1.45, 0], 100, 170]")
s = s.replace("[at(4, 7.4), [6.0, 3.6, 10.0], [0, 1.3, 0], 120, 250]", "[at(4, 7.4), [6.0, 3.4, 10.8], [0, 1.45, 0], 120, 170]")
s = s.replace("[S[5], [4.2, 2.9, 7.2], [0, 2.5, 0], 90, 230]", "[S[5], [3.6, 3.4, 9.2], [0, 2.2, 0], 60, 220]")
s = s.replace("[at(5, 4.4), [3.2, 2.7, 6.4], [0, 2.5, 0], 90, 230]", "[at(5, 4.4), [2.8, 3.0, 8.4], [0, 2.2, 0], 60, 220]")
s = s.replace("U.thin.value = .58 *", "U.thin.value = .85 *")
m.write_text(s, encoding='utf-8')
w = P / 'src/world.js'
t = w.read_text(encoding='utf-8')
t = t.replace("float thr = mix(.50, .86, uThin) - uFog * .55;", "float thr = mix(.48, .72, uThin) - uFog * .55;")
t = t.replace("float dens = smoothstep(thr, thr + .34, cc);", "float dens = smoothstep(thr, thr + .26, cc);")
t = t.replace("* .78 + .34;", "* .62 + .52;")
t = t.replace("mix(vec3(.58,.64,.76), vec3(.97,.98,1.), smoothstep(.15,.9,dens))", "mix(vec3(.72,.78,.88), vec3(.98,.99,1.), smoothstep(.15,.9,dens))")
w.write_text(t, encoding='utf-8')
print('ok')

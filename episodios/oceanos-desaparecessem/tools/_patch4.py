from pathlib import Path
P = Path(__file__).resolve().parents[1]
m = P / 'src/main.js'
s = m.read_text(encoding='utf-8')
a = s.index("  [at(2, 1.0), [-.2, 2.8, 9.8]")
b = s.index("  [LAND - .3,")
s = s[:a] + """  [at(2, 1.0), [-.2, 2.8, 9.8], [0, 2.45, 0], 0, 200],
  [at(2, 5.4), [-.1, 2.7, 5.9], [0, 2.44, 0], 0, 200],
  [S[3] + .3, [3.8, 4.3, 5.8], [0, 4.85, 0], 0, 170],
  [at(3, 7.4), [2.4, 5.6, 5.4], [0, 4.9, 0], 0, 170],
  [S[4], [4.5, 5.0, 10.8], [0, 1.3, 0], 100, 250],
  [at(4, 7.4), [6.0, 3.6, 10.0], [0, 1.3, 0], 120, 250],
  [S[5], [4.2, 2.9, 7.2], [0, 2.5, 0], 90, 230],
  [at(5, 4.4), [3.2, 2.7, 6.4], [0, 2.5, 0], 90, 230],
""" + s[b:]
s = s.replace("pushEv({ t: at(3, -.25), type: 'rise', dur: 2.4 });", "pushEv({ t: at(2, 5.6), type: 'rise', dur: 2.4 });")
s = s.replace("U.thin.value = .78 *", "U.thin.value = .58 *")
m.write_text(s, encoding='utf-8')
w = P / 'src/world.js'
t = w.read_text(encoding='utf-8')
t = t.replace("vec3 desert = vec3(.46,.31,.13) * (.75 + .9 * lum0);", "vec3 desert = vec3(.40,.29,.17) * (.75 + .9 * lum0);")
w.write_text(t, encoding='utf-8')
print('ok')

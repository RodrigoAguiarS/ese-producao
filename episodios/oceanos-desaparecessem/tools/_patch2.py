from pathlib import Path
P = Path(__file__).resolve().parents[1]
p = P / 'src/main.js'
s = p.read_text(encoding='utf-8')
a = s.index("  [at(1, 1.6), [1.2, 2.3, 8.5]")
b = s.index("  [at(2, 1.0), [-.2, 2.8, 9.8]")
s = s[:a] + """  [at(1, 1.6), [1.2, 2.2, 8.5], [0, 1.0, 0.4], 40, 200],
  [at(1, 3.0), [-.9, 1.25, 4.2], [-.05, .5, 1.0], 0, 150],
  [at(1, 5.4), [.8, 1.0, 3.5], [0, .45, 1.0], 0, 150],
  [S[2] - .1, [1.4, .95, 3.4], [.1, .4, 1.0], 0, 150],
""" + s[b:]
# remove depth dimension block, add ring label
a = s.index("  { const lon = -34, lat = 6;")
b = s.index("  { const kk = at(7, .35);")
s = s[:a] + s[b:]
s = s.replace("pushEv({ t: at(1, 3.2), type: 'pen', id: 'd-depth' });", "pushEv({ t: at(1, 1.8), type: 'pen', id: 'ring' });")
s = s.replace("// cena 3 — a vida marinha", "addLabel({ id: 'l-sea', t0: at(1, 4.1), idx: '06', name: 'Nível do mar', spec: 'prof. média 3 682 m', anchor: () => shellPt(crust, -78, 0, 1.0006), dy: 80 });\n// cena 3 — a vida marinha")
s = s.replace("idx: '06', name: 'Vida marinha'", "idx: '07', name: 'Vida marinha'").replace("idx: '07', name: 'Evaporação oceânica'", "idx: '08', name: 'Evaporação oceânica'")
s = s.replace("idx: '08', name: 'Correntes oceânicas'", "idx: '09', name: 'Correntes oceânicas'").replace("idx: '09', name: 'Contraste térmico'", "idx: '10', name: 'Contraste térmico'")
s = s.replace("idx: '10', name: 'Comércio mundial'", "idx: '11', name: 'Comércio mundial'").replace("idx: '11', name: 'Massa dos oceanos'", "idx: '12', name: 'Massa dos oceanos'")
p.write_text(s, encoding='utf-8')
q = P / 'tools/prepare_assets.py'
t = q.read_text(encoding='utf-8')
t = t.replace("cn = sphere_noise(HH, HW, 1.7, 420, 31)", "cn = sphere_noise(HH, HW, 1.1, 900, 31, kmin=2.5, kmax=110.0)")
q.write_text(t, encoding='utf-8')
print('ok')

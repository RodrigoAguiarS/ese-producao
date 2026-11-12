from pathlib import Path
P = Path(__file__).resolve().parents[1]
m = P / 'src/main.js'
s = m.read_text(encoding='utf-8')
a = s.index("  [S[6] + 2.2, [.4, .9, 12.0]")
b = s.index("].sort((a, b) => a[0] - b[0]);")
s = s[:a] + """  [S[6] + 2.2, [.4, .9, 12.0], [0, 0, 0], 0, 200],
  [S[7], [.2, .7, 12.5], [0, 0, 0], 0, 220],
  [S[7] + 2.4, [.5, .8, 17.0], [0, 0, 0], 0, 520],
  [64, [-.3, .6, 16.4], [0, 0, 0], 0, 540],
""" + s[b:]
m.write_text(s, encoding='utf-8')
print('ok')

from pathlib import Path
P = Path(__file__).resolve().parents[1]
m = P / 'src/main.js'
s = m.read_text(encoding='utf-8')
s = s.replace("U.dead.value = ss(seg(t, syn('colapso', 2, 2.4) + .8, at(2, 6.0)));", "U.dead.value = ss(seg(t, syn('colapso', 2, 2.4) + .2, syn('colapso', 2, 2.4) + 3.2));")
# S6: moldura menor, imagem mais baixa (a crosta fica abaixo da faixa de legenda)
s = s.replace("[S[5], [3.6, 3.4, 9.2], [0, 2.2, 0], 60, 220]", "[S[5], [3.9, 3.6, 10.8], [0, 2.3, 0], 60, 20]")
s = s.replace("[at(5, 4.4), [2.8, 3.0, 8.4], [0, 2.2, 0], 60, 220]", "[at(5, 4.4), [3.0, 3.2, 10.0], [0, 2.3, 0], 60, 20]")
s = s.replace("[LAND - .3, [4.0, 3.0, 15.0], [0, 2.6, 0], 60, 230]", "[LAND - .3, [4.0, 3.0, 15.0], [0, 2.6, 0], 60, 200]")
# S7: água e crosta ambas no quadro durante a saída; depois fecha no planeta
a = s.index("  [S[6] + 2.2, [.4, .9, 12.0]")
b = s.index("  [S[7], [.2, .7, 12.5]")
s = s[:a] + "  [S[6] + 2.2, [.6, 1.4, 14.5], [0, 1.3, 0], 0, 230],\n  [WX + 1.7, [.5, 1.3, 14.0], [0, 1.2, 0], 0, 230],\n  [S[6] + 5.9, [.3, .9, 13.0], [0, 0, 0], 0, 220],\n" + s[b:]
m.write_text(s, encoding='utf-8')
w = P / 'src/world.js'
t = w.read_text(encoding='utf-8')
t = t.replace("p * tw * alive * 2.6 * fl", "p * tw * alive * 3.4 * fl")
w.write_text(t, encoding='utf-8')
q = P / 'tools/prepare_assets.py'
u = q.read_text(encoding='utf-8')
u = u.replace("pl = ndi.gaussian_filter(pl, 2.4) * 2.4 * 40", "pl = ndi.gaussian_filter(pl, 3.4) * 3.4 * 40").replace("size=2400, replace=False", "size=3000, replace=False")
q.write_text(u, encoding='utf-8')
print('ok')

// Lente gravitacional de massa pontual (aproximação de ângulo pequeno): equação θ − θ_E²/θ = β.
// Para uma fonte em β (relativa à lente) há duas imagens: θ± = β/2 · (1 ± √(1 + 4θ_E²/|β|²)) ao longo de β̂.
// Aqui as posições são coordenadas de desenho (qualquer unidade) com o raio de Einstein `te` na mesma unidade.
export function images(bx, by, te) {
  const b = Math.hypot(bx, by);
  if (b < 1e-6) return [[te, 0], [-te, 0]];
  const k = Math.sqrt(1 + 4 * te * te / (b * b)), u = bx / b, v = by / b;
  return [[(b / 2) * (1 + k) * u, (b / 2) * (1 + k) * v], [(b / 2) * (1 - k) * u, (b / 2) * (1 - k) * v]];
}
/** magnificação total de uma fonte pontual */
export function magnification(b, te) { const u = b / te; return (u * u + 2) / (u * Math.sqrt(u * u + 4)); }
/** distorce uma polilinha da fonte (relativa à lente) e devolve as duas polilinhas-imagem; trechos que passam perto da lente são reamostrados */
export function warpLine(pts, te) {
  const A = [], B = [];
  for (let i = 0; i < pts.length; i++) {
    if (i) {
      const a = pts[i - 1], b = pts[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d / 14);
      for (let k = 1; k <= n; k++) { const u = k / n, p = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], im = images(p[0], p[1], te); A.push(im[0]); B.push(im[1]); }
    } else { const im = images(pts[0][0], pts[0][1], te); A.push(im[0]); B.push(im[1]); }
  }
  return [A, B];
}

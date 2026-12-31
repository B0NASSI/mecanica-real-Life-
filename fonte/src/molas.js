/* Molas do caminhao: a carroceria flutua em cima do chao e as rodas ficam nele.
   Tres balancos (altura, bico e lado), cada um uma mola com amortecedor. Carregado, e mais mole e mais lento. */
const lim = (v, a, b) => (v < a ? a : v > b ? b : v);
export function criaMolas() {
  // [posicao, velocidade, chao de antes]
  const Y = [0, 0, 0], P = [0, 0, 0], R = [0, 0, 0];
  let ok = 0;
  const um = (q, g, alvo, w, z, dt, n, max) => {
    const vg = (g - q[2]) / dt, h = dt / n;
    let c = q[2];
    for (let i = 0; i < n; i++) {
      c += vg * h;
      q[1] += (w * w * (c + alvo - q[0]) + 2 * z * w * (vg - q[1])) * h;
      q[0] += q[1] * h;
      // fim de curso: o batente segura
      const d = q[0] - c;
      if (Math.abs(d) > max) ((q[0] = c + Math.sign(d) * max), (q[1] = vg + (q[1] - vg) * -0.15));
    }
    q[2] = g;
    return q[0] - g;
  };
  return {
    zera: () => (ok = 0),
    // o: { y, p, r: chao; ty, tp, tr: para onde a carga puxa; w, wr, z }
    passo(dt, o) {
      if (!ok || Math.abs(o.y - Y[2]) > 0.8 || dt > 0.3) ((ok = 1), (Y[0] = o.y + o.ty), (P[0] = o.p + o.tp), (R[0] = o.r + o.tr), (Y[1] = P[1] = R[1] = 0), (Y[2] = o.y), (P[2] = o.p), (R[2] = o.r));
      if (dt <= 0) return { y: Y[0] - Y[2], p: P[0] - P[2], r: R[0] - R[2] };
      const n = Math.max(1, Math.ceil(dt / 0.008));
      return { y: um(Y, o.y, o.ty, o.w, o.z, dt, n, 0.13), p: um(P, o.p, o.tp, o.w * 1.05, o.z, dt, n, 0.06), r: um(R, o.r, o.tr, o.wr, o.z * 0.9, dt, n, 0.2) };
    },
  };
}
// chao que nao e liso: ondas compridas, nada de tremedeira. s = metros andados, k = lado
export const irregular = (s, k) => 0.55 * Math.sin(s * 0.62 + k * 2.1) + 0.3 * Math.sin(s * 1.37 + k * 4.3 + 1) + 0.15 * Math.sin(s * 2.9 + k * 1.7 + 2);
// a roda desfaz o que a carroceria se mexeu, e segue no chao
export function rodaNoChao(o, h, p, r, chao) {
  const u = o.userData;
  u.y0 ??= o.position.y;
  o.position.y = u.y0 - (h + o.position.x * p - o.position.z * r) + chao;
}
export const rodaVolta = o => o.userData.y0 != null && (o.position.y = o.userData.y0);
// quanto de lado ele aguenta, em g: vazio quase nao tomba, cheio e alto tomba cedo
export const limiteTomba = (cf, alto, cav) => 0.62 - cf * (0.2 + (alto ? 0.04 : 0) + (cav ? 0.02 : 0));

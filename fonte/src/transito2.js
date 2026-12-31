/* Transito do mapa novo: poucos carros, so em volta do jogador, andando pelas ruas de verdade.
   Cada um segue uma linha de pontos na sua mao; quando chega no cruzamento escolhe para onde vai. */
const hy = Math.hypot,
  R = Math.random,
  lim = (v, a, b) => (v < a ? a : v > b ? b : v),
  pick = l => l[(R() * l.length) | 0];

export function criaTransito2({ W, MR, MOD, alto, LEVE, longe, frota = () => [], molde = () => null }) {
  const V = [],
    N = LEVE ? 5 : 9,
    LONGE = LEVE ? 330 : 430;
  let ag = 0,
    t0 = 0,
    fila = 0;
  function nasce() {
    const q = V.length,
      tipo = q % 5,
      pool = tipo == 1 && MOD.y.length ? MOD.y : tipo == 3 && MOD.M.length ? MOD.M : MOD.x,
      M = pick(pool),
      g = M.G.clone();
    ((g.rotation.order = 'YXZ'), (g.visible = false), W.add(g));
    V.push({ g, M, x: 1e6, z: 1e6, hx: 1, hz: 0, v: 0, vis: 0, p: null, c: 0, bz: 0, pre: 0, vm: 0.88 + R() * 0.2 });
  }
  const larg = r => r.w * 0.47,
    // rua de mao unica so no sentido dela
    pode = b => !b.r.mu || b.d > 0,
    anel = r => r.mu && /^Rótula/.test(r.n || ''),
    // poe na linha do carro os pontos da rua r, do ponto i em diante no sentido d
    trilha = (e, r, i, d, ate) => {
      for (let k = i, n = 0; k >= 0 && k < r.ids.length && n < ate; k += d, n++) {
        const [tx, tz] = MR.tang(r, k),
          [x, z] = MR.pt(r.ids[k]),
          o = r.mu ? r.w * 0.16 : larg(r) * d;
        // perto do cruzamento a curva e feita pela ligacao dos pontos
        e.p.push([x - tz * o, z + tx * o, r]);
        ((e.r = r), (e.i = k), (e.d = d));
      }
    };
  function segue(e) {
    const r = e.r,
      ult = e.i + e.d;
    if (ult >= 0 && ult < r.ids.length) {
      // cruzamento no meio da rua: as vezes vira
      const n = e.pulo == e.i ? null : MR.cruz(r.ids[e.i]);
      if (n && R() < 0.3) {
        const o = n.b.filter(b => b.r != r && pode(b) && b.r.ids[b.m + b.d] != null && !b.r.t && !(b.r.k > 3 && R() < 0.6));
        if (o.length) {
          const b = pick(o);
          (e.p.pop(), trilha(e, b.r, b.m + b.d, b.d, 5));
          return 1;
        }
      }
      e.pulo = null;
      trilha(e, r, ult, e.d, 5);
      return 1;
    }
    const n = MR.cruz(r.ids[e.i]),
      o = n ? n.b.filter(b => pode(b) && b.r.ids[b.m + b.d] != null && !(b.r == r && b.d == -e.d)) : [];
    if (!o.length) return 0;
    // segue na rua de mesma importancia quase sempre
    const w = o.map(b => (b.r.t ? 0.05 : 1) * (b.r.k > 3 ? 0.35 : 1) * (b.r.n && b.r.n == r.n ? 4 : 1) * (b.r.k <= r.k ? 1.6 : 1));
    let s = R() * w.reduce((a, b) => a + b, 0),
      b = o[0];
    for (let k = 0; k < o.length; k++) if ((s -= w[k]) <= 0) { b = o[k]; break; }
    e.p.length > 2 && e.p.pop();
    trilha(e, b.r, b.m + b.d, b.d, 5);
    return 1;
  }
  function poe(e, X, Z, ini) {
    for (let t = 0; t < 14; t++) {
      const a = R() * 6.283,
        d = ini ? 50 + R() * (LONGE - 60) : LONGE * (0.72 + R() * 0.24),
        s = pick(MR.trechos(X + Math.cos(a) * d, Z + Math.sin(a) * d) || [0]);
      if (!s || s.r.t || s.r.ids.length < 5 || (s.r.k > 3 && R() < 0.75) || (s.r.k == 3 && R() < 0.4)) continue;
      if (e.M.tipo == 2 && s.r.k > 2) continue;
      const dd = hy(s.x - X, s.z - Z);
      if (dd < (ini ? 45 : LONGE * 0.6) || dd > LONGE || V.some(o => o != e && o.p && hy(o.x - s.x, o.z - s.z) < 32)) continue;
      const D = s.r.mu || R() < 0.5 ? 1 : -1;
      ((e.p = []), (e.c = 0), (e.bz = e.pre = e.solto = 0));
      trilha(e, s.r, D > 0 ? s.i : s.i + 1, D, 5);
      for (let k = 0; k < 9 && e.p.length < 5; k++) if (!segue(e)) break;
      if (e.p.length < 4) { e.p = null; continue; }
      const [p, q] = e.p,
        l = hy(q[0] - p[0], q[1] - p[1]) || 1;
      ((e.x = p[0]), (e.z = p[1]), (e.hx = (q[0] - p[0]) / l), (e.hz = (q[1] - p[1]) / l), (e.v = 8));
      return 1;
    }
    e.p = null;
    return 0;
  }
  const vel = r => (r.t ? 8 : [19, 16, 12, 9.5, 8][r.k]);
  // ponto da linha s metros a frente do carro
  function frente(e, s) {
    let [x, z] = [e.x, e.z];
    for (let k = 1; k < e.p.length; k++) {
      const [a, b] = e.p[k],
        l = hy(a - x, b - z);
      if (l >= s) return [x + ((a - x) * s) / (l || 1), z + ((b - z) * s) / (l || 1)];
      ((s -= l), (x = a), (z = b));
    }
    return [x, z];
  }
  /* caminhoes da frota do jogador: perto dele, andam aqui no meio do transito, pelo caminho da viagem */
  const tiraF = k => {
    const e = V[k];
    (W.remove(e.g), V.splice(k, 1));
  };
  function poeFrota(J) {
    const L = frota();
    for (let k = V.length - 1; k >= 0; k--) {
      const e = V[k];
      if (!e.f) continue;
      const q = L.find(q => q.f == e.f && q.r == e.rt);
      if (!q || !e.p || hy(e.x - J.X, e.z - J.Z) > LONGE + 40) { tiraF(k); continue; }
      // a viagem acompanha o caminhao de verdade
      const n = e.p.length - 1,
        i = e.rt.L.length - n;
      e.f.vi = 1;
      e.f.v.s = n < 2 ? e.rt.S : Math.max(0, e.rt.s[i] - hy(e.p[1][0] - e.x, e.p[1][1] - e.z));
      n < 2 && tiraF(k);
    }
    for (const { f, r, vel: vm, cr, cg } of L) {
      if (V.some(e => e.f == f) || r.L.length < 4) continue;
      let i = 1;
      while (i < r.s.length - 1 && r.s[i] < f.v.s) i++;
      if (i > r.L.length - 3) continue;
      const d = hy(r.L[i][0] - J.X, r.L[i][1] - J.Z);
      if (d > LONGE * 0.85 || d < 24 || V.some(o => o.p && hy(o.x - r.L[i - 1][0], o.z - r.L[i - 1][1]) < 18)) continue;
      const M = molde(f.c, cr, cg);
      if (!M) continue;
      const g = M.G.clone();
      ((g.rotation.order = 'YXZ'), (g.visible = false), W.add(g));
      const p = [];
      for (let k = i - 1; k < r.L.length; k++) {
        const a = r.L[Math.max(0, k - 1)], b = r.L[Math.min(r.L.length - 1, k + 1)], q = r.L[k],
          l = hy(b[0] - a[0], b[1] - a[1]) || 1,
          w = q[3] || { w: 3.3, k: 4, t: 1 },
          o = w.mu ? w.w * 0.16 : larg(w);
        p.push([q[0] - ((b[1] - a[1]) / l) * o, q[1] + ((b[0] - a[0]) / l) * o, w]);
      }
      const l = hy(p[1][0] - p[0][0], p[1][1] - p[0][1]) || 1,
        u = lim((f.v.s - r.s[i - 1]) / (r.s[i] - r.s[i - 1] || 1), 0, 0.98);
      V.push({ g, M, f, rt: r, p, x: p[0][0] + (p[1][0] - p[0][0]) * u, z: p[0][1] + (p[1][1] - p[0][1]) * u, hx: (p[1][0] - p[0][0]) / l, hz: (p[1][1] - p[0][1]) / l, v: 6, vis: 0, c: 0, bz: 0, pre: 0, vm });
      return; // um por quadro: montar o modelo pesa
    }
  }
  // J: jogador {X, Z, v, hx, hz, L}
  function passo(cam, J) {
    const n = performance.now() / 1e3,
      dt = lim(n - ag, 0, 0.1);
    ag = n;
    if (!dt || !J) return;
    t0 += dt;
    const ini = !V.length;
    while (V.length < N) nasce();
    poeFrota(J);
    fila = (fila + 1) % N;
    for (let q = 0; q < V.length; q++) {
      const e = V[q];
      if (e.f && !e.p) continue;
      if (!e.p) {
        if (!ini && q != fila) continue;
        if (!poe(e, J.X, J.Z, ini)) continue;
      }
      if (!e.f && hy(e.x - J.X, e.z - J.Z) > LONGE + 60) {
        ((e.p = null), (e.vis = 0), (e.g.visible = false), (e.x = 1e6));
        continue;
      }
      if (e.f && e.p.length < 3) continue;
      for (let k = 0; k < 9 && !e.f && e.p.length < 7; k++) if (!segue(e)) break;
      if (e.p.length < 3) {
        // rua sem saida: some se estiver longe, senao faz a volta
        if (hy(e.x - J.X, e.z - J.Z) > 170) { ((e.p = null), (e.g.visible = false), (e.vis = 0), (e.x = 1e6)); continue; }
        const r = e.r;
        r.mu ? ((e.p = null), (e.g.visible = false), (e.vis = 0), (e.x = 1e6)) : trilha(e, r, lim(e.i, 1, r.ids.length - 2), -e.d, 5);
        if (!e.p) continue;
      }
      const M = e.M,
        meia = M.L / 2 + (M.cx || 0);
      let r = e.p[1][2],
        k = vel(r) * e.vm * (M.tipo == 2 ? 0.82 : M.tipo ? 0.9 : 1);
      if (MR.cid(e.x, e.z)) k = Math.min(k, 10.5);
      // curva a frente
      const A = frente(e, 5 + e.v * 0.45),
        B = frente(e, 12 + e.v * 1.1),
        a1 = Math.atan2(A[1] - e.z, A[0] - e.x),
        a2 = Math.atan2(B[1] - A[1], B[0] - A[0]),
        gi = Math.abs(Math.atan2(Math.sin(a2 - a1), Math.cos(a2 - a1)));
      k = Math.min(k, gi > 0.06 ? Math.max(3.6, Math.sqrt((2.4 * (9 + e.v * 0.8)) / gi)) : 99);
      // ladeira pesa no caminhao
      if (M.tipo) {
        const sb = (alto(e.x + e.hx * 9, e.z + e.hz * 9) - alto(e.x, e.z)) / 9;
        sb > 0.02 ? (k *= Math.max(0.45, 1 - sb * 6)) : sb < -0.04 && (k *= 0.75);
      }
      if ((q + (t0 * 12 | 0)) % 3 == 0) { const C = frente(e, 6 + e.v * 0.7); e.lo = MR.lomba(C[0], C[1]) > 0.01 ? 0.7 : 0; }
      e.lo > 0 && ((e.lo -= dt), (k = Math.min(k, 4.2)));
      // quem esta na frente, na linha por onde ele vai passar
      let gap = 1e9,
        kv = 0,
        ej = 0; // quem segura: 1 e o jogador
      const ve = (x, z, L, vv, j) => {
        const dx = x - e.x,
          dz = z - e.z,
          d = dx * e.hx + dz * e.hz;
        if (d < -2 || hy(dx, dz) > 55) return;
        for (let s = 0; s < 46; s += 4) {
          const [a, b] = frente(e, s);
          if (hy(a - x, b - z) < 2.5) {
            const g = s - meia - L / 2;
            g < gap && ((gap = g), (kv = vv), (ej = j));
            return;
          }
        }
      };
      for (const o of V) o != e && o.p && Math.abs(o.x - e.x) < 60 && Math.abs(o.z - e.z) < 60 && !(e.solto > 0) && ve(o.x + o.hx * (o.M.cx || 0), o.z + o.hz * (o.M.cx || 0), Math.abs(o.hx * e.hx + o.hz * e.hz) > 0.6 ? o.M.L : o.M.W, Math.max(0, o.v * (o.hx * e.hx + o.hz * e.hz)), o);
      if (Math.abs(J.X - e.x) < 60 && Math.abs(J.Z - e.z) < 60)
        for (const o of J.L > 13 ? [0, -0.33, -0.7] : [0.2, -0.2]) ve(J.X + J.hx * J.L * o, J.Z + J.hz * J.L * o, 3.2, Math.max(0, J.v * (J.hx * e.hx + J.hz * e.hz)), 1);
      e.tras = gap < 9 ? ej : null;
      // chegando na rotula: quem ja esta girando passa primeiro
      if (!anel(e.p[0][2])) {
        const w = e.p.findIndex((q, k) => k && k < 6 && anel(q[2]));
        let es = 0;
        if (w > 0) {
          const [a, b] = e.p[w],
            dd = hy(a - e.x, b - e.z) - meia,
            vem = (x, z, hx, hz, v) => { const X = a - x, Z = b - z, l = hy(X, Z); return l < 17 && v > 0.8 && X * hx + Z * hz > l * 0.35; };
          if (dd > -1 && dd < 9) es = V.some(o => o != e && o.p && anel(o.p[0][2]) && vem(o.x, o.z, o.hx, o.hz, o.v)) || (MR.naAnel(J.X, J.Z) && vem(J.X, J.Z, J.hx, J.hz, J.v));
        }
        e.esp = es ? (e.esp || 0) + dt : 0;
        es && e.esp < 9 && (k = Math.min(k, 0));
      }
      if (gap < 1e8) {
        k = Math.min(k, Math.max(0, kv + (gap - 3 - e.v * 1.1) * 0.55));
        gap < 1.2 && (k = 0);
      }
      // travado: buzina para o jogador; com outro carro, um deles passa
      if (e.v < 0.5 && gap < 9) {
        e.pre += dt;
        if (ej == 1 && e.pre > 3.5 && J.ef) ((e.pre = -4 - R() * 5), J.ef('buzina', { tipo: M.tipo ? 'sc113' : 'ohv', dur: 0.5 }));
        // so passa por dentro para desfazer no de cruzamento; em fila, espera
        if (ej != 1 && e.pre > 4) {
          let o = ej,
            c = 0;
          while (o && o != 1 && o != e && c++ < N) o = o.v < 0.5 ? o.tras : null;
          ((e.pre = 0), o != 1 && (e.solto = 2.5));
        }
      } else e.pre = Math.min(0, e.pre);
      e.solto > 0 && (e.solto -= dt);
      e.v = Math.max(0, e.v + lim((k - e.v) * 1.6, -6.5, M.tipo == 2 ? 0.8 : M.tipo ? 1.1 : 1.9) * dt);
      // anda na linha
      const x0 = e.x,
        z0 = e.z;
      let s = e.v * dt;
      while (s > 0 && e.p.length > 2) {
        const [a, b] = e.p[1],
          l = hy(a - e.x, b - e.z);
        if (l > s) { ((e.x += ((a - e.x) * s) / l), (e.z += ((b - e.z) * s) / l)); s = 0; }
        else ((e.x = a), (e.z = b), (s -= l), e.p.shift());
      }
      // as rodas de tras seguem as da frente sem andar de lado; parado, nao gira
      const mx = e.x - x0,
        mz = e.z - z0,
        an = hy(mx, mz);
      let hx = e.hx,
        hz = e.hz;
      if (an > 1e-4 && an < 4) {
        const eT = Math.max(1.2, M.L * 0.3 - (M.cx || 0)),
          cr = (e.hx * mz - e.hz * mx) / an,
          fr = (e.hx * mx + e.hz * mz) / an,
          g = lim((fr < 0 ? (cr < 0 ? -1 : 1) : cr) * (an / eT), -0.3, 0.3);
        ((hx = e.hx - e.hz * g), (hz = e.hz + e.hx * g));
      }
      const h = hy(hx, hz) || 1;
      ((e.hx = hx / h), (e.hz = hz / h));
      const dj = hy(e.x - cam.position.x, e.z - cam.position.z),
        vis = dj < LONGE;
      vis != e.vis && ((e.vis = vis), (e.g.visible = vis));
      if (!vis) continue;
      longe(e.g, dj);
      const y = alto(e.x, e.z),
        z = M.L * 0.34;
      (e.g.position.set(e.x, y, e.z), (e.g.rotation.y = Math.atan2(-e.hz, e.hx)));
      e.g.rotation.z = Math.atan2(alto(e.x + e.hx * z, e.z + e.hz * z) - alto(e.x - e.hx * z, e.z - e.hz * z), z * 2);
    }
  }
  return {
    passo,
    V,
    M: MOD.x,
    parados: [],
    some() {
      for (const e of V) ((e.p = null), (e.g.visible = false), (e.vis = 0), (e.x = 1e6));
      ag = 0;
    },
    limpa() {
      for (const e of V) W.remove(e.g);
      V.length = 0;
    },
    perto(x, z, d) {
      const o = [];
      for (const e of V)
        if (e.p && e.vis && hy(e.x - x, e.z - z) < d + e.M.L) {
          const c = e.M.cx || 0;
          o.push({ x: e.x + e.hx * c, z: e.z + e.hz * c, tx: e.hx, tz: e.hz, hl: e.M.L / 2, hw: e.M.W / 2 + 0.05, v: e });
        }
      return o;
    },
    get n() {
      return V.length;
    },
  };
}

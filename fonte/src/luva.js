import * as THREE from 'three';
// Mao de luva de malha com banho de borracha na palma e nos dedos, feita de uma pele so: os ossos viram um volume continuo (distancia com
// uniao suave) e a superficie sai dele, com vinco, costura, graxa e sombra entre os dedos na cor.
const V = (x, y, z) => [x, y, z],
  mis = (a, b, t) => a + (b - a) * t,
  lim = (x, a, b) => (x < a ? a : x > b ? b : x),
  sm = (a, b, k) => {
    const h = Math.max(k - Math.abs(a - b), 0) / k;
    return Math.min(a, b) - h * h * k * 0.25;
  };
const TAB = Float32Array.from({ length: 4096 }, (_, i) => {
  const s = Math.sin(i * 127.1 + 3) * 43758.5453;
  return s - Math.floor(s);
});
function rui(x, y, z) {
  const f = (i, j, k) => TAB[(i * 37 + j * 113 + k * 241) & 4095],
    X = Math.floor(x),
    Y = Math.floor(y),
    Z = Math.floor(z),
    u = (x -= X) * x * (3 - 2 * x),
    v = (y -= Y) * y * (3 - 2 * y),
    w = (z -= Z) * z * (3 - 2 * z);
  let r = 0;
  for (let c = 0; c < 8; c++) {
    const a = c & 1,
      b = (c >> 1) & 1,
      d = c >> 2;
    r += f(X + a, Y + b, Z + d) * (a ? u : 1 - u) * (b ? v : 1 - v) * (d ? w : 1 - w);
  }
  return r;
}
let ultT = 0;
function cap(p, s) {
  const x = p[0] - s.a[0],
    y = p[1] - s.a[1],
    z = p[2] - s.a[2],
    t = lim((x * s.d[0] + y * s.d[1] + z * s.d[2]) / s.q, 0, 1);
  ultT = t;
  const X = x - s.d[0] * t,
    Y = y - s.d[1] * t,
    Z = z - s.d[2] * t;
  return Math.sqrt(X * X + Y * Y + Z * Z) - mis(s.r, s.s, t);
}
const seg = (a, b, r, s = r) => {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  return { a, b, r, s, d, c: 0, q: d[0] * d[0] + d[1] * d[1] + d[2] * d[2] };
};
const cad = (ps, rs) => ps.slice(1).map((p, i) => seg(ps[i], p, rs[i], rs[i + 1]));

// x: costas da mao para fora; y: pulso; -z: lado do indicador. O cabo passa em z.
function fechada(R, gat) {
  const o = Math.max(R, 0.0095) - 0.014,
    dedos = [],
    palma = [],
    costas = [],
    Z = [-0.0325, -0.011, 0.0105, 0.0305],
    L = [0.96, 1.05, 1, 0.84],
    F = [0.0109, 0.0112, 0.0108, 0.0098];
  for (let i = 0; i < 4; i++) {
    const l = L[i],
      z = Z[i],
      s = (z) => z * 0.9,
      M = V(0.0315 + o, -0.013 + (i == 3 ? 0.006 : i == 0 ? 0.002 : 0), z),
      f = F[i],
      e = o > 0 ? 1 : 0.8;
    let J = [M, V(0.007 + o * 0.6, -0.041 * mis(1, l, 0.7) - o * e, s(z)), V(-0.0205 - o * 0.9, -0.029 * l - o * 0.75, s(z)), V(-0.0235 - o, -0.006 * l + o * 0.1, s(z) + 0.001)];
    if (gat && i == 0) J = [M, V(0.012 + o, -0.05 - o, z - 0.002), V(-0.008, -0.052 - o, z - 0.001), V(-0.02, -0.04 - o, z)];
    dedos.push(cad(J, [f * 1.1, f * 1.03, f * 0.97, f * 0.92]));
    const W = V(0.0305 + o, 0.06, 0.03 + z * 0.62);
    palma.push(seg(M, W, f * 1.18, 0.0142));
    if (i < 3) {
      const zz = (z + Z[i + 1]) / 2;
      costas.push(seg(V(0.046 + o, -0.004, zz), V(0.0462 + o, 0.05, 0.026 + zz * 0.62), 0));
    }
  }
  const pol = cad(
    [V(0.028 + o, 0.05, 0.008), V(0.012 + o * 0.7, 0.0375 + o * 0.7, -0.022), V(-0.0165 - o * 0.7, 0.0275 + o * 0.8, -0.0335), V(-0.0345 - o, 0.005 + o * 0.2, -0.027)],
    [0.017, 0.0142, 0.0121, 0.0107],
  );
  palma.push(seg(V(0.024 + o, 0.03, 0.036), V(0.027 + o, 0.056, 0.05), 0.0125, 0.0145));
  const P = V(0.03 + o, 0.066, 0.034),
    dir = new THREE.Vector3(0.12, 0.62, 0.77).normalize();
  return { dedos, palma, pol, costas, P, dir, lat: [0, 0, 1], sn: 1, cos: [1, 0, 0], larga: new THREE.Vector3(-0.06, -0.78, 0.62) };
}
// aberta: dedos em -z, costas em +y, polegar em -x
function aberta() {
  const dedos = [],
    palma = [],
    costas = [],
    X = [-0.0335, -0.0115, 0.0105, 0.031],
    L = [0.92, 1.02, 0.95, 0.76],
    A = [-0.13, -0.03, 0.06, 0.18],
    C = [0.16, 0.2, 0.26, 0.34],
    F = [0.0108, 0.0111, 0.0107, 0.0097];
  for (let i = 0; i < 4; i++) {
    const M = V(X[i], 0.002 - Math.abs(i - 1.3) * 0.0015, [-0.047, -0.051, -0.046, -0.036][i]),
      J = [M],
      f = F[i];
    let c = 0.04;
    for (const t of [0.044, 0.028, 0.0235]) {
      c += C[i];
      const u = J[J.length - 1],
        q = t * L[i];
      J.push(V(u[0] + Math.sin(A[i]) * q, u[1] - Math.sin(c) * q, u[2] - Math.cos(c) * Math.cos(A[i]) * q));
    }
    dedos.push(cad(J, [f * 1.12, f * 1.03, f * 0.97, f * 0.92]));
    palma.push(seg(M, V(X[i] * 0.62, 0, 0.022), f * 1.2, 0.0145));
    if (i < 3) {
      const x = (X[i] + X[i + 1]) / 2;
      costas.push(seg(V(x, 0.0148, -0.041), V(x * 0.66, 0.0155, 0.01), 0));
    }
  }
  const pol = cad([V(-0.014, -0.006, 0.016), V(-0.044, -0.01, -0.012), V(-0.066, -0.013, -0.041), V(-0.0755, -0.017, -0.066)], [0.018, 0.0145, 0.0122, 0.0106]);
  palma.push(seg(V(0.024, -0.007, -0.01), V(0.017, -0.006, 0.02), 0.0125, 0.0135));
  return { dedos, palma, pol, costas, lat: [1, 0, 0], sn: 1, cos: [0, 1, 0], P: V(0, -0.001, 0.028), dir: new THREE.Vector3(0.06, -0.1, 1).normalize(), larga: new THREE.Vector3(1, 0, -0.06) };
}
function campo(H) {
  for (const s of [...H.dedos.flat(), ...H.pol]) s.c = Math.sqrt(s.q);
  const Pd = new THREE.Vector3(...H.P),
    q = Pd.clone().addScaledVector(H.dir, 0.03),
    pul = [-1, 1].map(s => seg(Pd.clone().addScaledVector(H.larga, 0.0115 * s).toArray(), q.clone().addScaledVector(H.larga, 0.011 * s).toArray(), 0.019, 0.0185)),
    prim = [...H.dedos.flat(), ...H.palma, ...H.pol, ...pul];
  const info = { dedo: 0, ao: 0, perto: 0 };
  function d(p) {
    let g = 1,
      m = 1,
      ts = 1;
    for (const D of H.dedos) {
      let f = 1;
      for (let i = 0; i < D.length; i++) {
        let c = cap(p, D[i]);
        // junta marcada: engrossa no no do dedo e faz pregas de couro logo antes
        const y = ultT * D[i].c;
        if (i > 0 && y < 0.011) c += Math.sin(y * 1500) * 0.00034 * (1 - y / 0.011);
        f = f == 1 ? c : sm(f, c, 0.0045);
      }
      f < g && ((g = f), 0);
      m = m == 1 ? f : sm(m, f, 0.0016);
    }
    let a = 1;
    for (const s of H.palma) a = a == 1 ? cap(p, s) : sm(a, cap(p, s), 0.013);
    for (const s of pul) a = sm(a, cap(p, s), 0.018);
    let t = 1;
    for (let i = 0; i < 3; i++) {
      let c = cap(p, H.pol[i]);
      const y = ultT * H.pol[i].c;
      if (i > 0 && y < 0.012) c += Math.sin(y * 1400) * 0.00036 * (1 - y / 0.012);
      i == 0 ? (a = sm(a, c, 0.014)) : (t = t == 1 ? c : sm(t, c, 0.006));
    }
    ts = sm(t, a, 0.007);
    info.dedo = Math.min(g, t) - a;
    return sm(sm(m, a, 0.0065), ts, 0.0016);
  }
  function det(p) {
    let v = d(p);
    if (Math.abs(v) < 0.004) {
      v += (rui(p[0] * 150, p[1] * 150, p[2] * 150) - 0.5) * 0.0011 + (rui(p[0] * 420, p[1] * 420, p[2] * 420) - 0.5) * 0.00035;
    }
    return v;
  }
  return { d, det, prim, info };
}
function pele(H, cor) {
  const { d, det, prim, info } = campo(H),
    h = 0.0032,
    lo = [9, 9, 9],
    hi = [-9, -9, -9];
  for (const s of prim)
    for (const e of [s.a, s.b])
      for (let k = 0; k < 3; k++) ((lo[k] = Math.min(lo[k], e[k] - 0.026)), (hi[k] = Math.max(hi[k], e[k] + 0.026)));
  const B = 4,
    n = lo.map((v, k) => Math.ceil((hi[k] - v) / h / B) * B + 1),
    [nx, ny, nz] = n,
    G = new Float32Array(nx * ny * nz).fill(1),
    I = (x, y, z) => x + nx * (y + ny * z),
    P = (x, y, z) => [lo[0] + x * h, lo[1] + y * h, lo[2] + z * h];
  for (let z = 0; z < nz; z += B)
    for (let y = 0; y < ny; y += B)
      for (let x = 0; x < nx; x += B) {
        const c = d(P(x + 1.5, y + 1.5, z + 1.5)),
          longe = Math.abs(c) > h * 3.6;
        for (let k = z; k < Math.min(nz, z + B); k++)
          for (let j = y; j < Math.min(ny, y + B); j++) for (let i = x; i < Math.min(nx, x + B); i++) G[I(i, j, k)] = longe ? c : d(P(i, j, k));
      }
  const id = new Int32Array(G.length).fill(-1),
    pos = [],
    ix = [];
  for (let z = 0; z < nz - 1; z++)
    for (let y = 0; y < ny - 1; y++)
      for (let x = 0; x < nx - 1; x++) {
        let m = 0;
        const v = [];
        for (let c = 0; c < 8; c++) {
          const g = G[I(x + (c & 1), y + ((c >> 1) & 1), z + (c >> 2))];
          (v.push(g), g < 0 && (m |= 1 << c));
        }
        if (m == 0 || m == 255) continue;
        let a = 0,
          b = 0,
          c = 0,
          q = 0;
        for (let i = 0; i < 8; i++)
          for (const e of [1, 2, 4]) {
            const j = i | e;
            if (j == i || v[i] < 0 == v[j] < 0) continue;
            const t = v[i] / (v[i] - v[j]);
            ((a += (i & 1) + (e == 1 ? t : 0)), (b += ((i >> 1) & 1) + (e == 2 ? t : 0)), (c += (i >> 2) + (e == 4 ? t : 0)), q++);
          }
        ((id[I(x, y, z)] = pos.length / 3), pos.push(...P(x + a / q, y + b / q, z + c / q)));
      }
  const face = (a, b, c, e, inv) => (inv ? ix.push(a, c, b, a, e, c) : ix.push(a, b, c, a, c, e));
  for (let z = 1; z < nz - 1; z++)
    for (let y = 1; y < ny - 1; y++)
      for (let x = 1; x < nx - 1; x++) {
        const s = G[I(x, y, z)] < 0;
        if (s != G[I(x + 1, y, z)] < 0) face(id[I(x, y - 1, z - 1)], id[I(x, y, z - 1)], id[I(x, y, z)], id[I(x, y - 1, z)], !s);
        if (s != G[I(x, y + 1, z)] < 0) face(id[I(x - 1, y, z - 1)], id[I(x - 1, y, z)], id[I(x, y, z)], id[I(x, y, z - 1)], !s);
        if (s != G[I(x, y, z + 1)] < 0) face(id[I(x - 1, y - 1, z)], id[I(x, y - 1, z)], id[I(x, y, z)], id[I(x - 1, y, z)], !s);
      }
  const N = pos.length / 3,
    nor = new Float32Array(N * 3),
    col = new Float32Array(N * 3),
    cs = new THREE.Color(cor),
    
    gr = new THREE.Color('#2a2420'),
    CO = new Float32Array(N),
    FI = new Float32Array(N * 2),
    e = 0.0007,
    t = new THREE.Color(),
    ded = [...H.dedos.flat(), ...H.pol.slice(1)];
  for (let i = 0; i < N; i++) {
    const p = [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]],
      A = det([p[0] + e, p[1] - e, p[2] - e]),
      Bb = det([p[0] - e, p[1] - e, p[2] + e]),
      Cc = det([p[0] - e, p[1] + e, p[2] - e]),
      D = det([p[0] + e, p[1] + e, p[2] + e]),
      gx = A - Bb - Cc + D,
      gy = -A - Bb + Cc + D,
      gz = -A + Bb - Cc + D,
      l = Math.hypot(gx, gy, gz) || 1,
      v = (A + Bb + Cc + D) / 4,
      m = [gx / l, gy / l, gz / l];
    for (let k = 0; k < 3; k++) ((pos[i * 3 + k] = p[k] -= m[k] * lim(v, -0.002, 0.002)), (nor[i * 3 + k] = m[k]));
    let ao = 0;
    for (const s of [0.004, 0.011]) ao += lim(d([p[0] + m[0] * s, p[1] + m[1] * s, p[2] + m[2] * s]) / s, 0, 1) / 2;
    d(p);
    const dedo = lim(info.dedo * -90, 0, 1),
      su = rui(p[0] * 38 + 7, p[1] * 38, p[2] * 38 + 3) * 0.65 + rui(p[0] * 130, p[1] * 130, p[2] * 130) * 0.35;
    t.copy(cs).multiplyScalar(0.92 + rui(p[0] * 60, p[1] * 60, p[2] * 60 + 9) * 0.14);
    t.lerp(gr, lim((su - 0.5) * 2.2, 0, 0.22) + dedo * lim((su - 0.42) * 2, 0, 0.4));
    // costas de lona escura, palma e pontas de couro, com costura na divisa
    let mel = 1,
      S = null,
      U = 0,
      iS = 0;
    ded.forEach((s, i) => {
      const c = cap(p, s);
      c < mel && ((mel = c), (S = s), (U = ultT), (iS = i));
    });
    const q = H.lat,
      x = q[1] * S.d[2] - q[2] * S.d[1],
      y = q[2] * S.d[0] - q[0] * S.d[2],
      z = q[0] * S.d[1] - q[1] * S.d[0],
      fd = (-(m[0] * x + m[1] * y + m[2] * z) / Math.sqrt(x * x + y * y + z * z)) * H.sn - (iS % 3 == 2 && iS < 12 ? lim((U - 0.25) * 6, 0, 2) : 0),
      fp = m[0] * H.cos[0] + m[1] * H.cos[1] + m[2] * H.cos[2],
      co = Math.min(iS > 11 ? mis(fp - 0.12, -1, lim(dedo * 1.5, 0, 1)) : mis(fp - 0.12, fd - 0.1, dedo), fp - 0.1 - dedo * 0.35);
    CO[i] = co;
    FI.set([p[0] * q[0] + p[1] * q[1] + p[2] * q[2], p[0] + p[1] + p[2]], i * 2);
    t.multiplyScalar(mis(0.3, 1.06, ao * ao * (3 - 2 * ao)));
    col.set([t.r, t.g, t.b], i * 3);
  }
  const g = new THREE.BufferGeometry();
  (g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)), g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)), g.setAttribute('color', new THREE.BufferAttribute(col, 3)), g.setAttribute('banho', new THREE.BufferAttribute(CO, 1)), g.setAttribute('fio', new THREE.BufferAttribute(FI, 2)), g.setIndex(ix));
  return g;
}
// punho de malha e manga do macacao: tubos com nervura e dobra de pano
function tubo(H, aneis, giro, cor) {
  const pos = [],
    col = [],
    ix = [],
    S = 72,
    u = H.larga.clone().addScaledVector(H.dir, -H.larga.dot(H.dir)).normalize(),
    v = H.dir.clone().cross(u),
    P = new THREE.Vector3(...H.P),
    base = new THREE.Color(cor),
    q = new THREE.Vector3();
  const barra = new THREE.Color('#e0a81a');
  aneis.forEach(([t, a, b, som = 1, cai = 0], i) => {
    const C = cor == '#aeb4b6' && t > 0.012 && t < 0.02 ? barra : base;
    t < 0.02 && H.lat[2] && ((t += 0.006), (b += 0.0016));
    for (let j = 0; j <= S; j++) {
      const w = (j / S) * Math.PI * 2,
        r = giro(t, j == S ? 0 : w);
      q.copy(P)
        .addScaledVector(H.dir, t)
        .addScaledVector(u, Math.cos(w) * (a + r[0]))
        .addScaledVector(v, Math.sin(w) * (b + r[0]) - cai);
      (pos.push(q.x, q.y, q.z), col.push(C.r * som * r[1], C.g * som * r[1], C.b * som * r[1]));
      if (i && j < S) {
        const k = i * (S + 1) + j,
          m = k - S - 1;
        ix.push(m, m + 1, k, k, m + 1, k + 1);
      }
    }
  });
  const g = new THREE.BufferGeometry();
  (g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)), g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)), g.setIndex(ix), g.computeVertexNormals());
  return g;
}
const punho = H =>
  tubo(
    H,
    [[0.008, 0.032, 0.021, 0.4], [0.0075, 0.0372, 0.0268, 0.75], [0.0095, 0.0385, 0.0282], [0.0125, 0.0385, 0.0282], [0.0145, 0.0368, 0.0265, 0.7], [0.024, 0.0362, 0.0258], [0.036, 0.0356, 0.0256], [0.048, 0.0354, 0.026], [0.058, 0.036, 0.0268], [0.0605, 0.034, 0.025, 0.5]],
    (t, w) => {
      const c = Math.cos(w * 24);
      return [c * 0.0007, 0.84 + c * 0.2];
    },
    '#aeb4b6',
  );
function manga(H, L) {
  const a = [[0.056, 0.036, 0.028, 0.12], [0.05, 0.0405, 0.0325, 0.35], [0.0492, 0.0432, 0.0352, 0.9], [0.051, 0.0446, 0.0366], [0.066, 0.0446, 0.0368], [0.0672, 0.0432, 0.0352, 0.6], [0.0686, 0.0442, 0.0362]];
  for (let i = 1; i <= 44; i++) {
    const t = i / 44;
    a.push([0.0686 + t * L, 0.0445 + t * 0.017, 0.0365 + t * 0.021]);
  }
  return tubo(
    H,
    a,
    (t, w) => {
      const f = lim((t - 0.068) * 30, 0, 1),
        x = Math.cos(w),
        y = Math.sin(w),
        o = rui(x * 1.3 + 5, y * 1.3 + 2, t * 34 + x * 1.6) - 0.5,
        p = rui(x * 2.4, y * 2.4 + 8, t * 70 - y * 2.2) - 0.5;
      return [f * (o * 0.0125 + p * 0.005), 0.92 + f * (o * 0.75 + p * 0.3) + 0.08];
    },
    '#2b3f52',
  );
}
const guarda = {};
function forma(k, R, gat) {
  const c = k + (R ? Math.round(R * 1000) : '') + (gat ? 'g' : '');
  if (!guarda[c]) {
    const H = k == 'aberta' ? aberta() : fechada(R, gat);
    guarda[c] = { H, pele: pele(H, '#ffffff'), punho: punho(H), mangas: {} };
  }
  return guarda[c];
}
let mats = null;
/* Mao direita (ou esquerda, espelhada). tipo: 'aberta' ou 'fechada'; R: raio do cabo. */
function criaMao(tipo, R = 0, { esq = 0, L = 0.42, gat = 0 } = {}) {
  const f = forma(tipo, R, gat),
    g = new THREE.Group();
  mats ||= [0.74, 0.92, 0.9].map((r, i) => new THREE.MeshStandardMaterial({ vertexColors: !0, roughness: r, metalness: 0, envMapIntensity: 0.9, side: i ? 2 : 0 }));
  if (!mats[0].onBeforeCompile.luva) {
    // malha canelada nas costas, borracha enrugada na palma, divisa nitida do banho
    const f = s => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float banho;attribute vec2 fio;varying float vBa;varying vec2 vFi;varying vec3 vPl;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvBa=banho;vFi=fio;vPl=position;');
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vBa;varying vec2 vFi;varying vec3 vPl;float altL;float maL;')
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          { float bw=fwidth(vBa)+.004, on=sin(vPl.x*210.+vPl.z*160.)*.035+sin(vPl.y*330.-vPl.z*260.)*.025;
            maL=smoothstep(-bw,bw,vBa+on);
            float fw=fwidth(vFi.x), vis=clamp(1.-fw*380.,0.,1.);
            float ri=sin(vFi.x*2600.)*vis, pt=sin(vFi.y*3600.+step(0.,ri)*3.14)*vis;
            vec3 r3=vPl*620.; float ru=sin(r3.x+sin(r3.y*.7)*1.6)*sin(r3.y+sin(r3.z*.8)*1.6)*sin(r3.z+sin(r3.x*.6)*1.6)*clamp(1.-fw*300.,0.,1.);
            altL=mix(ru*.00007,ri*.00028+pt*.00008,maL);
            diffuseColor.rgb*=mix(vec3(.018,.115,.36)*(1.+ru*.05),vec3(.46,.49,.5)*(.86+ri*.2+pt*.07),maL);
            diffuseColor.rgb*=1.-.55*(1.-smoothstep(0.,.07,abs(vBa+on+.03))); }`,
        )
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(.5,.95,maL);')
        .replace(
          '#include <normal_fragment_maps>',
          `#include <normal_fragment_maps>
          { vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx); float dt=dot(sx,r1);
            normal=normalize(abs(dt)*normal-sign(dt)*(dFdx(altL)*r1+dFdy(altL)*r2)); }`,
        );
    };
    f.luva = 1;
    mats[0].onBeforeCompile = f;
  }
  f.mangas[L] ||= manga(f.H, L);
  [f.pele, f.punho, f.mangas[L]].forEach((q, i) => {
    const m = new THREE.Mesh(q, mats[i]);
    ((m.frustumCulled = !1), (m.userData.luva = 1), g.add(m));
  });
  ((g.manga = g.children[2]), esq && (g.scale.x = -1));
  return g;
}
export { criaMao };

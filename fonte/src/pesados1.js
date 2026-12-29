import * as THREE from 'three';
import { mats, S, B, roundLamp, lerp, pf, plate2, rpoly, toGeo, grow, wheelSt, seats, windowX, wiper, windowS, handle, bumper, fin, arch } from './cars.js';

const INFO1 = {
  p93t: {
    nome: 'P 93 H 250 (1996)',
    L: 9.5,
    W: 2.46,
    H: 2.8,
    WB: 5.45,
    massa: 7400,
    cx: 0.8,
    area: 7.4,
    R: 0.51,
    motor: 'sc113',
    engineAt: 'frente',
    cores: [
      { n: 'Branco', c: '#efeee8' },
      { n: 'Azul', c: '#1f4684' },
    ],
  },
  jacare: {
    nome: 'Scania L 111 (1979)',
    L: 6.35,
    W: 2.46,
    H: 2.85,
    WB: 3.85,
    massa: 6900,
    cx: 0.8,
    area: 6.2,
    R: 0.52,
    motor: 'sc111',
    engineAt: 'frente',
    cores: [
      { n: 'Laranja Scania', c: '#d63a1c' },
      { n: 'Vermelho', c: '#a31c1a' },
      { n: 'Azul', c: '#234a7d' },
      { n: 'Branco', c: '#eceadf' },
      { n: 'Amarelo', c: '#dba820' },
      { n: 'Verde', c: '#2f5d43' },
    ],
  },
  s113: {
    nome: 'Scania T 113 H 360 (1995)',
    L: 6.6,
    W: 2.5,
    H: 3.52,
    WB: 4.2,
    massa: 7100,
    cx: 0.7,
    area: 8,
    R: 0.51,
    motor: 'sc113',
    engineAt: 'frente',
    cores: [
      { n: 'Azul-claro', c: '#3b94be' },
      { n: 'Branco', c: '#eeeeea' },
      { n: 'Vermelho', c: '#a8181b' },
      { n: 'Amarelo', c: '#dcab20' },
      { n: 'Azul', c: '#1f4684' },
      { n: 'Verde', c: '#1f5744' },
      { n: 'Prata', c: '#b0b4b8' },
    ],
  },
  fnm: {
    nome: 'FNM D-11000 (1968)',
    L: 8.6,
    W: 2.5,
    H: 2.8,
    WB: 4.4,
    massa: 8200,
    cx: 0.9,
    area: 6.6,
    R: 0.53,
    motor: 'fnm',
    engineAt: 'frente',
    cores: [
      { n: 'Verde-\xE1gua', c: '#45b392' },
      { n: 'Azul', c: '#2c5a86' },
      { n: 'Laranja', c: '#cc5a20' },
      { n: 'Vermelho', c: '#9c211c' },
      { n: 'Branco', c: '#eceadf' },
      { n: 'Cinza', c: '#7b8285' },
    ],
  },
};
const { sin, cos, PI, abs, min, max, hypot, sqrt, sign } = Math;
const V = (...a) => new THREE.Vector3(...a);
function matP() {
  const m = mats();
  m.chassi ||
    Object.assign(m, {
      chassi: S('#1b1c1e', 0.62, 0.25),
      plas: S('#2f3134', 0.72, 0),
      cinza: S('#6d7174', 0.55, 0.1),
      alum: S('#c4c8cb', 0.36, 0.85),
      aro: S('#8e8f8b', 0.55, 0.2),
      graxa: S('#1c1916', 0.72, 0.1),
      azulE: S('#17305c', 0.3, 0.1),
      verm: S('#9d1712', 0.4, 0),
      creme: S('#d9d0ae', 0.42, 0.1),
      prata: S('#a9adb0', 0.38, 0.45),
      cromo2: S('#c3c7ca', 0.22, 0.9),
      borr: S('#121213', 0.8, 0, { side: 2 }),
    });
}
function novo() {
  const b = new B(),
    cx = b.box;
  return (
    (b.box = function (m, pos, s, r = 0.01, dir, roll) {
      r < 0.0125 ? this.geo(m, new THREE.BoxGeometry(...s), pos, dir, roll) : cx.call(this, m, pos, s, r, dir, roll);
    }),
    b
  );
}
function farol(b, s, z, y, r, o = {}) {
  const h = b.at('x', 1, s * z, y),
    x = h.p[0] + (o.d ?? 0.035),
    rim = o.rim ?? 0.02,
    D = [1, 0, s * (o.v ?? 0.06)];
  (b.lathe(
    'paint2t',
    [
      [r + rim + 0.012, -0.12],
      [r + rim + 0.012, -0.01],
      [r + rim * 0.6, -2e-3],
    ],
    [x, y, s * z],
    D,
    32,
  ),
    roundLamp(b, [x, y, s * z], r, D, { nocut: 1, rim }),
    b.lathe(
      'dk2',
      [
        [0, -0.062],
        [r + rim, -0.061],
      ],
      [x, y, s * z],
      D,
      24,
    ));
}
function folha(b, P, zone, ref, us, vs, proj = !0) {
  const R = typeof ref == 'function' ? ref : () => ref;
  ((b.voteFn = T =>
    T.reduce((s, t) => {
      const p = t.v[0].p,
        r = R(p);
      return s + t.n[0] * (p[0] - r[0]) + t.n[1] * (p[1] - r[1]) + t.n[2] * (p[2] - r[2]);
    }, 0)),
    b.grid(P, zone, us, vs, proj),
    (b.voteFn = null));
}
function planta(q, ins = 0) {
  const xf = q.xf - ins,
    xr = q.xr + ins,
    w = q.w - ins,
    rf = max(0.012, q.rf - ins * 0.75),
    rr = max(0.012, q.rr - ins * 0.75),
    bow = q.bow,
    o = [],
    bx = z => bow * (z / w) ** 2;
  for (let i = 0; i <= 5; i++) o.push([xr, ((w - rr) * i) / 5]);
  for (let i = 1; i <= 6; i++) {
    const a = ((i / 6) * PI) / 2;
    o.push([xr + rr * (1 - cos(a)), w - rr + rr * sin(a)]);
  }
  const a0 = xr + rr,
    a1 = xf - rf - bx(w);
  for (let i = 1; i < 7; i++) o.push([lerp(a0, a1, i / 7), w]);
  for (let i = 0; i <= 9; i++) {
    const a = ((i / 9) * PI) / 2,
      z = w - rf + rf * cos(a);
    o.push([xf - rf + rf * sin(a) - bx(z), z]);
  }
  for (let i = 1; i <= 8; i++) {
    const z = (w - rf) * (1 - i / 8);
    o.push([xf - bx(z), z]);
  }
  return o;
}
function cabine(b, c) {
  const f = {};
  for (const k of ['xf', 'xr', 'w', 'rf', 'rr', 'bow']) f[k] = pf(c[k]);
  const at = y => {
      const o = {};
      for (const k in f) o[k] = f[k](y);
      return o;
    },
    yt = c.y1 - c.crown,
    ye = yt - c.ro,
    ys = [c.y0],
    n = c.n ?? 9;
  for (let i = 1; i <= n; i++) ys.push(lerp(c.y0, ye, i / n));
  const rows = ys.map(y => planta(at(y)).map(p => [p[0], y, p[1]])),
    top = at(ye);
  for (let k = 1; k <= 6; k++) {
    const a = ((k / 6) * PI) / 2,
      ins = (c.rx ?? c.ro) * (1 - cos(a)),
      y = ye + c.ro * sin(a);
    rows.push(planta(top, ins).map(p => [p[0], y, p[1]]));
  }
  const cx = (f.xf(c.y0) + f.xr(c.y0)) / 2,
    ref = p => [cx, p[1] > ye ? ye - 0.3 : p[1], 0];
  for (const s of [1, -1])
    folha(
      b,
      rows.map(r => r.map(p => [p[0], p[1], p[2] * s])),
      'side',
      ref,
    );
  const L = rows[rows.length - 1],
    x0 = L[0][0],
    x1 = L[L.length - 1][0],
    N = 8,
    W = top.w,
    T = [],
    us = [0],
    vs = [];
  L.forEach((p, i) => {
    const r = [];
    for (let j = 0; j <= N; j++) {
      const t = 1 - (2 * j) / N,
        u = (p[0] - x0) / (x1 - x0);
      r.push([p[0], p[1] + c.crown * (1 - t * t) * sqrt(max(0, 1 - (2 * u - 1) ** 4)) * min(1, p[2] / 0.3), p[2] * t]);
    }
    (T.push(r), i && us.push(us[i - 1] + max(1e-4, abs(p[0] - L[i - 1][0]))));
  });
  for (let j = 0; j <= N; j++) vs.push((2 * W * j) / N);
  folha(b, T, 'teto', p => [p[0], p[1] - 1, 0], us, vs);
  const F2 = rows[0],
    q = p => ({ p: [p[0], c.y0 + 0.012, p[2]], n: [0, -1, 0] }),
    m = p => ({ p: [p[0], c.y0 + 0.012, -p[2]], n: [0, -1, 0] });
  for (let i = 0; i < F2.length - 1; i++) b.quad('dark', q(F2[i]), q(F2[i + 1]), m(F2[i + 1]), m(F2[i]));
  ((b.cf = f), (b.c = { R: c.R }));
}
function paralama(b, path, prof, ref, o = {}) {
  const n = path.length,
    N = path.map((p, i) => {
      const a = path[max(0, i - 1)],
        c = path[min(n - 1, i + 1)],
        l = hypot(c[0] - a[0], c[1] - a[1]);
      let q = [-(c[1] - a[1]) / l, (c[0] - a[0]) / l];
      return (q[0] * (p[0] - ref[0]) + q[1] * (p[1] - ref[1]) < 0 && (q = [-q[0], -q[1]]), q);
    });
  b.both(s => {
    const mk = d => path.map((p, i) => prof.map(([z, h, zz]) => [p[0] - N[i][0] * (h + d), p[1] - N[i][1] * (h + d), s * z]));
    if (o.mat) {
      const R = mk(0);
      for (let i = 0; i < n - 1; i++)
        for (let j = 0; j < prof.length - 1; j++) {
          const q = (a, c) => ({ p: R[a][c], n: [N[a][0], N[a][1], 0] });
          b.quad(o.mat, q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1));
        }
    } else folha(b, mk(0), o.zone ?? 'para', [ref[0], ref[1], s * prof[0][0]]);
    const I = mk(0.012);
    for (let i = 0; i < n - 1; i++)
      for (let j = 0; j < prof.length - 1; j++) {
        const q = (a, c) => ({ p: I[a][c], n: [-N[a][0], -N[a][1], 0] });
        b.quad('dark', q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1));
      }
  });
}
const arco = (x, y, rx, ry, a0, a1, n) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = (lerp(a0, a1, i / n) * PI) / 180;
    return [x + rx * cos(a), y + ry * sin(a)];
  });
function tubo(b, m, a, c, r = 0.015, seg = 10) {
  const A = V(...a),
    C = V(...c),
    d = C.clone().sub(A),
    l = d.length();
  b.geo(m, new THREE.CylinderGeometry(r, r, l, seg).rotateX(PI / 2), A.add(C).multiplyScalar(0.5).toArray(), d.toArray());
}
function cano(b, m, pts, r, seg = 10, k = 24) {
  b.geo(
    m,
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(
        pts.map(p => V(...p)),
        !1,
        'catmullrom',
        0.4,
      ),
      k,
      r,
      seg,
    ),
  );
}
const gap = (b, path, closed = !0, w = 9e-3) => b.both(s => b.strip('gap', 'z', s, path, w, 0, { closed, step: 0.035 }));
const F = {
  P: [
    [
      [0, 0],
      [0, 1],
      [0.8, 1],
      [1, 0.85],
      [1, 0.62],
      [0.8, 0.47],
      [0, 0.47],
    ],
  ],
  9: [
    [
      [0, 0.15],
      [0.2, 0],
      [0.8, 0],
      [1, 0.2],
      [1, 0.8],
      [0.8, 1],
      [0.2, 1],
      [0, 0.85],
      [0, 0.6],
      [0.2, 0.45],
      [1, 0.45],
    ],
  ],
  2: [
    [
      [0, 0.82],
      [0.2, 1],
      [0.8, 1],
      [1, 0.82],
      [1, 0.62],
      [0, 0],
      [1, 0],
    ],
  ],
  5: [
    [
      [1, 1],
      [0, 1],
      [0, 0.56],
      [0.8, 0.56],
      [1, 0.42],
      [1, 0.16],
      [0.8, 0],
      [0.2, 0],
      [0, 0.16],
    ],
  ],
  S: [
    [
      [1, 0.82],
      [0.8, 1],
      [0.2, 1],
      [0, 0.82],
      [0, 0.64],
      [0.2, 0.52],
      [0.8, 0.48],
      [1, 0.36],
      [1, 0.18],
      [0.8, 0],
      [0.2, 0],
      [0, 0.18],
    ],
  ],
  C: [
    [
      [1, 0.8],
      [0.8, 1],
      [0.2, 1],
      [0, 0.8],
      [0, 0.2],
      [0.2, 0],
      [0.8, 0],
      [1, 0.2],
    ],
  ],
  A: [
    [
      [0, 0],
      [0.5, 1],
      [1, 0],
    ],
    [
      [0.22, 0.34],
      [0.78, 0.34],
    ],
  ],
  N: [
    [
      [0, 0],
      [0, 1],
      [1, 0],
      [1, 1],
    ],
  ],
  I: [
    [
      [0.5, 0],
      [0.5, 1],
    ],
  ],
  F: [
    [
      [0, 0],
      [0, 1],
      [1, 1],
    ],
    [
      [0, 0.52],
      [0.8, 0.52],
    ],
  ],
  M: [
    [
      [0, 0],
      [0, 1],
      [0.5, 0.3],
      [1, 1],
      [1, 0],
    ],
  ],
  R: [
    [
      [0, 0],
      [0, 1],
      [0.8, 1],
      [1, 0.85],
      [1, 0.62],
      [0.8, 0.5],
      [0, 0.5],
    ],
    [
      [0.5, 0.5],
      [1, 0],
    ],
  ],
  H: [
    [
      [0, 0],
      [0, 1],
    ],
    [
      [1, 0],
      [1, 1],
    ],
    [
      [0, 0.5],
      [1, 0.5],
    ],
  ],
  L: [
    [
      [0, 1],
      [0, 0],
      [1, 0],
    ],
  ],
  D: [
    [
      [0, 0],
      [0, 1],
      [0.7, 1],
      [1, 0.75],
      [1, 0.25],
      [0.7, 0],
      [0, 0],
    ],
  ],
  '-': [
    [
      [0.1, 0.5],
      [0.9, 0.5],
    ],
  ],
  1: [
    [
      [0.2, 0.78],
      [0.6, 1],
      [0.6, 0],
    ],
  ],
  3: [
    [
      [0, 0.85],
      [0.2, 1],
      [0.8, 1],
      [1, 0.85],
      [1, 0.65],
      [0.8, 0.52],
      [0.4, 0.52],
    ],
    [
      [0.8, 0.52],
      [1, 0.38],
      [1, 0.15],
      [0.8, 0],
      [0.2, 0],
      [0, 0.15],
    ],
  ],
  6: [
    [
      [1, 0.85],
      [0.8, 1],
      [0.2, 1],
      [0, 0.8],
      [0, 0.2],
      [0.2, 0],
      [0.8, 0],
      [1, 0.15],
      [1, 0.4],
      [0.8, 0.55],
      [0, 0.55],
    ],
  ],
  2: [
    [
      [0, 0.8],
      [0.2, 1],
      [0.8, 1],
      [1, 0.82],
      [1, 0.62],
      [0, 0],
      [1, 0],
    ],
  ],
  5: [
    [
      [1, 1],
      [0, 1],
      [0, 0.56],
      [0.8, 0.56],
      [1, 0.4],
      [1, 0.16],
      [0.8, 0],
      [0.2, 0],
      [0, 0.15],
    ],
  ],
  9: [
    [
      [0, 0.15],
      [0.2, 0],
      [0.8, 0],
      [1, 0.2],
      [1, 0.8],
      [0.8, 1],
      [0.2, 1],
      [0, 0.85],
      [0, 0.6],
      [0.2, 0.45],
      [1, 0.45],
    ],
  ],
  0: [
    [
      [0.2, 0],
      [0, 0.2],
      [0, 0.8],
      [0.2, 1],
      [0.8, 1],
      [1, 0.8],
      [1, 0.2],
      [0.8, 0],
      [0.2, 0],
    ],
  ],
};
function letras(b, m, str, o) {
  const st = o.w + o.gap,
    wd = c => (c === 'I' ? 0.35 : c === ' ' ? 0.6 : c === '1' ? 0.7 : 1);
  let L = 0;
  for (const c of str) L += o.w * wd(c) + o.gap;
  let u = -(L - o.gap) / 2;
  for (const c of str) {
    const w = o.w * wd(c);
    if (c !== ' ') {
      const q = o.c + (o.ax === 'z' ? 1 : -1) * o.sg * (u + w / 2),
        s = b.at(o.ax, o.sg, q, o.y) ?? { p: [0, 0, 0], n: [0, 0, 0] },
        p = o.ax === 'x' ? [o.fixo ?? s.p[0], o.y, q] : [q, o.y, o.fixo ?? s.p[2]],
        n = o.fixo !== void 0 ? (o.ax === 'x' ? [o.sg, 0, 0] : [0, 0, o.sg]) : s.n;
      for (const T of F[c])
        for (let i = 0; i < T.length - 1; i++) {
          const a = T[i],
            e = T[i + 1],
            ax = c === 'I' ? 0 : (a[0] - 0.5) * (w - o.t),
            ay = (a[1] - 0.5) * (o.h - o.t),
            bx = c === 'I' ? 0 : (e[0] - 0.5) * (w - o.t),
            by = (e[1] - 0.5) * (o.h - o.t),
            g = new THREE.BoxGeometry(hypot(bx - ax, by - ay) + o.t * 0.8, o.t, o.d);
          (g.rotateZ(Math.atan2(by - ay, bx - ax)), g.translate((ax + bx) / 2, (ay + by) / 2, o.d / 2 + (o.e ?? 0)), b.geo(m, g, p, n));
        }
    }
    u += w + o.gap;
  }
}
function rodaP(R, tipo, dupla, dianteira, seg = 30) {
  const w = novo(),
    W = 0.28,
    h = W / 2,
    r = R - 0.235,
    off = dupla ? 0.168 : 0,
    pneu = z => {
      const k = [
        [r - 4e-3, -h * 0.66],
        [r + 0.012, -h * 0.86],
        [r + 0.06, -h * 1],
        [r + 0.13, -h * 1.05],
        [R - 0.05, -h * 0.98],
        [R - 0.016, -h * 0.88],
        null,
        [R - 0.016, -h * 0.88],
        [R - 1e-3, -h * 0.8],
        [R, -h * 0.44],
        [R - 0.012, -h * 0.4],
        [R, -h * 0.34],
        [R, h * 0.34],
        [R - 0.012, h * 0.4],
        [R, h * 0.44],
        [R - 1e-3, h * 0.8],
        [R - 0.016, h * 0.88],
        null,
        [R - 0.016, h * 0.88],
        [R - 0.05, h * 0.98],
        [r + 0.13, h * 1.05],
        [r + 0.06, h * 1],
        [r + 0.012, h * 0.86],
        [r - 4e-3, h * 0.66],
      ].map(q => q && [q[0], q[1] + z]);
      ((k.keep = 1), w.lathe('tire', k.reverse(), null, null, seg));
    };
  (pneu(off), dupla && pneu(-off));
  const f = off + h * 0.74,
    sup = (m, p, s = seg) => w.lathe(m, p, null, null, s),
    fc = dupla ? off - 0.06 : h * 0.45;
  (z => {
    const e = z + h * 0.74;
    sup('aro', [
      [r + 0.014, e - 4e-3],
      [r + 0.012, e + 8e-3],
      [r - 2e-3, e + 8e-3],
      [r - 0.012, e - 2e-3],
      [r - 0.016, e - 0.03],
      [r - 0.02, e - 0.07],
    ]);
  })(off);
  {
    const k = [
      [r - 0.018, -off - h * 0.7],
      [r - 0.02, f - 0.06],
    ];
    ((k.keep = 1), sup('dark', k, 28));
  }
  if (
    (sup(
      'drum',
      [
        [0.205, -off - h * 0.5],
        [0.205, dupla ? off - 0.12 : -0.03],
        [0.19, dupla ? off - 0.1 : -0.01],
        [0, dupla ? off - 0.1 : -0.01],
      ],
      24,
    ),
    tipo === 'raio')
  ) {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 2 * PI + PI / 6,
        z0 = fc - 0.035,
        g = plate2(
          rpoly(
            [
              [0.05, -0.046],
              [0.05, 0.046],
              [r - 0.07, 0.026],
              [r - 0.012, 0.034],
              [r - 0.012, -0.034],
              [r - 0.07, -0.026],
            ],
            0.012,
            1,
          ),
          0.045,
          0.01,
        ),
        P = g.attributes.position;
      for (let k = 0; k < P.count; k++) {
        const q = hypot(P.getX(k), P.getY(k));
        P.setZ(k, P.getZ(k) + z0 + (dianteira ? 0.035 : -0.02) * (1 - (q / r) ** 2) + max(0, q - r * 0.72) * 0.35);
      }
      (g.computeVertexNormals(), g.rotateZ(a), w.geo('aro', g));
      const e = [cos(a) * (r - 0.034), sin(a) * (r - 0.034)];
      (w.box('chassi', [e[0], e[1], fc + 0.045], [0.05, 0.06, 0.022], 8e-3, [0, 0, 1], a),
        w.lathe(
          'steel',
          [
            [0, 0.026],
            [0.012, 0.025],
            [0.015, 0.018],
            [0.015, 0],
          ],
          [e[0], e[1], fc + 0.052],
          [0, 0, 1],
          6,
        ));
    }
    const z = fc + (dianteira ? 0.03 : 0);
    sup(
      'aro',
      dianteira
        ? [
            [0, z + 0.085],
            [0.05, z + 0.082],
            [0.062, z + 0.07],
            null,
            [0.062, z + 0.06],
            [0.088, z + 0.055],
            [0.1, z + 0.035],
            [0.115, z - 0.02],
          ]
        : [
            [0, z + 0.15],
            [0.055, z + 0.148],
            [0.068, z + 0.135],
            [0.072, z + 0.06],
            null,
            [0.072, z + 0.05],
            [0.1, z + 0.045],
            [0.112, z + 0.02],
            [0.118, z - 0.03],
          ],
      26,
    );
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 2 * PI,
        q = dianteira ? 0.076 : 0.087;
      w.lathe(
        'steel',
        [
          [0, 0.012],
          [8e-3, 0.011],
          [0.01, 0],
        ],
        [q * cos(a), q * sin(a), z + (dianteira ? 0.056 : 0.045)],
        [0, 0, 1],
        6,
      );
    }
  } else {
    const cv = dianteira ? 1 : -1,
      zc = dianteira ? h * 0.62 : off - 0.09,
      zb = dianteira ? h * 0.1 : off + 0.01;
    sup(
      'aro',
      dianteira
        ? [
            [0.1, zc],
            [0.165, zc - 2e-3],
            [0.18, zc - 0.012],
            [r - 0.05, zb + 0.012],
            [r - 0.016, zb],
          ]
        : [
            [0.09, zc],
            [0.17, zc],
            [0.19, zc + 0.012],
            [r - 0.05, zb],
            [r - 0.018, zb + 4e-3],
          ],
    );
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * 2 * PI,
        g = new THREE.CircleGeometry(1, 12);
      g.scale(0.017, 0.024, 1);
      const q = r - 0.05,
        m = lerp(0.185, r - 0.05, 0.55);
      (g.rotateY(dianteira ? 0.55 : -0.55),
        g.translate(m, 0, lerp(zc - (dianteira ? 0.012 : -0.012), zb + (dianteira ? 0.012 : 0), 0.55) + 5e-3),
        g.rotateZ(a),
        w.geo('dark', g));
      const c = (i / 10) * 2 * PI + 0.3;
      w.lathe(
        'steel',
        [
          [0, 0.034],
          [0.01, 0.033],
          [0.0155, 0.022],
          [0.0165, 0],
        ],
        [0.142 * cos(c), 0.142 * sin(c), zc],
        [0, 0, 1],
        6,
      );
    }
    sup(
      'aro',
      dianteira
        ? [
            [0, zc + 0.062],
            [0.05, zc + 0.06],
            [0.066, zc + 0.05],
            [0.07, zc + 0.02],
            [0.1, zc + 0.012],
            [0.104, zc],
          ]
        : [
            [0, zc + 0.17],
            [0.07, zc + 0.168],
            [0.088, zc + 0.15],
            [0.092, zc + 0.02],
            [0.112, zc],
          ],
      24,
    );
  }
  return Object.entries(w.bk).map(([k, v]) => [k, toGeo(v)]);
}
function rodas(o) {
  const d = rodaP(o.R, o.tipo, !1, !0, o.seg),
    t = rodaP(o.R, o.tipo, !0, !1, o.seg);
  return [
    [o.FX, 1],
    [o.FX, -1],
    [o.RX, 1],
    [o.RX, -1],
  ].map(([x, s], i) => ({ x, z: s * (i < 2 ? o.zf : o.zr), R: o.R, geos: i < 2 ? d : t }));
}
function chassi(b, o) {
  const y = o.y,
    L = o.x1 - o.x0,
    xm = (o.x0 + o.x1) / 2,
    H = 0.25;
  b.both(s => {
    b.box('chassi', [xm, y - H / 2, s * 0.4], [L, H, 0.01], 3e-3);
    for (const k of [0, 1]) b.box('chassi', [xm, y - k * H + (k ? 5e-3 : -5e-3), s * 0.435], [L, 0.012, 0.08], 3e-3);
    for (let x2 = o.x0 + 0.12; x2 < o.x0 + 2.4; x2 += 0.24)
      for (const q2 of [0.06, 0.19])
        b.lathe(
          'steel',
          [
            [0, 0.01],
            [8e-3, 9e-3],
            [0.01, 0],
          ],
          [x2, y - q2, s * 0.405],
          [0, 0, s],
          6,
        );
    for (const [X, lm, n, ya] of [
      [o.FX, 1.35, 6, o.R + 0.09],
      [o.RX, 1.45, 8, o.R + 0.11],
    ]) {
      for (let i = 0; i < n; i++) {
        const l = lm * (1 - (i / n) * 0.75),
          g2 = new THREE.BoxGeometry(l, 0.013, 0.08, 6, 1, 1),
          P = g2.attributes.position;
        for (let k = 0; k < P.count; k++) P.setY(k, P.getY(k) + 0.13 * (P.getX(k) / (lm / 2)) ** 2 - i * 0.015);
        (g2.computeVertexNormals(), g2.translate(X, ya + 0.03, s * 0.47), b.geo('chassi', g2));
      }
      for (const q2 of [-1, 1]) b.box('chassi', [X + (q2 * lm) / 2, ya + 0.19, s * 0.47], [0.07, 0.16, 0.09], 0.015);
      for (const q2 of [-0.06, 0.06]) b.box('chassi', [X + q2, ya, s * 0.47], [0.02, 0.2, 0.1], 6e-3);
    }
    if (
      (b.lathe(
        'chassi',
        [
          [0.075, 0],
          [0.085, 0.02],
          [0.085, 0.1],
          [0.07, 0.13],
          [0, 0.14],
        ],
        [o.RX + 0.2, o.R + 0.03, s * 0.36],
        [1, 0.2, 0],
        14,
      ),
      o.para !== 0)
    ) {
      const P = arco(o.RX, o.R, o.R + 0.1, o.R + 0.1, o.a0 ?? 38, o.a1 ?? 142, 14),
        z0 = o.zr - 0.32,
        z1 = o.zr + 0.32;
      for (let i = 0; i < 14; i++) {
        const q2 = (k, z, d) => {
          const n = nz(P[k], [o.RX, o.R]);
          return { p: [P[k][0] + n[0] * d, P[k][1] + n[1] * d, s * z], n: [n[0], n[1], 0] };
        };
        b.quad(o.mp ?? 'plas', q2(i, z0, 0), q2(i + 1, z0, 0), q2(i + 1, z1, 0), q2(i, z1, 0));
        const D = k => {
            const e2 = q2(k, z0, -6e-3),
              g3 = q2(k, z1, -6e-3);
            return ((e2.n = g3.n = e2.n.map(c2 => -c2)), [e2, g3]);
          },
          [a, c] = D(i),
          [e, g2] = D(i + 1);
        b.quad('dark', a, e, g2, c);
        const l = (k, d) => {
          const e2 = q2(k, z1, d);
          return ((e2.n = [0, 0, s]), e2);
        };
        b.quad(o.mp ?? 'plas', l(i, 0), l(i + 1, 0), l(i + 1, -0.035), l(i, -0.035));
      }
      tubo(b, 'chassi', [o.RX, o.R + 0.57, s * 0.44], [o.RX, o.R + 0.57, s * (o.zr + 0.2)], 0.018);
    }
    const xb = o.RX - o.R - 0.13;
    (b.box('borr', [xb, 0.5, s * o.zr], [0.012, 0.56, 0.56], 4e-3),
      tubo(b, 'chassi', [xb, 0.8, s * 0.43], [xb, 0.8, s * (o.zr + 0.27)], 0.016));
  });
  for (const x2 of [o.x0 + 0.03, o.RX - 0.55, o.RX + 0.55, (o.FX + o.RX) / 2, o.x1 - 0.04])
    b.box('chassi', [x2, y - H / 2, 0], [0.1, 0.18, 0.8], 0.012);
  (tubo(b, 'chassi', [o.RX, o.R, -o.zr], [o.RX, o.R, o.zr], 0.075, 14),
    b.lathe(
      'chassi',
      [
        [0, 0.2],
        [0.12, 0.19],
        [0.2, 0.13],
        [0.225, 0],
        [0.2, -0.12],
        [0.1, -0.18],
        [0, -0.19],
      ],
      [o.RX, o.R + 0.01, 0],
      [1, 0, 0],
      20,
    ),
    tubo(b, 'graxa', [o.RX + 0.2, o.R + 0.04, 0], [o.FX - 1, y - 0.2, 0], 0.05, 12),
    b.box('chassi', [o.FX, o.R - 0.03, 0], [0.09, 0.1, o.zf * 2 - 0.3], 0.02),
    b.both(s => b.box('chassi', [o.FX, o.R, s * (o.zf - 0.16)], [0.12, 0.2, 0.1], 0.03)),
    tubo(b, 'chassi', [o.FX - 0.2, o.R + 0.02, -o.zf + 0.2], [o.FX - 0.2, o.R + 0.02, o.zf - 0.2], 0.02));
  const q = o.RX + (o.q5 ?? 0.12),
    t = y + 0.2;
  (b.box('chassi', [q, y + 0.035, 0], [0.95, 0.035, 0.98], 8e-3),
    b.both(s => {
      (b.box('chassi', [q, y + 0.1, s * 0.36], [0.3, 0.12, 0.07], 0.02),
        b.lathe(
          'steel',
          [
            [0, 0.03],
            [0.03, 0.028],
            [0.035, 0],
          ],
          [q, y + 0.13, s * 0.395],
          [0, 0, s],
          12,
        ));
    }));
  const pr = [];
  for (let i = 0; i <= 22; i++) {
    const a = (lerp(118, -118, i / 22) * PI) / 180;
    pr.push([cos(a) * 0.46, sin(a) * 0.46]);
  }
  const pl = [
      ...pr,
      [-0.44, -0.3],
      [-0.44, -0.16],
      [-0.12, -0.045],
      [0, -0.05],
      [0.04, 0],
      [0, 0.05],
      [-0.12, 0.045],
      [-0.44, 0.16],
      [-0.44, 0.3],
    ],
    g = plate2(
      pl.map(p => [p[0], -p[1]]),
      0.035,
      5e-3,
    );
  (g.rotateX(-PI / 2), g.rotateZ(-0.05 * -1), g.translate(q, t - 0.02, 0), b.geo('graxa', g));
  const x = o.x0;
  if (
    (b.box('chassi', [x - 0.01, y - 0.13, 0], [0.06, 0.2, 1.9], 0.012),
    b.both(s => {
      if (o.redondas)
        for (const [z, m, r] of [
          [0.62, 'red', 0.055],
          [0.78, 'amber', 0.045],
        ])
          (b.lathe(
            'chrome',
            [
              [r + 0.01, 0],
              [r + 0.01, 0.02],
              [r, 0.026],
            ],
            [x - 0.038, y - 0.13, s * z],
            [-1, 0, 0],
            20,
          ),
            b.lathe(
              m,
              [
                [0, 0.04],
                [r * 0.6, 0.036],
                [r, 0.022],
              ],
              [x - 0.038, y - 0.13, s * z],
              [-1, 0, 0],
              18,
            ));
      else {
        b.box('blk', [x - 0.05, y - 0.13, s * 0.74], [0.04, 0.15, 0.4], 0.01);
        for (const [z, m, w] of [
          [0.86, 'amber', 0.11],
          [0.735, 'red', 0.12],
          [0.61, 'red', 0.1],
        ])
          b.box(m, [x - 0.072, y - 0.13, s * z], [0.02, 0.12, w], 6e-3);
      }
    }),
    b.dec.push({ k: 'plate', x: x - 0.048, y: y - 0.13, z: 0, w: 0.4, h: 0.13, sg: -1 }),
    b.both(s =>
      b.lathe(
        'chrome',
        [
          [0, 0.02],
          [0.02, 0.018],
          [0.022, 0],
        ],
        [x - 0.04, y - 0.05, s * 0.26],
        [-1, 0, 0],
        10,
      ),
    ),
    o.xm && b.box('chassi', [o.xm - 0.56, y + 0.08, 0], [0.05, 0.2, 0.36], 0.01),
    o.xm)
  )
    for (const [z, m] of [
      [-0.12, 'verm'],
      [0, 'azulE'],
      [0.12, 'blk'],
    ]) {
      const P = [];
      for (let i = 0; i <= 72; i++) {
        const u = i / 72;
        P.push(
          V(
            lerp(o.xm - 0.05, o.xm - 0.55, u) + 0.035 * cos(u * 10 * 2 * PI),
            y + 0.75 - 0.6 * sin((u * PI) / 2) ** 1 - 0.22 * sin(u * PI) + 0.035 * sin(u * 10 * 2 * PI),
            z + u * 0.02,
          ),
        );
      }
      b.geo(m, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 72, 8e-3, 3));
    }
}
const nz = (p, c) => {
  const l = hypot(p[0] - c[0], p[1] - c[1]);
  return [(p[0] - c[0]) / l, (p[1] - c[1]) / l];
};
function tanque(b, m, x0, x1, y, z, h, w, o = {}) {
  const sh = rpoly(
    [
      [-w / 2, -h / 2],
      [w / 2, -h / 2],
      [w / 2, h / 2],
      [-w / 2, h / 2],
    ],
    o.r ?? min(w, h) * 0.42,
    6,
  );
  b.geo(m, plate2(sh, x1 - x0 - 0.02, 0.01), [x0 + 0.01, y, z], [1, 0, 0]);
  for (const k of [0.22, 0.78]) b.geo('steel', plate2(grow(sh, 4e-3), 0.045, 1e-3), [lerp(x0, x1, k) - 0.022, y, z], [1, 0, 0]);
  if (!o.liso) {
    for (const x of [x0 - 4e-3, x1 - 8e-3]) b.geo(m, plate2(grow(sh, 8e-3), 0.012, 2e-3), [x, y, z], [1, 0, 0]);
    b.lathe(
      'chrome',
      [
        [0, 0.055],
        [0.045, 0.052],
        [0.05, 0.04],
        [0.05, 0],
      ],
      [x1 - 0.14, y + h / 2 - 0.02, z + sign(z) * w * 0.12],
      [0, 1, sign(z) * 0.25],
      16,
    );
  }
  for (const k of [0.22, 0.78]) b.box('chassi', [lerp(x0, x1, k), y, sign(z) * 0.52], [0.06, h * 0.8, 0.2], 0.01);
}
function retrovisor(b, p0, p1, c, h, w, m = 'blk') {
  b.both(s => {
    const Z = p => [p[0], p[1], p[2] * s],
      a = [c[0], c[1] + h / 2 + 0.03, c[2]],
      d = [c[0], c[1] - h / 2 - 0.03, c[2]];
    (tubo(b, m, Z(p0), Z(a), 0.01),
      tubo(b, m, Z(p1), Z(d), 0.01),
      tubo(b, m, Z(a), Z(d), 0.01),
      b.box(m, [c[0], c[1], s * c[2]], [0.045, h, w], 0.02),
      b.box('mir', [c[0] - 0.0235, c[1], s * c[2]], [4e-3, h * 0.92, w * 0.88], 2e-3));
  });
}
function interiorP(b, o) {
  ((b.int = { dx: o.dx, dy: o.dy + 0.1, w: o.w, fy: o.dy - 0.44, sy: o.sy, sx: o.sx }),
    b.box('painel', [o.dx, o.dy, 0], [0.34, 0.3, o.w * 2], 0.06),
    wheelSt(b, o.dx - 0.32, o.dy + 0.16, -0.52, 0.245, 0.95 + (o.t ?? 0)),
    seats(
      b,
      [
        [o.sx, 0.55, 0.55],
        [o.sx, -0.55, 0.55],
      ],
      o.sy,
      0.5,
      'seat',
      0.6,
    ),
    o.cama && b.box('seat', [o.cama, o.sy + 0.1, 0], [0.5, 0.18, o.w * 1.9], 0.06));
}
function jacare() {
  matP();
  const b = novo(),
    R = 0.52,
    FX = 1.86,
    RX = -1.99,
    w = 1.06;
  cabine(b, {
    R,
    y0: 0.98,
    y1: 2.8,
    ro: 0.15,
    rx: 0.17,
    crown: 0.07,
    xf: [
      [0.98, 1.36],
      [1.72, 1.36],
      [1.8, 1.35],
      [2.65, 1.17],
    ],
    xr: [
      [0.98, -0.42],
      [2.65, -0.38],
    ],
    w: [
      [0.98, w - 0.02],
      [1.6, w],
      [1.8, w - 5e-3],
      [2.65, w - 0.085],
    ],
    rf: 0.2,
    rr: 0.12,
    bow: 0.07,
  });
  const top = pf([
      [1.2, 1.82],
      [1.6, 1.81],
      [2.3, 1.775],
      [2.92, 1.715],
    ]),
    hw = pf([
      [1.2, 0.82],
      [1.6, 0.77],
      [2.3, 0.665],
      [2.92, 0.575],
    ]),
    xs = [1.2, 1.4, 1.6, 1.8, 2, 2.2, 2.4, 2.6, 2.75, 2.85],
    xn = 3.02,
    rn = 0.13,
    yb = 0.74,
    H = [],
    sec = (x, i) => {
      const t = top(x) - i * 0.9,
        W = hw(x) - i * 0.7,
        o = [],
        r = 0.11,
        c = 0.035;
      for (let k = 0; k <= 5; k++) o.push([x, lerp(yb, t - c - r, k / 5), W + 0.02 * (1 - k / 5)]);
      for (let k = 1; k <= 7; k++) {
        const a = ((k / 7) * PI) / 2;
        o.push([x, t - c - r + r * sin(a), W - r + r * cos(a)]);
      }
      for (let k = 1; k <= 5; k++) {
        const z = (W - r) * (1 - k / 5);
        o.push([x, t - c * (z / (W - r)) ** 2, z]);
      }
      return [
        ...o,
        ...o
          .slice(0, -1)
          .reverse()
          .map(p => [p[0], p[1], -p[2]]),
      ];
    };
  for (const x of xs) H.push(sec(x, 0));
  for (let k = 0; k <= 6; k++) {
    const a = ((k / 6) * PI) / 2;
    H.push(sec(xn - rn + rn * sin(a), rn * (1 - cos(a))));
  }
  folha(b, H, 'capo', p => [p[0] - 0.05, 1.1, 0]);
  {
    const q = H[H.length - 1],
      m = (q.length - 1) / 2,
      G = [];
    for (let j = 0; j <= m; j++) {
      const r = [];
      for (let k = 0; k <= 8; k++) r.push([q[j][0], q[j][1], lerp(q[j][2], -q[j][2], k / 8)]);
      G.push(r);
    }
    const us = [0];
    for (let j = 1; j <= m; j++) us.push(us[j - 1] + max(1e-4, G[j][0][1] - G[j - 1][0][1]));
    folha(
      b,
      G,
      'nariz',
      [0, 1, 0],
      us,
      Array.from({ length: 9 }, (_, k) => (k * 1.3) / 8),
    );
  }
  const pt = [
    [0.95, 0.6],
    [0.985, 0.74],
    [1.05, 0.92],
    ...arco(1.8, 0.8, 0.72, 0.5, 158, 92, 7),
    ...arco(2.24, 0.92, 0.45, 0.378, 84, 4, 7),
    [2.695, 0.82],
    [2.69, 0.7],
    [2.68, 0.6],
  ];
  (paralama(
    b,
    pt,
    [
      [0.6, 0],
      [0.75, 0],
      [0.92, 3e-3],
      [1.02, 0.016],
      [1.1, 0.045],
      [1.165, 0.092],
      [1.205, 0.15],
      [1.222, 0.21],
      [1.225, 0.25],
    ],
    [1.86, 0.55],
  ),
    b.normals(34),
    b.both(s => {
      const X = [1.06, 1.4, 1.8, 2.2, 2.52];
      for (let i = 0; i < 4; i++) {
        const q = (x, y) => ({ p: [x, y, s * (hw(x) + 0.034)], n: [0, 0, s] }),
          t = x => (x < 1.3 ? 1 : x > 2.45 ? 1.16 : 1.262);
        b.quad('dark', q(X[i], 0.72), q(X[i + 1], 0.72), q(X[i + 1], t(X[i + 1])), q(X[i], t(X[i])));
      }
    }),
    b.both(s => {
      b.cut(
        'x',
        1,
        rpoly(
          [
            [s * 0.055, 0.86],
            [s * 0.385, 0.86],
            [s * 0.385, 1.575],
            [s * 0.055, 1.575],
          ],
          0.02,
        ),
        'blk',
        { zone: ['nariz', 'capo'], nmin: 0.3 },
      );
      for (let i = 0; i < 7; i++) b.box('creme', [xn + 0.01, 1.2175, s * (0.075 + i * 0.0485)], [0.034, 0.745, 0.026], 8e-3);
      for (const y of [0.875, 1.56]) b.box('creme', [xn - 4e-3, y, s * 0.22], [0.016, 0.022, 0.33], 4e-3);
    }),
    b.lathe(
      'chrome',
      [
        [0, 0.012],
        [0.026, 0.01],
        [0.032, 0],
      ],
      [xn + 2e-3, 1.635, 0],
      [1, 0, 0],
      20,
    ),
    b.lathe(
      'dk2',
      [
        [0, 0.015],
        [0.018, 0.013],
      ],
      [xn + 2e-3, 1.635, 0],
      [1, 0, 0],
      16,
    ),
    b.both(s => {
      farol(b, s, 0.895, 0.965, 0.098, { rim: 0.022, v: 0.1, d: 0.052 });
      for (let i = 0; i < 7; i++)
        b.strip(
          'dark',
          'x',
          1,
          [
            [s * (0.8 + i * 0.032), 1.105],
            [s * (0.8 + i * 0.032), 1.165],
          ],
          0.017,
          3e-3,
          { step: 0.02 },
        );
    }),
    b.both(s =>
      cano(
        b,
        'borr',
        pt.slice(2, -1).map(q => [q[0] + 6e-3, q[1] + 8e-3, s * max(0.632, hw(q[0]) + 0.016)]),
        0.015,
        8,
        40,
      ),
    ),
    b.both(s => {
      const L = [
        [1.4, 1.665],
        [2, 1.648],
        [2.5, 1.612],
        [2.9, 1.58],
      ];
      (b.strip('gap', 'z', s, L, 0.011, 0, { step: 0.05 }),
        b.strip(
          'gap',
          'z',
          s,
          [
            [2.7, 1.595],
            [2.7, 0.78],
          ],
          8e-3,
          0,
          { step: 0.05 },
        ),
        b.strip(
          'chrome',
          'z',
          s,
          [
            [1.72, 1.548],
            [2.4, 1.512],
          ],
          0.016,
          8e-3,
          { step: 0.05 },
        ));
    }),
    b.strip(
      'gap',
      'x',
      1,
      [
        [-0.54, 1.592],
        [0.54, 1.592],
      ],
      0.011,
      0,
      { step: 0.05 },
    ),
    windowX(
      b,
      1,
      rpoly(
        [
          [-0.9, 1.93],
          [0.9, 1.93],
          [0.845, 2.47],
          [-0.845, 2.47],
        ],
        0.1,
        5,
      ),
      { raw: 1, rub: 0.024 },
    ),
    b.both(s => {
      wiper(b, 1, s * 0.5, 1.915, s * 0.1, 2.03);
    }));
  const porta = rpoly(
    [
      [0.14, 1.03],
      [0.9, 1.03],
      [0.98, 1.2],
      [1.13, 1.34],
      [1.15, 1.84],
      [1.02, 2.54],
      [0.14, 2.54],
    ],
    0.07,
  );
  (gap(b, porta),
    windowS(
      b,
      [
        [0.21, 1.9],
        [0.79, 1.9],
        [0.79, 2.46],
        [0.21, 2.46],
      ],
      { r: 0.05, rub: 0.016 },
    ),
    windowS(
      b,
      [
        [0.835, 1.9],
        [1.075, 1.9],
        [0.975, 2.46],
        [0.835, 2.46],
      ],
      { r: 0.03, rub: 0.016 },
    ),
    windowS(
      b,
      [
        [-0.27, 1.95],
        [0.05, 1.95],
        [0.05, 2.42],
        [-0.27, 2.42],
      ],
      { r: 0.06, rub: 0.016 },
    ),
    windowX(
      b,
      -1,
      [
        [-0.42, 1.98],
        [0.42, 1.98],
        [0.4, 2.38],
        [-0.4, 2.38],
      ],
      { r: 0.06, rub: 0.018 },
    ),
    handle(b, 0.26, 1.74, 'chrome', 0.15),
    b.both(s => {
      for (const y of [1.2, 1.7]) b.box('blk', [1.142, y, s * (w + 6e-3)], [0.03, 0.08, 0.018], 5e-3);
      b.box('chrome', [0.075, 1.78, s * (w + 0.045)], [0.018, 0.62, 0.018], 8e-3);
      for (const y of [1.5, 2.06]) b.box('chrome', [0.075, y, s * (w + 0.02)], [0.018, 0.02, 0.06], 5e-3);
    }),
    b.both(s => letras(b, 'chrome', 'SCANIA', { ax: 'z', sg: s, c: 1.56, y: 1.555, h: 0.036, w: 0.034, gap: 0.012, t: 9e-3, d: 8e-3 })),
    b.both(s => letras(b, 'chrome', '111', { ax: 'z', sg: s, c: 2.53, y: 1.505, h: 0.058, w: 0.038, gap: 0.014, t: 0.013, d: 0.01 })));
  {
    const q = (z, k) => {
      const x0 = 1.2 - 0.07 * (z / 0.9) ** 2;
      return [
        [x0 + 0, 2.575 - 0.02 * (z / 0.9) ** 2, z],
        [x0 + 0.27, 2.52 - 0.03 * (z / 0.9) ** 2, z],
      ][k];
    };
    for (let i = 0; i < 14; i++) {
      const z0 = lerp(-0.93, 0.93, i / 14),
        z1 = lerp(-0.93, 0.93, (i + 1) / 14),
        n = [0.3, 0.95, 0],
        u = [-0.3, -0.95, 0],
        e = (z, k, d, n2) => ({ p: q(z, k).map((c, j) => c + d * [0.3, 0.95, 0][j]), n: n2 });
      (b.quad('plas', e(z0, 0, 0.012, n), e(z1, 0, 0.012, n), e(z1, 1, 0.012, n), e(z0, 1, 0.012, n)),
        b.quad('plas', e(z0, 0, 0, u), e(z1, 0, 0, u), e(z1, 1, 0, u), e(z0, 1, 0, u)),
        b.quad('plas', e(z0, 1, 0, [1, 0, 0]), e(z1, 1, 0, [1, 0, 0]), e(z1, 1, 0.012, [1, 0, 0]), e(z0, 1, 0.012, [1, 0, 0])));
    }
  }
  for (const z of [-0.72, -0.16, 0, 0.16, 0.72]) b.box('amber', [1.045, 2.765 - 0.05 * (z / 0.8) ** 2, z], [0.05, 0.035, 0.08], 0.014);
  for (const [z, l] of [
    [0.36, 0.5],
    [0.47, 0.4],
  ])
    (b.lathe(
      'chrome',
      [
        [0, 0],
        [0.022, 5e-3],
        [0.022, 0.05],
        [0.012, 0.06],
        [0.014, l * 0.6],
        [0.024, l * 0.85],
        [0.055, l],
        [0.05, l],
        [0.01, l * 0.75],
      ].map(q => q),
      [0.45, 2.865, z],
      [1, 0, 0],
      16,
    ),
      b.box('chrome', [0.62, 2.83, z], [0.02, 0.06, 0.02], 4e-3));
  const la = (h, f) => [
    [-0.02, -h],
    [0, -h - 4e-3],
    [f, -h + 0.012],
    [f + 8e-3, 0],
    [f, h - 0.012],
    [0, h + 4e-3],
    [-0.02, h],
  ];
  (bumper(b, 'prata', 1, { x: 3.2, w: 1.2, r: 0.2, ret: 0.34, bow: 0.1, y: 0.715, prof: la(0.088, 0.014) }),
    bumper(b, 'cromo2', 1, { x: 3.17, w: 1.17, r: 0.2, ret: 0.3, bow: 0.1, y: 0.405, prof: la(0.062, 0.012) }));
  for (const y of [0.575, 0.525])
    bumper(b, 'chrome', 1, {
      x: 3.15,
      w: 1.15,
      r: 0.2,
      ret: 0.26,
      bow: 0.1,
      y,
      prof: [
        [0, -0.012],
        [0.012, -6e-3],
        [0.012, 6e-3],
        [0, 0.012],
      ],
    });
  (b.box('blk', [3.02, 0.55, 0], [0.05, 0.22, 1.7], 0.02),
    b.both(s => {
      for (const z of [0.3, 0.8]) b.box('chassi', [3.09 - z * 0.06, 0.55, s * z], [0.1, 0.3, 0.05], 0.01);
      (b.box('chassi', [2.9, 0.6, s * 0.42], [0.4, 0.16, 0.09], 0.01), b.box('blk', [2.78, 0.55, s * 0.92], [0.4, 0.2, 0.04], 0.01));
    }),
    b.box('dk2', [3.219, 0.722, 0], [0.014, 0.07, 0.34], 0.012),
    b.dec.push({ k: 'plate', x: 3.193, y: 0.545, z: 0, w: 0.4, h: 0.13, sg: 1 }),
    b.box('blk', [3.176, 0.545, 0], [0.02, 0.145, 0.415], 4e-3),
    b.both(s => {
      const P = [
        [2.62, 0.6],
        [3, 0.6],
        [3.1, 0.55],
        [3.13, 0.75],
        [3.09, 0.98],
        [2.96, 1.13],
        [2.62, 1.15],
      ];
      b.geo(
        'alum',
        plate2(
          rpoly(
            P.map(q => [q[0], -q[1]]),
            0.01,
            1,
          ),
          0.012,
          2e-3,
        )
          .rotateX(-PI / 2)
          .scale(1, 1, s),
        [0, 0.795, 0],
        void 0,
      );
    }),
    b.box('alum', [3.08, 0.795, 0], [0.12, 0.012, 1.12], 4e-3),
    b.both(s => {
      const q = [3.03, 0.905, s * 0.665];
      (b.lathe(
        'chrome',
        [
          [0, -0.085],
          [0.05, -0.075],
          [0.085, -0.03],
          [0.092, 0],
          [0.092, 0.012],
          [0.08, 0.016],
        ],
        q,
        [1, 0, s * 0.08],
        28,
      ),
        b.lathe(
          'lens2',
          [
            [0, 0.022],
            [0.05, 0.018],
            [0.08, 8e-3],
          ],
          q,
          [1, 0, s * 0.08],
          24,
        ),
        b.box('chassi', [3.02, 0.81, s * 0.665], [0.03, 0.05, 0.03], 6e-3));
    }),
    b.both(s => {
      b.box('chassi', [0.42, 0.575, s * 0.99], [0.92, 0.035, 0.42], 0.01);
      for (let i = 0; i < 6; i++) b.box('alum', [0.42, 0.596, s * (0.84 + i * 0.06)], [0.86, 8e-3, 0.02], 3e-3);
      (b.box('chassi', [0.42, 0.78, s * 0.8], [0.94, 0.4, 0.02], 6e-3), b.box('chassi', [0.42, 0.36, s * 1.03], [0.5, 0.03, 0.3], 8e-3));
      for (const q of [-0.22, 0.22]) b.box('chassi', [0.42 + q, 0.47, s * 1.03], [0.025, 0.22, 0.28], 6e-3);
    }),
    tanque(b, 'alum', -1.02, 0.06, 0.66, 0.88, 0.56, 0.56),
    b.box('chassi', [-0.18, 0.7, -0.86], [0.46, 0.42, 0.5], 0.02),
    b.box('blk', [-0.18, 0.925, -0.86], [0.48, 0.03, 0.52], 0.01),
    tanque(b, 'chassi', -1.02, -0.5, 0.62, -0.78, 0.29, 0.29, { r: 0.145, liso: 1 }),
    b.lathe(
      'chassi',
      [
        [0, 0.62],
        [0.12, 0.6],
        [0.13, 0.58],
        [0.13, 0.03],
        [0.11, 0],
        [0, 0],
      ].reverse(),
      [-1.05, 0.92, -0.78],
      [1, 0, 0],
      18,
    ),
    b.lathe(
      'chassi',
      [
        [0, 0],
        [0.15, 0.01],
        [0.16, 0.04],
        [0.16, 0.55],
        [0.14, 0.6],
        [0.07, 0.62],
        [0.07, 0.74],
      ],
      [-0.62, 1.05, 0.78],
      [0, 1, 0],
      20,
    ),
    b.lathe(
      'blk',
      [
        [0, 0.1],
        [0.09, 0.09],
        [0.11, 0.05],
        [0.11, 0],
      ],
      [-0.62, 1.79, 0.78],
      [0, 1, 0],
      18,
    ),
    cano(
      b,
      'graxa',
      [
        [0.9, 0.62, -0.35],
        [0.2, 0.55, -0.45],
        [-0.5, 0.74, -0.5],
        [-0.62, 1, -0.74],
      ],
      0.055,
    ),
    b.lathe(
      'steel',
      [
        [0.06, 0],
        [0.095, 0.03],
        [0.095, 0.8],
        [0.055, 0.84],
        [0.05, 0.9],
        [0.05, 1.78],
        [0.044, 1.78],
        [0.044, 1.6],
      ],
      [-0.62, 1, -0.76],
      [0, 1, 0],
      20,
    ));
  {
    const k = [
      [0.112, 0.1],
      [0.112, 0.78],
    ];
    b.lathe('alum', k, [-0.62, 1, -0.76], [0, 1, 0], 14);
  }
  return (
    retrovisor(b, [1.1, 2.42, 0.98], [1.17, 1.92, 1.03], [1.22, 2.17, 1.24], 0.36, 0.18),
    b.both(s => {
      (tubo(b, 'blk', [1.1, 2.42, 0.98 * s], [1.22, 1.98, 1.24 * s], 7e-3, 8),
        tubo(b, 'blk', [1.17, 1.92, 1.03 * s], [1.22, 2.36, 1.24 * s], 7e-3, 8),
        b.lathe(
          'blk',
          [
            [0, -0.05],
            [0.045, -0.035],
            [0.062, 0],
            [0.058, 0.012],
          ],
          [1.22, 1.9, 1.24 * s],
          [-1, 0, 0],
          18,
        ),
        b.lathe(
          'mir',
          [
            [0, 0.024],
            [0.03, 0.02],
            [0.056, 0.01],
          ],
          [1.22, 1.9, 1.24 * s],
          [-1, 0, 0],
          16,
        ));
    }),
    interiorP(b, { dx: 1.1, dy: 1.7, w: 0.92, sx: 0.28, sy: 1.42 }),
    chassi(b, { x0: -3.12, x1: 2.9, FX, RX, R, y: 0.98, zf: 0.985, zr: 0.915, xm: -0.4, redondas: 1, mp: 'chassi', a0: 45, a1: 135 }),
    fin(b, 'jacare', {
      R,
      FX,
      RX,
      rodas: rodas({ R, FX, RX, tipo: 'disco', seg: 26, zf: 0.985, zr: 0.915 }),
      tail: V(-0.62, 2.78, -0.76),
      plate: 'ABC-1979',
      black: 0,
      forro: [-0.6, 1.37, 1.4],
    })
  );
}
function matT() {
  const m = mats(),
    f = c => S(c, 0.4, 0.02, { polygonOffset: !0, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  m.fume ||
    Object.assign(m, {
      fume: S('#2b0f22', 0.16, 0.1, { side: 2 }),
      tanqueC: S('#6f7376', 0.5, 0.15),
      polido: S('#d3d6d8', 0.24, 0.9),
      faixa1: f('#ef6b66'),
      faixa2: f('#c48fc4'),
      faixa3: f('#7b2553'),
    });
}
function coresFaixa(c) {
  const h = {};
  return (
    new THREE.Color(c).getHSL(h, THREE.SRGBColorSpace),
    h.s < 0.25 && h.l > 0.5
      ? ['#2c62ba', '#86a8de', '#1c2f70']
      : h.s < 0.25
        ? ['#e9e6de', '#9aa0a6', '#b3202a']
        : h.h < 0.05 || h.h > 0.92
          ? ['#f3efe6', '#e2a08c', '#4a0d14']
          : h.h < 0.2
            ? ['#c9281e', '#e8843a', '#5a1722']
            : ['#ef6b66', '#c48fc4', '#7b2553']
  );
}
const desloca = (p, d) =>
  p.map((q, i) => {
    const a = p[max(0, i - 1)],
      c = p[min(p.length - 1, i + 1)],
      l = hypot(c[0] - a[0], c[1] - a[1]) || 1;
    return [q[0] - ((c[1] - a[1]) / l) * d, q[1] + ((c[0] - a[0]) / l) * d];
  });
function rodaAlu(R, dupla, dianteira, seg = 30) {
  const w = novo(),
    h = 0.14,
    r = R - 0.235,
    off = dupla ? 0.168 : 0,
    f = off + h * 0.74,
    fc = dupla ? off - 0.055 : h * 0.55,
    L = (m, p, s = seg) => w.lathe(m, p, null, null, s);
  for (const z of dupla ? [off, -off] : [0]) {
    const k = [
      [r - 4e-3, -h * 0.66],
      [r + 0.012, -h * 0.86],
      [r + 0.06, -h],
      [r + 0.13, -h * 1.05],
      [R - 0.05, -h * 0.98],
      [R - 0.016, -h * 0.88],
      null,
      [R - 0.016, -h * 0.88],
      [R - 1e-3, -h * 0.8],
      [R, -h * 0.44],
      [R - 0.012, -h * 0.4],
      [R, -h * 0.34],
      [R, h * 0.34],
      [R - 0.012, h * 0.4],
      [R, h * 0.44],
      [R - 1e-3, h * 0.8],
      [R - 0.016, h * 0.88],
      null,
      [R - 0.016, h * 0.88],
      [R - 0.05, h * 0.98],
      [r + 0.13, h * 1.05],
      [r + 0.06, h],
      [r + 0.012, h * 0.86],
      [r - 4e-3, h * 0.66],
    ].map(q => q && [q[0], q[1] + z]);
    ((k.keep = 1), L('tire', k.reverse()));
  }
  L('polido', [
    [r + 0.014, f - 4e-3],
    [r + 0.012, f + 9e-3],
    [r - 2e-3, f + 0.01],
    [r - 0.012, f],
    [r - 0.018, f - 0.03],
    [r - 0.024, dupla ? fc - 0.03 : fc - 0.05],
  ]);
  {
    const k = [
      [r - 0.018, -off - h * 0.7],
      [r - 0.02, f - 0.06],
    ];
    ((k.keep = 1), L('dark', k, 26));
  }
  L(
    'drum',
    [
      [0.205, -off - h * 0.5],
      [0.205, fc - 0.09],
      [0, fc - 0.08],
    ],
    20,
  );
  const zr = fc - (dupla ? 0.03 : 0.05);
  L('polido', [
    [0.1, fc + 0.012],
    [0.15, fc + 0.01],
    [0.165, fc],
    [r - 0.085, fc - 0.012],
    [r - 0.045, zr + 0.012],
    [r - 0.022, zr],
  ]);
  const u = r - 0.064;
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * 2 * PI,
      g = new THREE.CircleGeometry(0.024, 14),
      k = new THREE.RingGeometry(0.024, 0.03, 14);
    for (const [q, m, e] of [
      [g, 'dark', 85e-4],
      [k, 'steel', 75e-4],
    ])
      (q.rotateY(dupla ? 0.28 : 0.5), q.translate(u, 0, lerp(fc - 0.012, zr + 0.012, 0.48) + e), q.rotateZ(a), w.geo(m, q));
    const c = a + PI / 10;
    w.lathe(
      'steel',
      [
        [0, 0.034],
        [0.01, 0.033],
        [0.0155, 0.022],
        [0.0165, 0],
      ],
      [0.135 * cos(c), 0.135 * sin(c), fc + 0.01],
      [0, 0, 1],
      6,
    );
  }
  return (
    L(
      'polido',
      dianteira
        ? [
            [0, fc + 0.145],
            [0.03, fc + 0.143],
            [0.04, fc + 0.13],
            [0.046, fc + 0.09],
            [0.075, fc + 0.08],
            [0.086, fc + 0.065],
            [0.092, fc + 0.02],
            [0.104, fc + 0.01],
          ]
        : [
            [0, fc + 0.19],
            [0.045, fc + 0.188],
            [0.058, fc + 0.172],
            [0.062, fc + 0.1],
            [0.085, fc + 0.09],
            [0.095, fc + 0.07],
            [0.099, fc + 0.015],
            [0.108, fc + 8e-3],
          ],
      24,
    ),
    Object.entries(w.bk).map(([k, v]) => [k, toGeo(v)])
  );
}
function defletor(b, o) {
  {
    const x0 = o.x0,
      x1 = o.x1,
      hd = t => 0.035 + 0.6 * (1 - (1 - t) ** 2.1),
      G = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12,
        W = lerp(0.93, 0.97, t),
        r = [];
      for (let j = 0; j <= 20; j++) {
        const a = (j / 20) * PI,
          c = cos(a),
          n = sin(a);
        r.push([lerp(x0, x1, t) - 0.1 * abs(c) ** 3 * (1 - t), 2.875 + o.dy + hd(t) * n ** 0.25, -sign(c) * abs(c) ** 0.38 * W]);
      }
      G.push(r);
    }
    const nn = (i, j) => {
      const a = G[max(0, i - 1)][j],
        c = G[min(12, i + 1)][j],
        d = G[i][max(0, j - 1)],
        e = G[i][min(20, j + 1)],
        u = V(c[0] - a[0], c[1] - a[1], c[2] - a[2]),
        v = V(e[0] - d[0], e[1] - d[1], e[2] - d[2]),
        n = u.cross(v).normalize();
      return (n.y * 1 + n.z * G[i][j][2] < 0 && n.negate(), n.toArray());
    };
    for (let i = 0; i < 12; i++)
      for (let j = 0; j < 20; j++) {
        const q = (a, c) => ({ p: G[a][c], n: nn(a, c) });
        b.quad('paint2t', q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1));
      }
    for (let j = 1; j < 20; j++) b.tri3('dark', G[12][0], G[12][j], G[12][j + 1], [-1, 0, 0]);
    (b.box('paint2t', [x0 - 0.1, 3.005 + o.dy, 0], [0.2, 0.1, 0.66], 0.035, [0, 0, 1]),
      b.box('lens2', [x0 + 6e-3, 3.02 + o.dy, 0], [0.012, 0.036, 0.48], 4e-3),
      b.both(s => {
        const L = [];
        for (let i = 1; i <= 12; i++) {
          const g = G[i][s > 0 ? 14 : 6];
          L.push({ p: g, n: nn(i, s > 0 ? 14 : 6) });
        }
        b.sweep('paint2t', L, [
          [-0.03, -2e-3],
          [-0.016, 0.012],
          [0.016, 0.012],
          [0.03, -2e-3],
        ]);
      }));
  }
}
function aletas(b, o) {
  b.both(s => {
    const zy = y => (y - o.dy < 1.9 ? 1.176 : 1.176 - 0.095 * (y - o.dy - 1.9)) + o.dw,
      P = [
        [0.425, 1.26],
        [0.08, 1.26],
        [0.08, 1.9],
        [0.08, 3.2],
        [0.4, 3.205],
        [0.58, 3.17],
        [0.72, 3.09],
        [0.82, 2.98],
        [0.87, 2.86],
        [0.72, 2.8],
        [0.56, 2.72],
        [0.45, 2.6],
        [0.43, 1.9],
      ].map(p => [p[0] + o.dx, p[1] + o.dy]),
      g = plate2(P, 0.022, 4e-3),
      A = g.attributes.position;
    for (let i = 0; i < A.count; i++) A.setZ(i, s * (zy(A.getY(i)) - 0.022 + A.getZ(i)));
    if (s < 0) {
      const q = A.array;
      for (let i = 0; i < q.length; i += 9)
        for (let k = 0; k < 3; k++) {
          const t = q[i + 3 + k];
          ((q[i + 3 + k] = q[i + 6 + k]), (q[i + 6 + k] = t));
        }
    }
    (g.computeVertexNormals(), b.geo('paint2t', g));
    for (const y of [2.38 + o.dy]) b.box('gap', [0.255 + o.dx, y, s * (zy(y) + 45e-4)], [0.34, 8e-3, 3e-3], 1e-3);
    for (const [x, y] of [
      [0.16, 2.42],
      [0.16, 3.08],
      [0.16, 1.36],
    ].map(p => [p[0] + o.dx, p[1] + o.dy]))
      b.box('dk2', [x, y, s * (zy(y) + 5e-3)], [0.04, 0.06, 3e-3], 1e-3);
  });
}
function s113() {
  (matP(), matT());
  const b = novo(),
    R = 0.51,
    FX = 2,
    RX = -2.2,
    w = 1.15;
  cabine(b, {
    R,
    y0: 1.2,
    y1: 2.9,
    ro: 0.15,
    rx: 0.2,
    crown: 0.05,
    n: 10,
    xf: [
      [1.2, 2.06],
      [1.8, 2.06],
      [1.88, 2.04],
      [2.6, 1.8],
      [2.75, 1.74],
    ],
    xr: [
      [1.2, 0.42],
      [2.75, 0.45],
    ],
    w: [
      [1.2, w - 0.01],
      [1.6, w],
      [1.9, w - 4e-3],
      [2.75, w - 0.085],
    ],
    rf: 0.15,
    rr: 0.08,
    bow: 0.06,
  });
  const xn = 3.12,
    rn = 0.035,
    topo = pf([
      [1.88, 1.845],
      [2.15, 1.835],
      [xn, 1.725],
    ]),
    hw = pf([
      [1.88, 1.153],
      [1.98, 1.13],
      [2.15, 1.02],
      [2.6, 0.815],
      [xn, 0.585],
    ]),
    fundo = x => (x > 2.86 ? 0.93 : 1.24),
    H = [],
    sec = (x, i) => {
      const T = topo(x) - i,
        W = hw(x) - i,
        yb = fundo(x),
        r = 0.045,
        c = 0.03,
        o = [];
      for (let k = 0; k <= 4; k++) o.push([x, lerp(yb, T - c - r, k / 4), W + 0.012 * (1 - k / 4)]);
      for (let k = 1; k <= 4; k++) {
        const a = (k / 4) * 1.42;
        o.push([x, T - c - r + r * sin(a), W - r + r * cos(a)]);
      }
      for (const q of [0.8, 0.78, 0.4, 0]) {
        const z = (W - r) * q;
        o.push([x, T - c * 0.55 * q * q - (q > 0.79 ? 0.012 : 0), z]);
      }
      return [
        ...o,
        ...o
          .slice(0, -1)
          .reverse()
          .map(p => [p[0], p[1], -p[2]]),
      ];
    };
  for (const x of [1.88, 1.98, 2.08, 2.15, 2.4, 2.6, 2.8, 2.86, 2.861, 3]) H.push(sec(x, 0));
  for (let k = 0; k <= 4; k++) {
    const a = ((k / 4) * PI) / 2;
    H.push(sec(xn - rn + rn * sin(a), rn * (1 - cos(a))));
  }
  folha(b, H, 'capo', p => [p[0] - 0.02, 1.3, 0]);
  {
    const q = H[H.length - 1],
      m = (q.length - 1) / 2,
      G2 = [],
      us = [0];
    for (let j = 0; j <= m; j++) {
      const r = [];
      for (let k = 0; k <= 6; k++) r.push([q[j][0], q[j][1], lerp(q[j][2], -q[j][2], k / 6)]);
      (G2.push(r), j && us.push(us[j - 1] + max(1e-4, abs(q[j][1] - q[j - 1][1]))));
    }
    folha(
      b,
      G2,
      'nariz',
      [0, 1.3, 0],
      us,
      Array.from({ length: 7 }, (_, k) => (k * 1.17) / 6),
    );
  }
  const pT = pf([
      [1.28, 1.17],
      [1.7, 1.185],
      [1.95, 1.28],
      [2.2, 1.3],
      [2.93, 1.245],
    ]),
    pZ = pf([
      [1.28, 1.165],
      [1.8, 1.19],
      [2.05, 1.225],
      [2.7, 1.225],
      [2.93, 1.205],
    ]);
  (b.both(s => {
    const sc = (x, i) => {
        const T = pT(x) - i,
          Z = pZ(x) - i,
          o = [
            [x, T, 0.42 * s],
            [x, T, 0.8 * s],
            [x, T - 4e-3, (Z - 0.085) * s],
          ];
        for (let k = 1; k <= 5; k++) {
          const a = ((k / 5) * PI) / 2;
          o.push([x, T - 0.06 + 0.056 * cos(a), s * (Z - 0.085 + 0.085 * sin(a))]);
        }
        for (const y of [1.05, 0.9, 0.7, 0.42]) o.push([x, min(y, T - 0.07), s * (Z - (y < 0.8 ? 6e-3 : 0))]);
        return o;
      },
      P = [];
    for (const x of [1.28, 1.4, 1.6, 1.75, 1.87, 1.97, 2.1, 2.3, 2.5, 2.7, 2.85, 2.95 - 0.04]) P.push(sc(x, 0));
    for (let k = 1; k <= 4; k++) {
      const a = ((k / 4) * PI) / 2;
      P.push(sc(2.95 - 0.04 + 0.04 * sin(a), 0.04 * (1 - cos(a))));
    }
    folha(b, P, 'para', p => [p[0], 1, s * 0.4]);
    const q = P[P.length - 1].slice(2),
      G2 = q.map(p => Array.from({ length: 5 }, (_, k) => [p[0], p[1], lerp(0.42 * s, p[2], k / 4)])),
      us = [0];
    for (let j = 1; j < q.length; j++) us.push(us[j - 1] + max(1e-4, abs(q[j][1] - q[j - 1][1])));
    folha(b, G2, 'farol', [2, 1, 0], us, [0, 0.2, 0.4, 0.6, 0.8]);
  }),
    bumper(b, 'paint', 1, {
      x: 3.3,
      w: 1.245,
      r: 0.17,
      ret: 0.38,
      bow: 0.11,
      y: 0.635,
      prof: [
        [-0.16, -0.265],
        [-0.05, -0.26],
        [-0.018, -0.235],
        [0, -0.09],
        [6e-3, -0.07],
        [0, 0.2],
        [-0.012, 0.235],
        [-0.045, 0.255],
        [-0.2, 0.262],
      ],
    }),
    b.normals(32),
    arch(b, FX, 0.645, { y: R, y0: 0.43, lip: 0.022, zone: ['para'] }));
  const gd = rpoly(
    [
      [-0.525, 0.955],
      [0.525, 0.955],
      [0.525, 1.585],
      [-0.525, 1.585],
    ],
    0.02,
    2,
  );
  b.cut('x', 1, gd, 'blk', { zone: ['nariz', 'capo'], nmin: 0.3 });
  for (let i = 0; i < 5; i++) {
    const y = 1.462 - i * 0.112;
    (b.box('paint2t', [xn + 6e-3, y, 0], [0.05, 0.056, 1.05], 0.016), b.box('dark', [xn + 1e-3, y - 0.053, 0], [4e-3, 0.05, 1.03], 1e-3));
  }
  for (let i = 0; i < 26; i++) b.box('dk2', [xn + 4e-3, 1.537, lerp(-0.5, 0.5, i / 25)], [8e-3, 0.075, 8e-3], 1e-3);
  (b.lathe(
    'chrome',
    [
      [0, 0.014],
      [0.022, 0.013],
      [0.03, 8e-3],
      [0.031, 0],
    ],
    [xn + 6e-3, 1.537, -0.44],
    [1, 0, 0],
    20,
  ),
    b.lathe(
      'cinza',
      [
        [0, 0.0155],
        [0.021, 0.0145],
      ],
      [xn + 6e-3, 1.537, -0.44],
      [1, 0, 0],
      18,
    ),
    b.box('blk', [xn + 3e-3, 1.642, 0], [0.014, 0.092, 0.6], 5e-3),
    letras(b, 'white', 'SCANIA', { ax: 'x', sg: 1, c: 0, y: 1.642, h: 0.07, w: 0.084, gap: 7e-3, t: 0.0165, d: 5e-3, fixo: xn + 0.01 }),
    b.box('paint2t', [xn - 6e-3, 0.945, 0], [0.055, 0.052, 1.12], 0.014),
    b.box('dk2', [xn - 0.06, 0.9, 0], [0.05, 0.1, 1.2], 0.01),
    letras(b, 'blk', '360', { ax: 'x', sg: 1, c: -0.4, y: 1.126, h: 0.05, w: 0.05, gap: 0.01, t: 0.011, d: 4e-3, fixo: xn + 0.031 }),
    b.both(s => {
      (b.strip(
        'gap',
        'z',
        s,
        [
          [2.13, 1.29],
          [2.13, 1.78],
        ],
        8e-3,
        0,
      ),
        b.strip(
          'gap',
          'z',
          s,
          [
            [1.9, 1.28],
            [1.9, 1.8],
          ],
          8e-3,
          0,
        ),
        b.strip(
          'gap',
          'z',
          s,
          [
            [2.13, 1.375],
            [3.1, 1.335],
          ],
          6e-3,
          0,
          { step: 0.1 },
        ),
        b.strip(
          'gap',
          'y',
          1,
          [
            [2, s * 0.6],
            [2.16, s * 0.58],
            [3.06, s * 0.4],
          ],
          0.012,
          0,
          { step: 0.1 },
        ));
      const em = (m, x, y, d2, t2, r, e = 0) => {
        const h = b.at('z', s, x, y);
        return (
          h &&
            b.box(
              m,
              h.p.map((c, i) => c + h.n[i] * e),
              [d2[0], d2[1], t2],
              r,
              h.n,
            ),
          h
        );
      };
      em('blk', 2.4, 1.53, [0.38, 0.138], 0.016, 5e-3, 4e-3);
      const e2 = { ax: 'z', sg: s, y: 1.53, t: 0.021, d: 6e-3, e: 0.02 };
      (letras(b, 'white', '113', { ...e2, c: 2.4 + s * -0.05, h: 0.096, w: 0.074, gap: 8e-3 }),
        letras(b, 'white', 'H', { ...e2, c: 2.4 + s * 0.102, y: 1.514, h: 0.064, w: 0.06, gap: 0, t: 0.017 }),
        em('blk', 2.82, 1.545, [0.27, 0.022], 0.022, 6e-3, 0.035));
      for (const x of [2.7, 2.94]) em('blk', x, 1.545, [0.045, 0.042], 0.045, 0.012, 0.016);
      const p = b.at('z', s, 2.2, 1.63),
        q = b.at('z', s, 2.03, 1.42),
        pr = (h, d2) => h.p.map((c, i) => c + h.n[i] * d2);
      (tubo(b, 'blk', pr(p, 0.03), pr(q, 0.03), 0.016, 8),
        b.lathe(
          'blk',
          [
            [0, 0.05],
            [0.024, 0.045],
            [0.028, 0],
          ],
          p.p,
          p.n,
          12,
        ),
        b.box('blk', pr(q, 0.02), [0.055, 0.09, 0.04], 0.014, q.n),
        b.strip(
          'gap',
          'z',
          s,
          [
            [2.1, 1.255],
            [2.93, 1.205],
          ],
          6e-3,
          0,
          { step: 0.1 },
        ));
    }),
    windowX(
      b,
      1,
      [
        [-1, 1.9],
        [1, 1.9],
        [0.945, 2.62],
        [-0.945, 2.62],
      ],
      { r: 0.11, rub: 0.034 },
    ));
  for (const z of [0.86, 0.16]) wiper(b, 1, z, 1.875, z - 0.56, 1.99);
  (gap(
    b,
    rpoly(
      [
        [1.03, 1.235],
        [1.86, 1.235],
        [1.86, 1.86],
        [1.6, 2.6],
        [1.03, 2.6],
      ],
      0.04,
    ),
    !0,
    0.01,
  ),
    windowS(
      b,
      [
        [1.1, 1.89],
        [1.79, 1.89],
        [1.555, 2.535],
        [1.1, 2.535],
      ],
      { r: 0.045, rub: 0.03 },
    ),
    b.both(s => {
      b.strip(
        'blk',
        'z',
        s,
        [
          [1.08, 2.565],
          [1.56, 2.565],
          [1.8, 1.91],
        ],
        0.034,
        0.022,
        { step: 0.1 },
      );
    }),
    b.both(s => {
      const v = rpoly(
        [
          [0.6, 1.93],
          [0.94, 1.93],
          [0.94, 2.5],
          [0.6, 2.5],
        ],
        0.055,
      );
      (b.strip('paint2t', 'z', s, v, 0.026, 0.01, { closed: !0, step: 0.1 }),
        b.strip('gap', 'z', s, grow(v, -0.016), 5e-3, 0, { closed: !0, step: 0.1 }));
      for (const y of [1.315, 1.6])
        b.strip(
          'gap',
          'z',
          s,
          [
            [0.46, y],
            [1.85, y],
          ],
          5e-3,
          0,
          { step: 0.1 },
        );
      const h = b.at('z', s, 1.13, 1.52);
      (b.box('blk', [1.14, 1.52, h.p[2] + s * 0.014], [0.15, 0.03, 0.022], 8e-3),
        b.lathe(
          'chrome',
          [
            [0, 8e-3],
            [0.012, 7e-3],
            [0.014, 0],
          ],
          [1.23, 1.52, h.p[2]],
          [0, 0, s],
          10,
        ));
    }));
  {
    const p = [
      [2.66, 1.655],
      [1.9, 1.685],
      [0.86, 1.735],
    ];
    for (let k = 0; k <= 8; k++) {
      const a = (((k / 8) * PI) / 2) * 0.95;
      p.push([0.7 - 0.17 * sin(a), 1.915 - 0.17 * cos(a)]);
    }
    (p.push([0.525, 2.2], [0.54, 2.62]),
      b.both(s => {
        for (const [m, d2, l] of [
          ['faixa1', -0.024, 0.042],
          ['faixa2', 8e-3, 0.02],
          ['faixa3', 0.036, 0.034],
        ])
          b.strip(m, 'z', s, desloca(p, d2), l, 0, { step: 0.05 });
        for (const [m, y, l] of [
          ['faixa1', 1.455, 0.036],
          ['faixa2', 1.424, 0.022],
          ['faixa3', 1.396, 0.03],
        ])
          b.strip(
            m,
            'z',
            s,
            [
              [0.47, y],
              [1.85, y],
            ],
            l,
            0,
            { step: 0.1 },
          );
      }));
  }
  b.both(s => {
    (b.box('blk', [2.957, 1.055, s * 0.925], [0.05, 0.285, 0.56], 0.02),
      b.box('silver', [2.975, 1.042, s * 0.845], [0.03, 0.185, 0.27], 0.03),
      b.box('lamp', [2.99, 1.042, s * 0.845], [0.022, 0.195, 0.28], 0.03),
      b.lathe(
        'mir',
        [
          [0, -0.022],
          [0.045, -0.016],
          [0.07, 0],
        ],
        [2.995, 1.042, s * 0.845],
        [1, 0, 0],
        20,
      ));
    for (let i = -3; i <= 3; i++) b.box('lens', [3.002, 1.042, s * (0.845 + i * 0.036)], [3e-3, 0.17, 3e-3], 1e-3);
    (b.box('blk', [2.86, 1.055, s * 1.19], [0.21, 0.285, 0.05], 0.012),
      b.box('amber', [2.905, 1.042, s * 1.168], [0.17, 0.185, 0.112], 0.02),
      b.box('blk', [2.8, 1.235, s * 1.12], [0.05, 0.02, 0.05], 6e-3),
      tubo(b, 'blk', [2.88, 1.22, s * 1.1], [2.88, 1.86, s * 1.12], 5e-3, 6));
  });
  const zc = { zone: ['bumpf'], nmin: 0.3 };
  (b.cut(
    'x',
    1,
    rpoly(
      [
        [-0.155, 0.735],
        [0.155, 0.735],
        [0.155, 0.815],
        [-0.155, 0.815],
      ],
      0.035,
      3,
    ),
    'dark',
    zc,
  ),
    b.both(s => {
      b.cut(
        'x',
        1,
        rpoly(
          [
            [s * 0.58, 0.415],
            [s * 0.99, 0.415],
            [s * 1.04, 0.525],
            [s * 0.58, 0.525],
          ],
          0.015,
          2,
        ),
        'dk2',
        zc,
      );
      for (const z of [0.685, 0.87]) {
        const h = b.at('x', 1, s * z, 0.47);
        (b.box('silver', [h.p[0] - 6e-3, 0.472, s * z], [0.15, 0.08, 0.014], 6e-3, [1, 0, s * 0.15]),
          b.box('lamp2', [h.p[0] + 4e-3, 0.472, s * z], [0.155, 0.085, 0.016], 8e-3, [1, 0, s * 0.15]));
      }
      for (const [z, y] of [
        [0.13, 0.86],
        [0.42, 0.7],
      ]) {
        const h = b.at('x', 1, s * z, y);
        b.lathe(
          'dk2',
          [
            [0, 4e-3],
            [0.012, 3e-3],
            [0.013, 0],
          ],
          h.p,
          h.n,
          10,
        );
      }
    }),
    b.dec.push({ k: 'plate', x: 3.312, y: 0.625, z: 0, w: 0.4, h: 0.13, sg: 1 }),
    b.box('blk', [3.303, 0.625, 0], [0.016, 0.145, 0.415], 4e-3),
    b.box('chassi', [2.98, 0.55, 0], [0.3, 0.26, 2], 0.02));
  {
    const pr = [
        [1.74, 2.835],
        [1.92, 2.805],
        [2.055, 2.7],
        [2.105, 2.545],
        [2.155, 2.515],
      ],
      N = 16,
      q = (i, j) => {
        const z = lerp(-1.13, 1.13, j / N),
          u = abs(z) / 1.13,
          p = pr[i];
        return [p[0] - 0.2 * u ** 5 * (i ? 1 : 0.3) - 0.05 * u * u, p[1] - 0.035 * u ** 4, z];
      };
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < N; j++) {
        const n = [
            [0.15, 1, 0],
            [0.5, 0.85, 0],
            [0.85, 0.5, 0],
            [0.6, 0.8, 0],
          ][i],
          n2 = [
            [0.3, 0.95, 0],
            [0.7, 0.7, 0],
            [0.97, 0.2, 0],
            [0.6, 0.8, 0],
          ][i],
          e = (a, c, m) => ({ p: q(a, c), n: m });
        b.quad('fume', e(i, j, n), e(i, j + 1, n), e(i + 1, j + 1, n2), e(i + 1, j, n2));
      }
    b.both(s => {
      {
        const a = q(1, s > 0 ? N - 2 : 2),
          c = q(2, s > 0 ? N - 2 : 2);
        b.box('white', [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, a[2]], [0.13, 0.085, 0.012], 4e-3, [0.62, 0.78, 0]);
      }
      const j = s > 0 ? N : 0;
      for (let i = 0; i < 3; i++)
        b.quad(
          'fume',
          { p: q(i, j), n: [0, 0, s] },
          { p: q(i + 1, j), n: [0, 0, s] },
          { p: [1.72, 2.6, s * 1.075], n: [0, 0, s] },
          { p: [1.7, 2.66, s * 1.07], n: [0, 0, s] },
        );
    });
  }
  (defletor(b, { x0: 1.5, x1: 0.3, dy: 0 }), aletas(b, { dx: 0, dy: 0, dw: 0 }));
  for (const [z, l] of [
    [0.62, 0.3],
    [0.76, 0.26],
    [-0.62, 0.3],
  ])
    (b.lathe(
      'blk',
      [
        [0, 0],
        [0.022, 5e-3],
        [0.022, 0.06],
        [0.014, 0.07],
        [0.018, l * 0.6],
        [0.05, l],
        [0.045, l],
        [0, l * 0.7],
      ],
      [1.4, 2.985, z],
      [1, 0, 0],
      12,
    ),
      b.box('blk', [1.5, 2.94, z], [0.04, 0.09, 0.03], 6e-3));
  (b.both(s => {
    (tubo(b, 'blk', [1.42, 2.84, s * 0.97], [1.36, 3.32, s * 0.99], 5e-3, 6),
      b.lathe(
        'blk',
        [
          [0, 0.03],
          [0.02, 0.02],
          [0.022, 0],
        ],
        [1.42, 2.82, s * 0.97],
        [0, 1, 0],
        10,
      ));
  }),
    b.both(s => {
      (b.box('paint2t', [1.2, 0.8, s * 0.99], [0.52, 0.8, 0.03], 8e-3), b.box('paint2t', [1.1, 1.1, s * 1.145], [0.5, 0.22, 0.03], 0.012));
      for (const x of [1.295, 0.93]) b.box('paint2t', [x, 0.72, s * 1.075], [0.03, 0.66, 0.17], 8e-3);
      for (const y of [0.44, 0.7, 0.95])
        (b.box('alum', [1.11, y, s * 1.065], [0.34, 0.022, 0.17], 6e-3),
          b.box('dk2', [1.11, y + 0.012, s * 1.065], [0.3, 4e-3, 0.11], 1e-3));
      letras(b, 'paint2t', 'SCANIA', {
        ax: 'z',
        sg: s,
        c: 1.07,
        y: 1.1,
        h: 0.055,
        w: 0.046,
        gap: 0.012,
        t: 0.012,
        d: 8e-3,
        fixo: s * 1.16,
      });
    }),
    retrovisor(b, [1.76, 2.44, 1.07], [1.86, 1.88, 1.13], [1.95, 2.1, 1.36], 0.48, 0.23),
    b.both(s => {
      (b.box('blk', [0.64, 0.8, s * 0.92], [0.5, 0.34, 0.46], 0.03),
        b.box('dk2', [0.64, 0.98, s * 0.92], [0.52, 0.03, 0.48], 0.01),
        b.box('blk', [0.62, 0.5, s * 0.86], [0.4, 0.2, 0.34], 0.03));
      for (const x of [0.52, 0.76]) b.box('dk2', [x, 0.82, s * 1.155], [0.14, 0.22, 0.014], 5e-3);
      (b.lathe(
        'cinza',
        [
          [0, 0.03],
          [0.06, 0.028],
          [0.085, 0.01],
          [0.088, 0],
        ],
        [0.43, 0.92, s * 1.1],
        [0.35, 0, s],
        18,
      ),
        tanque(b, 'tanqueC', -0.8, 0.36, 0.76, s * 0.9, 0.6, 0.58, { r: 0.13 }));
      for (const x of [-0.56, 0.1]) {
        const z = d2 => s * (0.9 + d2);
        cano(
          b,
          'aro',
          [
            [x, 0.76 + 0.315, z(-0.2)],
            [x, 0.76 + 0.315 + 8e-3, z(0.305 - 0.1)],
            [x, 0.76 + 0.315 - 0.06, z(0.305 + 0.01)],
            [x, 0.76, z(0.305 + 0.014)],
            [x, 0.76 - 0.315 + 0.06, z(0.305 + 0.01)],
            [x, 0.76 - 0.315, z(0.305 - 0.1)],
          ],
          0.013,
          6,
          14,
        );
      }
    }),
    tanque(b, 'chassi', -1.36, -0.92, 0.7, 0.78, 0.28, 0.28, { r: 0.14, liso: 1 }),
    cano(
      b,
      'graxa',
      [
        [0.9, 0.52, -0.5],
        [0.55, 0.36, -0.62],
        [0.52, 0.34, -1.02],
      ],
      0.05,
    ),
    interiorP(b, { dx: 1.84, dy: 1.74, w: 1, sx: 1.22, sy: 1.52, cama: 0.7, t: 0.15 }),
    chassi(b, { x0: -3.24, x1: 2.98, FX, RX, R, y: 0.99, zf: 1.02, zr: 0.93, xm: 0.42, a0: 14, a1: 172, mp: 'tanqueC' }));
  const d = rodaAlu(R, !1, !0),
    t = rodaAlu(R, !0, !1),
    RO = [
      [FX, 1.02, d],
      [FX, -1.02, d],
      [RX, 0.93, t],
      [RX, -0.93, t],
    ].map(([x, z, geos]) => ({ x, z, R, geos })),
    G = fin(b, 's113', { R, FX, RX, rodas: RO, tail: V(0.52, 0.34, -1.06), plate: 'ABC-1995', forro: [0.3, 2, 1.5] }),
    U = G.userData,
    fx = {};
  G.traverse(o => {
    /^faixa/.test(o.name) && (o.material = fx[o.name] = o.material.clone());
  });
  let base;
  const pinta = c => {
    const k = coresFaixa(c);
    for (let i = 0; i < 3; i++) fx['faixa' + (i + 1)]?.color.set(k[i]);
  };
  return (
    Object.defineProperty(U, 'setCor', {
      configurable: !0,
      enumerable: !0,
      set(f) {
        base = f;
      },
      get() {
        return c => {
          (base?.(c), pinta(c));
        };
      },
    }),
    G
  );
}
function matF() {
  const m = mats();
  m.amarF ||
    Object.assign(m, {
      amarF: S('#f09a00', 0.1, 0, { emissive: '#c07000', emissiveIntensity: 0.35 }),
      cromoF: S('#dfe3e6', 0.12, 1),
      lamina: S('#dcdfdf', 0.28, 0.35),
      brancoF: S('#e9e8e2', 0.5, 0),
      cinzaF: S('#a4a9aa', 0.6, 0.1),
      madF: S('#6f4d2c', 0.85, 0),
      vermF: S('#a81f1c', 0.38, 0.05),
      faixaP: S('#e6e1d3', 0.7, 0),
    });
}
function rodaF(R, dupla) {
  const w = novo(),
    h = 0.14,
    r = R - 0.235,
    off = dupla ? 0.168 : 0,
    f = off + h * 0.74,
    L = (m, p, s = 26) => w.lathe(m, p, null, null, s);
  for (const z of dupla ? [off, -off] : [0]) {
    const k = [
      [r - 4e-3, -h * 0.66],
      [r + 0.012, -h * 0.86],
      [r + 0.06, -h],
      [r + 0.13, -h * 1.05],
      [R - 0.05, -h * 0.98],
      [R - 0.016, -h * 0.88],
      null,
      [R - 0.016, -h * 0.88],
      [R - 1e-3, -h * 0.8],
      [R, -h * 0.4],
      [R - 0.012, -h * 0.36],
      [R, -h * 0.3],
      [R, h * 0.3],
      [R - 0.012, h * 0.36],
      [R, h * 0.4],
      [R - 1e-3, h * 0.8],
      [R - 0.016, h * 0.88],
      null,
      [R - 0.016, h * 0.88],
      [R - 0.05, h * 0.98],
      [r + 0.13, h * 1.05],
      [r + 0.06, h],
      [r + 0.012, h * 0.86],
      [r - 4e-3, h * 0.66],
    ].map(q => q && [q[0], q[1] + z]);
    ((k.keep = 1), L('tire', k.reverse()));
  }
  (L(
    'faixaP',
    [
      [r + 0.062, off + h * 1.012],
      [r + 0.04, off + h * 0.955],
      [r + 0.014, off + h * 0.885],
    ].reverse(),
    28,
  ),
    L(
      'vermF',
      [
        [r + 0.016, f + 0.012],
        [r + 0.01, f + 0.02],
        [r - 4e-3, f + 0.018],
        [r - 0.016, f + 2e-3],
        [r - 0.04, f - 0.022],
        [r - 0.055, f - 0.03],
      ],
      26,
    ));
  {
    const k = [
      [r - 0.018, -off - h * 0.7],
      [r - 0.02, f - 0.05],
    ];
    ((k.keep = 1), L('dark', k, 22));
  }
  (L(
    'drum',
    [
      [0.205, -off - h * 0.5],
      [0.205, f - 0.1],
      [0, f - 0.09],
    ],
    18,
  ),
    L(
      'cromoF',
      [
        [0, f + 0.085],
        [0.03, f + 0.083],
        [0.042, f + 0.072],
        [0.048, f + 0.052],
        [0.075, f + 0.046],
        [0.11, f + 0.036],
        [0.145, f + 0.022],
        [0.175, f + 6e-3],
        [r - 0.066, f - 4e-3],
        [r - 0.05, f - 0.012],
        [r - 0.046, f - 0.034],
      ],
      26,
    ));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 2 * PI,
      g = new THREE.CircleGeometry(1, 8);
    (g.scale(7e-3, 0.015, 1), g.rotateY(0.45), g.translate(0.186, 0, f + 45e-4), g.rotateZ(a), w.geo('dark', g));
  }
  for (const k of ['drum', 'dark']) (w.bk.tire.p.push(...w.bk[k].p), w.bk.tire.n.push(...w.bk[k].n), delete w.bk[k]);
  return Object.entries(w.bk).map(([k, v]) => [k, toGeo(v)]);
}
function chassiF(b, o) {
  const y = o.y,
    L = o.x1 - o.x0,
    xm = (o.x0 + o.x1) / 2,
    H = 0.24;
  b.both(s => {
    b.box('chassi', [xm, y - H / 2, s * 0.4], [L, H, 0.01], 3e-3);
    for (const k of [0, 1]) b.box('chassi', [xm, y - k * H + (k ? 5e-3 : -5e-3), s * 0.435], [L, 0.012, 0.08], 3e-3);
    const mola = (X, lm, n, ya, sg = 1) => {
      for (let i = 0; i < n; i++) {
        const l = lm * (1 - (i / n) * 0.75),
          g = new THREE.BoxGeometry(l, 0.013, 0.08, 6, 1, 1),
          P = g.attributes.position;
        for (let k = 0; k < P.count; k++) P.setY(k, P.getY(k) + sg * (0.13 * (P.getX(k) / (lm / 2)) ** 2 - i * 0.015));
        (g.computeVertexNormals(), g.translate(X, ya + 0.03, s * 0.47), b.geo('chassi', g));
      }
    };
    (mola(o.FX, 1.35, 6, o.R + 0.09),
      mola((o.RX + o.R2) / 2, o.RX - o.R2, 7, o.R + 0.17, -1),
      b.box('chassi', [(o.RX + o.R2) / 2, o.R + 0.2, s * 0.47], [0.16, 0.26, 0.12], 0.02));
    for (const q of [-1, 1]) b.box('chassi', [o.FX + q * 0.675, o.R + 0.28, s * 0.47], [0.07, 0.16, 0.09], 6e-3);
    for (const X of [o.RX, o.R2])
      b.lathe(
        'chassi',
        [
          [0.075, 0],
          [0.085, 0.02],
          [0.085, 0.1],
          [0.07, 0.13],
          [0, 0.14],
        ],
        [X + 0.2, o.R + 0.03, s * 0.36],
        [1, 0.2, 0],
        12,
      );
    b.box('chassi', [o.FX, o.R, s * (o.zf - 0.16)], [0.12, 0.2, 0.1], 0.03);
  });
  for (const x of [o.x0 + 0.03, o.R2 - 0.5, (o.RX + o.R2) / 2, o.RX + 0.55, 0.4, 1.7, o.x1 - 0.04])
    b.box('chassi', [x, y - H / 2, 0], [0.1, 0.18, 0.8], 0.012);
  for (const X of [o.RX, o.R2]) tubo(b, 'chassi', [X, o.R, -o.zr], [X, o.R, o.zr], 0.075, 12);
  (b.lathe(
    'chassi',
    [
      [0, 0.2],
      [0.12, 0.19],
      [0.2, 0.13],
      [0.225, 0],
      [0.2, -0.12],
      [0.1, -0.18],
      [0, -0.19],
    ],
    [o.RX, o.R + 0.01, 0],
    [1, 0, 0],
    18,
  ),
    tubo(b, 'graxa', [o.RX + 0.2, o.R + 0.04, 0], [o.FX - 1, y - 0.2, 0], 0.05, 10),
    tubo(b, 'chassi', [o.FX, o.R - 0.03, -o.zf + 0.15], [o.FX, o.R - 0.03, o.zf - 0.15], 0.055, 10));
}
function carroceria(b, x0, x1) {
  const L = x1 - x0,
    xm = (x0 + x1) / 2,
    T = (m, p, s) => b.geo(m, new THREE.BoxGeometry(...s), p);
  T('madF', [xm, 1.3 - 0.02, 0], [L - 0.02, 0.04, 2 * 1.235 - 0.06]);
  for (let i = 1; i < 12; i++) T('dk2', [xm, 1.3 + 1e-3, lerp(-1.235, 1.235, i / 12)], [L - 0.06, 3e-3, 8e-3]);
  b.both(s => {
    T('cinzaF', [xm, 1.075, s * 0.435], [L - 0.05, 0.15, 0.09]);
  });
  for (let i = 0; i <= 11; i++) {
    const x = lerp(x0 + 0.06, x1 - 0.06, i / 11);
    T('brancoF', [x, 1.215, 0], [0.06, 0.13, 2 * 1.235 - 0.02]);
  }
  b.both(s => {
    for (const [y, h] of [
      [1.375, 0.16],
      [1.525, 0.1],
      [1.66, 0.1],
      [1.785, 0.075],
    ])
      T('paint2t', [xm, y, s * 1.235], [L, h, 0.028]);
    (T('brancoF', [xm, 1.722, s * (1.235 + 0.02)], [L, 0.04, 0.016]),
      T('vermF', [xm, 1.722, s * (1.235 + 0.029)], [L, 0.01, 4e-3]),
      T('vermF', [xm, 1.588, s * (1.235 + 0.026)], [L + 0.02, 0.042, 0.03]),
      T('brancoF', [xm, 1.588, s * (1.235 + 0.042)], [L + 0.02, 7e-3, 4e-3]),
      T('paint2t', [xm, 1.832, s * 1.235], [L + 0.01, 0.022, 0.05]));
    for (let i = 0; i <= 11; i++) {
      const x = lerp(x0 + 0.02, x1 - 0.02, i / 11);
      if (
        (T('paint2t', [x, 1.565, s * (1.235 + 0.017)], [0.036, 0.54, 0.03]),
        T('chassi', [x, 1.722, s * (1.235 + 0.036)], [0.02, 0.03, 0.01]),
        i < 11)
      ) {
        const c = x + (L - 0.04) / 11 / 2,
          z = s * (1.235 + 0.016);
        T('brancoF', [c, 1.505, z], [0.36, 0.055, 4e-3]);
        for (const q of [-0.11, 0, 0.11]) b.geo('vermF', new THREE.CircleGeometry(0.02, 8), [c + q, 1.505, z + s * 35e-4], [0, 0, s]);
        (T('brancoF', [c, 1.405, z], [0.4, 8e-3, 4e-3]),
          T('vermF', [c, 1.36, z], [0.085, 0.042, 4e-3]),
          T('brancoF', [c - 0.13, 1.36, z], [0.06, 0.01, 4e-3]),
          T('brancoF', [c + 0.13, 1.36, z], [0.06, 0.01, 4e-3]));
      }
    }
    (T('brancoF', [xm - 0.9, 1.215, s * (1.235 + 4e-3)], [2.75, 0.07, 0.014]),
      T('vermF', [xm - 0.9, 1.215, s * (1.235 + 0.0125)], [2.55, 0.01, 4e-3]));
  });
  for (const [y, h] of [
    [1.375, 0.16],
    [1.525, 0.1],
    [1.66, 0.1],
    [1.785, 0.075],
  ])
    T('paint2t', [x0, y, 0], [0.028, h, 2 * 1.235]);
  (T('vermF', [x0 - 0.022, 1.588, 0], [0.026, 0.042, 2 * 1.235 + 0.05]),
    T('brancoF', [x0 - 0.018, 1.722, 0], [0.014, 0.04, 2 * 1.235]),
    T('paint2t', [x0, 1.832, 0], [0.05, 0.022, 2 * 1.235 + 0.03]));
  for (let i = 0; i <= 5; i++) {
    const z = lerp(-1.215, 1.215, i / 5);
    (T('paint2t', [x0 - 0.018, 1.565, z], [0.03, 0.54, 0.036]),
      i < 5 &&
        (T('brancoF', [x0 - 0.0165, 1.505, z + 0.245], [4e-3, 0.055, 0.32]),
        T('vermF', [x0 - 0.0165, 1.36, z + 0.245], [4e-3, 0.042, 0.085])));
  }
  for (const z of [-1.235 + 0.02, -0.62, 0, 0.62, 1.235 - 0.02]) T('paint2t', [x1, 2.03, z], [0.05, 1.5, 0.055]);
  for (let i = 0; i < 13; i++) T('paint2t', [x1 + 0.012, 1.4 + i * 0.108, 0], [0.03, 0.058, 2 * 1.235]);
  (T('paint2t', [x1, 2.79, 0], [0.07, 0.045, 2 * 1.235 + 0.05]),
    b.both(s => {
      (tubo(b, 'chassi', [x1 - 0.02, 2.7, s * 1.1], [x1 - 0.95, 1.84, s * 1.2], 7e-3, 5),
        b.box('chassi', [x1 - 0.72, 2.05, s * 1.177], [0.03, 0.12, 0.03], 8e-3));
    }));
}
function fnm() {
  (matP(), matF());
  const b = novo(),
    R = 0.53,
    FX = 2.75,
    RX = -1.65,
    R2 = -2.9,
    x0 = -4.3,
    w = 1.125,
    D = 4.15;
  (cabine(b, {
    R,
    y0: 0.86,
    y1: 2.78,
    ro: 0.17,
    rx: 0.24,
    crown: 0.085,
    n: 12,
    xf: [
      [0.86, D - 0.035],
      [1.4, D],
      [1.85, D - 0.015],
      [2.02, D - 0.06],
      [2.12, D - 0.1],
      [2.55, D - 0.24],
    ],
    xr: [
      [0.86, 2.1],
      [2, 2.1],
      [2.55, 2.14],
    ],
    w: [
      [0.86, w - 0.015],
      [1.3, w],
      [1.85, w - 8e-3],
      [2.02, w - 0.045],
      [2.12, w - 0.072],
      [2.55, w - 0.155],
    ],
    rf: [
      [0.86, 0.34],
      [1.9, 0.36],
      [2.1, 0.32],
      [2.55, 0.3],
    ],
    rr: 0.16,
    bow: 0.15,
  }),
    paralama(
      b,
      [[1.985, 0.6], [2, 0.74], ...arco(FX, 0.66, 0.745, 0.715, 168, 14, 13), [3.5, 0.72]],
      [
        [1, 0],
        [1.13, 0],
        [1.175, 6e-3],
        [1.21, 0.024],
        [1.232, 0.055],
        [1.24, 0.1],
      ],
      [FX, 0.5],
    ),
    b.normals(34),
    arch(b, FX, 0.665, { y: R, y0: 0.8, lip: 0.012, zone: ['side'] }),
    b.strip(
      'gap',
      'x',
      1,
      [
        [-0.56, 0.87],
        [-0.545, 1.4],
        [-0.5, 1.85],
        [-0.45, 2.005],
        [0.45, 2.005],
        [0.5, 1.85],
        [0.545, 1.4],
        [0.56, 0.87],
      ],
      0.01,
      0,
      { step: 0.06 },
    ));
  const gd = rpoly(
    [
      [-0.265, 1.79],
      [0.265, 1.79],
      [0.35, 1.715],
      [0.318, 1.035],
      [-0.318, 1.035],
      [-0.35, 1.715],
    ],
    0.025,
    3,
  );
  b.cut('x', 1, gd, 'dark', { nmin: 0.3 });
  for (let i = 0; i < 5; i++) {
    const y = 1.68 - i * 0.142,
      l = 0.372 - i * 9e-3,
      P = [];
    for (let k = 0; k <= 10; k++) {
      const z = lerp(-l, l, k / 10),
        h = b.at('x', 1, z, y);
      P.push({ p: [h.p[0] - 0.012 * Math.pow(abs(z / l), 6), y, z], n: h.n });
    }
    b.sweep('paint2t', P, [
      [-0.045, -6e-3],
      [-0.036, 0.02],
      [-0.012, 0.036],
      [0.014, 0.036],
      [0.034, 0.022],
      [0.043, -6e-3],
    ]);
  }
  (b.strip(
    'paint2t',
    'x',
    1,
    [
      [-0.35, 1.715],
      [-0.265, 1.8],
      [0.265, 1.8],
      [0.35, 1.715],
    ],
    0.034,
    0.016,
    { step: 0.05 },
  ),
    b.strip(
      'paint2t',
      'x',
      1,
      [
        [-0.325, 1.02],
        [0.325, 1.02],
      ],
      0.036,
      0.016,
      { step: 0.06 },
    ));
  for (const [c, z, y] of [
    ['F', 0.195, 1.3],
    ['N', 0, 1.43],
    ['M', -0.2, 1.56],
  ])
    letras(b, 'lamina', c, { ax: 'x', sg: 1, c: z, y, h: 0.265, w: c === 'M' ? 0.135 : 0.12, gap: 0, t: 0.034, d: 0.012, e: 0.04 });
  {
    const h = b.at('x', 1, 0, 1.905);
    (b.lathe(
      'paint2t',
      [
        [0, 0.014],
        [0.07, 0.012],
        [0.088, 0],
      ],
      h.p,
      h.n,
      20,
    ),
      b.lathe(
        'cromoF',
        [
          [0, 0.024],
          [0.036, 0.024],
          [0.044, 0.018],
          [0.046, 8e-3],
        ],
        h.p,
        h.n,
        20,
      ),
      b.lathe(
        'vermF',
        [
          [0, 0.0265],
          [0.035, 0.0255],
        ],
        h.p,
        h.n,
        18,
      ),
      b.strip(
        'chrome',
        'x',
        1,
        [
          [0, 1.885],
          [0, 1.925],
        ],
        7e-3,
        0.029,
        { step: 0.02 },
      ));
  }
  (b.both(s => {
    for (const [z, y] of [
      [0.44, 1.6],
      [0.455, 1.22],
      [0.4, 1.96],
    ]) {
      const h = b.at('x', 1, s * z, y);
      b.lathe(
        'cromoF',
        [
          [0, 0.012],
          [0.01, 0.01],
          [0.015, 0],
        ],
        h.p,
        h.n,
        10,
      );
    }
    (b.strip(
      'gap',
      'x',
      1,
      rpoly(
        [
          [s * 0.66, 1.665],
          [s * 0.9, 1.665],
          [s * 0.9, 1.765],
          [s * 0.66, 1.765],
        ],
        0.012,
      ),
      6e-3,
      0,
      { closed: !0, step: 0.06 },
    ),
      b.cut(
        'x',
        1,
        rpoly(
          [
            [s * 0.425, 0.86],
            [s * 0.535, 0.86],
            [s * 0.535, 1],
            [s * 0.425, 1],
          ],
          0.03,
        ),
        'dark',
        { nmin: 0.3 },
      ));
  }),
    b.both(s => {
      farol(b, s, 0.8, 1.07, 0.098, { rim: 0.022, v: 0.16, d: 0.045 });
      const h = b.at('x', 1, s * 0.8, 1.07),
        D1 = [1, 0, s * 0.16],
        p = [h.p[0] + 0.048, 1.07, s * 0.8];
      b.lathe(
        'amarF',
        [
          [0, 0.024],
          [0.04, 0.0215],
          [0.074, 0.013],
          [0.097, -3e-3],
        ],
        p,
        D1,
        26,
      );
      const q = b.at('x', 1, s * 0.625, 1.065);
      (b.lathe(
        'paint2t',
        [
          [0.058, -0.03],
          [0.056, 0.012],
          [0.046, 0.018],
        ],
        q.p,
        q.n,
        18,
      ),
        b.lathe(
          'cromoF',
          [
            [0.046, 0.012],
            [0.045, 0.024],
            [0.038, 0.026],
          ],
          q.p,
          q.n,
          18,
        ),
        b.lathe(
          'amber',
          [
            [0, 0.042],
            [0.022, 0.038],
            [0.038, 0.024],
          ],
          q.p,
          q.n,
          16,
        ));
    }),
    b.both(s =>
      windowX(
        b,
        1,
        [
          [s * 0.038, 2.085],
          [s * 0.885, 2.095],
          [s * 0.825, 2.525],
          [s * 0.038, 2.545],
        ],
        { r: 0.1, rub: 0.03 },
      ),
    ));
  for (const [a, c] of [
    [2.475, 2.6],
    [2.05, 2.122],
  ])
    b.cut(
      'x',
      1,
      [
        [-1, a],
        [1, a],
        [1, c],
        [-1, c],
      ],
      'brancoF',
      { from: 'glass', zone: ['side'], nmin: 0.2 },
    );
  (b.both(s => {
    wiper(b, 1, s * 0.5, 2.035, s * 0.15, 2.27);
    const h = b.at('x', 1, s * 0.5, 2.6);
    h &&
      b.lathe(
        'blk',
        [
          [0, 0.02],
          [0.014, 0.016],
          [0.016, 0],
        ],
        h.p,
        h.n,
        8,
      );
  }),
    gap(
      b,
      rpoly(
        [
          [2.36, 1.4],
          [2.9, 1.415],
          [3.34, 1.2],
          [3.42, 1.06],
          [3.58, 1.06],
          [3.585, 2.02],
          [3.5, 2.585],
          [2.36, 2.585],
        ],
        0.05,
      ),
      !0,
      0.01,
    ),
    windowS(
      b,
      [
        [2.44, 2.09],
        [3.5, 2.09],
        [3.42, 2.53, 0.07],
        [2.44, 2.53, 0.11],
      ],
      { r: 0.05, rub: 0.02 },
    ),
    b.both(s =>
      b.strip(
        'blk',
        'z',
        s,
        [
          [3.22, 2.09],
          [3.2, 2.53],
        ],
        0.02,
        8e-3,
      ),
    ),
    b.both(s => {
      const h = b.at('z', s, 3.49, 1.86);
      (b.box('cromoF', [3.42, 1.86, h.p[2] + s * 0.035], [0.15, 0.024, 0.022], 8e-3),
        b.lathe(
          'cromoF',
          [
            [0, 0.03],
            [0.014, 0.028],
            [0.022, 0],
          ],
          h.p,
          h.n,
          12,
        ));
      const g = b.at('z', s, 3.66, 1.8);
      g && tubo(b, 'cromoF', [3.66, 1.66, g.p[2] + s * 0.045], [3.66, 1.98, g.p[2] + s * 0.02], 0.01, 8);
      for (const y of [1.25, 1.52]) {
        const q = b.at('z', s, 2.36, y + 0.2);
        b.box('paint2t', [2.345, y + 0.2, q.p[2] + s * 8e-3], [0.03, 0.07, 0.02], 6e-3);
      }
      (b.strip(
        'alum',
        'z',
        s,
        [
          [2.4, 1.43],
          [2.36, 1.55],
        ],
        0.05,
        4e-3,
      ),
        b.strip(
          'alum',
          'z',
          s,
          [
            [3.41, 1.13],
            [3.37, 1.27],
          ],
          0.06,
          4e-3,
        ),
        b.box('blk', [2.22, 1.46, h.p[2] + s * 0.01], [0.075, 0.075, 0.012], 4e-3),
        b.lathe(
          'red',
          [
            [0, 0.045],
            [0.022, 0.04],
            [0.036, 0.02],
            [0.038, 0],
          ],
          [2.16, 2.5, s * (w - 0.15)],
          [0, 0.1, s],
          14,
        ),
        b.lathe(
          'cromoF',
          [
            [0.044, 0],
            [0.044, 0.01],
            [0.038, 0.014],
          ],
          [2.16, 2.5, s * (w - 0.15)],
          [0, 0.1, s],
          14,
        ));
    }),
    windowX(
      b,
      -1,
      [
        [-0.55, 2.12],
        [0.55, 2.12],
        [0.52, 2.46],
        [-0.52, 2.46],
      ],
      { r: 0.08, rub: 0.022 },
    ),
    b.both(s => {
      const c = [3.6, 2.28, s * 1.29];
      (tubo(b, 'cromoF', [3.52, 2.56, s * 0.955], [3.6, 2.52, s * 1.27], 9e-3, 8),
        tubo(b, 'cromoF', [3.6, 2.52, s * 1.27], [3.6, 2.4, s * 1.29], 9e-3, 8),
        tubo(b, 'cromoF', [3.58, 2.04, s * 1.07], [3.6, 2.12, s * 1.28], 9e-3, 8),
        b.box('cromoF', c, [0.05, 0.34, 0.2], 0.018),
        b.box('mir', [c[0] - 0.0265, c[1], c[2]], [4e-3, 0.3, 0.17], 1e-3));
    }),
    b.both(s => {
      const z = s * 0.62,
        y0 = b.at('y', 1, 3.45, z).p[1];
      (b.lathe(
        'cromoF',
        [
          [0, 0],
          [0.04, 6e-3],
          [0.046, 0.03],
          [0.03, 0.055],
          [0.013, 0.07],
          [0.013, 0.26],
          [0.026, 0.36],
          [0.072, 0.43],
        ],
        [3.36, y0 + 0.12, z],
        [1, 0.1, s * 0.05],
        14,
      ),
        b.lathe(
          'dark',
          [
            [0.07, 0],
            [0, -0.1],
          ],
          [3.787, y0 + 0.163, z + s * 0.021],
          [1, 0.1, s * 0.05],
          14,
        ));
      for (const [x, m] of [
        [3.66, 0.15],
        [3.4, 0.12],
      ]) {
        const q = b.at('y', 1, x, z).p[1];
        tubo(b, 'blk', [x, q - 0.01, z], [x, y0 + m, z + s * 6e-3], 0.012, 7);
      }
      const h = b.at('y', 1, 3.66, s * 0.8);
      (b.lathe(
        'cromoF',
        [
          [0.034, -0.01],
          [0.034, 0.012],
          [0.028, 0.016],
        ],
        h.p,
        h.n,
        14,
      ),
        b.lathe(
          'amber',
          [
            [0, 0.055],
            [0.018, 0.05],
            [0.028, 0.03],
            [0.029, 0.012],
          ],
          h.p,
          h.n,
          14,
        ));
    }),
    tubo(b, 'blk', [3.74, 1.1, 1.105], [3.68, 3.1, 1.1], 4e-3, 5));
  const X = z => 4.3 - 0.12 * (z / 1.22) ** 2;
  (bumper(b, 'lamina', 1, {
    x: 4.3,
    w: 1.22,
    r: 0.1,
    ret: 0.1,
    bow: 0.1,
    y: 0.785,
    prof: [
      [-0.05, -0.055],
      [0, -0.052],
      [0.018, -0.03],
      [0.022, 0],
      [0.012, 0.03],
      [-0.03, 0.044],
      [-0.09, 0.046],
    ],
  }),
    b.box('blk', [4.08, 0.815, 0], [0.26, 0.07, 2.1], 0.01),
    b.box('chassi', [4.02, 0.62, 0], [0.1, 0.24, 1.7], 0.02));
  const curva = (m, a, c, y, r, d2 = 0) =>
    cano(
      b,
      m,
      Array.from({ length: 5 }, (_, i) => {
        const z = lerp(a, c, i / 4);
        return [X(z) + d2, y, z];
      }),
      r,
      7,
      8,
    );
  (b.both(s => {
    for (const y of [0.69, 0.63, 0.57]) curva('cromoF', s * 0.415, s * 1.2, y, 0.012, -0.02);
    for (const z of [0.43, 0.62, 0.84, 1.06, 1.19]) tubo(b, 'cromoF', [X(z) - 0.02, 0.555, s * z], [X(z) - 0.03, 0.75, s * z], 0.01, 7);
    const m = [X(0.32) + 5e-3, 0.625, s * 0.32];
    (b.lathe(
      'cromoF',
      [
        [0, -0.085],
        [0.05, -0.075],
        [0.085, -0.03],
        [0.092, 0],
        [0.086, 0.01],
      ],
      m,
      [1, 0, 0],
      20,
    ),
      b.lathe(
        'brancoF',
        [
          [0, 0.024],
          [0.045, 0.021],
          [0.086, 8e-3],
        ],
        m,
        [1, 0, 0],
        20,
      ),
      curva('cromoF', s * 0.52, s * 1.12, 0.925, 0.014, -0.045));
    for (const z of [0.56, 0.82, 1.08]) tubo(b, 'cromoF', [X(z) - 0.045, 0.925, s * z], [X(z) - 0.05, 0.82, s * z], 0.011, 7);
    const e = b.at('x', 1, s * 0.52, 0.925);
    b.lathe(
      'cromoF',
      [
        [0, 0.026],
        [0.018, 0.018],
        [0.026, 0],
        [0.018, -0.018],
        [0, -0.026],
      ].reverse(),
      [X(0.52) - 0.045, 0.925, s * 0.52],
      [0, 0, 1],
      10,
    );
    const h = [4.1, 0, s * 1.165];
    tubo(b, 'cromoF', [h[0], 0.78, h[2]], [h[0], 1.7, h[2]], 0.012, 8);
    for (const y of [0.95, 1.16, 1.36, 1.54])
      b.lathe(
        'cromoF',
        [
          [0.013, -0.015],
          [0.021, -6e-3],
          [0.021, 6e-3],
          [0.013, 0.015],
        ],
        [h[0], y, h[2]],
        [0, 1, 0],
        10,
      );
    (b.lathe(
      'cromoF',
      [
        [0, -0.035],
        [0.034, -0.026],
        [0.052, 0],
        [0.048, 0.018],
        [0.04, 0.02],
      ],
      [h[0], 1.735, h[2]],
      [1, 0, 0],
      18,
    ),
      b.lathe(
        'brancoF',
        [
          [0, 0.026],
          [0.04, 0.019],
        ],
        [h[0], 1.735, h[2]],
        [1, 0, 0],
        16,
      ));
  }),
    curva('cromoF', -0.45, 0.45, 0.925, 0.014, -0.045));
  for (const z of [-0.36, 0.36]) tubo(b, 'cromoF', [X(z) - 0.045, 0.925, z], [X(z) - 0.05, 0.82, z], 0.011, 7);
  (b.box('blk', [X(0) - 6e-3, 0.635, 0], [0.014, 0.145, 0.415], 4e-3),
    b.dec.push({ k: 'plate', x: X(0) + 2e-3, y: 0.635, z: 0, w: 0.4, h: 0.13, sg: 1 }),
    cano(
      b,
      'cromoF',
      [
        [X(0.2), 0.735, -0.225],
        [X(0.2), 0.56, -0.222],
        [X(0.1) + 4e-3, 0.535, -0.17],
        [X(0) + 4e-3, 0.533, 0],
        [X(0.1) + 4e-3, 0.535, 0.17],
        [X(0.2), 0.56, 0.222],
        [X(0.2), 0.735, 0.225],
      ],
      9e-3,
      6,
      20,
    ),
    b.both(s => {
      const P = [
        [1.985, 0.92],
        [1.965, 0.66],
        [1.93, 0.46],
        [1.885, 0.27],
      ];
      for (let i = 0; i < 3; i++) {
        const q = (k, z) => ({ p: [P[k][0], P[k][1], s * z], n: [1, 0, 0] });
        b.quad('borr', q(i, 0.72), q(i + 1, 0.72), q(i + 1, 1.235), q(i, 1.235));
      }
      (cano(
        b,
        'brancoF',
        P.map(p => [p[0], p[1], s * 1.238]),
        6e-3,
        5,
        8,
      ),
        b.box('alum', [3.6, 0.72, s * 1.12], [0.3, 0.022, 0.2], 5e-3));
    }),
    b.both(s => {
      {
        const k = [
          [0, 0],
          [0.2, 6e-3],
          [0.275, 0.03],
          [0.3, 0.07],
          [0.3, 1.23],
          [0.275, 1.27],
          [0.2, 1.294],
          [0, 1.3],
        ];
        ((k.keep = 1), b.lathe('cromoF', k.reverse(), [0.28, 0.8, s * 0.9], [1, 0, 0], 32));
        for (const x of [0.6, 1.3]) b.box('chassi', [x, 0.8, s * 0.52], [0.06, 0.46, 0.2], 0.01);
      }
      for (const x of [0.6, 0.84])
        b.lathe(
          'blk',
          [
            [0.302, 0],
            [0.307, 4e-3],
            [0.307, 0.036],
            [0.302, 0.04],
          ],
          [x, 0.8, s * 0.9],
          [1, 0, 0],
          26,
        );
      (tubo(b, 'chassi', [0.95, 1.08, s * 0.95], [0.95, 1.24, s * 0.95], 0.02, 8),
        b.box('cinzaF', [-0.55, 0.985, s * 0.98], [0.72, 0.43, 0.44], 0.02),
        b.box('brancoF', [-0.62, 0.985, s * 1.206], [0.36, 0.39, 0.014], 4e-3));
      for (const q of [-1, 1])
        b.geo(
          'vermF',
          new THREE.CircleGeometry(1, 14).scale(0.028, 0.08, 1).rotateZ(q * 0.3),
          [-0.62 + q * 0.085, 1.02, s * 1.2145],
          [0, 0, s],
        );
      (b.box('chassi', [-0.62, 0.83, s * 1.216], [0.26, 0.012, 0.01], 3e-3),
        b.box('cinzaF', [-0.52, 0.655, s * 0.86], [0.86, 0.2, 0.03], 8e-3),
        b.box('cinzaF', [-3.56, 1.02, s * 0.95], [0.03, 0.36, 0.6], 6e-3),
        b.box('borr', [-3.58, 0.6, s * 0.95], [0.014, 0.56, 0.62], 3e-3));
    }));
  const xt = x0 + 0.06;
  (b.box('chassi', [xt - 0.02, 0.9, 0], [0.06, 0.16, 2], 0.012),
    b.both(s => {
      for (const [z, m, r] of [
        [0.7, 'red', 0.062],
        [0.88, 'amber', 0.05],
      ])
        (b.lathe(
          'cromoF',
          [
            [r + 0.012, 0],
            [r + 0.012, 0.02],
            [r, 0.028],
          ],
          [xt - 0.05, 0.9, s * z],
          [-1, 0, 0],
          20,
        ),
          b.lathe(
            m,
            [
              [0, 0.045],
              [r * 0.6, 0.04],
              [r, 0.024],
            ],
            [xt - 0.05, 0.9, s * z],
            [-1, 0, 0],
            18,
          ));
      tubo(b, 'chassi', [xt, 0.9, s * 0.4], [xt, 1.1, s * 0.4], 0.03, 8);
    }),
    b.dec.push({ k: 'plate', x: xt - 0.06, y: 0.9, z: 0, w: 0.4, h: 0.13, sg: -1 }),
    cano(
      b,
      'cromoF',
      [
        [-3.45, 0.74, 0.8],
        [-3.8, 0.74, 0.92],
        [-4, 0.72, 0.98],
        [-4.12, 0.64, 1.02],
      ],
      0.038,
      12,
      14,
    ),
    tubo(b, 'chassi', [-3.7, 0.8, 0.9], [-3.7, 1, 0.5], 0.012, 6),
    interiorP(b, { dx: 3.66, dy: 1.86, w: 0.84, sx: 2.78, sy: 1.58, t: 0.35 }),
    b.box('dark', [2.95, 1.32, 0], [1.5, 0.03, 1.9], 0.01),
    carroceria(b, x0, 1.93),
    chassiF(b, { x0: x0 + 0.06, x1: 4, FX, RX, R2, R, y: 1, zf: 1, zr: 0.93 }));
  const d = rodaF(R, !1),
    t = rodaF(R, !0),
    G = fin(b, 'fnm', {
      R,
      FX,
      RX,
      rodas: [
        [FX, 1.02, d],
        [FX, -1.02, d],
        [RX, 0.93, t],
        [RX, -0.93, t],
      ].map(([x, z, geos]) => ({ x, z, R, geos })),
      tail: V(-4.14, 0.63, 1.03),
      plate: 'ABC-1968',
      black: 1,
      forro: [2.05, 4.3, 1.62],
    });
  for (const r of G.userData.wheels.slice(2)) {
    const e = new THREE.Group(),
      dx = R2 - RX;
    ((e.name = 'truque'),
      e.add(r.children[0].clone()),
      (e.updateMatrix = function () {
        const a = r.rotation.z;
        (this.position.set(dx * cos(a), -dx * sin(a), 0), THREE.Object3D.prototype.updateMatrix.call(this));
      }),
      r.add(e));
  }
  return G;
}
function k_Kk(t, e) {
  let n = e.y,
    a = e.x1 - e.x0,
    i = (e.x0 + e.x1) / 2,
    r = 0.25;
  t.both(s => {
    t.box('chassi', [i, n - r / 2, s * 0.4], [a, r, 0.01], 0.003);
    for (let d of [0, 1]) t.box('chassi', [i, n - d * r + (d ? 0.005 : -0.005), s * 0.435], [a, 0.012, 0.08], 0.003);
    for (let d = e.x0 + 0.12; d < e.FX - 1; d += 0.3)
      for (let u of [0.06, 0.19])
        t.lathe(
          'steel',
          [
            [0, 0.01],
            [0.008, 0.009],
            [0.01, 0],
          ],
          [d, n - u, s * 0.405],
          [0, 0, s],
          6,
        );
    for (let [d, u, f, m] of [[e.FX, 1.35, 6, e.R + 0.09], ...e.RX.map(h => [h, 1.12, 9, e.R + 0.11])]) {
      for (let h = 0; h < f; h++) {
        let p = u * (1 - (h / f) * 0.72),
          A = new THREE.BoxGeometry(p, 0.014, 0.08, 6, 1, 1),
          g = A.attributes.position;
        for (let b = 0; b < g.count; b++) g.setY(b, g.getY(b) + 0.11 * (g.getX(b) / (u / 2)) ** 2 - h * 0.015);
        (A.computeVertexNormals(), A.translate(d, m + 0.04, s * 0.47), t.geo('chassi', A));
      }
      for (let h of [-1, 1]) t.box('chassi', [d + (h * u) / 2, m + 0.19, s * 0.47], [0.07, 0.18, 0.09], 0.015);
      for (let h of [-0.06, 0.06]) t.box('chassi', [d + h, m, s * 0.47], [0.02, 0.22, 0.1], 0.006);
    }
    for (let d of e.RX)
      t.lathe(
        'chassi',
        [
          [0.075, 0],
          [0.085, 0.02],
          [0.085, 0.1],
          [0.07, 0.13],
          [0, 0.14],
        ],
        [d + 0.2, e.R + 0.03, s * 0.36],
        [1, 0.2, 0],
        14,
      );
    let c = e.RX[1] - e.R - 0.12,
      l = e.RX[0] + e.R + 0.12;
    (t.box('borr', [c, 0.52, s * e.zr], [0.012, 0.62, 0.6], 0.004),
      tubo(t, 'chassi', [c, 0.83, s * 0.43], [c, 0.83, s * (e.zr + 0.28)], 0.016));
  });
  for (let s of [e.x0 + 0.05, e.RX[1], (e.RX[0] + e.RX[1]) / 2, e.RX[0] + 0.7, -1.4, -0.2, 1, e.x1 - 0.04])
    t.box('chassi', [s, n - r / 2, 0], [0.1, 0.18, 0.8], 0.012);
  for (let [s, c] of e.RX.entries())
    (tubo(t, 'chassi', [c, e.R, -e.zr], [c, e.R, e.zr], 0.075, 14),
      s ||
        t.lathe(
          'chassi',
          [
            [0, 0.2],
            [0.12, 0.19],
            [0.2, 0.13],
            [0.225, 0],
            [0.2, -0.12],
            [0.1, -0.18],
            [0, -0.19],
          ],
          [c, e.R + 0.01, 0],
          [1, 0, 0],
          20,
        ));
  (tubo(t, 'graxa', [e.RX[0] + 0.2, e.R + 0.04, 0], [-0.9, n - 0.28, 0], 0.05, 12),
    tubo(t, 'graxa', [-0.9, n - 0.28, 0], [e.FX - 1.3, n - 0.22, 0], 0.05, 12),
    t.box('chassi', [-0.9, n - 0.22, 0], [0.1, 0.16, 0.3], 0.02),
    t.box('chassi', [e.FX, e.R - 0.03, 0], [0.09, 0.1, e.zf * 2 - 0.3], 0.02),
    t.both(s => t.box('chassi', [e.FX, e.R, s * (e.zf - 0.16)], [0.12, 0.2, 0.1], 0.03)));
  let o = e.x0;
  (t.box('chassi', [o - 0.01, n - 0.15, 0], [0.06, 0.2, 1.9], 0.012),
    t.box('blk', [o - 0.02, 0.56, 0], [0.07, 0.11, 2.3], 0.02),
    t.both(s => {
      (t.box('chassi', [o + 0.02, 0.7, s * 0.5], [0.05, 0.28, 0.08], 0.01),
        t.box('blk', [o - 0.05, n - 0.15, s * 0.8], [0.04, 0.16, 0.46], 0.01));
      for (let [c, l, d] of [
        [0.955, 'amber', 0.11],
        [0.81, 'red', 0.15],
        [0.655, 'red', 0.12],
      ])
        t.box(l, [o - 0.072, n - 0.15, s * c], [0.02, 0.12, d], 0.006);
    }),
    t.dec.push({ k: 'plate', x: o - 0.045, y: n - 0.15, z: 0, w: 0.4, h: 0.13, sg: -1 }));
}
let k_Sk = 1;
function k_Jk() {
  (matP(), matT());
  let t = mats();
  if (!t.fx1) {
    let h = p => S(p, 0.4, 0.02, { polygonOffset: !0, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    Object.assign(t, {
      fx1: h('#1f7f73'),
      fx2: h('#c02a68'),
      pala: S('#1b1e21', 0.38, 0.1, { side: 2 }),
      escuro: S('#2a2c2e', 0.7, 0.1),
      tela: S('#3b3e40', 0.6, 0.3),
    });
  }
  let e = novo(),
    n = 0.51,
    a = 2,
    i = [-3.42, -4.68],
    r = -5.75,
    o = k_Sk,
    s = o ? 1.22 : 1.68,
    c = 1.222;
  cabine(e, {
    R: n,
    y0: 1.02,
    y1: 2.8,
    ro: 0.085,
    rx: 0.12,
    crown: 0.04,
    n: 14,
    xf: [
      [1.02, 3.165],
      [1.5, 3.175],
      [1.8, 3.135],
      [2.62, 2.875],
      [2.76, 2.835],
    ],
    xr: [
      [1.02, s],
      [2.76, s + 0.035],
    ],
    w: [
      [1.02, c - 0.012],
      [1.45, c],
      [1.85, c - 0.002],
      [2.76, c - 0.078],
    ],
    rf: [
      [1.02, 0.085],
      [1.8, 0.1],
      [2.76, 0.13],
    ],
    rr: 0.06,
    bow: 0.055,
  });
  {
    let p = [
      [-0.665, -0.02],
      [-0.665, 0.06],
    ];
    for (let b = 0; b <= 20; b++) {
      let _ = PI - (PI * b) / 20;
      p.push([0.665 * cos(_), 0.1 + 0.665 * sin(_)]);
    }
    p.push([0.665, 0.05], [0.665, -0.05], [0.665, -0.12]);
    let A = p.map((b, _) => {
        let x = p[max(0, _ - 1)],
          M = p[min(p.length - 1, _ + 1)],
          y = hypot(M[0] - x[0], M[1] - x[1]);
        return [-(M[1] - x[1]) / y, (M[0] - x[0]) / y];
      }),
      g = [
        [0, 1.195],
        [-0.004, 1.232],
        [0.004, 1.246],
        [0.022, 1.25],
        [0.07, 1.244],
        [0.09, 1.236],
        [0.1, 1.222],
        [0.102, 1.17],
        [0.1, 1.02],
      ];
    e.both(b => {
      folha(
        e,
        p.map((_, x) => g.map(([M, y]) => [a + _[0] + A[x][0] * M, n + _[1] + A[x][1] * M, b * y])),
        'para',
        [a, n, b * 0.9],
      );
      for (let _ = 0; _ < p.length - 1; _++) {
        let x = (M, y) => ({ p: [a + p[M][0], n + p[M][1], b * y], n: [-A[M][0], -A[M][1], 0] });
        (e.quad('dark', x(_, 0.5), x(_ + 1, 0.5), x(_ + 1, 1.2), x(_, 1.2)),
          e.tri3('dark', [a, n + 0.1, b * 0.5], x(_, 0.5).p, x(_ + 1, 0.5).p, [0, 0, b]));
      }
    });
  }
  (e.normals(34),
    e.both(h => {
      let p = Array.from({ length: 26 }, (A, g) => {
        let b = -0.5 + ((PI + 1) * g) / 25;
        return [a + 0.715 * cos(b), n + 0.1 + 0.715 * sin(b)];
      });
      e.cut('z', h, p, null, { zone: ['side'], nmin: 0.1 });
    }),
    windowX(
      e,
      1,
      [
        [-1.075, 1.865],
        [1.075, 1.865],
        [1, 2.645],
        [-1, 2.645],
      ],
      { r: 0.075, rub: 0.032 },
    ),
    e.cut(
      'x',
      1,
      [
        [-1.08, 2.475],
        [-0.6, 2.462],
        [0, 2.458],
        [0.6, 2.462],
        [1.08, 2.475],
        [1.08, 2.7],
        [-1.08, 2.7],
      ],
      'escuro',
      { from: 'glass', zone: ['side'], nmin: 0.15 },
    ),
    gap(
      e,
      rpoly(
        [
          [2.09, 1.29],
          [2.33, 1.29],
          [2.63, 1.075],
          [2.985, 1.075],
          [2.985, 1.84],
          [2.755, 2.665],
          [2.09, 2.665],
        ],
        0.045,
      ),
      !0,
      0.011,
    ),
    windowS(
      e,
      [
        [2.165, 1.895],
        [2.915, 1.895],
        [2.715, 2.575],
        [2.165, 2.575],
      ],
      { r: 0.055, rub: 0.03 },
    ),
    e.both(h =>
      e.strip(
        'pala',
        'z',
        h,
        [
          [2.13, 2.6],
          [2.7, 2.6],
          [2.8, 2.3],
        ],
        0.062,
        0.02,
        { step: 0.06 },
      ),
    ),
    o &&
      e.both(h => {
        let p = rpoly(
          [
            [1.4, 1.93],
            [1.96, 1.93],
            [1.96, 2.55],
            [1.4, 2.55],
          ],
          0.07,
        );
        (e.strip('paint2t', 'z', h, p, 0.03, 0.01, { closed: !0, step: 0.06 }),
          e.strip('gap', 'z', h, grow(p, -0.018), 0.005, 0, { closed: !0, step: 0.06 }));
      }),
    windowX(
      e,
      -1,
      [
        [-0.42, 2.02],
        [0.42, 2.02],
        [0.4, 2.42],
        [-0.4, 2.42],
      ],
      { r: 0.06, rub: 0.018 },
    ),
    e.both(h => {
      let p = e.at('z', h, 2.25, 1.6);
      (e.box('blk', [2.25, 1.6, p.p[2] + h * 0.004], [0.21, 0.062, 0.012], 0.004),
        e.box('blk', [2.26, 1.606, p.p[2] + h * 0.02], [0.16, 0.026, 0.02], 0.006),
        e.lathe(
          'chrome',
          [
            [0, 0.008],
            [0.011, 0.007],
            [0.013, 0],
          ],
          [2.13, 1.6, p.p[2] + h * 0.008],
          [0, 0, h],
          10,
        ));
    }));
  let l = [
    ['fx1', 1.795, 0.02],
    ['fx2', 1.77, 0.009],
    ['fx1', 1.744, 0.02],
    ['fx1', 1.708, 0.02],
    ['fx2', 1.684, 0.009],
  ];
  (e.both(h => {
    for (let [p, A, g] of l) {
      let b = {};
      for (let M in e.cf) b[M] = e.cf[M](A);
      let _ = planta(b);
      _ = _.filter((M, y) => y > 10 && M[1] > 0.47);
      {
        let M = _[0],
          y = [];
        for (let v = 0; v < 24; v++) y.push([lerp(s + 0.3, 2.96, v / 23), c - 0.001]);
        _ = [...y, ..._.filter(v => v[0] > 2.985)];
      }
      let x = _.map((M, y) => {
        let v = _[max(0, y - 1)],
          T = _[min(_.length - 1, y + 1)],
          S_2 = hypot(T[0] - v[0], T[1] - v[1]) || 1,
          E = [-(T[1] - v[1]) / S_2, (T[0] - v[0]) / S_2],
          R = E[0] * 0.3 + E[1] < 0 && E[0] < 0 ? -1 : 1,
          j = 0.0022;
        return { p: [M[0] + E[0] * R * j, A, h * (M[1] + E[1] * R * j)], n: [E[0] * R, 0, h * E[1] * R] };
      });
      e.sweep(
        p,
        x,
        [
          [-g / 2, 0.0012],
          [g / 2, 0.0012],
        ],
        !1,
        !0,
      );
    }
    e.strip(
      'fx2',
      'z',
      h,
      [
        [s + 0.07, 1.535],
        [2.95, 1.535],
      ],
      0.018,
      0,
      { step: 0.1 },
    );
    for (let p = 0; p < 5; p++)
      e.strip(
        'fx2',
        'z',
        h,
        [
          [s + 0.07, 1.93 - p * 0.024],
          [s + 0.16 + p * 0.012, 1.835 - p * 0.024],
          [s + 0.3, 1.7],
        ],
        0.026,
        0,
        { step: 0.03 },
      );
  }),
    e.strip(
      'gap',
      'x',
      1,
      [
        [-1.075, 1.815],
        [1.075, 1.815],
      ],
      0.009,
      0,
      { step: 0.05 },
    ),
    e.strip(
      'gap',
      'x',
      1,
      [
        [-1.075, 1.522],
        [1.075, 1.522],
      ],
      0.01,
      0,
      { step: 0.05 },
    ),
    e.both(h => {
      e.strip(
        'gap',
        'x',
        1,
        [
          [h * 1.075, 1.03],
          [h * 1.075, 1.815],
        ],
        0.009,
        0,
        { step: 0.04 },
      );
    }),
    e.cut(
      'x',
      1,
      rpoly(
        [
          [-1.06, 1.035],
          [1.06, 1.035],
          [1.06, 1.512],
          [-1.06, 1.512],
        ],
        0.012,
        2,
      ),
      'escuro',
      { zone: ['side'], nmin: 0.3 },
    ),
    e.cut(
      'x',
      1,
      [
        [-0.37, 1.04],
        [0.37, 1.04],
        [0.37, 1.508],
        [-0.37, 1.508],
      ],
      'dark',
      { zone: ['side'], nmin: 0.3, from: 'escuro' },
    ));
  for (let h = 0; h <= 37; h++) {
    let p = lerp(-0.365, 0.365, h / 37),
      A = e.at('x', 1, p, 1.3);
    e.box('tela', [A.p[0] + 0.002, 1.274, p], [0.004, 0.47, 0.0045], 0.001);
  }
  for (let h = 0; h <= 23; h++)
    e.box('tela', [e.at('x', 1, 0, 1.04 + h * 0.0202).p[0] - 0.001, 1.04 + h * 0.0202, 0], [0.004, 0.0045, 0.735], 0.001);
  e.both(h => {
    for (let p = 0; p < 13; p++) {
      let A = h * (0.62 + p * 0.033),
        g = e.at('x', 1, A, 1.478);
      e.box('dark', [g.p[0] + 0.001, 1.48, A], [0.006, 0.045, 0.014], 0.001);
    }
  });
  for (let h = 0; h < 5; h++) {
    let p = 1.437 - h * 0.0905;
    (e.strip(
      'paint2t',
      'x',
      1,
      [
        [-1.062, p],
        [1.062, p],
      ],
      0.046,
      0.034,
      { step: 0.06 },
    ),
      e.strip(
        'gap',
        'x',
        1,
        [
          [-1.05, p - 0.027],
          [1.05, p - 0.027],
        ],
        0.01,
        0.001,
        { step: 0.06 },
      ));
  }
  {
    let h = e.at('x', 1, 0, 1.668).p[0];
    (e.box('blk', [h + 0.004, 1.668, 0], [0.62, 0.118, 0.026], 0.008, [1, 0.1, 0]),
      e.box('escuro', [h + 0.0165, 1.668, 0], [0.592, 0.092, 0.003], 0.001, [1, 0.1, 0]),
      e.lathe(
        'blk',
        [
          [0, 0.016],
          [0.018, 0.014],
          [0.024, 0],
        ],
        e.at('x', 1, -0.62, 1.49).p,
        [1, 0, 0],
        14,
      ));
  }
  (e.box('paint2t', [3.15 - 0.03, 0.905, 0], [0.075, 0.165, 1.33], 0.018),
    e.box('dark', [3.15 + 0.009, 0.93, 0], [0.004, 0.036, 0.56], 0.001),
    e.both(p => {
      (e.box('dark', [3.15 + 0.009, 0.835, p * 0.33], [0.005, 0.032, 0.17], 0.001),
        e.box('dark', [3.15 - 0.02, 0.905, p * 0.672], [0.05, 0.17, 0.012], 0.001));
    }),
    e.box('blk', [3.15 + 0.012, 0.935, 0.5], [0.012, 0.074, 0.235], 0.004),
    e.box('blk', [3.15 + 0.012, 0.935, -0.5], [0.012, 0.06, 0.2], 0.004),
    e.box('dark', [3.15 - 0.09, 0.9, 0], [0.05, 0.28, 2.3], 0.01),
    e.both(h => {
      (e.box('blk', [3.085, 0.892, h * 0.945], [0.13, 0.238, 0.545], 0.018),
        e.box('lamp', [3.166, 0.894, h * 0.845], [0.014, 0.178, 0.3], 0.01),
        e.box('amber', [3.075, 0.892, h * 1.115], [0.158, 0.185, 0.18], 0.022));
    }));
  {
    (bumper(e, 'plas', 1, {
      x: 3.335,
      w: 1.232,
      r: 0.065,
      ret: 0.3,
      bow: 0.055,
      y: 0.578,
      prof: [
        [-0.05, -0.172],
        [-0.004, -0.168],
        [0, -0.158],
        [0.006, -0.05],
        [0.006, 0.06],
        [0, 0.15],
        [-0.004, 0.16],
        [-0.07, 0.165],
      ],
    }),
      e.box('dark', [3.2, 0.58, 0], [0.1, 0.24, 2.2], 0.02));
    let p = A => 3.341 - 0.055 * (A / 1.232) ** 2;
    (e.geo(
      'dark',
      plate2(
        rpoly(
          [
            [-0.165, -0.03],
            [0.165, -0.03],
            [0.165, 0.03],
            [-0.165, 0.03],
          ],
          0.028,
          5,
        ),
        0.004,
        0.001,
      ),
      [3.343, 0.64, 0],
      [1, 0, 0],
    ),
      e.both(A => {
        let b = p(0.945) + 0.002,
          _ = [1, 0, A * 0.09];
        (e.box('blk', [b, 0.575, A * 0.945], [0.215, 0.142, 0.012], 0.004, _),
          e.box('silver', [b + 0.005, 0.575, A * 0.945], [0.178, 0.106, 0.008], 0.004, _),
          e.box('lamp2', [b + 0.011, 0.575, A * 0.945], [0.186, 0.114, 0.012], 0.006, _));
        for (let [x, M] of [
          [0.28, 0.66],
          [0.4, 0.66],
          [0.52, 0.66],
          [0.64, 0.66],
          [0.3, 0.5],
          [0.62, 0.5],
        ])
          e.lathe(
            'dark',
            [
              [0, 0.002],
              [0.011, 0.0015],
            ],
            [p(x) + 0.001, M, A * x],
            [1, 0, 0],
            12,
          );
        e.lathe(
          'steel',
          [
            [0, 0.012],
            [0.012, 0.01],
            [0.014, 0],
          ],
          [p(0.72), 0.6, A * 0.72],
          [1, 0, 0],
          6,
        );
      }),
      e.dec.push({ k: 'plate', x: 3.35, y: 0.492, z: 0, w: 0.4, h: 0.13, sg: 1 }),
      e.box('blk', [3.344, 0.492, 0], [0.012, 0.142, 0.412], 0.003));
  }
  e.both(h => {
    (e.box('paint2t', [2.9, 0.78, h * 1.035], [0.46, 0.54, 0.02], 0.004),
      e.box('paint2t', [2.715, 0.77, h * 1.13], [0.022, 0.52, 0.2], 0.004),
      e.box('paint2t', [3.02, 1.02, h * 1.1], [0.16, 0.03, 0.17], 0.006));
    for (let [p, A, g, b, _] of [
      [0.925, 2.895, 0.335, 1.135, 0.185],
      [0.64, 2.905, 0.355, 1.145, 0.205],
    ]) {
      (e.box('alum', [A, p, h * b], [g, 0.014, _], 0.003),
        e.box('alum', [A, p - 0.018, h * (b + _ / 2 - 0.004)], [g, 0.044, 0.008], 0.002));
      for (let x = 0; x < 9; x++)
        for (let M = 0; M < 4; M++)
          e.lathe(
            'dark',
            [
              [0, 0.0012],
              [0.0085, 0.001],
            ],
            [A - g / 2 + 0.025 + (x * (g - 0.05)) / 8, p + 0.0072, h * (b - _ / 2 + 0.03 + (M * (_ - 0.055)) / 3)],
            [0, 1, 0],
            8,
          );
    }
    e.lathe(
      'dark',
      [
        [0, 0.003],
        [0.026, 0.002],
      ],
      [2.87, 0.8, h * 1.046],
      [0, 0, h],
      16,
    );
  });
  {
    let h = [
        [2.78, 2.795],
        [2.88, 2.79],
        [3, 2.762],
        [3.12, 2.716],
        [3.24, 2.652],
        [3.3, 2.608],
      ],
      p = 22,
      A = (b, _, x = 0) => {
        let M = lerp(-1.17, 1.17, _ / p),
          y = abs(M) / 1.17,
          v = h[b];
        return [v[0] - 0.05 * y * y - (b / 5) * 0.1 * y ** 6, v[1] - 0.03 * y ** 3 + x, M];
      },
      g = b => {
        let _ = h[max(0, b - 1)],
          x = h[min(5, b + 1)],
          M = hypot(x[0] - _[0], x[1] - _[1]);
        return [-(x[1] - _[1]) / M, (x[0] - _[0]) / M, 0];
      };
    for (let [b, _] of [
      [0.007, 1],
      [-0.007, -1],
    ])
      for (let x = 0; x < 5; x++)
        for (let M = 0; M < p; M++) {
          let y = (v, T) => ({ p: A(v, T, b), n: g(v).map(S_2 => S_2 * _) });
          e.quad('pala', y(x, M), y(x, M + 1), y(x + 1, M + 1), y(x + 1, M));
        }
    for (let b = 0; b < p; b++) {
      let _ = (x, M) => ({ p: A(5, x, M), n: [1, 0, 0] });
      e.quad('pala', _(b, -0.012), _(b + 1, -0.012), _(b + 1, 0.01), _(b, 0.01));
    }
    e.both(b => {
      let _ = b > 0 ? p : 0;
      for (let x = 0; x < 5; x++) {
        let M = (y, v) => ({ p: A(y, _, v), n: [0, 0, b] });
        e.quad('pala', M(x, -0.03), M(x + 1, -0.012), M(x + 1, 0.008), M(x, 0.008));
      }
    });
    for (let b of [2, 3, 4])
      for (let _ = 1; _ < p; _ += 1) {
        let x = A(b, _, 0.01),
          M = A(b, _ + 1 > p - 1 ? p - 1 : _ + 1, 0.01);
        tubo(e, 'pala', x, M, 0.006, 5);
      }
    for (let b of [-0.85, -0.3, 0.3, 0.85])
      (tubo(e, 'blk', [2.86, 2.69, b], [3.12, 2.7, b], 0.007, 6), e.box('blk', [2.862, 2.69, b], [0.03, 0.03, 0.05], 0.005));
    e.both(b => {
      (e.box('blk', [2.69, 2.792, b * 0.955], [0.15, 0.042, 0.075], 0.01),
        e.box('amber', [2.775, 2.794, b * 0.955], [0.03, 0.036, 0.066], 0.008));
    });
  }
  for (let [h, p] of [
    [0.1, 0.8],
    [-0.72, -0.04],
  ]) {
    let A = [h, 1.845],
      g = [p, 1.965];
    (e.strip('dk2', 'x', 1, [A, [lerp(A[0], g[0], 0.55), 1.925]], 0.017, 0.03, { step: 0.05 }),
      e.strip('blk', 'x', 1, [[h + 0.1, 1.888], g], 0.012, 0.022, { step: 0.05 }));
    let b = e.at('x', 1, h, 1.845);
    e.lathe(
      'blk',
      [
        [0, 0.034],
        [0.016, 0.032],
        [0.022, 0.02],
        [0.024, 0],
      ],
      b.p,
      b.n,
      14,
    );
  }
  for (let h of [-0.14, 0, 0.18, -0.92, 0.92]) {
    let p = e.at('x', 1, h, 1.842);
    e.box('blk', [p.p[0] + 0.012, p.p[1], h], [0.03, 0.022, h === 0 ? 0.05 : 0.075], 0.007);
  }
  (e.both(h => {
    let p = A => [A[0], A[1], A[2] * h];
    (cano(
      e,
      'blk',
      [
        [2.8, 2.56, 1.165],
        [2.9, 2.6, 1.3],
        [2.985, 2.575, 1.445],
        [3, 2.35, 1.455],
        [3, 2, 1.455],
        [2.99, 1.83, 1.4],
        [2.97, 1.8, 1.225],
      ].map(p),
      0.0115,
      8,
      40,
    ),
      e.box('blk', [2.965, 2.205, h * 1.415], [0.085, 0.5, 0.235], 0.032),
      e.box('mir', [2.9215, 2.205, h * 1.415], [0.004, 0.445, 0.19], 0.002),
      e.box('blk', [2.955, 1.8, h * 1.225], [0.1, 0.055, 0.035], 0.008),
      e.box('blk', [2.81, 2.56, h * 1.165], [0.07, 0.05, 0.035], 0.008),
      e.box('blk', [3, 2.38, h * 1.44], [0.03, 0.05, 0.06], 0.006),
      e.box('blk', [3, 2.03, h * 1.44], [0.03, 0.05, 0.06], 0.006));
  }),
    e.box('blk', [s - 0.085, 2.12, 1.02], [0.15, 0.62, 0.26], 0.02));
  for (let h = 0; h < 11; h++) e.box('dk2', [s - 0.085, 1.87 + h * 0.05, 1.152], [0.135, 0.012, 0.012], 0.001);
  (tubo(e, 'blk', [s - 0.085, 1.85, 1.02], [s - 0.085, 1.02, 0.86], 0.075, 16),
    e.both(h => {
      (e.box('chassi', [s + 0.05, 1.06, h * 0.42], [0.1, 0.12, 0.12], 0.015),
        e.box('chassi', [s - 0.03, 1.42, h * 0.75], [0.03, 0.72, 0.05], 0.006));
    }),
    e.box('dark', [2.35, 0.8, 0], [1.45, 0.4, 0.72], 0.06),
    e.box('chassi', [1.15, 0.74, 0], [1.05, 0.34, 0.42], 0.08),
    e.lathe(
      'chassi',
      [
        [0, 0.02],
        [0.23, 0.02],
        [0.23, 0.12],
        [0.14, 0.3],
        [0, 0.3],
      ].reverse(),
      [1.72, 0.76, 0],
      [-1, 0, 0],
      20,
    ),
    e.box('dark', [3, 0.96, 0], [0.16, 0.34, 1.9], 0.02));
  {
    let h = [-0.28, 0.7, 0.87];
    e.lathe(
      'polido',
      [
        [0, 0],
        [0.2, 0.004],
        [0.27, 0.018],
        [0.298, 0.05],
        [0.3, 0.07],
        [0.3, 1.16],
        [0.298, 1.18],
        [0.27, 1.212],
        [0.2, 1.226],
        [0, 1.23],
      ].reverse(),
      h,
      [1, 0, 0],
      56,
    );
    for (let p of [0.27, 0.92])
      (e.lathe(
        'blk',
        [
          [0.3, 0],
          [0.306, 0],
          [0.306, 0.05],
          [0.3, 0.05],
        ].reverse(),
        [-0.28 + p, 0.7, 0.87],
        [1, 0, 0],
        48,
      ),
        e.box('chassi', [-0.255 + p, 0.6, 0.52], [0.06, 0.46, 0.22], 0.01));
    e.lathe(
      'chrome',
      [
        [0, 0.055],
        [0.045, 0.052],
        [0.05, 0.04],
        [0.05, 0],
      ],
      [0.72, 0.985, 0.93],
      [0, 1, 0.22],
      18,
    );
  }
  (e.box('chassi', [1.17, 0.7, 0.84], [0.16, 0.3, 0.34], 0.02),
    cano(
      e,
      'polido',
      [
        [1.05, 0.47, 0.55],
        [0.95, 0.42, 0.85],
        [0.86, 0.385, 1.08],
        [0.8, 0.365, 1.22],
      ],
      0.042,
      14,
      20,
    ),
    cano(
      e,
      'dark',
      [
        [0.808, 0.368, 1.2],
        [0.798, 0.364, 1.224],
      ],
      0.036,
      12,
      3,
    ),
    e.box('blk', [0.72, 0.74, -0.86], [0.62, 0.4, 0.52], 0.03),
    e.box('dk2', [0.72, 0.95, -0.86], [0.64, 0.03, 0.54], 0.01));
  for (let h of [0.56, 0.88]) e.box('dk2', [h, 0.74, -1.125], [0.22, 0.28, 0.012], 0.004);
  (tanque(e, 'chassi', -0.48, 0.28, 0.6, -0.86, 0.27, 0.27, { r: 0.134, liso: 1 }),
    tanque(e, 'chassi', -0.48, 0.28, 0.85, -0.74, 0.22, 0.22, { r: 0.109, liso: 1 }));
  {
    let h = [-1.35, 0.62, -0.72];
    (e.lathe(
      'tire',
      [
        [0.29, -0.12],
        [0.36, -0.14],
        [0.47, -0.13],
        [0.505, -0.1],
        [0.505, 0.1],
        [0.47, 0.13],
        [0.36, 0.14],
        [0.29, 0.12],
      ].reverse(),
      h,
      [0, 1, 0],
      30,
    ),
      e.lathe(
        'aro',
        [
          [0, 0.02],
          [0.2, 0.02],
          [0.275, 0.1],
          [0.292, 0.11],
        ],
        h,
        [0, 1, 0],
        24,
      ),
      e.box('chassi', [-1.35, 0.8, -0.6], [0.1, 0.08, 0.7], 0.01));
  }
  (interiorP(e, { dx: 2.86, dy: 1.7, w: 1.06, sx: 2.12, sy: 1.46, cama: o ? 1.55 : 0, t: 0.25 }),
    e.box('dark', [2.2, 1.12, 0], [1.4, 0.05, 2.2], 0.01),
    k_Kk(e, { x0: r, x1: 3, FX: a, RX: i, R: n, y: 0.99, zf: 1.02, zr: 0.93 }));
  let d = rodaAlu(n, !1, !0),
    u = rodaAlu(n, !0, !1),
    f = [
      [a, 1.02, d],
      [a, -1.02, d],
      ...i.flatMap(h => [
        [h, 0.93, u],
        [h, -0.93, u],
      ]),
    ].map(([h, p, A]) => ({ x: h, z: p, R: n, geos: A })),
    m = fin(e, 'p93t', { R: n, FX: a, RX: i[0], rodas: f, tail: V(0.8, 0.37, 1.2), plate: 'PAC-1996', forro: [s - 0.1, 3.4, 1.4] });
  if (((m.userData.XC = s), typeof document < 'u')) {
    let h = document.createElement('canvas');
    ((h.width = 1024), (h.height = 768));
    let p = h.getContext('2d'),
      A = [],
      g = (R, j) => `900 ${j * R}px "Arial Black","Helvetica Neue",Arial,sans-serif`,
      b = (R, j, C) => (N, O) => {
        ((p.fillStyle = '#191b1d'),
          p.fillRect(0, 0, N, O),
          (p.fillStyle = '#f1efe8'),
          (p.textAlign = 'center'),
          (p.textBaseline = 'middle'));
        let ne = 0,
          Q = R.map(([Ae, Me]) => {
            p.font = g(j * Me, O);
            let oe = p.measureText(Ae).width + O * C;
            return ((ne += oe), [Ae, Me, oe]);
          }),
          X = min(1, (N * 0.95) / ne);
        (p.save(), p.translate(N / 2, 0), p.scale(X, 1));
        let re = -ne / 2;
        for (let [Ae, Me, oe] of Q) ((p.font = g(j * Me, O)), p.fillText(Ae, re + oe / 2, O * (0.54 + (1 - Me) * 0.28)), (re += oe));
        p.restore();
      },
      _ = (R, j) => {
        let C = p.createLinearGradient(0, 0, 0, j);
        (C.addColorStop(0, '#5d686d'),
          C.addColorStop(0.35, '#e8edee'),
          C.addColorStop(0.6, '#aab4b7'),
          C.addColorStop(1, '#7c878b'),
          (p.fillStyle = C),
          p.fillRect(0, 0, R, j),
          (C = p.createRadialGradient(R / 2, j * 0.52, j * 0.05, R / 2, j * 0.52, j * 0.62)),
          C.addColorStop(0, 'rgba(255,250,225,1)'),
          C.addColorStop(0.18, 'rgba(120,130,133,.9)'),
          C.addColorStop(0.45, 'rgba(240,244,245,.85)'),
          C.addColorStop(0.8, 'rgba(110,122,127,.45)'),
          C.addColorStop(1, 'rgba(110,122,127,0)'),
          (p.fillStyle = C),
          p.fillRect(0, 0, R, j));
        for (let N = 0; N < R; N += R / 34)
          ((p.fillStyle = 'rgba(255,255,255,.28)'),
            p.fillRect(N, 0, 2, j),
            (p.fillStyle = 'rgba(30,40,44,.22)'),
            p.fillRect(N + 3, 0, 2, j));
        for (let N of [0.33, 0.66]) ((p.fillStyle = 'rgba(30,40,44,.35)'), p.fillRect(0, j * N, R, 3));
        ((p.strokeStyle = '#2a3033'), (p.lineWidth = 9), p.strokeRect(0, 0, R, j));
      },
      x = (R, j, C, N, O) => (
        p.save(),
        p.translate(R, j),
        p.beginPath(),
        p.rect(0, 0, C, N),
        p.clip(),
        O(C, N),
        p.restore(),
        [R / 1024, 1 - (j + N) / 768, C / 1024, N / 768]
      ),
      M = {
        nome: x(
          0,
          0,
          1024,
          168,
          b(
            [...'SCANIA'].map(R => [R, 1]),
            0.98,
            0.07,
          ),
        ),
        a: x(
          0,
          180,
          500,
          148,
          b(
            [
              ['9', 1],
              ['3', 1],
              [' ', 0.35],
              ['H', 0.66],
            ],
            0.86,
            0.06,
          ),
        ),
        c: x(
          512,
          180,
          500,
          138,
          b(
            [
              ['2', 1],
              ['5', 1],
              ['0', 1],
            ],
            0.84,
            0.07,
          ),
        ),
        f: x(0, 340, 700, 408, _),
      },
      y = (R, j, C, N, O = 0, ne = 0) => {
        let Q = new THREE.PlaneGeometry(R, j)
            .rotateX(-ne)
            .rotateY(PI / 2 + O)
            .translate(...N)
            .toNonIndexed(),
          X = Q.attributes.uv;
        for (let re = 0; re < X.count; re++) X.setXY(re, C[0] + X.getX(re) * C[2], C[1] + X.getY(re) * C[3]);
        A.push(Q);
      },
      v = e.at('x', 1, 0, 1.668).p[0];
    (y(0.6, 0.098, M.nome, [v + 0.0195, 1.668, 0], 0, 0.1),
      y(0.228, 0.067, M.a, [3.1705, 0.935, 0.5]),
      y(0.193, 0.053, M.c, [3.1705, 0.935, -0.5]));
    for (let R of [1, -1])
      (y(0.292, 0.17, M.f, [3.1625, 0.894, R * 0.845]),
        y(0.178, 0.106, M.f, [3.341 - 0.055 * (0.945 / 1.232) ** 2 + 0.0125, 0.575, R * 0.945], -R * 0.09));
    let T = { p: [], n: [], u: [] };
    for (let R of A) (T.p.push(...R.attributes.position.array), T.n.push(...R.attributes.normal.array), T.u.push(...R.attributes.uv.array));
    let S_2 = new THREE.CanvasTexture(h);
    ((S_2.colorSpace = THREE.SRGBColorSpace), (S_2.anisotropy = 8));
    let E = new THREE.Mesh(toGeo(T), new THREE.MeshStandardMaterial({ map: S_2, roughness: 0.3, metalness: 0.15 }));
    ((E.name = 'decal'), m.add(E));
  }
  return m;
}
const VEIC1 = { jacare: jacare, s113: s113, fnm: fnm, p93t: k_Jk };

export { INFO1, VEIC1, matP, matT, rodaAlu, defletor, aletas, desloca, matF, novo, farol, cabine, paralama, arco, tubo, cano, gap, letras, rodaP, rodas, chassi, chassiF, tanque, retrovisor, interiorP };

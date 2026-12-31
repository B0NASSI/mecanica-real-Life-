import { cabeSadia } from './marcas.js';
import * as THREE from 'three';
import { mats, S, lerp, clamp, B, toGeo, plate, pf, smooth, crv, rpoly, grow, roundLamp, windowX, windowS, handle, wiper, bumper, wheelSt, fin, arch, circ } from './cars.js';

const INFO2 = {
  m1113: {
    nome: 'Mercedes-Benz L 1113 (1977)',
    L: 7,
    W: 2.35,
    H: 2.5,
    WB: 4.2,
    massa: 4300,
    cx: 0.8,
    area: 5.2,
    R: 0.51,
    motor: 'om352',
    engineAt: 'frente',
    cores: [
      { n: 'Azul esverdeado', c: '#4d8f9b' },
      { n: 'Azul', c: '#35618f' },
      { n: 'Vermelho', c: '#a3201c' },
      { n: 'Amarelo', c: '#dba722' },
      { n: 'Verde', c: '#3d6a4c' },
      { n: 'Branco', c: '#eceadf' },
      { n: 'Laranja', c: '#cf5b1e' },
      { n: 'Bege', c: '#ccbc93' },
    ],
  },
  m1113b: {
    nome: 'Mercedes 1113 Ba\xFA Sadia (1980)',
    L: 9.35,
    W: 2.45,
    H: 3.52,
    WB: 4.52,
    massa: 7200,
    cx: 0.95,
    area: 7.9,
    R: 0.51,
    motor: 'om352',
    engineAt: 'frente',
    cores: [{ n: 'Azul Sadia', c: '#5fa3a8' }],
  },
  f4000: {
    nome: 'Ford F-4000 (1982)',
    L: 6.32,
    W: 2.12,
    H: 2.05,
    WB: 4.18,
    massa: 2550,
    cx: 0.65,
    area: 3.7,
    R: 0.39,
    motor: 'mwm4',
    engineAt: 'frente',
    cores: [
      { n: 'Vermelho', c: '#a01d1b' },
      { n: 'Branco', c: '#eceadf' },
      { n: 'Azul', c: '#2b5486' },
      { n: 'Verde', c: '#38624a' },
      { n: 'Bege', c: '#c9b88f' },
      { n: 'Prata', c: '#a9adb0' },
      { n: 'Amarelo', c: '#d8a828' },
    ],
  },
  valmet: {
    nome: 'Valmet 65 id (1978)',
    L: 3.35,
    W: 1.85,
    H: 2.1,
    WB: 1.95,
    massa: 2700,
    cx: 0.95,
    area: 2.6,
    R: 0.7,
    motor: 'mwm3',
    engineAt: 'frente',
    cores: [
      { n: 'Amarelo Valmet', c: '#dca21a' },
      { n: 'Vermelho', c: '#a8231c' },
      { n: 'Azul', c: '#2a5688' },
      { n: 'Verde', c: '#336245' },
    ],
  },
};
const { sin, cos, PI, abs, min, max, hypot, sqrt, sign } = Math;
const V3 = THREE.Vector3;
const mz = p => p.map(q => [-q[0], q[1], q[2]]);
const sym = p => [...p, ...mz(p).reverse()];
const mat = () => {
  const M = mats();
  M.mad1 ||
    ((M.mad1 = S('#8a5a30', 0.72, 0)),
    (M.mad2 = S('#7a4c27', 0.75, 0)),
    (M.mad3 = S('#98683a', 0.7, 0)),
    (M.mad4 = S('#4d3019', 0.8, 0)),
    (M.ferro = S('#1c1d1f', 0.6, 0.3)),
    (M.aro = S('#d4d3cb', 0.42, 0.1)),
    (M.bloco = S('#5b5e5e', 0.62, 0.25)),
    (M.bloco2 = S('#77797a', 0.5, 0.4)),
    (M.grade = S('#dcdedd', 0.28, 0.55)),
    (M.ferrug = S('#4a3a30', 0.8, 0.3)),
    (M.fren = S('#26272a', 0.7, 0.4)),
    (M.preto = S('#0e0e0f', 0.8, 0, { side: 2 })),
    (M.plast = S('#3a3c3e', 0.5, 0.1)));
};
function pele(b, P, zone, c) {
  ((b.voteFn = T => {
    let s = 0;
    for (const t of T) {
      const p = t.v[0].p;
      s += t.n[0] * (p[0] - c[0]) + t.n[1] * (p[1] - c[1]) + t.n[2] * (p[2] - c[2]);
    }
    return s;
  }),
    b.grid(P, zone, null, null),
    (b.voteFn = null));
}
function anel(l, nc, ns, nl) {
  const { xf, xr, w } = l,
    rf = l.rf,
    rr = l.rr,
    F = [],
    D = [],
    T = [],
    a = (cx2, cz, r, g2) => [cx2 + r * cos(g2), cz + r * sin(g2)],
    Q = PI / 4;
  for (let k = 0; k <= nc; k++) F.push(a(xf - rf, -(w - rf), rf, -Q + (Q * k) / nc));
  for (let k = 1; k < ns; k++) F.push([xf, lerp(-(w - rf), w - rf, k / ns)]);
  for (let k = 0; k <= nc; k++) F.push(a(xf - rf, w - rf, rf, (Q * k) / nc));
  for (let k = 0; k <= nc; k++) D.push(a(xf - rf, w - rf, rf, Q + (Q * k) / nc));
  for (let k = 1; k < nl; k++) D.push([lerp(xf - rf, xr + rr, k / nl), w]);
  for (let k = 0; k <= nc; k++) D.push(a(xr + rr, w - rr, rr, 2 * Q + (Q * k) / nc));
  for (let k = 0; k <= nc; k++) T.push(a(xr + rr, -(w - rr), rr, -3 * Q - (Q * k) / nc));
  for (let k = 1; k < ns; k++) T.push([xr, lerp(-(w - rr), w - rr, k / ns)]);
  for (let k = 0; k <= nc; k++) T.push(a(xr + rr, w - rr, rr, 4 * Q - (Q * k) / nc));
  const xm = (xf + xr) / 2,
    g = q => {
      const v = clamp((q[0] - xm) / (xf - xm), 0, 1),
        z = q[1] * (1 - (l.taf ?? 0) * v * v);
      return [q[0] - (l.bow ?? 0) * v * v * (z / w) ** 2, l.y + (l.ty ?? 0) * v * v * v, z];
    };
  return { F: F.map(g), D: D.map(g), T: T.map(g) };
}
function cabine(b, ls, dome, o = {}) {
  const A = ls.map(l => anel(l, 4, o.ns ?? 10, o.nl ?? 9)),
    my = (ls[0].y + ls[ls.length - 1].y) / 2,
    xm = (ls[0].xf + ls[0].xr) / 2,
    c = [xm, my, 0],
    esp = p => p.map(q => [q[0], q[1], -q[2]]);
  (pele(
    b,
    A.map(a => a.F),
    'front',
    c,
  ),
    pele(
      b,
      A.map(a => a.T),
      'rear',
      c,
    ),
    pele(
      b,
      A.map(a => a.D),
      'side',
      c,
    ),
    pele(
      b,
      A.map(a => esp(a.D)),
      'side',
      c,
    ));
  const { F, D, T } = A[A.length - 1],
    E = esp(D),
    n = F.length - 1,
    m = D.length - 1,
    G = [];
  for (let j = 0; j <= m; j++) {
    const v = j / m,
      r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n,
        p = [0, 1, 2].map(
          k =>
            (1 - v) * F[i][k] +
            v * T[i][k] +
            (1 - u) * E[j][k] +
            u * D[j][k] -
            (1 - u) * (1 - v) * F[0][k] -
            u * (1 - v) * F[n][k] -
            (1 - u) * v * T[0][k] -
            u * v * T[n][k],
        );
      ((p[1] += dome * Math.pow(16 * u * (1 - u) * v * (1 - v), 0.8)), r.push(p));
    }
    G.push(r);
  }
  pele(b, G, 'roof', [xm, my, 0]);
}
function casco(b, secs, zone, c, cap, capz = 'front') {
  for (const s of [1, -1])
    pele(
      b,
      secs.map(q => q.pts.map(p => [q.x - (q.dx ? q.dx(p[0], p[1]) : 0), p[1], p[0] * s])),
      zone,
      c,
    );
  if (cap) {
    const q = secs[secs.length - 1],
      n = 8;
    for (const s of [1, -1]) {
      const G = q.pts.map((p, j) =>
        Array.from({ length: n + 1 }, (_, k) => {
          const a = 1 - k / n,
            z = p[0] * a,
            yt = cap.y ? cap.y(z, p[1], j) : p[1];
          return [q.x - (q.dx ? q.dx(z, yt) : 0) + (cap.f?.(z, yt) ?? 0) * (1 - a * a), yt, z * s];
        }),
      );
      pele(b, G, capz, [q.x - 1, q.pts[0][1], 0]);
    }
  }
}
function rs(p, n) {
  const L = [0];
  for (let i2 = 1; i2 < p.length; i2++) L.push(L[i2 - 1] + hypot(p[i2][0] - p[i2 - 1][0], p[i2][1] - p[i2 - 1][1]));
  const o = [];
  let i = 0;
  for (let k = 0; k <= n; k++) {
    const t = (L[L.length - 1] * k) / n;
    for (; i < p.length - 2 && L[i + 1] < t;) i++;
    const u = (t - L[i]) / (L[i + 1] - L[i] || 1);
    o.push([lerp(p[i][0], p[i + 1][0], u), lerp(p[i][1], p[i + 1][1], u)]);
  }
  return o;
}
const cil = (b, m, p, d, r, L, n = 16, r2 = r) => b.geo(m, new THREE.CylinderGeometry(r2, r, L, n).rotateX(PI / 2), p, d);
function tubo(b, m, pts, r, n = 8, seg) {
  const c = new THREE.CatmullRomCurve3(
    pts.map(p => new V3(...p)),
    !1,
    'catmullrom',
    0.15,
  );
  b.geo(m, new THREE.TubeGeometry(c, seg ?? pts.length * 6, r, n));
}
const cx = (b, m, x, y, z, a, h, l, r = 8e-3) => b.geo(m, r ? cv(a, h, l, r) : new THREE.BoxGeometry(a, h, l), [x, y, z]);
function cv(w, h, d, r) {
  r = min(r, w / 2.1, h / 2.1, d / 2.1);
  const s = new THREE.Shape(
      [
        [-w / 2 + r, -h / 2],
        [w / 2 - r, -h / 2],
        [w / 2, -h / 2 + r],
        [w / 2, h / 2 - r],
        [w / 2 - r, h / 2],
        [-w / 2 + r, h / 2],
        [-w / 2, h / 2 - r],
        [-w / 2, -h / 2 + r],
      ].map(p => new THREE.Vector2(...p)),
    ),
    g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: !1 });
  return (g.translate(0, 0, -d / 2), g);
}
const barra = (b, m, p, q, w, h) => {
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]],
    L = hypot(...d);
  b.geo(
    m,
    new THREE.BoxGeometry(w, h, L),
    p.map((c, i) => c + d[i] / 2),
    d,
  );
};
const LET = {
  F: [
    [
      [1, 1],
      [0, 1],
      [0, 0],
    ],
    [
      [0, 0.52],
      [0.8, 0.52],
    ],
  ],
  O: [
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
  R: [
    [
      [0, 0],
      [0, 1],
      [0.8, 1],
      [1, 0.85],
      [1, 0.6],
      [0.8, 0.46],
      [0, 0.46],
    ],
    [
      [0.5, 0.46],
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
};
function letra(b, m, c, x, y, z, w, h, e, prof) {
  for (const t of LET[c])
    for (let i = 0; i < t.length - 1; i++) {
      const f = q2 => [x, y + (q2[1] - 0.5) * (h - e), z - (q2[0] - 0.5) * (w - e)],
        p = f(t[i]),
        q = f(t[i + 1]),
        d = [0, q[1] - p[1], q[2] - p[2]],
        L = hypot(...d);
      b.geo(
        m,
        new THREE.BoxGeometry((d[2], e), prof, L + e * 0.8).rotateZ((PI / 2) * (abs(d[1]) > 1e-6 && abs(d[2]) < 1e-6, 0)),
        [x, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2],
        d,
        abs(d[1]) / L > 0.95 ? PI / 2 : 0,
      );
    }
}
function dizer(G, txt, w, h, p, ry, cor, font, fundo) {
  if (typeof document > 'u') return;
  const c = document.createElement('canvas');
  ((c.width = 512), (c.height = Math.round((512 * h) / w)));
  const x = c.getContext('2d');
  (fundo && ((x.fillStyle = fundo), x.fillRect(0, 0, 512, c.height)),
    (x.fillStyle = cor),
    (x.textAlign = 'center'),
    (x.textBaseline = 'middle'),
    (x.font = font.replace('#', Math.round(c.height * 0.8))),
    x.fillText(txt, 256, c.height * 0.54, 500));
  const t = new THREE.CanvasTexture(c);
  ((t.colorSpace = THREE.SRGBColorSpace), (t.anisotropy = 4));
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    S('#ffffff', 0.4, 0.1, { map: t, transparent: !fundo, alphaTest: fundo ? 0 : 0.3 }),
  );
  (m.position.set(...p),
    Array.isArray(ry) ? m.lookAt(p[0] + ry[0], p[1] + ry[1], p[2] + ry[2]) : (m.rotation.y = ry),
    (m.name = 'nome'),
    (m.raycast = () => {}),
    G.add(m));
}
function pintaRodas(G) {
  return (
    G.traverse(o => {
      o.isMesh && o.name === 'roda_tinta' && G.userData.paint2.push(o);
    }),
    G
  );
}
function pneu(w, z, R, wid, r, liso) {
  const h = wid / 2,
    p = [
      [r - 4e-3, h * 0.7],
      [r + 0.015, h * 0.86],
      [r + (R - r) * 0.4, h * 1.01],
      [R - 0.045, h * 0.95],
      [R - 0.012, h * 0.84],
      [R, h * 0.62],
    ],
    g = liso
      ? []
      : [0.38, 0, -0.38].flatMap(k => [
          [R + 1e-3, h * k + 9e-3],
          [R - 0.014, h * k],
          [R + 1e-3, h * k - 9e-3],
        ]);
  w.lathe(
    'tire',
    [
      ...p,
      ...g,
      ...p
        .slice()
        .reverse()
        .map(q => [q[0], -q[1]]),
    ].map(q => [q[0], q[1] + z]),
    null,
    null,
    30,
  );
}
function rodaCam(R, wid, r, o) {
  const w = new B(),
    m = o.m ?? 'aro',
    h = wid * 0.36,
    L = (k, p, n = 26) => w.lathe(k, p, null, null, n),
    aro = z => {
      const f = z + h;
      L(m, [
        [r + 0.012, f],
        [r + 0.01, f + 0.01],
        [r - 2e-3, f + 0.011],
        [r - 0.01, f + 2e-3],
        [r - 0.014, f - 0.018],
        [r - 0.03, f - 0.03],
        [r - 0.034, z - h + 0.03],
        [r - 0.014, z - h + 0.018],
        [r + 0.01, z - h - 8e-3],
      ]);
    },
    furos = (n, rr, sx, sy, z) => {
      for (let i = 0; i < n; i++) {
        const a = ((i + 0.5) / n) * 2 * PI,
          g = new THREE.CircleGeometry(1, 14);
        (g.scale(sx, sy, 1), g.translate(rr, 0, z), g.rotateZ(a), w.geo('preto', g));
      }
    },
    porcas = z => {
      for (let i = 0; i < o.nut; i++) {
        const a = (i / o.nut) * 2 * PI;
        w.geo('fren', new THREE.CylinderGeometry(0.013, 0.015, 0.026, 6).rotateX(PI / 2), [o.pc * cos(a), o.pc * sin(a), z + 0.012]);
      }
    },
    rd = r - 0.034;
  if (o.dupla) {
    const d = o.dupla;
    (pneu(w, d, R, wid, r), pneu(w, -d, R, wid, r), aro(d), aro(-d));
    const f = d - h * 0.55;
    (L(m, [
      [rd, f + 0.035],
      [rd - 0.02, f + 0.016],
      [rd - 0.055, f + 2e-3],
      [o.pc + 0.045, f - 0.016],
      [o.pc + 0.032, f - 0.022],
      [o.cu, f - 0.022],
    ]),
      furos(o.fur, rd - 0.032, 0.016, 0.027, f + 0.0125),
      porcas(f - 0.022),
      L(
        'fren',
        [
          [0, d + h * 0.55],
          [o.cu - 0.035, d + h * 0.55],
          [o.cu - 0.02, d + h * 0.45],
          null,
          [o.cu - 0.02, d + h * 0.45],
          [o.cu - 0.02, f + 0.02],
          null,
          [o.cu, f + 0.02],
          [o.cu, f - 0.03],
        ],
        20,
      ));
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 2 * PI;
      w.geo('aro', new THREE.CylinderGeometry(7e-3, 7e-3, 0.012, 6).rotateX(PI / 2), [
        (o.cu - 0.038) * cos(a),
        (o.cu - 0.038) * sin(a),
        d + h * 0.55 + 3e-3,
      ]);
    }
    (L(
      'preto',
      [
        [r - 0.02, -d - h * 0.3],
        [0, -d - h * 0.3],
      ],
      20,
    ),
      L(
        'fren',
        [
          [r - 0.06, f - 0.03],
          [r - 0.06, -d],
        ],
        20,
      ));
  } else {
    (pneu(w, 0, R, wid, r), aro(0));
    const f = h - 0.035;
    (L(m, [
      [rd, f - 0.035],
      [rd - 0.02, f - 0.012],
      [rd - 0.055, f + 6e-3],
      [o.pc + 0.045, f + 0.022],
      [o.pc + 0.032, f + 0.03],
      [o.cu, f + 0.03],
    ]),
      furos(o.fur, rd - 0.032, 0.016, 0.027, f + 45e-4),
      porcas(f + 0.03),
      L(
        'fren',
        [
          [o.cu, f + 0.02],
          [o.cu, f + 0.055],
          [o.cu - 0.02, f + 0.068],
          null,
          [o.cu - 0.02, f + 0.068],
          [o.cu - 0.035, f + 0.085],
          [0, f + 0.092],
        ].reverse(),
        20,
      ),
      L(
        'preto',
        [
          [rd, -h],
          [0.14, -h * 0.8],
          [0, -h * 0.8],
        ],
        20,
      ));
  }
  return fecha(w);
}
const fecha = w =>
  Object.entries(w.bk)
    .filter(([, v]) => v.p.length)
    .map(([k, v]) => [k, toGeo(v)]);
function feixe(b, x, z, L, y, n = 6, wd = 0.065) {
  for (let k = 0; k < n; k++) {
    const l = L * (1 - k * 0.13),
      N = 6;
    for (let i = 0; i < N; i++) {
      const u = q => [x + l * (q / N - 0.5), y + 0.1 * ((2 * q) / N - 1) ** 2 * (l / L) ** 2 - k * 0.013, z];
      barra(b, 'ferro', u(i), u(i + 1), wd, 0.011);
    }
  }
  for (const s of [1, -1])
    (cx(b, 'ferro', x + (s * L) / 2, y + 0.13, z, 0.06, 0.12, wd + 0.02),
      tubo(
        b,
        'fren',
        [
          [x + s * 0.05, y + 0.02, z],
          [x + s * 0.05, y - 0.11, z],
        ],
        0.01,
        6,
        2,
      ));
}
function chassi(b, o) {
  const { x0, x1, y, h, z } = o;
  for (const s of [1, -1]) {
    cx(b, 'ferro', (x0 + x1) / 2, y, s * z, x1 - x0, h, 0.01, 0);
    for (const k of [1, -1]) cx(b, 'ferro', (x0 + x1) / 2, y + (k * h) / 2, s * (z - 0.03), x1 - x0, 0.01, 0.07, 0);
  }
  for (const x of o.tr) cx(b, 'ferro', x, y, 0, 0.07, h * 0.8, z * 2, 0);
  cx(b, 'fren', o.FX, o.R - 0.06, 0, 0.07, 0.09, o.tf * 2 - 0.3, 0.015);
  for (const s of [1, -1])
    (cil(b, 'fren', [o.FX, o.R, s * (o.tf - 0.1)], [0, 1, 0], 0.035, 0.24, 10),
      cil(b, 'fren', [o.FX, o.R, s * (o.tf - 0.05)], [0, 0, 1], 0.16, 0.1, 20),
      feixe(b, o.FX, s * z, o.Lf, o.R + 0.06, 6));
  (tubo(
    b,
    'fren',
    [
      [o.FX - 0.17, o.R - 0.02, -o.tf + 0.14],
      [o.FX - 0.17, o.R - 0.02, o.tf - 0.14],
    ],
    0.016,
    8,
    2,
  ),
    cil(b, 'fren', [o.RX, o.R, 0], [0, 0, 1], 0.075, o.tt * 2, 14),
    b.lathe(
      'fren',
      [
        [0, -0.18],
        [0.1, -0.17],
        [0.19, -0.1],
        [0.215, 0],
        [0.19, 0.1],
        [0.12, 0.19],
        [0.07, 0.27],
        [0, 0.28],
      ].map(q => [q[0] * o.kd, q[1] * o.kd]),
      [o.RX, o.R, 0],
      [1, 0, 0],
      20,
    ));
  for (const s of [1, -1]) feixe(b, o.RX, s * (z + 0.02), o.Lt, o.R + 0.13, 7, 0.075);
  (barra(b, 'fren', [o.RX + 0.25, o.R + 0.02, 0], [o.xc, y - 0.05, 0], 0.08, 0.08),
    tubo(
      b,
      'fren',
      [
        [o.RX + 0.2, o.R + 0.02, 0],
        [o.xc, y - 0.05, 0],
      ],
      0.05,
      12,
      2,
    ),
    cx(b, 'bloco', o.xc + 0.3, y - 0.04, 0, 0.55, 0.34, 0.36, 0.05),
    cx(b, 'bloco', o.xc + 0.98, y + 0.02, 0, 0.85, 0.5, 0.5, 0.06));
}
function carroceria(b, o) {
  const { x0, x1, y, w, tab, nt } = o,
    W = ['mad1', 'mad3', 'mad2'],
    L = x1 - x0,
    xm = (x0 + x1) / 2,
    e = 0.028;
  let q = 0;
  const M = () => W[((q = (q * 5 + 1) | 0), ((q % 7) + (q % 3)) % 3)];
  for (const s of [1, -1]) cx(b, 'mad4', xm, o.yc + (y - 0.1 - o.yc) / 2, s * o.zc, L - 0.1, y - 0.1 - o.yc, 0.075, 0.01);
  const nx = Math.round(L / 0.55);
  for (let i = 0; i <= nx; i++) cx(b, 'mad4', lerp(x0 + 0.06, x1 - 0.06, i / nx), y - 0.06, 0, 0.075, 0.085, w * 2 - 0.06, 0.01);
  const np = 9,
    lw = (w * 2 - 0.04) / np;
  for (let i = 0; i < np; i++) cx(b, W[(i * 2) % 3], xm, y, (i - (np - 1) / 2) * lw, L, 0.03, lw - 8e-3, 4e-3);
  for (const s of [1, -1])
    (cx(b, 'mad4', xm, y - 0.035, s * w, L + 0.03, 0.1, 0.035, 0.01),
      cx(b, 'ferro', xm, y - 0.035, s * (w + 0.02), L + 0.03, 0.035, 6e-3, 0));
  const hT = tab + 0.022,
    alt = nt * hT,
    nf = o.fue ?? 6;
  for (const s of [1, -1]) {
    const g = o.folhas ?? 2;
    for (let f = 0; f < g; f++) {
      const a = lerp(x0, x1, f / g) + 0.012,
        c = lerp(x0, x1, (f + 1) / g) - 0.012;
      for (let k = 0; k < nt; k++)
        cx(b, W[(k + f + (s > 0 ? 1 : 0)) % 3], (a + c) / 2, y + 0.03 + hT * (k + 0.5), s * (w - 5e-3), c - a, tab, e, 5e-3);
      for (let i = 0; i < nf / g; i++) {
        const x = lerp(a + 0.1, c - 0.1, i / (nf / g - 1));
        (cx(b, 'mad4', x, y + 0.03 + alt / 2, s * (w + e / 2 + 0.012), 0.065, alt + 0.02, 0.035, 8e-3),
          cx(b, 'ferro', x, y - 0.035, s * (w + 0.034), 0.035, 0.13, 0.012, 0));
        for (let k = 0; k < nt; k++) cil(b, 'aro', [x, y + 0.03 + hT * (k + 0.5), s * (w + 0.046)], [0, 0, s], 9e-3, 8e-3, 6);
      }
      for (const x of [a + 0.02, c - 0.02]) cx(b, 'ferro', x, y + 0.05 + alt * 0.62, s * (w + 0.014), 0.05, 0.03, 0.018, 0);
    }
  }
  const zs = [-1, -0.5, 0, 0.5, 1].map(k => k * (w - 0.05));
  for (const z of zs) cx(b, 'mad4', x1 + 0.012, y + o.malhal / 2 - 0.06, z, 0.055, o.malhal + 0.1, 0.07, 8e-3);
  for (let k = 0, h = y + 0.03; h + tab < y + o.malhal; k++, h += hT)
    (k < nt || k % 2 === (nt & 1)) && cx(b, W[k % 3], x1 - 0.02, h + tab / 2, 0, e, tab, w * 2 - 0.04, 5e-3);
  cx(b, 'mad4', x1 + 5e-3, y + o.malhal, 0, 0.08, 0.07, w * 2 + 0.02, 0.012);
  for (let k = 0; k < nt; k++) cx(b, W[(k + 1) % 3], x0, y + 0.03 + hT * (k + 0.5), 0, e, tab, w * 2 - 0.04, 5e-3);
  for (const z of [-0.8, -0.27, 0.27, 0.8]) cx(b, 'mad4', x0 - 0.03, y + 0.03 + alt / 2, z * w, 0.035, alt + 0.02, 0.065, 8e-3);
  cx(b, 'mad4', x0 - 0.015, y - 0.035, 0, 0.035, 0.1, w * 2 + 0.03, 0.01);
}
function traseira(b, x, y, w, sinal) {
  (cx(b, 'ferro', x, y, 0, 0.05, 0.11, w * 2, 0.01),
    b.both(s => {
      cx(b, 'preto', x - 0.03, y, s * (w - 0.15), 0.03, 0.12, 0.27, 0.01);
      for (const [z, m] of [
        [w - 0.235, 'red'],
        [w - 0.145, 'red'],
        [w - 0.065, 'amber'],
      ])
        b.lathe(
          m,
          [
            [0, 0.018],
            [0.02, 0.016],
            [0.034, 8e-3],
            [0.037, 0],
          ],
          [x - 0.045, y, s * z],
          [-1, 0, 0],
          18,
        );
    }),
    plate(b, x - 0.035, y - 5e-3, -1));
}
function espelho(b, x, y, z, s) {
  (tubo(
    b,
    'ferro',
    [
      [x, y - 0.26, s * z],
      [x + 0.02, y - 0.27, s * (z + 0.2)],
      [x + 0.02, y + 0.17, s * (z + 0.2)],
      [x, y + 0.14, s * (z - 0.07)],
    ],
    8e-3,
    6,
  ),
    b.box('blk', [x + 0.015, y - 0.05, s * (z + 0.2)], [0.025, 0.3, 0.17], 0.01),
    b.box('mir', [x + 1e-3, y - 0.05, s * (z + 0.2)], [4e-3, 0.27, 0.145], 2e-3));
}
function mb(bau) {
  mat();
  let b = new B(),
    R = 0.51,
    FX = 2.22,
    RX = bau ? -2.3 : -1.98,
    E = bau ? 0.55 : 0;
  b.c = { R: R, ax: [FX, RX], ar: 0.6 };
  let N = (y, xf, xr, w, rf, rr, bow, o) => ({
    y: y,
    xf: xf,
    xr: xr - E,
    w: w,
    rf: rf * (y > 1.6 ? 1.28 : 1),
    rr: rr,
    bow: bow * 1.15,
    ...o,
  });
  cabine(
    b,
    [
      N(0.8, 2.32, 1.08, 0.94, 0.12, 0.1, 0.02),
      N(0.84, 2.34, 1.06, 0.97, 0.14, 0.11, 0.02),
      N(1, 2.36, 1.05, 1, 0.16, 0.12, 0.03),
      N(1.25, 2.38, 1.05, 1.02, 0.18, 0.13, 0.04),
      N(1.45, 2.39, 1.05, 1.02, 0.2, 0.14, 0.05),
      N(1.56, 2.4, 1.05, 1.01, 0.22, 0.14, 0.07),
      N(1.62, 2.4, 1.05, 0.995, 0.24, 0.15, 0.09),
      N(1.66, 2.385, 1.055, 0.985, 0.26, 0.15, 0.1),
      N(1.7, 2.37, 1.058, 0.978, 0.27, 0.15, 0.11),
      N(1.85, 2.315, 1.07, 0.96, 0.28, 0.16, 0.12),
      N(2, 2.26, 1.085, 0.94, 0.28, 0.17, 0.12),
      N(2.15, 2.2, 1.105, 0.917, 0.28, 0.18, 0.12),
      N(2.24, 2.16, 1.12, 0.9, 0.28, 0.19, 0.12),
      N(2.3, 2.13, 1.135, 0.882, 0.28, 0.2, 0.11),
      N(2.355, 2.08, 1.17, 0.845, 0.27, 0.21, 0.1),
      N(2.395, 2.01, 1.23, 0.785, 0.26, 0.22, 0.08),
      N(2.415, 1.94, 1.29, 0.72, 0.25, 0.22, 0.07),
    ],
    0.075,
    { ns: 12 },
  );
  let P = (y, xf, w, rf, bow) => ({ y: y, xf: xf, xr: 2.8, w: w, rf: rf, rr: 0.05, bow: bow });
  cabine(
    b,
    [
      P(0.76, 3.27, 1.03, 0.24, 0.05),
      P(0.8, 3.31, 1.055, 0.27, 0.05),
      P(0.95, 3.345, 1.075, 0.3, 0.055),
      P(1.12, 3.35, 1.08, 0.31, 0.06),
      P(1.24, 3.33, 1.07, 0.31, 0.06),
      P(1.31, 3.295, 1.045, 0.31, 0.06),
      P(1.355, 3.24, 1, 0.3, 0.055),
      P(1.385, 3.17, 0.94, 0.28, 0.05),
    ],
    0.03,
    { ns: 14, nl: 6 },
  );
  let se = (w, yb, yt, e, n2 = 15) =>
      Array.from({ length: n2 + 1 }, (_, i) => {
        let a = ((i / n2) * PI) / 2;
        return [w * Math.pow(cos(a), e), yb + (yt - yb) * Math.pow(sin(a), e)];
      }).map((p, i) => (i === n2 ? [0, p[1]] : p)),
    cs = [],
    wc = pf([
      [2.3, 0.86],
      [2.55, 0.79],
      [2.8, 0.735],
      [3.05, 0.69],
      [3.2, 0.665],
    ]),
    tc = pf([
      [2.3, 1.735],
      [2.6, 1.705],
      [2.9, 1.655],
      [3.1, 1.61],
      [3.25, 1.565],
    ]);
  for (let x of [2.28, 2.4, 2.5, 2.6, 2.7, 2.8, 2.9, 3, 3.08, 3.14]) cs.push({ x: x, pts: se(wc(x), 1.18, tc(x), 0.42) });
  for (let i = 1; i <= 6; i++) {
    let a = ((i / 6) * PI) / 2,
      x = 3.14 + 0.11 * sin(a),
      k = 1 - cos(a);
    cs.push({ x: x, pts: se(wc(x) - 0.1 * k, 1.18, tc(x) - 0.085 * k, 0.44) });
  }
  let dxn = (z, y) => 0.1 * (z / 0.7) ** 2 + (0.05 * Math.max(0, y - 1.35)) / 0.2;
  for (let q of cs) {
    let k = smooth(2.75, 3.2, q.x);
    q.dx = (z, y) => k * dxn(z, y);
  }
  casco(b, cs, 'side', [2.7, 1.2, 0], { y: (z, y, j) => y }, 'front');
  let cont = crv(
      [
        [3.02, 0.74],
        [3.04, 0.98],
        [3, 1.18],
        [2.88, 1.305],
        [2.66, 1.372],
        [2.4, 1.395],
        [2.14, 1.39],
        [1.9, 1.34],
        [1.7, 1.215],
        [1.56, 1.03],
        [1.475, 0.82],
        [1.44, 0.62],
      ],
      5,
    ),
    arco = Array.from({ length: 41 }, (_, i) => {
      let a = lerp(0.32, PI - 0.16, i / 40);
      return [FX + 0.655 * cos(a), 0.53 + 0.695 * sin(a)];
    }),
    n = 36,
    C = rs(cont, n),
    Ar = rs(arco, n);
  for (let s of [1, -1]) {
    let G2 = [];
    for (let i = 0; i <= n; i++) {
      let p = C[max(0, i - 1)],
        q = C[min(n, i + 1)],
        l = hypot(q[0] - p[0], q[1] - p[1]),
        nx = (q[1] - p[1]) / l,
        ny = -(q[0] - p[0]) / l,
        r = 0.07,
        zo = 1.155 - 0.015 * smooth(0.6, 1, i / n) - 0.05 * (1 - smooth(0, 0.28, i / n)),
        row = [],
        crn = z => -0.045 * clamp((z - 0.7) / 0.45, 0, 1) ** 2 * smooth(0.2, 0.45, i / n) * (1 - smooth(0.75, 1, i / n));
      for (let k = 0; k <= 6; k++) {
        let z = lerp(0.58, zo - r, k / 6);
        row.push([C[i][0], C[i][1] + crn(z), z * s]);
      }
      for (let k = 1; k <= 5; k++) {
        let a2 = ((k / 5) * PI) / 2,
          d = r * (1 - cos(a2)),
          z = zo - r + r * sin(a2);
        row.push([C[i][0] - nx * d, C[i][1] - ny * d + crn(z), z * s]);
      }
      let e = row[row.length - 1],
        a = Ar[i];
      for (let k = 1; k <= 4; k++) {
        let t = k / 4;
        row.push([lerp(e[0], a[0], t), lerp(e[1], a[1], t), (zo + 0.01 * sin(t * PI)) * s]);
      }
      (row.push([a[0] + (a[0] - FX) * -0.02, a[1] - (a[1] - 0.52) * 0.02, (zo - 0.004) * s]),
        row.push([a[0] + (a[0] - FX) * -0.01, a[1] - (a[1] - 0.52) * 0.01, (zo - 0.05) * s]),
        G2.push(row));
    }
    pele(b, G2, 'front', [FX, 0.7, 0.6 * s]);
  }
  (b.normals(42),
    b.both(s => {
      for (let i = 0; i < 24; i++) {
        let f = k => {
            let a = lerp(0.25, PI - 0.22, k / 24);
            return [cos(a), sin(a)];
          },
          V = (k, z) => {
            let [c, q] = f(k);
            return { p: [FX + 0.645 * c, 0.53 + 0.685 * q, z * s], n: [-c, -q, 0] };
          };
        (b.quad('dark', V(i, 0.56), V(i + 1, 0.56), V(i + 1, 1.1), V(i, 1.1)),
          b.tri3('dark', [FX, 0.53, 0.56 * s], V(i, 0.56).p, V(i + 1, 0.56).p, [0, 0, s]));
      }
    }),
    cx(b, 'dark', 2.72, 0.98, 0, 0.9, 0.5, 1.1, 0));
  let gy0 = 0.905,
    gy1 = 1.235,
    gp = rpoly(
      sym([
        [0.555, gy1, 0.1],
        [0.61, 1.08, 0.1],
        [0.555, gy0, 0.1],
      ]),
      0.1,
      7,
    ),
    gw = y => {
      let m = 0;
      for (let i = 0; i < gp.length; i++) {
        let a = gp[i],
          c = gp[(i + 1) % gp.length];
        (a[1] - y) * (c[1] - y) <= 0 && abs(a[1] - c[1]) > 1e-6 && (m = max(m, abs(lerp(a[0], c[0], (y - a[1]) / (c[1] - a[1])))));
      }
      return m;
    };
  (b.cut('x', 1, gp, 'preto', { zone: ['front', 'side'], nmin: 0.05, min: 2.95 }),
    b.strip('paint2t', 'x', 1, grow(gp, 0.012), 0.03, 0.026, { closed: !0, step: 0.04 }),
    b.strip('grade', 'x', 1, grow(gp, -0.006), 0.01, 0.03, { closed: !0, step: 0.04 }));
  for (let i = 0; i < 6; i++) {
    let y = lerp(gy0 + 0.035, gy1 - 0.035, i / 5),
      w = gw(y) - 0.012;
    b.strip(
      'grade',
      'x',
      1,
      [
        [-w, y],
        [w, y],
      ],
      0.022,
      0.02,
      { step: 0.1 },
    );
  }
  {
    let x = b.at('x', 1, 0, 1.075).p[0] + 0.03;
    b.geo('chrome', new THREE.TorusGeometry(0.128, 0.012, 6, 34), [x, 1.075, 0], [1, 0, 0]);
    for (let k = 0; k < 3; k++) {
      let a = PI / 2 + (k * 2 * PI) / 3,
        u = [cos(a), sin(a)],
        v = [-u[1], u[0]],
        Q = (r, t, h) => [x + h, 1.075 + u[1] * r + v[1] * t, -(u[0] * r + v[0] * t)];
      for (let s of [1, -1]) {
        let A = Q(0, 0, 0.016),
          T = Q(0.127, 0, 0.003),
          M = Q(0.03, s * 0.026, 0),
          nn = (p, q, r) => {
            let e = [q[0] - p[0], q[1] - p[1], q[2] - p[2]],
              f = [r[0] - p[0], r[1] - p[1], r[2] - p[2]],
              c = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]],
              l = hypot(...c) * (c[0] < 0 ? -1 : 1);
            return c.map(q2 => q2 / l);
          };
        b.tri3('chrome', A, T, M, nn(A, T, M));
      }
    }
  }
  (b.strip(
    bau ? 'aro' : 'paint2t',
    'y',
    1,
    [
      [2.42, 0],
      [3.1, 0],
    ],
    0.03,
    0.008,
  ),
    b.both(s => {
      let e = rpoly(
        [
          [s * 0.13, 1.525],
          [s * 0.5, 1.51],
          [s * 0.5, 1.425],
          [s * 0.13, 1.435],
        ],
        0.02,
        3,
      );
      b.cut('x', 1, e, 'preto', { zone: ['front', 'side', 'roof'], nmin: 0.02, min: 3 });
      for (let i = 0; i < 3; i++)
        b.strip(
          bau ? 'aro' : 'paint2t',
          'x',
          1,
          [
            [s * 0.125, 1.443 + i * 0.037],
            [s * 0.505, 1.436 + i * 0.037],
          ].sort((a, c) => a[0] - c[0]),
          0.016,
          0.02,
          { step: 0.08 },
        );
      (b.strip(
        'gap',
        'z',
        s,
        [
          [2.62, 1.68],
          [2.6, 1.55],
          [2.6, 1.4],
        ],
        0.008,
        0,
        { step: 0.05 },
      ),
        b.box('chrome', [2.6, 1.42, b.at('z', s, 2.6, 1.45).p[2] + s * 0.01], [0.03, 0.09, 0.016], 0.006));
    }),
    b.both(s => {
      let h = b.at('x', 1, s * 0.8, 1.075),
        d = [1, 0, s * 0.2];
      (b.lathe(
        'paint2t',
        [
          [0.128, -0.08],
          [0.124, -0.004],
          [0.112, 0.012],
        ],
        [h.p[0] - 0.004, 1.075, s * 0.8],
        d,
        32,
      ),
        roundLamp(b, [h.p[0] + 0.012, 1.075, s * 0.8], 0.092, d, { rim: 0.018 }));
      let t = b.at('y', 1, 2.72, s * 1.02);
      (b.lathe(
        'paint2t',
        [
          [0.034, 0],
          [0.028, 0.03],
          [0.024, 0.035],
        ],
        [2.72, t.p[1] - 0.005, s * 1.02],
        [0, 1, 0],
        14,
      ),
        b.geo('amber', new THREE.SphereGeometry(1, 14, 10).scale(0.05, 0.03, 0.032), [2.725, t.p[1] + 0.048, s * 1.02]));
    }),
    windowX(
      b,
      1,
      rpoly(
        sym([
          [0.745, 2.215, 0.12],
          [0.885, 1.77, 0.12],
        ]),
        0.1,
        6,
      ),
      { raw: 1, rub: 0.024, min: 1.75 },
    ),
    windowX(
      b,
      -1,
      sym([
        [0.46, 2.13, 0.07],
        [0.46, 1.78, 0.07],
      ]),
      { rub: 0.018 },
    ),
    bau &&
      windowS(
        b,
        [
          [1.03, 1.68, 0.05],
          [1.03, 2.15, 0.06],
          [0.66, 2.13, 0.07],
          [0.66, 1.68, 0.06],
        ],
        { rub: 0.016 },
      ),
    windowS(
      b,
      [
        [2.12, 1.63, 0.05],
        [1.985, 2.17, 0.08],
        [1.31, 2.17, 0.08],
        [1.3, 1.63, 0.06],
      ],
      { rub: 0.016 },
    ),
    b.both(s =>
      b.strip(
        'blk',
        'z',
        s,
        [
          [1.875, 1.64],
          [1.875, 2.16],
        ],
        0.02,
        0.008,
      ),
    ),
    bau &&
      (b.both(s =>
        b.cut(
          'z',
          s,
          [
            [2.2, 0.8],
            [2.2, 1.545],
            [1.225, 1.545],
            [1.225, 0.8],
          ],
          'aro',
          { zone: ['side'], deep: 0.9 },
        ),
      ),
      b.cut(
        'y',
        1,
        [
          [2.41, -1],
          [2.41, 1],
          [3.4, 1],
          [3.4, -1],
        ],
        'aro',
        { nmin: 0.02, deep: 1.535, zone: ['side', 'front', 'roof'] },
      )),
    b.both(s => {
      b.strip(
        'gap',
        'z',
        s,
        [
          [2.21, 1.27],
          [2.2, 1.6],
          [2.045, 2.235],
          [1.24, 2.235],
          [1.215, 1.55],
          [1.215, 0.86],
          [1.6, 0.86],
        ],
        0.009,
        0,
        { step: 0.035 },
      );
      for (let y of [1.3, 1.53]) {
        let h = b.at('z', s, 2.225, y);
        y < 1.4 || b.box('paint2t', [2.225, y, h.p[2] + s * 0.01], [0.035, 0.06, 0.024], 0.007);
      }
      (b.strip(
        'paint2t',
        'z',
        s,
        [
          [2.19, 2.2],
          [2.09, 2.285],
          [1.9, 2.292],
          [1.3 - E, 2.292],
          [1.17 - E, 2.26],
        ],
        0.018,
        0.022,
        { step: 0.06 },
      ),
        b.strip(
          'paint2t',
          'z',
          s,
          [
            [2.18, 1.555],
            [1.09 - E, 1.555],
          ],
          0.02,
          0.007,
          { step: 0.08 },
        ));
    }),
    handle(b, 1.33, 1.47, 'chrome', 0.14),
    b.strip(
      'paint2t',
      'x',
      1,
      sym([
        [0.02, 2.3],
        [0.35, 2.297],
        [0.62, 2.28],
      ]).sort((a, c) => a[0] - c[0]),
      0.016,
      0.014,
    ),
    b.box('dk2', [2.33, 1.745, 0], [0.05, 0.025, 1], 0.01),
    wiper(b, 1, 0.3, 1.755, -0.02, 1.99),
    wiper(b, 1, -0.34, 1.755, -0.64, 1.96),
    b.both(s => espelho(b, 2.17, 1.92, 0.975, s)),
    b.both(s => {
      (tubo(
        b,
        'aro',
        [
          [1.42, 0.66, s * 1],
          [1.4, 0.46, s * 1.04],
          [1.06, 0.46, s * 1.04],
          [1.04, 0.66, s * 1],
        ],
        0.014,
        8,
      ),
        cx(b, 'ferro', 1.23, 0.465, s * 0.97, 0.32, 0.02, 0.14, 0.004),
        cx(b, 'ferro', 1.22, 0.7, s * 0.8, 0.46, 0.16, 0.012, 0));
    }),
    bumper(b, 'aro', 1, {
      x: 3.47,
      w: 1.15,
      r: 0.2,
      ret: 0.42,
      bow: 0.05,
      y: 0.68,
      prof: [
        [-0.03, -0.105],
        [0, -0.115],
        [0.012, -0.105],
        [0.018, -0.06],
        [0.018, 0.06],
        [0.012, 0.105],
        [0, 0.115],
        [-0.03, 0.105],
      ],
    }),
    b.both(s => {
      (cx(b, 'ferro', 3.3, 0.66, s * 0.43, 0.22, 0.12, 0.03, 0),
        b.lathe(
          'ferro',
          [
            [0, 0.02],
            [0.03, 0.018],
            [0.034, 0],
          ],
          [3.484, 0.68, s * 0.43],
          [1, 0, 0],
          12,
        ));
    }),
    plate(b, 3.5, 0.68, 1),
    cx(b, 'preto', 3.05, 0.77, 0, 0.34, 0.03, 1.7, 0),
    (b.int = { dx: 2.22, dy: 1.62, w: 0.9, fy: 1.05, sy: 1.24, sx: 1.5 }),
    b.box('painel', [2.22, 1.56, 0], [0.24, 0.2, 1.72], 0.05),
    wheelSt(b, 2.02, 1.6, -0.46, 0.235, 1.35));
  for (let [z, w] of [
    [-0.46, 0.52],
    [0.3, 0.85],
  ])
    (b.box('seat', [1.5, 1.24, z], [0.48, 0.16, w], 0.05), b.box('seat', [1.24, 1.53, z], [0.13, 0.5, w], 0.05));
  (cx(b, 'dark', 1.55, 1.02, 0, 1.15, 0.04, 1.1, 0),
    bau && b.box('seat', [0.82, 1.22, 0], [0.5, 0.22, 1.8], 0.05),
    chassi(b, {
      x0: bau ? -5.8 : -3.42,
      x1: 3.17,
      y: 0.8,
      h: 0.2,
      z: 0.42,
      tr: [3.05, 2.2, 1.2, 0.3, -0.7, -1.5, -2.4, -3.35, ...(bau ? [-4.2, -5.1, -5.7] : [])],
      FX: FX,
      RX: RX,
      R: R,
      tf: 0.95,
      tt: 0.92,
      Lf: 0.92,
      Lt: 1.4,
      kd: 1,
      xc: 1.15,
    }),
    b.lathe(
      'aro',
      [
        [0, 0],
        [0.2, 0.004],
        [0.215, 0.02],
        [0.215, 0.68],
        [0.2, 0.696],
        [0, 0.7],
      ],
      [0.05, 0.72, 0.72],
      [1, 0, 0],
      26,
    ));
  for (let x of [0.2, 0.6]) b.geo('ferro', new THREE.CylinderGeometry(0.219, 0.219, 0.035, 26, 1, !0).rotateZ(PI / 2), [x, 0.72, 0.72]);
  if (
    (cil(b, 'ferro', [0.62, 0.94, 0.72], [0, 1, 0], 0.035, 0.04, 12),
    cil(b, 'ferrug', [0.45, 0.66, -0.6], [1, 0, 0], 0.11, 0.75, 18),
    tubo(
      b,
      'ferrug',
      [
        [1.4, 0.7, -0.35],
        [0.95, 0.66, -0.52],
        [0.8, 0.66, -0.6],
      ],
      0.035,
      10,
    ),
    tubo(
      b,
      'ferrug',
      [
        [0.1, 0.66, -0.6],
        [-0.25, 0.66, -0.62],
        [-0.42, 0.62, -0.8],
        [-0.45, 0.6, -1.02],
      ],
      0.035,
      10,
    ),
    cx(b, 'blk', 0.02 - 0.55, 0.78, 0.6, 0.34, 0.26, 0.3, 0.015),
    bau)
  ) {
    bauFrio(b);
    for (let q of [-3.38, -4.46]) {
      cil(b, 'fren', [q, R, 0], [0, 0, 1], 0.07, 1.84, 14);
      for (let s of [1, -1]) feixe(b, q, s * 0.44, 0.95, R + 0.13, 6, 0.075);
    }
  } else
    (carroceria(b, { x0: -3.44, x1: 0.93, y: 1.2, w: 1.14, yc: 0.9, zc: 0.42, tab: 0.145, nt: 3, malhal: 0.88, folhas: 2, fue: 8 }),
      traseira(b, -3.4, 0.93, 0.95));
  (bau && traseira(b, -5.78, 0.93, 0.95),
    b.both(s => {
      (cx(b, 'blk', bau ? -5.7 : RX - 0.72, 0.78, s * 0.87, 0.012, 0.62, 0.56, 0),
        cx(b, 'ferro', bau ? -5.68 : RX - 0.7, 1.09, s * 0.87, 0.04, 0.04, 0.56, 0));
    }));
  let fr = rodaCam(R, 0.235, 0.272, { m: bau ? 'bloco' : 'aro', nut: 10, pc: 0.15, cu: 0.105, fur: 8 }),
    tr = rodaCam(R, 0.235, 0.272, { m: bau ? 'bloco2' : 'aro', nut: 10, pc: 0.15, cu: 0.105, fur: 8, dupla: 0.155 }),
    G = fin(b, bau ? 'm1113b' : 'm1113', {
      R: R,
      FX: FX,
      RX: RX,
      tail: new V3(-0.45, 0.6, -1.04),
      plate: bau ? 'ABC-1980' : 'ABC-1977',
      black: 0,
      forro: [1 - E, 2.38, 1.4],
      rodas: [
        [FX, 0.94, fr],
        [FX, -0.94, fr],
        ...(bau ? [RX, -3.38, -4.46] : [RX]).flatMap(x => [
          [x, 0.87, tr],
          [x, -0.87, tr],
        ]),
      ].map(([x, z, geos]) => ({ x: x, z: z, R: R, geos: geos })),
    });
  for (let s of [1, -1]) {
    let h = b.at('z', s, 2.84, 1.52);
    dizer(
      G,
      'L-1113',
      0.24,
      0.058,
      h.p.map((c, i) => c + h.n[i] * 0.01),
      h.n,
      '#eeeeea',
      'bold #px Arial,sans-serif',
    );
  }
  if (bau)
    for (let s of [1, -1]) {
      let ry = s > 0 ? 0 : PI;
      (quadro(G, 2.3, 1.55, [-3.35, 2.74, s * 1.236], ry, 1024, 690, x => {
        (x.translate(60, -60),
          x.scale(1.14, 1.14),
          sadia(x, '#b3322c', '#241d20', 1),
          (x.fillStyle = '#2a2224'),
          (x.font = 'bold 36px Arial,sans-serif'),
          (x.textAlign = 'left'),
          x.fillText('PADR\xC3O DE QUALIDADE', 350, 642, 415));
      }),
        quadro(G, 1.45, 0.36, [-3.45, 1.6, s * 1.256], ry, 1024, 254, x => {
          ((x.fillStyle = '#eceadf'),
            x.fillRect(0, 0, 1024, 254),
            (x.fillStyle = '#2b3338'),
            (x.textAlign = 'center'),
            (x.font = 'bold 84px Arial,sans-serif'),
            x.fillText('TRANS RODO PANORAMA', 512, 118, 960),
            (x.font = 'bold 56px Arial,sans-serif'),
            x.fillText('CONC\xD3RDIA - SC', 512, 200, 700));
        }));
      let h = b.at('z', s, 1.62, 1.33) ?? { p: [1.62, 1.33, s * 1.02] };
      quadro(G, 0.35, 0.38, [1.45, 1.345, h.p[2] + s * 0.012], ry, 512, 568, brasao);
    }
  return G;
}
function quadro(G, w, h, p, ry, W, H, f) {
  if (typeof document > 'u') return;
  const c = document.createElement('canvas');
  ((c.width = W), (c.height = H));
  const x = c.getContext('2d');
  f(x);
  const t = new THREE.CanvasTexture(c);
  ((t.colorSpace = THREE.SRGBColorSpace), (t.anisotropy = 4));
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), S('#ffffff', 0.45, 0, { map: t, transparent: !0, depthWrite: !1 }));
  (m.position.set(...p), (m.rotation.y = ry), (m.name = 'nome'), (m.raycast = () => {}), (m.userData.bra = f == brasao), G.add(m));
}
// no graneleiro o brasao da porta leva a marca nova
function brasaoNovo(t) {
  let k;
  t.traverse(m => {
    if (!m.userData.bra) return;
    if (!k) {
      const c = document.createElement('canvas');
      ((c.width = 512), (c.height = 568), brasao(c.getContext('2d'), 1));
      k = m.material.clone();
      ((k.map = new THREE.CanvasTexture(c)), (k.map.colorSpace = THREE.SRGBColorSpace), (k.map.anisotropy = 4));
    }
    m.material = k;
  });
}
const brasao = (x, nova) => {
  ((x.fillStyle = '#c4604f'), x.fillRect(30, 10, 452, 118), (x.fillStyle = '#9c2a1c'));
  for (let i = 0; i < 4; i++) (x.beginPath(), x.arc(87 + i * 113, 69, 46, 0, 7), x.fill());
  (x.beginPath(),
    x.moveTo(30, 146),
    x.lineTo(482, 146),
    x.lineTo(482, 330),
    x.quadraticCurveTo(476, 470, 256, 545),
    x.quadraticCurveTo(36, 470, 30, 330),
    x.fill(),
    nova === 1 ? cabeSadia(x, 256, 300, 390, 190, '#f2efe6', '#f2efe6') : (x.translate(62, 150), x.scale(0.52, 0.42), sadia(x, '#f2efe6', '#f2efe6', 0)));
};
// marca antiga da Sadia: fica so nos caminhoes frigorificos antigos, a pedido do dono do jogo
function sadia(x, cor, corS, listra) {
  ((x.strokeStyle = cor), (x.lineWidth = 66), (x.lineCap = 'butt'), (x.lineJoin = 'round'));
  const q = (...p) => {
      (x.beginPath(), x.moveTo(p[0], p[1]));
      for (let i = 2; i < p.length; i += 4) x.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]);
      x.stroke();
    },
    l = (a, b, c2, d) => {
      (x.beginPath(), x.moveTo(a, b), x.lineTo(c2, d), x.stroke());
    };
  for (const o of [0, 372])
    (q(284 + o, 356, 280 + o, 284, 322 + o, 284, 364 + o, 284, 364 + o, 340),
      l(364 + o, 335, 364 + o, 586),
      q(360 + o, 412, 288 + o, 425, 288 + o, 484, 288 + o, 556, 322 + o, 552, 350 + o, 548, 364 + o, 505));
  if (
    (l(512, 155, 512, 586),
    q(512, 320, 505, 284, 478, 284, 442, 284, 442, 350),
    l(442, 345, 442, 495),
    q(442, 490, 442, 554, 478, 554, 505, 554, 512, 515),
    l(590, 270, 590, 586),
    listra)
  ) {
    ((x.globalCompositeOperation = 'destination-out'), (x.fillStyle = '#000'));
    for (let y = 150; y < 600; y += 20) x.fillRect(225, y, 600, 6.5);
    x.globalCompositeOperation = 'source-over';
  }
  ((x.fillStyle = corS), x.beginPath(), x.ellipse(588, 206, 25, 42, 0, 0, 7), x.fill());
  const c = new THREE.CatmullRomCurve3(
      [
        [276, 122, 3],
        [244, 104, 20],
        [190, 100, 20],
        [140, 132, 17],
        [110, 190, 9],
        [105, 250, 8],
        [126, 312, 12],
        [175, 364, 18],
        [230, 410, 17],
        [268, 465, 12],
        [281, 525, 10],
        [262, 588, 16],
        [212, 614, 18],
        [158, 586, 13],
        [118, 526, 2],
      ].map(p => new V3(...p)),
    ).getPoints(90),
    A = [],
    B2 = [];
  (c.forEach((p, i) => {
    const a = c[max(0, i - 1)],
      d = c[min(90, i + 1)],
      L = hypot(d.x - a.x, d.y - a.y) || 1,
      nx = -(d.y - a.y) / L,
      ny = (d.x - a.x) / L;
    (A.push([p.x + nx * p.z, p.y + ny * p.z]), B2.unshift([p.x - nx * p.z, p.y - ny * p.z]));
  }),
    x.beginPath(),
    [...A, ...B2].forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))),
    x.fill());
}
const m1113 = () => mb(!1);
const m1113b = () => mb(!0);
function bauFrio(b, o = {}) {
  mat();
  const {
      x0 = -5.8,
      x1 = 0.36,
      y0 = 1.24,
      y1 = 3.52,
      w = 1.215,
      ys = 1.92,
      nerv,
      a = 1.92,
      y2 = 2.72,
      y3 = 3.44,
      z = 1.02,
      tp = 0.12,
      yl = 1.07,
    } = o,
    M = mats(),
    xm = (x0 + x1) / 2,
    L = x1 - x0;
  ((M.bauB ??= S('#d4d3cb', 0.42, 0.1)), (M.bauC ??= S('#e9e1c4', 0.45, 0.05)));
  const bc = nerv ? 'bauC' : 'bauB';
  if ((cx(b, bc, xm, (y0 + y1) / 2, 0, L, y1 - y0, w * 2, 0.03), nerv))
    for (const s of [1, -1]) {
      const n = Math.round((y1 - y0 - 0.1) / 0.078),
        h = (y1 - y0 - 0.1) / n;
      for (let i = 0; i < n; i++) {
        const Y = y0 + 0.04 + i * h,
          m = Y + h / 2 < ys ? 'paint2t' : bc,
          P = [
            [0, 2e-3],
            [0.3, 2e-3],
            [0.42, 0.018],
            [0.86, 0.018],
            [1, 2e-3],
          ];
        for (let k = 0; k < 4; k++) {
          const [u, d] = P[k],
            [v, e] = P[k + 1],
            l = hypot((v - u) * h, e - d),
            N = [0, (d - e) / l, (s * (v - u) * h) / l],
            q = (x, t, g) => ({ p: [x, Y + t * h, s * (w + g)], n: N });
          b.quad(m, q(x0 + 0.03, u, d), q(x1 - 0.03, u, d), q(x1 - 0.03, v, e), q(x0 + 0.03, v, e));
        }
      }
      for (const y of [y0 + 0.01, y1 - 0.03]) cx(b, y > ys ? bc : 'steel', xm, y, s * (w + 0.01), L + 0.01, 0.07, 0.04, 6e-3);
      for (const x of [x0 + 0.015, x1 - 0.015]) cx(b, bc, x, (y0 + y1) / 2, s * (w + 4e-3), 0.05, y1 - y0, 0.045, 6e-3);
    }
  else
    for (const s of [1, -1]) {
      cx(b, 'paint2t', xm, (y0 + ys) / 2, s * (w + 4e-3), L - 0.02, ys - y0, 0.012, 0);
      for (let i = 0; i < 9; i++) cx(b, 'paint2t', xm, y0 + 0.04 + i * 0.076, s * (w + 0.012), L - 0.03, 0.034, 0.02, 6e-3);
      for (const y of [y0, y1 - 0.02]) cx(b, 'steel', xm, y, s * (w + 6e-3), L + 0.01, 0.05, 0.03, 6e-3);
      for (const x of [x0 + 0.01, x1 - 0.01]) cx(b, 'steel', x, (y0 + y1) / 2, s * (w - 4e-3), 0.05, y1 - y0, 0.035, 6e-3);
      for (let i = 1; i < 6; i++) cx(b, 'gap', lerp(x0, x1, i / 6), (ys + y1) / 2, s * (w + 1e-3), 6e-3, y1 - ys - 0.05, 3e-3, 0);
    }
  (cx(b, 'gap', x0 - 2e-3, (y0 + y1) / 2, 0, 4e-3, y1 - y0 - 0.1, 0.012, 0),
    cx(b, 'paint2t', x0 - 4e-3, (y0 + ys) / 2, 0, 0.01, ys - y0 - 0.06, w * 2 - 0.1, 0),
    b.both(s => {
      for (const z2 of [0.16, 0.3]) cil(b, 'steel', [x0 - 0.035, (y0 + y1) / 2, s * z2], [0, 1, 0], 0.012, y1 - y0 - 0.16, 10);
      for (const y of [y0 + 0.25, y0 + (y1 - y0) * 0.42, y0 + (y1 - y0) * 0.73, y1 - 0.25])
        (cx(b, 'steel', x0 - 0.015, y, s * (w - 0.13), 0.025, 0.07, 0.26, 6e-3),
          cx(b, 'ferro', x0 - 0.03, y, s * 0.23, 0.03, 0.05, 0.22, 6e-3));
    }),
    yl && b.both(s => cx(b, 'ferro', xm, yl, s * 0.42, L - 0.1, 0.28, 0.07, 0)));
  for (let i = 0; i <= 10; i++) cx(b, 'ferro', lerp(x0 + 0.1, x1 - 0.1, i / 10), y0 - 0.05, 0, 0.06, 0.09, w * 2 - 0.08, 0);
  const yb = (y2 + 0.12 + y3 - tp) / 2,
    hb = y3 - tp - y2 - 0.12,
    nb = Math.round((hb - 0.08) / 0.05);
  (cx(b, bc, (x1 + a) / 2, (y2 + y3) / 2, 0, a - x1, y3 - y2, z * 2, 0.04),
    cx(b, 'preto', a + 2e-3, yb, 0, 6e-3, hb, z * 2 - 0.34, 0),
    cx(b, bc, a + 8e-3, yb, 0, 0.02, hb + 0.04, 0.06, 0));
  for (let i = 0; i < nb; i++) cx(b, 'steel', a + 6e-3, yb - hb / 2 + 0.04 + i * 0.05, 0, 6e-3, 0.01, z * 2 - 0.36, 0);
  (b.both(s => {
    cx(b, 'preto', a - 0.36, (y2 + y3) / 2 + 0.02, s * (z + 1e-3), 0.42, 0.4, 6e-3, 0);
    for (let i = 0; i < 7; i++) cx(b, 'steel', a - 0.36, y2 + 0.22 + i * 0.052, s * (z + 4e-3), 0.4, 0.01, 6e-3, 0);
  }),
    tubo(
      b,
      'steel',
      [
        [x1 + 0.02, y2 + 0.1, -1],
        [x1 + 0.06, y2 - 0.52, -1.05],
        [x1 + 0.04, 1.3, -1],
      ],
      0.025,
      8,
    ));
}
function f4000() {
  mat();
  let b = new B(),
    R = 0.39,
    FX = 2.3,
    RX = -1.88;
  b.c = { R: R, ax: [FX, RX], ar: 0.5 };
  let lat = pf([
      [0.56, 0.945],
      [0.62, 0.972],
      [0.8, 0.984],
      [1, 0.99],
      [1.075, 1],
      [1.105, 0.998],
      [1.135, 0.978],
      [1.2, 0.962],
      [1.26, 0.938],
    ]),
    N = (y, xf, xr, w, rf, rr, bow, o2) => ({ y: y, xf: xf, xr: xr, w: w, rf: rf, rr: rr, bow: bow, ...o2 });
  cabine(
    b,
    [
      ...[0.56, 0.58, 0.62, 0.8, 0.95, 1.04, 1.075, 1.105, 1.135, 1.2, 1.24].map(y => N(y, 1.62, 0.27, lat(y), 0.02, 0.07, 0)),
      N(1.262, 1.66, 0.27, 0.93, 0.06, 0.08, 0.03),
      N(1.285, 1.72, 0.275, 0.905, 0.14, 0.08, 0.06),
      N(1.3, 1.735, 0.278, 0.897, 0.17, 0.085, 0.07),
      N(1.45, 1.625, 0.29, 0.873, 0.16, 0.09, 0.065),
      N(1.6, 1.515, 0.302, 0.848, 0.15, 0.095, 0.06),
      N(1.75, 1.405, 0.315, 0.822, 0.14, 0.1, 0.055),
      N(1.835, 1.34, 0.325, 0.806, 0.14, 0.105, 0.05),
      N(1.87, 1.325, 0.33, 0.797, 0.14, 0.11, 0.05),
      N(1.9, 1.29, 0.35, 0.775, 0.14, 0.12, 0.045),
      N(1.925, 1.235, 0.39, 0.735, 0.14, 0.13, 0.04),
      N(1.937, 1.18, 0.43, 0.69, 0.14, 0.14, 0.035),
    ],
    0.035,
  );
  let top = x => lerp(1.3, 1.262, smooth(1.6, 3, x)),
    sec = (x, k = 0) => {
      let T = top(x) - 1.262,
        q = 1 - k * 0.05;
      return [
        ...[0.56, 0.58, 0.62, 0.72, 0.82, 0.92, 1, 1.04, 1.075, 1.105, 1.135, 1.17].map(y => [
          lat(y) * (1 - 0.012 * smooth(1.8, 3, x)) - k * 0.022,
          y,
        ]),
        [0.952 - k * 0.025, 1.2 + T * 0.6],
        [0.925 - k * 0.02, 1.228 + T - k * 0.008],
        [0.88, 1.243 + T - k * 0.018],
        [0.8, 1.246 + T - k * 0.022],
        [0.745, 1.243 + T - k * 0.022],
        [0.738, 1.238 + T - k * 0.022],
        [0.728, 1.256 + T - k * 0.024],
        [0.69, 1.275 + T - k * 0.028],
        [0.6, 1.285 + T - k * 0.03],
        [0.42, 1.292 + T - k * 0.03],
        [0.36, 1.293 + T - k * 0.03],
        [0.33, 1.305 + T - k * 0.03],
        [0.18, 1.312 + T - k * 0.03],
        [0, 1.314 + T - k * 0.03],
      ];
    },
    cs = [];
  for (let x = 1.6; x < 2.95; x += 0.075) cs.push({ x: x, pts: sec(x) });
  for (let [x, k] of [
    [2.97, 0],
    [3, 0.15],
    [3.022, 0.5],
    [3.032, 1],
  ])
    cs.push({ x: x, pts: sec(x, k) });
  for (let q of cs) q.dx = z => 0.03 * smooth(2.4, 3, q.x) * (z / 0.95) ** 2;
  (casco(b, cs, 'side', [2.3, 0.8, 0], {}, 'front'), b.normals(32));
  {
    let q = b.bk.dark?.p.length ?? 0;
    arch(b, FX, 0.475, { y: 0.43, ry: 0.475, y0: 0.555, lip: 0.03 });
    let p = b.bk.dark.p;
    for (let i = q + 1; i < p.length; i += 3) p[i] = max(p[i], 0.55);
  }
  (cx(b, 'dark', 2.35, 0.85, 0, 1.2, 0.62, 0.95, 0), cx(b, 'dark', 1.6, 0.9, 0, 0.02, 0.6, 1.8, 0));
  let X = z => 3.032 - 0.03 * (z / 0.95) ** 2,
    ga = [0.795, 1.165];
  b.cut(
    'x',
    1,
    rpoly(
      sym([
        [0.915, ga[1], 0.02],
        [0.915, ga[0], 0.02],
      ]),
      0.02,
    ),
    'preto',
    { zone: ['front'], nmin: 0.05 },
  );
  let quad = (z0, z1, y0, y1, m, e, pr) => {
    for (let y of [y0, y1]) cx(b, m, X((z0 + z1) / 2) + pr / 2 - 0.004, y, (z0 + z1) / 2, pr, e, abs(z1 - z0) + e, 0.003);
    for (let z of [z0, z1]) cx(b, m, X(z) + pr / 2 - 0.004, (y0 + y1) / 2, z, pr, y1 - y0, e, 0.003);
  };
  quad(-0.915, 0.915, ga[0], ga[1], 'grade', 0.022, 0.034);
  for (let i = 1; i < 9; i++) {
    if (i === 4 || i === 5) continue;
    let y = lerp(ga[0], ga[1], i / 9);
    cx(b, 'plast', X(0) + 0.004, y, 0, 0.02, 0.016, 1.17, 0.003);
  }
  for (let i = -7; i <= 7; i++) for (let s of [1, -1]) cx(b, 'plast', X(0) - 0.002, 0.98 + s * 0.114, i * 0.078, 0.014, 0.118, 0.008, 0);
  (cx(b, 'plast', X(0) + 0.006, 0.98, 0, 0.02, 0.098, 1.17, 0.004),
    [...'FORD'].forEach((c, i) => letra(b, 'grade', c, X(0) + 0.021, 0.98, 0.36 - i * 0.24, 0.125, 0.074, 0.017, 0.014)),
    b.both(s => {
      let z = s * 0.755;
      {
        let f = new THREE.Shape(
          [
            [-0.145, -0.165],
            [0.145, -0.165],
            [0.145, 0.165],
            [-0.145, 0.165],
          ].map(q => new THREE.Vector2(...q)),
        );
        (f.holes.push(new THREE.Path(circ(0, 0.015, 0.099, 24).map(q => new THREE.Vector2(...q)))),
          b.geo('plast', new THREE.ExtrudeGeometry(f, { depth: 0.02, bevelEnabled: !1 }), [X(0.755) - 0.016, 0.98, z], [1, 0, 0]),
          b.cut('x', 1, circ(z, 0.995, 0.098, 20), null, { from: 'preto', zone: ['front'], nmin: 0.05 }),
          b.geo('preto', new THREE.CylinderGeometry(0.102, 0.102, 0.09, 20, 1, !0).rotateZ(PI / 2), [X(0.755) - 0.05, 0.995, z]));
      }
      (quad(z - 0.145, z + 0.145, 0.82, 1.14, 'grade', 0.014, 0.04),
        roundLamp(b, [X(0.755) + 0.012, 0.995, z], 0.088, [1, 0, 0], { rim: 0.016, nocut: 1 }));
    }),
    b.both(s => {
      let z = s * 0.74;
      (b.box('grade', [X(0.74) + 0.004, 0.715, z], [0.02, 0.08, 0.23], 0.008),
        b.box('amber', [X(0.74) + 0.012, 0.715, z], [0.02, 0.06, 0.208], 0.008));
    }),
    b.strip(
      'gap',
      'x',
      1,
      [
        [-0.93, 1.19],
        [0.93, 1.19],
      ],
      0.008,
      0,
    ),
    b.both(s => {
      b.strip(
        'gap',
        'y',
        1,
        [
          [1.66, s * 0.742],
          [3, s * 0.742],
        ],
        0.009,
        0,
        { step: 0.08 },
      );
    }),
    b.both(s => {
      (b.strip(
        'gap',
        'z',
        s,
        [
          [1.655, 1.235],
          [1.625, 1.225],
          [1.6, 1.12],
          [1.6, 0.6],
        ],
        0.009,
        0,
        { step: 0.035 },
      ),
        b.strip(
          'gap',
          'z',
          s,
          [
            [1.545, 0.61],
            [1.545, 1.24],
            [1.56, 1.3],
            [1.335, 1.855],
            [0.6, 1.855],
            [0.565, 1.72],
            [0.565, 0.61],
            [1.545, 0.61],
          ],
          0.008,
          0,
          { step: 0.035 },
        ),
        b.strip(
          'grade',
          'z',
          s,
          [
            [2.97, 1.088],
            [0.29, 1.088],
          ],
          0.016,
          0.008,
          { step: 0.1 },
        ),
        b.strip(
          'paint2t',
          'z',
          s,
          [
            [1.66, 1.42],
            [1.34, 1.878],
            [1.2, 1.89],
            [0.5, 1.888],
            [0.36, 1.87],
          ],
          0.014,
          0.018,
          { step: 0.06 },
        ));
    }),
    windowX(
      b,
      1,
      rpoly(
        sym([
          [0.655, 1.815, 0.06],
          [0.757, 1.372, 0.07],
        ]),
        0.06,
        6,
      ),
      { raw: 1, rub: 0.02, min: 1.2 },
    ),
    windowX(
      b,
      -1,
      sym([
        [0.6, 1.78, 0.05],
        [0.62, 1.4, 0.05],
      ]),
      { rub: 0.018 },
    ),
    windowS(
      b,
      [
        [1.5, 1.325, 0.03],
        [1.325, 1.805, 0.05],
        [0.635, 1.805, 0.05],
        [0.625, 1.325, 0.04],
      ],
      { rub: 0.014 },
    ),
    b.both(s =>
      b.strip(
        'blk',
        'z',
        s,
        [
          [1.255, 1.33],
          [1.255, 1.8],
        ],
        0.02,
        0.009,
      ),
    ),
    handle(b, 0.68, 1.18, 'chrome', 0.13),
    b.both(s => espelho(b, 1.45, 1.52, 0.885, s)),
    wiper(b, 1, 0.3, 1.362, -0.02, 1.54),
    wiper(b, 1, -0.32, 1.362, -0.6, 1.52),
    b.box('dk2', [1.755, 1.3, 0], [0.1, 0.012, 0.9], 0.005),
    bumper(b, 'aro', 1, {
      x: 3.15,
      w: 0.985,
      r: 0.06,
      ret: 0.13,
      bow: 0.01,
      y: 0.585,
      prof: [
        [-0.02, -0.085],
        [0, -0.09],
        [0.01, -0.08],
        [0.01, 0.08],
        [0, 0.09],
        [-0.02, 0.085],
      ],
    }),
    b.both(s => cx(b, 'ferro', 3.01, 0.58, s * 0.4, 0.22, 0.09, 0.05, 0)),
    plate(b, 3.168, 0.585, 1),
    cx(b, 'preto', 3, 0.61, 0, 0.04, 0.12, 1.7, 0),
    b.both(s => {
      cx(b, 'ferro', 1.05, 0.47, s * 0.87, 0.85, 0.025, 0.2, 0.006);
      for (let x of [0.75, 1.35]) cx(b, 'ferro', x, 0.5, s * 0.7, 0.04, 0.06, 0.3, 0);
    }),
    (b.int = { dx: 1.52, dy: 1.27, w: 0.84, fy: 0.67, sy: 0.93, sx: 0.82 }),
    b.box('painel', [1.52, 1.22, 0], [0.25, 0.16, 1.62], 0.04),
    wheelSt(b, 1.32, 1.27, -0.4, 0.205, 1),
    b.box('seat', [0.82, 0.93, 0], [0.5, 0.16, 1.5], 0.05),
    b.box('seat', [0.55, 1.22, 0], [0.14, 0.52, 1.5], 0.05),
    cx(b, 'dark', 0.95, 0.64, 0, 1.3, 0.03, 1.75, 0),
    chassi(b, {
      x0: -3.08,
      x1: 3,
      y: 0.6,
      h: 0.16,
      z: 0.4,
      tr: [2.9, 1.9, 1, 0.2, -0.7, -1.6, -2.4, -3],
      FX: FX,
      RX: RX,
      R: R,
      tf: 0.82,
      tt: 0.8,
      Lf: 1.05,
      Lt: 1.3,
      kd: 0.85,
      xc: 1,
    }),
    b.box('blk', [-0.3, 0.55, 0.66], [0.85, 0.3, 0.38], 0.04),
    cil(b, 'ferro', [-0.1, 0.72, 0.78], [0, 1, 0], 0.03, 0.04, 12),
    cil(b, 'ferrug', [-0.1, 0.5, -0.58], [1, 0, 0], 0.085, 0.65, 16),
    tubo(
      b,
      'ferrug',
      [
        [1.2, 0.52, -0.3],
        [0.6, 0.5, -0.5],
        [0.2, 0.5, -0.58],
      ],
      0.028,
      10,
    ),
    tubo(
      b,
      'ferrug',
      [
        [-0.4, 0.5, -0.58],
        [-0.75, 0.5, -0.6],
        [-0.98, 0.46, -0.76],
        [-1.02, 0.44, -0.98],
      ],
      0.028,
      10,
    ),
    carroceria(b, { x0: -3.12, x1: 0.14, y: 0.95, w: 1.025, yc: 0.68, zc: 0.4, tab: 0.13, nt: 3, malhal: 0.74, folhas: 1, fue: 5 }),
    traseira(b, -3.08, 0.74, 0.85),
    b.both(s => {
      (cx(b, 'blk', RX - 0.56, 0.6, s * 0.77, 0.01, 0.46, 0.46, 0), cx(b, 'ferro', RX - 0.54, 0.835, s * 0.77, 0.03, 0.03, 0.46, 0));
    }));
  let o = { nut: 6, pc: 0.11, cu: 0.076, fur: 6 },
    fr = rodaCam(R, 0.195, 0.215, o),
    tr = rodaCam(R, 0.195, 0.215, { ...o, dupla: 0.122 }),
    G = fin(b, 'f4000', {
      R: R,
      FX: FX,
      RX: RX,
      tail: new V3(-1.02, 0.44, -1),
      plate: 'ABC-1982',
      black: 0,
      forro: [0.2, 1.7, 0.72],
      rodas: [
        [FX, 0.83, fr],
        [FX, -0.83, fr],
        [RX, 0.77, tr],
        [RX, -0.77, tr],
      ].map(([x, z, geos]) => ({ x: x, z: z, R: R, geos: geos })),
    });
  for (let s of [1, -1]) dizer(G, 'F-4000', 0.3, 0.07, [1.86, 1.015, s * 1], s > 0 ? 0 : PI, '#e6e6e2', 'bold #px Arial,sans-serif');
  return G;
}
function valmet() {
  mat();
  const b = new B(),
    R = 0.7,
    Rf = 0.37,
    FX = 1.05,
    RX = -0.9;
  b.c = { R, ax: [FX, RX], ar: 0.8 };
  const pc = (w, y0, y1, r) => {
      const o = [
        [w - 4e-3, y0],
        [w, y0 + 0.02],
        [w, lerp(y0, y1 - r, 0.35)],
        [w - 2e-3, lerp(y0, y1 - r, 0.7)],
        [w - 6e-3, y1 - r],
      ];
      for (let i = 1; i <= 6; i++) {
        const a = ((i / 6) * PI) / 2;
        o.push([w - 6e-3 - r + r * cos(a), y1 - r + r * sin(a)]);
      }
      for (const k of [0.66, 0.33, 0]) o.push([(w - 6e-3 - r) * k, y1 + 0.012 * (1 - k * k)]);
      return o;
    },
    cs = [];
  for (const x of [0.06, 0.2, 0.35, 0.5, 0.65, 0.8, 0.95, 1.1, 1.25, 1.36])
    cs.push({ x, pts: pc(0.262 - 0.01 * smooth(0.3, 1.4, x), 1.03, 1.455 - 0.045 * smooth(0.2, 1.45, x), 0.065) });
  casco(b, cs, 'side', [0.7, 1.1, 0], null);
  const nz = [];
  for (const [x, k] of [
    [1.36, 0],
    [1.42, 0],
    [1.47, 0.1],
    [1.492, 0.45],
    [1.5, 1],
  ])
    nz.push({ x, pts: pc(0.258 - k * 0.014, 0.8, 1.42 - k * 0.016, 0.065) });
  casco(b, nz, 'side', [1.3, 1.1, 0], {}, 'front');
  const pn = [];
  for (const [x, k] of [
    [-0.12, 1],
    [-0.105, 0.2],
    [-0.08, 0],
    [0.05, 0],
  ])
    pn.push({ x, pts: pc(0.285 - k * 0.014, 1, 1.475 - k * 0.012, 0.07) });
  casco(b, pn, 'side', [0, 1.2, 0], null);
  for (const s of [1, -1]) {
    const q = pn[0].pts;
    pele(
      b,
      q.map(p => Array.from({ length: 5 }, (_, k) => [-0.12, p[1], p[0] * (1 - k / 4) * s])),
      'rear',
      [0.2, 1.2, 0],
    );
    const u = pn[3].pts,
      v = cs[0].pts;
    pele(
      b,
      u.map((p, i) => [
        [0.05, p[1], p[0] * s],
        [0.0601, v[i][1], v[i][0] * s],
      ]),
      'side',
      [-0.4, 1.2, 0],
    );
  }
  const cont = crv(
      [
        [-0.13, 0.84],
        [-0.155, 1.05],
        [-0.24, 1.26],
        [-0.4, 1.43],
        [-0.62, 1.52],
        [-0.9, 1.545],
        [-1.18, 1.5],
        [-1.42, 1.38],
        [-1.59, 1.19],
        [-1.66, 0.99],
      ],
      4,
    ),
    n = 30,
    C = rs(cont, n),
    base = i => {
      const t = i / n;
      return [lerp(-0.33, -1.42, t), 0.8 + 0.06 * sin(t * PI)];
    };
  for (const s of [1, -1]) {
    const G2 = [];
    for (let i = 0; i <= n; i++) {
      const p = C[max(0, i - 1)],
        q = C[min(n, i + 1)],
        l = hypot(q[0] - p[0], q[1] - p[1]),
        nx = ((q[1] - p[1]) / l) * -1,
        ny = (q[0] - p[0]) / l,
        sg = -1,
        r = 0.05,
        row = [],
        bs = base(i),
        P = (d, z) => [C[i][0] + nx * d, C[i][1] + ny * d, z * s],
        e = P(r, 0.455);
      for (let k = 0; k <= 4; k++) row.push([lerp(bs[0], e[0], k / 4.6), lerp(bs[1], e[1], k / 4.6), 0.455 * s]);
      for (let k = 0; k <= 4; k++) {
        const a = ((k / 4) * PI) / 2;
        row.push(P(r * (1 - sin(a)), 0.455 + r * (1 - cos(a))));
      }
      for (let k = 1; k <= 4; k++) row.push(P(0, lerp(0.455 + r, 0.945 - 0.03, k / 4)));
      for (let k = 1; k <= 4; k++) {
        const a = ((k / 4) * PI) / 2;
        row.push(P(0.03 * (1 - cos(a)), 0.945 - 0.03 + 0.03 * sin(a)));
      }
      (row.push(P(0.055, 0.945)), G2.push(row));
    }
    ((b.voteFn = T =>
      T.reduce((v, t) => {
        const p = t.v[0].p;
        return v + t.n[0] * (p[0] - RX) + t.n[1] * (p[1] - 0.9);
      }, 0)),
      b.grid(G2, 'side', null, null),
      (b.voteFn = null));
  }
  b.normals(40);
  const gp = rpoly(
    [
      [-0.205, 0.855],
      [-0.205, 1.355],
      [0.205, 1.355],
      [0.205, 0.855],
    ],
    0.03,
  );
  (b.cut('x', 1, gp, 'preto', { zone: ['front', 'side'], nmin: 0.3, min: 1.4 }),
    b.strip('grade', 'x', 1, gp, 0.014, 0.01, { closed: !0, step: 0.05 }));
  for (let i = -8; i <= 8; i++) cx(b, 'plast', 1.502, 1, i * 0.0232, 0.016, 0.27, 9e-3, 2e-3);
  (cx(b, 'plast', 1.503, 1.143, 0, 0.018, 0.014, 0.4, 2e-3),
    b.both(s => {
      (b.cut('x', 1, circ(s * 0.1, 1.248, 0.076, 20), null, { from: 'preto', zone: ['front', 'side'], nmin: 0.05, min: 1.4 }),
        b.lathe(
          'ferro',
          [
            [0.09, -0.03],
            [0.092, 0.01],
            [0.082, 0.016],
          ],
          [1.5, 1.248, s * 0.1],
          [1, 0, 0],
          28,
        ),
        roundLamp(b, [1.51, 1.248, s * 0.1], 0.07, [1, 0, 0], { rim: 0.011, nocut: 1 }));
    }),
    b.both(s => {
      for (let i = 0; i < 9; i++) {
        const x = 1.3 - i * 0.032;
        b.strip(
          'preto',
          'z',
          s,
          [
            [x, 1.1],
            [x, 1.255],
          ],
          0.013,
          3e-3,
          { step: 0.06 },
        );
      }
      (b.strip(
        'gap',
        'z',
        s,
        [
          [1.36, 0.83],
          [1.36, 1.4],
        ],
        7e-3,
        0,
        { step: 0.05 },
      ),
        b.strip(
          'preto',
          'z',
          s,
          [
            [0.09, 1.335],
            [1.34, 1.3],
          ],
          0.062,
          15e-4,
          { step: 0.1 },
        ),
        cx(b, 'chrome', 0.55, 1.055, s * 0.262, 0.05, 0.022, 0.012, 3e-3),
        cx(b, 'chrome', 1.05, 1.055, s * 0.262, 0.05, 0.022, 0.012, 3e-3));
    }),
    cx(b, 'bloco', 0.66, 0.8, 0, 0.8, 0.36, 0.28, 0.03),
    cx(b, 'bloco', 0.66, 0.575, 0, 0.76, 0.14, 0.24, 0.03),
    cx(b, 'bloco2', 0.66, 1.02, 0, 0.72, 0.1, 0.25, 0.02),
    cx(b, 'preto', 0.72, 1.14, 0, 1.2, 0.16, 0.44, 0));
  for (let i = 0; i < 3; i++) {
    const x = 0.42 + i * 0.24;
    (cil(b, 'bloco2', [x, 1, 0.135], [0, 0.2, 1], 0.022, 0.08, 10),
      tubo(
        b,
        'aro',
        [
          [x, 1.01, 0.17],
          [x + 0.02, 0.97, 0.21],
          [0.6 + i * 0.035, 0.86, 0.225],
        ],
        5e-3,
        5,
      ),
      cil(b, 'ferrug', [x, 0.97, -0.17], [0, 0, 1], 0.03, 0.09, 10),
      cx(b, 'bloco2', x, 0.78, -0.145, 0.13, 0.17, 0.012, 4e-3));
  }
  (cx(b, 'bloco2', 0.64, 0.8, 0.2, 0.24, 0.13, 0.1, 0.015),
    cil(b, 'bloco2', [0.8, 0.8, 0.2], [1, 0, 0], 0.055, 0.07, 14),
    cil(b, 'ferro', [0.28, 0.9, 0.2], [0, 1, 0], 0.042, 0.16, 16),
    cil(b, 'bloco2', [0.28, 0.99, 0.2], [0, 1, 0], 0.048, 0.03, 16),
    cil(b, 'ferro', [0.88, 0.72, -0.2], [1, 0, 0], 0.065, 0.17, 16),
    cil(b, 'bloco2', [0.3, 0.66, -0.19], [1, 0, 0], 0.05, 0.26, 14),
    cil(b, 'aro', [0.52, 0.66, 0.19], [0, 1, 0], 0.045, 0.15, 16),
    cil(b, 'ferrug', [0.66, 0.97, -0.225], [1, 0, 0], 0.036, 0.56, 12));
  for (let i = 0; i < 6; i++) {
    const g = new THREE.BoxGeometry(0.012, 0.055, 0.19);
    (g.translate(0, 0, 0.105), g.rotateX((i / 6) * 2 * PI), b.geo('ferro', g, [1.16, 0.97, 0]));
  }
  (cil(b, 'ferro', [1.12, 0.97, 0], [1, 0, 0], 0.05, 0.1, 14),
    cil(b, 'ferro', [1.1, 0.66, 0], [1, 0, 0], 0.08, 0.05, 18),
    cx(b, 'preto', 1.27, 1.09, 0, 0.09, 0.48, 0.42, 0.01),
    cx(b, 'fren', 1.24, 0.835, 0, 0.2, 0.05, 0.4, 0.01),
    tubo(
      b,
      'ferrug',
      [
        [0.92, 0.97, -0.23],
        [0.98, 0.99, -0.29],
        [1, 1.1, -0.315],
        [1, 1.36, -0.315],
      ],
      0.026,
      12,
    ),
    b.lathe(
      'ferro',
      [
        [0.026, 0],
        [0.055, 0.03],
        [0.055, 0.36],
        [0.027, 0.4],
        [0.024, 0.41],
        [0.024, 0.74],
        [0.021, 0.74],
      ],
      [1, 1.32, -0.315],
      [0, 1, 0],
      18,
    ),
    cil(b, 'preto', [1, 2.055, -0.315], [0, 1, 0], 0.021, 4e-3, 14),
    cil(b, 'ferro', [0.8, 1.47, 0.12], [0, 1, 0], 0.026, 0.12, 12),
    b.lathe(
      'ferro',
      [
        [0.03, 0],
        [0.062, 0.015],
        [0.066, 0.08],
        [0.045, 0.11],
        [0, 0.115],
      ],
      [0.8, 1.52, 0.12],
      [0, 1, 0],
      20,
    ),
    cil(b, 'chrome', [1.22, 1.425, 0], [0, 1, 0], 0.026, 0.025, 14),
    cil(b, 'chrome', [0.2, 1.468, 0], [0, 1, 0], 0.032, 0.025, 14),
    cx(b, 'bloco', 0.15, 0.73, 0, 0.26, 0.46, 0.36, 0.05),
    cx(b, 'bloco', -0.24, 0.72, 0, 0.6, 0.38, 0.34, 0.05),
    cx(b, 'bloco', -0.8, 0.74, 0, 0.56, 0.46, 0.4, 0.06),
    cx(b, 'bloco2', -0.84, 1, 0, 0.4, 0.1, 0.34, 0.03),
    b.both(s => {
      (b.lathe(
        'bloco',
        [
          [0.17, 0.18],
          [0.165, 0.26],
          [0.11, 0.32],
          [0.095, 0.46],
          [0.125, 0.48],
          [0.125, 0.5],
        ],
        [RX, R, 0],
        [0, 0, s],
        24,
      ),
        cil(b, 'fren', [RX, R, s * 0.56], [0, 0, 1], 0.05, 0.3, 14));
    }),
    cx(b, 'bloco', 1.1, 0.6, 0, 0.56, 0.16, 0.26, 0.02),
    cx(b, 'bloco', 1.05, 0.5, 0, 0.1, 0.1, 0.92, 0.015),
    cil(b, 'fren', [1.05, 0.5, 0], [1, 0, 0], 0.05, 0.3, 14),
    b.both(s => {
      (cx(b, 'bloco2', 1.05, 0.5, s * 0.44, 0.12, 0.13, 0.14, 0.015),
        cil(b, 'fren', [1.05, 0.43, s * 0.535], [0, 1, 0], 0.032, 0.26, 12),
        cil(b, 'fren', [1.05, 0.37, s * 0.57], [0, 0, 1], 0.035, 0.1, 12),
        cil(b, 'bloco2', [1.05, 0.37, s * 0.605], [0, 0, 1], 0.07, 0.05, 18),
        barra(b, 'fren', [1.05, 0.56, s * 0.535], [0.89, 0.555, s * 0.5], 0.035, 0.018));
    }),
    tubo(
      b,
      'fren',
      [
        [0.89, 0.555, -0.5],
        [0.89, 0.555, 0.5],
      ],
      0.013,
      8,
      2,
    ),
    tubo(
      b,
      'fren',
      [
        [0.92, 0.57, 0.47],
        [0.1, 0.8, 0.3],
      ],
      0.012,
      8,
      2,
    ),
    cx(b, 'bloco', 1.42, 0.69, 0, 0.1, 0.2, 0.34, 0.02),
    cx(b, 'fren', 1.5, 0.69, 0, 0.07, 0.12, 0.4, 0.015),
    cil(b, 'ferro', [1.53, 0.69, 0], [0, 1, 0], 0.012, 0.16, 8),
    b.box('blk', [-0.128, 1.33, 0], [0.02, 0.2, 0.42], 0.02));
  for (const [z, r] of [
    [-0.12, 0.042],
    [0, 0.052],
    [0.12, 0.042],
  ])
    (b.lathe('grade', [[r, 0], [r, 0.012], [r - 6e-3, 0.014], null, [r - 6e-3, 0.012], [0, 0.012]], [-0.138, 1.345, z], [-1, 0, 0], 22),
      b.box('red', [-0.1535, 1.352, z], [3e-3, r * 1.1, 5e-3], 1e-3));
  (cil(b, 'ferro', [-0.2, 1.42, 0], [-1, 0.75, 0], 0.02, 0.32, 12),
    wheelSt(b, -0.32, 1.52, 0, 0.205, 0.75),
    b.both(s => {
      (cx(b, 'fren', -0.2, 0.6, s * 0.34, 0.52, 0.022, 0.28, 5e-3), cx(b, 'bloco', -0.2, 0.63, s * 0.24, 0.1, 0.06, 0.12, 0));
      for (let i = 0; i < 5; i++) cx(b, 'ferro', -0.38 + i * 0.09, 0.614, s * 0.34, 0.015, 0.01, 0.24, 0);
      (barra(b, 'ferro', [0, 0.73, s * 0.15], [-0.045, 0.755, s * 0.3], 0.02, 0.025),
        barra(b, 'ferro', [-0.05, 0.75, s * 0.28], [0.05, 0.69, s * 0.36], 0.012, 0.03),
        b.box('blk', [-0.04, 0.76, s * 0.32], [0.03, 0.06, 0.09], 6e-3));
    }),
    b.box('ferro', [-0.72, 1.1, 0], [0.26, 0.1, 0.16], 0.02));
  for (let i = 0; i < 4; i++) b.geo('ferro', new THREE.TorusGeometry(0.045, 8e-3, 6, 18), [-0.76, 1.17 + i * 0.022, 0], [0, 1, 0]);
  (b.box('blk', [-0.7, 1.285, 0], [0.42, 0.09, 0.46], 0.04),
    b.box('blk', [-0.925, 1.42, 0], [0.09, 0.26, 0.44], 0.04),
    b.both(s => b.box('blk', [-0.8, 1.37, s * 0.235], [0.26, 0.07, 0.05], 0.022)));
  for (const [x, z, h, d] of [
    [-0.28, 0.06, 0.42, 0.03],
    [-0.36, -0.06, 0.38, -0.02],
    [-0.55, 0.27, 0.42, 0.05],
    [-0.6, -0.29, 0.4, 0.04],
  ])
    (tubo(
      b,
      'ferro',
      [
        [x, 0.88, z],
        [x - 0.01, 0.88 + h * 0.5, z + d * 0.4],
        [x - 0.06, 0.88 + h, z + d],
      ],
      8e-3,
      6,
    ),
      b.geo('blk', new THREE.SphereGeometry(0.022, 12, 8), [x - 0.06, 0.89 + h, z + d]));
  (b.both(s => {
    (barra(b, 'fren', [-1.04, 0.52, s * 0.2], [-1.72, 0.47, s * 0.37], 0.022, 0.055),
      cil(b, 'bloco2', [-1.73, 0.47, s * 0.37], [0, 0, 1], 0.036, 0.035, 14),
      barra(b, 'fren', [-1.02, 1.03, s * 0.19], [-1.36, 1.07, s * 0.27], 0.035, 0.045),
      tubo(
        b,
        'fren',
        [
          [-1.36, 1.07, s * 0.27],
          [-1.4, 0.49, s * 0.295],
        ],
        0.014,
        8,
        2,
      ),
      cil(b, 'fren', [-1.385, 0.8, s * 0.284], [0.04, -0.58, 0.025], 0.022, 0.16, 10),
      b.geo('ferro', new THREE.TorusGeometry(0.03, 6e-3, 6, 14), [-1.5, 0.46, s * 0.28]));
  }),
    tubo(
      b,
      'fren',
      [
        [-1.1, 0.94, 0],
        [-1.64, 0.86, 0],
      ],
      0.015,
      8,
      2,
    ),
    cil(b, 'fren', [-1.38, 0.899, 0], [-0.54, -0.08, 0], 0.024, 0.24, 10),
    cx(b, 'bloco2', -1.1, 0.95, 0, 0.08, 0.12, 0.1, 0.01),
    cx(b, 'fren', -1.12, 0.4, 0, 1, 0.03, 0.09, 6e-3),
    cil(b, 'fren', [-1.13, 0.66, 0], [1, 0, 0], 0.022, 0.16, 10),
    b.lathe(
      'ferro',
      [
        [0.07, 0],
        [0.075, 0.1],
        [0.07, 0.1],
      ],
      [-1.08, 0.66, 0],
      [-1, 0, 0],
      18,
    ),
    cil(b, 'bloco2', [-0.98, 1, 0], [0, 0, 1], 0.05, 0.44, 14),
    b.both(s => {
      const h = b.at('x', -1, s * 0.8, 1.18);
      h &&
        (b.lathe(
          'ferro',
          [
            [0.045, -0.01],
            [0.045, 0.016],
          ],
          [h.p[0], 1.18, s * 0.8],
          [-1, 0.25, 0],
          20,
        ),
        b.lathe(
          'red',
          [
            [0, 0.028],
            [0.025, 0.025],
            [0.04, 0.015],
            [0.042, 0],
          ],
          [h.p[0], 1.18, s * 0.8],
          [-1, 0.25, 0],
          20,
        ));
    }));
  {
    const h = b.at('x', -1, -0.62, 1.22);
    h &&
      (b.lathe(
        'ferro',
        [
          [0.02, -0.03],
          [0.055, 0],
          [0.058, 0.025],
        ],
        [h.p[0] - 0.035, 1.23, -0.62],
        [-1, 0, 0],
        20,
      ),
      b.lathe(
        'lens2',
        [
          [0, 0.03],
          [0.054, 0.022],
        ],
        [h.p[0] - 0.035, 1.23, -0.62],
        [-1, 0, 0],
        20,
      ),
      b.lathe(
        'silver',
        [
          [0, 0.01],
          [0.054, 0.02],
        ],
        [h.p[0] - 0.035, 1.23, -0.62],
        [-1, 0, 0],
        20,
      ));
  }
  const rd = tras => {
      const w = new B(),
        r = tras ? 0.362 : 0.206,
        wid = tras ? 0.36 : 0.165,
        RR = tras ? R - 0.04 : Rf,
        h = wid * 0.38;
      if (tras) pneu(w, 0, RR, wid, r, 1);
      else {
        const p = [
          [r, -h],
          [r + 0.02, -h * 1.15],
          [RR - 0.06, -h * 1.3],
          [RR - 0.022, -h * 1.1],
          [RR - 0.018, -0.045],
          [RR - 0.012, -0.038],
          [RR - 0.016, -0.018],
          [RR, -0.01],
          [RR, 0.01],
          [RR - 0.016, 0.018],
          [RR - 0.012, 0.038],
          [RR - 0.018, 0.045],
          [RR - 0.022, h * 1.1],
          [RR - 0.06, h * 1.3],
          [r + 0.02, h * 1.15],
          [r, h],
        ].reverse();
        w.lathe('tire', p, null, null, 36);
      }
      if (tras) {
        for (let i = 0; i < 21; i++)
          for (const s of [1, -1]) {
            const a0 = ((i + (s > 0 ? 0.5 : 0)) / 21) * 2 * PI,
              L = 4,
              S2 = [];
            for (let k = 0; k <= L; k++) {
              const u = k / L,
                z = s * lerp(-0.014, (wid / 2) * 1, u),
                a = a0 - 0.3 * u + 0.04 * u * u,
                rb = RR - 0.012 - 0.05 * Math.pow(u, 5),
                rt = R - 0.028 * Math.pow(u, 4),
                hw = 0.017 + 4e-3 * u,
                q = (rr, d) => {
                  const g = a + d / R;
                  return [rr * cos(g), rr * sin(g), z];
                };
              S2.push([q(rb, -hw * 1.35), q(rt, -hw), q(rt, hw), q(rb, hw * 1.35)]);
            }
            const ct = S2.map(q => [0, 1, 2].map(k => (q[0][k] + q[1][k] + q[2][k] + q[3][k]) / 4)),
              F = (A, B2, C2, D, c) => {
                const e = B2.map((v, i2) => v - A[i2]),
                  f = D.map((v, i2) => v - A[i2]);
                let n2 = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
                const l = hypot(...n2) || 1,
                  m = A.map((v, i2) => (v + B2[i2] + C2[i2] + D[i2]) / 4 - c[i2]),
                  g = n2[0] * m[0] + n2[1] * m[1] + n2[2] * m[2] < 0 ? -1 : 1;
                ((n2 = n2.map(v => (v / l) * g)), w.quad('tire', { p: A, n: n2 }, { p: B2, n: n2 }, { p: C2, n: n2 }, { p: D, n: n2 }));
              };
            for (let k = 0; k < L; k++)
              for (let j = 0; j < 3; j++)
                F(
                  S2[k][j],
                  S2[k + 1][j],
                  S2[k + 1][j + 1],
                  S2[k][j + 1],
                  ct[k].map((v, i2) => (v + ct[k + 1][i2]) / 2),
                );
            (F(...S2[0], ct[1]), F(...S2[L], ct[L - 1]));
          }
        const T = k => w.lathe('tinta', k, null, null, 36);
        (T([
          [r + 0.014, h],
          [r + 0.012, h + 0.012],
          [r - 2e-3, h + 0.013],
          [r - 0.012, h],
          [r - 0.022, h - 0.05],
          [r - 0.045, h - 0.07],
          [r - 0.045, -h + 0.05],
          [r - 0.012, -h],
          [r + 0.012, -h - 0.012],
        ]),
          T([
            [r - 0.045, 0.035],
            [r - 0.07, 0.045],
            [r - 0.15, 0.012],
            [0.135, 0],
            [0.125, 8e-3],
            [0.06, 8e-3],
          ]));
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * 2 * PI;
          w.geo('fren', new THREE.CylinderGeometry(0.014, 0.014, 0.024, 6).rotateX(PI / 2), [0.105 * cos(a), 0.105 * sin(a), 0.018]);
          const c = ((i + 0.5) / 8) * 2 * PI;
          if (i % 2) {
            const g = new THREE.BoxGeometry(0.05, 0.085, 0.035);
            (g.translate(r - 0.055, 0, 0.055),
              g.rotateZ(c),
              w.geo('tinta', g),
              w.geo('fren', new THREE.CylinderGeometry(0.013, 0.013, 0.02, 6).rotateX(PI / 2), [
                (r - 0.05) * cos(c),
                (r - 0.05) * sin(c),
                0.078,
              ]));
          } else {
            const g = new THREE.CircleGeometry(1, 14).scale(0.026, 0.034, 1);
            (g.translate(r - 0.115, 0, 0.0285), g.rotateZ(c), w.geo('preto', g));
          }
        }
        (w.lathe(
          'fren',
          [
            [0, 0.075],
            [0.045, 0.072],
            [0.058, 0.06],
            [0.062, 0],
          ],
          null,
          null,
          20,
        ),
          w.lathe(
            'preto',
            [
              [r - 0.04, -0.02],
              [0.05, -0.02],
            ],
            null,
            null,
            24,
          ));
      } else {
        const T = k => w.lathe('tinta', k, null, null, 30);
        (T([
          [r + 0.012, h],
          [r + 0.01, h + 9e-3],
          [r - 2e-3, h + 9e-3],
          [r - 0.012, h - 0.012],
          [r - 0.026, h - 0.028],
          [r - 0.026, -h + 0.03],
          [r - 8e-3, -h],
          [r + 0.01, -h - 8e-3],
        ]),
          T([
            [r - 0.026, 4e-3],
            [r - 0.05, 0.018],
            [0.1, 0.01],
            [0.092, 0.018],
            [0.05, 0.018],
          ]));
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * 2 * PI;
          w.geo('fren', new THREE.CylinderGeometry(0.01, 0.01, 0.018, 6).rotateX(PI / 2), [0.075 * cos(a), 0.075 * sin(a), 0.026]);
        }
        (w.lathe(
          'fren',
          [
            [0, 0.068],
            [0.03, 0.066],
            [0.04, 0.056],
            [0.046, 0],
          ],
          null,
          null,
          18,
        ),
          w.lathe(
            'preto',
            [
              [r - 0.03, -0.01],
              [0.04, -0.01],
            ],
            null,
            null,
            20,
          ));
      }
      return fecha(w);
    },
    ft = rd(!1),
    tt = rd(!0),
    G = fin(b, 'valmet', {
      R,
      FX,
      RX,
      tail: new V3(1, 2.07, -0.315),
      plate: '',
      black: 0,
      forro: [-1.8, 1.45, 0.75],
      rodas: [
        [FX, 0.7, Rf, ft],
        [FX, -0.7, Rf, ft],
        [RX, 0.745, R, tt],
        [RX, -0.745, R, tt],
      ].map(([x, z, R2, geos]) => ({ x, z, R: R2, geos })),
    });
  for (const s of [1, -1])
    (dizer(G, 'VALMET', 0.36, 0.052, [0.55, 1.3225, s * 0.2645], s > 0 ? 0 : PI, '#f2efe4', '900 #px Arial,sans-serif'),
      dizer(G, '65 id', 0.16, 0.048, [0.2, 1.332, s * 0.2665], s > 0 ? 0 : PI, '#e8b32a', 'bold #px Arial,sans-serif'));
  return pintaRodas(G);
}
const VEIC2 = { m1113, m1113b, f4000, valmet };

export { INFO2, VEIC2, bauFrio, quadro, brasao, brasaoNovo };

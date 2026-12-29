import * as THREE from 'three';
import { INFO1, VEIC1 } from './pesados1.js';
import { INFO2, VEIC2 } from './pesados2.js';
import { INFO3, VEIC3 } from './fiats.js';
import { INFO4, VEIC4 } from './gms.js';
import { INFO5, VEIC5 } from './fnms.js';
import { INFO6, VEIC6 } from './scanias.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

const V3 = THREE.Vector3;
const { sin, cos, PI, abs, min, max, hypot, sqrt } = Math;
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
function pf(pts) {
  if (typeof pts == 'number') return () => pts;
  const p = pts.slice().sort((a, b) => a[0] - b[0]),
    n = p.length,
    d = [],
    m = [];
  for (let i = 0; i < n - 1; i++) d[i] = (p[i + 1][1] - p[i][1]) / (p[i + 1][0] - p[i][0]);
  ((m[0] = d[0]), (m[n - 1] = d[n - 2]));
  for (let i = 1; i < n - 1; i++)
    if (d[i - 1] * d[i] <= 0) m[i] = 0;
    else {
      const h0 = p[i][0] - p[i - 1][0],
        h1 = p[i + 1][0] - p[i][0],
        w1 = 2 * h1 + h0,
        w2 = h1 + 2 * h0;
      m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
    }
  const f = x => {
    if (x <= p[0][0]) return p[0][1];
    if (x >= p[n - 1][0]) return p[n - 1][1];
    let i = 0;
    for (; x > p[i + 1][0];) i++;
    const h = p[i + 1][0] - p[i][0],
      t = (x - p[i][0]) / h,
      t2 = t * t,
      t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * p[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * p[i + 1][1] + (t3 - t2) * h * m[i + 1];
  };
  return ((f.k = p.map(q => q[0])), f);
}
function rpoly(pts, r0 = 0.03, seg = 4) {
  const o = [],
    n = pts.length;
  for (let i = 0; i < n; i++) {
    const p = pts[i],
      a = pts[(i + n - 1) % n],
      b = pts[(i + 1) % n],
      r = p[2] ?? r0,
      la = hypot(a[0] - p[0], a[1] - p[1]),
      lb = hypot(b[0] - p[0], b[1] - p[1]),
      ra = min(r, la * 0.49),
      rb = min(r, lb * 0.49);
    if (r < 1e-3) {
      o.push([p[0], p[1]]);
      continue;
    }
    const A = [p[0] + ((a[0] - p[0]) * ra) / la, p[1] + ((a[1] - p[1]) * ra) / la],
      B2 = [p[0] + ((b[0] - p[0]) * rb) / lb, p[1] + ((b[1] - p[1]) * rb) / lb];
    for (let k = 0; k <= seg; k++) {
      const t = k / seg,
        u = 1 - t;
      o.push([u * u * A[0] + 2 * u * t * p[0] + t * t * B2[0], u * u * A[1] + 2 * u * t * p[1] + t * t * B2[1]]);
    }
  }
  return o;
}
const circ = (a, b, r, n = 24, ry = r) =>
  Array.from({ length: n }, (_, i) => [a + r * cos((i / n) * 2 * PI), b + ry * sin((i / n) * 2 * PI)]);
function crv(p, k = 4) {
  const o = [];
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[max(0, i - 1)],
      b = p[i],
      c = p[i + 1],
      d = p[min(p.length - 1, i + 2)];
    for (let j = 0; j < k; j++) {
      const t = j / k,
        t2 = t * t,
        t3 = t2 * t;
      o.push(
        [0, 1].map(
          q =>
            0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3),
        ),
      );
    }
  }
  return (o.push(p[p.length - 1]), o);
}
const openS = p => [...mz(p).reverse(), ...p.slice(1)];
const mz = p => p.map(q => [-q[0], q[1], q[2]]);
function area2(p) {
  let s = 0;
  for (let i = 0; i < p.length; i++) {
    const a = p[i],
      b = p[(i + 1) % p.length];
    s += a[0] * b[1] - a[1] * b[0];
  }
  return s;
}
function grow(poly, d) {
  const s = area2(poly) > 0 ? 1 : -1,
    n = poly.length,
    q = poly.filter((p, i) => {
      const b = poly[(i + 1) % n];
      return hypot(p[0] - b[0], p[1] - b[1]) > 1e-4;
    }),
    m = q.length;
  return q.map((p, i) => {
    const a = q[(i + m - 1) % m],
      b = q[(i + 1) % m];
    let n1 = [p[1] - a[1], a[0] - p[0]],
      n2 = [b[1] - p[1], p[0] - b[0]];
    const l1 = hypot(...n1),
      l2 = hypot(...n2);
    ((n1 = [n1[0] / l1, n1[1] / l1]), (n2 = [n2[0] / l2, n2[1] / l2]));
    const k = (d * s) / max(0.5, 1 + n1[0] * n2[0] + n1[1] * n2[1]);
    return [p[0] + (n1[0] + n2[0]) * k, p[1] + (n1[1] + n2[1]) * k];
  });
}
const AX = { x: [2, 1, 0], z: [0, 1, 2], y: [0, 2, 1] };
class B {
  constructor() {
    ((this.tri = []), (this.charts = []), (this.bk = {}), (this.bins = {}), (this.dec = []), (this.solid = []));
  }
  // Malha em grade na lataria, com carta uv própria (em metros)
  grid(P, zone, us, vs, proj = !0) {
    const nu = P.length,
      nv = P[0].length;
    if (!us) {
      us = [0];
      for (let i = 1; i < nu; i++) {
        let s = 0;
        for (let j = 0; j < nv; j++) s += dist(P[i][j], P[i - 1][j]);
        us.push(us[i - 1] + max(1e-4, s / nv));
      }
    }
    if (!vs) {
      vs = [0];
      for (let j = 1; j < nv; j++) {
        let s = 0;
        for (let i = 0; i < nu; i++) s += dist(P[i][j], P[i][j - 1]);
        vs.push(vs[j - 1] + max(1e-4, s / nu));
      }
    }
    const ch = { w: us[nu - 1], h: vs[nv - 1] };
    this.charts.push(ch);
    let vote = 0;
    const T = [];
    let c = [0, 0, 0];
    for (const r of P) for (const p of r) for (let k = 0; k < 3; k++) c[k] += p[k] / (nu * nv);
    const add = (a, b, d) => {
      const pa = P[a[0]][a[1]],
        pb = P[b[0]][b[1]],
        pd = P[d[0]][d[1]],
        n = cross(pa, pb, pd),
        l = hypot(...n);
      l < 1e-9 || T.push({ v: [a, b, d].map(q => ({ p: P[q[0]][q[1]], uv: [us[q[0]], vs[q[1]]] })), n, l, ch, mat: 'paint', zone, proj });
    };
    for (let i = 0; i < nu - 1; i++)
      for (let j = 0; j < nv - 1; j++)
        (i + j) & 1 && zone !== 'side'
          ? (add([i, j], [i + 1, j], [i + 1, j + 1]), add([i, j], [i + 1, j + 1], [i, j + 1]))
          : (add([i, j], [i + 1, j], [i, j + 1]), add([i + 1, j], [i + 1, j + 1], [i, j + 1]));
    for (const t of T) vote += t.n[0] * (t.v[0].p[0] - c[0] * 0.9) + t.n[1] * (t.v[0].p[1] - c[1] * 0.92) + t.n[2] * t.v[0].p[2];
    if ((this.voteFn && (vote = this.voteFn(T, zone) ?? vote), vote < 0)) for (const t of T) (t.v.reverse(), (t.n = t.n.map(q => -q)));
    this.tri.push(...T);
  }
  normals(deg = 38) {
    const M = /* @__PURE__ */ new Map(),
      key = p => (((p[0] * 5e3) | 0) + 2e4) * 1e9 + (((p[1] * 5e3) | 0) + 100) * 3e4 + ((p[2] * 5e3 + 9e3) | 0),
      c = cos((deg * PI) / 180);
    for (const t of this.tri)
      if (!t.done)
        for (let i = 0; i < 3; i++) {
          const v = t.v[i],
            p = nrm(sub(t.v[(i + 1) % 3].p, v.p)),
            q = nrm(sub(t.v[(i + 2) % 3].p, v.p)),
            k = key(v.p);
          let a = M.get(k);
          (a || M.set(k, (a = [])), a.push([t, Math.acos(clamp(p[0] * q[0] + p[1] * q[1] + p[2] * q[2], -1, 1)) / t.l]));
        }
    for (const t of this.tri)
      if (!t.done)
        for (const v of t.v) {
          let x = 0,
            y = 0,
            z = 0;
          for (const [o, w] of M.get(key(v.p)))
            (o.n[0] * t.n[0] + o.n[1] * t.n[1] + o.n[2] * t.n[2]) / (o.l * t.l) > c &&
              ((x += o.n[0] * w), (y += o.n[1] * w), (z += o.n[2] * w));
          const l = hypot(x, y, z) || 1;
          v.n = [x / l, y / l, z / l];
        }
    for (const t of this.tri) t.done = 1;
    ((this.base = this.tri.filter(t => t.proj)), (this.bins = {}));
  }
  // Recorta triângulos por polígono convexo projetado
  cut(ax, sg, poly, to, o = {}) {
    const [A, Bb, N] = AX[ax];
    area2(poly) < 0 && (poly = poly.slice().reverse());
    const from = o.from ?? 'paint';
    let x0 = 9,
      x1 = -9,
      y0 = 9,
      y1 = -9;
    for (const p of poly) ((x0 = min(x0, p[0])), (x1 = max(x1, p[0])), (y0 = min(y0, p[1])), (y1 = max(y1, p[1])));
    const out = [];
    for (const t of this.tri) {
      const v = t.v;
      if (
        t.mat !== from ||
        (o.zone && !o.zone.includes(t.zone)) ||
        (t.n[N] * sg) / t.l < (o.nmin ?? 0.12) ||
        (o.min !== void 0 && v[0].p[N] * sg < o.min) ||
        max(v[0].p[A], v[1].p[A], v[2].p[A]) <= x0 ||
        min(v[0].p[A], v[1].p[A], v[2].p[A]) >= x1 ||
        max(v[0].p[Bb], v[1].p[Bb], v[2].p[Bb]) <= y0 ||
        min(v[0].p[Bb], v[1].p[Bb], v[2].p[Bb]) >= y1
      ) {
        out.push(t);
        continue;
      }
      let cur = v;
      const rest = [];
      if (o.deep !== void 0) {
        const d = v.map(q => q.p[N] * sg - o.deep);
        if (d.every(q => q <= 0)) {
          out.push(t);
          continue;
        }
        if (d.some(q => q < 0)) {
          const ins = [],
            ou = [];
          for (let k = 0; k < 3; k++) {
            const k2 = (k + 1) % 3;
            if ((d[k] >= 0 && ins.push(v[k]), d[k] <= 0 && ou.push(v[k]), d[k] * d[k2] < 0)) {
              const m = mix(v[k], v[k2], d[k] / (d[k] - d[k2]));
              (ins.push(m), ou.push(m));
            }
          }
          (rest.push(ou), (cur = ins));
        }
      }
      for (let i = 0; i < poly.length && cur.length > 2; i++) {
        const a = poly[i],
          b = poly[(i + 1) % poly.length],
          dx = b[0] - a[0],
          dy = b[1] - a[1],
          L = hypot(dx, dy);
        if (L < 1e-6) continue;
        const d = cur.map(q => (dx * (q.p[Bb] - a[1]) - dy * (q.p[A] - a[0])) / L),
          ins = [],
          ou = [];
        if (!d.every(q => q > -1e-6)) {
          for (let k = 0; k < cur.length; k++) {
            const k2 = (k + 1) % cur.length,
              p = cur[k],
              q = cur[k2],
              dp = d[k],
              dq = d[k2];
            if ((dp >= -1e-6 && ins.push(p), dp <= 1e-6 && ou.push(p), (dp > 1e-6 && dq < -1e-6) || (dp < -1e-6 && dq > 1e-6))) {
              const m = mix(p, q, dp / (dp - dq));
              (ins.push(m), ou.push(m));
            }
          }
          (ou.length > 2 && rest.push(ou), (cur = ins));
        }
      }
      if (cur.length < 3) {
        out.push(t);
        continue;
      }
      const em = (pl, mat) => {
        for (let k = 1; k < pl.length - 1; k++) {
          const vv = [pl[0], pl[k], pl[k + 1]],
            n = cross(vv[0].p, vv[1].p, vv[2].p);
          hypot(...n) > 1e-9 && out.push({ ...t, v: vv, n: t.n, l: t.l, mat });
        }
      };
      for (const r of rest) em(r, from);
      if ((to && em(cur, to), o.push))
        for (let k = 1; k < cur.length - 1; k++)
          this.raw(
            o.back ?? 'silver',
            [cur[0], cur[k], cur[k + 1]].map(q => ({ p: q.p.map((c, i) => (i === N ? c - sg * o.push : c)), n: q.n })),
          );
    }
    this.tri = out;
  }
  raw(m, vs) {
    const b = (this.bk[m] ??= { p: [], n: [] });
    for (const v of vs) (b.p.push(...v.p), b.n.push(...v.n));
  }
  // Ponto da lataria visto do eixo
  at(ax, sg, a, b) {
    const [A, Bb, N] = AX[ax],
      k = ax + sg,
      S2 = 0.08;
    let g = this.bins[k];
    if (!g) {
      g = this.bins[k] = /* @__PURE__ */ new Map();
      for (const t2 of this.base)
        if ((t2.n[N] * sg) / t2.l > 0.03) {
          const p = t2.v.map(v => v.p),
            i0 = Math.floor(min(p[0][A], p[1][A], p[2][A]) / S2),
            i1 = Math.floor(max(p[0][A], p[1][A], p[2][A]) / S2),
            j0 = Math.floor(min(p[0][Bb], p[1][Bb], p[2][Bb]) / S2),
            j1 = Math.floor(max(p[0][Bb], p[1][Bb], p[2][Bb]) / S2);
          for (let i = i0; i <= i1; i++)
            for (let j = j0; j <= j1; j++) {
              const q = i * 1e3 + j;
              let l2 = g.get(q);
              (l2 || g.set(q, (l2 = [])), l2.push(t2));
            }
        }
    }
    let best = null,
      bd = -9;
    for (const t2 of g.get(Math.floor(a / S2) * 1e3 + Math.floor(b / S2)) ?? []) {
      const [p, q, r] = t2.v.map(v => v.p),
        d = (q[A] - p[A]) * (r[Bb] - p[Bb]) - (r[A] - p[A]) * (q[Bb] - p[Bb]);
      if (abs(d) < 1e-12) continue;
      const u2 = ((a - p[A]) * (r[Bb] - p[Bb]) - (r[A] - p[A]) * (b - p[Bb])) / d,
        w2 = ((q[A] - p[A]) * (b - p[Bb]) - (a - p[A]) * (q[Bb] - p[Bb])) / d;
      if (u2 < -1e-3 || w2 < -1e-3 || u2 + w2 > 1.001) continue;
      const h = (p[N] + u2 * (q[N] - p[N]) + w2 * (r[N] - p[N])) * sg;
      h > bd && ((bd = h), (best = [t2, u2, w2]));
    }
    if (!best) return null;
    const [t, u, w] = best,
      P = [0, 0, 0],
      n = [0, 0, 0];
    ((P[A] = a), (P[Bb] = b), (P[N] = bd * sg));
    for (let i = 0; i < 3; i++) n[i] = t.v[0].n[i] * (1 - u - w) + t.v[1].n[i] * u + t.v[2].n[i] * w;
    const l = hypot(...n);
    return { p: P, n: n.map(q => q / l) };
  }
  // Friso/borracha/vão que acompanha a lataria. prof: [[lado,altura]...]
  strip(m, ax, sg, path, w, h, o = {}) {
    const pts = resample(path, o.step ?? 0.05, o.closed),
      S2 = [];
    for (const q of pts) {
      const s = this.at(ax, sg, q[0], q[1]);
      if (s && !(o.deep && abs(s.p[AX[ax][2]]) < o.deep)) S2.push(s);
      else if (!o.closed && S2.length) break;
    }
    S2.length < 2 ||
      this.sweep(
        m,
        S2,
        h
          ? w < 0.02
            ? [
                [-w / 2, -2e-3],
                [-w * 0.3, h],
                [w * 0.3, h],
                [w / 2, -2e-3],
              ]
            : [
                [-w / 2, -2e-3],
                [-w / 2, h * 0.55],
                [-w * 0.28, h],
                [w * 0.28, h],
                [w / 2, h * 0.55],
                [w / 2, -2e-3],
              ]
          : [
              [-w / 2, 12e-4],
              [w / 2, 12e-4],
            ],
        o.closed,
        !h,
      );
  }
  sweep(m, S2, prof, closed, flat) {
    const n = S2.length,
      R = [],
      N = [];
    for (let i = 0; i < n; i++) {
      const a = S2[closed ? (i + n - 1) % n : max(0, i - 1)].p,
        b = S2[closed ? (i + 1) % n : min(n - 1, i + 1)].p,
        s = S2[i];
      let t = nrm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
      const bn = nrm(cr(t, s.n)),
        nn = nrm(cr(bn, t));
      (R.push(prof.map(q => s.p.map((c, k) => c + bn[k] * q[0] + nn[k] * q[1]))),
        N.push(
          prof.map((q, j) => {
            if (flat) return nn;
            const p0 = prof[max(0, j - 1)],
              p1 = prof[min(prof.length - 1, j + 1)],
              dx = p1[0] - p0[0],
              dy = p1[1] - p0[1];
            return nrm(bn.map((c, k) => -c * dy + nn[k] * dx));
          }),
        ));
    }
    const F = (i, j) => ({ p: R[i][j], n: N[i][j] });
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const i2 = (i + 1) % n;
      for (let j = 0; j < prof.length - 1; j++) this.quad(m, F(i, j), F(i2, j), F(i2, j + 1), F(i, j + 1));
    }
    if (!closed && !flat)
      for (const [i, s] of [
        [0, -1],
        [n - 1, 1],
      ]) {
        const t = nrm(sub(S2[min(n - 1, i + 1)].p, S2[max(0, i - 1)].p)).map(c => c * s);
        for (let j = 1; j < prof.length - 1; j++) this.tri3(m, R[i][0], R[i][j], R[i][j + 1], t);
      }
  }
  tri3(m, a, b, c, n) {
    const k = cross(a, b, c),
      d = k[0] * n[0] + k[1] * n[1] + k[2] * n[2];
    this.raw(
      m,
      (d > 0 ? [a, b, c] : [a, c, b]).map(p => ({ p, n })),
    );
  }
  quad(m, a, b, c, d) {
    for (const t of [
      [a, b, c],
      [a, c, d],
    ]) {
      const k = cross(t[0].p, t[1].p, t[2].p),
        s = k[0] * t[0].n[0] + k[1] * t[0].n[1] + k[2] * t[0].n[2];
      this.raw(m, s >= 0 ? t : [t[0], t[2], t[1]]);
    }
  }
  geo(m, g, pos, dir, roll) {
    if (dir) {
      const q = new THREE.Quaternion(),
        z = new V3(...dir).normalize(),
        up = abs(z.y) > 0.95 ? new V3(1, 0, 0) : new V3(0, 1, 0),
        x = up.clone().cross(z).normalize(),
        y = z.clone().cross(x);
      (q.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)), roll && g.rotateZ(roll), g.applyQuaternion(q));
    }
    (pos && g.translate(...pos), g.index && (g = g.toNonIndexed()));
    const b = (this.bk[m] ??= { p: [], n: [] }),
      P = g.attributes.position.array,
      N = g.attributes.normal.array;
    for (let i = 0; i < P.length; i++) (b.p.push(P[i]), b.n.push(N[i]));
  }
  box(m, pos, s, r = 0.01, dir, roll) {
    this.geo(m, rbox(...s, r), pos, dir, roll);
  }
  lathe(m, prof, pos, dir, seg = 24) {
    (prof[0][0] > prof[prof.length - 1][0] + 1e-6 && !prof.keep && (prof = prof.slice().reverse()),
      this.geo(m, latheZ(prof, seg), pos, dir));
  }
  both(f) {
    (f(1), f(-1));
  }
}
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const cross = (a, b, c) => cr(sub(b, a), sub(c, a));
const nrm = a => {
  const l = hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const dist = (a, b) => hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const mix = (p, q, t) => ({
  p: p.p.map((c, i) => lerp(c, q.p[i], t)),
  n: nrm(p.n.map((c, i) => lerp(c, q.n[i], t))),
  uv: [lerp(p.uv[0], q.uv[0], t), lerp(p.uv[1], q.uv[1], t)],
});
function resample(p, s, closed) {
  const o = [],
    n = p.length;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = p[i],
      b = p[(i + 1) % n],
      l = hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 1e-4) continue;
    const k = max(1, Math.ceil(l / s));
    for (let j = 0; j < k; j++) o.push([lerp(a[0], b[0], j / k), lerp(a[1], b[1], j / k)]);
  }
  return (closed || o.push(p[n - 1].slice(0, 2)), o);
}
function rbox(w, h, d, r) {
  r = min(r, w / 2.01, h / 2.01, d / 2.01);
  const g = new THREE.BoxGeometry(1, 1, 1, 3, 3, 3),
    P = g.attributes.position,
    N = g.attributes.normal,
    v = new V3(),
    H = [w / 2, h / 2, d / 2];
  for (let i = 0; i < P.count; i++) {
    v.fromBufferAttribute(P, i);
    const c = v.toArray().map((q, k) => {
        const s = Math.sign(q);
        return abs(q) > 0.4 ? [s * (H[k] - r), s] : [s * (H[k] - r), 0];
      }),
      n = new V3(...c.map(q => q[1])).normalize();
    (P.setXYZ(i, c[0][0] + n.x * r, c[1][0] + n.y * r, c[2][0] + n.z * r), N.setXYZ(i, n.x, n.y, n.z));
  }
  return g;
}
function latheZ(prof, seg) {
  const P = [],
    N = [],
    runs = [[]];
  for (const q of prof) q ? runs[runs.length - 1].push(q) : runs.push([]);
  for (const r of runs) {
    const nn = r.map((q, i) => {
      const a = r[max(0, i - 1)],
        b = r[min(r.length - 1, i + 1)],
        dr = b[0] - a[0],
        dz = b[1] - a[1],
        l = hypot(dr, dz) || 1;
      return [-dz / l, dr / l];
    });
    for (let i = 0; i < r.length - 1; i++)
      for (let k = 0; k < seg; k++) {
        const a = (k / seg) * 2 * PI,
          b = ((k + 1) / seg) * 2 * PI,
          V = (i2, t) => [
            [r[i2][0] * cos(t), r[i2][0] * sin(t), r[i2][1]],
            [nn[i2][0] * cos(t), nn[i2][0] * sin(t), nn[i2][1]],
          ],
          A = V(i, a),
          Bq = V(i, b),
          C = V(i + 1, b),
          D = V(i + 1, a);
        for (const t of [
          [A, Bq, C],
          [A, C, D],
        ]) {
          const c = cross(t[0][0], t[1][0], t[2][0]);
          if (hypot(...c) < 1e-10) continue;
          const s = c[0] * t[0][1][0] + c[1] * t[0][1][1] + c[2] * t[0][1][2] + c[0] * t[2][1][0] + c[1] * t[2][1][1] + c[2] * t[2][1][2];
          for (const q of s >= 0 ? t : [t[0], t[2], t[1]]) (P.push(...q[0]), N.push(...q[1]));
        }
      }
  }
  const g = new THREE.BufferGeometry();
  return (
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)),
    g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)),
    g
  );
}
function plate2(shape, d, bev = 3e-3) {
  const s = new THREE.Shape(shape.map(p => new THREE.Vector2(p[0], p[1])));
  return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: bev > 0, bevelSize: bev, bevelThickness: bev, bevelSegments: 1 });
}
function shell(b, c) {
  const f = {};
  for (const k of ['top', 'belt', 'hw', 'sill', 'gw', 'bow', 'crown', 'rs', 'rr', 'tum', 'rc']) f[k] = pf(c[k]);
  for (const k of ['hw', 'belt', 'gw', 'sill', 'bow', 'crown'])
    if (f[k].k) {
      const g = f[k],
        w = 0.055;
      ((f[k] = x => {
        let s = 0;
        for (let i = -3; i <= 3; i++) s += g(x + i * w) * (4 - abs(i));
        return s / 16;
      }),
        (f[k].k = null));
    }
  const x0 = c.xr,
    x1 = c.xf,
    R = c.er,
    zn = c.zn ?? 0.8;
  let xs = [];
  const st = c.step ?? 0.075;
  for (let x = x0; x < x1; x += st) xs.push(x);
  for (const k of ['top', 'belt', 'gw', 'sill']) f[k].k && xs.push(...f[k].k);
  for (const x of c.xs ?? []) xs.push(x);
  ((xs = xs.filter(x => x > x0 + R[1] * 1.01 && x < x1 - R[0] * 1.01).sort((a, q) => a - q)),
    (xs = xs.filter((x, i) => !i || x - xs[i - 1] > 0.03)));
  const K = 5;
  for (let i = 0; i <= K; i++) {
    const a = ((i / K) * PI) / 2;
    (xs.push(x0 + R[1] * (1 - sin(a))), xs.push(x1 - R[0] * (1 - sin(a))));
  }
  (xs.sort((a, q) => a - q), (xs = xs.filter((x, i) => !i || x - xs[i - 1] > 1e-5)));
  const nA = c.nA ?? 12,
    nS = 4,
    nD = c.nD ?? 6,
    nE = 5,
    nF = c.nF ?? 9,
    tr = c.rows ?? Array.from({ length: nA }, (_, i) => i / (nA - 1)),
    warp = (x, y, z) => {
      let d = 0;
      const w = clamp(z / zn, 0, 1.3);
      if (x > c.wf[0]) {
        const s = smooth(c.wf[0], x1, x);
        d += s * (c.lf(y) - c.wf[1] * Math.pow(w, c.wf[2] ?? 2));
      }
      if (x < c.wr[0]) {
        const s = smooth(-c.wr[0], -x0, -x);
        d -= s * (c.lr(y) - c.wr[1] * Math.pow(w, c.wr[2] ?? 2));
      }
      return [x + d, y, z];
    };
  let nSide;
  const sect = x => {
      let i = 0,
        xc = x;
      if (x > x1 - R[0]) {
        const t = (x - (x1 - R[0])) / R[0];
        i = R[0] * (1 - sqrt(max(0, 1 - t * t)));
      }
      if (x < x0 + R[1]) {
        const t = (x0 + R[1] - x) / R[1];
        i = R[1] * (1 - sqrt(max(0, 1 - t * t)));
      }
      const ic = x > 0 ? min(i, R[2] ?? 9) : min(i, R[3] ?? 9),
        hw = f.hw(x) - i,
        sill = f.sill(x) + ic * 0.8,
        topY = z => {
          const w = z / zn,
            w2 = w * w;
          return f.top(clamp(xc + f.bow(x) * w2, x0, x1)) - f.crown(x) * w2 - ic;
        },
        rs = f.rs(x),
        tum = f.tum(x),
        o = [],
        gw = min(f.gw(x) - i, hw - rs * 0.55);
      let belt = min(f.belt(x) - ic, topY(gw) - 4e-3);
      const yb = belt - rs,
        zAt = t => hw + c.side(t, x);
      for (const t of tr) o.push([zAt(t), lerp(sill, yb, t)]);
      const zc = zAt(1) - rs * 0.12,
        g0 = [min(gw, zc - rs * 0.5), belt];
      for (let k = 1; k <= nS; k++) {
        const t = k / nS,
          u = 1 - t;
        o.push([u * u * zAt(1) + 2 * u * t * zc + t * t * g0[0], u * u * yb + 2 * u * t * (belt - rs * 0.04) + t * t * belt]);
      }
      const H = topY(g0[0]) - belt,
        zg = y => g0[0] - tum * (y - belt) - (c.gc ?? 0.1) * Math.pow(max(0, y - belt), 2);
      let ye = belt + H;
      for (let k = 0; k < 6; k++) ye = topY(zg(ye));
      const rr = min(f.rr(x), (ye - belt) * 0.75);
      for (let k = 1; k <= nD; k++) {
        const y = lerp(belt, ye - rr, k / nD);
        o.push([zg(y), y]);
      }
      const P0 = o[o.length - 1],
        z2 = zg(ye) - max(f.rc ? f.rc(x) : 0, rr * 1.15),
        P2 = [z2, topY(z2)],
        P1 = [zg(ye), ye - 0 * rr];
      for (let k = 1; k <= nE; k++) {
        const t = k / nE,
          u = 1 - t;
        o.push([u * u * P0[0] + 2 * u * t * P1[0] + t * t * P2[0], u * u * P0[1] + 2 * u * t * P1[1] + t * t * P2[1]]);
      }
      nSide = o.length;
      for (let k = 1; k <= nF; k++) {
        const z = z2 * (1 - k / nF);
        o.push([z, topY(z)]);
      }
      return { o, topY };
    },
    Q = xs.map(x => {
      const s = sect(x);
      return ((s.P = s.o.map(q => warp(x, q[1], q[0]))), (s.x = x), s);
    }),
    nv = Q[0].P.length,
    vs = [0],
    us = [0];
  for (let j = 1; j < nv; j++) {
    const l = Q.map(q => dist(q.P[j], q.P[j - 1])).sort((a, q) => a - q);
    vs.push(vs[j - 1] + max(15e-4, l[(l.length * 0.8) | 0]));
  }
  for (let i = 1; i < Q.length; i++) {
    let s = 0,
      m = 0;
    for (let j = 0; j < nv; j++) {
      const d = dist(Q[i].P[j], Q[i - 1].P[j]);
      ((s += d), (m = max(m, d)));
    }
    us.push(us[i - 1] + ((s / nv) * 0.6 + m * 0.4));
  }
  for (const s of [1, -1]) {
    b.grid(
      Q.map(q => q.P.map(p => [p[0], p[1], p[2] * s])),
      'side',
      us,
      vs,
    );
    for (const [q, nm] of [
      [Q[Q.length - 1], 'front'],
      [Q[0], 'rear'],
    ]) {
      const G = [],
        y0 = q.o[0][1],
        y9 = q.o[nSide - 1][1],
        z9 = q.o[nSide - 1][0];
      for (let j = 0; j < nSide; j++) {
        const [z, y] = q.o[j],
          w = clamp((y - y0) / (y9 - y0), 0, 1),
          r = [];
        for (let k = 0; k <= nF; k++) {
          const a = k / nF;
          r.push(warp(q.x, k === nF ? y : y + (q.topY(z9 * a) - y9) * w, z * a));
        }
        G.push(r.map(p => [p[0], p[1], p[2] * s]));
      }
      b.grid(G, nm);
    }
  }
  (b.normals(c.crease ?? 34), (b.c = c), (b.f = f), (b.Q = Q), (b.xs = xs));
  for (let i = 0; i < Q.length - 1; i++) {
    const a = Q[i].P[0],
      d = Q[i + 1].P[0],
      lim = x => (c.ax.some(w => abs(x - w) < c.ar + 0.07) ? 0.5 : 9),
      za = min(a[2] - 0.01, max(lim(a[0]), 0)),
      zd = min(d[2] - 0.01, lim(d[0])),
      n = [0, 1, 0],
      y = q => q[1] + 0.015;
    b.quad('dark', { p: [a[0], y(a), -za], n }, { p: [d[0], y(d), -zd], n }, { p: [d[0], y(d), zd], n }, { p: [a[0], y(a), za], n });
  }
}
function arch(b, x, r, o = {}) {
  const y = o.y ?? b.c.R,
    ry = o.ry ?? r,
    zi = 0.5,
    n = 30,
    a0 = -1.05,
    P = [];
  for (let i = 0; i <= n; i++) {
    const a = lerp(a0, PI - a0, i / n),
      e = o.sq ?? 1,
      cs = cos(a),
      sn = sin(a);
    P.push([x + r * Math.sign(cs) * Math.pow(abs(cs), e), y + ry * Math.sign(sn) * Math.pow(abs(sn), e)]);
  }
  b.both(s => {
    b.cut('z', s, P, null, { nmin: 0.1, min: 0.3, zone: o.zone });
    const S2 = [];
    for (const q of P)
      if (q[1] > (o.y0 ?? 0.2)) {
        const h = b.at('z', s, q[0], q[1]);
        h && ((h.a = q), S2.push(h));
      }
    const lw = o.lip ?? 0.018,
      G = S2.map(h => {
        const d = nrm([h.a[0] - x, h.a[1] - y, 0]),
          z = h.p[2];
        return [
          [h.p[0] + d[0] * lw, h.p[1] + d[1] * lw, null],
          [h.p[0] + d[0] * lw * 0.6, h.p[1] + d[1] * lw * 0.6, z + s * 6e-3],
          [h.p[0] - d[0] * 1e-3, h.p[1] - d[1] * 1e-3, z + s * 8e-3],
          [h.p[0] - d[0] * 6e-3, h.p[1] - d[1] * 6e-3, z + s * 2e-3],
          [h.p[0] - d[0] * 4e-3, h.p[1] - d[1] * 4e-3, z - s * 0.03],
        ];
      });
    for (const g of G) {
      const h = b.at('z', s, g[0][0], g[0][1]);
      g[0][2] = (h ? h.p[2] : g[1][2]) + s * 4e-4;
      const h2 = b.at('z', s, g[1][0], g[1][1]);
      h2 && (g[1][2] = h2.p[2] + s * 5e-3);
    }
    ((b.voteFn = T => T.reduce((q, t) => q + t.n[2] * s, 0)), b.grid(G, 'lip', null, null, !1), (b.voteFn = null));
    const rr = max(r, ry) + 0.012;
    for (let i = 0; i < n; i++) {
      const V = (i2, z) => {
          const q2 = P[i2],
            d = nrm([q2[0] - x, q2[1] - y, 0]);
          return { p: [q2[0] + d[0] * 0.012, max(0.235, q2[1] + d[1] * 0.012), z * s], n: [-d[0], -d[1], 0] };
        },
        q = i / n,
        z1 = k => {
          const h = b.at('z', s, P[k][0] + (P[k][0] - x) * 0.03, P[k][1] + (P[k][1] - y) * 0.03);
          return h ? abs(h.p[2]) - 0.012 : 0.6;
        };
      (b.quad('dark', V(i, zi), V(i + 1, zi), V(i + 1, z1(i + 1)), V(i, z1(i))),
        b.tri3('dark', [x, max(y, 0.3), zi * s], V(i, zi).p, V(i + 1, zi).p, [0, 0, s]));
    }
  });
}
function windowS(b, poly, o = {}) {
  const p = o.raw ? poly : rpoly(poly, o.r ?? 0.03);
  b.both(s => {
    (b.cut('z', s, p, 'glass', { from: o.from ?? 'paint', zone: ['side'] }),
      o.rub && b.strip('rubs', 'z', s, grow(p, o.rub * 0.35), o.rub * 1.5, 4e-3, { closed: !0, step: 0.13 }),
      o.trim && b.strip(o.tm ?? 'chrome', 'z', s, grow(p, (o.rub ?? 0) + o.trim * 0.3), o.trim, o.th ?? 8e-3, { closed: !0, step: 0.13 }));
  });
}
function windowY(b, half, r, rub, tm) {
  const P = rpoly(sym(half), r).map(p => [p[1], p[0]]);
  (b.both(s =>
    b.cut(
      'y',
      1,
      rpoly([[0, half[0][1], 1e-3], ...half.slice(1, -1), [0, half[half.length - 1][1], 1e-3]], r).map(p => [p[1], p[0] * s]),
      'glass',
      { zone: ['side'], nmin: 0.2 },
    ),
  ),
    b.strip('rubs', 'y', 1, P, rub * 1.7, 4e-3, { closed: !0, step: 0.08 }),
    tm && b.strip('chrome', 'y', 1, P, tm, 8e-3, { closed: !0, step: 0.07 }));
}
function windowX(b, sg, poly, o = {}) {
  const p = o.raw ? poly : rpoly(poly, o.r ?? 0.06),
    zn = { zone: ['side', 'front', 'rear'], nmin: 0.15 };
  (b.cut('x', sg, p, 'glass', { ...zn, min: o.min }),
    o.rub && b.strip('rubs', 'x', sg, grow(p, o.rub * 0.35), o.rub * 1.5, 4e-3, { closed: !0, step: 0.13 }),
    o.trim && b.strip(o.tm ?? 'chrome', 'x', sg, grow(p, (o.rub ?? 0) * 0.6), o.trim, o.th ?? 8e-3, { closed: !0, step: 0.13 }));
}
const gapS = (b, path, closed, w = 6e-3) => b.both(s => b.strip('gap', 'z', s, path, w, 0, { closed, step: 0.035 }));
const sym = p => [...p, ...mz(p).reverse()];
function bumper(b, m, sg, o) {
  const pts = [];
  (pts.push([o.x - o.r - o.ret, o.w - (o.tuck ?? 0)]), pts.push([o.x - o.r - o.ret * 0.5, o.w]), pts.push([o.x - o.r - 1e-3 - o.bow, o.w]));
  for (let i = 1; i <= 9; i++) {
    const a = ((i / 9) * PI) / 2;
    pts.push([o.x - o.r + o.r * sin(a) - o.bow * Math.pow((o.w - o.r + o.r * cos(a)) / o.w, 2), o.w - o.r + o.r * cos(a)]);
  }
  const M = 6,
    zE = o.w - o.r;
  for (let i = 1; i <= M; i++) {
    const z = zE * (1 - i / M);
    pts.push([o.x - o.bow * (z / o.w) ** 2, z]);
  }
  const all = [
      ...pts,
      ...pts
        .slice(0, -1)
        .reverse()
        .map(p => [p[0], -p[1]]),
    ],
    S2 = all.map((p, i) => {
      const a = all[max(0, i - 1)],
        c = all[min(all.length - 1, i + 1)],
        t = nrm([c[0] - a[0], 0, c[1] - a[1]]);
      return { p: [p[0] * sg, o.y, p[1]], n: [-t[2] * sg, 0, t[0]] };
    }),
    R = S2.map(s => o.prof.map(q => [s.p[0] + s.n[0] * q[0], s.p[1] + q[1], s.p[2] + s.n[2] * q[0]]));
  if (m === 'paint') {
    ((b.voteFn = T => T.reduce((q, t) => q + t.n[0] * sg, 0)), b.grid(R, sg > 0 ? 'bumpf' : 'bumpr', null, null, !0), (b.voteFn = null));
    return;
  }
  const cl = o.prof.length,
    Nn = S2.map(s =>
      o.prof.map((q, j) => {
        const p0 = o.prof[max(0, j - 1)],
          p1 = o.prof[min(cl - 1, j + 1)],
          dx = p1[0] - p0[0],
          dy = p1[1] - p0[1];
        return nrm([s.n[0] * dy, -dx, s.n[2] * dy]);
      }),
    ),
    F = (i, j) => ({ p: R[i][j], n: Nn[i][j] });
  for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < cl - 1; j++) b.quad(m, F(i, j), F(i + 1, j), F(i + 1, j + 1), F(i, j + 1));
  for (const i of [0, R.length - 1]) for (let j = 1; j < cl - 1; j++) b.tri3(m, R[i][0], R[i][j], R[i][j + 1], [-sg, 0, 0]);
}
const blade = (h, d = 0.035) => [
  [-0.02, -h / 2],
  [d * 0.6, -h / 2],
  [d, -h * 0.36],
  [d * 1.12, 0],
  [d, h * 0.36],
  [d * 0.6, h / 2],
  [-0.02, h / 2],
];
function seats(b, list, y, w = 0.5, m = 'seat', hb = 0.55) {
  for (const [x, z, ww] of list)
    (b.box(m, [x, y, z], [0.5, 0.16, ww ?? w], 0.05),
      b.box(
        m,
        [x - 0.27, y + hb / 2 + 0.02, z],
        [0.13, hb, ww ?? w],
        0.05,
        nrm([0.2, 0, 1]).map((q, i) => [0, 0, 1][i]),
      ));
}
function wheelSt(b, x, y, z, r = 0.19, tilt = 0.45) {
  b.vol = { x: x, y: y, z: z, r: r, tilt: tilt };
  let g = new THREE.TorusGeometry(r, 0.011, 6, 28);
  (b.geo('painel', g, [x, y, z], [-1, tilt, 0]),
    b.geo('painel', new THREE.BoxGeometry(r * 1.9, 0.025, 0.012), [x, y, z], [-1, tilt, 0]),
    b.geo('painel', new THREE.CylinderGeometry(0.018, 0.018, 0.3, 8).rotateX(PI / 2), [x + 0.13, y - 0.06, z], [-1, tilt, 0]));
}
function wiper(b, sg, z0, y0, z1, y1) {
  b.strip(
    'dk2',
    'x',
    sg,
    [
      [z0, y0],
      [z1, y1],
    ],
    0.012,
    0.012,
  );
  const h = b.at('x', sg, z0, y0);
  h && b.geo('dk2', new THREE.CylinderGeometry(0.013, 0.016, 0.02, 10), [h.p[0], h.p[1], h.p[2]]);
}
function handle(b, x, y, m = 'chrome', L = 0.13) {
  b.both(s => {
    const h = b.at('z', s, x, y);
    h &&
      (b.box(m, [x, y, h.p[2] + s * 0.024], [L, 0.02, 0.014], 6e-3),
      b.box(m, [x + L * 0.4, y, h.p[2] + s * 0.01], [0.022, 0.026, 0.03], 6e-3),
      b.box(m, [x - L * 0.4, y, h.p[2] + s * 0.01], [0.03, 0.03, 0.03], 8e-3));
  });
}
function mirror(b, x, y, m, o = {}) {
  b.both(s => {
    const h = b.at('z', s, x, y);
    if (!h) return;
    const z = h.p[2];
    if (o.round)
      (b.geo('chrome', new THREE.CylinderGeometry(6e-3, 8e-3, 0.13, 8).rotateX(s * 0.9), [x, y + 0.035, z + s * 0.05]),
        b.lathe(
          'chrome',
          [
            [0, 0.03],
            [0.03, 0.024],
            [0.055, 8e-3],
            [0.06, 0],
            [0.056, -4e-3],
          ],
          [x, y + 0.09, z + s * 0.115],
          [1, 0, 0],
        ),
        b.lathe(
          'mir',
          [
            [0.055, 0],
            [0, 0],
          ].reverse(),
          [x - 4e-3, y + 0.09, z + s * 0.115],
          [-1, 0, 0],
        ));
    else {
      const S2 = o.s ?? [0.07, 0.1, 0.17];
      (b.box(m, [x, y + 0.05, z + s * (0.045 + S2[2] / 2)], S2, 0.03),
        b.box(m === 'paint' ? 'blk' : m, [x + 0.01, y + 0.025, z + s * 0.035], [0.05, 0.035, 0.1], 0.012),
        b.box('mir', [x - S2[0] / 2 - 1e-3, y + 0.05, z + s * (0.045 + S2[2] / 2)], [6e-3, S2[1] * 0.8, S2[2] * 0.84], 3e-3));
    }
  });
}
function plate(b, x, y, sg, tilt = 0) {
  (b.dec.push({ k: 'plate', x, y, z: 0, w: 0.4, h: 0.13, sg, tilt }),
    b.box('blk', [x - sg * 6e-3, y, 0], [8e-3, 0.142, 0.412], 3e-3, void 0));
}
function roundLamp(b, p, r, dir, o = {}) {
  const rim = o.rim ?? 0.018;
  if (!o.nocut)
    for (const from of ['paint', 'blk', 'blusa'])
      b.cut('x', 1, circ(p[2], p[1], r + rim * 0.6, 20), null, { from, nmin: 0.02, deep: p[0] - 0.2, zone: ['front', 'side'] });
  (b.lathe(
    o.m ?? 'chrome',
    [
      [r + rim, -0.05],
      [r + rim, -4e-3],
      [r + rim * 0.7, 8e-3],
      [r + rim * 0.25, 0.01],
      [r, 2e-3],
      [r - 4e-3, -0.02],
    ],
    p,
    dir,
    36,
  ),
    b.lathe(
      'silver',
      [
        [r, -8e-3],
        [r * 0.8, -0.035],
        [r * 0.4, -0.055],
        [0, -0.06],
      ].reverse(),
      p,
      dir,
      28,
    ),
    b.lathe(
      'lamp',
      [
        [0, 0.02],
        [r * 0.4, 0.0175],
        [r * 0.75, 9e-3],
        [r * 0.99, -6e-3],
      ],
      p,
      dir,
      32,
    ));
  for (let i = -3; i <= 3; i++) {
    const w = sqrt(max(0, 1 - (i / 4) ** 2)) * r * 1.7,
      g = new THREE.BoxGeometry(25e-4, w, 2e-3);
    (g.translate((i * r) / 4, 0, 0.0195 - (i / 4) ** 2 * 0.016 - 3e-3), b.geo('lens', g, p, dir));
  }
}
function interior(b, o) {
  ((b.int = { dx: o.dx, dy: o.dy, w: o.dw, fy: o.fy, sy: o.sy, sx: o.seats[0][0] }),
    b.box('painel', [o.dx, o.dy - 0.07, 0], [0.3, 0.17, o.dw * 2], 0.05),
    b.box('painel', [o.dx - 0.03, o.dy + 0.03, o.sz], [0.16, 0.05, 0.38], 0.02),
    wheelSt(b, o.dx - 0.3, o.dy + 0.01, o.sz, o.sr, o.st),
    seats(b, o.seats, o.sy, 0.5, 'seat', o.hb),
    b.box('dark', [(o.fx + o.rx) / 2, o.fy, 0], [o.fx - o.rx, 0.03, o.dw * 2], 0.01));
}
function wheelGeo(id, R, wid) {
  const w = new B(),
    h = wid / 2,
    sW = R > 0.33 ? 0.13 : 0.115,
    r = R - (id === 'omega' ? 0.115 : id === 'kadett' ? 0.106 : id === 'marea' || R < 0.295 ? 0.112 : sW),
    tp = [
      [r - 4e-3, -h * 0.72],
      [r + 0.02, -h * 0.92],
      [r + (R - r) * 0.5, -h * 1.03],
      [R - 0.022, -h * 0.93],
      [R - 6e-3, -h * 0.78],
      [R, -h * 0.4],
      [R, h * 0.4],
      [R - 6e-3, h * 0.78],
      [R - 0.022, h * 0.93],
      [r + (R - r) * 0.5, h * 1.03],
      [r + 0.02, h * 0.92],
      [r - 4e-3, h * 0.72],
    ].reverse();
  w.lathe('tire', tp, null, null, 30);
  const ring = (m, p) => w.lathe(m, p, null, null, 30),
    f = h * 0.72;
  {
    const k = [
      [r - 0.01, -f],
      [r - 0.015, f * 0.2],
    ];
    ((k.keep = 1), w.lathe('dark', k, null, null, 24));
  }
  w.lathe(
    'drum',
    [
      [0.13, -f * 0.5],
      [0.13, f * 0.05],
      [0.12, f * 0.1],
      [0, f * 0.12],
    ],
    null,
    null,
    24,
  );
  const holes = (n, rr, sx, sy, z, m = 'dark') => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 2 * PI,
        g = new THREE.CircleGeometry(1, 12);
      (g.scale(sx, sy, 1), g.translate(rr, 0, z), g.rotateZ(a), w.geo(m, g));
    }
  };
  if (id === 'omega') {
    ring('alloy', [
      [r + 6e-3, f],
      [r + 4e-3, f + 6e-3],
      [r - 8e-3, f + 4e-3],
      [r - 0.02, f - 0.012],
      [r - 0.022, -f],
    ]);
    for (let i = 0; i < 5; i++) {
      const sh = rpoly(
          [
            [0.028, -0.034],
            [0.028, 0.034],
            [r - 0.06, 0.03],
            [r - 0.012, 0.062],
            [r - 0.012, -0.062],
            [r - 0.06, -0.03],
          ],
          0.012,
          3,
        ).map(q => q),
        g = plate2(sh, 0.022, 5e-3);
      g.translate(0, 0, f - 0.034);
      const P = g.attributes.position;
      for (let k = 0; k < P.count; k++) {
        const q = hypot(P.getX(k), P.getY(k));
        P.setZ(k, P.getZ(k) + 0.012 * (1 - (q / r) ** 2) - 4e-3);
      }
      (g.computeVertexNormals(),
        g.rotateZ((i / 5) * 2 * PI + PI / 2),
        w.geo('alloy', g),
        w.lathe(
          'dk2',
          [
            [0, 4e-3],
            [7e-3, 3e-3],
            [8e-3, 0],
          ],
          [0.05 * cos((i / 5) * 2 * PI + 0.63 + PI / 2), 0.05 * sin((i / 5) * 2 * PI + 0.63 + PI / 2), f + 3e-3],
          [0, 0, 1],
          8,
        ));
    }
    ring('alloy', [[0, f + 0.012], [0.028, f + 0.011], [0.034, f + 5e-3], null, [0.034, f + 5e-3], [0.066, f + 1e-3], [0.07, f - 0.02]]);
  } else if (id === 'marea') {
    ring('alloy', [
      [r + 6e-3, f],
      [r + 4e-3, f + 6e-3],
      [r - 7e-3, f + 5e-3],
      [r - 0.016, f - 8e-3],
      [r - 0.02, f - 0.02],
      [r - 0.022, -f],
    ]);
    for (let i = 0; i < 7; i++) {
      const g = plate2(
        rpoly(
          [
            [0.034, -0.016],
            [0.034, 0.016],
            [r - 0.05, 0.013],
            [r - 0.012, 0.024],
            [r - 0.012, -0.024],
            [r - 0.05, -0.013],
          ],
          6e-3,
          2,
        ),
        0.02,
        5e-3,
      );
      g.translate(0, 0, f - 0.032);
      const P = g.attributes.position;
      for (let k = 0; k < P.count; k++) {
        const q = hypot(P.getX(k), P.getY(k));
        P.setZ(k, P.getZ(k) + 0.012 * (1 - (q / r) ** 2) - 4e-3);
      }
      (g.computeVertexNormals(), g.rotateZ((i / 7) * 2 * PI + PI / 2), w.geo('alloy', g));
    }
    ring('alloy', [[0, f + 0.01], [0.026, f + 9e-3], [0.031, f + 4e-3], null, [0.031, f + 3e-3], [0.06, f], [0.066, f - 0.022]]);
  } else if (id === 'palio') {
    ring(
      'alloy',
      [
        [r + 8e-3, f + 1e-3],
        [r + 4e-3, f + 8e-3],
        [r - 8e-3, f + 8e-3],
        [r * 0.55, f + 0.013],
        [0.03, f + 0.015],
        [0, f + 0.015],
      ].reverse(),
    );
    for (let i = 0; i < 10; i++) {
      const g = new THREE.ShapeGeometry(
        new THREE.Shape(
          rpoly(
            [
              [r * 0.5, -2e-3],
              [r * 0.7, 0.024],
              [r - 0.012, 0.025],
              [r - 8e-3, -0.016],
              [r * 0.76, -0.012],
            ],
            6e-3,
            3,
          ).map(q => new THREE.Vector2(...q)),
        ),
      );
      g.rotateZ((i / 10) * 2 * PI);
      const P = g.attributes.position;
      for (let k = 0; k < P.count; k++) {
        const q = hypot(P.getX(k), P.getY(k));
        P.setZ(k, f + 9e-3 + (5e-3 * (r - 8e-3 - q)) / (r * 0.45));
      }
      w.geo('dark', g);
    }
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * 2 * PI;
      w.lathe(
        'dk2',
        [
          [0, 3e-3],
          [85e-4, 25e-4],
          [95e-4, 0],
        ],
        [0.052 * cos(a), 0.052 * sin(a), f + 0.013],
        [0, 0, 1],
        10,
      );
    }
    w.lathe(
      'dk2',
      [
        [0, 4e-3],
        [0.02, 3e-3],
        [0.022, 0],
      ],
      [0, 0, f + 0.0145],
      [0, 0, 1],
      16,
    );
  } else if (id === 'delrey') {
    (ring('alloy', [
      [r + 6e-3, f],
      [r + 4e-3, f + 6e-3],
      [r - 7e-3, f + 5e-3],
      [r - 0.016, f - 6e-3],
      [r - 0.02, f - 0.02],
      [r - 0.022, -f],
    ]),
      ring('alloy', [
        [0.084, f + 6e-3],
        [0.09, f],
        [r - 0.012, f - 4e-3],
        [r - 0.012, f - 0.02],
      ]));
    for (let i = 0; i < 16; i++) {
      const g = new THREE.ShapeGeometry(
        new THREE.Shape(
          rpoly(
            [
              [0.096, -95e-4],
              [0.096, 95e-4],
              [r - 0.022, 0.0155],
              [r - 0.022, -0.0155],
            ],
            4e-3,
            3,
          ).map(q => new THREE.Vector2(...q)),
        ),
      );
      (g.translate(0, 0, f + 15e-4), g.rotateZ((i / 16) * 2 * PI), w.geo('dark', g));
    }
    ring('alloy', [
      [0, f + 0.01],
      [0.03, f + 0.01],
      [0.076, f + 8e-3],
      [0.086, f + 3e-3],
      [0.088, f - 0.01],
    ]);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * 2 * PI + PI / 4;
      w.lathe(
        'dk2',
        [
          [0, 4e-3],
          [0.01, 3e-3],
          [0.011, 0],
        ],
        [0.054 * cos(a), 0.054 * sin(a), f + 8e-3],
        [0, 0, 1],
        10,
      );
    }
  } else if (id === 'belina') {
    (ring('alloy', [
      [r + 6e-3, f],
      [r + 4e-3, f + 7e-3],
      [r - 8e-3, f + 6e-3],
      [r - 0.016, f - 6e-3],
      null,
      [r - 0.016, f - 6e-3],
      [r - 0.05, f + 2e-3],
      [0.055, f + 0.01],
      [0.05, f + 4e-3],
    ]),
      ring('steel', [
        [r - 0.014, f - 0.01],
        [r - 0.02, -f],
      ]));
    for (let i = 0; i < 8; i++) {
      const g = new THREE.ShapeGeometry(
          new THREE.Shape(
            rpoly(
              [
                [r * 0.6, -0.012],
                [r * 0.6, 0.012],
                [r - 0.02, 0.026],
                [r - 0.02, -0.026],
              ],
              6e-3,
              3,
            ).map(q => new THREE.Vector2(...q)),
          ),
        ),
        P = g.attributes.position;
      g.rotateZ((i / 8) * 2 * PI);
      for (let k = 0; k < P.count; k++) P.setZ(k, f + 0.012 - 0.01 * (hypot(P.getX(k), P.getY(k)) / r));
      w.geo('dark', g);
    }
    ring('dk2', [
      [0, f + 0.024],
      [0.026, f + 0.023],
      [0.034, f + 0.016],
      [0.036, f + 4e-3],
    ]);
  } else if (id === 'kadett') {
    ring('alloy', [
      [r + 6e-3, f],
      [r + 4e-3, f + 6e-3],
      [r - 7e-3, f + 5e-3],
      [r - 0.016, f - 8e-3],
      [r - 0.02, f - 0.02],
      [r - 0.022, -f],
    ]);
    for (let i = 0; i < 5; i++)
      for (const s of [-1, 1]) {
        const g = plate2(
          rpoly(
            [
              [0.04, s * 4e-3],
              [0.04, s * 0.026],
              [r - 0.05, s * 0.042],
              [r - 0.012, s * 0.056],
              [r - 0.012, s * 0.012],
              [r - 0.05, s * 9e-3],
            ],
            5e-3,
            1,
          ),
          0.02,
          4e-3,
        );
        g.translate(0, 0, f - 0.03);
        const P = g.attributes.position;
        for (let k = 0; k < P.count; k++) {
          const q = hypot(P.getX(k), P.getY(k));
          P.setZ(k, P.getZ(k) + 0.01 * (1 - (q / r) ** 2) - 3e-3);
        }
        (g.computeVertexNormals(), g.rotateZ((i / 5) * 2 * PI + PI / 2), w.geo('alloy', g));
      }
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * 2 * PI + PI / 4;
      w.lathe(
        'dk2',
        [
          [0, 5e-3],
          [7e-3, 4e-3],
          [8e-3, 0],
        ],
        [0.048 * cos(a), 0.048 * sin(a), f + 2e-3],
        [0, 0, 1],
        8,
      );
    }
    ring('alloy', [
      [0, f + 0.01],
      [0.026, f + 9e-3],
      [0.031, f + 4e-3],
      null,
      [0.031, f + 3e-3],
      [0.06, f + 5e-4],
      [0.068, f - 4e-3],
      [0.072, f - 0.024],
    ]);
  } else if (
    (ring(id === 'opala' ? 'steel' : id === 'kombi' ? 'white' : 'steel', [
      [r + 6e-3, f],
      [r + 4e-3, f + 7e-3],
      [r - 6e-3, f + 6e-3],
      [r - 0.012, f - 4e-3],
      [r - 0.02, f - 0.03],
      [r - 0.03, f - 0.036],
      [r - 0.045, f - 0.032],
      [r - 0.06, f - 0.02],
      [r - 0.085, f - 0.016],
      [0.05, f - 0.02],
    ]),
    id === 'opala')
  ) {
    (ring('chrome', [
      [r + 0.01, f + 2e-3],
      [r + 6e-3, f + 0.012],
      [r - 8e-3, f + 0.011],
      [r - 0.017, f - 2e-3],
      [r - 0.02, f - 0.02],
    ]),
      holes(10, r - 0.045, 0.012, 0.017, f - 0.0275),
      ring('chrome', [
        [0, f + 0.024],
        [0.03, f + 0.022],
        [0.05, f + 0.014],
        [0.062, f + 4e-3],
        [0.07, f - 0.018],
      ]),
      ring('dk2', [
        [0, f + 0.0255],
        [0.018, f + 0.025],
        [0.02, f + 0.023],
      ]));
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * 2 * PI;
      w.lathe(
        'chrome',
        [
          [0, 0.012],
          [8e-3, 0.01],
          [0.01, 0],
        ],
        [0.086 * cos(a), 0.086 * sin(a), f - 0.017],
        [0, 0, 1],
        8,
      );
    }
  } else
    (holes(8, r - 0.032, 75e-4, 0.022, f - 0.0335),
      ring(
        'chrome',
        id === 'kombi'
          ? [
              [0, f + 0.04],
              [0.05, f + 0.037],
              [0.085, f + 0.026],
              [0.112, f + 6e-3],
              [0.122, f - 0.012],
              [0.125, f - 0.02],
            ]
          : [
              [0, f + 0.026],
              [0.07, f + 0.024],
              [0.1, f + 0.017],
              [0.115, f + 4e-3],
              [0.121, f - 0.018],
            ],
      ));
  for (const k of ['dark', 'dk2', 'drum']) w.bk[k] && (w.bk.tire.p.push(...w.bk[k].p), w.bk.tire.n.push(...w.bk[k].n), delete w.bk[k]);
  return w;
}
function gear(b, m, p, dir, R, h = 8e-3) {
  const q = [];
  for (let i = 0; i < 8; i++)
    for (const [d, k] of [
      [-0.3, 0.8],
      [-0.19, 1],
      [0.19, 1],
      [0.3, 0.8],
    ]) {
      const a = ((i + d) / 8) * 2 * PI;
      q.push([R * k * cos(a), R * k * sin(a)]);
    }
  const s = new THREE.Shape(q.map(k => new THREE.Vector2(...k)));
  (s.holes.push(new THREE.Path(circ(0, 0, R * 0.55, 20).map(k => new THREE.Vector2(...k)))),
    b.geo(
      m,
      new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: !0, bevelSize: R * 0.03, bevelThickness: R * 0.03, bevelSegments: 1 }),
      p,
      dir,
    ),
    b.lathe(
      m,
      [
        [0, h + R * 0.1],
        [R * 0.18, h + R * 0.08],
        [R * 0.27, h * 0.5],
        [R * 0.29, 0],
      ],
      p,
      dir,
      20,
    ));
}
const CAR_INFO = {
  besouro: {
    nome: 'Fusca 1300 (1975)',
    L: 4.03,
    W: 1.54,
    H: 1.5,
    WB: 2.4,
    massa: 780,
    cx: 0.48,
    area: 1.8,
    R: 0.318,
    motor: 'boxer',
    engineAt: 'tras',
    cores: [
      { n: 'Azul Ni\xE1gara', c: '#6f9cb8' },
      { n: 'Vermelho Montana', c: '#a11d1a' },
      { n: 'Branco L\xF3tus', c: '#eceadd' },
      { n: 'Bege Alabastro', c: '#d3c6a5' },
      { n: 'Verde Hippie', c: '#7d9a3c' },
      { n: 'Amarelo Saf\xE1ri', c: '#d9a634' },
      { n: 'Azul Pav\xE3o', c: '#1b5a7a' },
      { n: 'Preto', c: '#0d0d0e' },
    ],
  },
  kombi: {
    nome: 'Kombi Corujinha (1974)',
    L: 4.28,
    W: 1.75,
    H: 1.94,
    WB: 2.4,
    massa: 1070,
    cx: 0.45,
    area: 2.9,
    R: 0.335,
    motor: 'boxer',
    engineAt: 'tras',
    blusa: '#efece0',
    cores: [
      { n: 'Verde Velvet', c: '#5f7f6b' },
      { n: 'Azul Pastel', c: '#7ea3b0' },
      { n: 'Vermelho Calipso', c: '#a3301f' },
      { n: 'Azul Diamante', c: '#23507d' },
      { n: 'Bege Nilo', c: '#c9b88f' },
      { n: 'Branco L\xF3tus', c: '#eceadd' },
      { n: 'Verde Caribe', c: '#3f8f86' },
    ],
  },
  opala: {
    nome: 'Opala Cup\xEA (1976)',
    L: 4.67,
    W: 1.76,
    H: 1.37,
    WB: 2.67,
    massa: 1140,
    cx: 0.45,
    area: 1.98,
    R: 0.318,
    motor: 'seis',
    engineAt: 'frente',
    cores: [
      { n: 'Vermelho C\xE1dmium', c: '#a3181a' },
      { n: 'Amarelo Sideral', c: '#dba51f' },
      { n: 'Branco Everest', c: '#edebe2' },
      { n: 'Azul Dan\xFAbio', c: '#1f4a86' },
      { n: 'Verde Angra', c: '#1f5a48' },
      { n: 'Prata Lunar', c: '#a9adb0' },
      { n: 'Marrom Caravela', c: '#5a3322' },
      { n: 'Preto Formal', c: '#0c0c0d' },
    ],
  },
  caravan: {
    nome: 'Caravan (1976)',
    L: 4.63,
    W: 1.76,
    H: 1.39,
    WB: 2.67,
    massa: 1210,
    cx: 0.46,
    area: 2,
    R: 0.318,
    motor: 'seis',
    engineAt: 'frente',
    cores: [
      { n: 'Bege Alabastro', c: '#cdbb94' },
      { n: 'Azul Dan\xFAbio', c: '#1f4a86' },
      { n: 'Branco Everest', c: '#edebe2' },
      { n: 'Vermelho C\xE1dmium', c: '#a3181a' },
      { n: 'Verde Angra', c: '#1f5a48' },
      { n: 'Prata Lunar', c: '#a9adb0' },
      { n: 'Marrom Caravela', c: '#5a3322' },
    ],
  },
  omega: {
    nome: 'Omega CD 4.1 (1995)',
    L: 4.74,
    W: 1.76,
    H: 1.45,
    WB: 2.73,
    massa: 1410,
    cx: 0.3,
    area: 2.05,
    R: 0.318,
    motor: 'injet',
    engineAt: 'frente',
    cores: [
      { n: 'Azul Strauss', c: '#1b2f55' },
      { n: 'Vermelho Goya', c: '#6e1220' },
      { n: 'Prata Argenta', c: '#b4b8bb' },
      { n: 'Preto Liszt', c: '#0d0e10' },
      { n: 'Verde Mozart', c: '#1c4038' },
      { n: 'Branco Mahler', c: '#eeeeea' },
      { n: 'Cinza Bartok', c: '#5b6066' },
    ],
  },
  suprema: {
    nome: 'Omega Suprema CD (1995)',
    L: 4.77,
    W: 1.76,
    H: 1.48,
    WB: 2.73,
    massa: 1480,
    cx: 0.33,
    area: 2.08,
    R: 0.318,
    motor: 'injet',
    engineAt: 'frente',
    cores: [
      { n: 'Verde Mozart', c: '#1c4038' },
      { n: 'Azul Strauss', c: '#1b2f55' },
      { n: 'Prata Argenta', c: '#b4b8bb' },
      { n: 'Vermelho Goya', c: '#6e1220' },
      { n: 'Preto Liszt', c: '#0d0e10' },
      { n: 'Branco Mahler', c: '#eeeeea' },
    ],
  },
  kadett: {
    nome: 'Kadet\xE3o GSi 2.0 (1993)',
    L: 4.07,
    W: 1.66,
    H: 1.39,
    WB: 2.52,
    massa: 1065,
    cx: 0.32,
    area: 1.9,
    R: 0.298,
    motor: 'quatro',
    engineAt: 'frente',
    cores: [
      { n: 'Vermelho', c: '#b3131a' },
      { n: 'Branco', c: '#eeeeea' },
      { n: 'Preto', c: '#0d0e10' },
      { n: 'Prata met\xE1lico', c: '#b0b4b8' },
      { n: 'Azul met\xE1lico', c: '#1d3f78' },
      { n: 'Verde met\xE1lico', c: '#1f4a42' },
      { n: 'Cinza met\xE1lico', c: '#565b61' },
    ],
  },
  f147: {
    nome: 'Fiat 147 L 1.3 (1979)',
    L: 3.63,
    W: 1.54,
    H: 1.35,
    WB: 2.225,
    massa: 790,
    cx: 0.47,
    area: 1.78,
    R: 0.281,
    motor: 'ohc',
    engineAt: 'frente',
    cores: [
      { n: 'Laranja', c: '#cf5a1c' },
      { n: 'Amarelo', c: '#dcb02a' },
      { n: 'Branco', c: '#eceadf' },
      { n: 'Vermelho', c: '#a51c1a' },
      { n: 'Azul', c: '#2f6390' },
      { n: 'Verde', c: '#3f6d46' },
      { n: 'Bege', c: '#c9b88e' },
    ],
  },
  corcel: {
    nome: 'Corcel II L 1.6 (1982)',
    L: 4.47,
    W: 1.66,
    H: 1.35,
    WB: 2.44,
    massa: 960,
    cx: 0.44,
    area: 1.9,
    R: 0.29,
    motor: 'ohv',
    engineAt: 'frente',
    cores: [
      { n: 'Verde met\xE1lico', c: '#4a6a52' },
      { n: 'Dourado', c: '#a98a4e' },
      { n: 'Branco', c: '#eceadf' },
      { n: 'Azul met\xE1lico', c: '#35587f' },
      { n: 'Vermelho', c: '#8f1f1d' },
      { n: 'Prata', c: '#aeb1b2' },
      { n: 'Preto', c: '#0d0d0e' },
    ],
  },
  delrey: {
    nome: 'Del Rey Ghia 1.6 (1984)',
    L: 4.5,
    W: 1.67,
    H: 1.35,
    WB: 2.44,
    massa: 1040,
    cx: 0.43,
    area: 1.9,
    R: 0.29,
    motor: 'ohv',
    engineAt: 'frente',
    cores: [
      { n: 'Dourado met\xE1lico', c: '#94844a' },
      { n: 'Prata', c: '#a8acae' },
      { n: 'Azul met\xE1lico', c: '#27425f' },
      { n: 'Dourado', c: '#9b8152' },
      { n: 'Marrom met\xE1lico', c: '#4e3427' },
      { n: 'Cinza met\xE1lico', c: '#575b5e' },
      { n: 'Branco', c: '#eceadf' },
      { n: 'Preto', c: '#0d0d0e' },
    ],
  },
  belina: {
    nome: 'Del Rey Belina 1.6 (1987)',
    L: 4.5,
    W: 1.67,
    H: 1.35,
    WB: 2.44,
    massa: 1040,
    cx: 0.43,
    area: 1.9,
    R: 0.29,
    motor: 'ohv',
    engineAt: 'frente',
    cores: [
      { n: 'Champanhe met\xE1lico', c: '#a08a6c' },
      { n: 'Prata', c: '#a8acae' },
      { n: 'Azul met\xE1lico', c: '#27425f' },
      { n: 'Dourado', c: '#9b8152' },
      { n: 'Marrom met\xE1lico', c: '#4e3427' },
      { n: 'Cinza met\xE1lico', c: '#575b5e' },
      { n: 'Branco', c: '#eceadf' },
      { n: 'Preto', c: '#0d0d0e' },
    ],
  },
  palio: {
    nome: 'Palio EDX 1.0 (1997)',
    L: 3.73,
    W: 1.61,
    H: 1.44,
    WB: 2.361,
    massa: 900,
    cx: 0.33,
    area: 2,
    R: 0.29,
    motor: 'mpi',
    engineAt: 'frente',
    cores: [
      { n: 'Azul claro met\xE1lico', c: '#2d8fb8' },
      { n: 'Vermelho', c: '#b0141b' },
      { n: 'Branco', c: '#eeeeea' },
      { n: 'Verde met\xE1lico', c: '#1d5a52' },
      { n: 'Azul met\xE1lico', c: '#23468a' },
      { n: 'Prata met\xE1lico', c: '#b2b6ba' },
      { n: 'Cinza met\xE1lico', c: '#5a5f64' },
      { n: 'Preto', c: '#0d0e10' },
    ],
  },
  marea: {
    nome: 'Marea HLX 2.0 20V (1999)',
    L: 4.39,
    W: 1.74,
    H: 1.42,
    WB: 2.54,
    massa: 1290,
    cx: 0.32,
    area: 2.05,
    R: 0.305,
    motor: 'cinco',
    engineAt: 'frente',
    cores: [
      { n: 'Azul met\xE1lico', c: '#1b3358' },
      { n: 'Prata met\xE1lico', c: '#b3b7ba' },
      { n: 'Vermelho met\xE1lico', c: '#7a1219' },
      { n: 'Verde met\xE1lico', c: '#1e4640' },
      { n: 'Preto', c: '#0d0e10' },
      { n: 'Cinza met\xE1lico', c: '#565b61' },
      { n: 'Branco', c: '#eeeeea' },
    ],
  },
};
Object.assign(CAR_INFO, INFO1, INFO2, INFO3, INFO4, INFO5, INFO6);
const CARS = {
  besouro() {
    let b = new B(),
      R = 0.318,
      FX = 1.225,
      RX = -1.175,
      side = pf([
        [0, -0.075],
        [0.12, -0.045],
        [0.4, -0.008],
        [0.7, 0],
        [0.88, -0.012],
        [1, -0.03],
      ]);
    shell(b, {
      R: R,
      ax: [FX, RX],
      ar: 0.37,
      xf: 1.8,
      xr: -1.8,
      step: 0.07,
      er: [0.1, 0.1],
      zn: 0.62,
      crease: 40,
      top: [
        [-1.8, 0.42],
        [-1.765, 0.56],
        [-1.7, 0.7],
        [-1.6, 0.845],
        [-1.45, 0.995],
        [-1.25, 1.14],
        [-1.05, 1.255],
        [-0.8, 1.37],
        [-0.5, 1.455],
        [-0.15, 1.497],
        [0.05, 1.49],
        [0.22, 1.455],
        [0.33, 1.405],
        [0.4, 1.35],
        [0.62, 1.06],
        [0.67, 1.012],
        [0.75, 1],
        [1, 0.975],
        [1.25, 0.93],
        [1.45, 0.865],
        [1.6, 0.78],
        [1.7, 0.68],
        [1.765, 0.56],
        [1.8, 0.44],
      ],
      belt: [
        [-1.8, 0.36],
        [-1.7, 0.54],
        [-1.5, 0.74],
        [-1.3, 0.86],
        [-1.05, 0.945],
        [-0.7, 0.985],
        [0.3, 0.985],
        [0.66, 0.965],
        [0.9, 0.89],
        [1.2, 0.82],
        [1.5, 0.71],
        [1.7, 0.54],
        [1.8, 0.37],
      ],
      hw: [
        [-1.8, 0.3],
        [-1.6, 0.43],
        [-1.3, 0.555],
        [-1, 0.645],
        [-0.6, 0.685],
        [0, 0.69],
        [0.45, 0.675],
        [0.75, 0.635],
        [1.1, 0.55],
        [1.45, 0.44],
        [1.7, 0.33],
        [1.8, 0.27],
      ],
      gw: [
        [-1.8, 0.24],
        [-1.6, 0.37],
        [-1.3, 0.51],
        [-1, 0.6],
        [-0.6, 0.635],
        [0, 0.64],
        [0.5, 0.63],
        [0.75, 0.55],
        [1.1, 0.47],
        [1.45, 0.36],
        [1.7, 0.25],
        [1.8, 0.19],
      ],
      sill: [
        [-1.8, 0.37],
        [-1.5, 0.35],
        [-0.9, 0.24],
        [0.9, 0.24],
        [1.45, 0.34],
        [1.8, 0.37],
      ],
      bow: [
        [-1.8, 0.05],
        [-1.2, -0.11],
        [-0.8, -0.1],
        [-0.4, 0],
        [0.1, 0.03],
        [0.4, 0.11],
        [0.8, 0.08],
        [1.8, 0.05],
      ],
      crown: [
        [-1.8, 0.03],
        [-1.3, 0.05],
        [-0.8, 0.045],
        [0.2, 0.04],
        [0.7, 0.05],
        [1.2, 0.06],
        [1.8, 0.03],
      ],
      rs: [
        [-1.8, 0.05],
        [-1.2, 0.06],
        [-0.6, 0.035],
        [0.6, 0.035],
        [1, 0.05],
        [1.8, 0.05],
      ],
      rr: [
        [-1.8, 0.2],
        [-0.8, 0.13],
        [0.3, 0.1],
        [0.7, 0.08],
        [1.2, 0.25],
        [1.8, 0.2],
      ],
      tum: [
        [-1.8, 0.5],
        [-1, 0.36],
        [-0.5, 0.24],
        [0.4, 0.22],
        [0.7, 0.3],
        [1.8, 0.4],
      ],
      rc: [
        [-1.8, 0.1],
        [-1.2, 0.16],
        [-0.6, 0.12],
        [0.3, 0.09],
        [0.8, 0.14],
        [1.8, 0.1],
      ],
      side: (t, x) => side(t) + (x > 0 ? smooth(1.45, 1.7, x) * 0.24 : smooth(1.45, 1.7, -x) * 0.2) * (1 - smooth(0.12, 0.85, t)),
      gc: 0.25,
      wf: [1.3, 0.05],
      lf: () => 0,
      wr: [-1.3, 0.05],
      lr: () => 0,
    });
    let fender = (T, Zo, Zi, Yb, x0, x1, nm) => {
      let xs = Array.from({ length: 31 }, (_, i) => {
          let t2 = i / 30,
            e = 0.5 - 0.5 * cos(PI * t2);
          return lerp(x0, x1, lerp(t2, e, 0.75));
        }),
        t = pf(T),
        zo = pf(Zo),
        zi = pf(Zi),
        yb = pf(Yb);
      for (let s of [1, -1])
        b.grid(
          xs.map(x => {
            let r = [],
              Y = t(x),
              bb = yb(x),
              o = zo(x),
              zn = zi(x);
            for (let k = 0; k <= 16; k++) {
              let a = ((k / 16) * PI) / 2,
                sx = Math.pow(sin(a), 0.82),
                sy = Math.pow(cos(a), 0.78);
              r.push([x, bb + (Y - bb) * sy, s * (zn + (o - zn) * sx)]);
            }
            for (let k = 1; k <= 3; k++) r.push([x, bb - k * 0.006, s * (o - k * k * 0.0016)]);
            return r;
          }),
          nm,
        );
    };
    (fender(
      [
        [0.6, 0.31],
        [0.66, 0.36],
        [0.76, 0.5],
        [0.88, 0.655],
        [1, 0.765],
        [1.15, 0.835],
        [1.28, 0.853],
        [1.42, 0.835],
        [1.56, 0.775],
        [1.68, 0.685],
        [1.77, 0.57],
        [1.825, 0.45],
        [1.84, 0.37],
      ],
      [
        [0.6, 0.725],
        [0.8, 0.752],
        [1, 0.765],
        [1.25, 0.77],
        [1.5, 0.757],
        [1.66, 0.725],
        [1.77, 0.675],
        [1.825, 0.6],
        [1.84, 0.53],
      ],
      [
        [0.6, 0.6],
        [0.9, 0.55],
        [1.25, 0.4],
        [1.5, 0.26],
        [1.84, 0.12],
      ],
      [
        [0.6, 0.3],
        [1.2, 0.36],
        [1.7, 0.38],
        [1.84, 0.355],
      ],
      0.6,
      1.84,
      'fenf',
    ),
      fender(
        [
          [-0.6, 0.31],
          [-0.65, 0.39],
          [-0.74, 0.56],
          [-0.86, 0.7],
          [-1, 0.8],
          [-1.17, 0.843],
          [-1.35, 0.815],
          [-1.52, 0.72],
          [-1.67, 0.6],
          [-1.78, 0.46],
          [-1.82, 0.37],
        ],
        [
          [-0.6, 0.725],
          [-0.8, 0.762],
          [-1, 0.77],
          [-1.25, 0.77],
          [-1.5, 0.75],
          [-1.68, 0.7],
          [-1.78, 0.63],
          [-1.82, 0.56],
        ],
        [
          [-0.6, 0.62],
          [-0.9, 0.58],
          [-1.25, 0.5],
          [-1.5, 0.4],
          [-1.82, 0.28],
        ],
        [
          [-0.6, 0.3],
          [-1.2, 0.37],
          [-1.7, 0.38],
          [-1.82, 0.355],
        ],
        -0.6,
        -1.82,
        'fenr',
      ));
    let LP = [1.755, 0.665, 0.535],
      LD = nrm([1, 0.03, 0.05]);
    (b.both(s => {
      let g = [],
        q = new THREE.Quaternion().setFromUnitVectors(new V3(0, 0, 1), new V3(LD[0], LD[1], LD[2] * s));
      for (let [r, z] of [
        [0.128, -0.3],
        [0.126, -0.2],
        [0.121, -0.11],
        [0.114, -0.045],
        [0.108, -0.012],
      ]) {
        let l = [];
        for (let k = 0; k <= 24; k++) {
          let a = (-k / 24) * 2 * PI,
            v = new V3(r * cos(a), r * sin(a), z).applyQuaternion(q);
          l.push([LP[0] + v.x, LP[1] + v.y, LP[2] * s + v.z]);
        }
        g.push(l);
      }
      ((b.voteFn = T => T.reduce((h, t) => h + t.n[1] * (t.v[0].p[1] - LP[1]) + t.n[2] * (t.v[0].p[2] - LP[2] * s), 0)),
        b.grid(g, 'can'),
        (b.voteFn = null));
    }),
      b.normals(40),
      arch(b, FX, 0.372, { y: 0.315, ry: 0.365, y0: 0.3, zone: ['fenf'] }),
      arch(b, RX, 0.37, { y: 0.3, ry: 0.34, y0: 0.3, zone: ['fenr'] }),
      b.both(s => roundLamp(b, [LP[0], LP[1], LP[2] * s], 0.092, [LD[0], LD[1], LD[2] * s], { rim: 0.017, nocut: 1 })),
      windowS(
        b,
        [
          [0.375, 1.018, 0.05],
          [0.225, 1.335, 0.06],
          [-0.02, 1.392, 0.12],
          [-0.262, 1.392, 0.04],
          [-0.262, 1.018, 0.035],
        ],
        { rub: 0.012, trim: 0.012 },
      ),
      windowS(
        b,
        [
          [-0.345, 1.018, 0.035],
          [-0.345, 1.388, 0.04],
          [-0.62, 1.352, 0.1],
          [-0.86, 1.215, 0.12],
          [-0.98, 1.045, 0.07],
          [-0.93, 1.018, 0.05],
        ],
        { rub: 0.012, trim: 0.012 },
      ),
      b.both(s =>
        b.strip(
          'chrome',
          'z',
          s,
          [
            [0.245, 1.02],
            [0.185, 1.335],
          ],
          0.012,
          0.008,
        ),
      ),
      windowX(
        b,
        1,
        sym([
          [0.03, 1.378, 0.001],
          [0.4, 1.362, 0.07],
          [0.5, 1.065, 0.07],
          [0.03, 1.045, 0.001],
        ]),
        { rub: 0.014, trim: 0.014, raw: !1 },
      ),
      windowX(
        b,
        -1,
        sym([
          [0.02, 1.372, 0.001],
          [0.355, 1.35, 0.08],
          [0.415, 1.165, 0.08],
          [0.02, 1.145, 0.001],
        ]),
        { rub: 0.014, trim: 0.012, min: 0.3 },
      ),
      b.both(s =>
        b.strip(
          'paint2t',
          'z',
          s,
          [
            [0.44, 1.1],
            [0.33, 1.3],
            [0.19, 1.408],
            [-0.1, 1.435],
            [-0.4, 1.432],
            [-0.68, 1.372],
            [-0.92, 1.235],
            [-1.07, 1.06],
          ],
          0.014,
          0.012,
          { step: 0.04 },
        ),
      ),
      gapS(b, [
        [0.475, 0.33],
        [0.475, 0.96],
        [0.45, 1.03],
        [0.3, 1.33],
        [0.19, 1.38],
        [-0.05, 1.422],
        [-0.3, 1.422],
        [-0.305, 0.72],
        [-0.33, 0.33],
      ]),
      gapS(b, [
        [0.475, 0.335],
        [-0.33, 0.335],
      ]),
      handle(b, -0.235, 0.905),
      b.both(s =>
        b.strip(
          'chrome',
          'z',
          s,
          [
            [0.74, 0.845],
            [0.3, 0.875],
            [-0.4, 0.882],
            [-0.8, 0.872],
          ],
          0.019,
          0.009,
        ),
      ),
      b.strip(
        'gap',
        'y',
        1,
        openS(
          crv([
            [0, 0.685],
            [0.25, 0.7],
            [0.43, 0.735],
            [0.475, 0.8],
            [0.455, 1],
            [0.4, 1.25],
            [0.33, 1.45],
            [0.265, 1.6],
          ]),
        ).map(p => [p[1], p[0]]),
        0.008,
        0,
        { step: 0.03 },
      ),
      b.strip(
        'gap',
        'x',
        1,
        openS(
          crv([
            [0, 0.475],
            [0.1, 0.485],
            [0.175, 0.53],
            [0.225, 0.62],
            [0.262, 0.775],
          ]),
        ),
        0.008,
        0,
        { step: 0.03 },
      ),
      b.strip(
        'chrome',
        'x',
        1,
        [
          [0, 0.99],
          [0, 0.93],
          [0, 0.84],
          [0, 0.74],
          [0, 0.62],
          [0, 0.54],
        ],
        0.016,
        0.009,
        { step: 0.03 },
      ),
      b.strip(
        'gap',
        'x',
        -1,
        openS(
          crv([
            [0, 0.985],
            [0.2, 0.975],
            [0.31, 0.92],
            [0.36, 0.8],
            [0.355, 0.66],
            [0.31, 0.54],
            [0.22, 0.475],
            [0, 0.455],
          ]),
        ),
        0.009,
        0,
        { closed: !1, step: 0.03 },
      ),
      b.strip(
        'gap',
        'x',
        -1,
        [
          [-0.22, 0.475],
          [0, 0.455],
          [0.22, 0.475],
        ],
        0.009,
        0,
      ));
    for (let i = 0; i < 5; i++)
      for (let s of [1, -1])
        b.strip(
          'dk2',
          'x',
          -1,
          [
            [s * 0.06, 1.105 - i * 0.018],
            [s * 0.27, 1.103 - i * 0.018],
          ],
          0.008,
          0.004,
        );
    for (let s of [1, -1])
      for (let i = 0; i < 5; i++)
        b.strip(
          'dk2',
          'x',
          -1,
          [
            [s * (0.085 + i * 0.026), 0.8],
            [s * (0.085 + i * 0.026), 0.9],
          ],
          0.01,
          0.003,
          { step: 0.03 },
        );
    {
      let q = b.at('x', 1, 0, 0.83);
      gear(
        b,
        'chrome',
        q.p.map((c, i) => c + q.n[i] * 0.006),
        q.n,
        0.036,
        0.006,
      );
      let k = b.at('x', 1, 0, 0.53);
      b.box('chrome', [k.p[0] + 0.02, 0.53, 0], [0.03, 0.022, 0.1], 0.01);
    }
    {
      let h = b.at('x', -1, 0, 0.515);
      (b.box('chrome', [h.p[0] - 0.02, 0.515, 0], [0.03, 0.022, 0.09], 0.01),
        b.box('paint2t', [h.p[0] - 0.02 + 0.02, 0.6, 0], [0.05, 0, 0], 0));
      let k = b.at('x', -1, 0, 0.655);
      b.box('chrome', [k.p[0] - 0.01, 0.705, 0], [0.05, 0.03, 0.18], 0.012);
    }
    (plate(b, -1.835, 0.59, -1),
      plate(b, 1.968, 0.405, 1),
      b.both(s => {
        b.box('blk', [0, 0.285, s * 0.7], [1.24, 0.035, 0.135], 0.012);
        for (let i = 0; i < 6; i++) b.box('dk2', [0, 0.304, s * (0.655 + i * 0.019)], [1.18, 0.006, 0.008], 0.002);
        b.box('chrome', [0, 0.287, s * 0.769], [1.24, 0.018, 0.008], 0.003);
      }),
      b.both(s => {
        let h = b.at('y', 1, 1.4, s * 0.6),
          g = new THREE.SphereGeometry(1, 16, 10);
        (g.scale(0.085, 0.028, 0.034), b.geo('chrome', g, [1.4, h.p[1] + 0.004, s * 0.6]));
        let g2 = new THREE.SphereGeometry(1, 14, 10);
        (g2.scale(0.05, 0.025, 0.029), b.geo('amber', g2, [1.438, h.p[1] + 0.01, s * 0.6]));
      }),
      b.both(s => {
        let p = [-1.685, 0.655, s * 0.575],
          d = nrm([-1, 0.32, s * 0.18]),
          sh = rpoly(
            [
              [-0.052, -0.085],
              [-0.052, 0.05],
              [-0.03, 0.088],
              [0.03, 0.088],
              [0.052, 0.05],
              [0.052, -0.085],
            ],
            0.04,
            4,
          ),
          o = [0, 0, 0];
        (b.geo(
          'chrome',
          plate2(grow(sh, 0.009), 0.05, 0.006),
          sub(
            p,
            d.map(q => q * 0.03),
          ),
          d,
        ),
          b.geo('red', plate2(sh, 0.03, 0.008), p, d));
        let am = rpoly(
          [
            [-0.046, 0.028],
            [-0.046, 0.05],
            [-0.028, 0.083],
            [0.028, 0.083],
            [0.046, 0.05],
            [0.046, 0.028],
          ],
          0.02,
          3,
        );
        b.geo('amber', plate2(am, 0.036, 0.006), p, d);
        let wh = rpoly(
          [
            [-0.046, -0.078],
            [-0.046, -0.045],
            [0.046, -0.045],
            [0.046, -0.078],
          ],
          0.012,
          3,
        );
        b.geo('white', plate2(wh, 0.034, 0.006), p, d);
      }),
      bumper(b, 'chrome', 1, { x: 1.93, w: 0.775, r: 0.17, ret: 0.06, bow: 0.07, y: 0.455, prof: blade(0.1, 0.03) }),
      bumper(b, 'chrome', -1, { x: 1.93, w: 0.775, r: 0.17, ret: 0.06, bow: 0.07, y: 0.455, prof: blade(0.1, 0.03) }));
    for (let g of [1, -1])
      b.both(s => {
        (b.box('dk2', [g * 1.8, 0.44, s * 0.36], [0.22, 0.05, 0.02], 0.005),
          b.box('blk', [g * 1.927, 0.455, 0], [0.012, 0.016, 1.02], 0.004));
      });
    return (
      b.both(s => {
        (b.geo('chrome', new THREE.CylinderGeometry(0.017, 0.017, 0.2, 14, 1, !0).rotateZ(PI / 2), [-1.86, 0.325, s * 0.17]),
          b.geo('dark', new THREE.CylinderGeometry(0.0165, 0.0165, 0.19, 12).rotateZ(PI / 2), [-1.86, 0.325, s * 0.17]));
      }),
      b.geo('dk2', new THREE.CylinderGeometry(0.07, 0.07, 0.62, 14).rotateX(PI / 2), [-1.68, 0.325, 0]),
      wiper(b, 1, 0.06, 1.04, 0.4, 1.085),
      wiper(b, 1, -0.36, 1.045, -0.03, 1.085),
      mirror(b, 0.4, 1, 'chrome', { round: 1 }),
      b.geo('chrome', new THREE.CylinderGeometry(0.0025, 0.003, 0.62, 6).rotateZ(0.35), [0.5, 1.3, 0.655]),
      interior(b, {
        dx: 0.54,
        dy: 0.99,
        dw: 0.52,
        sz: -0.33,
        sr: 0.19,
        st: 0.5,
        sy: 0.56,
        hb: 0.52,
        seats: [
          [-0.02, 0.33],
          [-0.02, -0.33],
          [-0.72, 0, 1.02],
        ],
        fx: 0.8,
        rx: -1,
        fy: 0.3,
      }),
      fin(b, 'besouro', {
        R: R,
        wid: 0.155,
        FX: FX,
        RX: RX,
        tf: 0.655,
        tail: new V3(-1.96, 0.325, 0.17),
        plate: 'ABC-1975',
        black: 1,
        forro: [-1.3, 0.8, 0.7],
      })
    );
  },
  kombi() {
    let b = new B(),
      R = 0.335,
      FX = 1.13,
      RX = -1.27,
      BY = 1.135,
      side = pf([
        [0, -0.055],
        [0.06, -0.03],
        [0.2, -0.012],
        [0.5, 0],
        [0.8, -0.004],
        [0.965, -0.01],
        [0.985, 0.006],
        [1, 0.006],
      ]),
      lf = pf([
        [0.3, -0.02],
        [0.5, 0],
        [0.8, 0],
        [1.05, -0.028],
        [1.15, -0.055],
        [1.65, -0.27],
        [1.8, -0.36],
        [1.95, -0.46],
      ]),
      lr = pf([
        [0.3, -0.03],
        [0.5, 0],
        [1.1, -0.012],
        [1.6, -0.07],
        [1.94, -0.15],
      ]);
    (shell(b, {
      R: R,
      ax: [FX, RX],
      ar: 0.4,
      xf: 2.12,
      xr: -2.09,
      step: 0.1,
      er: [0.13, 0.15, 0.13, 0.15],
      zn: 0.84,
      nF: 11,
      nD: 9,
      crease: 40,
      xs: [1.5, 1.6, 1.7, 1.78, 1.85, 1.9, 1.95],
      top: [
        [-2.09, 1.875],
        [-1.8, 1.915],
        [-1.2, 1.94],
        [0, 1.945],
        [1.2, 1.935],
        [1.7, 1.905],
        [2, 1.86],
        [2.12, 1.83],
      ],
      belt: [
        [-2.09, BY],
        [2.12, BY],
      ],
      hw: [
        [-2.09, 0.6],
        [-2.05, 0.665],
        [-1.97, 0.745],
        [-1.85, 0.81],
        [-1.65, 0.855],
        [-1.3, 0.872],
        [0, 0.875],
        [1.2, 0.872],
        [1.55, 0.85],
        [1.75, 0.81],
        [1.9, 0.75],
        [2, 0.685],
        [2.07, 0.62],
        [2.12, 0.55],
      ],
      gw: [
        [-2.09, 0.575],
        [-2.05, 0.64],
        [-1.97, 0.72],
        [-1.85, 0.785],
        [-1.65, 0.83],
        [-1.3, 0.847],
        [0, 0.85],
        [1.2, 0.847],
        [1.55, 0.825],
        [1.75, 0.785],
        [1.9, 0.725],
        [2, 0.66],
        [2.07, 0.595],
        [2.12, 0.525],
      ],
      sill: [
        [-2.09, 0.36],
        [-1.6, 0.31],
        [1.5, 0.27],
        [2.12, 0.3],
      ],
      bow: 0,
      crown: [
        [-2.09, 0.07],
        [0, 0.075],
        [2.12, 0.07],
      ],
      rs: [
        [-2.09, 0.02],
        [2.12, 0.02],
      ],
      rr: [
        [-2.09, 0.16],
        [2.12, 0.16],
      ],
      tum: [
        [-2.09, 0.09],
        [2.12, 0.09],
      ],
      rc: [
        [-2.09, 0.15],
        [2.12, 0.15],
      ],
      side: t => side(t),
      gc: 0.06,
      wf: [1.35, 0.17, 2.4],
      lf: lf,
      wr: [-1.6, 0.06],
      lr: lr,
    }),
      arch(b, FX, 0.385, { y: 0.33, ry: 0.375, y0: 0.27 }),
      arch(b, RX, 0.385, { y: 0.33, ry: 0.375, y0: 0.3 }));
    let wy0 = 1.215,
      wy1 = 1.625;
    (windowS(
      b,
      [
        [1.5, wy0, 0.05],
        [1.4, wy1, 0.07],
        [0.8, wy1, 0.06],
        [0.8, wy0, 0.05],
      ],
      { rub: 0.014 },
    ),
      b.both(s =>
        b.strip(
          'blk',
          'z',
          s,
          [
            [1.2, wy0],
            [1.2, wy1],
          ],
          0.022,
          0.008,
        ),
      ));
    for (let x of [0.36, -0.36, -1.08])
      windowS(
        b,
        [
          [x + 0.27, wy0, 0.055],
          [x + 0.27, wy1, 0.055],
          [x - 0.27, wy1, 0.055],
          [x - 0.27, wy0, 0.055],
        ],
        { rub: 0.016 },
      );
    for (let s of [1, -1]) {
      let p = [
        [s * 0.048, 1.225, 0.05],
        [s * 0.048, 1.655, 0.05],
        [s * 0.56, 1.625, 0.09],
        [s * 0.615, 1.245, 0.09],
      ];
      windowX(b, 1, p, { rub: 0.016 });
    }
    (windowX(
      b,
      -1,
      sym([
        [0.02, 1.62, 0.001],
        [0.47, 1.6, 0.09],
        [0.5, 1.235, 0.09],
        [0.02, 1.235, 0.001],
      ]),
      { rub: 0.016 },
    ),
      b.both(s =>
        b.strip(
          'paint2t',
          'z',
          s,
          [
            [1.63, 1.715],
            [1.4, 1.74],
            [0.8, 1.752],
            [-1.5, 1.752],
            [-1.9, 1.738],
          ],
          0.022,
          0.022,
          { step: 0.09 },
        ),
      ),
      b.strip(
        'paint2t',
        'x',
        1,
        sym([
          [0, 1.735],
          [0.3, 1.732],
          [0.55, 1.722],
          [0.68, 1.708],
        ]),
        0.02,
        0.02,
      ),
      b.strip(
        'paint2t',
        'x',
        -1,
        sym([
          [0, 1.752],
          [0.35, 1.748],
          [0.6, 1.738],
        ]),
        0.018,
        0.018,
      ));
    let V = [
        [0, 0.6],
        [0.06, 0.612],
        [0.12, 0.66],
        [0.21, 0.78],
        [0.33, 0.93],
        [0.46, 1.045],
        [0.58, 1.1],
        [0.67, 1.125],
        [0.74, BY],
      ],
      Vf = sym(V);
    (b.strip('paint2t', 'x', 1, Vf, 0.026, 0.012, { step: 0.035 }),
      b.both(s =>
        b.strip(
          'chrome',
          'z',
          s,
          [
            [1.8, BY - 0.012],
            [-1.86, BY - 0.012],
          ],
          0.016,
          0.008,
          { step: 0.12 },
        ),
      ),
      b.strip('chrome', 'x', 1, Vf, 0.014, 0.021, { step: 0.035 }),
      b.strip(
        'chrome',
        'x',
        -1,
        [
          [-0.68, BY - 0.012],
          [0.68, BY - 0.012],
        ],
        0.016,
        0.008,
      ));
    {
      let q = b.at('x', 1, 0, 0.905);
      (b.strip('chrome', 'x', 1, circ(0, 0.905, 0.15, 40), 0.02, 0.016, { closed: !0, step: 0.03 }),
        gear(b, 'paint2t', [q.p[0] - 0.004, 0.905, 0], [1, 0, 0], 0.118, 0.016));
    }
    (b.both(s => {
      let h = b.at('x', 1, s * 0.56, 0.8),
        d = nrm([1, 0, s * 0.16]);
      (b.lathe(
        'paint2t',
        [
          [0.132, -0.09],
          [0.124, 0],
          [0.108, 0.016],
        ],
        [h.p[0] + 0.012, 0.8, s * 0.56],
        d,
        32,
      ),
        roundLamp(b, [h.p[0] + 0.03, 0.8, s * 0.56], 0.09, d, { rim: 0.018 }));
      let h2 = b.at('x', 1, s * 0.565, 0.99);
      if (h2) {
        let g = new THREE.SphereGeometry(1, 16, 10);
        (g.scale(0.058, 0.036, 0.028), b.geo('amber', g, h2.p, h2.n));
        let c = new THREE.TorusGeometry(1, 0.13, 6, 24);
        (c.scale(0.06, 0.038, 0.05), b.geo('chrome', c, h2.p, h2.n));
      }
    }),
      gapS(
        b,
        [
          [1.565, 0.33],
          [1.6, 0.6],
          [1.605, 1.1],
          [1.585, 1.2],
          [1.46, 1.68],
          [0.735, 1.685],
          [0.735, 0.33],
        ],
        !1,
        0.008,
      ));
    for (let s of [1]) {
      (b.strip(
        'gap',
        'z',
        s,
        [
          [0.66, 0.36],
          [0.66, 1.69],
          [-0.7, 1.69],
          [-0.7, 1.12],
          [-0.7, 0.36],
          [0.66, 0.36],
        ],
        0.008,
        0,
        { step: 0.05 },
      ),
        b.strip(
          'gap',
          'z',
          s,
          [
            [0, 0.36],
            [0, 1.69],
          ],
          0.008,
          0,
        ),
        b.box('chrome', [-0.05, 1.02, b.at('z', s, -0.05, 1.02).p[2] + 0.02], [0.16, 0.02, 0.014], 0.006));
      for (let y of [0.5, 1.05, 1.5])
        for (let x of [0.67, -0.71]) b.box('paint2t', [x, y, b.at('z', s, x, y).p[2] + 0.006], [0.02, 0.06, 0.016], 0.006);
    }
    (b.both(s => {
      for (let y of [0.62, 1.02]) b.box('paint2t', [1.615, y, b.at('z', s, 1.6, y).p[2] + s * 0.008], [0.03, 0.05, 0.02], 0.007);
    }),
      b.both(s => {
        let h = b.at('z', s, 0.82, 1.02);
        (b.box('chrome', [0.86, 1.03, h.p[2] + s * 0.022], [0.13, 0.02, 0.014], 0.006),
          b.box('chrome', [0.82, 1.03, h.p[2] + s * 0.01], [0.024, 0.024, 0.03], 0.006));
      }),
      b.strip(
        'gap',
        'x',
        -1,
        rpoly(
          sym([
            [0.01, 1.66, 0.001],
            [0.56, 1.64, 0.1],
            [0.6, 1, 0.05],
            [0.01, 1, 0.001],
          ]),
          0.05,
        ),
        0.008,
        0,
        { closed: !0 },
      ),
      b.strip(
        'gap',
        'x',
        -1,
        rpoly(
          sym([
            [0.01, 0.955, 0.001],
            [0.48, 0.955, 0.06],
            [0.48, 0.52, 0.06],
            [0.01, 0.52, 0.001],
          ]),
          0.05,
        ),
        0.008,
        0,
        { closed: !0 },
      ));
    {
      let h = b.at('x', -1, 0, 0.9),
        k = b.at('x', -1, 0, 1.05);
      (b.box('chrome', [h.p[0] - 0.02, 0.9, 0], [0.03, 0.03, 0.1], 0.012),
        b.box('chrome', [k.p[0] - 0.02, 1.05, 0], [0.03, 0.024, 0.11], 0.01),
        b.box('chrome', [h.p[0] - 0.03, 0.8, 0], [0.06, 0.028, 0.15], 0.012));
    }
    (b.both(s => {
      for (let i = 0; i < 9; i++) {
        let x = -1.5 - i * 0.042;
        (b.strip(
          'dk2',
          'z',
          s,
          [
            [x, 0.93],
            [x, 1.065],
          ],
          0.018,
          0.003,
          { step: 0.05 },
        ),
          b.strip(
            'paint2t',
            'z',
            s,
            [
              [x + 0.013, 0.925],
              [x + 0.013, 1.07],
            ],
            0.01,
            0.012,
            { step: 0.05 },
          ));
      }
    }),
      b.both(s => {
        let h = b.at('x', -1, s * 0.67, 0.81),
          d = nrm([-1, 0, s * 0.35]);
        if (!h) return;
        let p = [h.p[0] - 0, 0.81, s * 0.67],
          sh = k =>
            rpoly(
              [
                [-0.045 * k, -0.085 * k],
                [0.045 * k, -0.085 * k],
                [0.045 * k, 0.085 * k],
                [-0.045 * k, 0.085 * k],
              ],
              0.045,
              5,
            );
        (b.geo(
          'chrome',
          plate2(sh(1.12), 0.02, 0.005),
          p.map((q, i) => q - d[i] * 0.012),
          d,
        ),
          b.geo('red', plate2(sh(0.98), 0.022, 0.009), p, d),
          b.geo(
            'amber',
            plate2(
              rpoly(
                [
                  [-0.04, 0.03],
                  [0.04, 0.03],
                  [0.036, 0.078],
                  [-0.036, 0.078],
                ],
                0.03,
                4,
              ),
              0.03,
              0.004,
            ),
            p,
            d,
          ));
      }));
    let bp = [
      [-0.02, -0.075],
      [0.012, -0.075],
      [0.03, -0.055],
      [0.036, -0.03],
      [0.03, -0.012],
      [0.022, 0],
      [0.03, 0.012],
      [0.036, 0.03],
      [0.03, 0.055],
      [0.012, 0.075],
      [-0.02, 0.075],
    ];
    (bumper(b, 'white', 1, { x: 2.165, w: 0.83, r: 0.32, ret: 0.12, bow: 0.1, y: 0.43, prof: bp }),
      bumper(b, 'white', -1, { x: 2.165, w: 0.83, r: 0.24, ret: 0.1, bow: 0.05, y: 0.45, prof: bp }),
      b.both(s => {
        (b.box('white', [2.168, 0.46, s * 0.42], [0.05, 0.19, 0.05], 0.018),
          b.box('white', [-2.18, 0.47, s * 0.42], [0.05, 0.19, 0.05], 0.018),
          b.box('dk2', [2.05, 0.42, s * 0.42], [0.2, 0.05, 0.03], 0.005),
          b.box('dk2', [-2.08, 0.44, s * 0.42], [0.2, 0.05, 0.03], 0.005));
      }),
      plate(b, 2.212, 0.43, 1),
      plate(b, -2.118, 0.69, -1),
      b.geo('dk2', new THREE.CylinderGeometry(0.075, 0.075, 0.55, 14).rotateX(PI / 2), [-1.98, 0.31, 0]),
      b.geo('steel', new THREE.CylinderGeometry(0.019, 0.019, 0.22, 14, 1, !0).rotateZ(PI / 2), [-2.12, 0.3, 0.32]),
      b.geo('dark', new THREE.CylinderGeometry(0.018, 0.018, 0.2, 12).rotateZ(PI / 2), [-2.12, 0.3, 0.32]),
      wiper(b, 1, 0.3, 1.205, 0.1, 1.42),
      wiper(b, 1, -0.3, 1.205, -0.5, 1.42),
      b.both(s => {
        let h = b.at('z', s, 1.56, 1.2);
        (b.geo('chrome', new THREE.CylinderGeometry(0.007, 0.007, 0.26, 8).rotateX(s * 0.75), [1.6, 1.29, h.p[2] + s * 0.085]),
          b.lathe(
            'chrome',
            [
              [0, 0.03],
              [0.05, 0.022],
              [0.08, 0.006],
              [0.084, 0],
              [0.08, -0.004],
            ],
            [1.6, 1.4, h.p[2] + s * 0.18],
            [1, 0, 0],
          ),
          b.lathe(
            'mir',
            [
              [0, 0],
              [0.08, 0],
            ],
            [1.595, 1.4, h.p[2] + s * 0.18],
            [-1, 0, 0],
          ));
      }),
      (b.int = { dx: 1.7, dy: 1.16, w: 0.7, fy: 0.62, sy: 0.8, sx: 0.98 }),
      b.box('painel', [1.7, 1.13, 0], [0.24, 0.14, 1.36], 0.05),
      wheelSt(b, 1.42, 1.13, -0.42, 0.21, 1.5));
    let sy = 0.8;
    for (let [x, z, w] of [
      [0.98, 0.42, 0.55],
      [0.98, -0.3, 0.85],
      [0, -0.05, 1.35],
      [-0.75, 0, 1.45],
    ])
      (b.box('seat', [x, sy, z], [0.5, 0.15, w], 0.05),
        b.box('seat', [x - 0.28, sy + 0.3, z], [0.12, 0.52, w], 0.05),
        b.box('dark', [x, sy - 0.2, z], [0.42, 0.3, w - 0.06], 0.02));
    (b.box('dark', [-1.6, 0.86, 0], [0.72, 0.05, 1.5], 0.01),
      b.box('dark', [0, 0.5, 0], [3.2, 0.04, 0.98], 0.01),
      b.cut(
        'z',
        1,
        [
          [2.4, BY - 0.012],
          [2.4, 2.2],
          [-2.4, 2.2],
          [-2.4, BY - 0.012],
        ],
        'blusa',
        { zone: ['side', 'bumpf'], nmin: -0.02 },
      ),
      b.cut(
        'z',
        -1,
        [
          [2.4, BY - 0.012],
          [2.4, 2.2],
          [-2.4, 2.2],
          [-2.4, BY - 0.012],
        ],
        'blusa',
        { zone: ['side'], nmin: -0.02 },
      ),
      b.cut(
        'x',
        -1,
        [
          [-1, BY - 0.012],
          [1, BY - 0.012],
          [1, 2.2],
          [-1, 2.2],
        ],
        'blusa',
        { zone: ['rear'], nmin: -1 },
      ));
    for (let i = 0; i < Vf.length - 1; i++) {
      let a = Vf[i],
        c = Vf[i + 1];
      b.cut(
        'x',
        1,
        [
          [a[0], a[1]],
          [a[0], 2.2],
          [c[0], 2.2],
          [c[0], c[1]],
        ],
        'blusa',
        { zone: ['front', 'side'], nmin: 0.02, min: 1.6 },
      );
    }
    return (
      b.cut(
        'x',
        1,
        [
          [-1, BY],
          [1, BY],
          [1, 2.2],
          [-1, 2.2],
        ],
        'blusa',
        { zone: ['front'], nmin: -1 },
      ),
      fin(b, 'kombi', {
        R: R,
        wid: 0.165,
        FX: FX,
        RX: RX,
        tf: 0.69,
        tail: new V3(-2.24, 0.3, 0.32),
        plate: 'ABC-1974',
        black: 1,
        forro: [-2.3, 2.3, 0.85],
      })
    );
  },
  opala() {
    return opalao(!1);
  },
  caravan() {
    return opalao(!0);
  },
  omega() {
    return omegao(!1);
  },
  suprema() {
    return omegao(!0);
  },
  kadett() {
    return kadett();
  },
  f147() {
    return f147();
  },
  corcel() {
    return corcelao(!1);
  },
  delrey() {
    return corcelao(!0);
  },
  belina() {
    return corcelao(!0, !0);
  },
  palio() {
    return palio();
  },
  marea() {
    return marea();
  },
};
function opalao(wag) {
  const b = new B(),
    R = 0.318,
    FX = 1.475,
    RX = -1.195,
    xr = wag ? -2.255 : -2.285,
    side = pf([
      [0, -0.075],
      [0.08, -0.045],
      [0.22, -0.018],
      [0.45, -2e-3],
      [0.62, 0],
      [0.765, -2e-3],
      [0.8, -4e-3],
      [0.83, -0.013],
      [0.92, -0.022],
      [1, -0.034],
    ]),
    topF = [
      [0.7, 0.955],
      [0.8, 0.945],
      [1, 0.933],
      [1.5, 0.9],
      [1.9, 0.862],
      [2.12, 0.828],
      [2.285, 0.79],
    ],
    top = wag
      ? [
          [-2.255, 0.93],
          [-2.215, 0.975],
          [-2.02, 1.29],
          [-1.97, 1.335],
          [-1.9, 1.352],
          [-1.5, 1.378],
          [-0.8, 1.392],
          [-0.2, 1.388],
          [0, 1.372],
          [0.12, 1.342],
          [0.19, 1.305],
          [0.64, 0.985],
          ...topF,
        ]
      : [
          [-2.285, 0.908],
          [-2.2, 0.925],
          [-2, 0.928],
          [-1.75, 0.94],
          [-1.66, 0.957],
          [-1.58, 0.985],
          [-1.02, 1.262],
          [-0.93, 1.297],
          [-0.75, 1.338],
          [-0.45, 1.368],
          [-0.18, 1.372],
          [0, 1.358],
          [0.12, 1.33],
          [0.19, 1.297],
          [0.64, 0.985],
          ...topF,
        ];
  (shell(b, {
    R,
    ax: [FX, RX],
    ar: 0.36,
    xf: 2.285,
    xr,
    step: 0.11,
    er: [0.045, 0.05],
    zn: 0.8,
    top,
    bow: wag
      ? [
          [-2.3, 0],
          [-2.1, -0.05],
          [-1.8, 0],
          [-0.1, 0],
          [0.15, 0.13],
          [0.7, 0.16],
          [1.2, 0.08],
          [2, 0.02],
          [2.3, 0],
        ]
      : [
          [-2.3, 0],
          [-1.9, 0],
          [-1.6, -0.1],
          [-1, -0.1],
          [-0.6, 0],
          [-0.1, 0],
          [0.15, 0.13],
          [0.7, 0.16],
          [1.2, 0.08],
          [2, 0.02],
          [2.3, 0],
        ],
    belt: wag
      ? [
          [-2.26, 0.885],
          [-1.9, 0.9],
          [-1.3, 0.905],
          [-0.3, 0.893],
          [0.6, 0.89],
          [1, 0.888],
          [1.6, 0.862],
          [2.05, 0.82],
          [2.285, 0.765],
        ]
      : [
          [-2.285, 0.885],
          [-1.9, 0.905],
          [-1.45, 0.925],
          [-1.05, 0.927],
          [-0.7, 0.905],
          [-0.3, 0.89],
          [0.6, 0.888],
          [1, 0.888],
          [1.6, 0.862],
          [2.05, 0.82],
          [2.285, 0.765],
        ],
    hw: wag
      ? [
          [-2.26, 0.8],
          [-2.15, 0.835],
          [-1.9, 0.858],
          [-1.2, 0.876],
          [-0.3, 0.872],
          [0.6, 0.872],
          [1.4, 0.878],
          [1.9, 0.862],
          [2.2, 0.838],
          [2.285, 0.82],
        ]
      : [
          [-2.285, 0.79],
          [-2.15, 0.83],
          [-1.9, 0.855],
          [-1.2, 0.88],
          [-0.5, 0.868],
          [0.4, 0.868],
          [1.4, 0.878],
          [1.9, 0.862],
          [2.2, 0.838],
          [2.285, 0.82],
        ],
    gw: wag
      ? [
          [-2.26, 0.72],
          [-2, 0.765],
          [-1, 0.785],
          [0.5, 0.785],
          [1, 0.78],
          [2, 0.745],
          [2.285, 0.7],
        ]
      : [
          [-2.285, 0.7],
          [-1.9, 0.745],
          [-1.5, 0.765],
          [-0.8, 0.785],
          [0.5, 0.785],
          [1, 0.78],
          [2, 0.745],
          [2.285, 0.7],
        ],
    sill: [
      [-2.29, 0.36],
      [-1.7, 0.3],
      [-1.1, 0.225],
      [1.1, 0.22],
      [1.8, 0.28],
      [2.285, 0.33],
    ],
    crown: [
      [-2.3, 0.018],
      [-1.2, 0.025],
      [0, 0.03],
      [0.8, 0.022],
      [2.285, 0.018],
    ],
    rs: [
      [-2.3, 0.045],
      [0, 0.035],
      [1, 0.035],
      [2.285, 0.05],
    ],
    rr: [
      [-2.3, 0.05],
      [-1, 0.07],
      [0.5, 0.07],
      [2.285, 0.05],
    ],
    rc: wag
      ? [
          [-2.3, 0.07],
          [0, 0.09],
          [2.3, 0.06],
        ]
      : [
          [-2.3, 0.05],
          [-1.6, 0.06],
          [-1, 0.09],
          [0.3, 0.08],
          [2.3, 0.06],
        ],
    tum: wag
      ? [
          [-2.3, 0.34],
          [0, 0.43],
          [0.5, 0.45],
          [2.3, 0.45],
        ]
      : [
          [-2.3, 0.5],
          [-1.2, 0.54],
          [0, 0.46],
          [0.5, 0.45],
          [2.3, 0.45],
        ],
    side: t => side(t),
    gc: 0.12,
    wf: [1.95, 0.035],
    lf: pf([
      [0.3, -0.05],
      [0.5, -0.02],
      [0.62, 0],
      [0.76, 0],
      [0.82, -0.012],
    ]),
    wr: [-1.95, 0.03],
    lr: pf(
      wag
        ? [
            [0.3, -0.03],
            [0.5, 0],
            [0.9, -0.01],
            [0.95, -0.02],
          ]
        : [
            [0.3, -0.03],
            [0.55, -0.02],
            [0.75, -0.012],
            [0.88, 0.012],
            [0.93, 0.012],
          ],
    ),
  }),
    arch(b, FX, 0.355, { y: 0.325, ry: 0.35, y0: 0.24 }),
    arch(b, RX, 0.355, { y: 0.325, ry: 0.345, y0: 0.26 }));
  const wy = 0.925;
  if (wag)
    (windowS(
      b,
      [
        [0.565, wy, 0.03],
        [0.12, 1.262, 0.05],
        [-0.1, 1.288, 0.1],
        [-0.485, 1.298, 0.03],
        [-0.485, wy, 0.03],
      ],
      { trim: 0.014, rub: 6e-3 },
    ),
      b.both(s =>
        b.strip(
          'chrome',
          'z',
          s,
          [
            [0.335, wy],
            [0.215, 1.19],
          ],
          0.013,
          0.01,
        ),
      ),
      windowS(
        b,
        [
          [-0.565, wy, 0.03],
          [-0.565, 1.298, 0.03],
          [-1.235, 1.295, 0.03],
          [-1.235, wy, 0.03],
        ],
        { trim: 0.014, rub: 6e-3 },
      ),
      windowS(
        b,
        [
          [-1.285, wy, 0.03],
          [-1.285, 1.295, 0.03],
          [-1.83, 1.278, 0.06],
          [-1.985, wy, 0.05],
        ],
        { trim: 0.014, rub: 6e-3 },
      ));
  else {
    (windowS(
      b,
      [
        [0.565, wy, 0.03],
        [0.12, 1.252, 0.05],
        [-0.1, 1.278, 0.1],
        [-0.468, 1.28, 0.012],
        [-0.468, wy, 0.012],
      ],
      { rub: 6e-3 },
    ),
      windowS(
        b,
        [
          [-0.482, wy, 0.012],
          [-0.482, 1.28, 0.012],
          [-0.7, 1.268, 0.1],
          [-1.015, 1.118, 0.12],
          [-1.1, 0.985, 0.07],
          [-1.02, 0.955, 0.09],
        ],
        { rub: 6e-3 },
      ));
    const O = rpoly(
      [
        [0.58, wy - 8e-3, 0.03],
        [0.115, 1.266, 0.05],
        [-0.1, 1.294, 0.1],
        [-0.47, 1.296, 0.1],
        [-0.71, 1.284, 0.1],
        [-1.03, 1.128, 0.12],
        [-1.118, 0.975, 0.06],
        [-1.02, 0.942, 0.09],
        [-0.6, wy - 8e-3, 0.1],
      ],
      0.03,
    );
    (b.both(s => b.strip('chrome', 'z', s, O, 0.015, 0.01, { closed: !0, step: 0.06 })),
      b.both(s =>
        b.strip(
          'chrome',
          'z',
          s,
          [
            [0.335, wy],
            [0.215, 1.19],
          ],
          0.012,
          0.01,
        ),
      ));
  }
  (windowX(
    b,
    1,
    sym([
      [0.03, 1.312, 1e-3],
      [0.525, 1.288, 0.07],
      [0.665, 0.985, 0.05],
      [0.03, 0.972, 1e-3],
    ]),
    { rub: 0.01, trim: 0.017 },
  ),
    wag
      ? windowX(
          b,
          -1,
          sym([
            [0.03, 1.268, 1e-3],
            [0.52, 1.252, 0.07],
            [0.6, 0.985, 0.06],
            [0.03, 0.985, 1e-3],
          ]),
          { rub: 0.01, trim: 0.014 },
        )
      : windowY(
          b,
          [
            [0.02, -1.055, 1e-3],
            [0.5, -0.985, 0.07],
            [0.625, -1.475, 0.09],
            [0.02, -1.565, 1e-3],
          ],
          0.06,
          0.012,
          0.017,
        ),
    b.both(s =>
      b.strip(
        'chrome',
        'z',
        s,
        wag
          ? [
              [0.6, 0.945],
              [0.12, 1.296],
              [-0.1, 1.322],
              [-0.8, 1.332],
              [-1.6, 1.322],
              [-1.86, 1.305],
            ]
          : [
              [0.6, 0.945],
              [0.1, 1.298],
              [-0.1, 1.316],
              [-0.5, 1.318],
              [-0.74, 1.3],
              [-0.95, 1.21],
            ],
        0.01,
        9e-3,
        { step: 0.07 },
      ),
    ),
    gapS(b, [
      [0.7, 0.27],
      [0.7, 0.8],
      [0.685, 0.885],
    ]),
    gapS(b, [
      [-0.52, 0.89],
      [-0.52, 0.6],
      [-0.55, 0.27],
    ]),
    gapS(b, [
      [0.7, 0.272],
      [-0.55, 0.272],
    ]),
    b.strip(
      'gap',
      'y',
      1,
      sym(
        [
          [0, 2.235],
          [0.55, 2.225],
          [0.665, 2.19],
          [0.7, 1.6],
          [0.715, 0.86],
          [0.6, 0.8],
          [0, 0.875],
        ].map(p => [p[0], p[1]]),
      ).map(p => [p[1], p[0]]),
      8e-3,
      0,
      { step: 0.05 },
    ),
    b.both(s =>
      b.strip(
        'paint2t',
        'y',
        1,
        [
          [2.2, s * 0.1],
          [1.4, s * 0.125],
          [0.98, s * 0.14],
        ],
        0.016,
        6e-3,
        { step: 0.08 },
      ),
    ),
    wag
      ? b.strip(
          'gap',
          'x',
          -1,
          sym([
            [0, 0.545],
            [0.655, 0.545],
            [0.665, 0.6],
            [0.672, 0.9],
            [0.585, 1.255],
            [0.55, 1.29],
            [0, 1.31],
          ]),
          8e-3,
          0,
          { step: 0.04 },
        )
      : (b.strip(
          'gap',
          'y',
          1,
          openS([
            [0, -1.655],
            [0.6, -1.6],
            [0.655, -1.68],
            [0.655, -2.24],
          ]).map(p => [p[1], p[0]]),
          8e-3,
          0,
          { step: 0.05 },
        ),
        b.strip(
          'gap',
          'x',
          -1,
          openS([
            [0, 0.555],
            [0.6, 0.555],
            [0.655, 0.6],
            [0.655, 0.86],
          ]),
          8e-3,
          0,
          { step: 0.04 },
        )),
    handle(b, -0.4, 0.8),
    b.both(s => {
      const h = b.at('z', s, -0.34, 0.725);
      b.geo('chrome', new THREE.CylinderGeometry(0.011, 0.011, 0.012, 12).rotateX(PI / 2), h.p);
    }),
    b.both(s => {
      (b.strip(
        'chrome',
        'z',
        s,
        [
          [2.17, 0.565],
          [1.86, 0.565],
        ],
        0.022,
        0.01,
      ),
        b.strip(
          'chrome',
          'z',
          s,
          [
            [1.085, 0.565],
            [-0.8, 0.565],
          ],
          0.022,
          0.01,
          { step: 0.1 },
        ),
        b.strip(
          'chrome',
          'z',
          s,
          [
            [-1.58, 0.565],
            [xr + 0.1, 0.565],
          ],
          0.022,
          0.01,
        ),
        b.strip(
          'chrome',
          'z',
          s,
          [
            [1.1, 0.252],
            [-0.82, 0.252],
          ],
          0.035,
          6e-3,
          { step: 0.1 },
        ));
    }));
  const FA = (z, y) => b.at('x', 1, z, y)?.p[0] ?? 2.27;
  (b.cut(
    'x',
    1,
    rpoly(
      sym([
        [0.01, 0.745, 1e-3],
        [0.8, 0.738, 0.03],
        [0.8, 0.572, 0.03],
        [0.01, 0.572, 1e-3],
      ]),
      0.02,
    ),
    'blk',
    { zone: ['front', 'side'], nmin: 0.3 },
  ),
    b.strip(
      'chrome',
      'x',
      1,
      rpoly(
        sym([
          [0.01, 0.752, 1e-3],
          [0.807, 0.745, 0.03],
          [0.807, 0.565, 0.03],
          [0.01, 0.565, 1e-3],
        ]),
        0.02,
      ),
      0.016,
      0.014,
      { closed: !0, step: 0.06 },
    ));
  for (let i = 0; i < 9; i++) {
    const y = 0.59 + i * 0.0175;
    b.both(s =>
      b.strip(
        i % 4 === 0 ? 'chrome' : 'steel',
        'x',
        1,
        [
          [s * 0.06, y],
          [s * 0.52, y],
        ],
        i % 4 === 0 ? 8e-3 : 55e-4,
        0.012,
        { step: 0.12 },
      ),
    );
  }
  for (let i = 1; i < 8; i++)
    b.both(s =>
      b.strip(
        'steel',
        'x',
        1,
        [
          [s * (0.06 + i * 0.058), 0.58],
          [s * (0.06 + i * 0.058), 0.735],
        ],
        4e-3,
        0.01,
        { step: 0.08 },
      ),
    );
  (b.box('paint2t', [FA(0, 0.66) + 4e-3, 0.66, 0], [0.03, 0.175, 0.085], 0.01),
    gear(b, 'steel', [FA(0, 0.66) + 0.02, 0.66, 0], [1, 0, 0], 0.03, 6e-3),
    b.both(s => {
      const z = s * 0.655,
        x = FA(z, 0.658),
        sh = new THREE.Shape(
          rpoly(
            [
              [-0.128, -0.083],
              [0.128, -0.083],
              [0.128, 0.083],
              [-0.128, 0.083],
            ],
            0.022,
            4,
          ).map(p => new THREE.Vector2(...p)),
        );
      sh.holes.push(new THREE.Path(circ(0, 0, 0.08, 32).map(p => new THREE.Vector2(...p))));
      const g = new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: !0, bevelSize: 3e-3, bevelThickness: 3e-3, bevelSegments: 1 });
      (b.geo('steel', g, [x + 6e-3, 0.658, z], nrm([1, 0, s * 0.06])),
        roundLamp(b, [x + 0.016, 0.658, z], 0.078, nrm([1, 0, s * 0.06]), { rim: 9e-3 }),
        b.cut(
          'x',
          1,
          rpoly(
            [
              [s * 0.818, 0.575],
              [s * 0.818, 0.735],
              [s * 0.9, 0.735],
              [s * 0.9, 0.575],
            ],
            0.012,
          ),
          'amber',
          { zone: ['front', 'side'], nmin: 0.05, deep: 2.205 },
        ),
        b.cut(
          'z',
          s,
          rpoly(
            [
              [2.3, 0.578],
              [2.3, 0.735],
              [2.205, 0.735],
              [2.205, 0.578],
            ],
            0.012,
          ),
          'amber',
          { zone: ['front', 'side'], nmin: 0.05, deep: 0.81 },
        ),
        b.strip(
          'chrome',
          'z',
          s,
          [
            [2.262, 0.572],
            [2.2, 0.572],
            [2.2, 0.74],
            [2.255, 0.74],
          ],
          9e-3,
          6e-3,
          { step: 0.03 },
        ));
    }),
    bumper(b, 'chrome', 1, { x: 2.335, w: 0.868, r: 0.1, ret: 0.2, bow: 0.035, y: 0.475, prof: blade(0.125, 0.03) }),
    b.both(s => {
      (b.box('chrome', [2.352, 0.475, s * 0.4], [0.045, 0.16, 0.045], 0.016),
        b.box('blk', [2.377, 0.475, s * 0.4], [0.012, 0.12, 0.022], 5e-3));
    }),
    bumper(b, 'chrome', -1, { x: wag ? 2.305 : 2.335, w: 0.862, r: 0.1, ret: 0.22, bow: 0.03, y: 0.475, prof: blade(0.125, 0.03) }));
  const xb = wag ? -2.322 : -2.352;
  (b.both(s => {
    (b.box('chrome', [xb, 0.475, s * 0.4], [0.045, 0.16, 0.045], 0.016),
      b.box('blk', [xb - 0.025, 0.475, s * 0.4], [0.012, 0.12, 0.022], 5e-3));
  }),
    plate(b, 2.385, 0.455, 1));
  const RA = (z, y) => b.at('x', -1, z, y)?.p[0] ?? xr;
  return (
    wag
      ? (b.both(s => {
          const P = rpoly(
              [
                [s * 0.7, 0.6],
                [s * 0.7, 0.8],
                [s * 0.9, 0.8],
                [s * 0.9, 0.6],
              ],
              0.014,
            ),
            Pz = rpoly(
              [
                [xr - 0.1, 0.6],
                [xr - 0.1, 0.8],
                [xr + 0.075, 0.8],
                [xr + 0.075, 0.6],
              ],
              0.014,
            ),
            z = { zone: ['rear', 'side'], nmin: 0.05 },
            zs = { ...z, deep: 0.7 },
            zx = { ...z, deep: -xr - 0.075 };
          (b.cut(
            'x',
            -1,
            [
              [s * 0.69, 0.725],
              [s * 0.69, 0.79],
              [s * 0.9, 0.79],
              [s * 0.9, 0.725],
            ].map(p => [p[0], p[1]]),
            'amber',
            zx,
          ),
            b.cut('x', -1, P, 'red', zx),
            b.cut(
              'z',
              s,
              [
                [xr - 0.1, 0.725],
                [xr - 0.1, 0.79],
                [xr + 0.075, 0.79],
                [xr + 0.075, 0.725],
              ],
              'amber',
              zs,
            ),
            b.cut('z', s, Pz, 'red', zs),
            b.cut(
              'x',
              -1,
              [
                [s * 0.705, 0.605],
                [s * 0.705, 0.645],
                [s * 0.78, 0.645],
                [s * 0.78, 0.605],
              ],
              'white',
              { ...zx, from: 'red' },
            ),
            b.strip(
              'chrome',
              'x',
              -1,
              [
                [s * 0.775, 0.803],
                [s * 0.695, 0.803],
                [s * 0.695, 0.597],
                [s * 0.775, 0.597],
              ],
              0.01,
              0.01,
              { step: 0.03 },
            ),
            b.strip(
              'chrome',
              'z',
              s,
              [
                [xr + 0.02, 0.803],
                [xr + 0.08, 0.803],
                [xr + 0.08, 0.597],
                [xr + 0.02, 0.597],
              ],
              0.01,
              0.01,
              { step: 0.03, deep: 0.74 },
            ));
        }),
        b.box('chrome', [RA(0, 0.845) - 0.012, 0.845, 0], [0.03, 0.03, 0.42], 0.01),
        plate(b, RA(0, 0.7) - 0.012, 0.72, -1))
      : (b.cut(
          'x',
          -1,
          rpoly(
            sym([
              [0.01, 0.815, 1e-3],
              [0.745, 0.81, 0.02],
              [0.745, 0.605, 0.02],
              [0.01, 0.605, 1e-3],
            ]),
            0.02,
          ),
          'blk',
          { zone: ['rear'], nmin: 0.3 },
        ),
        b.strip(
          'chrome',
          'x',
          -1,
          rpoly(
            sym([
              [0.01, 0.82, 1e-3],
              [0.752, 0.815, 0.02],
              [0.752, 0.6, 0.02],
              [0.01, 0.6, 1e-3],
            ]),
            0.02,
          ),
          0.012,
          9e-3,
          { closed: !0, step: 0.06 },
        ),
        b.both(s =>
          [0.375, 0.605].forEach((z, i) => {
            const p = [RA(s * z, 0.71) + 4e-3, 0.71, s * z],
              d = [-1, 0, 0];
            (b.lathe(
              'chrome',
              [
                [0.096, 0],
                [0.096, 0.018],
                [0.09, 0.028],
                [0.083, 0.024],
                [0.08, 0.014],
              ],
              p,
              d,
              36,
            ),
              b.lathe(
                'red',
                [
                  [0, 0.032],
                  [0.03, 0.031],
                  [0.06, 0.027],
                  [0.08, 0.018],
                ],
                p,
                d,
                32,
              ),
              i === 0
                ? (b.lathe(
                    'white',
                    [
                      [0, 0.042],
                      [0.02, 0.0415],
                      [0.036, 0.037],
                      [0.04, 0.028],
                    ],
                    p,
                    d,
                    24,
                  ),
                  b.lathe(
                    'chrome',
                    [
                      [0.038, 0.03],
                      [0.042, 0.036],
                      [0.046, 0.028],
                    ],
                    p,
                    d,
                    24,
                  ))
                : b.lathe(
                    'chrome',
                    [
                      [0.036, 0.03],
                      [0.039, 0.034],
                      [0.042, 0.03],
                    ],
                    p,
                    d,
                    24,
                  ));
          }),
        ),
        plate(b, RA(0, 0.7) - 0.012, 0.7, -1)),
    b.geo('steel', new THREE.CylinderGeometry(0.022, 0.022, 0.4, 14, 1, !0).rotateZ(PI / 2), [xr + 0.11, 0.315, 0.5]),
    b.geo('dark', new THREE.CylinderGeometry(0.021, 0.021, 0.39, 12).rotateZ(PI / 2), [xr + 0.11, 0.315, 0.5]),
    wiper(b, 1, 0.1, 0.965, 0.52, 1.02),
    wiper(b, 1, -0.46, 0.968, -0.04, 1.02),
    mirror(b, 0.5, 0.9, 'chrome', { round: 1 }),
    b.geo('chrome', new THREE.CylinderGeometry(2e-3, 3e-3, 0.7, 6).rotateZ(0.15), [1.02, 1.24, -0.74]),
    interior(b, {
      dx: 0.62,
      dy: 0.915,
      dw: 0.68,
      sz: -0.36,
      sr: 0.195,
      st: 0.5,
      sy: 0.47,
      hb: 0.5,
      seats: [
        [-0.12, 0.36, 0.55],
        [-0.12, -0.36, 0.55],
        [-0.9, 0, 1.25],
      ],
      fx: 0.9,
      rx: wag ? -2.1 : -1.4,
      fy: 0.28,
    }),
    wag ? b.box('dark', [-1.68, 0.6, 0], [1, 0.03, 1.35], 0.01) : b.box('dark', [-1.32, 0.915, 0], [0.42, 0.02, 1.3], 5e-3),
    fin(b, wag ? 'caravan' : 'opala', {
      R,
      wid: 0.185,
      FX,
      RX,
      tf: 0.72,
      tail: new V3(xr - 0.1, 0.315, 0.5),
      plate: 'ABC-1976',
      black: 1,
      forro: [wag ? -2.4 : -1.7, 0.95, 0.75],
    })
  );
}
function omegao(wag) {
  const b = new B(),
    R = 0.318,
    FX = 1.475,
    RX = -1.255,
    xr = wag ? -2.31 : -2.29,
    xf = 2.285,
    side = pf([
      [0, -0.075],
      [0.08, -0.045],
      [0.2, -0.022],
      [0.45, -2e-3],
      [0.6, 0],
      [0.8, -0.01],
      [0.9, -0.02],
      [1, -0.036],
    ]),
    topF = [
      [0.88, 0.952],
      [0.98, 0.94],
      [1.2, 0.915],
      [1.6, 0.862],
      [1.95, 0.795],
      [2.15, 0.738],
      [2.285, 0.685],
    ],
    top = wag
      ? [
          [-2.31, 0.98],
          [-2.27, 1.03],
          [-2.08, 1.33],
          [-2.03, 1.378],
          [-1.95, 1.4],
          [-1.5, 1.437],
          [-0.9, 1.462],
          [-0.4, 1.465],
          [-0.1, 1.448],
          [0.05, 1.41],
          [0.14, 1.365],
          [0.8, 0.985],
          ...topF,
        ]
      : [
          [-2.29, 1.028],
          [-2.2, 1.043],
          [-1.95, 1.043],
          [-1.8, 1.05],
          [-1.7, 1.075],
          [-1.2, 1.342],
          [-1.1, 1.382],
          [-0.9, 1.42],
          [-0.6, 1.446],
          [-0.35, 1.449],
          [-0.1, 1.435],
          [0.05, 1.4],
          [0.14, 1.355],
          [0.8, 0.985],
          ...topF,
        ];
  (shell(b, {
    R,
    ax: [FX, RX],
    ar: 0.36,
    xf,
    xr,
    step: 0.11,
    er: [0.09, 0.07],
    zn: 0.8,
    top,
    bow: wag
      ? [
          [-2.3, 0],
          [-2.1, -0.06],
          [-1.8, 0],
          [-0.2, 0],
          [0.1, 0.16],
          [0.85, 0.22],
          [1.3, 0.16],
          [1.8, 0.1],
          [2.285, 0],
        ]
      : [
          [-2.3, 0],
          [-2, -0.02],
          [-1.7, -0.13],
          [-1.15, -0.13],
          [-0.7, 0],
          [-0.2, 0],
          [0.1, 0.16],
          [0.85, 0.22],
          [1.3, 0.16],
          [1.8, 0.1],
          [2.285, 0],
        ],
    belt: [
      [-2.3, 0.985],
      [-1.9, 1],
      [-1.2, 0.985],
      [-0.4, 0.962],
      [0.4, 0.932],
      [0.9, 0.905],
      [1.3, 0.865],
      [1.7, 0.808],
      [2.05, 0.725],
      [2.285, 0.64],
    ],
    hw: [
      [xr, 0.74],
      [-2.2, 0.79],
      [-2.05, 0.832],
      [-1.8, 0.86],
      [-1.2, 0.878],
      [0, 0.879],
      [1.2, 0.877],
      [1.7, 0.86],
      [1.95, 0.832],
      [2.12, 0.79],
      [2.22, 0.745],
      [2.285, 0.7],
    ],
    gw: [
      [xr, 0.66],
      [-2.2, 0.7],
      [-2, 0.745],
      [-1.6, 0.785],
      [-0.8, 0.8],
      [0.4, 0.8],
      [1, 0.79],
      [1.7, 0.76],
      [2, 0.72],
      [2.285, 0.6],
    ],
    sill: [
      [-2.3, 0.3],
      [-1.7, 0.24],
      [-1.1, 0.19],
      [1.1, 0.185],
      [1.8, 0.205],
      [2.285, 0.22],
    ],
    crown: [
      [-2.3, 0.02],
      [-1.2, 0.03],
      [0, 0.035],
      [0.8, 0.03],
      [2.285, 0.03],
    ],
    rs: [
      [-2.3, 0.05],
      [0, 0.035],
      [1, 0.04],
      [2.285, 0.07],
    ],
    rr: [
      [-2.3, 0.06],
      [-1, 0.07],
      [0.5, 0.07],
      [2.285, 0.05],
    ],
    rc: [
      [-2.3, 0.06],
      [-1, 0.09],
      [0.3, 0.09],
      [2.285, 0.08],
    ],
    tum: wag
      ? [
          [-2.3, 0.3],
          [-1, 0.4],
          [0.5, 0.42],
          [2.3, 0.42],
        ]
      : [
          [-2.3, 0.5],
          [-1.2, 0.46],
          [0, 0.41],
          [0.5, 0.42],
          [2.3, 0.42],
        ],
    side: t => side(t),
    gc: 0.16,
    wf: [1.8, 0.1, 2.2],
    lf: pf([
      [0.2, -0.06],
      [0.32, -0.01],
      [0.42, 0],
      [0.5, -0.012],
      [0.6, -0.055],
      [0.7, -0.1],
      [0.74, -0.115],
    ]),
    wr: [-1.85, 0.07, 2.4],
    lr: pf(
      wag
        ? [
            [0.25, -0.04],
            [0.4, 0],
            [0.55, -5e-3],
            [0.8, -0.035],
            [1.05, -0.065],
          ]
        : [
            [0.25, -0.05],
            [0.4, 0],
            [0.55, -5e-3],
            [0.75, -0.03],
            [0.95, -0.02],
            [1.04, -5e-3],
          ],
    ),
  }),
    arch(b, FX, 0.352, { y: 0.322, ry: 0.35, y0: 0.2 }),
    arch(b, RX, 0.352, { y: 0.322, ry: 0.345, y0: 0.22 }));
  const wy = [
      [0.76, 0.955],
      [0, 0.982],
      [-0.5, 0.998],
      [-1.1, 1.014],
      [-1.6, 1.022],
      [-2.15, 1.03],
    ],
    W = pf(wy),
    top1 = pf(
      wag
        ? [
            [0.05, 1.316],
            [-0.15, 1.358],
            [-0.5, 1.374],
            [-1.2, 1.37],
            [-1.9, 1.335],
          ]
        : [
            [0.05, 1.312],
            [-0.15, 1.348],
            [-0.5, 1.36],
            [-0.85, 1.348],
            [-1.15, 1.3],
          ],
    ),
    O = rpoly(
      wag
        ? [
            [0.76, W(0.76), 0.03],
            [0.05, top1(0.05), 0.08],
            [-0.15, top1(-0.15), 0.05],
            [-0.5, top1(-0.5), 0.2],
            [-1.2, top1(-1.2), 0.2],
            [-1.9, top1(-1.9), 0.06],
            [-2.09, W(-2.09), 0.05],
            [-1.1, W(-1.1), 0.2],
            [0, W(0), 0.2],
          ]
        : [
            [0.76, W(0.76), 0.03],
            [0.05, top1(0.05), 0.08],
            [-0.15, top1(-0.15), 0.05],
            [-0.5, top1(-0.5), 0.2],
            [-0.88, top1(-0.88), 0.12],
            [-1.15, 1.268, 0.15],
            [-1.47, 1.045, 0.06],
            [-1.44, W(-1.44), 0.03],
            [-0.5, W(-0.5), 0.2],
          ],
      0.03,
    );
  b.both(s => {
    (b.cut('z', s, O, 'rub', { zone: ['side'] }), b.strip('blk', 'z', s, O, 0.012, 5e-3, { closed: !0, step: 0.07 }));
  });
  const g = (p, r) => windowS(b, p, { from: 'rub', r: r ?? 0.025 }),
    ins = 0.022;
  if (
    (g([
      [0.665, W(0.66) + ins],
      [0.05, 1.288, 0.06],
      [-0.15, top1(-0.15) - ins, 0.06],
      [-0.335, top1(-0.335) - ins],
      [-0.335, W(-0.335) + ins],
    ]),
    g([
      [-0.425, W(-0.425) + ins],
      [-0.425, top1(-0.425) - ins],
      [-0.8, top1(-0.8) - ins, 0.06],
      [wag ? -1.1 : -1.02, top1(-1.02) - (wag ? ins : 0.022)],
      [wag ? -1.14 : -1.07, W(-1.1) + ins],
    ]),
    wag
      ? g([
          [-1.21, W(-1.21) + ins],
          [-1.18, top1(-1.18) - ins],
          [-1.865, top1(-1.865) - ins, 0.05],
          [-2.035, W(-2.03) + ins, 0.04],
        ])
      : g(
          [
            [-1.12, W(-1.12) + ins],
            [-1.085, 1.262],
            [-1.17, 1.222, 0.04],
            [-1.405, 1.05, 0.03],
            [-1.39, W(-1.39) + ins, 0.015],
          ],
          0.015,
        ),
    b.both(s =>
      b.strip(
        'blk',
        'z',
        s,
        [
          [0.5, W(0.5) + 0.015],
          [0.43, 1.055],
        ],
        0.02,
        4e-3,
      ),
    ),
    windowX(
      b,
      1,
      sym([
        [0.03, 1.375, 1e-3],
        [0.555, 1.342, 0.08],
        [0.715, 1, 0.06],
        [0.03, 0.962, 1e-3],
      ]),
      { rub: 0.016 },
    ),
    wag)
  )
    windowX(
      b,
      -1,
      sym([
        [0.03, 1.335, 1e-3],
        [0.545, 1.31, 0.08],
        [0.635, 1.055, 0.07],
        [0.03, 1.055, 1e-3],
      ]),
      { rub: 0.022 },
    );
  else {
    windowY(
      b,
      [
        [0.02, -1.245, 1e-3],
        [0.535, -1.13, 0.08],
        [0.665, -1.555, 0.09],
        [0.02, -1.725, 1e-3],
      ],
      0.06,
      0.018,
    );
    for (let i = 1; i < 9; i++) {
      const x = lerp(-1.27, -1.66, i / 9);
      b.strip(
        'dk2',
        'y',
        1,
        [
          [x + 0.045, -0.5],
          [x + 0, -0.25],
          [x - 0.015, 0],
          [x, 0.25],
          [x + 0.045, 0.5],
        ],
        25e-4,
        0,
        { step: 0.12 },
      );
    }
  }
  (gapS(b, [
    [0.8, 0.26],
    [0.8, 0.8],
    [0.785, 0.915],
  ]),
    gapS(b, [
      [-0.38, W(-0.38) - 0.01],
      [-0.38, 0.26],
    ]),
    gapS(b, [
      [0.8, 0.262],
      [-0.98, 0.262],
    ]),
    gapS(
      b,
      [
        [-1.12, W(-1.12) - 0.01],
        [-1.09, 0.85],
        [-0.985, 0.7],
        [-0.93, 0.55],
      ],
      !1,
    ),
    gapS(b, [
      [-0.93, 0.55],
      [-0.93, 0.262],
    ]),
    b.strip(
      'gap',
      'y',
      1,
      openS(
        crv([
          [0, 2.185],
          [0.4, 2.155],
          [0.6, 2.07],
          [0.685, 1.85],
          [0.725, 1.3],
          [0.735, 0.95],
        ]),
      ).map(p => [p[1], p[0]]),
      8e-3,
      0,
      { step: 0.05 },
    ),
    wag
      ? b.strip(
          'gap',
          'x',
          -1,
          sym([
            [0, 0.6],
            [0.6, 0.6],
            [0.64, 0.63],
            [0.66, 1],
            [0.6, 1.3],
            [0.56, 1.335],
            [0, 1.365],
          ]),
          8e-3,
          0,
          { step: 0.04 },
        )
      : b.strip(
          'gap',
          'y',
          1,
          openS([
            [0, -1.8],
            [0.62, -1.68],
            [0.655, -1.75],
            [0.64, -2.22],
          ]).map(p => [p[1], p[0]]),
          8e-3,
          0,
          { step: 0.05 },
        ));
  const pm = [
    [-0.022, 0],
    [-0.02, 6e-3],
    [0, 0.01],
    [0.02, 6e-3],
    [0.022, 0],
  ];
  (b.both(s => {
    for (const [x0, x1] of [
      [1.08, 0.815],
      [0.785, -0.37],
      [-0.39, -0.86],
      [-1.65, -2.06],
    ])
      (b.strip(
        'blk',
        'z',
        s,
        [
          [x0, 0.545],
          [x1, 0.545],
        ],
        0.062,
        0.01,
        { step: 0.1 },
      ),
        b.strip(
          'chrome',
          'z',
          s,
          [
            [x0, 0.572],
            [x1, 0.572],
          ],
          8e-3,
          0.013,
          { step: 0.1 },
        ));
    (b.strip(
      'blk',
      'z',
      s,
      [
        [1.9, 0.545],
        [1.85, 0.545],
      ],
      0.062,
      0.01,
    ),
      b.strip(
        'blk',
        'z',
        s,
        [
          [1.1, 0.225],
          [-0.88, 0.225],
        ],
        0.05,
        8e-3,
        { step: 0.1 },
      ));
  }),
    b.both(s => {
      for (const [x, y] of [
        [-0.265, 0.855],
        [-0.985, 0.875],
      ]) {
        const h = b.at('z', s, x, y);
        (b.cut(
          'z',
          s,
          rpoly(
            [
              [x - 0.075, y - 0.022],
              [x + 0.075, y - 0.022],
              [x + 0.075, y + 0.022],
              [x - 0.075, y + 0.022],
            ],
            0.015,
          ),
          'blk',
          { zone: ['side'] },
        ),
          b.box('paint2t', [x + 5e-3, y + 4e-3, h.p[2] + s * 4e-3], [0.125, 0.022, 0.016], 7e-3));
      }
    }),
    mirror(b, 0.635, 0.955, 'paint2t', { s: [0.1, 0.115, 0.19] }));
  const zf = { zone: ['front', 'side'], nmin: 0.02, min: 1.8 },
    z1 = 0.33,
    z2 = 0.8;
  b.both(s => {
    const H = rpoly(
      [
        [s * z1, 0.57],
        [s * z1, 0.672],
        [s * 0.6, 0.685],
        [s * z2, 0.69],
        [s * z2, 0.582],
      ],
      0.012,
    );
    (b.cut('x', 1, grow(H, 8e-3), 'blk', zf),
      b.cut(
        'x',
        1,
        [
          [s * 0.71, 0.5],
          [s * 0.73, 0.8],
          [s * 0.95, 0.8],
          [s * 0.95, 0.5],
        ],
        'tmpA',
        { ...zf, from: 'blk' },
      ),
      b.cut('x', 1, H, 'amber', { ...zf, from: 'tmpA' }),
      b.cut('x', 1, H, 'lamp2', { ...zf, from: 'blk', push: 0.045 }));
    for (const t of b.tri) t.mat === 'tmpA' && (t.mat = 'blk');
    b.strip(
      'dk2',
      'x',
      1,
      [
        [s * 0.505, 0.578],
        [s * 0.505, 0.675],
      ],
      6e-3,
      3e-3,
    );
    for (const [z, r] of [
      [0.415, 0.038],
      [0.58, 0.044],
    ]) {
      const h = b.at('x', 1, s * z, 0.625);
      b.lathe(
        'silver',
        [
          [r, 0],
          [r * 0.8, -0.02],
          [r * 0.3, -0.034],
          [0, -0.036],
        ].reverse(),
        h.p.map((q, i) => q - h.n[i] * 6e-3),
        [1, 0, s * 0.08],
        20,
      );
    }
  });
  const GR = rpoly(
    sym([
      [0.01, 0.69, 1e-3],
      [0.305, 0.678, 0.02],
      [0.285, 0.58, 0.02],
      [0.01, 0.572, 1e-3],
    ]),
    0.02,
  );
  (b.cut('x', 1, GR, 'blk', zf), b.strip('chrome', 'x', 1, grow(GR, 4e-3), 0.014, 0.01, { closed: !0, step: 0.05 }));
  for (let i = 0; i < 4; i++)
    b.strip(
      'steel',
      'x',
      1,
      [
        [-0.285, 0.592 + i * 0.0235],
        [0, 0.59 + i * 0.0245],
        [0.285, 0.592 + i * 0.0235],
      ],
      9e-3,
      8e-3,
      { step: 0.06 },
    );
  {
    const p = b.at('x', 1, 0, 0.632);
    gear(b, 'steel', [p.p[0] + 0.01, 0.632, 0], [1, 0, 0], 0.034, 6e-3);
  }
  (b.strip(
    'gap',
    'x',
    1,
    openS([
      [0, 0.545],
      [0.35, 0.546],
      [0.65, 0.556],
      [0.8, 0.562],
    ]),
    8e-3,
    0,
    { step: 0.05 },
  ),
    b.both(s =>
      b.strip(
        'gap',
        'z',
        s,
        [
          [2.17, 0.562],
          [1.845, 0.565],
          [1.81, 0.45],
        ],
        8e-3,
        0,
      ),
    ),
    b.strip(
      'blk',
      'x',
      1,
      [
        [-0.8, 0.485],
        [-0.6, 0.483],
        [0, 0.48],
        [0.6, 0.483],
        [0.8, 0.485],
      ],
      0.055,
      0.012,
      { step: 0.05 },
    ),
    b.both(s =>
      b.strip(
        'blk',
        'z',
        s,
        [
          [2.15, 0.485],
          [1.8, 0.485],
        ],
        0.055,
        0.012,
        { step: 0.04 },
      ),
    ),
    b.cut(
      'x',
      1,
      rpoly(
        sym([
          [0.01, 0.405, 1e-3],
          [0.36, 0.405, 0.02],
          [0.33, 0.285, 0.02],
          [0.01, 0.285, 1e-3],
        ]),
        0.02,
      ),
      'blk',
      zf,
    ));
  for (let i = 0; i < 3; i++)
    b.strip(
      'dk2',
      'x',
      1,
      [
        [-0.33, 0.31 + i * 0.032],
        [0.33, 0.31 + i * 0.032],
      ],
      8e-3,
      6e-3,
    );
  (b.both(s => {
    const F = rpoly(
      [
        [s * 0.43, 0.305],
        [s * 0.43, 0.395],
        [s * 0.64, 0.395],
        [s * 0.62, 0.305],
      ],
      0.02,
    );
    (b.cut('x', 1, grow(F, 0.012), 'blk', zf), b.cut('x', 1, F, 'lens2', { ...zf, from: 'blk', push: 0.03 }));
  }),
    plate(b, (b.at('x', 1, 0, 0.45)?.p[0] ?? 2.29) + 0.03, 0.455, 1));
  const zr = { zone: ['rear', 'side'], nmin: 0.02, min: 1.7 },
    zr0 = { zone: ['rear', 'side'], nmin: 0.02, deep: 0.69 },
    X = (z, y) => b.at('x', -1, z, y)?.p[0] ?? xr,
    yB = 0.515;
  if (
    (b.strip(
      'blk',
      'x',
      -1,
      [
        [-0.8, yB],
        [-0.5, yB],
        [0.5, yB],
        [0.8, yB],
      ],
      0.055,
      0.012,
      { step: 0.05 },
    ),
    b.both(s =>
      b.strip(
        'blk',
        'z',
        s,
        [
          [-2.17, yB],
          [-1.62, yB],
        ],
        0.055,
        0.012,
        { step: 0.04 },
      ),
    ),
    b.strip(
      'gap',
      'x',
      -1,
      openS([
        [0, 0.6],
        [0.5, 0.6],
        [0.8, 0.6],
      ]),
      8e-3,
      0,
      { step: 0.05 },
    ),
    b.both(s =>
      b.strip(
        'gap',
        'z',
        s,
        [
          [-2.2, 0.6],
          [-1.66, 0.6],
          [-1.62, 0.5],
        ],
        8e-3,
        0,
      ),
    ),
    wag)
  ) {
    b.both(s => {
      const P = rpoly(
          [
            [s * 0.672, 0.635],
            [s * 0.678, 0.955],
            [s * 0.92, 0.955],
            [s * 0.92, 0.635],
          ],
          0.015,
        ),
        Pz = rpoly(
          [
            [-2.4, 0.635],
            [-2.4, 0.955],
            [-2.08, 0.95],
            [-2.08, 0.64],
          ],
          0.02,
        );
      for (const [ax, sg, Q, lo] of [
        ['x', -1, P, 0],
        ['z', s, Pz, 1],
      ]) {
        const zq = lo ? zr0 : { ...zr, deep: 2.08 };
        (b.cut(ax, sg, Q, 'red', zq), b.strip('blk', ax, sg, Q, 0.01, 4e-3, { closed: !lo, step: 0.05, deep: lo ? 0.72 : 0 }));
        const h = (a, c, m) => {
          const q = lo
            ? [
                [-2.5, a],
                [-2.5, c],
                [-2, c],
                [-2, a],
              ]
            : [
                [s * 0.6, a],
                [s * 0.6, c],
                [s * 0.95, c],
                [s * 0.95, a],
              ];
          b.cut(ax, sg, q, m, { ...zq, from: 'red' });
        };
        (h(0.862, 0.945, 'smoke'), h(0.775, 0.85, 'white'));
      }
    });
    const px = X(0, 0.75);
    (b.cut(
      'x',
      -1,
      rpoly(
        sym([
          [0.01, 0.85, 1e-3],
          [0.4, 0.85, 0.02],
          [0.4, 0.665, 0.02],
          [0.01, 0.665, 1e-3],
        ]),
        0.02,
      ),
      'blk',
      zr,
    ),
      b.box('chrome', [px - 0.012, 0.868, 0], [0.03, 0.022, 0.62], 8e-3),
      plate(b, px - 0.012, 0.755, -1),
      b.both(s => {
        b.strip(
          'blk',
          'y',
          1,
          [
            [0, s * 0.565],
            [-1.8, s * 0.562],
          ],
          0.024,
          0.03,
          { step: 0.12 },
        );
        for (const x of [0, -0.9, -1.8]) b.box('blk', [x, b.at('y', 1, x, s * 0.563).p[1] + 0.015, s * 0.563], [0.1, 0.036, 0.034], 0.01);
      }),
      wiper(b, -1, 0, 1.045, 0.34, 1.09));
  } else {
    (b.both(s => {
      const P = rpoly(
          [
            [s * 0.36, 0.705],
            [s * 0.36, 0.905],
            [s * 0.92, 0.915],
            [s * 0.92, 0.7],
          ],
          0.014,
        ),
        Pz = rpoly(
          [
            [-2.4, 0.7],
            [-2.4, 0.915],
            [-2.08, 0.9],
            [-2.08, 0.705],
          ],
          0.02,
        );
      for (const [ax, sg, Q, lo] of [
        ['x', -1, P, 0],
        ['z', s, Pz, 1],
      ]) {
        const zq = lo ? zr0 : { ...zr, deep: 2.08 };
        (b.cut(ax, sg, Q, 'red', zq),
          b.strip('blk', ax, sg, Q, 0.01, 4e-3, { closed: !lo, step: 0.05, deep: lo ? 0.72 : 0 }),
          lo
            ? b.cut(
                ax,
                sg,
                [
                  [-2.4, 0.815],
                  [-2.4, 0.905],
                  [-2, 0.905],
                  [-2, 0.815],
                ],
                'smoke',
                { ...zq, from: 'red' },
              )
            : (b.cut(
                ax,
                sg,
                [
                  [s * 0.37, 0.815],
                  [s * 0.37, 0.895],
                  [s * 0.6, 0.897],
                  [s * 0.6, 0.815],
                ],
                'white',
                { ...zq, from: 'red' },
              ),
              b.cut(
                ax,
                sg,
                [
                  [s * 0.61, 0.815],
                  [s * 0.61, 0.897],
                  [s * 0.92, 0.905],
                  [s * 0.92, 0.815],
                ],
                'smoke',
                { ...zq, from: 'red' },
              )));
      }
      for (let i = 0; i < 6; i++)
        b.strip(
          'dk2',
          'x',
          -1,
          [
            [s * 0.37, 0.725 + i * 0.032],
            [s * 0.78, 0.725 + i * 0.032],
          ],
          25e-4,
          1e-3,
          { step: 0.06 },
        );
    }),
      b.cut(
        'x',
        -1,
        rpoly(
          sym([
            [0.01, 0.905, 1e-3],
            [0.348, 0.905, 0.01],
            [0.348, 0.705, 0.01],
            [0.01, 0.705, 1e-3],
          ]),
          0.01,
        ),
        'blk',
        zr,
      ));
    const px = X(0, 0.8);
    (plate(b, px - 0.012, 0.79, -1), b.box('chrome', [X(0, 0.915) - 0.01, 0.918, 0], [0.022, 0.018, 0.7], 7e-3));
  }
  return (
    b.box('steel', [xr + 0.14, 0.285, 0.52], [0.4, 0.045, 0.085], 0.02),
    b.box('dark', [xr - 0.058, 0.285, 0.52], [8e-3, 0.032, 0.07], 3e-3),
    wiper(b, 1, 0.12, 0.963, 0.6, 1.02),
    wiper(b, 1, -0.5, 0.968, 0, 0.995),
    interior(b, {
      dx: 0.72,
      dy: 0.945,
      dw: 0.68,
      sz: -0.37,
      sr: 0.19,
      st: 0.45,
      sy: 0.5,
      hb: 0.56,
      seats: [
        [-0.02, 0.37, 0.52],
        [-0.02, -0.37, 0.52],
        [-0.88, 0, 1.3],
      ],
      fx: 1,
      rx: wag ? -2.1 : -1.5,
      fy: 0.26,
    }),
    b.both(s => {
      (b.box('seat', [-0.33, 1.18, s * 0.37], [0.09, 0.15, 0.26], 0.04), b.box('seat', [-1.18, 1.14, s * 0.36], [0.09, 0.12, 0.24], 0.04));
    }),
    wag ? b.box('dark', [-1.68, 0.66, 0], [1, 0.03, 1.35], 0.01) : b.box('dark', [-1.42, 1, 0], [0.5, 0.02, 1.3], 5e-3),
    fin(b, wag ? 'suprema' : 'omega', {
      R,
      wid: 0.2,
      FX,
      RX,
      tf: 0.745,
      tail: new V3(xr - 0.1, 0.285, 0.52),
      plate: 'ABC-1995',
      forro: [wag ? -2.4 : -1.85, 1.05, 0.8],
    })
  );
}
function kadett() {
  const b = new B(),
    R = 0.298,
    FX = 1.25,
    RX = -1.27,
    xr = -2.035,
    xf = 2.035,
    base = pf([
      [0, -0.05],
      [0.03, -0.022],
      [0.075, -0.012],
      [0.13, -0.012],
      [0.165, -0.034],
      [0.23, -0.032],
      [0.36, -0.012],
      [0.52, 0],
      [0.66, 0],
      [0.8, -8e-3],
      [0.9, -0.02],
      [1, -0.038],
    ]),
    pch = pf([
      [0, -0.06],
      [0.06, -0.03],
      [0.16, -0.01],
      [0.3, -2e-3],
      [0.5, 0],
      [0.66, 0],
      [0.8, -8e-3],
      [0.9, -0.02],
      [1, -0.038],
    ]);
  (shell(b, {
    R,
    ax: [FX, RX],
    ar: 0.34,
    xf,
    xr,
    step: 0.092,
    er: [0.085, 0.06],
    zn: 0.8,
    nF: 9,
    rows: [0, 0.03, 0.075, 0.13, 0.165, 0.23, 0.33, 0.44, 0.54, 0.64, 0.74, 0.84, 0.92, 1],
    top: [
      [-2.035, 0.885],
      [-1.93, 0.918],
      [-1.84, 0.945],
      [-1.78, 0.975],
      [-1.32, 1.283],
      [-1.26, 1.314],
      [-1.15, 1.334],
      [-0.9, 1.362],
      [-0.6, 1.383],
      [-0.35, 1.389],
      [-0.12, 1.378],
      [-0.02, 1.36],
      [0.07, 1.322],
      [0.76, 0.958],
      [0.84, 0.936],
      [1, 0.918],
      [1.3, 0.872],
      [1.6, 0.812],
      [1.85, 0.748],
      [2.035, 0.69],
    ],
    bow: [
      [-2.03, 0],
      [-1.8, -0.03],
      [-1.3, -0.05],
      [-1, 0],
      [-0.25, 0],
      [0.05, 0.13],
      [0.8, 0.19],
      [1.2, 0.13],
      [1.6, 0.07],
      [2.035, 0],
    ],
    belt: [
      [-2.035, 0.86],
      [-1.8, 0.905],
      [-1.2, 0.915],
      [-0.4, 0.902],
      [0.4, 0.878],
      [0.85, 0.852],
      [1.2, 0.815],
      [1.55, 0.76],
      [1.8, 0.708],
      [2.035, 0.64],
    ],
    hw: [
      [xr, 0.735],
      [-1.93, 0.775],
      [-1.8, 0.8],
      [-1.5, 0.818],
      [-1, 0.826],
      [0, 0.829],
      [1, 0.825],
      [1.45, 0.812],
      [1.7, 0.79],
      [1.88, 0.755],
      [1.98, 0.715],
      [2.035, 0.68],
    ],
    gw: [
      [xr, 0.66],
      [-1.9, 0.7],
      [-1.6, 0.735],
      [-0.8, 0.757],
      [0.4, 0.757],
      [0.9, 0.745],
      [1.4, 0.72],
      [1.75, 0.68],
      [2.035, 0.57],
    ],
    sill: [
      [-2.035, 0.285],
      [-1.6, 0.235],
      [-1, 0.19],
      [1, 0.185],
      [1.55, 0.195],
      [2.035, 0.205],
    ],
    crown: [
      [-2.03, 0.015],
      [-1.2, 0.03],
      [0, 0.034],
      [0.8, 0.028],
      [2.035, 0.026],
    ],
    rs: [
      [-2.03, 0.05],
      [0, 0.034],
      [1, 0.038],
      [2.035, 0.06],
    ],
    rr: [
      [-2.03, 0.05],
      [-1, 0.06],
      [0.5, 0.06],
      [2.035, 0.05],
    ],
    rc: [
      [-2.03, 0.05],
      [-1, 0.08],
      [0.3, 0.08],
      [2.035, 0.07],
    ],
    tum: [
      [-2.03, 0.42],
      [-1.2, 0.44],
      [0, 0.42],
      [2.03, 0.42],
    ],
    side: (t, x) => {
      const y = 0.19 + 0.69 * t;
      let a = 0;
      for (const w of [FX, RX]) a = max(a, 1 - smooth(0.345, 0.455, hypot(x - w, y - 0.3)));
      a *= smooth(0.2, 0.31, y);
      const k = max(smooth(1.5, 1.62, x), smooth(1.52, 1.64, -x));
      return lerp(max(base(t), lerp(base(t), -4e-3, a)), pch(t), k) + 0.012 * a * (1 - 0.75 * k);
    },
    gc: 0.14,
    wf: [1.62, 0.085, 2.3],
    lf: pf([
      [0.2, -0.05],
      [0.29, -8e-3],
      [0.4, 0],
      [0.5, -6e-3],
      [0.548, -0.016],
      [0.57, -0.03],
      [0.66, -0.066],
      [0.7, -0.085],
    ]),
    wr: [-1.72, 0.06, 2.4],
    lr: pf([
      [0.25, -0.05],
      [0.36, -6e-3],
      [0.48, 0],
      [0.575, -0.012],
      [0.61, -0.035],
      [0.75, -0.06],
      [0.88, -0.095],
      [0.95, -0.1],
    ]),
  }),
    arch(b, FX, 0.334, { y: 0.305, ry: 0.335, y0: 0.272, lip: 0.026 }),
    arch(b, RX, 0.334, { y: 0.305, ry: 0.318, y0: 0.272, lip: 0.026, sq: 0.94 }));
  for (const w of [FX, RX])
    for (const d of [-1, 1])
      b.both(s =>
        b.cut(
          'z',
          s,
          [
            [w + d * 0.336, 0.274],
            [w + d * 0.362, 0.14],
            [w + d * 0.2, 0.14],
            [w + d * 0.2, 0.274],
          ],
          null,
          { nmin: -1, min: 0.5, zone: ['side'] },
        ),
      );
  const W = pf([
      [0.8, 0.892],
      [0.3, 0.908],
      [-0.5, 0.926],
      [-1.4, 0.944],
    ]),
    T1 = pf([
      [0.05, 1.262],
      [-0.12, 1.3],
      [-0.4, 1.316],
      [-0.8, 1.304],
      [-1.15, 1.268],
    ]),
    ins = 0.02,
    O = rpoly(
      [
        [0.735, W(0.735), 0.03],
        [0.055, T1(0.05), 0.07],
        [-0.12, T1(-0.12), 0.06],
        [-0.45, T1(-0.45), 0.2],
        [-0.8, T1(-0.8), 0.2],
        [-1.1, T1(-1.1), 0.06],
        [-1.375, W(-1.375), 0.05],
        [-0.5, W(-0.5), 0.2],
      ],
      0.03,
    );
  b.both(s => {
    (b.cut('z', s, O, 'rub', { zone: ['side'] }), b.strip('blk', 'z', s, O, 0.012, 5e-3, { closed: !0, step: 0.07 }));
  });
  const g = (p, r) => windowS(b, p, { from: 'rub', r: r ?? 0.025 });
  (g([
    [0.645, W(0.64) + ins],
    [0.055, 1.242, 0.06],
    [-0.12, T1(-0.12) - ins, 0.06],
    [-0.405, T1(-0.405) - ins],
    [-0.42, W(-0.42) + ins],
  ]),
    g([
      [-0.495, W(-0.495) + ins],
      [-0.48, T1(-0.48) - ins],
      [-0.8, T1(-0.8) - ins, 0.1],
      [-1.085, T1(-1.085) - ins, 0.05],
      [-1.33, W(-1.33) + ins, 0.045],
    ]),
    windowX(
      b,
      1,
      sym([
        [0.03, 1.327, 1e-3],
        [0.24, 1.322, 0.15],
        [0.42, 1.306, 0.1],
        [0.525, 1.285, 0.06],
        [0.675, 0.948, 0.06],
        [0.03, 0.944, 1e-3],
      ]),
      { rub: 0.016 },
    ),
    windowX(
      b,
      -1,
      sym([
        [0.03, 1.268, 1e-3],
        [0.27, 1.264, 0.15],
        [0.5, 1.25, 0.07],
        [0.585, 1, 0.07],
        [0.03, 0.988, 1e-3],
      ]),
      { rub: 0.02 },
    ));
  for (let i = 1; i < 11; i++) {
    const y = lerp(1, 1.26, i / 11);
    b.strip(
      'dk2',
      'x',
      -1,
      [
        [-0.52, y],
        [0.52, y],
      ],
      25e-4,
      0,
      { step: 0.12 },
    );
  }
  (gapS(b, [
    [0.735, W(0.735) - 5e-3],
    [0.742, 0.8],
    [0.742, 0.4],
    [0.725, 0.318],
  ]),
    gapS(b, [
      [-0.452, W(-0.452) - 5e-3],
      [-0.452, 0.4],
      [-0.44, 0.318],
    ]),
    gapS(b, [
      [0.725, 0.318],
      [-0.44, 0.318],
    ]),
    b.strip(
      'gap',
      'y',
      1,
      openS(
        crv([
          [0, 1.955],
          [0.36, 1.93],
          [0.56, 1.86],
          [0.635, 1.68],
          [0.675, 1.2],
          [0.69, 0.87],
        ]),
      ).map(p => [p[1], p[0]]),
      8e-3,
      0,
      { step: 0.05 },
    ),
    b.strip(
      'gap',
      'x',
      -1,
      openS(
        [
          [0, 0.6],
          [0.335, 0.6],
          [0.345, 0.872],
          [0.605, 0.905],
          [0.632, 0.98],
          [0.555, 1.27],
          [0.53, 1.288],
          [0, 1.303],
        ].map(p => p),
      ),
      8e-3,
      0,
      { step: 0.035 },
    ));
  {
    const c = circ(-1.5, 0.775, 0.062, 22).map(p => p);
    b.strip('gap', 'z', 1, c, 5e-3, 0, { closed: !0, step: 0.03 });
  }
  (b.both(s => {
    for (const [x0, x1] of [
      [0.895, 0.755],
      [0.728, -0.438],
      [-0.466, -0.905],
    ])
      (b.strip(
        'blk',
        'z',
        s,
        [
          [x0, 0.5],
          [x1, 0.5],
        ],
        0.058,
        0.012,
        { step: 0.1 },
      ),
        b.strip(
          'dk2',
          'z',
          s,
          [
            [x0, 0.5],
            [x1, 0.5],
          ],
          0.022,
          0.015,
          { step: 0.1 },
        ));
  }),
    b.both(s => {
      for (const [x, y] of [[-0.335, 0.812]]) {
        const h = b.at('z', s, x, y);
        (b.cut(
          'z',
          s,
          rpoly(
            [
              [x - 0.082, y - 0.024],
              [x + 0.082, y - 0.024],
              [x + 0.082, y + 0.024],
              [x - 0.082, y + 0.024],
            ],
            0.015,
          ),
          'blk',
          { zone: ['side'] },
        ),
          b.box('blk', [x + 5e-3, y + 5e-3, h.p[2] + s * 5e-3], [0.132, 0.022, 0.016], 7e-3));
        const k = b.at('z', s, x + 0.02, y - 0.05);
        b.lathe(
          'steel',
          [
            [0, 3e-3],
            [9e-3, 2e-3],
            [0.0105, 0],
          ],
          k.p,
          [0, 0, s],
          12,
        );
      }
    }),
    mirror(b, 0.605, 0.905, 'paint2t', { s: [0.1, 0.105, 0.175] }),
    b.both(s => {
      const V = rpoly(
        [
          [1.215, s * 0.205],
          [1.215, s * 0.475],
          [1.375, s * 0.455],
          [1.375, s * 0.205],
        ],
        0.018,
      );
      (b.cut('y', 1, V, 'dk2', { zone: ['side'], nmin: 0.3 }), b.strip('blk', 'y', 1, V, 0.012, 5e-3, { closed: !0, step: 0.05 }));
      for (let i = 0; i < 4; i++) {
        const x = 1.24 + i * 0.0365;
        b.strip(
          'blk',
          'y',
          1,
          [
            [x, s * 0.218],
            [x, s * (0.462 - i * 4e-3)],
          ],
          0.019,
          7e-3,
          { step: 0.08 },
        );
      }
    }));
  const zf = { zone: ['front', 'side'], nmin: 0.02, min: 1.6 },
    z1 = 0.305,
    z2 = 0.758;
  b.both(s => {
    const H = rpoly(
      [
        [s * z1, 0.568],
        [s * z1, 0.662],
        [s * 0.52, 0.672],
        [s * z2, 0.67],
        [s * z2, 0.574],
      ],
      0.01,
    );
    (b.cut('x', 1, grow(H, 8e-3), 'blk', zf),
      b.cut(
        'x',
        1,
        [
          [s * 0.628, 0.5],
          [s * 0.638, 0.8],
          [s * 0.95, 0.8],
          [s * 0.95, 0.5],
        ],
        'tmpA',
        { ...zf, from: 'blk' },
      ),
      b.cut('x', 1, H, 'amber', { ...zf, from: 'tmpA' }),
      b.cut('x', 1, H, 'lamp2', { ...zf, from: 'blk', push: 0.042 }));
    for (const t of b.tri) t.mat === 'tmpA' && (t.mat = 'blk');
    b.strip(
      'blk',
      'x',
      1,
      [
        [s * 0.628, 0.568],
        [s * 0.636, 0.668],
      ],
      8e-3,
      3e-3,
    );
    for (const [z, r] of [
      [0.385, 0.038],
      [0.52, 0.042],
    ]) {
      const h = b.at('x', 1, s * z, 0.616);
      b.lathe(
        'silver',
        [
          [r, 0],
          [r * 0.8, -0.02],
          [r * 0.3, -0.034],
          [0, -0.036],
        ].reverse(),
        h.p.map((q, i) => q - h.n[i] * 6e-3),
        [1, 0, s * 0.08],
        20,
      );
    }
  });
  const GR = rpoly(
    sym([
      [0.01, 0.664, 1e-3],
      [0.282, 0.658, 0.012],
      [0.282, 0.574, 0.012],
      [0.01, 0.572, 1e-3],
    ]),
    0.012,
  );
  b.cut('x', 1, GR, 'blk', zf);
  for (const y of [0.592, 0.64])
    b.strip(
      'dk2',
      'x',
      1,
      [
        [-0.275, y],
        [0, y],
        [0.275, y],
      ],
      0.01,
      7e-3,
      { step: 0.06 },
    );
  (b.strip(
    'paint2t',
    'x',
    1,
    [
      [-0.282, 0.616],
      [0, 0.616],
      [0.282, 0.616],
    ],
    0.02,
    0.01,
    { step: 0.05 },
  ),
    b.strip(
      'gap',
      'x',
      1,
      openS([
        [0, 0.543],
        [0.35, 0.543],
        [0.62, 0.544],
        [0.755, 0.546],
      ]),
      8e-3,
      0,
      { step: 0.05 },
    ),
    b.both(s =>
      b.strip(
        'gap',
        'z',
        s,
        [
          [1.98, 0.546],
          [1.655, 0.548],
          [1.63, 0.47],
        ],
        8e-3,
        0,
      ),
    ),
    b.strip(
      'blk',
      'x',
      1,
      [
        [-0.745, 0.492],
        [-0.5, 0.49],
        [0, 0.488],
        [0.5, 0.49],
        [0.745, 0.492],
      ],
      0.052,
      0.013,
      { step: 0.05 },
    ),
    b.both(s =>
      b.strip(
        'blk',
        'z',
        s,
        [
          [1.93, 0.492],
          [1.6, 0.497],
        ],
        0.052,
        0.013,
        { step: 0.04 },
      ),
    ),
    b.cut(
      'x',
      1,
      rpoly(
        sym([
          [0.01, 0.432, 1e-3],
          [0.7, 0.432, 0.02],
          [0.68, 0.408, 0.012],
          [0.01, 0.408, 1e-3],
        ]),
        0.01,
      ),
      'blk',
      zf,
    ),
    b.cut(
      'x',
      1,
      rpoly(
        sym([
          [0.01, 0.375, 1e-3],
          [0.335, 0.375, 0.02],
          [0.305, 0.262, 0.02],
          [0.01, 0.262, 1e-3],
        ]),
        0.02,
      ),
      'blk',
      zf,
    ));
  for (let i = 0; i < 3; i++)
    b.strip(
      'dk2',
      'x',
      1,
      [
        [-0.31, 0.29 + i * 0.03],
        [0.31, 0.29 + i * 0.03],
      ],
      8e-3,
      6e-3,
    );
  (b.both(s => {
    const F = rpoly(
      [
        [s * 0.425, 0.285],
        [s * 0.43, 0.368],
        [s * 0.625, 0.368],
        [s * 0.605, 0.285],
      ],
      0.015,
    );
    (b.cut('x', 1, grow(F, 0.012), 'blk', zf), b.cut('x', 1, F, 'lens2', { ...zf, from: 'blk', push: 0.03 }));
  }),
    b.strip(
      'blk',
      'x',
      1,
      [
        [-0.6, 0.232],
        [-0.3, 0.228],
        [0.3, 0.228],
        [0.6, 0.232],
      ],
      0.034,
      0.02,
      { step: 0.06 },
    ),
    plate(b, (b.at('x', 1, 0, 0.43)?.p[0] ?? 2.035) + 0.028, 0.435, 1));
  const zr = { zone: ['rear', 'side'], nmin: 0.02, min: 1.55 },
    zr0 = { zone: ['rear', 'side'], nmin: 0.02, deep: 0.655 },
    X = (z, y) => b.at('x', -1, z, y)?.p[0] ?? xr;
  (b.strip(
    'gap',
    'x',
    -1,
    openS([
      [0, 0.592],
      [0.5, 0.592],
      [0.755, 0.592],
    ]),
    8e-3,
    0,
    { step: 0.05 },
  ),
    b.both(s =>
      b.strip(
        'gap',
        'z',
        s,
        [
          [-1.99, 0.592],
          [-1.66, 0.59],
          [-1.635, 0.5],
        ],
        8e-3,
        0,
      ),
    ),
    b.strip(
      'blk',
      'x',
      -1,
      [
        [-0.765, 0.5],
        [-0.5, 0.5],
        [0.5, 0.5],
        [0.765, 0.5],
      ],
      0.052,
      0.013,
      { step: 0.05 },
    ),
    b.both(s =>
      b.strip(
        'blk',
        'z',
        s,
        [
          [-1.95, 0.5],
          [-1.615, 0.5],
        ],
        0.052,
        0.013,
        { step: 0.04 },
      ),
    ),
    b.both(s => {
      const P = rpoly(
          [
            [s * 0.365, 0.655],
            [s * 0.365, 0.842],
            [s * 0.92, 0.846],
            [s * 0.92, 0.655],
          ],
          0.014,
        ),
        Pz = rpoly(
          [
            [-2.3, 0.655],
            [-2.3, 0.842 + 4e-3],
            [-1.845, 0.842 - 4e-3],
            [-1.835, 0.655],
          ],
          0.016,
        );
      for (const [ax, sg, Q, lo] of [
        ['x', -1, P, 0],
        ['z', s, Pz, 1],
      ]) {
        const zq = lo ? zr0 : { ...zr, deep: 1.85 };
        (b.cut(ax, sg, Q, 'red', zq),
          b.strip(
            'blk',
            ax,
            sg,
            lo
              ? Q
              : rpoly(
                  [
                    [s * 0.738, 0.842 + 2e-3, 0],
                    [s * 0.365, 0.842],
                    [s * 0.365, 0.655],
                    [s * 0.738, 0.655, 0],
                  ],
                  0.014,
                ),
            0.01,
            4e-3,
            { step: 0.04, deep: lo ? 0.725 : 0 },
          ));
        const h = (a, c, m, z0, z9) =>
          b.cut(
            ax,
            sg,
            lo
              ? [
                  [-2.5, a],
                  [-2.5, c],
                  [-1.7, c],
                  [-1.7, a],
                ]
              : [
                  [s * z0, a],
                  [s * z0, c],
                  [s * z9, c],
                  [s * z9, a],
                ],
            m,
            { ...zq, from: 'red' },
          );
        (h(0.782, 0.9, 'amber', 0.505, 0.95), lo || h(0.782, 0.9, 'white', 0.3, 0.5));
      }
      for (let i = 0; i < 4; i++)
        b.strip(
          'dk2',
          'x',
          -1,
          [
            [s * 0.375, 0.682 + i * 0.034],
            [s * 0.72, 0.682 + i * 0.034],
          ],
          25e-4,
          1e-3,
          { step: 0.06 },
        );
      b.strip(
        'dk2',
        'x',
        -1,
        [
          [s * 0.502, 0.664],
          [s * 0.502, 0.834],
        ],
        4e-3,
        1e-3,
      );
    }),
    b.cut(
      'x',
      -1,
      rpoly(
        sym([
          [0.01, 0.842, 1e-3],
          [0.322, 0.842, 0.02],
          [0.322, 0.655, 0.02],
          [0.01, 0.655, 1e-3],
        ]),
        0.02,
      ),
      'blk',
      zr,
    ));
  const px = X(0, 0.745);
  (b.box('blk', [X(0, 0.835) - 6e-3, 0.838, 0], [0.03, 0.022, 0.5], 8e-3), plate(b, px - 0.012, 0.742, -1));
  {
    const rows = [];
    for (let i = 0; i <= 14; i++) {
      const q = -1 + (2 * i) / 14,
        z = q * 0.54,
        e = Math.pow(abs(q), 6),
        hA = b.at('y', 1, -1.235, z * 0.97),
        y = (hA ? hA.p[1] : 1.3) - 0.012 * e,
        k = 1 - 0.35 * e,
        o = -0.03 * q * q,
        L = 0.15 * k;
      rows.push(
        [
          [-1.215 - o, y - 0.012],
          [-1.235 - o, y + 8e-3],
          [-1.29 - o, y + 0.013],
          [-1.235 - L * 0.85 - o, y + 9e-3],
          [-1.235 - L - o, y + 1e-3],
          [-1.235 - L * 1.02 - o, y - 8e-3],
          [-1.235 - L * 0.9 - o, y - 0.016],
          [-1.3 - o, y - 0.022 - 0.01 * e],
          [-1.25 - o, y - 0.035],
        ].map(p => [p[0], p[1], z]),
      );
    }
    (loft(b, 'paint2t', rows), b.box('red', [-1.405, rows[7][5][1] - 0.013, 0], [0.012, 0.01, 0.26], 3e-3));
  }
  return (
    b.lathe(
      'steel',
      [
        [0.021, 0],
        [0.024, 2e-3],
        [0.0255, 6e-3],
        [0.0255, 0.34],
      ],
      [xr - 0.045, 0.255, 0.44],
      [1, 0, 0],
      18,
    ),
    b.lathe(
      'dark',
      [
        [0.0215, 0],
        [0, 1e-3],
      ],
      [xr - 0.038, 0.255, 0.44],
      [-1, 0, 0],
      14,
    ),
    b.lathe(
      'dark',
      [
        [0.021, 0],
        [0.021, 0.08],
      ],
      [xr - 0.044, 0.255, 0.44],
      [1, 0, 0],
      14,
    ),
    wiper(b, 1, -0.1, 0.955, -0.55, 0.995),
    wiper(b, 1, 0.46, 0.955, 0.03, 0.985),
    wiper(b, -1, 0, 0.995, 0.36, 1.045),
    b.strip(
      'blk',
      'y',
      1,
      [
        [0.02, -0.02],
        [0.02, 0.02],
      ],
      0.02,
      3e-3,
    ),
    interior(b, {
      dx: 0.6,
      dy: 0.885,
      dw: 0.66,
      sz: -0.35,
      sr: 0.185,
      st: 0.45,
      sy: 0.47,
      hb: 0.56,
      seats: [
        [-0.12, 0.35, 0.5],
        [-0.12, -0.35, 0.5],
        [-0.92, 0, 1.2],
      ],
      fx: 0.9,
      rx: -1.45,
      fy: 0.25,
    }),
    b.both(s => {
      (b.box('seat', [-0.42, 1.13, s * 0.35], [0.09, 0.15, 0.25], 0.04),
        b.box('seat', [-0.14, 0.565, s * 0.35 + 0.215], [0.46, 0.1, 0.07], 0.03),
        b.box('seat', [-0.14, 0.565, s * 0.35 - 0.215], [0.46, 0.1, 0.07], 0.03));
    }),
    b.box('dark', [-1.52, 0.885, 0], [0.6, 0.02, 1.18], 5e-3),
    fin(b, 'kadett', { R, wid: 0.185, FX, RX, tf: 0.72, tail: new V3(xr - 0.05, 0.255, 0.44), plate: 'ABC-1993', forro: [-1.8, 1, 0.72] })
  );
}
const EXT = { zone: ['front', 'side'], nmin: 0.02 };
const EXR = { zone: ['rear', 'side'], nmin: 0.02 };
const FXd = (b, z, y, d) => b.at('x', 1, z, y)?.p[0] ?? d;
const RXd = (b, z, y, d) => b.at('x', -1, z, y)?.p[0] ?? d;
function farolP(b, H, refl, o = {}) {
  b.both(s => {
    const P = rpoly(
        H.map(p => [p[0] * s, p[1], p[2]]),
        o.r ?? 0.012,
      ),
      z = { ...EXT, min: o.min };
    (b.cut('x', 1, grow(P, o.aba ?? 8e-3), 'blk', z),
      b.cut('x', 1, P, 'lamp2', { ...z, from: 'blk', push: 0.03 }),
      o.aro && b.strip(o.aro, 'x', 1, grow(P, 0.01), 0.012, 0.01, { closed: !0, step: 0.05 }));
    for (const [zz, y, r] of refl) {
      const h = b.at('x', 1, s * zz, y);
      h &&
        (b.lathe(
          'silver',
          [
            [r, 0],
            [r * 0.8, -0.02],
            [r * 0.3, -0.034],
            [0, -0.036],
          ].reverse(),
          h.p.map((q, i) => q - h.n[i] * 4e-3),
          [1, 0, s * 0.06],
          22,
        ),
        b.lathe(
          'lamp',
          [
            [0, 4e-3],
            [r * 0.3, 3e-3],
            [r * 0.32, 0],
          ],
          h.p.map((q, i) => q - h.n[i] * 0.022),
          [1, 0, s * 0.06],
          14,
        ));
    }
  });
}
const recX = (b, sg, z0, y0, z1, y1, m, o = {}) =>
  b.both(s =>
    b.cut(
      'x',
      sg,
      rpoly(
        [
          [s * z0, y0],
          [s * z0, y1],
          [s * z1, y1],
          [s * z1, y0],
        ],
        o.r ?? 0.01,
      ),
      m,
      { ...(sg > 0 ? EXT : EXR), ...o },
    ),
  );
const recZ = (b, x0, y0, x1, y1, m, o = {}) =>
  b.both(s =>
    b.cut(
      'z',
      s,
      rpoly(
        [
          [x0, y0],
          [x0, y1],
          [x1, y1],
          [x1, y0],
        ],
        o.r ?? 0.01,
      ),
      m,
      { zone: ['front', 'rear', 'side'], nmin: 0.02, ...o },
    ),
  );
function escapeT(b, xr, y, z) {
  (b.lathe(
    'steel',
    [
      [0.019, 0],
      [0.0215, 2e-3],
      [0.023, 6e-3],
      [0.023, 0.3],
    ],
    [xr - 0.03, y, z],
    [1, 0, 0],
    18,
  ),
    b.lathe(
      'dark',
      [
        [0.0195, 0],
        [0, 1e-3],
      ],
      [xr - 0.023, y, z],
      [-1, 0, 0],
      14,
    ));
}
function desemb(b, y0, y1, w0, w1) {
  for (let i = 1; i < 10; i++) {
    const y = lerp(y0, y1, i / 10),
      w = lerp(w0, w1, i / 10);
    b.strip(
      'dk2',
      'x',
      -1,
      [
        [-w, y],
        [w, y],
      ],
      25e-4,
      0,
      { step: 0.12 },
    );
  }
}
function macaneta(b, x, y) {
  b.both(s => {
    const h = b.at('z', s, x, y);
    h &&
      (b.cut(
        'z',
        s,
        rpoly(
          [
            [x - 0.075, y - 0.022],
            [x + 0.075, y - 0.022],
            [x + 0.075, y + 0.022],
            [x - 0.075, y + 0.022],
          ],
          0.014,
        ),
        'blk',
        { zone: ['side'] },
      ),
      b.box('blk', [x + 4e-3, y + 4e-3, h.p[2] + s * 5e-3], [0.122, 0.021, 0.016], 7e-3));
  });
}
const cabeca = (b, x, y, z = 0.34) => b.both(s => b.box('seat', [x, y, s * z], [0.08, 0.14, 0.24], 0.04));
function f147() {
  const b = new B(),
    R = 0.281,
    FX = 1.13,
    RX = -1.095,
    xr = -1.8,
    xf = 1.755,
    side = pf([
      [0, -0.055],
      [0.1, -0.028],
      [0.25, -0.01],
      [0.42, 0],
      [0.6, 0],
      [0.635, -0.01],
      [0.8, -0.016],
      [0.92, -0.024],
      [1, -0.036],
    ]);
  (shell(b, {
    R,
    ax: [FX, RX],
    ar: 0.32,
    xf,
    xr,
    step: 0.092,
    er: [0.05, 0.05],
    zn: 0.74,
    top: [
      [xr, 0.86],
      [-1.775, 0.895],
      [-1.73, 0.935],
      [-1.44, 1.268],
      [-1.39, 1.3],
      [-1.3, 1.318],
      [-0.9, 1.341],
      [-0.5, 1.35],
      [-0.2, 1.342],
      [-0.08, 1.322],
      [0, 1.286],
      [0.54, 0.938],
      [0.63, 0.914],
      [1, 0.888],
      [1.4, 0.848],
      [1.62, 0.815],
      [xf, 0.785],
    ],
    bow: [
      [xr, 0],
      [-1.7, -0.02],
      [-1.3, -0.04],
      [-1, 0],
      [-0.25, 0],
      [0, 0.08],
      [0.6, 0.1],
      [1.1, 0.05],
      [xf, 0],
    ],
    belt: [
      [xr, 0.835],
      [-1.5, 0.872],
      [-0.5, 0.878],
      [0.4, 0.868],
      [0.8, 0.852],
      [1.3, 0.815],
      [1.6, 0.78],
      [xf, 0.75],
    ],
    hw: [
      [xr, 0.705],
      [-1.68, 0.738],
      [-1.3, 0.762],
      [0, 0.77],
      [1.1, 0.766],
      [1.45, 0.752],
      [1.65, 0.73],
      [xf, 0.712],
    ],
    gw: [
      [xr, 0.64],
      [-1.5, 0.675],
      [-0.8, 0.695],
      [0.4, 0.695],
      [1, 0.68],
      [xf, 0.63],
    ],
    sill: [
      [xr, 0.34],
      [-1.45, 0.28],
      [-1, 0.215],
      [1, 0.21],
      [1.45, 0.27],
      [xf, 0.32],
    ],
    crown: [
      [xr, 0.012],
      [-1, 0.026],
      [0, 0.03],
      [0.7, 0.024],
      [xf, 0.018],
    ],
    rs: [
      [xr, 0.04],
      [0, 0.03],
      [xf, 0.04],
    ],
    rr: [
      [xr, 0.045],
      [-1, 0.055],
      [0.5, 0.055],
      [xf, 0.04],
    ],
    rc: [
      [xr, 0.05],
      [-1, 0.07],
      [0.3, 0.07],
      [xf, 0.05],
    ],
    tum: [
      [xr, 0.33],
      [0, 0.36],
      [xf, 0.38],
    ],
    side: t => side(t),
    gc: 0.12,
    wf: [1.5, 0.03],
    lf: pf([
      [0.3, -0.03],
      [0.45, 0],
      [0.7, 0],
      [0.78, -0.012],
    ]),
    wr: [-1.55, 0.025],
    lr: pf([
      [0.3, -0.02],
      [0.45, 0],
      [0.8, 0],
      [0.9, -0.01],
    ]),
  }),
    arch(b, FX, 0.322, { y: 0.292, ry: 0.318, y0: 0.25 }),
    arch(b, RX, 0.322, { y: 0.292, ry: 0.3, y0: 0.25 }));
  const wy = 0.905;
  (windowS(
    b,
    [
      [0.475, wy, 0.03],
      [0.02, 1.222, 0.04],
      [-0.12, 1.262, 0.06],
      [-0.5, 1.268, 0.02],
      [-0.5, wy, 0.02],
    ],
    { rub: 0.01, r: 0.02 },
  ),
    windowS(
      b,
      [
        [-0.585, wy, 0.02],
        [-0.585, 1.268, 0.02],
        [-1.17, 1.25, 0.05],
        [-1.36, wy + 0.015, 0.05],
      ],
      { rub: 0.012, r: 0.03 },
    ),
    b.both(s =>
      b.strip(
        'blk',
        'z',
        s,
        [
          [0.285, wy],
          [0.245, 1.055],
        ],
        0.016,
        5e-3,
      ),
    ),
    windowX(
      b,
      1,
      sym([
        [0.03, 1.278, 1e-3],
        [0.5, 1.26, 0.06],
        [0.6, 0.965, 0.05],
        [0.03, 0.952, 1e-3],
      ]),
      { rub: 0.016 },
    ),
    windowX(
      b,
      -1,
      sym([
        [0.03, 1.236, 1e-3],
        [0.5, 1.226, 0.06],
        [0.565, 0.985, 0.06],
        [0.03, 0.975, 1e-3],
      ]),
      { rub: 0.016 },
    ),
    desemb(b, 0.985, 1.23, 0.52, 0.46),
    gapS(b, [
      [0.6, 0.285],
      [0.6, 0.78],
      [0.575, 0.885],
    ]),
    gapS(b, [
      [-0.545, 0.885],
      [-0.545, 0.285],
    ]),
    gapS(b, [
      [0.6, 0.285],
      [-0.545, 0.285],
    ]),
    b.strip(
      'gap',
      'y',
      1,
      openS([
        [0, 1.725],
        [0.52, 1.715],
        [0.6, 1.66],
        [0.625, 1.1],
        [0.615, 0.7],
      ]).map(p => [p[1], p[0]]),
      8e-3,
      0,
      { step: 0.05 },
    ),
    b.strip(
      'gap',
      'x',
      -1,
      openS([
        [0, 0.52],
        [0.565, 0.52],
        [0.585, 0.56],
        [0.6, 0.93],
        [0.535, 1.25],
        [0, 1.255],
      ]),
      8e-3,
      0,
      { step: 0.04 },
    ),
    macaneta(b, -0.445, 0.8),
    mirror(b, 0.47, 0.895, 'blk', { s: [0.07, 0.095, 0.15] }),
    b.both(s => {
      for (const [a, c] of [
        [1.72, 1.475],
        [0.775, 0.612],
        [0.588, -0.533],
        [-0.557, -0.745],
        [-1.445, -1.74],
      ])
        b.strip(
          'blk',
          'z',
          s,
          [
            [a, 0.545],
            [c, 0.545],
          ],
          0.034,
          0.01,
          { step: 0.1 },
        );
      b.strip(
        'blk',
        'z',
        s,
        [
          [0.77, 0.232],
          [-0.73, 0.232],
        ],
        0.04,
        5e-3,
        { step: 0.1 },
      );
    }),
    b.cut(
      'x',
      1,
      rpoly(
        sym([
          [0.01, 0.728, 1e-3],
          [0.695, 0.722, 0.02],
          [0.695, 0.54, 0.02],
          [0.01, 0.54, 1e-3],
        ]),
        0.02,
      ),
      'blk',
      { ...EXT, min: 1.4 },
    ),
    farolP(
      b,
      [
        [0.43, 0.553],
        [0.43, 0.712],
        [0.64, 0.71],
        [0.64, 0.553],
      ],
      [[0.535, 0.632, 0.07]],
      { min: 1.4, r: 0.022, aro: 'steel' },
    ));
  for (let i = 0; i < 8; i++)
    b.strip(
      'dk2',
      'x',
      1,
      [
        [-0.405, 0.558 + i * 0.0205],
        [0, 0.558 + i * 0.0205],
        [0.405, 0.558 + i * 0.0205],
      ],
      9e-3,
      0.012,
      { step: 0.1 },
    );
  return (
    gear(b, 'steel', [FXd(b, 0, 0.635, 1.74) + 8e-3, 0.635, 0], [1, 0, 0], 0.026, 6e-3),
    bumper(b, 'blk', 1, { x: 1.815, w: 0.775, r: 0.09, ret: 0.2, bow: 0.03, y: 0.432, prof: blade(0.12, 0.032) }),
    bumper(b, 'steel', 1, { x: 1.822, w: 0.778, r: 0.09, ret: 0.16, bow: 0.03, y: 0.452, prof: blade(0.026, 0.034) }),
    b.both(s => {
      b.box('amber', [1.845, 0.418, s * 0.52], [0.022, 0.038, 0.15], 6e-3);
    }),
    plate(b, 1.862, 0.425, 1),
    bumper(b, 'blk', -1, { x: 1.862, w: 0.775, r: 0.09, ret: 0.22, bow: 0.025, y: 0.445, prof: blade(0.12, 0.032) }),
    bumper(b, 'steel', -1, { x: 1.869, w: 0.778, r: 0.09, ret: 0.18, bow: 0.025, y: 0.465, prof: blade(0.026, 0.034) }),
    recX(b, -1, 0.455, 0.56, 0.672, 0.7, 'blk', { r: 0.014 }),
    recX(b, -1, 0.465, 0.57, 0.662, 0.69, 'red', { from: 'blk' }),
    recX(b, -1, 0.465, 0.64, 0.575, 0.69, 'amber', { from: 'red' }),
    recX(b, -1, 0.465, 0.57, 0.53, 0.628, 'white', { from: 'red' }),
    b.both(s => {
      (b.strip(
        'dk2',
        'x',
        -1,
        [
          [s * 0.465, 0.634],
          [s * 0.662, 0.634],
        ],
        6e-3,
        3e-3,
      ),
        b.strip(
          'dk2',
          'x',
          -1,
          [
            [s * 0.58, 0.572],
            [s * 0.58, 0.688],
          ],
          6e-3,
          3e-3,
        ));
    }),
    plate(b, RXd(b, 0, 0.635, xr) - 0.012, 0.64, -1),
    b.box('blk', [RXd(b, 0, 0.72, xr) - 8e-3, 0.722, 0], [0.03, 0.022, 0.34], 6e-3),
    escapeT(b, xr, 0.275, 0.36),
    wiper(b, 1, -0.08, 0.965, -0.5, 1),
    wiper(b, 1, 0.44, 0.965, 0.02, 0.995),
    b.geo('dk2', new THREE.CylinderGeometry(2e-3, 3e-3, 0.62, 6).rotateZ(0.35), [0.52, 1.16, -0.64]),
    interior(b, {
      dx: 0.5,
      dy: 0.865,
      dw: 0.6,
      sz: -0.32,
      sr: 0.185,
      st: 0.5,
      sy: 0.46,
      hb: 0.5,
      seats: [
        [-0.16, 0.32, 0.48],
        [-0.16, -0.32, 0.48],
        [-0.9, 0, 1.12],
      ],
      fx: 0.8,
      rx: -1.35,
      fy: 0.26,
    }),
    cabeca(b, -0.45, 1.06, 0.32),
    b.box('dark', [-1.42, 0.84, 0], [0.44, 0.02, 1.1], 5e-3),
    fin(b, 'f147', {
      R,
      wid: 0.15,
      FX,
      RX,
      tf: 0.676,
      tail: new V3(xr - 0.04, 0.275, 0.36),
      plate: 'ABC-1979',
      black: 1,
      forro: [-1.66, 0.85, 0.7],
    })
  );
}
function corcelao(dr, bel) {
  const b = new B(),
    R = 0.29,
    FX = 1.385,
    RX = -1.055,
    xr = bel ? -2.24 : dr ? -2.235 : -2.2,
    xf = 2.165,
    side = pf([
      [0, -0.06],
      [0.09, -0.032],
      [0.22, -0.012],
      [0.42, 0],
      [0.6, 0],
      [0.64, -0.012],
      [0.8, -0.016],
      [0.92, -0.024],
      [1, -0.036],
    ]),
    topF = [
      [0.8, 0.958],
      [0.9, 0.938],
      [1.4, 0.902],
      [1.85, 0.86],
      [xf, 0.82],
    ];
  (shell(b, {
    R,
    ax: [FX, RX],
    ar: 0.33,
    xf,
    xr,
    step: 0.11,
    er: [0.045, 0.045],
    zn: 0.8,
    top: bel
      ? [
          [xr, 0.79],
          [-2.225, 0.845],
          [-2.18, 0.9],
          [-2.1, 0.965],
          [-1.68, 1.262],
          [-1.6, 1.303],
          [-1.48, 1.326],
          [-1.1, 1.342],
          [-0.5, 1.35],
          [-0.1, 1.345],
          [0.08, 1.326],
          [0.17, 1.292],
          ...topF,
        ]
      : dr
        ? [
            [xr, 0.905],
            [-2.15, 0.925],
            [-1.8, 0.942],
            [-1.5, 0.955],
            [-1.4, 0.985],
            [-1.05, 1.272],
            [-0.97, 1.308],
            [-0.8, 1.328],
            [-0.4, 1.345],
            [-0.1, 1.345],
            [0.08, 1.326],
            [0.17, 1.292],
            ...topF,
          ]
        : [
            [xr, 0.88],
            [-2.12, 0.9],
            [-1.9, 0.915],
            [-1.76, 0.932],
            [-1.67, 0.962],
            [-0.88, 1.274],
            [-0.76, 1.304],
            [-0.5, 1.33],
            [-0.2, 1.345],
            [0, 1.338],
            [0.1, 1.318],
            [0.18, 1.284],
            ...topF,
          ],
    bow: [
      [xr, 0],
      ...(bel
        ? [
            [-2.1, -0.05],
            [-1.6, -0.05],
            [-1.2, 0],
          ]
        : [
            [-1.8, 0],
            [-1.45, -0.06],
            [-0.9, -0.07],
          ]),
      [-0.5, 0],
      [-0.1, 0],
      [0.18, 0.1],
      [0.8, 0.13],
      [1.3, 0.06],
      [xf, 0],
    ],
    belt: [
      [xr, bel ? 0.765 : 0.862],
      ...(bel ? [[-2.12, 0.87]] : []),
      [-1.7, 0.895],
      [-1, 0.905],
      [-0.3, 0.895],
      [0.6, 0.888],
      [1.1, 0.872],
      [1.7, 0.838],
      [xf, 0.79],
    ],
    hw: [
      [xr, 0.755],
      [-2.08, 0.795],
      [-1.7, 0.82],
      [-1, 0.832],
      [0.4, 0.832],
      [1.4, 0.828],
      [1.85, 0.808],
      [2.08, 0.785],
      [xf, 0.765],
    ],
    gw: [
      [xr, 0.67],
      [-1.8, 0.715],
      [-1, 0.745],
      [0.5, 0.745],
      [1, 0.735],
      [1.8, 0.7],
      [xf, 0.66],
    ],
    sill: [
      [xr, 0.35],
      [-1.6, 0.28],
      [-0.98, 0.215],
      [1.1, 0.21],
      [1.75, 0.27],
      [xf, 0.32],
    ],
    crown: [
      [xr, bel ? 0.02 : 0.014],
      [-1, 0.026],
      [0, 0.03],
      [0.8, 0.024],
      [xf, 0.016],
    ],
    rs: [
      [xr, 0.04],
      [0, 0.032],
      [xf, 0.042],
    ],
    rr: [
      [xr, 0.045],
      [-1, 0.06],
      [0.5, 0.06],
      [xf, 0.045],
    ],
    rc: [
      [xr, 0.05],
      [-1, 0.08],
      [0.3, 0.08],
      [xf, 0.055],
    ],
    tum: [
      [xr, 0.42],
      [-1, bel ? 0.38 : dr ? 0.36 : 0.42],
      [0, 0.38],
      [xf, 0.4],
    ],
    side: t => side(t),
    gc: 0.12,
    wf: [1.85, 0.035],
    lf: pf([
      [0.3, -0.03],
      [0.48, 0],
      [0.56, 0],
      [0.8, -0.04],
    ]),
    wr: [-1.9, 0.03],
    lr: pf([
      [0.3, -0.03],
      [0.48, 0],
      [0.8, -0.012],
      [0.9, -5e-3],
    ]),
  }),
    arch(b, FX, 0.335, { y: 0.3, ry: 0.328, y0: 0.25, lip: dr ? 0.024 : void 0 }),
    arch(b, RX, 0.335, { y: 0.3, ry: 0.305, y0: 0.25, lip: dr ? 0.024 : void 0 }));
  const wy = 0.93,
    O = { rub: 8e-3, trim: 0.012, r: 0.025 };
  if (
    (dr
      ? (windowS(
          b,
          [
            [0.61, wy, 0.03],
            [0.13, 1.235, 0.05],
            [0, 1.268, 0.08],
            [-0.42, 1.276, 0.02],
            [-0.42, wy, 0.02],
          ],
          O,
        ),
        windowS(
          b,
          bel
            ? [
                [-0.49, wy, 0.02],
                [-0.49, 1.277, 0.02],
                [-1.4, 1.262, 0.07],
                [-1.7, 1, 0.06],
                [-1.72, wy, 0.04],
              ]
            : [
                [-0.49, wy, 0.02],
                [-0.49, 1.274, 0.02],
                [-0.83, 1.262, 0.05],
                [-1.1, wy, 0.035],
              ],
          O,
        ),
        b.both(s => {
          (b.strip(
            'blk',
            'z',
            s,
            [
              [-0.455, wy],
              [-0.455, 1.274],
            ],
            0.05,
            3e-3,
          ),
            bel &&
              b.strip(
                'blk',
                'z',
                s,
                [
                  [-1.02, wy],
                  [-0.99, 1.27],
                ],
                0.012,
                6e-3,
              ));
        }))
      : (windowS(
          b,
          [
            [0.61, wy, 0.03],
            [0.13, 1.232, 0.05],
            [0, 1.265, 0.08],
            [-0.42, 1.272, 0.02],
            [-0.42, wy, 0.02],
          ],
          O,
        ),
        windowS(
          b,
          [
            [-0.505, wy, 0.02],
            [-0.505, 1.27, 0.02],
            [-0.7, 1.25, 0.08],
            [-1.17, 1.03, 0.06],
            [-1.24, wy, 0.04],
          ],
          O,
        )),
    b.both(s =>
      b.strip(
        'blk',
        'z',
        s,
        [
          [0.39, wy],
          [0.34, 1.08],
        ],
        0.014,
        5e-3,
      ),
    ),
    windowX(
      b,
      1,
      sym([
        [0.03, 1.29, 1e-3],
        [0.49, 1.27, 0.06],
        [0.61, 0.988, 0.05],
        [0.03, 0.972, 1e-3],
      ]),
      { rub: 0.01, trim: 0.014 },
    ),
    bel)
  )
    (windowX(
      b,
      -1,
      sym([
        [0.03, 1.288, 1e-3],
        [0.5, 1.272, 0.07],
        [0.625, 0.985, 0.07],
        [0.03, 0.972, 1e-3],
      ]),
      { rub: 0.012, trim: 0.016 },
    ),
      desemb(b, 0.99, 1.27, 0.58, 0.47));
  else if (dr)
    (windowX(
      b,
      -1,
      sym([
        [0.03, 1.245, 1e-3],
        [0.54, 1.226, 0.06],
        [0.6, 1, 0.05],
        [0.03, 0.99, 1e-3],
      ]),
      { rub: 0.01, trim: 0.014 },
    ),
      desemb(b, 1, 1.24, 0.56, 0.5));
  else {
    windowY(
      b,
      [
        [0.02, -0.885, 1e-3],
        [0.5, -0.87, 0.07],
        [0.6, -1.5, 0.08],
        [0.32, -1.578, 0.05],
        [0.02, -1.6, 1e-3],
      ],
      0.06,
      0.012,
      0.013,
    );
    for (let i = 1; i < 11; i++) {
      const x = lerp(-0.95, -1.52, i / 11);
      b.strip(
        'dk2',
        'y',
        1,
        [
          [x + 0.035, -0.48],
          [x, 0],
          [x + 0.035, 0.48],
        ],
        25e-4,
        0,
        { step: 0.12 },
      );
    }
  }
  b.both(s =>
    b.strip(
      'chrome',
      'z',
      s,
      dr
        ? [
            [0.65, 0.945],
            [0.115, 1.268],
            [-0.02, 1.296],
            [-0.5, 1.302],
            ...(bel
              ? [
                  [-1.4, 1.292],
                  [-1.52, 1.262],
                ]
              : [
                  [-0.8, 1.286],
                  [-0.93, 1.255],
                ]),
          ]
        : [
            [0.65, 0.945],
            [0.115, 1.266],
            [-0.02, 1.294],
            [-0.45, 1.298],
            [-0.7, 1.278],
          ],
      9e-3,
      8e-3,
      { step: 0.07 },
    ),
  );
  const saia = 0.275;
  (gapS(b, [
    [0.815, saia],
    [0.815, 0.8],
    [0.795, 0.895],
  ]),
    gapS(b, [
      [-0.462, 0.905],
      [-0.462, saia],
    ]),
    gapS(b, [
      [0.815, saia],
      [-0.462, saia],
    ]),
    b.strip(
      'gap',
      'y',
      1,
      openS([
        [0, 2.12],
        [0.56, 2.1],
        [0.645, 2.04],
        [0.68, 1.5],
        [0.685, 0.9],
      ]).map(p => [p[1], p[0]]),
      8e-3,
      0,
      { step: 0.05 },
    ),
    bel
      ? (b.strip(
          'gap',
          'x',
          -1,
          openS([
            [0, 0.58],
            [0.4, 0.58],
            [0.41, 0.83],
            [0.67, 0.88],
            [0.56, 1.31],
            [0, 1.322],
          ]),
          8e-3,
          0,
          { step: 0.04 },
        ),
        b.strip('gap', 'z', -1, circ(-1.5, 0.77, 0.062, 22), 6e-3, 0, { closed: !0, step: 0.03 }))
      : b.strip(
          'gap',
          'y',
          1,
          openS(
            dr
              ? [
                  [0, -1.52],
                  [0.6, -1.48],
                  [0.645, -1.55],
                  [0.63, -2.18],
                ]
              : [
                  [0, -1.7],
                  [0.32, -1.685],
                  [0.6, -1.64],
                  [0.645, -1.72],
                  [0.62, -2.15],
                ],
          ).map(p => [p[1], p[0]]),
          8e-3,
          0,
          { step: 0.05 },
        ),
    b.both(s =>
      b.strip(
        'paint2t',
        'y',
        1,
        [
          [2.05, s * 0.3],
          [1.4, s * 0.32],
          [1, s * 0.34],
        ],
        0.014,
        4e-3,
        { step: 0.08 },
      ),
    ),
    macaneta(b, -0.335, 0.815),
    dr ? mirror(b, 0.6, 0.905, 'blk', { s: [0.08, 0.1, 0.165] }) : mirror(b, 0.6, 0.905, 'blk', { s: [0.07, 0.09, 0.15] }),
    b.both(s => {
      const l = dr
        ? [
            [1.02, 0.828],
            [0.802, -0.449],
            [-0.475, -0.69],
          ]
        : [
            [2.02, 1.755],
            [1.02, 0.828],
            [0.802, -0.449],
            [-0.475, -0.69],
            [-1.42, -2.05],
          ];
      for (const [a, c] of l)
        (b.strip(
          'blk',
          'z',
          s,
          [
            [a, 0.56],
            [c, 0.56],
          ],
          dr ? 0.05 : 0.034,
          0.011,
          { step: 0.1 },
        ),
          b.strip(
            'chrome',
            'z',
            s,
            [
              [a, 0.56],
              [c, 0.56],
            ],
            0.01,
            0.015,
            { step: 0.1 },
          ));
      b.strip(
        'blk',
        'z',
        s,
        [
          [1.02, 0.24],
          [-0.69, 0.24],
        ],
        0.04,
        6e-3,
        { step: 0.1 },
      );
    }));
  const xg = FXd(b, 0, 0.66, xf);
  if (
    (b.cut(
      'x',
      1,
      rpoly(
        sym([
          [0.01, 0.752, 1e-3],
          [0.752, 0.744, 0.02],
          [0.752, 0.56, 0.02],
          [0.01, 0.56, 1e-3],
        ]),
        0.018,
      ),
      'blk',
      { ...EXT, min: 1.8 },
    ),
    dr)
  ) {
    if (
      (farolP(
        b,
        [
          [0.395, 0.572],
          [0.395, 0.732],
          [0.65, 0.73],
          [0.65, 0.572],
        ],
        [[0.525, 0.652, 0.066]],
        { min: 1.8, r: 0.012, aro: 'chrome' },
      ),
      bel)
    )
      for (let i = 0; i < 4; i++)
        b.strip(
          'paint2t',
          'x',
          1,
          [
            [-0.365, 0.59 + i * 0.045],
            [0, 0.59 + i * 0.045],
            [0.365, 0.59 + i * 0.045],
          ],
          0.024,
          0.02,
          { step: 0.08 },
        );
    else
      for (let i = -16; i <= 16; i++)
        b.strip(
          'steel',
          'x',
          1,
          [
            [i * 0.0218, 0.575],
            [i * 0.0218, 0.738],
          ],
          65e-4,
          0.014,
          { step: 0.08 },
        );
    (bel ||
      b.strip(
        'chrome',
        'x',
        1,
        rpoly(
          sym([
            [0.01, 0.752, 1e-3],
            [0.365, 0.749, 0.01],
            [0.365, 0.563, 0.01],
            [0.01, 0.563, 1e-3],
          ]),
          0.012,
        ),
        0.014,
        0.018,
        { closed: !0, step: 0.06 },
      ),
      b.box(bel ? 'paint2t' : 'chrome', [xg + 0.01, 0.768, 0], [0.03, 0.016, 0.76], 6e-3));
    {
      const c = bel ? 'amber' : 'lens2';
      (recX(b, 1, 0.658, 0.572, 0.84, 0.732, 'silver', { from: 'blk', deep: 2.04, r: 2e-3 }),
        recX(b, 1, 0.658, 0.572, 0.84, 0.732, 'silver', { deep: 2.04, r: 2e-3 }),
        recZ(b, 2.04, 0.574, 2.3, 0.732, 'silver', { deep: 0.7, r: 2e-3 }),
        b.both(s => {
          for (let i = 0; i < 6; i++) {
            const y = 0.59 + i * 0.026;
            (b.strip(
              'steel',
              'x',
              1,
              [
                [s * 0.662, y],
                [s * 0.762, y],
              ].sort((a, c2) => a[0] - c2[0]),
              0.01,
              3e-3,
              { step: 0.04 },
            ),
              b.strip(
                'steel',
                'z',
                s,
                [
                  [2.045, y],
                  [2.15, y],
                ],
                0.01,
                3e-3,
                { step: 0.05 },
              ));
          }
          b.strip(
            'dk2',
            'x',
            1,
            [
              [s * 0.655, 0.572],
              [s * 0.655, 0.732],
            ],
            7e-3,
            0.01,
          );
        }));
    }
  } else {
    farolP(
      b,
      [
        [0.44, 0.574],
        [0.44, 0.73],
        [0.7, 0.727],
        [0.7, 0.574],
      ],
      [[0.57, 0.652, 0.066]],
      { min: 1.8, r: 0.016, aro: 'steel' },
    );
    for (let i = 0; i < 6; i++)
      b.strip(
        i % 5 ? 'dk2' : 'steel',
        'x',
        1,
        [
          [-0.415, 0.582 + i * 0.03],
          [0, 0.582 + i * 0.03],
          [0.415, 0.582 + i * 0.03],
        ],
        0.012,
        0.014,
        { step: 0.1 },
      );
    recZ(b, 2.04, 0.59, 2.3, 0.715, 'amber', { deep: 0.7 });
  }
  if (dr) {
    const g = new THREE.SphereGeometry(1, 20, 12).scale(0.052, 0.026, 0.01);
    (b.geo('chrome', g, [xg + 0.02, 0.658, 0], [1, 0, 0]),
      b.geo('ovalF', new THREE.SphereGeometry(1, 20, 12).scale(0.045, 0.02, 0.011), [xg + 0.0215, 0.658, 0], [1, 0, 0]));
  } else gear(b, 'chrome', [xg + 0.014, 0.656, 0], [1, 0, 0], 0.028, 6e-3);
  const lam = blade(dr ? 0.105 : 0.128, dr ? 0.042 : 0.034),
    m = dr ? 'blk' : 'chrome';
  return (
    dr && (mats().ovalF ??= S('#1b3f8f', 0.25, 0.2)),
    bumper(b, m, 1, { x: 2.225, w: 0.838, r: 0.09, ret: 0.24, bow: 0.035, y: 0.452, prof: lam }),
    bumper(b, dr ? 'dk2' : 'blk', 1, {
      x: 2.232,
      w: 0.842,
      r: 0.09,
      ret: 0.24,
      bow: 0.035,
      y: 0.462,
      prof: blade(0.04, dr ? 0.03 : 0.036),
    }),
    bumper(b, m, -1, { x: -xr + 0.055, w: 0.832, r: 0.09, ret: 0.26, bow: 0.03, y: 0.462, prof: lam }),
    bumper(b, dr ? 'steel' : 'blk', -1, {
      x: -xr + 0.062,
      w: 0.836,
      r: 0.09,
      ret: 0.26,
      bow: 0.03,
      y: dr ? 0.5 : 0.472,
      prof: blade(dr ? 0.022 : 0.04, dr ? 0.05 : 0.036),
    }),
    dr || b.both(s => b.box('amber', [2.262, 0.425, s * 0.56], [0.016, 0.034, 0.15], 5e-3)),
    plate(b, 2.282, 0.435, 1),
    bel
      ? (recX(b, -1, 0.42, 0.59, 0.84, 0.8, 'blk', { r: 0.01, deep: -xr - 0.16 }),
        recZ(b, xr - 0.1, 0.59, xr + 0.115, 0.8, 'blk', { deep: 0.6, r: 6e-3 }),
        recX(b, -1, 0.432, 0.602, 0.84, 0.788, 'red', { from: 'blk', deep: -xr - 0.16, r: 2e-3 }),
        recZ(b, xr - 0.1, 0.602, xr + 0.105, 0.788, 'red', { from: 'blk', deep: 0.6, r: 2e-3 }),
        recX(b, -1, 0.6, 0.602, 0.84, 0.69, 'amber', { from: 'red', deep: -xr - 0.16, r: 2e-3 }),
        recZ(b, xr - 0.1, 0.602, xr + 0.105, 0.69, 'amber', { from: 'red', deep: 0.72, r: 2e-3 }),
        recX(b, -1, 0.432, 0.602, 0.59, 0.705, 'white', { from: 'red', r: 2e-3 }),
        b.both(s => {
          (b.strip(
            'dk2',
            'x',
            -1,
            [
              [s * 0.595, 0.602],
              [s * 0.595, 0.788],
            ],
            8e-3,
            4e-3,
          ),
            b.strip(
              'dk2',
              'x',
              -1,
              [
                [s * 0.432, 0.705],
                [s * 0.74, 0.698],
              ],
              5e-3,
              3e-3,
            ));
        }),
        wiper(b, -1, 0.05, 0.975, 0.4, 1.05),
        b.lathe(
          'chrome',
          [
            [0, 0.02],
            [0.014, 0.016],
            [0.018, 0],
          ],
          [RXd(b, 0, 0.845, xr) - 2e-3, 0.845, 0],
          [-1, 0, 1e-3],
          12,
        ))
      : dr
        ? (recX(b, -1, 0.4, 0.585, 0.76, 0.815, 'blk', { r: 0.014, deep: -xr - 0.06 }),
          recX(b, -1, 0.41, 0.595, 0.84, 0.805, 'red', { from: 'blk', r: 2e-3 }),
          recX(b, -1, 0.41, 0.595, 0.84, 0.805, 'red', { deep: -xr - 0.1, r: 2e-3 }),
          recZ(b, xr - 0.1, 0.595, xr + 0.1, 0.805, 'red', { deep: 0.6, r: 2e-3 }),
          recX(b, -1, 0.41, 0.74, 0.8, 0.805, 'amber', { from: 'red' }),
          recZ(b, xr - 0.1, 0.74, xr + 0.095, 0.805, 'amber', { from: 'red', deep: 0.66 }),
          recX(b, -1, 0.41, 0.595, 0.505, 0.735, 'white', { from: 'red' }),
          b.both(s => {
            for (const y of [0.648, 0.692, 0.738])
              b.strip(
                'chrome',
                'x',
                -1,
                [
                  [s * 0.412, y],
                  [s * 0.755, y],
                ],
                5e-3,
                4e-3,
                { step: 0.06 },
              );
          }),
          b.cut(
            'x',
            -1,
            rpoly(
              sym([
                [0.01, 0.805, 1e-3],
                [0.385, 0.805, 0.01],
                [0.385, 0.595, 0.01],
                [0.01, 0.595, 1e-3],
              ]),
              0.01,
            ),
            'blk',
            { ...EXR, nmin: 0.3 },
          ),
          b.strip(
            'chrome',
            'x',
            -1,
            rpoly(
              sym([
                [0.01, 0.808, 1e-3],
                [0.388, 0.808, 0.01],
                [0.388, 0.592, 0.01],
                [0.01, 0.592, 1e-3],
              ]),
              0.012,
            ),
            0.01,
            8e-3,
            { closed: !0, step: 0.06 },
          ))
        : (recX(b, -1, 0.455, 0.6, 0.745, 0.79, 'blk', { r: 0.016 }),
          recX(b, -1, 0.467, 0.612, 0.733, 0.778, 'red', { from: 'blk' }),
          recX(b, -1, 0.6, 0.612, 0.733, 0.778, 'amber', { from: 'red', r: 2e-3 }),
          recX(b, -1, 0.467, 0.612, 0.6, 0.665, 'white', { from: 'red', r: 2e-3 }),
          b.both(s => {
            b.strip(
              'chrome',
              'x',
              -1,
              rpoly(
                [
                  [s * 0.455, 0.6],
                  [s * 0.455, 0.79],
                  [s * 0.745, 0.79],
                  [s * 0.745, 0.6],
                ],
                0.016,
              ),
              0.01,
              9e-3,
              { closed: !0, step: 0.05 },
            );
            for (const y of [0.665, 0.72])
              b.strip(
                'dk2',
                'x',
                -1,
                [
                  [s * 0.468, y],
                  [s * 0.732, y],
                ],
                4e-3,
                3e-3,
              );
          }),
          b.box('blk', [RXd(b, 0, 0.775, xr) - 8e-3, 0.778, 0], [0.03, 0.022, 0.42], 6e-3)),
    plate(b, RXd(b, 0, bel ? 0.74 : 0.69, xr) - 0.014, bel ? 0.725 : 0.69, -1, 0),
    escapeT(b, xr, 0.285, 0.44),
    wiper(b, 1, -0.06, 0.985, -0.5, 1.02),
    wiper(b, 1, 0.5, 0.985, 0.06, 1.015),
    b.geo('chrome', new THREE.CylinderGeometry(2e-3, 3e-3, 0.64, 6).rotateZ(0.2), [1.02, 1.22, -0.7]),
    interior(b, {
      dx: 0.66,
      dy: 0.895,
      dw: 0.64,
      sz: -0.35,
      sr: 0.19,
      st: 0.5,
      sy: 0.47,
      hb: 0.5,
      seats: [
        [-0.06, 0.35, 0.52],
        [-0.06, -0.35, 0.52],
        [-0.8, 0, 1.18],
      ],
      fx: 0.95,
      rx: -1.3,
      fy: 0.27,
    }),
    cabeca(b, -0.35, 1.07, 0.35),
    b.box('dark', [bel ? -1.55 : dr ? -1.22 : -1.38, bel ? 0.8 : 0.895, 0], [bel ? 0.85 : dr ? 0.4 : 0.62, 0.02, 1.16], 5e-3),
    fin(b, bel ? 'belina' : dr ? 'delrey' : 'corcel', {
      R,
      wid: 0.17,
      FX,
      RX,
      tf: 0.722,
      tail: new V3(xr - 0.04, 0.285, 0.44),
      plate: bel ? 'ABC-1987' : dr ? 'ABC-1984' : 'ABC-1982',
      black: 1,
      forro: [bel ? -2.12 : dr ? -1.45 : -1.6, 0.93, 0.74],
    })
  );
}
function palio() {
  const b = new B(),
    R = 0.29,
    FX = 1.155,
    RX = -1.206,
    xr = -1.82,
    xf = 1.88,
    base = pf([
      [0, -0.05],
      [0.06, -0.02],
      [0.16, -6e-3],
      [0.3, 0],
      [0.52, 2e-3],
      [0.6, -6e-3],
      [0.8, -0.014],
      [0.92, -0.026],
      [1, -0.042],
    ]);
  (shell(b, {
    R,
    ax: [FX, RX],
    ar: 0.33,
    xf,
    xr,
    step: 0.08,
    er: [0.13, 0.16],
    zn: 0.72,
    top: [
      [xr, 0.76],
      [-1.795, 0.85],
      [-1.755, 0.935],
      [-1.695, 1.015],
      [-1.6, 1.108],
      [-1.48, 1.212],
      [-1.36, 1.3],
      [-1.25, 1.356],
      [-1.12, 1.39],
      [-0.9, 1.416],
      [-0.6, 1.434],
      [-0.3, 1.44],
      [-0.05, 1.432],
      [0.1, 1.408],
      [0.2, 1.368],
      [0.9, 1],
      [0.98, 0.972],
      [1.15, 0.938],
      [1.38, 0.884],
      [1.58, 0.815],
      [1.74, 0.735],
      [1.84, 0.655],
      [xf, 0.6],
    ],
    bow: [
      [xr, 0],
      [-1.74, -0.07],
      [-1.5, -0.12],
      [-1.2, -0.07],
      [-0.9, 0],
      [-0.3, 0],
      [0.05, 0.12],
      [0.9, 0.2],
      [1.3, 0.15],
      [1.6, 0.08],
      [xf, 0],
    ],
    belt: [
      [xr, 0.74],
      [-1.74, 0.87],
      [-1.6, 0.96],
      [-1.4, 0.965],
      [-1, 0.93],
      [-0.2, 0.912],
      [0.5, 0.893],
      [0.95, 0.865],
      [1.3, 0.815],
      [1.6, 0.735],
      [xf, 0.56],
    ],
    hw: [
      [xr, 0.56],
      [-1.76, 0.64],
      [-1.66, 0.705],
      [-1.5, 0.755],
      [-1.25, 0.79],
      [-0.9, 0.803],
      [0.6, 0.803],
      [1.15, 0.797],
      [1.42, 0.765],
      [1.62, 0.715],
      [1.78, 0.645],
      [xf, 0.57],
    ],
    gw: [
      [xr, 0.5],
      [-1.7, 0.59],
      [-1.5, 0.635],
      [-1, 0.705],
      [0.4, 0.725],
      [0.95, 0.705],
      [1.3, 0.67],
      [1.6, 0.6],
      [xf, 0.47],
    ],
    sill: [
      [xr, 0.245],
      [-1.7, 0.215],
      [-1.5, 0.2],
      [-1.05, 0.18],
      [1, 0.175],
      [1.5, 0.18],
      [xf, 0.21],
    ],
    crown: [
      [xr, 0.03],
      [-1.3, 0.04],
      [-0.6, 0.038],
      [0.2, 0.036],
      [0.9, 0.034],
      [xf, 0.034],
    ],
    rs: [
      [xr, 0.1],
      [-1.5, 0.08],
      [0, 0.05],
      [0.9, 0.055],
      [xf, 0.08],
    ],
    rr: [
      [xr, 0.1],
      [-1.5, 0.11],
      [-1, 0.09],
      [0.5, 0.07],
      [xf, 0.06],
    ],
    rc: [
      [xr, 0.09],
      [-1.5, 0.13],
      [-1, 0.11],
      [0.3, 0.09],
      [xf, 0.08],
    ],
    tum: [
      [xr, 0.36],
      [-1.3, 0.4],
      [0, 0.43],
      [xf, 0.43],
    ],
    side: (t, x) => {
      const y = 0.19 + 0.72 * t;
      let a = 0;
      for (const w of [FX, RX]) a = max(a, 1 - smooth(0.33, 0.48, hypot(x - w, y - 0.29)));
      return base(t) + 0.016 * a * smooth(0.2, 0.3, y);
    },
    gc: 0.18,
    wf: [1.45, 0.115, 2.2],
    lf: pf([
      [0.2, -0.045],
      [0.3, -6e-3],
      [0.42, 0],
      [0.5, -4e-3],
      [0.56, -0.03],
      [0.64, -0.055],
      [0.74, -0.095],
    ]),
    wr: [-1.45, 0.1, 2.2],
    lr: pf([
      [0.25, -0.06],
      [0.36, -6e-3],
      [0.48, 0],
      [0.545, 0],
      [0.575, -0.022],
      [0.75, -0.03],
      [0.95, -0.045],
    ]),
  }),
    arch(b, FX, 0.325, { y: 0.295, ry: 0.328, y0: 0.24, lip: 0.022 }),
    arch(b, RX, 0.325, { y: 0.295, ry: 0.322, y0: 0.25, lip: 0.022 }));
  const W = pf([
      [0.8, 0.88],
      [0.3, 0.902],
      [-0.4, 0.918],
      [-1, 0.93],
      [-1.3, 0.945],
    ]),
    rb = { rub: 0.012, r: 0.03 };
  (windowS(
    b,
    [
      [0.72, W(0.72), 0.03],
      [0.16, 1.262, 0.08],
      [0.02, 1.318, 0.1],
      [-0.375, 1.34, 0.02],
      [-0.375, W(-0.375), 0.02],
    ],
    rb,
  ),
    windowS(
      b,
      [
        [-0.485, W(-0.485), 0.02],
        [-0.485, 1.342, 0.02],
        [-0.88, 1.326, 0.1],
        [-1.09, 1.248, 0.12],
        [-1.215, 1.05, 0.1],
        [-1.215, W(-1.2), 0.07],
      ],
      rb,
    ),
    b.both(s =>
      b.strip(
        'blk',
        'z',
        s,
        [
          [-0.43, W(-0.43) + 4e-3],
          [-0.43, 1.338],
        ],
        0.1,
        4e-3,
      ),
    ),
    windowX(
      b,
      1,
      sym([
        [0.03, 1.372, 1e-3],
        [0.5, 1.342, 0.08],
        [0.665, 1.005, 0.07],
        [0.03, 0.992, 1e-3],
      ]),
      { rub: 0.018 },
    ),
    windowX(
      b,
      -1,
      sym([
        [0.03, 1.33, 1e-3],
        [0.4, 1.312, 0.12],
        [0.575, 1.06, 0.12],
        [0.4, 0.985, 0.1],
        [0.03, 0.965, 1e-3],
      ]),
      { rub: 0.03 },
    ),
    desemb(b, 0.995, 1.3, 0.5, 0.4),
    gapS(b, [
      [0.7, 0.285],
      [0.705, 0.7],
      [0.69, 0.87],
    ]),
    gapS(b, [
      [-0.43, W(-0.43) - 0.01],
      [-0.432, 0.7],
      [-0.415, 0.5],
      [-0.365, 0.32],
      [-0.34, 0.285],
    ]),
    gapS(b, [
      [0.7, 0.285],
      [-0.34, 0.285],
    ]),
    b.strip(
      'gap',
      'y',
      1,
      openS(
        crv([
          [0.48, 1.6],
          [0.555, 1.45],
          [0.635, 1.05],
          [0.66, 0.88],
        ]),
      ).map(p => [p[1], p[0]]),
      8e-3,
      0,
      { step: 0.05 },
    ));
  for (const s of [-1, 1])
    b.strip(
      'gap',
      'y',
      1,
      openS([
        [0.96, s * 0.43],
        [1.3, s * 0.4],
        [1.6, s * 0.33],
      ]),
      4e-3,
      0,
      { step: 0.06 },
    );
  b.strip(
    'gap',
    'x',
    -1,
    openS([
      [0, 0.6],
      [0.44, 0.602],
      [0.48, 0.65],
      [0.5, 0.8],
      [0.545, 0.935],
      [0.6, 1.06],
      [0.42, 1.345],
      [0, 1.366],
    ]),
    8e-3,
    0,
    { step: 0.04 },
  );
  {
    const c = circ(-1.385, 0.8, 0.066, 24);
    (b.strip('gap', 'z', -1, c, 6e-3, 0, { closed: !0, step: 0.03 }),
      b.strip('gap', 'z', -1, circ(-1.385, 0.8, 0.03, 16), 4e-3, 0, { closed: !0, step: 0.03 }));
  }
  (b.both(s => {
    const zz = q => b.at('z', s, q, 0.795).p[2];
    (b.strip(
      'dk2',
      'z',
      s,
      circ(-0.31, 0.795, 1, 18).map(([x, y]) => [-0.31 + (x + 0.31) * 0.07, 0.795 + (y - 0.795) * 0.026]),
      6e-3,
      1e-3,
      { closed: !0, step: 0.03 },
    ),
      b.box('paint2t', [-0.31, 0.8, zz(-0.31) + s * 0.012], [0.125, 0.026, 0.022], 0.01),
      b.lathe(
        'dk2',
        [
          [0, 6e-3],
          [0.01, 5e-3],
          [0.011, 0],
        ],
        [-0.375, 0.725, b.at('z', s, -0.375, 0.725).p[2]],
        [0, 0, s],
        10,
      ));
  }),
    mirror(b, 0.64, 0.905, 'paint2t', { s: [0.1, 0.115, 0.18] }),
    b.both(s => {
      for (const [a, c] of [
        [0.85, 0.708],
        [0.692, -0.405],
        [-0.44, -0.83],
      ])
        b.strip(
          'blk',
          'z',
          s,
          [
            [a, 0.505],
            [c, 0.505],
          ],
          0.036,
          0.012,
          { step: 0.1 },
        );
    }));
  const z = { ...EXT, min: 1.4 };
  (farolP(
    b,
    [
      [0.27, 0.652, 0.012],
      [0.33, 0.69, 0.04],
      [0.46, 0.716, 0.06],
      [0.655, 0.738, 0.035],
      [0.68, 0.668, 0.04],
      [0.61, 0.598, 0.04],
      [0.42, 0.592, 0.05],
      [0.3, 0.624, 0.03],
    ],
    [[0.45, 0.653, 0.046]],
    { min: 1.36 },
  ),
    b.both(s => {
      (b.cut(
        'x',
        1,
        rpoly(
          [
            [s * 0.555, 0.57],
            [s * 0.59, 0.76],
            [s * 0.78, 0.76],
            [s * 0.78, 0.57],
          ],
          0.01,
        ),
        'chrome',
        { ...z, min: 1.25, from: 'lamp2' },
      ),
        b.strip(
          'dk2',
          'x',
          1,
          [
            [s * 0.552, 0.6],
            [s * 0.588, 0.722],
          ],
          5e-3,
          2e-3,
          { step: 0.03 },
        ));
    }),
    b.cut(
      'x',
      1,
      rpoly(
        sym([
          [0.01, 0.668, 1e-3],
          [0.235, 0.66, 0.02],
          [0.225, 0.606, 0.02],
          [0.01, 0.6, 1e-3],
        ]),
        0.018,
      ),
      'blk',
      z,
    ),
    b.strip(
      'paint2t',
      'x',
      1,
      [
        [-0.215, 0.632],
        [0, 0.636],
        [0.215, 0.632],
      ],
      0.018,
      0.012,
      { step: 0.05 },
    ),
    gear(b, 'chrome', [FXd(b, 0, 0.7, 1.82) + 4e-3, 0.7, 0], [1, 0, 0], 0.024, 6e-3),
    b.strip(
      'gap',
      'x',
      1,
      openS([
        [0, 0.572],
        [0.3, 0.57],
        [0.56, 0.57],
        [0.7, 0.58],
      ]),
      7e-3,
      0,
      { step: 0.05 },
    ),
    b.cut(
      'x',
      1,
      rpoly(
        sym([
          [0.01, 0.372, 1e-3],
          [0.33, 0.372, 0.04],
          [0.3, 0.255, 0.04],
          [0.01, 0.25, 1e-3],
        ]),
        0.03,
      ),
      'blk',
      z,
    ));
  for (let i = 0; i < 2; i++)
    b.strip(
      'paint2t',
      'x',
      1,
      [
        [-0.3, 0.29 + i * 0.042],
        [0, 0.29 + i * 0.042],
        [0.3, 0.29 + i * 0.042],
      ],
      0.014,
      8e-3,
      { step: 0.08 },
    );
  (b.both(s =>
    b.cut(
      'x',
      1,
      rpoly(
        [
          [s * 0.39, 0.372],
          [s * 0.6, 0.366],
          [s * 0.585, 0.278],
          [s * 0.41, 0.268],
        ],
        0.03,
      ),
      'dk2',
      { ...z, min: 1.3 },
    ),
  ),
    b.strip(
      'blk',
      'x',
      1,
      [
        [-0.6, 0.505],
        [-0.3, 0.502],
        [0, 0.502],
        [0.3, 0.502],
        [0.6, 0.505],
      ],
      0.042,
      0.012,
      { step: 0.05 },
    ),
    b.both(s =>
      b.strip(
        'blk',
        'z',
        s,
        [
          [1.5, 0.505],
          [1.72, 0.505],
        ],
        0.042,
        0.012,
        { step: 0.05 },
      ),
    ),
    plate(b, FXd(b, 0, 0.43, xf) + 0.024, 0.43, 1));
  const zr = { ...EXR, min: 1.2 };
  (b.both(s => {
    (b.cut(
      'x',
      -1,
      rpoly(
        [
          [s * 0.518, 0.68, 0.04],
          [s * 0.514, 0.8, 0.06],
          [s * 0.545, 0.93, 0.08],
          [s * 0.6, 1.045, 0.012],
          [s * 0.655, 1.035, 0.02],
          [s * 0.735, 0.93, 0.05],
          [s * 0.742, 0.8, 0.05],
          [s * 0.705, 0.67, 0.05],
          [s * 0.64, 0.622, 0.05],
          [s * 0.56, 0.625, 0.04],
        ],
        0.035,
      ),
      'red',
      { ...EXR, deep: 1.46, nmin: 0.03 },
    ),
      b.cut(
        'x',
        -1,
        [
          [s * 0.4, 0.82],
          [s * 0.4, 0.905],
          [s * 0.9, 0.905],
          [s * 0.9, 0.82],
        ],
        'amber',
        { ...EXR, from: 'red', deep: 1.4, nmin: 0.02 },
      ),
      b.cut(
        'x',
        -1,
        circ(s * 0.572, 0.86, 0.034, 18).map(q => q),
        'white',
        { ...zr, from: 'amber' },
      ));
  }),
    b.strip(
      'gap',
      'x',
      -1,
      openS([
        [0, 0.582],
        [0.4, 0.582],
        [0.66, 0.59],
      ]),
      7e-3,
      0,
      { step: 0.05 },
    ),
    b.strip(
      'blk',
      'x',
      -1,
      [
        [-0.58, 0.52],
        [-0.3, 0.518],
        [0.3, 0.518],
        [0.58, 0.52],
      ],
      0.042,
      0.012,
      { step: 0.05 },
    ),
    b.both(s =>
      b.strip(
        'blk',
        'z',
        s,
        [
          [-1.555, 0.52],
          [-1.7, 0.52],
        ],
        0.042,
        0.012,
        { step: 0.05 },
      ),
    ),
    b.strip(
      'blk',
      'x',
      -1,
      [
        [-0.54, 0.268],
        [0, 0.262],
        [0.54, 0.268],
      ],
      0.034,
      0.01,
      { step: 0.06 },
    ),
    b.box('paint2t', [RXd(b, 0, 0.7, xr) - 8e-3, 0.7, 0], [0.03, 0.03, 0.34], 0.01),
    plate(b, RXd(b, 0, 0.41, xr) - 0.02, 0.415, -1),
    escapeT(b, xr + 0.13, 0.205, 0.36),
    wiper(b, 1, 0.04, 1.012, -0.5, 1.055),
    wiper(b, 1, 0.55, 1.016, 0.06, 1.045),
    wiper(b, -1, 0, 0.992, 0.32, 1.03));
  {
    const y = b.at('y', 1, 0.1, 0).p[1];
    (b.lathe(
      'blk',
      [
        [0, 0.02],
        [0.012, 0.016],
        [0.018, 0],
      ],
      [0.1, y - 2e-3, 0],
      [0, 1, 0],
      12,
    ),
      b.geo('blk', new THREE.CylinderGeometry(18e-4, 3e-3, 0.4, 6).rotateZ(0.86), [0.1 - 0.15, y + 0.14, 0]));
  }
  return (
    interior(b, {
      dx: 0.62,
      dy: 0.89,
      dw: 0.62,
      sz: -0.34,
      sr: 0.185,
      st: 0.42,
      sy: 0.49,
      hb: 0.55,
      seats: [
        [-0.1, 0.34, 0.5],
        [-0.1, -0.34, 0.5],
        [-0.82, 0, 1.12],
      ],
      fx: 0.9,
      rx: -1.3,
      fy: 0.25,
    }),
    cabeca(b, -0.4, 1.15, 0.34),
    cabeca(b, -1.09, 1.1, 0.32),
    b.box('dark', [-1.3, 0.9, 0], [0.36, 0.02, 1.02], 5e-3),
    fin(b, 'palio', {
      R,
      wid: 0.172,
      FX,
      RX,
      tf: 0.69,
      tail: new V3(xr + 0.08, 0.205, 0.36),
      plate: 'ABC-1997',
      forro: [-1.62, 0.95, 0.85],
    })
  );
}
function marea() {
  const b = new B(),
    R = 0.305,
    FX = 1.345,
    RX = -1.195,
    xr = -2.165,
    xf = 2.205,
    base = pf([
      [0, -0.055],
      [0.06, -0.022],
      [0.16, -6e-3],
      [0.3, 0],
      [0.52, 2e-3],
      [0.62, -6e-3],
      [0.8, -0.012],
      [0.92, -0.024],
      [1, -0.04],
    ]);
  (shell(b, {
    R,
    ax: [FX, RX],
    ar: 0.345,
    xf,
    xr,
    step: 0.11,
    er: [0.11, 0.09],
    zn: 0.8,
    top: [
      [xr, 0.965],
      [-2.1, 1],
      [-1.85, 1.02],
      [-1.7, 1.034],
      [-1.6, 1.066],
      [-1.12, 1.316],
      [-1.02, 1.352],
      [-0.8, 1.388],
      [-0.5, 1.412],
      [-0.2, 1.418],
      [0.02, 1.402],
      [0.16, 1.362],
      [0.24, 1.322],
      [0.95, 0.985],
      [1.04, 0.958],
      [1.3, 0.925],
      [1.6, 0.872],
      [1.88, 0.8],
      [2.08, 0.728],
      [xf, 0.665],
    ],
    bow: [
      [xr, 0],
      [-1.95, -0.02],
      [-1.6, -0.12],
      [-1.1, -0.12],
      [-0.7, 0],
      [-0.1, 0],
      [0.18, 0.15],
      [0.95, 0.22],
      [1.4, 0.16],
      [1.8, 0.09],
      [xf, 0],
    ],
    belt: [
      [xr, 0.93],
      [-1.8, 0.972],
      [-1.1, 0.968],
      [-0.3, 0.945],
      [0.5, 0.918],
      [1, 0.888],
      [1.4, 0.845],
      [1.75, 0.78],
      [2, 0.705],
      [xf, 0.62],
    ],
    hw: [
      [xr, 0.715],
      [-2.05, 0.775],
      [-1.85, 0.825],
      [-1.5, 0.855],
      [-0.8, 0.868],
      [0.6, 0.868],
      [1.3, 0.86],
      [1.65, 0.835],
      [1.88, 0.795],
      [2.05, 0.735],
      [xf, 0.655],
    ],
    gw: [
      [xr, 0.635],
      [-1.95, 0.69],
      [-1.5, 0.75],
      [-0.7, 0.785],
      [0.5, 0.785],
      [1.05, 0.77],
      [1.5, 0.735],
      [1.85, 0.67],
      [xf, 0.55],
    ],
    sill: [
      [xr, 0.29],
      [-1.7, 0.235],
      [-1.05, 0.185],
      [1.1, 0.18],
      [1.75, 0.195],
      [xf, 0.215],
    ],
    crown: [
      [xr, 0.022],
      [-1, 0.032],
      [0, 0.036],
      [0.9, 0.03],
      [xf, 0.03],
    ],
    rs: [
      [xr, 0.06],
      [0, 0.042],
      [1, 0.05],
      [xf, 0.07],
    ],
    rr: [
      [xr, 0.06],
      [-1, 0.08],
      [0.5, 0.075],
      [xf, 0.05],
    ],
    rc: [
      [xr, 0.06],
      [-1, 0.1],
      [0.3, 0.1],
      [xf, 0.08],
    ],
    tum: [
      [xr, 0.48],
      [-1.2, 0.46],
      [0, 0.43],
      [xf, 0.43],
    ],
    side: t => base(t),
    gc: 0.18,
    wf: [1.75, 0.125, 2.2],
    lf: pf([
      [0.2, -0.05],
      [0.31, -8e-3],
      [0.43, 0],
      [0.52, -0.01],
      [0.6, -0.045],
      [0.68, -0.085],
      [0.74, -0.11],
    ]),
    wr: [-1.8, 0.085, 2.3],
    lr: pf([
      [0.25, -0.05],
      [0.4, 0],
      [0.56, 0],
      [0.66, -0.022],
      [0.85, -0.022],
      [0.97, 0],
    ]),
  }),
    arch(b, FX, 0.345, { y: 0.312, ry: 0.342, y0: 0.24, lip: 0.022 }),
    arch(b, RX, 0.345, { y: 0.312, ry: 0.335, y0: 0.24, lip: 0.022 }));
  const W = pf([
      [0.9, 0.932],
      [0.4, 0.952],
      [-0.3, 0.974],
      [-1, 0.994],
      [-1.6, 1.006],
    ]),
    rb = { rub: 0.012, r: 0.03 };
  (windowS(
    b,
    [
      [0.8, W(0.8), 0.03],
      [0.19, 1.268, 0.07],
      [0.02, 1.322, 0.08],
      [-0.235, 1.336, 0.02],
      [-0.235, W(-0.235), 0.02],
    ],
    rb,
  ),
    windowS(
      b,
      [
        [-0.315, W(-0.315), 0.02],
        [-0.315, 1.337, 0.02],
        [-0.72, 1.322, 0.08],
        [-0.93, 1.262, 0.04],
        [-1.005, W(-1), 0.03],
      ],
      rb,
    ),
    windowS(
      b,
      [
        [-1.065, W(-1.06), 0.012],
        [-0.99, 1.235, 0.02],
        [-1.08, 1.195, 0.03],
        [-1.3, W(-1.3) + 0.01, 0.03],
      ],
      { rub: 8e-3, r: 0.02 },
    ),
    b.both(s => {
      (b.strip(
        'blk',
        'z',
        s,
        [
          [0.58, W(0.58)],
          [0.51, 1.085],
        ],
        0.018,
        5e-3,
      ),
        b.strip(
          'chrome',
          'z',
          s,
          [
            [0.86, W(0.86) - 0.012],
            [0.2, W(0.2) - 0.012],
            [-0.5, W(-0.5) - 0.012],
            [-1.28, W(-1.28) - 0.012],
          ],
          9e-3,
          7e-3,
          { step: 0.08 },
        ));
    }),
    windowX(
      b,
      1,
      sym([
        [0.03, 1.34, 1e-3],
        [0.535, 1.31, 0.08],
        [0.715, 1, 0.07],
        [0.03, 0.985, 1e-3],
      ]),
      { rub: 0.016 },
    ),
    windowY(
      b,
      [
        [0.02, -1.08, 1e-3],
        [0.52, -1.055, 0.09],
        [0.65, -1.485, 0.09],
        [0.35, -1.6, 0.05],
        [0.02, -1.635, 1e-3],
      ],
      0.06,
      0.016,
    ));
  for (let i = 1; i < 10; i++) {
    const x = lerp(-1.12, -1.58, i / 10);
    b.strip(
      'dk2',
      'y',
      1,
      [
        [x + 0.03, -0.48],
        [x, -0.2],
        [x, 0.2],
        [x + 0.03, 0.48],
      ],
      25e-4,
      0,
      { step: 0.12 },
    );
  }
  (gapS(b, [
    [0.875, 0.265],
    [0.88, 0.72],
    [0.835, 0.915],
  ]),
    gapS(b, [
      [-0.275, W(-0.275) - 0.012],
      [-0.275, 0.265],
    ]),
    gapS(b, [
      [0.875, 0.265],
      [-0.84, 0.265],
    ]),
    gapS(b, [
      [-1.055, W(-1.05) - 0.012],
      [-1.02, 0.84],
      [-0.92, 0.66],
      [-0.855, 0.48],
      [-0.84, 0.265],
    ]),
    b.strip(
      'gap',
      'y',
      1,
      openS(
        crv([
          [0, 2.055],
          [0.34, 2.03],
          [0.53, 1.945],
          [0.64, 1.7],
          [0.7, 1.2],
          [0.72, 0.94],
        ]),
      ).map(p => [p[1], p[0]]),
      8e-3,
      0,
      { step: 0.05 },
    ),
    b.strip(
      'gap',
      'y',
      1,
      openS([
        [0, -1.71],
        [0.33, -1.68],
        [0.58, -1.6],
        [0.625, -1.67],
        [0.6, -2.08],
      ]).map(p => [p[1], p[0]]),
      8e-3,
      0,
      { step: 0.05 },
    ),
    b.both(s => {
      for (const x of [-0.165, -0.715]) {
        const h = b.at('z', s, x, 0.855);
        h && b.box('paint2t', [x, 0.855, h.p[2] + s * 0.01], [0.17, 0.03, 0.026], 0.012);
      }
    }),
    mirror(b, 0.72, 0.925, 'paint2t', { s: [0.1, 0.11, 0.18] }),
    b.both(s => {
      for (const [a, c] of [
        [0.905, 0.89],
        [0.862, -0.262],
        [-0.288, -0.825],
      ])
        (b.strip(
          'paint2t',
          'z',
          s,
          [
            [a, 0.5],
            [c, 0.5],
          ],
          0.058,
          0.012,
          { step: 0.1 },
        ),
          b.strip(
            'chrome',
            'z',
            s,
            [
              [a, 0.522],
              [c, 0.522],
            ],
            7e-3,
            0.014,
            { step: 0.1 },
          ));
    }));
  const z = { ...EXT, min: 1.72 };
  (farolP(
    b,
    [
      [0.27, 0.602, 0.02],
      [0.272, 0.664, 0.02],
      [0.5, 0.704, 0.04],
      [0.69, 0.728, 0.03],
      [0.722, 0.69, 0.03],
      [0.66, 0.612, 0.03],
    ],
    [
      [0.36, 0.638, 0.032],
      [0.47, 0.65, 0.036],
      [0.575, 0.664, 0.036],
    ],
    { min: 1.66 },
  ),
    b.both(s =>
      b.cut(
        'x',
        1,
        rpoly(
          [
            [s * 0.628, 0.58],
            [s * 0.66, 0.76],
            [s * 0.85, 0.76],
            [s * 0.85, 0.58],
          ],
          0.01,
        ),
        'amber',
        { ...z, min: 1.5, from: 'lamp2' },
      ),
    ),
    b.cut(
      'x',
      1,
      rpoly(
        sym([
          [0.01, 0.672, 1e-3],
          [0.242, 0.662, 0.02],
          [0.228, 0.6, 0.02],
          [0.01, 0.596, 1e-3],
        ]),
        0.016,
      ),
      'blk',
      z,
    ),
    b.strip(
      'chrome',
      'x',
      1,
      [
        [-0.225, 0.634],
        [0, 0.636],
        [0.225, 0.634],
      ],
      0.014,
      0.01,
      { step: 0.05 },
    ),
    gear(b, 'chrome', [FXd(b, 0, 0.635, 2.19) + 0.01, 0.636, 0], [1, 0, 0], 0.028, 6e-3),
    b.strip(
      'gap',
      'x',
      1,
      openS([
        [0, 0.566],
        [0.34, 0.568],
        [0.62, 0.58],
        [0.78, 0.59],
      ]),
      7e-3,
      0,
      { step: 0.05 },
    ),
    b.cut(
      'x',
      1,
      rpoly(
        sym([
          [0.01, 0.4, 1e-3],
          [0.4, 0.4, 0.03],
          [0.36, 0.28, 0.03],
          [0.01, 0.276, 1e-3],
        ]),
        0.03,
      ),
      'blk',
      z,
    ));
  for (let i = 0; i < 3; i++)
    b.strip(
      'dk2',
      'x',
      1,
      [
        [-0.35, 0.308 + i * 0.032],
        [0, 0.308 + i * 0.032],
        [0.35, 0.308 + i * 0.032],
      ],
      0.01,
      6e-3,
      { step: 0.08 },
    );
  (b.both(s => {
    const F = rpoly(
      [
        [s * 0.47, 0.29],
        [s * 0.47, 0.372],
        [s * 0.64, 0.372],
        [s * 0.615, 0.29],
      ],
      0.025,
    );
    (b.cut('x', 1, grow(F, 0.01), 'blk', z), b.cut('x', 1, F, 'lens2', { ...z, from: 'blk', push: 0.025 }));
  }),
    b.strip(
      'paint2t',
      'x',
      1,
      [
        [-0.68, 0.5],
        [-0.3, 0.498],
        [0, 0.498],
        [0.3, 0.498],
        [0.68, 0.5],
      ],
      0.05,
      0.012,
      { step: 0.05 },
    ),
    plate(b, FXd(b, 0, 0.43, xf) + 0.028, 0.445, 1));
  const zr = { ...EXR, min: 1.75 };
  return (
    b.both(s => {
      const P = rpoly(
        [
          [s * 0.345, 0.735],
          [s * 0.35, 0.842],
          [s * 0.6, 0.882],
          [s * 0.7, 0.888],
          [s * 0.9, 0.888],
          [s * 0.9, 0.755],
        ],
        0.025,
      );
      (b.cut('x', -1, P, 'red', { ...EXR, deep: 1.965 }),
        b.strip(
          'blk',
          'x',
          -1,
          [
            [s * 0.72, 0.748],
            [s * 0.345, 0.735],
            [s * 0.35, 0.842],
            [s * 0.6, 0.882],
            [s * 0.72, 0.888],
          ],
          8e-3,
          4e-3,
          { step: 0.04 },
        ),
        b.strip(
          'blk',
          'z',
          s,
          [
            [-2.19, 0.755],
            [-1.965, 0.755],
            [-1.965, 0.888],
            [-2.19, 0.888],
          ],
          8e-3,
          4e-3,
          { step: 0.03, deep: 0.68 },
        ),
        b.cut(
          'x',
          -1,
          [
            [s * 0.3, 0.8],
            [s * 0.3, 0.845],
            [s * 0.95, 0.915],
            [s * 0.95, 0.84],
          ],
          'amber',
          { ...zr, from: 'red' },
        ),
        b.cut(
          'x',
          -1,
          [
            [s * 0.3, 0.73],
            [s * 0.3, 0.8],
            [s * 0.46, 0.806],
            [s * 0.46, 0.73],
          ],
          'white',
          { ...zr, from: 'red' },
        ),
        b.cut(
          'z',
          s,
          rpoly(
            [
              [-2.4, 0.753],
              [-2.4, 0.888],
              [-1.965, 0.888],
              [-1.965, 0.755],
            ],
            2e-3,
          ),
          'red',
          { ...EXR, deep: 0.62 },
        ),
        b.cut(
          'z',
          s,
          [
            [-2.4, 0.826],
            [-2.4, 0.915],
            [-1.9, 0.915],
            [-1.9, 0.834],
          ],
          'amber',
          { ...EXR, from: 'red', deep: 0.6 },
        ));
    }),
    b.strip(
      'gap',
      'x',
      -1,
      openS([
        [0, 0.6],
        [0.45, 0.6],
        [0.64, 0.603],
      ]),
      7e-3,
      0,
      { step: 0.05 },
    ),
    b.both(s =>
      b.strip(
        'gap',
        'z',
        s,
        [
          [-2.19, 0.604],
          [-1.76, 0.61],
        ],
        7e-3,
        0,
        { step: 0.03, deep: 0.66 },
      ),
    ),
    b.strip(
      'paint2t',
      'x',
      -1,
      [
        [-0.7, 0.515],
        [-0.3, 0.513],
        [0.3, 0.513],
        [0.7, 0.515],
      ],
      0.05,
      0.012,
      { step: 0.05 },
    ),
    b.box('chrome', [RXd(b, 0, 0.862, xr) - 0.01, 0.866, 0], [0.03, 0.022, 0.5], 8e-3),
    plate(b, RXd(b, 0, 0.77, xr) - 0.014, 0.772, -1),
    escapeT(b, xr, 0.245, 0.46),
    wiper(b, 1, -0.04, 1.005, -0.56, 1.04),
    wiper(b, 1, 0.54, 1.005, 0.04, 1.035),
    interior(b, {
      dx: 0.72,
      dy: 0.925,
      dw: 0.68,
      sz: -0.36,
      sr: 0.19,
      st: 0.42,
      sy: 0.49,
      hb: 0.56,
      seats: [
        [-0.04, 0.36, 0.52],
        [-0.04, -0.36, 0.52],
        [-0.84, 0, 1.22],
      ],
      fx: 1,
      rx: -1.35,
      fy: 0.25,
    }),
    cabeca(b, -0.34, 1.17, 0.36),
    b.box('dark', [-1.36, 0.965, 0], [0.5, 0.02, 1.14], 5e-3),
    fin(b, 'marea', { R, wid: 0.195, FX, RX, tf: 0.745, tail: new V3(xr - 0.04, 0.245, 0.46), plate: 'ABC-1999', forro: [-1.7, 1.02, 0.9] })
  );
}
function loft(b, m, R) {
  const n = R.length,
    k = R[0].length,
    N = R.map((r, i) =>
      r.map((p, j) => {
        const u = sub(R[min(n - 1, i + 1)][j], R[max(0, i - 1)][j]),
          v = sub(r[(j + 1) % k], r[(j + k - 1) % k]);
        return nrm(cr(v, u));
      }),
    );
  let c = [0, 1, 2].map(q => R[n >> 1].reduce((s2, p) => s2 + p[q], 0) / k),
    M = R[n >> 1],
    s = 0;
  if (
    (M.forEach((p, j) => {
      const d = sub(p, c),
        a = N[n >> 1][j];
      s += d[0] * a[0] + d[1] * a[1] + d[2] * a[2];
    }),
    s < 0)
  )
    for (const r of N) for (const a of r) for (let q = 0; q < 3; q++) a[q] *= -1;
  const F = (i, j) => ({ p: R[i][j % k], n: N[i][j % k] });
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < k; j++) b.quad(m, F(i, j), F(i + 1, j), F(i + 1, j + 1), F(i, j + 1));
  for (const [i, s2] of [
    [0, -1],
    [n - 1, 1],
  ])
    for (let j = 1; j < k - 1; j++) b.tri3(m, R[i][0], R[i][j], R[i][j + 1], [0, 0, s2 * Math.sign(R[n - 1][0][2] - R[0][0][2])]);
}
const S = (color, roughness, metalness, o) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...o });
let MATS;
function mats() {
  return (MATS ??= {
    chrome: S('#e8eaec', 0.1, 1),
    steel: S('#b9bcbf', 0.32, 0.85),
    alloy: S('#c9ccd0', 0.28, 0.8),
    silver: S('#f2f4f6', 0.16, 1, { side: 2 }),
    mir: S('#cfd6dc', 0.04, 1),
    white: S('#ece9de', 0.35, 0),
    blk: S('#17181a', 0.55, 0.05),
    rub: S('#0c0c0d', 0.45, 0, { side: 2 }),
    rubs: S('#0c0c0d', 0.6, 0),
    dk2: S('#101112', 0.6, 0.1),
    painel: S('#101112', 0.6, 0.1),
    dark: S('#0b0b0c', 0.95, 0, { side: 2 }),
    seat: S('#2b2623', 0.8, 0),
    gap: S('#050505', 0.9, 0, { polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: 2 }),
    tire: S('#161617', 0.86, 0),
    drum: S('#3a3a3b', 0.7, 0.5),
    glass: S('#1b2624', 0.03, 0.1, { transparent: !0, opacity: 0.42, depthWrite: !1, envMapIntensity: 1.6 }),
    lens: S('#dfe8ee', 0.1, 0, { transparent: !0, opacity: 0.35, depthWrite: !1 }),
  });
}
function toGeo(k) {
  const g = new THREE.BufferGeometry();
  return (
    g.setAttribute('position', new THREE.Float32BufferAttribute(k.p, 3)),
    g.setAttribute('normal', new THREE.Float32BufferAttribute(k.n, 3)),
    k.u && g.setAttribute('uv', new THREE.Float32BufferAttribute(k.u, 2)),
    mergeVertices(g, 1e-5)
  );
}
function pack(ch) {
  const a = ch.slice().sort((p, q) => q.h - p.h);
  let best = null;
  for (let W = 2; W < 9; W += 0.05) {
    let x = 0.025,
      y = 0.025,
      h = 0,
      X = 0,
      ok = 1;
    const at = [];
    for (const c of a) {
      if (c.w + 2 * 0.025 > W) {
        ok = 0;
        break;
      }
      (x + c.w + 0.025 > W && ((x = 0.025), (y += h + 0.025), (h = 0)),
        at.push([c, x, y]),
        (x += c.w + 0.025),
        (X = max(X, x)),
        (h = max(h, c.h)));
    }
    if (!ok) continue;
    const H = y + h + 0.025,
      s = max(W, H);
    (!best || s < best.s) && (best = { s, at });
  }
  for (const [c, x, y] of best.at) ((c.x = x), (c.y = y));
  return best.s;
}
const TW = id => (id === 'opala' || id === 'caravan' ? 'opala' : id === 'omega' || id === 'suprema' ? 'omega' : id);
function fin(b, id, o) {
  let G = new THREE.Group(),
    M = { ...mats() },
    U = G.userData,
    info = CAR_INFO[id];
  ((M.lamp = S('#e9f0f4', 0.06, 0, { transparent: !0, opacity: 0.38, depthWrite: !1, emissive: '#fff1cf', emissiveIntensity: 0 })),
    (M.lamp2 = S('#dce6ec', 0.06, 0.1, { transparent: !0, opacity: 0.34, depthWrite: !1, emissive: '#fff1cf', emissiveIntensity: 0 })),
    (M.lens2 = S('#e9eef0', 0.1, 0.1, { transparent: !0, opacity: 0.4, depthWrite: !1 })),
    (M.red = S('#a30d0d', 0.14, 0, { emissive: '#ff1a0a', emissiveIntensity: 0.06 })),
    (M.amber = S(/omega|suprema/.test(id) ? '#a84a06' : '#c9650a', 0.16, 0, { emissive: '#ff7a00', emissiveIntensity: 0.05 })),
    (M.smoke = S('#4a1512', 0.12, 0, { emissive: '#ff5a10', emissiveIntensity: 0.02 })),
    b.normals(50));
  let side = pack(b.charts),
    body = { p: [], n: [], u: [] },
    blusa = [];
  for (let t of b.tri)
    if (t.mat === 'paint' || t.mat === 'blusa') {
      let uv = t.v.map(v => [(t.ch.x + v.uv[0]) / side, (t.ch.y + v.uv[1]) / side]);
      (t.v.forEach((v, i) => {
        (body.p.push(...v.p), body.n.push(...v.n), body.u.push(...uv[i]));
      }),
        t.mat === 'blusa' && blusa.push(uv));
    } else b.raw(t.mat, t.v);
  let bg = toGeo(body);
  bg.computeBoundingSphere();
  let mesh = new THREE.Mesh(bg, o.paint);
  ((mesh.castShadow = mesh.receiveShadow = !0), (mesh.name = 'lataria'), G.add(mesh), (U.body = mesh));
  let fo = { p: [], n: [] },
    [fa, fb, fy] = o.forro;
  for (let i = 0; i < body.p.length; i += 9)
    if (body.p[i + 1] > fy && body.p[i] > fa && body.p[i] < fb)
      for (let k = 0; k < 9; k++) (fo.p.push(body.p[i + k]), fo.n.push(body.n[i + k]));
  let inn = new THREE.Mesh(toGeo(fo), S('#0d0d0e', 0.95, 0, { side: THREE.BackSide }));
  ((inn.name = 'forro'), (inn.raycast = () => {}), G.add(inn));
  let paint2 = [];
  for (let k in b.bk) {
    if (!b.bk[k].p.length) continue;
    let m = new THREE.Mesh(toGeo(b.bk[k]), k === 'paint2t' ? null : M[k]);
    if (((m.name = k), k === 'paint2t' && paint2.push(m), !m.material && k !== 'paint2t')) throw Error('material ' + k);
    (/glass|lamp|lens/.test(k) ? (m.renderOrder = k === 'glass' ? 2 : 3) : (m.castShadow = !/gap/.test(k)), G.add(m));
  }
  if (typeof document < 'u') {
    let c = document.createElement('canvas');
    ((c.width = 512), (c.height = 320));
    let x = c.getContext('2d');
    ((x.fillStyle = o.black ? '#101010' : '#c9cbcc'),
      x.fillRect(0, 0, 512, 166),
      (x.strokeStyle = o.black ? '#d8d8d4' : '#2a2b2c'),
      (x.lineWidth = 6),
      x.strokeRect(7, 7, 498, 152),
      (x.fillStyle = o.black ? '#eeeeea' : '#131415'),
      (x.textAlign = 'center'),
      (x.textBaseline = 'middle'),
      (x.font = 'bold 26px "Arial Narrow",Arial,sans-serif'),
      x.fillText('SP - S\xC3O PAULO', 256, 30),
      (x.font = 'bold 104px "Arial Narrow","Helvetica Neue",Arial,sans-serif'),
      x.fillText(o.plate, 256, 102, 470));
    let tx = new THREE.CanvasTexture(c);
    ((tx.colorSpace = THREE.SRGBColorSpace), (tx.anisotropy = 4));
    let p = [],
      n = [],
      u = [];
    for (let d of b.dec) {
      let [v0, v1] = d.k === 'plate' ? [0.48124999999999996, 1] : [0.02, 0.46875],
        a = d.w / 2,
        h = d.h / 2,
        r = d.sg,
        q = (z, y, uu, vv) => {
          (p.push(d.x + r * 0.0025, d.y + y, d.z + z), n.push(r, 0, 0), u.push(uu, vv));
        },
        L = r * a,
        Q = -r * a;
      (q(L, -h, 0, v0), q(Q, -h, 1, v0), q(Q, h, 1, v1), q(L, -h, 0, v0), q(Q, h, 1, v1), q(L, h, 0, v1));
    }
    let m = new THREE.Mesh(toGeo({ p: p, n: n, u: u }), S('#ffffff', 0.35, 0.15, { map: tx, alphaTest: 0.4 }));
    ((m.name = 'placas'), G.add(m), (U.plate = m));
  }
  if (o.rodas) {
    U.wheels = [];
    for (let r of o.rodas) {
      let g = new THREE.Group(),
        i = new THREE.Group();
      (g.position.set(r.x, r.R, r.z), r.z < 0 && (i.rotation.y = PI));
      for (let [k, q] of r.geos) {
        let m = new THREE.Mesh(q, typeof k == 'string' ? M[k] : k);
        ((m.castShadow = k === 'tire'), (m.name = 'roda_' + k), i.add(m));
      }
      (g.add(i), (g.userData.R = r.R), G.add(g), U.wheels.push(g));
    }
  }
  let w = o.rodas ? { bk: {} } : wheelGeo(TW(id), o.R, o.wid),
    geos = Object.entries(w.bk).map(([k, v]) => [k, toGeo(v)]);
  if ((o.rodas || (U.wheels = []), !o.rodas))
    for (let [x, z] of [
      [o.FX, 1],
      [o.FX, -1],
      [o.RX, 1],
      [o.RX, -1],
    ]) {
      let g = new THREE.Group(),
        i = new THREE.Group();
      (g.position.set(x, o.R, z * o.tf), z < 0 && (i.rotation.y = PI));
      for (let [k, q] of geos) {
        let m = new THREE.Mesh(q, M[k]);
        ((m.castShadow = k === 'tire'), (m.name = 'roda_' + k), i.add(m));
      }
      (g.add(i), G.add(g), U.wheels.push(g));
    }
  return (
    Object.assign(U, {
      id: id,
      vol: b.vol,
      int: b.int,
      wheelR: o.R,
      length: info.L,
      width: info.W,
      height: info.H,
      engineAt: info.engineAt,
      tail: o.tail,
      lamps: [M.lamp, M.lamp2],
      tails: [M.red],
      sinais: [M.amber, M.smoke],
      glass: M.glass,
      uvMetros: side,
      paint2: paint2,
      blusaUV: blusa,
    }),
    (U.pintarBlusa = (ctx, W, H = W, cor = info.blusa) => {
      if (!blusa.length) return !1;
      ((ctx.fillStyle = ctx.strokeStyle = cor), (ctx.lineWidth = 1.5), ctx.beginPath());
      for (let t of blusa)
        (ctx.moveTo(t[0][0] * W, (1 - t[0][1]) * H),
          ctx.lineTo(t[1][0] * W, (1 - t[1][1]) * H),
          ctx.lineTo(t[2][0] * W, (1 - t[2][1]) * H),
          ctx.closePath());
      return (ctx.fill(), ctx.stroke(), !0);
    }),
    G
  );
}
function buildCar(id, opts = {}) {
  if ((CARS.jacare || Object.assign(CARS, VEIC1, VEIC2, VEIC3, VEIC4, VEIC5, VEIC6), !CARS[id]))
    throw new Error('carro desconhecido: ' + id);
  const g = CARS[id](),
    U = g.userData,
    info = CAR_INFO[id],
    cor = info.cores[0].c;
  let p = opts.paint;
  if (
    !p &&
    ((p = new THREE.MeshPhysicalMaterial({ color: cor, roughness: 0.38, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.05 })),
    U.blusaUV.length && typeof document < 'u')
  ) {
    const c = document.createElement('canvas');
    c.width = c.height = 1024;
    const x = c.getContext('2d');
    ((x.fillStyle = cor), x.fillRect(0, 0, 1024, 1024), U.pintarBlusa(x, 1024));
    const t = new THREE.CanvasTexture(c);
    ((t.colorSpace = THREE.SRGBColorSpace), (t.anisotropy = 4), p.color.set('#fff'), (p.map = t));
  }
  U.body.material = p;
  const q = new THREE.MeshPhysicalMaterial({
    color: p.map ? cor : p.color,
    roughness: 0.38,
    metalness: 0.05,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
  });
  U.paint2Mat = q;
  for (const m of U.paint2) m.material = q;
  return ((U.setCor = c => q.color.set(c)), g);
}

export { rbox, buildCar, CAR_INFO, mats, S, B, roundLamp, lerp, pf, plate2, rpoly, toGeo, grow, wheelSt, seats, windowX, wiper, windowS, handle, bumper, fin, arch, clamp, plate, smooth, crv, circ, openS, mz, latheZ, shell, windowY, blade, mirror, interior, wheelGeo, farolP, escapeT, loft };

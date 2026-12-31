import * as THREE from 'three';
import { criaMalha } from './gente.js';
import { k_WS, k_v0 } from './chao.js';
import { placa as placaE } from './placas.js';
import { sadia } from './pesados2.js';
import { planta, naPlanta, naRotula, matoS, lagoS, beiraL, chaoS, BATE_S, BATE_R, emS } from './planta.js';
import { fabrica, LOTE_F, BATE_F } from './coperdia.js';

/* Mapa novo: Concórdia no traçado de verdade e a região em volta.
   Ruas, construções e rios: © colaboradores do OpenStreetMap (ODbL), via Overture Maps.
   O centro está em tamanho real; os bairros encurtam aos poucos e o interior fica em 1 para 4,5. */
const HW = [5.2, 5, 4.6, 3.9, 3.6],
  T = 256, // lado do ladrilho
  hy = Math.hypot,
  lim = (v, a, b) => (v < a ? a : v > b ? b : v),
  sv = t => ((t = lim(t, 0, 1)), t * t * (3 - 2 * t)),
  sorte = s => () => {
    s = (s + 1831565813) | 0;
    let p = Math.imul(s ^ (s >>> 15), 1 | s);
    p = (p + Math.imul(p ^ (p >>> 7), 61 | p)) ^ p;
    return ((p ^ (p >>> 14)) >>> 0) / 4294967296;
  },
  LOTE = [-70, 16, -52, 48];

export function criaRegiao({ cena, tex, CH, LEVE }) {
  let D = null,
    H,
    P,
    vez = 0,
    ativo = 0,
    yv = 0; // altura do caminhao: em cima ou embaixo da ponte
  const G = new THREE.Group();
  G.visible = false;
  cena.add(G);
  const R = [], // ruas
    cel = new Map(), // trechos por celula
    pre = new Map(), // predios por celula
    lad = new Map(), // ladrilho -> {seg, pred}
    CE = 48;
  let gv = null; // grafo do GPS

  async function carrega() {
    if (D) return;
    const v = '?v=5',
      [a, b] = await Promise.all([fetch('regiao.json' + v).then(r => (r.ok ? r.json() : Promise.reject())), fetch('regiao.bin' + v).then(r => (r.ok ? r.arrayBuffer() : Promise.reject()))]);
    D = a;
    try {
      monta(a, new Int16Array(b));
      NIV = [0, 1].map(i => Math.min(...beiraL(i).map(q => chao(...q))) + 1);
      a.fab && paredes();
    } catch (e) {
      D = null;
      throw e;
    }
  }
  function monta(a, d) {
    H = new Float32Array(d.length);
    for (let j = 0, k = 0; j < a.nz; j++) for (let i = 0, s = 0; i < a.nx; i++, k++) H[k] = (s = (s + d[k]) << 16 >> 16) / 20;
    const n = a.p.length / 3;
    P = new Float32Array(a.p.length);
    for (let i = 0; i < n; i++) ((P[i * 3] = a.p[i * 3] / 10), (P[i * 3 + 1] = a.p[i * 3 + 1] / 10), (P[i * 3 + 2] = a.p[i * 3 + 2] / 100));
    const poe = (m, k, v) => (m.get(k) || m.set(k, []).get(k)).push(v),
      L = k => lad.get(k) || lad.set(k, { s: [], b: [], j: [] }).get(k),
      grau = new Map();
    for (const [k, nm, t, ids, br] of a.e) {
      const b = new Uint8Array(ids.length);
      for (const i of br) b[i] = 1;
      const c = new Float32Array(ids.length);
      for (let i = 1; i < ids.length; i++) c[i] = c[i - 1] + hy(P[ids[i] * 3] - P[ids[i - 1] * 3], P[ids[i] * 3 + 1] - P[ids[i - 1] * 3 + 1]);
      const r = { k, n: a.n[nm], t, ids, b, c, w: HW[k], i: R.length };
      R.push(r);
      for (const e of [0, ids.length - 1]) poe(grau, ids[e], r);
      for (let i = 0; i < ids.length - 1; i++) {
        const x = P[ids[i] * 3],
          z = P[ids[i] * 3 + 1],
          X = P[ids[i + 1] * 3],
          Z = P[ids[i + 1] * 3 + 1],
          s = { r, i, x, z, X, Z, p: b[i] && b[i + 1] ? 1 : 0 };
        for (let u = Math.floor(Math.min(x, X) / CE); u <= Math.floor(Math.max(x, X) / CE); u++) for (let v = Math.floor(Math.min(z, Z) / CE); v <= Math.floor(Math.max(z, Z) / CE); v++) poe(cel, u * 4096 + v, s);
        L(Math.floor((x + X) / 2 / T) + ',' + Math.floor((z + Z) / 2 / T)).s.push(s);
      }
    }
    for (const [i, rs] of grau) L(Math.floor(P[i * 3] / T) + ',' + Math.floor(P[i * 3 + 1] / T)).j.push([i, rs]);
    for (let i = 0; i < a.b.length; i += 8) {
      const [x, z, w, p, an, fl, ty, nm] = a.b.slice(i, i + 8),
        b = { x: x / 10, z: z / 10, w: w / 10, p: p / 10, a: an / 1e3, f: fl, t: ty, n: a.n[nm], i: i / 8 };
      b.c = Math.cos(b.a);
      b.s = Math.sin(b.a);
      b.r = hy(b.w, b.p) / 2;
      if (noF(b.x, b.z) < 2 || naPlanta(b.x, b.z) || naRotula(b.x, b.z)) continue;
      poe(pre, Math.floor(b.x / CE) * 4096 + Math.floor(b.z / CE), b);
      L(Math.floor(b.x / T) + ',' + Math.floor(b.z / T)).b.push(b);
    }
  }
  // terreno da fabrica: [distancia para fora do lote]
  const noF = (x, z) => {
      const f = D && D.fab;
      if (!f) return 99;
      const dx = x - f[0],
        dz = z - f[1];
      if (dx * dx + dz * dz > 19600) return 99;
      const a = dx * f[2] + dz * f[3],
        b = -dx * f[3] + dz * f[2];
      return hy(Math.max(LOTE_F[0] - a, 0, a - LOTE_F[1]), Math.max(LOTE_F[2] - b, 0, b - LOTE_F[3]));
    },
    emF = (x, z) => {
      const f = D.fab;
      return [f[0] + x * f[2] - z * f[3], f[1] + x * f[3] + z * f[2]];
    };
  function paredes() {
    const [ox, oz] = emS(0, 0),
      [ux, uz] = emS(1, 0);
    for (const [x, z, w, p, S] of [...BATE_F, ...[...BATE_S, ...BATE_R].map(k => [...k, 1])]) {
      const [X, Z] = S ? emS(x, z) : emF(x, z),
        b = { x: X, z: Z, w, p, c: S ? ux - ox : D.fab[2], s: S ? oz - uz : -D.fab[3], r: hy(w, p) / 2 };
      for (let i = Math.floor((X - b.r) / CE); i <= Math.floor((X + b.r) / CE); i++) for (let j = Math.floor((Z - b.r) / CE); j <= Math.floor((Z + b.r) / CE); j++) { const k = i * 4096 + j; (pre.get(k) || pre.set(k, []).get(k)).push(b); }
    }
  }
  const nat = (x, z) => {
    const a = lim((x - D.x0) / D.s, 0, D.nx - 1.001),
      b = lim((z - D.z0) / D.s, 0, D.nz - 1.001),
      i = a | 0,
      j = b | 0,
      u = a - i,
      v = b - j,
      k = j * D.nx + i;
    return (H[k] * (1 - u) + H[k + 1] * u) * (1 - v) + (H[k + D.nx] * (1 - u) + H[k + D.nx + 1] * u) * v;
  };
  // trecho mais perto e altura do chao ja cortado pela estrada
  const S = { u: 0, h: 0, b: null, d: 0, t: 0 };
  let selo = 0;
  function olha(x, z, ponte) {
    selo++;
    let W = 0,
      Hh = 0,
      mu = 1e9,
      md = 1e9;
    S.b = null;
    const a = Math.floor(x / CE),
      b = Math.floor(z / CE);
    for (let i = a - 1; i <= a + 1; i++)
      for (let j = b - 1; j <= b + 1; j++) {
        const l = cel.get(i * 4096 + j);
        if (l)
          for (const s of l) {
            if (s.v == selo) continue;
            s.v = selo;
            if (s.p && !ponte) continue;
            const ex = s.X - s.x,
              ez = s.Z - s.z,
              t = lim(((x - s.x) * ex + (z - s.z) * ez) / (ex * ex + ez * ez || 1), 0, 1),
              d = hy(x - s.x - ex * t, z - s.z - ez * t),
              u = Math.max(0, d - s.r.w);
            if (u > 46) continue;
            const h = P[s.r.ids[s.i] * 3 + 2] * (1 - t) + P[s.r.ids[s.i + 1] * 3 + 2] * t;
            if (s.p && (h > yv + 2.6 || d > s.r.w + 0.6)) continue;
            // quem esta mais no meio manda; ponta de trecho emendado quase nao conta
            const w = ((s.p ? 1e4 : 1) * ((t == 0 && s.i > 0) || (t == 1 && s.i < s.r.ids.length - 2) ? 1e-3 : 1)) / ((0.3 + u) ** 3 * (0.15 + Math.min(1, d / s.r.w)) ** 4);
            ((W += w), (Hh += w * h));
            (u < mu || (u == mu && d / s.r.w < md)) && ((mu = u), (md = d / s.r.w), (S.b = s), (S.d = d), (S.t = t));
          }
      }
    S.u = mu;
    S.h = W ? Hh / W : 0;
    return S;
  }
  const lote = (x, z) => hy(Math.max(LOTE[0] - x, 0, x - LOTE[1]), Math.max(LOTE[2] - z, 0, z - LOTE[3]));
  let NIV = null; // nivel dos lagos do parque
  function chao(x, z, ponte) {
    const q = olha(x, z, ponte);
    let n = nat(x, z);
    if (q.b) {
      const c = q.b.r.k > 0 && cidade(x, z) ? 2.4 : 1.6;
      n = q.u <= c ? q.h : q.h + (n - q.h) * sv((q.u - c) / Math.min(44, 11 + Math.abs(n - q.h) * 2.2));
    }
    const lg = NIV && lagoS(x, z);
    lg && (n = Math.min(n, NIV[lg - 1] - 1.6));
    const m = noF(x, z);
    if (m < 16) n += (D.fab[4] - n) * sv(1 - m / 16) * (q.b ? sv((q.u - 1) / 5) : 1);
    const l = lote(x, z);
    return l < 42 && x < 17 ? n * sv(l / 42) : n;
  }
  const cidade = (x, z) => hy(x - D.c[0], z - D.c[1]) < 1350,
    alt = (x, z) => (D ? chao(x, z, 1) : 0);

  // ---------- materiais
  let M = null;
  const cor = (h, k = 1) => {
    const c = new THREE.Color(h);
    return [c.r * k, c.g * k, c.b * k];
  };
  function materiais() {
    if (M) return;
    const R_ = sorte(5),
      rep = t => ((t.wrapS = t.wrapT = THREE.RepeatWrapping), (t.anisotropy = LEVE ? 2 : 8), t),
      asf = (f, base = '#4a4b4b') =>
        rep(
          tex(256, 512, (c, w, h) => {
            ((c.fillStyle = base), c.fillRect(0, 0, w, h));
            for (let i = 0; i < 6000; i++) ((c.fillStyle = `rgba(${R_() < 0.5 ? '20,20,20' : '150,150,145'},${R_() * 0.16})`), c.fillRect(R_() * w, R_() * h, 2, 2));
            for (const x of [0.27, 0.73]) ((c.fillStyle = 'rgba(20,20,20,.12)'), c.fillRect((x - 0.09) * w, 0, 0.18 * w, h));
            f(c, w, h);
          }),
        ),
      pn = k => ({ polygonOffset: true, polygonOffsetFactor: k, polygonOffsetUnits: k }),
      rua = (m, k = -2) => new THREE.MeshStandardMaterial({ map: m, roughness: 0.86, ...pn(k) }),
      jan = f => {
        const t = rep(
          tex(128, 128, (c, w, h) => {
            ((c.fillStyle = '#f4f2ec'), c.fillRect(0, 0, w, h));
            for (let i = 0; i < 160; i++) ((c.fillStyle = `rgba(70,60,50,${R_() * 0.05})`), c.fillRect(R_() * w, R_() * h, 6, 3));
            f(c, w, h);
          }),
        );
        return new THREE.MeshStandardMaterial({ map: t, vertexColors: true, roughness: 0.85 });
      },
      vid = (c, x, y, w, h) => {
        const g = c.createLinearGradient(0, y, 0, y + h);
        (g.addColorStop(0, '#26333b'), g.addColorStop(1, '#5d717d'), (c.fillStyle = '#d6d2c6'), c.fillRect(x - 3, y - 3, w + 6, h + 6), (c.fillStyle = g), c.fillRect(x, y, w, h));
        ((c.fillStyle = '#d6d2c6'), c.fillRect(x + w / 2 - 1.5, y, 3, h), (c.fillStyle = '#0000001c'), c.fillRect(x - 4, y + h + 4, w + 8, 5));
      };
    M = {
      rod: rua(
        asf((c, w, h) => {
          ((c.fillStyle = '#ece7d8'), c.fillRect(12, 0, 5, h), c.fillRect(w - 17, 0, 5, h), (c.fillStyle = '#e2b52a'), c.fillRect(w / 2 - 7, 0, 4, h), c.fillRect(w / 2 + 3, 40, 4, 230));
        }),
      ),
      av: rua(
        asf((c, w, h) => {
          ((c.fillStyle = '#e2b52a'), c.fillRect(w / 2 - 6, 0, 4, h), c.fillRect(w / 2 + 2, 0, 4, h), (c.fillStyle = '#0000001f'), c.fillRect(0, 0, 14, h), c.fillRect(w - 14, 0, 14, h));
        }),
      ),
      rs: rua(asf(() => {}, '#525252'), -1),
      cz: rua(
        rep(
          tex(256, 256, (c, w, h) => {
            ((c.fillStyle = '#4a4b4b'), c.fillRect(0, 0, w, h));
            for (let i = 0; i < 4200; i++) ((c.fillStyle = `rgba(${R_() < 0.5 ? '20,20,20' : '150,150,145'},${R_() * 0.16})`), c.fillRect(R_() * w, R_() * h, 2, 2));
          }),
        ),
        -3,
      ),
      ter: rua(
        rep(
          tex(256, 256, (c, w, h) => {
            ((c.fillStyle = '#94582f'), c.fillRect(0, 0, w, h));
            for (let i = 0; i < 900; i++) ((c.fillStyle = `rgba(${R_() < 0.5 ? '120,64,32' : '176,122,78'},${0.05 + R_() * 0.1})`), c.fillRect(R_() * w, R_() * h, 14, 22));
            for (const x of [0.27, 0.73]) ((c.fillStyle = 'rgba(190,140,98,.4)'), c.fillRect((x - 0.09) * w, 0, 0.18 * w, h));
            for (let i = 0; i < 2600; i++) ((c.fillStyle = `rgba(190,175,150,${R_() * 0.6})`), c.fillRect(R_() * w, R_() * h, 2, 2));
          }),
        ),
      ),
      chao: new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 1,
        map: rep(
          tex(256, 256, (c, w, h) => {
            ((c.fillStyle = '#d8d8d8'), c.fillRect(0, 0, w, h));
            for (let i = 0; i < 7000; i++) ((c.fillStyle = `rgba(${R_() < 0.5 ? '60,60,50' : '255,255,250'},${R_() * 0.28})`), c.fillRect(R_() * w, R_() * h, 2, 3));
          }),
        ),
      }),
      solo: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }),
      dois: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide }),
      casa: jan(c => vid(c, 40, 40, 48, 40)),
      apto: jan((c, w) => {
        (vid(c, 14, 30, 44, 60), vid(c, 74, 42, 38, 36));
        ((c.fillStyle = '#bdb8ab'), c.fillRect(0, 118, w, 10), (c.strokeStyle = '#3b4245'), (c.lineWidth = 2));
        for (let i = 0; i < 7; i++) (c.beginPath(), c.moveTo(12 + i * 8, 74), c.lineTo(12 + i * 8, 116), c.stroke());
      }),
      loja: jan((c, w, h) => {
        const g = c.createLinearGradient(0, 40, 0, 120);
        (g.addColorStop(0, '#22303a'), g.addColorStop(1, '#6b7f8a'), (c.fillStyle = g), c.fillRect(6, 46, w - 12, 76));
        ((c.fillStyle = '#e8dcae55'), c.fillRect(14, 60, 34, 58), (c.fillStyle = '#c9c7bd'), c.fillRect(62, 46, 4, 76), (c.fillStyle = '#00000038'), c.fillRect(0, 40, w, 7), (c.fillStyle = '#8b8a84'), c.fillRect(0, 122, w, 6));
      }),
      galp: jan((c, w, h) => {
        for (let x = 0; x < w; x++) ((c.fillStyle = `rgba(0,0,0,${0.07 + 0.07 * Math.cos((x / w) * 16 * Math.PI)})`), c.fillRect(x, 0, 1, h));
      }),
      telha: new THREE.MeshStandardMaterial({ map: k_v0('telha.webp', 1), vertexColors: true, roughness: 0.9 }),
      agua: new THREE.MeshStandardMaterial({ color: '#3d5a55', roughness: 0.12, metalness: 0.35 }),
      longe: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }),
    };
  }
  const buf = () => ({ v: [], n: [], u: [], c: [], ix: [] }),
    // quadrilatero a,b,c,d no sentido anti-horario visto de fora
    quad = (B, a, b, c, d, k, uv) => {
      const i = B.v.length / 3,
        x1 = b[0] - a[0],
        y1 = b[1] - a[1],
        z1 = b[2] - a[2],
        x2 = d[0] - a[0],
        y2 = d[1] - a[1],
        z2 = d[2] - a[2];
      let n0 = y1 * z2 - z1 * y2,
        n1 = z1 * x2 - x1 * z2,
        n2 = x1 * y2 - y1 * x2;
      const l = hy(n0, n1, n2) || 1;
      ((n0 /= l), (n1 /= l), (n2 /= l));
      B.v.push(...a, ...b, ...c, ...d);
      for (let q = 0; q < 4; q++) (B.n.push(n0, n1, n2), B.c.push(k[0], k[1], k[2]));
      uv ? B.u.push(0, 0, uv[0], 0, uv[0], uv[1], 0, uv[1]) : B.u.push(0, 0, 0, 0, 0, 0, 0, 0);
      B.ix.push(i, i + 1, i + 2, i, i + 2, i + 3);
    },
    malha = (B, m, sombra) => {
      if (!B.ix.length) return null;
      const g = new THREE.BufferGeometry(),
        f = (n, a, k) => g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(a), k));
      (f('position', B.v, 3), f('normal', B.n, 3), B.u.length && f('uv', B.u, 2), B.c.length && f('color', B.c, 3));
      g.setIndex(B.ix);
      const q = new THREE.Mesh(g, m);
      ((q.castShadow = !!sombra), (q.receiveShadow = true));
      return q;
    };

  // cor do terreno: pasto, lavoura, terra roxa, mato
  const CORES = [['#6f8a42', 5], ['#7f9448', 3], ['#5d7a34', 3], ['#9a8b4a', 2], ['#8a5a36', 1]].flatMap(([c, n]) => Array(n).fill(cor(c))),
    MATO = cor('#3f5a2c'),
    LOT_ = cor('#7c8f55'),
    CALC = cor('#a9a496'),
    GRM = cor('#6c9440'),
    PATIO = cor('#807d76'),
    tl = (x, z) => {
      const i = Math.floor((x + z * 0.35) / 78),
        j = Math.floor((z - x * 0.35) / 62),
        q = Math.imul(i * 73856093 ^ (j * 19349663), 2654435761) >>> 0;
      return q;
    },
    mato = (x, z) => Math.sin(x / 97 + 1.3) * Math.cos(z / 83 - 0.6) + 0.55 * Math.sin((x + z) / 41) > 0.62;
  function corChao(x, z, u, inc) {
    const S_ = chaoS(x, z);
    if (matoS(x, z)) return MATO;
    if (S_ >= 0) return S_ == 2 ? GRM : PATIO;
    if (D.sadia && hy(x - D.sadia[0], z - D.sadia[1]) < 270) return CALC;
    const c = hy(x - D.c[0], z - D.c[1]);
    if (lote(x, z) < 4 || noF(x, z) < 4) return CALC;
    if (c < 520 && u < 30) return CALC;
    if (c < 1500 && u < 60) return LOT_;
    if (inc > 0.42 || mato(x, z)) return MATO;
    return CORES[tl(x, z) % CORES.length];
  }

  // mesma mistura de cores da malha do terreno
  const cT = new Map();
  function corT(x, z, C) {
    const a = Math.floor(x / C),
      b = Math.floor(z / C),
      u = x / C - a,
      v = z / C - b,
      q = (i, j) => {
        const k = (i * 65536 + j) * 2 + (C > 8 ? 1 : 0);
        let c = cT.get(k);
        if (!c) {
          const X = i * C,
            Z = j * C;
          cT.size > 6000 && cT.clear();
          cT.set(k, (c = corChao(X, Z, 9, hy(nat(X - 4, Z) - nat(X + 4, Z), nat(X, Z - 4) - nat(X, Z + 4)) / 8)));
        }
        return c;
      },
      [p, r, s, t] = [q(a, b), q(a + 1, b), q(a, b + 1), q(a + 1, b + 1)];
    return [0, 1, 2].map(i => (p[i] * (1 - u) + r[i] * u) * (1 - v) + (s[i] * (1 - u) + t[i] * u) * v);
  }
  // ---------- predio
  const PAR = ['#e8e2d0', '#d9c7a4', '#cfd8d6', '#e3b98f', '#f0ece2', '#c9d3b8', '#d8a58c', '#bcc9d6', '#eadb9f', '#d5cdc4', '#f3efe6', '#c7b8a6'].map(c => cor(c)),
    TEL = ['#ffe2cf', '#f2cdb8', '#ffe9d8', '#dcbfae', '#cfd6d8'].map(c => cor(c)),
    TLG = ['#a8563a', '#94492f', '#b0674a', '#84503d', '#8d9294'].map(c => cor(c)),
    CONC = cor('#b9b5aa'),
    LAJE = cor('#8f8d87'),
    VERM = cor('#c8281f'),
    VERD = cor('#17703f');
  function altura(b) {
    return b.t == 2 ? 6.5 + (b.i % 4) + (b.w * b.p > 2500 ? 3 : 0) : b.t == 5 ? 11 : b.t == 0 ? 0.4 + b.f * 2.9 : 0.7 + b.f * 3.1;
  }
  function base(b) {
    if (b.y0 != null) return;
    let a = 1e9,
      m = -1e9;
    for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]]) {
      const x = b.x + (b.c * i * b.w) / 2 + (b.s * j * b.p) / 2,
        z = b.z - (b.s * i * b.w) / 2 + (b.c * j * b.p) / 2,
        h = chao(x, z);
      ((a = Math.min(a, h)), (m = Math.max(m, h)));
    }
    b.y1 = a - 0.8;
    b.y0 = m - Math.min(0.6, (m - a) * 0.3);
    // frente: lado virado para a rua mais perto
    const q = olha(b.x, b.z);
    b.fr = 0;
    b.dr = 99;
    if (q.b) {
      const s = q.b,
        px = s.x + (s.X - s.x) * q.t - b.x,
        pz = s.z + (s.Z - s.z) * q.t - b.z,
        u = px * b.c - pz * b.s,
        v = px * b.s + pz * b.c;
      b.fr = Math.abs(u) / b.w > Math.abs(v) / b.p ? (u > 0 ? 1 : 3) : v > 0 ? 0 : 2;
      b.dr = q.d;
    }
  }
  const cantos = b => {
    const f = (i, j) => [b.x + (b.c * i * b.w) / 2 + (b.s * j * b.p) / 2, b.z - (b.s * i * b.w) / 2 + (b.c * j * b.p) / 2];
    return [f(-1, 1), f(1, 1), f(1, -1), f(-1, -1)];
  };
  function predio(b, B, R0) {
    base(b);
    const q = cantos(b),
      h = altura(b),
      y0 = b.y0 + CH,
      k = b.t == 2 && (naSadia(b) || /Copérdia/.test(b.n)) ? cor('#eeefec') : b.t == 5 || b.t == 6 ? cor('#f3efe4') : b.t == 7 ? cor('#e9ece8') : b.t == 2 ? cor(['#e4e6e4', '#d9d6cc', '#c9d2d4', '#e6dfcc'][b.i % 4]) : PAR[(b.i * 7) % PAR.length],
      lados = [b.w, b.p, b.w, b.p],
      par = (T_, a, c, L, y, H, bx, by) => quad(T_, [a[0], y, a[1]], [c[0], y, c[1]], [c[0], y + H, c[1]], [a[0], y + H, a[1]], k, [bx, by]);
    for (let i = 0; i < 4; i++) {
      const a = q[i],
        c = q[(i + 1) % 4],
        L = lados[i];
      // alicerce que acompanha o morro
      quad(B.solo, [a[0], b.y1 + CH, a[1]], [c[0], b.y1 + CH, c[1]], [c[0], y0, c[1]], [a[0], y0, a[1]], CONC);
      if (b.t == 2) {
        par(B.galp, a, c, L, y0, h, Math.max(1, Math.round(L / 5)), 1);
        i == b.fr && porta(B, a, c, y0, L);
        // faixa vermelha da fabrica
        const cop = /Copérdia/.test(b.n);
        if (cop || naSadia(b)) {
          const o = 0.05,
            nx = -(c[1] - a[1]) / L,
            nz = (c[0] - a[0]) / L,
            f = (p, y) => [p[0] + nx * o, y, p[1] + nz * o];
          quad(B.solo, f(a, y0 + h - 1.7), f(c, y0 + h - 1.7), f(c, y0 + h - 0.5), f(a, y0 + h - 0.5), cop ? VERD : VERM);
        }
      } else if (b.t == 5) par(B.casa, a, c, L, y0, h, Math.max(1, Math.round(L / 5)), 1);
      else {
        const n = Math.max(1, b.f),
          fh = (h - (b.t ? 0.7 : 0.4)) / n,
          lj = b.t == 1 && (i == b.fr || (i % 2 != b.fr % 2 && b.dr < 40)) && b.dr < 42 ? 1 : 0,
          bx = Math.max(1, Math.round(L / (b.t ? 4.2 : 4)));
        lj && par(B.loja, a, c, L, y0, fh, Math.max(1, Math.round(L / 4.5)), 1);
        n > lj && par(n > 2 && b.t == 1 ? B.apto : B.casa, a, c, L, y0 + fh * lj, h - fh * lj, bx, n - lj);
      }
    }
    telhado(b, B, q, y0 + h);
  }
  function porta(B, a, c, y, L) {
    const n = Math.max(1, Math.min(5, Math.round(L / 14))),
      dx = (c[0] - a[0]) / L,
      dz = (c[1] - a[1]) / L;
    for (let i = 0; i < n; i++) {
      const m = (L * (i + 0.5)) / n,
        o = 0.06,
        p = s => [a[0] + dx * (m + s) - dz * o, a[1] + dz * (m + s) + dx * o],
        e = p(-2),
        f = p(2);
      quad(B.solo, [e[0], y, e[1]], [f[0], y, f[1]], [f[0], y + 4.4, f[1]], [e[0], y + 4.4, e[1]], cor('#4c565b'));
    }
  }
  function telhado(b, B, q, y) {
    const P3 = (p, h) => [p[0], h, p[1]],
      m = (a, c) => [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2];
    if (b.t == 0 || b.t == 5 || b.t == 2) {
      // duas aguas ao longo do lado comprido
      const e = 0.5,
        g = { ...b, w: b.w + e * 2, p: b.p + e * 2 },
        o = cantos(g),
        i = b.t == 2 ? 0.16 : b.t == 5 ? 0.75 : 0.42,
        hc = (b.p / 2) * i,
        mt = b.t == 2 ? B.galp : B.telha,
        k = b.t == 2 ? cor(['#b9beb9', '#cfd2cf', '#a9b1b0'][b.i % 3]) : TEL[(b.i * 5) % TEL.length],
        r = b.t == 0 && b.i % 3 ? Math.min(b.p, b.w) * 0.42 : 0, // quatro aguas
        c1 = [...m(o[0], o[3])],
        c2 = [...m(o[1], o[2])],
        L = g.w;
      ((c1[0] += (b.c * r)), (c1[1] -= b.s * r), (c2[0] -= b.c * r), (c2[1] += b.s * r));
      const yb = y - 0.05,
        yc = yb + hc + 0.2,
        uv = [L / 3, b.p / 6];
      (quad(mt, P3(o[0], yb), P3(o[1], yb), P3(c2, yc), P3(c1, yc), k, uv), quad(mt, P3(o[2], yb), P3(o[3], yb), P3(c1, yc), P3(c2, yc), k, uv));
      const K = r ? k : PAR[(b.i * 7) % PAR.length],
        E = r ? mt : B.solo,
        z = r ? o : q;
      (quad(E, P3(z[1], yb), P3(z[2], yb), P3(c2, yc - (r ? 0 : 0.15)), P3(c2, yc - (r ? 0 : 0.15)), K, uv), quad(E, P3(z[3], yb), P3(z[0], yb), P3(c1, yc - (r ? 0 : 0.15)), P3(c1, yc - (r ? 0 : 0.15)), K, uv));
    } else {
      quad(B.solo, P3(q[0], y - 0.6), P3(q[1], y - 0.6), P3(q[2], y - 0.6), P3(q[3], y - 0.6), LAJE);
      // platibanda por dentro
      for (let i = 0; i < 4; i++) quad(B.dois, P3(q[i], y - 0.6), P3(q[(i + 1) % 4], y - 0.6), P3(q[(i + 1) % 4], y + 0.02), P3(q[i], y + 0.02), CONC);
      if (b.f > 3) caixa(B.solo, b.x, y + 0.8, b.z, Math.min(5, b.w * 0.35), 2.8, Math.min(4, b.p * 0.35), b.a, CONC);
    }
  }
  function caixa(B, x, y, z, w, h, p, a, k, lados = 5) {
    const c = Math.cos(a),
      s = Math.sin(a),
      f = (i, j) => [x + (c * i * w) / 2 + (s * j * p) / 2, z - (s * i * w) / 2 + (c * j * p) / 2],
      q = [f(-1, 1), f(1, 1), f(1, -1), f(-1, -1)],
      a0 = y - h / 2,
      a1 = y + h / 2;
    for (let i = 0; i < 4; i++) {
      const u = q[i],
        v = q[(i + 1) % 4];
      quad(B, [u[0], a0, u[1]], [v[0], a0, v[1]], [v[0], a1, v[1]], [u[0], a1, u[1]], k);
    }
    lados > 4 && quad(B, [q[0][0], a1, q[0][1]], [q[1][0], a1, q[1][1]], [q[2][0], a1, q[2][1]], [q[3][0], a1, q[3][1]], k);
  }

  // ---------- ladrilho de perto, em etapas para nao travar
  function* perto(i, j) {
    const g = new THREE.Group(),
      q = lad.get(i + ',' + j) || { s: [], b: [], j: [] },
      x0 = i * T,
      z0 = j * T,
      cid = hy(x0 + 128 - D.c[0], z0 + 128 - D.c[1]) < 1500 || lote(x0 + 128, z0 + 128) < 300,
      C = cid ? 8 : 16,
      N = T / C,
      B = { solo: buf(), dois: buf(), casa: buf(), apto: buf(), loja: buf(), galp: buf(), telha: buf(), rod: buf(), av: buf(), rs: buf(), cz: buf(), ter: buf(), chao: buf() },
      R0 = sorte(i * 7919 + j * 104729 + 11);
    const usa = { get u() { return S.u; } };
    // terreno
    {
      const v = [],
        u = [],
        n = [],
        c = [],
        ix = [],
        h = new Float32Array((N + 1) * (N + 1));
      for (let b = 0; b <= N; b++) {
        for (let a = 0; a <= N; a++) {
          const x = x0 + a * C,
            z = z0 + b * C;
          let y = chao(x, z);
          const us = S.u,
            hr = S.h,
            e = 4,
            nx = nat(x - e, z) - nat(x + e, z),
            nz = nat(x, z - e) - nat(x, z + e),
            l = hy(nx, 8, nz);
          S.b && us < C + 2 && (y = Math.min(y, hr) - 0.45);
          noF(x, z) < 1 && (y = D.fab[4] - 0.3);
          x > LOTE[0] + 3 && x < 12 && z > -44 && z < 16 && (y = -1.6);
          h[b * (N + 1) + a] = y;
          (v.push(x, y + CH - 0.05, z), u.push(x / 7, z / 7), n.push(nx / l, 8 / l, nz / l), c.push(...corChao(x, z, us, hy(nx, nz) / 8)));
          if (a < N && b < N) {
            const m = b * (N + 1) + a;
            ix.push(m, m + N + 1, m + 1, m + 1, m + N + 1, m + N + 2);
          }
        }
        b % 8 == 7 && (yield);
      }
      g.add(malha({ v, u, n, c, ix }, M.chao));
      let ag = 0;
      for (const y of h) y < D.agua - 1.5 && ag++;
      if (ag) {
        const a = new THREE.Mesh(new THREE.PlaneGeometry(T, T).rotateX(-Math.PI / 2), M.agua);
        (a.position.set(x0 + 128, D.agua + CH, z0 + 128), g.add(a));
      }
    }
    yield;
    // ruas
    let nq = 0;
    for (const s of q.s) {
      rua(s, B, C, cid);
      ++nq % 30 == 0 && (yield);
    }
    yield;
    const feitos = [];
    for (const [id, rs] of q.j) {
      const x = P[id * 3],
        z = P[id * 3 + 1];
      if (feitos.some(f => hy(f[0] - x, f[1] - z) < 5) || rs.some(r => (r.b[0] && r.ids[0] == id) || (r.b[r.b.length - 1] && r.ids[r.ids.length - 1] == id))) continue;
      miolo(x, z, B) && feitos.push([x, z]);
      yield;
    }
    yield;
    let nb = 0;
    for (const b of q.b) {
      predio(b, B, R0);
      ++nb % 14 == 0 && (yield);
    }
    yield;
    // marcos e enfeites
    const d = criaMalha();
    marcos(q, d, B, g, cid);
    postes(q, d);
    const av = [];
    for (let k = 0; k < (LEVE ? 70 : 120) * (matoS(x0 + T / 2, z0 + T / 2) ? 2.4 : 1); k++) {
      const x = x0 + R0() * T,
        z = z0 + R0() * T,
        y = chao(x, z);
      if (S.u < 7 || lote(x, z) < 8 || noF(x, z) < 3 || naPlanta(x, z) || naRotula(x, z) || y < D.agua + 1 || dentro(x, z, 3)) continue;
      if (lagoS(x, z)) continue;
      const ms = matoS(x, z),
        m = ms || mato(x, z);
      if (!m && R0() > (cid ? 0.35 : 0.3)) continue;
      m && R0() < 0.22 ? arauc(d, x, y + CH, z, 0.8 + R0() * 0.6, R0) : av.push([x, z, (m ? 1.1 : 0.8) + R0() * 0.8, y]);
    }
    av.length && g.add(k_WS(av, CH));
    yield;
    if (!d.vazio) {
      const m = d.fim();
      (m.material.dispose(), (m.material = M.solo), g.add(m));
    }
    for (const k in B) {
      const m = malha(B[k], M[k], /solo|casa|apto|loja|galp|telha/.test(k));
      m && g.add(m);
    }
    yield;
    placas(q, g, i, j);
    return g;
  }
  /* Cruzamento: um asfalto so, com as esquinas arredondadas. Cada rua da um campo de
     distancia; ruas que se cruzam se fundem com curva, ruas lado a lado so se encostam. */
  function miolo(x, z, B) {
    const RA = 19,
      G_ = 2,
      L = new Map(),
      vis = new Set();
    for (let i = Math.floor((x - RA - 8) / CE); i <= Math.floor((x + RA + 8) / CE); i++)
      for (let j = Math.floor((z - RA - 8) / CE); j <= Math.floor((z + RA + 8) / CE); j++)
        for (const s of cel.get(i * 4096 + j) || []) {
          if (vis.has(s) || s.p) continue;
          vis.add(s);
          const ex = s.X - s.x,
            ez = s.Z - s.z,
            t = lim(((x - s.x) * ex + (z - s.z) * ez) / (ex * ex + ez * ez || 1), 0, 1);
          if (hy(x - s.x - ex * t, z - s.z - ez * t) > RA + 9) continue;
          (L.get(s.r) || L.set(s.r, []).get(s.r)).push(s);
        }
    const rs = [...L];
    if (rs.length < 2) return false;
    let alt_ = 0;
    const f = (X, Z) => {
      const D_ = [];
      let m = 99,
        h = -1e9;
      for (const [r, ss] of rs) {
        let d = 99,
          q = null,
          tq = 0;
        for (const s of ss) {
          const ex = s.X - s.x,
            ez = s.Z - s.z,
            t = lim(((X - s.x) * ex + (Z - s.z) * ez) / (ex * ex + ez * ez || 1), 0, 1),
            e = hy(X - s.x - ex * t, Z - s.z - ez * t);
          e < d && ((d = e), (q = s), (tq = t));
        }
        if (d > r.w + 12) continue;
        const l = hy(q.X - q.x, q.Z - q.z) || 1;
        d -= r.w;
        d < 0.6 && (h = Math.max(h, P[r.ids[q.i] * 3 + 2] * (1 - tq) + P[r.ids[q.i + 1] * 3 + 2] * tq));
        D_.push([d, (q.X - q.x) / l, (q.Z - q.z) / l]);
        m = Math.min(m, d);
      }
      let v = m,
        cz = 0;
      for (let i = 0; i < D_.length; i++)
        for (let j = i + 1; j < D_.length; j++) {
          const [a, ax, az] = D_[i],
            [b, bx, bz] = D_[j];
          if (Math.abs(ax * bx + az * bz) < 0.88) {
            const K_ = 9,
              k = Math.max(0, K_ - Math.abs(a - b)) / K_;
            v = Math.min(v, Math.min(a, b) - (k * k * K_) / 4);
            a < 0.5 && b < 0.5 && (cz = 1);
          } else if (a > 0 && b > 0 && a + b < 4) v = Math.min(v, -0.4);
        }
      alt_ = h;
      f.cz = cz;
      return Math.max(v, hy(X - x, Z - z) - RA + 3);
    };
    f(x, z);
    if (!f.cz) return false; // so emenda da mesma rua
    const a0 = Math.floor((x - RA) / G_),
      b0 = Math.floor((z - RA) / G_),
      N = Math.ceil((2 * RA) / G_) + 1,
      F_ = new Float32Array((N + 1) * (N + 1)),
      m = rs.every(([r]) => r.t) ? B.ter : B.cz,
      id = new Map(),
      vert = (k, X, Z) => {
        let i = id.get(k);
        if (i == null) {
          const y = (f(X, Z), Math.max(alt_, chao(X, Z)));
          i = m.v.length / 3;
          (m.v.push(X, y + CH + 0.045, Z), m.n.push(0, 1, 0), m.u.push(X / 9, Z / 9), id.set(k, i));
        }
        return i;
      };
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) F_[j * (N + 1) + i] = f((a0 + i) * G_, (b0 + j) * G_);
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const c = [[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]],
          v = c.map(([p, q]) => F_[q * (N + 1) + p]);
        if (v.every(k => k >= 0)) continue;
        const o = [];
        for (let k = 0; k < 4; k++) {
          const [p, q] = c[k],
            [P_, Q_] = c[(k + 1) % 4],
            a = v[k],
            b = v[(k + 1) % 4];
          a < 0 && o.push(vert(q * 1000 + p, (a0 + p) * G_, (b0 + q) * G_));
          if (a < 0 != b < 0) {
            const t = a / (a - b),
              e = Math.min(q * 1000 + p, Q_ * 1000 + P_) * 2 + (q == Q_ ? 1 : 0) + 1e7;
            o.push(vert(e, (a0 + p + (P_ - p) * t) * G_, (b0 + q + (Q_ - q) * t) * G_));
          }
        }
        for (let k = 1; k + 1 < o.length; k++) m.ix.push(o[0], o[k], o[k + 1]);
      }
    return true;
  }
  // distancia ate a beira da rua mais perto que nao seja a propria
  function outra(x, z, r) {
    let m = 99;
    const a = Math.floor(x / CE),
      b = Math.floor(z / CE);
    for (let i = a - 1; i <= a + 1; i++)
      for (let j = b - 1; j <= b + 1; j++)
        for (const s of cel.get(i * 4096 + j) || []) {
          if (s.r == r || s.p) continue;
          const ex = s.X - s.x,
            ez = s.Z - s.z,
            t = lim(((x - s.x) * ex + (z - s.z) * ez) / (ex * ex + ez * ez || 1), 0, 1);
          m = Math.min(m, hy(x - s.x - ex * t, z - s.z - ez * t) - s.r.w);
        }
    return m;
  }
  const tang = (r, i) => {
    const a = r.ids[Math.max(0, i - 1)] * 3,
      b = r.ids[Math.min(r.ids.length - 1, i + 1)] * 3,
      d = hy(P[b] - P[a], P[b + 1] - P[a + 1]) || 1;
    return [(P[b] - P[a]) / d, (P[b + 1] - P[a + 1]) / d];
  };
  const     BAR = cor('#8d5b38'),
    CAL = cor('#b3afa3'),
    GUIA = cor('#d3d0c6'),
    ACO = cor('#a9b0b3'),
    CONCR = cor('#c4c1b8');
  function rua(s, B, C, cid) {
    const r = s.r,
      A = r.ids[s.i] * 3,
      Q = r.ids[s.i + 1] * 3,
      ta = tang(r, s.i),
      tb = tang(r, s.i + 1),
      m = r.t ? B.ter : /^Rótula/.test(r.n) ? B.rs : r.k == 0 || !cid ? B.rod : r.k < 4 ? B.av : B.rs,
      ya = P[A + 2],
      yb = P[Q + 2],
      pt = (e, o, dy) => (e ? [P[Q] - tb[1] * o, yb + CH + dy, P[Q + 1] + tb[0] * o] : [P[A] - ta[1] * o, ya + CH + dy, P[A + 1] + ta[0] * o]),
      w = r.w,
      l = m.v.length / 3,
      c0 = r.c[s.i] / 9,
      c1 = r.c[s.i + 1] / 9,
      rod = m == B.rod;
    // pista
    for (const e of [0, 1]) for (const o of [-w, 0, w]) (m.v.push(...pt(e, o, o ? 0 : 0.05)), m.n.push(0, 1, 0), m.u.push((o / w + 1) / 2, e ? c1 : c0));
    m.ix.push(l, l + 1, l + 3, l + 1, l + 4, l + 3, l + 1, l + 2, l + 4, l + 2, l + 5, l + 4);
    if (s.p) {
      ponte(s, B, pt, w);
      return;
    }
    // beira: acostamento e barranco colados no relevo
    const O = [w - 0.1, w + (rod ? 1.6 : 2.4), w + (C + 2) * 0.55, w + C + 4];
    for (const L of [-1, 1]) {
      const fila = t =>
        O.map((o, k) => {
          const a = pt(0, o * L, -0.04),
            b = pt(1, o * L, -0.04),
            p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
            y0 = p[1];
          p.o = outra(p[0], p[2], r);
          if (k > 1) {
            p[1] = chao(p[0], p[2]) + CH - (k == 3 ? 0.35 : 0.1);
            p.sobe = p[1] - y0;
          }
          // por baixo do asfalto da outra rua
          p.o < 0.4 && (p[1] = Math.min(p[1], chao(p[0], p[2]) + CH) - 0.3);
          return p;
        });
      const pr0 = fila(0),
        pr1 = fila(1),
        perto = Math.min(...pr0.map(p => p.o), ...pr1.map(p => p.o)) < 7,
        n = perto ? 4 : 1;
      let A_ = pr0;
      for (let i = 1; i <= n; i++) {
        const B_ = i == n ? pr1 : fila(i / n);
        for (let k = 0; k < 3; k++) {
          const a = A_[k],
            b = B_[k],
            c = A_[k + 1],
            d = B_[k + 1];
          if (a.o < 0 && b.o < 0 && c.o < 0 && d.o < 0) continue;
          // corte no barranco: terra roxa a mostra so do lado que sobe
          const bar = k == 1 && !cid && !perto && (c.sobe || 0) + (d.sobe || 0) > 1.6 ? BAR : null,
            V = B.chao,
            o = V.v.length / 3;
          // cor, textura e luz iguais as do terreno, para a beira sumir no pasto
          for (const p of L > 0 ? [a, c, d, b] : [a, b, d, c]) {
            const nx = nat(p[0] - 4, p[2]) - nat(p[0] + 4, p[2]),
              nz = nat(p[0], p[2] - 4) - nat(p[0], p[2] + 4),
              l = hy(nx, 8, nz);
            (V.v.push(p[0], p[1], p[2]), V.n.push(nx / l, 8 / l, nz / l), V.u.push(p[0] / 7, p[2] / 7), V.c.push(...(bar || corT(p[0], p[2], C))));
          }
          V.ix.push(o, o + 1, o + 2, o, o + 2, o + 3);
        }
        A_ = B_;
      }
      const pr = O.map((_, k) => [pr0[k], pr1[k]]);
      // guard-rail onde o morro despenca
      if (!cid && r.k < 3 && !r.t && (pr[3][0].sobe || 0) < -2.2 && (pr[3][1].sobe || 0) < -2.2 && outra(pr[1][0][0], pr[1][0][2], r) > 4) {
        const a = pt(0, (w + 1.1) * L, 0.45),
          b = pt(1, (w + 1.1) * L, 0.45);
        quad(B.dois, a, b, [b[0], b[1] + 0.32, b[2]], [a[0], a[1] + 0.32, a[2]], ACO);
        caixa(B.solo, a[0], a[1] - 0.1, a[2], 0.12, 0.9, 0.12, 0, ACO);
      }
      // calcada, cortada nos cruzamentos
      if (cid && !r.t && r.k > 0 && hy(s.x - D.c[0], s.z - D.c[1]) < 1500) {
        const n = Math.max(1, Math.round((r.c[s.i + 1] - r.c[s.i]) / 2)),
          f = (t, o, dy) => {
            const a = pt(0, o * L, dy),
              b = pt(1, o * L, dy);
            return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
          };
        let u = -1;
        for (let i = 0; i <= n; i++) {
          let ok = 0;
          if (i < n) {
            const p = f((i + 0.5) / n, w + 1, 0);
            ok = outra(p[0], p[2], r) > 3.4 && !(p[0] < 17.4 && p[2] > -34 && p[2] < 14);
          }
          ok && u < 0 && (u = i);
          if (!ok && u >= 0) {
            const a = f(u / n, w, 0.15),
              b = f(i / n, w, 0.15),
              c = f(i / n, w + 2, 0.17),
              d = f(u / n, w + 2, 0.17),
              a0 = [a[0], a[1] - 0.2, a[2]],
              b0 = [b[0], b[1] - 0.2, b[2]];
            L > 0 ? (quad(B.solo, a, d, c, b, CAL), quad(B.solo, a0, a, b, b0, GUIA)) : (quad(B.solo, a, b, c, d, CAL), quad(B.solo, a0, b0, b, a, GUIA));
            u = -1;
          }
        }
      }
    }
  }
  function ponte(s, B, pt, w) {
    const E = w + 0.5;
    for (const L of [-1, 1]) {
      const a = pt(0, w * L, 0),
        b = pt(1, w * L, 0),
        c = pt(0, E * L, 0),
        d = pt(1, E * L, 0),
        up = (p, y) => [p[0], p[1] + y, p[2]];
      (quad(B.dois, a, b, up(b, 0.85), up(a, 0.85), CONCR), quad(B.dois, c, d, up(d, 0.85), up(c, 0.85), CONCR), quad(B.dois, up(a, 0.85), up(b, 0.85), up(d, 0.85), up(c, 0.85), CONCR));
      quad(B.dois, up(c, -1.5), up(d, -1.5), d, c, CONCR);
    }
    quad(B.dois, pt(0, -E, -1.5), pt(0, E, -1.5), pt(1, E, -1.5), pt(1, -E, -1.5), CONC);
    // pilar a cada dois trechos, ate o fundo
    if (s.i % 3 == 0) {
      const p = pt(0, 0, 0),
        f = Math.min(nat(p[0], p[2]), p[1] - 1) + CH - 2,
        h = p[1] - 1.5 - f,
        a = Math.atan2(-(s.Z - s.z), s.X - s.x);
      if (h > 2.5) {
        for (const o of [-0.55, 0.55]) {
          const q = pt(0, w * o, 0);
          caixa(B.solo, q[0], f + h / 2, q[2], 1.3, h, 1.3, a, CONCR);
        }
        caixa(B.solo, p[0], p[1] - 2, p[2], 1.6, 1, w * 1.8, a, CONCR);
      }
    }
  }
  function arauc(d, x, y, z, e, R0) {
    const h = 9.5 * e;
    d.cil(0.16 * e, 0.3 * e, h, '#5d4a3c', x, y + h / 2, z, 0, 0, 0, 5);
    for (let k = 0; k < 3; k++) d.p(new THREE.CylinderGeometry((3.3 - k * 0.75) * e, (1.1 - k * 0.2) * e, 0.75 * e, 8), k == 1 ? '#2f4a2b' : '#27402a', x, y + h * 0.86 + k * 0.95 * e, z, 0, R0() * 6, 0);
  }
  // luminaria de rua no centro
  function postes(q, d) {
    for (const s of q.s) {
      const r = s.r;
      if (r.k > 3 || r.k < 1 || r.t || s.p || s.i % 4 != 1 || !cidade(s.x, s.z)) continue;
      const L = (s.i >> 2) % 2 ? 1 : -1,
        [tx, tz] = tang(r, s.i),
        o = (r.w + 0.7) * L,
        x = s.x - tz * o,
        z = s.z + tx * o;
      if (outra(x, z, r) < 1.5 || lote(x, z) < 1) continue;
      const y = P[r.ids[s.i] * 3 + 2] + CH,
        a = Math.atan2(-tz, tx);
      d.cil(0.11, 0.17, 8.4, '#b1ada2', x, y + 4.2, z, 0, 0, 0, 6);
      d.cx(0.09, 0.09, 2.2, '#8b9397', x + tz * L * 1.1, y + 7.9, z - tx * L * 1.1, 0, a, 0);
      d.cx(0.3, 0.12, 0.7, '#e9e6da', x + tz * L * 2.3, y + 7.86, z - tx * L * 2.3, 0, a, 0);
      d.cx(0.1, 0.1, 1.9, '#6d5a44', x, y + 7.2, z, 0, a, 0);
    }
  }
  function marcos(q, d, B, g) {
    let ch = 0;
    for (const b of q.b) {
      if (b.t == 2 && naSadia(b) && b.w * b.p > 900 && ch++ < 2) {
        const y = b.y0 + CH,
          x = b.x + b.c * (b.w / 2 + 3),
          z = b.z - b.s * (b.w / 2 + 3);
        if (!dentro(x, z, 1.5) && olha(x, z).u > 3) (d.cil(0.9, 1.25, 27, '#b9bcba', x, y + 13.5, z, 0, 0, 0, 14), d.cil(0.95, 0.97, 1.5, '#c0392b', x, y + 25.6, z, 0, 0, 0, 14));
      }
      const y = b.y0 + CH,
        W = (u, v) => [b.x + b.c * u + b.s * v, b.z - b.s * u + b.c * v];
      if (b.t == 5) {
        // torre na ponta virada para a rua
        const l = b.fr == 3 ? -1 : 1,
          [x, z] = W((b.w / 2 - 2.6) * l, 0),
          k = cor('#efe9da');
        caixa(B.solo, x, y + 13, z, 5.4, 26, 5.4, b.a, k);
        d.p(new THREE.ConeGeometry(4, 9, 4).rotateY(Math.PI / 4), '#8f4a34', x, y + 30.5, z, 0, b.a, 0);
        (d.cx(0.22, 2.6, 0.22, '#e8e2cf', x, y + 36, z), d.cx(1.5, 0.22, 0.22, '#e8e2cf', x, y + 36.4, z, 0, b.a, 0));
        for (const v of [0, 1, 2, 3]) {
          const a = b.a + (v * Math.PI) / 2;
          (d.cx(1.5, 3.4, 0.1, '#3a322b', x + Math.sin(a) * 2.72, y + 21, z + Math.cos(a) * 2.72, 0, a, 0), d.cil(0.95, 0.95, 0.1, '#f7f5ee', x + Math.sin(a) * 2.74, y + 16.4, z + Math.cos(a) * 2.74, Math.PI / 2, 0, -a, 16));
        }
      }
      if (b.t == 6)
        for (let i = 0; i < 3; i++) {
          const [x, z] = W(-b.w / 2 + 2 + i * 2.2, b.p / 2 + 5);
          (d.cil(0.05, 0.07, 9, '#dfe3e5', x, y + 4.5, z, 0, 0, 0, 6), d.cx(1.9, 1.2, 0.04, ['#1d8a3c', '#d8262a', '#f0c418'][i], x + 0.95, y + 8.2, z));
        }
      if (b.t == 7) for (const [w, h] of [[1.1, 3.4], [3.4, 1.1]]) { const [x, z] = W(0, b.p / 2 + 0.1); d.cx(w, h, 0.12, '#c8281f', x, y + altura(b) - 2.6, z, 0, b.a, 0); }
    }
  }

  // ---------- letreiros: um papel por ladrilho
  function placas(q, g, ti, tj) {
    const L = [];
    for (const b of q.b) {
      if (!b.n || b.dr > 60) continue;
      const i = b.fr,
        an = b.a + (i * Math.PI) / 2,
        fo = (i % 2 ? b.w : b.p) / 2 + 0.12,
        la = i % 2 ? b.p : b.w,
        x = b.x + Math.sin(an) * fo,
        z = b.z + Math.cos(an) * fo,
        w = Math.min(la * 0.86, Math.max(4.5, b.n.length * (/Copérdia/.test(b.n) ? 1.1 : 0.62))),
        y = b.y0 + CH + (b.t == 2 ? altura(b) - 1.4 : b.f > 1 || b.t == 5 ? 3.45 : 2.75);
      L.push({ t: b.n.toUpperCase(), x, y: b.t == 5 ? y + 2 : y, z, a: an, w, h: /Copérdia/.test(b.n) ? 1.9 : 0.95, c: /Copérdia/.test(b.n) ? ['#17703f', '#fff'] : [['#b5271c', '#fff'], ['#1f4f8c', '#fff'], ['#f3d03e', '#2a2413'], ['#1f6b45', '#fff'], ['#f4f1e6', '#7a1f1a'], ['#22282c', '#f3efe4']][b.i % 6], j: b.i });
    }
    // nome da rua nas esquinas
    const vi = new Set();
    for (const [id, rs] of q.j)
      for (const r of rs) {
        if (!r.n || !cidade(P[id * 3], P[id * 3 + 1]) || vi.has(r.n + (id >> 5)) || L.length > 60) continue;
        const e = r.ids[0] == id ? 0 : r.ids.length - 1,
          j = e ? Math.max(0, e - 1) : Math.min(1, r.ids.length - 1),
          [tx, tz] = tang(r, j),
          x = P[r.ids[j] * 3] - tz * (r.w + 0.8),
          z = P[r.ids[j] * 3 + 1] + tx * (r.w + 0.8);
        if (outra(x, z, r) < 0.4) continue;
        vi.add(r.n + (id >> 5));
        L.push({ t: r.n.replace(/^Rua /, 'R. ').replace('Senador', 'Sen.').replace('Doutor', 'Dr.').replace('Marechal', 'Mal.').toUpperCase(), x, z, y: P[r.ids[j] * 3 + 2] + CH + 2.7, a: Math.atan2(-tz, tx), w: 2.5, h: 0.42, c: ['#17447e', '#fff'], pau: 1 });
      }
    if (L.length) {
      const n = L.length,
        co = n > 14 ? 2 : 1,
        li = Math.ceil(n / co),
        tx = tex(512 * co, Math.max(64, li * 64), (c, w, h) => {
          ((c.textAlign = 'center'), (c.textBaseline = 'middle'));
          L.forEach((s, i) => {
            const X = (i % co) * 512,
              Y = ((i / co) | 0) * 64;
            ((c.fillStyle = s.c[0]), c.fillRect(X, Y, 512, 64), (c.fillStyle = s.c[1]), (c.font = '700 44px "Barlow Condensed","Arial Narrow",Arial'));
            c.fillText(s.t, X + 256, Y + 34, 488);
          });
        }),
        H_ = Math.max(64, li * 64),
        B = buf(),
        F = buf();
      L.forEach((s, i) => {
        const c = (Math.cos(s.a) * s.w) / 2,
          e = (-Math.sin(s.a) * s.w) / 2,
          u0 = (i % co) / co,
          v1 = 1 - (((i / co) | 0) * 64) / H_,
          v0 = v1 - 64 / H_,
          p = (k, y) => [s.x + c * k, s.y + (y * s.h) / 2, s.z + e * k],
          fz = k => (quad(B, p(-k, -1), p(k, -1), p(k, 1), p(-k, 1), [1, 1, 1]), B.u.splice(-8, 8, u0, v0, u0 + 1 / co, v0, u0 + 1 / co, v1, u0, v1));
        fz(1);
        s.pau && (fz(-1), caixa(F, s.x - c, s.y - 1.3, s.z - e, 0.07, 3.1, 0.07, 0, ACO));
      });
      const m = malha(B, new THREE.MeshStandardMaterial({ map: tx, roughness: 0.6 }));
      m.userData.lixo = 1;
      g.add(m);
      const f = malha(F, M.solo);
      f && g.add(f);
    }
    // logotipo grande na fabrica
    let f = null;
    for (const b of q.b) b.t == 2 && b.dr < 130 && naSadia(b) && (!f || b.w * b.p > f.w * f.p) && (f = b);
    if (f) {
      const t = tex(1024, 420, (c, w, h) => {
          ((c.fillStyle = '#f7f5ee'), c.fillRect(0, 0, w, h), c.save(), c.translate(512 - 365 * 0.95, -120), c.scale(0.95, 0.95), sadia(c, '#c8281f', '#c8281f', 0), c.restore());
        }),
        an = f.a + (f.fr * Math.PI) / 2,
        fo = (f.fr % 2 ? f.w : f.p) / 2 + 0.2,
        w = Math.min(16, (f.fr % 2 ? f.p : f.w) * 0.7),
        m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.41), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }));
      (m.position.set(f.x + Math.sin(an) * fo, f.y0 + CH + altura(f) - w * 0.1, f.z + Math.cos(an) * fo), (m.rotation.y = an), (m.userData.lixo = 1), g.add(m));
    }
    // chegada em cada lugar, na estrada
    for (const s of q.s) {
      const r = s.r;
      if (r.k > 2 || r.t || s.p) continue;
      for (const [n, x, z] of D.l) {
        const lm = n == 'Concórdia' ? 1450 : n.startsWith('Ponte') ? 260 : 330,
          a = hy(s.x - x, s.z - z) - lm,
          b = hy(s.X - x, s.Z - z) - lm;
        if (a * b >= 0) continue;
        const dir = b < a ? 1 : -1, // entrando
          [tx, tz] = tang(r, s.i),
          o = (r.w + 2.1) * dir,
          X = s.x - tz * o,
          Z = s.z + tx * o,
          m = placaE(tex, { w: Math.max(4.4, n.length * 0.36), hr: 0.95, pe: 1.7, linhas: [[n.toUpperCase()]] });
        if (outra(X, Z, r) < 0.5) continue;
        (m.position.set(X, chao(X, Z) + CH, Z), (m.rotation.y = Math.atan2(-tx * dir, -tz * dir)), g.add(m));
        m.traverse(k => k.isMesh && k.material.map && (k.userData.lixo = 1));
      }
    }
  }
  const naSadia = b => {
    const p = null;
    return p && hy(b.x - p[0], b.z - p[1]) < 330;
  };

  // ---------- de longe: relevo grosso e caixas dos predios num desenho so
  function longe(i, j) {
    const q = lad.get(i + ',' + j) || { b: [], s: [] },
      B = buf(),
      x0 = i * T,
      z0 = j * T,
      N = 4,
      C = T / N;
    let ag = 0;
    for (let b = 0; b <= N; b++)
      for (let a = 0; a <= N; a++) {
        const x = x0 + a * C,
          z = z0 + b * C,
          n = nat(x, z),
          e = 16,
          nx = nat(x - e, z) - nat(x + e, z),
          nz = nat(x, z - e) - nat(x, z + e),
          l = hy(nx, 32, nz),
          u = q.b.length > 20 ? 20 : 99,
          k = corChao(x, z, u, hy(nx, nz) / 32);
        n < D.agua && ag++;
        (B.v.push(x, n + CH - 0.8, z), B.n.push(nx / l, 32 / l, nz / l), B.c.push(k[0] * 0.8, k[1] * 0.8, k[2] * 0.8), B.u.push(0, 0));
        if (a < N && b < N) {
          const m = b * (N + 1) + a;
          B.ix.push(m, m + N + 1, m + 1, m + 1, m + N + 1, m + N + 2);
        }
      }
    for (const b of q.b) {
      if (b.w * b.p < 70 && b.i % 2) continue;
      const h = altura(b),
        y = nat(b.x, b.z);
      caixa(B, b.x, y + CH + h / 2 - 1, b.z, b.w, h + 2, b.p, b.a, b.t == 0 ? PAR[(b.i * 7) % PAR.length] : PAR[(b.i * 7) % PAR.length], 4);
      const c = cantos(b),
        k = b.t == 0 ? TLG[(b.i * 5) % 5] : LAJE,
        Y = y + CH + h;
      quad(B, ...c.map(p => [p[0], Y, p[1]]), k);
    }
    // estrada de longe: so a faixa
    for (const s of q.s) {
      if (s.r.k > 3) continue;
      const A = s.r.ids[s.i] * 3,
        Q = s.r.ids[s.i + 1] * 3,
        [tx, tz] = tang(s.r, s.i),
        w = s.r.w,
        ya = Math.max(P[A + 2], nat(P[A], P[A + 1])) + CH + 0.4,
        yb = Math.max(P[Q + 2], nat(P[Q], P[Q + 1])) + CH + 0.4,
        a = P[A],
        b = P[A + 1],
        c = P[Q],
        d = P[Q + 1];
      quad(B, [a - tz * w, ya, b + tx * w], [c - tz * w, yb, d + tx * w], [c + tz * w, yb, d - tx * w], [a + tz * w, ya, b - tx * w], s.r.t ? BAR : [0.09, 0.09, 0.09]);
    }
    const g = new THREE.Group(),
      m = malha(B, M.longe);
    ((m.receiveShadow = false), g.add(m));
    if (ag) {
      const a = new THREE.Mesh(new THREE.PlaneGeometry(T, T).rotateX(-Math.PI / 2), M.agua);
      (a.position.set(x0 + 128, D.agua + CH - 0.1, z0 + 128), g.add(a));
    }
    return g;
  }

  // ---------- so existe o que esta perto do caminhao
  const vivoP = new Map(),
    vivoL = new Map();
  let obra = null,
    tel0 = null,
    fab = null,
    pla = null;
  const some = g => {
      G.remove(g);
      g.traverse(m => {
        if (!m.isMesh) return;
        m.isInstancedMesh ? m.dispose() : m.geometry.dispose();
        m.userData.lixo && (m.material.map && m.material.map.dispose(), m.material.dispose());
      });
    },
    dq = (i, j, x, z) => hy(Math.max(i * T - x, 0, x - (i + 1) * T), Math.max(j * T - z, 0, z - (j + 1) * T));
  const RP = LEVE ? 190 : 300,
    RL = LEVE ? 900 : 1300;
  function monta1(x, z, ms) {
    const t0 = performance.now(),
      ci = Math.floor(x / T),
      cj = Math.floor(z / T);
    for (const [k, v] of vivoP) dq(v.i, v.j, x, z) > RP + 90 && (some(v.g), vivoP.delete(k), vivoL.has(k) && (vivoL.get(k).g.visible = true));
    for (const [k, v] of vivoL) dq(v.i, v.j, x, z) > RL + 200 && (some(v.g), vivoL.delete(k));
    do {
      if (!obra) {
        let m = 1e9,
          o = null;
        const n = Math.ceil(RL / T) + 1;
        for (let a = -n; a <= n; a++)
          for (let b = -n; b <= n; b++) {
            const i = ci + a,
              j = cj + b,
              k = i + ',' + j,
              d = dq(i, j, x, z);
            if (d < RP && !vivoP.has(k)) d < m && ((m = d), (o = { i, j, k, p: 1 }));
            else if (d < RL && !vivoL.has(k) && !vivoP.has(k)) d + 90 < m && ((m = d + 90), (o = { i, j, k, p: 0 }));
          }
        if (!o) return 1;
        obra = o;
        o.p && (o.it = perto(o.i, o.j));
      }
      const o = obra;
      let g = null;
      if (o.p) {
        const r = o.it.next();
        r.done && (g = r.value);
      } else g = longe(o.i, o.j);
      if (g) {
        g.traverse(m => m.isMesh && ((m.matrixAutoUpdate = false), m.updateMatrix()));
        (G.add(g), (o.p ? vivoP : vivoL).set(o.k, { g, i: o.i, j: o.j }));
        o.p && vivoL.has(o.k) && (vivoL.get(o.k).g.visible = false);
        obra = null;
      }
    } while (performance.now() - t0 < ms);
    return 0;
  }

  // ---------- batida em predio e guarda da ponte
  function dentro(x, z, f) {
    const a = Math.floor(x / CE),
      b = Math.floor(z / CE);
    for (let i = a - 1; i <= a + 1; i++)
      for (let j = b - 1; j <= b + 1; j++)
        for (const q of pre.get(i * 4096 + j) || []) {
          const u = (x - q.x) * q.c - (z - q.z) * q.s,
            v = (x - q.x) * q.s + (z - q.z) * q.c;
          if (Math.abs(u) < q.w / 2 + f && Math.abs(v) < q.p / 2 + f) return q;
        }
    return null;
  }
  function bate(x, z, r) {
    const a = Math.floor(x / CE),
      b = Math.floor(z / CE);
    for (let i = a - 1; i <= a + 1; i++)
      for (let j = b - 1; j <= b + 1; j++)
        for (const q of pre.get(i * 4096 + j) || []) {
          const dx = x - q.x,
            dz = z - q.z;
          if (dx * dx + dz * dz > (q.r + r) ** 2) continue;
          const u = dx * q.c - dz * q.s,
            v = dx * q.s + dz * q.c,
            U = lim(u, -q.w / 2, q.w / 2),
            V = lim(v, -q.p / 2, q.p / 2);
          let eu = u - U,
            ev = v - V,
            d = hy(eu, ev);
          if (d >= r) continue;
          if (d < 1e-3) {
            const pu = q.w / 2 - Math.abs(u),
              pv = q.p / 2 - Math.abs(v);
            pu < pv ? ((eu = (u < 0 ? -1 : 1) * (pu + r)), (ev = 0)) : ((ev = (v < 0 ? -1 : 1) * (pv + r)), (eu = 0));
          } else ((eu *= (r - d) / d), (ev *= (r - d) / d));
          return [eu * q.c + ev * q.s, -eu * q.s + ev * q.c];
        }
    // mureta da ponte
    const q = olha(x, z, 1);
    if (q.b && q.b.p && q.d > q.b.r.w - r * 0.75) {
      const s = q.b,
        px = s.x + (s.X - s.x) * q.t,
        pz = s.z + (s.Z - s.z) * q.t,
        k = (q.d - (s.r.w - r * 0.75)) / (q.d || 1);
      return [(px - x) * k, (pz - z) * k];
    }
    return null;
  }

  // ---------- GPS
  function grafo() {
    if (gv) return gv;
    const n = P.length / 3,
      E = Array.from({ length: n }, () => []),
      li = (a, b, k) => {
        const d = hy(P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1]);
        (E[a].push(b, d, d * k), E[b].push(a, d, d * k));
      };
    const cg = new Map(),
      dono = new Int32Array(n);
    for (const r of R) {
      const k = r.t ? 1.7 : [0.8, 0.9, 1, 1.1, 1.3][r.k];
      for (let i = 1; i < r.ids.length; i++) li(r.ids[i - 1], r.ids[i], k);
      for (const i of r.ids) {
        dono[i] = r.i;
        const c = Math.floor(P[i * 3] / 20) * 8192 + Math.floor(P[i * 3 + 1] / 20);
        (cg.get(c) || cg.set(c, []).get(c)).push(i);
      }
    }
    // pontas que encostam em outra rua sem dividir o mesmo ponto
    for (const r of R)
      for (const e of [r.ids[0], r.ids[r.ids.length - 1]]) {
        let m = 13,
          b = -1;
        const x = P[e * 3],
          z = P[e * 3 + 1],
          a = Math.floor(x / 20),
          c = Math.floor(z / 20);
        for (let i = a - 1; i <= a + 1; i++) for (let j = c - 1; j <= c + 1; j++) for (const q of cg.get(i * 8192 + j) || []) { const d = hy(P[q * 3] - x, P[q * 3 + 1] - z); dono[q] != r.i && q != e && d < m && ((m = d), (b = q)); }
        b >= 0 && li(e, b, 1);
      }
    return (gv = { E, cg, n });
  }
  const no = (x, z) => {
    const { cg } = grafo();
    let m = 1e9,
      b = -1;
    for (let R_ = 1; R_ < 60 && b < 0; R_ = R_ * 2 + 1) {
      const a = Math.floor(x / 20),
        c = Math.floor(z / 20);
      for (let i = a - R_; i <= a + R_; i++) for (let j = c - R_; j <= c + R_; j++) for (const q of cg.get(i * 8192 + j) || []) { const d = hy(P[q * 3] - x, P[q * 3 + 1] - z); d < m && ((m = d), (b = q)); }
    }
    return b;
  };
  let alvo = null,
    campo = null;
  // destino fora da cidade: caminhao passa pelo contorno, nao pelo centro
  function mede(x, z) {
    const { E, n } = grafo(),
      longe_ = hy(x - D.c[0], z - D.c[1]) > 2400,
      pesa = i => (longe_ && hy(P[i * 3] - D.c[0], P[i * 3 + 1] - D.c[1]) < 1500 ? 2.8 : 1),
      c = new Float64Array(n).fill(1e9),
      m = new Float64Array(n),
      nx = new Int32Array(n).fill(-1),
      h = [],
      sobe = i => {
        while (i) {
          const p = (i - 1) >> 1;
          if (h[p][0] <= h[i][0]) break;
          ([h[p], h[i]] = [h[i], h[p]]), (i = p);
        }
      },
      a = no(x, z);
    c[a] = 0;
    h.push([0, a]);
    while (h.length) {
      const [d, i] = h[0],
        u = h.pop();
      if (h.length) {
        h[0] = u;
        for (let q = 0; ; ) {
          let l = q * 2 + 1;
          if (l >= h.length) break;
          (l + 1 < h.length && h[l + 1][0] < h[l][0] && l++);
          if (h[q][0] <= h[l][0]) break;
          (([h[q], h[l]] = [h[l], h[q]]), (q = l));
        }
      }
      if (d > c[i]) continue;
      const e = E[i],
        pz = pesa(i);
      for (let k = 0; k < e.length; k += 3) {
        const j = e[k],
          w = d + e[k + 2] * pz;
        if (w < c[j]) ((c[j] = w), (m[j] = m[i] + e[k + 1]), (nx[j] = i), h.push([w, j]), sobe(h.length - 1));
      }
    }
    return { c, m, nx };
  }
  function vaiPara(d) {
    if (d) {
      const i = no(d.x, d.z);
      alvo = { n: d.n, x: P[i * 3], z: P[i * 3 + 1] };
      campo = mede(alvo.x, alvo.z);
    } else alvo = campo = null;
  }
  function rota(x, z, max = 1e9) {
    if (!campo) return { f: 0, o: [] };
    let i = no(x, z);
    const f = campo.m[i],
      o = [[x, z]];
    for (let a = 0; i >= 0 && a < max; i = campo.nx[i]) {
      const u = o[o.length - 1];
      ((a += hy(P[i * 3] - u[0], P[i * 3 + 1] - u[1])), o.push([P[i * 3], P[i * 3 + 1]]));
    }
    return { f, o, liga: campo.c[no(x, z)] < 1e8 };
  }
  const acha = re => {
    for (const l of lad.values()) for (const b of l.b) if (re.test(b.n)) return b;
    return null;
  };
  let DES = null;
  function destinos() {
    if (DES) return DES;
    DES = [{ n: 'Mecânica Real', x: 17.4, z: 0 }];
    if (D.fab) {
      const [x, z] = emF(40, 1);
      DES.push({ n: 'Rações Copérdia', x, z });
    }
    {
      const [x, z] = emS(24, -50);
      DES.push({ n: 'Sadia', x, z }, { n: 'Rótula da Sadia', x: emS(-21, 0)[0], z: emS(-21, 0)[1] });
    }
    for (const [n, r] of [['Prefeitura', /^Prefeitura/], ['Igreja Matriz', /^Igreja Nossa/], ['Hospital', /^Hospital/], ['Rodoviária', /^Terminal Rod/], ['Shopping', /^Concórdia Shopping/], ['Posto', /^Posto Lamonato/]]) {
      const b = acha(r);
      b && DES.push({ n, x: b.x, z: b.z });
    }
    for (const n of ['Tamanduá', 'Ponte do Rio Uruguai', 'Trevo da BR-153', 'Planalto']) {
      const l = D.l.find(l => l[0] == n);
      l && DES.push({ n, x: l[1], z: l[2] });
    }
    return DES;
  }

  // ---------- mapinha e mapa grande
  let cv = null,
    cx = null,
    tel = null,
    cg2 = null,
    T0 = 0,
    ult = null,
    rot = [],
    tR = 0,
    fundo = null,
    nome = '';
  const E = 124,
    CR = r => (r.t ? '#b57a4c' : r.k == 0 ? '#ffb347' : r.k < 3 ? '#e6e2d2' : '#8e96a0');
  function abre() {
    fecha();
    cv = document.createElement('canvas');
    ((cv.id = 'gps'), (cv.width = cv.height = E * 2));
    cv.style.cssText = `position:fixed;z-index:3;left:calc(10px + env(safe-area-inset-left,0px));top:calc(${innerHeight < 480 ? 78 : 140}px + env(safe-area-inset-top,0px));width:${E}px;height:${E}px;touch-action:none`;
    document.body.append(cv);
    cx = cv.getContext('2d');
    tel = document.createElement('div');
    tel.id = 'gpsG';
    tel.style.cssText = 'position:fixed;inset:0;z-index:40;background:#0d1a1df2;display:none;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:env(safe-area-inset-top,0) 8px env(safe-area-inset-bottom,0);box-sizing:border-box';
    tel.innerHTML = '<canvas style="border-radius:10px"></canvas><div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;max-width:720px"></div><button class="l" style="min-height:42px;padding:6px 18px">Fechar o mapa</button><small style="opacity:.6;font-size:11px">© colaboradores do OpenStreetMap</small>';
    document.body.append(tel);
    cg2 = tel.firstChild;
    const ds = tel.children[1];
    for (const d of destinos()) {
      const b = document.createElement('button');
      ((b.textContent = d.n), (b.style.cssText = 'min-height:38px;padding:4px 11px;font-size:14px'));
      b.onclick = () => (vaiPara(d), (tR = 0), (tel.style.display = 'none'));
      ds.append(b);
    }
    tel.children[2].onclick = () => (tel.style.display = 'none');
    cv.onpointerdown = e => (e.preventDefault(), e.stopPropagation(), (tel.style.display = 'flex'), grande());
  }
  function fecha() {
    for (const i of ['gps', 'gpsG']) document.getElementById(i)?.remove();
    ((cv = cx = tel = cg2 = null), (nome = ''));
  }
  // norte de verdade para cima
  const NV = () => D.norte;
  function grande() {
    const [nx, nz] = NV(),
      W = Math.min(innerWidth - 20, 760),
      Hh = Math.max(180, Math.min(innerHeight - 40 - tel.children[1].offsetHeight - 80, W * 1.1)),
      g = cg2.getContext('2d'),
      ex = -nz,
      ez = nx, // leste
      pr = (x, z) => [x * ex + z * ez, -(x * nx + z * nz)];
    ((cg2.width = W * 2), (cg2.height = Hh * 2), (cg2.style.width = W + 'px'), (cg2.style.height = Hh + 'px'));
    let a = 1e9,
      b = 1e9,
      c = -1e9,
      d = -1e9;
    for (const [n, x, z] of D.l) if (!/Seara|Peritiba/.test(n)) { const p = pr(x, z); ((a = Math.min(a, p[0])), (c = Math.max(c, p[0])), (b = Math.min(b, p[1])), (d = Math.max(d, p[1]))); }
    ((a -= 1500), (c += 900), (b -= 600), (d += 500));
    const k = Math.min(W / (c - a), Hh / (d - b)),
      ox = (W - (c - a) * k) / 2 - a * k,
      oz = (Hh - (d - b) * k) / 2 - b * k,
      q = (x, z) => {
        const p = pr(x, z);
        return [p[0] * k + ox, p[1] * k + oz];
      };
    g.setTransform(2, 0, 0, 2, 0, 0);
    ((g.fillStyle = '#27322c'), g.fillRect(0, 0, W, Hh), (g.lineCap = g.lineJoin = 'round'));
    // agua
    g.fillStyle = '#3f6f86';
    for (let j = 0; j < D.nz; j += 2) for (let i = 0; i < D.nx; i += 2) if (H[j * D.nx + i] < D.agua - 1) { const p = q(D.x0 + i * D.s, D.z0 + j * D.s); g.fillRect(p[0] - 1.6, p[1] - 1.6, 3.2, 3.2); }
    const tr = (r, w, c_) => {
      ((g.strokeStyle = c_), (g.lineWidth = w), g.beginPath());
      r.ids.forEach((i, m) => { const p = q(P[i * 3], P[i * 3 + 1]); m ? g.lineTo(...p) : g.moveTo(...p); });
      g.stroke();
    };
    for (const r of [...R].reverse()) tr(r, [3, 2, 1.7, 1, 0.7][r.k], CR(r));
    if (campo && ult) {
      const o = rota(ult.X, ult.Z).o;
      for (const [c_, w] of [['#0a0f10', 5], ['#f5c518', 3]]) ((g.strokeStyle = c_), (g.lineWidth = w), g.beginPath(), o.forEach((p, i) => (i ? g.lineTo(...q(...p)) : g.moveTo(...q(...p)))), g.stroke());
    }
    ((g.textAlign = 'center'), (g.font = '700 11px "Avenir Next",Arial'));
    const tx = (t, x, z, c_, dy = -7) => { const p = q(x, z); ((g.lineWidth = 3), (g.strokeStyle = '#0a0f10'), (g.fillStyle = c_), g.beginPath(), g.arc(p[0], p[1], 3, 0, 7), g.fill(), g.strokeText(t, p[0], p[1] + dy), g.fillText(t, p[0], p[1] + dy)); };
    for (const [n, x, z] of D.l) /Seara|Peritiba/.test(n) || tx(n, x, z, '#fff');
    tx('Mecânica', 17, 0, '#ffb38a', 14);
    if (alvo) tx(alvo.n, alvo.x, alvo.z, '#f5c518', 14);
    if (ult) { const p = q(ult.X, ult.Z), u = pr(Math.cos(ult.psi), -Math.sin(ult.psi)); seta(g, p[0], p[1], Math.atan2(u[0], -u[1]), 8); }
    ((g.fillStyle = '#dfe4e8'), (g.textAlign = 'left'), g.fillText('N ↑', 10, 18));
  }
  function seta(j, x, y, a, n) {
    (j.save(), j.translate(x, y), j.rotate(a), j.beginPath(), j.moveTo(0, -n), j.lineTo(n * 0.72, n * 0.8), j.lineTo(0, n * 0.42), j.lineTo(-n * 0.72, n * 0.8), j.closePath());
    ((j.fillStyle = '#fff'), (j.strokeStyle = '#0a0f10'), (j.lineWidth = n * 0.22), j.stroke(), j.fill(), j.restore());
  }
  function hud(dt, C) {
    ult = C;
    if (!cx || (T0 -= dt) > 0) return;
    T0 = LEVE ? 0.1 : 0.06;
    if (tel.style.display != 'none') return;
    const N = cx,
      ne = 150 + Math.min(Math.abs(C.v), 25) * 7,
      Q = (E - 6) / ne,
      X = C.psi - Math.PI / 2;
    (tR -= T0) < 0 && ((tR = 0.5), (rot = campo ? rota(C.X, C.Z, ne * 1.7).o : []));
    (N.setTransform(1, 0, 0, 1, 0, 0), N.clearRect(0, 0, E * 2, E * 2), N.save(), N.beginPath(), N.arc(E, E, E - 3, 0, 7), N.clip(), (N.fillStyle = '#27322c'), N.fillRect(0, 0, E * 2, E * 2));
    (N.translate(E, E), N.rotate(X), N.scale(Q, Q), N.translate(-C.X, -C.Z), (N.lineCap = 'round'));
    const nr = Math.ceil((ne * 1.05) / CE),
      a = Math.floor(C.X / CE),
      b = Math.floor(C.Z / CE);
    selo++;
    const pc = {};
    for (let i = a - nr; i <= a + nr; i++) for (let j = b - nr; j <= b + nr; j++) for (const s of cel.get(i * 4096 + j) || []) s.v != selo && ((s.v = selo), (pc[CR(s.r)] ||= []).push(s));
    for (const c in pc) {
      ((N.strokeStyle = c), (N.lineWidth = 9), N.beginPath());
      for (const s of pc[c]) (N.moveTo(s.x, s.z), N.lineTo(s.X, s.Z));
      N.stroke();
    }
    ((N.fillStyle = '#ff7a3c'), N.fillRect(-60, -40, 70, 54));
    if (rot.length > 1) for (const [c, w] of [['#0a0f10', 12], ['#f5c518', 7.5]]) ((N.strokeStyle = c), (N.lineWidth = w), N.beginPath(), rot.forEach((p, i) => (i ? N.lineTo(...p) : N.moveTo(...p))), N.stroke());
    N.restore();
    (seta(N, E, E, 0, 13), N.beginPath(), N.arc(E, E, E - 3, 0, 7), (N.lineWidth = 5), (N.strokeStyle = '#0d1a1d'), N.stroke());
    const q = olha(C.X, C.Z, 1);
    q.b && q.u < 4 && q.b.r.n && (nome = q.b.r.n);
    if (nome) {
      ((N.font = '700 19px "Barlow Condensed","Arial Narrow",Arial'), (N.textAlign = 'center'), (N.lineWidth = 5), (N.strokeStyle = '#0a0f10'), (N.fillStyle = '#fff'));
      (N.strokeText(nome.replace('Rodovia Transbrasiliana', 'BR-153'), E, E * 2 - 34, E * 1.5), N.fillText(nome.replace('Rodovia Transbrasiliana', 'BR-153'), E, E * 2 - 34, E * 1.5));
    }
  }
  return {
    carrega,
    get ativo() {
      return ativo;
    },
    get D() {
      return D;
    },
    G,
    alt,
    bate,
    hud,
    abre,
    fecha,
    vaiPara,
    rota,
    destinos,
    get alvo() {
      return alvo;
    },
    get vivos() {
      return [vivoP.size, vivoL.size];
    },
    // pista mais perto: d ate o eixo, u ate a beira
    pista(x, z) {
      const q = olha(x, z, 1);
      return q.b ? { d: q.d, u: q.u, t: q.b.r.t, w: q.b.r.w, n: q.b.r.n, p: q.b.p } : { d: 1e9, u: 1e9 };
    },
    cid: (x, z) => cidade(x, z),
    noLote: (x, z) => lote(x, z) < 1 || noF(x, z) < 1,
    // volta para a estrada mais perto, na mao de quem vai
    beira(x, z, psi) {
      const i = no(x, z);
      for (const r of R) {
        const k = r.ids.indexOf(i);
        if (k < 0) continue;
        const [tx, tz] = tang(r, k),
          s = tx * Math.cos(psi) - tz * Math.sin(psi) < 0 ? -1 : 1;
        return [P[i * 3] - tz * s * r.w * 0.45, P[i * 3 + 1] + tx * s * r.w * 0.45, Math.atan2(-tz * s, tx * s)];
      }
      return [17.4, 0, 0];
    },
    liga() {
      materiais();
      if (!pla) {
        yv = 1e3;
        pla = planta(tex, (x, z) => alt(x, z) + CH, {
          lagos: NIV.map(v => v + CH),
          placas: [[27, 57, -2.3, ['PLANALTO  ↑', 'PRES. KENNEDY  ↑']], [-30, -17.5, 1.33, ['R. DR. MARURI  ↑', 'CENTRO  ↑']], [10, -29, 2.6, ['SADIA  ←', 'PLANALTO  ↑']]],
        });
        G.add(pla);
      }
      if (D.fab && !fab) {
        fab = fabrica(tex);
        (fab.position.set(D.fab[0], D.fab[4] + CH + 0.02, D.fab[1]), (fab.rotation.y = Math.atan2(-D.fab[3], D.fab[2])), G.add(fab));
      }
      if (!tel0) {
        // a oficina nao tinha telhado para quem olha de fora
        const B = buf(),
          k = cor('#b4bcbd'),
          y = 4.15,
          m = 5.6,
          f = cor('#23606a');
        (quad(B, [9.7, y, 9.9], [9.7, y, -9], [0, m, -9], [0, m, 9.9], k, [9, 1]), quad(B, [-9.7, y, -9], [-9.7, y, 9.9], [0, m, 9.9], [0, m, -9], k, [9, 1]));
        for (const z of [-8.4, 9.3]) quad(B, [-9.2, y - 0.1, z], [9.2, y - 0.1, z], [0, m - 0.05, z], [0, m - 0.05, z], f);
        tel0 = new THREE.Group();
        const t = tex(1024, 128, (c, w, h) => ((c.fillStyle = '#23606a'), c.fillRect(0, 0, w, h), (c.fillStyle = '#f3efe4'), (c.font = '800 96px "Barlow Condensed","Arial Narrow",Arial'), (c.textAlign = 'center'), (c.textBaseline = 'middle'), c.fillText('MEC\u00c2NICA REAL', w / 2, h / 2 + 4))),
          p = new THREE.Mesh(new THREE.PlaneGeometry(8.8, 1.1), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }));
        (p.position.set(9.85, 4.75, 0), (p.rotation.y = Math.PI / 2), tel0.add(p));
        const b = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.2, 9), M.solo.clone());
        ((b.material.vertexColors = false), b.material.color.set('#8b9397'), b.position.set(9.76, 4.75, 0), tel0.add(b));
        const g = malha(B, M.galp);
        ((g.material = M.galp.clone()), (g.material.side = THREE.DoubleSide), tel0.add(g), G.add(tel0));
      }
      ( (ativo = 1), (G.visible = true), (yv = 0));
    },
    // tudo pronto em volta antes de aparecer
    async apronta(x, z, f) {
      for (let i = 0; i < 4000; i++) {
        if (monta1(x, z, 14)) break;
        if (vivoP.size > 3 && !obra && [...vivoP.values()].length && !falta(x, z)) break;
        i % 4 == 3 && (f && f(), await new Promise(r => setTimeout(r)));
      }
    },
    passo(x, z, y) {
      yv = y;
      pla && (pla.visible = hy(x - 900, z + 2420) < 1100);
      fab && (fab.visible = hy(x - D.fab[0], z - D.fab[1]) < 900);
      monta1(x, z, LEVE ? 3 : 4);
    },
    desliga() {
      ((ativo = 0), (G.visible = false), fecha(), vaiPara(null));
      for (const m of [vivoP, vivoL]) (m.forEach(v => some(v.g)), m.clear());
      obra = null;
    },
  };
  function falta(x, z) {
    const a = Math.floor(x / T),
      b = Math.floor(z / T);
    for (let i = a - 2; i <= a + 2; i++) for (let j = b - 2; j <= b + 2; j++) if (dq(i, j, x, z) < RP && !vivoP.has(i + ',' + j)) return 1;
    return 0;
  }
}

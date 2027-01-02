import { LEVE as FRACO, MAX } from './leve.js';
import { verde } from './verde.js';
import * as THREE from 'three';
import { criaMalha } from './gente.js';
import { k_WS, k_v0 } from './chao.js';
import { placa as placaE } from './placas.js';
import { rotula } from './rotula.js';
import { cabeSadia } from './marcas.js';
import { planta, naPlanta, naRotula, matoS, lagoS, beiraL, BATE_C, chaoS, BATE_S, BATE_R, emS } from './planta.js';
import { torres } from './marcos.js';
import { criaRoca } from './roca.js';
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

export function criaRegiao({ cena, tex, CH, LEVE, noite = () => 0, amigos = () => [] }) {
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
    nos = [], // onde duas ruas dividem o mesmo ponto
    LO = [], // lombadas
    cel = new Map(), // trechos por celula
    pre = new Map(), // predios por celula
    lad = new Map(), // ladrilho -> {seg, pred}
    CE = 48;
  let gv = null, // grafo do GPS
    RO = null; // granjas e lavouras

  async function carrega() {
    if (D) return;
    const v = '?v=15',
      [a, b] = await Promise.all([fetch('regiao.json' + v).then(r => (r.ok ? r.json() : Promise.reject())), fetch('regiao.bin' + v).then(r => (r.ok ? r.arrayBuffer() : Promise.reject()))]);
    D = a;
    try {
      RO = criaRoca({ tex, CH, LEVE, buf, quad, malha, cor });
      RO.abre(a);
      monta(a, new Int16Array(b));
      cruzes();
      lombadas();
      NIV = [0, 1].map(i => Math.min(...beiraL(i).map(q => chao(...q))) + 1);
      a.fab && paredes();
      for (const b of RO.caixas()) for (let i = Math.floor((b.x - b.r) / CE); i <= Math.floor((b.x + b.r) / CE); i++) for (let j = Math.floor((b.z - b.r) / CE); j <= Math.floor((b.z + b.r) / CE); j++) { const k = i * 4096 + j; (pre.get(k) || pre.set(k, []).get(k)).push(b); }
    } catch (e) {
      D = null;
      throw e;
    }
  }
  /* Curva fechada em poucos pontos: poe pontos no meio, na mesma curva em que a pista e desenhada.
     Assim o asfalto, o chao, o miolo do cruzamento e o caminhao seguem a mesma linha. */
  const GR = []; // predios maiores que a celula
  function suaviza(a) {
    const p = a.p.slice(),
      pts = new Map();
    a.e.forEach((e, k) => e[3].forEach((i, m) => (pts.get(i) || pts.set(i, []).get(i)).push([k, m])));
    const X = i => p[i * 3] / 10,
      Z = i => p[i * 3 + 1] / 10,
      // vizinho do ponto m; na ponta, continua na rua emendada (se for uma so)
      viz = (k, m, d) => {
        const ids = a.e[k][3];
        if (ids[m + d] != null) return ids[m + d];
        const o = pts.get(ids[m]).filter(q => q[0] != k || q[1] != m);
        if (o.length != 1) return ids[m];
        const [K, M_] = o[0],
          I = a.e[K][3];
        return M_ == 0 ? I[1] : M_ == I.length - 1 ? I[M_ - 1] : ids[m];
      },
      tan = (k, m) => {
        const A = viz(k, m, -1),
          B = viz(k, m, 1),
          l = hy(X(B) - X(A), Z(B) - Z(A)) || 1;
        return [(X(B) - X(A)) / l, (Z(B) - Z(A)) / l];
      };
    const E = a.e.map(([kk, nm, t, ids, br], k) => {
      const I = [],
        S_ = [],
        b = new Set(br),
        // perto de cruzamento os pontos ficam mais juntos, para as alturas das ruas combinarem
        c = [0],
        J = [];
      ids.forEach((i, m) => {
        m && (c[m] = c[m - 1] + hy(X(i) - X(ids[m - 1]), Z(i) - Z(ids[m - 1])));
        pts.get(i).reduce((n, [K, q]) => n + (q > 0) + (q < a.e[K][3].length - 1), 0) > 2 && J.push(m);
      });
      ids.forEach((i, m) => {
        (I.push(i), b.has(m) && S_.push(I.length - 1));
        if (m == ids.length - 1) return;
        const u = tan(k, m),
          v = tan(k, m + 1),
          g = Math.abs(Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1])),
          j = ids[m + 1],
          l = hy(X(j) - X(i), Z(j) - Z(i)),
          pe = J.some(q => Math.min(Math.abs(c[q] - c[m]), Math.abs(c[q] - c[m + 1])) < 45),
          n = Math.max(g < 0.24 ? 1 : Math.min(Math.ceil(g / 0.16), Math.floor(l / 1.5)), pe && l > 11 ? Math.ceil(l / 8) : 1);
        if (n < 2) return;
        for (let q = 1; q < n; q++) {
          const t_ = q / n,
            c = t_ * t_ * (3 - 2 * t_),
            h1 = t_ * (1 - t_) * (1 - t_) * l,
            h2 = -t_ * t_ * (1 - t_) * l;
          (I.push(p.length / 3), b.has(m) && b.has(m + 1) && S_.push(I.length - 1));
          p.push((X(i) + (X(j) - X(i)) * c + u[0] * h1 + v[0] * h2) * 10, (Z(i) + (Z(j) - Z(i)) * c + u[1] * h1 + v[1] * h2) * 10, p[i * 3 + 2] + (p[j * 3 + 2] - p[i * 3 + 2]) * t_);
        }
      });
      return [kk, nm, t, I, S_, a.e[k][5]];
    });
    return { ...a, p, e: E };
  }
  function monta(a, d) {
    montaRios(a);
    a = suaviza(a);
    H = new Float32Array(d.length);
    for (let j = 0, k = 0; j < a.nz; j++) for (let i = 0, s = 0; i < a.nx; i++, k++) H[k] = (s = (s + d[k]) << 16 >> 16) / 20;
    const n = a.p.length / 3;
    P = new Float32Array(a.p.length);
    for (let i = 0; i < n; i++) ((P[i * 3] = a.p[i * 3] / 10), (P[i * 3 + 1] = a.p[i * 3 + 1] / 10), (P[i * 3 + 2] = Math.max(a.p[i * 3 + 2] / 100, a.agua + 1))); // nenhuma estrada debaixo da represa
    const poe = (m, k, v) => (m.get(k) || m.set(k, []).get(k)).push(v),
      L = k => lad.get(k) || lad.set(k, { s: [], b: [], j: [] }).get(k),
      grau = new Map();
    for (const [k, nm, t, ids, br, mu] of a.e) {
      const b = new Uint8Array(ids.length);
      for (const i of br) b[i] = 1;
      const c = new Float32Array(ids.length);
      for (let i = 1; i < ids.length; i++) c[i] = c[i - 1] + hy(P[ids[i] * 3] - P[ids[i - 1] * 3], P[ids[i] * 3 + 1] - P[ids[i - 1] * 3 + 1]);
      const r = { k, n: a.n[nm], t, ids, b, c, w: t ? 3.3 : HW[k], i: R.length, no: [], mu: mu || 0 }; // mu: mao unica, no sentido dos pontos
      r.w0 = r.w1 = r.w;
      R.push(r);
      ids.forEach((i, m) => poe(grau, i, [r, m]));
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
    for (const [i, rs] of grau) {
      if (rs.length < 2 && ((rs[0][1] && rs[0][1] < rs[0][0].ids.length - 1) || rs[0][0].b[rs[0][1]])) continue;
      const g = { i, x: P[i * 3], z: P[i * 3 + 1], b: [] }; // bracos: rua, ponto e sentido
      for (const [r, m] of rs) for (const d of [-1, 1]) r.ids[m + d] != null && g.b.push({ r, m, d, c: r.c[m] });
      nos.push(g);
      g.b.length != 2 && L(Math.floor(g.x / T) + ',' + Math.floor(g.z / T)).j.push(g);
    }
    for (let i = 0; i < a.b.length; i += 8) {
      const [x, z, w, p, an, fl, ty, nm] = a.b.slice(i, i + 8),
        b = { x: x / 10, z: z / 10, w: w / 10, p: p / 10, a: an / 1e3, f: fl, t: ty, n: a.n[nm], i: i / 8 };
      b.c = Math.cos(b.a);
      b.s = Math.sin(b.a);
      b.r = hy(b.w, b.p) / 2;
      if (noF(b.x, b.z) < 2 || naPlanta(b.x, b.z) || naRotula(b.x, b.z)) continue;
      poe(pre, Math.floor(b.x / CE) * 4096 + Math.floor(b.z / CE), b);
      b.r > 46 && GR.push(b);
      L(Math.floor(b.x / T) + ',' + Math.floor(b.z / T)).b.push(b);
    }
  }
  /* Cruzamento: raio que o miolo ocupa (ate as beiras de duas ruas ficarem 4,6 m longe uma da
     outra) e largura das ruas que mudam de classe. */
  function naRua(r, c) {
    const n = r.ids.length - 1;
    c = lim(c, 0, r.c[n]);
    let a = 0,
      b = n;
    while (b - a > 1) {
      const m = (a + b) >> 1;
      r.c[m] <= c ? (a = m) : (b = m);
    }
    const A = r.ids[a] * 3,
      B = r.ids[b] * 3,
      l = r.c[b] - r.c[a] || 1,
      t = (c - r.c[a]) / l;
    return [P[A] + (P[B] - P[A]) * t, P[A + 1] + (P[B + 1] - P[A + 1]) * t, (P[B] - P[A]) / l, (P[B + 1] - P[A + 1]) / l, P[A + 2] + (P[B + 2] - P[A + 2]) * t, a];
  }
  function cruzes() {
    for (const n of nos) {
      if (n.b.length == 1) {
        // rua sem saida: balao para dar a volta
        const [b] = n.b;
        // (menor quando encosta em outra rua, em granja, ou a rua e um toco)
        const f = Math.min(outra(n.x, n.z, b.r) - 1.5, (b.r.c[b.r.c.length - 1] - 8) / 2.2, RO.em(n.x, n.z, 11) ? 0 : 99);
        ((n.K = 9), (n.fim = lim(f, b.r.w + 0.3, b.r.w + 5.5)), (n.R = n.fim + 7), b.r.no.push({ n, c: b.c, R: n.R }));
        // o balao e pista: chao plano, e a beira das outras ruas para nele
        const q = { k: b.r.k, n: b.r.n, t: b.r.t, ids: [n.i, n.i], b: [0, 0], c: [0, 0], w: n.fim, w0: n.fim, w1: n.fim, i: -1, no: [], balao: n },
          s = { r: q, i: 0, x: n.x, z: n.z, X: n.x, Z: n.z, p: 0 };
        for (let u = Math.floor((n.x - n.fim) / CE); u <= Math.floor((n.x + n.fim) / CE); u++) for (let v = Math.floor((n.z - n.fim) / CE); v <= Math.floor((n.z + n.fim) / CE); v++) (cel.get(u * 4096 + v) || cel.set(u * 4096 + v, []).get(u * 4096 + v)).push(s);
        continue;
      }
      if (n.b.length == 2) {
        // so muda de nome ou de classe: a mais estreita abre
        const [a, b] = n.b,
          p = naRua(a.r, a.c + a.d * 6),
          q = naRua(b.r, b.c + b.d * 6);
        if ((a.r.t && b.r.t) || (p[0] - n.x) * (q[0] - n.x) + (p[1] - n.z) * (q[1] - n.z) < -18) {
          if (a.r != b.r) emenda(a, b);
          continue;
        }
        const k = Math.floor(n.x / T) + ',' + Math.floor(n.z / T);
        (lad.get(k) || lad.set(k, { s: [], b: [], j: [] }).get(k)).j.push(n);
      }
      n.K = cidC(n.x, n.z) ? 9 : 15; // curva da esquina: maior na estrada
      n.anel = n.b.some(b => /^Rótula/.test(b.r.n));
      n.ter = n.b.some(b => b.r.t);
      const A = n.b.filter(b => !b.r.t),
        reto = (a, b) => {
          // quanto dobra quem vai de um braco para o outro
          const p = naRua(a.r, a.c + a.d * 8),
            q = naRua(b.r, b.c + b.d * 8);
          return -((p[0] - n.x) * (q[0] - n.x) + (p[1] - n.z) * (q[1] - n.z)) / (hy(p[0] - n.x, p[1] - n.z) * hy(q[0] - n.x, q[1] - n.z) || 1);
        };
      /* pas: asfalto que passa direto, com a faixa inteira; o resto encosta nele por baixo.
         asf: aqui o asfalto precisa de miolo (tres ou mais bracos asfaltados, ou uma quina) */
      n.pas = A.length == 1 ? A : [];
      if (A.length == 1) A[0].r[A[0].m ? 'f1' : 'f0'] = 1; // o asfalto acaba aqui
      n.asf = A.length > 2;
      if (A.length == 2) reto(...A) > 0.8 && !n.anel ? (n.pas = A) : (n.asf = true);
      else if (A.length == 3 && !n.anel && !cidC(n.x, n.z)) {
        for (let i = 0; i < 3; i++) {
          const o = A[i],
            [a, b] = A.filter(q => q != o);
          if (o.r == a.r || o.r == b.r || o.r.k < Math.max(a.r.k, b.r.k) || reto(a, b) < 0.86) continue;
          if (!n.pas.length || reto(a, b) > reto(...n.pas)) n.pas = [a, b];
        }
      }
      if (n.pas.length == 2 && n.pas[0].r != n.pas[1].r) emenda(...n.pas);
      n.R = Math.max(...n.b.map(b => b.r.w)) + 4;
      const so = n.b.some(b => !b.r.t && !n.pas.includes(b)); // so terra encostando pode ir mais longe
      for (let i = 0; i < n.b.length; i++)
        for (let j = i + 1; j < n.b.length; j++) {
          const a = n.b[i],
            b = n.b[j];
          if (n.pas.includes(a) && n.pas.includes(b)) continue;
          for (let s = 4; s < (a.r.t != b.r.t ? 104 : 60); s += 1.5) {
            const p = naRua(a.r, a.c + a.d * s),
              q = naRua(b.r, b.c + b.d * s);
            if (hy(p[0] - q[0], p[1] - q[1]) - a.r.w - b.r.w > n.K / 2 + 0.9) break;
            n.R = Math.max(n.R, s + 3);
          }
        }
      so && (n.R = Math.min(n.R, 60));
      for (const b of n.b) b.r.no.some(q => q.n == n) || b.r.no.push({ n, c: b.c, R: n.R });
    }
    nivela();
  }
  // duas ruas que continuam uma na outra: mesma tangente e a mais estreita abre
  function emenda(a, b) {
    const w = Math.max(a.r.w, b.r.w);
    for (const [p, q] of [[a, b], [b, a]]) {
      p.m ? (p.r.w1 = w) : (p.r.w0 = w);
      p.r[p.m ? 'v1' : 'v0'] = { r: q.r, c: q.c, i: q.r.ids[q.m + q.d] };
    }
  }
  /* Duas ruas que saem juntas do cruzamento, lado a lado: enquanto uma encosta na outra, a menor
     fica na altura da maior; depois volta para a altura dela aos poucos. */
  function nivela() {
    const L = [],
      po = b => (b.r.t ? 10 : 0) + b.r.k,
      pa = (n, b) => (n.b.filter(q => q.r == b.r).length == 1 ? 0.5 : 0) + b.r.i * 1e-5, // a que acaba aqui cede; empate, a de numero maior
      dono = new Map(); // ponto -> rua mais importante que passa por ele
    for (const r of R) for (const i of r.ids) dono.set(i, Math.min(dono.get(i) ?? 99, (r.t ? 10 : 0) + r.k));
    for (const n of nos)
      if (n.b.length > 2)
        for (const b of n.b) {
          L.push([po(b) + pa(n, b), n, b]);
        }
    L.sort((a, b) => a[0] - b[0]);
    for (const [k, n, b] of L) {
      const ref = n.b.filter(q => q.r != b.r && po(q) + pa(n, q) < k);
      if (!ref.length) continue;
      let dy = 0,
        ca = b.c;
      for (let m = b.m + b.d; b.r.ids[m] != null && Math.abs(b.r.c[m] - b.c) < 180; m += b.d) {
        const i = b.r.ids[m],
          x = P[i * 3],
          z = P[i * 3 + 1],
          ds = Math.abs(b.r.c[m] - ca);
        ca = b.r.c[m];
        if (b.r.b[m] || dono.get(i) < po(b)) break;
        let u = 1e9,
          h = 0;
        for (const q of ref)
          for (let o = q.m; q.r.ids[o + q.d] != null && Math.abs(q.r.c[o] - q.c) < 190; o += q.d) {
            const A = q.r.ids[o] * 3,
              B = q.r.ids[o + q.d] * 3,
              ex = P[B] - P[A],
              ez = P[B + 1] - P[A + 1],
              t = lim(((x - P[A]) * ex + (z - P[A + 1]) * ez) / (ex * ex + ez * ez || 1), 0, 1),
              d = hy(x - P[A] - ex * t, z - P[A + 1] - ez * t) - q.r.w - b.r.w;
            d < u && ((u = d), (h = P[A + 2] + (P[B + 2] - P[A + 2]) * t));
          }
        const y = P[i * 3 + 2];
        // encostada: mesma altura; afastando, o degrau entre as duas cresce aos poucos
        dy = Math.sign(dy) * Math.max(0, Math.abs(dy) - 0.07 * ds);
        const g = Math.max(0, u - 1.5) * 0.25;
        if (u < 16) dy = lim(y + dy, h - g, h + g) - y;
        else if (!dy) break;
        P[i * 3 + 2] = y + dy;
      }
    }
  }
  // dentro da area de algum cruzamento (f: folga)
  const nc = new Map();
  function emMiolo(x, z, f) {
    if (!nc.size) for (const n of nos) if (n.R) (nc.get(Math.floor(n.x / CE) * 4096 + Math.floor(n.z / CE)) || nc.set(Math.floor(n.x / CE) * 4096 + Math.floor(n.z / CE), []).get(Math.floor(n.x / CE) * 4096 + Math.floor(n.z / CE))).push(n);
    const a = Math.floor(x / CE),
      b = Math.floor(z / CE);
    for (let i = a - 3; i <= a + 3; i++) for (let j = b - 3; j <= b + 3; j++) for (const n of nc.get(i * 4096 + j) || []) if (hy(x - n.x, z - n.z) < n.R + f) return n;
    return null;
  }
  const raio = (r, c) => (r.no.find(q => Math.abs(q.c - c) < 0.5) || { R: 12 }).R,
    // o ponto da rua cai dentro de um cruzamento (com folga)?
    perNo = (r, c, f) => r.no.some(q => Math.abs(q.c - c) < q.R + f),
    // largura no metro c: transicao suave onde muda de classe
    larg = (r, c) => r.w - (r.w - r.w0) * sv(1 - c / 26) - (r.w - r.w1) * sv(1 - (r.c[r.c.length - 1] - c) / 26);
  /* Lombadas: 3,7 m por 10 cm, da largura da rua. So onde ha casa dos dois lados ou no meio de um
     distrito, longe de cruzamento, rotula, ponte, portao e da oficina; nunca na BR. Sempre no mesmo lugar. */
  const LL = 3.7,
    LH = 0.1;
  function calombo(l, x, z) {
    let h = 0;
    for (const b of l) {
      const u = Math.abs((x - b.x) * b.tx + (z - b.z) * b.tz) / (LL / 2);
      u < 1 && (h = Math.max(h, LH * (1 - u * u) * sv((1 - u) * 6)));
    }
    return h;
  }
  function lombadas() {
    const poe = (r, c, dm) => {
        const [x, z, tx, tz, y, i] = naRua(r, c),
          a = naRua(r, c - 30),
          b = naRua(r, c + 30);
        if (LO.some(l => hy(l.x - x, l.z - z) < dm)) return 0;
        if (c < 34 || c > r.c[r.c.length - 1] - 34 || Math.abs(b[4] - a[4]) > 4.6 || a[2] * b[2] + a[3] * b[3] < 0.93) return 0;
        if (r.no.some(q => Math.abs(q.c - c) < q.R + 26 || (q.n.anel && Math.abs(q.c - c) < 95))) return 0;
        if (outra(x, z, r) < 9 || hy(x - 17, z) < 240 || noF(x, z) < 70 || naPlanta(x, z) || hy(x - 730, z + 2365) < 110) return 0;
        for (let m = -4; m <= 4; m++) if (r.b[i + m]) return 0;
        LO.push({ r, c, x, z, tx, tz, w: r.w, a: !cidade(x, z) });
        return 1;
      },
      casas = (r, c) => {
        // casas perto, de cada lado
        const [x, z, tx, tz] = naRua(r, c),
          n = [0, 0];
        for (let i = Math.floor(x / CE) - 1; i <= Math.floor(x / CE) + 1; i++)
          for (let j = Math.floor(z / CE) - 1; j <= Math.floor(z / CE) + 1; j++)
            for (const b of pre.get(i * 4096 + j) || []) {
              const u = (b.x - x) * tx + (b.z - z) * tz,
                v = (b.z - z) * tx - (b.x - x) * tz;
              Math.abs(u) < 42 && Math.abs(v) < 30 && n[v > 0 ? 1 : 0]++;
            }
        return Math.min(...n);
      };
    // distritos primeiro
    for (const [nm, x, z] of D.l) {
      if (/^Conc|^Ponte|^Trevo/.test(nm)) continue;
      const q = olha(x, z, 0),
        s = q.b;
      if (!s || s.r.k == 0 || s.r.t) continue;
      const c = s.r.c[s.i] + q.t * (s.r.c[s.i + 1] - s.r.c[s.i]);
      for (const d of [1, -1]) for (let k = 70; k < 330 && !poe(s.r, c + d * k, 110); k += 12);
    }
    for (const r of R) {
      if (r.k < 1 || r.t || /^Rótula/.test(r.n)) continue;
      for (let c = 40; c < r.c[r.c.length - 1] - 40; c += 14) {
        const [x, z] = naRua(r, c);
        casas(r, c) > 1 && poe(r, c, hy(x - D.c[0], z - D.c[1]) < 1700 ? 330 : 190);
      }
    }
    // o trecho guarda a lombada que passa por ele
    for (const l of LO) for (let i = 0; i < l.r.ids.length - 1; i++) if (l.r.c[i] < l.c + 3 && l.r.c[i + 1] > l.c - 3) (l.r.lo ||= new Map()).set(i, [...(l.r.lo.get(i) || []), l]);
    for (const L of cel.values()) for (const s of L) s.r.lo && (s.l = s.r.lo.get(s.i));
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
    for (const [x, z, w, p, S, gi] of [...BATE_F, ...[...BATE_S, ...BATE_R, ...BATE_C].map(k => [...k.slice(0, 4), 1, k[4] || 0])]) {
      const [X, Z] = S ? emS(x, z) : emF(x, z),
        an = Math.atan2(S ? oz - uz : -D.fab[3], S ? ux - ox : D.fab[2]) + (gi || 0),
        b = { x: X, z: Z, w, p, c: Math.cos(an), s: Math.sin(an), r: hy(w, p) / 2 };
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
  const S = { u: 0, h: 0, b: null, d: 0, t: 0, m: 0 }; // m: rua mais baixa ali por perto
  let selo = 0,
    alc = 18; // ate onde um ponto do terreno ainda puxa a pista
  function olha(x, z, ponte) {
    selo++;
    let W = 0,
      Hh = 0,
      Wt = 0,
      Ht = 0,
      ua = 1e9, // beira do asfalto mais perto
      pb = 0,
      mu = 1e9,
      md = 1e9;
    S.b = null;
    S.m = 1e9;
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
            u < alc && h < S.m && (S.m = h);
            if (s.p && (h > yv + 2.6 || d > s.r.w + (s.r.t ? 1.7 : 0.6))) continue;
            // passou da ponta da rua: perde a vez aos poucos
            const o_ = (t == 0 && s.i == 0) || (t == 1 && s.i == s.r.ids.length - 2) ? Math.abs(((x - s.x) * ex + (z - s.z) * ez) / Math.sqrt(ex * ex + ez * ez || 1) - t * Math.sqrt(ex * ex + ez * ez)) : 0;
            // quem esta mais no meio manda; ponta de trecho emendado quase nao conta
            const w = ((s.p ? 1e4 : 1) * ((t == 0 && s.i > 0) || (t == 1 && s.i < s.r.ids.length - 2) ? 1e-3 : 1)) / ((0.3 + u) ** 3 * (0.15 + Math.min(1, d / s.r.w)) ** 4 * (1 + o_) ** 3);
            s.r.t ? ((Wt += w), (Ht += w * h)) : ((W += w), (Hh += w * h), !s.p && u < ua && (ua = u));
            s.p && (pb = 1);
            const e_ = d / s.r.w + (s.r.t && !s.p ? 1 : 0); // dentro do asfalto, a terra que passa por baixo nao conta
            (u < mu || (u == mu && e_ < md)) && ((mu = u), (md = e_), (S.b = s), (S.d = d), (S.t = t));
          }
      }
    // linha de chao que encosta no asfalto chega na altura dele
    const ft = pb ? 1 : sv(ua / 5);
    ((W += Wt * ft), (Hh += Ht * ft));
    S.u = mu;
    S.h = W ? Hh / W : 0;
    return S;
  }
  // rios do interior: linha com a altura da agua. Devolve distancia, altura e meia largura
  const RIOS = [],
    celR = new Map(),
    Q_ = { d: 99, y: 0, w: 0 };
  function montaRios(a) {
    for (const [hw, nm, l, no] of a.r || []) {
      const p = [];
      for (let i = 0; i < l.length; i += 3) p.push([l[i] / 10, l[i + 1] / 10, l[i + 2] / 100]);
      const r = { w: hw / 10 - 1.1, n: nm < 0 ? '' : a.n[nm], p, no };
      RIOS.push(r);
      for (let i = 0; i + 1 < p.length; i++) {
        const [x, z] = p[i], [X, Z] = p[i + 1], s = { r, i };
        for (let u = Math.floor((Math.min(x, X) - 34) / CE); u <= Math.floor((Math.max(x, X) + 34) / CE); u++)
          for (let v = Math.floor((Math.min(z, Z) - 34) / CE); v <= Math.floor((Math.max(z, Z) + 34) / CE); v++) { const k = u * 4096 + v; (celR.get(k) || celR.set(k, []).get(k)).push(s); }
      }
    }
  }
  // na ponta o rio afina e some no mato
  const afina = (r, c) => sv(Math.min(c, r.p.length - 1 - c) / 2.5);
  function rio(x, z) {
    Q_.d = 99;
    for (const { r, i } of celR.get(Math.floor(x / CE) * 4096 + Math.floor(z / CE)) || []) {
      const a = r.p[i], b = r.p[i + 1], ex = b[0] - a[0], ez = b[1] - a[1],
        t = lim(((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez || 1), 0, 1),
        d = hy(x - a[0] - ex * t, z - a[1] - ez * t);
      d < Q_.d && ((Q_.d = d), (Q_.y = a[2] + (b[2] - a[2]) * t), (Q_.w = r.w * afina(r, i + t)));
    }
    return Q_;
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
    // leito do rio; em cima da ponte quem manda e a pista
    if (celR.size && !(q.b && q.b.p)) {
      const k = rio(x, z);
      if (k.d < 40 && k.w > 0.6) {
        const f = k.y - 1.5;
        if (n > f) {
          const b = 4 + (Math.min(22, Math.max(4, (n - k.y) * 1.5)) - 4) * (q.b ? sv((q.u - 2) / 14) : 1);
          n = f + (n - f) * sv((k.d - k.w - 0.6) / b);
        }
      }
    }
    const lg = NIV && lagoS(x, z);
    lg && (n = Math.min(n, NIV[lg - 1] - 1.6));
    const m = noF(x, z);
    if (m < 16) n += (D.fab[4] - n) * sv(1 - m / 16) * (q.b ? sv((q.u - 1) / 5) : 1);
    const l = lote(x, z);
    l < 42 && x < 17 && (n *= 1 - (1 - sv(l / 42)) * (q.b ? sv((q.u - 1) / 8) : 1));
    n = RO.nivel(x, z, n, q.b ? q.u : 99, q.b ? q.h : null);
    return q.b && q.b.l && q.u < 0.6 ? n + calombo(q.b.l, x, z) * sv(1 - q.u / 0.6) : n;
  }
  // cidades e vilas em volta: x, z, raio, nome
  const TI = [2280, -8984];
  let tor = null;
  const vila = (x, z, m = 0) => {
      for (const t of D.t || []) {
        const r = t[2] + m,
          a = x - t[0],
          b = z - t[1];
        if (a < r && a > -r && b < r && b > -r && a * a + b * b < r * r) return t;
      }
      return null;
    },
    cidade = (x, z) => hy(x - D.c[0], z - D.c[1]) < 1350 || !!vila(x, z),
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
      A_ = (a, b) => a + R_() * (b - a),
      rep = t => ((t.wrapS = t.wrapT = THREE.RepeatWrapping), (t.anisotropy = LEVE ? 2 : 8), t),
      pn = k => ({ polygonOffset: true, polygonOffsetFactor: k, polygonOffsetUnits: k }),
      rua = (m, k = -3) => new THREE.MeshStandardMaterial({ map: m, roughness: 0.86, ...pn(k) }),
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
      /* pistas lado a lado num papel so, 12 m de comprido: rodovia com central seccionada,
         rodovia com central dupla, avenida e rua lisa */
      rod: rua(
        rep(
          tex(1024, 512, (c, w, h) => {
            ((c.fillStyle = '#5b5a58'), c.fillRect(0, 0, w, h));
            // manchas largas, que emendam em cima e embaixo
            for (let i = 0; i < 150; i++) {
              const x = R_() * w,
                y = R_() * h,
                r = A_(14, 60),
                k = R_() < 0.5 ? '30,30,31' : '132,128,120';
              for (const o of [-h, 0, h]) {
                const g = c.createRadialGradient(x, y + o, 0, x, y + o, r);
                (g.addColorStop(0, `rgba(${k},.06)`), g.addColorStop(1, `rgba(${k},0)`), (c.fillStyle = g), c.fillRect(x - r, y + o - r, r * 2, r * 2));
              }
            }
            for (let p = 0; p < 4; p++) {
              const X = p * 256;
              // trilha de pneu: duas por mao, sem borda dura
              for (const f of [0.17, 0.35, 0.65, 0.83]) {
                const g = c.createLinearGradient(X + (f - 0.055) * 256, 0, X + (f + 0.055) * 256, 0);
                (g.addColorStop(0, 'rgba(24,24,26,0)'), g.addColorStop(0.5, `rgba(24,24,26,${p == 3 ? 0.12 : 0.2})`), g.addColorStop(1, 'rgba(24,24,26,0)'), (c.fillStyle = g), c.fillRect(X + (f - 0.055) * 256, 0, 0.11 * 256, h));
              }
              // poeira na beira
              for (const [a, b] of [[0, 20], [256, 236]]) {
                const g = c.createLinearGradient(X + a, 0, X + b, 0);
                (g.addColorStop(0, p > 1 ? 'rgba(146,138,124,.5)' : 'rgba(120,104,84,.42)'), g.addColorStop(1, 'rgba(130,120,104,0)'), (c.fillStyle = g), c.fillRect(X + Math.min(a, b), 0, 20, h));
              }
            }
            for (let i = 0; i < 21000; i++) ((c.fillStyle = `rgba(${R_() < 0.55 ? '18,18,20' : '186,182,172'},${R_() * 0.2})`), c.fillRect(R_() * w, R_() * h, R_() < 0.8 ? 1 : 2, R_() < 0.7 ? 1 : 2));
            const f = (x, l, y0, y1, k) => {
              ((c.fillStyle = k), c.fillRect(x, y0, l, y1 - y0));
              // tinta gasta
              for (let i = 0; i < (y1 - y0) * 0.5; i++) ((c.fillStyle = `rgba(80,79,76,${R_() * 0.55})`), c.fillRect(x + R_() * l, y0 + R_() * (y1 - y0), 1, 2));
            };
            for (const p of [0, 1]) (f(p * 256 + 13, 3.4, 0, h, '#e6e2d6'), f(p * 256 + 239.6, 3.4, 0, h, '#e6e2d6'));
            f(126, 4, 60, 60 + 171, '#dcae2c');
            for (const X of [256, 512]) (f(X + 123.6, 3, 0, h, '#dcae2c'), f(X + 129.6, 3, 0, h, '#dcae2c'));
          }),
        ),
      ),
      cz: rua(
        rep(
          tex(256, 256, (c, w, h) => {
            ((c.fillStyle = '#585755'), c.fillRect(0, 0, w, h));
            for (let i = 0; i < 40; i++) {
              const x = R_() * w,
                y = R_() * h,
                r = A_(14, 44),
                k = R_() < 0.6 ? '30,30,31' : '132,128,120';
              for (const a of [-w, 0, w]) for (const o of [-h, 0, h]) {
                const g = c.createRadialGradient(x + a, y + o, 0, x + a, y + o, r);
                (g.addColorStop(0, `rgba(${k},.04)`), g.addColorStop(1, `rgba(${k},0)`), (c.fillStyle = g), c.fillRect(x + a - r, y + o - r, r * 2, r * 2));
              }
            }
            for (let i = 0; i < 5200; i++) ((c.fillStyle = `rgba(${R_() < 0.55 ? '18,18,20' : '186,182,172'},${R_() * 0.2})`), c.fillRect(R_() * w, R_() * h, R_() < 0.8 ? 1 : 2, R_() < 0.7 ? 1 : 2));
          }),
        ),
        -2,
      ),
      // tinta, remendo e lombada: so cor
      faixa: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, ...pn(-5) }),
      a18: new THREE.MeshStandardMaterial({
        roughness: 0.55,
        alphaTest: 0.5,
        map: tex(128, 128, (c, w) => {
          const l = (r, k) => ((c.fillStyle = k), c.beginPath(), c.moveTo(64, 64 - r), c.lineTo(64 + r, 64), c.lineTo(64, 64 + r), c.lineTo(64 - r, 64), c.closePath(), c.fill());
          (c.clearRect(0, 0, w, w), l(63, '#f2c21a'), l(57, '#16140f'), l(52, '#f2c21a'));
          ((c.fillStyle = '#16140f'), c.beginPath(), c.moveTo(30, 74), c.lineTo(44, 74), c.quadraticCurveTo(64, 40, 84, 74), c.lineTo(98, 74), c.lineTo(98, 80), c.lineTo(30, 80), c.closePath(), c.fill());
        }),
      }),
      /* linha de chao: terra roxa, duas trilhas batidas de pneu, cascalho solto no meio e na beira.
         tep e a mesma terra sem trilha, para patio e encontro de linhas */
      ter: rua(rep(tex(512, 512, (c, w, h) => terraT(c, w, h, 1, R_))), -1.5),
      tep: rua(rep(tex(512, 512, (c, w, h) => terraT(c, w, h, 0, R_))), -1),
      // capim em duas escalas, para nao se ver a emenda do papel
      chao: (m => (
        (m.onBeforeCompile = s => (s.fragmentShader = '#define FOSCO\n' + s.fragmentShader.replace('#include <map_fragment>', `
          vec3 pa = texture2D( map, vMapUv ).rgb, pb = texture2D( map, vMapUv * .113 + .37 ).rgb;
          float pk = pb.g - .66;
          diffuseColor.rgb *= pa * ( 1. + pk * 1.1 ) * vec3( 1. + pk * .5, 1., 1. - pk * .4 );`))), m
      ))(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, map: k_v0('pasto.webp', 1) })),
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
      longe: new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 1,
        map: rep(
          tex(64, 64, (c, w, h) => {
            ((c.fillStyle = '#fff'), c.fillRect(0, 0, w, h), (c.fillStyle = '#5a666e'), c.fillRect(18, 17, 28, 25), (c.fillStyle = '#dcd8cf'), c.fillRect(0, 60, w, 4));
          }),
        ),
      }),
    };
  }
  function terraT(c, w, h, tr, R_) {
    ((c.fillStyle = '#8a5c3e'), c.fillRect(0, 0, w, h));
    const man = (n, r0, r1, ks, al) => {
      for (let i = 0; i < n; i++) {
        const x = R_() * w,
          y = R_() * h,
          r = r0 + R_() * (r1 - r0),
          k = ks[(R_() * ks.length) | 0];
        for (const a of tr ? [0] : [-w, 0, w])
          for (const o of [-h, 0, h]) {
            const g = c.createRadialGradient(x + a, y + o, 0, x + a, y + o, r);
            (g.addColorStop(0, `rgba(${k},${al})`), g.addColorStop(1, `rgba(${k},0)`), (c.fillStyle = g), c.fillRect(x + a - r, y + o - r, r * 2, r * 2));
          }
      }
    };
    man(110, 20, 70, ['108,68,44', '160,116,84', '126,82,56'], 0.3);
    if (tr) {
      for (const f of [0.28, 0.72]) {
        const g = c.createLinearGradient((f - 0.12) * w, 0, (f + 0.12) * w, 0);
        (g.addColorStop(0, 'rgba(178,138,106,0)'), g.addColorStop(0.3, 'rgba(178,138,106,.62)'), g.addColorStop(0.7, 'rgba(178,138,106,.62)'), g.addColorStop(1, 'rgba(178,138,106,0)'), (c.fillStyle = g), c.fillRect((f - 0.12) * w, 0, 0.24 * w, h));
        // risco do pneu
        for (let i = 0; i < 130; i++) ((c.fillStyle = `rgba(92,46,26,${0.1 + R_() * 0.16})`), c.fillRect((f - 0.07 + R_() * 0.14) * w, R_() * h, 3, 26 + R_() * 60));
      }
    }
    // cascalho: solto no meio e nas beiras, pouco na trilha
    for (let i = 0; i < 5200; i++) {
      const x = R_(),
        t = tr ? Math.min(1, Math.min(Math.abs(x - 0.28), Math.abs(x - 0.72)) / 0.13) : 0.7;
      if (R_() > 0.25 + t * 0.75) continue;
      const q = 1 + R_() * 2.6;
      ((c.fillStyle = ['#a58a72', '#7d6a5b', '#c2ab92', '#5f3a26', '#b3805c'][(R_() * 5) | 0]), (c.globalAlpha = 0.35 + R_() * 0.5), c.fillRect(x * w, R_() * h, q, q * 0.8));
    }
    c.globalAlpha = 1;
    // capim falhado no meio
    if (tr) for (let i = 0; i < 170; i++) ((c.fillStyle = `rgba(${R_() < 0.5 ? '104,118,56' : '126,132,70'},.55)`), c.fillRect((0.44 + R_() * 0.12) * w, R_() * h, 3, 7 + R_() * 6));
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
    BARR = cor('#6b5a3c'),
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
    if (celR.size && rio(x, z).d < Q_.w + 15) return Q_.d < Q_.w + 3.5 ? BARR : MATO;
    const ro = RO.corEm(x, z);
    if (ro) return ro;
    if (S_ >= 0) return S_ == 2 ? GRM : PATIO;
    if (D.sadia && hy(x - D.sadia[0], z - D.sadia[1]) < 270) return CALC;
    const c = hy(x - D.c[0], z - D.c[1]);
    if (lote(x, z) < 4 || noF(x, z) < 4) return CALC;
    if (c < 520 && u < 30) return CALC;
    if (u < 60 && (c < 1500 || vila(x, z, 20))) return LOT_;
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
  // empurra para longe do asfalto a construcao que invade a rua; se nao couber, encolhe
  function afasta(b) {
    if (/Rodoviário/.test(b.n)) return;
    for (let v = 0; v < 7; v++) {
      let m = 99,
        mx = 0,
        mz = 0;
      for (const [i, j] of [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]]) {
        const x = b.x + (b.c * i * b.w + b.s * j * b.p) / 2,
          z = b.z + (b.c * j * b.p - b.s * i * b.w) / 2,
          d = outra(x, z, null);
        d < m && ((m = d), (mx = x), (mz = z));
      }
      if (m > 2.3) return;
      const q = olha(mx, mz).b;
      if (!q) return;
      const ex = q.X - q.x,
        ez = q.Z - q.z,
        t = lim(((b.x - q.x) * ex + (b.z - q.z) * ez) / (ex * ex + ez * ez || 1), 0, 1),
        dx = b.x - q.x - ex * t,
        dz = b.z - q.z - ez * t,
        l = hy(dx, dz) || 1,
        a = Math.min(4, 2.5 - m);
      ((b.x += (dx / l) * a), (b.z += (dz / l) * a));
      v > 2 && ((b.w = Math.max(5, b.w * 0.85)), (b.p = Math.max(5, b.p * 0.85)), (b.r = hy(b.w, b.p) / 2));
    }
  }
  function base(b) {
    if (b.y0 != null) return;
    afasta(b);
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
      const ab = y0 - b.y1 - CH - 0.8;
      quad(B.solo, [a[0], b.y1 + CH, a[1]], [c[0], b.y1 + CH, c[1]], [c[0], y0, c[1]], [a[0], y0, a[1]], ab > 1.8 ? cor('#8f8676') : CONC);
      // arrimo alto: pilares, vigas e fiadas de pedra
      if (ab > 1.8 && L > 9) {
        const dx = (c[0] - a[0]) / L,
          dz = (c[1] - a[1]) / L,
          tira = (s0, s1, h0, h1, o, k) => {
            const f = (u, y) => [a[0] + dx * u - dz * o, y, a[1] + dz * u + dx * o];
            quad(B.solo, f(s0, h0), f(s1, h0), f(s1, h1), f(s0, h1), k);
          },
          n = Math.max(2, Math.round(L / 5)),
          yb = b.y1 + CH;
        for (let y = y0 - 1.1; y > yb; y -= 0.75) tira(0, L, y, y + 0.07, 0.03, cor('#6f6759'));
        for (let t = 0; t <= n; t++) {
          const u = 0.25 + ((L - 0.5) * t) / n;
          tira(u - 0.25, u + 0.25, yb, y0, 0.12, CONC);
        }
        tira(0, L, y0 - 0.45, y0, 0.14, CONC);
      }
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
      cidL = (a, b) => hy(a * T + 128 - D.c[0], b * T + 128 - D.c[1]) < 1500 || !!vila(a * T + 128, b * T + 128, 120) || lote(a * T + 128, b * T + 128) < 300,
      cid = cidL(i, j),
      temR = (a, b) => RIOS.some(r => r.p.some(p => p[0] > a * T - 24 && p[0] < a * T + T + 24 && p[1] > b * T - 24 && p[1] < b * T + T + 24)),
      fin = (a, b) => cidL(a, b) || temR(a, b) || RO.F.some(f => Math.abs(f.cx - a * T - 128) < f.r + 128 && Math.abs(f.cz - b * T - 128) < f.r + 128),
      gro = fin(i, j) ? [fin(i - 1, j), fin(i + 1, j), fin(i, j - 1), fin(i, j + 1)].map(v => !v) : [0, 0, 0, 0], // vizinho de malha grossa
      naBorda = (x, z, f) => (gro[0] && x < x0 + f) || (gro[1] && x > x0 + T - f) || (gro[2] && z < z0 + f) || (gro[3] && z > z0 + T - f),
      C = cid || temR(i, j) || RO.F.some(f => Math.abs(f.cx - x0 - 128) < f.r + 128 && Math.abs(f.cz - z0 - 128) < f.r + 128) ? 8 : 16,
      N = T / C,
      B = { solo: buf(), dois: buf(), casa: buf(), apto: buf(), loja: buf(), galp: buf(), telha: buf(), rod: buf(), cz: buf(), ter: buf(), tep: buf(), faixa: buf(), a18: buf(), chao: buf() },
      R0 = sorte(i * 7919 + j * 104729 + 11);
    RO.materiais({ solo: M.solo, dois: M.dois, galp: M.galp, telha: M.telha, casa: M.casa, tep: M.tep, chao: M.chao, agua: M.agua });
    const usa = { get u() { return S.u; } };
    // terreno
    let hG;
    const VD = verde(tex);
    {
      const v = [],
        u = [],
        n = [],
        c = [],
        ix = [],
        h = (hG = new Float32Array((N + 1) * (N + 1)));
      for (let b = 0; b <= N; b++) {
        for (let a = 0; a <= N; a++) {
          const x = x0 + a * C,
            z = z0 + b * C;
          alc = naBorda(x, z, 0.1) ? 18 : C + 2;
          let y = chao(x, z);
          const us = S.u,
            hr = Math.min(S.h, S.m),
            e = 4,
            nx = nat(x - e, z) - nat(x + e, z),
            nz = nat(x, z - e) - nat(x, z + e),
            l = hy(nx, 8, nz);
          S.b && us < alc && (y = Math.min(y, hr) - 0.45);
          const dg = (naBorda(x, z, 0.1) ? 16 : C) * 1.45;
          S.b && us >= alc && us < dg && (y = Math.min(y, S.h - 0.45 + (0.42 * dg) / (dg - us)));
          noF(x, z) < 1 && (y = D.fab[4] - 0.3);
          RO.em(x, z, 1) && (y -= 0.3);
          x > LOTE[0] + 3 && x < 12 && z > -44 && z < 27 && (y = -1.6);
          h[b * (N + 1) + a] = y;
          (v.push(x, y + CH - 0.05, z), u.push(x / 7, z / 7), n.push(nx / l, 8 / l, nz / l), c.push(...corChao(x, z, us, hy(nx, nz) / 8)));
          if (a < N && b < N) {
            const m = b * (N + 1) + a;
            ix.push(m, m + N + 1, m + 1, m + 1, m + N + 1, m + N + 2);
          }
        }
        b % 8 == 7 && (yield);
      }
      for (let k = 1; k < N; k += 2)
        for (const [l, a, d] of [[0, k * (N + 1), N + 1], [1, k * (N + 1) + N, N + 1], [2, k, 1], [3, N * (N + 1) + k, 1]]) if (gro[l]) ((v[a * 3 + 1] = (v[(a - d) * 3 + 1] + v[(a + d) * 3 + 1]) / 2), (h[a] = v[a * 3 + 1] - CH + 0.05));
      g.add(malha({ v, u, n, c, ix }, M.chao));
      let ag = 0;
      for (const y of h) y < D.agua - 1.5 && ag++;
      if (ag) {
        const a = new THREE.Mesh(new THREE.PlaneGeometry(T, T).rotateX(-Math.PI / 2), M.agua);
        (a.position.set(x0 + 128, D.agua + CH, z0 + 128), g.add(a));
      }
    }
    for (const r of RIOS) agua(r, g, i, j);
    yield;
    // ruas
    let nq = 0;
    for (const s of q.s) {
      rua(s, B, C, cid, naBorda((s.x + s.X) / 2, (s.z + s.Z) / 2, 34) ? 16 : C);
      ++nq % 6 == 0 && (yield);
    }
    yield;
    const feitos = new Set();
    for (const n of q.j) {
      yield* miolo(n, B, feitos);
      yield;
    }
    for (const l of LO) if (Math.floor(l.x / T) == i && Math.floor(l.z / T) == j) (lomba(l, B), yield);
    let nb = 0;
    for (const b of q.b) {
      predio(b, B, R0);
      ++nb % 14 == 0 && (yield);
    }
    yield;
    // marcos e enfeites
    const d = criaMalha();
    quintais(q, B, g);
    yield;
    marcos(q, d, B, g, cid);
    postes(q, d);
    const av = [],
      ara = [];
    for (let k = 0; k < (LEVE ? 70 : 120) * (matoS(x0 + T / 2, z0 + T / 2) ? 2.4 : 1); k++) {
      const x = x0 + R0() * T,
        z = z0 + R0() * T,
        y = chao(x, z);
      if (S.u < 7 || lote(x, z) < 8 || noF(x, z) < 3 || RO.em(x, z, 3) || RO.entrada(x, z, 4) || RO.lavoura(x, z, 2) || naPlanta(x, z) || naRotula(x, z) || y < D.agua + 1 || dentro(x, z, 3)) continue;
      if (lagoS(x, z) || rio(x, z).d < Q_.w + 3) continue;
      const ms = matoS(x, z),
        m = ms || mato(x, z);
      if (!m && R0() > (cid ? 0.35 : 0.3)) continue;
      m && R0() < 0.22 ? ara.push([x, y + CH - 0.2, z, 1 + R0() * 0.7, R0() * 6.28, [0.85 + R0() * 0.3, 0.9 + R0() * 0.25, 0.85]]) : av.push([x, z, (m ? 1.1 : 0.8) + R0() * 0.8, y]);
    }
    if (!cid) {
      const L = [],
        ps = LEVE ? 11 : 8;
      for (let a = ps / 2; a < T; a += ps)
        for (let b = ps / 2; b < T; b += ps) {
          const x = x0 + a + (R0() - 0.5) * ps,
            z = z0 + b + (R0() - 0.5) * ps;
          const rd = rio(x, z).d - Q_.w;
          if (rd < 3) continue;
          if (!(rd < 17 || mato(x, z) || hy(nat(x - 4, z) - nat(x + 4, z), nat(x, z - 4) - nat(x, z + 4)) / 8 > 0.42)) continue;
          const y = chao(x, z);
          if (S.u < 5.5 || y < D.agua + 1 || RO.em(x, z, 5) || RO.entrada(x, z, 5) || RO.lavoura(x, z, 3) || dentro(x, z, 3) || naPlanta(x, z) || naRotula(x, z)) continue;
          L.push([x, y + CH, z, 0.85 + R0() * 0.6, R0() * 6.28, R0()]);
        }
      (yield, RO.mata(L, g));
      yield;
    }
    for (const f of RO.F) if (Math.floor(f.cx / T) == i && Math.floor(f.cz / T) == j) (RO.faz(f, g, av, chao), yield);
    for (const l of RO.V) if (Math.floor(l.cx / T) == i && Math.floor(l.cz / T) == j) (RO.planta(l, g, chao), yield);
    for (const r of R) if (eAnel(r) && Math.floor(P[r.ids[0] * 3] / T) == i && Math.floor(P[r.ids[0] * 3 + 1] / T) == j) (pintaAnel(r, B, g), yield);
    av.length && g.add(k_WS(av, CH));
    VD.poe('ara', ara, g);
    FRACO || MAX || VD.sombra([...av.map(([x, z, e, y]) => [x - 0.5 * e, y + CH, z - 0.5 * e, e * 2.7]), ...ara.map(([x, y, z, e]) => [x - 1, y + 0.2, z - 1, e * 3.6])].map(([x, y, z, r]) => [x, Math.max(chao(x, z) + CH, y - 2) + 0.02, z, r, (chao(x - 2, z) - chao(x + 2, z)) / 4, (chao(x, z - 2) - chao(x, z + 2)) / 4]), g);
    yield;
    yield* capim(q, x0, z0, hG, R0, g);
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
    avisos(g, i, j);
    return g;
  }
  // capim alto na beira da estrada, da cor do pasto de tras
  function* capim(q, x0, z0, h, R0, g) {
    const N = Math.round(Math.sqrt(h.length)) - 1,
      C = T / N,
      L = [],
      ps = FRACO ? 4 : MAX ? 0.9 : 1.5;
    let n = 0;
    for (const s of q.s) {
      const dx = s.X - s.x,
        dz = s.Z - s.z,
        l = hy(dx, dz);
      for (let t = R0() * ps; t < l; t += ps)
        for (const a of [-1, 1]) {
          const o = s.r.w + (s.r.t ? 1.3 : 2.6) + R0() * R0() * R0() * 11,
            x = s.x + (dx * t) / l - (dz / l) * a * o,
            z = s.z + (dz * t) / l + (dx / l) * a * o,
            u = (x - x0) / C,
            v = (z - z0) / C;
          if (++n % 60 == 0) yield;
          if (u < 0 || v < 0 || u >= N || v >= N) continue;
          const y = chao(x, z);
          if (S.u < (s.r.t ? 1 : 2.2) || y < D.agua + 0.5) continue;
          const c = corChao(x, z, S.u, 0.1);
          if (c[1] < c[0] * 0.72 || c == GRM || c == CALC || c == PATIO || rio(x, z).d < Q_.w + 2 || RO.em(x, z, 1) || RO.entrada(x, z, 2) || RO.lavoura(x, z, 1) || lote(x, z) < 2 || dentro(x, z, 1) || naPlanta(x, z) || naRotula(x, z)) continue;
          const i = Math.floor(u),
            j = Math.floor(v),
            f = u - i,
            e = v - j,
            k = j * (N + 1) + i,
            b = (h[k] * (1 - f) + h[k + 1] * f) * (1 - e) + (h[k + N + 1] * (1 - f) + h[k + N + 2] * f) * e,
            m = 1.25 + R0() * 0.6;
          L.push([x, Math.max(b, y) + CH, z, 0.5 + R0() * R0() * 0.9, R0() * 3, [c[0] * m * 1.25, c[1] * m, c[2] * m]]);
        }
    }
    VD_(L, g);
  }
  const VD_ = (L, g) => verde(tex).poe('cap', L, g);
  /* Cruzamento: cada rua da um campo de distancia; ruas ligadas se fundem com curva. O campo e a
     grade valem para o mapa todo, entao cruzamentos vizinhos combinam sem calombo. Asfalto e terra
     sao dois campos separados: a terra encosta no asfalto e entra um pouco por baixo dele, e a rua
     que passa direto (n.pas) fica com a pista e a faixa inteiras. */
  const G_ = 2,
    ENTRA = 0.45; // quanto o remendo entra por baixo da pista
  // devolve f(X, Z) -> [asfalto, tudo, asfalto que passa direto]; negativo e dentro
  function campoN(n, so) {
    const RA = n.R,
      L = new Map(),
      vis = new Set();
    for (let i = Math.floor((n.x - RA - 16) / CE); i <= Math.floor((n.x + RA + 16) / CE); i++)
      for (let j = Math.floor((n.z - RA - 16) / CE); j <= Math.floor((n.z + RA + 16) / CE); j++)
        for (const s of cel.get(i * 4096 + j) || []) {
          if (vis.has(s) || s.r.balao || (so && !n.b.some(b => b.r == s.r))) continue;
          vis.add(s);
          const ex = s.X - s.x,
            ez = s.Z - s.z,
            t = lim(((n.x - s.x) * ex + (n.z - s.z) * ez) / (ex * ex + ez * ez || 1), 0, 1);
          // ponte por cima fica de fora; ponte no mesmo nivel conta
          if (s.p && Math.abs(P[s.r.ids[s.i] * 3 + 2] * (1 - t) + P[s.r.ids[s.i + 1] * 3 + 2] * t - P[n.i * 3 + 2]) > 2.5) continue;
          if (hy(n.x - s.x - ex * t, n.z - s.z - ez * t) > RA + 15) continue;
          (L.get(s.r) || L.set(s.r, []).get(s.r)).push(s);
        }
    const vz = so ? [n] : nos.filter(q => q.R && hy(q.x - n.x, q.z - n.z) < q.R + RA + 6),
      rs = [...L].map(([r, ss]) => ({ r, ss, d: 99, D: 99, x: 0, z: 0, p: n.pas && n.pas.some(b => b.r == r) })),
      par = []; // ruas ligadas: so elas fazem esquina
    for (let i = 0; i < rs.length; i++)
      for (let j = i + 1; j < rs.length; j++) {
        const V = vz.filter(q => q.b.some(b => b.r == rs[i].r) && q.b.some(b => b.r == rs[j].r));
        // rua que acaba no meio de outra: a esquina existe so do lado em que ela chega
        const la = V.map(q => {
          const [a, b] = [i, j].map(k => q.b.filter(b => b.r == rs[k].r));
          if (a.length == b.length || Math.min(a.length, b.length) > 1) return null;
          const [e, m] = a.length == 1 ? [a[0], j] : [b[0], i],
            u = naRua(e.r, e.c + e.d * 12),
            v = naRua(rs[m].r, (a.length == 1 ? b : a)[0].c);
          return [rs[m], (u[0] - q.x) * v[3] - (u[1] - q.z) * v[2] > 0 ? 1 : -1];
        });
        V.length && par.push([rs[i], rs[j], V, rs[i].r.t || rs[j].r.t ? 1 : 0, la]);
      }
    const ba = vz.filter(q => q.fim).map(q => [q, rs.find(k => k.r == q.b[0].r)]).filter(q => q[1]),
      o_ = [99, 99, 99];
    return (X, Z) => {
      let A = 99,
        T_ = 99,
        Pa = 99;
      for (const k of rs) {
        let d = 1e9,
          q = null,
          o = 0,
          t_ = 0;
        for (const s of k.ss) {
          const ex = s.X - s.x,
            ez = s.Z - s.z,
            l2 = ex * ex + ez * ez || 1,
            u = ((X - s.x) * ex + (Z - s.z) * ez) / l2,
            t = lim(u, 0, 1),
            e = hy(X - s.x - ex * t, Z - s.z - ez * t);
          e < d && ((d = e), (q = s), (t_ = t), (o = (u < 0 && s.i == 0) || (u > 1 && s.i == k.r.ids.length - 2) ? Math.abs(u - t) * Math.sqrt(l2) : 0));
        }
        const l = hy(q.X - q.x, q.Z - q.z) || 1,
          w = larg(k.r, k.r.c[q.i] + t_ * (k.r.c[q.i + 1] - k.r.c[q.i])),
          // a pista desenhada acaba reta na ponta
          m_ = k.r.c[q.i] + t_ * (k.r.c[q.i + 1] - k.r.c[q.i]),
          c = o ? Math.max(Math.sqrt(Math.max(0, d * d - o * o)) - w, o) : Math.max(d - w, k.r.f0 ? -m_ : -99, k.r.f1 ? m_ - k.r.c[k.r.c.length - 1] : -99);
        // depois da ponta a rua nao empurra a esquina do outro lado
        ((k.D = d - w + o * 3), (k.x = (q.X - q.x) / l), (k.z = (q.Z - q.z) / l), (k.s = (X - q.x) * k.z - (Z - q.z) * k.x));
        k.r.t ? (T_ = Math.min(T_, k.D)) : (A = Math.min(A, c));
        k.p && (Pa = Math.min(Pa, c));
      }
      for (const [i, j, V, t, la] of par) {
        const a = i.D,
          b = j.D;
        if (a > n.K || b > n.K) continue;
        // a curva da esquina morre antes da borda, onde a fita da rua comeca
        let fo = 0;
        V.forEach((q, m) => (t ? q.ter : q.asf) && !(la[m] && la[m][0].s * la[m][1] < 0) && (fo = Math.max(fo, sv((q.R - 0.8 - hy(X - q.x, Z - q.z)) / 5))));
        if (!fo) continue;
        // quanto mais lado a lado, menor a curva
        const K_ = 1.5 + (n.K - 1.5) * sv((0.985 - Math.abs(i.x * j.x + i.z * j.z)) / 0.2),
          k = Math.max(0, K_ - Math.abs(a - b)) / K_,
          v = Math.min(a, b) - ((k * k * K_) / 4) * fo;
        t ? (T_ = Math.min(T_, v)) : (A = Math.min(A, v));
      }
      for (const [q, k] of ba) {
        const b = hy(X - q.x, Z - q.z) - q.fim,
          c = Math.max(0, 6 - Math.abs(k.D - b)) / 6,
          v = Math.min(k.D, b) - c * c * 1.5;
        k.r.t ? (T_ = Math.min(T_, v)) : (A = Math.min(A, v));
      }
      ((o_[0] = A), (o_[1] = Math.min(A, T_)), (o_[2] = Pa));
      return o_;
    };
  }
  // o campo dos ultimos cruzamentos fica guardado: a beira das ruas pergunta muitas vezes
  const camp = new Map();
  function campoP(n) {
    let f = camp.get(n);
    if (!f) (camp.size > 24 && camp.delete(camp.keys().next().value), camp.set(n, (f = campoN(n))));
    return f;
  }
  function* miolo(n, B, feitos) {
    const RA = n.R,
      f = campoP(n),
      a0 = Math.floor((n.x - RA) / G_),
      b0 = Math.floor((n.z - RA) / G_),
      N = Math.ceil((2 * RA) / G_) + 1,
      W = N + 1,
      F_ = new Float32Array(W * W * 3).fill(99);
    let c_ = 0;
    for (let j = 0; j <= N; j++) {
      for (let i = 0; i <= N; i++) hy((a0 + i) * G_ - n.x, (b0 + j) * G_ - n.z) < RA + 4 && F_.set(f((a0 + i) * G_, (b0 + j) * G_), (j * W + i) * 3);
      ++c_ % 5 == 0 && (yield);
    }
    // [malha, campo de fora, campo por cima]
    const fim = n.fim ? n.b[0].r : null,
      cam = [];
    (n.asf || (fim && !fim.t)) && cam.push([B.cz, 0, n.pas && n.pas.length ? 2 : -1]);
    (n.ter || (fim && fim.t)) && cam.push([B.tep, 1, 0]);
    for (const [m, ka, kb] of cam) {
      const cal = !ka && cidC(n.x, n.z) && !n.b.every(b => b.r.k == 0),
        id = new Map(),
        vert = p => {
          const k = Math.round(p[0] * 20) * 1e6 + Math.round(p[1] * 20);
          let i = id.get(k);
          if (i == null) {
            i = m.v.length / 3;
            (m.v.push(p[0], chao(p[0], p[1]) + CH + 0.03 - 0.09 * lim(-p[3] / ENTRA, 0, 1), p[1]), m.n.push(0, 1, 0), m.u.push(p[0] / 9, p[1] / 9), id.set(k, i));
          }
          return i;
        },
        corta = (po, e, lim_, s_) => {
          // fica com o lado negativo de s_ * (campo - limite)
          const o = [];
          for (let k = 0; k < po.length; k++) {
            const p = po[k],
              q = po[(k + 1) % po.length],
              a = s_ * (p[e] - lim_),
              b = s_ * (q[e] - lim_);
            a < 0 && o.push(p);
            if (a < 0 != b < 0) {
              const t = a / (a - b);
              o.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, e == 2 ? 0 : p[2] + (q[2] - p[2]) * t, p[3] + (q[3] - p[3]) * t, e == 2 ? (a < 0 ? 1 : 2) : 0]);
            }
          }
          return o;
        },
        dir = p => {
          // para fora do asfalto
          const e = 0.4,
            x = f(p[0] + e, p[1])[ka] - f(p[0] - e, p[1])[ka],
            z = f(p[0], p[1] + e)[ka] - f(p[0], p[1] - e)[ka],
            l = hy(x, z) || 1;
          return [p[0], m.v[vert(p) * 3 + 1], p[1], x / l, z / l];
        };
      for (let j = 0; j < N; j++) {
        for (let i = 0; i < N; i++) {
          const cx = (a0 + i + 0.5) * G_,
            cz = (b0 + j + 0.5) * G_,
            kc = ((a0 + i) * 65536 + b0 + j) * 2 + ka;
          if (hy(cx - n.x, cz - n.z) > RA || feitos.has(kc)) continue;
          let o = [[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]].map(([p, q]) => {
            const k = (q * W + p) * 3;
            return [(a0 + p) * G_, (b0 + q) * G_, F_[k + ka], kb < 0 ? 0 : F_[k + kb], 0];
          });
          if (o.every(p => p[2] >= 0) || (kb >= 0 && o.every(p => p[3] <= -ENTRA))) continue;
          const int = kb < 0 || o.every(p => p[3] > -ENTRA);
          int ? feitos.add(kc) : (o = corta(o, 3, -ENTRA, -1));
          o = corta(o, 2, 0, 1);
          if (o.length < 3) continue;
          const ix = o.map(vert);
          for (let k = 1; k + 1 < ix.length; k++) m.ix.push(ix[0], ix[k], ix[k + 1]);
          // calcada pela esquina
          if (!cal) continue;
          for (let k = 0; k < o.length; k++) {
            if (o[k][4] != 1) continue;
            const p = dir(o[k]),
              q = dir(o[(k + 1) % o.length]),
              fo = (a, d, y) => [a[0] + a[3] * d, a[1] + y, a[2] + a[4] * d];
            if (emLote(p[0], p[2]) || f(p[0] + p[3] * 1.4, p[2] + p[4] * 1.4)[1] < 0.3 || f(q[0] + q[3] * 1.4, q[2] + q[4] * 1.4)[1] < 0.3) continue;
            (quad(B.solo, fo(q, 0, 0.12), fo(p, 0, 0.12), fo(p, 2, 0.14), fo(q, 2, 0.14), CAL), quad(B.solo, fo(q, 0, -0.1), fo(p, 0, -0.1), fo(p, 0, 0.12), fo(q, 0, 0.12), GUIA));
          }
        }
        ++c_ % 3 == 0 && (yield);
      }
    }
    n.asf && pintura(n, B);
  }
  // boca das ruas que encostam em r no cruzamento q: [de, ate] em metros, de cada lado
  function bocas(r, q) {
    if (q.bo) return q.bo;
    const f = campoN(q.n, 1),
      M_ = r.c[r.c.length - 1];
    q.bo = [-1, 1].map(L => {
      let a = 1e9,
        b = -1e9;
      for (let c = Math.max(0, q.c - q.R); c <= Math.min(M_, q.c + q.R); c += 1) {
        const [x, z, tx, tz] = naRua(r, c),
          o = (larg(r, c) + 0.8) * L;
        f(x - tz * o, z + tx * o)[1] < 0 && ((a = Math.min(a, c)), (b = Math.max(b, c)));
      }
      return [a, b];
    });
    return q.bo;
  }
  const cidC = (x, z) => hy(x - D.c[0], z - D.c[1]) < 1500 || !!vila(x, z, 10),
    emLote = (x, z) => x < 17.4 && z > -34 && z < 14,
    BRA = cor('#dedacd'),
    AMA = cor('#d9ab24'),
    PRE = cor('#1d1d1e');
  // flechas, linhas e placas da rotula r (a rua do anel)
  const eAnel = r => /^Rótula/.test(r.n || '') && r.ids.length > 9;
  function pintaAnel(r, B, g) {
    const xs = [...new Set(r.ids)].map(i => [P[i * 3], P[i * 3 + 1]]),
      x = (Math.min(...xs.map(q => q[0])) + Math.max(...xs.map(q => q[0]))) / 2,
      z = (Math.min(...xs.map(q => q[1])) + Math.max(...xs.map(q => q[1]))) / 2,
      rad = xs.reduce((s, q) => s + hy(q[0] - x, q[1] - z), 0) / xs.length,
      sad = r.n == 'Rótula da Sadia',
      entra = [],
      meio = [];
    for (const n of nos)
      if (r.ids.includes(n.i))
        for (const b of n.b) {
          if (b.r == r || /^Rótula/.test(b.r.n || '') || b.r.t) continue;
          const mu = b.r.mu,
            L = b.d > 0 ? b.r.c[b.r.c.length - 1] - b.c : b.c;
          if (L < 9) continue;
          // anda pelo braco ate sair do anel
          let s = 1;
          while (s < L - 1 && hy(naRua(b.r, b.c + b.d * s)[0] - x, naRua(b.r, b.c + b.d * s)[1] - z) < rad + r.w + 0.7) s += 0.5;
          const q = naRua(b.r, b.c + b.d * s);
          (!mu || b.d < 0) && entra.push([q[0], q[1], -q[2] * b.d, -q[3] * b.d, b.r.w - 0.2, mu ? 0 : 1]);
          if (mu && L > 25) { const m = naRua(b.r, b.c + b.d * Math.min(L * 0.62, s + 9)); meio.push([m[0], m[1], m[2], m[3]]); }
        }
    if (!entra.length) return;
    rotula({ tex, chao: (x, z) => chao(x, z) + CH, g, o: { x, z, rad, w: r.w }, entra, meio, sadia: sad, tri: (a, b, c, d, k) => {
      const n = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
      n < 0 ? quad(B.faixa, a, d, c, b, BRA) : quad(B.faixa, a, b, c, d, BRA);
    } });
  }
  // tinta no chao: retangulo de c0 a c1 na rua, de o0 a o1 para o lado
  function tinta(B, r, c0, c1, o0, o1, k) {
    const a = naRua(r, c0),
      b = naRua(r, c1),
      p = (q, o) => [q[0] - q[3] * o, chao(q[0] - q[3] * o, q[1] + q[2] * o) + CH + 0.045, q[1] + q[2] * o];
    if (c0 > c1) return tinta(B, r, c1, c0, o0, o1, k);
    if (o0 > o1) [o0, o1] = [o1, o0];
    quad(B.faixa, p(a, o0), p(a, o1), p(b, o1), p(b, o0), k);
  }
  // letras de PARE em tiras: x0 x1 y0 y1 numa caixa de 1 por 1
  const PARE = [
    [[0, 0.24, 0, 1], [0.24, 1, 0.84, 1], [0.76, 1, 0.5, 0.84], [0.24, 0.76, 0.42, 0.58]],
    [[0, 0.24, 0, 1], [0.76, 1, 0, 1], [0.24, 0.76, 0.84, 1], [0.24, 0.76, 0.42, 0.58]],
    [[0, 0.24, 0, 1], [0.24, 1, 0.84, 1], [0.76, 1, 0.5, 0.84], [0.24, 0.76, 0.42, 0.58], [0.6, 0.86, 0, 0.42]],
    [[0, 0.24, 0, 1], [0.24, 1, 0.84, 1], [0.24, 1, 0, 0.16], [0.24, 0.8, 0.42, 0.58]],
  ];
  function pintura(n, B) {
    if (n.fim) return;
    const cen = hy(n.x - D.c[0], n.z - D.c[1]),
      fx = cen < 620 && !n.anel && n.b.some(b => b.r.k < 3) && n.i % 3 != 1,
      // quem para: a rua menor; se todas iguais, a que acaba aqui
      ks = n.b.map(b => b.r.k),
      mx = Math.max(...ks),
      mn = Math.min(...ks);
    for (const b of n.b) {
      const { r, d } = b,
        s0 = n.R + 0.6,
        L = d > 0 ? r.c[r.c.length - 1] - b.c : b.c;
      if (r.t || L < s0 + 14 || r.no.some(q => q.n != n && (q.c - b.c) * d > 0 && Math.abs(q.c - b.c) < s0 + q.R + 8) || /^Rótula/.test(r.n)) continue;
      const w = r.w - 0.35,
        c = s => b.c + d * s;
      let s = s0;
      if (fx) {
        for (let o = -w + 0.2; o < w - 0.3; o += 0.85) tinta(B, r, c(s), c(s + 3), o, o + 0.42, BRA);
        s += 4.2;
      }
      const para = n.anel || (mx > mn ? r.k == mx : n.b.filter(q => q.r == r).length == 1) || (fx && n.b.length > 3);
      if (!para) {
        fx && tinta(B, r, c(s), c(s + 0.4), d > 0 ? -0.15 : 0.15, d > 0 ? -w : w, BRA);
        continue;
      }
      // quem chega no cruzamento anda contra o sentido do braco: mao direita dele
      const l = d > 0 ? -1 : 1;
      if (n.anel) for (let o = 0.3; o < w - 0.3; o += 0.9) tinta(B, r, c(s), c(s + 0.35), l * o, l * (o + 0.5), BRA);
      else {
        tinta(B, r, c(s), c(s + 0.4), l * 0.15, l * w, BRA);
        if (!cidade(n.x, n.z) && r.k > 2) continue;
        const la = Math.min(0.62, (w - 0.9) / 5.2),
          x0 = w / 2 - la * 2.5;
        PARE.forEach((g, i) => {
          // lido por quem vem: esquerda dele fica perto do eixo
          for (const [a, e, y0, y1] of g) tinta(B, r, c(s + 1.6 + (1 - y1) * 2.2), c(s + 1.6 + (1 - y0) * 2.2), l * (x0 + (i * 1.3 + a) * la), l * (x0 + (i * 1.3 + e) * la), BRA);
        });
      }
    }
  }
  // lombada pintada e as duas placas antes dela
  function lomba(l, B) {
    const N = 6,
      w = larg(l.r, l.c) - 0.05,
      e = 0.55,
      p = (u, o) => {
        const x = l.x + l.tx * u - l.tz * o,
          z = l.z + l.tz * u + l.tx * o;
        return [x, chao(x, z) + CH + 0.02, z];
      };
    // listras em diagonal, de guia a guia
    for (let i = 0; i < N; i++) {
      const u = (i / N - 0.5) * LL,
        v = ((i + 1) / N - 0.5) * LL;
      for (let j = Math.floor((-w - LL / 2) / e); j * e < w + LL / 2; j++) {
        const q = [u, u, v, v].map((k, m) => lim((j + (m == 1 || m == 2 ? 1 : 0)) * e + k, -w, w));
        (q[1] - q[0] > 0.01 || q[2] - q[3] > 0.01) && quad(B.faixa, p(u, q[0]), p(u, q[1]), p(v, q[2]), p(v, q[3]), j & 1 ? AMA : PRE);
      }
    }
    for (const d of [-1, 1]) {
      const c = l.c - d * 32;
      if (perNo(l.r, c, 2)) continue;
      const [x, z, tx, tz] = naRua(l.r, c),
        o = (l.r.w + 0.75) * d,
        X = x - tz * o,
        Z = z + tx * o,
        y = chao(X, Z) + CH,
        e = 0.62,
        rx = -tz * d,
        rz = tx * d; // direita de quem chega
      if (outra(X, Z, l.r) < 0.6 || dentro(X, Z, 0.4)) continue;
      caixa(B.solo, X, y + 1.35, Z, 0.07, 2.7, 0.07, 0, ACO, 4);
      const q = (a, b, s) => [X - tx * d * 0.05 * s + rx * a, y + 2.55 + b, Z - tz * d * 0.05 * s + rz * a];
      (quad(B.a18, q(-e, -e, 1), q(e, -e, 1), q(e, e, 1), q(-e, e, 1), [1, 1, 1], [1, 1]), B.a18.c.splice(-12));
      const r = e * 0.98;
      quad(B.solo, q(0, -r, -0.2), q(-r, 0, -0.2), q(0, r, -0.2), q(r, 0, -0.2), ACO);
    }
  }
  // distancia ate a beira da rua mais perto que nao seja a propria
  function outra(x, z, r, c) {
    let m = 99;
    const a = Math.floor(x / CE),
      b = Math.floor(z / CE);
    for (let i = a - 1; i <= a + 1; i++)
      for (let j = b - 1; j <= b + 1; j++)
        for (const s of cel.get(i * 4096 + j) || []) {
          // volta fechada da mesma rua tambem conta, se o metro dela for passado
          if (s.p || (s.r == r && (c == null || Math.max(r.c[s.i] - c, c - r.c[s.i + 1]) < 10)) || (r && r.v0 && r.v0.r == s.r && Math.abs(s.r.c[s.i] - r.v0.c) < 60) || (r && r.v1 && r.v1.r == s.r && Math.abs(s.r.c[s.i] - r.v1.c) < 60)) continue;
          const ex = s.X - s.x,
            ez = s.Z - s.z,
            t = lim(((x - s.x) * ex + (z - s.z) * ez) / (ex * ex + ez * ez || 1), 0, 1);
          m = Math.min(m, hy(x - s.x - ex * t, z - s.z - ez * t) - s.r.w);
        }
    return m;
  }
  const tang = (r, i) => {
    const a = (i ? r.ids[i - 1] : r.v0 ? r.v0.i : r.ids[0]) * 3,
      b = (i < r.ids.length - 1 ? r.ids[i + 1] : r.v1 ? r.v1.i : r.ids[i]) * 3,
      d = hy(P[b] - P[a], P[b + 1] - P[a + 1]) || 1;
    return [(P[b] - P[a]) / d, (P[b + 1] - P[a + 1]) / d];
  };
  const     BAR = cor('#87603f'),
    CAL = cor('#b3afa3'),
    GUIA = cor('#d3d0c6'),
    ACO = cor('#a9b0b3'),
    CONCR = cor('#c4c1b8');
  // guard-rail onde o morro despenca, sem pedaco solto: cada resposta e guardada na rua
  function queda(r, i, L) {
    if (i < 0 || i > r.ids.length - 2 || r.k > 2 || r.t) return 0;
    const g = (r.gr ||= [new Int8Array(r.ids.length), new Int8Array(r.ids.length)])[L > 0 ? 1 : 0];
    if (!g[i]) {
      const [x, z, tx, tz, y] = naRua(r, (r.c[i] + r.c[i + 1]) / 2),
        h = o => chao(x - tz * o * L, z + tx * o * L) - y;
      g[i] = !cidC(x, z) && lote(x, z) > 90 && !r.b[i] && !perNo(r, (r.c[i] + r.c[i + 1]) / 2, 5) && h(r.w + 13) < -2.4 && outra(x - tz * (r.w + 1.4) * L, z + tx * (r.w + 1.4) * L, r) > 6 ? 2 : 1;
    }
    return g[i] == 2 ? 1 : 0;
  }
  const quedaF = (r, i, L) => queda(r, i, L) || (queda(r, i - 1, L) && queda(r, i + 1, L)),
    trilho = (r, i, L) => {
      for (let a = i - 2; a <= i; a++) if (quedaF(r, a, L) && quedaF(r, a + 1, L) && quedaF(r, a + 2, L)) return 1;
      return 0;
    };
  function rua(s, B, C, cid, Cb) {
    const r = s.r,
      A = r.ids[s.i] * 3,
      Q = r.ids[s.i + 1] * 3,
      ta = tang(r, s.i),
      tb = tang(r, s.i + 1),
      m = r.t ? B.ter : B.rod,
      cA = r.c[s.i],
      cB = r.c[s.i + 1],
      len = cB - cA || 1,
      ya = P[A + 2],
      yb = P[Q + 2],
      // eixo com curva continua entre os dois pontos
      eixo = t => {
        const a = t * t * (3 - 2 * t),
          h1 = t * (1 - t) * (1 - t) * len,
          h2 = -t * t * (1 - t) * len,
          d = 6 * t * (1 - t),
          g1 = (1 - t) * (1 - 3 * t),
          g2 = t * (3 * t - 2),
          x = P[A] + (P[Q] - P[A]) * a + ta[0] * h1 + tb[0] * h2,
          z = P[A + 1] + (P[Q + 1] - P[A + 1]) * a + ta[1] * h1 + tb[1] * h2,
          tx = ((P[Q] - P[A]) * d) / len + ta[0] * g1 + tb[0] * g2,
          tz = ((P[Q + 1] - P[A + 1]) * d) / len + ta[1] * g1 + tb[1] * g2,
          l = hy(tx, tz) || 1;
        return [x, z, tx / l, tz / l, ya + (yb - ya) * t];
      },
      pe = (e, o, dy) => [e[0] - e[3] * o, e[4] + CH + dy, e[1] + e[2] * o],
      pt = (t, o, dy) => pe(eixo(t), o, dy),
      gira = Math.abs(Math.atan2(ta[0] * tb[1] - ta[1] * tb[0], ta[0] * tb[0] + ta[1] * tb[1])),
      dc = hy(s.x - D.c[0], s.z - D.c[1]),
      rod = r.k == 0 || (dc > 1500 && !vila(s.x, s.z)),
      viz0 = r.no.filter(n => n.c > cA - n.R - 8 && n.c < cB + n.R + 8),
      passa = q => !r.t && q.n.pas && q.n.pas.some(b => b.r == r),
      viz = viz0.filter(q => !passa(q) && (r.t ? q.n.ter || q.n.fim : q.n.asf || q.n.fim)),
      boc = viz0.filter(passa).flatMap(q => bocas(r, q).map((b, k) => ({ L: k * 2 - 1, a: b[0], b: b[1], asf: q.n.asf }))).filter(b => b.a < cB && b.b > cA);
    // onde partir: curva, borda do cruzamento e fim da faixa pintada
    const cor_ = new Set([0, 1]),
      marca = c => c > cA + 0.2 && c < cB - 0.2 && cor_.add((c - cA) / len),
      sai = n => Math.sqrt(Math.max(0, (n.R - 1.6) ** 2 - r.w * r.w)) - 0.6;
    for (let i = 1, n = Math.ceil(gira / 0.075); i < n; i++) cor_.add(i / n);
    for (const n of viz) for (const l of [-1, 1]) (marca(n.c + l * sai(n)), marca(n.c + l * (n.R + 0.4)), marca(n.c + l * (n.R + 5.2)));
    for (const b of boc) (marca(b.a), marca(b.b));
    const T_ = [...cor_].sort((a, b) => a - b);
    // pista
    const col = c =>
      /^Rótula/.test(r.n) || viz.some(n => Math.abs(n.c - c) < n.R + (n.n.anel || cidade(n.n.x, n.n.z) ? 5.2 : 0.4)) ? 3 : rod ? (Math.abs(curva(r, s.i)) > 0.0055 || viz0.some(n => n.n.asf && Math.abs(n.c - c) < n.R + 60) ? 1 : 0) : r.k < 4 ? 2 : 3;
    for (let i = 1; i < T_.length; i++) {
      const c0 = cA + T_[i - 1] * len,
        c1 = cA + T_[i] * len;
      if (!s.p && viz.some(n => Math.max(Math.abs(c0 - n.c), Math.abs(c1 - n.c)) < sai(n) + 0.25)) continue;
      const k = col((c0 + c1) / 2),
        l = m.v.length / 3,
        me = (c0 + c1) / 2,
        ab = boc.filter(b => b.a < me && b.b > me);
      if (ab.length) {
        // na boca da outra rua a faixa da beira para; do lado de la ela segue
        for (const t of [T_[i - 1], T_[i]]) {
          const e = eixo(t),
            c = cA + t * len,
            w = larg(r, c);
          for (const L of [-1, 1]) {
            const b = ab.filter(b => b.L == L),
              K = b.some(b => b.asf) ? 3 : k,
              f = b.length ? 0.86 : 1;
            for (const o of L < 0 ? [-1, 0] : [0, 1]) (m.v.push(...pe(e, o * w, o ? 0 : 0.03)), m.n.push(0, 1, 0), m.u.push((K * 256 + 128 + o * 126 * f) / 1024, c / 12));
          }
        }
        m.ix.push(l, l + 1, l + 4, l + 1, l + 5, l + 4, l + 2, l + 3, l + 6, l + 3, l + 7, l + 6);
        continue;
      }
      for (const t of [T_[i - 1], T_[i]]) {
        const e = eixo(t),
          c = cA + t * len,
          w = larg(r, c);
        for (const o of [-1, 0, 1]) (m.v.push(...pe(e, o * w, o ? 0 : 0.03)), m.n.push(0, 1, 0), m.u.push(r.t ? (o + 1) / 2 : (k * 256 + 128 + o * 126) / 1024, c / (r.t ? 9 : 12)));
      }
      m.ix.push(l, l + 1, l + 3, l + 1, l + 4, l + 3, l + 1, l + 2, l + 4, l + 2, l + 5, l + 4);
    }
    if (s.p) {
      ponte(s, B, pt, r.w);
      return;
    }
    // remendo de asfalto aqui e ali
    if (!r.t) {
      const h = (Math.imul(A + 77, 2654435761) >>> 0) / 4294967296;
      if (h < 0.1 && len > 5 && !viz0.length && !s.l) {
        const o = ((h * 977) % 1 > 0.5 ? 1 : -1) * r.w * 0.45,
          a = 0.6 + ((h * 131) % 1) * 0.8,
          t0 = 0.2,
          t1 = Math.min(0.8, t0 + (1.6 + ((h * 53) % 1) * 3) / len),
          k = (h * 311) % 1 > 0.35 ? RE1 : RE2;
        quad(B.faixa, pt(t0, o - a, 0.02), pt(t0, o + a, 0.02), pt(t1, o + a, 0.02), pt(t1, o - a, 0.02), k);
      }
    }
    // beira: acostamento e barranco colados no relevo
    const O = [-0.12, r.t ? 1.1 : rod ? 1.6 : 2.4, (Cb + 2) * 0.55 - 0.6, Cb + 4],
      perto = viz0.length || s.junto > 0 || (s.junto == null && (s.junto = Math.min(...[[0, 1], [0, -1], [1, 1], [1, -1]].map(([t, l]) => (([x, , z]) => outra(x, z, r, cA + t * len))(pt(t, l * (r.w + 9), 0)))) < 12 || [0, 0.5, 1].some(t => [1, -1].some(l => [8, 19].some(o => (([x, , z]) => outra(x, z, null))(pt(t, l * (larg(r, cA + t * len) + o), 0)) < o - 0.6))) ? 1 : 0)),
      // distancia ate a outra rua; na volta fechada, a propria rua do outro lado tambem conta
      beira_ = (p, q, c) => {
        const a = outra(p[0], p[2], r, c),
          b = outra(p[0], p[2], null);
        return b < q - 0.5 ? Math.min(a, b) : a;
      },
      n = Math.max(perto ? Math.ceil(len / 3.2) : 1, Math.ceil(gira / 0.15));
    for (const L of [-1, 1]) {
      const fila = t => {
        const e = eixo(t),
          w = larg(r, cA + t * len);
        let teto = 99;
        return O.map((o, k) => {
          let q = Math.min(o, teto),
            p = pe(e, (w + q) * L, -0.04),
            u = perto ? beira_(p, q, cA + t * len) : 99;
          if (k && u < q - 0.05) {
            // do meio para la a beira e da outra rua
            let a = 0,
              b = q;
            for (let i = 0; i < 5; i++) {
              const c = (a + b) / 2;
              ((p = pe(e, (w + c) * L, -0.04)), (u = beira_(p, c, cA + t * len)));
              u < c ? (b = c) : (a = c);
            }
            ((q = teto = (a + b) / 2), (p = pe(e, (w + q) * L, -0.04)), (u = beira_(p, q, cA + t * len)));
          }
          const y0 = p[1];
          p.o = u;
          if (k > 1 || teto < 99) {
            const h = chao(p[0], p[2]) + CH;
            p[1] = teto < 99 ? h - 0.06 : h - (k == 3 ? 0.35 : 0.1);
            p.sobe = p[1] - y0;
          }
          // por baixo do asfalto da outra rua
          u < 0.4 && (p[1] = Math.min(p[1], chao(p[0], p[2]) + CH) - 0.3);
          if (k && viz0.length) {
            const m_ = emMiolo(p[0], p[2], 0);
            const f_ = m_ ? campoP(m_)(p[0], p[2])[1] : 9;
            f_ < 0.5 && (p[1] = Math.min(p[1], chao(p[0], p[2]) + CH - (f_ < -0.3 ? 0.5 : 0.15)));
          }
          return p;
        });
      };
      let A_ = fila(0);
      for (let i = 1; i <= n; i++) {
        const B_ = fila(i / n);
        for (let k = 0; k < 3; k++) {
          const a = A_[k],
            b = B_[k],
            c = A_[k + 1],
            d = B_[k + 1];
          if (a.o < 0 && b.o < 0 && c.o < 0 && d.o < 0) continue;
          const V = B.chao,
            o = V.v.length / 3;
          // cor, textura e luz iguais as do terreno, para a beira sumir no pasto
          for (const p of L > 0 ? [a, c, d, b] : [a, b, d, c]) {
            const nx = nat(p[0] - 4, p[2]) - nat(p[0] + 4, p[2]),
              nz = nat(p[0], p[2] - 4) - nat(p[0], p[2] + 4),
              l = hy(nx, 8, nz),
              q = corT(p[0], p[2], C),
              // barranco alto mostra terra roxa, aos poucos e so no meio dele
              x = r.t && (k == 0 || (k == 1 && (p == a || p == b)))
                ? k == 0 && (p == a || p == b) ? 0.95 : 0.55 + 0.3 * Math.sin(p[0] / 3.1 + p[2] / 2.3)
                : (p == c || p == d) && k == 1 && !cid && (!perto || r.t) ? sv(((p.sobe || 0) - (r.t ? 0.5 : 1.3)) / (r.t ? 1.8 : 2.6)) * (0.6 + 0.3 * Math.sin(p[0] / 9 + p[2] / 6)) : 0;
            (V.v.push(p[0], p[1], p[2]), V.n.push(nx / l, 8 / l, nz / l), V.u.push(p[0] / 7, p[2] / 7), V.c.push(q[0] + (BAR[0] - q[0]) * x, q[1] + (BAR[1] - q[1]) * x, q[2] + (BAR[2] - q[2]) * x));
          }
          V.ix.push(o, o + 1, o + 2, o, o + 2, o + 3);
        }
        A_ = B_;
      }
      if (r.t && !perto && Math.imul((r.i * 37 + Math.floor(cA / 70)) * 2 + (L > 0 ? 1 : 0), 2654435761) >>> 0 < 1.7e9) {
        const a = pt(0, (r.w + 3.1) * L, 0),
          b = pt(1, (r.w + 3.1) * L, 0);
        [a, b].every(p => !RO.em(p[0], p[2], 2) && !RO.entrada(p[0], p[2], 5) && !RO.lavoura(p[0], p[2], 1) && outra(p[0], p[2], r) > 4) && RO.cercaChao(B.dois, [a[0], a[2]], [b[0], b[2]], chao);
      }
      // guard-rail: chapa de dupla onda fina, poste a cada 4 m e ponta deitada no chao
      if (r.k < 3 && !r.t && trilho(r, s.i, L)) {
        const o = (r.w + 1.15) * L,
          de = trilho(r, s.i - 1, L) ? 0 : 1,
          at = trilho(r, s.i + 1, L) ? 0 : 1,
          np = Math.max(1, Math.round(len / 4)),
          q = Math.max(np, Math.ceil(gira / 0.1)),
          alt_ = t => 0.62 * (de ? sv((t * len) / 4) : 1) * (at ? sv(((1 - t) * len) / 4) : 1),
          pf = [[0.15, 0], [0.09, 0.05], [0, 0.005], [-0.09, 0.05], [-0.15, 0]];
        let a = null;
        for (let i = 0; i <= np; i++) {
          const t = i / np,
            e = eixo(t),
            h = alt_(t),
            l = pf.map(([y, x]) => pe(e, o - x * L, h + y - 0.02));
          a && l.forEach((p, k) => k && quad(B.dois, a[k - 1], l[k - 1], p, a[k], k == 2 || k == 3 ? RAI1 : RAI2));
          a = l;
          if (i < np) {
            const p = pe(e, o + 0.07 * L, 0);
            caixa(B.solo, p[0], p[1] + h / 2 - 0.15, p[2], 0.1, h + 0.4, 0.1, Math.atan2(-e[3], e[2]), RAI1, 4);
          }
        }
      }
      // calcada, ate onde comeca a da esquina
      if (cid && !r.t && r.k > 0 && (dc < 1500 || vila(s.x, s.z))) {
        const n = Math.max(1, Math.round(len / 2)),
          ini = c => viz.some(q => Math.abs(q.c - c) < Math.sqrt(Math.max(0, q.R * q.R - r.w * r.w)) - 1.4),
          ok = i => {
            const t = (i + 0.5) / n,
              p = pt(t, (larg(r, cA + t * len) + 1.4) * L, 0);
            return (boc.length ? !boc.some(b => b.L == L && b.a - 1 < cA + t * len && b.b + 1 > cA + t * len) : 1) && (m_ => !m_ || passa({ n: m_ }))(emMiolo(p[0], p[2], -1.6)) && !ini(cA + t * len) && outra(p[0], p[2], r) > 1 && !emLote(p[0], p[2]);
          },
          passo = Math.max(1, Math.floor(n / Math.max(1, Math.ceil(gira / 0.1))));
        let u = -1;
        for (let i = 0; i <= n; i++) {
          const v = i < n && ok(i);
          if (u >= 0 && (!v || i - u >= passo)) {
            const e0 = eixo(u / n),
              e1 = eixo(i / n),
              w0 = larg(r, cA + (u / n) * len),
              w1 = larg(r, cA + (i / n) * len),
              a = pe(e0, w0 * L, 0.15),
              b = pe(e1, w1 * L, 0.15),
              c = pe(e1, (w1 + 2) * L, 0.17),
              d = pe(e0, (w0 + 2) * L, 0.17),
              a0 = [a[0], a[1] - 0.25, a[2]],
              b0 = [b[0], b[1] - 0.25, b[2]];
            L > 0 ? (quad(B.solo, a, d, c, b, CAL), quad(B.solo, a0, a, b, b0, GUIA)) : (quad(B.solo, a, b, c, d, CAL), quad(B.solo, a0, b0, b, a, GUIA));
            u = -1;
          }
          v && u < 0 && (u = i);
        }
      }
    }
  }
  const RE1 = cor('#4d4c4a'),
    RE2 = cor('#666462'),
    RAI1 = cor('#a4a9ab'),
    RAI2 = cor('#c8cbcb'),
    // curva da rua perto do ponto i, em 1/m
    curva = (r, i) => {
      const a = tang(r, Math.max(0, i - 2)),
        b = tang(r, Math.min(r.ids.length - 1, i + 3)),
        l = r.c[Math.min(r.ids.length - 1, i + 3)] - r.c[Math.max(0, i - 2)] || 1;
      return Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]) / l;
    };
  // espelho d'agua, com espuma onde desce; a margem sai do relevo
  let MR_ = null;
  // ondinhas: soma de senos que emenda nas bordas
  const onda = tex => {
    const t = tex(128, 128, (c, w, h) => {
      const I = c.createImageData(w, h), O = [];
      for (let i = 0; i < 26; i++) { const a = Math.sin(i * 91.7) * 0.5 + 0.5, b = Math.sin(i * 47.3) * 0.5 + 0.5; O.push([Math.round(a * 14 - 7), Math.round(b * 18 - 9), i * 2.1]); }
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        let p = 0, q = 0;
        for (const [a, b, f] of O) { const k = Math.cos(((a * x + b * y) / 128) * 6.2832 + f) / (1 + hy(a, b)); ((p += a * k), (q += b * k)); }
        const i = (y * w + x) * 4;
        ((I.data[i] = 128 + p * 16), (I.data[i + 1] = 128 + q * 16), (I.data[i + 2] = 235), (I.data[i + 3] = 255));
      }
      c.putImageData(I, 0, 0);
    });
    return ((t.wrapS = t.wrapT = THREE.RepeatWrapping), (t.colorSpace = THREE.NoColorSpace), t);
  };
  function agua(r, g, ti, tj) {
    const B = buf(), n = r.p.length;
    let s = 0;
    for (let i = 0; i < n; i++) {
      const a = r.p[Math.max(0, i - 1)], b = r.p[Math.min(n - 1, i + 1)], [x, z, y] = r.p[i], l = hy(b[0] - a[0], b[1] - a[1]) || 1,
        w = Math.max(0.3, r.w * afina(r, i)) + 4.5, k = lim((Math.abs(b[2] - a[2]) / l - 0.03) * 5, 0, 1);
      i && (s += hy(x - r.p[i - 1][0], z - r.p[i - 1][1]));
      for (const o of [-1, 0, 1]) (B.v.push(x - ((b[1] - a[1]) / l) * w * o, y + CH, z + ((b[0] - a[0]) / l) * w * o), B.n.push(0, 1, 0), B.u.push(o + 1, s / 9), B.c.push(1 + k, 1 + k, 1 + k));
      const c = r.p[i + 1];
      if (c && Math.floor((x + c[0]) / 2 / T) == ti && Math.floor((z + c[1]) / 2 / T) == tj) { const m = i * 3; B.ix.push(m, m + 1, m + 3, m + 1, m + 4, m + 3, m + 1, m + 2, m + 4, m + 2, m + 5, m + 4); }
    }
    if (!B.ix.length) return;
    MR_ ||= new THREE.MeshStandardMaterial({
      color: '#8f937a', vertexColors: true, roughness: 0.3, metalness: 0, envMapIntensity: 0.75, normalMap: onda(tex), normalScale: new THREE.Vector2(0.16, 0.16), side: THREE.DoubleSide,
      map: (() => {
        const t = tex(128, 128, (c, w, h) => {
          ((c.fillStyle = '#5d6a4d'), c.fillRect(0, 0, w, h));
          const R = sorte(77);
          for (let i = 0; i < 90; i++) ((c.fillStyle = R() < 0.6 ? 'rgba(40,52,38,.35)' : 'rgba(205,215,200,.22)'), c.fillRect(R() * w, R() * h, 2 + R() * 4, 10 + R() * 26));
        });
        return ((t.wrapS = t.wrapT = THREE.RepeatWrapping), t);
      })(),
    });
    g.add(malha(B, MR_));
  }
  // nome do rio antes da ponte e aviso de subida forte
  function avisos(g, ti, tj) {
    const poe = (r, c, d, o) => {
        const [X_, Z_, tx, tz] = naRua(r, c), x = X_ - tz * d * (r.w + 2), z = Z_ + tx * d * (r.w + 2);
        if (Math.floor(x / T) != ti || Math.floor(z / T) != tj || outra(x, z, r) < 1.2 || RO.entrada(x, z, 1)) return;
        const m = placaE(tex, o);
        (m.position.set(x, chao(x, z) + CH, z), (m.rotation.y = Math.atan2(-tx * d, -tz * d)), g.add(m));
        m.traverse(k => k.isMesh && k.material.map && (k.userData.lixo = 1));
      },
      perto_ = (x, z) => Math.abs(x - ti * T - T / 2) < T && Math.abs(z - tj * T - T / 2) < T;
    for (const q of RIOS) {
      const i = q.no * 3;
      if (!q.n || !perto_(P[i], P[i + 1])) continue;
      const r = R.find(r => r.ids.includes(q.no)), a = r.ids.indexOf(q.no);
      let b = a;
      while (r.b[b + 1]) b++;
      const o = { w: Math.max(2.4, q.n.length * 0.17), hr: 0.56, pe: 1.3, linhas: [[q.n.toUpperCase()]] };
      (poe(r, r.c[a] - 9, 1, o), poe(r, r.c[b] + 9, -1, o));
    }
    for (const [x, z, , g_] of D.sb || []) {
      if (!perto_(x, z)) continue;
      const q = olha(x, z, 1);
      if (!q.b) continue;
      const r = q.b.r, i = q.b.i, c = r.c[i] + (r.c[i + 1] - r.c[i]) * q.t, h = k => naRua(r, lim(k, 0, r.c[r.c.length - 1]))[4];
      poe(r, c, h(c + 60) > h(c - 20) ? 1 : -1, { w: 2.5, hr: 0.5, pe: 1.3, cor: 'y', linhas: [['SUBIDA FORTE'], [g_ + '%  MARCHA FORTE']] });
    }
  }
  const LT = 1; // ponte de linha de chao: acostamento de concreto dos dois lados
  function ponte(s, B, pt, w) {
    s.r.t && (w += LT);
    const E = w + 0.5;
    if (s.r.t) for (const L of [-1, 1]) { const a = pt(0, (w - LT - 0.1) * L, -0.03), b = pt(1, (w - LT - 0.1) * L, -0.03), c = pt(1, w * L, -0.03), d = pt(0, w * L, -0.03); L > 0 ? quad(B.dois, a, b, c, d, CONCR) : quad(B.dois, d, c, b, a, CONCR); }
    // cabeceira: a parede que segura o aterro
    for (const [t, k] of [[0, s.i - 1], [1, s.i + 2]]) if (!s.r.b[k]) quad(B.dois, pt(t, -E, -7), pt(t, E, -7), pt(t, E, 0), pt(t, -E, 0), CONC);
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
    if (Math.floor(s.r.c[s.i] / 26) != Math.floor(s.r.c[s.i + 1] / 26)) {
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
  // luminaria de rua no centro
  function postes(q, d) {
    for (const s of q.s) {
      const r = s.r;
      if (r.k > 3 || r.k < 1 || r.t || s.p || Math.floor(r.c[s.i] / 34) == Math.floor(r.c[s.i + 1] / 34) || !cidade(s.x, s.z) || emMiolo(s.x, s.z, 5)) continue;
      const L = Math.floor(r.c[s.i] / 34) % 2 ? 1 : -1,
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
  // casa com muro baixo na frente e, em algumas, carro ao lado
  let cQ = null;
  const CQ = ['#f0f0ec', '#c9cccd', '#8d2a26', '#22262a', '#2c4668', '#6d7378', '#e6e7e6', '#a37b45'];
  function quintais(q, B, g) {
    const L = [],
      livre = (x, z, f) => outra(x, z, null) > f && !emMiolo(x, z, 1.5) && !dentro(x, z, 0.6) && !naPlanta(x, z) && lote(x, z) > 2 && noF(x, z) > 2;
    for (const b of q.b) {
      if (b.t != 0 || b.dr > 34 || b.w > 24) continue;
      const an = b.a + (b.fr * Math.PI) / 2,
        nx = Math.sin(an),
        nz = Math.cos(an),
        fo = (b.fr % 2 ? b.w : b.p) / 2,
        la = (b.fr % 2 ? b.p : b.w) / 2,
        W = (u, v) => [b.x + nz * u + nx * (fo + v), b.z - nx * u + nz * (fo + v)];
      if (b.i % 3) {
        const v = 3 + (b.i % 2) * 1.2,
          u0 = -la - 1,
          u1 = la + 1,
          k = b.i % 5 == 0 ? cor('#8b5a45') : PAR[(b.i * 3) % PAR.length],
          H_ = 0.85 + (b.i % 4) * 0.15,
          cs = [];
        let ok = 1;
        for (let t = 0; t <= 6 && ok; t++) {
          const [x, z] = W(u0 + ((u1 - u0) * t) / 6, v);
          (livre(x, z, 2.7) || (ok = 0), cs.push([x, chao(x, z) + CH, z]));
        }
        Math.max(...cs.map(q => q[1])) - Math.min(...cs.map(q => q[1])) > 1.3 && (ok = 0);
        if (ok)
          for (let t = 0; t < 6; t++) {
            if (t == 1 + (b.i % 4)) continue; // portao
            const [e, f] = [cs[t], cs[t + 1]];
            (quad(B.dois, [e[0], e[1] - 0.4, e[2]], [f[0], f[1] - 0.4, f[2]], [f[0], f[1] + H_, f[2]], [e[0], e[1] + H_, e[2]], k), quad(B.solo, [e[0] - nx * 0.09, e[1] + H_, e[2] - nz * 0.09], [e[0] + nx * 0.09, e[1] + H_ + 0.01, e[2] + nz * 0.09], [f[0] + nx * 0.09, f[1] + H_ + 0.01, f[2] + nz * 0.09], [f[0] - nx * 0.09, f[1] + H_, f[2] - nz * 0.09], CONC));
          }
        // laterais ate a casa
        if (ok)
          for (const u of [u0, u1]) {
            const [x0, z0] = W(u, v),
              [x1, z1] = W(u, -1.5);
            if (!livre(x1, z1, 2.7)) continue;
            const y0 = chao(x0, z0) + CH,
              y1 = chao(x1, z1) + CH;
            quad(B.dois, [x0, y0 - 0.4, z0], [x1, y1 - 0.4, z1], [x1, y1 + H_, z1], [x0, y0 + H_, z0], k);
          }
      }
      if (b.i % 3 != 1) {
        const l = b.i % 2 ? 1 : -1,
          [x, z] = W((la + 1.7) * l, -2.6);
        if ([-2.2, 0, 2.2].every(o => livre(x + nx * o, z + nz * o, 2.5))) L.push([x, chao(x, z) + CH, z, an, CQ[(b.i * 5) % CQ.length], (chao(x + nx, z + nz) - chao(x - nx, z - nz)) / 2]);
      }
    }
    if (!L.length) return;
    if (!cQ) {
      const c = criaMalha();
      c.cx(1.66, 0.6, 4, '#ffffff', 0, 0.62, 0);
      c.p(new THREE.CylinderGeometry(0.98, 1.2, 0.56, 4, 1).rotateY(Math.PI / 4).scale(0.86, 1, 1.5), '#2a3338', 0, 1.18, -0.2);
      c.cx(1.18, 0.05, 1.7, '#ffffff', 0, 1.47, -0.2);
      c.cx(1.7, 0.4, 0.62, '#15171a', 0, 0.3, 1.25).cx(1.7, 0.4, 0.62, '#15171a', 0, 0.3, -1.25);
      cQ = c.fim();
    }
    const m = new THREE.InstancedMesh(cQ.geometry, M.solo, L.length),
      o = new THREE.Object3D(),
      k = new THREE.Color();
    o.rotation.order = 'YXZ';
    L.forEach(([x, y, z, a, c, i], n) => (o.position.set(x, y, z), o.rotation.set(-Math.atan(i), a, 0), o.updateMatrix(), m.setMatrixAt(n, o.matrix), m.setColorAt(n, k.set(c))));
    (m.computeBoundingSphere(), (m.castShadow = false), g.add(m));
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
    // nome da linha onde ela comeca, em tabua, virado para quem vem pela outra estrada
    for (const { x: nx, z: nz, b: rs } of q.j)
      for (const { r, d, c: cn } of rs) {
        if (!r.t || !/^Linha /.test(r.n) || rs.filter(k => k.r.n == r.n).length > 1) continue;
        const [X_, Z_, tx, tz] = naRua(r, cn + d * (raio(r, cn) + 5)),
          x = X_ - tz * d * (r.w + 2.6),
          z = Z_ + tx * d * (r.w + 2.6);
        if (outra(x, z, r) < 1.5 || emMiolo(x, z, 1) || RO.em(x, z, 1) || RO.entrada(x, z, 2)) continue;
        const m = placaE(tex, { w: Math.max(3, r.n.length * 0.2), hr: 0.62, pe: 1.35, linhas: [[r.n.toUpperCase()]], madeira: 1 });
        (m.position.set(x, chao(x, z) + CH, z), (m.rotation.y = Math.atan2(-tx * d, -tz * d)), g.add(m));
        (RO.tab ||= []).push([r.n, x, z, tx * d, tz * d]);
        m.traverse(k => k.isMesh && k.material.map && (k.userData.lixo = 1));
      }
    // nome da rua nas esquinas
    const vi = new Set();
    for (const { i: id, x: nx, z: nz, b: rs } of q.j)
      for (const { r, d, c: cn } of rs) {
        if (!r.n || !cidade(nx, nz) || vi.has(r.n + (id >> 5)) || L.length > 60) continue;
        const [X_, Z_, tx, tz, y_] = naRua(r, cn + d * (raio(r, cn) + 1.5)),
          x = X_ - tz * (r.w + 0.9),
          z = Z_ + tx * (r.w + 0.9);
        if (outra(x, z, r) < 1 || emMiolo(x, z, -0.5)) continue;
        vi.add(r.n + (id >> 5));
        L.push({ t: r.n.replace(/^Rua /, 'R. ').replace('Senador', 'Sen.').replace('Doutor', 'Dr.').replace('Marechal', 'Mal.').toUpperCase(), x, z, y: y_ + CH + 2.7, a: Math.atan2(-tz, tx), w: 2.5, h: 0.42, c: ['#17447e', '#fff'], pau: 1 });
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
          ((c.fillStyle = '#f7f5ee'), c.fillRect(0, 0, w, h), cabeSadia(c, w / 2, h / 2, w * 0.88, h * 0.8));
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
        const lm = n == 'Concórdia' ? 1450 : n.startsWith('Ponte') ? 260 : (D.t || []).find(t => t[3] == n)?.[2] + 14 || 330,
          a = hy(s.x - x, s.z - z) - lm,
          b = hy(s.X - x, s.Z - z) - lm;
        if (a * b >= 0) continue;
        const dir = b < a ? 1 : -1, // entrando
          [tx, tz] = tang(r, s.i),
          lg = Math.max(4.4, n.length * 0.36),
          o = (r.w + 1.3 + lg / 2) * dir,
          X = s.x - tz * o,
          Z = s.z + tx * o,
          m = placaE(tex, { w: lg, hr: 0.95, pe: 1.7, linhas: [[n.toUpperCase()]] });
        if (outra(X, Z, r) < lg / 2 + 0.6) continue;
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
      const c = cantos(b),
        pk = PAR[(b.i * 7) % PAR.length],
        y0 = y + CH - 2,
        y1 = y + CH + h,
        nv = b.t == 2 || b.t == 5 ? 0 : h / 3;
      for (let v = 0; v < 4; v++) {
        const e = c[v],
          f = c[(v + 1) % 4],
          n = nv ? Math.max(1, Math.round((v % 2 ? b.p : b.w) / 3.6)) : 0;
        quad(B, [e[0], y0, e[1]], [f[0], y0, f[1]], [f[0], y1, f[1]], [e[0], y1, e[1]], pk, [n, nv && Math.round(nv) + 0.66]);
      }
      const
        k = b.t == 0 ? TLG[(b.i * 5) % 5] : LAJE,
        Y = y + CH + h;
      quad(B, ...c.map(p => [p[0], Y, p[1]]), k);
    }
    for (const f of RO.F) if (Math.floor(f.cx / T) == i && Math.floor(f.cz / T) == j) RO.longe(f, B);
    // estrada de longe: so a faixa
    for (const s of q.s) {
      if (s.r.k > 3) continue;
      const A = s.r.ids[s.i] * 3,
        Q = s.r.ids[s.i + 1] * 3,
        [tx, tz] = tang(s.r, s.i),
        [ux, uz] = tang(s.r, s.i + 1),
        w = s.r.w,
        ya = Math.max(P[A + 2], nat(P[A], P[A + 1])) + CH + 0.4,
        yb = Math.max(P[Q + 2], nat(P[Q], P[Q + 1])) + CH + 0.4,
        a = P[A],
        b = P[A + 1],
        c = P[Q],
        d = P[Q + 1];
      quad(B, [a - tz * w, ya, b + tx * w], [c - uz * w, yb, d + ux * w], [c + uz * w, yb, d - ux * w], [a + tz * w, ya, b - tx * w], s.r.t ? BAR : [0.09, 0.09, 0.09]);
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
        m.isInstancedMesh ? m.dispose() : m.userData.fixo || m.geometry.dispose();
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
    for (let i = a - 1; i <= a + 2; i++)
      for (let j = b - 1; j <= (i > a + 1 ? b - 1 : b + 1); j++)
        for (const q of i > a + 1 ? GR : pre.get(i * 4096 + j) || []) {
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
    const lp = q.b && q.b.p ? q.b.r.w + (q.b.r.t ? LT : 0) - r * 0.75 : 0;
    if (lp && q.d > lp) {
      const s = q.b,
        px = s.x + (s.X - s.x) * q.t,
        pz = s.z + (s.Z - s.z) * q.t,
        k = (q.d - lp) / (q.d || 1);
      return [(px - x) * k, (pz - z) * k];
    }
    return null;
  }

  // ---------- GPS
  function grafo() {
    if (gv) return gv;
    const n = P.length / 3,
      E = Array.from({ length: n }, () => []),
      li = (a, b, k, u) => {
        const d = hy(P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1]);
        // o campo e medido do destino para tras: na mao unica so vale de a para b
        (u || E[a].push(b, d, d * k), E[b].push(a, d, d * k));
      };
    const lig = new Set(nos.filter(n => !n.fim).map(n => n.i)),
      cg = new Map(),
      dono = new Int32Array(n);
    for (const r of R) {
      const k = r.t ? 1.7 : [0.8, 0.9, 1, 1.1, 1.3][r.k];
      for (let i = 1; i < r.ids.length; i++) li(r.ids[i - 1], r.ids[i], k, r.mu);
      for (const i of r.ids) {
        dono[i] = r.i;
        const c = Math.floor(P[i * 3] / 20) * 8192 + Math.floor(P[i * 3 + 1] / 20);
        (cg.get(c) || cg.set(c, []).get(c)).push(i);
      }
    }
    // pontas que encostam em outra rua sem dividir o mesmo ponto
    for (const r of R)
      for (const e of [r.ids[0], r.ids[r.ids.length - 1]]) {
        if (lig.has(e)) continue;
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
  // a nossa transportadora, na Rua Dr. Maruri: vaga do meio do galpao, de frente para a rua
  function nossaB(v = 13) {
    const f = RO.F.find(f => f.t == 14);
    if (!f) return null;
    const [x, z] = RO.mundo(f, f.ac, v),
      [px, pz] = RO.mundo(f, f.ac, -f.g);
    return { f, x, z, psi: Math.atan2(f.vz, -f.vx), px, pz };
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
  let par0 = null,
    DES = null,
    cz = null,
    ex_ = null,
    fr_ = null;
  const achaN = f => [...lad.values()].flatMap(l => l.b.filter(f));
  function destinos() {
    if (DES) return DES;
    DES = [{ n: 'Oficina', x: 17.4, z: 0 }];
    {
      const b = nossaB();
      b && DES.unshift({ n: 'Sede', x: b.px, z: b.pz });
    }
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
    for (const n of ['Seara', 'Itá', 'Arabutã', 'Peritiba', 'Presidente Castello Branco', 'Engenho Velho', 'Santo Antônio', 'Presidente Kennedy', 'Planalto', 'Rancho Grande', 'Tamanduá', 'Trevo da BR-153', 'Ponte do Rio Uruguai']) {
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
    cg3 = null, // por cima do mapa: destino, amigos e o proprio caminhao
    gest = 0,
    T3 = 0,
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
    tel.style.cssText = 'position:fixed;inset:0;z-index:40;background:#0b1c1e;display:none;flex-direction:column;box-sizing:border-box;padding:0 env(safe-area-inset-right,0) env(safe-area-inset-bottom,0) env(safe-area-inset-left,0)';
    tel.innerHTML = `<style>
#gpsG button{border-radius:8px;font-family:inherit}
#gpsM{position:relative;flex:1;min-height:0;overflow:hidden;touch-action:none;background:#27322c;cursor:grab}
#gpsM canvas{display:block}#gpsM .mv{position:absolute;left:0;top:0;pointer-events:none}
#gpsG .mb{position:absolute;right:10px;width:46px;height:46px;min-height:46px;padding:0;font-size:22px;line-height:1;background:#143b3f;color:#efe6d0;border:1px solid #efe6d055;font-weight:700}
#gpsD{position:absolute;left:10px;top:calc(10px + env(safe-area-inset-top,0px));max-width:calc(100% - 86px);background:#0b1c1ee6;border-left:4px solid #f5c518;border-radius:8px;padding:7px 12px;color:#efe6d0;font-size:14px;line-height:1.25}
#gpsD b{display:block;font-size:17px}
#gpsD button{margin-top:6px;min-height:38px;padding:4px 12px;font-size:14px}
#gpsR{position:absolute;left:10px;bottom:8px;display:flex;gap:12px;flex-wrap:wrap;color:#dfe4e8;font-size:12px;font-weight:600;pointer-events:none;text-shadow:0 1px 2px #000}
#gpsR i{display:inline-block;width:18px;height:4px;border-radius:2px;margin-right:5px;vertical-align:middle}
#gpsI{position:absolute;left:50%;bottom:34px;transform:translateX(-50%);min-height:48px;padding:6px 20px;font-weight:800;max-width:88%;display:none}
#gpsC{display:flex;gap:8px;overflow-x:auto;padding:9px 10px;-webkit-overflow-scrolling:touch;scrollbar-width:none;flex:none}
#gpsC::-webkit-scrollbar{display:none}
#gpsC button{flex:none;display:flex;align-items:center;gap:7px;min-height:44px;padding:4px 14px;font-size:15px;font-weight:700;background:#143b3f;color:#efe6d0;border:1px solid #ffffff22;white-space:nowrap}
#gpsC button.on{background:#efe6d0;color:#14282b}
#gpsC button.ja{background:#f5b91f;color:#14282b;border-color:#f5b91f}
#gpsG .pt{flex:none;width:11px;height:11px;border-radius:50%;box-shadow:0 0 0 1.5px #0a0f10}
#gpsL{position:absolute;left:0;right:0;bottom:0;max-height:48%;overflow-y:auto;background:#0f2a2df7;display:none;-webkit-overflow-scrolling:touch;touch-action:pan-y;border-top:1px solid #ffffff22}
#gpsL button{display:flex;width:100%;align-items:center;gap:11px;min-height:50px;padding:6px 14px;background:none;border:0;border-bottom:1px solid #ffffff14;border-radius:0;color:#efe6d0;text-align:left;font-size:16px;font-weight:700}
#gpsL span{flex:1;min-width:0}
#gpsL small{display:block;font-weight:500;opacity:.7;font-size:13px}
#gpsL em{font-style:normal;font-weight:600;font-size:14px;opacity:.85;white-space:nowrap}
#gpsG .cr{flex:none;text-align:center;opacity:.5;font-size:10px;padding-bottom:4px;color:#dfe4e8}
@media (max-height:480px){#gpsL{right:auto;width:min(360px,60%);top:0;max-height:none}#gpsC{padding:6px 10px}#gpsC button{min-height:40px}}
</style><div id="gpsM"><canvas></canvas><canvas class="mv"></canvas><div id="gpsR"><span><i style="background:#ffb347"></i>BR-153</span><span><i style="background:#e6e2d2"></i>Asfalto</span><span><i style="background:#b57a4c"></i>Estrada de chão</span></div><div id="gpsD"></div><button id="gpsI" class="a"></button><div id="gpsL"></div></div><div id="gpsC"></div><div class="cr">© colaboradores do OpenStreetMap</div>`;
    document.body.append(tel);
    const mo = tel.querySelector('#gpsM'),
      bir = tel.querySelector('#gpsI'),
      li = tel.querySelector('#gpsL'),
      fx = tel.querySelector('#gpsC'),
      de = tel.querySelector('#gpsD'),
      some = () => (tel.style.display = 'none'),
      vai = d => (vaiPara(d), (tR = 0), some());
    cg2 = mo.firstChild;
    cg3 = cg2.nextSibling;
    const ded = dedos(mo, p => ((bir.style.display = p ? '' : 'none'), p ? (bir.textContent = 'Ir para ' + p.n) : 0, lista(-1)));
    bir.onclick = () => pino && vai(pino);
    [['\u2715', 'Fechar o mapa', some], ['+', 'Aproximar', () => ded.zoom(1.8)], ['\u2212', 'Afastar', () => ded.zoom(1 / 1.8)], ['\u25CE', 'Onde eu estou', () => ded.eu()]].forEach(([t, n, f], i) => {
      const b = document.createElement('button');
      ((b.textContent = t), b.setAttribute('aria-label', n), (b.className = 'mb'), (b.style.top = `calc(${10 + i * 52 + (i ? 8 : 0)}px + env(safe-area-inset-top,0px))`), (b.onclick = f), mo.append(b));
    });
    for (const b of [...mo.querySelectorAll('button'), li, de]) b.onpointerdown = e => e.stopPropagation();
    li.onwheel = e => e.stopPropagation();
    // os botoes de baixo sao a legenda: a cor do ponto no mapa e a lista daquele tipo
    // atalho: o mais perto de onde estou, pela estrada
    const perto = (t, c, f) => {
      const b = document.createElement('button');
      ((b.className = 'ja'), (b.innerHTML = `<i class="pt" style="background:${c}"></i>`), b.append(t));
      b.onclick = () => {
        if (!ult) return;
        const m = mede(ult.X, ult.Z);
        let o = null;
        for (const d of f()) { const i = no(d.x, d.z), k = m.c[i] < 1e8 ? m.m[i] : 1e9; if (!o || k < o.k) o = { d, k }; }
        o && vai(o.d);
      };
      return b;
    };
    const gb = []; // botoes dos tipos, na ordem de GRU
    fx.replaceChildren(
      perto('Oficina mais perto', '#5cc3ff', () => ofics()),
      perto('Borracharia mais perto', '#f4c81e', () => borrs()),
      ...GRU.map(([n, c], i) => {
        const b = document.createElement('button');
        ((b.innerHTML = `<i class="pt" style="background:${c}"></i>`), b.append(n), (b.onclick = () => lista(gru == i ? -1 : i)), (gb[i] = b));
        return b;
      }),
    );
    function lista(i) {
      if (i == gru && i < 0) return;
      gru = i;
      gb.forEach((b, k) => b.classList.toggle('on', k == i));
      li.style.display = i < 0 ? 'none' : 'block';
      if (i >= 0) {
        ((bir.style.display = 'none'), (pino = null), (li.scrollTop = 0), (VZ.z = 1));
        const m = ult && mede(ult.X, ult.Z);
        li.replaceChildren(
          ...GRU[i][2]()
            .map(d => ({ ...d, m: m ? m.m[no(d.x, d.z)] : 0 }))
            .sort((a, b) => a.m - b.m)
            .map(d => {
              const b = document.createElement('button'),
                s = document.createElement('span'),
                e = document.createElement('em');
              ((b.innerHTML = `<i class="pt" style="background:${GRU[i][1]}"></i>`), (s.textContent = d.n));
              if (d.s) { const q = document.createElement('small'); ((q.textContent = d.s), s.append(q)); }
              ((e.textContent = d.m < 950 ? Math.round(d.m / 50) * 50 + ' m' : (d.m / 1e3).toFixed(1).replace('.', ',') + ' km'), b.append(s, e), (b.onclick = () => vai(d)));
              return b;
            }),
        );
      }
      grande();
    }
    function dest() {
      de.style.display = alvo ? '' : 'none';
      if (!alvo) {
        if (!fr_) return;
        // marcacao limpa: da para chamar o caminho do frete de volta
        const v = document.createElement('button');
        ((de.style.display = ''), (v.className = 'a'), (v.style.cssText = 'display:block;margin:0'), (v.textContent = 'Mostrar o caminho do frete'), (v.onclick = () => vai(fr_)), de.replaceChildren(v));
        return;
      }
      const f = ult ? rota(ult.X, ult.Z).f : 0,
        b = document.createElement('b');
      ((b.textContent = alvo.n), de.replaceChildren('Indo para', b, f < 950 ? Math.round(f / 50) * 50 + ' m' : (f / 1e3).toFixed(1).replace('.', ',') + ' km pela estrada'));
      if (fr_ && fr_.n != alvo.n) {
        const v = document.createElement('button');
        ((v.className = 'a'), (v.textContent = 'Voltar para o frete'), (v.style.display = 'block'), (v.onclick = () => vai(fr_)), de.append(v));
      }
      const l = document.createElement('button');
      ((l.id = 'gpsX'), (l.className = 'l'), (l.style.display = 'block'), (l.textContent = 'Limpar marca\u00e7\u00e3o'));
      l.onclick = () => (vaiPara(null), (rot = []), (tR = 0), (pino = null), (bir.style.display = 'none'), dest(), grande());
      de.append(l);
    }
    cv.onpointerdown = e => (e.preventDefault(), e.stopPropagation(), (tel.style.display = 'flex'), (bir.style.display = 'none'), (gru = -1), (li.style.display = 'none'), [...fx.children].forEach(b => b.classList.remove('on')), dest(), grande(1));
  }
  // tipos de destino: nome, cor do ponto e quem faz parte
  let gru = -1;
  const lot = f => { const [x, z] = RO.mundo(f, f.ac, -f.g); return { n: f.n, s: f.li || '', x, z, cx: f.cx, cz: f.cz }; },
    CID = ['Seara', 'Itá', 'Arabutã', 'Peritiba', 'Presidente Castello Branco', 'Engenho Velho', 'Santo Antônio', 'Presidente Kennedy', 'Planalto', 'Rancho Grande', 'Tamanduá'],
    GRU = [
      ['Principais', '#ffb38a', () => destinos().filter(d => !CID.includes(d.n))],
      ['Cidades', '#dfe4e8', () => destinos().filter(d => CID.includes(d.n))],
      ['Empresas', '#ff7a3c', () => RO.F.filter(f => (f.t > 4 && f.t < 14) || f.t == 17).map(lot)],
      ['Postos', '#4fd07a', () => bombas()],
      ['Oficinas', '#5cc3ff', () => ofics()],
      ['Borracharias', '#f4c81e', () => borrs()],
      ['Aviários', '#ffffff', () => RO.F.filter(f => f.t == 0).map(lot)],
      ['Suínos', '#ff9d8a', () => RO.F.filter(f => f.t == 1).map(lot)],
      ['Leite', '#8fd0ff', () => RO.F.filter(f => f.t == 2).map(lot)],
      ['Comunidades', '#f5c518', () => RO.F.filter(f => f.t == 3).map(lot)],
    ];
  function fecha() {
    for (const i of ['gps', 'gpsG']) document.getElementById(i)?.remove();
    ((cv = cx = tel = cg2 = cg3 = null), (nome = ''));
  }
  // norte de verdade para cima
  const NV = () => D.norte;
  // vista do mapa grande: z vezes maior que o mapa inteiro, com o ponto (cx, cy) no meio
  const FO = (p, t) => `${p} ${t}px "Barlow Condensed","Avenir Next Condensed","Arial Narrow",Arial`,
    VZ = { z: 1, cx: 0, cy: 0 },
    ZM = 40;
  let pino = null; // onde o dedo tocou
  function medidas() {
    const mo = cg2.parentNode,
      W = mo.clientWidth,
      Hh = mo.clientHeight,
      [nx, nz] = NV(),
      ex = -nz,
      ez = nx, // leste
      pr = (x, z) => [x * ex + z * ez, -(x * nx + z * nz)];
    let a = 1e9,
      b = 1e9,
      c = -1e9,
      d = -1e9;
    for (const [n, x, z] of [...D.l, ...RO.F.map(f => ['', f.cx, f.cz])]) { const p = pr(x, z); ((a = Math.min(a, p[0])), (c = Math.max(c, p[0])), (b = Math.min(b, p[1])), (d = Math.max(d, p[1]))); }
    ((a -= 1500), (c += 900), (b -= 600), (d += 500));
    return { W, Hh, pr, a, b, c, d, k0: Math.min(W / (c - a), Hh / (d - b)), un: (p, q) => [p * ex - q * nx, p * ez - q * nz] };
  }
  let MD = null;
  // nao deixa o mapa fugir da moldura
  function prende() {
    const { W, Hh, a, b, c, d, k0 } = MD;
    VZ.z = lim(VZ.z, 1, ZM);
    const k = k0 * VZ.z,
      // e, s: o que a lista aberta tapa na esquerda e embaixo
      l = tel.querySelector('#gpsL'),
      ab = gru >= 0,
      de = ab && l.offsetHeight > Hh * 0.8,
      e = de ? l.offsetWidth : 0,
      s = ab && !de ? l.offsetHeight : 0,
      f = (v, i, j, t, p, q) => ((j - i) * k <= t - p - q ? (i + j) / 2 + (q - p) / 2 / k : lim(v, i + (t / 2 - p) / k, j - (t / 2 - q) / k));
    ((VZ.cx = f(VZ.cx, a, c, W, e, 0)), (VZ.cy = f(VZ.cy, b, d, Hh, 0, s)));
  }
  function grande(ini) {
    const g = cg2.getContext('2d');
    if (ini || !MD) ((MD = medidas()), (pino = null), ([VZ.cx, VZ.cy] = ult ? MD.pr(ult.X, ult.Z) : [(MD.a + MD.c) / 2, (MD.b + MD.d) / 2]), (VZ.z = (MD.d - MD.b) * MD.k0 < MD.Hh * 0.7 ? 2.6 : 1.8));
    prende();
    const { W, Hh, pr } = MD,
      k = MD.k0 * VZ.z,
      gz = Math.min(3.4, VZ.z ** 0.5), // engrossa as ruas junto com o zoom
      ox = W / 2 - VZ.cx * k,
      oz = Hh / 2 - VZ.cy * k,
      q = (x, z) => {
        const p = pr(x, z);
        return [p[0] * k + ox, p[1] * k + oz];
      },
      ve = (p, m = 0) => p[0] > -m && p[0] < W + m && p[1] > -m && p[1] < Hh + m;
    (cg2.width != W * 2 || cg2.height != Math.round(Hh * 2)) && ((cg2.width = W * 2), (cg2.height = Math.round(Hh * 2)), (cg2.style.width = W + 'px'), (cg2.style.height = Hh + 'px'));
    cg2.style.transform = '';
    gest = 0;
    g.setTransform(2, 0, 0, 2, 0, 0);
    ((g.fillStyle = '#27322c'), g.fillRect(0, 0, W, Hh), (g.lineCap = g.lineJoin = 'round'));
    // agua
    {
      g.fillStyle = '#3f6f86';
      const ps = VZ.z > 3 ? 1 : 2,
        t = Math.max(3.2, D.s * ps * k * 1.45);
      for (let j = 0; j < D.nz; j += ps) for (let i = 0; i < D.nx; i += ps) if (H[j * D.nx + i] < D.agua - 1) { const p = q(D.x0 + i * D.s, D.z0 + j * D.s); ve(p, t) && g.fillRect(p[0] - t / 2, p[1] - t / 2, t, t); }
    }
    if (VZ.z > 1.6) {
      ((g.strokeStyle = '#4f8aa6'), (g.lineWidth = Math.max(1.2, 9 * k)));
      for (const r of RIOS) (g.beginPath(), r.p.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...q(p[0], p[1]))), g.stroke());
    }
    const nr = [], // ruas que aparecem de perto, para escrever o nome
      tr = (r, w, c_) => {
        let n = 0,
          m0 = null,
          u = null,
          den = 0;
        ((g.strokeStyle = c_), (g.lineWidth = w), g.beginPath());
        for (const i of r.ids) {
          const p = q(P[i * 3], P[i * 3 + 1]),
            v = ve(p, 60);
          if (u && (v || den)) (n++ && m0 == u ? 0 : g.moveTo(...u), g.lineTo(...p), (m0 = p));
          (v && ve(p, -20) && (nr.length < 400) && (r._v = p), (den = v), (u = p));
        }
        n && g.stroke();
        n && VZ.z > 5 && r.n && r._v && nr.push([r.n, r._v[0], r._v[1], r.k]);
        r._v = null;
      };
    for (const r of [...R].reverse()) tr(r, [3, 2, 1.7, 1, 0.7][r.k] * gz, CR(r));
    if (campo && ult) {
      const o = rota(ult.X, ult.Z).o;
      for (const [c_, w] of [['#0a0f10', 5], ['#f5c518', 3]]) ((g.strokeStyle = c_), (g.lineWidth = w * Math.min(2, gz)), g.beginPath(), o.forEach((p, i) => (i ? g.lineTo(...q(...p)) : g.moveTo(...q(...p)))), g.stroke());
    }
    ((g.textAlign = 'center'), (g.font = FO(700, 15)));
    // nome so entra onde cabe: destino primeiro, depois as cidades maiores
    const oc = Array.from({ length: 22 }, (_, i) => [W - 34, 12 + i * 11, 30]).concat(alvo ? [18, 30, 42, 54, 66].map(y => [130, y, 125]) : []), // os botoes e o quadro do destino
      esc = (t, x, y0, y1, c_) => {
        const lg = g.measureText(t).width / 2 + 2,
          X = lim(x, lg + 3, W - lg - 3);
        for (const y of [y0, y1]) {
          if (y < 12 || y > Hh - 3 || oc.some(o => Math.abs(o[0] - X) < o[2] + lg && Math.abs(o[1] - y) < 14)) continue;
          (oc.push([X, y, lg]), (g.lineWidth = 3), (g.strokeStyle = '#0a0f10'), (g.fillStyle = c_), g.strokeText(t, X, y), g.fillText(t, X, y));
          return;
        }
      },
      tx = (t, x, z, c_, dy = -7, pt = 1) => {
        const p = q(x, z);
        if (!ve(p)) return;
        if (pt) ((g.lineWidth = 3), (g.strokeStyle = '#0a0f10'), (g.fillStyle = c_), g.beginPath(), g.arc(p[0], p[1], 3, 0, 7), g.fill());
        esc(t, p[0], p[1] + dy, p[1] + 7 - dy, c_);
      },
      CL = f => ['#ffffff', '#ff9d8a', '#8fd0ff', '#f5c518'][f.t] || '#ff7a3c';
    // granja e firma so de perto, ou quando o tipo delas foi escolhido embaixo
    const EG = gru >= 0 ? GRU[gru] : null,
      bola = (x, z, l, k) => { const p = q(x, z); ve(p, 9) && ((g.fillStyle = k), (g.strokeStyle = '#0a0f10'), (g.lineWidth = 1.5), g.beginPath(), g.arc(p[0], p[1], l, 0, 7), g.stroke(), g.fill()); };
    if (VZ.z > 2 && !EG) for (const f of RO.F) f.t != 14 && bola(f.cx, f.cz, VZ.z < 4 ? 2.6 : Math.min(5, 1.8 + gz), CL(f));
    // posto aparece sempre, com a bomba desenhada
    if (!EG || EG[0] == 'Postos') for (const f of bombas()) { const p = q(f.cx, f.cz); ve(p, 9) && bomba(g, p[0], p[1], VZ.z < 2 ? 6 : 8); }
    if (!EG || EG[0] == 'Oficinas') for (const f of ofics()) { const p = q(f.cx, f.cz); ve(p, 9) && chaveI(g, p[0], p[1], VZ.z < 2 ? 6 : 8); }
    const DG = EG ? EG[2]() : [];
    for (const d of DG) bola(d.cx ?? d.x, d.cz ?? d.z, 5, EG[1]);
    // Concordia tem lugar garantido, antes ate do destino
    for (const [n, x, z] of D.l) n == 'Concórdia' && tx(n, x, z, '#fff');
    if (alvo) (tx(alvo.n, alvo.x, alvo.z, '#f5c518', 18, 0), alvo && ve(q(alvo.x, alvo.z)) && oc.push([...((p) => [p[0], p[1] - 18])(q(alvo.x, alvo.z)), 14]));
    if (DG.length && VZ.z > 1.5) for (const d of DG) tx(d.n, d.cx ?? d.x, d.cz ?? d.z, EG[1], -10, 0);
    const pes = n => (n == 'Concórdia' ? 1e9 : (D.t || []).find(t => t[3] == n)?.[2] || 0),
      ba = nossaB();
    for (const [n, x, z] of D.l.filter(l => l[0] != 'Concórdia').sort((a, b) => pes(b[0]) - pes(a[0]))) (n == 'Seara' && tx('Mecânica', 17, 0, '#ffb38a', 14), tx(n.replace('Presidente', 'Pres.'), x, z, '#fff'));
    ba && VZ.z > 1.6 && tx('Sede', ba.x, ba.z, '#ffb38a', 17);
    // nome das linhas ao lado das granjas; a mesma linha so repete se a outra granja for longe
    const lj = new Set();
    if (VZ.z > 1.7) {
      g.font = FO(700, 14);
      const ja = [];
      for (const f of [...RO.F].sort((a, b) => (b.t == 3) - (a.t == 3))) {
        const n = f.t == 3 ? f.n : f.li;
        // de longe so as linhas principais; com zoom, todas
        if (f.t > 3 || !n || (VZ.z < 4 && !(f.t == 3 && /Caravaggio|Tiradentes|Pinhal|Guarani|Barra Fria|Lageado dos Pintos|Ouro|Água Verde|Taquaral|São Francisco/.test(n))) || ja.some(o => o[0] == n && hy(o[1] - f.cx, o[2] - f.cz) < 1100)) continue;
        (ja.push([n, f.cx, f.cz]), ve(q(f.cx, f.cz)) && lj.add(n), tx(n, f.cx, f.cz, '#ecdca0', 18, 0));
      }
    }
    // de perto aparecem as granjas, as firmas e o nome das ruas
    g.font = FO(600, 13);
    if (VZ.z >= 4 && !EG) for (const f of [...RO.F].sort((a, b) => (b.t > 3) - (a.t > 3))) f.t != 14 && f.t != 3 && tx(f.n, f.cx, f.cz, CL(f), -8, 0);
    if (nr.length) {
      g.font = FO(600, 12);
      const ja = new Set();
      for (const [n, x, y] of nr.sort((a, b) => a[3] - b[3])) ja.has(n) || lj.has(n) || (ja.add(n), esc(n.replace('Rodovia Transbrasiliana', 'BR-153'), x, y + 4, y - 9, '#cfd8dc'));
    }
    if (pino) {
      const p = q(pino.x, pino.z);
      ((g.fillStyle = '#ff5a35'), (g.strokeStyle = '#fff'), (g.lineWidth = 2), g.beginPath(), g.moveTo(p[0], p[1]), g.arc(p[0], p[1] - 15, 7, Math.PI * 0.82, Math.PI * 2.18), g.closePath(), g.fill(), g.stroke());
    }
    moveis();
  }
  /* Dedo no mapa: um arrasta, dois abrem e fecham, toque duplo aproxima e toque simples marca um
     lugar. Durante o gesto a figura pronta so estica; o desenho nitido vem quando o dedo para. */
  function dedos(mo, ir) {
    const F = new Map();
    let v0 = null, // vista do ultimo desenho
      tm = 0,
      mex = 0,
      ut = 0,
      t0 = 0;
    const pos = e => { const r = mo.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; },
      mostra = () => {
        v0 ||= { ...VZ };
        prende();
        const s = VZ.z / v0.z,
          k = MD.k0 * VZ.z;
        gest = 1;
        cg2.style.transformOrigin = cg3.style.transformOrigin = '0 0';
        cg3.style.transform = cg2.style.transform = `translate(${MD.W / 2 + (v0.cx - VZ.cx) * k - (MD.W / 2) * s}px,${MD.Hh / 2 + (v0.cy - VZ.cy) * k - (MD.Hh / 2) * s}px) scale(${s})`;
        (clearTimeout(tm), (tm = setTimeout(nitido, 140)));
      },
      nitido = () => (clearTimeout(tm), (v0 = null), tel && tel.style.display != 'none' && grande()),
      // aproxima mantendo parado o ponto debaixo do dedo
      zoom = (f, [x, y]) => {
        v0 ||= { ...VZ };
        const a = MD.k0 * VZ.z,
          z = lim(VZ.z * f, 1, ZM),
          b = MD.k0 * z;
        ((VZ.cx += (x - MD.W / 2) * (1 / a - 1 / b)), (VZ.cy += (y - MD.Hh / 2) * (1 / a - 1 / b)), (VZ.z = z), mostra());
      },
      anda = (dx, dy) => { v0 ||= { ...VZ }; const k = MD.k0 * VZ.z; ((VZ.cx -= dx / k), (VZ.cy -= dy / k), mostra()); };
    mo.onpointerdown = e => {
      (e.preventDefault(), e.stopPropagation());
      try { mo.setPointerCapture(e.pointerId); } catch {}
      F.size > 1 || F.set(e.pointerId, pos(e));
      F.size == 1 ? ((mex = 0), (t0 = performance.now())) : (mex = 99);
    };
    mo.onpointermove = e => {
      const u = F.get(e.pointerId);
      if (!u) return;
      const p = pos(e);
      if (F.size == 2) {
        const o = [...F].find(([i]) => i != e.pointerId)[1],
          d0 = hy(u[0] - o[0], u[1] - o[1]),
          d1 = hy(p[0] - o[0], p[1] - o[1]);
        (anda((p[0] - u[0]) / 2, (p[1] - u[1]) / 2), d0 > 12 && d1 > 12 && zoom(d1 / d0, [(p[0] + o[0]) / 2, (p[1] + o[1]) / 2]));
      } else {
        mex += hy(p[0] - u[0], p[1] - u[1]);
        if (mex < 6) return;
        anda(p[0] - u[0], p[1] - u[1]);
      }
      F.set(e.pointerId, p);
    };
    mo.onpointerup = mo.onpointercancel = e => {
      const p = F.get(e.pointerId);
      if (!p) return;
      F.delete(e.pointerId);
      if (F.size) return;
      const ag = performance.now();
      if (e.type != 'pointerup' || mex >= 6 || ag - t0 > 500) return void (v0 && nitido());
      if (ag - ut < 320) return ((ut = 0), (pino = null), ir(null), zoom(2.2, p));
      ut = ag;
      const k = MD.k0 * VZ.z,
        [x, z] = MD.un((p[0] - MD.W / 2) / k + VZ.cx, (p[1] - MD.Hh / 2) / k + VZ.cy);
      marca(x, z, 26 / k);
    };
    // o que tem perto do toque: lote, cidade ou a rua
    function marca(x, z, r) {
      let n = '',
        X = x,
        Z = z,
        m = r;
      for (const f of RO.F) { const d = hy(f.cx - x, f.cz - z); d < m && ((m = d), (n = f.n), ([X, Z] = RO.mundo(f, f.ac, -f.g))); }
      for (const [t, a, b] of D.l) { const d = hy(a - x, b - z); d < m && ((m = d), (n = t), (X = a), (Z = b)); }
      const i = no(X, Z);
      if (!n) {
        ((X = P[i * 3]), (Z = P[i * 3 + 1]));
        if (hy(X - x, Z - z) > r * 3) return ((pino = null), ir(null), grande());
        n = olha(X, Z, 1).b?.r.n || 'Lugar marcado';
      }
      ((pino = { n: n.replace('Rodovia Transbrasiliana', 'BR-153'), x: X, z: Z }), ir(pino), grande());
    }
    mo.onwheel = e => (e.preventDefault(), zoom(Math.exp(-lim(e.deltaY, -120, 120) * 0.004), pos(e)));
    return { zoom: f => zoom(f, [MD.W / 2, MD.Hh / 2]), eu: () => ult && (([VZ.cx, VZ.cy] = MD.pr(ult.X, ult.Z)), (VZ.z = Math.max(VZ.z, 7)), nitido()) };
  }
  // seta grande de destino, com a ponta no lugar certo
  function alfinete(g, x, y, n, c) {
    (g.beginPath(), g.moveTo(x, y), g.lineTo(x + n * 0.62, y - n * 0.72), g.lineTo(x + n * 0.26, y - n * 0.72), g.lineTo(x + n * 0.26, y - n * 1.45), g.lineTo(x - n * 0.26, y - n * 1.45), g.lineTo(x - n * 0.26, y - n * 0.72), g.lineTo(x - n * 0.62, y - n * 0.72), g.closePath());
    ((g.lineJoin = 'round'), (g.lineWidth = n * 0.24), (g.strokeStyle = '#0a0f10'), g.stroke(), (g.fillStyle = c), g.fill());
  }
  /* O que anda por cima do mapa grande. E leve: redesenha sozinho com o mapa aberto.
     Quem esta fora da tela vira uma ponta na beirada, apontando para o lado dele. */
  function moveis() {
    if (!cg3 || !MD) return;
    const { W, Hh, pr } = MD,
      g = cg3.getContext('2d'),
      k = MD.k0 * VZ.z,
      q = (x, z) => { const p = pr(x, z); return [(p[0] - VZ.cx) * k + W / 2, (p[1] - VZ.cy) * k + Hh / 2]; },
      giro = a => { const u = pr(Math.cos(a), -Math.sin(a)); return Math.atan2(u[0], -u[1]); },
      escr = (t, x, y, c) => {
        const l = g.measureText(t).width / 2 + 4;
        ((x = lim(x, l, W - l)), (g.lineWidth = 4), (g.lineJoin = 'round'), (g.strokeStyle = '#0a0f10'), (g.fillStyle = c), g.strokeText(t, x, y), g.fillText(t, x, y));
      },
      // moldura util: fora dela esta tapado pelos botoes
      [e, d, c, b] = [16, W - 72, 20, Hh - 34],
      fora = (p, cor, t) => {
        if (p[0] > 0 && p[0] < W && p[1] > 0 && p[1] < Hh) return 0;
        const mx = (e + d) / 2,
          my = (c + b) / 2,
          dx = p[0] - mx,
          dy = p[1] - my,
          f = Math.min((d - e) / 2 / Math.max(1e-6, Math.abs(dx)), (b - c) / 2 / Math.max(1e-6, Math.abs(dy))),
          x = mx + dx * f,
          y = my + dy * f;
        seta(g, x, y, Math.atan2(dx, -dy), 12, cor);
        escr(t, x + (x < e + 30 ? 40 : x > d - 30 ? -34 : 0), y + (y > my ? -18 : 28), cor);
        return 1;
      };
    (cg3.width != cg2.width || cg3.height != cg2.height) && ((cg3.width = cg2.width), (cg3.height = cg2.height), (cg3.style.width = W + 'px'), (cg3.style.height = Hh + 'px'));
    ((cg3.style.transform = ''), g.setTransform(2, 0, 0, 2, 0, 0), g.clearRect(0, 0, W, Hh), (g.textAlign = 'center'), (g.font = FO(800, 16)));
    if (alvo) {
      const p = q(alvo.x, alvo.z);
      fora(p, '#f5c518', 'Destino') || alfinete(g, p[0], p[1], 22, '#f5c518');
    }
    if (ult) { const p = q(ult.X, ult.Z); fora(p, '#ffffff', 'Voc\u00ea') || seta(g, p[0], p[1], giro(ult.psi), 11); }
    for (const a of amigos()) {
      const p = q(a.x, a.z);
      fora(p, a.c, a.n) || (seta(g, p[0], p[1], giro(a.a), 11, a.c), escr(a.n, p[0], p[1] - 15, a.c));
    }
  }
  // oficina: quadro azul com a chave de boca
  function chaveI(j, x, y, n) {
    (j.save(), j.translate(x, y), j.scale(n / 8, n / 8), (j.fillStyle = '#0a0f10'), j.fillRect(-9, -9, 18, 18), (j.fillStyle = '#1f6fb5'), j.fillRect(-7.5, -7.5, 15, 15));
    (j.rotate(Math.PI / 4), (j.fillStyle = '#fff'), j.fillRect(-1.3, -2.5, 2.6, 8.6), j.beginPath(), j.arc(0, -3.6, 3.3, 0, 7), j.fill(), (j.fillStyle = '#1f6fb5'), j.fillRect(-1.2, -7.2, 2.4, 3.9), j.restore());
  }
  // bomba de combustivel: quadro verde com o desenho branco
  function bomba(j, x, y, n) {
    (j.save(), j.translate(x, y), j.scale(n / 8, n / 8), (j.fillStyle = '#0a0f10'), j.fillRect(-9, -9, 18, 18), (j.fillStyle = '#1f9d55'), j.fillRect(-7.5, -7.5, 15, 15));
    ((j.fillStyle = '#fff'), j.fillRect(-4.5, -5, 6, 10), (j.fillStyle = '#1f9d55'), j.fillRect(-3.3, -3.6, 3.6, 3), (j.strokeStyle = '#fff'), (j.lineWidth = 1.3), j.beginPath(), j.moveTo(1.5, 0), j.lineTo(3.2, 0), j.lineTo(3.2, 3.6), j.lineTo(5, 3.6), j.lineTo(5, -2.2), j.lineTo(3, -4.4), j.stroke(), j.restore());
  }
  // postos de lote e o da cidade
  let BOM = null, BOR = null, OFI = null;
  const borrs = () => (BOR ||= RO.F.filter(f => f.t == 15 || f.t == 16).map(f => (f.t == 16 ? { ...lot(f), n: 'Borracharia do Adelar', s: 'Atr\u00e1s do Posto S\u00e3o Jorge' } : lot(f))));
  const ofics = () => (OFI ||= RO.F.filter(f => f.t == 18).map(lot));
  const bombas = () => (BOM ||= [...RO.F.filter(f => f.t == 4 || f.t == 16).map(lot), ...destinos().filter(d => d.n == 'Posto').map(d => ({ n: 'Posto Lamonato', s: 'Conc\u00f3rdia', x: d.x, z: d.z, cx: d.x, cz: d.z }))]);
  function seta(j, x, y, a, n, cor = '#fff') {
    (j.save(), j.translate(x, y), j.rotate(a), j.beginPath(), j.moveTo(0, -n), j.lineTo(n * 0.72, n * 0.8), j.lineTo(0, n * 0.42), j.lineTo(-n * 0.72, n * 0.8), j.closePath());
    ((j.fillStyle = cor), (j.lineJoin = 'round'), (j.strokeStyle = '#0a0f10'), (j.lineWidth = n * 0.3), j.stroke(), j.fill(), j.restore());
  }
  function hud(dt, C) {
    ult = C;
    if (tel && tel.style.display != 'none' && (T3 -= dt) < 0) ((T3 = 0.25), gest || moveis());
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
    // destino e amigos so quando estao perto, dentro do mapinha
    {
      const co = Math.cos(X), se = Math.sin(X),
        pe = (x, z) => [((x - C.X) * co - (z - C.Z) * se) * Q, ((x - C.X) * se + (z - C.Z) * co) * Q],
        R1 = E - 20,
        poe = (x, z, f) => {
          const p = pe(x, z);
          hy(p[0], p[1]) < R1 && f(E + p[0], E + p[1]);
        };
      for (const b of bombas()) poe(b.cx, b.cz, (x, y) => bomba(N, x, y, 13));
      for (const b of ofics()) poe(b.cx, b.cz, (x, y) => chaveI(N, x, y, 13));
      alvo && poe(alvo.x, alvo.z, (x, y) => alfinete(N, x, y, 30, '#f5c518'));
      for (const a of amigos()) poe(a.x, a.z, (x, y) => seta(N, x, y, X - a.a + Math.PI / 2, 14, a.c));
    }
    (seta(N, E, E, 0, 13), N.beginPath(), N.arc(E, E, E - 3, 0, 7), (N.lineWidth = 5), (N.strokeStyle = '#0b1c1e'), N.stroke());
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
    // com o patio comprado, a passagem do lado continua aberta
    set passagem(v) {
      par0 && (par0.visible = !v);
    },
    postos: () => RO.F.filter(f => f.t == 4 || f.t == 16),
    base: nossaB,
    rota,
    destinos,
    get alvo() {
      return alvo;
    },
    // para os fretes e o transito
    no,
    olha,
    pt: i => [P[i * 3], P[i * 3 + 1]],
    mede,
    tang,
    trechos: (x, z) => cel.get(Math.floor(x / CE) * 4096 + Math.floor(z / CE)),
    // dentro do anel de uma rotula; e quem esta na contramao dele
    naAnel(x, z) {
      const q = olha(x, z, 1);
      return !!q.b && q.b.r.mu && q.u < 1 && /^Rótula/.test(q.b.r.n || '');
    },
    contra(x, z, psi) {
      const q = olha(x, z, 1),
        s = q.b;
      if (!s || !s.r.mu || q.u > 0) return 0;
      return ((s.X - s.x) * Math.cos(psi) - (s.Z - s.z) * Math.sin(psi)) / (hy(s.X - s.x, s.Z - s.z) || 1) < -0.6 ? 1 : 0;
    },
    cruz: i => (cz ||= new Map(nos.filter(n => n.b.length > 1).map(n => [n.i, n]))).get(i),
    predio: n => achaN(b => b.n == n)[0],
    predios: re => achaN(b => re.test(b.n)),
    // beira da rua mais perto, do lado do predio
    margem(x, z) {
      const [X, Z] = (i => [P[i * 3], P[i * 3 + 1]])(no(x, z)),
        q = olha(X, Z, 1),
        s = q.b,
        l = hy(s.X - s.x, s.Z - s.z) || 1,
        nx = -(s.Z - s.z) / l,
        nz = (s.X - s.x) / l,
        d = (x - X) * nx + (z - Z) * nz < 0 ? -1 : 1,
        o = s.r.w * 0.62 * d;
      return [X + nx * o, Z + nz * o];
    },
    // rodovias em fila, ponto a ponto: a blitz, a balanca e a PRF se apoiam aqui
    get eixo() {
      if (ex_) return ex_;
      const Q = [],
        T_ = [],
        rr = [],
        base = RO.F.find(f => f.t == 13),
        bx = base && RO.mundo(base, 0, base.P / 2);
      let prf = -1;
      for (const r of R.filter(r => r.k < 2 && !r.t).sort((a, b) => a.k - b.k || b.c[b.c.length - 1] - a.c[a.c.length - 1])) {
        const L = r.c[r.c.length - 1],
          l = [];
        if (L < 90) continue;
        for (let c = 0; c < L; c += 4) l.push(naRua(r, c));
        let m = 60,
          mi = -1;
        bx && r.k == 0 && l.forEach(([x, z], i) => { const d = hy(x - bx[0], z - bx[1]); d < m && ((m = d), (mi = i)); });
        // a base da PRF fica do lado do recuo: se estiver do outro, a rua entra de tras para a frente
        if (mi >= 0 && prf < 0) {
          const [x, z, tx, tz] = l[mi];
          (bx[0] - x) * -tz + (bx[1] - z) * tx < 0 && (l.reverse(), l.forEach(p => ((p[2] *= -1), (p[3] *= -1))), (mi = l.length - 1 - mi));
          prf = Q.length + mi;
        }
        for (const [x, z, tx, tz] of l) (Q.push({ x, z }), T_.push({ x: tx, z: tz }), rr.push(r));
      }
      const N = Q.length,
        cel2 = new Map();
      Q.forEach((p, i) => { const k = Math.floor(p.x / 24) * 8192 + Math.floor(p.z / 24); (cel2.get(k) || cel2.set(k, []).get(k)).push(i); });
      // trecho reto, plano dos lados, sem cruzamento, ponte, granja nem cidade
      const bom = (i, m, lat) => {
        const r = rr[i],
          t = T_[i],
          p = Q[i];
        if (rr[i - m] != r || rr[i + m] != r || cidade(p.x, p.z)) return 0;
        for (let k = -6; k <= 6; k++) if (T_[i + k].x * t.x + T_[i + k].z * t.z < 0.985) return 0;
        const y = chao(p.x, p.z);
        for (const a of [-12, 0, 12])
          for (const s of [-1, 1]) {
            const x = p.x - t.z * s * lat + t.x * a,
              z = p.z + t.x * s * lat + t.z * a;
            if (Math.abs(chao(x, z) - y) > 0.8 || RO.em(x, z) || RO.entrada(x, z, 3) || outra(x, z, r) < 8) return 0;
          }
        const q = olha(p.x, p.z, 1);
        return q.b && !q.b.p && !q.b.l;
      };
      // blitz so em rodovia e longe de casa: as ruas de saida da cidade nao contam
      let casas = null;
      const foraDaCidade = k => {
        const p = Q[k],
          n = rr[k].n || '';
        if (rr[k].k > 0 && !/^Rodovia/.test(n)) return 0;
        if (hy(p.x - D.c[0], p.z - D.c[1]) < 1900) return 0;
        if (!casas) {
          casas = new Map();
          for (let i = 0; i < D.b.length; i += 8) { const q = Math.floor(D.b[i] / 2000) * 4096 + Math.floor(D.b[i + 1] / 2000); casas.set(q, (casas.get(q) || 0) + 1); }
        }
        let c = 0;
        const a = Math.floor(p.x / 200),
          b = Math.floor(p.z / 200);
        for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) c += casas.get((a + i) * 4096 + b + j) || 0;
        return c < 12;
      };
      const bal = [];
      for (const br of [1, 0])
        for (let i = 40; i < N - 40 && bal.length < (br ? 1 : 2); i += 5)
          if ((rr[i].k == 0) == !!br && bom(i, 34, 10) && [prf, ...bal].every(k => k < 0 || hy(Q[k].x - Q[i].x, Q[k].z - Q[i].z) > (br ? 900 : 1500)) && hy(Q[i].x, Q[i].z) < 6500) bal.push(i);
      return (ex_ = {
        P: Q,
        tg: T_,
        N,
        LT: N * 4,
        bal,
        prf: Math.max(0, prf),
        perto(x, z) {
          let m = 14,
            b = -1;
          const a = Math.floor(x / 24),
            c = Math.floor(z / 24);
          for (let i = a - 1; i <= a + 1; i++) for (let j = c - 1; j <= c + 1; j++) for (const q of cel2.get(i * 8192 + j) || []) { const d = hy(Q[q].x - x, Q[q].z - z); d < m && ((m = d), (b = q)); }
          return b;
        },
        serve: (i, k) => rr[i] == rr[k] && Math.abs(i - k) < 90 && foraDaCidade(k) && bom(k, 8, 9),
        fora: k => foraDaCidade(k),
      });
    },
    // parede solta: posto da PRF e viaturas
    bloco(x, z, w, p, a) {
      const b = { x, z, w, p, a, c: Math.cos(a), s: Math.sin(a), r: hy(w, p) / 2 },
        k = Math.floor(x / CE) * 4096 + Math.floor(z / CE);
      (pre.get(k) || pre.set(k, []).get(k)).push(b);
    },
    set frete(v) {
      fr_ = v;
    },
    get vivos() {
      return [vivoP.size, vivoL.size];
    },
    // pista mais perto: d ate o eixo, u ate a beira
    pista(x, z) {
      const q = olha(x, z, 1);
      // patio e entrada da granja contam como linha de chao
      const f = (!q.b || q.u > 0.4) && (RO.em(x, z) || RO.entrada(x, z, 1));
      // patio da Sadia
      if ((!q.b || q.u > 0.4) && !f && chaoS(x, z) == 1) return { d: 1, u: 0, t: 0, w: 4, n: 'Sadia', p: 0 };
      // grama dentro da planta: segura o caminhao, mas nao e caso de guincho
      if (!f && (!q.b || q.u > 8) && naPlanta(x, z)) return { d: 12, u: 8, t: 1, w: 4, n: 'Sadia', p: 0 };
      return f ? { d: 1, u: 0, t: f.t > 3 && f.t != 7 ? 0 : 1, w: 4, n: f.n, p: 0 } : q.b ? { d: q.d, u: q.u, t: q.b.r.t, w: q.b.r.w, n: q.b.r.n, p: q.b.p } : { d: 1e9, u: 1e9 };
    },
    // altura da lombada debaixo da roda
    lomba(x, z) {
      const q = LO.length ? olha(x, z, 1).b : null;
      return q && q.l ? calombo(q.l, x, z) : 0;
    },
    get roca() {
      return RO;
    },
    get lombadas() {
      return LO;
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
          outra: (x, z) => outra(x, z, null),
          placas: [[27, 57, -2.3, ['PLANALTO  ↑', 'PRES. KENNEDY  ↑']], [-30, -17.5, 1.33, ['R. DR. MARURI  ↑', 'CENTRO  ↑']], [10, -29, 2.6, ['SADIA  ←', 'PLANALTO  ↑']]].map(([x, z, g_, t]) => {
            const l = hy(x, z);
            for (let k = 0; k < 24; k++) {
              const X = x + (x / l) * k,
                Z = z + (z / l) * k;
              if ([-1.9, 0, 1.9].every(o => { const p = emS(X + Math.cos(g_) * o, Z - Math.sin(g_) * o); return olha(...p).u > 2.9 && !dentro(...p, 0.3); })) return [X, Z, g_, t];
            }
            return [x, z, g_, t];
          }),
        });
        G.add(pla);
      }
      if (!tor && D.t && D.t.some(t => t[3] == 'It\u00e1')) {
        tor = torres();
        (tor.position.set(TI[0], D.agua + CH, TI[1]), (tor.rotation.y = 0.5), G.add(tor));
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
        // por fora faltavam as paredes do lado e de tras: o jogo so mostrava a oficina por dentro
        {
          const pt = tex(1024, 256, (c, w, h) => {
              ((c.fillStyle = '#d9cfb6'), c.fillRect(0, 0, w, h), (c.fillStyle = '#23606a'), c.fillRect(0, h * 0.47, w, h), (c.fillStyle = '#c23a1e'), c.fillRect(0, h * 0.45, w, h * 0.025));
              for (let i = 0; i < 5; i++) {
                const x = w * (0.1 + i * 0.172), l = w * 0.11;
                ((c.fillStyle = '#3d484b'), c.fillRect(x - 5, h * 0.12, l + 10, h * 0.25), (c.fillStyle = '#9fb9c0'), c.fillRect(x, h * 0.14, l, h * 0.21), (c.fillStyle = '#3d484b'));
                for (const k of [0.33, 0.66]) c.fillRect(x + l * k - 2, h * 0.14, 4, h * 0.21);
              }
              for (let i = 0; i < 70; i++) { const x = (i * 173) % w, a = 0.03 + (i % 5) * 0.015; ((c.fillStyle = `rgba(60,50,30,${a})`), c.fillRect(x, i % 3 ? 0 : h * 0.47, 2 + (i % 4), h * (0.1 + (i % 7) * 0.05))); }
            }),
            mp = new THREE.MeshStandardMaterial({ map: pt, roughness: 0.85 });
          for (const [w, x, z, a] of [[19.3, 0, -9.12, 0], [18.4, -9.45, 0, Math.PI / 2]]) {
            const q = new THREE.Mesh(new THREE.BoxGeometry(w, 4.3, 0.18), mp);
            (q.position.set(x, 2.1, z), (q.rotation.y = a), tel0.add(q), a || (par0 = q));
          }
        }
        const g = malha(B, M.galp);
        ((g.material = M.galp.clone()), (g.material.side = THREE.DoubleSide), tel0.add(g), G.add(tel0));
      }
      ( (ativo = 1), (G.visible = true), (yv = 0));
    },
    // tudo pronto em volta antes de aparecer
    async apronta(x, z, f) {
      for (let i = 0; i < 4000; i++) {
        if (monta1(x, z, 14)) break;
        if (vivoP.size > 3 && !falta(x, z)) break; // o que falta e so o horizonte, que monta andando
        i % 4 == 3 && (f && f(), await new Promise(r => setTimeout(r)));
      }
    },
    passo(x, z, y) {
      yv = y;
      tor && (tor.visible = hy(x - TI[0], z - TI[1]) < 900);
      pla && (pla.visible = hy(x - 900, z + 2420) < 1100);
      fab && (fab.visible = hy(x - D.fab[0], z - D.fab[1]) < 900);
      monta1(x, z, LEVE ? 3 : 4);
      const ag = performance.now();
      ((RO.arco = RO.passo(x, z, Math.min(0.1, (ag - (RO.ag || ag)) / 1e3), G, noite())), (RO.ag = ag));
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

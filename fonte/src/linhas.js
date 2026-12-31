import * as THREE from 'three';
import { criaMalha } from './gente.js';
import { quadro } from './pesados2.js';
import { cabeSadia } from './marcas.js';
import { placa as placaE, aviso, setaPara, dist as distE } from './placas.js';

/* Interior de Concordia: estradas de chao, morros e comunidades.
   Ligacoes reais: Vitoria fica no caminho da Guarani, e uma secundaria liga a Guarani a Santa Catarina.
   O tracado e resumido, nao e copia do mapa. */
const X0 = -1190,
  X1 = -70,
  Z0 = -560,
  Z1 = 1100,
  PA = 20,
  NX = (X1 - X0) / PA,
  NZ = (Z1 - Z0) / PA;
export const REGIAO = { X0, X1, Z0, Z1 };
let H = null;
const sv = t => ((t = t < 0 ? 0 : t > 1 ? 1 : t), t * t * (3 - 2 * t)),
  hy = Math.hypot;
// altura do morro: a mesma dobra dos triangulos do chao, para roda e desenho nunca discordarem
export function morro(x, z) {
  if (!H || x <= X0 || x >= X1 || z <= Z0 || z >= Z1) return 0;
  const a = (x - X0) / PA,
    b = (z - Z0) / PA,
    i = Math.min(NX - 1, a | 0),
    j = Math.min(NZ - 1, b | 0),
    u = a - i,
    v = b - j,
    k = j * (NX + 1) + i,
    p = H[k],
    q = H[k + 1],
    r = H[k + NX + 1],
    s = H[k + NX + 2];
  return u + v <= 1 ? p + (q - p) * u + (r - p) * v : s + (r - s) * (1 - u) + (q - s) * (1 - v);
}
const J = [-840, 90];
const TR = [
  { n: 'Linha Pinhal', p: [[-75, 432], [-150, 400], [-235, 338], [-330, 330], [-430, 262], [-525, 290], [-620, 222], [-720, 232], [-800, 165], J], m0: 491 },
  { n: 'Linha Guarani', p: [[-262, -535], [-300, -470], [-400, -430], [-470, -345], [-580, -322], [-642, -240], [-660, -150], [-742, -82], [-782, 10], J], m0: 4176 },
  { n: 'Linha Santa Catarina', p: [J, [-930, 62], [-1002, -20], [-990, -130], [-1062, -225], [-1034, -330], [-1096, -410], [-1160, -478], [-1200, -530]], m1: 3236 },
  { n: 'Linha Suruvi', p: [[-376, 742], [-430, 830], [-540, 890], [-660, 930], [-790, 902], [-900, 920], [-988, 850], [-1012, 762]], m0: 906, m1: 1544 },
];
// t: linha, perto do ponto p; lado +1/-1; o que tem
const SI = [
  { id: 'pinhal', n: 'Avi\xE1rio Favero', li: 'Linha Pinhal', t: 0, p: [-330, 330], l: 1, k: 'aves', vila: 'LINHA PINHAL', cl: 'Favero' },
  { id: 'carav', n: 'Granja Pastre', li: 'Linha Caravaggio', t: 0, p: [-720, 232], l: -1, k: 'porco', vila: 'LINHA CARAVAGGIO', cl: 'Pastre' },
  { id: 'vitoria', n: 'Avi\xE1rio Kessler', li: 'Linha Vit\xF3ria', t: 1, p: [-400, -430], l: -1, k: 'aves', cl: 'Kessler' },
  { id: 'guarani', n: 'Leiteria Euclides M. Zanin', li: 'Linha Guarani', t: 1, p: [-660, -150], l: 1, k: 'leite', dono: 'Euclides M. Zanin', vila: 'LINHA GUARANI', cl: 'Euclides M. Zanin' },
  { id: 'catarina', n: 'Armaz\xE9m Linha Santa Catarina', t: 2, p: [-1002, -20], l: 1, k: 'silo', vila: 'LINHA SANTA CATARINA', cl: 'Claudir' },
  { id: 'suruvi', n: 'Serraria Linha Suruvi', t: 3, p: [-660, 930], l: 1, k: 'serra', vila: 'LINHA SURUVI', cl: 'Ademar' },
  { id: 'tverm', n: 'Granja Haas', li: 'Terra Vermelha', t: 0, p: [-525, 290], l: 1, k: 'porco', cl: 'Haas' },
  { id: 'sbras', n: 'Granja Colpani', li: 'Linha S\xE3o Br\xE1s', t: 1, p: [-580, -322], l: 1, k: 'porco', cl: 'Colpani' },
  { id: 'outubro', n: 'Avi\xE1rio Ludwig', li: 'Linha Tr\xEAs de Outubro', t: 2, p: [-1034, -330], l: 1, k: 'aves', cl: 'Ludwig' },
  { id: 'sluiz', n: 'Leiteria Grando', li: 'Linha S\xE3o Luiz', t: 3, p: [-880, 915], l: 1, k: 'leite', cl: 'Grando' },
];

const CURTO = { pinhal: 'LINHA PINHAL', carav: 'L. CARAVAGGIO', vitoria: 'LINHA VIT\xD3RIA', guarani: 'LINHA GUARANI', catarina: 'L. STA. CATARINA', suruvi: 'LINHA SURUVI', tverm: 'TERRA VERMELHA', sbras: 'L. S\xC3O BR\xC1S', outubro: 'TR\xCAS DE OUTUBRO', sluiz: 'L. S\xC3O LUIZ' },
  LONGO = { tverm: 'TERRA VERMELHA', sbras: 'LINHA S\xC3O BR\xC1S', outubro: 'LINHA TR\xCAS DE OUTUBRO', sluiz: 'LINHA S\xC3O LUIZ', vitoria: 'LINHA VIT\xD3RIA' };

export function criaLinhas({ P, nr, N, ds, i0, CH }) {
  const no = m => (((Math.round(m / ds) + i0) % N) + N) % N,
    pts = [], // [x,z,linha,acumulado]
    L = TR.map((t, li) => {
      const p = t.p.map(a => new THREE.Vector3(a[0], 0, a[1])),
        liga = (m, dir) => {
          const k = no(m),
            lado = Math.sign((dir.x - P[k].x) * nr[k].x + (dir.z - P[k].z) * nr[k].z) || 1;
          return { k, v: new THREE.Vector3(P[k].x + nr[k].x * lado * 3.4, 0, P[k].z + nr[k].z * lado * 3.4) };
        };
      let a = null,
        b = null;
      t.m0 != null && ((a = liga(t.m0, p[0])), p.unshift(a.v));
      t.m1 != null && ((b = liga(t.m1, p[p.length - 1])), p.push(b.v));
      const c = new THREE.CatmullRomCurve3(p, false, 'centripetal'),
        lt = c.getLength(),
        n = Math.round(lt / 4),
        q = c.getSpacedPoints(n);
      return { n: t.n, i: li, q, lt, d: lt / n, a: a && a.k, b: b && b.k };
    });
  for (const l of L) l.q.forEach((v, i) => pts.push([v.x, v.z, l.i, i]));
  const tg = (l, i) => {
      const a = l.q[Math.max(0, i - 1)],
        b = l.q[Math.min(l.q.length - 1, i + 1)],
        d = hy(b.x - a.x, b.z - a.z) || 1;
      return [(b.x - a.x) / d, (b.z - a.z) / d];
    },
    cel = new Map();
  for (const p of pts) {
    const k = Math.floor(p[0] / 40) + ',' + Math.floor(p[1] / 40);
    (cel.get(k) || cel.set(k, []).get(k)).push(p);
  }
  const perto = (x, z) => {
    let m = 1e9,
      r = null;
    const a = Math.floor(x / 40),
      b = Math.floor(z / 40);
    for (let i = -1; i < 2; i++)
      for (let j = -1; j < 2; j++)
        for (const p of cel.get(a + i + ',' + (b + j)) || []) {
          const d = (p[0] - x) ** 2 + (p[1] - z) ** 2;
          d < m && ((m = d), (r = p));
        }
    return r ? { d: Math.sqrt(m), l: r[2], i: r[3] } : { d: 1e9 };
  };
  // cada propriedade fica numa area plana ao lado da estrada
  const sit = SI.map(s => {
    const l = L[s.t];
    let i = 0,
      m = 1e9;
    l.q.forEach((v, k) => {
      const d = hy(v.x - s.p[0], v.z - s.p[1]);
      d < m && ((m = d), (i = k));
    });
    const [tx, tz] = tg(l, i),
      nx = -tz * s.l,
      nz = tx * s.l,
      q = l.q[i];
    return { ...s, i, tx, tz, nx, nz, ox: q.x, oz: q.z, x: q.x + nx * 15, z: q.z + nz * 15, cx: q.x + nx * 34, cz: q.z + nz * 34 };
  });
  {
    const h = new Float32Array((NX + 1) * (NZ + 1)),
      f = (x, z) => 11 * Math.sin(x / 150 + 1.1) * Math.cos(z / 135 + 0.4) + 5 * Math.sin(x / 88 + z / 104) + 6,
      mk = (x, z) => {
        let m = 1e9;
        for (let i = 0; i < N; i += 8) m = Math.min(m, (P[i].x - x) ** 2 + (P[i].z - z) ** 2);
        const b = Math.min(x - X0, X1 - x, z - Z0, Z1 - z);
        return sv((Math.sqrt(m) - 85) / 130) * sv(b / 90);
      };
    H = h;
    for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) h[j * (NX + 1) + i] = f(X0 + i * PA, Z0 + j * PA) * mk(X0 + i * PA, Z0 + j * PA);
    // as linhas em S grudadas no chao original antes de aplainar
    const al = sit.map(s => morro(s.cx, s.cz));
    for (let j = 0; j <= NZ; j++)
      for (let i = 0; i <= NX; i++)
        sit.forEach((s, k) => {
          const w = 1 - sv((hy(X0 + i * PA - s.cx, Z0 + j * PA - s.cz) - 78) / 75),
            q = j * (NX + 1) + i;
          h[q] += (al[k] - h[q]) * w;
        });
  }
  const ocup = [];
  for (const l of L) for (let i = 0; i < l.q.length; i += 3) ocup.push([l.q[i].x, l.q[i].z, 8.5]);
  for (const s of sit) for (const [a, b, r] of s.vila ? [[-30, 50, 34], [30, 50, 34], [-16, -30, 17], [10, -32, 17], [46, -34, 26]] : [[-30, 50, 34], [30, 50, 34]]) ocup.push([s.ox + s.tx * a + s.nx * b, s.oz + s.tz * a + s.nz * b, r]);
  for (const s of sit) ocup.push([s.x, s.z, 19], [s.x + s.tx * 16, s.z + s.tz * 16, 15], [s.x - s.tx * 16, s.z - s.tz * 16, 15]);

  /* malha viaria para o GPS: estrada grande + linhas. Terra "custa" mais, para nao mandar todo mundo pelo chao */
  const G = [],
    E = [],
    lig = (a, b, k) => {
      const d = hy(G[a][0] - G[b][0], G[a][1] - G[b][1]);
      (E[a].push([b, d, d * k]), E[b].push([a, d, d * k]));
    },
    cria = (x, z) => (G.push([x, z]), E.push([]), G.length - 1),
    pa = 4;
  for (let i = 0; i < N; i += pa) cria(P[i].x, P[i].z);
  const NP = G.length;
  for (let i = 0; i < NP; i++) lig(i, (i + 1) % NP, 1);
  let jn = -1;
  for (const l of L) {
    let u = -1;
    for (let i = 0; i < l.q.length; i += 3) {
      const g = cria(l.q[i].x, l.q[i].z);
      (u >= 0 && lig(u, g, 1.5), (u = g), i || (l.g0 = g));
    }
    const f = cria(l.q[l.q.length - 1].x, l.q[l.q.length - 1].z);
    (lig(u, f, 1.5), (l.g1 = f));
    l.a != null && lig(l.g0, Math.round(l.a / pa) % NP, 1);
    l.b != null && lig(l.g1, Math.round(l.b / pa) % NP, 1);
  }
  (lig(L[0].g1, L[1].g1, 1), lig(L[0].g1, L[2].g0, 1));
  const vizinho = (x, z) => {
    let m = 1e9,
      r = 0;
    for (let i = 0; i < G.length; i++) {
      const d = (G[i][0] - x) ** 2 + (G[i][1] - z) ** 2;
      d < m && ((m = d), (r = i));
    }
    return r;
  };
  let campo = null;
  const mede = (x, z) => {
    const k = Math.round(x) + ',' + Math.round(z);
    if (campo && campo.k == k) return campo;
    const c = new Float64Array(G.length).fill(1e9),
      m = new Float64Array(G.length),
      nx = new Int32Array(G.length).fill(-1),
      ok = new Uint8Array(G.length),
      a = vizinho(x, z);
    c[a] = 0;
    for (;;) {
      let b = 1e9,
        i = -1;
      for (let j = 0; j < c.length; j++) !ok[j] && c[j] < b && ((b = c[j]), (i = j));
      if (i < 0) break;
      ok[i] = 1;
      for (const [j, d, w] of E[i]) c[i] + w < c[j] && ((c[j] = c[i] + w), (m[j] = m[i] + d), (nx[j] = i));
    }
    return (campo = { k, m, nx });
  };
  // o que cada trevo da rodovia anuncia, do mais perto ao mais longe
  const trevos = [];
  for (const l of L)
    for (const [k, e0, i1] of [[l.a, 0, 9], [l.b, l.q.length - 1, l.q.length - 10]]) {
      if (k == null) continue;
      const v = sit.filter(s => s.t == l.i || (l.i != 3 && s.t != 3)).map(s => ({ n: CURTO[s.id], d: mede(s.x, s.z).m[vizinho(l.q[e0].x, l.q[e0].z)], t: s.t })).filter(s => s.d < 2600 && (s.t == l.i || s.d < 1500)).sort((a, b) => a.d - b.d);
      trevos.push({ m: ((((k - i0) % N) + N) % N) * ds, l: l.i, i0: e0, i1, x: l.q[i1].x, z: l.q[i1].z, v });
    }
  return {
    trevos,
    L,
    sit,
    ocup,
    perto,
    tg,
    // distancia por estrada ate (tx,tz) e os pontos do caminho
    dist: (x, z, tx, tz) => mede(tx, tz).m[vizinho(x, z)],
    rota(x, z, tx, tz, max = 1e9) {
      const c = mede(tx, tz),
        o = [[x, z]];
      let i = vizinho(x, z),
        a = 0;
      const f = c.m[i];
      c.nx[i] >= 0 && (i = c.nx[i]);
      for (; i >= 0 && a < max; i = c.nx[i]) {
        const u = o[o.length - 1];
        ((a += hy(G[i][0] - u[0], G[i][1] - u[1])), o.push(G[i]));
      }
      return (i < 0 && o.push([tx, tz]), { f, o });
    },
    desenha: q => desenha(q, { L, sit, tg, CH, perto, trevos, km: (x, z, s) => mede(s.x, s.z).m[vizinho(x, z)], P }),
  };
}

function desenha({ tex, bloco, mat, col, alt, LEVE, arv }, { L, sit, tg, CH, perto, trevos, km, P }) {
  let se = 77123;
  const R = () => {
      se = (se + 1831565813) | 0;
      let P = Math.imul(se ^ (se >>> 15), 1 | se);
      return ((P = (P + Math.imul(P ^ (P >>> 7), 61 | P)) ^ P), ((P ^ (P >>> 14)) >>> 0) / 4294967296);
    },
    terra = tex(256, 512, (c, w, h) => {
      ((c.fillStyle = '#94582f'), c.fillRect(0, 0, w, h));
      for (let i = 0; i < 1500; i++) {
        const x = R() * w,
          y = R() * h,
          r = 3 + R() * 14;
        ((c.fillStyle = `rgba(${R() < 0.5 ? '120,64,32' : '176,122,78'},${0.05 + R() * 0.1})`), c.beginPath(), c.ellipse(x, y, r, r * 1.7, 0, 0, 7), c.fill());
      }
      // trilho das rodas: terra batida, mais clara; no meio e na beira junta cascalho
      for (const x of [0.25, 0.42, 0.62, 0.78]) {
        const g = c.createLinearGradient((x - 0.075) * w, 0, (x + 0.075) * w, 0);
        (g.addColorStop(0, 'rgba(190,140,98,0)'), g.addColorStop(0.5, 'rgba(190,140,98,.55)'), g.addColorStop(1, 'rgba(190,140,98,0)'));
        ((c.fillStyle = g), c.fillRect((x - 0.075) * w, 0, 0.15 * w, h));
      }
      for (let i = 0; i < 5200; i++) {
        const k = R(),
          x = k < 0.35 ? 0.5 + (R() - 0.5) * 0.14 : k < 0.6 ? R() * 0.17 : k < 0.85 ? 1 - R() * 0.17 : R(),
          v = 95 + R() * 95;
        ((c.fillStyle = `rgba(${v | 0},${(v * 0.88) | 0},${(v * 0.76) | 0},${0.35 + R() * 0.5})`), c.fillRect(x * w, R() * h, 1 + R() * 2.4, 1 + R() * 2.4));
      }
    }),
    mt = new THREE.MeshStandardMaterial({ map: terra, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  terra.wrapS = terra.wrapT = THREE.RepeatWrapping;
  const cor = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
  const fita = (v, u, ix) => {
    const g = new THREE.BufferGeometry();
    (g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)), g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)), g.setIndex(ix), g.computeVertexNormals());
    const m = new THREE.Mesh(g, mt);
    return ((m.receiveShadow = true), m);
  };
  for (const l of L) {
    const n = l.q.length - 1,
      co = 7;
    for (let a = 0; a < n; a += 36) {
      const v = [],
        u = [],
        ix = [],
        b = Math.min(n, a + 36);
      for (let i = a; i <= b; i++) {
        const [tx, tz] = tg(l, i),
          boca = Math.max(l.a != null ? 1 - (i * l.d) / 13 : 0, l.b != null ? 1 - ((n - i) * l.d) / 13 : 0, 0),
          w = 3.3 + boca * boca * 6 + 0.25 * Math.sin(i * 0.7);
        for (let k = 0; k < co; k++) {
          const f = (k / (co - 1)) * 2 - 1,
            x = l.q[i].x - tz * w * f,
            z = l.q[i].z + tx * w * f;
          (v.push(x, CH + alt(x, z) + (Math.abs(f) > 0.99 ? -0.05 : 0.035) - boca * 0.03, z), u.push(k / (co - 1), (i * l.d) / 7));
        }
        if (i < b)
          for (let k = 0; k < co - 1; k++) {
            const q = (i - a) * co + k;
            ix.push(q, q + co, q + 1, q + 1, q + co, q + co + 1);
          }
      }
      const g = new THREE.Group(),
        m = fita(v, u, ix);
      if (m.geometry.attributes.normal.getY(co + 1) < 0) {
        const q = m.geometry.index.array;
        for (let i = 0; i < q.length; i += 3) [q[i], q[i + 1]] = [q[i + 1], q[i]];
        m.geometry.computeVertexNormals();
      }
      g.add(m);
      // cerca de palanque, barranco e araucaria na beira
      const d = criaMalha();
      let tem = 0;
      for (let i = a; i < b; i += 2)
        for (const s of [-1, 1]) {
          const [tx, tz] = tg(l, i),
            x = l.q[i].x - tz * 6.6 * s,
            z = l.q[i].z + tx * 6.6 * s;
          if (i * l.d < 22 && l.a != null) continue;
          if ((n - i) * l.d < 22 || i * l.d < 12) continue;
          if (sit.some(q => hy(x - q.cx, z - q.cz) < 62) || perto(x, z).d < 5.6) continue;
          tem = 1;
          const y = CH + alt(x, z);
          d.cil(0.06, 0.075, 1.25, '#6b523a', x, y + 0.6, z, 0, 0, 0, 5);
          const [ux, uz] = tg(l, i + 2 > n ? i : i + 2),
            j = Math.min(n, i + 2),
            x2 = l.q[j].x - uz * 6.6 * s,
            z2 = l.q[j].z + ux * 6.6 * s,
            c = hy(x2 - x, z2 - z),
            y2 = CH + alt(x2, z2);
          for (const h of [0.55, 1.05]) d.p(new THREE.BoxGeometry(0.02, 0.02, hy(c, y2 - y)).rotateX(-Math.atan2(y2 - y, c)), '#74716a', (x + x2) / 2, (y + y2) / 2 + h, (z + z2) / 2, 0, Math.atan2(x2 - x, z2 - z), 0);
          if (R() < (LEVE ? 0.1 : 0.16)) {
            const o = 10 + R() * 9,
              ax = l.q[i].x - tz * o * s,
              az = l.q[i].z + tx * o * s;
            perto(ax, az).d > 9 && (R() < 0.45 ? araucaria(d, ax, CH + alt(ax, az), az, 0.8 + R() * 0.5, R) : arv.push([ax, az, 0.8 + R() * 0.9, alt(ax, az)]));
          }
        }
      if (tem) {
        const c = d.fim();
        (c.material.dispose(), (c.material = cor), (c.castShadow = true), g.add(c));
      }
      bloco(g);
    }
  }
  /* placas das linhas: tudo virado para quem vem dirigindo */
  {
    // i: ponto da linha; dir: sentido de quem le (1 = para o fim da linha); fica na mao direita
    const poe = (l, i, dir, g, fora = 5.5) => {
        i = Math.max(0, Math.min(l.q.length - 1, Math.round(i)));
        const [tx, tz] = tg(l, i),
          x = l.q[i].x - tz * dir * fora,
          z = l.q[i].z + tx * dir * fora,
          G = new THREE.Group();
        (g.position.set(x, CH + alt(x, z), z), (g.rotation.y = Math.atan2(-tx * dir, -tz * dir)), G.add(g), bloco(G));
      },
      us = [];
    // cada comunidade: nome grande na chegada, dos dois lados, e a propriedade no portao
    for (const s of sit) {
      const l = L[s.t],
        nm = s.vila || LONGO[s.id],
        pas = 78 / l.d,
        ex = s.id == 'guarani' ? [['SEDE BRUM']] : [];
      s.dono && us.push([s.t, s.i - 10], [s.t, s.i - 14], [s.t, s.i - 6]);
      for (const dir of [1, -1]) {
        const i = s.i - dir * pas;
        if (i < 6 || i > l.q.length - 7) continue;
        (poe(l, i, dir, placaE(tex, { w: 4.2, hr: 0.92, pe: 1.35, madeira: 1, linhas: [[nm], ...ex] })), us.push([s.t, i]));
        // portao da propriedade: seta para o lado certo
        const j = s.i - (dir * 24) / l.d,
          [tx, tz] = tg(l, Math.round(j));
        s.dono || poe(l, j, dir, placaE(tex, { w: 3.6, hr: 0.6, pe: 1.2, cor: 'b', madeira: 1, linhas: [[s.n.replace(/ (Linha )?[^ ]+( [^ ]+)*$/, '').toUpperCase() || s.n.toUpperCase(), '', setaPara(tx * dir, tz * dir, s.nx, s.nz)], [(s.cl || '').toUpperCase()]] }));
        us.push([s.t, j]);
      }
    }
    // boca de cada linha na rodovia: placa dupla, lida por quem passa nos dois sentidos
    for (const t of trevos) {
      const l = L[t.l],
        k = Math.round(t.i0 ? l.b : l.a),
        a = P[k],
        b = P[(k + 3) % P.length],
        h = hy(b.x - a.x, b.z - a.z),
        rx = (b.x - a.x) / h,
        rz = (b.z - a.z) / h,
        q = l.q[t.i0 ? t.i0 - 2 : 2],
        vx = t.x - l.q[t.i0].x,
        vz = t.z - l.q[t.i0].z,
        n = Math.min(4, t.v.length),
        fz = sg => t.v.slice(0, n).map(s => [s.n, distE(s.d), setaPara(rx * sg, rz * sg, vx, vz)]),
        g = placaE(tex, { w: 3.9, hr: 0.6, pe: 1.5, madeira: 1, linhas: fz(1), verso: fz(-1) }),
        x = q.x + rx * 13,
        z = q.z + rz * 13,
        G = new THREE.Group();
      (g.position.set(x, CH + alt(x, z), z), (g.rotation.y = Math.atan2(-rx, -rz)), G.add(g), bloco(G));
      // quem volta da linha le o caminho da cidade
      const dir = t.i0 ? 1 : -1,
        cid = [-1520, 130],
        fx = cid[0] - a.x,
        fz2 = cid[1] - a.z,
        lado = fx * rx + fz2 * rz > 0 ? 1 : -1;
      poe(l, t.i0 ? t.i0 - 34 / l.d : 34 / l.d, dir, placaE(tex, { w: 3.6, hr: 0.62, pe: 1.5, linhas: [['CONC\xD3RDIA', '', setaPara(-vx, -vz, rx * lado, rz * lado)], ['RODOVIA', '30 m']] }));
      poe(l, t.i0 ? t.i0 - 48 / l.d : 48 / l.d, -dir, aviso(tex, '40'), 4.6);
    }
    // encontro das tres linhas
    const cr = [
      { l: 0, fim: 1, n: ['tverm', 'pinhal', 'carav'] },
      { l: 1, fim: 1, n: ['guarani', 'sbras', 'vitoria'] },
      { l: 2, fim: 0, n: ['catarina', 'outubro'] },
    ].map(c => {
      const l = L[c.l],
        i = c.fim ? l.q.length - 9 : 8,
        j = c.fim ? l.q.length - 1 : 0;
      return { ...c, l, i, vx: l.q[i].x - l.q[j].x, vz: l.q[i].z - l.q[j].z };
    });
    for (const c of cr) {
      const [qx, qz] = [-c.vx, -c.vz],
        ls = [];
      for (const o of cr)
        if (o != c)
          for (const id of o.n.slice(0, 2).sort((a, b) => km(J[0], J[1], sit.find(s => s.id == a)) - km(J[0], J[1], sit.find(s => s.id == b)))) ls.push([CURTO[id], distE(km(J[0], J[1], sit.find(s => s.id == id))), setaPara(qx, qz, o.vx, o.vz)]);
      poe(c.l, c.fim ? c.l.q.length - 1 - 30 / c.l.d : 30 / c.l.d, c.fim ? 1 : -1, placaE(tex, { w: 3.9, hr: 0.6, pe: 1.4, madeira: 1, linhas: ls }));
    }
    // curvas fechadas e gado
    for (const l of L) {
      let u = -99;
      for (let i = 14; i < l.q.length - 14; i++) {
        const a = tg(l, i - 4),
          b = tg(l, i + 4),
          g = Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]);
        if (Math.abs(g) < 0.5 || (i - u) * l.d < 70) continue;
        u = i;
        for (const dir of [1, -1]) {
          const j = i - (dir * 34) / l.d;
          if (j < 9 || j > l.q.length - 9 || us.some(q => q[0] == l.i && Math.abs(q[1] - j) * l.d < 14)) continue;
          (poe(l, j, dir, aviso(tex, g * dir > 0 ? 'cd' : 'ce'), 4.8), us.push([l.i, j]));
        }
      }
    }
    for (const s of sit) if (s.k == 'leite') for (const dir of [1, -1]) poe(L[s.t], s.i - (dir * 104) / L[s.t].d, dir, aviso(tex, 'boi'), 4.8);
  }
  // lavouras (na mesma grade do morro, para colar no chao) e capoes de mato
  {
    const tl = [
        ['#6b7a2c', '#3f5a1e', '#8c9a45'],
        ['#a88f45', '#8a7434', '#c4ad62'],
        ['#7a4a2b', '#5f3820', '#5d7a35'],
      ].map(([a, b, c]) => {
        const t = tex(128, 128, (k, w, h) => {
          ((k.fillStyle = a), k.fillRect(0, 0, w, h));
          for (let i = 0; i < 8; i++) ((k.fillStyle = b), k.fillRect(i * 16, 0, 6, h));
          for (let i = 0; i < 900; i++) ((k.fillStyle = c), (k.globalAlpha = 0.5), k.fillRect(((R() * 8) | 0) * 16 + 7 + R() * 7, R() * h, 2, 3));
        });
        return ((t.wrapS = t.wrapT = THREE.RepeatWrapping), new THREE.MeshStandardMaterial({ map: t, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
      }),
      livre = (x, z, r) => perto(x, z).d > r && !sit.some(s => hy(x - s.cx, z - s.cz) < 70 + r) && !sit.some(s => s.vila && hy(x - s.ox + s.nx * 26, z - s.oz + s.nz * 26) < 55 + r),
      us = [];
    for (let q = 0, t = 0; q < 16 && t < 900; t++) {
      const w = 3 + ((R() * 3) | 0),
        p = 2 + ((R() * 3) | 0),
        i0 = 2 + ((R() * (NX - w - 4)) | 0),
        j0 = 2 + ((R() * (NZ - p - 4)) | 0),
        x0 = X0 + i0 * PA,
        z0 = Z0 + j0 * PA,
        cx = x0 + w * 10,
        cz = z0 + p * 10;
      if (Math.abs(morro(cx, cz)) < 1.5 || us.some(u => hy(u[0] - cx, u[1] - cz) < 105)) continue;
      let ok = 1;
      for (let i = 0; i <= w && ok; i++) for (let j = 0; j <= p && ok; j++) (livre(x0 + i * PA, z0 + j * PA, 13) && Math.abs(morro(x0 + i * PA, z0 + j * PA)) > 0.2) || (ok = 0);
      if (!ok) continue;
      (us.push([cx, cz]), q++);
      const v = [],
        u = [],
        ix = [],
        gi = q % 2;
      for (let j = 0; j <= p; j++)
        for (let i = 0; i <= w; i++) {
          const x = x0 + i * PA,
            z = z0 + j * PA;
          (v.push(x, CH - 0.03 + alt(x, z), z), u.push(((gi ? x : z) * 1) / 9, (gi ? z : x) / 9));
          if (i < w && j < p) {
            const m = j * (w + 1) + i;
            ix.push(m, m + w + 1, m + 1, m + 1, m + w + 1, m + w + 2);
          }
        }
      const g = new THREE.BufferGeometry();
      (g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)), g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)), g.setIndex(ix), g.computeVertexNormals());
      const m = new THREE.Mesh(g, tl[q % 3]),
        b = new THREE.Group();
      ((m.receiveShadow = true), b.add(m), bloco(b));
    }
    for (let q = 0, t = 0; q < (LEVE ? 13 : 20) && t < 400; t++) {
      const x = X0 + 60 + R() * (X1 - X0 - 120),
        z = Z0 + 60 + R() * (Z1 - Z0 - 120);
      if (Math.abs(morro(x, z)) < 1 || !livre(x, z, 26) || us.some(u => hy(u[0] - x, u[1] - z) < 72)) continue;
      q++;
      for (let i = 0; i < 11; i++) {
        const a = R() * 6.28,
          r = Math.sqrt(R()) * 19;
        arv.push([x + Math.cos(a) * r, z + Math.sin(a) * r, 1 + R() * 0.9, alt(x + Math.cos(a) * r, z + Math.sin(a) * r)]);
      }
    }
  }
  for (const s of sit) {
    const g = new THREE.Group(),
      d = criaMalha(),
      te = criaMalha(),
      y0 = CH + alt(s.cx, s.cz),
      an = Math.atan2(-s.tz, s.tx),
      fr = s.l < 0 ? Math.PI : 0,
      bate = (a, b, w, p) => {
        const q = [W(a - w / 2, b - p / 2), W(a + w / 2, b - p / 2), W(a + w / 2, b + p / 2), W(a - w / 2, b + p / 2)],
          x = q.map(v => v[0]),
          z = q.map(v => v[1]);
        col({ p: q, b: [Math.min(...x), Math.max(...x), Math.min(...z), Math.max(...z)] });
      },
      placa = (t, w, h, c, c2, x, y, z, s, r) => {
        const m = new THREE.Mesh(
          new THREE.PlaneGeometry(w, h),
          new THREE.MeshStandardMaterial({
            roughness: 0.5,
            side: THREE.DoubleSide,
            map: tex(512, Math.max(32, Math.round((512 * h) / w)), (k, W, H) => {
              ((k.fillStyle = c), k.fillRect(0, 0, W, H), (k.fillStyle = c2), (k.textAlign = 'center'), (k.textBaseline = 'middle'));
              t.forEach((u, i) => ((k.font = `800 ${Math.round((H / t.length) * 0.66)}px "Barlow Condensed","Arial Narrow",Arial`), k.fillText(u, W / 2, (H * (i + 0.5)) / t.length + 2, W * 0.92)));
            }),
          }),
        );
        (m.position.set(x, y, z), (m.rotation.y = r + fr), g.add(m));
      },
      W = (a, b) => [s.ox + s.tx * a + s.nx * b, s.oz + s.tz * a + s.nz * b],
      cx = (w, h, p, c, a, y, b, q = 0, m = d) => {
        const [x, z] = W(a, b);
        m.cx(w, h, p, c, x, y0 + y, z, 0, an + q, 0);
      },
      cil = (r, r2, h, c, a, y, b, n = 14) => {
        const [x, z] = W(a, b);
        d.cil(r, r2, h, c, x, y0 + y, z, 0, 0, 0, n);
      },
      // telhado de duas aguas; cumeeira ao longo de w
      telh = (w, p, a, y, b, inc, c, q = 0) => {
        const [x, z] = W(a, b),
          m = p / 2 / Math.cos(inc) + 0.35;
        for (const l of [-1, 1]) {
          const G = new THREE.BoxGeometry(w + 0.7, 0.09, m).rotateX(l * inc).translate(0, y + (Math.tan(inc) * p) / 4, (l * p) / 4);
          te.p(G, c, x, y0, z, 0, an + q, 0);
        }
        for (const l of [-1, 1]) {
          const T = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3((l * w) / 2, y, -p / 2), new THREE.Vector3((l * w) / 2, y, p / 2), new THREE.Vector3((l * w) / 2, y + (Math.tan(inc) * p) / 2, 0)].slice(0, 3));
          (l > 0 || T.setAttribute('position', new THREE.Float32BufferAttribute([...T.attributes.position.array.slice(3, 6), ...T.attributes.position.array.slice(0, 3), ...T.attributes.position.array.slice(6, 9)], 3)), T.computeVertexNormals());
          s._e = s._e || '#e9e4d6';
          te.p(l > 0 ? T : T, s._e, x, y0, z, 0, an + q, 0);
        }
      },
      casa = (a, b, c, w = 9, p = 7) => {
        bate(a, b, w, p);
        ((s._e = c), cx(w, 2.9, p, c, a, 1.45, b), cx(w + 0.1, 0.35, p + 0.1, '#7b5a44', a, 0.17, b), telh(w, p, a, 2.9, b, 0.5, '#9a4a30'));
        for (const x of [-0.28, 0.28]) for (const l of [-1, 1]) cx(1.3, 1.1, 0.06, '#33454d', a + w * x, 1.65, b + l * (p / 2 + 0.02));
        cx(0.95, 2.1, 0.06, '#5a3d28', a, 1.05, b - p / 2 - 0.03);
      };
    // patio de terra com cascalho
    {
      const v = [],
        u = [],
        ix = [],
        nA = 24;
      const [px, pz] = W(0, 15);
      (v.push(px, y0 + 0.03, pz), u.push(0.5, 0.5));
      for (let i = 0; i <= nA; i++) {
        const t = (i / nA) * Math.PI * 2,
          [x, z] = W(Math.cos(t) * 31, 15 + Math.sin(t) * 15);
        (v.push(x, CH + alt(x, z) + 0.02, z), u.push(0.5 + Math.cos(t) * 4, 0.5 + Math.sin(t) * 2));
        i && ix.push(0, i, i + 1);
      }
      const m = fita(v, u, ix);
      if (m.geometry.attributes.normal.getY(0) < 0) {
        const q = m.geometry.index.array;
        for (let i = 0; i < q.length; i += 3) [q[i], q[i + 1]] = [q[i + 1], q[i]];
        m.geometry.computeVertexNormals();
      }
      g.add(m);
    }
    const galpao = (a, b, w, p, cort) => {
      ((s._e = '#dcd9cd'), bate(a, b, w, p));
      (cx(w, 0.7, p, '#cfc9b8', a, 0.35, b), cx(w - 0.1, 1.7, p - 0.1, cort, a, 1.55, b), telh(w, p, a, 2.75, b, 0.32, '#b9beb9'));
      for (let i = 0; i <= w / 6; i++) for (const l of [-1, 1]) cx(0.16, 2.75, 0.16, '#e6e2d6', a - w / 2 + i * 6, 1.37, b + l * (p / 2));
      for (const l of [-1, 1]) cx(0.1, 2.3, 3, '#6d7b80', a + l * (w / 2 + 0.03), 1.2, b);
    };
    const silo = (a, b, r, h, c = '#cfd4d6') => {
      (cil(r, r, h, c, a, h / 2 + 1, b, 18), bate(a, b, r * 1.8, r * 1.8));
      const [x, z] = W(a, b);
      (d.p(new THREE.ConeGeometry(r * 1.05, r * 0.7, 18), '#aeb6b9', x, y0 + h + 1 + r * 0.35, z), d.p(new THREE.ConeGeometry(r, r, 18).rotateX(Math.PI), '#b9c0c3', x, y0 + 1 - r * 0.1, z));
    };
    if (s.k == 'aves') {
      (galpao(-4, 42, 84, 12, '#2f6fae'), galpao(-4, 62, 84, 12, '#2f6fae'), silo(41, 33, 1.3, 3.6), silo(45, 33, 1.3, 3.6), casa(-52, 34, '#e8dcc0'));
      cil(1, 1, 1.9, '#3a7bc2', 52, 3.4, 44);
      cil(0.14, 0.14, 2.6, '#8b9397', 52, 1.3, 44, 6);
    } else if (s.k == 'porco') {
      (galpao(-8, 40, 60, 11, '#8d8577'), galpao(-8, 58, 60, 11, '#8d8577'), silo(27, 34, 1.4, 4), silo(31.5, 34, 1.4, 4), casa(48, 40, '#d9c9b4'));
      cx(26, 0.25, 14, '#33311f', 46, 0.05, 66);
    } else if (s.k == 'leite') {
      (galpao(0, 42, 34, 14, '#c9c3b3'), casa(-34, 36, '#f0eadb'), cx(7, 3.2, 5, '#f4f2ea', 24, 1.6, 32), cil(1.1, 1.1, 2.6, '#dfe4e6', 29.5, 1.3, 32));
      for (let i = 0; i < 9; i++) vaca(d, W, y0, -60 + R() * 110, 58 + R() * 16, R, an);
    } else if (s.k == 'silo') {
      (silo(-14, 42, 4.2, 9), silo(-4, 42, 4.2, 9), silo(6, 42, 4.2, 9), cx(3, 17, 3, '#a9b1b4', 14, 8.5, 38), cx(29, 0.5, 0.8, '#a9b1b4', 0, 14.6, 42), cx(6, 3, 4.5, '#f1ecdd', -30, 1.5, 34));
      // armazem fechado e alto, com moega e monte de milho: nada de galpao de aviario
      s._e = '#e6e0cc';
      (bate(36, 45, 32, 18), cx(32, 8, 18, '#e6e0cc', 36, 4, 45), cx(32.2, 1.1, 18.2, '#d39a1e', 36, 7.4, 45), telh(32, 18, 36, 8, 45, 0.3, '#aeb4b2'));
      for (const q of [26, 36, 46]) cx(5, 5, 0.12, '#4a4f50', q, 2.5, 35.95);
      const r = an + Math.PI;
      placa(['ARMAZ\xC9M DE GR\xC3OS'], 17, 1.7, '#7a4d12', '#fff', ...at(W(36, 35.84), y0 + 6.1), s, r);
      (cx(9, 0.3, 7, '#8b9397', 14, 5.6, 31), cx(5, 0.12, 4, '#33373a', 14, 0.12, 31));
      for (const l of [-4, 4]) for (const q of [-3, 3]) cx(0.25, 5.5, 0.25, '#6d7478', 14 + l, 2.75, 31 + q);
      for (const [a, b, h] of [[-22, 33, 2.4], [-19, 36, 1.8]]) { const [x, z] = W(a, b); d.p(new THREE.ConeGeometry(h * 1.7, h, 16), '#e0ac2e', x, y0 + h / 2, z); }
      (cx(0.3, 4.4, 0.3, '#6d7478', -12, 2.2, 30), cx(0.3, 4.4, 0.3, '#6d7478', -4, 2.2, 30), placa(['COMPRA DE', 'MILHO E SOJA'], 9, 2.4, '#f3d03e', '#2a2413', ...at(W(-8, 29.8), y0 + 3.6), s, r));
      // roca de milho atras
      for (let k = 0; k < 8; k++) cx(74, 1.9, 0.7, k % 2 ? '#6f8a37' : '#5d7a2c', 4, 0.9, 58 + k * 2.1);
    } else {
      (galpao(0, 42, 40, 15, '#7a5b3c'), casa(-36, 36, '#c9d2c0'));
      for (let k = 0; k < 3; k++) for (let i = 0; i < 7 - k * 2; i++) for (let q = 0; q < 2; q++) { const [x, z] = W(30 + q * 6.6, 33 + i * 0.62 + k * 0.62); d.p(new THREE.CylinderGeometry(0.3, 0.3, 6, 8).rotateZ(Math.PI / 2), '#8a6242', x, y0 + 0.3 + k * 0.54, z, 0, an, 0); }
      for (let i = 0; i < 4; i++) cx(4, 1.3, 1.2, '#c49a63', 28 + (i % 2) * 5, 0.65, 44 + (i >> 1) * 2.4);
    }
    // comunidade do outro lado da estrada: capela, salao e campinho
    if (s.vila) {
      const b = -26;
      (bate(-16, b - 1, 9, 20), bate(8, b - 6, 20, 12));
      s._e = '#f3efe4';
      (cx(9, 5, 15, '#f3efe4', -16, 2.5, b - 4), telh(15, 9, -16, 5, b - 4, 0.72, '#9a4a30', Math.PI / 2));
      (cx(3.2, 9.5, 3.2, '#f3efe4', -16, 4.75, b + 5), cx(1.2, 1.7, 0.08, '#4a3a2c', -16, 7.4, b + 6.62), cx(1.7, 2.7, 0.08, '#5a3420', -16, 1.35, b + 6.64));
      const [x, z] = W(-16, b + 5);
      (te.p(new THREE.ConeGeometry(2.5, 3.6, 4).rotateY(Math.PI / 4), '#9a4a30', x, y0 + 11.3, z, 0, an, 0), d.cx(0.13, 1.4, 0.13, '#3a3d40', x, y0 + 13.7, z), d.cx(0.8, 0.13, 0.13, '#3a3d40', x, y0 + 13.9, z, 0, an, 0));
      for (const l of [-1, 1]) for (const q of [-9, -5, -1]) cx(0.08, 2, 0.9, '#5c7f94', -16 + l * 4.53, 2.7, b + q);
      ((s._e = '#d7c79c'), cx(20, 3.6, 12, '#d7c79c', 8, 1.8, b - 6), telh(20, 12, 8, 3.6, b - 6, 0.36, '#a9aeac'), cx(4, 2.6, 0.08, '#7b3b22', 8, 1.3, b + 0.05));
      for (const q of [-6, 6]) cx(1.8, 1.1, 0.08, '#33454d', 8 + q, 1.9, b + 0.05);
      placa(['SAL\xC3O COMUNIT\xC1RIO'], 7, 0.7, '#1f6b45', '#fff', ...at(W(8, b + 0.14), y0 + 3.05), s, an);
      for (const q of [-1, 1]) {
        const g0 = 46 + q * 17;
        for (const w of [-2.2, 2.2]) cx(0.1, 2.2, 0.1, '#f4f4f0', g0, 1.1, b - 8 + w);
        cx(0.1, 0.1, 4.5, '#f4f4f0', g0, 2.2, b - 8);
      }
      for (let i = 0; i < 4; i++) araucaria(d, ...at(W(-32 - i * 7, b - 12 + (i % 2) * 9), y0), 0.9 + R() * 0.5, R);
    }
    // placa do integrado, de frente para quem vem dos dois lados
    if (s.dono) {
      const ip = s.i - 10,
        q0 = L[s.t].q[ip],
        [ux, uz] = tg(L[s.t], ip),
        x = q0.x - uz * s.l * 6.6,
        z = q0.z + ux * s.l * 6.6,
        t = Math.atan2(-uz, ux) + Math.PI / 2,
        v = new THREE.Group();
      (v.position.set(x, CH + alt(x, z), z), (v.rotation.y = t), g.add(v));
      const p = criaMalha();
      p.cx(3.3, 2.3, 0.15, '#f4f2ea', 0, 2.35, 0);
      for (const q of [-1.35, 1.35]) p.cx(0.13, 1.4, 0.13, '#6b523a', q, 0.55, 0);
      const m = p.fim();
      (m.material.dispose(), (m.material = cor), (m.castShadow = true), v.add(m));
      for (const q of [1, -1])
        quadro(v, 3.24, 2.24, [0, 2.35, q * 0.085], q > 0 ? 0 : Math.PI, 1024, 708, k => {
          ((k.fillStyle = '#f7f5ee'), k.fillRect(0, 0, 1024, 708));
          cabeSadia(k, 512, 250, 860, 400);
          ((k.fillStyle = '#c8281f'), k.fillRect(0, 500, 1024, 208));
          ((k.fillStyle = '#fff'), (k.textAlign = 'center'), (k.textBaseline = 'middle'), (k.font = '800 118px "Barlow Condensed","Arial Narrow",Arial'), k.fillText(s.dono, 512, 608, 960));
        });
    }
    const a = d.fim();
    (a.material.dispose(), (a.material = mat), (a.castShadow = a.receiveShadow = true), g.add(a));
    const b = te.fim();
    (b.material.dispose(), (b.material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, side: THREE.DoubleSide })), (b.castShadow = true), g.add(b));
    bloco(g);
  }
}
const at = (p, y) => [p[0], y, p[1]];
function araucaria(d, x, y, z, e, R) {
  const h = 9.5 * e;
  d.cil(0.16 * e, 0.3 * e, h, '#5d4a3c', x, y + h / 2, z, 0, 0, 0, 6);
  // copa em taca, so no alto
  for (let k = 0; k < 3; k++) d.p(new THREE.CylinderGeometry((3.3 - k * 0.75) * e, (1.1 - k * 0.2) * e, 0.75 * e, 9), k == 1 ? '#2f4a2b' : '#27402a', x, y + h * 0.86 + k * 0.95 * e, z, 0, R() * 6, 0);
}
function vaca(d, W, y, a, b, R, an) {
  const [x, z] = W(a, b),
    c = R() < 0.6 ? '#ece9e2' : '#4a3a30',
    r = an + R() * 6,
    p = (u, v) => [x + Math.cos(r) * u + Math.sin(r) * v, z - Math.sin(r) * u + Math.cos(r) * v];
  d.cx(1.7, 0.75, 0.65, c, x, y + 1.05, z, 0, r, 0);
  const [hx, hz] = p(1.1, 0);
  d.cx(0.5, 0.4, 0.34, c == '#ece9e2' ? '#2b2726' : c, hx, y + 1.35, hz, 0, r, 0);
  for (const u of [-0.65, 0.65]) for (const v of [-0.22, 0.22]) { const [q, w] = p(u, v); d.cx(0.14, 0.7, 0.14, c, q, y + 0.35, w); }
}

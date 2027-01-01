import * as THREE from 'three';
import { criaMalha } from './gente.js';
import { placa as placaE } from './placas.js';
import { marcaSadia, marcaCop } from './marcas.js';
import { bando } from './porco.js';
import { viva } from './empresa.js';
import { TAMF, FAZF, BATEF, LONGEF, pecasF, letreiros, placaFirma } from './firmas.js';

/* A roca do mapa novo: aviarios, granjas de suinos, leiterias, comunidades e lavouras na beira das
   linhas de chao. O terreno de cada uma e plano (o relevo ja vem aberto no regiao.bin).
   Conta sempre em (u, v): u ao longo da estrada, v para dentro do lote; v = 0 e a cerca da frente. */
// nome de familia de cada propriedade: um de raiz italiana, um de raiz alema, na ordem do mapa
const FAM = 'Zanella Schneider Dalla_Costa Klein Lazzari Hoffmann Bortolini Becker Piovesan Schmitz Tonello Krüger Menegazzo Weber Bernardi Dietrich Cadorin Lohmann Frigeri Rambo Marchesan Schwingel Toniolo Heck Vezzaro Kunzler Scopel Wagner Comin Stein Rigoni Vogel Balbinot Hartmann Perin Zimmermann Fachin Brandt Gasparetto Fischer Zuchello Kaiser Baldissera Lang Casagrande Reinehr Da_Ros Sehn Moretto Thiele Trevisan Ritter Pasqualotto Bauer Savoldi Hermes Bressan Werlang Cavalli Zampieri Scheffer Battisti Engel Pagnoncelli Hübner Simionato Jung Lorenzetti Müller Gasparini Lenz Cadore Haas Perondi Dreher Sartoretto Braun Dallagnol Schäfer Zanotto Kopper Tibolla Hahn Bedin Arndt Mezzomo Bender Signori Wolfart Parisotto Kraemer'.split(' ').map(q => q.replace('_', ' ')),
  FIXO = { 'Avi\u00e1rio Fornari': 'Fornari', 'Granja Pastre': 'Pastre', 'Avi\u00e1rio Bonassi': 'Bonassi', 'Avi\u00e1rio Linha Guarani': 'Euclides M. Zanin', 'Avi\u00e1rio Linha Pavan': 'Pavan', 'Leiteria Linha Rigon': 'Rigon', 'Leiteria Linha dos Kopp': 'Kopp' };
export const TAM = [
    [118, 66, -46],
    [118, 66, -46],
    [118, 66, -46],
    [74, 46, 0],
    ...TAMF,
  ],
  LARG = 4.2; // meia largura do acesso
const hy = Math.hypot,
  sv = t => ((t = t < 0 ? 0 : t > 1 ? 1 : t), t * t * (3 - 2 * t)),
  CE = 64;

export function criaRoca({ tex, CH, LEVE, buf, quad, malha, cor }) {
  // o que leva o nome da transportadora e redesenhado quando ela muda
  const texV = (w, h, d) => (d.viva ? viva(d.viva, w, h, d) : tex(w, h, d));
  let F = [],
    V = [],
    M = null,
    G0 = null;
  const cel = new Map(),
    celV = new Map(),
    poe = (m, x, z, r, v) => {
      for (let i = Math.floor((x - r) / CE); i <= Math.floor((x + r) / CE); i++)
        for (let j = Math.floor((z - r) / CE); j <= Math.floor((z + r) / CE); j++) {
          const k = i * 4096 + j;
          (m.get(k) || m.set(k, []).get(k)).push(v);
        }
    },
    na = (m, x, z) => m.get(Math.floor(x / CE) * 4096 + Math.floor(z / CE));

  function abre(D) {
    let nf = 0;
    F = (D.g || []).map(([x, z, a, s, g, y, yr, t, n, li], i) => {
      const [W, P, ac] = TAM[t],
        c = Math.cos(a),
        e = Math.sin(a),
        f = { x, z, a, s, g, y, yr, t, W, P, ac, n: D.n[n], i, ux: c, uz: e, vx: -e * s, vz: c * s, va: D.g.slice(0, i).filter(q => q[7] == t).length % 3 };
      ((f.cx = x + (f.vx * P) / 2), (f.cz = z + (f.vz * P) / 2), (f.r = hy(W, P) / 2));
      f.mc = t > 3 ? { 5: 'C', 6: 'C', 8: 'S', 17: 'S' }[t] : t == 0 ? 'S' : t == 2 ? 'C' : D.g.slice(0, i).filter(q => q[7] == 1).length % 2 ? 'C' : 'S';
      if (t < 3) {
        // li: a linha onde fica, para achar no mapa
        f.li = D.n[li] || '';
        const fx = FIXO[f.n], k1 = f.t == 1 && D.g.slice(0, i).filter(q => q[7] == 1).length % 8;
        // uma em cada quatro granjas de porco e maternidade, metade de cada empresa
        f.mat = !fx && (k1 === 2 || k1 === 5) ? 1 : 0;
        f.n = (f.mat ? 'Maternidade' : f.n.split(' ')[0]) + ' ' + (fx || FAM[nf++ % FAM.length]);
      }
      poe(cel, f.cx, f.cz, f.r + 28, f);
      return f;
    });
    V = (D.v || []).map(([x, z, a, w, p, t], i) => {
      const c = Math.cos(a),
        e = Math.sin(a),
        l = { x, z, a, w, p, t, i, ux: c, uz: e, vx: -e, vz: c };
      ((l.cx = x + (l.vx * p) / 2), (l.cz = z + (l.vz * p) / 2), (l.r = hy(w, p) / 2));
      poe(celV, l.cx, l.cz, l.r + 6, l);
      return l;
    });
  }
  const loc = (f, x, z) => [(x - f.x) * f.ux + (z - f.z) * f.uz, (x - f.x) * f.vx + (z - f.z) * f.vz],
    mundo = (f, u, v) => [f.x + f.ux * u + f.vx * v, f.z + f.uz * u + f.vz * v],
    fora = (f, u, v) => hy(Math.max(Math.abs(u) - f.W / 2, 0), Math.max(-v, 0, v - f.P));
  // lote (com folga d) que contem o ponto
  function em(x, z, d = 0) {
    for (const f of na(cel, x, z) || []) {
      const [u, v] = loc(f, x, z);
      if (fora(f, u, v) <= d) return f;
    }
    return null;
  }
  // na entrada: do asfalto ou da linha ate o portao
  function entrada(x, z, d = 0) {
    for (const f of na(cel, x, z) || []) {
      const [u, v] = loc(f, x, z);
      if (v < 0.5 && v > -f.g - 4 && Math.abs(u - f.ac) < LARG + d) return f;
    }
    return null;
  }
  function lavoura(x, z, d = 0) {
    for (const l of na(celV, x, z) || []) {
      const [u, v] = loc(l, x, z);
      if (Math.abs(u) < l.w / 2 + d && v > -d && v < l.p + d) return l;
    }
    return null;
  }
  // terreno: plano no lote, rampa na entrada; us = distancia ate a beira da rua
  // hr: altura da estrada logo ali, que pode estar em ladeira
  function nivel(x, z, n, us, hr) {
    const L = na(cel, x, z);
    if (!L) return n;
    for (const f of L) if (fora(f, ...loc(f, x, z)) <= 0) return f.y;
    for (const f of L) {
      const [u, v] = loc(f, x, z),
        d = fora(f, u, v);
      if (d < 26) {
        n += (f.y - n) * sv(1 - (d - 10) / 16) * Math.max(sv((us - 0.4) / Math.min(5, f.g)), sv(1 - d / 1.6));
        if (v < 0 && v > -f.g - 3) {
          const k = Math.abs(u - f.ac) - LARG;
          k < 5 && us > 0.05 && (n += (f.y + ((hr != null && us < f.g + 4 && Math.abs(hr - f.yr) < 4 ? hr : f.yr) - f.y) * sv(-v / f.g) - n) * sv(1 - k / 5));
        }
      }
    }
    return n;
  }
  const SOLO = ['#6b4a2e', '#6a5230', '#4a4a2a', '#a39a58', '#6f9040', '#a8904e', '#6d4b31'].map(c => cor(c)),
    GRAMA = cor('#6f9442'),
    TERRA = cor('#8a5c3e'),
    corEm = (x, z) => {
      if (em(x, z, 6)) return GRAMA;
      const l = lavoura(x, z, 2);
      return l ? SOLO[l.t] : null;
    };

  // ---------- pecas
  const novo = () => ({ solo: buf(), dois: buf(), galp: buf(), telha: buf(), casa: buf(), tep: buf(), chao: buf(), luz: buf(), agua: buf() }),
    K = {};
  const C_ = h => (K[h] ||= cor(h));
  // oficina de pecas: m espelha o lado do acesso
  function pecas(m) {
    const pis = [];
    const B = novo(),
      d = criaMalha(),
      q = (b, a, k, uv) => quad(b, a[0], a[1], a[2], a[3], C_(k), uv);
    const cx = (w, h, p, k, u, y, v, r = 0, b = 'solo', uv = 0) => {
        const c = Math.cos(r),
          s = Math.sin(r),
          X = m * u,
          f = (i, j, Y) => [X + (c * i * w) / 2 + (s * j * p) / 2, Y, v - (s * i * w) / 2 + (c * j * p) / 2],
          c4 = [[-1, 1], [1, 1], [1, -1], [-1, -1]],
          a = y - h / 2,
          e = y + h / 2;
        for (let i = 0; i < 4; i++) {
          const g = c4[i],
            t = c4[(i + 1) % 4],
            L = i % 2 ? p : w;
          q(B[b], [f(...g, a), f(...t, a), f(...t, e), f(...g, e)], k, uv ? [Math.max(1, Math.round(L / uv)), 1] : null);
        }
        q(B.solo, c4.map(g => f(...g, e)), k);
      },
      cil = (r1, r2, h, k, u, y, v, n = 12) => d.cil(r1, r2, h, k, m * u, y, v, 0, 0, 0, n),
      // telhado de duas aguas ao longo de u
      agua2 = (L, W, k, u, y, v, inc, b = 'galp', oit = '#e8e2d2', gira = 0) => {
        const e = 0.55,
          X = m * u,
          h = (W / 2) * inc,
          a = L / 2 + e,
          w = W / 2 + e,
          y0 = y - e * inc,
          P = gira ? (i, Y, j) => [X + j, Y, v + i] : (i, Y, j) => [X + i, Y, v + j],
          F_ = (x, c, o) => q(x, gira ? [...c].reverse() : c, o, [L / 3, W / 6]);
        for (const s of [1, -1]) F_(B[b], [P(-a * s, y0, w * s), P(a * s, y0, w * s), P(a * s, y + h, 0), P(-a * s, y + h, 0)], k);
        // por baixo, para nao vazar luz
        for (const s of [1, -1]) F_(B.solo, [P(-a * s, y + h - 0.06, 0), P(a * s, y + h - 0.06, 0), P(a * s, y0 - 0.06, w * s), P(-a * s, y0 - 0.06, w * s)], '#7c7a70');
        for (const s of [1, -1]) q(B.dois, [P((L / 2) * s, y, W / 2), P((L / 2) * s, y, -W / 2), P((L / 2) * s, y + h, 0), P((L / 2) * s, y + h, 0)], oit);
      },
      silo = (u, v, r = 1.35, h = 3.4, alvo) => {
        cil(r, r, h, '#d3d8d9', u, 2.1 + h / 2, v, 16);
        for (let i = 1; i < 4; i++) cil(r + 0.03, r + 0.03, 0.07, '#aab2b4', u, 2.1 + (h * i) / 4, v, 16);
        d.p(new THREE.ConeGeometry(r * 1.06, r * 0.75, 16), '#c2c9cb', m * u, 2.1 + h + r * 0.37, v);
        d.p(new THREE.ConeGeometry(r, r * 1.25, 16).rotateX(Math.PI), '#b9c1c4', m * u, 2.1 - r * 0.62, v);
        for (const i of [-1, 1]) for (const j of [-1, 1]) cx(0.1, 2.4, 0.1, '#8f999c', u + i * r * 0.72, 1.2, v + j * r * 0.72);
        cx(0.3, h + 2.2, 0.05, '#8f999c', u + r + 0.12, (h + 2.4) / 2, v);
        if (alvo) d.osso([m * u, 0.75, v], [m * alvo[0], alvo[1], alvo[2]], 0.09, '#dfe3e4');
      },
      lagoa = (u, v, a, b, k, borda, y = 0.05) => {
        const n = 20,
          f = (i, e, Y) => [m * u + Math.cos((i / n) * 6.2832) * (a + e), Y, v + Math.sin((i / n) * 6.2832) * (b + e)];
        for (let i = 0; i < n; i++) {
          q(B.solo, [f(i + 1, 0, 0.3), f(i, 0, 0.3), f(i, 1, 0.34), f(i + 1, 1, 0.34)].reverse(), borda);
          q(B.solo, [f(i + 1, 1, 0.34), f(i, 1, 0.34), f(i, 2.1, -0.1), f(i + 1, 2.1, -0.1)].reverse(), k == 'agua' ? '#7d8a48' : '#7a5a38');
          q(k == 'agua' ? B.agua : B.solo, [f(i + 1, 0.05, y + 0.12), f(i, 0.05, y + 0.12), [m * u, y + 0.12, v], [m * u, y + 0.12, v]], k == 'agua' ? '#ffffff' : k);
        }
      },
      // casa de madeira de colono, com varanda
      casa = (u, v, p1 = '#e8dcc0', p2 = '#8a4a32') => {
        (cx(8.6, 0.5, 7, '#8d877a', u, 0.25, v), cx(8.4, 2.9, 6.8, p1, u, 1.95, v, 0, 'casa', 2.9));
        agua2(8.4, 6.8, '#ffe2cf', u, 3.4, v, 0.62, 'telha', p2);
        (cx(8.4, 0.35, 2.4, '#a39a88', u, 0.18, v - 4.5), q(B.dois, [[m * u - 4.5, 2.5, v - 6], [m * u + 4.5, 2.5, v - 6], [m * u + 4.5, 3.25, v - 3.3], [m * u - 4.5, 3.25, v - 3.3]], '#9c5a40'));
        for (const i of [-4, -1.35, 1.35, 4]) cx(0.13, 2.3, 0.13, '#f0eadb', u + i, 1.4, v - 5.6);
        cx(7.9, 0.09, 0.07, '#f0eadb', u, 1.1, v - 5.6);
        (cx(0.95, 2.05, 0.08, '#6a3d26', u, 1.5, v - 3.43), cx(0.7, 1.9, 0.7, '#8b5a45', u + 2.6, 5, v + 1.4));
        for (const i of [-2.7, 2.7]) q(B.luz, [[m * u + i + 0.55, 1.6, v - 3.45], [m * u + i - 0.55, 1.6, v - 3.45], [m * u + i - 0.55, 2.55, v - 3.45], [m * u + i + 0.55, 2.55, v - 3.45]], '#ffffff');
      },
      // pista de terra batida dentro do lote
      terra = (u0, v0, u1, v1, y = 0.05) => {
        pis.push([u0, v0, u1, v1]);
        const a = Math.min(m * u0, m * u1),
          b = Math.max(m * u0, m * u1),
          i = B.tep.v.length / 3;
        for (const [X, Z] of [[a, v1], [b, v1], [b, v0], [a, v0]]) (B.tep.v.push(X, y, Z), B.tep.n.push(0, 1, 0), B.tep.u.push(X / 9, Z / 9));
        B.tep.ix.push(i, i + 1, i + 2, i, i + 2, i + 3);
      },
      cerca = (pt, fecha = 0, k = '#7b6247') => {
        // palanques e tres fios
        for (let i = 0; i < pt.length - (fecha ? 0 : 1); i++) {
          const [a, b] = pt[i],
            [c, e] = pt[(i + 1) % pt.length],
            L = hy(c - a, e - b),
            n = Math.max(1, Math.round(L / 4.2));
          for (let j = 0; j < n; j++) cx(0.13, 1.35, 0.13, k, a + ((c - a) * j) / n, 0.62, b + ((e - b) * j) / n);
          for (const y of [0.45, 0.8, 1.15]) q(B.dois, [[m * a, y - 0.013, b], [m * c, y - 0.013, e], [m * c, y + 0.013, e], [m * a, y + 0.013, b]], '#b9bcb8');
        }
        if (!fecha) { const [a, b] = pt[pt.length - 1]; cx(0.13, 1.35, 0.13, k, a, 0.62, b); }
      },
      // gramado do lote, com a saia descendo para o barranco
      gramado = (W, P) => {
        const f = (u, y, v) => {
            let d = 9;
            for (const [a, b, c, e] of pis) d = Math.min(d, hy(Math.max(a - m * u, 0, m * u - c), Math.max(b - v, 0, v - e)));
            const k = sv(1 - d / (2.6 + Math.sin(u * 0.9 + v * 1.7) * 0.9)) * 0.9,
              g = 1 + 0.09 * Math.sin(u / 5.3 + v / 8.1) + 0.06 * Math.sin(v / 3.1 - u / 9);
            (B.chao.v.push(u, y, v), B.chao.n.push(0, 1, 0), B.chao.u.push(u / 7, v / 7), B.chao.c.push(...GRAMA.map((c, i) => c * g * (1 - k) + TERRA[i] * k)));
          },
          n = Math.round(W / 1.9),
          p = Math.round(P / 1.9);
        for (let j = 0; j <= p; j++) for (let i = 0; i <= n; i++) f(-W / 2 + (W * i) / n, 0, (P * j) / p);
        for (let j = 0; j < p; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; B.chao.ix.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); }
        const o = [[-W / 2, 0], [W / 2, 0], [W / 2, P], [-W / 2, P]],
          e = [[-W / 2 - 2.5, -1.6], [W / 2 + 2.5, -1.6], [W / 2 + 2.5, P + 2.5], [-W / 2 - 2.5, P + 2.5]];
        for (let i = 0; i < 4; i++) {
          const a = B.chao.v.length / 3,
            j = (i + 1) % 4;
          (f(o[i][0], 0, o[i][1]), f(o[j][0], 0, o[j][1]), f(e[j][0], -0.7, e[j][1]), f(e[i][0], -0.7, e[i][1]), B.chao.ix.push(a, a + 1, a + 2, a, a + 2, a + 3));
        }
      },
      // poste com luz e padrao
      poste = (u, v) => (cil(0.11, 0.16, 7, '#a9a79c', u, 3.5, v, 7), cx(1.3, 0.1, 0.1, '#6d5a44', u, 6.6, v), cx(0.35, 0.55, 0.25, '#c9ccc8', u, 1.6, v - 0.22), cx(0.5, 0.12, 0.25, '#e9e6da', u, 5.9, v - 0.35));
    return { pisoG: (a, b, c, e) => pis.push([Math.min(m * a, m * c), b, Math.max(m * a, m * c), e]), arco, B, d, q, cx, cil, agua2, silo, lagoa, casa, terra, cerca, gramado, poste, m };
  }

  // arco de desinfeccao no portao: o caminhao passa por baixo
  function arco(p, u) {
    for (const s of [-1, 1]) (p.cx(0.22, 5, 0.22, '#e9ecec', u + s * 4.2, 2.5, 2.2), p.cx(0.5, 0.5, 0.5, '#8f999c', u + s * 4.2, 0.25, 2.2));
    (p.cx(8.7, 0.3, 0.3, '#e9ecec', u, 5.05, 2.2), p.cx(7.4, 0.06, 0.07, '#2f6fae', u, 4.86, 2.2));
    for (let i = -3; i <= 3; i++) p.cx(0.07, 0.16, 0.07, '#23282a', u + i, 4.76, 2.2);
    // rodoluvio: agua rasa que lava o pneu
    (p.cx(7.6, 0.08, 3.6, '#a7a599', u, 0.03, 2.4), p.q(p.B.agua, [[p.m * u - 3.4, 0.085, 3.9], [p.m * u + 3.4, 0.085, 3.9], [p.m * u + 3.4, 0.085, 0.9], [p.m * u - 3.4, 0.085, 0.9]], '#ffffff'));
    p.cx(1.6, 1.5, 1.4, '#dfe3e4', u - 6.1, 0.75, 3.2);
  }
  function escritorio(p, u, v) {
    (p.cx(6.4, 2.7, 4.6, '#eef0ea', u, 1.35, v, 0, 'casa', 3.2), p.agua2(6.4, 4.6, '#b9beb9', u, 2.7, v, 0.3), p.cx(0.9, 2, 0.08, '#2f6fae', u + 3.24, 1, v, Math.PI / 2));
  }
  const cercaLote = (p, W, P, ac) => p.cerca([[ac + 4.4, 0.2], [W / 2 - 0.3, 0.2], [W / 2 - 0.3, P - 0.3], [-W / 2 + 0.3, P - 0.3], [-W / 2 + 0.3, 0.2], [ac - 4.4, 0.2]]);

  const FAZ = [
    // aviario: dois galpoes compridos de cortina, silos, exaustores, composteira
    p => {
      const { cx, q, B, m } = p;
      
      (p.terra(-50, -0.4, -42, 15, 0.05), p.terra(-50, 6.8, 54, 14.6, 0.06), p.terra(-46, 14, -38.4, 57, 0.07), p.terra(47.5, 14, 55, 30, 0.07));
      p.gramado(118, 66);
      const CT = [['#2f6fae', '#255a90'], ['#d8b23a', '#b08e26'], ['#e9ebe6', '#c3c8c4']][p.va];
      for (const v of p.va == 1 ? [26] : [26, 46]) {
        const u = 9.5,
          L = 74,
          W = 12;
        cx(L + 0.6, 0.24, W + 1.6, '#b7b2a3', u, 0.1, v);
        for (const s of [-1, 1]) {
          const V_ = v + (s * W) / 2;
          (cx(L, 0.55, 0.16, '#cfc9b8', u, 0.45, V_), cx(L, 0.06, 0.2, '#e9e6da', u, 2.72, V_));
          // cortina azul, aberta em cima: aparece a tela
          cx(L - 0.4, 1.42, 0.07, CT[0], u, 1.42, V_ + s * 0.05, 0, 'galp', 1.1);
          cx(L - 0.4, 0.1, 0.13, CT[1], u, 2.14, V_ + s * 0.05);
          cx(L - 0.6, 0.5, 0.04, '#2b3133', u, 2.44, V_ - s * 0.03);
          for (let i = 0; i <= 12; i++) cx(0.17, 2.8, 0.2, '#e9e6da', u - L / 2 + 0.1 + (i * (L - 0.2)) / 12, 1.4, V_);
        }
        for (const s of [-1, 1]) cx(0.16, 2.8, W, '#dfdccf', u + (s * L) / 2, 1.4, v);
        p.agua2(L, W, '#c9cfcf', u, 2.8, v, 0.32, 'galp', '#dfdccf');
        cx(L - 2, 0.35, 0.7, '#a9b1b2', u, 4.85, v);
        // exaustores na ponta
        for (let i = 0; i < 5; i++) {
          const V_ = v - 4.4 + i * 2.2;
          (cx(0.5, 1.75, 1.9, '#d9dcda', u + L / 2 + 0.3, 1.35, V_), cx(0.06, 1.5, 1.6, '#16191b', u + L / 2 + 0.56, 1.35, V_));
        }
        // porta de servico e sala de controle, do lado dos silos
        (cx(3.6, 2.6, 6, '#eceadf', u - L / 2 - 1.8, 1.3, v, 0, 'casa', 3), p.agua2(6, 3.6, '#b9beb9', u - L / 2 - 1.8, 2.6, v, 0.2, 'galp', '#eceadf', 1));
        cx(0.06, 2.1, 1, '#2f6fae', u - L / 2 - 3.63, 1.05, v);
        for (const s of [-1, 1]) p.silo(-34.6, v + s * 4.3, 1.35, 3.4, [-27.4, 3.3, v + s * 2]);
        // botijao de gas do aquecimento
        (p.d.cil(0.55, 0.55, 2.6, '#f1f2ee', m * (u + 12), 0.95, v + 8, 0, 0, Math.PI / 2, 12), cx(0.12, 0.5, 0.8, '#8f999c', u + 11, 0.25, v + 8), cx(0.12, 0.5, 0.8, '#8f999c', u + 13, 0.25, v + 8));
      }
      // composteira
      (cx(11, 0.2, 4.4, '#a7a294', 41, 0.1, 3.2), p.agua2(11, 4.4, '#a8553c', 41, 2.6, 3.2, 0.3, 'telha', '#7a5b3c'));
      for (let i = 0; i <= 4; i++) cx(0.16, i % 4 ? 1.3 : 2.6, 4.2, '#7a5b3c', 35.6 + i * 2.7, i % 4 ? 0.65 : 1.3, 3.2);
      cx(10.8, 1.3, 0.14, '#7a5b3c', 41, 0.65, 1.2);
      for (let i = 0; i < 4; i++) cx(2.3, 0.7, 2.6, '#5a4330', 37 + i * 2.7, 0.45, 2.7);
      // caixa d'agua
      for (const i of [-0.8, 0.8]) for (const j of [-0.8, 0.8]) cx(0.2, 4.6, 0.2, '#8f999c', -54 + i, 2.3, 55 + j);
      (cx(2.4, 0.15, 2.4, '#8f999c', -54, 4.6, 55), p.cil(1.15, 1, 1.7, '#2f73b5', -54, 5.5, 55, 16));
      (p.casa(-53, 39, ...[['#e8dcc0', '#8a4a32'], ['#bfd3dc', '#5c6e7a'], ['#e9c9a2', '#7a4a34']][p.va]), escritorio(p, -53.6, 21), arco(p, -46), p.poste(-56.5, 6), cercaLote(p, 118, 66, -46));
    },
    // suinos: telha de barro, silo por galpao, embarcadouro, esterqueira e biodigestor
    p => {
      const { cx, q, m } = p;
      
      (p.terra(-50, -0.4, -42, 15, 0.05), p.terra(-50, 6.8, 36, 14.6, 0.06), p.terra(-41, 14, -33, 20, 0.07));
      p.gramado(118, 66);
      for (const v of [26, 46])
        for (const u of p.va == 1 && v == 46 ? [22] : [-10, 22]) {
          const L = 28,
            W = 11;
          cx(L + 0.6, 0.24, W + 1.4, '#b7b2a3', u, 0.1, v);
          for (const s of [-1, 1]) {
            const V_ = v + (s * W) / 2;
            if (s < 0) {
              // do lado da estrada a cortina fica erguida e a baia e de grade: aparecem os porcos
              (cx(L, 0.3, 0.18, '#e6e1d2', u, 0.34, V_), cx(L - 0.3, 0.22, 0.16, '#f4f3ec', u, 2.42, V_ - 0.05));
              for (const y of [0.66, 0.84, 1.02]) cx(L - 0.2, 0.05, 0.05, '#8d9498', u, y, V_);
            } else (cx(L, 1.05, 0.18, '#e6e1d2', u, 0.7, V_), cx(L - 0.3, 0.75, 0.06, '#f4f3ec', u, 1.55, V_ + 0.06, 0, 'galp', 1.3), cx(L - 0.4, 0.5, 0.04, '#23282a', u, 2.2, V_ - 0.03));
            for (let i = 0; i <= 7; i++) cx(0.2, 2.6, 0.24, '#d8d2c0', u - L / 2 + 0.1 + (i * (L - 0.2)) / 7, 1.3, V_);
          }
          // baias e cochos
          for (let i = 1; i < 7; i++) cx(0.1, 0.8, W - 0.4, '#b9b4a6', u - L / 2 + 0.1 + (i * (L - 0.2)) / 7, 0.62, v);
          cx(L - 0.6, 0.35, 0.4, '#8f8a7c', u, 0.4, v - 0.4);
          for (const s of [-1, 1]) (cx(0.18, 2.6, W, '#e6e1d2', u + (s * L) / 2, 1.3, v), cx(0.08, 2, 1.1, '#6a3d26', u + s * (L / 2 + 0.1), 1, v));
          p.va == 2 ? p.agua2(L, W, '#c3caca', u, 2.6, v, 0.34, 'galp', '#e6e1d2') : p.agua2(L, W, '#f2cdb8', u, 2.6, v, 0.42, 'telha', '#e6e1d2');
          p.silo(u - L / 2 - 2.2, v - 3.2, 1.2, 2.9, [u - L / 2 + 0.4, 2.9, v]);
        }
      // embarcadouro com rampa: a carreta encosta de re
      (cx(3.4, 1.25, 5, '#aaa699', -37, 0.62, 23), q(p.B.solo, [[m * -37 - 1.7, 1.25, 25.5], [m * -37 - 1.7, 0.02, 31], [m * -37 + 1.7, 0.02, 31], [m * -37 + 1.7, 1.25, 25.5]], '#9b978a'));
      for (const s of [-1, 1]) (cx(0.1, 0.1, 5, '#c23b2c', -37 + s * 1.65, 2.2, 23), cx(0.1, 0.1, 5, '#c23b2c', -37 + s * 1.65, 1.75, 23), [-2.3, 0, 2.3].forEach(o => cx(0.12, 1.1, 0.12, '#c23b2c', -37 + s * 1.65, 1.75, 23 + o)));
      // esterqueira de lona preta e biodigestor inflado
      p.lagoa(47, 50, 8.2, 8, '#3a3022', '#17191a');
      p.lagoa(47, 25, 8.4, 9, '#17191a', '#17191a');
      p.d.p(new THREE.SphereGeometry(1, 18, 8, 0, 6.2832, 0, Math.PI / 2), '#1d2124', m * 47, 0.2, 25, 0, 0, 0, [8, 3, 8.6]);
      (p.d.osso([m * 47, 0.5, 34], [m * 47, 0.5, 42], 0.16, '#d9dcda'), p.d.osso([m * 36.3, 0.4, 46], [m * 40, 0.4, 48], 0.16, '#d9dcda'), p.d.osso([m * 36.3, 0.4, 26], [m * 39.5, 0.4, 25], 0.16, '#d9dcda'));
      // queimador de gas
      (p.cil(0.09, 0.12, 4.2, '#8f999c', 56, 2.1, 36, 8), p.cil(0.22, 0.14, 0.5, '#5c6568', 56, 4.4, 36, 8));
      // deposito de adubo e maquinas
      (cx(18, 0.15, 5, '#a7a294', -10, 0.08, 3.4), cx(18, 2.8, 0.15, '#8d8577', -10, 1.4, 1.05, 0, 'galp', 3), p.agua2(18, 5, '#b9beb9', -10, 2.9, 3.4, 0.22, 'galp', '#8d8577'));
      for (let i = 0; i <= 4; i++) cx(0.18, 2.9, 0.18, '#7a5b3c', -18.8 + i * 4.4, 1.45, 5.7);
      for (let i = 0; i < 3; i++) cx(2.6, 1.1, 2.4, '#e7e2d0', -16 + i * 3, 0.65, 2.8);
      trator(p, -4.5, 3.5);
      // piquete de barro na frente, com casinha: e o que se ve da estrada
      (p.terra(12, 1, 36, 6.2, 0.05), p.cerca([[12, 0.9], [36, 0.9], [36, 6.3], [12, 6.3], [12, 0.9]]));
      for (const u of [17, 31]) (p.agua2(3.2, 2.4, '#b9beb9', u, 1.1, 4.6, 0.3, 'galp', '#8d8577'), cx(3, 1.1, 0.1, '#8d8577', u, 0.55, 5.7), [-1.5, 1.5].forEach(o => cx(0.1, 1.1, 2.2, '#8d8577', u + o, 0.55, 4.6)));
      cx(4, 0.3, 0.6, '#8f8a7c', 24, 0.16, 5.3);
      (p.casa(-53, 42, ...[['#dfe6da', '#5c6e4a'], ['#f0e2b8', '#9a6a30'], ['#e2d2c6', '#7d3f34']][p.va]), escritorio(p, -53.6, 22), arco(p, -46), p.poste(-56.5, 6), cercaLote(p, 118, 66, -46));
    },
    // leite: galpao das vacas, ordenha com tanque, silagem, piquetes e acude
    p => {
      const { cx, m } = p;
      
      (p.terra(-50, -0.4, -42, 15, 0.05), p.terra(-50, 6.8, 32, 14.6, 0.06), p.terra(-14, 14, -6, 36, 0.07));
      p.gramado(118, 66);
      {
        const u = -9,
          v = 44,
          L = 32,
          W = 14;
        (cx(L + 1, 0.2, W + 1, '#b7b2a3', u, 0.1, v), p.va == 1 ? p.agua2(L, W, '#ffe2cf', u, 4, v, 0.45, 'telha', '#c9c3b3') : p.agua2(L, W, '#c9cfcf', u, 4, v, 0.34, 'galp', '#c9c3b3'));
        for (const s of [-1, 0, 1]) for (let i = 0; i <= 6; i++) cx(0.22, s ? 4 : 6, 0.22, '#8d9aa0', u - L / 2 + 0.2 + (i * (L - 0.4)) / 6, s ? 2 : 3, v + (s * W) / 2);
        for (const s of [-1, 1]) for (const y of [0.6, 1.05]) cx(L, 0.07, 0.07, '#8d9aa0', u, y, v + (s * W) / 2);
        (cx(L - 2, 0.35, 1.1, '#cdb04e', u, 0.35, v), cx(L - 1, 0.5, 0.14, '#cfc9b8', u, 0.4, v - 0.7), cx(L - 1, 0.5, 0.14, '#cfc9b8', u, 0.4, v + 0.7));
      }
      // ordenha e tanque resfriador
      (cx(16, 3, 7, '#f1efe6', 22, 1.5, 21, 0, 'casa', 3.2), p.agua2(16, 7, '#f2cdb8', 22, 3, 21, 0.45, 'telha', '#f1efe6'));
      (p.d.cil(1.1, 1.1, 3.4, '#e3e8ea', m * 33, 1.5, 20, 0, 0, Math.PI / 2, 16), cx(0.3, 0.7, 1.6, '#8f999c', 32, 0.35, 20), cx(0.3, 0.7, 1.6, '#8f999c', 34, 0.35, 20), cx(5, 0.12, 4, '#b7b2a3', 33, 0.06, 20));
      p.agua2(5.4, 4.6, '#b9beb9', 33, 3.2, 20, 0.2);
      for (const i of [-2.5, 2.5]) for (const j of [-2, 2]) cx(0.14, 3.2, 0.14, '#8f999c', 33 + i, 1.6, 20 + j);
      // silagem de trincheira, com lona e pneus
      for (let i = 0; i < 3; i++) {
        const u = -28 + i * 9;
        for (const s of [-1, 1]) cx(0.3, 1.3, 5.4, '#b1ac9f', u + s * 3.8, 0.65, 3.3);
        (cx(7.3, 1.35, 5, '#1b1e20', u, 0.62, 3.3), p.d.p(new THREE.CylinderGeometry(2.55, 2.55, 7.3, 10, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2), '#24282a', m * u, 1.25, 3.3, 0, 0, 0, [1, 0.3, 1]));
        for (let k = 0; k < 6; k++) p.d.p(new THREE.TorusGeometry(0.34, 0.14, 5, 10).rotateX(Math.PI / 2), '#0f1112', m * (u - 2.6 + (k % 3) * 2.6), 2.05 - (k > 2 ? 0.12 : 0), 2.6 + (k > 2 ? 1.6 : 0));
      }
      // galpao velho de madeira com feno
      (cx(9, 3.2, 6.6, '#7a5b3c', -33, 1.6, 54, 0, 'galp', 2.2), p.agua2(9, 6.6, '#94492f', -33, 3.2, 54, 0.6, 'telha', '#7a5b3c'), cx(2.6, 2.5, 0.08, '#2c2018', -33, 1.25, 50.66));
      for (let i = 0; i < 4; i++) p.d.cil(0.75, 0.75, 1.3, '#c9ae62', m * (-26.5 + (i % 2) * 1.6), i > 1 ? 2.1 : 0.75, 53 + (i > 1 ? 0.7 : 0) * 0 + (i % 2) * 0.1, Math.PI / 2, 0, 0, 12);
      trator(p, -24, 21);
      // piquetes e acude
      (p.cerca([[12, 30], [58.6, 30]], 0, '#8a6b48'), p.cerca([[12, 30], [12, 65.6]], 0, '#8a6b48'), p.cerca([[38, 15.5], [38, 29]], 0, '#8a6b48'), p.cerca([[38, 15.5], [58.6, 15.5]], 0, '#8a6b48'));
      p.lagoa(46, 51, 9, 9, 'agua', '#8a6a42');
      // horta
      for (let i = 0; i < 5; i++) (cx(8, 0.22, 0.8, '#5a3d28', -53, 0.1, 24.5 + i * 1.35), cx(7.6, 0.25, 0.5, ['#5f9a35', '#7fb04a', '#3f7a34'][i % 3], -53, 0.3, 24.5 + i * 1.35));
      (p.casa(-53, 42, ...[['#cfdbe2', '#7b6a55'], ['#e6b48c', '#6e4230'], ['#e8ecd8', '#4f6a48']][p.va]), p.poste(-56.5, 6), cercaLote(p, 118, 66, -46));
      // porteira de madeira aberta
      for (let i = 0; i < 4; i++) cx(0.09, 0.13, 3.8, '#efece2', -50.3, 0.35 + i * 0.32, 2.2);
      for (const s of [-1, 1]) cx(0.28, 1.9, 0.28, '#6a4a30', -46 + s * 4.4, 0.95, 0.2);
    },
    // comunidade: capela, salao, cruz e parada de onibus
    p => {
      const { cx, m } = p,
        CP = ['#f3efe4', '#bfd6df', '#efd9a0'][p.va];
      
      (p.terra(-5, -0.4, 5, 12, 0.05), p.terra(-34, 7, 34, 17, 0.06));
      p.gramado(74, 46);
      (cx(9, 0.5, 16, '#a7a294', -17, 0.25, 30), cx(8.4, 5, 15, CP, -17, 3, 30.4), p.agua2(15, 8.4, '#ffe2cf', -17, 5.5, 30.4, 0.75, 'telha', CP, 1));
      (cx(3.2, 10, 3.2, CP, -17, 5.4, 22), p.d.p(new THREE.ConeGeometry(2.6, 3.6, 4).rotateY(Math.PI / 4), '#94492f', m * -17, 12.2, 22), cx(0.14, 1.7, 0.14, '#e8e2cf', -17, 14.8, 22), cx(0.9, 0.14, 0.14, '#e8e2cf', -17, 15.1, 22));
      (cx(1.7, 2.8, 0.1, '#5a3420', -17, 1.8, 20.36), cx(1.2, 1.7, 0.1, '#3a322b', -17, 8.2, 20.36), p.cx(2.6, 0.24, 1.2, '#b7b2a3', -17, 0.36, 19.8));
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) (cx(0.08, 2.1, 1, '#5b7f94', -17 + s * 4.22, 3, 25.6 + i * 3.4), cx(0.06, 0.22, 1.3, '#dcd6c6', -17 + s * 4.24, 1.85, 25.6 + i * 3.4));
      (cx(22, 0.4, 13, '#a7a294', 14, 0.2, 30), cx(21, 3.4, 12, '#e6d9b4', 14, 2.1, 30, 0, 'casa', 3.5), p.agua2(21, 12, '#c9cfcf', 14, 3.8, 30, 0.34, 'galp', '#e6d9b4'), cx(2.4, 2.5, 0.1, '#6a3d26', 14, 1.65, 23.94));
      // churrasqueira do salao
      cx(1.1, 5.6, 1.1, '#8b5a45', 25.4, 2.8, 33);
      // parada de onibus
      (cx(3.6, 0.15, 1.8, '#a7a294', 12, 0.08, 3), cx(3.4, 2.2, 0.12, '#8b5a45', 12, 1.2, 3.8), cx(0.12, 2.2, 1.5, '#8b5a45', 10.35, 1.2, 3.1), cx(0.12, 2.2, 1.5, '#8b5a45', 13.65, 1.2, 3.1), cx(3.9, 0.14, 2.1, '#9c5a40', 12, 2.4, 3), cx(3, 0.1, 0.45, '#7a5b3c', 12, 0.55, 3.45));
      // cruz da missao
      (cx(0.26, 4.4, 0.26, '#6a4a30', -30, 2.2, 21), cx(1.9, 0.26, 0.26, '#6a4a30', -30, 3.4, 21), cx(1.4, 0.5, 1.4, '#a7a294', -30, 0.25, 21));
      (p.poste(33, 5.5), p.cerca([[5.6, 0.2], [36.7, 0.2], [36.7, 45.7], [-36.7, 45.7], [-36.7, 0.2], [-5.6, 0.2]]));
    },
  ];
  function trator(p, u, v) {
    const { cx, m } = p,
      r = (R, w, a, b) => (p.d.cil(R, R, w, '#17191a', m * (u + a), R, v + b, Math.PI / 2, 0, 0, 14), p.d.cil(R * 0.5, R * 0.5, w + 0.04, '#e9e4d2', m * (u + a), R, v + b, Math.PI / 2, 0, 0, 10));
    (cx(1.7, 0.6, 0.65, '#c8372a', u + 0.75, 1.1, v), cx(1.2, 0.35, 0.8, '#33383a', u - 0.5, 0.95, v), cx(0.5, 0.12, 0.5, '#1c1f20', u - 0.75, 1.35, v), cx(0.08, 0.7, 0.08, '#1c1f20', u + 1.1, 1.75, v + 0.15));
    for (const s of [-1, 1]) (r(0.72, 0.34, -0.8, s * 0.72), r(0.4, 0.2, 1.15, s * 0.6), cx(0.8, 0.07, 0.3, '#c8372a', u - 0.8, 1.52, v + s * 0.62));
  }

  // caixas de batida, por tipo: u, v, largura, fundo
  const casaB = [-53, 40, 9, 9],
    BATE = [
      [[9.5, 26, 76, 12.6], [9.5, 46, 76, 12.6], [-29.4, 26, 3.8, 6.2], [-29.4, 46, 3.8, 6.2], [-34.6, 21.7, 2.6, 2.6], [-34.6, 30.3, 2.6, 2.6], [-34.6, 41.7, 2.6, 2.6], [-34.6, 50.3, 2.6, 2.6], [41, 3.2, 11, 4.4], [-53.6, 21, 6.6, 4.8], [-54, 55, 2.4, 2.4], casaB, [-50.2, 2.2, 0.5, 0.5], [-41.8, 2.2, 0.5, 0.5], [-37.4, 2.5, 0.4, 3.6]],
      [[-10, 26, 28.4, 11.4], [22, 26, 28.4, 11.4], [-10, 46, 28.4, 11.4], [22, 46, 28.4, 11.4], [-37, 24.5, 3.6, 9], [47, 50, 18, 18], [47, 25, 18, 19], [-10, 3.4, 18, 5], [-53.6, 22, 6.6, 4.8], [-26.2, 22.8, 2.4, 2.4], [-26.2, 42.8, 2.4, 2.4], [-53, 43, 9, 9], [-50.2, 2.2, 0.5, 0.5], [-41.8, 2.2, 0.5, 0.5], [-37.4, 2.5, 0.4, 3.6]],
      [[-9, 44, 32.4, 14.4], [22, 21, 16.4, 7.4], [33, 20, 5.4, 4.6], [-19, 3.3, 26, 5.4], [-33, 54, 9, 6.6], [-24, 21, 3.4, 1.9], [46, 51, 20, 20], [-53, 43, 9, 9], [-53, 27.5, 8, 6.6], [-37.4, 2.5, 0.4, 3.6]],
      [[-17, 29, 9, 18], [14, 30, 22, 13], [12, 3.2, 3.6, 2]],
    ];
  function caixas() {
    const o = [];
    for (const f of F)
      for (const [u, v, w, p] of f.t > 3 ? BATEF[f.t - 4] : BATE[f.t]) {
        if (f.va == 1 && ((f.t == 0 && v > 41 && v < 51 && u > -40) || (f.t == 1 && v > 42 && v < 47 && u < 0 && u > -30))) continue;
        const [x, z] = mundo(f, u, v);
        o.push({ x, z, w, p, c: f.ux, s: -f.uz, r: hy(w, p) / 2 });
      }
    return o;
  }

  // ---------- geometria de cada tipo, uma vez so para o mapa todo
  const pronto = new Map();
  function pega(t, m, va) {
    const k = (t * 3 + va) * 2 + (m > 0 ? 1 : 0);
    if (pronto.has(k)) return pronto.get(k);
    const p = pecas(m);
    p.va = va;
    t > 3 ? FAZF[t - 4](pecasF(p)) : FAZ[t](p);
    const L = [];
    for (const n in p.B) {
      const q = malha(p.B[n], M[n]);
      q && L.push([q.geometry, n]);
    }
    const e = p.d.fim();
    (e.material.dispose(), L.push([e.geometry, 'solo']));
    pronto.set(k, L);
    return L;
  }
  // folha vista por tras nao pode ficar no escuro
  const doisLados = m => (
    (m.onBeforeCompile = s => (s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize( vNormal );'))),
    m
  );
  function materiais(m) {
    if (M) return;
    M = { ...m, agua: new THREE.MeshStandardMaterial({ color: '#7f9c96', roughness: 0.18, metalness: 0.1 }) };
    M.luz = new THREE.MeshStandardMaterial({ color: '#3b4a55', emissive: '#ffcf87', emissiveIntensity: 0, roughness: 0.4 });
    M.planta = doisLados(new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.9,
      side: THREE.DoubleSide,
      alphaTest: 0.45,
      map: tex(512, 256, (c, w, h) => {
        let s = 7;
        const R = () => ((s = (s * 16807) % 2147483647), s / 2147483647);
        c.clearRect(0, 0, w, h);
        // milho: metade de cima
        for (let i = 0; i < 17; i++) {
          const x = 15 + i * 30 + R() * 8,
            t = 14 + R() * 20;
          ((c.strokeStyle = '#7f9a45'), (c.lineWidth = 5), c.beginPath(), c.moveTo(x, 128), c.lineTo(x + R() * 4 - 2, t), c.stroke());
          for (let k = 0; k < 9; k++) {
            const y = 120 - k * 11,
              l = (k % 2 ? 1 : -1) * (20 + R() * 12);
            ((c.strokeStyle = ['#4f7a2c', '#5f8d35', '#6f9c3d', '#456d28'][(R() * 4) | 0]), (c.lineWidth = 6), c.beginPath(), c.moveTo(x, y), c.quadraticCurveTo(x + l * 0.6, y - 17, x + l, y + 3), c.stroke());
          }
          ((c.strokeStyle = '#c9b26a'), (c.lineWidth = 2.5));
          for (let k = -2; k < 3; k++) (c.beginPath(), c.moveTo(x, t + 5), c.lineTo(x + k * 5, Math.max(2, t - 11)), c.stroke());
          R() < 0.6 && ((c.fillStyle = '#c7bb62'), c.fillRect(x + 3, 72, 6, 19));
        }
        // soja: metade de baixo
        for (let i = 0; i < 260; i++) ((c.fillStyle = ['#4a7a30', '#5d8f3a', '#6fa246', '#3e6a29'][(R() * 4) | 0]), c.beginPath(), c.ellipse(R() * w, 170 + R() * 84, 9 + R() * 7, 6 + R() * 5, R() * 3, 0, 7), c.fill());
        c.fillRect(0, 226, w, 30);
      }),
    }));
    M.planta.map.wrapS = THREE.RepeatWrapping;
  }

  // ---------- uma propriedade inteira
  let vacaG = null;
  function vacas(L, g) {
    if (!L.length) return;
    if (!vacaG) {
      const d = criaMalha();
      (d.cx(0.66, 0.78, 1.75, '#ffffff', 0, 1.06, 0), d.cx(0.68, 0.5, 0.5, '#24211f', 0, 1.2, 0.3), d.cx(0.68, 0.36, 0.4, '#24211f', 0, 1.02, -0.55));
      (d.cx(0.36, 0.42, 0.56, '#24211f', 0, 1.3, 1.12, 0.4), d.cx(0.22, 0.2, 0.12, '#d9a79a', 0, 1.18, 1.42), d.cx(0.62, 0.1, 0.1, '#24211f', 0, 1.46, 1), d.cx(0.3, 0.22, 0.32, '#e3b3a6', 0, 0.66, -0.45));
      for (const x of [-0.22, 0.22]) for (const z of [-0.7, 0.62]) d.cx(0.14, 0.72, 0.14, '#efece4', x, 0.36, z);
      d.cx(0.06, 0.7, 0.06, '#efece4', 0, 1, -0.92);
      vacaG = d.fim().geometry;
    }
    const m = new THREE.InstancedMesh(vacaG, M.solo, L.length),
      o = new THREE.Object3D(),
      k = new THREE.Color();
    L.forEach(([x, y, z, a, c], i) => (o.position.set(x, y, z), (o.rotation.y = a), o.updateMatrix(), m.setMatrixAt(i, o.matrix), m.setColorAt(i, k.set(c))));
    (m.computeBoundingSphere(), (m.userData.fixo = 1), (m.castShadow = !LEVE), (m.receiveShadow = true), g.add(m));
  }
  const sorte = s => () => {
    s = (s + 1831565813) | 0;
    let p = Math.imul(s ^ (s >>> 15), 1 | s);
    p = (p + Math.imul(p ^ (p >>> 7), 61 | p)) ^ p;
    return ((p ^ (p >>> 14)) >>> 0) / 4294967296;
  };
  /* Placa de integrado: dois postes brancos de base vermelha, telhadinho de telha vermelha e a tabua
     pendurada. De pe na beira, com os dois lados escritos, para quem vem de qualquer mao. */
  const armG = {};
  function armacao(mc) {
    if (armG[mc]) return armG[mc];
    const [pe, t1, t2, cu, vi] = mc == 'S' ? ['#c4261d', '#b32c33', '#c93b40', '#a8262c', '#7a2a22'] : ['#17703f', '#1a6b40', '#23824f', '#145c35', '#1d4a30'];
    const d = criaMalha(),
      L = 4.1;
    for (const s of [-1, 1]) (d.cil(0.15, 0.15, 3.3, '#ecebe4', s * 1.62, 1.65, 0, 0, 0, 0, 14), d.cil(0.158, 0.158, 0.95, pe, s * 1.62, 0.47, 0, 0, 0, 0, 14));
    d.cx(L - 0.3, 0.1, 0.1, vi, 0, 3.3, 0);
    // telha ondulada, duas aguas
    for (const s of [-1, 1]) {
      const n = 22;
      for (let i = 0; i < n; i++) d.cil(0.095, 0.095, 1.12, i % 2 ? t1 : t2, -L / 2 + ((i + 0.5) * L) / n, 3.56, s * 0.47, -s * 1.06, 0, 0, 6);
    }
    d.cil(0.12, 0.12, L + 0.06, cu, 0, 3.84, 0, 0, 0, Math.PI / 2, 8);
    for (const s of [-1, 1]) d.cx(0.03, 0.4, 0.03, '#3a3d3e', s * 1.1, 3.08, 0);
    d.cx(2.9, 1.66, 0.05, '#c9ccc9', 0, 2.08, 0);
    const m = d.fim();
    m.material.dispose();
    return (armG[mc] = m.geometry);
  }
  // aviario e Sadia, leite e Coperdia, e os suinos se dividem entre as duas
  function tabua(f) {
    const n = f.n.replace(/^\S+ /, ''),
      F_ = (p, z) => `${p} ${z}px Arial,Helvetica,sans-serif`,
      S = f.mc == 'S',
      cm = S ? '#dc4131' : '#17703f';
    return tex(576, 328, (c, W, H) => {
      ((c.fillStyle = '#f6f6f4'), c.fillRect(0, 0, W, H));
      // faixa de cima, na cor da firma; para antes da marca
      const X = W * 0.57;
      ((c.fillStyle = cm), c.beginPath(), c.moveTo(0, 0), c.lineTo(X, 0), c.quadraticCurveTo(X * 0.62, 12, X * 0.42, 36), c.quadraticCurveTo(X * 0.2, 62, 0, 56), c.closePath(), c.fill());
      c.textBaseline = 'alphabetic';
      if (S) marcaSadia(c, W - 238, 24, 218);
      else marcaCop(c, W - 252, 22, 232);
      ((c.fillStyle = '#17181a'), (c.textAlign = 'center'));
      let z = 98;
      do c.font = F_(800, (z -= 2));
      while (c.measureText(n).width > W - 44 && z > 30);
      c.fillText(n, W / 2, 210);
      ((c.textAlign = 'left'), (c.font = F_(700, 26)), c.fillText('LINHA', 24, 262), (c.font = F_(800, 34)), c.fillText(f.li.replace(/^Linha /, ''), 24, 304, 222));
      ((c.textAlign = 'right'), (c.fillStyle = cm), (c.font = F_(800, 40)), c.fillText(f.t == 2 ? 'ASSOCIADO' : 'INTEGRADO', W - 24, 264));
      ((c.font = F_(700, 40)), c.fillText(['Frango de Corte', 'Su\u00ednos', 'Leite'][f.t], W - 24, 308));
    });
  }
  function letreiro(f) {
    const g = new THREE.Group();
    if (f.t > 3) {
      // totem de duas pernas na entrada, escrito dos dois lados
      const w = 4.6,
        h = 1.9,
        d = criaMalha(),
        mt = new THREE.MeshStandardMaterial({ map: texV(640, 264, placaFirma(f)), roughness: 0.55 });
      for (const s of [-1, 1]) d.cx(0.22, 4.4, 0.22, '#8f999c', s * (w / 2 - 0.35), 2.2, 0);
      d.cx(w + 0.16, h + 0.16, 0.14, '#dfe3e2', 0, 3.5, 0);
      const e = d.fim();
      (e.material.dispose(), (e.material = M.solo), (e.userData.fixo = 1), g.add(e));
      for (const s of [1, -1]) {
        const k = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mt);
        (k.position.set(0, 3.5, s * 0.08), (k.rotation.y = s > 0 ? 0 : Math.PI), (k.userData.lixo = 1), g.add(k));
      }
      g.rotation.y = Math.PI / 2;
      return g;
    }
    if (f.t < 3) {
      const a = new THREE.Mesh(armacao(f.mc), M.solo),
        t = new THREE.MeshStandardMaterial({ map: tabua(f), roughness: 0.55 });
      ((a.userData.fixo = 1), (a.castShadow = !LEVE), g.add(a));
      for (const s of [1, -1]) {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(2.86, 1.62), t);
        (m.position.set(0, 2.08, s * 0.03), (m.rotation.y = s > 0 ? 0 : Math.PI), (m.userData.lixo = 1), g.add(m));
      }
      g.rotation.y = Math.PI / 2;
      return g;
    }
    const w = 4.4,
      h = 1.7,
      t = tex(512, 198, (c, W, H) => {
        ((c.textAlign = 'center'), (c.textBaseline = 'middle'));
        const F_ = z => `800 ${z}px "Barlow Condensed","Arial Narrow",Arial`;
        ((c.fillStyle = '#f4f2ea'), c.fillRect(0, 0, W, H), (c.fillStyle = '#5a3a20'), c.fillRect(0, 0, W, 62), (c.fillStyle = '#fff'), (c.font = F_(42)), c.fillText('COMUNIDADE', W / 2, 34));
        ((c.fillStyle = '#1b1e20'), (c.font = F_(76)), c.fillText(f.n.toUpperCase(), W / 2, 112, 486));
        ((c.fillStyle = '#5b5f61'), (c.font = F_(30)), c.fillText('SEJA BEM-VINDO', W / 2, 170, 470));
      }),
      m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })),
      d = criaMalha();
    for (const s of [-1, 1]) d.cx(0.14, 1.3 + h, 0.14, '#6a4a30', s * (w / 2 - 0.3), (1.3 + h) / 2, 0.1);
    d.cx(w + 0.1, h + 0.1, 0.06, '#8d9498', 0, 1.25 + h / 2, 0.02);
    const e = d.fim();
    (e.material.dispose(), (e.material = M.solo));
    (m.position.set(0, 1.25 + h / 2, -0.03), (m.rotation.y = Math.PI), (m.userData.lixo = 1), g.add(m, e));
    return g;
  }
  // av recebe as arvores, que entram no desenho unico do ladrilho
  function faz(f, g, av, chao) {
    const m = f.s, // lado: o desenho espelha para o acesso ficar na ponta certa
      q = new THREE.Group(),
      R = sorte(f.i * 977 + 5);
    (q.position.set(f.x, f.y + CH, f.z), (q.rotation.y = m > 0 ? -f.a : Math.PI - f.a));
    for (const [e, n] of pega(f.t, m, f.va)) {
      const k = new THREE.Mesh(e, M[n]);
      ((k.castShadow = !LEVE && n != 'chao' && n != 'tep'), (k.receiveShadow = true), (k.userData.fixo = 1), q.add(k));
    }
    const l = f.t == 13 ? new THREE.Group() : letreiro(f);
    (l.position.set(m * (f.ac + (f.t == 3 ? -9 : 8.6)), 0, f.t == 3 ? 3 : 2.5), q.add(l));
    if (f.t > 3)
      for (const [u, y, v, w, h, des] of letreiros(f)) {
        const k = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: texV(Math.min(1024, Math.round(w * 48)), Math.round((Math.min(1024, w * 48) * h) / w), des), roughness: 0.6 }));
        (k.position.set(m * u, y, v), (k.rotation.y = Math.PI), (k.userData.lixo = 1), q.add(k));
      }
    g.add(q);
    // entrada: da estrada ao portao
    {
      const B = buf(),
        n = Math.max(2, Math.ceil(f.g / 2)),
        v0 = -f.g - 1.2;
      for (let i = 0; i <= n; i++) {
        const v = v0 + ((0.3 - v0) * i) / n,
          b = 2.6 * (1 - sv((v - v0) / 6)); // boca aberta na estrada
        for (const s of [-1, -0.33, 0.33, 1]) {
          const [x, z] = mundo(f, f.ac + s * (LARG - 0.2 + b), v);
          (B.v.push(x, chao(x, z) + CH + 0.045, z), B.n.push(0, 1, 0), B.u.push(x / 9, z / 9));
        }
        if (i) for (let j = 0; j < 3; j++) { const a = (i - 1) * 4 + j; f.s > 0 ? B.ix.push(a, a + 4, a + 1, a + 1, a + 4, a + 5) : B.ix.push(a, a + 1, a + 4, a + 1, a + 5, a + 4); }
      }
      const pav = f.t > 3 && f.t != 7;
      if (pav) for (let i = 0; i < B.v.length; i += 3) B.c.push(...C_('#5b5f60'));
      const e = malha(B, pav ? M.solo : M.tep);
      e && g.add(e);
    }
    // quebra-vento e pomar
    const arv = (u, v, e) => { const [x, z] = mundo(f, u, v); av.push([x, z, e, f.y]); };
    if (f.t < 3) {
      for (let u = f.t == 2 ? -50 : -44; u < (f.t == 2 ? 6 : 56); u += LEVE ? 6.5 : 4.4) arv(u + R(), 62.6 + R() * 0.8, 0.95 + R() * 0.35);
      for (const [u, v] of [[-56.5, 33], [-56, 48.5], [-49.4, 49]]) arv(u, v, 0.8 + R() * 0.4);
    } else if (f.t == 14) {
      // no meio da cidade: sem quebra-vento
    } else if (f.t > 3) {
      const { W, P } = f;
      for (let u = -W / 2 + 6; u < W / 2 - 4; u += LEVE ? 13 : 9) arv(u + R() * 2, P - 1.6, 0.8 + R() * 0.4);
      for (const [u, v] of [[W / 2 - 3, 4], [-W / 2 + 3, P * 0.55]]) arv(u, v, 0.8 + R() * 0.4);
    } else for (const [u, v] of [[-32, 40], [-6, 42], [2, 40], [32, 42], [-34, 28], [34, 14], [-24, 5]]) arv(u, v, 1.2 + R() * 0.5);
    if (f.t == 0 && f.va == 1) for (let i = 0; i < 18; i++) arv(-18 + (i % 9) * 7.4, 41 + (i > 8 ? 9 : 0) + R(), 0.62 + R() * 0.14);
    if (f.t == 1) {
      // porcos nas baias e no piquete. Maternidade: matriz com a leitegada; engorda: porco grande
      const L = [],
        poe = (u, v, y, a, s) => { const [x, z] = mundo(f, u, v); L.push([x, f.y + CH + y, z, a, s]); },
        fam = (u, v, y, n) => { const a = R() * 6.28; poe(u, v, y, a, 1.35); for (let i = 0; i < n; i++) poe(u + (R() - 0.5) * 2.2, v + 0.35 + R() * 0.9, y, a + (R() - 0.5) * 2, 0.4 + R() * 0.1); };
      for (const v of LEVE ? [26] : [26, 46])
        for (const u of f.va == 1 && v == 46 ? [22] : [-10, 22])
          for (let i = 0; i < 7; i++) {
            const c = u - 14 + 2.05 + i * 3.97;
            if (f.mat) fam(c, v - 4.4, 0.24, LEVE ? 3 : 5);
            else for (let k = 0; k < (LEVE ? 2 : 4); k++) poe(c + (k % 2 ? 0.85 : -0.85) + R() * 0.3, v - 4.6 + (k >> 1) * 1.4 + R() * 0.4, 0.24, R() * 6.28, 1 + R() * 0.2);
          }
      if (f.mat) for (const u of [14.5, 20.5, 26.5, 33.5]) fam(u, 2.6, 0.06, 5);
      else for (let i = 0; i < 9; i++) poe(13.4 + i * 2.5 + R(), 1.9 + R() * 1.7, 0.06, R() * 6.28, 1 + R() * 0.25);
      // esperando o caminhao, em cima da rampa
      for (let i = 0; i < 5; i++) poe(-37 + (i % 2 ? 0.7 : -0.7), 21.4 + i * 0.85, 1.26, R() * 6.28, f.mat ? 0.5 : 1.1);
      const I = bando(L);
      ((I.castShadow = false), (I.userData.fixo = 1), g.add(I));
    }
    if (f.t == 2) {
      const L = [],
        CV = ['#ffffff', '#ffffff', '#f2ddc4', '#b9805a', '#e9e6e0'];
      for (let i = 0; i < (LEVE ? 9 : 14); i++) {
        const [u, v] = i % 4 == 3 ? [41 + R() * 15, 18 + R() * 9] : [15 + R() * 19, 33 + R() * 30],
          [x, z] = mundo(f, u, v);
        L.push([x, f.y + CH, z, R() * 6.28, CV[(R() * 5) | 0]]);
      }
      for (let i = 0; i < 7; i++) { const [x, z] = mundo(f, -22 + i * 4.2, 41.6); L.push([x, f.y + CH + 0.1, z, Math.atan2(f.vx, f.vz), CV[(R() * 5) | 0]]); }
      vacas(L, g);
    }
  }

  // capao de mato: duas folhas cruzadas por arvore, para encher o morro sem pesar
  let mG = null,
    mM = null;
  function mata(L, g) {
    if (!L.length) return;
    if (!mG) {
      const B = buf();
      for (let k = 0; k < 2; k++) {
        const a = (k * Math.PI) / 2 + 0.4,
          c = Math.cos(a) * 3.4,
          e = Math.sin(a) * 3.4,
          n = B.v.length / 3;
        (B.v.push(-c, -0.5, -e, c, -0.5, e, c, 7.6, e, -c, 7.6, -e), B.ix.push(n, n + 1, n + 2, n, n + 2, n + 3), B.u.push(0, 0, 1, 0, 1, 1, 0, 1));
        for (let j = 0; j < 4; j++) B.n.push(0, 1, 0);
      }
      mG = malha(B, M.solo).geometry;
      mM = doisLados(new THREE.MeshStandardMaterial({
        roughness: 1,
        side: THREE.DoubleSide,
        alphaTest: 0.5,
        map: tex(256, 256, (c, w, h) => {
          const R = sorte(31);
          (c.clearRect(0, 0, w, h), (c.fillStyle = '#5a4a38'), c.fillRect(119, 150, 15, 106), c.fillRect(96, 170, 8, 86), c.fillRect(158, 176, 7, 80));
          for (let i = 0; i < 620; i++) {
            const a = R() * 6.283,
              q = Math.sqrt(R()),
              x = 128 + Math.cos(a) * q * 104,
              y = 98 + Math.sin(a) * q * 84,
              l = 1 - (y - 14) / 190 + (x - 128) / 900;
            ((c.fillStyle = `hsl(${92 + R() * 26},${34 + R() * 16}%,${14 + l * 19 + R() * 7}%)`), c.beginPath(), c.ellipse(x, y, 9 + R() * 9, 7 + R() * 6, R() * 3, 0, 7), c.fill());
          }
        }),
      }));
    }
    const m = new THREE.InstancedMesh(mG, mM, L.length),
      o = new THREE.Object3D(),
      k = new THREE.Color();
    L.forEach(([x, y, z, e, a, c], i) => (o.position.set(x, y, z), (o.rotation.y = a), o.scale.set(e * (0.9 + c * 0.35), e, e * (0.9 + c * 0.35)), o.updateMatrix(), m.setMatrixAt(i, o.matrix), m.setColorAt(i, k.setRGB(0.72 + c * 0.42, 0.8 + c * 0.3, 0.7 + c * 0.2))));
    (m.computeBoundingSphere(), (m.userData.fixo = 1), (m.receiveShadow = false), g.add(m));
  }

  // ---------- lavoura, reflorestamento, feno e pasto
  let eucG = null,
    ervG = null;
  function planta(l, g, chao) {
    const R = sorte(l.i * 331 + 9);
    if (l.t < 2 || l.t == 5) {
      const B = buf(),
        [ps, h, v0, v1] = l.t == 5 ? [LEVE ? 1.6 : 1.1, 0.8, 0, 0.36] : l.t ? [LEVE ? 1.9 : 1.3, 0.75, 0, 0.36] : [LEVE ? 2.9 : 2, 2.3, 0.5, 1],
        nu = Math.ceil(l.w / 8);
      for (let v = ps / 2; v < l.p; v += ps) {
        let a = null;
        for (let i = 0; i <= nu; i++) {
          const u = -l.w / 2 + (l.w * i) / nu,
            [x, z] = mundo(l, u, v),
            p = [x, chao(x, z) + CH, z];
          if (a) {
            const k = 0.86 + R() * 0.2,
              H = h * (0.93 + R() * 0.12),
              n = B.v.length / 3,
              t = R();
            B.v.push(a[0], a[1] - 0.25, a[2], p[0], p[1] - 0.25, p[2], p[0], p[1] + H, p[2], a[0], a[1] + H, a[2]);
            for (let j = 0; j < 4; j++) (B.n.push(0, 1, 0), l.t == 5 ? B.c.push(k * 6.5, k * 1.9, k * 2) : B.c.push(k, k, k * 0.92));
            const e = (l.t ? 1.5 : 1) * (l.w / nu / 8);
            (B.u.push(t, v0, t + e, v0, t + e, v1, t, v1), B.ix.push(n, n + 1, n + 2, n, n + 2, n + 3));
          }
          a = p;
        }
      }
      const m = malha(B, M.planta);
      g.add(m);
      return;
    }
    if (l.t == 2) {
      if (!eucG) {
        const d = criaMalha();
        (d.cil(0.09, 0.2, 11, '#b7a890', 0, 5.5, 0, 0, 0, 0, 5), d.p(new THREE.IcosahedronGeometry(1, 0), '#4e6e45', 0.2, 9.6, 0, 0.3, 0, 0, [1.25, 2.6, 1.25]), d.p(new THREE.IcosahedronGeometry(1, 0), '#5b7d4d', -0.15, 12.2, 0.1, 0, 1, 0, [0.95, 2.1, 0.95]));
        eucG = d.fim().geometry;
      }
      const L = [],
        ps = LEVE ? 5.4 : 4;
      for (let v = 2; v < l.p - 1; v += ps) for (let u = -l.w / 2 + 2; u < l.w / 2 - 1; u += ps) L.push([u + R() * 0.5, v + R() * 0.5]);
      const m = new THREE.InstancedMesh(eucG, M.solo, L.length),
        o = new THREE.Object3D();
      L.forEach(([u, v], i) => {
        const [x, z] = mundo(l, u, v);
        (o.position.set(x, chao(x, z) + CH - 0.2, z), (o.rotation.y = R() * 6), o.scale.setScalar(0.85 + R() * 0.4), o.updateMatrix(), m.setMatrixAt(i, o.matrix));
      });
      (m.computeBoundingSphere(), (m.userData.fixo = 1), (m.castShadow = !LEVE), (m.receiveShadow = true), g.add(m));
      return;
    }
    if (l.t == 6) {
      // erva-mate: pe podado, em linha
      if (!ervG) {
        const d = criaMalha();
        (d.cil(0.06, 0.09, 0.7, '#8c8474', 0, 0.35, 0, 0, 0, 0, 4), d.p(new THREE.IcosahedronGeometry(1, 0), '#3f6a2f', 0, 1.15, 0, 0.3, 0, 0, [0.85, 0.75, 0.85]), d.p(new THREE.IcosahedronGeometry(1, 0), '#4d7c38', 0.12, 1.6, 0.05, 0, 0.5, 0, [0.6, 0.5, 0.6]));
        ervG = d.fim().geometry;
      }
      const L = [], o = new THREE.Object3D();
      for (let v = 2; v < l.p - 1; v += 3) for (let u = -l.w / 2 + 1.5; u < l.w / 2 - 1; u += LEVE ? 3 : 2.2) L.push([u + R() * 0.3, v + R() * 0.3]);
      const m = new THREE.InstancedMesh(ervG, M.solo, L.length);
      L.forEach(([u, v], i) => {
        const [x, z] = mundo(l, u, v);
        (o.position.set(x, chao(x, z) + CH - 0.1, z), (o.rotation.y = R() * 6), o.scale.setScalar(0.8 + R() * 0.4), o.updateMatrix(), m.setMatrixAt(i, o.matrix));
      });
      (m.computeBoundingSphere(), (m.userData.fixo = 1), (m.receiveShadow = true), g.add(m));
      return;
    }
    if (l.t == 3) {
      const d = criaMalha();
      for (let i = 0; i < 9; i++) {
        const [x, z] = mundo(l, (R() - 0.5) * (l.w - 6), 3 + R() * (l.p - 6)),
          a = R() * 3;
        d.p(new THREE.CylinderGeometry(0.8, 0.8, 1.35, 12).rotateZ(Math.PI / 2), i % 4 == 3 ? '#e9ebe8' : '#cdb267', x, chao(x, z) + CH + 0.74, z, 0, a, 0);
      }
      const m = d.fim();
      (m.material.dispose(), (m.material = M.solo), g.add(m));
      return;
    }
    // pasto cercado
    const L = [],
      B = buf(),
      c4 = [[-l.w / 2, 0], [l.w / 2, 0], [l.w / 2, l.p], [-l.w / 2, l.p]];
    for (let i = 0; i < 4; i++) cercaChao(B, mundo(l, ...c4[i]), mundo(l, ...c4[(i + 1) % 4]), chao);
    g.add(malha(B, M.dois));
    for (let i = 0; i < (LEVE ? 5 : 8); i++) { const [x, z] = mundo(l, (R() - 0.5) * (l.w - 6), 4 + R() * (l.p - 8)); L.push([x, chao(x, z) + CH, z, R() * 6.28, ['#ffffff', '#d9b08a', '#a86a48'][(R() * 3) | 0]]); }
    vacas(L, g);
  }
  const PAL = cor('#7b6247'),
    FIO = cor('#b9bcb8');
  // cerca que acompanha o morro
  function cercaChao(B, a, b, chao) {
    const L = hy(b[0] - a[0], b[1] - a[1]),
      n = Math.max(1, Math.round(L / 4.5));
    let o = null;
    for (let i = 0; i <= n; i++) {
      const x = a[0] + ((b[0] - a[0]) * i) / n,
        z = a[1] + ((b[1] - a[1]) * i) / n,
        y = chao(x, z) + CH;
      quad(B, [x - 0.07, y - 0.3, z], [x + 0.07, y - 0.3, z], [x + 0.07, y + 1.25, z], [x - 0.07, y + 1.25, z], PAL);
      quad(B, [x, y - 0.3, z - 0.07], [x, y - 0.3, z + 0.07], [x, y + 1.25, z + 0.07], [x, y + 1.25, z - 0.07], PAL);
      if (o) for (const h of [0.45, 0.8, 1.13]) quad(B, [o[0], o[1] + h - 0.013, o[2]], [x, y + h - 0.013, z], [x, y + h + 0.013, z], [o[0], o[1] + h + 0.013, o[2]], FIO);
      o = [x, y, z];
    }
  }
  // de longe: so os telhados e as paredes
  const LONGE = [
    [[9.5, 26, 74, 12, 2.8, '#c9cfcf', '#4d7ba8'], [9.5, 46, 74, 12, 2.8, '#c9cfcf', '#4d7ba8'], [-53, 39, 8.4, 6.8, 3.4, '#9c5a40', '#e8dcc0']],
    [[-10, 26, 28, 11, 2.6, '#a8593f', '#e6e1d2'], [22, 26, 28, 11, 2.6, '#a8593f', '#e6e1d2'], [-10, 46, 28, 11, 2.6, '#a8593f', '#e6e1d2'], [22, 46, 28, 11, 2.6, '#a8593f', '#e6e1d2'], [-53, 42, 8.4, 6.8, 3.4, '#9c5a40', '#dfe6da']],
    [[-9, 44, 32, 14, 4, '#c9cfcf', '#8d9aa0'], [22, 21, 16, 7, 3, '#a8593f', '#f1efe6'], [-53, 42, 8.4, 6.8, 3.4, '#9c5a40', '#cfdbe2']],
    [[-17, 30, 9, 15, 6, '#9c5a40', '#f3efe4'], [14, 30, 21, 12, 3.8, '#c9cfcf', '#e6d9b4'], [-17, 22, 3.2, 3.2, 11, '#94492f', '#f3efe4']],
  ];
  function longe(f, B) {
    for (const [u, v, w, p, h, t, k] of f.t > 3 ? LONGEF[f.t - 4] : LONGE[f.t]) {
      if (f.va == 1 && v == 46 && (f.t == 0 || u < 0)) continue;
      const P = (a, b, y) => { const [x, z] = mundo(f, u + a * w * 0.5, v + b * p * 0.5); return [x, f.y + CH + y, z]; },
        c = [[-1, 1], [1, 1], [1, -1], [-1, -1]],
        o = f.s > 0 ? c : [...c].reverse();
      for (let i = 0; i < 4; i++) quad(B, P(...o[i], -2), P(...o[(i + 1) % 4], -2), P(...o[(i + 1) % 4], h), P(...o[i], h), C_(k));
      const q = p > w ? 1.4 : h + p * 0.17,
        A = [P(-1.02, 0, q), P(1.02, 0, q)],
        z = [P(-1.02, 1.05, h), P(1.02, 1.05, h), P(1.02, -1.05, h), P(-1.02, -1.05, h)];
      p > w ? quad(B, ...o.map(e => P(...e, h)), C_(t)) : f.s > 0 ? (quad(B, z[0], z[1], A[1], A[0], C_(t)), quad(B, z[2], z[3], A[0], A[1], C_(t))) : (quad(B, z[1], z[0], A[0], A[1], C_(t)), quad(B, z[3], z[2], A[1], A[0], C_(t)));
    }
  }

  // ---------- o que se mexe: exaustor girando e o borrifo do arco
  let pa = null,
    bo = null,
    t = 0;
  const o3 = new THREE.Object3D();
  function passo(x, z, dt, pai, noite) {
    M && (M.luz.emissiveIntensity = noite > 0.4 ? 1.6 * noite : 0);
    let f = null,
      m = 170;
    for (const q of F) {
      const d = hy(q.cx - x, q.cz - z);
      q.t < 2 && d < m && ((m = d), (f = q));
    }
    if (!pa) {
      const d = criaMalha();
      for (let i = 0; i < 3; i++) d.cx(0.05, 1.36, 0.3, '#c9cfd0', 0, 0, 0, (i * Math.PI) / 3, 0.35, 0);
      ((pa = new THREE.InstancedMesh(d.fim().geometry, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }), 10)), (pa.frustumCulled = false), pai.add(pa));
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(240), 3));
      ((bo = new THREE.Points(g, new THREE.PointsMaterial({ color: '#eaf3f6', size: 0.13, transparent: true, opacity: 0.55, depthWrite: false }))), (bo.frustumCulled = false), pai.add(bo), (bo.v = Array.from({ length: 80 }, () => [Math.random() * 7 - 3.5, Math.random(), Math.random() - 0.5])));
    }
    t += dt;
    pa.visible = !!f && f.t == 0 && m < 130;
    if (pa.visible) {
      for (let i = 0; i < 10; i++) {
        const [X, Z] = mundo(f, 47.15, (i > 4 && f.va != 1 ? 46 : 26) - 4.4 + (i % 5) * 2.2);
        (o3.position.set(X, f.y + CH + 1.35, Z), o3.rotation.set(0, -f.a, 0), o3.rotateX(t * (7 + (i % 3)) + i), o3.updateMatrix(), pa.setMatrixAt(i, o3.matrix));
      }
      pa.instanceMatrix.needsUpdate = true;
    }
    // borrifo quando o caminhao passa no arco
    let pulv = 0;
    if (f) {
      const [u, v] = loc(f, x, z);
      if (Math.abs(u - f.ac) < 6 && v > -9 && v < 13) pulv = 1;
      if (pulv) {
        const p = bo.geometry.attributes.position;
        bo.v.forEach((q, i) => {
          q[1] += dt * (1.1 + (i % 5) * 0.12);
          q[1] > 1 && ((q[1] = 0), (q[0] = Math.random() * 7 - 3.5));
          const [X, Z] = mundo(f, f.ac + q[0], 2.2 + q[2] * q[1] * 2.6);
          p.setXYZ(i, X, f.y + CH + 4.75 - q[1] * 4.6, Z);
        });
        p.needsUpdate = true;
      }
    }
    bo.visible = !!pulv;
    return pulv ? f : null;
  }
  return {
    abre, materiais, nivel, em, entrada, lavoura, corEm, caixas, faz, mata, planta, longe, passo, cercaChao, mundo, loc,
    get F() { return F; },
    get V() { return V; },
  };
}

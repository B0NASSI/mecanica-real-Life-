import * as THREE from 'three';
import { criaMalha } from './gente.js';

/* Copérdia da Rua Dr. Maruri, feita pela foto: a loja de frente em arco, o pátio
   e o silão redondo das rações, com telhado em cone.
   x corre ao longo da rua, z entra no terreno. O caminhão entra pelo portão e
   encosta na cobertura entre a loja e o silo. */
export const LOTE_F = [2, 68, 6.4, 67];
// paredes: [x, z, largura, fundo]
export const BATE_F = [
  [18.5, 36, 31, 42], [50, 49, 20, 27], [50, 49, 27, 20], [61.5, 27, 11, 9], [57.2, 8, 20.6, 0.4], [67.8, 37, 0.4, 59],
  [36, 8, 1, 1], [35.2, 23.2, 0.5, 0.5], [43.8, 23.2, 0.5, 0.5], [5, 9.6, 1.6, 1.6], [58, 13, 13, 4.4],
];
const PI = Math.PI,
  VD = '#1f7a45',
  VC = '#7fb796',
  CR = '#f3efdc',
  CZ = '#8f9ba3',
  CO = '#c2bfb4',
  VI = '#28353c';
// a marca: dois arcos, verde e dourado, e o nome
function marca(c, x, y, h, cor) {
  const r = h * 0.3;
  ((c.textAlign = 'center'), (c.textBaseline = 'alphabetic'), (c.fillStyle = cor), (c.font = `800 ${Math.round(h * 0.5)}px "Barlow Condensed","Arial Narrow",Arial`));
  c.fillText('COPERDIA', x, y + h * 0.5);
  for (const [o, k] of [[-0.55, '#1f8a4c'], [0.25, '#e2a22b']]) {
    ((c.fillStyle = k), c.beginPath());
    const X = x + o * r;
    (c.moveTo(X - r * 0.75, y + h * 0.06), c.quadraticCurveTo(X - r * 0.6, y - h * 0.44, X + r * 0.45, y - h * 0.46), c.lineTo(X + r * 1.15, y - h * 0.3), c.quadraticCurveTo(X + r * 0.1, y - h * 0.32, X + r * 0.05, y + h * 0.06), c.closePath(), c.fill());
  }
}
export function fabrica(tex) {
  const g = new THREE.Group(),
    d = criaMalha(),
    m = criaMalha(),
    viga = (a, b, w, c, M = d) => {
      const v = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
        t = new THREE.BoxGeometry(w, w, v.length()).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), v.normalize()));
      M.p(t, c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
    },
    placa = (w, h, x, y, z, ry, des, transp) => {
      const W = 1024,
        H = Math.round((W * h) / w),
        p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ roughness: 0.6, transparent: !!transp, map: tex(W, H, c => (transp && c.clearRect(0, 0, W, H), des(c, W, H))) }));
      (p.position.set(x, y, z), (p.rotation.y = ry), g.add(p));
    },
    letras = (t, cf, ct, k = 0.7) => (c, W, H) => {
      ((c.fillStyle = cf), c.fillRect(0, 0, W, H), (c.fillStyle = ct), (c.textAlign = 'center'), (c.textBaseline = 'middle'));
      t.forEach((s, i) => ((c.font = `800 ${Math.round((H / t.length) * k)}px "Barlow Condensed","Arial Narrow",Arial`), c.fillText(s, W / 2, (H * (i + 0.53)) / t.length, W * 0.93)));
    };
  // chão: pátio de asfalto velho e calçadão da loja
  d.cx(66, 0.12, 60.6, '#77756f', 35, -0.04, 36.7);
  d.cx(32, 0.06, 8.6, '#b9b3a6', 18.5, 0.05, 10.7);

  /* ---- loja ---- */
  {
    const x0 = 3,
      L = 31,
      xc = x0 + L / 2,
      z0 = 15,
      F = 42,
      B = 8.2,
      A = 5, // altura do arco
      R = (L * L) / 8 / A + A / 2,
      arco = x => B + A - R + Math.sqrt(R * R - (x - xc) ** 2),
      N = 20,
      s = new THREE.Shape();
    (s.moveTo(x0, 0), s.lineTo(x0 + L, 0));
    for (let i = N; i >= 0; i--) s.lineTo(x0 + (L * i) / N, arco(x0 + (L * i) / N));
    d.p(new THREE.ExtrudeGeometry(s, { depth: F, bevelEnabled: false }), CR, 0, 0, z0);
    for (let i = 0; i < N; i++) {
      const a = x0 + (L * i) / N,
        b = x0 + (L * (i + 1)) / N,
        ya = arco(a),
        yb = arco(b),
        w = Math.hypot(b - a, yb - ya) + 0.05,
        r = Math.atan2(yb - ya, b - a);
      m.cx(w, 0.14, F - 0.2, i % 5 == 2 ? '#a3aeb5' : CZ, (a + b) / 2, (ya + yb) / 2 + 0.1, z0 + F / 2 + 0.3, 0, 0, r);
      // moldura do arco
      d.cx(w, 0.55, 0.7, '#dcd9cd', (a + b) / 2, (ya + yb) / 2, z0 - 0.2, 0, 0, r);
    }
    // sete vãos com pilar, fita de janelas embaixo
    for (let i = 0; i <= 7; i++) {
      const x = x0 + 0.25 + ((L - 0.5) * i) / 7,
        h = arco(x);
      d.cx(0.5, h, 0.6, '#dcd9cd', x, h / 2, z0 - 0.25);
      if (i < 7)
        for (let k = 0; k < 2; k++) {
          const w = x + 1.25 + k * 1.95;
          (d.cx(1.75, 1.5, 0.1, VI, w, 6, z0 - 0.04), d.cx(1.75, 0.07, 0.14, CR, w, 6.2, z0 - 0.05), d.cx(0.07, 1.5, 0.14, CR, w, 6, z0 - 0.05));
        }
    }
    for (let i = 0; i < 8; i++) for (const l of [0, 1]) d.cx(0.1, 1.3, 3, VI, x0 + l * L + (l ? 0.02 : -0.02), 6, z0 + 4 + i * 4.9);
    // marquise verde e a faixa branca com a marca
    d.cx(L + 1, 0.2, 5, '#98a0a2', xc, 4.75, z0 - 2.5);
    d.cx(L + 1.2, 1.5, 0.25, VD, xc, 4.15, z0 - 5);
    for (const l of [-1, 1]) d.cx(0.25, 1.5, 5, VD, xc + (l * (L + 1)) / 2, 4.15, z0 - 2.5);
    for (let i = 0; i < 6; i++) d.cx(0.4, 4.6, 0.4, '#dcd9cd', x0 + 2 + i * 5.4, 2.3, z0 - 3.6);
    // vitrine
    d.cx(L - 2, 3, 0.1, '#33444d', xc, 1.6, z0 - 0.06);
    for (let i = 0; i < 13; i++) d.cx(0.1, 3, 0.16, '#dfe3e1', x0 + 1 + i * 2.42, 1.6, z0 - 0.08);
    for (const x of [9, 11, 25]) for (let k = 0; k < 4; k++) d.cx(1.4, 0.22, 0.9, k % 2 ? '#e9e2c8' : '#cfc29a', x, 0.22 + k * 0.23, z0 - 1.2, 0, (k % 2) * 0.05, 0);
    placa(3.85, 3.3, xc, 9.4, z0 - 0.12, PI, (c, W, H) => marca(c, W / 2, H * 0.52, H * 0.6, '#23262a'), 1);
    placa(15, 1.6, xc + 1, 4.2, z0 - 5.16, PI, (c, W, H) => {
      ((c.fillStyle = '#f6f6f1'), c.fillRect(0, 0, W, H), marca(c, W * 0.36, H * 0.47, H * 0.98, '#23262a'), (c.font = `600 ${Math.round(H * 0.34)}px "Barlow Condensed",Arial`), (c.fillStyle = '#5b6266'), c.fillText('Loja Agropecuária', W * 0.8, H * 0.62));
    });
    // canteiro com ciprestes e o mastro
    d.cx(3.4, 0.25, 1.8, CO, 30.5, 0.16, 9.4);
    for (const x of [29.7, 31.2]) (d.p(new THREE.ConeGeometry(0.62, 3.4, 9), '#2f5e2e', x, 1.95, 9.4), d.p(new THREE.ConeGeometry(0.5, 2.4, 7), '#3b7038', x + 0.1, 2.1, 9.35));
    (d.cil(0.05, 0.08, 9, '#d6d8d6', 5, 4.5, 9.6, 0, 0, 0, 7), d.cx(0.8, 0.5, 0.8, CO, 5, 0.25, 9.6));
    (d.cx(1.7, 1.15, 0.04, '#1d8a3e', 5.9, 8.2, 9.6), d.p(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 4).rotateX(PI / 2).scale(1.5, 1, 1), '#f2cf2f', 5.9, 8.2, 9.6), d.cil(0.22, 0.22, 0.08, '#24408e', 5.9, 8.2, 9.6, PI / 2, 0, 0, 12));
  }

  /* ---- silão das rações ---- */
  {
    const x = 50,
      z = 49,
      torno = (p, c, M = d, n = 40) => p.slice(1).forEach((q, i) => M.p(new THREE.LatheGeometry([p[i], q].map(q => new THREE.Vector2(...q)), n), c, x, 0, z));
    // prédio redondo embaixo, com portas de carregar
    torno([[12.4, 0], [12.4, 6.6], [0.01, 6.6]], '#e4e8d8');
    torno([[12.5, 0], [12.5, 0.9]], VC);
    torno([[12.55, 3.3], [12.55, 3.75]], VD);
    torno([[12.55, 6.1], [12.55, 6.6]], VD);
    // funil e bojo creme
    torno([[9, 6.4], [13, 7.4], [15, 9], [15.8, 11], [15.8, 12.6]], '#e9e3c6');
    torno([[15.9, 10.8], [15.9, 11.1]], '#cfc9ac');
    // vão escuro ventilado embaixo do beiral
    torno([[15.4, 12.6], [15.4, 14.2]], '#2f4338');
    torno([[15.95, 12.5], [15.95, 12.8]], VD);
    // telhado em cone, de chapa, e a torrinha listrada
    torno([[17.6, 13.7], [17.5, 13.95], [2.9, 25.4]], '#aeb1aa', m, 48);
    torno([[15.2, 13.9], [17.6, 13.7]], '#6f7672');
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * 2 * PI,
        C = Math.cos(a),
        S = Math.sin(a);
      viga([x + C * 17.5, 14, z + S * 17.5], [x + C * 2.9, 25.45, z + S * 2.9], 0.14, '#8d918b', m);
      if (i % 2 == 0) {
        // colunas verdes e mão francesa
        (d.cx(0.5, 13.8, 0.5, VC, x + C * 16.1, 6.9, z + S * 16.1, 0, -a, 0), viga([x + C * 16.1, 7.2, z + S * 16.1], [x + C * 12.4, 5.2, z + S * 12.4], 0.28, VC));
      }
      const b = a + PI / 24;
      i % 6 != 4 && (d.cx(0.1, 1.1, 1.7, VI, x + Math.cos(b) * 12.45, 5, z + Math.sin(b) * 12.45, 0, -b, 0), i % 6 && d.cx(0.1, 1.2, 1.7, VI, x + Math.cos(b) * 12.45, 2, z + Math.sin(b) * 12.45, 0, -b, 0));
    }
    torno([[16.4, 7.3], [16.4, 7.65], [15.8, 7.65]], VC);
    torno([[2.9, 25], [2.9, 32.5]], '#e8eee2', d, 24);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * 2 * PI;
      d.cx(0.14, 7.2, 0.55, '#8fc3a2', x + Math.cos(a) * 2.93, 28.9, z + Math.sin(a) * 2.93, 0, -a, 0);
    }
    torno([[3.3, 32.4], [3.3, 32.9], [0.01, 34]], VD, d, 24);
    // portas da frente do prédio
    for (const a of [-PI / 2 - 0.42, -PI / 2, -PI / 2 + 0.42]) d.cx(0.16, 3.1, 3.4, '#3f4b46', x + Math.cos(a) * 12.42, 1.55, z + Math.sin(a) * 12.42, 0, -a, 0);
    placa(9.5, 1.3, x, 10.6, z - 16.5, PI, letras(['RAÇÕES COPÉRDIA'], VD, '#ffffff', 0.85));
    placa(9.5, 1.3, x + 16.5, 10.6, z, PI / 2, letras(['RAÇÕES COPÉRDIA'], VD, '#ffffff', 0.85));
    // elevador de canecas até o telhado
    (m.cx(1, 27, 0.7, '#c3cbcc', x + 12, 13.5, z - 14.4), m.cx(1.8, 1.8, 1.4, '#aab4b6', x + 12, 27.6, z - 14.4), viga([x + 12, 27.4, z - 14.4], [x + 2, 29.5, z - 2], 0.6, '#c3cbcc', m));
    for (const y of [9, 18]) viga([x + 12, y, z - 14.4], [x + 10, y, z - 10], 0.2, '#8d918b');
  }

  /* ---- cobertura de carregar, entre a loja e o silo ---- */
  {
    m.p(new THREE.BoxGeometry(10.4, 0.14, 11.4).rotateZ(-0.05), CZ, 39.3, 6.35, 28.3);
    d.cx(10.4, 0.6, 0.16, VD, 39.3, 6, 22.6);
    for (const x of [35.2, 43.8]) d.cx(0.35, 6, 0.35, CO, x, 3, 23.2);
    d.cx(0.6, 3, 0.6, '#aab4b6', 39.5, 5, 29.5);
    viga([39.5, 5.7, 29.5], [44.6, 8.6, 37], 0.7, '#c3cbcc', m);
    d.cil(0.22, 0.3, 0.9, '#22282c', 39.5, 3.3, 29.5, 0, 0, 0, 10);
    placa(8.6, 0.6, 39.3, 6, 22.5, PI, letras(['CARREGAMENTO DE RAÇÃO'], VD, '#ffffff', 0.85));
    for (const x of [37.7, 41.3]) d.cx(0.14, 0.03, 13, '#e0b02c', x, 0.04, 27);
  }

  /* ---- anexos da esquerda, muro e placa ---- */
  d.cx(11, 4.6, 9, '#dfe2d8', 61.5, 2.3, 27);
  m.p(new THREE.BoxGeometry(11.8, 0.14, 9.8).rotateX(-0.07), CZ, 61.5, 4.95, 27);
  d.cx(4.2, 3.4, 0.12, '#3a4347', 60, 1.7, 22.46);
  d.cx(2, 1.1, 0.12, VI, 65, 2.4, 22.46);
  d.cx(4.6, 7.4, 4.4, '#d2d0c6', 64, 3.7, 29);
  // muro verde de rua com faixa clara, e telheiro das vagas
  d.cx(20.6, 1.7, 0.3, VC, 57.2, 0.85, 8);
  d.cx(20.7, 0.3, 0.4, VD, 57.2, 1.8, 8);
  for (let i = 0; i < 8; i++) d.cx(0.3, 1.9, 0.42, '#cfe0d2', 47 + i * 2.9, 0.95, 8);
  d.cx(0.25, 2, 59, '#dcdacd', 67.8, 1, 37);
  m.p(new THREE.BoxGeometry(13.6, 0.12, 5).rotateX(0.05), '#7c8286', 58, 3, 13);
  d.cx(13.7, 0.35, 0.12, VD, 58, 2.85, 10.5);
  for (let i = 0; i < 4; i++) d.cx(0.2, 2.9, 0.2, CO, 52 + i * 4, 1.45, 15.2);
  d.cx(0.9, 3, 0.9, '#dfe2d8', 36, 1.5, 8);
  d.cx(1.05, 0.3, 1.05, VD, 36, 3.1, 8);
  // outdoor
  for (const x of [54.5, 60.5]) d.cx(0.22, 6.6, 0.22, '#59646a', x, 3.3, 9.6);
  d.cx(8.4, 3.2, 0.16, '#d6d8d2', 57.5, 5.2, 9.45);
  placa(8.1, 2.9, 57.5, 5.2, 9.34, PI, letras(['RAÇÕES COPÉRDIA', 'AVES · SUÍNOS · LEITE'], VD, '#ffffff', 0.62));

  /* ---- carros do pátio, simples ---- */
  const carro = (x, z, r, c) => {
    const C = Math.cos(r),
      S = Math.sin(r),
      b = (w, h, p, k, y, f) => d.cx(w, h, p, k, x + S * f, y, z + C * f, 0, r, 0);
    (b(1.62, 0.55, 3.9, c, 0.62, 0), b(1.4, 0.5, 2, VI, 1.12, -0.15), b(1.34, 0.08, 1.7, c, 1.4, -0.15));
    for (const l of [-1, 1]) for (const f of [-1.2, 1.2]) d.cil(0.3, 0.3, 0.18, '#17191b', x + C * l * 0.75 + S * f, 0.32, z - S * l * 0.75 + C * f, 0, r, PI / 2, 10);
  };
  ['#a92a22', '#d8d9d6', '#2a4c8c', '#8d9499', '#e8e8e4', '#b5762b'].forEach((c, i) => carro(53 + i * 2.35, 13, i % 2 ? PI : 0, c));
  // postes
  for (const [x, z] of [[46.5, 9.2], [66.6, 18]]) (d.cil(0.1, 0.16, 9, '#b1ada2', x, 4.5, z, 0, 0, 0, 7), d.cx(1.6, 0.14, 0.4, '#e9e6da', x - 0.6, 9, z));

  const a = d.fim(),
    b = m.fim();
  a.material.roughness = 0.88;
  ((b.material.roughness = 0.5), (b.material.metalness = 0.25));
  g.add(a, b);
  g.traverse(k => k.isMesh && ((k.receiveShadow = true), (k.userData.fixo = 1)));
  return g;
}

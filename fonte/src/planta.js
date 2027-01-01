import * as THREE from 'three';
import { criaMalha } from './gente.js';
import { k_WS } from './chao.js';
import { cabeSadia } from './marcas.js';

/* Planta da Sadia no centro de Concórdia e a rótula, feitas pela foto aérea.
   Eixo próprio com origem no meio da rótula: x sobe para dentro da fábrica,
   z cresce para o lado da pista que vai ao Planalto. */
const O = [730, -2365],
  A = [0.9033, -0.429],
  lim = (v, a, b) => (v < a ? a : v > b ? b : v),
  dr = (x, z, a, b, c, d) => Math.hypot(Math.max(a - x, 0, x - b), Math.max(c - z, 0, z - d));
export const emS = (x, z) => [O[0] + x * A[0] - z * A[1], O[1] + x * A[1] + z * A[0]],
  deS = (X, Z) => [(X - O[0]) * A[0] + (Z - O[1]) * A[1], -(X - O[0]) * A[1] + (Z - O[1]) * A[0]];
// dentro do terreno da fábrica
export const naPlanta = (X, Z) => {
  if (Math.abs(X - 930) > 330 || Math.abs(Z + 2430) > 330) return false;
  const [x, z] = deS(X, Z);
  return x > 24 && x < 430 && z > -212 && (x > 170 || z > -138) && z < (x > 217 && x < 330 ? 163 : Math.min(127, 40 + 0.55 * x));
};
// mato fechado no morro de trás e os dois lagos do parque
export const matoS = (X, Z) => {
  if (X < 1000 || X > 1700 || Z < -3150 || Z > -2300) return 0;
  const [x, z] = deS(X, Z);
  return x > 440 && x < 960 && z > -330 && z < 170 && !LAGOS.some(l => dr(x, z, ...l[1]) < 14) ? 1 : 0;
};
const LAGOS = [
  [[[780, -50], [706, -95], [615, -128], [606, -124], [599, -65], [608, 58], [631, 61], [720, 25], [749, -14], [759, -20], [779, -15]], [606, 750, -100, 50]],
  [[[902, 44], [927, -3], [922, -10], [877, -51], [846, -93], [839, -64], [836, 24], [847, 34]], [838, 918, -60, 34]],
];
export const beiraL = i => LAGOS[i][0].map(q => emS(...q));
export const lagoS = (X, Z) => {
  if (X < 1150 || X > 1650 || Z < -2850 || Z > -2500) return 0;
  const [x, z] = deS(X, Z);
  for (const [p] of LAGOS) {
    let d = 0;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) p[i][1] > z != p[j][1] > z && x < ((p[j][0] - p[i][0]) * (z - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0] && (d = !d);
    if (d) return 1 + (p != LAGOS[0][0]);
  }
  return 0;
};
export const naRotula = (X, Z, r = 16) => Math.hypot(X - O[0], Z - O[1]) < r;
const GRAMA = [[112, 152, 14, 44], [180, 246, 128, 172], [334, 420, 128, 172], [246, 334, 156, 172], [300, 420, -40, -30], [322, 352, -160, -70], [355, 430, -205, -70], [40, 95, -60, -57], [236, 262, -106, -94]];
// cor do chão: 0 concreto, 1 asfalto, 2 grama
export const chaoS = (X, Z) => {
  if (naRotula(X, Z, 15.5)) return 2;
  const [x, z] = deS(X, Z);
  if (x > 217.5 && x < 241 && z > 116 && z < 172) return 1; // acesso da expedição
  if (!naPlanta(X, Z)) return -1;
  for (const g of GRAMA) if (!dr(x, z, ...g)) return 2;
  return 1;
};
// blocos: x0, x1, z0, z1, altura, cor, telhado, vãos do telhado, janelas
const BR = '#e4e2d8',
  CI = '#cfcdc3',
  AZ = '#2f4d86',
  TJ = '#9c6a50',
  T1 = '#8c8272',
  T2 = '#a29a8a',
  T3 = '#c3c7c6';
const P = [
  // prédio da frente, com refeitório e recepção
  [112, 147, -40, -8, 9.5, BR, T1, 4, 2], [150, 173, -42, 12, 11, BR, T1, 5, 1], [148, 153, -7, -2, 16, BR, 0, 0, 0],
  [142, 176, 46, 63, 8, BR, T2, 2, 1], [106, 126, 68, 89, 5, '#f0eee6', 0, 0, 1], [156, 176, 92, 112, 7, BR, T2, 2, 0],
  // escritório de quatro andares e o bloco alto da câmara fria
  [188, 208, -45, -16, 15, BR, T1, 2, 4], [211, 240, -58, -20, 31, BR, 0, 0, 0], [240, 246, -52, -26, 26, CI, 0, 0, 0],
  // volumes azuis
  [187, 208, -8, 5, 17, BR, 0, 0, 0], [187, 208, 7, 30, 13, AZ, T2, 2, 0], [209, 243, -17, 14, 15, BR, T2, 3, 0],
  // produção
  [186, 206, 32, 62, 12, BR, T2, 3, 1], [184, 242, 70, 115, 11, BR, T2, 6, 0], [246, 331, 16, 65, 14, BR, T1, 8, 0], [246, 315, -26, 14, 13, BR, T1, 6, 0],
  [273, 291, 67, 95, 17, CI, 0, 0, 0], [244, 271, 80, 121, 10, BR, T2, 4, 0], [274, 306, 98, 122, 9, '#efede4', T3, 2, 0], [308, 336, 82, 120, 11, BR, T2, 4, 0],
  [280, 314, -57, -28, 12, BR, T1, 3, 0], [334, 354, 17, 51, 15, BR, T1, 3, 0], [355, 423, 16, 61, 12, BR, T1, 6, 0], [340, 353, 80, 109, 12, CI, 0, 0, 0],
  [355, 371, 77, 117, 10, BR, T2, 3, 0], [373, 383, 77, 119, 9, CI, T3, 1, 0], [385, 410, 97, 120, 10, '#dfe6ec', '#5f9cc9', 1, 0],
  [360, 376, 24, 38, 23, AZ, 0, 0, 0], [380, 392, 40, 54, 20, AZ, 0, 0, 0], [333, 355, -27, -9, 7, BR, T1, 1, 1],
  // prédio comprido azul do fundo
  [330, 412, -62, -45, 8, '#3f6ea5', T3, 1, 1],
  // fábrica de rações: armazém comprido, torres e o anexo de tijolo
  [178, 197, -210, -106, 13, BR, T1, 1, 0], [147, 158, -119, -106, 30, BR, 0, 0, 0], [158, 177, -118, -96, 21, CI, T2, 2, 0], [184, 199, -98, -82, 27, BR, 0, 0, 0],
  [160, 184, -95, -84, 14, CI, 0, 0, 0], [118, 144, -98, -76, 7, TJ, T2, 3, 0], [134, 147, -124, -101, 9, CI, T2, 1, 0],
  // oficinas de tijolo e o pátio das carretas
  [281, 319, -146, -110, 8, TJ, T1, 3, 0], [282, 296, -186, -150, 7, TJ, T1, 2, 0], [205, 215, -200, -160, 6, CI, T1, 1, 1], [294, 322, -220, -200, 7, BR, T1, 2, 1],
  // docas viradas para a pista do Planalto
  [240, 272, 137, 158, 7, '#efede4', T3, 2, 0],
];
// fileiras de carretas: x, z, quantas, passo x, passo z, giro
const CARRETAS = [
  [112, -66, 7, 4.2, 0, 0.12], [150, -66, 5, 4.2, 0, 0.12], [218, -182, 11, 4.4, 0, 0.35], [216, -160, 11, 4.4, 0, 0.35], [231, -134, 9, 4.4, 0, 0.35],
  [280, 150, 3, 0, 4.4, PI2()], [312, 130, 4, 4.4, 0, 0], [118, -138, 3, 4.4, 0, 0.1],
];
function PI2() {
  return Math.PI / 2;
}
const VAGAS = [
  ...[-14, -3, 2.4, 13, 18.4, 29, 34.4].map(z => [34, 104, z]), [44, 104, 45], [62, 104, 54], [84, 104, 65],
  ...[-122, -111, -105.6, -95, -89.6, -79, -73.6].map(z => [36, z > -100 ? 108 : 96, z]),
];
// carretas que existem de verdade: a batida e o desenho saem da mesma lista, uma por uma
const PARADAS = CARRETAS.flatMap(([x, z, n, dx, dz, r], k) => Array.from({ length: n }, (_, i) => [x + i * dx, z + i * dz, r, (k * 37 + i * 53 + 11) % 100]).filter(q => q[3] >= 9)),
  ultC = v => v[0] + 2.75 * (Math.ceil((v[1] - v[0]) / 2.75) - 1);
export const BATE_S = [
  ...P.map(p => [(p[0] + p[1]) / 2, (p[2] + p[3]) / 2, p[1] - p[0], p[3] - p[2]]),
  [117.5, -113, 31, 24], // hangar em arco
  ...VAGAS.map(v => [(v[0] + ultC(v)) / 2, v[2], ultC(v) - v[0] + 1.8, 4.2]),
  ...PARADAS.map(([x, z, r]) => [x, z, 2.55, 12.65, r]),
  [300, 134, 5, 5], [290, 122.4, 30, 1.6], [277, 128.2, 0.5, 0.5], [303, 128.2, 0.5, 0.5], [97, -40.5, 6, 4], [70, -60.5, 66, 0.4], [70, -20.5, 60, 4], [41, -49.3, 6.4, 2.6], [229.2, 147, 2.8, 5.4], ...[0, 1, 2, 3, 4].map(i => [121.5 + i * 4.8, -49.4, 0.5, 0.5]), [131, -42.2, 21, 1.8], [226, -8, 3, 40], [212, 46, 5, 24],
  // expedição das rações: pilares, ilha com a cabine e escada
  ...[204, 213, 222].flatMap(x => [-133, -122, -111].map(z => [x, z, 0.7, 0.7])), [213, -106.4, 2.2, 3.4], [225, -128.5, 3, 5], [229, -84, 1, 3.4],
];
// onde o caminhão para embaixo dos silos: as duas pistas
export const BICA = { x: [208.5, 217.5], z: -122 };
// docas de ré do lado da caixa d'água: o x de cada uma
export const DOCA = [281, 290.5];
// cerca em volta: cantos em ordem; 'v' = vão de portão até o próximo canto
const CERCA = [
  [28.5, -137], [28.5, -60.5, 'v'], [28.5, -38], [28.5, 6], [33, 23], [38, 38], [48, 51.5], [82, 79], [128, 92], [150, 106], [200, 131], [217, 142], [217, 152.5], [218.5, 155.2, 'v'], [239.5, 159.6], [254, 160.5], [330, 163],
  [336, 130], [428, 130], [428, -211], [172, -211], [172, -139], [28.5, -137],
];
const lados = () => CERCA.slice(1).map((b, i) => [CERCA[i], b]).filter(([a]) => a[2] != 'v');
export const BATE_C = lados().map(([a, b]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.hypot(b[0] - a[0], b[1] - a[1]), 0.35, Math.atan2(-(b[1] - a[1]), b[0] - a[0])]);
export const BATE_R = [[0, 0, 22, 22]];

export function planta(tex, alto, casca) {
  const g = new THREE.Group(),
    d = criaMalha(),
    e = criaMalha(),
    t = criaMalha(),
    ARV = [],
    H = (x, z) => alto(...emS(x, z)),
    VI = '#33424a',
    rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(77),
    placa = (w, h, x, y, z, ry, des) => {
      const W = 1024,
        t = tex(W, Math.round((W * h) / w), des),
        m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }));
      (m.position.set(x, y, z), (m.rotation.y = ry), g.add(m));
    },
    logo = (c, w, h) => {
      ((c.fillStyle = '#f7f5ee'), c.fillRect(0, 0, w, h), cabeSadia(c, w / 2, h / 2, w * 0.88, h * 0.8));
    };
  P.forEach(([x0, x1, z0, z1, h, c, tel, n, jan], i) => {
    const w = x1 - x0,
      p = z1 - z0,
      x = (x0 + x1) / 2,
      z = (z0 + z1) / 2,
      hs = [H(x0, z0), H(x1, z0), H(x0, z1), H(x1, z1), H(x, z)],
      y = Math.max(...hs) * 0.5 + Math.min(...hs) * 0.5,
      b = Math.min(...hs) - 1,
      M = d;
    M.cx(w, y + h - b, p, c, x, (y + h + b) / 2, z);
    M.cx(w + 0.12, 1.1 + y - b, p + 0.12, '#8f8c83', x, (y + 1.1 + b) / 2, z);
    if (tel) {
      // telhado em vários vãos, cumeeira ao longo do lado maior
      const lx = w >= p,
        L = (lx ? p : w) / n,
        r = Math.min(1.25, L * 0.1),
        a = Math.atan2(r, L / 2),
        s = Math.hypot(L / 2, r) + 0.12;
      for (let k = 0; k < n; k++)
        for (const l of [-1, 1]) {
          const o = (lx ? z0 : x0) + L * (k + 0.5) + (l * L) / 4,
            cc = new THREE.Color(tel).multiplyScalar(0.88 + rnd() * 0.24);
          lx ? t.cx(w + 0.9, 0.16, s, cc, x, y + h + r / 2 + 0.05, o, l * a, 0, 0) : t.cx(s, 0.16, p + 0.9, cc, o, y + h + r / 2 + 0.05, z, 0, 0, -l * a);
        }
      // lanternim, exaustores e telhas claras em cima
      for (let k = 0; k < n; k++) {
        const o = (lx ? z0 : x0) + L * (k + 0.5),
          C_ = lx ? w : p,
          c0 = lx ? x : z,
          B_ = (u, v, a, b, c, k_, dy) => (lx ? M.cx(a, b, c, k_, u, y + h + dy, v) : M.cx(c, b, a, k_, v, y + h + dy, u));
        L > 5 && C_ > 24 && (B_(c0, o, C_ * 0.62, 0.7, 1.5, '#8d8a80', r + 0.3), B_(c0, o, C_ * 0.64, 0.12, 2.1, '#a7a294', r + 0.72));
        for (let v = 0; v < Math.min(5, C_ / 14); v++) {
          const u = c0 - C_ / 2 + 4 + rnd() * (C_ - 8),
            q = o + (rnd() > 0.5 ? 1 : -1) * L * 0.26;
          rnd() > 0.45 ? (lx ? M.cil(0.55, 0.55, 1.3, '#bcc1c0', u, y + h + r * 0.5 + 0.7, q, 0, 0, 0, 8) : M.cil(0.55, 0.55, 1.3, '#bcc1c0', q, y + h + r * 0.5 + 0.7, u, 0, 0, 0, 8)) : B_(u, q, 2.2, 1.1, 1.5, '#c9ccca', r * 0.5 + 0.55);
        }
      }
      // calha e tubo de descida
      for (const l of [-1, 1]) (lx ? M.cx(w + 0.6, 0.28, 0.3, '#a9aba6', x, y + h - 0.05, z + l * (p / 2 + 0.35)) : M.cx(0.3, 0.28, p + 0.6, '#a9aba6', x + l * (w / 2 + 0.35), y + h - 0.05, z));
      // oitões
      const sh = new THREE.Shape();
      sh.moveTo((-n * L) / 2, 0);
      for (let k = 0; k < n; k++) (sh.lineTo((-n * L) / 2 + L * (k + 0.5), r), sh.lineTo((-n * L) / 2 + L * (k + 1), 0));
      for (const l of [-1, 1]) lx ? M.p(new THREE.ShapeGeometry(sh).rotateY((l * Math.PI) / 2), c, x + (l * w) / 2, y + h, z) : M.p(new THREE.ShapeGeometry(sh).rotateY(l > 0 ? 0 : Math.PI), c, x, y + h, z + (l * p) / 2);
    } else {
      M.cx(w - 0.8, 0.5, p - 0.8, '#9c998f', x, y + h + 0.05, z);
      M.cx(w + 0.3, 0.5, p + 0.3, new THREE.Color(c).multiplyScalar(0.86), x, y + h - 0.1, z);
      for (let k = 0; k < (w * p) / 130; k++) M.cx(2 + rnd() * 2, 1.2 + rnd(), 2 + rnd() * 2, '#aeb2b1', x + (rnd() - 0.5) * (w - 5), y + h + 0.9, z + (rnd() - 0.5) * (p - 5));
    }
    // fitas de janela
    for (let k = 0; k < jan; k++) {
      const Y = y + 2 + k * 3.4;
      for (const l of [-1, 1]) {
        (M.cx(w - 1.6, 1.25, 0.1, VI, x, Y, z + l * (p / 2 + 0.02)), M.cx(0.1, 1.25, p - 1.6, VI, x + l * (w / 2 + 0.02), Y, z));
        for (let v = 1; v < w / 3; v++) M.cx(0.22, 1.3, 0.16, c, x - w / 2 + v * 3, Y, z + l * (p / 2 + 0.03));
        for (let v = 1; v < p / 3; v++) M.cx(0.16, 1.3, 0.22, c, x + l * (w / 2 + 0.03), Y, z - p / 2 + v * 3);
      }
    }
    // pilares e manchas de chuva nos blocos cegos, portões na produção
    if (!jan && h > 9) {
      for (const l of [-1, 1]) {
        for (let v = 0; v <= w / 6; v++) M.cx(0.45, h - 0.6, 0.2, v % 3 ? '#d3d0c4' : '#bfbcaf', x - w / 2 + 0.3 + v * 6 * ((w - 0.6) / (Math.max(1, Math.floor(w / 6)) * 6)), y + h / 2, z + l * (p / 2 + 0.05));
        for (let v = 0; v <= p / 6; v++) M.cx(0.2, h - 0.6, 0.45, v % 3 ? '#d3d0c4' : '#bfbcaf', x + l * (w / 2 + 0.05), y + h / 2, z - p / 2 + 0.3 + v * 6 * ((p - 0.6) / (Math.max(1, Math.floor(p / 6)) * 6)));
      }
    }
    // marquise e porta de gente
    if (jan) (M.cx(3.4, 0.2, 1.6, '#c9c6bb', x - w / 4, y + 2.9, z + p / 2 + 0.8), M.cx(1.8, 2.3, 0.14, '#394850', x - w / 4, y + 1.15, z + p / 2 + 0.08));
    if (!jan && h < 13) for (let v = 0; v < Math.floor(w / 7); v++) for (const l of [-1, 1]) M.cx(3.2, 3.4, 0.12, '#55616a', x0 + 4 + v * 7, y + 1.9, z + l * (p / 2 + 0.06));
  });
  /* ---- hangar em arco ---- */
  {
    const x0 = 102,
      x1 = 133,
      zc = -113,
      R = 12,
      y = H(117, -113) - 0.6,
      N = 14,
      f = new THREE.Shape();
    f.moveTo(-R, 0);
    for (let i = 1; i <= N; i++) f.lineTo(-R * Math.cos((i / N) * Math.PI), 12.5 * Math.sin((i / N) * Math.PI));
    for (const [X, r] of [[x0 + 0.6, -1], [x1 - 0.6, 1]]) d.p(new THREE.ShapeGeometry(f).rotateY((r * Math.PI) / 2), '#bdb9ad', X, y, zc);
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI,
        b = ((i + 1) / N) * Math.PI,
        [za, ya, zb, yb] = [-R * Math.cos(a), 12.5 * Math.sin(a), -R * Math.cos(b), 12.5 * Math.sin(b)];
      d.cx(x1 - x0, 0.25, Math.hypot(zb - za, yb - ya) + 0.1, i % 2 ? '#8d8a80' : '#97948a', (x0 + x1) / 2, y + (ya + yb) / 2, zc + (za + zb) / 2, -Math.atan2(yb - ya, zb - za), 0, 0);
    }
    (d.cx(0.2, 6.5, 8, '#4d5150', x0 + 0.5, y + 3.2, zc), d.cx(0.2, 0.4, 17, '#8d8a80', x0 + 0.5, y + 7.6, zc));
  }
  /* ---- silos da fábrica de rações, esteiras ---- */
  {
    const y = H(150, -100);
    for (const [x, z] of [[149.5, -103], [155.5, -103], [149.5, -97], [155.5, -97]]) (e.cil(3, 3, 27, '#dedbd0', x, y + 13.5, z, 0, 0, 0, 16), e.cil(3.1, 3.1, 0.6, '#b9b5a8', x, y + 27, z, 0, 0, 0, 16));
    e.cx(12, 4, 12, CI, 152.5, y + 29, -100);
    const viga = (a, b, w, c) => {
      const v = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      e.p(new THREE.BoxGeometry(w, w, v.length()).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), v.normalize())), c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
    };
    viga([152, y + 32, -104], [187, y + 15.5, -125], 1.8, '#a9adab');
    viga([158, y + 30, -98], [190, y + 28, -90], 1.8, '#a9adab');
    viga([187.5, y + 15.8, -125], [187.5, y + 15.8, -205], 2.2, '#b7bab7');
    // plataforma de carga coberta na frente
    e.cx(30, 0.4, 5, '#a29a8a', 131, H(131, -72) + 5.4, -73.4);
    for (let i = 0; i < 6; i++) e.cx(0.35, 5.4, 0.35, CI, 117.5 + i * 5.4, H(131, -72) + 2.7, -71.2);
  }
  /* ---- torre branca com a marca, perto da pista ---- */
  {
    const y = H(300, 134);
    (e.cil(1.9, 2.3, 36, '#f1efe8', 300, y + 18, 134, 0, 0, 0, 20), e.cil(2.05, 2.05, 1, '#c9c6bb', 300, y + 36, 134, 0, 0, 0, 20));
    for (const r of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) placa(3.6, 1.6, 300 + Math.sin(r) * 2.12, y + 32.6, 134 + Math.cos(r) * 2.12, r, logo);
  }
  // a marca no prédio da frente e na torrinha
  {
    const y = H(130, -24);
    placa(10.4, 4.4, 111.75, y + 7.3, -24, -Math.PI / 2, logo);
    placa(4.6, 2, 147.8, H(150, -5) + 13.8, -4.5, -Math.PI / 2, logo);
    placa(4.6, 2, 150.5, H(150, -5) + 13.8, -1.8, 0, logo);
    placa(13, 5.4, 210.8, H(225, -40) + 25.5, -45, -Math.PI / 2, logo);
    // entrada coberta e passarela azul
    e.cx(5, 0.35, 12, '#d9d7cd', 109, y + 3.4, -24);
    for (const z of [-29, -19]) e.cx(0.3, 3.4, 0.3, CI, 107, y + 1.7, z);
    for (let i = 0; i < 6; i++) (e.cx(6.1, 0.3, 5, '#3b78b8', 115 + i * 6, H(115 + i * 6, 48) + 3.5, 48, 0, 0, 0), e.cx(0.2, 3.4, 0.2, '#dfe3e6', 113 + i * 6, H(113 + i * 6, 46) + 1.7, 46));
  }
  /* ---- portaria, muro, coqueiros ---- */
  {
    const y = H(97, -49);
    (e.cx(8, 0.5, 19, '#8a5a40', 97, y + 5.8, -50), e.cx(8.6, 0.3, 19.6, '#6f4733', 97, y + 6.2, -50), e.cx(5, 3, 3.6, BR, 97, y + 1.5, -40.6), e.cx(5.05, 1.1, 2.4, VI, 97, y + 1.9, -40.6));
    for (const x of [94, 100]) for (const z of [-59.4, -42.8]) e.cx(0.5, 5.8, 0.5, CI, x, y + 2.9, z);
    placa(10, 1.5, 92.6, y + 5.9, -50, -Math.PI / 2, (c, w, h) => {
      ((c.fillStyle = '#c8281f'), c.fillRect(0, 0, w, h), (c.fillStyle = '#fff'), (c.font = `800 ${Math.round(h * 0.72)}px "Barlow Condensed",Arial`), (c.textAlign = 'center'), (c.textBaseline = 'middle'), c.fillText('PORTARIA  CARGA', w / 2, h * 0.54));
    });
    for (let x = 38; x < 103; x += 3) (e.cx(3, 1.7, 0.25, '#cfccc0', x + 1.5, H(x + 1.5, -60.5) + 0.7, -60.5), e.cx(0.35, 2, 0.4, '#b5b1a4', x, H(x, -60.5) + 0.8, -60.5));
  }
  /* ---- cerca de tela com mourão, portões e guaritas ---- */
  const tl = [],
    solo = casca.outra;
  lados().forEach(([a, b]) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = Math.max(1, Math.round(L / 3)),
      ry = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
    let u = null;
    for (let i = 0; i <= n; i++) {
      const x = a[0] + ((b[0] - a[0]) * i) / n,
        z = a[1] + ((b[1] - a[1]) * i) / n,
        y = H(x, z);
      (e.cx(0.16, 2.5, 0.16, '#cfccc2', x, y + 1.1, z, 0, ry, 0), e.cx(0.12, 0.5, 0.12, '#cfccc2', x, y + 2.5, z, 0.6, ry, 0));
      if (u) {
        tl.push([u, [x, y, z], L / n]);
        e.p(new THREE.BoxGeometry(L / n, 0.45, 0.18).rotateZ(Math.atan2(y - u[1], L / n)), '#b9b6ab', (x + u[0]) / 2, (y + u[1]) / 2 + 0.12, (z + u[2]) / 2, 0, ry, 0);
      }
      u = [x, y, z];
    }
  });
  {
    const v = [],
      uv = [],
      no = [];
    for (const [a, b, l] of tl) {
      const q = [[a, 0.2, 0], [b, 0.2, l], [b, 2.35, l], [a, 2.35, 0]];
      for (const k of [0, 1, 2, 0, 2, 3]) (v.push(q[k][0][0], q[k][0][1] + q[k][1], q[k][0][2]), uv.push(q[k][2] / 1.5, q[k][1] / 1.5), no.push(0, 1, 0));
    }
    const G_ = new THREE.BufferGeometry();
    (G_.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)), G_.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)), G_.setAttribute('normal', new THREE.Float32BufferAttribute(no, 3)));
    const te = tex(128, 128, c => {
      (c.clearRect(0, 0, 128, 128), (c.strokeStyle = '#5f7d68'), (c.lineWidth = 5));
      for (let i = -128; i <= 256; i += 32) (c.beginPath(), c.moveTo(i, 0), c.lineTo(i + 128, 128), c.moveTo(i + 128, 0), c.lineTo(i, 128), c.stroke());
    });
    te.wrapS = te.wrapT = THREE.RepeatWrapping;
    const m = new THREE.Mesh(G_, new THREE.MeshStandardMaterial({ map: te, transparent: true, side: THREE.DoubleSide, roughness: 0.8, depthWrite: false }));
    g.add(m);
  }
  const letreiro = (t, w, h, x, y, z, ry, cf = '#c8281f', ct = '#fff') =>
      placa(w, h, x, y, z, ry, (c, W, A_) => {
        ((c.fillStyle = cf), c.fillRect(0, 0, W, A_), (c.fillStyle = ct), (c.textAlign = 'center'), (c.textBaseline = 'middle'));
        t.forEach((q, i) => ((c.font = `800 ${Math.round((A_ / t.length) * 0.72)}px "Barlow Condensed",Arial`), c.fillText(q, W / 2, (A_ * (i + 0.54)) / t.length, W * 0.92)));
      }),
    // cancela erguida, listrada
    cancela = (x, z, dx, dz, L) => {
      const y = H(x, z);
      e.cx(0.45, 1.1, 0.45, '#e0a92c', x, y + 0.55, z);
      for (let i = 0; i < 7; i++) {
        const k = (i + 0.5) / 7,
          a = 1.15;
        e.p(new THREE.BoxGeometry(L / 7, 0.12, 0.09).rotateZ(a), i % 2 ? '#c8281f' : '#f4f3ee', x + dx * Math.cos(a) * L * k, y + 1.05 + Math.sin(a) * L * k, z + dz * Math.cos(a) * L * k, 0, Math.atan2(-dz, dx), 0);
      }
    },
    // guarita de vidro com telhadinho
    guarita = (x, z, w, p) => {
      const y = H(x, z);
      (e.cx(w + 0.8, 0.3, p + 0.8, '#b9b5aa', x, y + 0.1, z), e.cx(w, 1.05, p, '#efede4', x, y + 0.75, z), e.cx(w - 0.1, 1.2, p - 0.1, '#2c3c45', x, y + 1.85, z), e.cx(w, 0.35, p, '#efede4', x, y + 2.6, z), e.cx(w + 1.6, 0.22, p + 1.6, '#c8281f', x, y + 2.88, z), e.cx(w + 1.4, 0.1, p + 1.4, '#e6e3d8', x, y + 3.03, z));
      for (const l of [-1, 1]) for (const f of [-1, 0, 1]) e.cx(0.12, 1.2, 0.12, '#efede4', x + (l * w) / 2, y + 1.85, z + (f * p) / 2);
    },
    // folha de portão de correr, aberta
    portao = (x, z, ry, L) => {
      const y = H(x, z);
      for (const k of [0.25, 1.2, 2.15]) e.cx(L, 0.1, 0.08, '#2f5e48', x, y + k, z, 0, ry, 0);
      for (let i = 0; i <= L / 0.45; i++) e.cx(0.05, 1.95, 0.05, '#2f5e48', x + Math.cos(ry) * (i * 0.45 - L / 2), y + 1.2, z - Math.sin(ry) * (i * 0.45 - L / 2));
    };
  // quatro cantos: rua, muro, muro, rua
  const rampa = Q => {
    const n = 12,
      m = 5,
      v = [],
      ix = [];
    for (let i = 0; i <= n; i++)
      for (let j = 0; j <= m; j++) {
        const u = i / n,
          t = [0, 0.07, 0.3, 0.6, 0.85, 1][j],
          p = k => (Q[0][k] * (1 - u) + Q[3][k] * u) * (1 - t) + (Q[1][k] * (1 - u) + Q[2][k] * u) * t,
          [X, Z] = [p(0), p(1)];
        v.push(X, H(X, Z) + [0.03, 0.2, 0.2, 0.18, 0.12, 0.03][j], Z);
        i < n && j < m && ix.push(i * (m + 1) + j, i * (m + 1) + j + 1, (i + 1) * (m + 1) + j, (i + 1) * (m + 1) + j, i * (m + 1) + j + 1, (i + 1) * (m + 1) + j + 1);
      }
    const G = new THREE.BufferGeometry();
    (G.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)), G.setIndex(ix), G.computeVertexNormals());
    if (G.attributes.normal.getY(0) < 0) (ix.reverse(), G.setIndex(ix), G.computeVertexNormals());
    const M = new THREE.Mesh(G, new THREE.MeshStandardMaterial({ color: '#4b4c52', roughness: 0.95 }));
    ((M.receiveShadow = true), g.add(M));
  };
  {
    // entrada principal, na rua do lado da rótula
    for (const z of [-60.5, -38]) (e.cx(1.1, 4.2, 1.1, '#efede4', 28.5, H(28.5, z) + 1.9, z), e.cx(1.3, 0.3, 1.3, '#c8281f', 28.5, H(28.5, z) + 4.1, z));
    guarita(41, -49.3, 5.4, 1.9);
    (cancela(39, -47.4, 0, 1, 7.6), cancela(39, -51.2, 0, -1, 7.6), portao(29.4, -32.6, PI2(), 10), portao(29.4, -66, PI2(), 10));
    // a guia some na frente da portaria: rampa de asfalto por cima da calçada
    rampa([[22.1, -63.5], [29.2, -60], [29.2, -38.5], [22.9, -35]]);
    letreiro(['PARE', 'IDENTIFIQUE-SE'], 2.4, 1.2, 37.6, H(37, -49.3) + 1.5, -49.3, -PI2());
    // totem grande na esquina
    const y = H(33, 22);
    (e.cx(1, 9, 5.2, '#c8281f', 37, y + 4.4, 21), e.cx(1.5, 0.6, 5.8, '#b9b5aa', 37, y + 0.2, 21));
    placa(4.7, 3, 36.45, y + 6.9, 21, -PI2(), logo);
    placa(4.7, 3, 37.55, y + 6.9, 21, PI2(), logo);
    letreiro(['CONCÓRDIA'], 4.6, 0.9, 36.45, y + 4.4, 21, -PI2());
    // saída da expedição, na pista do Planalto
    for (const [x, z] of [[218.5, 155.2], [239.5, 159.6]]) e.cx(0.9, 3.6, 0.9, '#efede4', x, H(x, z) + 1.6, z);
    guarita(229.2, 146.6, 1.9, 4.6);
    (cancela(227.3, 148, -1, 0, 7.4), cancela(231.1, 148, 1, 0, 7.4), portao(244.3, 159.3, -0.06, 8.6));
    rampa([[216.8, 157], [219, 153.6], [239, 158], [242.5, 161.4]]);
    letreiro(['PORTARIA EXPEDIÇÃO'], 5.6, 0.7, 229.2, H(229, 149) + 3.6, 149.6, 0);
  }
  /* ---- docas de ré, do lado da caixa d'água ---- */
  {
    const y = H(290, 125), VM = '#c8281f', AM = '#e0a92c';
    // plataforma, cobertura e pilares
    (e.cx(30, 1.25, 1.3, '#a29c8e', 290, y + 0.6, 122.6), e.cx(30, 0.14, 1.34, AM, 290, y + 1.22, 122.62), e.cx(32, 0.3, 6.4, '#dcdad0', 290, y + 5.9, 125.2), e.cx(32.1, 1.1, 0.25, '#f4f2ea', 290, y + 6.1, 128.4), e.cx(32.2, 0.3, 0.3, VM, 290, y + 5.6, 128.4));
    DOCA.forEach((x, i) => {
      // porta com almofada preta, batentes de borracha, numero e faixa no chao
      (e.cx(3.7, 3.7, 0.3, '#1c2022', x, y + 3.1, 122.25), e.cx(2.7, 2.9, 0.34, i == 1 ? '#39434a' : '#dfe3e2', x, y + 2.75, 122.3));
      for (const l of [-1, 1]) (e.cx(0.34, 0.6, 0.3, '#17191a', x + l * 1.25, y + 0.95, 123.4), e.cx(0.3, 1, 0.3, AM, x + l * 1.95, y + 0.5, 124.6), e.cx(0.16, 0.06, 12, '#f0c52a', x + l * 1.9, H(x, 131) + 0.05, 131));
      letreiro(['DOCA ' + (i + 1)], 2.2, 0.6, x, y + 5.25, 122.5, 0, '#17613a');
    });
    (letreiro(['EXPEDIÇÃO DE CONGELADOS', 'ENCOSTE DE RÉ'], 9, 1.5, 294.2, y + 7.4, 128.55, 0, '#f4f2ea', VM), placa(4, 1.8, 284.5, y + 7.5, 128.55, 0, logo));
    for (const o of [277, 303]) e.cx(0.35, 5.8, 0.35, CI, o, y + 2.9, 128.2);
  }
  /* ---- expedição das rações: silos suspensos em cima de duas pistas cobertas ---- */
  {
    const zs = [-133, -122, -111],
      y = H(213, -122),
      Y = y + 5.7, // vão livre do caminhão
      VM = '#c8281f',
      AM = '#e0a92c',
      FE = '#7f8a8e',
      viga = (a, b, w, c) => {
        const v = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
        e.p(new THREE.BoxGeometry(w, w, v.length()).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), v.normalize())), c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
      };
    // pilares com base listrada
    for (const x of [204, 213, 222])
      for (const z of zs) {
        const h = H(x, z);
        (e.cx(0.6, Y - h + 0.6, 0.6, CI, x, (Y + h) / 2, z), e.cx(1, 0.5, 1, '#a9a59a', x, h + 0.2, z));
        for (let i = 0; i < 4; i++) e.cx(0.66, 0.3, 0.66, i % 2 ? '#22262a' : AM, x, h + 0.6 + i * 0.3, z);
      }
    // laje dos silos e testeira
    e.cx(19.4, 0.5, 23.4, '#b7b3a7', 213, Y + 0.25, -122);
    for (const z of [-133.6, -110.4]) (e.cx(20, 2.2, 0.3, '#f4f2ea', 213, Y + 1.3, z), e.cx(20.1, 0.35, 0.36, VM, 213, Y + 0.3, z));
    for (const x of [203.2, 222.8]) (e.cx(0.3, 2.2, 23.4, '#f4f2ea', x, Y + 1.3, -122), e.cx(0.36, 0.35, 23.5, VM, x, Y + 0.3, -122));
    // forro claro, iluminado pelas lâmpadas
    {
      const f = new THREE.Mesh(new THREE.PlaneGeometry(19.3, 23.3).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#8f8d84', emissive: '#6a6860', roughness: 0.95 }));
      (f.position.set(213, Y - 0.02, -122), g.add(f));
    }
    // seis silos com cone, anéis e bica
    for (const x of BICA.x)
      for (const z of [-129, -122, -115]) {
        (e.cil(3.2, 3.2, 11, '#e6e7e3', x, Y + 7.6, z, 0, 0, 0, 20), t.p(new THREE.ConeGeometry(3.35, 1.3, 20), '#b9bfbf', x, Y + 13.7, z));
        for (let k = 0; k < 5; k++) e.cil(3.25, 3.25, 0.14, '#a9b0b1', x, Y + 3 + k * 2.4, z, 0, 0, 0, 20);
        (e.cil(1, 0.32, 0.9, '#9aa3a5', x, Y - 0.35, z, 0, 0, 0, 12), e.cil(0.3, 0.26, 0.7, '#2b3033', x, Y - 1, z, 0, 0, 0, 10));
      }
    // passarela de cima, com guarda-corpo, e a esteira que vem da fábrica
    e.cx(2, 0.2, 21, FE, 213, Y + 13.4, -122);
    for (const o of [-0.95, 0.95]) for (const k of [0.6, 1.1]) e.cx(0.07, 0.07, 21, AM, 213 + o, Y + 13.4 + k, -122);
    for (let i = 0; i < 8; i++) for (const o of [-0.95, 0.95]) e.cx(0.07, 1.1, 0.07, AM, 213 + o, Y + 14, -132 + i * 2.9);
    (e.cx(3.4, 3.4, 3.4, BR, 213, Y + 16, -114), t.cx(3.9, 0.2, 3.9, '#8c8272', 213, Y + 17.8, -114));
    viga([197, H(191, -90) + 25.6, -94], [212, Y + 16.4, -113], 1.7, '#a9adab');
    for (const x of BICA.x) viga([213, Y + 15, -114], [x, Y + 13.8, -115], 0.6, '#8f979a');
    // escada de zigue-zague do lado
    {
      const h0 = H(225, -128.5),
        n = 6,
        q = (Y + 13.4 - h0) / n;
      for (const a of [-1.3, 1.3]) for (const b of [-2.3, 2.3]) e.cx(0.16, Y + 14.4 - h0, 0.16, FE, 225 + a, (Y + 14.4 + h0) / 2, -128.5 + b);
      for (let i = 0; i < n; i++) {
        const l = i % 2 ? 1 : -1;
        (viga([225 + l * 0.65, h0 + i * q, -128.5 - l * 2], [225 + l * 0.65, h0 + (i + 1) * q, -128.5 + l * 2], 0.3, '#9aa3a5'), e.cx(2.7, 0.12, 1.1, FE, 225, h0 + (i + 1) * q, -128.5 + l * 2));
      }
      e.cx(12, 0.16, 1.2, FE, 219, Y + 13.4, -130.6);
    }
    // cabine do operador na ilha
    (e.cx(2.6, 0.3, 27, '#b9b5aa', 213, y + 0.06, -119.6), guarita(213, -106.4, 1.9, 2.8));
    // balança de cada pista, chapa no chão
    BICA.x.forEach((x, i) => {
      for (let k = 0; k < 6; k++) {
        const z = -129.5 + k * 3;
        (e.cx(3.3, 0.1, 2.94, k % 2 ? '#4a4f51' : '#54595b', x, H(x, z) + 0.03, z), [-1.75, 1.75].forEach(o => e.cx(0.18, 0.14, 2.94, AM, x + o, H(x + o, z) + 0.04, z)));
      }
      // luz embaixo da laje
      for (const z of [-126, -118]) for (const o of [-2.6, 2.6]) e.cx(0.3, 0.12, 2.4, '#fff7dc', x + o, Y - 0.08, z);
      for (const [z, r] of [[-110.2, 0], [-133.8, Math.PI]]) letreiro(['PISTA ' + (i + 1)], 3, 0.8, x, Y - 0.45, z, r, '#17613a');
    });
    for (const [z, r] of [[-110.2, 0], [-133.8, Math.PI]]) {
      placa(4.2, 1.9, 213 + (r ? 7.4 : -7.4), Y + 1.42, z, r, logo);
      letreiro(['CARREGAMENTO DE RAÇÕES'], 13.6, 1.3, 213 + (r ? -2.3 : 2.3), Y + 1.42, z, r, '#f4f2ea', VM);
    }
    placa(6.4, 2.8, 222.98, Y + 8, -122, PI2(), logo);
    // totem na rua interna e placas pelo caminho
    {
      const h = H(229, -84);
      e.cx(0.7, 6.4, 3.2, VM, 229, h + 3, -84);
      for (const l of [-1, 1]) (placa(2.8, 1.5, 229 + l * 0.38, h + 5.2, -84, l * PI2(), logo), letreiro(['CARREGAMENTO', 'DE RAÇÕES', l < 0 ? '← PISTAS 1 E 2' : 'PISTAS 1 E 2 →'], 2.9, 1.9, 229 + l * 0.38, h + 3.2, -84, l * PI2()));
    }
    for (const [x, z] of [[43, -57.6], [140, -57]]) {
      const h = H(x, z);
      (e.cx(0.12, 3, 0.12, FE, x, h + 1.5, z), e.cx(0.08, 1.1, 2.5, '#7e8688', x + 0.06, h + 2.7, z));
      letreiro(['↑ RAÇÕES', 'CARREGAMENTO'], 2.4, 1, x, h + 2.7, z, -PI2(), '#17613a');
    }
  }
  /* ---- detalhe dos prédios ---- */
  {
    // escadaria de concreto na frente do bloco alto
    const y = H(210, -40);
    for (const o of [-3.4, 3.4]) e.cx(2.6, 32, 0.35, '#d9d6ca', 209.6, y + 16, -31 + o);
    for (let i = 0; i < 9; i++) {
      const q = y + 1.8 + i * 3.4;
      (e.cx(2.6, 0.22, 7, '#a9a598', 209.6, q + 1.6, -31), e.p(new THREE.BoxGeometry(1.1, 0.25, 7.2).rotateX(i % 2 ? 0.46 : -0.46), '#8f8c80', 209.2, q, -31), e.cx(0.08, 0.9, 7, '#7d8a90', 208.4, q + 2.1, -31));
    }
    // janelinhas e vergas do bloco alto
    for (let i = 0; i < 8; i++) for (let k = 0; k < 6; k++) (i + k * 3) % 4 == 0 && e.cx(1.3, 1.1, 0.1, VI, 214 + i * 3.3, y + 4 + k * 4.4, -19.95);
    // condensadores no telhado
    for (let i = 0; i < 4; i++) {
      const x = 216 + i * 6.4,
        Y = y + 32.4;
      (e.cx(5, 2.2, 7, '#c3c8c8', x, Y, -46), e.cx(5.2, 0.3, 7.2, '#8f979a', x, Y + 1.2, -46));
      for (const o of [-1.7, 1.7]) e.cil(1.3, 1.3, 0.5, '#59646a', x, Y + 1.5, -46 + o, 0, 0, 0, 12);
    }
    // doca coberta ao lado do prédio da frente
    const yd = H(131, -46);
    (t.cx(21, 0.2, 7, '#857c6d', 131, yd + 5.6, -46.4), e.cx(21, 1.2, 1.8, '#b9b5aa', 131, yd + 0.6, -42.2));
    for (let i = 0; i < 5; i++) (e.cx(0.4, 5.6, 0.4, '#cfccc2', 121.5 + i * 4.8, yd + 2.8, -49.4), e.cx(3, 2.8, 0.14, '#38444b', 123.6 + i * 4.4, yd + 2.7, -41.2));
    // jardim com passarela coberta e bandeiras
    for (let i = 0; i < 9; i++) e.cx(0.2, 2.9, 0.2, '#e6e3d8', 113 + i * 4.8, H(113 + i * 4.8, 12) + 1.4, 12.6);
    t.cx(40, 0.16, 2.6, '#a29a8a', 132, H(132, 12) + 3, 12.6);
    [['#1d8a3e', '#f2cf2f'], ['#c8281f', '#f4f3ee'], ['#f4f3ee', '#c8281f']].forEach(([a, b], i) => {
      const z = 20 + i * 2.6,
        y = H(110, z);
      (e.cil(0.06, 0.09, 9.5, '#d6d8d6', 110, y + 4.7, z, 0, 0, 0, 7), e.cx(0.04, 1.2, 1.9, a, 110, y + 8.7, z + 1), e.cx(0.06, 0.5, 0.9, b, 110, y + 8.7, z + 1));
    });
    // ala branca de três andares e docas do meio
    e.cx(10, 9.5, 7, '#efede4', 181, H(181, 60) + 4.6, 54);
    for (let k = 0; k < 3; k++) e.cx(8.6, 1.2, 0.1, VI, 181, H(181, 60) + 2 + k * 3, 57.55);
    // tubulação aérea entre os prédios, em pórticos
    const tubo = (P_, h) => {
      for (let i = 0; i < P_.length - 1; i++) {
        const [a, b] = [P_[i], P_[i + 1]],
          L = Math.hypot(b[0] - a[0], b[1] - a[1]),
          ya = H(...a) + h,
          yb = H(...b) + h,
          ry = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
        [['#cfd3d2', 0.28], ['#d8b03a', 0.16], ['#9fb4bd', 0.2]].forEach(([c, R_], k) => {
          const o = (k - 1) * 0.6;
          e.p(new THREE.CylinderGeometry(R_, R_, Math.hypot(L, yb - ya), 7).rotateZ(PI2() + Math.atan2(yb - ya, L)), c, (a[0] + b[0]) / 2 + Math.sin(ry) * o, (ya + yb) / 2, (a[1] + b[1]) / 2 + Math.cos(ry) * o, 0, ry, 0);
        });
        for (let k = 0; k <= L / 9; k++) {
          const u = Math.min(1, (k * 9) / L),
            x = a[0] + (b[0] - a[0]) * u,
            z = a[1] + (b[1] - a[1]) * u,
            y = H(x, z);
          for (const o of [-1.1, 1.1]) e.cx(0.22, h, 0.22, '#7f8a8e', x + Math.sin(ry) * o, y + h / 2 - 0.2, z + Math.cos(ry) * o);
          e.cx(0.2, 0.2, 2.4, '#7f8a8e', x, y + h - 0.35, z, 0, ry, 0);
        }
      }
    };
    (tubo([[178, -72], [178, -48], [186, -14]], 6.8), tubo([[212, 34], [212, 68]], 6.2), tubo([[245, 70], [245, 78]], 6.2), tubo([[336, 70], [410, 70]], 6.4));
    // tanques de amônia, água e óleo
    for (let i = 0; i < 4; i++) {
      const x = 214,
        z = 38 + i * 5.4,
        y = H(x, z);
      (e.cil(1.5, 1.5, 7.5, '#e9ece9', x, y + 2.3, z, 0, 0, PI2(), 16), e.cx(0.5, 1.4, 2.4, CI, x - 2.4, y + 0.6, z), e.cx(0.5, 1.4, 2.4, CI, x + 2.4, y + 0.6, z));
    }
    for (const [x, z, R_, h] of [[346, 66, 4.2, 9], [356, 68, 3.4, 11], [402, 70, 5, 8], [392, -80, 6, 7], [408, -84, 6, 7]]) {
      const y = H(x, z);
      (e.cil(R_, R_, h, '#e3e6e3', x, y + h / 2, z, 0, 0, 0, 20), t.p(new THREE.ConeGeometry(R_ + 0.15, 1.2, 20), '#b9bfbf', x, y + h + 0.6, z), e.cil(R_ + 0.05, R_ + 0.05, 0.25, '#9fa7a8', x, y + h * 0.66, z, 0, 0, 0, 20));
    }
    // chaminés da caldeira
    for (const o of [0, 3]) (e.cil(0.7, 0.8, 24, '#a7adad', 322 + o, H(322, 72) + 12, 72, 0, 0, 0, 12), e.cil(0.75, 0.75, 1.2, '#c0392b', 322 + o, H(322, 72) + 22, 72, 0, 0, 0, 12));
    // abrigo de borracha das docas viradas para a pista
    for (let i = 0; i < 4; i++) (e.cx(0.7, 4.2, 4, '#1f2427', 239.8, H(240, 142) + 2.4, 140.4 + i * 4.5), e.cx(0.8, 3.1, 2.8, '#dfe2e0', 239.7, H(240, 142) + 2.4, 140.4 + i * 4.5));
  }
  /* ---- pinturas do pátio, postes altos, canteiros e árvores ---- */
  {
    const tinta = [],
      risco = (x0, z0, x1, z1, w) => {
        const l = Math.hypot(x1 - x0, z1 - z0),
          nx = (-(z1 - z0) / l) * (w / 2),
          nz = ((x1 - x0) / l) * (w / 2),
          n = Math.max(1, Math.round(l / 8));
        for (let i = 0; i < n; i++) {
          const [a, b, c, f] = [i / n, (i + 1) / n].flatMap(k => [x0 + (x1 - x0) * k, z0 + (z1 - z0) * k]),
            q = [[a - nx, b - nz], [a + nx, b + nz], [c + nx, f + nz], [c - nx, f - nz]].map(([X, Z]) => [X, H(X, Z) + 0.07, Z]);
          for (const k of [0, 1, 2, 0, 2, 3]) tinta.push(...q[k]);
        }
      };
    for (const [x0, x1, z] of VAGAS) for (let x = x0 - 1.4; x < x1; x += 2.75) risco(x, z - 2.4, x, z + 2.4, 0.12);
    // rua interna: bordas e centro tracejado
    for (const [a, b] of [[[38, -50], [146, -50]], [[146, -50], [180, -60]], [[180, -60], [272, -86]], [[272, -86], [272, -200]], [[180, -56], [180, 30]]]) {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        ux = (b[0] - a[0]) / L,
        uz = (b[1] - a[1]) / L;
      for (const o of [-4.2, 4.2]) risco(a[0] - uz * o, a[1] + ux * o, b[0] - uz * o, b[1] + ux * o, 0.16);
      for (let k = 3; k < L - 3; k += 7) risco(a[0] + ux * k, a[1] + uz * k, a[0] + ux * (k + 3), a[1] + uz * (k + 3), 0.16);
    }
    // caminho pintado até as pistas das rações, com setas e linha de parada
    for (const x of [204, 213, 222]) for (const [a, b] of x == 213 ? [[-104, -92]] : [[-135, -92]]) risco(x, a, x, b, 0.18);
    for (const x of BICA.x) {
      (risco(x - 2.4, -108.6, x + 2.4, -108.6, 0.35), risco(x, -92, x, -98, 0.3), risco(x - 1, -96.4, x, -98.6, 0.3), risco(x + 1, -96.4, x, -98.6, 0.3));
      (risco(x, -137, x, -142, 0.3), risco(x - 1, -140.4, x, -142.6, 0.3), risco(x + 1, -140.4, x, -142.6, 0.3));
    }
    for (let i = 0; i < 7; i++) (risco(107, -28 + i * 1.2, 111, -28 + i * 1.2, 0.6), risco(104, -53.6 + i * 1.2, 108, -53.6 + i * 1.2, 0.6));
    const G_ = new THREE.BufferGeometry();
    (G_.setAttribute('position', new THREE.Float32BufferAttribute(tinta, 3)), G_.setAttribute('normal', new THREE.Float32BufferAttribute(tinta.map((_, i) => (i % 3 == 1 ? 1 : 0)), 3)));
    g.add(new THREE.Mesh(G_, new THREE.MeshStandardMaterial({ color: '#dedbd0', roughness: 0.8, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })));
    for (const [x, z] of [[50, 7.6], [80, 7.6], [50, 23.6], [80, 23.6], [104, 40], [60, -100], [86, -84], [112, -56], [168, -70], [250, -96], [240, -170], [264, -120], [206, 124], [262, 131], [320, 126], [380, 126], [420, -20], [400, -100]]) {
      const y = H(x, z);
      e.cil(0.11, 0.2, 13, '#b1ada2', x, y + 6.5, z, 0, 0, 0, 7);
      for (const o of [-1, 1]) (e.cx(1.6, 0.1, 0.1, '#8b9397', x + o * 0.7, y + 12.8, z), e.cx(0.8, 0.22, 0.5, '#e9e6da', x + o * 1.4, y + 12.7, z, 0, 0, o * 0.2));
    }
    // canteiros com árvore no estacionamento
    for (const z of [7.7, 23.7]) for (let x = 38; x < 104; x += 16) (e.cx(3.2, 0.3, 1.5, '#cfccc2', x, H(x, z) + 0.05, z), e.cx(2.9, 0.34, 1.2, '#5f8a3a', x, H(x, z) + 0.06, z), ARV.push([x, z, 0.75]));
    const R = [[31.5, -130, 31.5, -64, 8], [32, -36, 32, 14, 8], [48, 50, 80, 74, 7], [118, 18, 146, 40, 9], [190, 122, 220, 138, 5], [246, 162, 326, 158, 9], [340, 126, 424, 126, 9], [424, 120, 424, -205, 22], [180, -208, 420, -208, 18], [326, -165, 350, -80, 14], [360, -200, 420, -80, 24], [239, -101, 260, -98, 4], [104, 94, 124, 88, 3]];
    for (const [a, b, c, f, n] of R)
      for (let i = 0; i < n; i++) {
        const k = (i + 0.5) / n,
          x = a + (c - a) * k + (rnd() - 0.5) * 3,
          z = b + (f - b) * k + (rnd() - 0.5) * 2;
        solo(...emS(x, z)) > 2.6 && !(x > 213 && x < 243 && z > 112) && !(x < 44 && z > -66 && z < -32) && !P.some(q => dr(x, z, ...q.slice(0, 4)) < 3) && ARV.push([x, z, 0.7 + rnd() * 0.7]);
      }
    g.add(k_WS(ARV.map(([x, z, q]) => [x, z, q, H(x, z)]), 0));
  }
  const palma = (x, z, h) => {
    const y = H(x, z);
    e.cil(0.16, 0.26, h, '#8b7a63', x, y + h / 2, z, 0, 0, 0, 7);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * 6.283,
        q = new THREE.ConeGeometry(0.42, 3.4, 4).scale(1, 1, 0.16).translate(0, 1.7, 0).rotateX(1.75 + (i % 3) * 0.22).rotateY(a);
      e.p(q, i % 2 ? '#4d7f37' : '#3e6d30', x, y + h, z);
    }
  };
  for (const [x, z, h] of [[-6, -3, 7], [5, 4, 6], [-1, 8, 7.5], [7, -6, 6.5], [-8, 6, 5.5], [2, -9, 6]]) palma(x, z, h);
  for (const x of [84, 90, 104, 110]) palma(x, -38, 6 + (x % 4));
  // moitas floridas da rótula e a marca na grama
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * 6.283;
    e.bola(0.75, i % 2 ? '#3f7a34' : '#b8392f', Math.cos(a) * 11.5, H(Math.cos(a) * 11.5, Math.sin(a) * 11.5) + 0.35, Math.sin(a) * 11.5);
  }
  // guia da rótula
  for (let i = 0; i < 36; i++) {
    const a = ((i + 0.5) / 36) * 6.283,
      x = Math.cos(a) * 15.1,
      z = Math.sin(a) * 15.1;
    e.cx(0.3, 0.34, 2.75, i % 2 ? '#e8e5da' : '#d8c04a', x, H(x, z) + 0.12, z, 0, -a, 0);
  }
  // placas de direção: Planalto por cima, Dr. Maruri para o centro
  const seta = (x, z, ry, L) => {
    const y = H(x, z);
    for (const o of [-1.7, 1.7]) e.cx(0.13, 4.4, 0.13, '#9aa1a3', x + Math.cos(ry) * o, y + 2.2, z - Math.sin(ry) * o);
    placa(4.6, 1.9, x + Math.sin(ry) * 0.12, y + 3.6, z + Math.cos(ry) * 0.12, ry, (c, w, h) => {
      ((c.fillStyle = '#0d6b3a'), c.fillRect(0, 0, w, h), (c.strokeStyle = '#fff'), (c.lineWidth = 10), c.strokeRect(14, 14, w - 28, h - 28), (c.fillStyle = '#fff'), (c.textAlign = 'center'), (c.textBaseline = 'middle'), (c.font = `800 ${Math.round(h * 0.33)}px "Barlow Condensed",Arial`));
      L.forEach((s, i) => c.fillText(s, w / 2, h * (0.3 + i * 0.42), w * 0.9));
    });
    e.cx(4.7, 2, 0.08, '#7e8688', x, y + 3.6, z, 0, ry, 0);
  };
  casca.placas.forEach(p => seta(...p));

  LAGOS.forEach(([p], i) => {
    const m = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(p.map(q => new THREE.Vector2(q[0], -q[1])))).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#4d6f68', roughness: 0.18, metalness: 0.1 }));
    (m.position.set(0, casca.lagos[i], 0), g.add(m));
  });
  // textura assentada pela direção de cada face: parede manchada e telha ondulada
  const veste = (m, k) => {
      const p = m.geometry.attributes.position.array,
        n = m.geometry.attributes.normal.array,
        u = new Float32Array((p.length / 3) * 2);
      for (let i = 0; i < p.length / 3; i++) {
        const [nx, ny, nz] = [Math.abs(n[i * 3]), Math.abs(n[i * 3 + 1]), Math.abs(n[i * 3 + 2])];
        ny > 0.7 ? ((u[i * 2] = p[i * 3 + (Math.abs(n[i * 3]) > Math.abs(n[i * 3 + 2]) ? 2 : 0)] / k), (u[i * 2 + 1] = p[i * 3 + (Math.abs(n[i * 3]) > Math.abs(n[i * 3 + 2]) ? 0 : 2)] / k)) : ((u[i * 2] = p[i * 3 + (nx > nz ? 2 : 0)] / k), (u[i * 2 + 1] = p[i * 3 + 1] / k));
      }
      m.geometry.setAttribute('uv', new THREE.BufferAttribute(u, 2));
    },
    rep = t => ((t.wrapS = t.wrapT = THREE.RepeatWrapping), (t.anisotropy = 4), t),
    a = d.fim(),
    b = e.fim(),
    te = t.fim();
  (veste(a, 7), veste(te, 2.4));
  a.material.map = rep(
    tex(256, 256, (c, w, h) => {
      ((c.fillStyle = '#fbfaf6'), c.fillRect(0, 0, w, h));
      // escorrido de chuva e fuligem
      for (let i = 0; i < 70; i++) {
        const x = rnd() * w,
          y = rnd() * h * 0.6,
          l = 40 + rnd() * 150,
          q = c.createLinearGradient(0, y, 0, y + l);
        (q.addColorStop(0, `rgba(92,86,72,${0.05 + rnd() * 0.13})`), q.addColorStop(1, 'rgba(92,86,72,0)'), (c.fillStyle = q), c.fillRect(x, y, 2 + rnd() * 9, l));
      }
      for (let i = 0; i < 900; i++) ((c.fillStyle = `rgba(70,66,58,${rnd() * 0.07})`), c.fillRect(rnd() * w, rnd() * h, 3, 2));
      for (let i = 0; i < 4; i++) ((c.fillStyle = 'rgba(80,76,68,.24)'), c.fillRect(i * 64, 0, 1.5, h));
      ((c.fillStyle = 'rgba(80,76,68,.2)'), c.fillRect(0, 0, w, 1.5), c.fillRect(0, 128, w, 1.5));
    }),
  );
  te.material.map = rep(
    tex(128, 128, (c, w, h) => {
      for (let x = 0; x < w; x++) ((c.fillStyle = `hsl(40,4%,${80 + 15 * Math.cos((x / w) * Math.PI * 16)}%)`), c.fillRect(x, 0, 1, h));
      for (let i = 0; i < 60; i++) ((c.fillStyle = `rgba(${rnd() > 0.5 ? '60,55,44' : '225,220,205'},${rnd() * 0.16})`), c.fillRect(rnd() * w, rnd() * h, 3 + rnd() * 9, 14 + rnd() * 44));
      ((c.fillStyle = 'rgba(50,46,38,.35)'), c.fillRect(0, 0, w, 3));
    }),
  );
  a.material.roughness = b.material.roughness = te.material.roughness = 0.92;
  g.add(a, b, te);
  /* ---- carros, motos e carretas, repetidos ---- */
  const M4 = new THREE.Matrix4(),
    Q = new THREE.Quaternion(),
    E3 = new THREE.Euler(),
    V = new THREE.Vector3(),
    S = new THREE.Vector3(),
    K = new THREE.Color(),
    repete = (molde, L) => {
      const m = new THREE.InstancedMesh(molde.geometry, molde.material, L.length);
      L.forEach(([x, z, r, s, c], i) => {
        // acompanha a inclinação do pátio
        const y = H(x, z),
          ix = (H(x + 1, z) - H(x - 1, z)) / 2,
          iz = (H(x, z + 1) - H(x, z - 1)) / 2,
          up = V.set(-ix, 1, -iz).normalize();
        Q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), up).multiply(new THREE.Quaternion().setFromEuler(E3.set(0, r, 0)));
        (M4.compose(new THREE.Vector3(x, y, z), Q, S.set(...s)), m.setMatrixAt(i, M4), m.setColorAt(i, K.set(c)));
      });
      (m.computeBoundingSphere(), (m.castShadow = false), g.add(m));
    };
  const cr = criaMalha();
  cr.cx(1.66, 0.6, 4, '#ffffff', 0, 0.62, 0);
  cr.p(new THREE.CylinderGeometry(0.98, 1.2, 0.56, 4, 1).rotateY(Math.PI / 4).scale(0.86, 1, 1.5), '#2a3338', 0, 1.18, -0.2);
  cr.cx(1.18, 0.05, 1.7, '#ffffff', 0, 1.47, -0.2);
  cr.cx(1.7, 0.4, 0.62, '#15171a', 0, 0.3, 1.25).cx(1.7, 0.4, 0.62, '#15171a', 0, 0.3, -1.25);
  const CC = ['#f2f2ef', '#f2f2ef', '#e6e7e6', '#c9cccd', '#aeb3b6', '#8d2a26', '#a92a22', '#3a4149', '#22262a', '#2c4668', '#6d7378', '#e9e8e2'],
    LC = [];
  for (const [x0, x1, z] of VAGAS) for (let x = x0; x < x1; x += 2.75) rnd() > 0.1 && LC.push([x + (rnd() - 0.5) * 0.2, z + (rnd() - 0.5) * 0.4, rnd() > 0.5 ? 0 : Math.PI, [1, 1, 1], CC[(rnd() * CC.length) | 0]]);
  repete(cr.fim(), LC);
  // motos dos funcionários
  const mt = criaMalha(),
    LM = [];
  for (const z of [-0.66, 0.66]) mt.cil(0.3, 0.3, 0.11, '#15171a', 0, 0.3, z, 0, 0, PI2(), 10);
  mt.cx(0.24, 0.3, 0.5, '#4a4f52', 0, 0.46, 0).cx(0.28, 0.24, 0.52, '#ffffff', 0, 0.82, 0.2).cx(0.25, 0.1, 0.72, '#17191b', 0, 0.84, -0.38);
  mt.cx(0.07, 0.75, 0.07, '#9aa1a3', 0, 0.66, 0.56, -0.35, 0, 0).cx(0.68, 0.05, 0.05, '#2a2d2f', 0, 1.03, 0.42).cx(0.18, 0.18, 0.12, '#dfe2e0', 0, 0.9, 0.6);
  for (let i = 0; i < 52; i++) LM.push([42 + i * 1.12, i % 2 ? -21.8 : -19.4, i % 2 ? 0 : Math.PI, [1, 1, 1], ['#b2352b', '#222528', '#33506e', '#c9ccce'][(rnd() * 4) | 0]]);
  repete(mt.fim(), LM);
  const ct = criaMalha();
  ct.cx(2.55, 2.75, 12.6, '#ffffff', 0, 2.65, 0).cx(2.58, 0.18, 12.65, '#c9cccd', 0, 1.32, 0).cx(1, 0.3, 12, '#3b4042', 0, 1.05, 0);
  for (const z of [-5, -3.8, -2.6]) ct.cx(2.5, 0.95, 0.95, '#17191b', 0, 0.5, z);
  (ct.cx(1.7, 0.9, 0.16, '#4b5154', 0, 0.5, 3.6), ct.cx(2.3, 1.5, 0.5, '#d5d8d9', 0, 2.9, 6.5));
  const LT = [];
  for (const [x, z, r] of PARADAS) LT.push([x, z, r, [1, 1, 1], rnd() > 0.25 ? '#f4f4f1' : '#dfe2e2']);
  repete(ct.fim(), LT);
  (g.position.set(O[0], casca.y || 0, O[1]), (g.rotation.y = Math.atan2(-A[1], A[0])));
  g.traverse(k => k.isMesh && ((k.receiveShadow = true), (k.userData.fixo = 1)));
  return g;
}

import { MAX } from './leve.js';
import { raleia, indexa } from './raleia.js';
import * as THREE from 'three';
import { placa as placaE, setaPara, dist as distE } from './placas.js';
import { cabeSadia, cabeCop } from './marcas.js';
import { criaSadia, PATIO } from './sadia.js';
import { k_Fc } from './radio.js';
import { k_Fa, sujaMaterial, k_v0, k_WS, k_pa, k_mi } from './chao.js';
import { criaMalha, k_gl } from './gente.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { pontosLuz } from './luzes.js';
import { ABERTA, cargaAberta, lonaAlta, solidifica } from './carga.js';
import { medePorta, adesivo } from './empresa.js';
import { criaMolas, irregular, rodaNoChao, rodaVolta, limiteTomba } from './molas.js';
import { enfeita, frase, destaca, lameira, apruma } from './visual.js';
import { MARCA, criaCarreta, k_eA, k_J2, k_x1, criaGuincho, k__1, vesteMarca } from './conjunto.js';
import { prende, semToque, CAMBIO, LIQ } from './pista.js';
import { criaTrem } from './trem.js';
import { criaLinhas, morro, REGIAO } from './linhas.js';
import { DIANT, DIESEL, GIRO } from './dados.js';
import { criaLugares } from './lugares.js';
import { criaTransito2 } from './transito2.js';
import { criaRegiao } from './regiao.js';
import { criaCano } from './cano.js';
import { emS, BICA } from './planta.js';
import { BICA_F } from './coperdia.js';
import { criaBasculante } from './basculante.js';
// mapa novo (Concordia de verdade): quando ligado, manda no chao, na batida e no GPS
let MR = null;
const lbE = [false, false];

let PONTOS_ESTRADA = [
  [17.4, -70],
  [17.4, -35],
  [17.4, 0],
  [17.4, 35],
  [17.4, 120],
  [17.4, 260],
  [0, 420],
  [-90, 560],
  [-260, 660],
  [-480, 700],
  [-760, 700],
  [-1020, 690],
  [-1160, 640],
  [-1240, 560],
  [-1285, 472],
  [-1340, 435],
  [-1383.49, 407.83],
  [-1400.56, 388.47],
  [-1410.74, 377.45],
  [-1437.99, 347.07],
  [-1468.22, 317.01],
  [-1493.36, 292.45],
  [-1504.77, 266.48],
  [-1512.9, 240.17],
  [-1517.4, 190],
  [-1517.4, 155],
  [-1517.4, 120],
  [-1517.4, 85],
  [-1520.03, 29.8],
  [-1521.98, -30.32],
  [-1525.17, -105.39],
  [-1525.89, -150.55],
  [-1532, -252],
  [-1510, -332],
  [-1440, -450],
  [-1300, -540],
  [-1100, -580],
  [-800, -590],
  [-500, -590],
  [-200, -580],
  [-60, -520],
  [10, -400],
  [17.4, -250],
  [17.4, -140],
];
let k_Vf = [
  [-1730.29, -120.51],
  [-1366.2, -157.9],
  [-1311.03, 379.27],
  [-1675.12, 416.67],
];
let RUAS = [
  {
    n: 'R. Dr. Maruri',
    w: 15,
    p: [
      [-1719.17, 105.14],
      [-1701.08, 105.09],
      [-1611.07, 100.67],
      [-1517.28, 97.67],
      [-1430.6, 96.01],
      [-1412.75, 93.57],
      [-1387.82, 72.01],
      [-1351.78, 44.18],
      [-1329.29, 25.29],
    ],
  },
  {
    n: 'R. Mal. Deodoro',
    w: 10,
    p: [
      [-1707.74, 216.45],
      [-1689.62, 216.7],
      [-1614.22, 216.8],
      [-1517.34, 208.66],
      [-1419.87, 200.46],
      [-1394.5, 197.85],
      [-1361.16, 184.78],
      [-1338.51, 173.4],
      [-1315.35, 161.07],
    ],
  },
  {
    n: 'R. do Com\xE9rcio',
    w: 10,
    p: [
      [-1641.62, -97.04],
      [-1621.91, -93.04],
      [-1581, -76.43],
      [-1549.99, -68.15],
      [-1522.12, -61.06],
      [-1475.92, -51.64],
      [-1444.7, -41.27],
      [-1413.32, -29.42],
      [-1381.79, -16.07],
      [-1356.99, -6.55],
      [-1331.44, 4.4],
    ],
  },
  {
    n: 'R. Anita Garibaldi',
    w: 9,
    p: [
      [-1511.59, -164.08],
      [-1472.1, -131.95],
      [-1440.9, -107.1],
      [-1406.29, -78.39],
      [-1373.98, -51.55],
      [-1340.16, -21.85],
    ],
  },
  {
    n: '',
    w: 9,
    p: [
      [-1642.87, -138.53],
      [-1640.06, -93.59],
      [-1631.72, 11.11],
      [-1624.02, 100.79],
      [-1617.45, 214.72],
      [-1623.95, 239.51],
      [-1616.55, 326.21],
      [-1607.65, 418.78],
    ],
  },
  {
    n: 'R. Jo\xE3o M\xF3sele',
    w: 8,
    p: [
      [-1616.55, 326.21],
      [-1558.3, 320.83],
      [-1498.67, 314.1],
      [-1479.05, 305.45],
    ],
  },
  {
    n: 'R. Atal\xEDpio Magarinos',
    w: 9,
    p: [
      [-1413.3, 88.2],
      [-1406.3, 138.75],
      [-1398.38, 198.25],
      [-1382.45, 241.85],
      [-1362.93, 285.08],
      [-1343.41, 328.31],
      [-1319.06, 389.15],
    ],
  },
];
let QUADRAS = [
  {
    p: [
      [-1395.53, 387.92],
      [-1437.28, 341.67],
      [-1462.78, 316.42],
      [-1474.78, 305.42],
      [-1475.53, 303.42],
      [-1476.78, 302.17],
      [-1480.28, 300.67],
      [-1489.53, 290.67],
      [-1492.78, 285.42],
      [-1495.78, 278.92],
      [-1506.53, 248.67],
      [-1509.78, 233.42],
      [-1511.53, 217.17],
      [-1511.28, 214.42],
      [-1509.28, 213.17],
      [-1421.03, 206.17],
      [-1404.28, 204.17],
      [-1401.53, 204.42],
      [-1400.53, 205.67],
      [-1386.53, 244.17],
      [-1348.53, 327.92],
      [-1327.28, 381.17],
    ],
    f: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0],
    a: 19049,
  },
  {
    p: [
      [-1730.28, -120.33],
      [-1647.03, -128.83],
      [-1645.28, -100.58],
      [-1646.78, -96.83],
      [-1644.53, -91.83],
      [-1636.28, 12.92],
      [-1629.28, 92.67],
      [-1630.28, 93.92],
      [-1635.03, 94.42],
      [-1707.78, 97.42],
    ],
    f: [0, 1, 1, 1, 1, 1, 1, 1, 1, 0],
    a: 17853,
  },
  {
    p: [
      [-1515.78, 29.67],
      [-1518.53, -52.83],
      [-1517.53, -54.08],
      [-1515.78, -54.33],
      [-1478.28, -46.83],
      [-1458.28, -40.33],
      [-1416.53, -25.08],
      [-1384.28, -11.08],
      [-1349.53, 2.42],
      [-1346.78, 30.17],
      [-1357.53, 39.42],
      [-1392.78, 66.17],
      [-1412.78, 83.67],
      [-1415.28, 84.17],
      [-1417.78, 86.42],
      [-1430.28, 88.42],
      [-1437.03, 88.67],
      [-1511.03, 89.92],
      [-1512.78, 88.92],
    ],
    f: [1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    a: 17728,
  },
  {
    p: [
      [-1617.78, 93.42],
      [-1619.53, 92.42],
      [-1627.03, 9.42],
      [-1634.78, -88.08],
      [-1633.78, -89.33],
      [-1631.78, -89.58],
      [-1622.53, -87.58],
      [-1581.78, -71.08],
      [-1528.28, -57.08],
      [-1527.53, -56.33],
      [-1526.03, -31.58],
      [-1524.03, 35.67],
      [-1521.53, 80.67],
      [-1521.53, 88.92],
      [-1522.53, 90.17],
    ],
    f: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    a: 16780,
  },
  {
    p: [
      [-1609.28, 329.92],
      [-1557.03, 325.17],
      [-1499.53, 318.67],
      [-1496.28, 317.92],
      [-1483.03, 311.92],
      [-1480.28, 311.67],
      [-1470.03, 320.92],
      [-1443.53, 347.17],
      [-1405.53, 389.17],
      [-1603.78, 409.42],
      [-1611.28, 331.42],
    ],
    f: [1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1],
    a: 13503,
  },
  {
    p: [
      [-1695.03, 222.17],
      [-1625.78, 222.42],
      [-1624.78, 223.67],
      [-1624.78, 225.17],
      [-1628.28, 237.67],
      [-1628.53, 241.17],
      [-1621.28, 327.92],
      [-1613.03, 410.42],
      [-1675.03, 416.67],
    ],
    f: [1, 1, 1, 1, 1, 1, 1, 0, 0],
    a: 12172,
  },
  {
    p: [
      [-1612.53, 318.67],
      [-1619.03, 240.92],
      [-1614.53, 223.42],
      [-1612.28, 221.92],
      [-1524.28, 214.42],
      [-1521.03, 214.67],
      [-1519.78, 217.42],
      [-1518.78, 229.92],
      [-1517.03, 240.92],
      [-1512.53, 257.67],
      [-1501.78, 286.17],
      [-1495.78, 296.42],
      [-1489.53, 303.17],
      [-1489.53, 305.17],
      [-1490.53, 306.17],
      [-1500.28, 310.17],
      [-1557.53, 316.67],
      [-1611.28, 321.42],
    ],
    f: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    a: 10607,
  },
  {
    p: [
      [-1512.53, 201.42],
      [-1513.28, 186.42], [-1513.1, 163.5], [-1473, 163.5], [-1473, 124.5], [-1512.9, 124.5],
      [-1512.78, 106.67],
      [-1510.53, 105.42],
      [-1429.28, 103.92],
      [-1418.28, 102.17],
      [-1417.03, 102.42],
      [-1415.78, 104.17],
      [-1404.28, 188.42],
      [-1404.28, 192.92],
      [-1405.03, 193.67],
      [-1421.78, 195.67],
      [-1511.53, 202.67],
    ],
    f: [1, 1, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    a: 9740,
  },
  {
    p: [
      [-1612.78, 209.92],
      [-1618.28, 109.92],
      [-1617.53, 109.17],
      [-1613.53, 108.67],
      [-1528.53, 105.92],
      [-1522.53, 106.17],
      [-1521.53, 107.42],
      [-1521.78, 186.42],
      [-1521.28, 202.92],
      [-1522.03, 203.67],
      [-1611.78, 211.17],
    ],
    f: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    a: 9417,
  },
  {
    p: [
      [-1379.78, -20.58],
      [-1410.78, -34.08],
      [-1442.03, -45.83],
      [-1474.78, -56.83],
      [-1518.03, -65.33],
      [-1519.28, -66.83],
      [-1521.03, -109.83],
      [-1521.28, -141.83],
      [-1494.78, -144.33],
      [-1445.03, -104.58],
      [-1376.03, -47.08],
      [-1352.53, -26.33],
      [-1350.78, -9.58],
    ],
    f: [1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1],
    a: 8985,
  },
  {
    p: [
      [-1696.03, 211.67],
      [-1706.28, 112.92],
      [-1630.03, 109.67],
      [-1628.28, 110.67],
      [-1627.78, 112.17],
      [-1622.28, 210.17],
      [-1623.28, 211.42],
    ],
    f: [0, 1, 1, 1, 1, 1, 1],
    a: 7643,
  },
  {
    p: [
      [-1394.78, 189.67],
      [-1406.78, 99.42],
      [-1404.03, 96.42],
      [-1381.78, 77.17],
      [-1344.78, 48.92],
      [-1333.03, 164.67],
      [-1363.03, 180.17],
      [-1390.53, 190.92],
      [-1393.53, 191.17],
    ],
    f: [1, 1, 1, 1, 0, 1, 1, 1, 1],
    a: 7033,
  },
  {
    p: [
      [-1338.53, 327.17],
      [-1377.78, 240.67],
      [-1391.03, 204.67],
      [-1390.78, 202.67],
      [-1389.03, 201.42],
      [-1359.78, 190.17],
      [-1332.03, 175.92],
      [-1311.03, 379.42],
      [-1317.28, 380.17],
    ],
    f: [1, 1, 1, 1, 1, 1, 0, 0, 1],
    a: 6941,
  },
  {
    p: [
      [-1371.28, -55.58],
      [-1436.53, -109.83],
      [-1482.03, -145.83],
      [-1366.03, -157.83],
      [-1354.03, -40.33],
    ],
    f: [1, 1, 0, 0, 1],
    a: 6761,
  },
  {
    p: [
      [-1530.28, -68.33],
      [-1577.78, -80.83],
      [-1619.28, -97.58],
      [-1634.78, -100.83],
      [-1635.78, -102.08],
      [-1637.53, -129.83],
      [-1529.78, -141.08],
      [-1529.53, -109.83],
      [-1528.03, -69.33],
    ],
    f: [1, 1, 1, 1, 1, 0, 1, 1, 1],
    a: 5520,
  },
];
let CRUZAMENTOS = [
  {
    x: -1623.98,
    z: 101.3,
    r: [
      ['R. Dr. Maruri', 6.235, 15],
      ['', 1.486, 9],
    ],
  },
  {
    x: -1412.56,
    z: 93.54,
    r: [
      ['R. Dr. Maruri', 6.148, 15],
      ['R. Atal\xEDpio Magarinos', 1.434, 9],
    ],
  },
  {
    x: -1517.26,
    z: 97.67,
    r: [
      ['R. Dr. Maruri', 6.252, 15],
      ['R. Get\xFAlio Vargas', 4.714, 8],
    ],
  },
  {
    x: -1617.33,
    z: 216.79,
    r: [
      ['R. Mal. Deodoro', 0.002, 10],
      ['', 1.514, 9],
    ],
  },
  {
    x: -1398.38,
    z: 198.25,
    r: [
      ['R. Mal. Deodoro', 6.181, 10],
      ['R. Atal\xEDpio Magarinos', 1.439, 9],
    ],
  },
  {
    x: -1516.42,
    z: 208.58,
    r: [
      ['R. Mal. Deodoro', 6.2, 10],
      ['R. Get\xFAlio Vargas', 4.648, 8],
    ],
  },
  {
    x: -1640.26,
    z: -96.77,
    r: [
      ['R. do Com\xE9rcio', 0.201, 10],
      ['', 1.509, 9],
    ],
  },
  {
    x: -1523.33,
    z: -61.37,
    r: [
      ['R. do Com\xE9rcio', 0.25, 10],
      ['R. Get\xFAlio Vargas', 4.666, 8],
    ],
  },
  {
    x: -1616.55,
    z: 326.21,
    r: [
      ['', 1.486, 9],
      ['R. Jo\xE3o M\xF3sele', 6.192, 8],
    ],
  },
  {
    x: -1480.4,
    z: 306.05,
    r: [
      ['R. Jo\xE3o M\xF3sele', 5.868, 8],
      ['R. Get\xFAlio Vargas', 3.865, 8],
    ],
  },
];
let k_TE = [
  { x: -1707.25, z: 105.1, a: 6.281, w: 15 },
  { x: -1345.81, z: 39.16, a: 2.443, w: 15 },
  { x: -1695.75, z: 216.62, a: 0.014, w: 10 },
  { x: -1332.59, z: 170.25, a: 2.653, w: 10 },
  { x: -1350.33, z: -3.7, a: 3.547, w: 10 },
  { x: -1488.73, z: -145.48, a: 0.683, w: 9 },
  { x: -1353.3, z: -33.39, a: 3.863, w: 9 },
  { x: -1642.31, z: -129.52, a: 1.509, w: 9 },
  { x: -1608.52, z: 409.73, a: 4.617, w: 9 },
  { x: -1322.48, z: 380.61, a: 4.332, w: 9 },
];
let k_Nv = Math.PI;
let k_wr = Math.hypot;
let k_T1 = (t, e, n) => {
  let a = !1;
  for (let i = 0, r = t.length - 1; i < t.length; r = i++) {
    let o = t[i],
      s = t[r];
    o[1] > n != s[1] > n && e < ((s[0] - o[0]) * (n - o[1])) / (s[1] - o[1]) + o[0] && (a = !a);
  }
  return a;
};
let k_zs = (t, e) => k_T1(k_Vf, t, e);
let k_Xu = (t, e) => {
  let n = 1e9;
  for (let a = 0; a < k_Vf.length; a++) {
    let i = k_Vf[a],
      r = k_Vf[(a + 1) % k_Vf.length],
      o = r[0] - i[0],
      s = r[1] - i[1],
      c = Math.max(0, Math.min(1, ((t - i[0]) * o + (e - i[1]) * s) / (o * o + s * s)));
    n = Math.min(n, k_wr(t - i[0] - o * c, e - i[1] - s * c));
  }
  return n;
};
let k_Uv = t => ((t = t < 0 ? 0 : t > 1 ? 1 : t), t * t * (3 - 2 * t));
let k_SaC = (t, e) => {
  ((t = k_Fc[0] - t), (e = k_Fc[1] - e));
  let n = e > 28 ? 20 * k_Uv((e - 28) / 222) : e < -40 ? -12 * k_Uv((-40 - e) / 190) : 0;
  return n ? n * k_Uv((t + 280) / 220) : 0;
};
let k_Sa = (t, e) => (MR && MR.ativo ? MR.alt(t, e) : k_SaC(t, e) + morro(t, e));
let k_TL = (t, e = 6) => {
  let n = [];
  return (
    t.forEach((a, i) => {
      let r = t[(i + 1) % t.length],
        o = k_wr(r[0] - a[0], r[1] - a[1]),
        s = Math.max(1, Math.ceil(o / e));
      for (let c = 0; c < s; c++) n.push([a[0] + ((r[0] - a[0]) * c) / s, a[1] + ((r[1] - a[1]) * c) / s]);
    }),
    n
  );
};
let PREDIOS = [
  {
    x: -5.5,
    z: 14.9,
    l: 33,
    p: 16.6,
    a: 4,
    e: 'com',
    c: '#a3b9cd',
    c2: '#eef0ee',
    n: ['FADA MADRINHA', 'FARM\xC1CIA', 'FINANCEIRA'],
    pil: 1,
  },
  { x: -37, z: 15.4, l: 23, p: 17, a: 4, e: 'com', c: '#e9ece8', c2: '#1f6b45', n: ['SESI'] },
  { x: 2, z: 30.4, l: 27, p: 12, a: 1, e: 'com', c: '#1d1d1f', c2: '#1d1d1f', n: ['CAF\xC9'], hg: 4.3 },
  { x: -36, z: 31, l: 34, p: 30, e: 'estac' },
  { x: -76, z: 32, l: 42, p: 44, a: 1, e: 'galp', c: '#d9d6cc', c2: '#6a2c8a', n: ['ATACADO'], hg: 9 },
  { x: 34.5, z: 15, l: 20, p: 19, a: 5, e: 'com', c: '#f1efe9', c2: '#1f4f8c', n: ['HOTEL'], iso: 1 },
  { x: 21.6, z: -15, l: 15, p: 14, a: 1, e: 'com', c: '#e6d3b0', c2: '#7a3b1e', n: ['PADARIA SANTA TEREZINHA'], hg: 4 },
  { x: -48, z: -94.5, l: 58, p: 40, a: 4, e: 'com', c: '#f2f1ec', c2: '#e9ece8', n: ['HOSPITAL S\xC3O FRANCISCO'], iso: 1, hosp: 1 },
]
  .map(t => ({ ...t, x: k_Fc[0] - t.x, z: k_Fc[1] - t.z }))
  .concat([
    { x: -1572, z: 91, l: 26, p: 13, a: 4, e: 'com', c: '#eef0ea', c2: '#17703f', n: ['COP\xC9RDIA AGROPECU\xC1RIA'], iso: 1 },
    { x: -1572, z: 107.3, l: 18, p: 14, a: 3, e: 'com', c: '#dfe7e4', c2: '#0b5a5e', n: ['SICOOB CREDIAUC'], iso: 1 },
    { x: -1440, z: 197, l: 22, p: 12, a: 5, e: 'com', c: '#e9ece8', c2: '#1f4f8c', n: ['COOPERCARGA'], iso: 1 },
    { x: -1404.5, z: 137, l: 36, p: 25, a: 1, e: 'galp', c: '#f0eee6', c2: '#c65a1e', n: ['PASSARELA SUPERMERCADOS'], hg: 7.5 },
    { x: -1521.6, z: 163, l: 28, p: 22, a: 1, e: 'galp', c: '#efece2', c2: '#b5271c', n: ['CAIT\xC1 SUPERMERCADOS'], hg: 7 },
    { x: -1513.2, z: 172, l: 14, p: 16, a: 3, e: 'com', c: '#f1efe8', c2: '#c8281f', n: ['SADIA'], iso: 1 },
  ]);
let k_RL = [
  'FARM\xC1CIA',
  '\xD3TICA',
  'CAL\xC7ADOS',
  'MODA',
  'LANCHES',
  'PAPELARIA',
  'MERCADO',
  'ELETRO',
  'CAF\xC9',
  'FERRAGEM',
  'BAZAR',
  'RELOJOARIA',
  'LOT\xC9RICA',
  'M\xD3VEIS',
  'TECIDOS',
  'ARMARINHO',
  'BARBEARIA',
  'FLORICULTURA',
  'LIVRARIA',
  'SORVETERIA',
];
let k_wL = [
  '#e9e4d8',
  '#d8cdb8',
  '#cfd6d9',
  '#e6d9c4',
  '#c9c2b4',
  '#dfe3e0',
  '#b9c4c9',
  '#e3cfc0',
  '#d7d2a8',
  '#c7d3c2',
  '#f0ece4',
  '#b8b0a2',
  '#d9c9b8',
  '#c2ccd6',
];
let k_PL = ['#b5271c', '#1f4f8c', '#1f6b45', '#d9a520', '#2b2d30', '#7a2a5a', '#c65a1e', '#0f6d75', '#3b3f8c', '#8a1f2a'];
let k_CL = ['#e8d9b8', '#d9b7a0', '#c9d6c2', '#e6e2d6', '#d6c3a2', '#b9cbd6', '#e3c9c0', '#cfc6a6', '#d9d3c8'];
function criaCidade({ tex: t, CH: e, bloco: n, arv: a, P: i, N: r }) {
  let o = 20261228,
    s = () => {
      o = (o + 1831565813) | 0;
      let P = Math.imul(o ^ (o >>> 15), 1 | o);
      return ((P = (P + Math.imul(P ^ (P >>> 7), 61 | P)) ^ P), ((P ^ (P >>> 14)) >>> 0) / 4294967296);
    },
    c = P => P[(s() * P.length) | 0],
    l = e + 0.07,
    d = e + 0.012,
    u = (P, I) => {
      let w = t(256, 256, (k, q, K) => P(k, q, K, 0)),
        U = t(256, 256, (k, q, K) => P(k, q, K, 1));
      U.colorSpace = THREE.NoColorSpace;
      for (let k of [w, U]) ((k.wrapS = k.wrapT = THREE.RepeatWrapping), (k.anisotropy = k_Fa ? 2 : 8));
      let V = new THREE.MeshStandardMaterial({ map: w, roughnessMap: U, roughness: 1, vertexColors: !0, envMapIntensity: 1.3 });
      return sujaMaterial(V, { tex: 'reboco', tam: 2.3, k: 0.5, kn: 0.5, esc: 0.9, forca: 0.1, sujo: 0.35, alt: 1.6, chao: e });
    },
    f = (P, I, w, U, V, k) => {
      if (I) {
        ((P.fillStyle = '#1c1c1c'), P.fillRect(w, U, V, k));
        return;
      }
      let q = P.createLinearGradient(0, U, 0, U + k);
      (q.addColorStop(0, '#2b3841'),
        q.addColorStop(0.55, '#485a66'),
        q.addColorStop(1, '#667a87'),
        (P.fillStyle = q),
        P.fillRect(w, U, V, k));
    },
    m = (P, I, w, U) => {
      if (((P.fillStyle = I ? '#e2e2e2' : '#f3f1eb'), P.fillRect(0, 0, w, U), !I)) {
        ((P.fillStyle = '#0000000f'), P.fillRect(0, U - 5, w, 5));
        for (let V = 0; V < 260; V++)
          ((P.fillStyle = `rgba(${V % 2 ? '70,60,50' : '255,255,255'},.035)`),
            P.fillRect((V * 97) % w, (V * 53) % U, 3 + (V % 9), 2 + (V % 4)));
      }
    },
    h = (P, I, w, U, V, k, q = 5) => {
      ((P.strokeStyle = I ? '#9a9a9a' : '#dedbd3'), (P.lineWidth = q), P.strokeRect(w, U, V, k));
    },
    p = [
      u((P, I, w, U) => {
        if (
          (m(P, U, I, w),
          f(P, U, 54, 58, 148, 124),
          U || ((P.fillStyle = '#e9e2cf66'), P.fillRect(58, 62, 62, 116), (P.fillStyle = '#00000030'), P.fillRect(54, 58, 148, 9)),
          h(P, U, 54, 58, 148, 124),
          (P.fillStyle = U ? '#9a9a9a' : '#dedbd3'),
          P.fillRect(125, 58, 5, 124),
          (P.fillStyle = U ? '#b0b0b0' : '#c8c4b8'),
          P.fillRect(44, 184, 168, 9),
          !U)
        ) {
          let V = P.createLinearGradient(0, 193, 0, 226);
          (V.addColorStop(0, '#00000030'), V.addColorStop(1, '#00000000'), (P.fillStyle = V), P.fillRect(48, 193, 160, 33));
        }
      }),
      u((P, I, w, U) => {
        (m(P, U, I, w), f(P, U, 10, 64, 236, 118));
        for (let V of [10, 88, 166]) h(P, U, V, 64, 78, 118, 4);
        (U || ((P.fillStyle = '#00000030'), P.fillRect(10, 64, 236, 8), (P.fillStyle = '#00000018'), P.fillRect(0, 196, I, 6)),
          (P.fillStyle = U ? '#b0b0b0' : '#cfcbc0'),
          P.fillRect(4, 184, 248, 8));
      }),
      u((P, I, w, U) => {
        (m(P, U, I, w),
          f(P, U, 30, 44, 92, 196),
          h(P, U, 30, 44, 92, 196),
          f(P, U, 150, 70, 78, 104),
          h(P, U, 150, 70, 78, 104),
          (P.fillStyle = U ? '#8a8a8a' : '#b9b5aa'),
          P.fillRect(0, 236, I, 20),
          (P.strokeStyle = U ? '#707070' : '#3b4245'),
          (P.lineWidth = 3));
        for (let V = 0; V < 9; V++) (P.beginPath(), P.moveTo(14 + V * 14, 168), P.lineTo(14 + V * 14, 238), P.stroke());
        ((P.lineWidth = 5), P.beginPath(), P.moveTo(8, 168), P.lineTo(134, 168), P.stroke());
      }),
    ],
    A = u((P, I, w, U) => {
      ((P.fillStyle = U ? '#cfcfcf' : '#ffffff'),
        P.fillRect(0, 0, I, w),
        f(P, U, 0, 66, I, 170),
        U ||
          ((P.fillStyle = '#00000040'),
          P.fillRect(0, 60, I, 7),
          (P.fillStyle = '#ffffff14'),
          P.fillRect(14, 84, 40, 130),
          P.fillRect(150, 84, 26, 130)),
        (P.fillStyle = U ? '#8e8e8e' : '#9c9c98'));
      for (let V of [0, 124, 250]) P.fillRect(V, 66, 6, 170);
      (P.fillRect(0, 66, I, 5), P.fillRect(0, 104, I, 4), (P.fillStyle = U ? '#a0a0a0' : '#6f6f6c'), P.fillRect(0, 236, I, 20));
    }),
    g = u((P, I, w, U) => {
      (f(P, U, 0, 0, I, w), U || ((P.fillStyle = '#16242c88'), P.fillRect(0, 178, I, 78)), (P.fillStyle = U ? '#606060' : '#2a3238'));
      for (let V of [0, 126, 252]) P.fillRect(V, 0, 4, w);
      (P.fillRect(0, 0, I, 4), P.fillRect(0, 176, I, 4));
    }),
    b = u((P, I, w, U) => {
      for (let V = 0; V < I; V++) {
        let k = 0.5 + 0.5 * Math.cos((V / I) * 24 * k_Nv),
          q = U ? (150 + k * 40) | 0 : (196 + k * 52) | 0;
        ((P.fillStyle = `rgb(${q},${q},${q})`), P.fillRect(V, 0, 1, w));
      }
      U || ((P.fillStyle = '#00000012'), P.fillRect(0, 0, I, 3));
    }),
    x = sujaMaterial(new THREE.MeshStandardMaterial({ vertexColors: !0, roughness: 0.9 }), {
      tex: 'reboco',
      tam: 2.1,
      k: 0.7,
      kn: 0.8,
      esc: 0.9,
      forca: 0.12,
      sujo: 0.4,
      alt: 1.5,
      chao: e,
    }),
    M = new THREE.MeshStandardMaterial({
      map: k_v0('telha.webp', 1),
      normalMap: k_v0('telha_n.webp'),
      roughness: 0.86,
      side: THREE.DoubleSide,
      vertexColors: !0,
    }),
    y = t(256, 256, (P, I, w) => {
      ((P.fillStyle = '#a6a296'), P.fillRect(0, 0, I, w));
      for (let U = 0; U < 4; U++)
        for (let V = 0; V < 4; V++)
          ((P.fillStyle = `rgba(${(U + V) % 2 ? '255,250,240' : '60,52,44'},${0.03 + ((U * 5 + V * 3) % 4) * 0.012})`),
            P.fillRect(U * 64, V * 64, 64, 64));
      ((P.strokeStyle = '#5c574d55'), (P.lineWidth = 2));
      for (let U = 0; U <= 4; U++)
        (P.beginPath(), P.moveTo(U * 64, 0), P.lineTo(U * 64, w), P.moveTo(0, U * 64), P.lineTo(I, U * 64), P.stroke());
    });
  ((y.wrapS = y.wrapT = THREE.RepeatWrapping), y.repeat.set(1 / 2.4, 1 / 2.4));
  let v = sujaMaterial(new THREE.MeshStandardMaterial({ map: y, roughness: 0.93 }), {
      tex: 'concreto',
      tam: 3.2,
      plano: 1,
      k: 0.8,
      kn: 1,
      forca: 0.05,
      sujo: 0,
      rug: 0.2,
    }),
    T = sujaMaterial(new THREE.MeshStandardMaterial({ color: '#4c4d4d', roughness: 0.84 }), {
      tex: 'asfalto',
      tam: 1.3,
      plano: 1,
      k: 1,
      kn: 1.3,
      forca: 0.05,
      sujo: 0,
      rug: 0.1,
    }),
    S = new THREE.MeshStandardMaterial({
      vertexColors: !0,
      roughness: 0.88,
      polygonOffset: !0,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -3,
    }),
    E = new THREE.Color();
  function R() {
    let P = [],
      I = [],
      w = [],
      U = [],
      V = {
        get vazio() {
          return !P.length;
        },
        tri(k, q, K, Y, fe = [0, 0], J = [1, 0], de = [0, 1]) {
          let Te = [q[0] - k[0], q[1] - k[1], q[2] - k[2]],
            ze = [K[0] - k[0], K[1] - k[1], K[2] - k[2]],
            rt = [Te[1] * ze[2] - Te[2] * ze[1], Te[2] * ze[0] - Te[0] * ze[2], Te[0] * ze[1] - Te[1] * ze[0]],
            Ee = k_wr(...rt) || 1;
          E.set(Y);
          for (let [pe, Ue] of [
            [k, fe],
            [q, J],
            [K, de],
          ])
            (P.push(...pe), I.push(rt[0] / Ee, rt[1] / Ee, rt[2] / Ee), w.push(...Ue), U.push(E.r, E.g, E.b));
        },
        quad(k, q, K, Y, fe, J, de, Te, ze) {
          (V.tri(k, q, K, ze, [fe, de], [J, de], [J, Te]), V.tri(k, K, Y, ze, [fe, de], [J, Te], [fe, Te]));
        },
        chao(k, q, K, Y, fe, J = 1) {
          let de = [q[0] - k[0], q[2] - k[2]],
            Te = [Y[0] - k[0], Y[2] - k[2]];
          de[1] * Te[0] - de[0] * Te[1] < 0
            ? V.quad(k, Y, K, q, 0, k_wr(...Te) * J, 0, k_wr(...de) * J, fe)
            : V.quad(k, q, K, Y, 0, k_wr(...de) * J, 0, k_wr(...Te) * J, fe);
        },
        parede2(k, q, K, Y, fe, J, de, Te) {
          if (-(q[1] - k[1]) * K[0] + (q[0] - k[0]) * K[1] < 0) {
            let ze = k;
            ((k = q), (q = ze), (ze = Y), (Y = J), (J = ze), (ze = fe), (fe = de), (de = ze));
          }
          V.quad([k[0], Y, k[1]], [q[0], J, q[1]], [q[0], de, q[1]], [k[0], fe, k[1]], 0, 1, 0, 1, Te);
        },
        parede(k, q, K, Y, fe, J, de, Te) {
          if (-(q[1] - k[1]) * K[0] + (q[0] - k[0]) * K[1] < 0) {
            let ze = k;
            ((k = q), (q = ze));
          }
          V.quad([k[0], Y, k[1]], [q[0], Y, q[1]], [q[0], fe, q[1]], [k[0], fe, k[1]], 0, J, 0, de, Te);
        },
        fim(k, q = !0) {
          if (!P.length) return null;
          let K = new THREE.BufferGeometry();
          (K.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)),
            K.setAttribute('normal', new THREE.Float32BufferAttribute(I, 3)),
            K.setAttribute('uv', new THREE.Float32BufferAttribute(w, 2)),
            K.setAttribute('color', new THREE.Float32BufferAttribute(U, 3)));
          let Y = new THREE.Mesh(K, k);
          return ((Y.castShadow = q), (Y.receiveShadow = !0), Y);
        },
      };
    return V;
  }
  let j = {},
    C = (P, I, w, U = 512, V = 96) =>
      j[P + I + w + U] ||
      (j[P + I + w + U] = new THREE.MeshStandardMaterial({
        roughness: 0.55,
        map: t(U, V, (k, q, K) => {
          ((k.fillStyle = I),
            k.fillRect(0, 0, q, K),
            (k.fillStyle = w),
            (k.textAlign = 'center'),
            (k.textBaseline = 'middle'),
            (k.font = `800 ${(K * 0.6) | 0}px "Avenir Next","Arial Narrow",Arial`),
            k.fillText(P, q / 2, K / 2 + 2, q * 0.92));
        }),
      })),
    N = (P, I, w, U, V, k, q, K, Y, fe, J) => {
      let de = new THREE.Mesh(new THREE.PlaneGeometry(V, k), C(I, w, U, 512, Math.max(48, Math.round((512 * k) / V))));
      (de.position.set(q, K, Y), (de.rotation.y = Math.atan2(fe, J)), P.add(de));
    },
    O,
    ne = () => (O = { f0: R(), f1: R(), f2: R(), lj: R(), vd: R(), gp: R(), li: R(), te: R(), b: criaMalha(), G: new THREE.Group() });
  function Q(P) {
    let { F: I, u: w, v: U, w: V, d: k, a: q, e: K } = P,
      Y = 3,
      fe = P.hg || (K == 'casa' ? 3 : 3.8),
      J = l + k_Sa(I[0], I[1]),
      de = J + fe,
      Te = de + (q - 1) * Y,
      ze = [
        [I[0] - (w[0] * V) / 2, I[1] - (w[1] * V) / 2],
        [I[0] + (w[0] * V) / 2, I[1] + (w[1] * V) / 2],
        [I[0] + (w[0] * V) / 2 + U[0] * k, I[1] + (w[1] * V) / 2 + U[1] * k],
        [I[0] - (w[0] * V) / 2 + U[0] * k, I[1] - (w[1] * V) / 2 + U[1] * k],
      ],
      rt = Math.atan2(-w[1], w[0]),
      Ee = I[0] + (U[0] * k) / 2,
      pe = I[1] + (U[1] * k) / 2,
      Ue = (et, ue) => [et[0], ue, et[1]],
      He = [
        [ze[0], ze[1], [-U[0], -U[1]], V, 1],
        [ze[1], ze[2], w, k, 0],
        [ze[2], ze[3], U, V, 2],
        [ze[3], ze[0], [-w[0], -w[1]], k, 0],
      ],
      Ve = P.c,
      Ne = P.c2 || Ve;
    {
      let et = 1e9;
      for (let te of ze) et = Math.min(et, k_Sa(te[0], te[1]));
      let ue = J - l - et + 0.6;
      for (let [te, Oe, Ye] of He) O.li.parede(te, Oe, Ye, J - ue, J, 1, 1, '#8d877a');
    }
    if (K == 'galp') {
      for (let [ue, te, Oe, Ye] of He) O.gp.parede(ue, te, Oe, J, J + fe, Math.max(1, Math.round(Ye / 5)), 1, Ve);
      let et = 1.6;
      (O.gp.chao(
        Ue(ze[0], J + fe),
        Ue(ze[1], J + fe),
        [Ee + (w[0] * V) / 2, J + fe + et, pe + (w[1] * V) / 2],
        [Ee - (w[0] * V) / 2, J + fe + et, pe - (w[1] * V) / 2],
        '#c2c4c0',
        0.2,
      ),
        O.gp.chao(
          Ue(ze[3], J + fe),
          Ue(ze[2], J + fe),
          [Ee + (w[0] * V) / 2, J + fe + et, pe + (w[1] * V) / 2],
          [Ee - (w[0] * V) / 2, J + fe + et, pe - (w[1] * V) / 2],
          '#c2c4c0',
          0.2,
        ));
      for (let ue of [-1, 1])
        O.li.tri(
          Ue(ue < 0 ? ze[0] : ze[1], J + fe),
          Ue(ue < 0 ? ze[3] : ze[2], J + fe),
          [Ee + (ue * w[0] * V) / 2, J + fe + et, pe + (ue * w[1] * V) / 2],
          Ve,
        );
      (O.b.cx(V * 0.5, 3.6, 0.12, '#3b4245', I[0] - U[0] * 0.03, J + 1.8, I[1] - U[1] * 0.03, 0, rt, 0),
        O.b.cx(V, 1.6, 0.1, Ne, I[0] - U[0] * 0.06, J + fe - 1, I[1] - U[1] * 0.06, 0, rt, 0));
    } else if (K == 'casa') {
      let et = O.f0;
      for (let [D, Se, ie, ce, W] of He) {
        for (let z = 0; z < q; z++)
          (W || z || ce > 7 ? et : O.li).parede(D, Se, ie, J + z * 3, J + z * 3 + 3, Math.max(1, Math.round(ce / 3.4)), 1, Ve);
        O.li.parede(D, Se, ie, J, J + 0.5, 1, 1, '#8d877a');
      }
      let ue = Math.min(2.2, k * 0.2),
        te = 0.45,
        Oe = Te,
        Ye = [-U[0] * te, -U[1] * te],
        H = [w[0] * (V / 2 + te), w[1] * (V / 2 + te)],
        B = [I[0] - H[0] + Ye[0], Oe - 0.12, I[1] - H[1] + Ye[1]],
        xe = [I[0] + H[0] + Ye[0], Oe - 0.12, I[1] + H[1] + Ye[1]],
        Re = [I[0] - H[0] + U[0] * (k + te), Oe - 0.12, I[1] - H[1] + U[1] * (k + te)],
        ge = [I[0] + H[0] + U[0] * (k + te), Oe - 0.12, I[1] + H[1] + U[1] * (k + te)],
        Pe = [Ee - H[0], Oe + ue, pe - H[1]],
        _e = [Ee + H[0], Oe + ue, pe + H[1]];
      (O.te.chao(B, xe, _e, Pe, '#ffffff', 1 / 1.6), O.te.chao(Re, ge, _e, Pe, '#ffffff', 1 / 1.6));
      for (let D of [-1, 1])
        O.li.tri(
          Ue(D < 0 ? ze[0] : ze[1], Oe),
          Ue(D < 0 ? ze[3] : ze[2], Oe),
          [Ee + (D * w[0] * V) / 2, Oe + ue - 0.05, pe + (D * w[1] * V) / 2],
          Ve,
        );
      O.b.cx(
        1,
        2.1,
        0.08,
        Ne,
        I[0] + w[0] * (V * 0.5 - 1.3) - U[0] * 0.03,
        J + 1.05,
        I[1] + w[1] * (V * 0.5 - 1.3) - U[1] * 0.03,
        0,
        rt,
        0,
      );
    } else {
      let et = K == 'vid' ? O.vd : [O.f0, O.f1, O.f2][P.jan ?? 0],
        ue = P.iso || K == 'torre' || K == 'vid';
      for (let te of He) {
        !te[4] &&
          P.Pq &&
          !k_T1(P.Pq, (te[0][0] + te[1][0]) / 2 + te[2][0] * 3.8, (te[0][1] + te[1][1]) / 2 + te[2][1] * 3.8) &&
          (te[4] = 1);
        let [Oe, Ye, H, B, xe] = te,
          Re = Math.max(1, Math.round(B / 4));
        if (xe == 1) {
          if ((O.lj.parede(Oe, Ye, H, J, de, Re, 1, P.c2 == '#1d1d1f' ? '#55585c' : '#ffffff'), K != 'vid')) {
            let ge = Math.atan2(-(Ye[1] - Oe[1]), Ye[0] - Oe[0]);
            O.b.cx(B + 0.12, 0.86, 0.1, Ne, (Oe[0] + Ye[0]) / 2 + H[0] * 0.02, de - 0.45, (Oe[1] + Ye[1]) / 2 + H[1] * 0.02, 0, ge, 0);
          }
        } else
          K == 'vid' && ue
            ? O.vd.parede(Oe, Ye, H, J, de, Math.max(1, Math.round(B / 3)), fe / 3, '#c8d4da')
            : O.li.parede(Oe, Ye, H, J, de, 1, 1, P.hosp ? Ve : '#b9b4a8');
        (q > 1 &&
          (xe || ue
            ? et.parede(Oe, Ye, H, de, Te, Math.max(1, Math.round(B / (K == 'vid' ? 3 : 3.2))), q - 1, K == 'vid' ? '#d0dce2' : Ve)
            : O.li.parede(Oe, Ye, H, de, Te, 1, 1, Ve)),
          O.li.parede(Oe, Ye, H, Te, Te + 0.6, 1, 1, P.pil ? '#d8d4c8' : Ve));
      }
      if (
        (O.li.chao(Ue(ze[0], Te + 0.05), Ue(ze[1], Te + 0.05), Ue(ze[2], Te + 0.05), Ue(ze[3], Te + 0.05), '#7f817d'),
        K != 'vid' &&
          !P.hosp &&
          O.b.cx(V - 0.1, 0.16, 1.35, P.pil ? '#d8d4c8' : '#cfcbc0', I[0] - U[0] * 0.66, de - 0.02, I[1] - U[1] * 0.66, 0, rt, 0),
        P.pil)
      )
        for (let te = 0; te <= Math.round(V / 5.5); te++) {
          let Oe = -V / 2 + (te * V) / Math.round(V / 5.5);
          O.b.cx(
            0.42,
            Te - J + 0.6,
            0.34,
            '#d8d4c8',
            I[0] + w[0] * Oe - U[0] * 0.1,
            J + (Te - J + 0.6) / 2,
            I[1] + w[1] * Oe - U[1] * 0.1,
            0,
            rt,
            0,
          );
        }
      if (P.hosp) {
        O.b.cx(9, 0.5, 5, '#e9ece8', I[0] - U[0] * 2.4, J + 3.6, I[1] - U[1] * 2.4, 0, rt, 0);
        for (let te of [-1, 1])
          O.b.cil(0.16, 0.16, 3.6, '#c9cdc9', I[0] + w[0] * te * 4 - U[0] * 4.4, J + 1.8, I[1] + w[1] * te * 4 - U[1] * 4.4);
        (O.b.cx(
          1.5,
          0.5,
          0.14,
          '#c0392b',
          I[0] + w[0] * (V * 0.32) - U[0] * 0.1,
          Te - 1.4,
          I[1] + w[1] * (V * 0.32) - U[1] * 0.1,
          0,
          rt,
          0,
        ),
          O.b.cx(
            0.5,
            1.5,
            0.14,
            '#c0392b',
            I[0] + w[0] * (V * 0.32) - U[0] * 0.1,
            Te - 1.4,
            I[1] + w[1] * (V * 0.32) - U[1] * 0.1,
            0,
            rt,
            0,
          ));
      }
      (q >= 6
        ? (O.b.cx(4.5, 3, 3.6, X(Ve, 0.9), Ee, Te + 1.5, pe, 0, rt, 0),
          O.b.cil(0.03, 0.03, 4, '#5b6468', Ee + 1, Te + 5, pe + 1, 0, 0, 0, 5))
        : s() < 0.6 &&
          O.b.cil(
            0.85,
            0.95,
            1.25,
            '#3f6fa8',
            Ee + w[0] * (s() - 0.5) * V * 0.5,
            Te + 1.05,
            pe + w[1] * (s() - 0.5) * V * 0.5,
            0,
            0,
            0,
            12,
          ),
        s() < 0.4 && O.b.cx(0.9, 0.7, 0.5, '#b9bcba', Ee - w[0] * V * 0.3, Te + 0.4, pe - w[1] * V * 0.3, 0, rt, 0));
    }
    let Qe = P.n || [];
    Qe.forEach((et, ue) => {
      let te = Qe.length,
        Oe = (ue + 0.5) / te - 0.5,
        Ye = Math.min((V / te) * 0.86, Math.max(2.2, et.length * 0.42)),
        H = P.hosp ? 0.9 : K == 'galp' ? 1.2 : 0.62,
        B = P.hosp ? Te - 1.4 : K == 'galp' ? J + fe - 1 : de - 0.5;
      N(
        O.G,
        et,
        P.hosp ? '#f2f1ec' : Ne,
        P.hosp ? '#14323a' : re(Ne) > 0.6 ? '#1b1b1b' : '#ffffff',
        P.hosp ? Math.min(V * 0.5, et.length * 0.62) : Ye,
        H,
        I[0] + w[0] * Oe * V - U[0] * (K == 'galp' ? 0.13 : 0.09),
        B,
        I[1] + w[1] * Oe * V - U[1] * (K == 'galp' ? 0.13 : 0.09),
        -U[0],
        -U[1],
      );
    });
  }
  let X = (P, I) => '#' + new THREE.Color(P).multiplyScalar(I).getHexString(),
    re = P => {
      let I = new THREE.Color(P);
      return I.r * 0.3 + I.g * 0.59 + I.b * 0.11;
    },
    Ae = 2.6,
    Me = [],
    oe = [],
    ve = (P, I, w, U) => {
      let V = (P - w.F[0]) * w.u[0] + (I - w.F[1]) * w.u[1],
        k = (P - w.F[0]) * w.v[0] + (I - w.F[1]) * w.v[1];
      return Math.abs(V) < w.w / 2 - U && k > U && k < w.d - U;
    },
    G = (P, I, w) => {
      let U = Math.max(2, Math.ceil(w.w / 2)),
        V = Math.max(2, Math.ceil(w.d / 2));
      for (let k = 0; k <= U; k++)
        for (let q = 0; q <= V; q++) {
          let K = -w.w / 2 + (k * w.w) / U,
            Y = (q * w.d) / V,
            fe = w.F[0] + w.u[0] * K + w.v[0] * Y,
            J = w.F[1] + w.u[1] * K + w.v[1] * Y;
          if (!k_T1(P.p, fe, J)) return !1;
          for (let de of I) if (ve(fe, J, de, 0.05)) return !1;
        }
      for (let k of I)
        for (let [q, K] of [
          [-0.5, 0],
          [0.5, 0],
          [0.5, 1],
          [-0.5, 1],
          [0, 0.5],
        ])
          if (ve(k.F[0] + k.u[0] * q * k.w + k.v[0] * K * k.d, k.F[1] + k.u[1] * q * k.w + k.v[1] * K * k.d, w, 0.1)) return !1;
      return !0;
    },
    $ = QUADRAS.map(() => []);
  for (let P of PREDIOS) {
    let I = null;
    if (
      (QUADRAS.forEach((k, q) =>
        k.p.forEach((K, Y) => {
          if (!k.f[Y]) return;
          let fe = k.p[(Y + 1) % k.p.length],
            J = fe[0] - K[0],
            de = fe[1] - K[1],
            Te = k_wr(J, de),
            ze = Math.max(0, Math.min(1, ((P.x - K[0]) * J + (P.z - K[1]) * de) / (Te * Te))),
            rt = k_wr(P.x - K[0] - J * ze, P.z - K[1] - de * ze);
          (!I || rt < I.dd) && (I = { dd: rt, qi: q, a: K, u: [J / Te, de / Te], t: ze * Te, L: Te });
        }),
      ),
      !I)
    )
      continue;
    let w = I.u,
      U = [-w[1], w[0]],
      V = Math.max(Math.min(I.t, I.L - P.l / 2 - 0.4), Math.min(P.l / 2 + 0.4, I.L / 2));
    $[I.qi].push({
      ...P,
      Pq: QUADRAS[I.qi].p,
      F: [I.a[0] + w[0] * V + U[0] * Ae, I.a[1] + w[1] * V + U[1] * Ae],
      u: w,
      v: U,
      w: P.l,
      d: P.p,
      a: P.a || 1,
      fixo: 1,
    });
  }
  // terreno da Sadia: o prefeito nao constroi em cima
  $[7].push(
    { F: [-1472, 151.2], u: [0, -1], v: [1, 0], w: 54.5, d: 37, oco: 1 },
    { F: [-1491, 172.6], u: [0, -1], v: [1, 0], w: 17, d: 18.5, oco: 1 },
  );
  QUADRAS.forEach((P, I) => {
    ne();
    let w = O.G,
      U = P.p,
      V = $[I].slice();
    {
      let K = k_TL(U),
        Y = new THREE.Shape(K.map(Te => new THREE.Vector2(Te[0], -Te[1]))),
        fe = new THREE.ShapeGeometry(Y);
      fe.rotateX(-k_Nv / 2);
      let J = fe.attributes.position;
      for (let Te = 0; Te < J.count; Te++) J.setY(Te, l + k_Sa(J.getX(Te), J.getZ(Te)));
      fe.computeVertexNormals();
      let de = new THREE.Mesh(fe, v);
      ((de.receiveShadow = !0),
        w.add(de),
        K.forEach((Te, ze) => {
          let rt = K[(ze + 1) % K.length],
            Ee = k_wr(rt[0] - Te[0], rt[1] - Te[1]) || 1,
            pe = k_Sa(Te[0], Te[1]),
            Ue = k_Sa(rt[0], rt[1]);
          O.li.parede2(Te, rt, [(rt[1] - Te[1]) / Ee, -(rt[0] - Te[0]) / Ee], e - 0.04 + pe, l + pe, e - 0.04 + Ue, l + Ue, '#bdb8aa');
        }));
    }
    for (let K of V) K.oco || (K.e == 'estac' ? me(K) : Q(K));
    U.forEach((K, Y) => {
      if (!P.f[Y]) return;
      let fe = U[(Y + 1) % U.length],
        J = k_wr(fe[0] - K[0], fe[1] - K[1]);
      if (J < 9) return;
      let de = [(fe[0] - K[0]) / J, (fe[1] - K[1]) / J],
        Te = [-de[1], de[0]],
        ze = Ae + 0.5,
        rt = 0;
      for (; ze < J - Ae - 5.5;) {
        let Ee = (K[0] + fe[0]) / 2,
          pe = (K[1] + fe[1]) / 2,
          Ue = k_wr(k_Fc[0] - Ee - 17, k_Fc[1] - pe - 20) < 175 && k_Fc[1] - pe > -88,
          He = s(),
          Ve = Ue
            ? He < 0.1
              ? 'torre'
              : He < 0.16
                ? 'estac'
                : He < 0.2
                  ? 'galp'
                  : 'com'
            : He < 0.5
              ? 'casa'
              : He < 0.58
                ? 'torre'
                : He < 0.66
                  ? 'estac'
                  : 'com',
          Ne =
            Ve == 'casa'
              ? 7 + s() * 4
              : Ve == 'torre'
                ? 13 + s() * 6
                : Ve == 'galp'
                  ? 16 + s() * 10
                  : Ve == 'estac'
                    ? 12 + s() * 10
                    : 6.5 + s() * 10;
        if (
          (Math.abs(k_Sa(fe[0], fe[1]) - k_Sa(K[0], K[1])) / J > 0.045 &&
            ((Ve == 'galp' || Ve == 'estac') && (Ve = 'com'), (Ne = Math.min(Ne, Ve == 'torre' ? 13 : 9.5))),
          (Ne = Math.min(Ne, J - Ae - 0.5 - ze)),
          J - Ae - 0.5 - ze - Ne < 6.5 && (Ne = J - Ae - 0.5 - ze),
          Ne < 5.5)
        )
          break;
        (Ve == 'torre' && Ne < 12 && (Ve = 'com'), Ve == 'galp' && Ne < 14 && (Ve = 'com'));
        let Qe =
            Ve == 'casa'
              ? 8 + s() * 3
              : Ve == 'torre'
                ? 15 + s() * 5
                : Ve == 'galp'
                  ? 20 + s() * 9
                  : Ve == 'estac'
                    ? 14 + s() * 8
                    : 10 + s() * 8,
          et = null,
          ue = Ve == 'casa' ? Ae + 1.5 + s() * 2 : Ve == 'torre' && s() < 0.5 ? Ae + 2 : Ae;
        for (let H = 0; H < 4 && !et; H++) {
          let B = { F: [K[0] + de[0] * (ze + Ne / 2) + Te[0] * ue, K[1] + de[1] * (ze + Ne / 2) + Te[1] * ue], u: de, v: Te, w: Ne, d: Qe };
          if ((G(P, V, B) ? (et = B) : (Qe *= 0.72), Qe < 5)) break;
        }
        if (!et) {
          if (((ze += 2), ++rt > 40)) break;
          continue;
        }
        let te,
          Oe =
            Ve == 'casa'
              ? s() < 0.6
                ? 1
                : 2
              : Ve == 'torre'
                ? 7 + ((s() * 7) | 0)
                : Ve == 'galp'
                  ? 1
                  : ((te = s()), te < 0.22 ? 1 : te < 0.5 ? 2 : te < 0.78 ? 3 : 4),
          Ye = Ve == 'torre' && s() < 0.25;
        (Object.assign(et, {
          Pq: U,
          e: Ye ? 'vid' : Ve,
          a: Oe,
          c: Ve == 'casa' ? c(k_CL) : Ve == 'galp' ? c(['#d9d6cc', '#c9cdc9', '#b9c0c4']) : c(k_wL),
          c2: Ve == 'casa' ? c(['#5c3a24', '#23606a', '#7d2a2a', '#3f5a3c']) : c(k_PL),
          jan: Ve == 'torre' ? 2 : s() < 0.4 ? 1 : 0,
          hg: Ve == 'galp' ? 6.5 + s() * 2.5 : 0,
          n: Ve == 'com' && s() < 0.75 && k_wr(k_Fc[0] - Ee - 17, k_Fc[1] - pe) < 230 ? [c(k_RL)] : [],
        }),
          V.push(et),
          Ve == 'estac' ? me(et) : Q(et),
          (ze += Ne + (s() < 0.2 ? s() * 1.5 : 0)));
      }
    });
    {
      let K = U.map(Ee => Ee[0]),
        Y = U.map(Ee => Ee[1]),
        fe = Math.min(...K),
        J = Math.max(...K),
        de = Math.min(...Y),
        Te = Math.max(...Y),
        ze = Math.min(k_Fa ? 5 : 9, (P.a / 1400) | 0),
        rt = 0;
      for (; ze > 0 && rt++ < 160;) {
        let Ee = fe + s() * (J - fe),
          pe = de + s() * (Te - de);
        if (!k_T1(U, Ee, pe) || V.some(He => ve(Ee, pe, He, -2.5))) continue;
        let Ue = 1e9;
        (U.forEach((He, Ve) => {
          let Ne = U[(Ve + 1) % U.length],
            Qe = Ne[0] - He[0],
            et = Ne[1] - He[1],
            ue = Math.max(0, Math.min(1, ((Ee - He[0]) * Qe + (pe - He[1]) * et) / (Qe * Qe + et * et)));
          Ue = Math.min(Ue, k_wr(Ee - He[0] - Qe * ue, pe - He[1] - et * ue));
        }),
          !(Ue < 5) && (a.push([Ee, pe, 0.7 + s() * 0.55, k_Sa(Ee, pe)]), ze--));
      }
    }
    for (let [K, Y] of [
      ['f0', p[0]],
      ['f1', p[1]],
      ['f2', p[2]],
      ['lj', A],
      ['vd', g],
      ['gp', b],
      ['li', x],
      ['te', M],
    ]) {
      let fe = O[K].fim(Y);
      fe && w.add(fe);
    }
    if (!O.b.vazio) {
      let K = O.b.fim();
      (K.material.dispose(), (K.material = x), w.add(K));
    }
    n(w);
    let k = U.map(K => K[0]),
      q = U.map(K => K[1]);
    Me.push({ p: U, b: [Math.min(...k), Math.max(...k), Math.min(...q), Math.max(...q)] });
  });
  function me(P) {
    let { F: I, u: w, v: U, w: V, d: k } = P,
      q = [
        [I[0] - (w[0] * V) / 2, I[1] - (w[1] * V) / 2],
        [I[0] + (w[0] * V) / 2, I[1] + (w[1] * V) / 2],
        [I[0] + (w[0] * V) / 2 + U[0] * k, I[1] + (w[1] * V) / 2 + U[1] * k],
        [I[0] - (w[0] * V) / 2 + U[0] * k, I[1] - (w[1] * V) / 2 + U[1] * k],
      ],
      K = k_Sa(I[0] + (U[0] * k) / 2, I[1] + (U[1] * k) / 2);
    O.li.chao(...q.map(fe => [fe[0], l + 0.014 + k_Sa(fe[0], fe[1]), fe[1]]), '#55565a');
    let Y = Math.atan2(-w[1], w[0]);
    for (let fe = 1; fe < V / 2.6; fe++)
      for (let J of [0.22, 0.78])
        O.b.cx(
          0.1,
          0.012,
          4.4,
          '#d8d4c8',
          I[0] + w[0] * (-V / 2 + fe * 2.6) + U[0] * k * J,
          l + 0.03 + k_Sa(I[0] + w[0] * (-V / 2 + fe * 2.6) + U[0] * k * J, I[1] + w[1] * (-V / 2 + fe * 2.6) + U[1] * k * J),
          I[1] + w[1] * (-V / 2 + fe * 2.6) + U[1] * k * J,
          0,
          Y,
          0,
        );
    for (let fe of [q[2], q[3]]) O.b.cil(0.06, 0.08, 5.5, '#8b9397', fe[0] - U[0] * 1, l + 2.75 + K, fe[1] - U[1] * 1, 0, 0, 0, 6);
  }
  let Z = new THREE.Group();
  {
    let w = [],
      U = [],
      [V, k, q, K] = k_Vf;
    for (let J = 0; J <= 112; J++)
      for (let de = 0; de <= 26; de++) {
        let Te = de / 26,
          ze = J / 112,
          rt = (V[0] * (1 - Te) + k[0] * Te) * (1 - ze) + (K[0] * (1 - Te) + q[0] * Te) * ze,
          Ee = (V[1] * (1 - Te) + k[1] * Te) * (1 - ze) + (K[1] * (1 - Te) + q[1] * Te) * ze;
        w.push(rt, e - 0.012 + k_Sa(rt, Ee), Ee);
      }
    for (let J = 0; J < 112; J++)
      for (let de = 0; de < 26; de++) {
        let Te = J * 27 + de,
          ze = Te + 1,
          rt = Te + 26 + 1,
          Ee = rt + 1;
        U.push(Te, rt, ze, ze, rt, Ee);
      }
    let Y = new THREE.BufferGeometry();
    if (
      (Y.setAttribute('position', new THREE.Float32BufferAttribute(w, 3)),
      Y.setIndex(U),
      Y.computeVertexNormals(),
      Y.attributes.normal.getY(0) < 0)
    ) {
      for (let J = 0; J < U.length; J += 3) {
        let de = U[J];
        ((U[J] = U[J + 1]), (U[J + 1] = de));
      }
      (Y.setIndex(U), Y.computeVertexNormals());
    }
    let fe = new THREE.Mesh(Y, T);
    ((fe.receiveShadow = !0), (fe.frustumCulled = !1), Z.add(fe));
  }
  {
    let P = R(),
      I = '#d9b23a',
      w = '#d8d4c8',
      U = (Y, fe, J) => CRUZAMENTOS.some(de => k_wr(Y - de.x, fe - de.z) < J),
      V = (Y, fe) => QUADRAS.some(J => k_T1(J.p, Y, fe)),
      k = (Y, fe, J, de, Te, ze, rt) => {
        let Ee = (-de * ze) / 2,
          pe = (J * ze) / 2,
          Ue = (J * Te) / 2,
          He = (de * Te) / 2,
          Ve = (Ne, Qe) => [Ne, d + k_Sa(Ne, Qe), Qe];
        P.chao(
          Ve(Y - Ue - Ee, fe - He - pe),
          Ve(Y + Ue - Ee, fe + He - pe),
          Ve(Y + Ue + Ee, fe + He + pe),
          Ve(Y - Ue + Ee, fe - He + pe),
          rt,
        );
      },
      q = (Y, fe, J) => {
        let de = 0;
        for (let Te = 0; Te < Y.length - 1; Te++) {
          let ze = Y[Te],
            rt = Y[Te + 1],
            Ee = k_wr(rt[0] - ze[0], rt[1] - ze[1]),
            pe = (rt[0] - ze[0]) / Ee,
            Ue = (rt[1] - ze[1]) / Ee;
          for (let He = (6 - (de % 6)) % 6; He < Ee; He += 6) J(ze[0] + pe * He, ze[1] + Ue * He, pe, Ue);
          de += Ee;
        }
      };
    for (let Y of RUAS)
      q(Y.p, Y.w, (fe, J, de, Te) => {
        if (!(!k_zs(fe, J) || U(fe, J, Y.w / 2 + 9) || V(fe, J)))
          if (Y.w > 12) {
            for (let ze of [-0.12, 0.12]) k(fe - Te * ze, J + de * ze, de, Te, 6.02, 0.11, I);
            for (let ze of [-3.6, 3.6]) k(fe - Te * ze, J + de * ze, de, Te, 2.2, 0.11, w);
          } else k(fe, J, de, Te, 2.2, 0.12, I);
      });
    {
      let Y = [];
      for (let fe = 0; fe <= r; fe++) {
        let J = i[fe % r];
        k_zs(J.x, J.z) && k_Xu(J.x, J.z) > 2
          ? Y.push([J.x, J.z])
          : Y.length &&
            (q(Y, 8, (de, Te, ze, rt) => {
              U(de, Te, 12) || k(de, Te, ze, rt, 2.2, 0.12, I);
            }),
            (Y.length = 0));
      }
      Y.length &&
        q(Y, 8, (fe, J, de, Te) => {
          U(fe, J, 12) || k(fe, J, de, Te, 2.2, 0.12, I);
        });
    }
    for (let Y of CRUZAMENTOS)
      for (let fe = 0; fe < 2; fe++) {
        let [, J, de] = Y.r[fe],
          Te = Y.r[1 - fe][2],
          ze = Math.cos(J),
          rt = Math.sin(J);
        for (let Ee of [-1, 1]) {
          let pe = Y.x + ze * Ee * (Te / 2 + 2.9),
            Ue = Y.z + rt * Ee * (Te / 2 + 2.9);
          if (!k_zs(pe, Ue) || V(pe, Ue)) continue;
          let He = Math.floor((de - 0.8) / 0.9);
          for (let Ve = 0; Ve < He; Ve++) {
            let Ne = (Ve - (He - 1) / 2) * 0.9;
            k(pe - rt * Ne, Ue + ze * Ne, ze, rt, 3, 0.45, w);
          }
          k(
            Y.x + ze * Ee * (Te / 2 + 5.2) - ((rt * Ee * de) / 4) * -1,
            Y.z + rt * Ee * (Te / 2 + 5.2) + ((ze * Ee * de) / 4) * -1,
            -rt,
            ze,
            de / 2 - 0.3,
            0.3,
            w,
          );
        }
      }
    let K = P.fim(S, !1);
    K && ((K.frustumCulled = !1), Z.add(K));
  }
  {
    let P = criaMalha(),
      I = Z;
    for (let U of CRUZAMENTOS) {
      let [V, k, q] = U.r[0],
        [K, Y, fe] = U.r[1],
        J = [Math.cos(k), Math.sin(k)],
        de = [Math.cos(Y), Math.sin(Y)],
        Te = U.x + J[0] * (fe / 2 + 1.4) + de[0] * (q / 2 + 1.4),
        ze = U.z + J[1] * (fe / 2 + 1.4) + de[1] * (q / 2 + 1.4);
      QUADRAS.some(Ee => k_T1(Ee.p, Te, ze)) ||
        ((Te = U.x - J[0] * (fe / 2 + 1.4) - de[0] * (q / 2 + 1.4)), (ze = U.z - J[1] * (fe / 2 + 1.4) - de[1] * (q / 2 + 1.4)));
      let rt = k_Sa(Te, ze);
      (P.cil(0.035, 0.04, 3.1, '#8b9397', Te, l + 1.55 + rt, ze, 0, 0, 0, 6),
        [
          [V, k, 3 + rt],
          [K, Y, 2.72 + rt],
        ].forEach(([Ee, pe, Ue]) => {
          if (Ee)
            for (let He of [0, k_Nv]) {
              let Ve = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.26), C(Ee, '#1b3f8f', '#ffffff', 512, 88));
              (Ve.position.set(Te, l + Ue, ze), (Ve.rotation.y = -pe + He), I.add(Ve));
            }
        }));
    }
    for (let U of k_TE) {
      let V = Math.cos(U.a),
        k = Math.sin(U.a),
        q = U.x + V * 5,
        K = U.z + k * 5,
        Y = Math.atan2(-V, -k),
        fe = U.w - 0.6,
        J = k_Sa(q, K);
      for (let pe = 0; pe < Math.round(fe / 0.6); pe++)
        P.cx(
          0.6,
          0.5,
          0.08,
          pe % 2 ? '#efe6d0' : '#c0392b',
          q - k * (-fe / 2 + 0.3 + pe * 0.6),
          e + 0.95 + J,
          K + V * (-fe / 2 + 0.3 + pe * 0.6),
          0,
          Y,
          0,
        );
      for (let pe of [-1, 1]) P.cx(0.1, 1.25, 0.1, '#5b6468', q - k * pe * (fe / 2 - 0.2), e + 0.62 + J, K + V * pe * (fe / 2 - 0.2));
      let de = [(-k * fe) / 2, (V * fe) / 2],
        Te = [V * 0.4, k * 0.4],
        ze = [
          [q - de[0] - Te[0], K - de[1] - Te[1]],
          [q + de[0] - Te[0], K + de[1] - Te[1]],
          [q + de[0] + Te[0], K + de[1] + Te[1]],
          [q - de[0] + Te[0], K - de[1] + Te[1]],
        ],
        rt = ze.map(pe => pe[0]),
        Ee = ze.map(pe => pe[1]);
      Me.push({ p: ze, b: [Math.min(...rt), Math.max(...rt), Math.min(...Ee), Math.max(...Ee)] });
    }
    let w = P.fim();
    (w.material.dispose(), (w.material = x), Z.add(w));
  }
  n(Z);
  n(criaSadia({ tex: t, y: l, col: Me }));
  function F(P, I, w) {
    let U = 0,
      V = 0;
    for (let k of Me) {
      let q = k.b;
      if (P < q[0] - w || P > q[1] + w || I < q[2] - w || I > q[3] + w) continue;
      let K = k.p,
        Y = 1e9,
        fe = 0,
        J = 0;
      for (let rt = 0; rt < K.length; rt++) {
        let Ee = K[rt],
          pe = K[(rt + 1) % K.length],
          Ue = pe[0] - Ee[0],
          He = pe[1] - Ee[1],
          Ve = Math.max(0, Math.min(1, ((P - Ee[0]) * Ue + (I - Ee[1]) * He) / (Ue * Ue + He * He))),
          Ne = Ee[0] + Ue * Ve,
          Qe = Ee[1] + He * Ve,
          et = k_wr(P - Ne, I - Qe);
        et < Y && ((Y = et), (fe = Ne), (J = Qe));
      }
      let de = k_T1(K, P, I);
      if (!de && Y >= w) continue;
      let Te, ze;
      if (de) {
        let rt = (Y + w) / Math.max(Y, 1e-4);
        ((Te = (fe - P) * rt), (ze = (J - I) * rt));
      } else {
        let rt = (w - Y) / Math.max(Y, 1e-4);
        ((Te = (P - fe) * rt), (ze = (I - J) * rt));
      }
      Math.abs(Te) + Math.abs(ze) > Math.abs(U) + Math.abs(V) && ((U = Te), (V = ze));
    }
    return U || V ? [U, V] : null;
  }
  return { bate: F, col: Me, dentro: k_zs, calcada: (P, I) => QUADRAS.some(w => k_T1(w.p, P, I)) };
}
let k_ds = Math.PI;
let k_fA = Math.hypot;
function criaCampo({ tex: t, CH: e, P: n, tg: a, nr: i, N: r, ds: o, i0: s, bloco: c, OCUP: l, R: d, livre: u, LEVE: f, bombas: m }) {
  let h = [],
    p = [],
    A = [],
    g = F => F[(d() * F.length) | 0],
    b = sujaMaterial(new THREE.MeshStandardMaterial({ vertexColors: !0, roughness: 0.9 }), {
      tex: 'reboco',
      tam: 2.1,
      k: 0.7,
      kn: 0.8,
      esc: 0.9,
      forca: 0.12,
      sujo: 0.4,
      alt: 1.5,
      chao: e,
    }),
    _ = t(256, 64, (F, P, I) => {
      for (let w = 0; w < P; w++) {
        let U = 0.5 + 0.5 * Math.cos((w / P) * 16 * k_ds),
          V = (122 + U * 96) | 0;
        ((F.fillStyle = `rgb(${V},${V + 3},${V + 5})`), F.fillRect(w, 0, 1, I));
      }
      for (let w = 0; w < 60; w++) ((F.fillStyle = `rgba(120,78,40,${d() * 0.12})`), F.fillRect(d() * P, 0, 2 + d() * 12, I));
    });
  _.wrapS = _.wrapT = THREE.RepeatWrapping;
  let x = {
      te: new THREE.MeshStandardMaterial({
        map: k_v0('telha.webp', 1),
        normalMap: k_v0('telha_n.webp'),
        roughness: 0.86,
        side: THREE.DoubleSide,
      }),
      zi: new THREE.MeshStandardMaterial({ map: _, roughness: 0.5, metalness: 0.3, side: THREE.DoubleSide }),
      tr: sujaMaterial(new THREE.MeshStandardMaterial({ color: '#86704f', roughness: 1 }), {
        tex: 'concreto',
        tam: 4.5,
        plano: 1,
        k: 0.9,
        kn: 1,
        forca: 0.12,
        sujo: 0,
        rug: 0.3,
      }),
      ci: sujaMaterial(new THREE.MeshStandardMaterial({ color: '#8f8c84', roughness: 0.9 }), {
        tex: 'concreto',
        tam: 3.2,
        plano: 1,
        k: 0.8,
        kn: 1,
        forca: 0.06,
        sujo: 0,
        rug: 0.2,
      }),
      lq: new THREE.MeshStandardMaterial({ color: '#3a3920', roughness: 0.1, metalness: 0.3 }),
      ho: new THREE.MeshStandardMaterial({ color: '#3f6a2c', roughness: 1 }),
    },
    M = new THREE.MeshStandardMaterial({ color: '#d3dade', roughness: 0.28, metalness: 0.85 }),
    y = {},
    v = (F, P, I) =>
      y[F + P] ||
      (y[F + P] = new THREE.MeshStandardMaterial({
        roughness: 0.6,
        // '@C' e a marca da Coperdia no lugar do letreiro
        map: t(512, F == '@C' ? 236 : 96, (w, U, V) => {
          if (F == '@C') return ((w.fillStyle = P), w.fillRect(0, 0, U, V), cabeCop(w, U / 2, V / 2, U * 0.9, V * 0.9));
          ((w.fillStyle = P),
            w.fillRect(0, 0, U, V),
            (w.fillStyle = I),
            (w.textAlign = 'center'),
            (w.textBaseline = 'middle'),
            (w.font = `800 ${(V * 0.56) | 0}px "Avenir Next","Arial Narrow",Arial`),
            w.fillText(F, U / 2, V / 2 + 2, U * 0.92));
        }),
      }));
  function T(F, P, I, w, U, V) {
    let k = (((Math.round(F / o) + s) % r) + r) % r,
      q = n[k],
      K = a[k],
      Y = i[k],
      fe = Math.atan2(-K.z, K.x),
      J = (Ne, Qe) => [q.x + K.x * Ne + Y.x * P * Qe, q.z + K.z * Ne + Y.z * P * Qe],
      de = new THREE.Group(),
      Te = criaMalha(),
      ze = criaMalha(),
      rt = {},
      Ee = (Ne, Qe, et) => {
        let [ue, te] = J(Ne, Qe);
        return [ue, et + e, te];
      },
      pe = (Ne, Qe, et, ue, te, Oe = 0.4) => {
        let Ye = rt[Ne] || (rt[Ne] = { p: [], u: [] }),
          H = et[0] - Qe[0],
          B = et[2] - Qe[2],
          xe = te[0] - Qe[0],
          Re = te[2] - Qe[2];
        if (B * xe - H * Re < 0) {
          let _e = et;
          ((et = te), (te = _e));
        }
        let ge = k_fA(et[0] - Qe[0], et[1] - Qe[1], et[2] - Qe[2]) * Oe,
          Pe = k_fA(te[0] - Qe[0], te[1] - Qe[1], te[2] - Qe[2]) * Oe;
        for (let [_e, D, Se] of [
          [Qe, 0, 0],
          [et, ge, 0],
          [ue, ge, Pe],
          [Qe, 0, 0],
          [ue, ge, Pe],
          [te, 0, Pe],
        ])
          (Ye.p.push(..._e), Ye.u.push(D, Se));
      },
      Ue = {
        w: J,
        b: Te,
        k,
        a: fe,
        s: P,
        B: (Ne, Qe, et, ue, te, Oe, Ye, H = 0, B = Te) => {
          let [xe, Re] = J(te, Ye);
          B.cx(Ne, Qe, et, ue, xe, Oe + e, Re, 0, fe + H, 0);
        },
        T: (Ne, Qe, et, ue, te, Oe, Ye, H = 12, B = Te) => {
          let [xe, Re] = J(te, Ye);
          B.cil(Ne, Qe, et, ue, xe, Oe + e, Re, 0, 0, 0, H);
        },
        I: (Ne, Qe, et, ue, te, Oe, Ye = 16) => {
          let [H, B] = J(ue, Oe);
          ze.cil(Ne, Qe, et, '#ffffff', H, te + e, B, 0, 0, 0, Ye);
        },
        chao: (Ne, Qe, et, ue, te, Oe = -0.03) =>
          pe(Ne, Ee(Qe, ue, Oe), Ee(et, ue, Oe), Ee(et, te, Oe), Ee(Qe, te, Oe), Ne == 'tr' || Ne == 'ci' ? 1 : 0.4),
        tel: (Ne, Qe, et, ue, te, Oe, Ye, H = 0.5) => {
          let B = (ue + te) / 2;
          (pe(
            Ne,
            Ee(Qe - H, ue - H, Oe - 0.1),
            Ee(et + H, ue - H, Oe - 0.1),
            Ee(et + H, B, Oe + Ye),
            Ee(Qe - H, B, Oe + Ye),
            Ne == 'te' ? 0.62 : 0.5,
          ),
            pe(
              Ne,
              Ee(Qe - H, te + H, Oe - 0.1),
              Ee(et + H, te + H, Oe - 0.1),
              Ee(et + H, B, Oe + Ye),
              Ee(Qe - H, B, Oe + Ye),
              Ne == 'te' ? 0.62 : 0.5,
            ));
          for (let xe of [Qe, et]) Ue.B(0.12, Ye * 0.5, (te - ue) * 0.5, '#cfc8b8', xe, Oe + Ye * 0.25, B);
        },
        placa: (Ne, Qe, et, ue, te, Oe, Ye = 0, H = '#efe6d0', B = '#14323a') => {
          let [xe, Re] = J(ue, Oe),
            ge = new THREE.Mesh(new THREE.PlaneGeometry(Qe, et), v(Ne, H, B));
          (ge.position.set(xe, te + e, Re), (ge.rotation.y = fe + Ye + (P < 0 ? k_ds : 0) + k_ds), de.add(ge));
        },
        silo: (Ne, Qe, et, ue, te) => {
          (Ue.T(Ne, Ne, Qe, te, et, 1.6 + Qe / 2, ue, 16),
            Ue.T(0.15, Ne, Ne * 0.7, te, et, 1.6 + Qe + Ne * 0.35, ue, 16),
            Ue.T(Ne * 0.25, Ne, 1.4, te, et, 0.9, ue, 12));
          for (let [Oe, Ye] of [
            [1, 1],
            [1, -1],
            [-1, 1],
            [-1, -1],
          ])
            Ue.B(0.1, 1.7, 0.1, '#6d7478', et + Oe * Ne * 0.68, 0.85, ue + Ye * Ne * 0.68);
        },
      };
    (U(Ue),
      Ue.chao('tr', -4.5, 4.5, 3.6, 24),
      Ue.B(0.1, 2.6, 0.1, '#6d5a44', -5.2, 1.3, 6.1),
      Ue.B(0.1, 2.6, 0.1, '#6d5a44', -5.2, 1.3, 9.9),
      Ue.B(0.06, 0.72, 3.76, '#3d3327', -5.16, 2.3, 8),
      Ue.placa(I.toUpperCase(), 3.6, 0.62, -5.2, 2.3, 8, k_ds / 2 + (P < 0 ? k_ds : 0)),
      Ue.placa(I.toUpperCase(), 3.6, 0.62, -5.12, 2.3, 8, -k_ds / 2 + (P < 0 ? k_ds : 0)));
    for (let Ne in rt) {
      let Qe = new THREE.BufferGeometry();
      (Qe.setAttribute('position', new THREE.Float32BufferAttribute(rt[Ne].p, 3)),
        Qe.setAttribute('uv', new THREE.Float32BufferAttribute(rt[Ne].u, 2)),
        Qe.computeVertexNormals());
      let et = new THREE.Mesh(Qe, x[Ne]);
      ((et.receiveShadow = !0), (et.castShadow = Ne == 'te' || Ne == 'zi'), de.add(et));
    }
    if (!Te.vazio) {
      let Ne = Te.fim();
      (Ne.material.dispose(), (Ne.material = b), de.add(Ne));
    }
    if (!ze.vazio) {
      let Ne = ze.fim();
      (Ne.material.dispose(), (Ne.material = M), de.add(Ne));
    }
    c(de);
    let [He, Ve] = J(0, V ? 62 : 48);
    (l.push([He, Ve, V ? 108 : 74]),
      V == 2 && h.push({ k, max: f ? 2 : 3, n: I }),
      A.push({
        n: w,
        nome: I,
        cx: He,
        cz: Ve,
        k: (k - Math.round(16 / o) + r) % r,
        d: V == 2 ? -6.6 : 6.6,
        km: (((k - s + r) % r) * o) / 1e3,
      }));
    return J;
  }
  let S = F => {
      let { B: P, T: I } = F,
        w = g(['#d9c45a', '#3f7fb5', '#d9c45a']);
      for (let U of [24, 46]) {
        P(84, 0.5, 12, '#b9b4a8', 0, 0.25, U + 6);
        for (let V = -42; V <= 42; V += 3.5) for (let k of [0, 12]) P(0.14, 2.3, 0.14, '#8d877a', V, 1.15, U + k);
        for (let V of [0, 12]) (P(84, 1.5, 0.05, w, 0, 1.45, U + V), P(84, 0.12, 0.12, '#8d877a', 0, 2.3, U + V));
        for (let V of [-42, 42]) P(0.2, 2.6, 12, '#e6e2d6', V, 1.3, U + 6);
        F.tel('zi', -42, 42, U, U + 12, 2.45, 1.7, 0.7);
        for (let V of [2.4, 6, 9.6]) I(0.62, 0.62, 0.12, '#2a2d2f', 42.15, 1.4, U + V, 14);
        (F.silo(1.5, 4.4, -30, U - 3.2, '#c9cdc9'), F.silo(1.5, 4.4, 10, U - 3.2, '#c9cdc9'));
      }
      F.chao('tr', -46, 46, 20, 60);
      {
        let [U, V] = F.w(-24, 17.4);
        p.push({ x: U, z: V, a: F.a, t: 'racao' });
      }
      (P(3, 2.2, 2.4, '#e6e2d6', -44, 1.1, 40), F.tel('zi', -45.5, -42.5, 38.8, 41.2, 2.2, 0.5, 0.3));
    },
    E = F => {
      let { B: P, T: I } = F;
      for (let w of [24, 41]) {
        P(46, 0.2, 11, '#8f8c84', 0, 0.1, w + 5.5);
        for (let U of [0, 11]) {
          P(46, 1.15, 0.2, '#a8553a', 0, 0.6, w + U);
          for (let V = -23; V <= 23; V += 4.6) P(0.22, 2.5, 0.22, '#b9b4a8', V, 1.25, w + U);
        }
        for (let U of [-23, 23]) P(0.2, 2.6, 11, '#a8553a', U, 1.3, w + 5.5);
        for (let U = -20.7; U <= 20.7; U += 4.6) P(0.1, 1, 9.4, '#b9b4a8', U, 0.5, w + 5.5);
        (P(46, 1, 0.1, '#b9b4a8', 0, 0.5, w + 5.5),
          F.tel('zi', -23, 23, w, w + 11, 2.55, 1.5, 0.9),
          F.silo(1.4, 4, -27, w + 5.5, '#c9cdc9'));
      }
      for (let [w, U, V, k] of [
        [33, 22, 30, 17],
        [36, 43, 22, 12],
      ]) {
        F.chao('tr', w - 3, w + V + 3, U - 3, U + k + 3, 0.02);
        for (let [q, K, Y, fe] of [
          [V / 2, -1, V + 4, 2.2],
          [V / 2, k + 1, V + 4, 2.2],
          [-1, k / 2, 2.2, k],
          [V + 1, k / 2, 2.2, k],
        ])
          P(Y, 0.75, fe, '#7a6647', w + q, 0.36, U + K);
        F.chao('lq', w, w + V, U, U + k, 0.5);
        for (let q = w - 2.6; q <= w + V + 2.7; q += 3.3) for (let K of [-2.6, k + 2.6]) P(0.08, 1.2, 0.08, '#6d5a44', q, 1.05, U + K);
        for (let q of [-2.6, k + 2.6]) P(V + 5.2, 0.03, 0.03, '#6d6a60', w + V / 2, 1.5, U + q);
        I(0.11, 0.11, 9, '#3d484b', w - 4, 0.55, U + 4, 8);
      }
      F.chao('tr', -30, 30, 19, 56);
      {
        let [w, U] = F.w(16, 20.6);
        p.push({ x: w, z: U, a: F.a, t: 'porc' });
      }
      (P(8, 2.7, 6, '#d9c9b8', -36, 1.35, 30), F.tel('te', -40, -32, 27, 33, 2.7, 1.2, 0.6));
    },
    R = F => {
      let { B: P } = F,
        I = g(['#b9a27a', '#8fa6b5', '#c9b79a']);
      (P(10, 3, 7.5, I, -14, 1.5, 26), P(1, 2.1, 0.08, '#5c3a24', -14, 1.05, 22.2));
      for (let w of [-17, -11]) P(1.3, 1.1, 0.08, '#39525e', w, 1.7, 22.2);
      (F.tel('te', -19, -9, 22.25, 29.75, 3, 1.9, 0.7), P(10, 0.1, 2.2, '#8d877a', -14, 0.05, 21));
      for (let w of [-18.8, -9.2]) P(0.12, 2.6, 0.12, '#5c3a24', w, 1.3, 20);
      P(12, 0.2, 9, '#6d5a44', 8, 3.1, 40);
      for (let w of [2, 14]) for (let U of [35.6, 44.4]) P(0.2, 3.1, 0.2, '#5c4630', w, 1.55, U);
      (P(12, 3, 0.15, '#7d6648', 8, 1.5, 44.4), P(0.15, 3, 8.8, '#7d6648', 14, 1.5, 40), F.tel('zi', 2, 14, 35.5, 44.5, 3.2, 1.3, 0.6));
      for (let w = 0; w < 6; w++) F.chao('ho', 20, 34, 22 + w * 2.2, 23.4 + w * 2.2, 0.12);
      for (let w = -34; w <= -22; w += 3)
        for (let U = 24; U <= 44; U += 4) (P(0.1, 2, 0.1, '#6d5a44', w, 1, U), U < 44 && F.chao('ho', w - 1.3, w + 1.3, U, U + 4, 2));
      F.chao('tr', -8, 18, 19, 34);
      for (let w = -36; w <= 36; w += 3) P(0.08, 1.1, 0.08, '#7a5a3a', w, 0.55, 18);
    },
    j = F => {
      let { B: P, T: I } = F;
      F.chao('ci', -40, 40, 10, 70);
      for (let w = 0; w < 4; w++)
        (I(3.4, 3.4, 17, '#c9cdc9', -27 + w * 7.6, 8.5, 34, 18), I(0.3, 3.4, 2.4, '#b9bcba', -27 + w * 7.6, 18.2, 34, 18));
      (P(2.6, 25, 2.6, '#8b9397', 6, 12.5, 34),
        P(34, 0.6, 0.9, '#8b9397', -12, 19.6, 34),
        P(40, 10, 22, '#d9d6cc', 20, 5, 54),
        P(40.1, 1.2, 22.1, '#b5271c', 20, 8.6, 54),
        F.tel('zi', 0, 40, 43, 65, 10, 2.2, 0.4));
      for (let w of [8, 20, 32]) P(4.2, 4.4, 0.12, '#3b4245', w, 2.2, 42.95);
      (totem(F, ['RA\xC7\xD5ES', 'SADIA'], -15, '#b5271c', '#fff'), P(10, 3, 6, '#e6e2d6', -30, 1.5, 16), F.placa('RA\xC7\xD5ES SADIA', 16, 1.5, 20, 8.6, 42.9, 0, '#b5271c', '#fff'));
    },
    C = F => {
      let { B: P, T: I } = F;
      F.chao('tr', -40, 40, 10, 66);
      for (let w = -22; w <= 22; w += 7.3) for (let U of [30, 46]) P(0.3, 6, 0.3, '#5c4630', w, 3, U);
      (F.tel('zi', -23, 23, 30, 46, 6, 2, 0.8), P(6, 1.1, 1.6, '#3d484b', 0, 1.2, 38));
      for (let [w, U, V] of [
        [-30, 22, 5],
        [-30, 30, 4],
        [30, 22, 6],
        [30, 31, 3],
        [-12, 56, 5],
        [4, 57, 4],
        [20, 56, 6],
      ])
        for (let k = 0; k < V; k++) P(7, 0.32, 2.2, k % 2 ? '#c9a66b' : '#b8935a', w, 0.2 + k * 0.34, U);
      for (let w = 0; w < 9; w++) {
        let [U, V] = F.w(-30, 48.6 + (w < 4 ? w * 0.86 : w < 7 ? 0.43 + (w - 4) * 0.86 : 0.86 + (w - 7) * 0.86));
        F.b.cil(0.4, 0.4, 7, '#6d4c2e', U, 0.42 + (w > 3 ? 0.72 : 0) + (w > 6 ? 0.72 : 0) + e, V, 0, F.a, k_ds / 2, 10);
      }
      F.placa('MADEIREIRA ARAUC\xC1RIA', 12, 1.1, 0, 7.4, 29.6, 0, '#2f4a2c', '#fff');
    },
    N = F => {
      let { B: P, T: I } = F;
      (F.chao('ci', -40, 40, 10, 68),
        P(46, 8, 24, '#f1f0ec', 0, 4, 46),
        P(46.1, 1.3, 24.1, '#1f4f8c', 0, 6.6, 46),
        P(46.1, 0.9, 24.1, '#9a9c98', 0, 0.45, 46));
      for (let w of [-14, -6, 2]) P(3.4, 3.8, 0.12, '#3b4245', w, 2.3, 33.95);
      for (let w = 0; w < 4; w++) F.I(1.7, 1.7, 9, 26 + w * 4.2, 5, 30, 18);
      (P(18, 0.25, 5, '#8b9397', 32, 0.12, 30),
        I(0.7, 0.9, 20, '#b9bcba', -28, 10, 60, 14),
        P(8, 3, 5, '#e6e2d6', -32, 1.5, 16),
        F.placa('LATIC\xCDNIO SERRANO', 16, 1.5, -4, 6.6, 33.9, 0, '#1f4f8c', '#fff'));
    },
    O = F => {
      let { B: P, T: I } = F;
      (F.chao('ci', -40, 40, 10, 68), P(52, 7, 28, '#b9c0c4', 0, 3.5, 46));
      for (let w = 0; w < 6; w++) {
        let [U, V] = F.w(-21.6 + w * 8.65, 46);
        F.b.cx(8.65, 3, 28, '#9aa3a8', U, 8.1 + e, V, 0, F.a, 0.32);
      }
      for (let w of [-16, 0, 16]) P(5, 5, 0.14, '#3b4245', w, 2.5, 31.95);
      for (let w = 0; w < 5; w++) P(6, 0.4, 1.6, '#6d7478', -30 + w * 2, 0.3 + ((w * 7) % 3) * 0.42, 20);
      (I(0.5, 0.6, 14, '#8b9397', 22, 7, 62, 12), totem(F, ['METAL\xDARGICA', 'OESTE'], -15, '#2b2d30', '#fff'), F.placa('METAL\xDARGICA OESTE', 16, 1.4, 0, 5.9, 31.9, 0, '#2b2d30', '#fff'));
    },
    ne = F => {
      let { B: P } = F;
      F.chao('tr', -58, 58, 3.8, 9, -0.04);
      for (let I = 0; I < 8; I++) {
        let w = -49 + I * 14,
          U = g(['#e8d9b8', '#d9b7a0', '#c9d6c2', '#e6e2d6', '#b9cbd6', '#e3c9c0']),
          V = 8 + d() * 3,
          k = 7 + d() * 2,
          q = 14 + d() * 3;
        (P(V, 3, k, U, w, 1.5, q + k / 2),
          P(0.95, 2.1, 0.08, g(['#5c3a24', '#23606a', '#7d2a2a']), w - V * 0.2, 1.05, q - 0.03),
          P(1.3, 1.1, 0.08, '#39525e', w + V * 0.2, 1.7, q - 0.03),
          F.tel('te', w - V / 2, w + V / 2, q, q + k, 3, 1.6, 0.55),
          P(V + 3, 0.9, 0.12, '#cfc5ac', w, 0.45, 10.5),
          I % 2 && P(3.6, 2.4, 5, '#d6c3a2', w + V / 2 + 2.6, 1.2, q + k - 2.5));
      }
    },
    Q = ['#2c5a86', '#b8482e', '#3d6e52', '#e6e2d6', '#c9a227', '#6fa9c4', '#7d2a2a', '#d6d0c0'],
    X = ['#e9e6dd', '#c9ccd0', '#3e6a8c', '#8a3b2a', '#d9c7a0', '#4a6b4a'],
    re = (F, P, I, w, U = 2) => {
      let V = Math.cos(w),
        k = Math.sin(w),
        q = F.s,
        K = U ? 0 : 2.4,
        [Y, fe] = F.w(P + K * V, (I * q - K * q * k) * q);
      p.push({ x: Y, z: fe, a: F.a + w, t: U == 2 ? 'rig' : U == 1 ? 'toco' : typeof U == 'string' ? U : 'solta' });
    },
    Ae = (F, P, I, w, U = 2) => {
      let V = Math.cos(w),
        k = Math.sin(w),
        q = F.s,
        K = (Te, ze) => F.w(P + Te * V + ze * k, (I * q - Te * q * k + ze * q * V) * q),
        Y = (Te, ze, rt, Ee, pe, Ue, He) => {
          let [Ve, Ne] = K(pe, He);
          F.b.cx(Te, ze, rt, Ee, Ve, Ue + e, Ne, 0, F.a + w, 0);
        },
        fe = (Te, ze, rt = 0.5, Ee = 0.62) => {
          let [pe, Ue] = K(Te, ze);
          F.b.cil(rt, rt, Ee, '#17181a', pe, rt + e, Ue, k_ds / 2, F.a + w, 0, 9);
        },
        J = g(Q),
        de = g(X);
      if (U) {
        let Te = U == 2 || U == 4 ? 0 : 1.2;
        (Y(2.3, 2.25, 2.42, J, 2.2 + Te, 2.05, 0),
          Y(0.9, 1, 2.3, J, 3.75 + Te, 1.42, 0),
          Y(0.06, 0.85, 2.05, '#1d2a30', 3.36 + Te, 2.55, 0),
          Y(0.5, 0.28, 2.44, '#8b9397', 4.1 + Te, 0.72, 0),
          Y(5.6, 0.3, 0.95, '#23282b', 1 + Te, 0.92, 0));
        for (let ze of [-1.02, 1.02])
          (fe(3.35 + Te, ze, 0.5, 0.32), fe(0.15 + Te, ze), (U == 2 || U == 4) && fe(-1.15, ze), U == 3 && fe(-3.2, ze));
      }
      if (U == 3) {
        (Y(6.2, 1.35, 2.5, '#f2f1ec', -0.9, 2.9, 0),
          Y(6.2, 1.1, 1.3, '#dedcd3', -0.9, 1.7, 0),
          Y(0.42, 3.3, 0.42, '#f2f1ec', -4.3, 2.7, 0),
          Y(0.8, 0.22, 0.8, '#f2c400', -4.3, 1.25, 0));
        {
          let [Te, ze] = K(-1.6, -1.5);
          F.b.cx(6.4, 0.36, 0.36, '#f2f1ec', Te, 5 + e, ze, 0, F.a + w + 0.55, 0.25);
        }
        return;
      }
      if (U == 4) {
        Y(12.8, 3, 2.56, '#8e9498', -6.6, 2.86, 0);
        for (let Te = 0; Te < 6; Te++) Y(12.84, 0.14, 2.6, '#4a5055', -6.6, 1.6 + Te * 0.5, 0);
        Y(12.8, 0.2, 2.5, '#2a2f33', -6.6, 1.24, 0);
        for (let Te of [-1.02, 1.02]) for (let ze of [-9.6, -10.9, -12.2]) fe(ze, Te);
        return;
      }
      if (U == 1) (Y(5.4, 1.5, 2.5, de, -0.6, 2, 0), Y(5.4, 0.16, 2.5, '#5c4630', -0.6, 1.2, 0));
      else {
        let Te = U ? 0 : 3.4;
        (Y(12.8, 2.75, 2.56, de, -6.6 + Te, 2.72, 0),
          Y(12.8, 0.2, 2.5, '#2a2f33', -6.6 + Te, 1.24, 0),
          Y(12.82, 0.5, 2.58, g(Q), -6.6 + Te, 1.95, 0));
        for (let ze of [-1.02, 1.02]) for (let rt of [-9.6, -10.9, -12.2]) fe(rt + Te, ze);
        if (!U) for (let ze of [-0.8, 0.8]) Y(0.12, 1.1, 0.12, '#6d7478', -2.2 + Te, 0.55, ze);
      }
    },
    Me = (F, P, I) => {
      let { B: w } = F;
      (w(4, 2.7, 3.4, '#e6e2d6', P, 1.35, I),
        w(4.6, 0.16, 4, '#8d877a', P, 2.78, I),
        w(1.6, 1, 0.08, '#39525e', P, 1.7, I - 1.72),
        w(0.16, 1.1, 0.16, '#c23a1e', P + 2.6, 0.55, I - 2.4),
        w(5.6, 0.1, 0.1, '#efe6d0', P + 5.3, 1.05, I - 2.4));
    },
    oe = F => {
      F.chao('ci', -92, 14, 5.2, 12.6, -0.02);
    },
    // totem na entrada, com o nome virado para os dois lados da estrada
    totem = (F, nome, w, c, t2) => {
      let { B: P } = F,
        z = 15.6,
        o = F.w(0, 0),
        i = F.w(1, 0),
        j = F.w(0, 1),
        // de um lado da estrada o terreno e espelhado
        m = (i[0] - o[0]) * (j[1] - o[1]) - (i[1] - o[1]) * (j[0] - o[0]) > 0 ? 1 : -1;
      (P(0.5, 9, 7.4, c, w, 4.5, z), P(0.9, 0.5, 8, '#8b9397', w, 0.25, z));
      nome.forEach((n, q) => {
        for (let d of [1, -1]) F.placa(n, 7, 1.9, w + d * 0.29, 7.6 - q * 2.1, z, (-d * m * Math.PI) / 2, c, t2);
      });
    },
    EM = F => {
      let { B: P, T: I } = F;
      (oe(F), F.chao('ci', -9, 9, 12, 60), Me(F, 10, 19));
      for (let [w, U, V, k] of [
        [-28, 34, 34, 12],
        [30, 34, 36, 12],
        [-28, 58, 34, 11],
        [30, 58, 36, 11],
      ]) {
        (P(V, 3.6, k, '#f1efe6', w, 1.8, U), P(V + 0.1, 0.7, k + 0.1, '#1b6a4a', w, 3.2, U), F.tel('te', w - V / 2, w + V / 2, U - k / 2, U + k / 2, 3.6, 1.7, 0.8));
        for (let q = 0; q < 6; q++) P(2.6, 1.3, 0.08, '#39525e', w - V / 2 + 4 + (q * (V - 8)) / 5, 1.8, U - k / 2 - 0.03);
      }
      (P(0.35, 5, 0.35, '#8b9397', -17, 2.5, 15), P(0.35, 5, 0.35, '#8b9397', -31, 2.5, 15), P(14.6, 2.6, 0.3, '#f3f2ea', -24, 4.1, 15));
      totem(F, ['EMBRAPA'], 18, '#1b4f8a', '#fff');
      F.placa('EMBRAPA', 14, 1.5, -24, 4.6, 14.82, 0, '#f3f2ea', '#1b4f8a');
      F.placa('SU\xCDNOS E AVES', 14, 0.9, -24, 3.35, 14.82, 0, '#1b6a4a', '#fff');
      for (let w = 0; w < 3; w++) F.silo(1.3, 3.6, 54 + w * 3.4, 44, '#c9cdc9');
    },
    // incubatorio: predio branco fechado, exaustores no telhado
    IN = F => {
      let { B: P, T: I } = F;
      (F.chao('ci', -40, 40, 10, 62), P(54, 5.6, 22, '#f4f3ee', 0, 2.8, 40), P(54.2, 0.9, 22.2, '#c8281f', 0, 4.9, 40), F.tel('zi', -27, 27, 29, 51, 5.6, 1.5, 0.5));
      for (let w = 0; w < 5; w++) I(0.8, 0.8, 1.5, '#9aa3a8', -20 + w * 10, 7.3, 35, 12);
      for (let w of [8, 15, 22]) (P(3.4, 3.4, 0.14, '#4a5357', w, 2.2, 28.93), P(4, 0.4, 0.5, '#2b2d30', w, 0.6, 28.7));
      for (let w of [-22, -17, -12, -7]) P(2.6, 1.1, 0.08, '#39525e', w, 2.4, 28.95);
      (I(1.6, 1.6, 6, '#e9ece8', 34, 5, 46, 16), P(7, 3, 5, '#e6e2d6', 30, 1.5, 17));
      totem(F, ['INCUBA', 'T\xD3RIO'], -15, '#c8281f', '#fff');
      F.placa('INCUBAT\xD3RIO SADIA', 18, 1.5, -12, 4.2, 28.85, 0, '#c8281f', '#fff');
    },
    // frigorifico de suinos da Coperdia: curral coberto com rampa, abate, docas e tratamento
    FC = F => {
      let { B: P, T: I } = F,
        V = '#17703f',
        BR = '#f3f3ee';
      F.chao('ci', -48, 48, 10, 74);
      F.chao('ci', -6.5, 6.5, 3.7, 25, 0.005);
      // predio principal e a ala fria
      (P(50, 9, 26, BR, 14, 4.5, 56), P(50.2, 1.3, 26.2, V, 14, 7.6, 56), P(50.2, 0.9, 26.2, '#9a9c98', 14, 0.45, 56), F.tel('zi', -11, 39, 43, 69, 9, 1.8, 0.4));
      (P(22, 12, 18, BR, 24, 6, 60), P(22.2, 1, 18.2, V, 24, 11.2, 60));
      for (let w = 0; w < 4; w++) (P(3.6, 1.7, 2.4, '#8b9397', 16.6 + w * 5, 12.8, 60), I(0.9, 0.9, 0.4, '#3d484b', 16.6 + w * 5, 13.8, 60, 12));
      // docas com cobertura
      for (let w = 0; w < 5; w++) (P(3.3, 3.6, 0.16, '#3b4245', 12 + w * 5.4, 2.9, 42.92), P(4, 0.3, 0.5, '#e2b52a', 12 + w * 5.4, 1.05, 42.7));
      (P(28, 0.35, 4.4, '#8b9397', 22.8, 5.4, 40.8), P(26, 1.1, 1.4, '#8f8c84', 22.8, 0.55, 42.2));
      for (let w = 0; w < 5; w++) P(1.9, 1.2, 0.08, '#39525e', -8.6 + w * 3.4, 2.1, 42.94);
      // curral de espera: baias, telhado e rampa de descarga
      P(26, 0.2, 24, '#8f8c84', -31, 0.1, 54);
      for (let U = 0; U <= 4; U++) P(26, 1.1, 0.16, '#b9b4a8', -31, 0.65, 42 + U * 6);
      for (let w = 0; w <= 5; w++) (P(0.16, 1.1, 24, '#b9b4a8', -44 + w * 5.2, 0.65, 54), P(0.24, 3.6, 0.24, '#8b9397', -44 + w * 5.2, 1.8, 42), P(0.24, 3.6, 0.24, '#8b9397', -44 + w * 5.2, 1.8, 66));
      F.tel('zi', -44, -18, 42, 66, 3.6, 2.2, 0.9);
      (P(3, 0.55, 3, '#8f8c84', -31, 0.3, 40.2), P(3, 1.1, 2.4, '#8f8c84', -31, 0.55, 37.6));
      for (let l of [-1.5, 1.5]) P(0.1, 1.2, 5.2, V, -31 + l, 1.5, 38.8);
      // caldeira, caixa d'agua e tanques
      (I(0.8, 1.1, 21, '#c9cdd3', -10, 10.5, 71, 14), I(0.86, 0.9, 1.6, V, -10, 18.5, 71, 14));
      for (let w of [-2, 2]) for (let U of [-2, 2]) P(0.32, 13, 0.32, '#8b9397', 43 + w, 6.5, 66 + U);
      (I(3, 3, 4.6, BR, 43, 15.2, 66, 18), I(3.05, 3.05, 0.5, V, 43, 13.4, 66, 18), I(0.4, 3.1, 1.4, V, 43, 18.2, 66, 18));
      for (let w = 0; w < 2; w++) F.I(1.6, 1.6, 7, 43, 3.5, 46 + w * 4.4, 16);
      // cerca da frente, portao no meio e guarita
      for (let l of [-1, 1]) {
        P(39, 0.6, 0.24, BR, l * 28, 0.3, 11);
        for (let w = 0; w < 14; w++) P(0.09, 1.7, 0.09, '#8b9397', l * (8.8 + w * 2.95), 1.4, 11);
        for (let y of [1.3, 2.2]) P(38.6, 0.05, 0.05, '#8b9397', l * 28, y, 11);
        P(0.7, 3, 0.7, V, l * 8.2, 1.5, 11);
      }
      (P(3.4, 2.8, 3.4, BR, 11.6, 1.4, 14.6), P(4.2, 0.22, 4.2, V, 11.6, 2.9, 14.6), P(1.7, 1, 0.08, '#39525e', 11.6, 1.7, 12.88), P(0.08, 1, 2, '#39525e', 9.88, 1.7, 14.6));
      // marca na parede e no totem, lida dos dois lados
      F.placa('@C', 11.4, 5.25, 1.2, 5.9, 42.78, 0, BR);
      F.placa('FRIGOR\xCDFICO', 9, 1.7, 24, 11.1, 50.8, 0, V, '#fff');
      (P(0.34, 6.2, 5.6, BR, -15, 3.1, 15.6), P(0.4, 0.5, 6, V, -15, 0.25, 15.6));
      const o = F.w(0, 0),
        i = F.w(1, 0),
        j = F.w(0, 1),
        m = (i[0] - o[0]) * (j[1] - o[1]) - (i[1] - o[1]) * (j[0] - o[0]) > 0 ? -1 : 1;
      for (let d of [1, -1]) F.placa('@C', 5.2, 2.4, -15 + d * 0.2, 4.6, 15.6, (d * m * Math.PI) / 2, BR), F.placa('FRIGOR\xCDFICO', 5.2, 0.98, -15 + d * 0.2, 2.6, 15.6, (d * m * Math.PI) / 2, V, '#fff');
    },
    me = {
      fc: [FC, 'na portaria do'],
      rv: [
        F => {
          let { B: P, T: I } = F;
          F.chao('ci', -34, 34, 4.4, 46, -0.02);
          // escritorio de vidro com cobertura vermelha
          (P(20, 4.4, 9, '#efede4', 16, 2.2, 38), P(19.4, 2.7, 0.12, '#2c3f4a', 16, 1.8, 33.46), P(24, 0.5, 14, '#b3261e', 16, 4.7, 36.4), P(24.1, 0.16, 14.1, '#f4f1e6', 16, 4.42, 36.4));
          for (let w of [5.2, 26.8]) P(0.34, 4.4, 0.34, '#d9dde2', w, 2.2, 30);
          for (let w = 0; w < 7; w++) P(0.1, 2.7, 0.16, '#d9dde2', 6.6 + w * 3.13, 1.8, 33.4);
          // mureta na rua, com a entrada no meio
          for (let l of [-1, 1]) (P(20, 0.7, 0.3, '#f4f1e6', l * 23.5, 0.35, 7.2), P(20, 0.12, 0.34, '#b3261e', l * 23.5, 0.76, 7.2));
          // varal de bandeirinhas
          for (let w = 0; w < 5; w++) I(0.06, 0.09, 6.5, '#c9ced0', -32 + w * 16, 3.25, w == 2 ? 45 : 8.4, 7);
          for (let l of [-1, 1])
            for (let w = 0; w < 14; w++) {
              let t = (w + 0.5) / 14;
              P(0.5, 0.62, 0.04, ['#c8281f', '#f2c21a', '#1f6b45', '#f4f1e6'][w % 4], l * (16 + t * 16), 6.2 - Math.sin(t * 3.14) * 0.9, 8.4);
            }
          // vagas pintadas e caminhoes a venda
          for (let w = 0; w < 7; w++) P(0.14, 0.02, 13, '#e9e6da', -31 + w * 4.7, 0.01, 33);
          for (let w = 0; w < 6; w++) re(F, -28.6 + w * 4.7, 33, k_ds / 2, ['toco', 'cacM', 'toco', 'cacF', 'toco', 'cacM'][w]);
          (P(0.5, 11, 0.5, '#8b9397', -31, 5.5, 12), P(8, 3.4, 0.5, '#b3261e', -28, 10, 12));
          (F.placa('REVENDA', 7.4, 1.5, -28, 10.7, 11.7, 0, '#b3261e', '#fff'), F.placa('CAMINH\xD5ES USADOS', 7.4, 1, -28, 9.3, 11.7, 0, '#b3261e', '#f5c518'));
          (F.placa('REVENDA DE CAMINH\xD5ES', 18, 1, 16, 5.6, 29.4, 0, '#b3261e', '#fff'), F.placa('COMPRA, VENDE E TROCA', 11, 0.7, 16, 3.75, 33.3, 0, '#efede4', '#b3261e'));
        },
        'na frente da',
      ],
      in: [IN, 'na frente do'],
      em: [EM, 'na frente da'],
      av: [S, 'na entrada do'],
      su: [E, 'na frente da'],
      si: [R, 'na porteira do'],
      ra: [j, 'no p\xE1tio da'],
      ma: [C, 'na frente da'],
      la: [N, 'na sa\xEDda do'],
      me: [O, 'no port\xE3o da'],
      vi: [ne, 'na'],
      co: [
        F => {
          let { B: P, T: I } = F;
          (oe(F), F.chao('ci', -86, 86, 12.6, 128), Me(F, 7, 19));
          for (let w = 0; w < 4; w++)
            for (let U = 0; U < 2; U++) {
              let V = -70 + w * 13,
                k = 44 + U * 13;
              (I(5.6, 5.6, 22, '#cfd3d0', V, 11, k, 20),
                I(0.4, 5.6, 3.2, '#b9bcba', V, 23.6, k, 20),
                I(5.7, 5.7, 0.3, '#8b9397', V, 7, k, 20),
                I(5.7, 5.7, 0.3, '#8b9397', V, 15, k, 20));
            }
          (P(4, 38, 4, '#9aa3a8', -18, 19, 50.5),
            P(60, 1, 1.4, '#8b9397', -48, 27.2, 44),
            P(60, 1, 1.4, '#8b9397', -48, 27.2, 57),
            P(3, 26, 3, '#b5271c', -12, 13, 62),
            P(14, 9, 7, '#b9c0c4', -6, 4.5, 74));
          for (let [w, U] of [
            [18, 50],
            [18, 84],
          ]) {
            (P(58, 9, 26, '#d9d6cc', w + 29, 4.5, U + 13),
              P(58.2, 1.4, 26.2, '#2f6b3f', w + 29, 7.4, U + 13),
              F.tel('zi', w, w + 58, U, U + 26, 9, 3.2, 0.5));
            for (let V = 0; V < 5; V++) P(5, 5, 0.14, '#3b4245', w + 7 + V * 11, 2.5, U - 0.06);
          }
          I(1.5, 1.9, 34, '#d6d0c0', 70, 17, 118, 16);
          for (let w = 0; w < 3; w++) I(1.56, 1.6, 2.4, '#b5271c', 70, 22 + w * 5, 118, 16);
          (P(12, 6.4, 9, '#efe6d0', 52, 3.2, 22), P(12.2, 0.9, 9.2, '#2f6b3f', 52, 5.6, 22));
          for (let w = 0; w < 4; w++) P(1.6, 1.3, 0.08, '#39525e', 47.6 + w * 2.9, 2.2, 17.46);
          (P(22, 0.14, 3.6, '#5f6468', -8, 0.07, 32), P(22, 0.5, 0.2, '#e2b52a', -8, 0.4, 30.1), P(22, 0.5, 0.2, '#e2b52a', -8, 0.4, 33.9));
          for (let w = 0; w < 7; w++) re(F, -62 + w * 5.2, 104, k_ds / 2, w % 3 ? 0 : 2);
          for (let w = 0; w < 3; w++) re(F, -76, 24 + w * 5, 0, 2);
          totem(F, ['COP\xC9RDIA'], -15, '#2f6b3f', '#fff');
          (F.placa('COP\xC9RDIA', 30, 2.2, 47, 7.4, 49.9, 0, '#2f6b3f', '#fff'),
            F.placa('RECEBIMENTO DE GR\xC3OS', 10, 1, -6, 8.2, 70.4, 0, '#efe6d0', '#14323a'));
        },
        'na frente da',
        2,
      ],
      fg: [
        F => {
          let { B: P, T: I } = F;
          (oe(F),
            F.chao('ci', -80, 80, 12.6, 120),
            Me(F, 7, 19),
            P(92, 13, 40, '#f3f2ee', -12, 6.5, 74),
            P(92.2, 1.8, 40.2, '#1f4f8c', -12, 11.2, 74),
            P(92.2, 1, 40.2, '#9a9c98', -12, 0.5, 74),
            P(40, 9, 30, '#f3f2ee', 54, 4.5, 80),
            P(40.2, 1.4, 30.2, '#1f4f8c', 54, 7.6, 80));
          for (let w = 0; w < 12; w++)
            (P(3.3, 3.6, 0.16, '#3b4245', -52 + w * 7, 2.9, 53.9),
              P(4.1, 0.3, 0.5, '#e2b52a', -52 + w * 7, 1.05, 53.7),
              w % 4 != 3 && re(F, -52 + w * 7, 47.4, -k_ds / 2, 0));
          P(88, 0.5, 5, '#8b9397', -12, 5.2, 51.6);
          for (let w = 0; w < 6; w++)
            (P(5, 2.2, 3, '#8b9397', -46 + w * 13, 14.1, 84), I(1.1, 1.1, 0.5, '#3d484b', -46 + w * 13, 15.4, 84, 12));
          for (let w = 0; w < 4; w++) F.I(1.9, 1.9, 11, 62 + w * 4.4, 5.5, 58, 16);
          (I(3.6, 3.6, 5, '#d9dde2', -66, 24.5, 108, 18), I(0.5, 3.6, 1.6, '#c2c7cc', -66, 27.8, 108, 18));
          for (let [w, U] of [
            [2.4, 2.4],
            [2.4, -2.4],
            [-2.4, 2.4],
            [-2.4, -2.4],
          ])
            P(0.4, 22, 0.4, '#8b9397', -66 + w, 11, 108 + U);
          (I(1.2, 1.5, 30, '#c9cdd3', 40, 15, 112, 14), P(16, 6, 10, '#efe6d0', 60, 3, 24), P(16.2, 0.8, 10.2, '#1f4f8c', 60, 5.4, 24));
          for (let w = 0; w < 5; w++) P(1.7, 1.3, 0.08, '#39525e', 54 + w * 3, 2.2, 18.96);
          for (let w = 0; w < 5; w++) re(F, -74, 22 + w * 5, 0, w % 2 ? 2 : 1);
          totem(F, ['COOPER', 'CARGA'], -15, '#1f4f8c', '#fff');
          (F.placa('COOPERCARGA', 34, 2.6, -12, 11.2, 53.8, 0, '#1f4f8c', '#fff'),
            F.placa('TERMINAL DE CARGAS', 14, 1, -12, 6.3, 48.9, 0, '#efe6d0', '#14323a'));
        },
        'no terminal da',
        2,
      ],
      pg: [
        F => {
          let { B: P, T: I } = F;
          (F.chao('ci', -84, 84, 4.4, 116, -0.02), P(48, 0.9, 18, '#f4f1e6', 0, 6.6, 32), P(48.2, 0.5, 18.2, '#c8102e', 0, 6.6, 32));
          for (let w of [-18, -6, 6, 18])
            for (let U of [26, 38]) {
              (P(0.5, 6.2, 0.5, '#d9dde2', w, 3.1, U), P(4.6, 0.22, 1.5, '#8b9397', w, 0.11, U));
              for (let V of [-1.1, 1.1]) (P(0.7, 1.7, 0.9, '#e6e2d6', w + V, 0.95, U), P(0.72, 0.5, 0.92, '#c8102e', w + V, 1.55, U));
              if (m) {
                let [V, k] = F.w(w, U - 3.2);
                m.push({ x: V, z: k });
                let [q, K] = F.w(w, U + 3.2);
                m.push({ x: q, z: K });
              }
            }
          (P(34, 5.2, 16, '#e8d9b8', -48, 2.6, 70), F.tel('te', -65, -31, 62, 78, 5.2, 2.6, 0.9));
          for (let w = 0; w < 6; w++) P(3.2, 2.2, 0.1, '#39525e', -62 + w * 5.4, 2.3, 61.95);
          P(34, 0.12, 4, '#8d877a', -48, 3.4, 59.6);
          for (let w = 0; w < 5; w++) P(0.2, 3.4, 0.2, '#5c3a24', -64 + w * 8, 1.7, 57.8);
          P(18, 5, 12, '#b9c0c4', 44, 2.5, 68);
          for (let w of [39, 49]) P(5, 4, 0.14, '#3b4245', w, 2, 61.95);
          for (let w = 0; w < 6; w++) {
            let [U, V] = F.w(56 + ((w / 3) | 0) * 1.2, 60.5);
            F.b.cil(0.52, 0.52, 0.3, '#17181a', U, 0.2 + (w % 3) * 0.32 + e, V, 0, 0, 0, 12);
          }
          (P(10, 4, 8, '#efe6d0', 14, 2, 70), P(0.5, 15, 0.5, '#8b9397', -76, 7.5, 12), P(7, 4.4, 0.5, '#c8102e', -76, 13.4, 12));
          for (let w = 0; w < 11; w++) re(F, -58 + w * 5.6, 100, k_ds / 2, w % 4 == 3 ? 1 : 2);
          for (let w = 0; w < 6; w++) re(F, 60, 24 + w * 5.2, k_ds * (w % 2), w % 3 == 1 ? 1 : 2);
          for (let w = 0; w < 4; w++) re(F, -80 + w * 0.01, 34 + w * 5.4, 0, 2);
          (F.placa('POSTO E CHURRASCARIA RODA VIVA', 24, 1.5, 0, 6.6, 22.9, 0, '#c8102e', '#fff'),
            F.placa('CHURRASCARIA', 12, 1.2, -48, 4.4, 61.9, 0, '#efe6d0', '#7d2a2a'),
            F.placa('BORRACHARIA DO ADELAR', 13, 1, 44, 4.4, 61.9, 0, '#2b2d30', '#f5c518'),
            re(F, 40, 53, k_ds / 2, 'cacM'),
            re(F, 47.5, 53, k_ds / 2, 'cacF'),
            F.placa('RODA VIVA', 6.4, 1.2, -76, 13.4, 11.7, 0, '#c8102e', '#fff'));
        },
        'no',
        1,
      ],
    };
  for (let [F, P, I, w] of [
    [175, -1, 'av', 'Avi\xE1rio Biasi'],
    [335, 1, 'su', 'Granja Schuh'],
    [505, -1, 'si', 'S\xEDtio Finger'],
    [690, 1, 'av', 'Avi\xE1rio Engel'],
    [1040, -1, 'su', 'Granja Dal Bello'],
    [4300, -1, 'ra', 'Ra\xE7\xF5es Sadia'],
    [1480, 1, 'ma', 'Madeireira Arauc\xE1ria'],
    [1620, -1, 'la', 'Latic\xEDnio Serrano'],
    [3720, -1, 'av', 'Avi\xE1rio Sartoretto'],
    [3900, -1, 'su', 'Granja Koch'],
    [1340, -1, 'me', 'Metal\xFArgica Oeste'],
    [4480, 1, 'em', 'Embrapa Su\xEDnos e Aves'],
    [4760, -1, 'vi', 'Vila Oper\xE1ria'],
    [1335, 1, 'co', 'Cop\xE9rdia'],
    [3615, 1, 'fg', 'Coopercarga'],
    [1190, -1, 'in', 'Incubat\xF3rio Sadia'],
    [4640, 1, 'rv', 'Revenda de Caminh\xF5es'],
    [3810, 1, 'pg', 'Posto Roda Viva'],
    // fica por ultimo: a busca pelo nome acha a Coperdia primeiro
    [1730, 1, 'fc', 'Frigor\xEDfico Cop\xE9rdia'],
  ]) {
    let J = T(F, P, w, `${me[I][1]} ${w}`, me[I][0], me[I][2] || 0),
      // onde carrega e descarrega: dentro do patio, do lado certo da estrada. [ao longo, fundo, raio]
      c = { av: [0, 16, 10], su: [0, 16, 10], ra: [0, 32, 16], ma: [0, 18, 11], la: [0, 25, 15], me: [0, 21, 13], em: [0, 26, 15], vi: [0, 12, 7.5], co: [0, 34, 18], fg: [0, 32, 17], in: [0, 20, 12], fc: [0, 25, 14], pg: [0, 17, 11], rv: [0, 15, 13] }[I] || [0, 16, 10],
      [x, z] = J(c[0], c[1]);
    Object.assign(A.find(q => q.nome == w), { px: x, pz: z, pr: c[2] });
  }
  let Z = [];
  {
    let F = (U, V, k) => {
        let q = t(64, 64, (K, Y, fe) => {
          ((K.fillStyle = U), K.fillRect(0, 0, Y, fe));
          for (let J = 0; J < Y; J += k) ((K.fillStyle = V), K.fillRect(J, 0, k * 0.45, fe));
          for (let J = 0; J < 500; J++)
            ((K.fillStyle = `rgba(${d() < 0.5 ? '0,0,0' : '255,255,220'},${d() * 0.09})`), K.fillRect(d() * Y, d() * fe, 2, 2));
        });
        return ((q.wrapS = q.wrapT = THREE.RepeatWrapping), new THREE.MeshStandardMaterial({ map: q, roughness: 1 }));
      },
      P = [F('#4f6b25', '#3c5619', 8), F('#86a046', '#6f8a37', 16), F('#7b5d3e', '#66492d', 8), F('#a7a257', '#9a9650', 32)],
      I = P.map(() => ({ p: [], u: [] })),
      w = 0;
    for (let U = 0; U < 900 && w < 54; U++) {
      let V = -2050 + d() * 2480,
        k = -900 + d() * 1960,
        q = 35 + d() * 55,
        K = 30 + d() * 45,
        Y = d() * k_ds,
        fe = k_fA(q, K);
      if (!u(V, k, fe + 16)) continue;
      let J = 1e9;
      for (let pe = 0; pe < r; pe += 4) J = Math.min(J, k_fA(n[pe].x - V, n[pe].z - k));
      if (J < fe + 20) continue;
      let de = (d() * 4) | 0,
        Te = Math.cos(Y),
        ze = Math.sin(Y),
        rt = [
          [-q, -K],
          [q, -K],
          [q, K],
          [-q, K],
        ].map(([pe, Ue]) => [V + pe * Te - Ue * ze, e - 0.045, k + pe * ze + Ue * Te]),
        Ee = I[de];
      for (let [pe, Ue, He] of [
        [0, 0, 0],
        [2, q / 2, K / 2],
        [1, q / 2, 0],
        [0, 0, 0],
        [3, 0, K / 2],
        [2, q / 2, K / 2],
      ])
        (Ee.p.push(...rt[pe]), Ee.u.push(Ue, He));
      (l.push([V, k, Math.min(q, K) * 0.95]), w++);
    }
    I.forEach((U, V) => {
      if (!U.p.length) return;
      let k = new THREE.BufferGeometry();
      if (
        (k.setAttribute('position', new THREE.Float32BufferAttribute(U.p, 3)),
        k.setAttribute('uv', new THREE.Float32BufferAttribute(U.u, 2)),
        k.computeVertexNormals(),
        k.attributes.normal.getY(0) < 0)
      ) {
        let K = [];
        for (let Y = 0; Y < U.p.length / 3; Y += 3) K.push(Y, Y + 2, Y + 1);
        (k.setIndex(K), k.computeVertexNormals());
      }
      let q = new THREE.Mesh(k, P[V]);
      ((q.receiveShadow = !0), c(q));
    });
    for (let U = 0, V = 0; U < 400 && V < (f ? 9 : 16); U++) {
      let k = -2e3 + d() * 2400,
        q = -880 + d() * 1900;
      if (!u(k, q, 58)) continue;
      let K = 1e9;
      for (let Te = 0; Te < r; Te += 4) K = Math.min(K, k_fA(n[Te].x - k, n[Te].z - q));
      if (K < 50) continue;
      let Y = f ? 4 : 6,
        fe = d() * k_ds,
        J = Math.cos(fe),
        de = Math.sin(fe);
      for (let Te = 0; Te < Y; Te++)
        for (let ze = 0; ze < Y; ze++) {
          let rt = (Te - Y / 2) * 7 + d() * 3,
            Ee = (ze - Y / 2) * 7 + d() * 3;
          Z.push([k + rt * J - Ee * de, q + rt * de + Ee * J, 1.25 + d() * 0.9, 0]);
        }
      (l.push([k, q, 30]), V++);
    }
  }
  return { lugares: A, arvs: Z, filas: h, parados: p };
}
let k_wE = Math.PI;
let k_kL = Math.hypot;
function criaPostos({ LI: LI, P: t, N: e, ds: n, LT: a, i0: i, DEST: r, LUG: o }) {
  let f = ['Posto Trevo', 'Posto Serra Alta', 'Frigor\xEDfico'],
    m = document.createElement('canvas');
  ((m.width = (2720 * 0.75) | 0), (m.height = (2080 * 0.75) | 0));
  {
    let j = m.getContext('2d');
    (j.scale(0.75, 0.75),
      j.translate(2150, 960),
      (j.fillStyle = '#27322c'),
      j.fillRect(-2150, -960, 2720, 2080),
      (j.lineJoin = j.lineCap = 'round'),
      (j.fillStyle = '#454c54'));
    for (let C of QUADRAS)
      (j.beginPath(), C.p.forEach((N, O) => (O ? j.lineTo(N[0], N[1]) : j.moveTo(N[0], N[1]))), j.closePath(), j.fill());
    j.strokeStyle = '#8e96a0';
    for (let C of RUAS)
      ((j.lineWidth = Math.max(7, C.w * 0.8)),
        j.beginPath(),
        C.p.forEach((N, O) => (O ? j.lineTo(N[0], N[1]) : j.moveTo(N[0], N[1]))),
        j.stroke());
    for (let [C, N] of [
      ['#151b1d', 15],
      ['#b57a4c', 9],
    ])
      for (let O of LI.L)
        ((j.strokeStyle = C), (j.lineWidth = N), j.beginPath(), O.q.forEach((ne, Q) => (Q ? j.lineTo(ne.x, ne.z) : j.moveTo(ne.x, ne.z))), j.stroke());
    j.fillStyle = '#57606a';
    for (let C of o) C.nome && j.fillRect(C.cx - 34, C.cz - 24, 68, 48);
    for (let C of r) j.fillRect(C.cx - 30, C.cz - 22, 60, 44);
    ((j.fillStyle = '#3a4248'),
      j.fillRect(-9, -41.6, 22.4, 33),
      (j.fillStyle = '#7b8794'),
      j.fillRect(-64.7, -41.6, 55.6, 53.9),
      j.fillRect(-9.2, -8.3, 18.6, 17.7));
    for (let [C, N] of [
      ['#151b1d', 19],
      ['#cdd1d6', 12],
    ]) {
      ((j.strokeStyle = C), (j.lineWidth = N), j.beginPath());
      for (let O = 0; O <= e; O += 2) {
        let ne = t[O % e];
        O ? j.lineTo(ne.x, ne.z) : j.moveTo(ne.x, ne.z);
      }
      (j.closePath(), j.stroke());
    }
  }
  let h = (j, C) => {
      let N = ((C - j + e) % e) * n,
        O = a - N;
      return N <= O ? { f: N, d: 1 } : { f: O, d: -1 };
    },
    p = (j, C) => {
      let N = j.alvo,
        O = [[j.X, j.Z]];
      if (!N) return O;
      if (N.x != null) return LI.rota(j.X, j.Z, N.x, N.z, C).o;
      let ne = h(j.ix, N.k),
        Q = Math.min(Math.round(ne.f / n), Math.round(C / n));
      for (let X = 0; X <= Q; X += 2) {
        let re = t[(((j.ix + ne.d * X) % e) + e) % e];
        O.push([re.x, re.z]);
      }
      if (Q * n >= ne.f - n * 2) {
        let X = t[N.k];
        (O.push([X.x, X.z]), N.x != null && O.push([N.x, N.z]));
      }
      return O;
    },
    A = (j, C, N) => {
      j.lineJoin = j.lineCap = 'round';
      for (let [O, ne] of [
        ['#0a0f10', N * 1.5],
        ['#f5c518', N],
      ])
        ((j.strokeStyle = O),
          (j.lineWidth = ne),
          j.beginPath(),
          C.forEach((Q, X) => (X ? j.lineTo(Q[0], Q[1]) : j.moveTo(Q[0], Q[1]))),
          j.stroke());
    },
    g = (j, C, N, O, ne) => {
      (j.save(),
        j.translate(C, N),
        j.rotate(O),
        j.beginPath(),
        j.moveTo(0, -ne),
        j.lineTo(ne * 0.72, ne * 0.8),
        j.lineTo(0, ne * 0.42),
        j.lineTo(-ne * 0.72, ne * 0.8),
        j.closePath(),
        (j.fillStyle = '#fff'),
        (j.strokeStyle = '#0a0f10'),
        (j.lineWidth = ne * 0.22),
        j.stroke(),
        j.fill(),
        j.restore());
    },
    b = (j, C, N, O, ne, Q) => {
      (j.beginPath(),
        j.arc(C, N, O, 0, 7),
        (j.fillStyle = ne),
        j.fill(),
        (j.lineWidth = O * 0.28),
        (j.strokeStyle = '#0a0f10'),
        j.stroke(),
        Q &&
          ((j.fillStyle = '#0a0f10'),
          (j.font = `900 ${(O * 1.25) | 0}px Arial`),
          (j.textAlign = 'center'),
          (j.textBaseline = 'middle'),
          j.fillText(Q, C, N + O * 0.06)));
    },
    _ = null,
    x = null,
    M = 0,
    y = null,
    v = null,
    T = 0,
    S = null,
    E = 124;
  function R(j) {
    let N = Math.min(innerWidth - 28, ((innerHeight - 28 - 40) * 2720) / 2080),
      O = (N * 2080) / 2720,
      ne = N / 2720,
      Q = v,
      X = (Ae, Me) => [(Ae - -2150) * ne, (Me - -960) * ne];
    (y.width != Math.round(N * 2) &&
      ((y.width = Math.round(N * 2)), (y.height = Math.round(O * 2)), (y.style.width = N + 'px'), (y.style.height = O + 'px')),
      Q.setTransform(2, 0, 0, 2, 0, 0),
      Q.drawImage(m, 0, 0, N, O),
      Q.save(),
      Q.scale(ne, ne),
      Q.translate(2150, 960),
      A(Q, p(j, 1e9), 20),
      Q.restore(),
      (Q.textAlign = 'center'),
      (Q.textBaseline = 'alphabetic'));
    let re = (Ae, Me, oe, ve = 10, G = '#dfe4e8', $ = -9) => {
      let [me, Z] = X(Me, oe);
      ((Q.font = `700 ${ve}px "Avenir Next",Arial`),
        (Q.lineWidth = 3),
        (Q.strokeStyle = '#0a0f10'),
        Q.strokeText(Ae, me, Z + $),
        (Q.fillStyle = G),
        Q.fillText(Ae, me, Z + $));
    };
    if (N > 520) for (let Ae of o) Ae.nome && re(Ae.nome, Ae.cx, Ae.cz, 8.5, '#aab3bb', -12);
    (r.forEach((Ae, Me) => {
      let [oe, ve] = X(Ae.cx, Ae.cz);
      (Ae.frig ? b(Q, oe, ve, 6, '#d9dde2', 'F') : b(Q, oe, ve, 6, '#4aa3ff', 'P'), re(f[Me], Ae.cx, Ae.cz, 10, '#dfe4e8', -10));
    }),
      LI.sit.forEach(Ae => {
        Ae.vila && re(Ae.vila.replace('LINHA ', 'L. '), Ae.ox, Ae.oz, 9, '#e8b48a', -6);
      }),
      re('Conc\xF3rdia', -1520, 150, 13, '#fff', 0));
    {
      let [Ae, Me] = X(-28, -15);
      (b(Q, Ae, Me, 7.5, '#ff7a3c', 'M'), re('Mec\xE2nica Real', -28, -15, 11, '#ffb38a', -12));
    }
    if (j.alvo && j.alvo.x != null && j.alvo.n != 'Oficina') {
      let [Ae, Me] = X(j.alvo.x, j.alvo.z);
      (b(Q, Ae, Me, 7, '#f5c518'), re(j.alvo.n, j.alvo.x, j.alvo.z, 11, '#f5c518', -12));
    }
    if (OUTROS)
      for (let Ae of OUTROS()) {
        let [Me, oe] = X(Ae.x, Ae.z);
        (b(Q, Me, oe, 7, Ae.c), re(Ae.n, Ae.x, Ae.z, 12, Ae.c, -12));
      }
    {
      let [Ae, Me] = X(j.X, j.Z);
      g(Q, Ae, Me, k_wE / 2 - j.psi, 8);
    }
    ((Q.font = '700 12px "Avenir Next",Arial'), (Q.fillStyle = '#dfe4e8'), (Q.textAlign = 'left'), Q.fillText('N \u2191', 10, 18));
  }
  return {
    rota: h,
    abre() {
      (this.fecha(),
        (_ = document.createElement('canvas')),
        (_.id = 'gps'),
        (_.width = _.height = E * 2),
        (_.style.cssText = `position:fixed;z-index:3;left:calc(10px + env(safe-area-inset-left,0px));top:calc(${innerHeight < 480 ? 78 : 140}px + env(safe-area-inset-top,0px));width:${E}px;height:${E}px;border-radius:50%;touch-action:none;cursor:pointer`),
        document.body.append(_),
        (x = _.getContext('2d')),
        (M = 0),
        (y = document.createElement('canvas')));
      let j = document.createElement('div');
      ((j.id = 'gpsG'),
        (j.style.cssText =
          'position:fixed;inset:0;z-index:40;background:#0b1c1ee6;display:none;flex-direction:column;align-items:center;justify-content:center;gap:10px;touch-action:none'),
        (y.style.cssText = 'border-radius:10px;box-shadow:0 0 0 2px #0a0f10'));
      let C = document.createElement('button');
      ((C.textContent = 'Fechar o mapa'),
        (C.className = 'l'),
        (C.style.cssText = 'min-height:48px;padding:10px 22px;color:#fff'),
        j.append(y, C),
        document.body.append(j),
        (v = y.getContext('2d')),
        (_.onpointerdown = N => {
          (N.preventDefault(), N.stopPropagation(), (j.style.display = 'flex'), (T = 0), S && R(S));
        }),
        (j.onpointerdown = N => {
          (N.preventDefault(), N.stopPropagation(), (j.style.display = 'none'));
        }));
    },
    fecha() {
      for (let j of ['gps', 'gpsG']) {
        let C = document.getElementById(j);
        C && C.remove();
      }
      ((_ = y = null), (S = null));
    },
    get aberto() {
      let j = document.getElementById('gpsG');
      return !!j && j.style.display != 'none';
    },
    passo(j, C) {
      if (!_) return;
      if (((S = C), this.aberto)) {
        ((T -= j), T <= 0 && ((T = 0.4), R(C)));
        return;
      }
      if (((M -= j), M > 0)) return;
      M = 0.05;
      let N = x,
        O = E,
        ne = 150 + Math.min(Math.abs(C.v), 25) * 6,
        Q = (E - 6) / ne,
        X = C.psi - k_wE / 2,
        re = Math.cos(X),
        Ae = Math.sin(X);
      (N.setTransform(1, 0, 0, 1, 0, 0),
        N.clearRect(0, 0, E * 2, E * 2),
        N.save(),
        N.beginPath(),
        N.arc(O, O, E - 3, 0, 7),
        N.clip(),
        (N.fillStyle = '#27322c'),
        N.fillRect(0, 0, E * 2, E * 2),
        N.translate(O, O),
        N.rotate(X),
        N.scale(Q, Q),
        N.translate(-C.X, -C.Z));
      {
        let oe = ne * 1.45,
          ve = Math.max(0, (C.X - oe - -2150) * 0.75),
          G = Math.max(0, (C.Z - oe - -960) * 0.75),
          $ = Math.min(m.width - ve, 2 * oe * 0.75),
          me = Math.min(m.height - G, 2 * oe * 0.75);
        $ > 1 && me > 1 && N.drawImage(m, ve, G, $, me, ve / 0.75 + -2150, G / 0.75 + -960, $ / 0.75, me / 0.75);
      }
      (C.alvo && A(N, p(C, ne * 1.6), 7.5), N.restore());
      let Me = (oe, ve, G) => {
        let $ = oe - C.X,
          me = ve - C.Z,
          Z = ($ * re - me * Ae) * Q,
          F = ($ * Ae + me * re) * Q,
          P = k_kL(Z, F),
          I = E - 15;
        if (P > I) {
          if (!G) return null;
          ((Z *= I / P), (F *= I / P));
        }
        return [O + Z, O + F];
      };
      r.forEach(oe => {
        let ve = Me(oe.cx, oe.cz);
        ve && (oe.frig ? b(N, ve[0], ve[1], 12, '#d9dde2', 'F') : b(N, ve[0], ve[1], 12, '#4aa3ff', 'P'));
      });
      {
        let oe = Me(-28, -15, 1);
        b(N, oe[0], oe[1], 14, '#ff7a3c', 'M');
      }
      if (C.alvo && C.alvo.x != null && C.alvo.n != 'Oficina') {
        let oe = Me(C.alvo.x, C.alvo.z, 1);
        b(N, oe[0], oe[1], 13, '#f5c518');
      }
      if (OUTROS)
        for (let oe of OUTROS()) {
          let ve = Me(oe.x, oe.z, 1);
          b(N, ve[0], ve[1], 13, oe.c, oe.n[0].toUpperCase());
        }
      (g(N, O, O, 0, 13), N.beginPath(), N.arc(O, O, E - 3, 0, 7), (N.lineWidth = 5), (N.strokeStyle = '#0b1c1e'), N.stroke());
      {
        let oe = O + Ae * (E - 13),
          ve = O - re * (E - 13);
        (b(N, oe, ve, 10, '#0b1c1e'),
          (N.fillStyle = '#fff'),
          (N.font = '900 13px Arial'),
          (N.textAlign = 'center'),
          (N.textBaseline = 'middle'),
          N.fillText('N', oe, ve + 1));
      }
    },
  };
}
let AMIG = null,
  OUTROS = null,
  FROTA = null;
/* modelo leve de um caminhao da frota, com a carreta da viagem */
const mFR = new Map();
function moldeFrota(c, cr, cg, tex) {
  const cav = /^(fnm210|p93c|jacare|s113)$/.test(c.mod),
    k = [c.id, c.mod, c.gr || 0, c.corNova || c.cor, cav ? cr : cg, MARCA.m, JSON.stringify(c.vis || 0)].join();
  if (mFR.has(k)) return mFR.get(k);
  mFR.size > 5 && mFR.delete(mFR.keys().next().value);
  let M = null;
  try {
    const me = cav ? k_x1(c.mod, c.corNova || c.cor) : k_J2(c.mod, c.corNova || c.cor),
      F = me.userData;
    !cav && (c.gr || c.mod == 'p93t') && k__1(me, tex, 0, c.gr || 0, MARCA.m);
    !cav && !c.gr && vesteMarca(me, MARCA.m);
    !cav && cg && ABERTA[c.mod] && cargaAberta(me, c.mod, cg, 1, tex);
    medePorta(me);
    c.vis && enfeita(me, c.vis, cav);
    const luz = pontosLuz(me);
    let L = F.length, cx = 0, U = null, V = 0;
    if (cav && cr) {
      U = criaCarreta(cr, { tex, fr: 'rodo', liv: 0, mc: MARCA.m });
      V = { s113: 1.95, p93c: 1.88 }[c.mod] || 1.72;
      c.vis && (c.vis.s && frase(U, c.vis.s), c.vis.l && lameira(U, c.vis, U.userData.xl));
      U.userData.pe && (U.userData.pe.position.y = 0);
      ((L = F.length / 2 + V + 13.2), (cx = (F.length / 2 - (V + 13.2)) / 2), (luz.r = null));
    } else if (c.mod == 'p93t') ((L = 9.45), (cx = -1.35));
    const um = o => {
      const I = [];
      o.updateMatrixWorld(!0);
      o.traverse(q => q.isInstancedMesh && I.push(q));
      const enf = destaca(o),
        G = juntaRodando([o]);
      enf.length && G.add(...enf);
      for (const q of I) (q.matrixWorld.decompose(q.position, q.quaternion, q.scale), G.add(q));
      G.userData.pronto = 1;
      return G;
    };
    const G = U ? ((U.position.x = 0), articulado(um(me), um(U), V)) : um(me);
    const ad = adesivo(c.mod);
    ad && G.add(ad);
    M = leveLonge({ luz, G, L, W: cr && cav ? 2.6 : F.width, cx, V, Lc: F.length, v: 15, tipo: cav && cr ? 2 : 1 });
  } catch (e) {
    console.warn('frota', e);
  }
  mFR.set(k, M);
  return M;
}
let k_b6 = Math.hypot;
/* Junta o caminhao por material deixando as rodas de fora, uma peca por eixo, para elas girarem.
   Vale para as rodas do caminhao (userData.wheels) e as da carreta (userData.est). */
function juntaRodando(L) {
  const E = new Map(), ja = new Set(), v = new THREE.Vector3();
  for (const a of L) {
    a.updateMatrixWorld(!0);
    a.traverse(o => {
      const u = o.userData, R = [];
      for (const w of Array.isArray(u.wheels) ? u.wheels : []) {
        const r = w.userData.R || u.wheelR || 0.5;
        R.push([w, r]);
        // segundo eixo de tras pendurado na roda do primeiro: vira um eixo so dele
        for (const c of w.children) c.name == 'truque' && R.push([c, r]);
      }
      for (const k in u.est || {}) for (const n of ['rext', 'rint', 'tambor', 'cubo']) u.est[k] && u.est[k][n] && u.est[k][n].isObject3D && R.push([u.est[k][n], 0.52]);
      for (const [w, r] of R) {
        if (ja.has(w) || !w.visible || !w.parent) continue;
        (ja.add(w), v.setFromMatrixPosition(w.matrixWorld));
        const k = Math.round(v.x * 4);
        (E.has(k) || E.set(k, []), E.get(k).push({ w, r, x: v.x, y: v.y, M: w.matrixWorld.clone() }));
      }
    });
  }
  const S = [];
  for (const W of E.values()) for (const q of W) q.w.removeFromParent();
  for (const W of E.values()) {
    const g = new THREE.Group(), n = W.length, cx = W.reduce((a, q) => a + q.x, 0) / n, cy = W.reduce((a, q) => a + q.y, 0) / n;
    for (const { w, M } of W) (w.removeFromParent(), (w.matrixAutoUpdate = !1), w.matrix.copy(M), g.add(w));
    const j = juntaPorMaterial([g]), e = new THREE.Group();
    for (const m of [...j.children]) (m.geometry.translate(-cx, -cy, 0), e.add(m));
    (e.position.set(cx, cy, 0), (e.name = 'eixo'), (e.userData.R = W[0].r), S.push(e));
  }
  const G = juntaPorMaterial(L);
  S.length && G.add(...S);
  return G;
}
// cavalo e carreta em pecas separadas: a carreta dobra no engate, que e o zero dela
function articulado(cav, rb, V) {
  const G = new THREE.Group();
  rb.position.x = 0;
  const A = cav.isGroup && cav.userData.pronto ? cav : juntaRodando([cav]), B = rb.userData.pronto ? rb : juntaRodando([rb]);
  ((B.position.x = -V), (B.name = 'reb'), G.add(A, B));
  return G;
}
let k_Ov = (t, e, n) => (t < e ? e : t > n ? n : t);
let k_FL = new THREE.MeshStandardMaterial({ vertexColors: !0, roughness: 0.55, metalness: 0.2 });
function juntaPorMaterial(t) {
  let e = new Map(),
    n = new THREE.Group();
  for (let a of t)
    (a.updateMatrixWorld(!0),
      a.traverse(i => {
        if (
          !i.isMesh ||
          i.isInstancedMesh ||
          Array.isArray(i.material) ||
          !i.geometry.attributes.position ||
          !i.geometry.attributes.normal ||
          i.name == 'forro'
        )
          return;
        for (let d = i; d; d = d.parent) if (!d.visible) return;
        {
          let d = i.geometry;
          if ((d.boundingSphere || d.computeBoundingSphere(), d.boundingSphere.radius * i.matrixWorld.getMaxScaleOnAxis() < 0.16)) return;
        }
        let r = i.geometry;
        r = r.index ? r.toNonIndexed() : r.clone();
        let o = r.attributes.position.count;
        for (let d of Object.keys(r.attributes)) /^(position|normal|uv|color)$/.test(d) || r.deleteAttribute(d);
        r.morphAttributes = {};
        for (let [d, u, f] of [
          ['uv', 2, 0],
          ['color', 3, 1],
        ]) {
          let m = r.attributes[d];
          if (!m || m.itemSize != u || !(m.array instanceof Float32Array) || m.isInterleavedBufferAttribute) {
            let h = new Float32Array(o * u);
            if (m && m.itemSize >= u) for (let p = 0; p < o; p++) for (let A = 0; A < u; A++) h[p * u + A] = m.getComponent(p, A);
            else h.fill(f);
            r.setAttribute(d, new THREE.BufferAttribute(h, u));
          }
        }
        if ((r.applyMatrix4(i.matrixWorld), i.matrixWorld.determinant() < 0))
          for (let d in r.attributes) {
            let u = r.attributes[d].array,
              f = r.attributes[d].itemSize;
            for (let m = 0; m < o; m += 3)
              for (let h = 0; h < f; h++) {
                let p = (m + 1) * f + h,
                  A = (m + 2) * f + h,
                  g = u[p];
                ((u[p] = u[A]), (u[A] = g));
              }
          }
        let s = i.material,
          c = !s.map && !s.transparent && s.color;
        if (c) {
          let d = r.attributes.color.array,
            u = s.vertexColors;
          for (let f = 0; f < o; f++)
            ((d[f * 3] = (u ? d[f * 3] : 1) * s.color.r),
              (d[f * 3 + 1] = (u ? d[f * 3 + 1] : 1) * s.color.g),
              (d[f * 3 + 2] = (u ? d[f * 3 + 2] : 1) * s.color.b));
        }
        let l = c ? 'liso' : s.uuid;
        (e.has(l) || e.set(l, { m: c ? k_FL : s, l: [] }), e.get(l).l.push(r));
      }));
  for (let a of e.values()) {
    let i = null;
    try {
      i = mergeGeometries(a.l);
    } catch {}
    for (let o of a.l) o.dispose();
    if (!i) continue;
    a.m === k_FL && (i = raleia(i, 0.008));
    let r = new THREE.Mesh(i, a.m);
    ((r.castShadow = !0), (r.receiveShadow = !1), n.add(r));
  }
  return n;
}
let moldesT = null;
function moldes({ tex: d, LEVE: u }) {
  if (moldesT) return moldesT;
  let h = Math.random,
    sm = Math.floor((Date.now() - 108e5) / 864e5) * 7919,
    // sorteio pelo dia: a mesma turma de carros em todos os aparelhos
    hd = () => ((sm = (sm * 16807 + 11) % 2147483647), sm / 2147483647),
    p = ve => ve[(hd() * ve.length) | 0],
    CAT = [], DIA = new Set(),
    A = u
      ? [
          ['besouro', '#d9c7a0'],
          ['kadett', '#8c2f2a'],
          ['palio', '#c9ccd0'],
          ['corcel', '#3e6a8c'],
        ]
      : [
          ['besouro', '#d9c7a0'],
          ['besouro', '#3f7f5a'],
          ['kombi', '#e6e2d6'],
          ['kadett', '#8c2f2a'],
          ['f147', '#d9a520'],
          ['corcel', '#3e6a8c'],
          ['delrey', '#5a5f66'],
          ['palio', '#c9ccd0'],
          ['omega', '#23282b'],
          ['opala', '#7a2b2b'],
        ],
    // '*r' graneleiro, '*v' frangueiro cheio, '*l' carroceria aberta com lona, '*o' com a carga a vista, '*f' bau frigorifico
// no celular entram so alguns por vez, para caber na memoria: cada dia que abre o jogo e uma turma diferente
    alguns = (n, sempre, L) => {
      CAT.push(...L.map(q => JSON.stringify(q)));
      const a = L.filter(q => q[2] == sempre), o = [p(a)];
      for (let i = 0; o.length < n && i < 60; i++) { const q = p(L); o.some(k => k[2] == q[2]) || o.push(q); }
      for (const q of o) DIA.add(JSON.stringify(q));
      return u ? o : L;
    },
    g = alguns(3, '*v', [
          ['p93t', '#ecebe4', 'racao'],
          ['p93t', '#2c5a86', 'porc'],
          ['p93t', '#d9d4c4', 'fria', 'sadia'],
          ['p93t', '#17663c', 'fria', 'coperdia'],
          ['p93t', '#a3191a', '*v', 'sadia'],
          ['m1113b', '#e6b01e', '*v', 'sadia'],
          ['fnm180', '#8a2f2a', '*p', 'sadia', 'suino'],
          ['m1113b', '#e9e6dc', '*p', 'sadia', 'leitao'],
          ['fnm180', '#2f6b3f', '*r'],
          ['m1113b', '#2c5a86', '*r'],
          ['f4000', '#3f7f5a', '*o', 'sadia', 'saco'],
          ['fnm', '#7d2a2a', '*l', 'sadia', '#1f5f9e', ['CONCÓRDIA', 'SEGUE EM PAZ']],
          ['m1113', '#d9641a', '*l', 'sadia', '#e07a1f', ['BOA VIAGEM', 'IRMÃOS DA ESTRADA']],
          ['fnm', '#1f5fa8', '*o', 'sadia', 'tora'],
        ]),
    b = alguns(2, 'gran', [
          ['m1113', '#6fa9c4', 'porc'],
          ['s113', '#2c5a86', 'gran', 'sadia', '#1f5f9e', ['153', 'NORTE A SUL']],
          ['jacare', '#e6b01e', 'gran', 'sadia', '#e07a1f', ['DEUS É FIEL', 'CONCÓRDIA SC']],
          ['jacare', '#b8482e', 'fria', 'sadia'],
          ['s113', '#17663c', 'fria', 'coperdia'],
          ['fnm210', '#7d2a2a', 'frango', 'sadia'],
          ['fnm210', '#3d6e52', 'tanq'],
          ['s113', '#15181a', 'gran', 'sadia', '#22282b', ['BRUTO', 'RUMO AO OESTE']],
        ]),
    _ = (ve, G, $, mc = 'sadia', cl, lt) => {
      try {
        if (!ve) {
          let U = criaCarreta($, { tex: d, fr: 'rodo', liv: 0 });
          return { G: juntaPorMaterial([U]), L: 14, W: 2.6, cx: -6.1, v: 0, tipo: 2 };
        }
        if (ve == 'p93t') {
          let U = k_eA(G, $ == '*v' ? 'frango' : $, d, null, mc);
          ($ == '*v' || $ == 'porc') && solidifica(U);
          return { luz: pontosLuz(U), G: juntaRodando([U]), L: 9.45, W: 2.5, cx: -1.35, v: 16.5, tipo: 1, rac: $ == 'racao', porc: $ == 'porc' };
        }
        let me = $ && $[0] == '*' ? k_J2(ve, G) : k_x1(ve, G),
          Z = [me],
          F = me.userData,
          P = F.length,
          I = 0,
          luz = pontosLuz(me);
        if ($ == '*c') return (criaGuincho(me, G), { luz, G: juntaRodando(Z), L: P, W: F.width, cx: 0, v: 15, tipo: 1 });
        if ($ == '*p') return (k__1(me, d, 0, 4, mc), me.userData.frg(1, cl), solidifica(me), { luz, G: juntaRodando(Z), L: P, W: F.width, cx: 0, v: 16, tipo: 1, porc: 1 });
        if ($ == '*v') return (k__1(me, d, 0, 2, mc), me.userData.frg(1), solidifica(me), { luz, G: juntaRodando(Z), L: P, W: F.width, cx: 0, v: 16.5, tipo: 1 });
        if ($ == '*o' || $ == '*l') {
          const a = ABERTA[ve];
          $ == '*o' ? (cargaAberta(me, ve, cl, 1, d), solidifica(me)) : me.add(lonaAlta([a[0] + 0.02, a[1] - 0.05, a[2] + 0.08, a[4] - 0.12, a[4] + 1.25], cl, lt, d));
        }
        if ($ == '*r') return (k__1(me, d), { luz, G: juntaRodando(Z), L: P, W: F.width, cx: 0, v: 16.5, tipo: 1, rac: 1 });
        if ($ && $[0] != '*') {
          let U = criaCarreta($, { tex: d, fr: 'rodo', liv: 0, mc }),
            V = { jacare: 1.72, s113: 1.72, fnm210: 1.6, m1113: 1.72 }[ve] || 1.7;
          ((U.position.x = -V), U.userData.pe && (U.userData.pe.position.y = 0), Z.push(U));
          ($ == 'frango' || $ == 'porc') && (U.userData.frg(1), solidifica(U));
          // graneleira rodando carregada: lona alta amarrada
          cl && (U.userData.lona && U.userData.lona.removeFromParent(), U.add(lonaAlta([k_pa + 0.05, k_mi - 0.05, 1.3, 2.35, 4.05], cl, lt, d)));
          return (
            (P = F.length / 2 + V + 13.2),
            (I = (F.length / 2 - (V + 13.2)) / 2),
            // a lanterna e da carreta, no fim do conjunto
            { luz: { ...luz, r: null }, G: articulado(me, U, V), V, Lc: F.length, L: P, W: 2.6, cx: I, v: 15.5, tipo: 2, porc: $ == 'porc' }
          );
        }
        let w = juntaRodando(Z);
        for (let U of [me]) U.traverse(V => V.isMesh && V.geometry.dispose());
        return {
          luz,
          G: w,
          L: P,
          W: F.width,
          cx: 0,
          v: /^(f4000|m1113b|fnm)$/.test(ve) ? 17 : 21 + h() * 3,
          tipo: /^(f4000|m1113b|fnm)$/.test(ve) ? 1 : 0,
        };
      } catch {
        return null;
      }
    },
    CARD = [['besouro', '#d9c7a0'], ['kadett', '#8c2f2a'], ['palio', '#c9ccd0'], ['corcel', '#3e6a8c']].map(q => JSON.stringify(q)),
    // sa: pintado de Sadia, nao entra na fila da Coperdia
    pinta = ve => {
      let G = _(...ve);
      const ck = JSON.stringify(ve), ca = CARD.indexOf(ck);
      G && ((G.id = ca >= 0 ? ca : 10 + CAT.indexOf(ck)), (G.dia = ca >= 0 || DIA.has(ck) ? 1 : 0));
      G && (G.sa = /p93t/.test(ve[0]) || /\*r|\*p|porc|racao/.test(ve[2] || '') ? 1 : 0);
      return G;
    },
    x = A.map(pinta).filter(Boolean).map(leveLonge),
    M = g.map(pinta).filter(Boolean).map(leveLonge),
    y = b.map(pinta).filter(Boolean).map(leveLonge),
    v = (u ? ['fria'] : ['fria', 'gran', 'side']).map(ve => _(null, null, ve)).filter(Boolean).map(leveLonge),
    T = { cacM: leveLonge(_('m1113b', '#e3aa1c', '*c')), cacF: leveLonge(_('fnm180', '#e3aa1c', '*c')) };
  return (moldesT = { h, p, x, M, y, v, T });
}
function criaTransito({ W: t, P: e, tg: n, nr: a, N: i, ds: r, LT: o, CH: s, AL: c, naCidade: l, tex: d, LEVE: u, filas: f, parados: m }) {
  let { h, p, x, M, y, v, T } = moldes({ tex: d, LEVE: u }),
    S = new Uint8Array(i),
    E = new Float32Array(i);
  for (let ve = 0; ve < i; ve++) {
    S[ve] = l(e[ve].x, e[ve].z) ? 1 : 0;
    let G = (ve + 5) % i;
    E[ve] = Math.abs(n[ve].x * n[G].z - n[ve].z * n[G].x) / (5 * r);
  }
  // rampa: subida positiva no sentido da estrada
  let RP = new Float32Array(i);
  for (let ve = 0; ve < i; ve++) {
    let G = (ve + 6) % i,
      $ = (ve - 6 + i) % i;
    RP[ve] = (c(e[G].x, e[G].z) - c(e[$].x, e[$].z)) / (12 * r);
  }
  let R = (ve, G) => {
      let $ = (((ve / r) % i) + i) % i,
        me = $ | 0,
        Z = $ - me,
        F = e[me],
        P = e[(me + 1) % i],
        I = n[me],
        w = n[(me + 1) % i],
        U = a[me];
      return (
        (G.x = F.x + (P.x - F.x) * Z),
        (G.z = F.z + (P.z - F.z) * Z),
        (G.tx = I.x + (w.x - I.x) * Z),
        (G.tz = I.z + (w.z - I.z) * Z),
        (G.nx = U.x),
        (G.nz = U.z),
        (G.i = me),
        G
      );
    },
    j = {},
    C = (ve, G, $) => ((((ve - G) * $) % o) + o) % o,
    N = [],
    O = (ve, G, $) => {
      let me = ve.G.clone();
      ((me.rotation.order = 'YXZ'), t.add(me));
      let Z = {
        g: me,
        M: ve,
        s: G,
        d: $,
        lat: 2,
        latT: 2,
        v: ve.v * 0.8,
        vm: ve.v * (0.9 + h() * 0.2),
        modo: 0,
        site: null,
        t: 0,
        bz: 0,
        ult: 0,
        pres: 0,
        x: 0,
        z: 0,
        hx: 1,
        hz: 0,
        vis: 1,
      };
      return (N.push(Z), Z);
    };
  {
    let ve = u ? 10 : 16,
      G = u ? 6 : 9,
      $ = u ? 6 : 7,
      me = ve + G + $,
      Z = 0,
      F = () => ((Z++ + h() * 0.6) / me) * o,
      P = [];
    for (let I = 0; I < ve; I++) P.push(x);
    for (let I = 0; I < G; I++) P.push(M);
    for (let I = 0; I < $; I++) P.push(y);
    P.sort(() => h() - 0.5);
    for (let I of P) I.length && O(p(I), F(), h() < 0.5 ? 1 : -1);
  }
  let ne = (f || []).map(ve => ({ s: ve.k * r, max: ve.max || 3, l: [], t: 8 + h() * 20, n: ve.n })),
    Q = (ve, G) => (((ve.s - (15 + G * 22)) % o) + o) % o;
  if (y.length || M.length)
    for (let ve of ne)
      for (let G = 0; G < Math.min(ve.max, u ? 1 : 2); G++) {
        let me = y.filter(Z => !Z.sa || !/Cop.rdia/.test(ve.n)),
          $ = O(p(me.length ? me : y.length ? y : M), Q(ve, G), 1);
        (($.modo = 1), ($.site = ve), ($.lat = $.latT = 9.4), ($.v = 0), ve.l.push($));
      }
  let X = [];
  {
    let ve = 0;
    for (let G of m || []) {
      if (/^(rig|toco|solta)$/.test(G.t) && u && ve++ % 2) continue;
      let me =
        (G.t == 'racao'
          ? p(M.filter(F => F.rac))
          : G.t == 'porc'
            ? p([...y.filter(F => F.porc), ...M.filter(F => F.porc)])
            : G.t == 'rig'
              ? p(y)
              : G.t == 'toco'
                ? p(M)
                : G.t == 'solta'
                  ? p(v)
                  : G.t == 'fria'
                    ? v[0]
                    : T[G.t]) || null;
      if (!me) continue;
      let Z = me.G.clone();
      (Z.position.set(G.x, s + c(G.x, G.z), G.z), (Z.rotation.y = G.a), t.add(Z), X.push({ g: Z, x: G.x, z: G.z, v: 1, a: G.a, M: me }));
    }
  }
  let re = 0,
    PL = null,
    Ae = null;
  function Me(ve, G) {
    let $ = performance.now() / 1e3,
      me = k_Ov($ - re, 0, 0.1);
    if (((re = $), !me)) return;
    Ae = G || null;
    // o jogador tambem conta para quem quer ultrapassar
    PL = null;
    if (Ae && Ae.ix != null) {
      let P = e[Ae.ix],
        I = a[Ae.ix],
        w = (Ae.X - P.x) * I.x + (Ae.Z - P.z) * I.z;
      Math.abs(w) < 5.5 && (PL = { s: Ae.ix * r, d: Ae.hx * n[Ae.ix].x + Ae.hz * n[Ae.ix].z > 0 ? 1 : -1, L: Ae.L, par: Math.abs(w) > 2.9 && Math.abs(Ae.v) < 0.5 ? 1 : 0 });
    }
    let Z = ve.position.x,
      F = ve.position.z,
      P = u ? 300 : 420;
    for (let I of X) {
      let w = k_b6(I.x - Z, I.z - F) < P;
      w != I.v && ((I.v = w), (I.g.visible = w));
      w && trocaLonge(I.g, k_b6(I.x - Z, I.z - F));
    }
    for (let I of ne) {
      I.t -= me;
      let w = I.l[0];
      if (I.t < 0 && w && w.v < 0.2 && C(Q(I, 0), w.s, 1) < 1.5) {
        let U = 1;
        for (let V of N)
          if (V !== w && V.d == 1 && V.modo == 0) {
            let k = C(w.s, V.s, 1);
            (k < 45 || k > o - 14) && (U = 0);
          }
        U ? (I.l.shift(), (w.modo = 2), (w.latT = 2), (w.site = null), (I.t = 22 + h() * 26)) : (I.t = 2);
      }
    }
    for (let I of N) {
      let w = I.M;
      R(I.s, j);
      let U = j.i,
        V = I.vm;
      // caminhao carregado sobe devagar e desce segurando
      if (w.tipo) {
        let sb = RP[U] * I.d;
        sb > 0.02 && (V *= Math.max(w.tipo == 2 ? 0.36 : 0.52, 1 - sb * (w.tipo == 2 ? 7 : 5)));
        sb < -0.03 && (V *= w.tipo == 2 ? 0.68 : 0.82);
      }
      (S[U] && (V = Math.min(V, 10.5)), (V = Math.min(V, Math.sqrt(2.6 / (E[U] + 0.0015)))));
      let k = V;
      if (I.modo == 0 && I.d == 1 && w.tipo > 0) {
        for (let Ee of ne)
          if (Ee.l.length < Ee.max && I.nao != Ee && !(w.sa && /Cop.rdia/.test(Ee.n))) {
            let pe = C(Q(Ee, Ee.l.length), I.s, 1);
            pe > 40 && pe < 120 && (h() < 0.55 ? ((I.modo = 1), (I.site = Ee), (I.latT = 9.4), Ee.l.push(I)) : (I.nao = Ee));
          }
      }
      if (I.modo == 1) {
        let Ee = I.site,
          pe = Ee.l.indexOf(I),
          Ue = C(Q(Ee, pe), I.s, 1),
          He = Ue > o / 2 ? 0 : Ue;
        ((k = Math.min(V, 8, Math.sqrt(2 * 1.3 * Math.max(0, He - 0.3)))), He < 60 ? (I.latT = 9.4) : (I.latT = 2));
      }
      I.modo == 2 && ((k = Math.min(k, 9)), Math.abs(I.lat - 2) < 0.25 && ((I.modo = 0), (I.nao = null)));
      let q = 1e9,
        qv = 0,
        K = 0;
      for (let Ee of N)
        if (Ee !== I && Ee.d == I.d && Math.abs(Ee.lat - I.lat) < 2.6) {
          let pe = C(Ee.s, I.s, I.d) - (Ee.M.L / 2 - Ee.M.cx) - (w.L / 2 + w.cx);
          pe < q && ((q = pe), (K = Ee.v), (qv = Ee));
        } else if (Ee !== I && Ee.d != I.d && (Ee.ult || I.ult) && Math.abs(Ee.lat + I.lat) < 2.4) {
          // de frente com quem esta ultrapassando: os dois freiam
          let pe = C(Ee.s, I.s, I.d) - (Ee.M.L / 2 + Math.abs(Ee.M.cx)) - (w.L / 2 + Math.abs(w.cx));
          pe < 90 && pe / 2 < q && ((q = pe / 2), (K = 0));
        }
      // caminhao parado no acostamento: desvia um pouco e passa
      if (PL && I.modo == 0 && !I.ult) {
        let Ee = C(PL.s, I.s, I.d);
        PL.par && PL.d == I.d && (Ee < 45 || Ee > o - PL.L / 2 - w.L / 2 - 3) ? (I.latT = 0.5) : I.latT == 0.5 && (I.latT = 2);
      } else !PL && I.latT == 0.5 && (I.latT = 2);
      if (Ae) {
        let Ee = Ae.X - I.x,
          pe = Ae.Z - I.z,
          Ue = Ee * I.hx + pe * I.hz,
          He = -Ee * I.hz + pe * I.hx;
        if (Ue > 0 && Ue < 70 && Math.abs(He) < 2.4 + Math.min(1.2, Ue * 0.02)) {
          let Ve = Ue - (w.L / 2 + w.cx) - Ae.L / 2;
          (Ve < q && ((q = Ve), (qv = 1), (K = Math.max(0, Ae.v * (Ae.hx * I.hx + Ae.hz * I.hz)))),
            Ve < 9 &&
              I.v < 0.6 &&
              ((I.bz += me),
              I.bz > 3.5 && Ae.ef && ((I.bz = -4 - h() * 5), Ae.ef('buzina', { tipo: w.tipo ? 'sc113' : 'ohv', dur: 0.5 }))));
        } else I.bz = Math.min(0, I.bz);
      }
      if (I.modo == 0 && w.tipo < 2) {
        let Ee = pe => (((U + I.d * pe) % i) + i) % i;
        if (I.ult) {
          k = V * (w.tipo ? 1.15 : 1.35);
          let pe = 1,
            Ue = 0;
          for (let He of N)
            if (He !== I)
              if (He.d == I.d) {
                if (Math.abs(He.lat - 2) < 1.4) {
                  let Ve = C(He.s, I.s, I.d);
                  (Ve < He.M.L / 2 - He.M.cx + (w.L / 2 + w.cx) + 3 || Ve > o - (w.L / 2 - w.cx) - (He.M.L / 2 + He.M.cx) - 7) && (pe = 0);
                }
              } else C(He.s, I.s, I.d) < 130 && (Ue = 1);
          if (PL)
            if (PL.d == I.d) {
              let Ve = C(PL.s, I.s, I.d);
              (Ve < PL.L / 2 + (w.L / 2 + w.cx) + 8 || Ve > o - (w.L / 2 - w.cx) - PL.L - 8) && (pe = 0);
            } else C(PL.s, I.s, I.d) < 140 && (Ue = 1);
          // so termina depois de passar quem estava na frente
          I.tu = (I.tu || 0) + me;
          if (I.ult == 1) {
            let Ve = I.av == 1 ? (PL ? C(PL.s, I.s, I.d) : o) : I.av ? C(I.av.s, I.s, I.d) : o;
            Ve < o / 2 && (I.tu < 16 ? (pe = 0) : (I.ult = 2));
          }
          // so volta para a mao quando cabe; com gente vindo e sem vaga, freia e entra atras
          pe ? ((I.ult = 0), (I.latT = 2)) : (Ue || S[Ee(25)] || I.ult == 2) && ((I.ult = 2), (k = Math.min(k, Math.max(2.5, V * 0.45))));
        } else if ((q < 16 && K < V - 3 && !S[U] && E[U] < 0.0045 ? (I.pres = (I.pres || 0) + me) : (I.pres = 0), I.pres > 4)) {
          let pe = !S[Ee(40)] && !S[Ee(90)] && E[Ee(40)] < 0.0045 && E[Ee(80)] < 0.0045;
          if ((PL && PL.d != I.d && C(PL.s, I.s, I.d) < 420 && (pe = 0), pe))
            for (let Ue of N) Ue !== I && (Ue.d != I.d ? C(Ue.s, I.s, I.d) < 400 || Ue.ult && C(Ue.s, I.s, I.d) < 700 : Ue.ult || (Ue !== qv && C(Ue.s, qv == 1 ? PL ? PL.s : I.s : qv.s, I.d) < 26 + w.L + Ue.M.L)) && (pe = 0);
          if (pe)
            for (let Ue of ne) {
              let He = C(Ue.s, I.s, I.d);
              (He < 200 || He > o - 80) && (pe = 0);
            }
          ((I.pres = pe ? 0 : 2), pe && ((I.ult = 1), (I.tu = 0), (I.av = qv), (I.latT = -2)));
        }
      }
      if (q < 1e8) {
        let Ee = 3 + I.v * 1.15;
        ((k = Math.min(k, Math.max(0, K + (q - Ee) * 0.55))), q < 1.2 && (k = 0));
      }
      ((I.v += k_Ov((k - I.v) * 1.6, -6.5, w.tipo == 2 ? 0.75 : w.tipo ? 1.1 : 1.9) * me),
        I.v < 0 && (I.v = 0),
        (I.s = (((I.s + I.d * I.v * me) % o) + o) % o),
        (I.lat += k_Ov(I.latT - I.lat, -1, 1) * Math.min(1, me * (0.35 + I.v * 0.09))),
        R(I.s, j));
      let Y = j.tx * I.d,
        fe = j.tz * I.d,
        J = j.x + j.nx * I.lat * I.d,
        de = j.z + j.nz * I.lat * I.d;
      ((I.x = J), (I.z = de), (I.hx = Y), (I.hz = fe));
      let Te = k_b6(J - Z, de - F) < P;
      if ((Te != I.vis && ((I.vis = Te), (I.g.visible = Te)), !Te)) continue;
      trocaLonge(I.g, k_b6(J - ve.position.x, de - ve.position.z));
      let ze = c(J, de),
        rt = w.L * 0.35;
      (I.g.position.set(J, s + ze, de),
        (I.g.rotation.y = Math.atan2(-fe, Y)),
        (I.g.rotation.z = S[U] ? Math.atan2(c(J + Y * rt, de + fe * rt) - c(J - Y * rt, de - fe * rt), rt * 2) : 0));
    }
  }
  return {
    passo: Me,
    M: x,
    parados: X,
    perto: (ve, G, $) => {
      let me = [];
      for (let Z of N)
        if (Z.vis && k_b6(Z.x - ve, Z.z - G) < $ + Z.M.L) {
          let F = Z.M.cx;
          me.push({ x: Z.x + Z.hx * F, z: Z.z + Z.hz * F, tx: Z.hx, tz: Z.hz, hl: Z.M.L / 2, hw: Z.M.W / 2 + 0.05, v: Z });
        }
      return me;
    },
    get n() {
      return N.length;
    },
    V: N,
    PAR: X,
    tris: () =>
      [...x, ...M, ...y, ...v, T.cacM, T.cacF].filter(Boolean).map(ve => {
        let G = 0;
        return (
          ve.G.traverse($ => {
            $.isMesh && (G += $.geometry.attributes.position.count / 3);
          }),
          Math.round(G / 1e3)
        );
      }),
  };
}
let k_Pr = (t, e, n) => (t < e ? e : t > n ? n : t);
let k_vi = Math.PI;
let k_qs = Math.random;
let k_Dv = THREE.Vector3;
let k_Zs = t => document.getElementById(t);
let k_IL = PONTOS_ESTRADA;
let k_Bv = 8;
let k_zi = -0.11;
/* caminhao do transito e estacionado: de longe usa um molde reduzido, com os pontos juntados
   numa grade de 5 cm. De perto e o mesmo de sempre. */
const feitoL = new WeakMap();
function reduz(g) {
  if (feitoL.has(g)) return feitoL.get(g);
  const P = g.attributes.position,
    Nn = g.attributes.normal,
    ix = g.index,
    n = ix ? ix.count : P.count,
    q = 1 / 0.05,
    vist = new Set(),
    idx = [],
    pega = k => {
      const i = ix ? ix.getX(k) : k;
      return [i, (Math.round(P.getX(i) * q) + 2048) * 16777216 + (Math.round(P.getY(i) * q) + 2048) * 4096 + Math.round(P.getZ(i) * q) + 2048];
    };
  for (let k = 0; k < n; k += 3) {
    const [a, A] = pega(k),
      [b, B] = pega(k + 1),
      [c, C] = pega(k + 2);
    if (A == B || B == C || A == C) continue;
    const id = [A, B, C].sort((u, v) => u - v).join();
    if (vist.has(id)) continue;
    vist.add(id);
    idx.push(a, b, c);
  }
  const f = new THREE.BufferGeometry();
  // usa os mesmos pontos do original: so a lista de triangulos ocupa memoria
  for (const nm in g.attributes) f.setAttribute(nm, g.attributes[nm]);
  f.setIndex(new THREE.BufferAttribute(P.count > 65535 ? new Uint32Array(idx) : new Uint16Array(idx), 1));
  g.boundingSphere || g.computeBoundingSphere();
  f.boundingSphere = g.boundingSphere.clone();
  feitoL.set(g, f);
  return f;
}
function leveLonge(m) {
  if (!m || m.G.userData.lod) return m;
  const L = [];
  m.G.traverse(o => o.isMesh && !Array.isArray(o.material) && !o.geometry.attributes.position.isInterleavedBufferAttribute && o.geometry.attributes.position.count > 15e3 && L.push(o));
  for (const o of L) {
    const f = new THREE.Mesh(reduz(o.geometry), o.material);
    (f.position.copy(o.position), f.quaternion.copy(o.quaternion), f.scale.copy(o.scale));
    ((f.visible = false), (f.userData.longe = 1), (o.userData.perto = 1), o.parent.add(f));
  }
  m.G.userData.lod = L.length ? 1 : 0;
  return m;
}
function trocaLonge(g, d) {
  if (!g.userData.lod) return;
  const a = g.userData.lg ? d > 62 : d > 70;
  if (a == !!g.userData.lg) return;
  g.userData.lg = a;
  g.traverse(o => (o.userData.longe ? (o.visible = a) : o.userData.perto && (o.visible = !a)));
}
function criaRua({ cena: t, tex: e, PES: n, PT: a }) {
  let i = new THREE.Group();
  t.add(i);
  MR = criaRegiao({ cena: t, tex: e, CH: k_zi, LEVE: !MAX, noite: () => (window.oficina && oficina.NOITE ? oficina.NOITE.k : 0), amigos: () => (OUTROS ? OUTROS() : []) });
  let guard = null,
    LU = criaLugares(MR),
    b2 = null,
    vMr = '';
  // some com o mapa antigo, menos a oficina e o patio dela
  let trocaMapa = lig => {
    if (lig) {
      guard = [];
      for (let c of i.children) {
        if (c.userData.din) continue; // seta, carreta, cano e blitz servem nos dois mapas
        // a calcada da frente da oficina continua
        if (c.userData.fica == null) {
          let b = new THREE.Box3().setFromObject(c);
          c.userData.fica = b.min.x > 5 && b.max.x < 16 && b.min.z > -12 && b.max.z < 12 ? 1 : 0;
        }
        guard.push([c, c.visible]);
        if (c.userData.fica) continue;
        c.visible = false;
      }
      MR.liga();
    } else if (guard) {
      for (let [c, v] of guard) c.visible = v;
      guard = null;
      b2 && b2.some();
      MR.desliga();
    }
  };
  let r = new THREE.CatmullRomCurve3(
      k_IL.map(Ce => new k_Dv(Ce[0], 0, Ce[1])),
      !0,
      'centripetal',
    ),
    o = 2e3,
    s = r.getSpacedPoints(o).slice(0, o),
    c = r.getLength(),
    l = c / o,
    d = s.map((Ce, tt) =>
      s[(tt + 1) % o]
        .clone()
        .sub(s[(tt - 1 + o) % o])
        .normalize(),
    ),
    u = d.map(Ce => new k_Dv(-Ce.z, 0, Ce.x)),
    f = [],
    m = [[-28, -15, 66]],
    h = [],
    p = [],
    A = [],
    g = null,
    b = null,
    _ = null,
    x = Math.hypot,
    M = (Ce, tt) => s.reduce((ft, Rt, St) => (x(Rt.x - Ce, Rt.z - tt) < x(s[ft].x - Ce, s[ft].z - tt) ? St : ft), 0),
    y = [],
    v = s.reduce((Ce, tt, ft) => (Math.hypot(tt.x - 17.4, tt.z) < Math.hypot(s[Ce].x - 17.4, s[Ce].z) ? ft : Ce), 0),
    T = [],
    S = [],
    E = [],
    R = Ce =>
      /^(jacare|s113|p93t|p93|p93c)$/.test(Ce)
        ? 300
        : /^fnm/.test(Ce)
          ? 220
          : /^m1113/.test(Ce)
            ? 160
            : Ce == 'f4000'
              ? 110
              : Ce == 'valmet'
                ? 60
                : Ce == 'kombi'
                  ? 46
                  : Ce == 'besouro'
                    ? 41
                    : 52,
    j = Ce => (/^(jacare|s113|p93t|p93|p93c|fnm|fnm180|fnm210|m1113|m1113b)$/.test(Ce) ? 2.8 : Ce == 'f4000' ? 6 : Ce == 'valmet' ? 4 : 9.5),
    C = { d: 0.37, g: 0.56 },
    N = Ce => 'R$\xA0' + Ce.toFixed(2).replace('.', ','),
    LI = criaLinhas({ P: s, nr: u, N: o, ds: l, i0: v, CH: k_zi }),
    O = new THREE.DirectionalLight('#fff0d0', 0);
  m.push(...LI.ocup);
  {
    let Xt = function () {
        if ((At(dt, Ie, !0), At(yn, at, !1), At(oa, bt, !1), Dn.length)) {
          let ae = new THREE.BufferGeometry();
          (ae.setAttribute('position', new THREE.Float32BufferAttribute(Dn, 3)),
            ae.setAttribute('normal', new THREE.Float32BufferAttribute(Ua, 3)),
            ae.setAttribute('uv', new THREE.Float32BufferAttribute(Ea, 2)));
          let je = new THREE.Mesh(ae, ut);
          ((je.castShadow = je.receiveShadow = !0), Gn.add(je));
        }
        (Gn.children.length && Zt(Gn),
          (dt = criaMalha()),
          (yn = criaMalha()),
          (oa = criaMalha()),
          (Dn = []),
          (Ua = []),
          (Ea = []),
          (Gn = new THREE.Group()));
      },
      se = function (ae, je, we, De, $e) {
        let Xe = ((ae - v + o) % o) * l,
          Je = s[ae],
          lt = d[ae],
          vt = Math.atan2(-lt.z, lt.x),
          ct = Math.cos(vt),
          yt = Math.sin(vt),
          Mt = (Et, Bt) => [Je.x + ct * Et + yt * Bt, Je.z - yt * Et + ct * Bt],
          xt = (Et, Bt, sa, ia, ta, ba, so, Yi, No = 0) => {
            let [In, na] = Mt(ba, Yi);
            Et.cx(Bt, sa, ia, ta, In, so + k_zi, na, 0, vt + No, 0);
          },
          gn = (Et, Bt, sa, ia, ta, ba, so, Yi, No = 12) => {
            let [In, na] = Mt(ba, Yi);
            Et.cil(Bt, sa, ia, ta, In, so + k_zi, na, 0, 0, 0, No);
          },
          ln = (Et, Bt, sa, ia) => {
            let ta = Math.max(0.5, Math.min(Bt - Et, ia - sa)),
              ba = ta * 0.6;
            for (let so = Et + ta / 2; so < Bt + ta / 2 - 0.01; so += ta)
              for (let Yi = sa + ta / 2; Yi < ia + ta / 2 - 0.01; Yi += ta) {
                let [No, In] = Mt(Math.min(so, Bt - ta / 2), Math.min(Yi, ia - ta / 2));
                T.push([No - ba, No + ba, In - ba, In + ba]);
              }
          },
          pn = (Et, Bt, sa, ia, ta, ba, so, Yi, No, In) => {
            let [na, ua] = Mt(ba, Yi);
            L(Et, Bt, sa, ia, ta, na, so, ua, vt + No, In);
          },
          ea = '#ece8dc',
          Pi = '#d2cec0';
        {
          let Et = new THREE.Mesh(
              new THREE.PlaneGeometry(76, 40).rotateX(-k_vi / 2),
              sujaMaterial(new THREE.MeshStandardMaterial({ color: '#8f8c84', roughness: 0.7 }), {
                tex: 'concreto',
                tam: 3.4,
                plano: 1,
                k: 1,
                kn: 1,
                forca: 0.07,
                sujo: 0,
                rug: 0.25,
              }),
            ),
            [Bt, sa] = Mt(0, 21);
          (Et.position.set(Bt, k_zi - 0.006, sa), (Et.rotation.y = vt), (Et.receiveShadow = !0), Gn.add(Et));
        }
        for (let Et of [9.2, 15.8]) for (let Bt = -11; Bt <= 11; Bt += 2) xt(dt, 1.1, 0.012, 0.12, '#d9b23a', Bt, 0, Et);
        let en = 12.5;
        xt(dt, 24, 0.42, 11, ea, 0, 5.36, en);
        for (let Et of [en - 5.55, en + 5.55]) (xt(dt, 24.3, 0.8, 0.14, we, 0, 5.22, Et), xt(dt, 24.34, 0.12, 0.16, De, 0, 4.93, Et));
        for (let Et of [-12.1, 12.1]) (xt(dt, 0.14, 0.8, 11.3, we, Et, 5.22, en), xt(dt, 0.16, 0.12, 11.34, De, Et, 4.93, en));
        (pn([je], 9, 0.62, we, '#fff', 0, 5.24, en - 5.63, k_vi, 0.8),
          pn([je], 9, 0.62, we, '#fff', 0, 5.24, en + 5.63, 0, 0.8),
          pn([je], 7, 0.62, we, '#fff', -12.18, 5.24, en, -k_vi / 2, 0.8),
          pn([je], 7, 0.62, we, '#fff', 12.18, 5.24, en, k_vi / 2, 0.8));
        for (let Et of [-9.2, -2.8, 2.8, 9.2]) (xt(dt, 0.3, 5.15, 0.3, ea, Et, 2.58, en), xt(dt, 0.5, 0.5, 0.5, Pi, Et, 0.45, en));
        for (let Et of [-8, -3, 3, 8]) for (let Bt of [en - 2.8, en + 2.8]) xt(oa, 1.5, 0.05, 0.34, '#fff6dc', Et, 5.13, Bt);
        let ra = (Et, Bt, sa, ia) => {
          let ta = ia ? 1.55 : 1.2;
          (xt(dt, 0.62, ta, 0.44, '#e9e7df', Et, 0.2 + ta / 2, Bt),
            xt(dt, 0.66, 0.3, 0.48, sa, Et, 0.2 + ta + 0.15, Bt),
            xt(dt, 0.6, 0.07, 0.42, '#2a2d2f', Et, 0.24, Bt));
          for (let Yi of [-1, 1])
            (xt(dt, 0.42, 0.3, 0.02, '#141d19', Et, 0.2 + ta - 0.25, Bt + Yi * 0.225),
              xt(oa, 0.3, 0.06, 0.012, '#bfe3c8', Et, 0.2 + ta - 0.2, Bt + Yi * 0.238),
              xt(dt, 0.06, 0.72, 0.05, '#151515', Et + 0.36, 0.2 + ta - 0.5, Bt + Yi * 0.12),
              xt(dt, 0.08, 0.17, 0.11, '#3a3d40', Et + 0.36, 0.2 + ta - 0.1, Bt + Yi * 0.12));
          let [ba, so] = Mt(Et, Bt);
          E.push({ x: ba, z: so });
        };
        for (let Et of [-6, 6]) {
          xt(dt, 6.4, 0.2, 1.2, Pi, Et, 0.1, en);
          for (let Bt of [-3.1, 3.1]) xt(dt, 0.24, 0.22, 1.22, '#d9a520', Et + Bt, 0.11, en);
          (ra(Et - 1.5, en, '#d9a520'), ra(Et + 1.5, en, Et < 0 ? '#2f7d4f' : '#b5271c'));
          for (let Bt of [-3.45, 3.45]) for (let sa of [-0.42, 0.42]) gn(dt, 0.05, 0.05, 0.95, '#d9a520', Et + Bt, 0.48, en + sa);
          (gn(dt, 0.24, 0.26, 0.8, '#2b5b8c', Et, 0.6, en, 14), ln(Et - 3.4, Et + 3.4, en - 0.6, en + 0.6));
        }
        for (let Et of $e ? [25, -27] : [25]) {
          xt(dt, 4.6, 0.2, 1.3, Pi, Et, 0.1, 10.5);
          for (let Bt of [-2.2, 2.2]) xt(dt, 0.24, 0.22, 1.32, '#d9a520', Et + Bt, 0.11, 10.5);
          (ra(Et - 1.1, 10.5, '#1b1d1e', 1), ra(Et + 1.1, 10.5, '#1b1d1e', 1), xt(dt, 9.5, 0.34, 8.5, ea, Et, 6.3, 10.5));
          for (let Bt of [6.2, 14.8]) xt(dt, 9.7, 0.6, 0.14, we, Et, 6.2, Bt);
          for (let Bt of [Et - 4.8, Et + 4.8]) xt(dt, 0.14, 0.6, 8.7, we, Bt, 6.2, 10.5);
          pn(['DIESEL'], 3.6, 0.46, we, '#fff', Et, 6.2, 6.12, k_vi, 0.8);
          for (let Bt of [-2.6, 2.6]) xt(dt, 0.3, 6.1, 0.3, ea, Et + Bt, 3.05, 10.5);
          for (let Bt of [-2.6, 2.6]) xt(oa, 1.3, 0.05, 0.3, '#fff6dc', Et + Bt * 0.5, 6.1, 10.5);
          ln(Et - 2.8, Et + 2.8, 9.9, 11.1);
        }
        (xt(dt, 24, 3.6, 8, '#e4dcc8', -6, 1.8, 32),
          xt(dt, 24.05, 0.9, 8.05, '#8b8676', -6, 0.45, 32),
          xt(dt, 24.3, 0.5, 8.3, ea, -6, 3.85, 32),
          xt(dt, 24.34, 0.16, 8.34, we, -6, 4.18, 32),
          xt(dt, 11, 0.1, 2.2, we, -11, 2.85, 26.9));
        for (let Et of [-16.2, -5.8]) gn(dt, 0.05, 0.05, 2.8, '#8b9397', Et, 1.4, 25.95, 8);
        xt(yn, 9.6, 2, 0.06, '#fff', -11, 1.55, 27.96);
        for (let Et = 0; Et < 5; Et++) xt(dt, 0.07, 2.1, 0.09, ea, -15.8 + Et * 2.4, 1.55, 27.94);
        (xt(dt, 9.7, 0.08, 0.09, ea, -11, 2.6, 27.94),
          xt(dt, 9.7, 0.5, 0.1, '#8b8676', -11, 0.25, 27.95),
          xt(dt, 1, 2.15, 0.07, we, -4.6, 1.08, 27.96),
          xt(yn, 0.7, 1.1, 0.08, '#fff', -4.6, 1.45, 27.955),
          pn([$e ? 'RESTAURANTE' : 'LANCHONETE'], 6.4, 0.7, we, '#fff', -11, 3.42, 27.93, k_vi, 0.78));
        for (let [Et, Bt] of [
          [-1.5, 'ELE'],
          [1.6, 'ELA'],
        ])
          (xt(dt, 0.85, 2.05, 0.07, '#5c3a24', Et, 1.03, 27.96), pn([Bt], 0.5, 0.2, '#f4f1e6', '#1b1b1b', Et, 2.3, 27.93, k_vi, 0.8));
        (xt(dt, 0.9, 1.9, 0.7, '#d9dcdc', 3.4, 0.95, 27.4),
          xt(dt, 0.86, 0.5, 0.04, we, 3.4, 1.55, 27.03),
          xt(dt, 1.6, 0.06, 0.4, '#7a5230', -19.3, 0.45, 27.5));
        for (let Et of [-0.7, 0.7]) xt(dt, 0.06, 0.45, 0.36, '#3d484b', -19.3 + Et, 0.22, 27.5);
        (xt(dt, 10, 3.3, 8, '#d6cfbb', 13, 1.65, 32),
          xt(dt, 10.2, 0.4, 8.2, '#6d6a60', 13, 3.5, 32),
          xt(dt, 4.4, 2.7, 0.1, '#0b1c1e', 13, 1.35, 27.96),
          xt(dt, 4.7, 0.14, 0.16, '#8b8676', 13, 2.77, 27.92),
          pn(['BORRACHARIA DO ADELAR'], 8.4, 0.6, '#1b1b1b', '#f0b429', 13, 3.12, 27.93, k_vi, 0.78));
        for (let [Et, Bt] of [
          [22.5, 'cacM'],
          [27, 'cacF'],
        ]) {
          let [sa, ia] = Mt(Et, 33.5);
          A.push({ x: sa, z: ia, a: vt + k_vi / 2, t: Bt });
        }
        for (let [Et, Bt, sa] of [
          [9.3, 27.2, 5],
          [10.3, 27.25, 3],
          [16.9, 27.2, 4],
        ])
          for (let ia = 0; ia < sa; ia++) {
            let [ta, ba] = Mt(Et, Bt);
            dt.p(
              new THREE.TorusGeometry(Et > 16 ? 0.5 : 0.36, Et > 16 ? 0.19 : 0.14, 8, 18),
              '#17181a',
              ta,
              (Et > 16 ? 0.2 : 0.15) + ia * (Et > 16 ? 0.38 : 0.28) + k_zi,
              ba,
              k_vi / 2,
            );
          }
        (xt(dt, 0.5, 0.9, 0.5, '#b5271c', 7.3, 0.45, 27.5),
          gn(dt, 0.035, 0.035, 1.5, '#b5271c', 7.3, 1.3, 27.5, 8),
          ln(-18, 18, 28, 36),
          ln(2.9, 3.9, 27, 27.8),
          gn(dt, 0.16, 0.2, 7.6, ea, -31, 3.8, 6.3, 10),
          xt(dt, 0.5, 3.4, 3.2, we, -31, 6.3, 6.3));
        for (let Et of [-1, 1])
          pn(
            [je.replace('POSTO ', ''), 'GASOLINA  0,56', '\xC1LCOOL  0,42', 'DIESEL  0,37'],
            3,
            3.2,
            we,
            '#fff',
            -31 + Et * 0.26,
            6.3,
            6.3,
            (Et * k_vi) / 2,
            0.5,
          );
        ln(-31.3, -30.7, 6, 6.6);
        for (let [Et, Bt] of [
          [-24, 22],
          [22, 22],
          [0, 24.5],
        ]) {
          (gn(dt, 0.08, 0.12, 7.5, '#8b9397', Et, 3.75, Bt, 8), xt(dt, 1.8, 0.08, 0.1, '#8b9397', Et, 7.45, Bt));
          for (let sa of [-0.8, 0.8]) xt(oa, 0.5, 0.08, 0.24, '#fff6dc', Et + sa, 7.36, Bt);
          ln(Et - 0.15, Et + 0.15, Bt - 0.15, Bt + 0.15);
        }
        (gn(dt, 0.09, 0.11, 1.3, '#b5271c', 15.5, 0.65, 13, 10), xt(dt, 0.3, 0.3, 0.2, '#e9e7df', 15.5, 1.35, 13));
        for (let [Et, Bt] of [
          [-14.6, '#2b5b8c'],
          [-15.3, '#c9a227'],
          [14.4, '#3d484b'],
        ])
          gn(dt, 0.28, 0.28, 0.86, Bt, Et, 0.43, 26.6, 14);
        Xt();
        let [Da, un] = Mt(0, 21);
        (S.push({
          m: Xe,
          k: ae,
          o: Je,
          ca: ct,
          sa: yt,
          a: vt,
          w: Mt,
          cx: Da,
          cz: un,
          estrada: $e,
          zn: [37, 4.5, 27.5],
          np: [-3, 26.4],
          onde: 'na frente da loja',
          chega: 'Chegou. Pare fora das bombas para entregar.',
          meio: 45,
          raio: 46,
        }),
          f.push(S[S.length - 1]));
      },
      ee = function (ae) {
        let je = ((ae - v + o) % o) * l,
          we = s[ae],
          De = d[ae],
          $e = Math.atan2(-De.z, De.x),
          Xe = Math.cos($e),
          Je = Math.sin($e),
          lt = (en, ra) => [we.x + Xe * en + Je * ra, we.z - Je * en + Xe * ra],
          vt = (en, ra, Da, un, Et, Bt, sa, ia, ta = 0) => {
            let [ba, so] = lt(Bt, ia);
            en.cx(ra, Da, un, Et, ba, sa + k_zi, so, 0, $e + ta, 0);
          },
          ct = (en, ra, Da, un, Et, Bt, sa, ia, ta = 14) => {
            let [ba, so] = lt(Bt, ia);
            en.cil(ra, Da, un, Et, ba, sa + k_zi, so, 0, 0, 0, ta);
          },
          yt = (en, ra, Da, un, Et, Bt, sa, ia, ta, ba) => {
            let [so, Yi] = lt(Bt, ia);
            L(en, ra, Da, un, Et, so, sa, Yi, $e + ta, ba);
          },
          Mt = (en, ra, Da, un) => {
            let Et = [lt(en, Da), lt(ra, Da), lt(ra, un), lt(en, un)],
              Bt = Et.map(ia => ia[0]),
              sa = Et.map(ia => ia[1]);
            _.col.push({ p: Et, b: [Math.min(...Bt), Math.max(...Bt), Math.min(...sa), Math.max(...sa)] });
          },
          xt = '#ecebe6',
          gn = '#c9ccc9',
          ln = '#c8281f',
          pn = '#8b9397';
        {
          let en = new THREE.Mesh(
              new THREE.PlaneGeometry(136, 106).rotateX(-k_vi / 2),
              sujaMaterial(new THREE.MeshStandardMaterial({ color: '#8a8780', roughness: 0.75 }), {
                tex: 'concreto',
                tam: 3.4,
                plano: 1,
                k: 1,
                kn: 1,
                forca: 0.07,
                sujo: 0,
                rug: 0.25,
              }),
            ),
            [ra, Da] = lt(0, 56);
          (en.position.set(ra, k_zi - 0.006, Da), (en.rotation.y = $e), (en.receiveShadow = !0), Gn.add(en));
        }
        for (let en = -66; en <= 66; en += 3)
          if (!(Math.abs(en) < 11) && (ct(dt, 0.05, 0.05, 2.2, pn, en, 1.1, 10.5, 6), en < 66 && en != -12))
            for (let ra of [0.35, 1.2, 2.1]) vt(dt, 3, 0.04, 0.04, pn, en + 1.5, ra, 10.5);
        (Mt(-66.3, -10.7, 10.2, 10.8),
          Mt(10.7, 66.3, 10.2, 10.8),
          vt(dt, 5, 3.2, 3.6, xt, -14.5, 1.6, 15),
          vt(dt, 5.05, 0.5, 3.65, ln, -14.5, 2.75, 15),
          vt(dt, 6.2, 0.2, 4.8, gn, -14.5, 3.3, 15),
          vt(yn, 2.6, 1.1, 0.06, '#fff', -14.5, 1.9, 13.17),
          vt(yn, 0.06, 1.1, 2.2, '#fff', -11.97, 1.9, 15),
          Mt(-17, -12, 13.2, 16.8));
        for (let en of [-10, 10]) (vt(dt, 0.5, 6.2, 0.5, xt, en, 3.1, 13.5), vt(dt, 0.9, 0.5, 0.9, gn, en, 0.25, 13.5));
        (vt(dt, 21, 0.9, 1.3, ln, 0, 6.4, 13.5),
          yt(['SADIA'], 13, 0.7, ln, '#fff', 0, 6.4, 12.83, k_vi, 0.82),
          vt(dt, 88, 13, 44, xt, 14, 6.5, 84),
          vt(dt, 88.1, 1.4, 44.1, ln, 14, 11.3, 84),
          vt(dt, 88.1, 1.2, 44.1, '#9a9c98', 14, 0.6, 84),
          vt(dt, 80, 1.1, 2.6, '#8f8c84', 14, 0.55, 60.7),
          vt(dt, 82, 0.25, 5.2, gn, 14, 6.2, 59.5));
        for (let en = 0; en < 8; en++) {
          let ra = -19 + en * 9.5;
          vt(dt, 3.2, 3.6, 0.14, '#3b4245', ra, 2.9, 61.95);
          for (let Da of [-1.8, 1.8]) vt(dt, 0.3, 1, 0.3, '#d9a520', ra + Da, 1.6, 61.85);
          vt(dt, 0.2, 5.6, 0.2, pn, ra + 4.75, 2.8, 57.1);
        }
        (yt(['SADIA'], 8, 3.9, xt, ln, 14, 8.45, 61.93, k_vi, 0.8),
          Mt(-30, 58, 59.4, 106),
          vt(dt, 30, 21, 30, '#e4e6e4', -49, 10.5, 90),
          vt(dt, 30.1, 1.6, 30.1, ln, -49, 19.4, 90));
        for (let en = 0; en < 8; en++) vt(dt, 0.3, 21, 0.2, '#cfd2cf', -63 + en * 4, 10.5, 74.9);
        (Mt(-64, -34, 75, 105),
          vt(dt, 14, 8, 12, '#b5aea0', 54, 4, 46),
          vt(dt, 14.4, 0.3, 12.4, '#8a857a', 54, 8.15, 46),
          ct(dt, 0.9, 1.25, 32, '#b9bcba', 50, 16, 33, 16),
          ct(dt, 0.75, 1, 26, '#b9bcba', 58, 13, 33, 16),
          ct(dt, 0.93, 0.95, 1.5, '#c0392b', 50, 30.2, 33, 16),
          ct(dt, 0.78, 0.8, 1.5, '#c0392b', 58, 24.3, 33, 16));
        for (let en of [21.5, 25.5]) {
          let [ra, Da] = lt(54, en);
          dt.cil(1.5, 1.5, 10, '#dfe3e5', ra, 2.4 + k_zi, Da, 0, $e, k_vi / 2, 18);
          for (let un of [-3.5, 3.5]) vt(dt, 0.3, 1.1, 2.6, pn, 54 + un, 0.55, en);
        }
        Mt(45.5, 62.5, 19.5, 53);
        for (let en of [0, 47.5]) {
          let [ra, Da] = lt(en, 48.1);
          (A.push({ x: ra, z: Da, a: $e + k_vi / 2, t: 'fria' }), Mt(en - 1.4, en + 1.4, 47, 61));
        }
        for (let [en, ra] of [
          [-40, 34],
          [20, 34],
          [-10, 57],
          [38, 57],
        ]) {
          (ct(dt, 0.09, 0.13, 9, pn, en, 4.5, ra, 8), vt(dt, 2.2, 0.1, 0.12, pn, en, 8.9, ra));
          for (let Da of [-0.9, 0.9]) vt(oa, 0.6, 0.08, 0.26, '#fff6dc', en + Da, 8.82, ra);
        }
        Xt();
        let [ea, Pi] = lt(0, 56);
        f.push({
          m: je,
          k: ae,
          o: we,
          ca: Xe,
          sa: Je,
          a: $e,
          w: lt,
          cx: ea,
          cz: Pi,
          zn: [62, 12, 58],
          np: [-10.5, 17.5],
          onde: 'na portaria',
          chega: 'Chegou ao frigor\xEDfico. Entre no p\xE1tio, pare e entregue.',
          meio: 80,
          raio: 100,
          frig: 1,
        });
      },
      Ce = e(256, 512, (ae, je, we) => {
        ((ae.fillStyle = '#4a4b4b'), ae.fillRect(0, 0, je, we));
        for (let De = 0; De < 6e3; De++)
          ((ae.fillStyle = `rgba(${k_qs() < 0.5 ? '20,20,20' : '150,150,145'},${k_qs() * 0.15})`),
            ae.fillRect(k_qs() * je, k_qs() * we, 2, 2));
        ((ae.fillStyle = '#ece7d8'),
          ae.fillRect(6, 0, 5, we),
          ae.fillRect(je - 11, 0, 5, we),
          (ae.fillStyle = '#e2b52a'),
          ae.fillRect(je / 2 - 3, 40, 6, 220));
      });
    Ce.wrapS = Ce.wrapT = THREE.RepeatWrapping;
    let tt = [],
      ft = [],
      Rt = [],
      St = 0;
    for (let ae = 0; ae <= o; ae++) {
      let je = ae % o,
        we = s[je],
        De = u[je];
      for (let $e of [-k_Bv / 2, k_Bv / 2]) tt.push(we.x + De.x * $e, k_zi + k_Sa(we.x + De.x * $e, we.z + De.z * $e), we.z + De.z * $e);
      (ft.push(0, (ae * l) / 10, 1, (ae * l) / 10),
        ae < o && !(k_zs(we.x, we.z) && k_Xu(we.x, we.z) > 3) && Rt.push(St, St + 1, St + 2, St + 1, St + 3, St + 2),
        (St += 2));
    }
    let Nt = new THREE.BufferGeometry();
    if (
      (Nt.setAttribute('position', new THREE.Float32BufferAttribute(tt, 3)),
      Nt.setAttribute('uv', new THREE.Float32BufferAttribute(ft, 2)),
      Nt.setIndex(Rt),
      Nt.computeVertexNormals(),
      Nt.attributes.normal.getY(Rt[0]) < 0)
    ) {
      for (let ae = 0; ae < Rt.length; ae += 3) {
        let je = Rt[ae];
        ((Rt[ae] = Rt[ae + 1]), (Rt[ae + 1] = je));
      }
      (Nt.setIndex(Rt), Nt.computeVertexNormals());
    }
    let rn = new THREE.Mesh(Nt, new THREE.MeshStandardMaterial({ map: Ce, roughness: 0.82 }));
    (sujaMaterial(rn.material, { tex: 'asfalto', tam: 1.3, plano: 1, k: 1, kn: 1.3, forca: 0.05, sujo: 0, rug: 0.1 }),
      (rn.receiveShadow = !0),
      (rn.frustumCulled = !1),
      i.add(rn));
    let Lt = e(256, 256, (ae, je, we) => {
      ((ae.fillStyle = '#76873f'), ae.fillRect(0, 0, je, we));
      for (let De = 0; De < 5e3; De++)
        ((ae.fillStyle = `rgba(${k_qs() < 0.5 ? '50,66,24' : '160,168,92'},${k_qs() * 0.3})`), ae.fillRect(k_qs() * je, k_qs() * we, 2, 3));
    });
    ((Lt.wrapS = Lt.wrapT = THREE.RepeatWrapping), Lt.repeat.set(126, 126));
    let Bn = [],
      En = [];
    for (let ae = -2180; ae <= 520; ae += ae >= -1480 && ae < -1190 ? 10 : 60) Bn.push(ae);
    for (let ae = -1040; ae <= 1180; ae += ae >= -160 && ae < 380 ? 5 : 60) En.push(ae);
    (Bn.push(-64, -10, -8, 4, REGIAO.X0, REGIAO.X1), Bn.sort((ae, je) => ae - je));
    (En.push(REGIAO.Z0, REGIAO.Z1), En.sort((ae, je) => ae - je));
    let Wn = [],
      ot = [],
      gt = [];
    for (let ae of En) for (let je of Bn) (Wn.push(je, k_zi - 0.07 + k_Sa(je, ae), ae), ot.push((je + 2180) / 2100, (ae + 1040) / 2100));
    for (let ae = 0; ae < En.length - 1; ae++)
      for (let je = 0; je < Bn.length - 1; je++) {
        if ((Bn[je] >= -64 && Bn[je] < -10 && En[ae] >= -40 && En[ae] < 10) || (Bn[je] >= -8 && Bn[je] < 4 && En[ae] >= -5 && En[ae] < 5))
          continue;
        if (Bn[je] >= REGIAO.X0 && Bn[je + 1] <= REGIAO.X1 && En[ae] >= REGIAO.Z0 && En[ae + 1] <= REGIAO.Z1) continue;
        let we = ae * Bn.length + je,
          De = we + 1,
          $e = we + Bn.length,
          Xe = $e + 1;
        gt.push(we, $e, De, De, $e, Xe);
      }
    let qt = new THREE.BufferGeometry();
    (qt.setAttribute('position', new THREE.Float32BufferAttribute(Wn, 3)),
      qt.setAttribute('uv', new THREE.Float32BufferAttribute(ot, 2)),
      qt.setIndex(gt),
      qt.computeVertexNormals());
    let Ht = new THREE.Mesh(qt, new THREE.MeshStandardMaterial({ map: Lt, roughness: 1 }));
    (sujaMaterial(Ht.material, { tex: 'grama', tam: 5.5, plano: 1, cor: 1, k: 1, kn: 0.9, esc: 0.045, forca: 0.2, sujo: 0, rug: 0 }),
      (Ht.receiveShadow = !0),
      (Ht.frustumCulled = !1),
      i.add(Ht));
    // morros do interior, em ladrilhos: so desenha o que esta perto
    for (let ae = REGIAO.Z0; ae < REGIAO.Z1; ae += 280)
      for (let je = REGIAO.X0; je < REGIAO.X1; je += 280) {
        let we = [],
          De = [],
          $e = [],
          Xe = Math.min(14, (REGIAO.X1 - je) / 20),
          Je = Math.min(14, Math.ceil((REGIAO.Z1 - ae) / 20));
        for (let lt = 0; lt <= Je; lt++)
          for (let vt = 0; vt <= Xe; vt++) {
            let ct = je + vt * 20,
              yt = ae + lt * 20;
            (we.push(ct, k_zi - 0.07 + k_Sa(ct, yt), yt), De.push((ct + 2180) / 2100, (yt + 1040) / 2100));
            if (vt < Xe && lt < Je) {
              let Mt = lt * (Xe + 1) + vt;
              $e.push(Mt, Mt + Xe + 1, Mt + 1, Mt + 1, Mt + Xe + 1, Mt + Xe + 2);
            }
          }
        let lt = new THREE.BufferGeometry();
        (lt.setAttribute('position', new THREE.Float32BufferAttribute(we, 3)), lt.setAttribute('uv', new THREE.Float32BufferAttribute(De, 2)), lt.setIndex($e), lt.computeVertexNormals());
        let vt = lt.attributes.normal;
        for (let ct = 0; ct < vt.count; ct++) {
          let yt = we[ct * 3],
            Mt = we[ct * 3 + 2],
            xt = new THREE.Vector3(k_Sa(yt - 10, Mt) - k_Sa(yt + 10, Mt), 20, k_Sa(yt, Mt - 10) - k_Sa(yt, Mt + 10)).normalize();
          vt.setXYZ(ct, xt.x, xt.y, xt.z);
        }
        let ct = new THREE.Mesh(lt, Ht.material);
        ((ct.receiveShadow = !0), i.add(ct), y.push({ g: ct, x: je + 140, z: ae + 140, r: 260 }));
      }
    let dt = criaMalha(),
      yn = criaMalha(),
      oa = criaMalha(),
      Dn = [],
      Ua = [],
      Ea = [],
      Gn = new THREE.Group(),
      Ie = sujaMaterial(new THREE.MeshStandardMaterial({ vertexColors: !0, roughness: 0.9 }), {
        tex: 'reboco',
        tam: 2.1,
        k: 0.75,
        kn: 0.8,
        esc: 0.9,
        forca: 0.12,
        sujo: 0.45,
        alt: 1.5,
        chao: k_zi,
      }),
      at = new THREE.MeshStandardMaterial({ vertexColors: !0, roughness: 0.06, metalness: 1, color: '#56707e', envMapIntensity: 1.25 }),
      bt = new THREE.MeshStandardMaterial({ vertexColors: !0, emissive: '#fff2d0', emissiveIntensity: 1.6, roughness: 0.4 }),
      ut = new THREE.MeshStandardMaterial({
        map: k_v0('telha.webp', 1),
        normalMap: k_v0('telha_n.webp'),
        roughness: 0.86,
        side: THREE.DoubleSide,
      }),
      At = (ae, je, we) => {
        if (ae.vazio) return;
        let De = ae.fim();
        (De.material.dispose(), (De.material = je), (De.castShadow = we), Gn.add(De));
      },
      Zt = ae => {
        ae.traverse(x => x.isMesh && !x.isInstancedMesh && !x.geometry.groups.length && indexa(x.geometry));
        let je = new THREE.Box3().setFromObject(ae).getBoundingSphere(new THREE.Sphere());
        (i.add(ae), y.push({ g: ae, x: je.center.x, z: je.center.z, r: je.radius }));
      },
      kt = [],
      _t = ['#d6c7a4', '#b58c76', '#d4d3c8', '#9fada8', '#c9ab84', '#ddd5c0', '#b1b69f', '#bd9889', '#a6b0b6'],
      sn = ['#6b3d2a', '#23606a', '#7d2a2a', '#3f5a3c', '#4a4f6a', '#8a6a2a'],
      Tn = '#4a3828',
      Vn = '#e6e1d3',
      xn = (ae, je) => '#' + new THREE.Color(ae).multiplyScalar(je).getHexString(),
      jn = (ae, je, we, De, $e, Xe, Je) => {
        let lt = new THREE.Vector3().subVectors(je, ae),
          vt = new THREE.Vector3().subVectors(De, ae),
          ct = lt.cross(vt).normalize(),
          yt = ct.y < 0 ? [ae, De, we, ae, we, je] : [ae, je, we, ae, we, De],
          Mt =
            ct.y < 0
              ? [
                  [$e, 0],
                  [$e, Je],
                  [Xe, Je],
                  [$e, 0],
                  [Xe, Je],
                  [Xe, 0],
                ]
              : [
                  [$e, 0],
                  [Xe, 0],
                  [Xe, Je],
                  [$e, 0],
                  [Xe, Je],
                  [$e, Je],
                ];
        (ct.y < 0 && ct.negate(),
          yt.forEach((xt, gn) => {
            (Dn.push(xt.x, xt.y, xt.z), Ua.push(ct.x, ct.y, ct.z), Ea.push(Mt[gn][0], Mt[gn][1]));
          }));
      },
      Oa = (ae, je, we, De, $e) => {
        let Xe = new THREE.BufferGeometry();
        (Xe.setFromPoints($e > 0 ? [je, we, De] : [we, je, De]), Xe.computeVertexNormals(), dt.p(Xe, ae));
      };
    (dt.cx(4.2, 0.12, 18.2, '#a09c90', 11.5, k_zi, 0.5),
      dt.cx(0.14, 0.15, 18.2, '#bdb8aa', 13.53, k_zi + 0.01, 0.5),
      Xt(),
      (_ = criaCidade({ tex: e, CH: k_zi, bloco: Zt, arv: kt, P: s, N: o })));
    {
      let ae = null,
        je = 20;
      for (let we = 0; we < o; we++) {
        let De = s[(we + v - 140 + o) % o],
          $e = u[(we + v - 140 + o) % o];
        if (!k_zs(De.x, De.z)) {
          ae = null;
          continue;
        }
        if ((je += l) < 24) continue;
        let Xe = De.x + $e.x * 4.45,
          Je = De.z + $e.z * 4.45;
        if (!_.calcada(Xe, Je) || (Math.abs(Je) < 4.6 && Xe < 14)) continue;
        je = 0;
        let lt = k_Sa(Xe, Je);
        dt.cil(0.1, 0.13, 7, '#8b877c', Xe, 3.5 + lt, Je, 0, 0, 0, 8);
        let vt = Math.atan2($e.z, -$e.x) + k_vi / 2;
        if (
          (dt.cx(1.7, 0.1, 0.1, '#6d5a44', Xe, 6.6 + lt, Je, 0, vt, 0),
          dt.cx(0.9, 0.07, 0.14, '#5b6468', Xe - $e.x * 0.8, 6.2 + lt, Je - $e.z * 0.8, 0, vt, 0),
          ae && x(Xe - ae[0], Je - ae[1]) < 34)
        ) {
          let ct = x(Xe - ae[0], Je - ae[1]),
            yt = Math.atan2(Xe - ae[0], Je - ae[1]),
            Mt = x(ct, lt - ae[2]);
          for (let xt of [-0.7, 0, 0.7])
            dt.p(
              new THREE.BoxGeometry(0.018, 0.018, Mt).rotateX(-Math.atan2(lt - ae[2], ct)),
              '#22272a',
              (Xe + ae[0]) / 2 - $e.x * xt,
              6.62 + (lt + ae[2]) / 2,
              (Je + ae[1]) / 2 - $e.z * xt,
              0,
              yt,
              0,
            );
        }
        ae = [Xe, Je, lt];
      }
      Xt();
    }
    let Cn = (ae, je, we) => {
        let De = (((Math.round(ae / l) + v) % o) + o) % o,
          $e = s[De],
          Xe = u[De],
          Je = d[De];
        we($e.x + Xe.x * je, $e.z + Xe.z * je, Math.atan2(-Je.z, Je.x), Xe);
      },
      L = (ae, je, we, De, $e, Xe, Je, lt, vt, ct) => {
        let yt = new THREE.Mesh(
          new THREE.PlaneGeometry(je, we),
          new THREE.MeshStandardMaterial({
            roughness: 0.5,
            map: e(512, Math.max(32, Math.round((512 * we) / je)), (Mt, xt, gn) => {
              ((Mt.fillStyle = De),
                Mt.fillRect(0, 0, xt, gn));
              if (ae.length == 1 && ae[0] == 'SADIA') return $e == '#fff' ? cabeSadia(Mt, xt / 2, gn / 2, xt * 0.9, gn * 0.84, '#fff', '#fff') : cabeSadia(Mt, xt / 2, gn / 2, xt * 0.9, gn * 0.84);
              ((Mt.fillStyle = $e),
                (Mt.textAlign = 'center'),
                (Mt.textBaseline = 'middle'));
              let ln = ae.length;
              ae.forEach((pn, ea) => {
                ((Mt.font = `800 ${Math.round((gn / ln) * (ct || 0.62))}px "Avenir Next","Arial Narrow",Arial`),
                  Mt.fillText(pn, xt / 2, (gn * (ea + 0.5)) / ln + 2, xt * 0.9));
              });
            }),
          }),
        );
        (yt.position.set(Xe, Je + k_zi, lt), (yt.rotation.y = vt), Gn.add(yt));
      };
    (se(M(-620, 700), 'POSTO TREVO', '#b5271c', '#f4f1e6', 0),
      se(M(-420, -590), 'POSTO SERRA ALTA', '#1f4f8c', '#e2b52a', 1),
      ee(M(-1e3, -584)));
    {
      let ae = 20261,
        je = () => {
          ae = (ae + 1831565813) | 0;
          let we = Math.imul(ae ^ (ae >>> 15), 1 | ae);
          return ((we = (we + Math.imul(we ^ (we >>> 7), 61 | we)) ^ we), ((we ^ (we >>> 14)) >>> 0) / 4294967296);
        };
      {
        let we = criaCampo({
          tex: e,
          CH: k_zi,
          P: s,
          tg: d,
          nr: u,
          N: o,
          ds: l,
          i0: v,
          bloco: Zt,
          OCUP: m,
          R: je,
          LEVE: k_Fa,
          bombas: E,
          livre: (De, $e, Xe) =>
            !k_zs(De, $e) &&
            k_Xu(De, $e) > Xe + 12 &&
            Math.abs(k_Sa(De, $e)) < 0.03 &&
            Math.abs(k_Sa(De + Xe, $e + Xe)) < 0.03 &&
            Math.abs(k_Sa(De - Xe, $e - Xe)) < 0.03 &&
            !m.some(Je => x(De - Je[0], $e - Je[1]) < Je[2] + Xe) &&
            !f.some(Je => x(De - Je.cx, $e - Je.cz) < Je.raio + Xe),
        });
        (h.push(...we.lugares), p.push(...we.filas), A.push(...we.parados));
        for (let De of we.arvs) kt.push(De);
      }
      for (let [we, De] of [
        [1085, 'na estrada, pouco antes do Posto Trevo'],
        [2790, 'na sa\xEDda de Conc\xF3rdia'],
        [3335, 'na estrada, pouco antes do frigor\xEDfico'],
      ])
        h.push({ n: De, k: (Math.round(we / l) + v) % o, d: 6.6, km: we / 1e3 });
    }
    for (let ae = 170; ae < c - 160; ae += 6) {
      (ae - 170) % 120 == 0 && Xt();
      for (let je of [-13, 13])
        (je > 0 && f.some(we => Math.abs(ae - we.m) < we.meio)) ||
          Cn(ae, je, (we, De, $e) => {
            if (k_zs(we, De) || k_Xu(we, De) < 18 || x(we - s[122].x, De - s[122].z) < 32 || m.some(lt => x(we - lt[0], De - lt[1]) < lt[2] + 4)) return;
            let Xe = k_Sa(we, De),
              Je = k_Sa(we + Math.cos($e) * 6, De - Math.sin($e) * 6);
            if ((dt.cil(0.05, 0.06, 1.2, '#7a5a3a', we, 0.6 + k_zi + Xe, De, 0, 0, 0, 5), ((ae / 6) | 0) % 2 == 0))
              for (let lt of [0.55, 1])
                dt.p(
                  new THREE.BoxGeometry(x(12.1, (Je - Xe) * 2), 0.02, 0.02).rotateZ(Math.atan2(Je - Xe, 6)),
                  '#6d6a60',
                  we + Math.cos($e) * 3,
                  lt + k_zi + (Xe + Je) / 2,
                  De - Math.sin($e) * 3,
                  0,
                  $e,
                  0,
                );
          });
    }
    (Xt(),
      Xt(),
      Cn(900, -34, (ae, je) => {
        for (let we of [-4, 0, 4])
          (dt.cil(1.8, 1.8, 9, '#c4c9cc', ae + we, 4.5, je, 0, 0, 0, 22),
            dt.p(new THREE.ConeGeometry(1.95, 1.4, 22), '#9aa1a4', ae + we, 9.7, je));
        (dt.cx(7, 4, 9, '#b5452c', ae + 1, 2, je + 9),
          dt.p(new THREE.ConeGeometry(1, 2, 4).rotateY(k_vi / 4), '#7d8a8e', ae + 1, 5, je + 9, 0, 0, 0, [5.6, 1, 7]));
      }),
      Xt(),
      Cn(1240, -30, (ae, je) => {
        (dt.cx(6, 5, 9, '#f1ecdd', ae, 2.5, je),
          dt.p(new THREE.ConeGeometry(1, 2.4, 4).rotateY(k_vi / 4), '#9a4a30', ae, 6.2, je, 0, 0, 0, [4.8, 1, 6.8]),
          dt.cx(2.6, 9, 2.6, '#f1ecdd', ae, 4.5, je - 5),
          dt.p(new THREE.ConeGeometry(2, 2.6, 4).rotateY(k_vi / 4), '#9a4a30', ae, 10.3, je - 5),
          dt.cx(0.12, 1.2, 0.12, '#5a432c', ae, 12.1, je - 5),
          dt.cx(0.6, 0.12, 0.12, '#5a432c', ae, 12.3, je - 5));
      }),
      Xt());
    // sentido 1 acompanha a contagem da estrada; -1 e a mao contraria
    let ke = (ae, L1, se = 1) =>
        Cn(ae, 7.8 * se, (De, $e, Xe) => {
          let Je = placaE(e, { w: 4.8, hr: L1.length > 1 ? 0.78 : 0.95, pe: 1.7, linhas: L1 });
          (Je.position.set(De, k_zi + k_Sa(De, $e), $e), (Je.rotation.y = Xe - (k_vi / 2) * se), Gn.add(Je));
        }),
      ld = (ae, x2, z2, se) => {
        let De = (((Math.round(ae / l) + v) % o) + o) % o;
        return setaPara(d[De].x * se, d[De].z * se, x2 - s[De].x, z2 - s[De].z);
      };
    // trevo de cada linha: aviso antes, nos dois sentidos
    for (let ae of LI.trevos)
      for (let je of [1, -1])
        ke(
          ae.m - 130 * je,
          ae.v.slice(0, 3).map(we => [we.n, distE(we.d + 130), ld(ae.m, ae.x, ae.z, je)]),
          je,
        );
    for (let ae of S) for (let je of [1, -1]) ke(ae.m - 270 * je, [['POSTO', '250 m'], [ae.estrada ? 'DIESEL  RESTAURANTE' : 'GASOLINA  DIESEL']], je);
    for (let [ae, je] of [
      [1335, ['COP\xC9RDIA']],
      [1730, ['FRIGOR\xCDFICO', 'COP\xC9RDIA']],
      [4300, ['RA\xC7\xD5ES SADIA']],
      [3615, ['COOPERCARGA']],
      [4480, ['EMBRAPA', 'SU\xCDNOS E AVES']],
    ])
      for (let we of [1, -1]) ke(ae - 230 * we, je.map((De, $e) => ($e ? [De] : [De, '200 m'])), we);
    {
      let ae = 0,
        je = 0;
      for (let we = 0; we < o; we++) {
        let De = s[(v + we) % o],
          $e = k_zs(De.x, De.z);
        ($e && !ae && (ae = we * l), $e && (je = we * l));
      }
      (ke(ae - 270, [['CONC\xD3RDIA', '250 m', 'f'], ['CENTRO', '', 'f'], ['SADIA', '', 'f']]), ke(je + 70, [['SADIA', '700 m', 'f'], ['R. SEN. ATT\xCDLIO FONTANA']]), ke(je + 270, [['CONC\xD3RDIA', '250 m', 'f'], ['CENTRO', '', 'f']], -1));
    }
    (ke(f[2].m - 270, [['SADIA', '250 m'], ['ENTRADA DE CARRETAS']]),
      ke(c - 330, [['MEC\xC2NICA REAL', '300 m'], ['CAMINH\xD5ES E CARRETAS']]),
      Xt());
    {
      let ae = 0,
        je = kt.length + (k_Fa ? 300 : 560);
      for (; kt.length < je && ae++ < 14e3;) {
        let De = -2050 + k_qs() * 2500,
          $e = -900 + k_qs() * 1950;
        if (k_zs(De, $e) || k_Xu(De, $e) < 9 || m.some(Je => x(De - Je[0], $e - Je[1]) < Je[2])) continue;
        let Xe = 1e9;
        for (let Je = 0; Je < o; Je += 8) Xe = Math.min(Xe, Math.hypot(s[Je].x - De, s[Je].z - $e));
        Xe < 15 ||
          f.some(Je => Math.hypot(De - Je.cx, $e - Je.cz) < Je.raio) ||
          T.some(Je => De > Je[0] - 9 && De < Je[1] + 9 && $e > Je[2] - 9 && $e < Je[3] + 9) ||
          kt.push([De, $e, 0.75 + k_qs() * 1.1, k_Sa(De, $e)]);
      }
      LI.desenha({ tex: e, bloco: Zt, mat: Ie, col: ae => _.col.push(ae), alt: k_Sa, LEVE: k_Fa, arv: kt });
      let we = new Map();
      // patio da base da PRF (estrada.js): sem arvore e sem contar como grama
      for (let De = kt.length; De--;) x(kt[De][0] - s[122].x, kt[De][1] - s[122].z) < 34 && kt.splice(De, 1);
      m.push([s[122].x + u[122].x * 16, s[122].z + u[122].z * 16, 18], [s[122].x, s[122].z, 14]);
      for (let De of kt) {
        let $e = Math.floor(De[0] / 130) + ',' + Math.floor(De[1] / 130);
        (we.has($e) || we.set($e, []), we.get($e).push(De));
      }
      for (let De of we.values()) Zt(k_WS(De, k_zi));
    }
  }
  function ne() {
    if (!oe || !z || !z.f) return;
    if (Math.abs(me) > 2.2) {
      oe.diz('Pare para soltar o caminh\xE3o.', 3);
      return;
    }
    if (ve < 20 && G > -43 && G < 14) {
      Ze();
      return;
    }
    let Ce = z.G,
      tt = z.g,
      ft = new k_Dv();
    (Ce.updateMatrixWorld(!0),
      tt.getWorldPosition(ft),
      Ce.remove(tt),
      i.remove(Ce),
      tt.position.set(ft.x, k_zi + k_Sa(ft.x, ft.z), ft.z),
      tt.rotation.set(0, Qe, 0),
      i.add(tt),
      (z.G = null),
      (z.f = 0),
      (z.x = ft.x),
      (z.z = ft.z),
      (z.tx = Math.cos(Qe)),
      (z.tz = -Math.sin(Qe)));
    {
      let Rt = 1e9;
      for (let St = 0; St < o; St += 2) {
        let Nt = (s[St].x - ft.x) ** 2 + (s[St].z - ft.z) ** 2;
        Nt < Rt && ((Rt = Nt), (z.k = St));
      }
    }
    ((oe.carreta = null),
      (oe.k.m -= 6500),
      (_e = -1),
      (Oe.r = 1),
      oe.ef('pancada'),
      oe.diz(
        `Caminh\xE3o solto aqui. Para o servi\xE7o come\xE7ar, solte na oficina. ${k_Fa ? 'Toque em Engatar' : 'Aperte T'} para pegar de novo.`,
        7,
      ));
  }
  function Q() {
    if (!oe) return;
    if (!z || z.f) {
      oe.diz(z ? 'O caminh\xE3o j\xE1 est\xE1 engatado.' : 'N\xE3o tem caminh\xE3o para engatar aqui.', 3);
      return;
    }
    if (x(ve - z.x, G - z.z) > 18) {
      oe.diz('Chegue mais perto do caminh\xE3o para engatar.', 3);
      return;
    }
    if (Math.abs(me) > 2.2) {
      oe.diz('Pare para engatar.', 3);
      return;
    }
    z.f = 1;
    MR.vaiPara({ n: 'Oficina', x: 17.4, z: -24 });
    let Ce = new THREE.Group(),
      tt = z.g.userData.length;
    (i.remove(z.g, z.tri),
      z.g.position.set(-(tt / 2 + 0.55), 0.3, 0),
      z.g.rotation.set(0, 0, 0.075),
      Ce.add(z.g),
      (Ce.userData.est = {}),
      i.add(Ce),
      (z.G = Ce),
      (oe.carreta = Ce),
      (oe.engate = -(oe.car.userData.length / 2 + 0.8)),
      (Qe = $),
      (et = tt * 0.62),
      (oe.k.m += 6500),
      oe.ef('pancada'),
      (_e = -1),
      oe.diz(`Engatado. Leve o caminh\xE3o de ${z.cli} para a oficina e ${k_Fa ? 'toque em Soltar' : 'aperte T para soltar'}.`, 8));
  }
  let X = [
    [-9.5, -8.9, -41.6, -8.2],
    [-9, 13.4, -41.9, -41.4],
    [8.9, 9.35, -8, -3.1],
    [8.9, 9.35, 3.1, 9.1],
    [-9.2, 9, -8.3, -7],
    [-9.2, 9, 8.2, 9.3],
    [-9.3, -9, -8, 9],
    [8.9, 9.35, 9.1, 27.2],
    [-9.3, 9.3, 26.8, 27.3],
  ];
  const XP = [...X.slice(2), [-9.7, 9.5, -9.35, -8.3], [-9.6, -9, -9, 27.3]];
  function re(Ce) {
    if (!MR.ativo) return;
    if (MR.ativo) {
      b2 || (b2 = criaTransito2({ W: MR.G, MR, MOD: moldes({ tex: e, LEVE: k_Fa }), alto: (x, z) => k_zi + k_Sa(x, z), LEVE: k_Fa, longe: trocaLonge, frota: () => (FROTA ? FROTA() : []), molde: (c, cr, cg) => moldeFrota(c, cr, cg, e) }));
      return void b2.passo(Ce, oe && !ue ? { X: ve, Z: G, v: me, hx: Math.cos($), hz: -Math.sin($), L: oe.car.userData.length + (oe.carreta ? 10 : 0), ef: oe.ef, am: AMIG ? AMIG() : [] } : null);
    }
    (b ||
      (b = criaTransito({
        W: i,
        P: s,
        tg: d,
        nr: u,
        N: o,
        ds: l,
        LT: c,
        CH: k_zi,
        AL: k_Sa,
        naCidade: k_zs,
        tex: e,
        LEVE: k_Fa,
        filas: p,
        parados: A,
      })),
      b.passo(Ce, oe && !ue ? { X: ve, Z: G, v: me, hx: Math.cos($), hz: -Math.sin($), L: oe.car.userData.length + (oe.carreta ? 10 : 0), ix: K, ef: oe.ef } : null));
    let tt = k_Fa ? 300 : 400;
    for (let ft of y) ft.g.visible = Math.hypot(ft.x - Ce.position.x, ft.z - Ce.position.z) < ft.r + tt;
  }
  let Ae = (Ce, tt) => {
      let ft = f[2];
      if (!ft) return !1;
      let Rt = (Ce - ft.o.x) * ft.ca - (tt - ft.o.z) * ft.sa,
        St = (Ce - ft.o.x) * ft.sa + (tt - ft.o.z) * ft.ca;
      return Math.abs(Rt) < 68 && St > -1 && St < 109;
    },
    Me = (Ce, tt) =>
      S.some(ft => {
        let Rt = (Ce - ft.o.x) * ft.ca - (tt - ft.o.z) * ft.sa,
          St = (Ce - ft.o.x) * ft.sa + (tt - ft.o.z) * ft.ca;
        return Math.abs(Rt) < 38.5 && St > -1 && St < 41.5;
      }),
    oe = null,
    ve = 0,
    G = 0,
    $ = 0,
    me = 0,
    Z = 0,
    F = 0,
    P = 0,
    I = 0,
    w = 0,
    U = 0,
    V = 0,
    k = 0,
    q = 0,
    K = 0,
    Y = 0,
    fe = 0,
    J = null,
    de = 0,
    Te = 0,
    ze = 0,
    rt = 0,
    Ee = 0,
    pe = 0,
    Ue = 0,
    He = 0,
    Ve = 0,
    Ne = 0,
    Qe = 0,
    et = 10,
    ue = 0,
    te = {},
    Oe = {},
    Ye,
    H,
    B = 0,
    xe = 0,
    Re = 0,
    ge = 0,
    Pe = null,
    _e = -1,
    D = 0,
    Se = 0,
    ie = null,
    ce = 0,
    W = 0,
    z = null,
    ye = (Ce, tt) =>
      prende(
        Ce,
        () => tt(1),
        () => tt(0),
      );
  // freio de parada: tecla P ou o botao na tela
  function freioP(v = !pk) {
    if (!oe) return;
    ((pk = v ? 1 : 0), DIESEL(oe.c.t) && oe.c.mod != 'valmet' ? oe.ef('estaciona', { solta: !pk }) : oe.ef(pk ? 'chave' : 'encaixa', { n: 4 }), pintaP());
  }
  function pintaP() {
    bP && ((bP.style.background = pk ? '#d8412f' : '#0b1c1ee0'), (bP.style.color = pk ? '#fff' : '#f4ead2'));
  }
  // chave do motor: letra E ou o botao na tela. Desligado por vontade, nao religa sozinho
  let desl = 0,
    bM = null,
    vM = '',
    avM = 0;
  function chaveM() {
    if (!oe || !J || pausa || solto || ue) return;
    const m = oe.eng;
    if (!desl && (m.ligado || Y > 0)) {
      ((desl = 1), (Y = 0), (fe = 0), (rt = 0), (Ee = 0), (J.mar = 0), m.partida(!1), m.desliga(), oe.ef('chave', { n: 2 }));
    } else if (!m.quebrou) ((desl = 0), (fe = 0), (m.afog = 0), (Y = 1.7), oe.ef('chave', { n: 3 }), m.partida(!0));
    pintaM();
  }
  function pintaM() {
    if (!bM || !oe) return;
    const v = Y > 0 ? 'p' : oe.eng.ligado ? 'l' : 'd';
    if (v == vM) return;
    vM = v;
    bM.style.background = v == 'd' ? '#d8412f' : '#0b1c1ee0';
    bM.style.color = v == 'd' ? '#fff' : v == 'p' ? '#f5b91f' : '#7ee2a0';
    bM.setAttribute('aria-label', v == 'd' ? 'Ligar o motor' : 'Desligar o motor');
  }
  // fica junto do pedal do freio; no teclado, no canto
  function lugarP() {
    if (!bP) {
      bP = document.createElement('button');
      ((bP.id = 'fpk'), (bP.textContent = 'P'), bP.setAttribute('aria-label', 'Freio de parada'));
      bP.style.cssText = 'position:fixed;z-index:4;width:50px;height:50px;min-height:0;padding:0;border-radius:50%;border:0;font:800 23px/1 "Barlow Condensed","Avenir Next",sans-serif;touch-action:none;user-select:none;-webkit-user-select:none';
      bP.onpointerdown = e => (e.preventDefault(), freioP());
      (document.body.append(bP), pintaP());
      ((bM = document.createElement('button')), (bM.id = 'fmo'), (vM = ''));
      bM.style.cssText = bP.style.cssText + ';display:grid;place-items:center';
      bM.innerHTML = '<svg viewBox="0 0 24 24" width="27" height="27" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" aria-hidden="true" style="pointer-events:none"><path d="M12 3.500v8"/><path d="M7.300 6.400a7.600 7.600 0 1 0 9.400 0"/></svg><i style="display:none;position:absolute;right:-5px;bottom:-5px;min-width:20px;height:20px;border-radius:5px;background:#f4ead2;color:#0b1c1e;font:700 13px/20px Barlow,Arial;text-align:center;pointer-events:none">E</i>';
      bM.onpointerdown = e => (e.preventDefault(), chaveM());
      (document.body.append(bM), pintaM());
    }
    const q = k_Zs('q1'),
      r = q && q.getBoundingClientRect(),
      m = k_Zs('fmt'),
      f = m && m.style.display != 'none' && m.getBoundingClientRect(),
      tc = oe.pd.classList.contains('tc'),
      q4 = k_Zs('q4') && k_Zs('q4').getBoundingClientRect();
    bP.style.display = (tc || (r && r.width)) && !pausa && !solto ? '' : 'none';
    if (tc) ((bP.style.left = innerWidth - (f ? 148 : 66) + 'px'), (bP.style.top = innerHeight - 74 + 'px'));
    else if (r && r.width) {
      const dt = innerHeight < 480,
        x = f ? f.left : r.left - 8,
        y = f ? f.top : r.top - 58;
      ((bP.style.left = (dt && f ? x + 8 : f ? x - 58 : q4 && q4.width ? q4.left - 58 : x) + 'px'), (bP.style.top = (dt && f ? y - 58 : f ? y : y) + 'px'));
    }
    // a chave fica ao lado do P, sempre para o lado livre
    ((bM.style.display = bP.style.display == 'none' ? 'none' : 'grid'), (bM.style.left = parseFloat(bP.style.left) - 58 + 'px'), (bM.style.top = bP.style.top), (bM.lastChild.style.display = tc ? 'block' : 'none'));
  }
  // passar marcha na mao. 
  function troca(d) {
    if (!oe || !J || !J.man || pausa || solto) return;
    const v = Math.max(0, me);
    rt && ((rt = 0), (Ee = 0));
    J.marcha(d, v);
  }
  function be() {
    let Ce = oe.pd;
    Ce.className = 'ci sm';
    let tt = J.ped;
    J.auto = tt ? 0 : 1;
    (J.man && (Ce.className = 'ci'),
      (Ce.innerHTML = `<button id="q9" class="a cn hide">Guardar na oficina</button><div id="cv1">${tt ? '<button id="q5"><i></i><span>Embreagem</span></button>' : ''}<div id="vo"><b></b><span>\u25C0 Arraste \u25B6</span></div></div><div id="cv2">${J.man ? '<button id="q4"><b>\u25BC</b></button><button id="q2"><b>\u25B2</b></button>' : ''}<button id="q1">Freio</button><button id="q3" class="p">Acelerar</button></div>`));
    let ft = 0,
      Rt = 62;
    if (
      (prende(
        k_Zs('vo'),
        St => {
          ((ft = St.clientX), (Rt = k_Pr(ft - 8, 30, 62)), (P = 0));
        },
        () => {
          P = 0;
        },
        St => {
          let Nt = St.clientX - ft;
          Nt > 62 ? ((ft += Nt - 62), (Nt = 62)) : Nt < -Rt && ((ft += Nt + Rt), (Nt = -Rt));
          let rn = Nt / (Nt < 0 ? Rt : 62);
          P = Math.sign(rn) * Math.pow(k_Pr((Math.abs(rn) - 0.06) / 0.94, 0, 1), 1.3);
        },
      ),
      ye(k_Zs('q1'), St => (U = St)),
      ye(k_Zs('q3'), St => (w = St)),
      J.man)
    ) {
      for (let [rn, Lt] of [
        ['q2', 1],
        ['q4', -1],
      ]) {
        let Bn = k_Zs(rn);
        (semToque(Bn),
          (Bn.onpointerdown = En => {
            (En.preventDefault(), troca(Lt));
          }));
      }
      let St = k_Zs('q5'),
        Nt = 0;
      St && prende(
        St,
        rn => {
          ((Nt = rn.clientY), (q = 1), (V = 1));
        },
        () => {
          ((q = 0), (V = 0));
        },
        rn => {
          V = k_Pr(1 - (Nt - rn.clientY) / 80, 0, 1);
        },
      );
    }
    k_Zs('q9').onclick = () => Ze();
  }
  let Fe = { KeyW: 'a', ArrowUp: 'a', KeyS: 'f', ArrowDown: 'f', KeyA: 'e', ArrowLeft: 'e', KeyD: 'd', ArrowRight: 'd' };
  (addEventListener('keydown', Ce => {
    // no teclado, Enter faz o que o botao do meio da tela oferece (carregar, descarregar, abastecer...)
    if (oe && Ce.code == 'KeyP' && !Ce.repeat && !pausa && !solto && !Ce.ctrlKey && !Ce.metaKey && !/INPUT|TEXTAREA/.test(Ce.target.tagName)) {
      (oe.pd.classList.add('tc'), (J.auto = 1), freioP());
      return;
    }
    if (oe && Ce.code == 'KeyE' && !Ce.repeat && !Ce.ctrlKey && !Ce.metaKey && !/INPUT|TEXTAREA/.test(Ce.target.tagName)) {
      if (!pausa && !solto) (oe.pd.classList.add('tc'), (J.auto = 1), Ce.preventDefault(), chaveM());
      return;
    }
    if (solto) return;
    if (oe && !pausa && !Ce.repeat && !ue && Ce.code == 'Enter' && !/INPUT|TEXTAREA/.test(Ce.target.tagName)) {
      let tt = k_Zs('q9');
      tt && !tt.classList.contains('hide') && tt.onclick && tt.onclick();
      Ce.preventDefault();
      return;
    }
    if (oe && !Ce.repeat && !ue && Ce.code == 'KeyT') {
      (z && z.f ? ne() : Q(), Ce.preventDefault());
      return;
    }
    if (oe && !pausa && !ue && J && J.man && !/INPUT|TEXTAREA/.test(Ce.target.tagName)) {
      const d = /^Shift/.test(Ce.code) ? 1 : Ce.code == 'KeyZ' && !Ce.ctrlKey && !Ce.metaKey ? -1 : 0; // Ctrl nao: Ctrl + W fecha a aba
      if (d) {
        // no teclado nao tem pedal de embreagem: ela trabalha sozinha
        (oe.pd.classList.add('tc'), (J.auto = 1), Ce.preventDefault());
        Ce.repeat || troca(d);
        return;
      }
    }
    if (!oe || !Fe[Ce.code]) return;
    ((te[Fe[Ce.code]] = 1), oe.pd.classList.add('tc'), (J.auto = 1), Ce.preventDefault());
  }),
    addEventListener('keyup', Ce => {
      delete te[Fe[Ce.code]];
    }),
    addEventListener('blur', () => (te = {})));
  // ---- Vida na Estrada: carga, freio quente, poeira
  const mTr = criaMolas(), // molas do caminhao
    mCa = criaMolas(), // e da carreta
    tb = { on: 0, r: 0, s: 1, t: 0, av: 0 }; // tombamento: risco de 0 a 1, lado, tempo
  let vAn = 0, // velocidade do quadro de antes
    aLo = 0, // aceleracao para frente, amaciada
    rug = 0, // quanto o chao balanca
    tXc = 0, // inclinacao da carreta para o lado
    cgT = 0; // quao carregado: 0 a 1
  const zeraMolas = () => (mTr.zera(), mCa.zera(), (tb.on = tb.r = tb.t = 0), (vAn = me), (aLo = 0));
  let pausa = 0,
    solto = 0,
    pk = 0, // freio de parada
    hd = 0, // parou no freio: fica parado ate acelerar
    fz = 0, // o pedal que parou o caminhao; a re pede outro toque
    bP = null,
    cMt = 0,
    avP = 0,
    tLP = 0,
    vq = 0,
    vz = 0,
    terra = 0,
    tFr = 0,
    vAv = {},
    vMk = null,
    vDc = '',
    vTi = null,
    vEl = null,
    cF = 0, // painel em faixa fina (celular)
    vTx = '',
    vAb = 0, // no celular o quadro do frete fica aberto ate esta hora
    vKf = '',
    vCr = null,
    // rumo que sai da estrada para o fundo do terreno
    foraDe = q => {
      let a = q.px - s[q.k].x,
        b = q.pz - s[q.k].z,
        l = Math.hypot(a, b) || 1;
      return { nx: a / l, nz: b / l };
    },
    BC = criaBasculante({
      cena: i,
      tex: e,
      alto: (a, b) => k_zi + k_Sa(a, b),
      ef: (n, o) => oe && oe.ef(n, o),
      rumo: () => $,
    }),
    CN = criaCano({
      cena: i,
      alto: (a, b) => k_zi + k_Sa(a, b),
      ef: (n, o) => oe && oe.ef(n, o),
      rumo: () => (oe && oe.carreta ? Qe : $),
      perde: () => estraga(0.12, 'Caiu ra\xE7\xE3o no ch\xE3o.'),
    }),
    // racao e farelo na granja saem pelo cano, no silo
    comCano = (o, d) => o && o.st && /^(racao|farelo)$/.test(o.c) && d && d.nx != null && (d.granja != null ? d.granja : !/^(Ra\xE7|Cop|Coop)/.test(d.n)) && ((oe.carreta || oe.car).userData.lg ? oe.carreta || oe.car : null),
    ponto = Ce => {
      if (/^r:/.test(Ce)) return LU.ponto(Ce);
      Ce = { 'Cooperativa Alto Uruguai': 'Cop\xE9rdia', 'Ra\xE7\xF5es Planalto': 'Ra\xE7\xF5es Sadia', 'Avi\xE1rio Linha S\xE3o Paulo': 'Avi\xE1rio Biasi', 'Avi\xE1rio Boa Vista': 'Avi\xE1rio Engel', 'Avi\xE1rio Rio do Peixe': 'Avi\xE1rio Sartoretto', 'Granja Santa Rita': 'Granja Schuh', 'Granja Tr\xEAs Pinheiros': 'Granja Dal Bello', 'Granja Bela Vista': 'Granja Koch', 'S\xEDtio do Pinhal': 'S\xEDtio Finger' }[Ce] || Ce;
      if (Ce == 'sadia') return { x: PATIO.x, z: PATIO.z, r: 24, n: 'Sadia do centro' };
      let tt = LI.sit.find(Rt => Rt.id == Ce);
      if (tt) return { x: tt.x, z: tt.z, r: 21, n: tt.n, li: tt.li, terra: 1, nx: tt.nx, nz: tt.nz, fs: 11 };
      // s: salao da comunidade, m: casas da vila. Ficam do outro lado da estrada, nao na granja
      if (/^[sm]:/.test(Ce)) {
        let q = LI.sit.find(Rt => Rt.id == Ce.slice(2));
        return { x: q.ox + q.tx * 8 - q.nx * 8, z: q.oz + q.tz * 8 - q.nz * 8, r: 15, n: (Ce[0] == 's' ? 'Sal\xE3o da ' : 'Vila da ') + (q.li || q.n.slice(q.n.indexOf('Linha'))), terra: 1 };
      }
      let ft = Ce == 'frig' ? 2 : Ce == 'posto0' ? 0 : Ce == 'posto1' ? 1 : -1;
      if (ft >= 0) {
        let [Rt, St] = f[ft].w(0, ft == 2 ? 30 : 23);
        return { x: Rt, z: St, r: ft == 2 ? 24 : 17, n: ['Posto Trevo', 'Posto Serra Alta', 'Frigor\xEDfico Sadia'][ft] };
      }
      let Rt = h.find(St => St.n.endsWith(Ce)) || h[0],
        St = Math.sign(Rt.d || 1) * 7.5;
      if (Rt.px != null) return { x: Rt.px, z: Rt.pz, r: Rt.pr, n: Ce, ...foraDe(Rt), fs: 6, falta: Rt.n.endsWith(Ce) ? 0 : 1 };
      return { x: s[Rt.k].x + u[Rt.k].x * St, z: s[Rt.k].z + u[Rt.k].z * St, r: 15, n: Ce, falta: Rt.n.endsWith(Ce) ? 0 : 1 };
    },
    pesoMais = (Ce, tt) => (oe.vida.cav ? 6500 : 0) + (tt ? Ce.t * 1e3 : 0),
    // caixas do frangueiro: v de 0 a 1
    caixas = v => {
      let Ce = vCr || (oe && oe.car);
      Ce && Ce.userData.frg && Ce.userData.frg(v, oe && oe.vida && oe.vida.fr && oe.vida.fr.c);
      oe && !oe.vida?.cav && ABERTA[oe.c.mod] && cargaAberta(oe.car, oe.c.mod, oe.vida && oe.vida.fr && oe.vida.fr.c, v, e);
    },
    // cargas que enchem e esvaziam a vista
    aVista = Ce => /^(frango|pinto|ovos|suino|leitao|matriz)$/.test(Ce) || (!oe.vida.cav && !!ABERTA[oe.c.mod]),
    // so cavalo anda com carreta
    tiraCarreta = () => {
      if (!vCr) return;
      (i.remove(vCr), vCr.traverse(Ce => Ce.isMesh && Ce.geometry.dispose()), (vCr = oe.carreta = null));
    },
    carrega = (Ce, tt = 1) => {
      ((oe.k.m = oe.k.m0 + pesoMais(Ce, tt)), J && J.peso());
      oe.vida.cav || tiraCarreta();
      if (!oe.vida.cav || vCr) return aVista(Ce.c) && caixas(tt);
      ((vCr = criaCarreta(oe.vida.cg(Ce).cr, { tex: e, fr: 'rodo', liv: 0, mc: MARCA.m })), (vCr.userData.din = 1), i.add(vCr));
      oe.c.vis && (oe.c.vis.s && frase(vCr, oe.c.vis.s), oe.c.vis.l && lameira(vCr, oe.c.vis, vCr.userData.xl));
      ((oe.carreta = vCr), (oe.engate = { jacare: -1.72, s113: -1.95, fnm210: -1.72, m1113: -1.72, p93c: -1.88 }[oe.c.mod] || -1.72), (et = 10.05), (Qe = $));
      caixas(tt);
    },
    descarrega = sai => {
      if (!oe) return;
      (CN.desmonta(), BC.fecha());
      ((oe.k.m = oe.k.m0), J && J.peso());
      oe.vida && !(sai && oe.vida.fr && oe.vida.fr.st) && caixas(0);
      tiraCarreta();
    },
    estraga = (Ce, tt) => {
      let ft = oe && oe.vida && oe.vida.fr;
      if (!ft || !ft.st) return;
      let Rt = ft.dano;
      ft.dano = Math.min(1, ft.dano + Ce * oe.vida.cg(ft).fr * (temP('bolsa') ? 0.5 : 1));
      tt && Math.floor(ft.dano * 12) > Math.floor(Rt * 12) && oe.diz(tt, 3);
    },
    poe_ = null,
    jor = null,
    poeira = (Ce, tt) => {
      if (!poe_) {
        let ft = document.createElement('canvas');
        ft.width = ft.height = 64;
        let Rt = ft.getContext('2d'),
          St = Rt.createRadialGradient(32, 32, 2, 32, 32, 31);
        (St.addColorStop(0, 'rgba(196,146,104,.75)'), St.addColorStop(1, 'rgba(196,146,104,0)'), (Rt.fillStyle = St), Rt.fillRect(0, 0, 64, 64));
        let Nt = new THREE.CanvasTexture(ft);
        ((Nt.colorSpace = THREE.SRGBColorSpace), (poe_ = { l: [], t: 0, i: 0 }));
        for (let rn = 0; rn < 14; rn++) {
          let Lt = new THREE.Sprite(new THREE.SpriteMaterial({ map: Nt, transparent: !0, depthWrite: !1, opacity: 0 }));
          ((Lt.visible = !1), (Lt.userData.din = 1), i.add(Lt), poe_.l.push({ s: Lt, v: 0 }));
        }
      }
      let ft = Math.abs(me);
      if (((poe_.t -= Ce * ft), terra && ft > 3 && poe_.t < 0)) {
        poe_.t = 2.6;
        let Rt = poe_.l[(poe_.i = (poe_.i + 1) % poe_.l.length)],
          St = oe.carreta ? Qe : $,
          Nt = tt * 0.42 + (oe.carreta ? 9 : 0),
          rn = (poe_.i % 2 ? 1 : -1) * 0.9,
          Lt = ve - Math.cos(St) * Nt + Math.sin(St) * rn,
          Bn = G + Math.sin(St) * Nt + Math.cos(St) * rn;
        ((Rt.v = 1), Rt.s.position.set(Lt, k_zi + k_Sa(Lt, Bn) + 0.5, Bn), (Rt.f = k_Pr(ft / 14, 0.3, 1)), (Rt.s.visible = !0));
      }
      for (let Rt of poe_.l)
        if (Rt.v > 0) {
          ((Rt.v -= Ce / 1.7), (Rt.s.position.y += Ce * 0.5));
          let St = 1.2 + (1 - Rt.v) * 4.2;
          (Rt.s.scale.set(St, St, 1), (Rt.s.material.opacity = Math.max(0, Rt.v) * 0.6 * Rt.f), Rt.v <= 0 && (Rt.s.visible = !1));
        }
    },
    // racao caindo da bica do silo enquanto carrega na Sadia ou na Coperdia
    jorro = on => {
      const f = oe.vida.fr;
      on = on && MR.ativo && f && !f.st && /^r:r[sc]$/.test(f.a) && /^(racao|farelo)$/.test(f.c);
      if (!on) return void (jor && (jor.visible = !1));
      if (!jor) {
        jor = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.36, 1.7, 9), new THREE.MeshStandardMaterial({ color: '#c79a55', roughness: 1 }));
        ((jor.userData.din = 1), i.add(jor));
      }
      const a = oe.carreta ? Qe : $,
        X = ve - Math.cos(a) * (oe.carreta ? 7 : 1.6),
        Z = G + Math.sin(a) * (oe.carreta ? 7 : 1.6);
      let m = 9,
        p = null;
      const F = MR.D.fab,
        L = f.a == 'r:rs' ? BICA.x.flatMap(x => [-7, 0, 7].map(o => emS(x, BICA.z + o))) : BICA_F.map(([x, z]) => [F[0] + x * F[2] - z * F[3], F[1] + x * F[3] + z * F[2]]);
      for (const q of L) { const d = Math.hypot(q[0] - X, q[1] - Z); d < m && ((m = d), (p = q)); }
      if ((jor.visible = m < 4)) (jor.position.set(p[0], k_zi + k_Sa(...p) + 3.6, p[1]), (jor.rotation.y += 0.7), jor.scale.setScalar(1).setX(0.85 + Math.random() * 0.3));
    },
    PORCO = /^(suino|leitao|matriz)$/,
    VIVO = /^(frango|suino|leitao|matriz)$/,
    temP = k => !!(oe && oe.c.tn && oe.c.tn.i && oe.c.tn.i[k]), // peca instalada no tuning
    alvoV = () => {
      let Ce = oe.vida && oe.vida.fr;
      if (!Ce) return null;
      // porco entra e sai pela rampa da granja, de re
      const q = ponto(Ce.st ? Ce.b : Ce.a);
      return q.rp && !oe.vida.cav && PORCO.test(Ce.c) ? { ...q, ...q.rp } : q;
    },
    vidaPasso = (Ce, tt) => {
      let ft = oe.vida,
        Rt = ft.fr,
        St = 0;
      if (!vMk) {
        vMk = new THREE.Group();
        let rn = new THREE.MeshBasicMaterial({ color: '#f5c518' }),
          Lt = new THREE.Mesh(new THREE.ConeGeometry(0.9, 1.8, 4), rn);
        ((Lt.rotation.x = k_vi), (Lt.position.y = 5.6), vMk.add(Lt), (vMk.userData.din = 1), i.add(vMk));
      }
      if (MR.ativo) {
        // o GPS do mapa de Concordia segue o frete; trocar de destino a mao vale ate a proxima etapa
        let k = Rt ? (Rt.st ? Rt.b : Rt.a) + Rt.st : ft.ir ? 'ir' : '';
        if (k != vMr) {
          vMr = k;
          let q = Rt ? alvoV() : ft.ir ? ponto(ft.ir) : null;
          q = q && { n: q.n, x: q.px ?? q.x, z: q.pz ?? q.z };
          ((MR.frete = q), MR.vaiPara(q));
        }
      }
      let Nt = alvoV(),
        cV = comCano(Rt, Nt),
        cS = cV ? CN.monta(Nt, cV) : (CN.S && CN.desmonta(), null);
      cS && (Nt = { ...Nt, x: cS.vx, z: cS.vz, r: 16 });
      vMk.visible = !!Nt;
      if (Nt) {
        (vMk.position.set(Nt.x, k_zi + k_Sa(Nt.x, Nt.z) + Math.sin(Ne * 3) * 0.3, Nt.z), (vMk.rotation.y += Ce * 2));
        Rt.tempo += Ce;
        // carreta frangueira vai vazia buscar a carga
        VIVO.test(Rt.c) && ft.cav && !vCr && carrega(Rt, Rt.st ? 1 : 0);
        let rn = x(ve - Nt.x, G - Nt.z) < Nt.r;
        rn && !vAv[Rt.st] && ((vAv[Rt.st] = 1), oe.diz(cS ? 'Chegou. Pare ao lado do silo, com a traseira perto dele.' : Rt.st ? 'Chegou. Pare e toque em Descarregar.' : Nt.re && !oe.carreta ? `Chegou. Encoste de ré na ${Nt.rp ? 'rampa' : 'doca'}.` : 'Chegou. Pare e toque em Carregar.', 5));
        if (vz > 0) {
          St = 8;
          if (Math.abs(me) > 0.8 || !rn) ((vz = 0), aVista(Rt.c) && caixas(Rt.st ? 1 : 0), oe.diz('Fique parado durante a carga.', 3));
          else if ((vz -= Ce) <= 0) {
            ((vz = 0), oe.ef('porta'));
            if (Rt.st) {
              (descarrega(), (vAv = {}), (St = 0), ft.chegou());
              return 0;
            }
            (BC.limpa(), carrega(Rt), (Rt.st = 1), (Rt.dano = 0), ft.carregou(Rt));
            St = 0;
          } else aVista(Rt.c) && caixas(Rt.st ? vz / 5 : 1 - vz / 5);
        } else if (cS) {
          vDc = '';
          if (rn) {
            let o = CN.alcance(cV);
            (vDc = o.d > o.max ? `Traseira a ${o.d.toFixed(1).replace('.', ',')} m do silo: chegue at\xE9 ${Math.floor(o.max * 2) / 2} m`.replace('.', ',') : o.d < o.min ? 'Perto demais do silo: afaste um pouco' : 'Traseira no lugar certo'), o.d <= o.max && o.d >= o.min && Math.abs(me) < 0.5 && !Pe && (St = 10);
          }
        } else if (rn && Nt.re && !oe.carreta && Math.cos($) * Nt.re[0] - Math.sin($) * Nt.re[1] < 0.9) {
          // doca: so carrega com a traseira encostada
          vAv.re || ((vAv.re = 1), oe.diz(`Aqui é de ré: manobre e encoste a traseira na ${Nt.rp ? 'rampa' : 'doca'}.`, 5));
        } else rn && Math.abs(me) < 0.7 && !Pe && (St = 7);
        if (Rt.st) {
          // carga comum aguenta curva; so os pintinhos sentem, e com aviso antes
          if (Rt.c == 'pinto') {
            let Lt = Math.abs(Z * me);
            vAv.cv = Math.max(0, (vAv.cv || 0) - Ce);
            Lt > 4.4 && !vAv.cv && ((vAv.cv = 5), oe.diz('Curva forte! Alivie, os pintinhos est\xE3o se amontoando.', 3));
            vAv.ct = Lt > 5.6 ? (vAv.ct || 0) + Ce : 0;
            vAv.ct > 0.9 && estraga(Ce * 0.03 * (Lt - 4.4), 'Curva forte demais: os pintinhos se machucaram.');
          }
        }
        Rt.prazo && Rt.tempo > Rt.prazo && !vAv.p && ((vAv.p = 1), oe.diz('Passou do prazo. O pagamento cai um pouco.', 4));
      }
      // painel da viagem
      if (!vEl) {
        ((vEl = document.createElement('button')),
          (vEl.id = 'frt'),
          (vEl.style.cssText = `position:fixed;z-index:3;left:calc(144px + env(safe-area-inset-left,0px));top:calc(${innerHeight < 480 ? 78 : 140}px + env(safe-area-inset-top,0px));max-width:calc(100vw - 212px);min-height:44px;padding:5px 11px;border-radius:12px;background:#0b1c1ed0;color:#efe6d0;font:600 13px/1.25 "Barlow Condensed","Avenir Next",sans-serif;text-align:left;box-shadow:none;border:0`),
          document.body.append(vEl),
          (vEl.onclick = () => {
            if (Math.min(innerWidth, innerHeight) < 500) {
              const ab = performance.now() < vAb;
              if (!ab || Math.abs(me) >= 1.2) return void ((vAb = ab ? 0 : performance.now() + 7e3), vEl.blur());
            }
            Math.abs(me) < 1.2 ? ft.abre() : oe.diz('Pare o caminh\xE3o para ver os fretes.', 3);
          }));
      }
      let rn = Rt ? Math.max(0, Rt.prazo - Rt.tempo) : 0,
        Lt = Rt
          ? `<b style="font-size:15px">${Rt.st ? 'Entregar' : 'Carregar'}: ${Nt.n}</b>${Nt.li ? `<br>${Nt.li}` : ''}<br>${ft.cg(Rt).n}, ${String(Rt.t).replace('.', ',')} t${Rt.prazo ? `, ${(rn / 60) | 0}:${String(Math.floor(rn % 60)).padStart(2, '0')}` : ''}${Rt.st && Rt.dano > 0.04 ? `, carga ${Math.round((1 - Rt.dano) * 100)}%` : ''}`
          : '<b style="font-size:15px">Sem carga</b><br>Pare e toque para ver fretes';
      (cS && vDc && (Lt = `${Lt.split('<br>')[0]}<br><b style="color:#ffd36a">${vDc}</b>`), oe.es && oe.es.av && (Lt = `${Lt.split('<br>')[0]}<br><b style="color:#ffd36a">${oe.es.av}</b>`),
        tFr > 0.55 && (Lt = `${Lt.split('<br>')[0]}<br><b style="color:#ff8a5a">Freio quente: ${oe.es && oe.es.fm ? 'reduza a marcha' : 'use o freio motor'}</b>`),
        0);
      // celular: so um "i"; abre ao tocar e quando o frete muda. Aviso importante aparece ao lado, numa linha
      const pq = Math.min(innerWidth, innerHeight) < 500, kf = Rt ? [Rt.a, Rt.b, Rt.c, Rt.st].join() : '';
      kf != vKf && ((vKf = kf), kf && (vAb = performance.now() + 5e3));
      const mini = pq && performance.now() >= vAb;
      if (mini) { const av = Lt.match(/<b style="color:#[^"]*">[^<]*<\/b>/); Lt = '<i>i</i>' + (av ? av[0] : ''); }
      (vEl.classList.toggle('mini', mini), vEl.classList.toggle('so', mini && Lt == '<i>i</i>'), vEl.setAttribute('aria-label', mini ? 'Informações do frete' : ''));
      Lt != vTx && ((vTx = Lt), (vEl.innerHTML = Lt));
      return St;
    };
  function Ze() {
    if (!oe || ue) return;
    ue = 1;
    let Ce = oe;
    (oe.ef('porta'), Ce.sair({ km: de / 1e3, max: Te * 3.6, voltou: ze, rebocou: !!(z && z.f) }));
  }
  let We = {
    W: i,
    LT: c,
    corta: re,
    blocos: y,
    postos: S,
    bombas: E,
    destinos: f,
    base: () => MR.base(),
    get cidade() {
      return _;
    },
    get comb() {
      return oe ? oe.c.comb : 0;
    },
    get v() {
      return me * 3.6;
    },
    get st() {
      return F;
    },
    get pos() {
      return { X: ve, Z: G, psi: $, ix: K, saiu: ze, km: de, re: rt, v: me };
    },
    get tr() {
      return J;
    },
    P: s,
    tg: d,
    N: o,
    i0: v,
    caixas: T,
    lugares: h,
    LI,
    MR,
    alt: k_Sa,
    moldes: (l = k_Fa) => moldes({ tex: e, LEVE: l }),
    // transito igual para os amigos: quem manda e quem recebe (sala.js)
    get traf() {
      return MR.ativo ? b2 : null;
    },
    get transito() {
      return MR.ativo ? b2 : b;
    },
    comando(Ce) {
      ('s' in Ce && (P = Ce.s), 'a' in Ce && (w = Ce.a), 'f' in Ce && (U = Ce.f), 'v' in Ce && (me = Ce.v));
    },
    poe(Ce, tt, ft) {
      ((ve = Ce), (G = tt), ($ = Qe = ft), (me = Z = 0), (ze = 1), zeraMolas());
      for (let Rt = 0, St = 1e9; Rt < o; Rt++) {
        let Nt = (s[Rt].x - Ce) ** 2 + (s[Rt].z - tt) ** 2;
        Nt < St && ((St = Nt), (K = Rt));
      }
    },
    teleporta(Ce) {
      ((ve = s[Ce].x + u[Ce].x * 2), (G = s[Ce].z + u[Ce].z * 2), ($ = Math.atan2(-d[Ce].z, d[Ce].x)), (me = 0), (K = Ce), (ze = 1));
    },
    termina: Ze,
    cena: i,
    alto: (Ce, tt) => k_zi + k_Sa(Ce, tt),
    get yaw() {
      return oe && oe.carreta ? Qe : $;
    },
    get reboque() {
      return oe ? oe.carreta : null;
    },
    get dentroDaRua() {
      return !!oe;
    },
    // muda o cambio com o caminhao na rua
    cambio(man, ped) {
      if (!oe || !J) return;
      ((J.ped = ped ? 1 : 0), (J.man = man || ped ? 1 : 0), be());
    },
    set frota(f) {
      FROTA = f;
    },
    set amigos(f) {
      AMIG = f;
    },
    set outros(f) {
      OUTROS = f;
    },
    // acostamento mais perto de um ponto, na mao certa
    beira(Ce, tt) {
      let ft = 0,
        Rt = 1e9;
      for (let St = 0; St < o; St++) {
        let Nt = (s[St].x - Ce) ** 2 + (s[St].z - tt) ** 2;
        Nt < Rt && ((Rt = Nt), (ft = St));
      }
      return [s[ft].x + u[ft].x * 2, s[ft].z + u[ft].z * 2, Math.atan2(-d[ft].z, d[ft].x)];
    },
    ponto,
    LU,
    distancia: (Ce, tt) => LI.dist(Ce.x, Ce.z, tt.x, tt.z),
    descarrega,
    repesa(f) {
      oe && ((oe.k.m = oe.k.m0 + pesoMais(f, 1)), J && J.peso());
    },
    get cano() {
      return CN.on ? CN : null;
    },
    CN,
    BC,
    // menu aberto com o mundo andando: ninguem no volante
    get solto() {
      return solto;
    },
    set solto(v) {
      ((solto = v ? 1 : 0), (w = U = P = V = 0), (te = {}), vEl && (vEl.style.visibility = v ? 'hidden' : ''));
    },
    get menu() {
      return pausa || solto;
    },
    freioP: v => freioP(v),
    get pausa() {
      return pausa;
    },
    set pausa(Ce) {
      ((pausa = Ce), (w = U = 0), (te = {}), vEl && (vEl.style.display = Ce ? 'none' : ''));
    },
    get freio() {
      return tFr;
    },
    get terra() {
      return terra;
    },
    // o que o amigo ouve do meu motor: giro, carga e se esta desligado, ligado, na partida ou no freio-motor
    get ronco() {
      if (!oe) return null;
      const m = oe.eng;
      return { r: m.rpm, c: m.map, a: m.ab, e: m.arranque && m.rpm < 420 ? 2 : m.ligado ? (m.fmt ? 3 : 1) : 0 };
    },
    chaveM,
    get desligado() {
      return desl;
    },
    get medeCambio() {
      return { mar: J.mar, sai: J.sai, slip: J.slip, rpm: oe.eng.rpm, lim: oe.dados.rpmMax };
    },
    get molas() {
      return { tb: { ...tb }, cg: cgT, lat: (Z * me) / 9.8 };
    },
    entra(Ce) {
      if (
        ((oe = Ce),
        trocaMapa(Ce.reg),
        (oe.k = { ...(Ce.k || CAMBIO[Ce.c.mod]) }),
        (oe.liq = LIQ[Ce.c.mod]),
        (oe.morreu = () => {
          fe = 1;
        }),
        Ce.carreta && (oe.k.m += 9e3),
        (oe.k.m0 = oe.k.m),
        (J = null),
        (tFr = vz = pausa = terra = solto = pk = hd = fz = desl = 0),
        (vAv = {}),
        (vTx = vMr = ''),
        zeraMolas(),
        (J = criaTrem(oe)),
        (J.auto = Ce.auto ? 1 : 0),
        (J.ped = J.auto ? 0 : 1),
        (J.man = J.ped || Ce.manual ? 1 : 0),
        n.fora(!0),
        Ce.patio
          ? ((ve = Ce.patio[0]), (G = Ce.patio[1]), ($ = Ce.patio[2]), (ze = 0), (et = 10.05), (Qe = $))
          : ((ve = 0), (G = 0), ($ = 0), (ze = 0)),
        (z = null),
        Ce.reboque)
      ) {
        let Rt = Ce.reboque,
          rn = { x: Math.cos(Rt.a), z: -Math.sin(Rt.a) },
          Lt = k_x1(Rt.mod, Rt.cor),
          Bn = Rt.x,
          En = Rt.z,
          Wn = k_zi + k_Sa(Bn, En);
        (Lt.position.set(Bn, Wn, En), (Lt.rotation.y = Rt.a), i.add(Lt));
        let ot = new THREE.Mesh(
          new THREE.ConeGeometry(0.3, 0.52, 3),
          new THREE.MeshStandardMaterial({ color: '#d8261c', emissive: '#8a0d08' }),
        );
        ot.position.set(Bn - rn.x * 10, Wn + 0.26, En - rn.z * 10);
        i.add(ot);
        {
          let gt = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.5, 4), new THREE.MeshBasicMaterial({ color: '#f5c518' }));
          ((gt.rotation.x = k_vi), i.add(gt), (ot.userData.mk = gt));
        }
        z = {
          g: Lt,
          tri: ot,
          mk: ot.userData.mk,
          x: Bn,
          z: En,
          k: Rt.k,
          cli: Rt.cli,
          f: 0,
          tx: rn.x,
          tz: rn.z,
          hl: Lt.userData.length / 2 + 0.15,
          hw: Lt.userData.width / 2 + 0.1,
        };
      }
      ((Ve = $),
        (me = Z = F = I = P = w = U = V = k = q = de = Te = Ue = rt = Ee = pe = ue = fe = xe = Re = D = Se = 0),
        (Pe = null),
        (_e = -1),
        oe.vida && oe.vida.fr && (oe.vida.fr.st || (oe.vida.cav && VIVO.test(oe.vida.fr.c))) && carrega(oe.vida.fr, oe.vida.fr.st ? 1 : 0),
        (oe.vida && oe.vida.fr && oe.vida.fr.st) || caixas(0),
        oe.c.comb == null && (oe.c.comb = 0.6),
        (Ne = 0),
        (ce = W = 0),
        (K = v),
        (Oe = {}),
        (te = {}),
        (He = 0),
        (ge = 0));
      for (let Rt of Ce.car.userData.wheels) Rt.rotation.order = 'YXZ';
      let tt = innerHeight < 480 ? 300 : Math.min(innerWidth - 20, 372),
        ft = 64;
      if (
        ((oe.pn.innerHTML = ''),
        // celular: faixa fina colada no alto, no canto direito
        (cF = Math.min(innerWidth, innerHeight) < 500 ? 1 : 0),
        cF && ((tt = 204), (ft = 24)),
        (Ye = document.createElement('canvas')),
        (Ye.className = cF ? 'fina' : ''),
        (Ye.width = tt * 2),
        (Ye.height = ft * 2),
        (Ye.style.cssText = `width:${tt}px;height:${ft}px;pointer-events:none`),
        oe.pn.append(Ye),
        (H = Ye.getContext('2d')),
        H.scale(2, 2),
        Ce.gp)
      ) {
        let Rt = document.createElement('button');
        ((Rt.id = 'gch'),
          (Rt.className = 'a'),
          (Rt.style.cssText = `position:fixed;z-index:4;display:none;right:calc(10px + env(safe-area-inset-right,0px));top:calc(${innerHeight < 480 ? 128 : 262}px + env(safe-area-inset-top,0px));min-height:56px;padding:8px 18px;font-weight:800;font-size:17px;border-radius:14px;box-shadow:0 2px 10px #0008`),
          document.body.append(Rt),
          (Rt.onclick = () => (z && z.f ? ne() : Q())));
      }
      if (
        ((Ye._w = tt),
        MR.abre(),
        z && MR.vaiPara({ n: 'Chamado de ' + z.cli, x: z.x, z: z.z }),
        be(),
        oe.eng.partida(!0),
        (Y = 2.4),
        (ie = null),
        Ce.destino)
      ) {
        // o cliente espera no patio, ao lado da vaga de carga
        let q = MR.roca.F.find(F_ => F_.n == Ce.destino.nome),
          Rt = LU.ponto('r:' + (q ? q.i : 0)),
          St = Rt.x - Rt.nz * 6,
          Nt = Rt.z + Rt.nx * 6,
          rn = k_gl(Ce.destino.cli, 0);
        (rn.position.set(St, k_zi + k_Sa(St, Nt), Nt), (rn.rotation.y = Math.atan2(Rt.nx, Rt.nz) + k_vi), i.add(rn), (ie = { p: Rt, g: rn }), MR.vaiPara({ n: Ce.destino.nome, x: Rt.px, z: Rt.pz }));
      }
      oe.diz(
        z
          ? `Chamado: ${Ce.reboque.cli} est\xE1 parado ${Ce.reboque.lug}. Siga a linha amarela do GPS.${k_Fa ? ' Toque no mapa para ver inteiro.' : ' T engata, H buzina.'}`
          : ie
            ? `Leve o conjunto at\xE9 o ${Ce.destino.nome}, ${Ce.destino.txt}. ${Ce.destino.cli} espera no p\xE1tio.`
            : J.auto
              ? J.man ? 'C\xE2mbio manual: \u25B2 engata, depois acelere. No teclado, Shift sobe e Z desce.' : 'Segure Acelerar, arraste no volante e saia pelo port\xE3o. P \xE9 o freio de parada. Para dar r\xE9, pare, solte o freio e segure de novo.'
              : 'Embreagem, \u25B2 1\xAA, acelere e solte devagar. Saia pelo port\xE3o.',
        ie || z ? 9 : 6,
      );
    },
    sai() {
      bP && (bP.remove(), (bP = null), bM.remove(), (bM = null));
      solto = 0;
      (oe && descarrega(1), BC.limpa(), vEl && (vEl.remove(), (vEl = null)), vMk && (vMk.visible = !1), poe_ && poe_.l.forEach(Ce => ((Ce.v = 0), (Ce.s.visible = !1))));
      if ((qe(), g && g.fecha(), trocaMapa(0), !!oe)) {
        oe.es && oe.es.sai();
        oe.eng.fmt = 0;
        ((oe.eng.rpmImposta = null), (oe.eng.vento = 0));
        for (let Ce of oe.car.userData.wheels) ((Ce.rotation.y = 0), (Ce.rotation.x = 0), rodaVolta(Ce));
        (oe.car.rotation.set(0, 0, 0), oe.car.userData.emp && apruma(oe.car), (oe.pn.innerHTML = ''), (oe.pd.className = 'hide'), (oe.pd.innerHTML = ''), n.fora(!1));
        {
          let Ce = k_Zs('gch');
          Ce && Ce.remove();
        }
        (z &&
          (i.remove(z.g, z.tri, z.mk),
          z.G && i.remove(z.G),
          z.g.traverse(Ce => {
            Ce.isMesh && Ce.geometry.dispose();
          }),
          (z = null)),
          ie &&
            (i.remove(ie.g),
            ie.g.traverse(Ce => {
              Ce.isMesh && (Ce.geometry.dispose(), Ce.material.dispose());
            }),
            (ie = null)),
          (oe = null));
      }
    },
    passo(Ce, tt) {
      if (pausa) {
        CN.on && (vMk && (vMk.visible = !1), CN.passo(Ce, tt));
        BC.on && (vMk && (vMk.visible = !1), BC.passo(Ce, tt));
        if (!oe) return;
        ((oe.eng.acel = 0), (oe.eng.rpmImposta = null), J && (J.mar = 0), (me = 0));
        return;
      }
      let ft = oe.eng,
        Rt = oe.k,
        St = ft.leitura(),
        Nt = oe.rx,
        rn = oe.car.userData,
        Lt = Math.max(2.3, Math.max(...rn.wheels.map(De => De.position.x)) - Math.min(...rn.wheels.map(De => De.position.x))),
        Bn = DIANT(oe.c.t),
        En = oe.dados.rpmMax,
        Wn = DIESEL(oe.c.t);
      (Y > 0 &&
        (Y -= Ce) <= 0 &&
        (ft.partida(!1), (!ft.ligado || ft.rpm < 330) && oe.diz('O motor n\xE3o pega. Volte e veja o que falta.', 5)),
        ft.quebrou ||
          (ft.ligado ? (fe = 1) : fe && !desl && Y <= 0 && !D && ((fe = 0), J.auto && (J.mar = 0), (Y = 1.6), (ft.afog = 0), ft.partida(!0))),
        oe.dano && oe.dano(St.pino, Ce) == 2 && ((ft.est.bomba = 0), (w = 0)));
      let ot = te.a ? 1 : w,
        gt = te.f ? 1 : U,
        qt = (te.d ? 1 : 0) - (te.e ? 1 : 0);
      (solto || tb.on) && ((ot = gt = qt = 0), (P = 0));
      // motor desligado pelo motorista: sem marcha e sem acelerador
      if (desl) {
        (J.mar && (J.mar = 0), (rt = 0));
        if (ot > 0.1 && (avM -= Ce) < 0) ((avM = 6), oe.diz(oe.pd.classList.contains('tc') ? 'Motor desligado. Aperte E para ligar.' : 'Motor desligado. Toque no bot\xE3o vermelho para ligar.', 3));
        ot = 0;
      } else avM = 0;
      pintaM();
      cgT = oe.vida && Wn ? k_Pr((Rt.m - Rt.m0) / (oe.vida.cav ? 24e3 : 13e3), 0, 1) : 0;
      if (pk) {
        if (ot > 0.1 && Math.abs(me) < 1 && (avP -= Ce) < 0) ((avP = 6), oe.diz(oe.pd.classList.contains('tc') ? 'Freio de parada puxado. Aperte P para soltar.' : 'Freio de parada puxado. Toque no P para soltar.', 3));
        ot = 0;
      } else avP = 0;
      // P 93: sobrando forca, pula uma marcha em vez de trocar de segundo em segundo
      const pulaMarcha = n => {
        const g = Rt.g[n + 1];
        if (!Rt.pula || !g) return 0;
        const gi = ((me / Rt.r) * 60 * g * Rt.f) / (2 * k_vi);
        if (gi < 990) return 0;
        const sub = (k_Sa(ve + Math.cos($) * 6, G - Math.sin($) * 6) - k_Sa(ve - Math.cos($) * 6, G + Math.sin($) * 6)) / 12;
        const F = (ft.torqueEm(gi, 1) * 0.95 * g * Rt.f * 0.9) / Rt.r,
          Re_ = 0.6 * Rt.cx * Rt.A * me * me + Rt.m * 9.81 * (0.02 + Math.max(0, sub));
        return F - Re_ > Rt.m * 0.28;
      };
      // o pedal que parou o caminhao so segura; para dar re, solta e aperta de novo
      gt ? Math.abs(me) > 0.25 && !rt && (fz = 1) : (fz = 0);
      hd = ot > 0.03 || (rt && gt) ? 0 : (gt && !rt) || (rt && !gt) || solto ? (Math.abs(me) < 0.4 ? 1 : hd) : hd;
      (tLP -= Ce) < 0 && ((tLP = 0.4), lugarP());
      if (
        (rt
          ? ot > 0.1 && me > -0.4 && ((rt = 0), (Ee = 0))
          : gt && !fz && !pk && Math.abs(me) < 0.25
            ? ((Ee += Ce), Ee > 0.45 && ft.ligado && ((rt = 1), (J.mar = 0), oe.ef('encaixa')))
            : (Ee = 0),
        J.auto && !rt && ((pe -= Ce), pe < 0 && ft.ligado && Y <= 0))
      ) {
        let De = ft.rpm,
          $e = Rt.g,
          Xe = J.mar;
        J.man ? 0 : Xe
          ? De > En * (ot > 0.5 ? (Rt.pula ? 0.89 : 0.86) : 0.7) && ot && Xe < $e.length && me > (Wn ? 0.4 : 3)
            ? (J.marcha(pulaMarcha(Xe) ? 2 : 1, me), (pe = Rt.pula ? 0.9 : 0.7))
            : Xe > J.sai && De < En * (Rt.pula ? 0.43 : 0.46) && (De * $e[Xe - 2]) / $e[Xe - 1] < En * 0.82
              ? (J.marcha(-1, me), (pe = 0.6))
              : oe.es && oe.es.fm && !ot && Xe > 2 && me > 6.5 && (De * $e[Xe - 2]) / $e[Xe - 1] < En * 0.9
                ? (J.marcha(-1, me), (pe = 0.55))
              : me < 0.3 && !ot && (J.mar = 0)
          : ot && !J.man && ((J.mar = J.sai - 1), J.marcha(1, Math.max(0, me)), (pe = 0.7));
      }
      let Ht = Math.cos($),
        dt = Math.sin($),
        yn = (k_Sa(ve + Ht * 1.5, G - dt * 1.5) - k_Sa(ve - Ht * 1.5, G + dt * 1.5)) / 3,
        oa = Math.max(1, Math.ceil(Ce / 0.0045)),
        Dn = Ce / oa,
        Ua = 9.81,
        Ea = (ve - s[K].x) * u[K].x + (G - s[K].z) * u[K].z,
        rg = MR.ativo ? MR.pista(ve, G) : null,
        Gn = rg ? (rg.u > (MR.cid(ve, G) ? 14 : 2.2) && !MR.noLote(ve, G) ? rg.d : 0) : !k_zs(ve, G) && !Me(ve, G) && !Ae(ve, G) && !m.some(De => x(ve - De[0], G - De[1]) < De[2]) ? Math.abs(Ea) > k_Bv / 2 + 1 : 0;
      rg && (Ea = rg.d);
      terra = rg ? (!Gn && rg.t ? 1 : 0) : !Gn && Math.abs(Ea) > k_Bv / 2 + 1 && LI.perto(ve, G).d < 60 && !k_zs(ve, G) && !Me(ve, G) && !Ae(ve, G) ? 1 : 0;
      let calor = 0,
        d0 = de,
        fmF = 0,
        freioMotor = ped => {
          if (!oe.es || !oe.es.fm || ped > 0.05 || !J.mar || !ft.ligado || (J.auto ? 0 : k > 0.5) || me < 0.6) return (fmF = 0);
          // segura mais quanto mais alto o giro. Peso acima do limite passa do que ele aguenta
          let r = k_Pr((((me / Rt.r) * 60 * Rt.g[J.mar - 1] * Rt.f) / (2 * k_vi) - ft.est.lenta) / (En - ft.est.lenta), 0, 1.1),
            ex = oe.vida && oe.vida.fr && oe.vida.fr.st ? (oe.vida.fr.ex || 0) * 1e3 : 0;
          return (fmF = (Rt.m - ex) * (temP('freiomotor') ? 1.75 : 1) * (0.35 + 0.75 * r) * k_Pr(me / 5, 0, 1));
        };
      /* o eixo de tras so rola, nao anda de lado: o caminhao gira em volta dele e quem abre e a
         frente. eT = distancia do meio do caminhao ate esse eixo (no truck, o meio dos dois) */
      const xR = Math.min(...rn.wheels.map(De => De.position.x)),
        lR = rn.wheels.filter(De => De.position.x < xR + 2).map(De => De.position.x),
        eT = -lR.reduce((a, b) => a + b, 0) / lR.length,
        // pesado nao faz curva no limite do pneu
        lC = Wn && Rt.m > 3500 ? 0.76 : 1.28,
        tbL = limiteTomba(cgT, oe.vida && oe.vida.fr && /^(racao|frango|suino|leitao|matriz|marav|leite|cong|carne|geral)$/.test(oe.vida.fr.c), oe.vida && oe.vida.cav) * (temP('feixe') ? 1.1 : 1) * (temP('bolsa') ? 1.04 : 1);
      for (let De = 0; De < oa; De++) {
        k += k_Pr(V - k, -Dn * (q ? 9 : 2.3), Dn * 14);
        let $e = k_Pr(P + qt, -1, 1);
        F += k_Pr($e - F, -Dn * (qt ? 2.4 : 5.2), Dn * (qt ? 2.4 : 5.2));
        let Xe = Nt.jogo * 0.26;
        F - I > Xe ? (I = F - Xe) : I - F > Xe && (I = F + Xe);
        let Je = J.mu * (Gn ? 0.68 : terra ? Math.min(0.97, 0.8 * (oe.mc.ch || 1) * (temP('bloqueio') ? 1.2 : 1)) : 1) * (1 - 0.12 * oe.mc.quica),
          lt = Je * Ua,
          // carregado, o freio e o mesmo e o peso nao; quente, ele some
          vt = (oe.vida ? Rt.m0 * 7.2 + (Rt.m - Rt.m0) * 4.2 : Rt.m * (oe.carreta ? 5.4 : 7.2)) * oe.mc.fre * (temP('reforc_lona') ? 1.15 : 1) * (1 - 0.62 * k_Pr((tFr - 0.55) / 0.45, 0, 1)) * (oe.es ? oe.es.m.fre : 1),
          // carregado, devagar ele nao deixa virar a ponto de tombar; correndo, deixa
          ct = Math.min(0.76, Math.atan((Lt * Math.min(lC * lt, cgT > 0.3 ? tbL * Ua * (0.92 + 0.45 * k_Pr((me - 13) / 9, 0, 1)) : 99)) / Math.max(me * me, 1))),
          yt = I * ct + (oe.mc.puxa + (oe.es ? oe.es.m.puxa : 0)) * 0.0022 * Math.min(1, Math.abs(me) / 12);
        if (rt)
          ((me += k_Pr((gt ? -2.4 : 0) - me, -Dn * 1.1, Dn * 3)),
            (Z += ((me / Lt) * Math.tan(yt) - Z) * Math.min(1, Dn * 8)),
            (ft.acel = gt ? 0.32 : 0),
            (ft.rpmImposta = null));
        else {
          me < 0 && (me = Math.min(0, me + Dn * 4));
          let Mt = J.passo(Dn, Math.max(0, me), ot, gt, k),
            xt = Math.max(gt, pk * 0.75) * Math.min(vt, Rt.m * lt * 0.97),
            gn = 0.6 * Rt.cx * Rt.A * me * me + (me > 0.05 ? Rt.m * Ua * (Gn ? 0.09 : terra ? 0.024 : 0.014) : 0),
            ln = Mt - freioMotor(ot);
          oe.es && me > 0.05 && (gn += Rt.m * oe.es.m.arr);
          (Gn && Mt > Rt.m * Ua * 0.26 && (ln = Rt.m * Ua * 0.26), (J.lat = k_Pr(Math.abs(Z * me) / lt, 0, 0.98)));
          let pn = (me / Lt) * Math.tan(yt),
            ea = Math.abs(pn * me) / lt;
          (ea > 1 && ((pn /= ea), (J.pat = 1)),
            (Z += (pn - Z) * Math.min(1, Dn * 8)),
            (me = Math.max(0, me + ((ln - gn - xt) / (Rt.m * 1.05) - (me > 0.3 || yn < 0 ? Ua * yn * (oe.vida ? (yn < 0 ? 0.5 + 0.3 * k_Pr((Rt.m - Rt.m0) / 6e3, 0, 1) : 0.5 + 0.35 * cgT * k_Pr(2 - yn / 0.08, 0, 1)) : 0.15) : 0)) * Dn)));
          {
            // descendo carregado a lona nao tem folga para esfriar
            let cal = ((xt * me) / (Rt.m0 * 900 + (Rt.m - Rt.m0) * 250)) * (yn < -0.035 && Rt.m > Rt.m0 * 1.2 ? 4.5 : 1) * (temP('retarder') ? 0.42 : 1) * (temP('reforc_lona') ? 0.72 : 1);
            calor += cal * Dn;
            tFr = oe.vida ? k_Pr(tFr + (cal - tFr * (0.012 + me * 0.0009)) * Dn, 0, 1.1) : 0;
          }
        }
        // parado e parado: nem ladeira nem marcha lenta tiram do lugar
        (pk || hd) && Math.abs(me) < 0.4 && (me = Z = 0);
        ((ve -= Math.cos($) * eT), (G += Math.sin($) * eT));
        if ((($ -= Z * Dn), (ve += Math.cos($) * eT), (G -= Math.sin($) * eT), (ve += Math.cos($) * me * Dn), (G -= Math.sin($) * me * Dn), oe.carreta)) {
          let Mt = $ - Qe;
          for (; Mt > k_vi;) Mt -= 2 * k_vi;
          for (; Mt < -k_vi;) Mt += 2 * k_vi;
          ((Qe += (me / et) * Math.sin(Mt) * Dn), Math.abs(Mt) > 1.15 && (Qe = $ - Math.sign(Mt) * 1.15));
        }
        ((de += Math.abs(me) * Dn), (xe += Math.abs(me) * Dn), (Re += gt * Math.abs(me) * Dn), (Ne += Dn), ft.passo(Dn));
      }
      ((Te = Math.max(Te, me)), xe > 200 && qe());
      // rotula no sentido errado: avisa uma vez por passagem
      if (rg && me > 1.5) {
        cMt = MR.contra(ve, G, $) ? cMt + Ce : Math.max(0, cMt - Ce * 0.3);
        cMt > 0.8 && cMt < 50 && ((cMt = 60), oe.diz('Contram\xE3o! A r\xF3tula \xE9 s\xF3 para um lado: entre pela direita.', 4));
        cMt > 50 && cMt < 58 && (cMt = 0);
      }
      if (!rg) {
        let De = 1e9,
          $e = K;
        for (let Xe = -20; Xe <= 30; Xe++) {
          let Je = (K + Xe + o) % o,
            lt = (s[Je].x - ve) ** 2 + (s[Je].z - G) ** 2;
          lt < De && ((De = lt), ($e = Je));
        }
        if (De > 900)
          for (let Xe = 0; Xe < o; Xe += 3) {
            let Je = (s[Xe].x - ve) ** 2 + (s[Xe].z - G) ** 2;
            Je < De && ((De = Je), ($e = Xe));
          }
        K = $e;
      }
      ve > 13.5 &&
        !ze &&
        de > (oe.patio ? 12 : 28) &&
        ((ze = 1),
        !z &&
          !ie &&
          !(oe.vida && oe.vida.sem) &&
          oe.diz(
            oe.patio
              ? 'Para guardar, volte ao p\xE1tio de manobra da oficina e toque em Guardar.'
              : 'D\xEA a volta e entre de novo no port\xE3o. Ou toque em Guardar quando estiver na frente.',
            5,
          ));
      {
        let De = (rn.width / 2) * 0.86,
          $e = rn.length / 2 - De,
          Xe = [$e, 0, -$e].map(ct => [ve + Math.cos($) * ct, G - Math.sin($) * ct]),
          Je =
            ve < 15 && G > -46 && G < 40
              ? [
                  // as duas primeiras sao o muro do patio antigo, que nao existe no mapa novo
                  ...(rg && !oe.gp ? XP : X),
                  ...(oe.gp || rg ? [] : [[8.5, 11.1, -32.9, -24.1]]),
                  ...(oe.carreta ? [[8.9, 9.35, -3.2, 3.2]] : []),
                  ...(ve < 9.5 ? n.cxs : []),
                ]
              : [],
          lt = 0,
          vt = 0;
        for (let [ct, yt] of Xe) {
          let Mt = rg ? (ve > 14 || ve < -70 || Math.abs(G) > 46 ? MR.bate(ct, yt, De) : null) : _.bate(ct, yt, De);
          if (Mt) {
            ((lt = Mt[0]), (vt = Mt[1]));
            break;
          }
        }
        // o reboque tambem nao atravessa parede: de lado ele desvia, de re o conjunto para
        if (oe.carreta && rg && (ve > 30 || ve < -86 || Math.abs(G) > 62)) {
          const c = Math.cos(Qe),
            e = Math.sin(Qe),
            hX = ve + Math.cos($) * oe.engate,
            hZ = G - Math.sin($) * oe.engate;
          for (const d of [12, 7]) {
            const q = MR.bate(hX - c * d, hZ + e * d, 1.1);
            if (!q) continue;
            const lad = q[0] * e + q[1] * c,
              tras = q[0] * c - q[1] * e;
            Qe += k_Pr(lad / d, -0.02, 0.02);
            if (me < 0 && tras > 0) ((ve += c * tras), (G -= e * tras), (me *= Math.pow(0.001, Ce)), B <= 0 && (oe.ef('pancada', { g: 0.35 }), (B = 0.8)));
            break;
          }
        }
        if (CN.S)
          for (let [ct, yt] of Xe) {
            let a = ct - CN.S.x,
              b = yt - CN.S.z,
              l = Math.hypot(a, b) || 1;
            l < De + 1.4 && ((lt = (a / l) * (De + 1.4 - l)), (vt = (b / l) * (De + 1.4 - l)));
          }
        for (let [ct, yt] of Xe)
          for (let Mt of Je) {
            let xt = k_Pr(ct, Mt[0], Mt[1]),
              gn = k_Pr(yt, Mt[2], Mt[3]),
              ln = ct - xt,
              pn = yt - gn,
              ea = Math.hypot(ln, pn);
            if (ea < De && ea > 1e-4) {
              let Pi = (De - ea) / ea;
              Math.abs(ln * Pi) + Math.abs(pn * Pi) > Math.abs(lt) + Math.abs(vt) && ((lt = ln * Pi), (vt = pn * Pi));
            }
          }
        for (let ct of [...(z && !z.f ? [z] : []), ...(rg ? (b2 ? b2.perto(ve, G, 9) : []) : b ? b.perto(ve, G, 9) : [])])
          for (let [yt, Mt] of Xe) {
            let xt = yt - ct.x,
              gn = Mt - ct.z,
              ln = xt * ct.tx + gn * ct.tz,
              pn = -xt * ct.tz + gn * ct.tx,
              ea = k_Pr(ln, -ct.hl, ct.hl),
              Pi = k_Pr(pn, -ct.hw, ct.hw),
              en = ln - ea,
              ra = pn - Pi,
              Da = Math.hypot(en, ra),
              un;
            if (Da >= De) continue;
            if (Da < 1e-4) {
              let sa = ct.hl - Math.abs(ln),
                ia = ct.hw - Math.abs(pn);
              (ia < sa ? ((en = 0), (ra = (pn < 0 ? -1 : 1) * (ia + De))) : ((en = (ln < 0 ? -1 : 1) * (sa + De)), (ra = 0)), (un = 1));
            } else un = (De - Da) / Da;
            let Et = (en * ct.tx - ra * ct.tz) * un,
              Bt = (en * ct.tz + ra * ct.tx) * un;
            (Math.abs(Et) + Math.abs(Bt) > Math.abs(lt) + Math.abs(vt) && ((lt = Et), (vt = Bt)), ct.v && (ct.v.v *= 0.6));
          }
        ((lt || vt) &&
          ((ve += lt),
          (G += vt),
          Math.abs(me) > 1 && B <= 0 && (oe.ef('pancada', { g: k_Pr(Math.abs(me) / 8, 0.3, 1) }), (estraga(k_Pr((Math.abs(me) - 1.8) / 40, 0, 0.3), 'Batida: a carga sentiu.'), (B = 0.5))),
          (me *= Math.pow(0.02, Ce))),
          (B -= Ce));
      }
      (((Gn && (rg ? rg.u > 38 : Math.abs(Ea) > 30 && LI.perto(ve, G).d > 34)) || (Gn && Math.abs(me) < 0.5 && (Ue += Ce) > 12)) &&
        ((() => {
          if (rg) return void ([ve, G, $] = MR.beira(ve, G, $));
          let De = LI.perto(ve, G);
          if (De.d < Math.abs(Ea)) {
            let $e = LI.L[De.l],
              Xe = LI.tg($e, De.i),
              Je = Xe[0] * Math.cos($) - Xe[1] * Math.sin($) < 0 ? -1 : 1;
            ((ve = $e.q[De.i].x), (G = $e.q[De.i].z), ($ = Math.atan2(-Xe[1] * Je, Xe[0] * Je)));
          } else ((ve = s[K].x + u[K].x * 2), (G = s[K].z + u[K].z * 2), ($ = Math.atan2(-d[K].z, d[K].x)));
        })(),
        (Qe = $),
        (me = Z = Ue = 0),
        (J.mar = 0),
        oe.diz('O guincho p\xF4s voc\xEA de volta na estrada.', 3)),
        Gn || (Ue = 0));
      {
        let De = oe.c,
          $e = R(De.mod) * (temP('tanque') ? 1.6 : 1),
          Xe = oe.vida ? 6.1 : C[Wn ? 'd' : 'g'],
          cb0 = De.comb;
        if (
          ((De.comb = Math.max(
            0,
            De.comb - ((((((Math.abs(me) * Ce) / 1e3) * 9) / j(De.mod)) * (oe.vida ? 0.8 + (0.2 * Rt.m) / 8e3 : oe.carreta ? 1.6 : 1) + (ft.ligado ? Ce * 0.004 : 0)) * (rg ? (oe.vida ? 0.45 : 0) : 1)) / $e,
          )),
          oe.es && oe.es.diesel(Math.max(0, cb0 - De.comb) * $e * Xe),
          De.comb <= 0 && !D && ((D = 1), (Se = 3), ft.desliga(), oe.diz('Acabou o combust\xEDvel.', 4)),
          D && (Se -= Ce) < 0 && !ue)
        ) {
          ((ue = 1), oe.sair({ km: de / 1e3, max: Te * 3.6, voltou: ze, seco: 1 }));
          return;
        }
        De.comb < 0.12 && !Oe.c && ((Oe.c = 1), oe.diz('Pouco combust\xEDvel. Procure um posto.', 5));
        let Je = rn.length / 2,
          lt =
            !D && (!rg || oe.vida) &&
            (rg ? LU.bombas : E).find(ln => [Je * 0.7, 0, -Je * 0.7].some(pn => Math.hypot(ve + Math.cos($) * pn - ln.x, G - Math.sin($) * pn - ln.z) < 4.7)),
          vt = () => {
            (Pe.L > 0.5 && (oe.ef('moeda'), oe.diz(`${Math.round(Pe.L)} litros de ${Wn ? 'diesel' : 'gasolina'}: ${N(Pe.v)}.`, 5)),
              (Pe = null),
              (_e = -1));
          };
        if (Pe)
          if (!lt || Math.abs(me) > 0.7 || De.comb >= 0.999) vt();
          else {
            let ln = Math.min(($e / 4.5) * Ce, (1 - De.comb) * $e, oe.grana() / Xe);
            ln < 1e-4
              ? (De.comb < 0.99 && oe.diz('Falta dinheiro para abastecer.', 3), vt())
              : ((De.comb += ln / $e),
                (Pe.L += ln),
                (Pe.v += ln * Xe),
                oe.paga(ln * Xe),
                (Pe.t -= Ce) < 0 && ((Pe.t = 0.35), oe.ef('spray', { dur: 0.3 })));
          }
        let ct = 0;
        if (ie) {
          let ln = ie.p;
          ((ct = x(ve - ln.x, G - ln.z) < ln.r ? 1 : 0),
            (ie.z = ct),
            ct && !Oe.e && ((Oe.e = 1), oe.diz(`${oe.destino.cli} est\xE1 aqui. Pare o conjunto e toque em Entregar.`, 6)));
        }
        {
          let ln = k_Zs('gch');
          if (ln) {
            let pn = z ? Math.round(x(ve - z.x, G - z.z)) : 0,
              ea = z
                ? z.f
                  ? 'DESENGATAR'
                  : pn < 18
                    ? 'ENGATAR'
                    : `Engatar: faltam ${pn < 1e3 ? pn + ' m' : (pn / 1e3).toFixed(1).replace('.', ',') + ' km'}`
                : '';
            ln._t != ea &&
              ((ln._t = ea),
              (ln.textContent = ea),
              (ln.style.display = ea ? '' : 'none'),
              (ln.style.opacity = z && !z.f && pn >= 18 ? 0.72 : 1));
          }
          z &&
            z.mk &&
            ((z.mk.visible = !z.f),
            (z.mk.rotation.y += Ce * 2.4),
            z.mk.position.set(z.x, k_zi + k_Sa(z.x, z.z) + 5.4 + Math.sin(Ne * 3) * 0.35, z.z));
        }
        let yt = 0;
        z &&
          !z.f &&
          ((yt = x(ve - z.x, G - z.z) < 18 ? 1 : 0),
          yt &&
            !Oe.r &&
            ((Oe.r = 1),
            oe.diz(k_Fa ? 'Pare perto do caminh\xE3o e toque em Engatar.' : 'Pare perto do caminh\xE3o e aperte T para engatar.', 7)));
        let Mt = ze && (oe.patio ? ve < 16.5 && G > -43 && G < -7 : ve < 20 && Math.abs(G) < 14),
          xt = k_Zs('q9'),
          gn = Pe ? 3 : lt && Math.abs(me) < 0.7 && De.comb < 0.985 ? 2 : ct && Math.abs(me) < 0.7 ? 4 : Mt && Math.abs(me) < 4 ? 1 : 0;
        let vS = oe.vida ? vidaPasso(Ce, oe.carreta) : 0;
        if (pausa || !oe) return;
        vS && !Pe && (gn = vS);
        let eS = oe.es
          ? oe.es.passo(Ce, {
              x: ve,
              z: G,
              v: me,
              hx: Math.cos($),
              hz: -Math.sin($),
              len: rn.length,
              dist: de - d0,
              calor,
              arrasta: Math.max(0, Math.abs(Z * me) - 2.2) + (J.pat ? 3 : 0),
              hot: tFr,
              terra,
              sobe: yn,
              naCid: rg ? MR.cid(ve, G) : k_zs(ve, G),
              naPista: !terra && Math.abs(Ea) < 6,
              lado: Math.abs(Ea),
              fora: terra || Gn || (rg ? MR.noLote(ve, G) || !!MR.roca.em(ve, G) : Me(ve, G) || Ae(ve, G)),
              fr: !!(oe.vida && oe.vida.fr),
            })
          : null;
        if (pausa || !oe) return;
        !eS && !vS && !Mt && !Pe && oe.vida && oe.vida.porta && Math.abs(me) < 0.7 && (eS = oe.vida.porta(ve, G));
        ft.fmt = fmF > 0 ? k_Pr(fmF / (Rt.m * 0.6), 0.35, 1) : 0;
        eS && !Pe && ((gn = 9), xt && xt._r != eS.t && ((xt._r = eS.t), (_e = -1)));
        oe.vida && poeira(Ce, rn.length);
        oe.vida && jorro(vS == 8);
        vS == 8 && xt && (xt.textContent = `${oe.vida.fr.st ? 'Descarregando' : 'Carregando'}: ${Math.round((1 - vz / 5) * 100)}%`);
        xt &&
          (Pe && (xt.textContent = `Abastecendo: ${Math.round(Pe.L)} L. Parar`),
          gn != _e &&
            ((_e = gn),
            xt.classList.toggle('hide', !gn),
            gn == 1
              ? ((xt.textContent = z && z.f ? 'Soltar o caminh\xE3o na oficina' + (k_Fa ? '' : ' (T)') : oe.vida && oe.vida.sem ? 'Entrar na mec\xE2nica' : 'Guardar na oficina'),
                (xt.onclick = () => Ze()))
              : gn == 7
                ? ((xt.textContent = `${oe.vida.fr.st ? 'Descarregar' : 'Carregar'} ${oe.vida.cg(oe.vida.fr).n.toLowerCase()}`),
                  (xt.onclick = () => {
                    const o = oe.vida;
                    if (o.fr.st && !o.cav && oe.car.userData.basc) {
                      if (BC.on) return;
                      ((_e = -1), (gn = 0), oe.ef('encaixa'), o.pausar(1));
                      BC.abre(oe.car, o.fr.c, () => {
                        o.pausar(0);
                        (descarrega(), (vAv = {}), o.chegou());
                      });
                      return;
                    }
                    ((vz = 5), (_e = -1), oe.ef('encaixa'));
                  }))
              : gn == 10
                ? ((xt.textContent = 'Usar o cano no silo'),
                  (xt.onclick = () => {
                    let o = oe.vida,
                      f = o.fr;
                    if (!f || CN.on) return;
                    ((_e = -1), oe.ef('encaixa'), o.pausar(1));
                    CN.abre(oe.carreta || oe.car, ok => {
                      o.pausar(0);
                      ok && (descarrega(), (vAv = {}), o.chegou());
                    });
                  }))
              : gn == 8
                ? (xt.onclick = null)
              : gn == 9
                ? ((xt.textContent = eS.t), (xt.onclick = eS.f))
              : gn == 6
                ? ((xt.textContent = 'Soltar o caminh\xE3o aqui' + (k_Fa ? '' : ' (T)')), (xt.onclick = () => ne()))
                : gn == 5
                  ? ((xt.textContent = `Engatar o caminh\xE3o de ${z.cli}${k_Fa ? '' : ' (T)'}`), (xt.onclick = () => Q()))
                  : gn == 2
                    ? ((xt.textContent = `Abastecer ${Wn ? 'diesel' : 'gasolina'}, ${N(Xe)} o litro`),
                      (xt.onclick = () => {
                        ((Pe = { L: 0, v: 0, t: 0 }), (_e = -1), oe.ef('encaixa'));
                      }))
                    : gn == 3
                      ? (xt.onclick = () => vt())
                      : gn == 4 &&
                        ((xt.textContent = `Entregar o conjunto para ${oe.destino.cli}`),
                        (xt.onclick = () => {
                          !oe || ue || ((ue = 1), oe.ef('porta'), oe.sair({ km: de / 1e3, max: Te * 3.6, voltou: ze, entregue: 1 }));
                        }))));
      }
      if (ze && !oe.patio && ve < 3.2 && Math.abs(G) < 2 && Math.abs(me) < 1.2) {
        Ze();
        return;
      }
      J.sons(Ce, Math.abs(me), ot, I);
      {
        let De = k_Zs('q5');
        De && (De.firstChild.style.height = k * 100 + '%');
        let $e = k_Zs('vo');
        $e && ($e.firstChild.style.transform = `rotate(${F * 100}deg)`);
        let Xe = k_Zs('q2');
        Xe &&
          ((Xe.disabled = J.mar >= Rt.g.length), (Xe.firstChild.textContent = '\u25B2 ' + (J.mar < Rt.g.length ? J.mar + 1 + '\xAA' : '')));
        let Je = k_Zs('q4');
        Je &&
          ((Je.disabled = J.mar < 1), (Je.firstChild.textContent = J.mar == 1 ? 'N' : '\u25BC ' + (J.mar > 1 ? J.mar - 1 + '\xAA' : '')));
      }
      ((ft.vento = k_Pr(me / 55, 0, 1)), (He += (ft.rpm - He) * Math.min(1, Ce * 15)));
      let Ie = Math.max(...rn.wheels.map(De => De.position.x));
      for (let De of rn.wheels)
        ((De.rotation.z -= (me / (De.userData.R || rn.wheelR)) * Ce),
          De.position.x > Ie - 0.3 && (De.rotation.y = -I * k_Pr(Math.atan((Lt * lC * J.mu * Ua) / Math.max(me * me, 1)) * 1.1, 0.05, 0.76)));
      ge += ((ve > 13.4 || ve < -70 || G > 15 || G < -45 ? k_zi : 0) - ge) * Math.min(1, Ce * 7);
      let at = oe.car,
        bt = Math.cos($),
        ut = Math.sin($),
        At = rn.length * 0.3,
        Zt = k_Sa(ve, G),
        Xt = Math.atan2(k_Sa(ve + bt * At, G - ut * At) - k_Sa(ve - bt * At, G + ut * At), At * 2),
        kt = Math.atan2(k_Sa(ve + ut, G + bt) - k_Sa(ve - ut, G - bt), 2);
      if (rg) {
        // lombada: cada eixo que sobe da um tranco na mola, mais forte quanto mais rapido
        const v = Math.abs(me);
        for (const i of [0, 1]) {
          const k = i ? -1.1 : 1,
            h = MR.lomba(ve + bt * At * k, G - ut * At * k) > 0.012;
          if (h && !lbE[i] && v > 0.6) {
            v > 3 && oe.ef('pancada', { g: k_Pr(v / 17, 0.12, 0.8) });
            v > 6 && (me *= 1 - Math.min(0.05, v * 0.0025));
          }
          lbE[i] = h;
        }
      }
      const _t = k_Pr((Z * me) / 9.8, -1, 1),
        pes = Wn && Rt.m0 > 3500 ? 1 : 0,
        qk = k_Pr(oe.mc.quica, 0, 1) * (temP('bolsa') ? 0.4 : 1);
      // ---- tombar: so carregado, correndo e com a curva apertada por tempo que da para corrigir
      {
        const la = Math.abs(_t);
        if (!tb.on) {
          tb.r = cgT > 0.35 && me > 11 && la > tbL * 1.26 ? tb.r + Ce * k_Pr((la / tbL - 1.26) * 4, 0.08, 1) : Math.max(0, tb.r - Ce * 0.9);
          // so avisa quando ja esta indo: metade do caminho ate tombar
          (tb.av -= Ce) < 0 && tb.r > 0.5 && ((tb.av = 15), oe.diz('Vai tombar! Alivie o p\xE9.', 2));
          if (tb.r >= 1) ((tb.on = 1), (tb.t = 0), (tb.s = -Math.sign(_t) || 1), oe.ef('pneu'));
        } else {
          const a = tb.t;
          tb.t += Ce;
          ((me -= k_Pr(me, -Ce * 7, Ce * 7)), (Z *= Math.pow(0.05, Ce)), (J.mar = 0));
          a < 1.15 && tb.t >= 1.15 && oe.ef('pancada', { g: 1 });
          if (tb.t > 3.6) {
            const cu = Math.min(900, oe.grana()), f = oe.vida.fr;
            (oe.paga(cu), f && f.st && (f.dano = Math.min(1, (f.dano || 0) + 0.45)));
            if (rg) [ve, G, $] = MR.beira(ve, G, $);
            ((Qe = $), (Ve = $), (me = Z = 0), (J.mar = 0), (ce = 0), zeraMolas());
            oe.diz(`O caminh\xE3o tombou. O guincho desvirou por ${N(cu)}${f && f.st ? ' e parte da carga se perdeu' : ''}.`, 7);
          }
        }
      }
      const tU = Math.min(1, tb.t / 1.15),
        tomb = tb.on ? tb.s * 1.46 * tU * tU : 0;
      // ---- molas
      ((aLo += (k_Pr(Ce > 0 ? (me - vAn) / Ce / 9.8 : 0, -0.7, 0.5) - aLo) * Math.min(1, Ce * 9)), (vAn = me));
      rug += ((Gn ? 0.04 : terra ? 0.024 : 0.0035) - rug) * Math.min(1, Ce * 2);
      const lbF = rg ? MR.lomba(ve + bt * At, G - ut * At) : 0,
        lbT = rg ? MR.lomba(ve - bt * At, G + ut * At) : 0,
        chF = rug * (irregular(de + At, 0) + irregular(de + At, 1)) * 0.5 + lbF,
        chT = rug * (irregular(de - At, 0) + irregular(de - At, 1)) * 0.5 + lbT,
        chL = rug * 0.32 * (irregular(de, 0) - irregular(de, 1)),
        MO = mTr.passo(Ce, {
          y: Zt + (chF + chT) / 2,
          p: Xt + (chF - chT) / (2 * At),
          r: -kt + chL,
          ty: -0.05 * cgT,
          tp: aLo * (0.055 + 0.025 * cgT) + 0.006 * cgT,
          tr: -_t * ((pes ? 0.06 : 0.04) + 0.075 * cgT + 0.03 * qk) + (oe.es ? oe.es.m.tomba : 0) - Math.sign(_t) * tb.r * 0.07,
          w: pes ? 7.6 - 1.9 * cgT : 9,
          wr: pes ? 5.4 - 1.8 * cgT : 7,
          z: 0.27 - 0.12 * qk,
        });
      // de "em relacao ao chao que balanca" para "em relacao a rampa"
      ((MO.y += (chF + chT) / 2), (MO.p += (chF - chT) / (2 * At)), (MO.r += chL));
      // feixe de molas mais alto atras
      rn.emp && !tb.on && ((MO.y += rn.emp.h), (MO.p += rn.emp.p));
      ce = MO.r;
      for (const De of rn.wheels) tb.on ? rodaVolta(De) : rodaNoChao(De, MO.y, MO.p, MO.r, De.position.x > 0 ? chF : chT);
      (at.position.set(
        ve,
        ge + Zt + MO.y + (tb.on ? Math.sin(Math.abs(tomb)) * 1.2 : 0) + (k_qs() - 0.5) * St.tremor * 0.006,
        G,
      ),
        (at.rotation.order = 'YXZ'),
        (at.rotation.y = $));
      ((at.rotation.x = ce - kt + tomb), (at.rotation.z = MO.p + Xt));
      if (oe.carreta) {
        let De = oe.carreta,
          $e = oe.engate;
        {
          let Xe = ve + Math.cos($) * $e,
            Je = G - Math.sin($) * $e,
            lt = Math.cos(Qe),
            vt = Math.sin(Qe);
          // a carreta tem as molas dela: balanca um pouco depois do cavalo
          const y0 = k_Sa(Xe, Je),
            y1 = k_Sa(Xe - lt * 10, Je + vt * 10),
            px = Xe - lt * 9,
            pz = Je + vt * 9,
            lt2 = Math.atan2(k_Sa(px + vt, pz + lt) - k_Sa(px - vt, pz - lt), 2),
            c1 = rug * irregular(de - 10, 0) + (rg ? MR.lomba(px, pz) : 0),
            cl = rug * 0.32 * (irregular(de - 10, 0) - irregular(de - 10, 1)),
            rz = Math.atan2(y0 - y1, 10),
            Q = mCa.passo(Ce, { y: y1 + c1, p: rz, r: cl - lt2, ty: -0.04 * cgT, tp: 0, tr: -_t * (0.05 + 0.08 * cgT) - Math.sign(_t) * tb.r * 0.07, w: 7.4 - 1.8 * cgT, wr: 5 - 1.7 * cgT, z: 0.25 }),
            h1 = Q.y + c1,
            // presa no pino: a frente sobe e desce com o cavalo
            h0 = MO.y + oe.engate * MO.p,
            pp = (h0 - h1) / 10,
            rr = Q.r + cl;
          (De.position.set(Xe, ge + y0 + h0 + (tb.on ? Math.sin(Math.abs(tomb)) * 1.2 : 0), Je), (De.rotation.order = 'YXZ'), (De.rotation.y = Qe), (De.rotation.z = rz + pp), (De.rotation.x = rr - lt2 + tomb));
          for (const k in De.userData.est) for (const n of ['rext', 'rint', 'tambor', 'cubo']) { const o = De.userData.est[k][n]; o && (tb.on ? rodaVolta(o) : rodaNoChao(o, h0, pp, rr, c1)); }
        }
        for (let Xe in De.userData.est) {
          let Je = De.userData.est[Xe];
          for (let lt of [Je.rext, Je.rint, Je.tambor, Je.cubo])
            lt.children[0] && (lt.rotation.z -= (((lt.rotation.y ? -1 : 1) * me) / 0.52) * Ce);
        }
      }
      {
        let De = $ - Ve;
        for (; De > k_vi;) De -= 2 * k_vi;
        for (; De < -k_vi;) De += 2 * k_vi;
        Ve += De * Math.min(1, Ce * 4);
      }
      let sn = tt.aspect < 1,
        Tn = rn.length + (oe.carreta ? 9 : 0),
        Vn = Math.max(5.2, Tn * (sn ? 1.6 : 1.35)) + me * 0.03,
        xn = Math.cos(Ve),
        jn = -Math.sin(Ve),
        Oa = ve < 9.5 && ve > -9 && Math.abs(G) < 14 && !oe.carreta && !oe.patio;
      {
        let De = ve - xn * (Oa ? Math.min(Vn, ve + 8.4) : Vn),
          $e = G - jn * Vn,
          Xe = (sn ? 2.6 : 2) + rn.height * 0.35 + (oe.carreta ? 2 : 0);
        (tt.position.set(De, Math.max(Xe + Zt, k_Sa(De, $e) + 1.3 + Xe * 0.35), $e),
          Oa && (tt.position.y = Math.min(tt.position.y, 3.9)),
          tt.lookAt(ve + xn * 8, 1 + k_Sa(ve + xn * 8, G + jn * 8), G + jn * 8));
      }
      rg && MR.passo(ve, G, Zt);
      let Cn = cF ? SEMD : H,
        L = Ye._w,
        se = oe.c.comb;
      (Cn.clearRect(0, 0, L, 64),
        (Cn.fillStyle = '#0b1c1ed0'),
        Cn.beginPath(),
        Cn.roundRect(0, 4, L, 56, 10),
        Cn.fill(),
        (Cn.fillStyle = '#efe6d0'),
        (Cn.textAlign = 'center'),
        (Cn.font = '800 26px "Barlow Condensed","Avenir Next",sans-serif'),
        Cn.fillText(pk ? 'P' : rt ? 'R' : J.mar || 'N', L * 0.075, 36),
        Cn.fillText(Math.round(Math.abs(me) * 3.6), L * 0.235, 36),
        (Cn.font = (Math.min(innerWidth, innerHeight) < 500 ? '700 14px' : '600 11px') + ' "Barlow Condensed","Avenir Next",sans-serif'),
        Cn.fillText('marcha', L * 0.075, 52),
        Cn.fillText('km/h', L * 0.235, 52));
      let ee = GIRO[oe.c.t][0] || En * 1.1,
        ke = L * 0.35,
        ae = L * 0.19;
      ((Cn.fillStyle = '#ffffff28'),
        Cn.fillRect(ke, 20, ae, 10),
        (Cn.fillStyle = He > En * 0.92 ? '#ff5a35' : '#f0b429'),
        Cn.fillRect(ke, 20, ae * k_Pr(He / ee, 0, 1), 10),
        (Cn.fillStyle = '#efe6d0'),
        Cn.fillText(Math.round(He / 50) * 50 + ' rpm', ke + ae / 2, 46));
      {
        let De = L * 0.585,
          $e = L * 0.15;
        ((Cn.fillStyle = '#ffffff28'),
          Cn.fillRect(De, 20, $e, 10),
          (Cn.fillStyle = se < 0.12 ? '#ff5a35' : '#7be08f'),
          Cn.fillRect(De, 20, $e * se, 10),
          (Cn.fillStyle = se < 0.12 ? '#ff8a6a' : '#efe6d0'),
          Cn.fillText('tanque ' + Math.round(se * 100) + '%', De + $e / 2, 46));
      }
      let je =
          z && !z.f
            ? { k: z.k, x: z.x, z: z.z, n: 'Chamado de ' + z.cli }
            : oe.vida && oe.vida.fr
              ? { k: K, ...alvoV() }
            : oe.vida && oe.vida.ir
              ? { k: K, ...ponto(oe.vida.ir) }
            : ie
              ? { x: ie.p.x, z: ie.p.z, n: oe.destino.nome }
              : oe.patio
                ? { k: (v - Math.round(24 / l) + o) % o, x: 4, z: -24, n: 'Oficina' }
                : { k: v, x: 9, z: 0, n: 'Oficina' },
        we = rg ? (MR.alvo ? MR.rota(ve, G).f : Math.hypot(ve - 17, G)) : je.x != null ? LI.dist(ve, G, je.x, je.z) : 0;
      (ie && (we = ie.z ? 5 : Math.max(20, we)),
        z && !z.f && (we = Math.max(15, we)),
        MR.hud(Ce, { X: ve, Z: G, psi: $, v: me }),
        (Cn.fillStyle = '#efe6d0'),
        (Cn.font = '800 16px "Barlow Condensed","Avenir Next",sans-serif'),
        Cn.fillText(
          ie && ie.z
            ? 'Chegou'
            : ze || ie || z || (oe.vida && oe.vida.fr)
              ? !ie && !(oe.vida && oe.vida.fr) && !(z && !z.f) && we < 12
                ? oe.patio
                  ? 'P\xE1tio'
                  : 'Port\xE3o'
                : we < 1e3
                  ? Math.round(we / 10) * 10 + ' m'
                  : (we / 1e3).toFixed(1).replace('.', ',') + ' km'
              : 'Saia',
          L * 0.885,
          34,
        ),
        (Cn.font = (Math.min(innerWidth, innerHeight) < 500 ? '700 14px' : '600 11px') + ' "Barlow Condensed","Avenir Next",sans-serif'),
        Cn.fillText(rg && !(oe.vida && oe.vida.fr) ? (MR.alvo ? 'destino' : 'oficina') : z && !z.f ? 'chamado' : oe.vida && oe.vida.fr ? (oe.vida.fr.st ? 'entrega' : 'carregar') : ie ? 'entrega' : 'oficina', L * 0.885, 52));
      cF && faixa(H, pk ? 'P' : rt ? 'R' : J.mar || 'N', Math.round(Math.abs(me) * 3.6), [Math.round(He / 50) * 50, k_Pr(He / ee, 0, 1)], He > En * 0.92, se, SEMD.u[0]);
    },
  };
  // na faixa fina o painel grande nao desenha: so anota a distancia e o que ela e
  const SEMD = { u: ['', ''], clearRect() {}, beginPath() {}, roundRect() {}, fill() {}, fillRect() {}, fillText(t) { this.u = [this.u[1], t]; } };
  function faixa(c, mar, kmh, gi, verm, tq, dis) {
    const F = (p, t) => (c.font = `${p} ${t}px "Barlow Condensed","Avenir Next",sans-serif`),
      cr = '#efe6d0';
    (c.clearRect(0, 0, 204, 24), (c.fillStyle = '#0b1c1ed8'), c.beginPath(), c.roundRect(0, -8, 204, 32, 7), c.fill());
    ((c.fillStyle = cr), (c.textAlign = 'center'), F(800, 19), c.fillText(mar, 14, 18));
    ((c.textAlign = 'right'), c.fillText(kmh, 49, 18), (c.textAlign = 'left'), F(600, 11), c.fillText('km/h', 51, 18));
    const b = (x, l, k, cor, t) => {
      ((c.fillStyle = '#ffffff2c'), c.fillRect(x, 4, l, 5), (c.fillStyle = cor), c.fillRect(x, 4, l * k, 5), (c.fillStyle = cr), (c.textAlign = 'center'), F(600, 11), c.fillText(t, x + l / 2, 19));
    };
    b(77, 38, gi[1], verm ? '#ff5a35' : '#f0b429', gi[0] + ' rpm');
    b(122, 32, tq, tq < 0.12 ? '#ff5a35' : '#7be08f', 'tanque');
    ((c.textAlign = 'right'), F(800, 15), c.fillText(dis, 199, 17));
  }
  function qe() {
    (oe && oe.uso && !oe.carreta && (oe.uso(xe / 1e3, Re, J.gastoE, 0), (J.gastoE = 0)), (xe = Re = 0));
  }
  // do mundo antigo so ficam a oficina e a calcada dela; o resto e Concordia
  for (let c of [...i.children]) {
    if (c.userData.din) continue;
    let b = new THREE.Box3().setFromObject(c);
    if (b.min.x > 5 && b.max.x < 16 && b.min.z > -12 && b.max.z < 12) continue;
    i.remove(c);
    c.traverse(q => q.geometry && q.geometry.dispose());
  }
  return We;
}
let k_Rn = Math.PI;
let k_Vv = THREE.Vector3;
let k_Qu = '#17191a';
let k_Ms = '#cfd4d6';
let k_v6 = (t, e, n) => {
  let a = document.createElement('canvas');
  ((a.width = t), (a.height = e), n(a.getContext('2d'), t, e));
  let i = new THREE.CanvasTexture(a);
  return ((i.colorSpace = THREE.SRGBColorSpace), (i.anisotropy = 4), i);
};
let k_dA = (t, e) => '#' + new THREE.Color(t).multiplyScalar(e).getHexString();
let k_Ku = k_Rn * 0.75;
let k_Su = k_Rn * 1.5;

export { k_v6, k_Ku, k_Su, k_Rn, k_Vv, k_Ms, k_Qu, k_dA, criaRua, juntaPorMaterial, juntaRodando };

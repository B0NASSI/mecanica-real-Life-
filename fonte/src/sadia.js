import * as THREE from 'three';
import { criaMalha } from './gente.js';
import { quadro } from './pesados2.js';
import { cabeSadia } from './marcas.js';

/* Sadia no centro: patio aberto para a rua principal, docas, caixa d'agua e chamine.
   a corre ao longo da rua, b entra na quadra */
export const PATIO = { x: -1493, z: 144 };
const X0 = -1513,
  Z0 = 144,
  VM = '#c8281f',
  BR = '#f1efe8';
export function criaSadia({ tex, y: y0, alt, col }) {
  const G = new THREE.Group(),
    d = criaMalha(),
    an = -Math.PI / 2,
    W = (a, b) => [X0 + b, Z0 + a],
    cx = (w, h, p, c, a, y, b) => {
      const [x, z] = W(a, b);
      d.cx(w, h, p, c, x, y0 + y, z, 0, an, 0);
    },
    cil = (r, R, h, c, a, y, b, n = 16) => {
      const [x, z] = W(a, b);
      d.cil(r, R, h, c, x, y0 + y, z, 0, 0, 0, n);
    },
    bate = (a, b, w, p) => {
      const q = [W(a - w / 2, b - p / 2), W(a + w / 2, b - p / 2), W(a + w / 2, b + p / 2), W(a - w / 2, b + p / 2)],
        x = q.map(v => v[0]),
        z = q.map(v => v[1]);
      col.push({ p: q, b: [Math.min(...x), Math.max(...x), Math.min(...z), Math.max(...z)] });
    },
    letra = (t, w, h, bg, fg, a, y, b, rot = 0) => {
      const m = new THREE.Mesh(
          new THREE.PlaneGeometry(w, h),
          new THREE.MeshStandardMaterial({
            roughness: 0.5,
            map: tex(w > 15 ? 1024 : w > 1 ? 256 : 64, Math.max(40, Math.round(((w > 15 ? 1024 : w > 1 ? 256 : 64) * h) / w)), (c, U, V) => {
              ((c.fillStyle = bg), c.fillRect(0, 0, U, V));
              if (t == 'SADIA') return cabeSadia(c, U / 2, V / 2, U * 0.9, V * 0.84, bg == VM ? '#fff' : undefined, bg == VM ? '#fff' : undefined);
              ((c.fillStyle = fg), (c.textAlign = 'center'), (c.textBaseline = 'middle'), (c.font = `800 ${(V * 0.68) | 0}px "Barlow Condensed","Arial Narrow",Arial`), c.fillText(t, U / 2, V / 2 + 2, U * 0.92));
            }),
          }),
        ),
        [x, z] = W(a, b);
      (m.position.set(x, y0 + y, z), (m.rotation.y = an + rot), G.add(m));
    },
    marca = (w, a, y, b, rot = 0) => {
      const [x, z] = W(a, b);
      quadro(G, w, w * 0.6, [x, y0 + y, z], an + rot, 400, 240, c => {
        cabeSadia(c, 200, 120, 390, 230);
      });
    };
  // pavilhao com docas
  (cx(53.6, 12.5, 36, BR, 7.3, 6.25, 59), cx(53.8, 1.1, 36.2, VM, 7.3, 11.6, 59), cx(53.8, 0.9, 36.2, '#9a9c98', 7.3, 0.45, 59));
  (cx(38.8, 1.05, 1.6, '#8f8c84', 0, 0.5, 40.6), cx(38.8, 0.25, 4.6, '#c9ccc9', 0, 5.6, 39));
  for (let i = 0; i < 9; i++) {
    const a = -16 + i * 4;
    cx(2.9, 3.3, 0.14, '#3b4245', a, 2.75, 40.95);
    for (const s of [-1.6, 1.6]) cx(0.22, 0.7, 0.3, '#e2b52a', a + s, 0.75, 39.7);
    letra(String(i + 1), 0.7, 0.55, BR, '#22343a', a, 4.85, 40.93);
  }
  for (let i = 0; i < 6; i++) (cx(4, 1.8, 2.6, '#9aa3a8', -14 + i * 8, 13.4, 60), cil(0.9, 0.9, 0.4, '#3d484b', -14 + i * 8, 14.4, 60, 12));
  marca(7.6, 0, 8.6, 40.93);
  // muros do patio
  for (const s of [-1, 1]) {
    cx(0.3, 2.4, 39, BR, s * 19.6, 1.2, 20.5);
    cx(0.34, 0.3, 39, VM, s * 19.6, 2.45, 20.5);
    cx(9, 1, 0.3, BR, s * 14.7, 0.5, 0.9);
    for (let i = 0; i < 9; i++) cx(0.06, 1.6, 0.06, '#8b9397', s * (10.6 + i), 1.8, 0.9);
    for (const y of [1.6, 2.5]) cx(9, 0.06, 0.06, '#8b9397', s * 14.7, y, 0.9);
    bate(s * 14.7, 0.9, 9.4, 0.7);
    cx(0.8, 7.2, 0.8, BR, s * 10.2, 3.6, 0.9);
  }
  // portico
  (cx(21.6, 1.7, 1, VM, 0, 6.9, 0.9), letra('SADIA', 21.6, 1.7, VM, '#fff', 0, 6.9, 0.37), letra('CONC\xD3RDIA', 21.6, 1.7, VM, '#fff', 0, 6.9, 1.43, Math.PI));
  // guarita
  (cx(2.6, 2.8, 3.4, BR, 16.6, 1.4, 5.5), cx(3.2, 0.2, 4.2, VM, 16.6, 2.9, 5.5), cx(1.6, 1, 0.06, '#39525e', 16.6, 1.8, 3.77), cx(0.06, 1, 2, '#39525e', 15.27, 1.8, 5.5));
  bate(16.6, 5.5, 2.6, 3.4);
  // bandeiras
  for (let i = 0; i < 3; i++) (cil(0.05, 0.07, 9, '#d9dde0', 13.4 - i * 1.5, 4.5, 2.6, 8), cx(1.3, 0.85, 0.03, ['#1f7a3d', '#c8102e', '#f4f4f0'][i], 12.7 - i * 1.5, 8.4, 2.6));
  // carretas encostadas
  for (const a of [-16, -12]) {
    (cx(2.5, 2.7, 12.6, i4(a), a, 2.75, 33), cx(2.4, 0.2, 12.4, '#2a2f33', a, 1.3, 33), bate(a, 33, 2.6, 12.8));
    letra('SADIA', 2.1, 0.6, '#f4f2ea', VM, a, 3.3, 26.65);
    for (const b of [35.4, 36.7, 38])
      for (const s of [-1, 1]) {
        const [x, z] = W(a + s, b);
        d.cil(0.5, 0.5, 0.5, '#17181a', x, y0 + 0.5, z, Math.PI / 2, 0, 0, 12);
      }
    for (const s of [-0.8, 0.8]) cx(0.12, 1.2, 0.12, '#6d7478', a + s, 0.6, 28.5);
  }
  for (let i = 0; i < 10; i++) cx(0.12, 0.02, 13, '#e2c64a', -18 + i * 4, -0.045, 32);
  // chamine e caixa d'agua atras
  (cil(0.95, 1.35, 33, '#c6c3ba', 33.2, 16.5, 36.5), cil(1, 1.02, 1.5, VM, 33.2, 31, 36.5), cil(1.05, 1.07, 1.5, VM, 33.2, 27.5, 36.5));
  for (const s of [-1, 1]) for (const q of [-1, 1]) cx(0.35, 21, 0.35, '#8b9397', 26 + s * 2.1, 10.5, 32 + q * 2.1);
  for (const h of [7, 14]) for (const s of [-1, 1]) (cx(4.4, 0.15, 0.15, '#8b9397', 26, h, 32 + s * 2.1), cx(0.15, 0.15, 4.4, '#8b9397', 26 + s * 2.1, h, 32));
  (cil(3.5, 3.5, 5.2, BR, 26, 23.4, 32, 22), cil(0.5, 3.6, 1.6, VM, 26, 26.8, 32, 22), cil(3.55, 3.55, 0.5, VM, 26, 21.2, 32, 22));
  marca(3.4, 26, 23.8, 28.35);
  const m = d.fim({ roughness: 0.75 });
  ((m.castShadow = m.receiveShadow = true), G.add(m));
  return G;
}
const i4 = a => (a < -14 ? '#f4f2ea' : '#e6e2d4');

import * as THREE from 'three';
import { criaMalha } from './gente.js';

/* Placas de estrada: sempre de frente para quem dirige, com seta e distancia.
   linhas: [[texto, distancia, seta]], seta 'e' esquerda, 'd' direita, 'f' em frente */
let mP = null;
const cache = new Map();
export function setaPara(dx, dz, vx, vz) {
  // d: rumo de quem dirige; v: rumo do destino
  const f = dx * vx + dz * vz,
    r = -dz * vx + dx * vz;
  return Math.abs(r) < 0.45 * Math.hypot(vx, vz) && f > 0 ? 'f' : r > 0 ? 'd' : 'e';
}
export const dist = m => (m < 950 ? Math.max(50, Math.round(m / 50) * 50) + ' m' : (m / 1e3).toFixed(1).replace('.', ',') + ' km');
function rosto(tex, linhas, cor, w, hr) {
  const k = JSON.stringify([linhas, cor, w, hr]);
  if (cache.has(k)) return cache.get(k);
  const W = 640,
    K = 0.62,
    H = Math.round((W * hr * linhas.length) / w),
    u = H / linhas.length,
    [bg, fg] = cor == 'b' ? ['#f3f1e6', '#1d3a2a'] : cor == 'm' ? ['#6b4226', '#fff'] : cor == 'y' ? ['#f2b71f', '#191917'] : ['#0b6a3d', '#fff'],
    m = new THREE.MeshStandardMaterial({
      roughness: 0.45,
      map: tex(Math.round(W * K), Math.round(H * K), c => {
        c.scale(K, K);
        ((c.fillStyle = bg), c.fillRect(0, 0, W, H), (c.strokeStyle = fg), (c.lineWidth = 7), c.beginPath());
        (c.roundRect ? c.roundRect(9, 9, W - 18, H - 18, 18) : c.rect(9, 9, W - 18, H - 18), c.stroke());
        ((c.textBaseline = 'middle'), (c.fillStyle = fg));
        linhas.forEach(([t, d, s], i) => {
          const y = u * (i + 0.5) + 3,
            F = z => `800 ${Math.round(u * z)}px "Barlow Condensed","Arial Narrow",Arial`,
            as = s ? u * 0.62 : 0,
            esq = s == 'e' || s == 'f';
          let a = 32,
            b = W - 32;
          if (s) {
            const x = esq ? a + as / 2 : b - as / 2;
            (c.save(), c.translate(x, y - 3), c.rotate(s == 'e' ? Math.PI : s == 'f' ? -Math.PI / 2 : 0), c.scale(as, as));
            (c.beginPath(), c.moveTo(0.5, 0), c.lineTo(0.02, -0.42), c.lineTo(0.02, -0.15), c.lineTo(-0.5, -0.15), c.lineTo(-0.5, 0.15), c.lineTo(0.02, 0.15), c.lineTo(0.02, 0.42), c.fill(), c.restore());
            esq ? (a += as + 18) : (b -= as + 18);
          }
          if (d) {
            ((c.font = F(0.46)), (c.textAlign = 'right'), c.fillText(d, b, y));
            b -= c.measureText(d).width + 22;
          }
          ((c.font = F(linhas.length > 1 || d ? 0.6 : 0.66)), (c.textAlign = d || s ? 'left' : 'center'), c.fillText(t, d || s ? a : (a + b) / 2, y, b - a));
        });
      }),
    });
  return (cache.set(k, m), m);
}
export function placa(tex, { w = 3.4, hr = 0.6, linhas, verso, cor = 'v', pe = 1.5, madeira }) {
  const g = new THREE.Group(),
    h = hr * linhas.length,
    b = criaMalha(),
    c = madeira ? '#6b523a' : '#9aa2a6',
    y = pe + h / 2;
  mP || (mP = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }));
  b.cx(w + 0.05, h + 0.05, 0.05, '#8d9498', 0, y, 0);
  for (const s of [-1, 1]) madeira ? b.cx(0.13, pe + h + 0.1, 0.11, c, s * w * 0.36, (pe + h) / 2, -0.07) : b.cil(0.045, 0.045, pe + h, c, s * w * 0.36, (pe + h) / 2, -0.06, 0, 0, 0, 8);
  const p = b.fim();
  (p.material.dispose(), (p.material = mP), (p.castShadow = true), g.add(p));
  [linhas, verso].forEach((l, i) => {
    if (!l) return;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), rosto(tex, l, cor, w, hr));
    (m.position.set(0, y, i ? -0.145 : 0.03), (m.rotation.y = i ? Math.PI : 0), g.add(m));
  });
  return g;
}
// losango amarelo e redonda de velocidade
export function aviso(tex, tipo) {
  const g = new THREE.Group(),
    b = criaMalha(),
    k = 'av' + tipo;
  mP || (mP = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }));
  b.cil(0.045, 0.045, 2.5, '#9aa2a6', 0, 1.25, -0.04, 0, 0, 0, 8);
  const p = b.fim();
  (p.material.dispose(), (p.material = mP), g.add(p));
  if (!cache.has(k))
    cache.set(
      k,
      new THREE.MeshStandardMaterial({
        roughness: 0.45,
        side: THREE.DoubleSide,
        alphaTest: 0.5,
        map: tex(128, 128, c => {
          (c.clearRect(0, 0, 128, 128), c.scale(2 / 3, 2 / 3), c.translate(96, 96));
          if (tipo == '40') {
            ((c.fillStyle = '#c21f2a'), c.beginPath(), c.arc(0, 0, 92, 0, 7), c.fill(), (c.fillStyle = '#fff'), c.beginPath(), c.arc(0, 0, 72, 0, 7), c.fill());
            ((c.fillStyle = '#111'), (c.textAlign = 'center'), (c.textBaseline = 'middle'), (c.font = '800 86px "Barlow Condensed",Arial'), c.fillText('40', 0, 6));
            return;
          }
          (c.save(), c.rotate(Math.PI / 4), (c.fillStyle = '#111'), c.fillRect(-66, -66, 132, 132), (c.fillStyle = '#f5c518'), c.fillRect(-60, -60, 120, 120), c.restore());
          ((c.fillStyle = c.strokeStyle = '#111'), (c.lineWidth = 13));
          if (tipo == 'boi') {
            (c.fillRect(-36, -18, 62, 30), c.fillRect(22, -30, 24, 18), c.fillRect(-34, 8, 9, 30), c.fillRect(-20, 8, 9, 30), c.fillRect(6, 8, 9, 30), c.fillRect(18, 8, 9, 30), c.fillRect(24, -38, 6, 12), c.fillRect(38, -38, 6, 12));
          } else {
            tipo == 'ce' && c.scale(-1, 1);
            (c.beginPath(), c.moveTo(-16, 46), c.lineTo(-16, 6), c.quadraticCurveTo(-16, -20, 14, -20), c.stroke(), c.beginPath(), c.moveTo(44, -20), c.lineTo(12, -42), c.lineTo(12, 2), c.fill());
          }
        }),
      }),
    );
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.15), cache.get(k));
  (m.position.set(0, 2.45, 0.02), g.add(m));
  return g;
}

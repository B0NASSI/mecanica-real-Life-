import * as THREE from 'three';
import { criaMalha } from './gente.js';

/* Pintura e placas das rótulas. O giro é sempre anti-horário visto de cima.
   A da Sadia tem ainda o canteiro que separa quem entra e quem sai da Dr. Maruri. */
const BR = '#dedacd',
  // canteiro da Dr. Maruri, em metros a partir do meio da rótula
  ILHA = [[-26.6, 5.6], [-24.4, 11.4], [-33.2, 12.6]];

let mP = null,
  mS = null;
function sinal(tex) {
  // R-33: sentido de circulação na rotatória
  mS ||= new THREE.MeshStandardMaterial({
    roughness: 0.45,
    side: THREE.DoubleSide,
    alphaTest: 0.5,
    map: tex(128, 128, c => {
      (c.clearRect(0, 0, 128, 128), c.translate(64, 64));
      ((c.fillStyle = '#c21f2a'), c.beginPath(), c.arc(0, 0, 61, 0, 7), c.fill(), (c.fillStyle = '#fff'), c.beginPath(), c.arc(0, 0, 48, 0, 7), c.fill());
      ((c.fillStyle = c.strokeStyle = '#111'), (c.lineWidth = 9));
      for (let i = 0; i < 3; i++) {
        (c.save(), c.rotate((i * Math.PI * 2) / 3));
        (c.beginPath(), c.arc(0, 0, 28, -0.35, -1.75, true), c.stroke());
        (c.rotate(-1.75), c.beginPath(), c.moveTo(16, 0), c.lineTo(40, 0), c.lineTo(28, -17), c.fill(), c.restore());
      }
    }),
  });
  return mS;
}

/* o: { x, z, rad, w } anel; entra: [[x, z, dx, dz, meia largura, lado]] onde quem chega cede, na direção dele;
   meio: [[x, z, dx, dz]] flecha nas pistas de mão única */
export function rotula({ tex, chao, tri, g, o, entra, meio, sadia }) {
  const p = (x, z, h = 0.05) => [x, chao(x, z) + h, z],
    q4 = (a, b, c, d) => tri(p(...a), p(...b), p(...c), p(...d), BR),
    // t: ao longo do giro (metros), r: raio
    pol = (r, a) => [o.x + Math.cos(a) * r, o.z + Math.sin(a) * r],
    faixa = (r0, r1, a0, a1) => {
      const n = Math.max(1, Math.ceil((Math.abs(a1 - a0) * r1) / 1.2));
      for (let i = 0; i < n; i++) {
        const u = a0 + ((a1 - a0) * i) / n,
          v = a0 + ((a1 - a0) * (i + 1)) / n;
        q4(pol(r0, u), pol(r1, u), pol(r1, v), pol(r0, v));
      }
    },
    flecha = (f, k = 1) => {
      // f(t, l) -> ponto; t para a frente, l para o lado
      for (let t = -2.4; t < 0.5; t += 0.97) q4(f(t * k, -0.13), f(t * k, 0.13), f((t + 0.97) * k, 0.13), f((t + 0.97) * k, -0.13));
      q4(f(0.5 * k, -0.62), f(0.5 * k, 0.62), f(2.4 * k, 0.02), f(2.4 * k, -0.02));
    },
    duas = o.rad > 18,
    m = criaMalha(),
    placa = (x, z, a) => {
      const y = chao(x, z);
      m.cil(0.05, 0.05, 2.9, '#9aa2a6', x, y + 1.35, z, 0, 0, 0, 8);
      const s = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.25), sinal(tex));
      (s.position.set(x + Math.sin(a) * 0.07, y + 2.55, z + Math.cos(a) * 0.07), (s.rotation.y = a), g.add(s));
    };
  const angs = entra.map(e => Math.atan2(e[1] - o.z, e[0] - o.x));
  // flechas entre uma boca e outra
  for (let i = 0, n = duas ? 6 : 4; i < n; i++) {
    const a0 = angs[0] - 0.5 - (i / n) * 6.283;
    for (const r of duas ? [o.rad - 2.5, o.rad + 2.5] : [o.rad]) flecha((t, l) => pol(r + l, a0 - t / r), duas ? 1 : 0.85);
  }
  if (duas) for (let a = 0, d = 2.2 / o.rad; a < 6.27; a += 6.2832 / 24) faixa(o.rad - 0.07, o.rad + 0.07, a, a + d);
  // o motorista que chega ve o sinal no canteiro do meio
  for (const a of angs) {
    const r = o.rad - o.w - 1.3,
      [x, z] = pol(r, a);
    r > 2 && placa(x, z, Math.PI / 2 - a);
  }
  for (const [x, z, dx, dz] of meio) flecha((t, l) => [x + dx * t - dz * l, z + dz * t + dx * l]);
  if (sadia) {
    for (const [x, z, dx, dz, w, la] of entra)
      for (let l = la ? 0.3 : -w + 0.4; l < w - 0.5; l += 0.95) {
        const f = (t, l) => [x + dx * t - dz * l, z + dz * t + dx * l];
        q4(f(-0.22, l), f(0.22, l), f(0.22, l + 0.55), f(-0.22, l + 0.55));
      }
    // canteiro com cantos redondos
    const P = ILHA.map(([x, z]) => [x + o.x, z + o.z]),
      c = [0, 1].map(k => (P[0][k] + P[1][k] + P[2][k]) / 3),
      B = [];
    P.forEach((v, i) => {
      const a = P[(i + 2) % 3],
        b = P[(i + 1) % 3],
        ap = (u, m) => { const l = Math.hypot(u[0] - v[0], u[1] - v[1]); return [v[0] + ((u[0] - v[0]) * m) / l, v[1] + ((u[1] - v[1]) * m) / l]; },
        A = ap(a, 1.5),
        C = ap(b, 1.5);
      for (let t = 0; t <= 1.001; t += 0.2) B.push([0, 1].map(k => (1 - t) ** 2 * A[k] + 2 * t * (1 - t) * v[k] + t * t * C[k]));
    });
    const T = [],
      N = B.length,
      // tampo plano, um pouco acima do ponto mais alto do asfalto ali; a guia desce ate o chao
      [ya, yb, yc] = P.map(q => chao(...q)),
      folga = Math.max(0, chao(...c) - (ya + yb + yc) / 3) + 0.24,
      dt = (P[1][1] - P[2][1]) * (P[0][0] - P[2][0]) + (P[2][0] - P[1][0]) * (P[0][1] - P[2][1]),
      y = q => {
        const u = ((P[1][1] - P[2][1]) * (q[0] - P[2][0]) + (P[2][0] - P[1][0]) * (q[1] - P[2][1])) / dt,
          v = ((P[2][1] - P[0][1]) * (q[0] - P[2][0]) + (P[0][0] - P[2][0]) * (q[1] - P[2][1])) / dt;
        return u * ya + v * yb + (1 - u - v) * yc + folga;
      },
      mix = (q, k) => [q[0] + (c[0] - q[0]) * k, q[1] + (c[1] - q[1]) * k],
      pos = { guia: [], grama: [] },
      f3 = (L, ...v) => {
        // sempre virado para cima
        const n = (v[1][2] - v[0][2]) * (v[2][0] - v[0][0]) - (v[1][0] - v[0][0]) * (v[2][2] - v[0][2]);
        (n < 0 && ([v[1], v[2]] = [v[2], v[1]]), v.forEach(q => L.push(...q)));
      };
    for (let i = 0; i < N; i++) {
      const a = B[i],
        b = B[(i + 1) % N],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (l < 1e-3) continue;
      const a1 = mix(a, 0.13),
        b1 = mix(b, 0.13),
        n = Math.max(1, Math.round(l / 1.3));
      for (let k = 0; k < n; k++) {
        const x = a[0] + ((b[0] - a[0]) * (k + 0.5)) / n,
          z = a[1] + ((b[1] - a[1]) * (k + 0.5)) / n;
        m.cx(l / n + 0.03, 0.7, 0.24, (i + k) % 2 ? '#e8e5da' : '#d8c04a', x, y([x, z]) - 0.32, z, 0, -Math.atan2(b[1] - a[1], b[0] - a[0]), 0);
      }
      const h = (q, d = 0) => [q[0], y(q) + d, q[1]];
      (f3(pos.guia, h(a), h(b), h(b1)), f3(pos.guia, h(a), h(b1), h(a1)), f3(pos.grama, h(a1), h(b1), h(c, 0.12)));
    }
    for (const [k, cor] of [['guia', '#bdb9ae'], ['grama', '#55853a']]) {
      const G = new THREE.BufferGeometry();
      (G.setAttribute('position', new THREE.Float32BufferAttribute(pos[k], 3)), G.computeVertexNormals());
      const M = new THREE.Mesh(G, new THREE.MeshStandardMaterial({ color: cor, roughness: 0.95 }));
      ((M.receiveShadow = true), g.add(M));
    }
    for (const [a, b, k] of [[0.35, 0, '#b8392f'], [-0.9, 0.5, '#3f7a34'], [0.1, -1.2, '#3f7a34']]) m.bola(0.42, k, c[0] + a, y(c) + 0.25, c[1] + b);
    // quem vem da Dr. Maruri: passe pela direita
    placa(P[2][0] + 1.9, P[2][1] - 0.6, Math.atan2(-0.75, 0.66));
  }
  mP ||= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 });
  const t = m.fim();
  (t.material.dispose(), (t.material = mP), (t.castShadow = t.receiveShadow = true), g.add(t));
}

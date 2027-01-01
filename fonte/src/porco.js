import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/* Porcos: um bicho so, leve, repetido. Um metro de comprido, olhando para +x, com os pes no chao. */
let GEO = null;
export function geoPorco() {
  if (GEO) return GEO;
  const L = [],
    p = (g, k, x, y, z, s = [1, 1, 1], rz = 0, ry = 0) => {
      g = g.index ? g.toNonIndexed() : g;
      g.deleteAttribute('uv');
      g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, rz)), new THREE.Vector3(...s)));
      g.computeVertexNormals();
      const n = g.attributes.position.count, c = new THREE.Color(k), a = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
      (g.setAttribute('color', new THREE.BufferAttribute(a, 3)), L.push(g));
    },
    B = '#ffffff', E = '#e0a9a2';
  p(new THREE.SphereGeometry(1, 7, 5), B, -0.06, 0.37, 0, [0.4, 0.185, 0.16]);
  p(new THREE.SphereGeometry(1, 6, 4), B, 0.34, 0.42, 0, [0.16, 0.125, 0.105], -0.25);
  p(new THREE.CylinderGeometry(0.048, 0.062, 0.1, 5), E, 0.49, 0.36, 0, [1, 1, 1], Math.PI / 2 - 0.25);
  for (const s of [-1, 1]) {
    p(new THREE.ConeGeometry(0.055, 0.13, 3), E, 0.32, 0.53, s * 0.075, [1, 1, 0.5], -0.6, 0);
    for (const x of [-0.3, 0.17]) p(new THREE.CylinderGeometry(0.045, 0.03, 0.26, 4, 1, true), B, x, 0.13, s * 0.09);
  }
  GEO = mergeGeometries(L);
  L.forEach(g => g.dispose());
  return GEO;
}
let MAT = null;
const mat = () => (MAT ||= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78 })),
  COR = ['#eeb9ad', '#f2c6ba', '#e8ab9f', '#f0c0b0', '#dca596'];
// L: [x, y, z, rumo, tamanho]
export function bando(L) {
  const I = new THREE.InstancedMesh(geoPorco(), mat(), L.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), k = new THREE.Color();
  L.forEach(([x, y, z, a, s], i) => {
    (q.setFromEuler(e.set(0, a, 0)), m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(s, s, s)), I.setMatrixAt(i, m), I.setColorAt(i, k.set(COR[(i * 7) % 5])));
  });
  ((I.frustumCulled = false), (I.castShadow = true));
  return I;
}
/* Carga de um porcadeiro: pisos em ys, de x0 a x1. Devolve a funcao que mostra a carga:
   v de 0 a 1 e o tipo (leitao vai miudo e em mais quantidade) */
export function cargaPorco(t, x0, x1, ys, leve) {
  let I = null, tp = '';
  return (v, c) => {
    const k = c == 'leitao' ? 'l' : 'g';
    if (v > 0 && (!I || tp != k)) {
      I && (I.removeFromParent(), I.dispose());
      tp = k;
      const s = k == 'l' ? 0.55 : 1.16, L = [], nx = Math.floor((x1 - x0) / (s * (leve ? 1.3 : 1.08))), nz = k == 'l' ? (leve ? 5 : 7) : leve ? 4 : 5;
      let j = 3;
      const r = () => ((j = (j * 16807) % 2147483647) / 2147483647) - 0.5;
      (r(), r());
      // de tras para a frente nao: enche a partir do fundo da carroceria
      for (let a = 0; a < nx; a++) for (const y of ys) for (let b = 0; b < nz; b++) L.push([x1 - ((a + 0.5) * (x1 - x0)) / nx + r() * 0.1, y, ((b + 0.5) / nz - 0.5) * 2.2, (r() > 0 ? 0 : Math.PI) + r() * 0.6, s * (1 + r() * 0.12)]);
      I = bando(L);
      I.userData.n = L.length;
      t.add(I);
    }
    if (I) ((I.count = Math.round(I.userData.n * Math.max(0, Math.min(1, v)))), (I.visible = I.count > 0));
  };
}
// carroceria porcadeira do truck: dois pisos, grade de tubo, cobertura, chuveiro e porta-rampa atras
export function porcadeiro(t, e, n, a, i, leve) {
  const f = n + 0.1, m = a - 0.12, h = m - f, p = (f + m) / 2, H = 2.62, Z = 1.25, al = '#b4babd', es = '#7b8387', nb = Math.max(4, Math.round(h / 1.3));
  (e.cx(h, 0.1, 2.5, es, p, i + 0.08, 0), e.cx(h - 0.08, 0.06, 2.44, es, p, i + 1.4, 0), e.cx(h + 0.1, 0.06, 2.6, '#d9dddd', p, i + H + 0.1, 0));
  for (const s of [-1, 1]) {
    for (let k = 0; k <= nb; k++) e.cx(0.08, H, 0.07, es, f + (h * k) / nb, i + H / 2 + 0.1, s * Z);
    // tabua fechada embaixo de cada piso e tubos em cima: aparece o bicho
    for (const y of [0.13, 1.43]) {
      e.cx(h, 0.18, 0.035, al, p, i + y + 0.09, s * (Z + 0.01));
      for (const q of [0.36, 0.56, 0.78, 1]) e.cx(h, 0.04, 0.035, al, p, i + y + q, s * (Z + 0.01));
    }
    (e.cx(h + 0.02, 0.1, 0.03, '#c8102e', p, i + 0.06, s * (Z + 0.03)), e.cx(h, 0.1, 0.05, al, p, i + H + 0.03, s * (Z + 0.01)));
    // chuveiro dos porcos
    e.cil(0.022, 0.022, h - 0.3, '#3f7fb5', p, i + H - 0.02, s * 0.5, 0, 0, Math.PI / 2, 6);
  }
  (e.cx(0.06, H, 2.5, al, m, i + H / 2 + 0.1, 0), e.cx(0.5, 0.42, 1.2, '#3f7fb5', m - 0.34, i + H + 0.34, 0));
  // divisorias e traseira com porta que desce
  for (let k = 1; k < 3; k++) for (const y of [0.13, 1.43]) for (const q of [0.25, 0.55, 0.85]) e.cx(0.04, 0.05, 2.4, es, f + (h * k) / 3, i + y + q, 0);
  for (const y of [0.13, 1.43]) for (const q of [0.12, 0.34, 0.56, 0.78, 1]) e.cx(0.04, 0.07, 2.4, al, f - 0.02, i + y + q, 0);
  for (const z of [-1.18, 0, 1.18]) e.cx(0.07, H, 0.08, es, f - 0.03, i + H / 2 + 0.1, z);
  (e.cx(0.05, 1.1, 1.05, '#c9ced0', f - 0.08, i + 0.68, 0.6), e.cx(0.04, 0.08, 1, '#c8102e', f - 0.11, i + 0.3, 0.6));
  t.userData.frg = cargaPorco(t, f + 0.15, m - 0.1, [i + 0.13, i + 1.43], leve);
}

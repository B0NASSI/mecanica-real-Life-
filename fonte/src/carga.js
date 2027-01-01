// Carga a vista nas carrocerias abertas: monte na cacamba, sacos, tabuas e mudanca na carroceria de madeira
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
// por dentro da carroceria: [cauda, testa, meia largura, piso, alto da guarda]
export const ABERTA = {
  p93: [-3.52, 1.48, 1.07, 1.44, 2.3],
  fnm: [-4.16, 1.84, 1.16, 1.31, 1.84],
  f4000: [-2.98, 0.02, 0.95, 0.97, 1.38],
  m1113: [-3.34, 0.8, 1.07, 1.23, 1.68],
};
// monte: cor clara, cor escura, quanto passa da guarda no meio, tamanho do grao
const MONTE = {
  adubo: ['#b3a78f', '#5f5646', 0.5, 2],
  calc: ['#eeece4', '#b9b4a5', 0.46, 1],
  cama: ['#7a5c3d', '#46311f', 0.42, 3],
  marav: ['#e6c793', '#b98f56', 0.6, 4],
  osso: ['#d9c3ab', '#8c5f4c', 0.2, 4],
  morto: ['#8a7566', '#5c4a40', -0.35, 3],
};
const mt = (c, r = 0.9) => new THREE.MeshStandardMaterial({ color: c, roughness: r }),
  caixa = (w, h, d) => new THREE.BoxGeometry(w, h, d);
let sem = 7;
const rn = () => ((sem = (sem * 16807) % 2147483647), sem / 2147483647);
function monte(d, key, tex) {
  const [x0, x1, w, y0, y1] = d,
    [ca, cb, al, gr] = MONTE[key],
    nx = 30,
    nz = 14,
    P = [],
    U = [],
    I = [],
    L = x1 - x0;
  for (let i = 0; i <= nx; i++)
    for (let j = 0; j <= nz; j++) {
      const u = i / nx,
        v = j / nz,
        b = Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, u))), 0.55) * Math.sin(Math.PI * v),
        on = 0.5 + 0.5 * Math.sin(u * 13 + 1.3) * Math.cos(v * 3.1),
        y = y1 - y0 - 0.1 + b * al * (0.82 + on * 0.3) + (rn() - 0.5) * 0.02 * gr;
      (P.push(x0 + u * L, y, (v - 0.5) * 2 * w), U.push((u * L) / 1.1, (v * 2 * w) / 1.1));
    }
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++) {
      const a = i * (nz + 1) + j;
      I.push(a, a + 1, a + nz + 1, a + 1, a + nz + 2, a + nz + 1);
    }
  const g = new THREE.BufferGeometry();
  (g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)), g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)), g.setIndex(I), g.computeVertexNormals());
  const map = tex(128, 128, (c, W, H) => {
    ((c.fillStyle = ca), c.fillRect(0, 0, W, H));
    for (let i = 0; i < 1500; i++) {
      ((c.fillStyle = rn() < 0.55 ? cb : '#ffffff'), (c.globalAlpha = 0.12 + rn() * 0.35));
      const s = 1 + rn() * gr * 1.4;
      c.fillRect(rn() * W, rn() * H, s * (gr > 2 ? 2 : 1), s);
    }
    c.globalAlpha = 1;
  });
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map, roughness: 1, side: THREE.DoubleSide })),
    G = new THREE.Group();
  ((m.castShadow = m.receiveShadow = !0), G.add(m));
  G.position.y = y0;
  const A = g.attributes.position,
    Y = A.array.slice();
  return {
    G,
    map,
    // p de 0 a 1: o monte recua da testa para a tampa e baixa
    escorre(p) {
      const xf = x1 + 1.3 - (L + 1.3) * p;
      for (let i = 0; i < A.count; i++) {
        const k = Math.min(1, Math.max(0, (xf - Y[i * 3]) / 1.3));
        A.array[i * 3 + 1] = Y[i * 3 + 1] * k * k * (3 - 2 * k) * (1 - 0.45 * p) + 0.004;
      }
      ((A.needsUpdate = !0), g.computeVertexNormals(), (m.visible = p < 0.995));
    },
    enche: v => m.scale.set(1, Math.max(0.02, v), 1), topo: (x, z) => y0 + y1 - y0 - 0.1 + al * Math.sin(Math.PI * ((x - x0) / L)) * Math.cos((z / w) * 1.57),
  };
}
// pilha de coisas iguais: L = [x, y, z, giro]
function pilha(G, geo, mat, L, esc) {
  const I = new THREE.InstancedMesh(geo, mat, L.length),
    M = new THREE.Matrix4(),
    Q = new THREE.Quaternion(),
    E = new THREE.Euler(),
    C = new THREE.Color();
  L.forEach((l, i) => {
    (Q.setFromEuler(E.set(l[4] || 0, l[3] || 0, l[5] || 0)), I.setMatrixAt(i, M.compose(new THREE.Vector3(l[0], l[1], l[2]), Q, new THREE.Vector3(...(esc || [1, 1, 1])))));
    I.setColorAt(i, C.setScalar(0.82 + rn() * 0.2));
  });
  ((I.castShadow = I.receiveShadow = !0), (I.frustumCulled = !1), G.add(I));
  return v => ((I.count = Math.round(L.length * v)), (I.visible = I.count > 0));
}
function sacos(d, key, tex) {
  const [x0, x1, w, y0, y1] = d,
    G = new THREE.Group(),
    nx = Math.floor((x1 - x0 - 0.1) / 0.5),
    dx = (x1 - x0 - 0.1) / nx,
    nz = 3,
    dz = (2 * w - 0.06) / nz,
    ny = Math.round((y1 - y0 + 0.32) / 0.17),
    L = [],
    geo = caixa(dx - 0.012, 0.18, dz - 0.012).toNonIndexed(),
    ad = key == 'adubo',
    map = tex(128, 64, (c, W, H) => {
      ((c.fillStyle = ad ? '#eceae2' : '#c9a673'), c.fillRect(0, 0, W, H));
      for (let i = 0; i < 260; i++) ((c.fillStyle = `rgba(60,45,25,${rn() * 0.12})`), c.fillRect(rn() * W, rn() * H, 6 * rn(), 1));
      ((c.fillStyle = ad ? '#2f7a45' : '#7a3b22'), c.fillRect(30, 18, 68, 12), c.fillRect(42, 36, 44, 5));
      ((c.fillStyle = 'rgba(0,0,0,.28)'), c.fillRect(0, 0, W, 3), c.fillRect(0, H - 4, W, 4), c.fillRect(0, 0, 3, H), c.fillRect(W - 3, 0, 3, H));
    });
  // saco cheio: barriga no meio e canto murcho
  const g2 = new THREE.BoxGeometry(dx - 0.012, 0.18, dz - 0.012, 4, 2, 4),
    p = g2.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const a = Math.abs(p.getX(i)) / (dx / 2),
      b = Math.abs(p.getZ(i)) / (dz / 2),
      k = 1 - 0.42 * Math.max(a, b) ** 4;
    p.setY(i, p.getY(i) * k);
  }
  (g2.computeVertexNormals(), geo.dispose());
  for (let y = 0; y < ny; y++)
    for (let x = 0; x < nx; x++) for (let z = 0; z < nz; z++) y == ny - 1 && (x == 0 || x == nx - 1) ? 0 : L.push([x0 + 0.05 + dx * (x + 0.5) + (rn() - 0.5) * 0.02, y0 + 0.085 + y * 0.165, -w + 0.03 + dz * (z + 0.5), (rn() - 0.5) * 0.05]);
  return { G, enche: pilha(G, g2, new THREE.MeshStandardMaterial({ map, roughness: 0.85 }), L) };
}
function tabuas(d, key, tex) {
  const [x0, x1, w, y0, y1] = d,
    G = new THREE.Group(),
    L = [],
    S = [],
    l = x1 - x0 - 0.25,
    ny = Math.round((y1 - y0 + 0.42) / 0.075),
    nz = 8,
    dz = (2 * w - 0.12) / nz,
    map = tex(256, 32, (c, W, H) => {
      ((c.fillStyle = '#cf9f63'), c.fillRect(0, 0, W, H));
      for (let i = 0; i < 90; i++) ((c.fillStyle = `rgba(${rn() < 0.6 ? '110,66,28' : '255,226,170'},${0.08 + rn() * 0.2})`), c.fillRect(rn() * W, rn() * H, 40 + rn() * 120, 1));
    });
  for (let y = 0; y < ny; y++) {
    const sp = Math.floor(y / 5);
    for (let z = 0; z < nz; z++) L.push([(x0 + x1) / 2 + (rn() - 0.5) * 0.14, y0 + 0.05 + y * 0.062 + sp * 0.05, -w + 0.06 + dz * (z + 0.5), 0]);
    if (y % 5 == 4 && y < ny - 1) for (const k of [0.15, 0.5, 0.85]) S.push([x0 + (x1 - x0) * k, y0 + 0.05 + y * 0.062 + sp * 0.05 + 0.055, 0, 0]);
  }
  const a = pilha(G, caixa(l, 0.055, dz - 0.018), new THREE.MeshStandardMaterial({ map, roughness: 0.9 }), L),
    b = pilha(G, caixa(0.07, 0.05, 2 * w - 0.12), mt('#8d6236'), S);
  return { G, enche: v => (a(v), b(v)) };
}
// mudanca: guarda-roupa, geladeira, fogao, sofa, colchoes, mesa e caixas
function mudanca(d) {
  const [x0, x1, w, y0] = d,
    G = new THREE.Group(),
    L = [],
    nv = () => {
      const g = new THREE.Group();
      (G.add(g), L.push(g));
      return g;
    },
    b = (g, a, h, z, c, x, y, q, r) => {
      const m = new THREE.Mesh(caixa(a, h, z), mt(c, r));
      (m.position.set(x, y0 + y + h / 2, q), (m.castShadow = m.receiveShadow = !0), g.add(m));
    };
  let g = nv(),
    x = x1 - 0.08;
  // encostado na testa: guarda-roupa e geladeira
  (b(g, 0.55, 1.55, 1.15, '#7b4a29', x - 0.28, 0, -w + 0.62), b(g, 0.02, 1.4, 0.54, '#8f5a34', x - 0.57, 0.08, -w + 0.34), b(g, 0.02, 1.4, 0.54, '#8f5a34', x - 0.57, 0.08, -w + 0.9));
  (b((g = nv()), 0.58, 1.4, 0.6, '#e8ebea', x - 0.3, 0, w - 0.36, 0.4), b(g, 0.02, 0.02, 0.56, '#8b9397', x - 0.6, 0.95, w - 0.36), b(g, 0.03, 0.3, 0.03, '#8b9397', x - 0.61, 1.0, w - 0.58));
  x -= 0.68;
  // sofa de lado e fogao
  (b((g = nv()), 0.75, 0.36, 1.35, '#8c3b34', x - 0.4, 0, -w + 0.72), b(g, 0.2, 0.42, 1.35, '#9b463e', x - 0.12, 0.36, -w + 0.72), b(g, 0.75, 0.22, 0.17, '#7c332d', x - 0.4, 0.36, -w + 0.12), b(g, 0.75, 0.22, 0.17, '#7c332d', x - 0.4, 0.36, -w + 1.32));
  (b((g = nv()), 0.55, 0.8, 0.5, '#f0efe9', x - 0.35, 0, w - 0.3, 0.4), b(g, 0.02, 0.36, 0.4, '#24292c', x - 0.64, 0.18, w - 0.3, 0.2), b(g, 0.5, 0.03, 0.46, '#33393c', x - 0.35, 0.8, w - 0.3));
  // colchao em pe e trouxas em cima do sofa
  (b((g = nv()), 0.7, 0.26, 1.2, '#d9dfe8', x - 0.42, 0.6, -w + 0.72), b(g, 0.6, 0.22, 0.9, '#5d7fa3', x - 0.42, 0.86, -w + 0.7));
  x -= 0.86;
  // caixas de papelao e mesa virada no resto
  const cor = ['#b98d58', '#c49a66', '#a97d4a', '#bf9360'];
  let n = 0;
  for (; x - x0 > 0.62; x -= 0.6) {
    g = nv();
    const mesa = n++ == 1;
    if (mesa) {
      (b(g, 0.56, 0.05, 1.5, '#8a5a33', x - 0.3, 0.55, 0), b(g, 0.5, 0.5, 0.6, cor[1], x - 0.3, 0, -0.6), b(g, 0.5, 0.5, 0.6, cor[2], x - 0.3, 0, 0.3));
      for (const q of [-0.68, 0.68]) for (const p of [-0.08, -0.52]) b(g, 0.05, 0.62, 0.05, '#6f4526', x + p, 0.6, q);
    } else
      for (let z = -w + 0.36, i = 0; z < w - 0.2; z += 0.66, i++) {
        const h = 0.4 + rn() * 0.14;
        b(g, 0.52, h, 0.58, cor[(n + i) % 4], x - 0.3, 0, z);
        b(g, 0.53, 0.01, 0.07, '#e2d2ac', x - 0.3, h, z);
        rn() < 0.7 && b(g, 0.42, 0.34, 0.46, cor[(n + i + 2) % 4], x - 0.3, h + 0.01, z + 0.03);
      }
  }
  return { G, enche: v => L.forEach((q, i) => (q.visible = i < Math.round(L.length * v))) };
}
// porco deitado de lado: corpo, pernil, paleta, cabeca, focinho, orelhas, patas e rabo
function porco() {
  const L = [],
    e = (a, b, c, x, y, z) => {
      const g = new THREE.SphereGeometry(1, 12, 8);
      (g.scale(a, b, c), g.translate(x, y, z), L.push(g));
    },
    t = (r0, r1, l, x, y, z, rx, ry = 0, rz = 0) => {
      const g = new THREE.CylinderGeometry(r0, r1, l, 7);
      (g.rotateX(rx), g.rotateZ(rz), g.rotateY(ry), g.translate(x, y, z), L.push(g));
    };
  (e(0.46, 0.19, 0.225, 0, 0, 0), e(0.2, 0.19, 0.23, -0.32, 0, 0.03), e(0.19, 0.18, 0.22, 0.27, 0, 0.03), e(0.2, 0.13, 0.145, 0.54, 0, 0.03));
  t(0.058, 0.085, 0.2, 0.74, -0.01, 0.05, 0, 0, -Math.PI / 2); // focinho
  for (const y of [0.1, -0.05]) t(0.012, 0.075, 0.17, 0.46, y + 0.05, -0.12, -1.9, 0.5); // orelhas
  for (const [x, y] of [[0.28, 0.09], [0.36, -0.08], [-0.34, 0.09], [-0.27, -0.08]]) (t(0.036, 0.062, 0.3, x, y, 0.33, Math.PI / 2, x * 0.5), t(0.03, 0.036, 0.05, x * 1.27, y, 0.5, Math.PI / 2, x * 0.5));
  t(0.01, 0.016, 0.16, -0.52, 0.03, -0.03, 0.3, 0, 1.3);
  return mergeGeometries(L);
}
// animais mortos recolhidos na granja
function mortos(d, key, tex) {
  const m = monte(d, 'morto', tex),
    [x0, x1, w, y0] = d,
    L = [],
    Q = new THREE.Group();
  Q.position.y = -y0;
  m.G.add(Q);
  for (let k = 0; k < 2; k++)
    for (let i = 0, n = Math.floor((x1 - x0 - 1.3) / 0.68) - k; i <= n; i++)
      for (const s of k ? [0] : [-1, 1]) {
        const x = x0 + 0.72 + k * 0.4 + i * 0.68 + (rn() - 0.5) * 0.12,
          z = s * 0.52 + (rn() - 0.5) * 0.1,
          // ao comprido ou meio atravessado, sem passar da guarda
          a = (rn() < 0.5 ? 0 : Math.PI) + (rn() - 0.5) * (k ? 1.6 : 0.8);
        L.push([x, m.topo(x, z) + 0.13 + k * 0.26, z, a, (rn() - 0.5) * 0.3, (rn() - 0.5) * 0.25]);
      }
  // o fim da lista some primeiro
  L.sort((a, b) => b[0] - a[0]);
  const map = tex(128, 128, (c, W, H) => {
      ((c.fillStyle = '#dcae9e'), c.fillRect(0, 0, W, H));
      for (let i = 0; i < 420; i++) ((c.fillStyle = `rgba(${rn() < 0.6 ? '120,84,66' : '240,205,192'},${0.05 + rn() * 0.16})`), c.fillRect(rn() * W, rn() * H, 3 + rn() * 12, 2 + rn() * 5));
    }),
    f = pilha(Q, porco(), new THREE.MeshStandardMaterial({ map, roughness: 0.85 }), L);
  // os de tras saem primeiro: a fila anda para a tampa
  return {
    G: m.G,
    map: m.map,
    escorre: p => (m.escorre(p), (Q.position.x = -p * 2.2), (Q.position.y = -y0 - p * 0.5), f(1 - p)),
    enche: v => (m.enche(v), f(Math.max(0, v * 1.6 - 0.6))),
  };
}
const faz = (mod, key) =>
  mod != 'p93' && /^(adubo|saco)$/.test(key) ? sacos : key == 'tora' ? tabuas : key == 'mud' ? mudanca : key == 'morto' ? mortos : MONTE[key] ? monte : null;
// fora do userData: o clone do caminhao de um amigo nao pode levar a carga junto
const TEM = new WeakMap();
/* t: caminhao; key: carga; v: de 0 (vazio) a 1 (cheio) */
export function cargaAberta(t, mod, key, v, tex) {
  const d = ABERTA[mod];
  if (!t || !d) return;
  let a = TEM.get(t);
  if (!a) for (const o of t.children.filter(o => o.name == 'cargaV')) t.remove(o); // clone
  if (a && (a.key != key || !v)) {
    a.G.removeFromParent();
    a.G.traverse(o => o.isMesh && (o.geometry.dispose(), o.material.map && o.material.map.dispose(), o.material.dispose(), o.dispose && o.dispose()));
    TEM.delete(t);
    a = null;
  }
  const f = v && key && faz(mod, key);
  if (!f) return;
  if (!a) {
    sem = 7;
    a = { ...f(d, key, tex), key };
    a.G.name = 'cargaV';
    (TEM.set(t, a), (t.getObjectByName('basc') || t).add(a.G));
  }
  if (a.v !== v || a.p) ((a.v = v), (a.p = 0), a.escorre && a.escorre(0), a.enche(Math.max(0, Math.min(1, v))));
}

// durante o despejo: quanto ja escorreu
export function escorreCarga(t, p) {
  const a = TEM.get(t);
  a && a.escorre && ((a.p = p || 1e-6), a.escorre(p));
}
// monte que fica no chao, na traseira
export function monteChao(key, tex) {
  const G = new THREE.Group(),
    [ca, cb] = MONTE[key] || MONTE.adubo,
    nr = 12,
    na = 26,
    P = [],
    U = [],
    I = [];
  sem = 11;
  const ond = Array.from({ length: na }, () => 0.86 + rn() * 0.26);
  for (let i = 0; i <= nr; i++)
    for (let j = 0; j <= na; j++) {
      const r = i / nr,
        a = (j / na) * 6.2832,
        R = 1.6 * r * (1 + (ond[j % na] - 1) * r),
        x = Math.cos(a) * R * 1.12,
        z = Math.sin(a) * R,
        h = 0.92 * Math.pow(1 - r, 1.25) * (1 - 0.25 * Math.exp(-r * 9)) + (i && i < nr ? (rn() - 0.5) * 0.05 : 0);
      (P.push(x, i == nr ? -0.05 : h, z), U.push(x / 1.1, z / 1.1));
    }
  for (let i = 0; i < nr; i++)
    for (let j = 0; j < na; j++) {
      const a = i * (na + 1) + j;
      I.push(a, a + 1, a + na + 1, a + 1, a + na + 2, a + na + 1);
    }
  const g = new THREE.BufferGeometry();
  (g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)), g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)), g.setIndex(I), g.computeVertexNormals());
  const gr = (MONTE[key] || MONTE.adubo)[3],
    map = tex(128, 128, (c, W, H) => {
      ((c.fillStyle = ca), c.fillRect(0, 0, W, H));
      for (let i = 0; i < 1500; i++) {
        ((c.fillStyle = rn() < 0.55 ? cb : '#ffffff'), (c.globalAlpha = 0.12 + rn() * 0.35));
        const q = 1 + rn() * gr * 1.4;
        c.fillRect(rn() * W, rn() * H, q * (gr > 2 ? 2 : 1), q);
      }
      c.globalAlpha = 1;
    });
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map, roughness: 1, side: THREE.DoubleSide }));
  ((m.receiveShadow = !0), G.add(m));
  let bichos = null;
  if (key == 'morto') {
    const L = [];
    for (let k = 0; k < 14; k++) {
      const a = k * 2.4,
        r = k ? 0.28 + 1.05 * Math.sqrt(k / 14) : 0;
      L.push([Math.cos(a) * r * 1.1, 0.2 + 0.72 * Math.pow(Math.max(0, 1 - r / 1.6), 1.1), Math.sin(a) * r, a * 1.7, (rn() - 0.5) * 0.5, (rn() - 0.5) * 0.5]);
    }
    L.sort((a, b) => a[1] - b[1]);
    bichos = pilha(G, porco(), mt('#d3a594', 0.85), L);
  }
  // o que cai da tampa
  const N = key == 'morto' ? 5 : 70,
    q = new THREE.InstancedMesh(key == 'morto' ? porco() : new THREE.BoxGeometry(0.05 + gr * 0.018, 0.05 + gr * 0.014, 0.05 + gr * 0.018), mt(key == 'morto' ? '#d3a594' : ca), N),
    F = Array.from({ length: N }, () => [rn(), rn() - 0.5, rn() - 0.5, rn() * 6]),
    M = new THREE.Matrix4(),
    Q = new THREE.Quaternion(),
    E = new THREE.Euler(),
    V = new THREE.Vector3(),
    U1 = new THREE.Vector3(1, 1, 1);
  ((q.frustumCulled = !1), (q.visible = !1));
  return {
    G,
    cai: q,
    cresce: v => (m.scale.set(0.35 + 0.65 * Math.sqrt(v), Math.max(0.01, v), 0.35 + 0.65 * Math.sqrt(v)), (G.visible = v > 0.01), bichos && bichos(Math.max(0, v * 1.15 - 0.15))),
    // de a (beirada da caixa) ate b (alto do monte), largura w; dir: para os lados
    chuva(dt, liga, a, b, lx, lz) {
      q.visible = !!liga;
      if (!liga) return;
      F.forEach((o, i) => {
        o[0] = (o[0] + dt * (key == 'morto' ? 0.9 : 1.7)) % 1;
        const t = o[0],
          k = o[1] * 1.9;
        (V.set(a.x + (b.x - a.x) * t + lx * k + o[2] * 0.2, a.y + (b.y - a.y) * t * t, a.z + (b.z - a.z) * t + lz * k + o[2] * 0.2), Q.setFromEuler(E.set(o[3] + t * 2, o[3] * 2, t * 1.5)), q.setMatrixAt(i, M.compose(V, Q, U1)));
      });
      q.instanceMatrix.needsUpdate = !0;
    },
    fora() {
      for (const o of [G, q]) (o.removeFromParent(), o.traverse(k => k.isMesh && (k.geometry.dispose(), k.material.map && k.material.map.dispose(), k.material.dispose())));
    },
  };
}

/* Lona amarrada por cima da carga: [x de tras, x da frente, meia largura, guarda, alto do lado], cor e letra de tras.
   As bordas passam por fora da guarda e a corda vai em zigue-zague, como no carga seca de verdade. */
export function lonaAlta(d, cor, letra, tex) {
  const [x0, x1, w, y0, y1] = d,
    G = new THREE.Group(),
    L = x1 - x0,
    nx = Math.max(8, Math.round(L / 0.55)),
    h = y1 - y0,
    // corte: da borda de baixo, sobe quase reto, arredonda e faz a cumeeira
    P = [[w + 0.05, 0], [w + 0.03, h * 0.45], [w, h * 0.85], [w - 0.08, h * 0.97], [w - 0.3, h + 0.05], [w * 0.4, h + 0.17], [0, h + 0.24]],
    C = [...P, ...P.slice(0, -1).reverse().map(([z, y]) => [-z, y])],
    V = [], I = [], U = [];
  for (let i = 0; i <= nx; i++)
    C.forEach(([z, y], j) => {
      // barriga entre os arcos e barra de baixo irregular
      const on = Math.sin(i * 2.2 + j * 0.7) * 0.02 + (i % 3 == 1 ? 0.018 : -0.012), p = i == 0 || i == nx ? 0.97 : 1;
      (V.push(x0 + (L * i) / nx, y0 + y * (y > h * 0.9 ? p : 1) + (y == 0 ? Math.sin(i * 1.7) * 0.04 : on * 0.6), (z + Math.sign(z) * on) * (i == 0 || i == nx ? 0.985 : 1)), U.push(i / nx, j / C.length));
    });
  const n = C.length;
  for (let i = 0; i < nx; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j, b = a + n; I.push(a, b, a + 1, b, b + 1, a + 1); }
  // tampas da frente e de tras
  for (const i of [0, nx]) { const o = V.length / 3; for (let j = 0; j < n; j++) (V.push(...V.slice((i * n + j) * 3, (i * n + j) * 3 + 3)), U.push(0, 0)); for (let j = 1; j < n - 1; j++) (i ? I.push(o, o + j + 1, o + j) : I.push(o, o + j, o + j + 1)); }
  const g = new THREE.BufferGeometry();
  (g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)), g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)), g.setIndex(I), g.computeVertexNormals());
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: cor, roughness: 0.82, side: THREE.DoubleSide }));
  ((m.castShadow = true), G.add(m));
  // corda: uma por arco por cima e o zigue-zague dos lados
  const R = [], liga = (a, b) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), t = A.distanceTo(B), c = new THREE.BoxGeometry(0.022, t, 0.022); (c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize())), c.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2), R.push(c)); }, k = Math.round(L / 1.3);
  for (let i = 0; i < k; i++) {
    const x = x0 + (L * (i + 0.5)) / k, q = C.map(([z, y]) => [x, y0 + y + 0.03, z * 1.03]);
    for (let j = 1; j < q.length - 2; j++) liga(q[j], q[j + 1]);
    for (const s of [1, -1]) (liga([x, y0 + h * 0.45, s * (w + 0.06)], [x + L / k / 2, y0 - 0.3, s * (w + 0.06)]), liga([x, y0 + h * 0.45, s * (w + 0.06)], [x - L / k / 2, y0 - 0.3, s * (w + 0.06)]));
  }
  G.add(new THREE.Mesh(mergeGeometries(R), new THREE.MeshStandardMaterial({ color: '#d9cfae', roughness: 0.9 })));
  if (letra) {
    const t = tex(512, 192, (c, W, H) => {
        (c.clearRect(0, 0, W, H), (c.fillStyle = cor == '#e07a1f' ? '#15181a' : '#f4f1e6'), (c.textAlign = 'center'), (c.textBaseline = 'middle'));
        letra.forEach((q, i) => { let z = i ? 54 : 104; const f = () => (c.font = `800 ${z}px "Barlow Condensed","Arial Narrow",Arial`); for (f(); c.measureText(q).width > 490; z -= 3) f(); c.fillText(q, W / 2, i ? 150 : 66); });
      }),
      q = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.7, w * 0.64), new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.4, roughness: 0.8 }));
    (q.position.set(x0 - 0.02, y0 + h * 0.55, 0), (q.rotation.y = -Math.PI / 2), G.add(q));
  }
  return G;
}
// pilha repetida vira malha comum, para quem junta o caminhao inteiro numa peca so
export function solidifica(raiz) {
  const L = [];
  raiz.traverse(q => q.isInstancedMesh && q.visible && q.count && L.push(q));
  for (const q of L) {
    const M = new THREE.Matrix4(), g = [], k = new THREE.Color();
    for (let i = 0; i < q.count; i++) {
      q.getMatrixAt(i, M);
      const c = q.geometry.clone().applyMatrix4(M), a = q.instanceColor && c.attributes.color;
      if (a) { q.getColorAt(i, k); for (let j = 0; j < a.count; j++) a.setXYZ(j, a.getX(j) * k.r, a.getY(j) * k.g, a.getZ(j) * k.b); }
      g.push(c);
    }
    const m = new THREE.Mesh(mergeGeometries(g), q.material);
    (m.position.copy(q.position), m.quaternion.copy(q.quaternion), m.scale.copy(q.scale), q.parent.add(m), q.removeFromParent());
    g.forEach(k => k.dispose());
  }
  return raiz;
}

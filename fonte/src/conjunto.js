import * as THREE from 'three';
import { buildCar } from './cars.js';
import { criaMalha } from './gente.js';
import { cabeSadia, cabeCop } from './marcas.js';
import { brasaoNovo, quadro, brasao } from './pesados2.js';
import { porcadeiro, cargaPorco } from './porco.js';
import { k_Kn, k_bl, k_Hu, k_mi, k_pa, k_qo } from './chao.js';

function k_x1(t, e) {
  let n = buildCar(t, {});
  if (
    (e && !n.userData.body.material.map && (n.userData.body.material.color.set(e), n.userData.setCor && n.userData.setCor(e)), t == 'm1113')
  ) {
    for (let r of n.children) /^mad/.test(r.name) && ((r.visible = !1), (r.userData.oc = 1));
    let a = criaMalha();
    (a.cx(1.05, 0.26, 0.86, '#3b4247', -1.72, 1.03, 0),
      a.cil(0.5, 0.5, 0.05, '#23282b', -1.72, 1.185, 0, 0, 0, 0, 26),
      a.cx(0.5, 0.06, 0.16, '#23282b', -2.2, 1.185, 0));
    for (let r of [-1, 1]) a.cx(1.9, 0.03, 0.5, '#30353a', -1.9, 1.07, r * 0.78);
    let i = a.fim({ metalness: 0.4, roughness: 0.6 });
    ((i.name = 'quinta'), n.add(i));
  }
  return n;
}
let k_Hs = '#474f55';
let k_mr = '#8f979b';
let k__v = '#161718';
let k_Qr = '#c4c9cc';
let k_Vu = null;
let k_K2 = (t, e = 18) => {
  let n = new THREE.LatheGeometry(
    t.map(a => new THREE.Vector2(a[0], a[1])),
    e,
  );
  return (n.rotateX(k_Kn / 2), n);
};
function rodaCarreta() {
  if (k_Vu) return k_Vu;
  let t = criaMalha(),
    e = 0.13;
  (t.p(
    k_K2(
      [
        [0.29, -e],
        [0.31, -e * 1.08],
        [0.46, -e * 1.12],
        [0.505, -e * 0.92],
        [k_bl, -e * 0.62],
        [k_bl, e * 0.62],
        [0.505, e * 0.92],
        [0.46, e * 1.12],
        [0.31, e * 1.08],
        [0.29, e],
      ],
      22,
    ),
    k__v,
  ),
    t.p(new THREE.TorusGeometry(k_bl - 0.001, 0.007, 4, 22), '#050505', 0, 0, 0),
    t.p(
      k_K2(
        [
          [0.29, -e],
          [0.292, e],
        ],
        18,
      ),
      '#5a6064',
    ),
    t.p(
      k_K2(
        [
          [0.3, e],
          [0.27, e * 0.8],
          [0.262, -0.03],
          [0.15, -0.045],
          [0.12, -0.045],
        ],
        20,
      ),
      k_Qr,
    ),
    t.p(
      k_K2(
        [
          [0.3, -e],
          [0.28, -e],
          [0.262, -0.05],
          [0.12, -0.052],
        ],
        14,
      ),
      '#6b7276',
    ));
  for (let c = 0; c < 10; c++) {
    let l = (c * k_Kn) / 5;
    t.p(new THREE.CircleGeometry(0.026, 7), '#15181a', Math.cos(l) * 0.215, Math.sin(l) * 0.215, -0.036);
  }
  let n = criaMalha();
  (n.cil(0.112, 0.118, 0.2, '#4a5054', 0, 0, 0.02, k_Kn / 2),
    n.cil(0.075, 0.09, 0.07, '#7a2320', 0, 0, 0.15, k_Kn / 2),
    n.cil(0.185, 0.185, 0.018, '#565d61', 0, 0, -0.045, k_Kn / 2, 0, 0, 28));
  for (let c = 0; c < 10; c++) {
    let l = (c * k_Kn) / 5;
    n.cil(0.021, 0.021, 0.05, '#d2d7da', Math.cos(l) * 0.155, Math.sin(l) * 0.155, 0, k_Kn / 2, 0, 0, 6);
  }
  let a = criaMalha();
  a.p(
    k_K2(
      [
        [0.212, -0.1],
        [0.222, -0.1],
        [0.222, 0.075],
        [0.2, 0.095],
        [0.12, 0.095],
        [0.12, 0.085],
        [0.205, 0.07],
        [0.212, -0.1],
      ],
      18,
    ),
    '#43484b',
  );
  let i = criaMalha();
  for (let c of [1, -1]) {
    let l = new THREE.TorusGeometry(0.182, 0.016, 5, 12, k_Kn * 0.72);
    (i.p(l, '#50575b', 0, 0, -0.02, 0, 0, c > 0 ? k_Kn * 0.14 : k_Kn * 1.14, [1, 1, 5]),
      i.cil(0.018, 0.018, 0.13, k_mr, c * 0.05, -0.17, -0.02, k_Kn / 2));
  }
  (i.cil(0.028, 0.028, 0.16, k_mr, 0, 0.165, -0.02, k_Kn / 2), i.cil(0.2, 0.2, 0.012, '#2c3134', 0, 0, -0.105, k_Kn / 2, 0, 0, 26));
  let r = criaMalha();
  for (let c of [1, -1])
    r.p(
      new THREE.TorusGeometry(0.202, 0.007, 5, 12, k_Kn * 0.68),
      '#8d6a45',
      0,
      0,
      -0.02,
      0,
      0,
      c > 0 ? k_Kn * 0.16 : k_Kn * 1.16,
      [1, 1, 10],
    );
  let o = criaMalha();
  (o.cil(0.088, 0.088, 0.075, '#2d3337', 0, 0, 0, 0, 0, k_Kn / 2),
    o.cil(0.092, 0.092, 0.014, k_mr, 0, 0, 0, 0, 0, k_Kn / 2),
    o.cil(0.08, 0.05, 0.05, '#2d3337', 0.06, 0, 0, 0, 0, k_Kn / 2),
    o.osso([-0.03, 0, 0], [-0.22, -0.01, 0.02], 0.011, k_Qr),
    o.cx(0.035, 0.16, 0.022, '#a2392a', -0.225, 0.055, 0.02),
    o.osso([-0.225, 0.13, -0.02], [-0.225, 0.13, 0.32], 0.018, k_mr),
    o.osso([0.05, 0.06, 0.02], [0.15, 0.32, -0.04], 0.012, '#1b1d1e'));
  let s = (c, l = 0.6, d = 0.25) => {
    let u = c.fim({ roughness: l, metalness: d });
    return [u.geometry, u.material];
  };
  return (k_Vu = { roda: s(t, 0.62, 0.12), cubo: s(n, 0.45, 0.4), tambor: s(a, 0.5, 0.5), patim: s(i), lona: s(r, 0.95, 0), cuica: s(o) });
}
let k_XS = t => {
  let e = new THREE.Mesh(...rodaCarreta()[t]);
  return ((e.castShadow = !0), e);
};
function feixeMolas(t) {
  let e = criaMalha(),
    n = 9;
  for (let i = 0; i < n; i++) {
    let r = 0.56 - i * 0.052,
      o = 0.115 - i * 0.0165,
      s = i % 2 ? '#7d6350' : '#95785f',
      c = 6,
      l = (d, u, f = 0) => {
        for (let m = d; m < u; m++) {
          let h = -r + (m * 2 * r) / c,
            p = h + (2 * r) / c,
            A = b => o + b * b * 0.3 + f * Math.abs(b),
            g = (A(h) + A(p)) / 2;
          e.cx(Math.hypot(p - h, A(p) - A(h)) + 0.004, 0.0135, 0.078, s, (h + p) / 2, g, 0, 0, 0, Math.atan2(A(p) - A(h), p - h));
        }
      };
    t && (i == 0 || i == 1) ? (l(0, 4), l(5, c, -0.2)) : l(0, c);
  }
  for (let i of [-0.075, 0.075]) {
    for (let r of [-0.052, 0.052]) e.cil(0.01, 0.01, 0.3, k_mr, i, 0.03, r, 0, 0, 0, 8);
    e.cx(0.03, 0.02, 0.13, k_mr, i, 0.155, 0);
    for (let r of [-0.052, 0.052]) e.cil(0.017, 0.017, 0.022, k_Qr, i, -0.125, r, 0, 0, 0, 6);
  }
  return (
    e.cx(0.22, 0.022, 0.13, '#3a4044', 0, 0.137, 0),
    e.cx(0.22, 0.025, 0.13, '#3a4044', 0, -0.105, 0),
    e.fim({ roughness: 0.75, metalness: 0.2 })
  );
}
let k_r6 = {};
function k_ZI(t, e, n, a, i) {
  let r = e.n + n + a + i;
  return (
    k_r6[r] ||
    (k_r6[r] = t(1024, Math.round((1024 * i) / a), (o, s, c) => {
      (o.clearRect(0, 0, s, c),
        (o.fillStyle = n),
        (o.textAlign = 'center'),
        (o.textBaseline = 'middle'),
        (o.font = e.f.replace('FS', Math.round(c * 0.5) + 'px')),
        o.fillText(e.n, s / 2, c * (e.cima ? 0.62 : 0.4), s * 0.96),
        (o.font = `700 ${Math.round(c * 0.17)}px "Avenir Next",Arial`));
      try {
        o.letterSpacing = Math.round(c * 0.05) + 'px';
      } catch {}
      o.fillText(e.s, s / 2, c * (e.cima ? 0.17 : 0.84), s * 0.9);
    }))
  );
}
function baixoTruck(t, e, n, a, i, p, o) {
  const L2 = [-1, 1],
    br = '#eceae2',
    al = '#d3d7d9';
  // para-lama inteirico, protetor lateral de aluminio e para-choque zebrado (so no caminhao)
  const rd = (t.userData.wheels || []).map(q => q.position.x).filter(q => q < p + 0.6);
  if (rd.length) {
    const x0 = Math.min(...rd) - 0.62,
      x1 = Math.max(...rd) + 0.62,
      yp = i - 0.03;
    for (const g of L2) {
      (e.cx(x1 - x0, 0.035, 0.66, br, (x0 + x1) / 2, yp, g * 0.95), e.cx(x1 - x0, 0.12, 0.03, br, (x0 + x1) / 2, yp - 0.05, g * 1.27));
      e.cx(0.035, 0.56, 0.66, br, x1 + 0.13, yp - 0.24, g * 0.95, 0, 0, 0.5);
      x0 - n > 0.25 && e.cx(0.035, 0.4, 0.66, br, x0 - 0.09, yp - 0.17, g * 0.95, 0, 0, -0.5);
      const c0 = x1 + 0.32,
        c1 = Math.min(c0 + (o > 4 ? 2.1 : 2.5), a - 0.9);
      for (const y of [0.56, 0.84]) e.cx(c1 - c0, 0.11, 0.035, al, (c0 + c1) / 2, y, g * 1.25);
      for (const q of [c0 + 0.12, c1 - 0.12]) e.cx(0.05, i - 0.6, 0.05, '#3a4045', q, (i + 0.55) / 2, g * 1.2);
    }
    e.cx(0.1, 0.14, 2.36, '#eef0ee', n - 0.08, 0.6, 0);
    for (let b = 0; b < 8; b++) e.cx(0.104, 0.142, 0.15, '#c21f2a', n - 0.08, 0.6, -1.05 + b * 0.3);
    for (const g of [-0.42, 0.42]) e.cx(0.1, i - 0.7, 0.1, '#2a2f33', n - 0.02, (i + 0.55) / 2, g);
  }
}
/* Frangueiro: armacao aberta com assoalho de tabua. Vazio e so a gaiola; carregado,
   as caixas amarelas entram em pilhas da frente para tras (count do InstancedMesh). */
function frangueira(t, e, n, a, i, tex, o = 3.9) {
  const L2 = [-1, 1],
    c = '#414a49',
    H = 2.72,
    Z = 1.23,
    f = n + 0.1,
    m = a - 0.12,
    h = m - f,
    p = (f + m) / 2,
    nb = Math.max(4, Math.round(h / 1.75)),
    X = k => f + (h * k) / nb;
  // assoalho e longarina
  (e.cx(h, 0.05, 2.44, '#91877a', p, i + 0.05, 0), e.cx(h + 0.1, 0.05, 2.3, '#2a2f33', p, i, 0));
  for (let k = -5; k <= 5; k++) e.cx(h - 0.02, 0.008, 0.012, '#5b5349', p, i + 0.078, k * 0.2);
  for (const g of L2) {
    (e.cx(h + 0.1, 0.15, 0.06, c, p, i + 0.02, g * 1.26), e.cx(h + 0.1, 0.08, 0.08, c, p, i + H, g * Z));
    for (let k = 0; k <= nb; k++) {
      e.cx(k % nb ? 0.07 : 0.1, H, 0.07, c, X(k), i + H / 2, g * Z);
      // braco da trava no alto
      k < nb && (e.osso([X(k) + 0.04, i + H, g * Z], [X(k) + 0.42, i + H - 0.42, g * Z], 0.022, c, 0.022), e.osso([X(k) + 0.42, i + H - 0.42, g * Z], [X(k) + 0.42, i + H + 0.04, g * 1.02], 0.016, '#8b9397', 0.016));
    }
    for (const y of [0.98, 1.86]) e.cx(h, 0.045, 0.045, c, p, i + y, g * Z);
    // diagonais nas pontas e grade baixa no meio
    (e.osso([X(0), i + 0.12, g * Z], [X(2), i + H - 0.1, g * Z], 0.035, c, 0.035), e.osso([X(nb), i + 0.12, g * Z], [X(nb - 1), i + H - 0.1, g * Z], 0.035, c, 0.035));
    for (let k = 2; k < nb - 1; k += 2) {
      for (const y of [0.22, 0.36, 0.5]) e.cx(h / nb - 0.1, 0.03, 0.03, c, (X(k) + X(k + 1)) / 2, i + y, g * 1.25);
      for (let q = 1; q < 6; q++) e.cx(0.025, 0.36, 0.025, c, X(k) + (q * h) / nb / 6, i + 0.33, g * 1.25);
    }
    for (let k = 0, w = Math.round(h / 0.9); k < w; k++) e.cx(0.22, 0.05, 0.012, k % 2 ? '#e9e6dc' : '#c21f2a', f + ((k + 0.5) * h) / w, i + 0.03, g * 1.297);
  }
  for (let k = 0; k <= nb; k++) e.cx(0.06, 0.06, Z * 2, c, X(k), i + H, 0);
  e.cx(h, 0.05, 0.05, c, p, i + H, 0);
  // painel da frente
  (e.cx(0.05, H - 0.62, 2.36, '#d9d7ce', m - 0.03, i + 0.6 + (H - 0.62) / 2, 0), e.cx(0.07, 0.5, 2.4, c, m - 0.03, i + 0.33, 0));
  for (const z of [-0.6, 0, 0.6]) e.cx(0.03, H - 0.62, 0.05, '#b5b3a9', m - 0.07, i + 0.6 + (H - 0.62) / 2, z);
  // traseira: portinhola baixa e tirantes
  for (const y of [0.16, 0.34, 0.52]) e.cx(0.035, 0.045, 2.36, c, f - 0.05, i + y, 0);
  for (const z of [-0.8, -0.4, 0, 0.4, 0.8]) e.cx(0.03, 0.42, 0.035, c, f - 0.05, i + 0.34, z);
  for (const g of L2) (e.osso([f, i + H, g * Z], [f, i + 1.7, g * 0.15], 0.016, '#8b9397', 0.016), e.cx(0.05, 0.13, 0.3, '#b5231c', f - 0.09, i - 0.06, g * 1.02));
  baixoTruck(t, e, n, a, i, p, o);
  // caixas de frango
  const map = tex(128, 64, (q, w, k) => {
    ((q.fillStyle = '#e6cf1d'), q.fillRect(0, 0, w, k));
    for (let y = 0; y < 3; y++)
      for (let x = 0; x < 10; x++) {
        ((q.fillStyle = '#55490f'), q.fillRect(5 + x * 12, 13 + y * 15, 9, 9));
        (x * 7 + y * 5) % 4 < 2 && ((q.fillStyle = '#efeadb'), q.fillRect(6 + x * 12, 16 + y * 15, 7, 6));
      }
    ((q.fillStyle = '#f4e04a'), q.fillRect(0, 0, w, 7), (q.fillStyle = '#a8950f'), q.fillRect(0, k - 4, w, 4));
    for (const x of [0, 63, 125]) ((q.fillStyle = '#c7b217'), q.fillRect(x, 0, 3, k));
  });
  const nx = Math.floor((h - 0.3) / 0.78),
    dx = (h - 0.3) / nx,
    ny = 8,
    N = nx * ny * 2,
    I = new THREE.InstancedMesh(new THREE.BoxGeometry(dx - 0.025, 0.285, 1.13), new THREE.MeshStandardMaterial({ map, roughness: 0.62 }), N),
    M = new THREE.Matrix4(),
    K = new THREE.Color();
  let q = 0;
  for (let x = 0; x < nx; x++)
    for (let y = 0; y < ny; y++)
      for (const g of L2) {
        const r = Math.sin(q * 12.9) * 0.5;
        (M.makeTranslation(m - 0.12 - dx * (x + 0.5), i + 0.225 + y * 0.3, g * 0.585 + r * 0.02), I.setMatrixAt(q, M), I.setColorAt(q, K.setScalar(0.93 + r * 0.14)), q++);
      }
  ((I.castShadow = I.receiveShadow = !0), (I.frustumCulled = !1), (I.count = 0), (I.visible = !1), t.add(I));
  return (t.userData.frg = v => {
    ((I.count = Math.round(N * Math.max(0, Math.min(1, v)))), (I.visible = I.count > 0));
  });
}
/* Bau climatizado de pintinhos: caixa isolada, aparelho em cima da cabine, tomadas de ar com
   venezianas, exaustores no teto e portas que abrem na carga, com as caixas empilhadas dentro */
function climatizado(t, e, n, a, i, tex, o = 3.9) {
  const L2 = [-1, 1],
    br = '#eef0ec',
    al = '#c3c9cb',
    pt = '#1f2426',
    H = 2.4,
    Z = 1.27,
    f = n + 0.1,
    m = a - 0.12,
    h = m - f,
    p = (f + m) / 2;
  // piso, teto, frente e laterais: por dentro e oco
  (e.cx(h, 0.12, Z * 2, al, p, i + 0.06, 0), e.cx(h, 0.08, Z * 2, br, p, i + H, 0), e.cx(0.08, H, Z * 2, br, m - 0.04, i + H / 2, 0));
  for (const g of L2) {
    e.cx(h, H, 0.07, br, p, i + H / 2, g * (Z - 0.035));
    // perfis de aluminio nas quinas e frisos rasos na chapa
    (e.cx(h + 0.02, 0.1, 0.03, al, p, i + 0.06, g * (Z + 0.006)), e.cx(h + 0.02, 0.09, 0.05, al, p, i + H, g * (Z - 0.005)));
    for (const x of [f + 0.03, m - 0.03]) e.cx(0.08, H, 0.05, al, x, i + H / 2, g * (Z - 0.008));
    // tomadas de ar com veneziana
    for (let k = 0; k < 4; k++) {
      const x = f + (h * (k + 0.5)) / 4;
      (e.cx(0.78, 0.4, 0.02, al, x, i + 2.03, g * (Z + 0.008)), e.cx(0.7, 0.32, 0.02, pt, x, i + 2.03, g * (Z + 0.013)));
      for (let q = 0; q < 5; q++) e.cx(0.7, 0.035, 0.03, al, x, i + 1.91 + q * 0.06, g * (Z + 0.024), g * 0.6);
    }
    // refletivos e lanternas de contorno
    for (let k = 0, w = Math.round(h / 0.9); k < w; k++) e.cx(0.24, 0.05, 0.01, k % 2 ? '#e9e6dc' : '#c21f2a', f + ((k + 0.5) * h) / w, i + 0.06, g * (Z + 0.024));
    for (const x of [f + 0.25, p, m - 0.25]) e.cx(0.09, 0.04, 0.02, '#e08a1c', x, i + H - 0.02, g * (Z + 0.026));
  }
  // porta de servico do lado do motorista
  {
    const x = m - 0.62;
    for (const [w, y, dx, dy] of [[0.66, 0.025, 0, 0.8], [0.66, 0.025, 0, -0.8], [0.025, 1.6, 0.33, 0], [0.025, 1.6, -0.33, 0]]) e.cx(w, y, 0.012, '#8d9598', x + dx, i + 0.94 + dy, -(Z + 0.005));
    e.cx(0.05, 0.2, 0.04, pt, x - 0.24, i + 0.95, -(Z + 0.02));
  }
  // aparelho de clima em cima da cabine
  (e.cx(0.5, 0.56, 1.7, '#e4e6e2', m + 0.25, i + H - 0.3, 0), e.cx(0.3, 0.1, 1.5, '#d2d5d2', m + 0.22, i + H + 0.02, 0), e.cx(0.02, 0.36, 1.5, pt, m + 0.505, i + H - 0.31, 0));
  for (let q = 0; q < 6; q++) e.cx(0.03, 0.022, 1.5, '#aab0b2', m + 0.515, i + H - 0.46 + q * 0.06, 0);
  // exaustores no teto
  for (const k of [0.2, 0.5, 0.8]) (e.cil(0.23, 0.26, 0.12, al, f + h * k, i + H + 0.1, 0), e.cil(0.3, 0.3, 0.035, '#9aa2a5', f + h * k, i + H + 0.2, 0));
  // moldura de tras e lanternas
  for (const g of L2) (e.cx(0.07, H, 0.1, al, f - 0.01, i + H / 2, g * (Z - 0.05)), e.cx(0.05, 0.13, 0.3, '#b5231c', f - 0.05, i - 0.08, g * 1.02));
  (e.cx(0.07, 0.1, Z * 2, al, f - 0.01, i + H - 0.03, 0), e.cx(0.07, 0.1, Z * 2, al, f - 0.01, i + 0.05, 0));
  baixoTruck(t, e, n, a, i, p, o);
  // letreiro dos lados
  const map = tex(1024, 256, (q, w, k) => {
    q.clearRect(0, 0, w, k);
    // pintinho
    ((q.fillStyle = '#f2b91d'), q.beginPath(), q.ellipse(118, 158, 74, 60, 0, 0, 7), q.fill(), q.beginPath(), q.arc(168, 88, 44, 0, 7), q.fill());
    ((q.fillStyle = '#d99a0c'), q.beginPath(), q.ellipse(98, 154, 40, 25, -0.25, 0, 7), q.fill());
    ((q.fillStyle = '#e06a1a'), q.beginPath(), q.moveTo(206, 80), q.lineTo(238, 94), q.lineTo(206, 104), q.fill());
    ((q.fillStyle = '#1b1d1f'), q.beginPath(), q.arc(182, 80, 7, 0, 7), q.fill());
    ((q.strokeStyle = '#e06a1a'), (q.lineWidth = 9), (q.lineCap = 'round'));
    for (const x of [100, 138]) (q.beginPath(), q.moveTo(x, 214), q.lineTo(x, 242), q.lineTo(x + 18, 242), q.stroke());
    ((q.textBaseline = 'middle'), (q.fillStyle = '#1d5a3c'), (q.font = "800 100px 'Barlow Condensed','Arial Narrow',Arial"), q.fillText('PINTINHOS DE 1 DIA', 270, 96, 740));
    ((q.fillStyle = '#b5231c'), (q.font = "700 58px 'Barlow Condensed','Arial Narrow',Arial"), q.fillText('CARGA VIVA \u00b7 AMBIENTE CLIMATIZADO', 272, 190, 740));
  });
  const mt = new THREE.MeshStandardMaterial({ map, roughness: 0.6, transparent: !0, alphaTest: 0.35, polygonOffset: !0, polygonOffsetFactor: -1 }),
    lw = Math.min(4, h - 1.5);
  for (const g of L2) {
    const q = new THREE.Mesh(new THREE.PlaneGeometry(lw, lw / 4), mt);
    (q.position.set(p - 0.25, i + 1.12, g * (Z + 0.006)), (q.rotation.y = g > 0 ? 0 : Math.PI), t.add(q));
  }
  // duas portas atras, com a dobradica na quina
  const PO = L2.map(g => {
    const d = criaMalha(),
      w = Z - 0.09,
      G = new THREE.Group();
    (d.cx(0.06, H - 0.16, w, br, 0, 0, (-g * w) / 2), d.cx(0.01, H - 0.3, w - 0.14, '#dfe3df', -0.033, 0, (-g * w) / 2));
    // varao da trava, macaneta e dobradicas
    (d.cil(0.017, 0.017, H - 0.2, '#8b9397', -0.06, 0, -g * (w - 0.2), 0, 0, 0, 1, undefined, 8), d.cx(0.035, 0.05, 0.3, '#6d7578', -0.075, -0.25, -g * (w - 0.33)));
    for (const y of [-0.85, 0, 0.85]) d.cx(0.05, 0.09, 0.16, '#8b9397', -0.04, y, -g * 0.08);
    // respiro redondo
    (d.cil(0.13, 0.13, 0.02, al, -0.035, 0.7, (-g * w) / 2, 0, 0, Math.PI / 2), d.cil(0.1, 0.1, 0.024, pt, -0.037, 0.7, (-g * w) / 2, 0, 0, Math.PI / 2));
    (G.add(d.fim({ roughness: 0.55 })), G.position.set(f - 0.02, i + H / 2, g * w), t.add(G));
    return [G, g];
  });
  // forro claro: sem ele o teto espelha o verde do chao
  const fo = new THREE.Mesh(new THREE.PlaneGeometry(h - 0.1, Z * 2 - 0.14).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#8f9694' }));
  (fo.position.set(p, i + H - 0.045, 0), (fo.visible = !1), t.add(fo));
  // caixas de pintinho: so aparecem com as portas abertas
  const cm = tex(128, 64, (q, w, k) => {
      ((q.fillStyle = '#3f8fc4'), q.fillRect(0, 0, w, k), (q.fillStyle = '#2f74a3'), q.fillRect(0, k - 8, w, 8), (q.fillStyle = '#7fbbe0'), q.fillRect(0, 0, w, 6));
      for (let x = 0; x < 9; x++) ((q.fillStyle = '#1c3f57'), q.fillRect(6 + x * 13.5, 17, 9, 26), (q.fillStyle = '#f4c93a'), q.beginPath(), q.arc(10.5 + x * 13.5, 36 - (x % 3) * 3, 5, 0, 7), q.fill());
    }),
    N = 5 * 11,
    I = new THREE.InstancedMesh(new THREE.BoxGeometry(0.62, 0.155, 0.45), new THREE.MeshStandardMaterial({ map: cm, roughness: 0.6 }), N),
    M = new THREE.Matrix4();
  for (let k = 0; k < N; k++) I.setMatrixAt(k, M.makeTranslation(f + 0.42, i + 0.22 + ((k / 5) | 0) * 0.172, ((k % 5) - 2) * 0.465));
  ((I.frustumCulled = !1), (I.visible = !1), (I.count = 0), t.add(I));
  return (t.userData.frg = v => {
    v = Math.max(0, Math.min(1, v));
    const ab = Math.min(1, Math.min(v, 1 - v) * 7);
    for (const [G, g] of PO) G.rotation.y = g * ab * 1.95;
    fo.visible = ab > 0;
    ((I.count = Math.round(N * v)), (I.visible = ab > 0 && I.count > 0));
  });
}
/* Silo graneleiro de racao: tremonha afunilada com nervuras, faixa reta em cima,
   coluna atras com curva e o tubo deitado sobre as tampas. Medidas tiradas de foto. */
function faixaBau(t, e, n, a, i, r, o = 3.9, mc = 'coperdia') {
  const L2 = [-1, 1],
    br = '#eceae2',
    cl = '#d6d3c8',
    cz = '#aab0b3',
    pt = '#1b1d1f',
    al = '#d3d7d9',
    f = n + 1.02,
    m = a - 0.1,
    h = m - f,
    p = (f + m) / 2,
    A = n + 0.52,
    y1 = 0.14,
    y2 = 1.3,
    y3 = 2.22,
    z1 = 0.36,
    z2 = 1.265,
    inc = Math.atan2(z2 - z1, y2 - y1),
    lad = Math.hypot(z2 - z1, y2 - y1),
    nerv = Math.max(6, Math.round(h / 0.62));
  {
    const g = new THREE.Shape();
    [[-z1, y1], [z1, y1], [z2, y2], [z2, y3], [0.62, y3 + 0.17], [-0.62, y3 + 0.17], [-z2, y3], [-z2, y2]].forEach((x, k) => (k ? g.lineTo(x[0], i + x[1]) : g.moveTo(x[0], i + x[1])));
    g.closePath();
    const q = new THREE.ExtrudeGeometry(g, { depth: h, bevelEnabled: !1 });
    (q.rotateY(k_Kn / 2), e.p(q, br, f, 0, 0));
  }
  // calha da rosca e bocas embaixo
  e.cx(h + 0.5, 0.2, 0.5, cl, p - 0.25, i + 0.1, 0);
  for (const g of L2) {
    // dobras da chapa e nervuras finas da tremonha
    (e.cx(h + 0.05, 0.07, 0.06, br, p, i + y2, g * (z2 + 0.012)), e.cx(h + 0.05, 0.08, 0.07, br, p, i + y3, g * (z2 + 0.005)));
    e.cx(h, 0.05, 0.08, cl, p, i + y1 + 0.03, g * (z1 + 0.03));
    for (let b = 0; b <= nerv; b++) e.cx(0.035, lad - 0.03, 0.1, b % nerv ? cl : br, f + 0.03 + ((h - 0.06) * b) / nerv, i + (y1 + y2) / 2 - 0.03, g * ((z1 + z2) / 2 + 0.035), g * inc);
    // travessas em diagonal
    const nd = Math.max(2, Math.round(h / 3.2));
    for (let b = 0; b < nd; b++) {
      const x = f + (h * (b + 0.5)) / nd;
      for (const u of L2) e.osso([x + u * 0.12, i + 0.08, g * 1.02], [x + u * 0.62, i + y2 - 0.2, g * 1.2], 0.016, cz, 0.016);
    }
    // corrimao baixo
    for (const y of [0.24, 0.4]) e.cx(h - 0.3, 0.025, 0.025, cz, p, i + y3 + y, g * 0.86);
    for (let b = 0, k = Math.round(h / 1.3); b <= k; b++) e.cx(0.025, 0.34, 0.025, cz, f + 0.15 + ((h - 0.3) * b) / k, i + y3 + 0.24, g * 0.86);
  }
  // tampas de carga
  for (let b = 0, k = Math.max(3, Math.round(h / 1.9)); b < k; b++) {
    const x = f + (h * (b + 0.5)) / k;
    (e.cx(1.0, 0.07, 0.82, cl, x, i + y3 + 0.2, 0), e.cx(0.12, 0.05, 0.06, pt, x, i + y3 + 0.24, 0.42));
  }
  // refletivo e sujeira na parede de tras
  for (const b of [-1.05, -0.62, -0.19, 0.24, 0.67, 1.08]) e.cx(0.02, 0.055, 0.2, '#c21f2a', f - 0.012, i + y2 + 0.05, b);
  // escada
  for (const g of [0.82, 1.16]) e.cx(0.035, 2.7, 0.035, cz, f - 0.13, i + 1.2, g);
  for (let g = 0; g < 9; g++) e.cx(0.03, 0.025, 0.34, cz, f - 0.13, i + 0.05 + g * 0.29, 0.99);
  // base da coluna: caixa da rosca, coroa de giro, volante preto e caixa de comando
  (e.cil(0.2, 0.32, 0.5, br, A, i + 0.42, 0, 0, 0, 0, 16),
    e.cx(0.62, 0.34, 0.62, cl, A, i + 0.1, 0),
    e.cil(0.3, 0.3, 0.07, '#5a6064', A, i + 0.7, 0, 0, 0, 0, 18),
    e.cil(0.195, 0.195, 1.75, br, A, i + 1.58, 0, 0, 0, 0, 18),
    e.cil(0.225, 0.225, 0.05, cz, A, i + 1.5, 0, 0, 0, 0, 18),
    e.cx(0.26, 0.78, 0.4, br, A - 0.3, i + 0.02, 0.36, 0, 0, -0.35),
    e.cx(0.26, 0.24, 0.36, br, A + 0.12, i + 0.88, -0.52),
    e.osso([A - 0.05, i + 0.7, 0.3], [A - 0.3, i + 0.7, 0.5], 0.025, pt, 0.025));
  e.p(new THREE.TorusGeometry(0.17, 0.025, 6, 16).rotateY(k_Kn / 2), pt, A - 0.3, i + 0.7, 0.5);
  for (const g of [-0.62, -0.52, -0.42]) e.osso([A + 0.05, i + 1, g], [A - 0.02, i + 1.14, g], 0.012, pt, 0.012);
  // mangueiras com barriga
  for (const g of [0, 0.07]) {
    const v = [[A + 0.3, i + 2.75, -0.18 - g], [A + 0.1, i + 2.1, -0.2 - g / 2], [A + 0.08, i + 1.3, -0.22 - g / 2], [A + 0.1, i + 1, -0.5 - g]];
    for (let k = 0; k < 3; k++) e.osso(v[k], v[k + 1], 0.014, pt, 0.014);
  }
  const x = new THREE.Group(),
    M = new THREE.Group(),
    c = { y: x, p: M },
    R = 0.4,
    hy = 0.72, // altura da dobradica acima do giro
    ct = a - A - R - 0.15,
    cai = Math.asin((i + 2.44 + hy - (i + y3 + 0.62)) / ct);
  {
    // parte que gira: ponta da coluna e a curva
    const g = criaMalha();
    (g.cil(0.195, 0.195, hy - R + 0.04, br, 0, (hy - R) / 2, 0, 0, 0, 0, 18), g.cil(0.235, 0.235, 0.09, '#8b9195', 0, 0.02, 0, 0, 0, 0, 18), g.cil(0.225, 0.225, 0.05, cz, 0, hy - R, 0, 0, 0, 0, 18));
    g.p(new THREE.TorusGeometry(R, 0.195, 12, 9, k_Kn / 2).rotateZ(k_Kn / 2), br, R, hy - R, 0);
    (g.cil(0.23, 0.23, 0.07, '#8b9195', R, hy, 0, 0, 0, k_Kn / 2, 18), g.cil(0.11, 0.11, 0.46, cz, R * 0.42, hy - 0.04, 0, k_Kn / 2, 0, 0, 12), g.osso([0.2, 0.1, 0.12], [1.5, hy - 0.3, 0.12], 0.035, cz, 0.035));
    (x.position.set(A, i + 2.44, 0), x.add(g.fim({ roughness: 0.55 })));
  }
  {
    // tubo deitado: desce um pouco ate a frente
    const g = criaMalha(),
      q = new THREE.Group();
    g.cil(0.17, 0.17, ct, br, ct / 2, 0, 0, 0, 0, k_Kn / 2, 18);
    for (const k of [0.04, 0.5, 0.97]) g.cil(0.2, 0.2, 0.05, k == 0.5 ? '#8b9195' : cl, ct * k, 0, 0, 0, 0, k_Kn / 2, 18);
    (g.cil(0.15, 0.19, 0.3, br, ct - 0.12, -0.2, 0, 0, 0, 0, 14), g.cil(0.16, 0.13, 0.05, pt, ct - 0.12, -0.36, 0, 0, 0, 0, 14));
    (g.osso([0.25, 0.22, 0.1], [ct * 0.55, 0.2, 0.1], 0.014, pt, 0.014), (q.rotation.z = -cai), q.add(g.fim({ roughness: 0.55 })), M.add(q));
    (M.position.set(R, hy, 0), x.add(M), t.add(x));
  }
  // berco onde o tubo descansa
  for (const k of [0.45, 0.86]) {
    const X = A + R + ct * k,
      Y = i + 2.44 + hy - Math.sin(cai) * ct * k - 0.2;
    for (const g of L2) e.osso([X, i + y3 + 0.15, g * 0.5], [X, Y + 0.12, g * 0.19], 0.02, cz, 0.02);
    e.cx(0.07, 0.04, 0.4, cz, X, Y, 0);
  }
  baixoTruck(t, e, n, a, i, p, o);
  // faixa reta: marca pintada, ferrugem escorrida e refletivo
  if (r) {
    const LG = 1024,
      AL = Math.max(64, Math.round((LG * 0.86) / h)),
      mt = [0, 1].map(
        k =>
          new THREE.MeshStandardMaterial({
            roughness: 0.6,
            polygonOffset: !0,
            polygonOffsetFactor: -1,
            map: r(LG, AL, (q, w, H) => {
              let se = 91 + k * 37;
              const S = () => ((se = (se * 16807) % 2147483647), se / 2147483647),
                pm = w / h;
              ((q.fillStyle = br), q.fillRect(0, 0, w, H), (q.fillStyle = '#c9c5b8'), q.fillRect(0, H * 0.4, w, Math.max(1, pm * 0.02)));
              for (let b = 0; b < 30 + h * 5; b++) {
                const u = S() * w,
                  z = (0.15 + S() * 0.6) * H,
                  y = S() < 0.7 ? 0 : H * 0.42,
                  G = q.createLinearGradient(0, y, 0, y + z);
                (G.addColorStop(0, `rgba(${S() < 0.5 ? '150,92,48' : '120,112,96'},${0.1 + S() * 0.28})`), G.addColorStop(1, 'rgba(140,100,70,0)'), (q.fillStyle = G), q.fillRect(u, y, 1 + S() * pm * 0.035, z));
              }
              const cx = w / 2,
                e2 = H * 0.8;
              if (mc == 'sadia') {
                cabeSadia(q, cx, H * 0.47, w * 0.8, e2);
              } else {
                cabeCop(q, cx, H * 0.47, w * 0.8, e2);
              }
              for (let u = 0, b = 0; u < w; u += pm * 0.3, b++) ((q.fillStyle = b % 2 ? '#e9e9e6' : '#c21f2a'), b % 4 < 2 && q.fillRect(u, H - pm * 0.065, pm * 0.3, pm * 0.055));
            }),
          }),
      );
    for (const g of L2) {
      const b = new THREE.Mesh(new THREE.PlaneGeometry(h, 0.86), mt[g > 0 ? 0 : 1]);
      (b.position.set(p, i + (y2 + y3) / 2, g * (z2 + 0.006)), (b.rotation.y = g > 0 ? 0 : k_Kn), t.add(b));
    }
  }
  // a mesma marca atras, na faixa de cima, pequena, entre a coluna e a escada
  if (r) {
    const b = new THREE.Mesh(
      new THREE.PlaneGeometry(0.5, 0.245),
      new THREE.MeshStandardMaterial({ roughness: 0.6, polygonOffset: !0, polygonOffsetFactor: -1, map: r(512, 251, (q, w, H) => ((q.fillStyle = br), q.fillRect(0, 0, w, H), (mc == 'sadia' ? cabeSadia : cabeCop)(q, w / 2, H / 2, w * 0.96, H * 0.96))) }),
    );
    (b.position.set(f - 0.008, i + y3 - 0.22, 0.53), (b.rotation.y = -k_Kn / 2), t.add(b));
  }
  return c;
}
let k_KS = {
  fnm180: [/^(bauC|gap|steel|ferro)$/, -5.9, 2.03, 1.1, 2.13, 1.2, 2.86],
  m1113b: [/^(bauB|gap|steel)$/, -5.8, 0.38, 1.08, 0.48, 1.14, 2.49],
  // so o chassi: a cabine diz onde a carroceria comeca
  p93t: [/(?!)/, -6.05, 0, 1.12],
};
function juntaMalhas(t, e) {
  t.updateMatrixWorld(!0);
  let n = new THREE.Box3();
  for (let a of t.children) {
    if (e[0].test(a.name)) {
      a.visible = !1;
      continue;
    }
    (n.setFromObject(a),
      !n.isEmpty() && ((n.max.x <= e[4] && n.min.y >= e[5] - 0.05) || (n.min.y > e[6] + 0.12 && n.max.x < e[4] + 3)) && (a.visible = !1));
  }
  {
    let a = new THREE.Matrix4().copy(t.matrixWorld).invert(),
      i = new THREE.Vector3(),
      r = new THREE.Matrix4();
    t.traverse(o => {
      if (!o.isMesh || o.isInstancedMesh || Array.isArray(o.material) || !o.geometry.attributes.position) return;
      for (let p = o; p && p !== t; p = p.parent) if (!p.visible) return;
      if (!o.visible) return;
      r.multiplyMatrices(a, o.matrixWorld);
      let s = o.geometry,
        c = s.attributes.position,
        l = s.index,
        d = l ? l.count : c.count,
        u = [],
        f = 0,
        m = p => (i.fromBufferAttribute(c, p).applyMatrix4(r), (i.x < e[4] && i.y > e[5]) || (i.y > e[6] + 0.14 && i.x < e[4] + 3));
      for (let p = 0; p < d; p += 3) {
        let A = l ? l.getX(p) : p,
          g = l ? l.getX(p + 1) : p + 1,
          b = l ? l.getX(p + 2) : p + 2;
        m(A) && m(g) && m(b) ? f++ : u.push(A, g, b);
      }
      if (!f) return;
      if (!u.length) {
        o.visible = !1;
        return;
      }
      let h = s.clone();
      (h.setIndex(u), (o.geometry = h));
    });
  }
}
function medeEixos(t) {
  let e = t.userData,
    n = [...new Set(e.wheels.map(c => +c.position.x.toFixed(2)))].sort((c, l) => l - c);
  if (n.length < 4) return;
  let a = n[1],
    i = new Set(e.wheels);
  for (let c of e.wheels) Math.abs(c.position.x - a) < 0.05 && (c.visible = !1);
  ((e.wheels = e.wheels.filter(c => c.visible)), t.updateMatrixWorld(!0));
  let r = new THREE.Matrix4().copy(t.matrixWorld).invert(),
    o = new THREE.Vector3(),
    s = new THREE.Matrix4();
  t.traverse(c => {
    if (!c.isMesh || c.isInstancedMesh || Array.isArray(c.material) || !c.geometry.attributes.position) return;
    for (let g = c; g && g !== t; g = g.parent) if (!g.visible || i.has(g)) return;
    s.multiplyMatrices(r, c.matrixWorld);
    let l = c.geometry,
      d = l.attributes.position,
      u = l.index,
      f = u ? u.count : d.count,
      m = [],
      h = 0,
      p = g => (o.fromBufferAttribute(d, g).applyMatrix4(s), o.y < 1 && o.x > a - 0.56 && o.x < a + 0.56);
    for (let g = 0; g < f; g += 3) {
      let b = u ? u.getX(g) : g,
        _ = u ? u.getX(g + 1) : g + 1,
        x = u ? u.getX(g + 2) : g + 2;
      p(b) && p(_) && p(x) ? h++ : m.push(b, _, x);
    }
    if (!h) return;
    if (!m.length) {
      c.visible = !1;
      return;
    }
    let A = l.clone();
    (A.setIndex(m), (c.geometry = A));
  });
}
// empresa para quem o jogador puxa racao: a marca vai nos lados e atras do graneleiro
const MARCA = { m: 'sadia' };
// celular: menos bicho na carroceria
const poucos = typeof matchMedia == 'function' && matchMedia('(pointer: coarse)').matches;
function k__1(t, e, n, gr = 1, mc = 'sadia') {
  let a = k_KS[t.userData.id],
    p9 = t.userData.id == 'p93t';
  p9 && ((a = [...a]), (a[2] = t.userData.XC - 0.22));
  if (!a || t.userData.lg || t.userData.frg || t.userData.cac) return t;
  gr == 1 && mc == 'sadia' && brasaoNovo(t);
  gr == 1 && vesteMarca(t, mc);
  (juntaMalhas(t, a), n || medeEixos(t));
  let i = criaMalha();
  {
    let o = a[2] - a[1],
      s = (a[1] + a[2]) / 2;
    for (let c of [-0.43, 0.43]) i.cx(o, 0.16, 0.1, '#2a2f33', s, a[3] - 0.05, c);
    for (let c = a[1] + 0.6; c < a[2]; c += 1.15) i.cx(0.1, 0.1, 1.1, '#2a2f33', c, a[3] - 0.1, 0);
  }
  gr == 0 ? k_YI(i, a[1], a[2], a[3]) : gr == 2 ? frangueira(t, i, a[1], a[2], a[3], e) : gr == 3 ? climatizado(t, i, a[1], a[2], a[3], e) : gr == 4 ? (porcadeiro(t, i, a[1], a[2], a[3], poucos), baixoTruck(t, i, a[1], a[2], a[3], (a[1] + a[2]) / 2, p9 ? 4.45 : 3.9)) : (t.userData.lg = faixaBau(t, i, a[1], a[2], a[3], e, p9 ? 4.45 : 3.9, mc));
  // bau frigorifico: marca da empresa dos lados e atras. Os antigos ficam com a marca velha da Sadia
  if (gr == 0) {
    const xm = (a[1] + a[2]) / 2, y = a[3] + 1.5, vh = mc == 'sadia' && /^(m1113b|fnm180)$/.test(t.userData.id);
    if (vh) for (const s of [1, -1]) quadro(t, 1.5, 1.66, [xm, y, s * 1.294], s > 0 ? 0 : k_Kn, 512, 568, brasao);
    else marcaFrio(t, e, mc, xm, y, 1.292, Math.min(3.6, a[2] - a[1] - 1.2), a[1] - 0.006, a[3]);
  }
  let r = i.fim({ roughness: 0.6 });
  return (t.add(r), t);
}
const mFrio = {};
// caminhao antigo puxando para a Coperdia: troca a marca da porta e do bau. Na Sadia fica a marca velha
function vesteMarca(t, mc) {
  if (mc != 'coperdia') return;
  t.traverse(q => {
    const bau = q.name == 'nome' && q.position.y > 2.2 && Math.abs(q.position.z) > 1.1;
    if (!q.isMesh || !(q.userData.bra || bau)) return;
    const k = bau ? 'cb' : 'cp', { width: w, height: h } = q.geometry.parameters;
    if (!mFrio[k + w]) {
      const c = document.createElement('canvas');
      ((c.width = 512), (c.height = Math.round((512 * h) / w)));
      const x = c.getContext('2d');
      bau || ((x.fillStyle = '#f1efe6'), x.fillRect(0, c.height * 0.22, 512, c.height * 0.56));
      cabeCop(x, 256, c.height / 2, 470, c.height * 0.9);
      const m = (mFrio[k + w] = q.material.clone());
      ((m.map = new THREE.CanvasTexture(c)), (m.map.colorSpace = THREE.SRGBColorSpace), (m.map.anisotropy = 4));
    }
    q.material = mFrio[k + w];
  });
}
// marca grande dos lados e pequena na porta de tras, com a barra da cor da empresa embaixo
function marcaFrio(t, e, mc, xm, y, z, w, xr, yb) {
  const sa = mc == 'sadia',
    m = (mFrio[mc] ||= new THREE.MeshStandardMaterial({ map: e(1024, 512, (q, W, H) => (q.clearRect(0, 0, W, H), (sa ? cabeSadia : cabeCop)(q, W / 2, H / 2, W * 0.96, H * 0.94))), transparent: !0, alphaTest: 0.4, roughness: 0.55, polygonOffset: !0, polygonOffsetFactor: -3 })),
    b = (mFrio[mc + 'b'] ||= new THREE.MeshStandardMaterial({ color: sa ? '#c8281f' : '#2c7a3d', roughness: 0.6, polygonOffset: !0, polygonOffsetFactor: -2 })),
    b2 = (mFrio[mc + 'c'] ||= new THREE.MeshStandardMaterial({ color: sa ? '#e9a11f' : '#edb324', roughness: 0.6, polygonOffset: !0, polygonOffsetFactor: -2 })),
    poe = (g, k, x, Y, Z, r) => { const q = new THREE.Mesh(g, k); (q.position.set(x, Y, Z), (q.rotation.y = r), t.add(q)); },
    L = 2 * Math.abs(xm - xr) - 0.3, G = new THREE.PlaneGeometry(w, w / 2), F = new THREE.PlaneGeometry(L, 0.2), F2 = new THREE.PlaneGeometry(L, 0.07);
  for (const s of [1, -1]) (poe(G, m, xm, y + 0.12, s * z, s > 0 ? 0 : k_Kn), poe(F, b, xm, yb + 0.42, s * z, s > 0 ? 0 : k_Kn), poe(F2, b2, xm, yb + 0.6, s * z, s > 0 ? 0 : k_Kn));
  poe(new THREE.PlaneGeometry(0.96, 0.48), m, xr - 0.03, y + 0.35, -0.64, -k_Kn / 2);
}
function criaCarreta(t, { tex: e, fr: n = 'rodo', liv: a = 0, mc = 'coperdia' }) {
  let i = new THREE.Group(),
    r = (i.userData = { tipo: t, est: {} }),
    o = criaMalha(),
    s = criaMalha(),
    c = [-1, 1],
    l = k_Hu[n] || k_Hu.rodo,
    d = (b, _) => '#' + new THREE.Color(b).multiplyScalar(_).getHexString(),
    u = t == 'fria' ? (a ? '#f3f2ee' : '#e9e4d0') : t == 'tanq' ? '#c9ced1' : l.c,
    f = d(u, 0.68),
    m = k_mi - k_pa,
    h = (k_mi + k_pa) / 2;
  for (let b of c) {
    o.cx(9.9, 0.3, 0.03, k_Hs, -8.2, 1.1, b * 0.46);
    for (let _ of [0.96, 1.245]) o.cx(9.9, 0.018, 0.13, k_Hs, -8.2, _, b * 0.46);
    (o.cx(4.2, 0.13, 0.03, k_Hs, -1.2, 1.185, b * 0.46),
      o.cx(0.5, 0.24, 0.03, k_Hs, -3.35, 1.12, b * 0.46, 0, 0, 0),
      o.cx(m, 0.11, 0.05, k_Hs, h, 1.31, b * 1.26));
  }
  for (let b = 0.6; b > k_pa; b -= 0.95) o.cx(0.06, 0.1, 2.5, k_Hs, b, 1.3, 0);
  (o.cx(1.7, 0.02, 1.2, '#4a4f53', 0, 1.245, 0), o.cil(0.043, 0.043, 0.09, k_Qr, 0, 1.2, 0), o.cil(0.062, 0.062, 0.02, k_Qr, 0, 1.155, 0));
  for (let b of [-0.2, 0.2]) o.cil(0.13, 0.13, 0.75, '#2f3b40', -6.7, 0.98, b, 0, 0, k_Kn / 2);
  (o.osso([0.55, 1.2, 0.12], [-6.4, 1.19, 0.12], 0.012, '#1b1d1e'),
    o.osso([0.55, 1.2, -0.12], [-6.4, 1.19, -0.12], 0.012, '#1b1d1e'),
    o.cx(0.8, 0.42, 0.55, '#4a5156', -6.2, 0.95, c[1] * 0.98));
  for (let b of c) {
    for (let _ of [...k_qo])
      o.p(
        new THREE.CylinderGeometry(0.62, 0.62, 0.62, 20, 1, !0, k_Kn * 0.8, k_Kn * 0.4),
        '#25292c',
        _,
        k_bl + 0.05,
        b * 0.98,
        k_Kn / 2,
        0,
        0,
      );
    (o.cx(0.03, 0.42, 0.62, k__v, k_qo[2] - 0.72, 0.52, b * 0.98), o.cx(0.02, 0.3, 0.02, k_Hs, k_pa + 0.22, 1.05, b * 0.62, 0, 0, 0));
  }
  o.cx(0.1, 0.12, 2.42, '#d8d4c4', k_pa + 0.12, 0.62, 0);
  for (let b = 0; b < 8; b++) o.cx(0.104, 0.122, 0.15, '#b5321f', k_pa + 0.12, 0.62, -1.05 + b * 0.3);
  for (let b of c) o.cx(0.07, 0.45, 0.09, k_Hs, k_pa + 0.18, 0.9, b * 0.5);
  o.cx(0.05, 0.17, 2.3, '#22272a', k_pa - 0, 1.1, 0);
  for (let b of c) for (let _ of [k_qo[0] + 0.68, k_qo[2] - 0.68]) o.cx(0.1, 0.2, 0.1, k_Hs, _, 0.9, b * 0.46);
  for (let b of c)
    for (let _ of [(k_qo[0] + k_qo[1]) / 2, (k_qo[1] + k_qo[2]) / 2])
      (o.cx(0.09, 0.16, 0.03, k_Hs, _, 0.93, b * 0.4), o.cx(0.09, 0.16, 0.03, k_Hs, _, 0.93, b * 0.52));
  r.xl = k_qo[2] - 0.75;
  let p = 1.36;
  if (t == 'fria' || t == 'side') {
    let _ = t == 'fria' ? u : '#d9dcdc';
    if (t == 'fria') {
      (o.cx(m, 2.72, 0.05, _, h, p + 2.72 / 2, 1.275), o.cx(m, 2.72, 0.05, _, h, p + 2.72 / 2, -1.275));
      for (let x = 0; x < 23; x++)
        for (let M of c) o.cx(0.018, 2.72 - 0.3, 0.008, '#d9dbd8', k_mi - 0.5 - x * 0.6, p + 2.72 / 2, M * 1.302);
    } else
      for (let x of c) {
        let M = new THREE.PlaneGeometry(m - 0.2, 2.27, 90, 1),
          y = M.attributes.position;
        for (let v = 0; v < y.count; v++) y.setZ(v, Math.sin(y.getX(v) * 4.4) * 0.014);
        (M.computeVertexNormals(), x < 0 && M.rotateY(k_Kn), s.p(M, u, h, p + 2.72 / 2 - 0.02, x * 1.285));
        for (let v = 0; v < 14; v++)
          (o.cx(0.055, 0.3, 0.012, '#23282b', k_mi - 0.6 - v * 1, p + 0.12, x * 1.302),
            o.cx(0.075, 0.07, 0.03, k_mr, k_mi - 0.6 - v * 1, p - 0.03, x * 1.305));
        o.cx(m, 0.24, 0.05, _, h, p + 2.72 - 0.12, x * 1.27);
      }
    (o.cx(m, 0.05, 2.58, '#e7e8e4', h, p + 2.72 - 0.02, 0),
      o.cx(0.06, 2.72, 2.58, _, k_mi - 0.03, p + 2.72 / 2, 0),
      o.cx(m, 0.1, 0.03, k_mr, h, p + 0.02, 1.3),
      o.cx(m, 0.1, 0.03, k_mr, h, p + 0.02, -1.3));
    for (let x of [k_mi, k_pa]) for (let M of c) o.cx(0.07, 2.72, 0.07, k_mr, x, p + 2.72 / 2, M * 1.27);
    (o.cx(0.05, 2.72 - 0.1, 2.5, _, k_pa + 0.03, p + 2.72 / 2, 0), o.cx(0.055, 2.72 - 0.14, 0.014, k__v, k_pa + 0, p + 2.72 / 2, 0));
    for (let x of [-0.95, -0.32, 0.32, 0.95])
      (o.cil(0.016, 0.016, 2.72 - 0.2, k_Qr, k_pa - 0.03, p + 2.72 / 2, x),
        o.cx(0.035, 0.05, 0.2, k_mr, k_pa - 0.035, p + 1, x + (x > 0 ? -0.07 : 0.07)));
    for (let x of c) for (let M = 0; M < 4; M++) o.cx(0.03, 0.07, 0.12, k_mr, k_pa - 0.01, p + 0.3 + M * 0.7, x * 1.2);
    if (t == 'fria') {
      (o.cx(0.52, 1.05, 1.75, '#e2e4e2', k_mi + 0.22, p + 2, 0), o.cx(0.02, 0.62, 1.45, '#2a3033', k_mi + 0.485, p + 2.08, 0));
      for (let x = 0; x < 9; x++) o.cx(0.025, 0.022, 1.45, '#59626a', k_mi + 0.49, p + 1.82 + x * 0.066, 0);
      (o.cx(0.022, 0.12, 0.5, '#1f5f8c', k_mi + 0.487, p + 1.62, 0), o.cx(0.12, 0.5, 0.35, '#2a3033', k_mi + 0.05, p + 0.95, 0.7));
    }
  } else if (t == 'gran') {
    o.cx(m, 0.06, 2.56, '#6b4a2c', h, p, 0);
    for (let M of c) {
      for (let y = 0; y < 3; y++) o.cx(m - 0.1, 0.37, 0.035, u, h, p + 0.26 + y * 0.42, M * 1.265);
      for (let y = 0; y < 15; y++) o.cx(0.07, 1.35 + 0.06, 0.05, f, k_mi - 0.05 - (y * (m - 0.1)) / 14, p + 1.35 / 2, M * 1.295);
      o.cx(m, 0.05, 0.07, f, h, p + 1.35, M * 1.27);
      for (let y = 0; y < 14; y++) o.cx(0.05, 0.06, 0.03, k_Qr, k_mi - 0.55 - y * 0.99, p + 0.05, M * 1.31);
    }
    for (let M of [k_mi - 0.02, k_pa + 0.03]) o.cx(0.05, 1.35 + 0.02, 2.5, u, M, p + 1.35 / 2, 0);
    for (let M = 0; M < 4; M++) o.cx(0.03, 0.05, 2.5, f, k_pa - 0, p + 0.1 + M * 0.42, 0);
    let _ = new THREE.CylinderGeometry(1.42, 1.42, m - 0.04, 24, 28, !0, -k_Kn * 0.355, k_Kn * 0.71),
      x = _.attributes.position;
    for (let M = 0; M < x.count; M++) {
      let y = x.getY(M);
      x.setX(M, x.getX(M) * (1 + Math.cos(y * 6.35) * 0.006));
    }
    (_.rotateZ(k_Kn / 2), _.rotateX(-k_Kn / 2), _.rotateX(k_Kn / 2), _.computeVertexNormals(), (r.lonaG = _));
  } else if (t == 'racao') r.lg = faixaBau(i, o, k_pa, k_mi, p, e, void 0, mc);
  else if (t == 'frango') frangueira(i, o, k_pa, k_mi, p, e);
  else if (t == 'porc') {
    let b = '#8e9498',
      _ = '#6f757a';
    (o.cx(m, 0.07, 2.56, _, h, p, 0),
      o.cx(m, 0.06, 2.5, _, h, p + 1.48, 0),
      o.cx(m, 0.07, 2.56, '#565c61', h, p + 2.98, 0),
      o.cx(0.06, 2.95, 2.52, b, k_mi - 0.03, p + 1.5, 0));
    for (let x of c) {
      for (let M = k_pa + 0.04; M <= k_mi; M += m / 9) o.cx(0.08, 2.98, 0.08, b, M, p + 1.5, x * 1.26);
      for (let M = 0; M < 8; M++) o.cx(m, 0.045, 0.035, b, h, p + 0.22 + M * 0.38, x * 1.27);
      for (let M = 0; M < 4; M++) o.cx(0.05, 3.3, 0.05, _, k_pa + 1.6 + (M * m) / 4.4, p + 1.5, x * 1.275, 0, 0, (M % 2 ? 1 : -1) * 0.55);
      o.cx(m, 0.1, 0.02, '#c8102e', h, p + 0.06, x * 1.285);
    }
    for (let x = 0; x < 7; x++) o.cx(0.04, 0.04, 2.5, b, k_pa + 0.03, p + 0.25 + x * 0.44, 0);
    for (let x of [-1.2, 0, 1.2]) o.cx(0.07, 2.95, 0.07, b, k_pa + 0.03, p + 1.5, x);
    for (let x = k_pa + m / 4; x < k_mi - 1; x += m / 4) o.cx(0.04, 1.3, 2.46, _, x, p + 0.72, 0);
    o.cx(0.3, 2.4, 0.5, '#b9bec3', k_pa + 0.2, p + 1.4, 1);
    r.frg = cargaPorco(i, k_pa + 0.45, k_mi - 0.15, [p + 0.04, p + 1.51], poucos);
  } else if (t == 'tanq') {
    let b = new THREE.CylinderGeometry(1, 1, m - 0.5, 40, 1);
    (b.rotateZ(k_Kn / 2), s.p(b, u, h, p + 1.02, 0, 0, 0, 0, [1, 1, 1.2]));
    for (let _ of [k_mi - 0.25, k_pa + 0.25]) s.p(new THREE.SphereGeometry(1, 32, 20), u, _, p + 1.02, 0, 0, 0, 0, [0.24, 1, 1.2]);
    for (let _ = 0; _ < 7; _++) {
      let x = new THREE.TorusGeometry(1, 0.022, 8, 40);
      (x.rotateY(k_Kn / 2), s.p(x, '#aeb4b7', k_mi - 1 - _ * 2, p + 1.02, 0, 0, 0, 0, [1, 1, 1.2]));
    }
    o.cx(m - 1.2, 0.03, 0.55, '#7d868a', h, p + 2.06, 0);
    for (let _ of c) {
      o.cx(m - 1.2, 0.03, 0.03, k_Qr, h, p + 2.62, _ * 0.42);
      for (let x = 0; x < 8; x++) o.cil(0.012, 0.012, 0.56, k_Qr, k_mi - 0.7 - x * 1.8, p + 2.34, _ * 0.42);
    }
    for (let _ of [-2.2, -6.2, -10.2])
      (o.cil(0.3, 0.32, 0.16, '#dfe3e5', _, p + 2.12, 0, 0, 0, 0, 26), o.cil(0.31, 0.31, 0.03, k_mr, _, p + 2.21, 0, 0, 0, 0, 26));
    for (let _ of c) o.cil(0.016, 0.016, 2.6, k_Qr, k_pa + 0.02, p + 1, _ * 0.2 + 0.7);
    for (let _ = 0; _ < 8; _++) o.cil(0.013, 0.013, 0.4, k_Qr, k_pa + 0.02, p - 0.2 + _ * 0.32, 0.7, k_Kn / 2);
    for (let _ of [-1, -4, -7, -12.4]) o.cx(0.12, 0.4, 1.9, k_Hs, _, p + 0.12, 0);
    (o.cil(0.07, 0.07, 0.5, k_mr, -6.9, 1, 0),
      o.cil(0.055, 0.055, 1.1, k_Qr, -6.9, 0.82, 0.62, k_Kn / 2),
      o.cil(0.085, 0.085, 0.05, '#b5321f', -6.9, 0.82, 1.18, k_Kn / 2));
  } else {
    let _ = new THREE.BoxGeometry(m - 0.4, 1.55, 2.5),
      x = _.attributes.position;
    for (let y = 0; y < x.count; y++) x.getY(y) < 0 && (x.setZ(y, x.getZ(y) * 0.8), x.getX(y) > 0 && x.setX(y, x.getX(y) - 0.55));
    (_.computeVertexNormals(), s.p(_, u, h - 0.15, p + 1.55 / 2 + 0.05, 0));
    for (let y of c) {
      for (let v = 0; v < 9; v++)
        o.p(new THREE.BoxGeometry(0.09, 1.55, 0.07), f, k_mi - 1.6 - v * 1.42, p + 1.55 / 2 + 0.05, y * 1.155, y * 0.165);
      o.cx(m - 0.3, 0.12, 0.1, f, h - 0.15, p + 1.55 + 0.06, y * 1.26);
    }
    o.cx(m - 1, 0.04, 2.2, '#4a3a22', h - 0.15, p + 1.55 + 0.03, 0);
    let M = new THREE.SphereGeometry(1, 24, 12);
    (o.p(M, '#8d8576', h - 0.2, p + 1.55 - 0.05, 0, 0, 0, 0, [m * 0.44, 0.42, 1]),
      o.cil(0.13, 0.13, 1.45, '#a7331f', 0.25, p + 0.72, 0),
      o.cil(0.1, 0.1, 0.25, k_Qr, 0.25, p + 1.55, 0),
      o.cx(0.06, 1.55 - 0.05, 2.3, f, k_pa + 0.05, p + 1.55 / 2 + 0.08, 0));
    for (let y of c) o.cil(0.05, 0.05, 0.12, k_mr, k_pa + 0.02, p + 1.55 + 0.05, y * 1.1, k_Kn / 2);
  }
  let A = o.fim({ roughness: 0.62, metalness: 0.15, side: THREE.DoubleSide }),
    g =
      t == 'side' || t == 'tanq' || t == 'basc'
        ? s.fim({ roughness: t == 'tanq' ? 0.22 : 0.6, metalness: t == 'tanq' ? 0.85 : 0.05, side: 2 })
        : null;
  if ((i.add(A), g && (i.add(g), (r.pint = g)), (r.base = A), t == 'gran')) {
    let b = new THREE.Mesh(r.lonaG, new THREE.MeshStandardMaterial({ color: '#2f5d8a', roughness: 0.85, side: 2 }));
    (b.position.set(h, p + 1.35 - 0.42, 0), b.scale.set(1, 0.62, 1), (b.castShadow = !0), i.add(b), (r.lona = b));
  }
  if (t == 'fria' && (mc == 'sadia' || mc == 'coperdia')) marcaFrio(i, e, mc, h, 1.36 + 1.45, 1.312, 5.6, k_pa - 0.008, 1.36);
  else if (t != 'racao' && t != 'frango') {
    let b = t == 'fria' || t == 'tanq' ? l.c : '#f6f1e2',
      _ = t == 'fria' && a,
      x = t == 'gran' ? 6.2 : t == 'basc' ? 5.6 : _ ? 8.6 : 6.4,
      M = t == 'gran' ? 0.78 : t == 'basc' ? 1.4 : _ ? 2.2 : 1.7,
      y = new THREE.MeshStandardMaterial({
        map: k_ZI(e, l, b, x, M),
        transparent: !0,
        roughness: 0.6,
        depthWrite: !1,
        polygonOffset: !0,
        polygonOffsetFactor: -2,
      });
    for (let v of c) {
      let T = new THREE.Mesh(new THREE.PlaneGeometry(x, M), y);
      (T.position.set(
        t == 'basc' ? h - 0.2 : h,
        1.36 + (t == 'tanq' ? 1.05 : t == 'gran' ? 0.44 : t == 'basc' ? 0.84 : 1.5),
        v * (t == 'tanq' ? 1.225 : t == 'gran' ? 1.326 : t == 'basc' ? 1.19 : 1.327),
      ),
        (T.rotation.order = 'YXZ'),
        v < 0 && (T.rotation.y = k_Kn),
        t == 'basc' && (T.rotation.x = 0.165),
        i.add(T));
    }
    if (t == 'fria') {
      let v = new THREE.MeshStandardMaterial({ color: l.c, roughness: 0.55 }),
        T = (S, E, R, j, C, N) => {
          let O = new THREE.Mesh(new THREE.PlaneGeometry(j, C), v);
          (O.position.set(S, E, R), (O.rotation.y = N), i.add(O));
        };
      for (let S of c)
        a
          ? (T(h, 1.36 + 0.42, S * 1.306, m - 0.2, 0.07, S < 0 ? k_Kn : 0), T(h, 1.36 + 0.3, S * 1.306, m - 0.2, 0.035, S < 0 ? k_Kn : 0))
          : T(h, 1.36 + 0.5, S * 1.306, m - 0.16, 0.78, S < 0 ? k_Kn : 0);
      a || T(k_pa - 0.062, 1.36 + 0.5, 0, 2.4, 0.78, -k_Kn / 2);
    }
  }
  k_qo.forEach((b, _) => {
    let x = criaMalha();
    x.cil(0.066, 0.066, 2.1, '#3d4347', 0, 0, 0, k_Kn / 2);
    for (let v of c) x.cil(0.052, 0.052, 0.35, k_mr, 0, 0, v * 1.05, k_Kn / 2);
    let M = x.fim({ metalness: 0.3, roughness: 0.6 }),
      y = new THREE.Group();
    (y.position.set(b, k_bl, 0), y.add(M), i.add(y));
    for (let v of c) {
      let T = new THREE.Group();
      T.position.set(b, k_bl, 0);
      let S = (j, C, N) => {
          let O = k_XS(j),
            ne = new THREE.Group();
          return (ne.add(O), v < 0 && (ne.rotation.y = k_Kn), (ne.position.z = v * C), T.add(ne), (ne.userData.z = v * C), ne);
        },
        E = {
          g: T,
          A: y,
          x: b,
          s: v,
          cubo: S('cubo', 0.99),
          tambor: S('tambor', 0.8),
          patim: S('patim', 0.8),
          lona: S('lona', 0.8),
          rint: S('roda', 0.83),
          rext: S('roda', 1.14),
        };
      ((E.rint.children[0].rotation.y = k_Kn),
        (E.cui = k_XS('cuica')),
        E.cui.position.set(0.33, 0.1, v * 0.4),
        (E.cui.scale.z = v),
        T.add(E.cui));
      let R = new THREE.Group();
      if (
        (R.position.set(0, 0.18, v * 0.46),
        (E.molaB = feixeMolas(0)),
        (E.molaQ = feixeMolas(1)),
        (E.molaQ.visible = !1),
        R.add(E.molaB, E.molaQ),
        T.add(R),
        (E.mola = R),
        _ < 2)
      ) {
        let j = criaMalha(),
          C = (k_qo[_] + k_qo[_ + 1]) / 2 - b;
        j.cx(0.44, 0.1, 0.07, '#6d3a2a', 0, 0, 0);
        for (let O of c) j.cx(0.09, 0.11, 0.09, '#6d3a2a', O * 0.18, -0.03, 0);
        j.cil(0.042, 0.042, 0.17, k_Qr, 0, 0, 0, k_Kn / 2);
        let N = j.fim({ roughness: 0.7 });
        (N.position.set(C, 0.4, v * 0.46), T.add(N), (E.bal = N));
      }
      {
        let j = criaMalha();
        (j.osso([0.02, 0.02, v * 0.33], [0.66, 0.3, v * 0.33], 0.022, '#5b6367'),
          j.cil(0.045, 0.045, 0.07, k_Hs, 0.66, 0.3, v * 0.33, k_Kn / 2));
        let C = j.fim();
        (T.add(C), (E.ten = C));
      }
      (i.add(T), (r.est[_ + (v < 0 ? 'e' : 'd')] = E));
    }
  });
  {
    let b = criaMalha();
    for (let M of c)
      (b.cx(0.13, 0.75, 0.13, '#4c5458', -2.35, 0.92, M * 0.62),
        b.cx(0.1, 0.42, 0.1, k_mr, -2.35, 0.42, M * 0.62),
        b.cx(0.3, 0.03, 0.26, '#4c5458', -2.35, 0.2, M * 0.62));
    (b.osso([-2.35, 1, -0.62], [-2.35, 1, 0.62], 0.018, k_mr),
      b.osso([-2.35, 1, 0.68], [-2.35, 1, 0.95], 0.013, k_Qr),
      b.osso([-2.35, 1, 0.95], [-2.35, 0.78, 0.95], 0.013, k_Qr),
      (r.pe = b.fim()),
      i.add(r.pe));
    let _ = criaMalha();
    for (let [M, y] of [
      [-0.16, '#b5321f'],
      [0.16, '#1f5f8c'],
    ]) {
      let v = [k_mi, 1.62, M];
      for (let T = 1; T <= 6; T++) {
        let S = T / 6,
          E = [k_mi + S * 0.62, 1.62 - Math.sin(S * k_Kn) * 0.42 - 0.12 * S, M * (1 + S * 0.4)];
        (_.osso(v, E, 0.014, y), (v = E));
      }
      _.cx(0.05, 0.07, 0.07, y, k_mi + 0.02, 1.62, M);
    }
    ((r.mang = _.fim()), i.add(r.mang), (r.luz = []));
    for (let M of c)
      for (let [y, v] of [
        [0, '#a30d0d'],
        [1, '#c9650a'],
        [2, '#a30d0d'],
      ]) {
        let T = new THREE.Mesh(
          new THREE.CylinderGeometry(0.052, 0.052, 0.03, 18).rotateZ(k_Kn / 2),
          new THREE.MeshStandardMaterial({
            color: v,
            roughness: 0.2,
            emissive: v == '#c9650a' ? '#ff8a1e' : '#ff2412',
            emissiveIntensity: 0.05,
          }),
        );
        (T.position.set(k_pa - 0.035, 1.1, M * (1.05 - y * 0.14)), i.add(T), r.luz.push(T));
      }
    let x = criaMalha();
    for (let M of c) for (let y = 0; y < 6; y++) x.cx(0.1, 0.035, 0.02, '#d9791a', k_mi - 0.6 - y * 2.5, 1.31, M * 1.292);
    i.add(x.fim({ roughness: 0.3 }));
  }
  {
    let b = new THREE.Mesh(
      new THREE.PlaneGeometry(0.4, 0.13),
      new THREE.MeshStandardMaterial({
        map:
          k_r6.placa ||
          (k_r6.placa = e(400, 130, (_, x, M) => {
            ((_.fillStyle = '#b5321f'),
              _.fillRect(0, 0, x, M),
              (_.strokeStyle = _.fillStyle = '#fff'),
              (_.lineWidth = 6),
              _.strokeRect(5, 5, x - 10, M - 10),
              (_.font = '700 22px Arial'),
              (_.textAlign = 'center'),
              _.fillText('RS - VACARIA', x / 2, 30),
              (_.font = '800 84px "Arial Narrow",Arial'),
              _.fillText('IDR-4715', x / 2, 112, 370));
          })),
      }),
    );
    ((b.rotation.y = -k_Kn / 2), b.position.set(k_pa - 0.03, 1.1, 0), i.add(b));
  }
  return (
    i.traverse(b => {
      b.isMesh && (b.castShadow = b === A || b === g || b.geometry === k_Vu.roda[0]);
    }),
    (r.poe = (b, _) => {
      let x = r.est[b];
      x && ((x.r = x.r ?? 0), (x.t = x.t ?? 0), (x.alvo = _));
    }),
    (r.canto = (b, { rodas: _ = 1, tambor: x = 1, lona: M = 1, mola: y = 1, sobe: v = 0 }) => {
      let T = r.est[b];
      ((T.dr = _ ? 0 : 1),
        (T.dt = x ? 0 : 1),
        (T.lona.visible = M > 0.02),
        T.lona.scale.set(M < 0.5 ? 0.975 : 1, M < 0.5 ? 0.975 : 1, 1),
        (T.molaB.visible = y >= 0.5),
        (T.molaQ.visible = y < 0.5));
    }),
    (r.passo = b => {
      let _ = Math.min(1, b * 5);
      for (let x in r.est) {
        let M = r.est[x];
        ((M.pr = (M.pr || 0) + ((M.dr || 0) - (M.pr || 0)) * _), (M.pt = (M.pt || 0) + ((M.dt || 0) - (M.pt || 0)) * _));
        let y = M.s;
        if (
          ((M.rext.position.z = M.rext.userData.z + y * M.pr * 1.5),
          (M.rint.position.z = M.rint.userData.z + y * Math.max(0, M.pr - 0.15) * 1.3),
          (M.rext.visible = M.pr < 0.9),
          (M.rint.visible = M.pr < 0.93),
          (M.tambor.position.z = M.tambor.userData.z + y * M.pt * 1.1),
          (M.cubo.position.z = M.cubo.userData.z + y * M.pt * 1.1),
          (M.tambor.visible = M.cubo.visible = M.pt < 0.9),
          M.gira)
        ) {
          for (let v of [M.rext, M.rint, M.tambor, M.cubo]) v.rotation.z += b * M.gira;
          ((M.gira *= Math.exp(-b * 0.8)), M.gira < 0.1 && (M.gira = 0));
        }
      }
    }),
    (r.vidro = (b, _) => {
      for (let x of ['rext', 'rint']) {
        let M = r.est[b][x].children[0];
        _ ? ((M.userData.mt = M.userData.mt || M.material), (M.material = k_QS)) : M.userData.mt && (M.material = M.userData.mt);
      }
    }),
    (r.fora = () => {
      i.traverse(b => {
        if (!b.isMesh) return;
        let _ = b.userData.mt || b.material;
        for (let x in k_Vu) if (k_Vu[x][0] == b.geometry) return;
        (b.geometry.dispose(), _ !== k_QS && _.dispose());
      });
    }),
    i
  );
}
let k_QS = new THREE.MeshStandardMaterial({ color: '#7fb6c4', transparent: !0, opacity: 0.13, roughness: 0.2, depthWrite: !1 });
function k_J2(t, e, n) {
  let a = buildCar(t, {
    paint: n || new THREE.MeshPhysicalMaterial({ color: e, roughness: 0.38, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.05 }),
  });
  // a marca do bau antigo fica; o resto dos letreiros sai
  for (let i of a.children) i.name == 'nome' && !(i.position.y > 2.2 && Math.abs(i.position.z) > 1.1) && (i.visible = !1);
  return a;
}
function criaGuincho(t, e = '#e3aa1c') {
  let n = k_KS[t.userData.id];
  if (!n || t.userData.lg || t.userData.cac) return t;
  (juntaMalhas(t, n), medeEixos(t));
  let a = criaMalha(),
    i = n[1] + 0.35,
    r = n[2] - 0.25,
    o = r - i,
    s = (i + r) / 2,
    c = n[3],
    l = '#b98a12';
  for (let d of [-0.43, 0.43]) a.cx(o, 0.16, 0.1, '#2a2f33', s, c - 0.05, d);
  for (let d = i + 0.5; d < r; d += 1.1) a.cx(0.1, 0.1, 1.1, '#2a2f33', d, c - 0.1, 0);
  a.cx(o, 0.09, 2.34, e, s, c + 0.1, 0);
  for (let d of [-1, 1]) {
    (a.cx(o, 1, 0.07, e, s, c + 0.62, d * 1.17),
      a.cx(o + 0.12, 0.1, 0.15, l, s, c + 1.14, d * 1.17),
      a.cx(o, 0.12, 0.12, l, s, c + 0.12, d * 1.2));
    for (let u = i + 0.45; u < r - 0.2; u += 0.92) a.cx(0.08, 0.92, 0.06, l, u, c + 0.62, d * 1.22);
  }
  {
    let d = n[6] + 0.16,
      u = d - c;
    (a.cx(0.09, u, 2.4, e, r, c + u / 2, 0), a.cx(1.3, 0.08, 2.4, e, r + 0.62, d, 0));
    for (let f of [-1, 1]) a.cx(1.25, 0.26, 0.07, l, r + 0.6, d - 0.13, f * 1.17);
  }
  a.cx(0.08, 1, 2.3, e, i - 0.02, c + 0.62, 0, 0, 0, 0.06);
  for (let d of [-1, 1])
    (a.cx(0.16, 0.16, 0.1, '#3d484b', i, c + 1.16, d * 1.12), a.cx(0.12, 0.3, 0.08, '#3d484b', i + 0.02, c + 0.2, d * 1.1));
  (a.cx(0.06, 0.1, 2.2, l, i - 0.06, c + 0.62, 0),
    a.cil(0.085, 0.085, 1.15, '#c9ccd0', r - 0.95, c - 0.12, 0, 0, 0, 0.95, 10),
    a.cil(0.12, 0.12, 0.5, '#3d484b', r - 1.3, c - 0.38, 0, 0, 0, 0.95, 10));
  for (let d of [-1, 1])
    (a.cx(0.05, 0.14, 0.3, '#b5271c', n[1] + 0.02, c - 0.2, d * 0.95), a.cx(0.04, 0.7, 0.62, '#17181a', n[1] + 0.05, c - 0.55, d * 0.86));
  return (t.add(a.fim({ roughness: 0.62, metalness: 0.15 })), (t.userData.cac = 1), t);
}
function k_XI(t, e, n, a) {
  let i = n - e,
    r = (e + n) / 2,
    o = '#8e9498',
    s = '#5b6166',
    c = 2.5;
  for (let l of [-0.43, 0.43]) t.cx(i, 0.16, 0.1, '#2a2f33', r, a - 0.05, l);
  (t.cx(i, 0.1, 2.5, s, r, a + 0.08, 0),
    t.cx(i - 0.1, 0.07, 2.44, '#737a7f', r, a + c * 0.5 + 0.08, 0),
    t.cx(i + 0.08, 0.07, 2.58, o, r, a + c + 0.14, 0));
  for (let l = 0; l <= 6; l++) for (let d of [-1, 1]) t.cx(0.09, c, 0.07, s, e + (l * i) / 6, a + c / 2 + 0.12, d * 1.24);
  for (let l = 0; l < 9; l++) {
    let d = a + 0.32 + (l * (c - 0.36)) / 8;
    for (let u of [-1, 1]) t.cx(i, 0.09, 0.04, o, r, d, u * 1.265);
  }
  t.cx(0.06, c, 2.5, o, n, a + c / 2 + 0.12, 0);
  for (let l = 0; l < 8; l++) t.cx(0.04, 0.09, 2.42, o, e, a + 0.3 + l * 0.3, 0);
  for (let l of [-1.2, 0, 1.2]) t.cx(0.07, c, 0.08, s, e, a + c / 2 + 0.12, l);
  (t.cx(0.1, 0.1, 2.3, '#3d484b', e - 0.04, a + 0.14, 0),
    t.cil(0.03, 0.03, i - 0.5, '#3f7fb5', r, a + c - 0.02, 0, 0, 0, k_Kn / 2, 8),
    t.cx(0.5, 0.5, 1.3, '#3f7fb5', n - 0.32, a + c + 0.42, 0));
}
function k_YI(t, e, n, a) {
  let i = n - e,
    r = (e + n) / 2,
    o = 2.6;
  for (let s of [-0.43, 0.43]) t.cx(i, 0.16, 0.1, '#2a2f33', r, a - 0.05, s);
  (t.cx(i, o, 2.56, '#f1f0ec', r, a + o / 2 + 0.08, 0),
    t.cx(i + 0.04, 0.14, 2.6, '#c9ccd0', r, a + 0.1, 0),
    t.cx(i + 0.04, 0.08, 2.6, '#c9ccd0', r, a + o + 0.1, 0));
  for (let s of [e, n]) for (let c of [-1, 1]) t.cx(0.1, o, 0.08, '#c9ccd0', s, a + o / 2 + 0.08, c * 1.27);
  t.cx(0.03, o - 0.3, 0.03, '#8b9397', e - 0.02, a + o / 2 + 0.08, 0);
  for (let s of [-1, 1]) {
    t.cil(0.02, 0.02, o - 0.5, '#8b9397', e - 0.04, a + o / 2 + 0.08, s * 0.3, 0, 0, 0, 6);
    for (let c of [0.5, 1.3, 2.1]) t.cx(0.05, 0.12, 0.1, '#3d484b', e - 0.03, a + c, s * 1.2);
  }
  (t.cx(0.55, 1, 1.8, '#dfe3e5', n + 0.3, a + o - 0.42, 0), t.cx(0.04, 0.6, 1.5, '#3d484b', n + 0.59, a + o - 0.4, 0));
}
function k_eA(t, e, n, a, mc) {
  t = t || '#ecebe4';
  let i = buildCar('p93t', {
      paint: a || new THREE.MeshPhysicalMaterial({ color: t, roughness: 0.34, metalness: 0.02, clearcoat: 1, clearcoatRoughness: 0.06 }),
    }),
    r = i.userData,
    o = -6.05,
    s = r.XC - 0.22,
    c = 1.12,
    l = new THREE.Color(t),
    d = l.r * 0.3 + l.g * 0.6 + l.b * 0.1 < 0.35,
    u = criaMalha();
  for (let f of i.children)
    /^fx/.test(f.name) &&
      ((f.material = f.material.clone()), f.material.color.set(f.name == 'fx1' ? (d ? '#e9e6dc' : '#1f7f73') : d ? '#e0b13a' : '#c02a68'));
  return (
    e == 'porc' ? (k_XI(u, o, s, c), (r.frg = cargaPorco(i, o + 0.15, s - 0.1, [c + 0.13, c + 1.37], 1)), r.frg(1)) : e == 'frango' ? (frangueira(i, u, o, s, c, n, 4.45), r.frg(1)) : e == 'fria' ? k_YI(u, o, s, c) : (r.lg = faixaBau(i, u, o, s, c, n, 4.45)),
    i.add(u.fim({ roughness: 0.55, metalness: 0.15 })),
    e == 'fria' && marcaFrio(i, n, mc || 'sadia', (o + s) / 2, c + 1.5, 1.292, 4, o - 0.006, c),
    (r.length = 9.5),
    (r.corpo = e),
    i
  );
}
let k_on = Math.PI;
let k_Sn = Math.random;
let k_ci = t => t[(k_Sn() * t.length) | 0];
let k_fs = (t, e, n) => (t < e ? e : t > n ? n : t);
let k_QI = THREE.Vector3;
let k_l6 = () => ({
  ar: { patio: 1 },
  fila: [],
  vg: Array(10).fill(null),
  n: 0,
  mec: [
    { id: 1, n: 'Tonh\xE3o', niv: 2, pc: 0.34 },
    { id: 2, n: 'Taturana', niv: 1, pc: 0.28 },
    { id: 3, n: 'Z\xE9 Graxa', niv: 3, pc: 0.4 },
  ],
  cand: [],
  pt: [1, 1, 1, 1],
  cham: null,
  mu: 4,
});
let k_gi = [-17.9, -47.9].flatMap(t => [-3.8, -11.7, -19.9, -27.9, -35.9].map(e => ({ x: t, z: e })));
let k_M1 = 10;
let k_yv = k_gi.map(t => ({ x0: t.x - 15.65, x1: t.x + 2.2, z: t.z }));
let k_KI = [-11.7, -19.9, -27.9, -35.9];
let k_gr = { x: 9.8, z: -28.5, psi: -Math.PI / 2 };
let k_vl = { jacare: -1.72, s113: -1.95, fnm210: -1.72, m1113: -1.72 };
let k_E1 = [-6.4, -1.2];
let k_Kr = [-64.3, -9.4, -41.2, 11.7];

export { MARCA, vesteMarca, k_l6, k__1, k_ci, k_Sn, k_eA, k_J2, k_gi, k_M1, k_yv, k_on, k_KI, criaCarreta, k_x1, k_vl, k_gr, k_QI, k_fs, k_E1, k_Kr, criaGuincho };

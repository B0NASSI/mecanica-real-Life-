import * as THREE from 'three';
import { k_Q2, k_NI, k_LI, k_Yr } from './capo.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

function criaMalha() {
  let t = [],
    e = {
      p(n, a, i = 0, r = 0, o = 0, s = 0, c = 0, l = 0, d = 1) {
        n = n.index ? n.toNonIndexed() : n;
        for (let h of Object.keys(n.attributes)) h != 'position' && h != 'normal' && n.deleteAttribute(h);
        let u = new THREE.Color(a),
          f = n.attributes.position.count,
          m = new Float32Array(f * 3);
        for (let h = 0; h < f; h++) m.set([u.r, u.g, u.b], h * 3);
        return (
          n.setAttribute('color', new THREE.BufferAttribute(m, 3)),
          n.applyMatrix4(
            new THREE.Matrix4().compose(k_Q2(i, r, o), k_NI.setFromEuler(k_LI.set(s, c, l)), Array.isArray(d) ? k_Q2(...d) : k_Q2(d, d, d)),
          ),
          t.push(n),
          e
        );
      },
      cx(n, a, i, r, o, s, c, l, d, u) {
        return e.p(new THREE.BoxGeometry(n, a, i), r, o, s, c, l, d, u);
      },
      cil(n, a, i, r, o, s, c, l, d, u, f = 18) {
        return e.p(new THREE.CylinderGeometry(n, a, i, f), r, o, s, c, l, d, u);
      },
      bola(n, a, i, r, o, s = 1) {
        return e.p(new THREE.SphereGeometry(n, n > 0.5 ? 16 : 11, n > 0.5 ? 10 : 8), a, i, r, o, 0, 0, 0, s);
      },
      osso(n, a, i, r, o = i) {
        let s = k_Q2(a[0] - n[0], a[1] - n[1], a[2] - n[2]),
          c = s.length(),
          l = new THREE.CylinderGeometry(o, i, c, 8, 1, !0);
        return (
          l.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(k_Q2(0, 1, 0), s.normalize())),
          e.p(l, r, (n[0] + a[0]) / 2, (n[1] + a[1]) / 2, (n[2] + a[2]) / 2),
          e.p(new THREE.SphereGeometry(i, 8, 5), r, ...n),
          e.p(new THREE.SphereGeometry(o, 8, 5), r, ...a)
        );
      },
      get vazio() {
        return !t.length;
      },
      fim(n = {}) {
        let a = mergeGeometries(t);
        a.computeBoundingSphere();
        let i = new THREE.Mesh(a, new THREE.MeshStandardMaterial({ vertexColors: !0, roughness: 0.82, ...n }));
        return ((i.castShadow = i.receiveShadow = !0), i);
      },
    };
  return e;
}
let k_UI = ['#e8b48e', '#c98d63', '#9a6238', '#f0c6a4', '#6f4427'];
let k_OI = ['#2a1c14', '#4a2f1c', '#1a1715', '#7a5230'];
let k_DI = ['#5b7280', '#8a4a2c', '#2c6a83', '#3f7a5c', '#a0852f', '#7d3b4b', '#d9cfb6'];
let k_BI = ['#2b3440', '#4a4238', '#33475a', '#5a5046'];
let k_VI = /^(Dona|Professora|Neide|Sandra)/;
let k_HI = /^(Seu|Dona)/;
let GENTE = {
  Marcão: { largo: 1.22, bigode: 1 },
  'Padre Lino': { camisa: '#17191b', calca: '#17191b', gola: 1, cabelo: '#b9b6b0' },
  'Doutor Renato': { camisa: '#e9e6dc', gravata: '#7d2a2a', calca: '#33475a' },
  'Beto do t\xE1xi': { bone: '#c9a227', camisa: '#d9cfb6' },
  'Tonho da feira': { palha: 1, camisa: '#b5452c' },
  'Professora Ivone': { oculos: 1, camisa: '#7d3b4b' },
  'Seu Osvaldo': { palha: 1, bigode: 1 },
  Claudinho: { bone: '#23606a', camisa: '#c23a1e' },
  'Seu Agenor': { oculos: 1, bigode: 1 },
  Juarez: { bigode: 1 },
};
function k_gl(t, e, n) {
  let a = 0;
  for (let c of t) a = (a * 31 + c.charCodeAt(0)) >>> 0;
  let i = k_VI.test(t),
    r = k_HI.test(t),
    o = GENTE[t] || {},
    s = {
      pele: k_UI[a % 5],
      cabelo: r ? ['#d8d5ce', '#8e8a84'][(a >> 3) & 1] : k_OI[(a >> 4) & 3],
      camisa: k_DI[(a >> 6) % 7],
      calca: k_BI[(a >> 9) & 3],
      f: i,
      v: r,
      ...o,
      ...n,
    };
  return criaPessoa(s, e);
}
function criaPessoa(t, e) {
  let n = criaMalha(),
    a = (t.largo || 1) * (t.f ? 0.92 : 1),
    i = e ? 0.5 : 0.93,
    r = [-1, 1],
    o = t.macacao || t.camisa,
    s = t.macacao || t.calca;
  for (let p of r) {
    let A = p * 0.095 * a;
    e
      ? (n.osso([0, i, A], [0.42, i + 0.01, A * 1.15], 0.082, s, 0.066),
        n.osso([0.42, i + 0.01, A * 1.15], [0.4, 0.1, A * 1.15], 0.062, s, 0.05),
        n.cx(0.27, 0.09, 0.1, '#231c17', 0.46, 0.05, A * 1.15))
      : (n.osso([0, i - 0.02, A], [0.015, 0.48, A * 1.05], 0.088, s, 0.066),
        n.osso([0.015, 0.48, A * 1.05], [-0.01, 0.1, A * 1.08], 0.064, s, 0.052),
        n.cx(0.27, 0.09, 0.1, '#231c17', 0.05, 0.045, A * 1.08));
  }
  t.f && !t.macacao && !e && n.p(new THREE.CylinderGeometry(0.155 * a, 0.24 * a, 0.52, 20), s, 0, i - 0.2, 0);
  let c = [
    [0, -0.06],
    [0.15, -0.05],
    [0.158, 0.05],
    [t.f ? 0.128 : 0.152, 0.17],
    [0.165, 0.32],
    [0.178, 0.42],
    [0.15, 0.5],
    [0.06, 0.545],
    [0, 0.55],
  ].map(p => new THREE.Vector2(p[0] * a, p[1]));
  (n.p(new THREE.LatheGeometry(c, 22), o, 0, i, 0, 0, 0, 0, [0.76, 1, 1.12]),
    !t.macacao &&
      !t.gola &&
      n.p(new THREE.CylinderGeometry(0.166 * a, 0.166 * a, 0.04, 20), '#2b211a', 0, i + 0, 0, 0, 0, 0, [0.77, 1, 1.13]));
  let l = i + 0.445;
  for (let p of r) {
    let A = p * 0.205 * a,
      g = e ? [0.24, i + 0.11, p * 0.12] : t.mao == 'cintura' ? [0.06, i + 0.06, p * 0.21] : [0.09, i - 0.1, p * 0.27 * a],
      b = e ? [0.02, i + 0.17, p * 0.26 * a] : t.mao == 'cintura' ? [-0.09, i + 0.2, p * 0.4] : [-0.02, i + 0.17, p * 0.265 * a];
    (n.osso([0, l, A], b, 0.058, o, 0.046),
      n.osso(b, g, 0.042, t.macacao || t.gravata || t.gola ? o : t.pele, 0.034),
      n.bola(0.046, t.pele, g[0] + 0.02, g[1] - 0.02, g[2], [1.15, 1, 0.75]));
  }
  (t.gravata && n.cx(0.012, 0.3, 0.05, t.gravata, 0.138 * a, i + 0.33, 0, 0, 0, 0.1),
    t.gola && n.cx(0.03, 0.03, 0.05, '#f4f1e8', 0.07, i + 0.545, 0),
    t.macacao && n.cx(0.012, 0.1, 0.11, '#efe6d0', 0.133 * a, i + 0.36, 0.07 * a),
    n.cil(0.05, 0.058, 0.12, t.pele, 0, i + 0.58, 0));
  let d = criaMalha(),
    u = new THREE.Group();
  (u.position.set(0, i + 0.62, 0),
    d.p(new THREE.SphereGeometry(0.105, 26, 20), t.pele, 0.008, 0.1, 0, 0, 0, 0, [0.98, 1.22, 0.86]),
    d.bola(0.062, t.pele, 0.035, 0.025, 0, [1, 0.8, 1]));
  for (let p of r)
    (d.bola(0.0155, '#f7f4ec', 0.098, 0.112, p * 0.036, [0.6, 0.72, 1]),
      d.bola(0.0085, '#1c1512', 0.1065, 0.111, p * 0.036, [0.6, 1, 1]),
      d.cx(0.012, 0.008, 0.036, t.v && !t.bone ? '#8b8781' : t.cabelo, 0.103, 0.139, p * 0.037, p * 0.14),
      d.bola(0.022, t.pele, -0.002, 0.1, p * 0.092, [0.6, 1.1, 0.45]),
      t.oculos && d.p(new THREE.TorusGeometry(0.024, 0.0028, 6, 20), '#2a2320', 0.115, 0.112, p * 0.036, 0, k_Yr / 2, 0));
  (d.p(new THREE.ConeGeometry(0.016, 0.045, 10), t.pele, 0.112, 0.093, 0, 0, 0, -0.22),
    d.cx(0.008, 0.0065, 0.045, '#8d4238', 0.1, 0.043, 0),
    t.bigode && d.p(new THREE.CapsuleGeometry(0.01, 0.05, 4, 8), t.cabelo, 0.108, 0.061, 0, k_Yr / 2, 0, 0),
    t.f
      ? (d.p(new THREE.SphereGeometry(0.119, 24, 16, 0, 2 * k_Yr, 0, k_Yr * 0.56), t.cabelo, -0.012, 0.105, 0, 0, 0, 0.3, [1, 1.2, 0.95]),
        d.bola(0.092, t.cabelo, -0.062, 0.045, 0, [0.75, 1.25, 1.12]),
        t.v && d.bola(0.05, t.cabelo, -0.1, 0.17, 0))
      : t.careca ||
        d.p(new THREE.SphereGeometry(0.112, 24, 16, 0, 2 * k_Yr, 0, k_Yr * 0.5), t.cabelo, -0.012, 0.115, 0, 0, 0, 0.36, [1, 1.17, 0.92]),
    t.bone &&
      (d.p(new THREE.SphereGeometry(0.119, 22, 14, 0, 2 * k_Yr, 0, k_Yr * 0.5), t.bone, -0.002, 0.142, 0, 0, 0, 0.05, [1, 0.95, 0.93]),
      d.p(new THREE.CylinderGeometry(0.075, 0.075, 0.01, 20), t.bone, 0.112, 0.146, 0, 0, 0, -0.1, [1, 1, 1.05])),
    t.palha &&
      (d.cil(0.205, 0.205, 0.01, '#d8b974', 0, 0.165, 0, 0, 0, 0, 30),
      d.cil(0.09, 0.112, 0.095, '#d8b974', 0, 0.21, 0),
      d.cil(0.1125, 0.1135, 0.022, '#7d2a2a', 0, 0.178, 0)));
  let f = new THREE.Group(),
    m = n.fim(),
    h = d.fim({ roughness: 0.7 });
  return (u.add(h), f.add(m, u), (f.userData = { cab: u, t: Math.random() * 9, corpo: m, pe: !e }), f);
}
function mexePessoa(t, e, n, a) {
  let i = t.userData;
  ((i.t += e), (i.corpo.scale.y = 1 + Math.sin(i.t * 1.6) * 0.0035));
  let r = n - t.position.x,
    o = a - t.position.z,
    s = Math.hypot(r, o);
  if (i.pe) {
    i.y0 == null && (i.y0 = t.rotation.y);
    let l = (s < 2.5 ? Math.atan2(-o, r) : i.y0) - t.rotation.y;
    for (; l > k_Yr;) l -= 2 * k_Yr;
    for (; l < -k_Yr;) l += 2 * k_Yr;
    Math.abs(l) > 0.25 && (t.rotation.y += l * Math.min(1, e * 3.2));
  }
  let c = s < 5 ? Math.atan2(-o, r) - t.rotation.y : Math.sin(i.t * 0.35) * 0.35;
  for (; c > k_Yr;) c -= 2 * k_Yr;
  for (; c < -k_Yr;) c += 2 * k_Yr;
  ((c = Math.max(-1.05, Math.min(1.05, Math.abs(c) > 2.2 ? 0 : c))),
    (i.cab.rotation.y += (c - i.cab.rotation.y) * Math.min(1, e * 4)),
    (i.cab.rotation.z = Math.sin(i.t * 0.9) * 0.02));
}
let k_Ar = Math.random;

export { criaMalha, k_Ar, k_gl, criaPessoa, mexePessoa };

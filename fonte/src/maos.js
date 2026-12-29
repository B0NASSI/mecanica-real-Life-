import * as THREE from 'three';
import { k_j1, k_Hv, k_Ri, k_UE, k_ys, k_uA, k_hA, criaVolante, criaPainelCarro } from './cabine.js';
import { criaMalha } from './gente.js';

function k_Cr(t, e, n, a) {
  t.p(new THREE.SphereGeometry(0.05, 20, 14), k_j1, 0, e, n, 0, 0, 0, [0.95, 0.72, 1.15]);
  for (let i = 0; i < 4; i++) {
    let r = -0.034 + i * 0.0225;
    a
      ? t.osso([r, e, n - 0.045], [r * 1.25, e + 0.006, n - 0.125 + Math.abs(i - 1.5) * 0.008], 0.0118, k_j1, 0.0098)
      : (t.osso([r, e + 0.022, n - 0.042], [r, e - 0.004, n - 0.066], 0.0125, k_j1, 0.012),
        t.osso([r, e - 0.004, n - 0.066], [r, e - 0.034, n - 0.04], 0.012, k_j1, 0.0108));
  }
  (a
    ? t.osso([-0.045, e - 0.004, n - 0.005], [-0.078, e + 0.004, n - 0.06], 0.014, k_j1, 0.011)
    : t.osso([-0.045, e - 0.005, n - 0.015], [-0.03, e - 0.034, n - 0.052], 0.0145, k_j1, 0.0115),
    t.cil(0.041, 0.045, 0.045, k_Hv, 0, e - 0.002, n + 0.066, k_Ri / 2, 0, 0),
    t.osso([0, e - 0.004, n + 0.085], [0, e - 0.01, n + 0.55], 0.046, k_UE, 0.064));
}
let FERRAMENTAS = {
  vazia(t) {
    k_Cr(t, 0, 0.12, 1);
  },
  martelo(t) {
    (t.cx(0.02, 0.02, 0.27, '#8a5a2b', 0, 0, 0.14),
      t.cx(0.09, 0.036, 0.036, k_ys, 0, 0, 0.005),
      t.cx(0.02, 0.04, 0.04, '#5f666a', -0.05, 0, 0.005),
      k_Cr(t, -0.004, 0.21));
  },
  spray(t) {
    (t.cil(0.03, 0.034, 0.13, '#e9eef0', 0, -0.035, 0.07),
      t.cx(0.032, 0.034, 0.06, '#c8102e', 0, 0.048, 0.055),
      t.cx(0.012, 0.012, 0.05, '#c8102e', 0, 0.058, 0.01),
      t.cx(0.01, 0.03, 0.012, '#23282b', 0, 0.03, 0.035),
      k_Cr(t, -0.004, 0.1));
  },
  lanterna(t) {
    (t.cil(0.02, 0.02, 0.15, '#23282b', 0, 0, 0.1, k_Ri / 2),
      t.cil(0.03, 0.022, 0.04, '#b9bec3', 0, 0, 0.012, k_Ri / 2),
      t.cil(0.026, 0.026, 0.004, '#fff6c8', 0, 0, -0.01, k_Ri / 2),
      k_Cr(t, -0.004, 0.13));
  },
  calibre(t) {
    (t.cx(0.006, 0.03, 0.21, '#c9ced1', 0, 0, 0.1),
      t.cx(0.006, 0.075, 0.012, '#c9ced1', 0, -0.022, 0.004),
      t.cx(0.006, 0.06, 0.012, '#c9ced1', 0, -0.016, 0.05),
      t.cx(0.012, 0.04, 0.03, '#8e9599', 0, 0, 0.07),
      k_Cr(t, -0.004, 0.17));
  },
  solda(t) {
    (t.cil(0.013, 0.013, 0.16, '#23282b', 0, 0, 0.13, k_Ri / 2),
      t.cx(0.03, 0.02, 0.03, '#8e9599', 0, 0, 0.045),
      t.cil(0.004, 0.004, 0.12, '#c9ced1', 0, 0, -0.02, k_Ri / 2),
      t.cx(0.018, 0.018, 0.018, '#ffb347', 0, 0, -0.085),
      k_Cr(t, -0.004, 0.16));
  },
  graxa(t) {
    (t.cil(0.024, 0.024, 0.17, '#c8102e', 0, 0, 0.13, k_Ri / 2),
      t.cil(0.005, 0.005, 0.11, k_ys, 0, 0.022, -0.005, k_Ri / 2),
      t.cx(0.012, 0.08, 0.012, k_ys, 0, 0.05, 0.11),
      t.cx(0.012, 0.012, 0.07, k_ys, 0, 0.09, 0.14),
      k_Cr(t, -0.004, 0.18));
  },
  chave(t) {
    (t.cx(0.016, 0.007, 0.19, k_ys, 0, 0, 0.105),
      t.p(new THREE.TorusGeometry(0.015, 0.006, 8, 18), k_ys, 0, 0, 0, k_Ri / 2, 0, 0),
      t.p(new THREE.TorusGeometry(0.017, 0.0065, 8, 16, k_Ri * 1.45), k_ys, 0, 0, 0.205, k_Ri / 2, 0, k_Ri * 0.78),
      k_Cr(t, -0.004, 0.165));
  },
  catraca(t) {
    (t.cil(0.0125, 0.0125, 0.055, k_ys, 0, -0.012, 0),
      t.cil(0.022, 0.022, 0.018, '#8e9599', 0, 0.024, 0),
      t.cx(0.013, 0.013, 0.15, k_ys, 0, 0.024, 0.085),
      t.cil(0.0135, 0.0135, 0.13, k_uA, 0, 0.024, 0.205, k_Ri / 2),
      t.cx(0.017, 0.017, 0.02, k_Hv, 0, 0.024, 0.145),
      k_Cr(t, 0.024, 0.215));
  },
  pistola(t) {
    (t.cil(0.011, 0.015, 0.05, '#c9ccd0', 0, 0, 0.02, k_Ri / 2),
      t.cx(0.026, 0.042, 0.1, k_ys, 0, 0.004, 0.085),
      t.cx(0.022, 0.1, 0.03, k_uA, 0, -0.045, 0.125, -0.2),
      t.cil(0.042, 0.028, 0.085, '#d9cfb6', 0, 0.075, 0.075),
      t.cil(0.044, 0.044, 0.01, k_uA, 0, 0.12, 0.075),
      t.cx(0.007, 0.045, 0.01, k_ys, 0, -0.03, 0.092, 0.25),
      k_Cr(t, -0.05, 0.128));
  },
  disco(t) {
    (t.cil(0.056, 0.056, 0.007, '#6b5a45', 0, 0, 0, k_Ri / 2 - 0.5),
      t.cil(0.024, 0.028, 0.05, k_ys, 0, 0.012, 0.03, k_Ri / 2 - 0.5),
      t.cil(0.03, 0.03, 0.17, '#c9a227', 0, 0.028, 0.13, k_Ri / 2),
      t.cil(0.031, 0.031, 0.035, k_uA, 0, 0.028, 0.225, k_Ri / 2),
      k_Cr(t, 0.028, 0.15));
  },
  agua(t) {
    (t.bola(0.052, '#d8b23c', 0, 0, 0.03, [1.15, 0.62, 0.9]), k_Cr(t, 0.018, 0.075, 1));
  },
  massa(t) {
    (t.cx(0.105, 0.0025, 0.075, k_ys, 0, 0, 0.03, 0.35),
      t.cil(0.012, 0.014, 0.1, '#7a5230', 0, -0.028, 0.105, k_Ri / 2 + 0.35),
      t.cx(0.07, 0.012, 0.018, '#b7ad83', 0, 0.004, 0.012),
      k_Cr(t, -0.045, 0.14));
  },
  lixa(t) {
    (t.cx(0.075, 0.03, 0.14, '#4a4f52', 0, 0.004, 0.05), t.cx(0.077, 0.006, 0.142, '#6b4a34', 0, -0.013, 0.05), k_Cr(t, 0.03, 0.075));
  },
  polir(t) {
    (t.cil(0.074, 0.07, 0.026, '#f0ead8', 0, 0, 0, k_Ri / 2 - 0.35),
      t.cil(0.03, 0.034, 0.05, k_uA, 0, 0.014, 0.035, k_Ri / 2 - 0.35),
      t.cil(0.034, 0.034, 0.17, '#2b5b8c', 0, 0.03, 0.135, k_Ri / 2),
      k_Cr(t, 0.03, 0.16));
  },
  garrafa(t) {
    (t.cil(0.03, 0.03, 0.11, '#c23a1e', 0, 0, 0.09, 0.35), t.cil(0.01, 0.018, 0.05, '#efe6d0', 0, -0.045, 0.05, 0.9), k_Cr(t, 0, 0.13));
  },
  ponta(t) {
    (t.cil(0.0015, 0.0035, 0.035, k_ys, 0, 0, 0.016, -k_Ri / 2),
      t.cil(0.007, 0.009, 0.1, '#b8261a', 0, 0, 0.08, k_Ri / 2),
      k_Cr(t, -0.004, 0.13));
  },
};
let k_UL = { agua: 'agua', disco: 'disco', massa: 'massa', lixa: 'lixa', fundo: 'pistola', tinta: 'pistola', polir: 'polir' };
function criaMaos({ amb: t }) {
  let e = new THREE.Scene(),
    n = new THREE.PerspectiveCamera(50, 1, 0.02, 6);
  ((e.environment = t), (e.environmentIntensity = 0.55));
  let a = new THREE.DirectionalLight('#fff1d8', 1.1);
  (a.position.set(-0.6, 2, 1.2), e.add(a));
  let i = {},
    r = new THREE.Group();
  e.add(r);
  let o = null,
    s = 0.3,
    c = -0.3,
    l = -0.7,
    d = 0.3,
    u = -0.6,
    f = -0.7,
    m = 0,
    h = 0,
    p = 0,
    A = 0,
    g = new k_hA(),
    b = new THREE.Group();
  r.add(b);
  function _(x) {
    if (o !== x) {
      o = x;
      for (let M in i) i[M].visible = !1;
      if (x) {
        if (!i[x]) {
          let M = criaMalha();
          FERRAMENTAS[x](M);
          let y = M.fim({ roughness: 0.55, metalness: 0.15 });
          ((y.castShadow = y.receiveShadow = !1), (y.frustumCulled = !1), b.add(y), (i[x] = y));
        }
        ((i[x].visible = !0), (u -= 0.22));
      }
    }
  }
  return {
    DE: k_UL,
    pega: _,
    get tem() {
      return o;
    },
    mira(x, M, y = 0.62, v = 0) {
      let T = Math.tan((n.fov * k_Ri) / 360);
      ((s = x * T * n.aspect * y), (c = M * T * y), (l = -y), (m = v));
    },
    descansa(x, M) {
      let y = Math.tan((n.fov * k_Ri) / 360),
        v = 0.62;
      ((s = (n.aspect < 1 ? 0.42 : 0.5) * y * n.aspect * v + x), (c = -0.52 * y * v + M), (l = -v), (m = 0));
    },
    passo(x, M = 12) {
      let y = 1 - Math.exp(-x * M);
      ((d += (s - d) * y),
        (u += (c - u) * y),
        (f += (l - f) * y),
        (h += (m - h) * y),
        r.position.set(d, u, f),
        g.set(d + 0.16 + Math.max(0, 0.1 - d * 0.3), u - 0.36, f + 0.6),
        r.lookAt(g),
        (b.rotation.z = h));
    },
    desenha(x, M, y, v, T) {
      if (!o) return;
      ((n.aspect = v / T), (n.fov = v < T ? 46 : 42), n.updateProjectionMatrix(), (x.autoClear = !1), x.clearDepth());
      let S = x.shadowMap.autoUpdate;
      (x.setViewport(M, y, v, T),
        x.setScissor(M, y, v, T),
        x.setScissorTest(!0),
        x.render(e, n),
        x.setScissorTest(!1),
        x.setViewport(0, 0, innerWidth, innerHeight),
        (x.autoClear = !0));
    },
  };
}
function criaMaoCena() {
  let t = new THREE.Group(),
    e = new THREE.Group(),
    n = new THREE.Group();
  (t.add(n), n.add(e));
  let a = 0,
    i = null,
    r = null,
    o = null,
    s = null,
    c = null,
    l = null,
    d = '',
    u = new k_hA(),
    f = new THREE.Quaternion(),
    m = new k_hA(0, 1, 0);
  function h(p, A) {
    ((a = p),
      e.traverse(x => {
        x.isMesh && (x.geometry.dispose(), x.material.dispose());
      }),
      e.clear(),
      (r = criaVolante(p, A)),
      e.add(r));
    let g = criaMalha(),
      b = criaMalha();
    for (let x of [-1, 1]) {
      let M = x < 0 ? k_Ri * 0.86 : k_Ri * 0.14,
        y = Math.cos(M) * p,
        v = Math.sin(M) * p;
      g.bola(0.044, k_j1, y * 1.02, v, 0.004, [0.85, 1.15, 0.8]);
      for (let T = 0; T < 4; T++) {
        let S = M + (T - 1.5) * 0.13 * (0.19 / p);
        g.osso(
          [Math.cos(S) * (p + 0.022), Math.sin(S) * (p + 0.022), 0.012],
          [Math.cos(S) * (p - 0.012), Math.sin(S) * (p - 0.012), -0.026],
          0.0135,
          k_j1,
          0.012,
        );
      }
      (g.osso([y * 1.04, v - 0.03, 0.03], [y * 1.1, v - 0.075, 0.085], 0.036, k_Hv, 0.04),
        b.osso([y * 1.1, v - 0.075, 0.085], [y * 1.16 + x * 0.02, v - 0.36, 0.34], 0.04, k_UE, 0.055));
    }
    let _ = g.fim({ roughness: 0.7 });
    ((o = b.fim({ roughness: 0.8 })), e.add(_, o));
  }
  return {
    G: t,
    passo(p, A) {
      c && c.passo(p, A);
    },
    entra(p, A) {
      if (((s = p), (i = p.userData.vol), !i)) return !1;
      (l !== p && (c && c.fora(), (c = criaPainelCarro(p, p.userData.id, A || '#2f6b5a')), (l = p)),
        h(i.r, c ? c.n0 : {}),
        c && c.entra(),
        n.position.set(i.x - 0.012, i.y, i.z));
      let g = new k_hA(-1, i.tilt, 0).normalize(),
        b = m.clone().cross(g).normalize(),
        _ = g.clone().cross(b);
      n.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(b, _, g));
      let x = p.userData.height,
        M = i.tilt > 1.2 || x > 2;
      return (
        u.set(i.x - (M ? 0.4 : 0.46), Math.min(i.y + (M ? 0.37 : 0.3), p.userData.teto ? p.userData.teto - 0.13 : x - 0.17), i.z),
        p.add(t),
        !0
      );
    },
    sai() {
      s && (s.remove(t), c && c.sai(), (s = null));
    },
    gira(p) {
      e.rotation.z = -p;
    },
    get olho() {
      return u;
    },
    camera(p, A, g, b = 0, _ = 0, x = 0) {
      if (!s) return;
      (o && (o.visible = Math.abs(_) + Math.abs(x) < 0.22), s.updateMatrixWorld(!0));
      let M = Math.min(1, g / 28) * 0.0032;
      (p.position.set(u.x, u.y + Math.sin(A * 31) * M + Math.sin(A * 17) * M * 0.7, u.z), s.localToWorld(p.position));
      let y = -0.2 + x,
        v = b + _,
        T = new k_hA(u.x + Math.cos(v) * Math.cos(y) * 6, u.y + Math.sin(y) * 6, u.z + Math.sin(v) * Math.cos(y) * 6);
      (s.localToWorld(T), p.lookAt(T));
    },
  };
}

export { criaMaos, criaMaoCena };

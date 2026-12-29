import * as THREE from 'three';
import { k_j1, k_Hv, k_Ri, k_UE, k_ys, k_uA, k_hA, criaVolante, criaPainelCarro } from './cabine.js';
import { criaMalha } from './gente.js';
import { criaMao } from './luva.js';

// onde a mao pega: y e z do meio do cabo, raio do cabo e jeito (deitado, 'pe' = cabo em pe, 'aberta')
function k_Cr(t, y, z, R = 0.011, jeito = '') {
  t.mao = { y, z, R, jeito };
}
let FERRAMENTAS = {
  vazia(t) {
    k_Cr(t, 0, 0.12, 0, 'aberta');
  },
  martelo(t) {
    (t.cx(0.02, 0.02, 0.27, '#8a5a2b', 0, 0, 0.14),
      t.cx(0.09, 0.036, 0.036, k_ys, 0, 0, 0.005),
      t.cx(0.02, 0.04, 0.04, '#5f666a', -0.05, 0, 0.005),
      k_Cr(t, -0.004, 0.21, 0.013));
  },
  spray(t) {
    (t.cil(0.03, 0.034, 0.13, '#e9eef0', 0, -0.035, 0.07),
      t.cx(0.032, 0.034, 0.06, '#c8102e', 0, 0.048, 0.055),
      t.cx(0.012, 0.012, 0.05, '#c8102e', 0, 0.058, 0.01),
      t.cx(0.01, 0.03, 0.012, '#23282b', 0, 0.03, 0.035),
      k_Cr(t, -0.004, 0.1, 0.031, 'pe'));
  },
  lanterna(t) {
    (t.cil(0.02, 0.02, 0.15, '#23282b', 0, 0, 0.1, k_Ri / 2),
      t.cil(0.03, 0.022, 0.04, '#b9bec3', 0, 0, 0.012, k_Ri / 2),
      t.cil(0.026, 0.026, 0.004, '#fff6c8', 0, 0, -0.01, k_Ri / 2),
      k_Cr(t, -0.004, 0.13, 0.024));
  },
  calibre(t) {
    (t.cx(0.006, 0.03, 0.21, '#c9ced1', 0, 0, 0.1),
      t.cx(0.006, 0.075, 0.012, '#c9ced1', 0, -0.022, 0.004),
      t.cx(0.006, 0.06, 0.012, '#c9ced1', 0, -0.016, 0.05),
      t.cx(0.012, 0.04, 0.03, '#8e9599', 0, 0, 0.07),
      k_Cr(t, -0.004, 0.17, 0.0105));
  },
  solda(t) {
    (t.cil(0.013, 0.013, 0.16, '#23282b', 0, 0, 0.13, k_Ri / 2),
      t.cx(0.03, 0.02, 0.03, '#8e9599', 0, 0, 0.045),
      t.cil(0.004, 0.004, 0.12, '#c9ced1', 0, 0, -0.02, k_Ri / 2),
      t.cx(0.018, 0.018, 0.018, '#ffb347', 0, 0, -0.085),
      k_Cr(t, -0.004, 0.16, 0.013));
  },
  graxa(t) {
    (t.cil(0.024, 0.024, 0.17, '#c8102e', 0, 0, 0.13, k_Ri / 2),
      t.cil(0.005, 0.005, 0.11, k_ys, 0, 0.022, -0.005, k_Ri / 2),
      t.cx(0.012, 0.08, 0.012, k_ys, 0, 0.05, 0.11),
      t.cx(0.012, 0.012, 0.07, k_ys, 0, 0.09, 0.14),
      k_Cr(t, -0.004, 0.18, 0.024));
  },
  chave(t) {
    (t.cx(0.016, 0.007, 0.19, k_ys, 0, 0, 0.105),
      t.p(new THREE.TorusGeometry(0.015, 0.006, 8, 18), k_ys, 0, 0, 0, k_Ri / 2, 0, 0),
      t.p(new THREE.TorusGeometry(0.017, 0.0065, 8, 16, k_Ri * 1.45), k_ys, 0, 0, 0.205, k_Ri / 2, 0, k_Ri * 0.78),
      k_Cr(t, -0.004, 0.165, 0.0105));
  },
  catraca(t) {
    (t.cil(0.0125, 0.0125, 0.055, k_ys, 0, -0.012, 0),
      t.cil(0.022, 0.022, 0.018, '#8e9599', 0, 0.024, 0),
      t.cx(0.013, 0.013, 0.15, k_ys, 0, 0.024, 0.085),
      t.cil(0.0135, 0.0135, 0.13, k_uA, 0, 0.024, 0.205, k_Ri / 2),
      t.cx(0.017, 0.017, 0.02, k_Hv, 0, 0.024, 0.145),
      k_Cr(t, 0.024, 0.215, 0.013));
  },
  pistola(t) {
    (t.cil(0.011, 0.015, 0.05, '#c9ccd0', 0, 0, 0.02, k_Ri / 2),
      t.cx(0.026, 0.042, 0.1, k_ys, 0, 0.004, 0.085),
      t.cx(0.022, 0.1, 0.03, k_uA, 0, -0.045, 0.125, -0.2),
      t.cil(0.042, 0.028, 0.085, '#d9cfb6', 0, 0.075, 0.075),
      t.cil(0.044, 0.044, 0.01, k_uA, 0, 0.12, 0.075),
      t.cx(0.007, 0.045, 0.01, k_ys, 0, -0.03, 0.092, 0.25),
      k_Cr(t, -0.05, 0.128, 0.017, 'gat'));
  },
  disco(t) {
    (t.cil(0.056, 0.056, 0.007, '#6b5a45', 0, 0, 0, k_Ri / 2 - 0.5),
      t.cil(0.024, 0.028, 0.05, k_ys, 0, 0.012, 0.03, k_Ri / 2 - 0.5),
      t.cil(0.03, 0.03, 0.17, '#c9a227', 0, 0.028, 0.13, k_Ri / 2),
      t.cil(0.031, 0.031, 0.035, k_uA, 0, 0.028, 0.225, k_Ri / 2),
      k_Cr(t, 0.028, 0.15, 0.031));
  },
  agua(t) {
    (t.bola(0.052, '#d8b23c', 0, 0, 0.03, [1.15, 0.62, 0.9]), k_Cr(t, 0.018, 0.075, 0, 'aberta'));
  },
  massa(t) {
    (t.cx(0.105, 0.0025, 0.075, k_ys, 0, 0, 0.03, 0.35),
      t.cil(0.012, 0.014, 0.1, '#7a5230', 0, -0.028, 0.105, k_Ri / 2 + 0.35),
      t.cx(0.07, 0.012, 0.018, '#b7ad83', 0, 0.004, 0.012),
      k_Cr(t, -0.045, 0.14, 0.013));
  },
  lixa(t) {
    (t.cx(0.075, 0.03, 0.14, '#4a4f52', 0, 0.004, 0.05), t.cx(0.077, 0.006, 0.142, '#6b4a34', 0, -0.013, 0.05), k_Cr(t, 0.03, 0.075, 0, 'aberta'));
  },
  polir(t) {
    (t.cil(0.074, 0.07, 0.026, '#f0ead8', 0, 0, 0, k_Ri / 2 - 0.35),
      t.cil(0.03, 0.034, 0.05, k_uA, 0, 0.014, 0.035, k_Ri / 2 - 0.35),
      t.cil(0.034, 0.034, 0.17, '#2b5b8c', 0, 0.03, 0.135, k_Ri / 2),
      k_Cr(t, 0.03, 0.16, 0.031));
  },
  garrafa(t) {
    (t.cil(0.03, 0.03, 0.11, '#c23a1e', 0, 0, 0.09, 0.35), t.cil(0.01, 0.018, 0.05, '#efe6d0', 0, -0.045, 0.05, 0.9), k_Cr(t, 0, 0.13, 0.031, 'pe'));
  },
  ponta(t) {
    (t.cil(0.0015, 0.0035, 0.035, k_ys, 0, 0, 0.016, -k_Ri / 2),
      t.cil(0.007, 0.009, 0.1, '#b8261a', 0, 0, 0.08, k_Ri / 2),
      k_Cr(t, -0.004, 0.13, 0.0105));
  },
};
function poeMao({ y, z, R, jeito: j }) {
  let m = criaMao(j == 'aberta' ? j : 'fechada', R, { gat: j == 'gat' });
  if (j == 'aberta') m.position.set(0.004, y + 0.004, z);
  else if (j) (m.rotation.set(Math.PI / 2, 0, 0), m.position.set(0, y, z));
  else (m.rotation.set(0, 0, -0.7), m.position.set(0, y, z));
  return m;
}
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
          let y = M.vazio ? new THREE.Group() : M.fim({ roughness: 0.42, metalness: 0.35 });
          y.add(poeMao(M.mao));
          y.userData.z = M.mao.z;
          y.userData.pe = /pe|gat/.test(M.mao.jeito);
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
      // descansa pela mao, nao pela ponta da ferramenta: ela fica inteira na tela, a esquerda do Menu
      let y = Math.tan((n.fov * k_Ri) / 360) * 0.6,
        v = i[o]?.userData,
        T = v ? v.z : 0.12,
        S = v?.pe ? 0.24 : 0.5,
        E = T / Math.hypot(0.16, S, 0.5),
        R = n.aspect < 1;
      ((s = (R ? 0.2 : 0.46) * y * n.aspect + x - 0.16 * E), (c = (R ? -0.68 : -0.6) * y + M + S * E), (l = -0.6 - 0.5 * E), (m = 0));
    },
    passo(x, M = 12) {
      let y = 1 - Math.exp(-x * M);
      ((d += (s - d) * y),
        (u += (c - u) * y),
        (f += (l - f) * y),
        (h += (m - h) * y),
        r.position.set(d, u, f),
        g.set(d + 0.16 + Math.max(0, 0.1 - d * 0.3), u - (i[o]?.userData.pe ? 0.24 : 0.5), f + 0.5),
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
        x.isMesh && !x.userData.luva && (x.geometry.dispose(), x.material.dispose());
      }),
      e.clear(),
      (r = criaVolante(p, A)),
      e.add(r));
    o = [];
    for (let x of [-1, 1]) {
      let M = x < 0 ? k_Ri * 0.88 : k_Ri * 0.12,
        g = criaMao('fechada', A.estilo == 'almofada' || A.estilo == 'dois' ? 0.017 : 0.013, { esq: x < 0, L: 0.2 }),
        b = new THREE.Group(),
        X = new k_hA(Math.cos(M) * x, Math.sin(M) * x, 0),
        Y = new k_hA(0, 0, 1);
      (b.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, X.clone().cross(Y))),
        b.position.set(Math.cos(M) * p, Math.sin(M) * p, 0),
        b.add(g),
        e.add(b),
        o.push(g.manga));
    }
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
      (o && o.forEach(M => (M.visible = Math.abs(_) + Math.abs(x) < 0.22)), s.updateMatrixWorld(!0));
      let M = Math.min(1, g / 28) * 0.0032;
      (p.position.set(u.x, u.y + Math.sin(A * 31) * M + Math.sin(A * 17) * M * 0.7, u.z), s.localToWorld(p.position));
      let y = -0.2 + x,
        v = b + _,
        T = new k_hA(u.x + Math.cos(v) * Math.cos(y) * 6, u.y + Math.sin(y) * 6, u.z + Math.sin(v) * Math.cos(y) * 6);
      (s.localToWorld(T), p.lookAt(T));
    },
  };
}

// modela as luvas enquanto a capa esta na tela
function aqueceMaos() {
  let t = [['fechada', 0.0105], ['fechada', 0.013], ['aberta', 0], ['fechada', 0.017], ['fechada', 0.024], ['fechada', 0.031], ['fechada', 0.017, { gat: 1 }]],
    e = () => {
      let n = t.shift();
      n && (criaMao(...n), setTimeout(e, 90));
    };
  setTimeout(e, 600);
}
export { aqueceMaos, criaMaos, criaMaoCena };

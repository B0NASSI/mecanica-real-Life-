import * as THREE from 'three';

let k_Y2 = THREE.Vector3;
let k_Du = (t, e, n, a) => new THREE.Plane(new k_Y2(t, e, n), a);
let CAPOS = {
  besouro: { x0: -1.98, x1: -1.27, y: 0.5, Y: 1.12, z: 0.43, d: [-1.27, 1.1], g: -1.25 },
  kombi: { x0: -2.3, x1: -1.93, y: 0.42, Y: 0.98, z: 0.52, d: [-2, 0.98], g: -1.5 },
  opala: { x0: 0.76, x1: 2.13, y: 0.76, z: 0.66 },
  caravan: { x0: 0.76, x1: 2.13, y: 0.76, z: 0.66 },
  omega: { x0: 0.98, x1: 1.95, y: 0.68, z: 0.64 },
  suprema: { x0: 0.98, x1: 1.95, y: 0.68, z: 0.64 },
  kadett: { x0: 0.85, x1: 1.8, y: 0.7, z: 0.6 },
  f147: { x0: 0.52, x1: 1.63, y: 0.78, z: 0.56 },
  corcel: { x0: 0.85, x1: 1.98, y: 0.8, z: 0.62 },
  delrey: { x0: 0.86, x1: 2, y: 0.8, z: 0.62 },
  belina: { x0: 0.86, x1: 2, y: 0.8, z: 0.62 },
  palio: { x0: 0.93, x1: 1.6, y: 0.74, z: 0.56 },
  marea: { x0: 0.99, x1: 1.88, y: 0.74, z: 0.6 },
  mareaw: { x0: 0.99, x1: 1.88, y: 0.74, z: 0.6 },
  jacare: { x0: 1.3, x1: 2.9, y: 1.12, z: 0.62, fora: 1 },
  s113: { x0: 1.84, x1: 3.08, y: 1.32, z: 0.74 },
  m1113: { x0: 2.22, x1: 3.12, y: 1.12, z: 0.62, fora: 1 },
  m1113b: { x0: 2.22, x1: 3.12, y: 1.12, z: 0.62, fora: 1 },
  f4000: { x0: 1.64, x1: 2.92, y: 0.98, z: 0.8, fora: 1 },
  valmet: { x0: 0.02, x1: 1.44, y: 0.84, z: 0.46 },
};
function criaCapo({ rd: t, cena: e }) {
  t.localClippingEnabled = !0;
  let n = null,
    a = null,
    i = null,
    r = 0,
    o = 0,
    s = [],
    c = null,
    l = [],
    d = [],
    u = 1,
    f = -1,
    m = null,
    h = null,
    p = null,
    A = new THREE.Matrix4(),
    g = new THREE.Matrix4(),
    b = E => {
      let R = E.Y ?? 9;
      return [
        k_Du(1, 0, 0, -E.x1),
        k_Du(-1, 0, 0, E.x0),
        k_Du(0, -1, 0, E.y),
        k_Du(0, 1, 0, -R),
        k_Du(0, 0, 1, -E.z),
        k_Du(0, 0, -1, -E.z),
      ];
    },
    _ = (E, R) => {
      (s.push([E, E.clippingPlanes, E.clipIntersection]), (E.clippingPlanes = R), (E.clipIntersection = !0), (E.needsUpdate = !0));
    };
  function x(E) {
    return !!CAPOS[E];
  }
  function M(E, R, j, C) {
    if ((S(), (h = C), (a = E), (i = CAPOS[R]), (r = 0), (f = -1), !i)) {
      v(0);
      return;
    }
    let N = b(i);
    ((l = N.map(Me => new THREE.Plane(Me.normal.clone().negate(), -Me.constant))), (d = l.map(Me => Me.clone())));
    let O = i.d || [i.x0, 0];
    if (!i.d) {
      let Me = new THREE.Raycaster(new k_Y2(i.x0 + 0.03, 6, 0.1), new k_Y2(0, -1, 0)),
        oe = Me.intersectObject(E.userData.body, !1)[0];
      O[1] = oe ? oe.point.y : 1;
    }
    ((c = new THREE.Group()), c.position.set(O[0], O[1], 0));
    let ne = (Me, oe, ve) => {
        let G = new THREE.Mesh(Me, oe);
        (G.position.set(-O[0], -O[1], 0),
          (G.renderOrder = ve || 0),
          (G.raycast = () => {}),
          (oe.clippingPlanes = l),
          (G.userData.meu = 1),
          c.add(G));
      },
      Q = new THREE.Box3(new k_Y2(i.x0, i.y, -i.z), new k_Y2(i.x1, i.Y ?? 9, i.z));
    for (let Me of [...E.children]) {
      if (
        !Me.isMesh ||
        Me === E.userData.body ||
        /forro|glass|roda|nome/.test(Me.name) ||
        (Me.geometry.boundingBox || Me.geometry.computeBoundingBox(), !Me.geometry.boundingBox.intersectsBox(Q))
      )
        continue;
      let oe = Me.userData.mt || Me.material;
      (_(oe, N), !/dark|dk2|bloco|painel/.test(Me.name) && ne(Me.geometry, oe.clone(), Me.renderOrder));
    }
    let X = E.userData.body,
      re = X.userData.mt || X.material;
    _(re, N);
    let Ae = new THREE.MeshPhysicalMaterial({
      color: re.color,
      metalness: re.metalness,
      roughness: re.roughness,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
    });
    if (
      ((Ae.defines = { ...Ae.defines, USE_UV: '' }),
      (Ae.onBeforeCompile = re.onBeforeCompile),
      ne(X.geometry, Ae),
      ne(X.geometry, new THREE.MeshStandardMaterial({ color: '#34383a', roughness: 0.85, side: THREE.BackSide })),
      (m = new THREE.Mesh(
        X.geometry,
        new THREE.MeshStandardMaterial({ color: '#3a4043', roughness: 0.9, side: THREE.BackSide, clippingPlanes: N, clipIntersection: !0 }),
      )),
      (m.raycast = () => {}),
      (m.userData.meu = 1),
      E.add(m),
      !i.d && R != 'valmet')
    ) {
      let Me = Math.max(...E.userData.wheels.map($ => $.position.x)),
        oe = Math.min(i.x0, Me - 0.6),
        ve = E.userData.wheelR * 0.7,
        G = new THREE.Mesh(
          new THREE.BoxGeometry(0.02, O[1] - ve - 0.03, i.z * 2 + 0.16),
          new THREE.MeshStandardMaterial({ color: '#33383a', roughness: 0.9 }),
        );
      (G.position.set(oe, (O[1] + ve) / 2, 0), (G.raycast = () => {}), (G.userData.meu = 1), (p = G), E.add(G));
    }
    (E.add(c), (r = 0), y(), v(1));
  }
  function y() {
    if (!c) return;
    (i.fora
      ? (c.rotation.set(-1.44, 0, 0), (c.position.y = i.z + 0.03), (c.position.z = -a.userData.width / 2 - 1.15))
      : (c.rotation.z = (i.g ?? 1.12) * r),
      c.updateWorldMatrix(!0, !0));
    let E = c.children[0];
    (A.copy(E.matrixWorld), l.forEach((R, j) => R.copy(d[j]).applyMatrix4(A)));
  }
  function v(E) {
    !a ||
      f === E ||
      ((f = E),
      a.traverse(R => {
        !R.isMesh ||
          R.userData.meu ||
          ((R.userData.mt = R.userData.mt || R.material),
          R === a.userData.body
            ? ((R.material = E ? R.userData.mt : h), (R.castShadow = !!E))
            : (R.visible = E ? !R.userData.oc && !(R.name == 'bloco' && T) : !1));
      }),
      c && (c.visible = !!E),
      m && (m.visible = !!E),
      p && (p.visible = !!E),
      (u = 1));
  }
  let T = 0;
  function S() {
    if (a) {
      for (let [E, R, j] of s) ((E.clippingPlanes = R), (E.clipIntersection = j), (E.needsUpdate = !0));
      ((s = []),
        c && (a.remove(c), c.traverse(E => E.isMesh && E.material.dispose()), (c = null)),
        p && (a.remove(p), p.geometry.dispose(), p.material.dispose(), (p = null)),
        m && (a.remove(m), m.material.dispose(), (m = null)),
        (a.userData.body.castShadow = !0),
        (a = null),
        (i = null));
    }
  }
  return {
    tem: x,
    abre: M,
    fecha: S,
    pele: v,
    CX: CAPOS,
    set trator(E) {
      T = E;
    },
    get solido() {
      return f == 1;
    },
    get aberto() {
      return r;
    },
    passo(E) {
      if (!c || r >= 1) return;
      r = Math.min(1, r + E * 1.7);
      let R = r;
      ((r = 1 - (1 - R) ** 2), y(), (r = R));
    },
    caixa: () => i,
  };
}
let k_LI = new THREE.Euler();
let k_NI = new THREE.Quaternion();
let k_Q2 = (t, e, n) => new THREE.Vector3(t, e, n);
let k_Yr = Math.PI;

export { k_Q2, k_NI, k_LI, k_Yr, criaCapo };

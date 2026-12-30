/* Onde ficam de verdade os farois e as lanternas de cada veiculo, lidos do proprio modelo.
   Devolve { f: farois, r: lanternas, x0, x1 } em metros a partir da origem do modelo; f e r sao [x, y, z] */
import * as THREE from 'three';
export function pontosLuz(raiz, dono = raiz) {
  const u = dono.userData || {},
    F = new Set((u.lamps || []).filter(Boolean)),
    T = new Set((u.tails || []).filter(Boolean)),
    v = new THREE.Vector3(),
    inv = new THREE.Matrix4(),
    m = new THREE.Matrix4(),
    cx = new THREE.Box3(),
    q = new THREE.Box3(),
    A = [],
    B = [];
  raiz.updateMatrixWorld(true);
  inv.copy(raiz.matrixWorld).invert();
  const anda = o => {
    if (!o.visible || o.name == 'forro' || o.name == 'interior') return;
    if (o.isMesh && !o.isInstancedMesh && o.geometry.attributes.position) {
      const g = o.geometry,
        P = g.attributes.position;
      m.multiplyMatrices(inv, o.matrixWorld);
      g.boundingBox || g.computeBoundingBox();
      cx.union(q.copy(g.boundingBox).applyMatrix4(m));
      const L = F.has(o.material) ? A : T.has(o.material) ? B : null;
      if (L) for (let i = 0; i < P.count; i++) (v.fromBufferAttribute(P, i).applyMatrix4(m), L.push([v.x, v.y, v.z]));
    }
    for (const c of o.children) anda(c);
  };
  anda(raiz);
  // de cada lado, o bloco que fica mais na ponta do veiculo
  const lado = (L, d) => {
    const o = [];
    for (const s of [-1, 1]) {
      const K = L.filter(p => p[2] * s > 0.12);
      if (K.length < 3) return null;
      const X = K.reduce((a, p) => Math.max(a, p[0] * d), -1e9),
        N = K.filter(p => p[0] * d > X - 0.35),
        y0 = Math.min(...N.map(p => p[1])),
        y1 = Math.max(...N.map(p => p[1])),
        z = N.map(p => p[2] * s),
        zf = Math.max(...z),
        zd = Math.max(Math.min(...z), zf - 0.45);
      o.push([(X + 0.03) * d, (y0 + y1) / 2, ((zf + zd) / 2) * s]);
    }
    return o;
  };
  return { f: lado(A, 1), r: lado(B, -1), x0: cx.min.x, x1: cx.max.x };
}

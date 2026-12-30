import * as THREE from 'three';
// Emagrece a copia distante de um veiculo: vertices da mesma celulinha viram um so e os
// triangulos que somem dentro dela sao jogados fora. O carro de perto nunca passa por aqui.
// Tabelas de espalhamento em vetores: roda no meio do jogo sem dar tranco.
export function raleia(g, cel, guarda) {
  const P = g.attributes.position.array,
    N = g.attributes.normal.array,
    C = g.attributes.color && g.attributes.color.array,
    n = P.length / 3;
  let T = 1024;
  while (T < n * 1.5) T *= 2;
  const M = T - 1,
    c1 = new Int32Array(T).fill(-1),
    k1 = new Float64Array(T),
    v1 = new Int32Array(T).fill(-1),
    k2 = new Float64Array(T),
    ce = new Uint32Array(n),
    id = new Uint32Array(n),
    cx = new Float32Array(n * 3),
    p = new Float32Array(n * 3),
    nn = new Float32Array(n * 3),
    c = C && new Float32Array(n * 3),
    acha = (tab, ch, k) => {
      let h = (Math.imul(k | 0, 0x9e3779b1) ^ Math.imul((k / 4294967296) | 0, 0x85ebca6b)) >>> 0;
      h = (h ^ (h >>> 15)) & M;
      while (tab[h] >= 0 && ch[h] !== k) h = (h + 1) & M;
      return h;
    };
  // perto: guarda mais direcoes de normal, para a lataria nao ficar facetada
  const nq = cel < 0.02 ? 3 : 1.6,
    b = cel < 0.02 ? 3 : 2,
    B = b * 2 + 1;
  let nc = 0,
    nv = 0;
  for (let i = 0; i < n; i++) {
    const a = i * 3,
      k = (Math.round(P[a] / cel) + 1024) * 4194304 + (Math.round(P[a + 1] / cel) + 1024) * 2048 + (Math.round(P[a + 2] / cel) + 1024),
      h = acha(c1, k1, k);
    if (c1[h] < 0) ((c1[h] = nc), (k1[h] = k), (cx[nc * 3] = P[a]), (cx[nc * 3 + 1] = P[a + 1]), (cx[nc * 3 + 2] = P[a + 2]), nc++);
    const q = (ce[i] = c1[h]),
      x = Math.round(N[a] * nq) + b,
      y = Math.round(N[a + 1] * nq) + b,
      z = Math.round(N[a + 2] * nq) + b,
      cr = C ? Math.round(C[a] * 15) * 256 + Math.round(C[a + 1] * 15) * 16 + Math.round(C[a + 2] * 15) : 0,
      kv = (((q * B + x) * B + y) * B + z) * 4096 + cr,
      w = acha(v1, k2, kv);
    if (v1[w] < 0) {
      ((v1[w] = nv), (k2[w] = kv));
      for (let j = 0; j < 3; j++) ((p[nv * 3 + j] = cx[q * 3 + j]), (nn[nv * 3 + j] = N[a + j]), c && (c[nv * 3 + j] = C[a + j]));
      nv++;
    }
    id[i] = v1[w];
  }
  const ix = new (nv > 65535 ? Uint32Array : Uint16Array)(n);
  let m = 0;
  for (let i = 0; i < n; i += 3) {
    const a = ce[i],
      b = ce[i + 1],
      d = ce[i + 2];
    if (a == b || b == d || a == d) continue;
    ((ix[m] = id[i]), (ix[m + 1] = id[i + 1]), (ix[m + 2] = id[i + 2]), (m += 3));
  }
  const o = new THREE.BufferGeometry(),
    at = (v, t) => new THREE.BufferAttribute(v.slice(0, nv * t), t);
  (o.setAttribute('position', at(p, 3)), o.setAttribute('normal', at(nn, 3)), o.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(nv * 2), 2)), c && o.setAttribute('color', at(c, 3)), o.setIndex(new THREE.BufferAttribute(ix.slice(0, m), 1)));
  guarda || g.dispose();
  return o;
}

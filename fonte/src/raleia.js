import * as THREE from 'three';
// Emagrece a copia distante de um veiculo: vertices da mesma celulinha viram um so e os
// triangulos que somem dentro dela sao jogados fora. O carro de perto nunca passa por aqui.
export function raleia(g, cel, guarda) {
  const P = g.attributes.position.array,
    N = g.attributes.normal.array,
    C = g.attributes.color && g.attributes.color.array,
    n = P.length / 3,
    id = new Uint32Array(n),
    ce = new Uint32Array(n),
    celas = new Map(),
    verts = new Map(),
    cx = [],
    p = [],
    nn = [],
    c = [];
  for (let i = 0; i < n; i++) {
    const a = i * 3,
      k = (Math.round(P[a] / cel) + 1024) * 4194304 + (Math.round(P[a + 1] / cel) + 1024) * 2048 + (Math.round(P[a + 2] / cel) + 1024);
    let q = celas.get(k);
    if (q === undefined) ((q = cx.length / 3), celas.set(k, q), cx.push(P[a], P[a + 1], P[a + 2]));
    ce[i] = q;
    const x = Math.round(N[a] * 1.6) + 2,
      y = Math.round(N[a + 1] * 1.6) + 2,
      z = Math.round(N[a + 2] * 1.6) + 2,
      cr = C ? Math.round(C[a] * 15) * 256 + Math.round(C[a + 1] * 15) * 16 + Math.round(C[a + 2] * 15) : 0,
      kv = (q * 125 + x * 25 + y * 5 + z) * 65536 + cr;
    let v = verts.get(kv);
    if (v === undefined) {
      ((v = p.length / 3), verts.set(kv, v), p.push(cx[q * 3], cx[q * 3 + 1], cx[q * 3 + 2]), nn.push(N[a], N[a + 1], N[a + 2]));
      C && c.push(C[a], C[a + 1], C[a + 2]);
    }
    id[i] = v;
  }
  const ix = [],
    ja = new Set();
  for (let i = 0; i < n; i += 3) {
    const a = ce[i],
      b = ce[i + 1],
      d = ce[i + 2];
    if (a == b || b == d || a == d) continue;
    const s = [id[i], id[i + 1], id[i + 2]].sort((x, y) => x - y).join();
    if (ja.has(s)) continue;
    (ja.add(s), ix.push(id[i], id[i + 1], id[i + 2]));
  }
  const o = new THREE.BufferGeometry();
  (o.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)),
    o.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)),
    o.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((p.length / 3) * 2), 2)),
    C && o.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)),
    o.setIndex(ix),
    guarda || g.dispose());
  return o;
}

// folhagem da estrada: um papel so com ramo de eucalipto, galho de araucaria, capim e moita
import * as THREE from 'three';
import { LEVE, MAX } from './leve.js';
// pedacos do papel: u0, v0, u1, v1
const EUC = [0, 0, 0.5, 1],
  ARA = [0.5, 0.5, 0.75, 1],
  CAP = [0.75, 0.5, 1, 1],
  MOI = [0.5, 0, 0.75, 0.5],
  CAS = [0.79, 0.05, 0.96, 0.45];
const sorte = s => () => ((s = (s * 16807) % 2147483647), s / 2147483647);
function papel(tex) {
  return tex(1024, 512, (c, W, H) => {
    const R = sorte(77);
    c.clearRect(0, 0, W, H);
    c.lineCap = 'round';
    const folha = (x, y, l, g, a, k) => {
      (c.save(), c.translate(x, y), c.rotate(a), (c.fillStyle = k), c.beginPath(), c.moveTo(0, 0), c.quadraticCurveTo(l * 0.4, -g, l, 0), c.quadraticCurveTo(l * 0.4, g, 0, 0), c.fill(), c.restore());
    };
    // eucalipto: folha comprida e caida, mais clara em cima
    const G = [];
    for (let i = 0; i < 17; i++) { const a = i * 2.4, q = Math.sqrt((i + 0.5) / 17); G.push([256 + Math.cos(a) * q * 165 + (R() - 0.5) * 30, 225 + Math.sin(a) * q * 165 + (R() - 0.5) * 30, 44 + R() * 34]); }
    G.sort((a, b) => b[1] - a[1]);
    for (let i = 0; i < 1700; i++) {
      const a = R() * 6.283,
        q = Math.pow(R(), 0.6),
        b = G[(i / 100) | 0],
        x = b[0] + Math.cos(a) * q * b[2],
        y = b[1] - 12 + Math.sin(a) * q * b[2] * 0.8,
        l = 1 - y / 512 + (i / 1500) * 0.35;
      folha(x, y, 30 + R() * 30, 4 + R() * 3.5, 1.57 + (R() - 0.5) * 1.5, `hsl(${84 + R() * 34},${22 + R() * 18}%,${15 + l * 26 + R() * 9}%)`);
    }
    // araucaria: galho que sai do tronco, arqueia e acaba em tufo
    const ramo = (x0, y0, x1, y1, n, r) => {
      ((c.strokeStyle = '#4b3d2e'), (c.lineWidth = 6), c.beginPath(), c.moveTo(x0, y0), c.quadraticCurveTo((x0 + x1) / 2, y0 + 26, x1, y1), c.stroke());
      for (let i = 0; i < n; i++) {
        const t = Math.pow(R(), 0.5),
          u = 1 - t,
          x = u * u * x0 + 2 * u * t * ((x0 + x1) / 2) + t * t * x1,
          y = u * u * y0 + 2 * u * t * (y0 + 26) + t * t * y1,
          a = R() * 6.283;
        ((c.strokeStyle = `hsl(${108 + R() * 30},${26 + R() * 14}%,${13 + R() * 17 + (Math.sin(a) < 0 ? 8 : 0)}%)`), (c.lineWidth = 3), c.beginPath(), c.moveTo(x, y), c.lineTo(x + Math.cos(a) * r * (0.25 + t), y + Math.sin(a) * r * (0.25 + t) * 0.8), c.stroke());
      }
    };
    (ramo(512, 176, 716, 84, 620, 44), ramo(560, 190, 690, 168, 260, 32));
    // capim
    for (let i = 0; i < 120; i++) {
      const x = 896 + (R() - 0.5) * 150,
        l = 90 + R() * 145,
        d = (x - 896) * 0.45 + (R() - 0.5) * 60;
      ((c.strokeStyle = `hsl(${58 + R() * 40},${30 + R() * 20}%,${44 + R() * 30}%)`), (c.lineWidth = 4 + R() * 4), c.beginPath(), c.moveTo(x, 256), c.quadraticCurveTo(x + d * 0.2, 256 - l * 0.6, x + d, 256 - l), c.stroke());
    }
    // moita de folha miuda
    for (let i = 0; i < 1100; i++) {
      const a = R() * 6.283,
        q = Math.sqrt(R()),
        y = 384 + Math.sin(a) * q * 112;
      folha(640 + Math.cos(a) * q * 112, y, 13 + R() * 11, 5 + R() * 4, R() * 6.283, `hsl(${92 + R() * 26},${34 + R() * 16}%,${15 + ((500 - y) / 240) * 20 + R() * 9}%)`);
    }
    // casca, lisa e descascada
    ((c.fillStyle = '#b4a791'), c.fillRect(780, 262, 244, 250));
    for (let i = 0; i < 260; i++) ((c.fillStyle = ['#8f806a66', '#d2c8b577', '#74675466', '#a98f7055'][(R() * 4) | 0]), c.fillRect(780 + R() * 244, 262 + R() * 240, 4 + R() * 12, 20 + R() * 90));
  });
}
function monta() {
  const v = [],
    n = [],
    u = [],
    c = [],
    ix = [];
  const face = (P, N, r, k) => {
    const i = v.length / 3;
    P.forEach((p, j) => (v.push(...p), n.push(...N[j]), u.push(j == 1 || j == 2 ? r[2] : r[0], j > 1 ? r[3] : r[1]), c.push(...k)));
    ix.push(i, i + 1, i + 2, i, i + 2, i + 3);
  };
  return {
    face,
    tronco(r0, r1, h, L, k, y0 = 0) {
      for (let i = 0; i < L; i++) {
        const a = (i / L) * 6.283,
          b = ((i + 1) / L) * 6.283,
          A = [Math.cos(a), 0, Math.sin(a)],
          B = [Math.cos(b), 0, Math.sin(b)];
        face([[A[0] * r0, y0, A[2] * r0], [B[0] * r0, y0, B[2] * r0], [B[0] * r1, y0 + h, B[2] * r1], [A[0] * r1, y0 + h, A[2] * r1]], [A, B, B, A], CAS, k);
      }
    },
    // folha em pe, virada para o lado a; a luz bate como se a copa fosse redonda
    carta(x, y, z, a, w, h, r, k, cy) {
      const C = Math.cos(a) * w * 0.5,
        S = Math.sin(a) * w * 0.5,
        P = [[x - C, y - h / 2, z - S], [x + C, y - h / 2, z + S], [x + C, y + h / 2, z + S], [x - C, y + h / 2, z - S]];
      face(P, P.map(p => { const q = [p[0], (p[1] - cy) * 0.5 + 0.7, p[2]], l = Math.hypot(...q) || 1; return q.map(t => t / l); }), r, k);
    },
    fim() {
      const g = new THREE.BufferGeometry(),
        f = (q, a, t) => g.setAttribute(q, new THREE.Float32BufferAttribute(a, t));
      (f('position', v, 3), f('normal', n, 3), f('uv', u, 2), f('color', c, 3), g.setIndex(ix));
      return g;
    },
  };
}
let K = null;
function verde(tex) {
  if (K) return K;
  const mat = new THREE.MeshStandardMaterial({ map: papel(tex), alphaTest: 0.42, vertexColors: true, side: THREE.DoubleSide, roughness: 1 });
  mat.onBeforeCompile = s => (s.fragmentShader = '#define FOSCO\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb /= max( diffuseColor.a, .3 );').replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize( vNormal );'));
  const matC = mat.clone();
  ((matC.alphaTest = 0.16), (matC.onBeforeCompile = mat.onBeforeCompile));
  K = { mat, matC };
  {
    const b = monta(), R = sorte(5), n = LEVE ? 5 : 8;
    b.tronco(0.2, 0.08, 11.5, 5, [1, 1, 1]);
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1), a = i * 2.4, q = (1 - t) * 0.75, e = 1.2 - Math.abs(t - 0.35) * 0.8, s = 0.72 + t * 0.4;
      b.carta(Math.cos(a) * q, 7.6 + t * 5, Math.sin(a) * q, a + R(), 3.5 * e, 3.9 * e, EUC, [s, s * 1.02, s * 0.95], 9.5);
    }
    K.euc = b.fim();
  }
  {
    const b = monta();
    b.tronco(0.3, 0.17, 9.6, 6, [0.5, 0.42, 0.36]);
    for (const [y, l, n, o, k] of [[8, 3.5, LEVE ? 6 : 8, 0, 0.9], [9.1, 2.7, LEVE ? 5 : 7, 0.4, 1.1], [9.9, 1.6, 4, 0.2, 1.3]]) for (let i = 0; i < n; i++) {
      const a = o + (i / n) * 6.283, C = Math.cos(a), S = Math.sin(a), h = l * 0.95, N = [C * 0.5, 0.8, S * 0.5], M = [C * 0.2, 0.95, S * 0.2];
      b.face([[0, y - h * 0.3, 0], [C * l, y - h * 0.3, S * l], [C * l, y + h * 0.7, S * l], [0, y + h * 0.7, 0]], [M, N, N, M], ARA, [k, k, k]);
    }
    K.ara = b.fim();
  }
  {
    const b = monta();
    b.tronco(0.09, 0.06, 0.8, 3, [0.8, 0.76, 0.7]);
    for (let i = 0; i < 3; i++) b.carta(0, 1.25, 0, i * 1.05, 1.9, 1.7, MOI, [1, 1, 1], 0.9);
    K.erv = b.fim();
  }
  {
    const b = monta();
    for (let i = 0; i < 2; i++) { const a = i * 1.57, C = Math.cos(a) * 0.6, S = Math.sin(a) * 0.6, N = [0, 1, 0]; b.face([[-C, -0.08, -S], [C, -0.08, S], [C, 0.72, S], [-C, 0.72, -S]], [N, N, N, N], CAP, [1, 1, 1]); }
    K.cap = b.fim();
  }
  // sombra redonda no chao
  const ms = new THREE.MeshBasicMaterial({
    transparent: true, depthWrite: false, color: '#0c1408', polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    map: tex(64, 64, (c, w) => { const g = c.createRadialGradient(32, 32, 4, 32, 32, 32); (g.addColorStop(0, 'rgba(255,255,255,.62)'), g.addColorStop(0.55, 'rgba(255,255,255,.42)'), g.addColorStop(1, 'rgba(255,255,255,0)'), c.clearRect(0, 0, w, w), (c.fillStyle = g), c.fillRect(0, 0, w, w)); }),
  });
  const o = new THREE.Object3D(), q = new THREE.Color(), up = new THREE.Vector3(0, 1, 0), nv = new THREE.Vector3(), pl = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
  // L: x, y, z, tamanho, giro, [r, g, b]
  K.poe = (qual, L, g) => {
    if (!L.length) return;
    const m = new THREE.InstancedMesh(K[qual], qual == 'cap' ? matC : mat, L.length);
    o.rotation.set(0, 0, 0);
    L.forEach(([x, y, z, e, a, k], i) => (o.position.set(x, y, z), (o.rotation.y = a), o.scale.setScalar(e), o.updateMatrix(), m.setMatrixAt(i, o.matrix), k && m.setColorAt(i, q.setRGB(...k))));
    (m.computeBoundingSphere(), (m.userData.fixo = 1), (m.castShadow = MAX && qual != 'cap'), (m.receiveShadow = MAX), g.add(m));
  };
  // L: x, y, z, raio, nx, nz (inclinacao do chao)
  K.sombra = (L, g) => {
    if (!L.length) return;
    const m = new THREE.InstancedMesh(pl, ms, L.length);
    L.forEach(([x, y, z, r, nx, nz], i) => (o.position.set(x, y, z), o.quaternion.setFromUnitVectors(up, nv.set(nx, 1, nz).normalize()), o.scale.set(r, 1, r), o.updateMatrix(), m.setMatrixAt(i, o.matrix)));
    o.quaternion.identity();
    (m.computeBoundingSphere(), (m.userData.fixo = 1), (m.renderOrder = 1), g.add(m));
  };
  return K;
}
export { verde };

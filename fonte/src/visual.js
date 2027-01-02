/* Enfeites do caminhao: faixa, para-choque, farol de milha, luzes do teto, antena e frase.
   Nada tem lugar fixo: mede a lataria de cada modelo e veste por cima.
   v = { f: faixa, fc: cor da faixa, p: para-choque, m: milha, t: luzes do teto, a: antenas, s: frase } */
import * as THREE from 'three';
export const CORT = [
  ['Branco', '#efeee8'], ['Creme', '#e6dab8'], ['Areia', '#c9b083'], ['Prata', '#b4babf'], ['Cinza', '#70777b'], ['Grafite', '#33393c'], ['Preto', '#15181a'],
  ['Amarelo claro', '#f2d24a'], ['Amarelo', '#e6b01e'], ['Ouro velho', '#b98a2c'], ['Laranja', '#d9641a'], ['Coral', '#e2553d'], ['Vermelho', '#a3191a'], ['Vermelho vivo', '#d11f22'], ['Vinho', '#571422'], ['Marrom', '#5b3a25'],
  ['Rosa', '#d9658f'], ['Roxo', '#54307a'], ['Lilás', '#9a86c2'],
  ['Azul bebê', '#a9cbe0'], ['Azul claro', '#6fa9c4'], ['Azul Scania', '#1f5fa8'], ['Azul royal', '#1a3fbf'], ['Azul escuro', '#16294f'], ['Turquesa', '#1aa3b5'], ['Petróleo', '#14505a'],
  ['Verde água', '#2f9d86'], ['Verde limão', '#9fc131'], ['Verde', '#17663c'], ['Verde bandeira', '#00913f'], ['Verde musgo', '#4d5a33'], ['Verde escuro', '#123524'],
];
export const CORF = [['Branca', '#f2f1ea'], ['Amarela', '#f0b429'], ['Vermelha', '#c3261c'], ['Laranja', '#e8701a'], ['Azul', '#1f4f9a'], ['Verde', '#1c7a49'], ['Preta', '#15181a'], ['Prata', '#b4babf']];
export const FAIXAS = ['Sem faixa', 'Reta', 'Dupla', 'Onda'];
export const PCH = [['Original', ''], ['Cromado', '#dfe3e6'], ['Branco', '#efeee8'], ['Amarelo', '#e9b01c'], ['Preto', '#17191b']];
export const FRASES = ['Deus é fiel', 'Devagar também é pressa', 'Saudade não tem freio', 'Na descida, freio motor', 'Não me siga, também estou perdido', 'Orgulho de Concórdia', 'Se está lendo, está perto demais', 'Pé na estrada, fé na vida'];
// traseira alta: quanto o eixo de tras sobe, em metros
export const ALT = [0, 0.07, 0.14, 0.21, 0.28, 0.36, 0.44, 0.52, 0.61, 0.7],
  NALT = e => (e ? `${Math.round(ALT[e] * 100)} cm mais alta` : 'Original');
// para-barro: fundo, letra e filete
export const LAM = [['Sem', ''], ['Preto', '#17191a', '#f4f1e6', '#c3261c'], ['Branco', '#f1efe6', '#14294f', '#c3261c'], ['Vermelho', '#b3201c', '#ffffff', '#f0b429'], ['Azul', '#1b4a94', '#ffffff', '#f0b429'], ['Amarelo', '#edb324', '#15181a', '#15181a']];
export const FLAM = ['CONCÓRDIA SC', 'PANORAMA', 'DEUS É FIEL', 'SCANIA', 'FÉ EM DEUS', 'SAUDADE', 'BRUTO', '153'];
export const ADS = ['Nenhum', 'Brasil', 'Santa Catarina', 'Chamas', 'Estrelas', 'Touro', 'Cruz', 'Araucária', 'Raio', 'Xadrez'];
export const LED = [['Sem', ''], ['Azul', '#2f8dff'], ['Verde', '#2fe07a'], ['Vermelho', '#ff3626'], ['Âmbar', '#ffae2b'], ['Roxo', '#b04bff']];
export const PRECO = { cor: 2500, f: 700, p: 900, m: 450, t: 380, a: 150, s: 120, e: 1800, l: 260, d: 180, h: 520, k: 1400, n: 650 };
export const limpaF = t => String(t || '').replace(/[<>~|"\u0000-\u001f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 34);
export const limpaL = t => limpaF(t).slice(0, 12).trim().toUpperCase();
// para mandar pela sala: doze algarismos, a frase e a letra do para-barro (o banco aceita ate 60 letras)
const CAM = ['f', 'fc', 'p', 'm', 't', 'a', 'e', 'l', 'd', 'h', 'k', 'n'],
  QT = [4, 8, 5, 2, 2, 3, 10, 6, 10, 2, 2, 6];
export const visCod = v => (v ? CAM.map(k => v[k] || 0).join('') + '|' + limpaF(v.s) + '|' + (v.l ? limpaL(v.lt) : '') : '');
export const visLe = t => {
  const L = String(t || '').split('|'), o = {};
  // jeito antigo: sete campos
  if (L.length == 7) return visLe(L.slice(0, 6).map(q => Math.min(9, Math.abs(q | 0))).join('') + '000000|' + L[6] + '|');
  if (L.length != 3 || !/^\d{12}$/.test(L[0])) return null;
  CAM.forEach((k, i) => (o[k] = L[0][i] % QT[i]));
  return { ...o, s: limpaF(L[1]), lt: limpaL(L[2]) };
};
const MED = new Map(),
  PX_ = 0.04;
// uma passada pelos triangulos: perfil do lado, da frente, do teto e de tras
function mede(car) {
  const id = car.userData.id;
  if (MED.has(id)) return MED.get(id);
  car.updateMatrixWorld(!0);
  const inv = car.matrixWorld.clone().invert(),
    M = new THREE.Matrix4(),
    v = [0, 1, 2].map(() => new THREE.Vector3()),
    B = new THREE.Box3(),
    T = [];
  const anda = o => {
    if (!o.visible || /^(interior|forro|nome|emp|empresa|enf)$/.test(o.name) || o.isInstancedMesh) return;
    if (o.isMesh && o.geometry.attributes.position && ![].concat(o.material).every(m => m.transparent)) {
      const P = o.geometry.attributes.position, ix = o.geometry.index, n = ix ? ix.count : P.count, body = o == car.userData.body;
      M.multiplyMatrices(inv, o.matrixWorld);
      for (let i = 0; i < n; i += 3) {
        const t = [];
        for (let k = 0; k < 3; k++) { v[k].fromBufferAttribute(P, ix ? ix.getX(i + k) : i + k).applyMatrix4(M); t.push(v[k].x, v[k].y, v[k].z); }
        T.push(t, body);
      }
      body && B.expandByObject(o);
    }
    for (const c of o.children) anda(c);
  };
  anda(car);
  const it = car.userData.int || { sx: 0, dx: 0.6, fy: 1.2 };
  // corta o triangulo no plano eixo k = c e devolve os dois pontos
  const corta = (t, k, c) => {
    const o = [];
    for (let i = 0; i < 3; i++) {
      const a = i * 3, b = ((i + 1) % 3) * 3, A = t[a + k] - c, D = t[b + k] - c;
      if (A > 0 != D > 0) { const u = A / (A - D); o.push([0, 1, 2].map(q => t[a + q] + (t[b + q] - t[a + q]) * u)); }
    }
    return o.length == 2 ? o : null;
  };
  const lado = y => {
      // z da lataria ao longo do comprimento, na altura y
      const L = new Map();
      for (let i = 0; i < T.length; i += 2) {
        if (!T[i + 1]) continue;
        const s = corta(T[i], 1, y);
        if (!s || s[0][2] < 0.6) continue;
        const [a, b] = s[0][0] < s[1][0] ? s : [s[1], s[0]];
        for (let k = Math.ceil(a[0] / PX_); k <= b[0] / PX_; k++) { const u = (k * PX_ - a[0]) / (b[0] - a[0] || 1), z = a[2] + (b[2] - a[2]) * u; z > (L.get(k) ?? 0) && L.set(k, z); }
      }
      return L;
    },
    frente = y => {
      const L = new Map();
      for (let i = 0; i < T.length; i += 2) {
        const s = corta(T[i], 1, y);
        if (!s || Math.max(s[0][0], s[1][0]) < it.dx - 0.4) continue;
        const [a, b] = s[0][2] < s[1][2] ? s : [s[1], s[0]];
        for (let k = Math.ceil(a[2] / PX_); k <= b[2] / PX_; k++) { const u = (k * PX_ - a[2]) / (b[2] - a[2] || 1), x = a[0] + (b[0] - a[0]) * u; x > (L.get(k) ?? -99) && L.set(k, x); }
      }
      return L;
    };
  let tz = 0, xr = 99, x1 = -99, yt = 0;
  const teto = new Map();
  for (let i = 0; i < T.length; i += 2) {
    const t = T[i];
    for (let k = 0; k < 9; k += 3) (t[k] < xr && t[k + 1] < 1.5 && (xr = t[k]), t[k] > x1 && (x1 = t[k]));
    if (!T[i + 1]) continue;
    const s = corta(t, 2, 0.02);
    if (s) for (const p of s) { const k = Math.round(p[0] / 0.05); p[1] > (teto.get(k) ?? 0) && teto.set(k, p[1]); }
  }
  // testa do teto: de frente para tras, onde a cabine chega no alto
  const ks = [...teto.keys()].filter(k => k * 0.05 > it.sx - 0.4).sort((a, b) => b - a);
  yt = Math.max(...ks.map(k => teto.get(k)));
  const kt = ks.find(k => teto.get(k) > yt - 0.07) ?? 0;
  tz = ((lado(yt - 0.18).get(Math.round((kt * 0.05 - 0.2) / PX_)) || 0.95));
  // para-choque: a altura em que a frente mais avanca, embaixo
  let yb = 0.6, mx = -99;
  for (let y = 0.42; y < 0.86; y += 0.04) { const x = frente(y).get(Math.round(0.4 / PX_)) ?? -99; x > mx + 0.004 && ((mx = x), (yb = y)); }
  const m = { lado, frente, B, xr, x1, yb, xb: mx, teto: [kt * 0.05, teto.get(kt) || yt, tz], ya: it.fy + 0.26, cache: {} };
  m.p = (k, f) => (m.cache[k] ||= f());
  // o para-choque inteiro: sobe e desce enquanto a frente continua la
  const c = y => frente(y).get(Math.round(0.4 / PX_)) ?? -99;
  let a = yb, b = yb;
  while (a > 0.3 && c(a - 0.02) > mx - 0.05) a -= 0.02;
  while (b < 1.0 && c(b + 0.02) > mx - 0.05) b += 0.02;
  ((m.y0 = Math.max(a, yb - 0.22)), (m.y1 = Math.min(b, yb + 0.22)));
  MED.set(id, m);
  // so guarda o que ja foi medido: a lista de triangulos sai da memoria depois do primeiro uso
  setTimeout(() => ((m.lado = m.frente = null), (T.length = 0)), 0);
  for (let y = m.ya - 0.4; y < m.ya + 0.34; y += 0.02) { const k = 'l' + Math.round(y * 50); m.cache[k] = lado(Math.round(y * 50) / 50); }
  for (let i = 0; i <= 4; i++) m.cache['f' + i] = frente(m.y0 + ((m.y1 - m.y0) * i) / 4);
  return m;
}
const fita = (V, I, A, B) => {
  // liga dois perfis: A e B sao listas de pontos ou nulo onde falta lataria
  let ant = -1;
  for (let i = 0; i < A.length; i++) {
    if (!A[i] || !B[i]) { ant = -1; continue; }
    const n = V.length / 3;
    V.push(...A[i], ...B[i]);
    if (ant >= 0 && Math.abs(A[i][2] - V[ant * 3 + 2]) + Math.abs(A[i][0] - V[ant * 3]) < 0.16) I.push(ant, n, ant + 1, ant + 1, n, n + 1);
    ant = n;
  }
};
const malha = (V, I, m) => {
  const g = new THREE.BufferGeometry();
  (g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)), g.setIndex(I), g.computeVertexNormals());
  return new THREE.Mesh(g, m);
};
function chapa(t, w, h) {
  const c = document.createElement('canvas');
  ((c.width = 768), (c.height = Math.round((768 * h) / w)));
  const x = c.getContext('2d'), H = c.height;
  ((x.fillStyle = '#f1efe6'), x.fillRect(0, 0, 768, H), (x.fillStyle = '#b3261e'), x.fillRect(0, 0, 768, H * 0.09), x.fillRect(0, H * 0.91, 768, H * 0.09));
  let z = H * 0.8;
  const f = () => (x.font = `italic 800 ${z}px "Barlow Condensed","Arial Narrow",Arial`);
  f();
  while (x.measureText(t).width > 720 && z > 14) ((z -= 2), f());
  ((x.fillStyle = '#14294f'), (x.textAlign = 'center'), (x.textBaseline = 'middle'), x.fillText(t, 384, H * 0.53));
  const q = new THREE.CanvasTexture(c);
  ((q.colorSpace = THREE.SRGBColorSpace), (q.anisotropy = 4));
  return q;
}
// placa com a frase, virada para tras, na ponta do que for passado
export function frase(o, t) {
  t = limpaF(t);
  if (!t) return null;
  o.updateMatrixWorld(!0);
  const inv = o.matrixWorld.clone().invert(), P = new THREE.Vector3();
  let x = 99;
  o.traverse(q => {
    if (!q.isMesh || !q.visible || q.isInstancedMesh || !q.geometry.attributes.position) return;
    const p = q.geometry.attributes.position;
    for (let i = 0; i < p.count; i += 2) (P.fromBufferAttribute(p, i).applyMatrix4(q.matrixWorld).applyMatrix4(inv), P.x < x && P.y > 0.35 && P.y < 1.3 && (x = P.x));
  });
  const w = 1.9, h = 0.2,
    m = new THREE.Mesh(new THREE.BoxGeometry(0.02, h, w), [1, 0, 0, 0, 0, 0].map((_, i) => (i == 1 ? new THREE.MeshStandardMaterial({ map: chapa(t, w, h), roughness: 0.6 }) : new THREE.MeshStandardMaterial({ color: '#d9d6ca', roughness: 0.7 }))));
  (m.position.set(x - 0.015, 0.66, 0), (m.name = 'enf'), (m.raycast = () => {}), o.add(m));
  return m;
}
export function enfeita(car, v, semFrase) {
  if (!v) return null;
  for (const q of car.children.filter(q => q.name == 'enf')) q.removeFromParent();
  const M = mede(car),
    G = new THREE.Group(),
    pad = (c, r = 0.45, m = 0.05) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, side: THREE.DoubleSide, polygonOffset: !0, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }),
    add = (geo, mat, x, y, z) => { const q = new THREE.Mesh(geo, mat); (q.position.set(x, y, z), G.add(q)); return q; };
  G.name = 'enf';
  if (v.f) {
    const V = [], I = [],
      Y = M.ya,
      x0 = M.B.min.x, x1 = M.B.max.x,
      // altura de cada tira conforme a posicao no comprimento
      on = u => 0.1 * Math.sin((u - 0.15) * Math.PI * 1.25),
      TI = [[], [[-0.02, 0.13, 0]], [[0.04, 0.1, 0], [-0.08, 0.04, 0]], [[0.02, 0.13, 1], [-0.1, 0.035, 1]]][v.f];
    for (const [dy, h, o] of TI)
      for (const s of [1, -1]) {
        const lin = [0, 1].map(e => {
          const L = [];
          for (let k = Math.ceil(x0 / PX_); k <= x1 / PX_; k++) {
            const x = k * PX_, y = Y + dy + (o ? on((x - x0) / (x1 - x0)) : 0) + (e ? h / 2 : -h / 2),
              a = Math.floor(y * 50), A = M.cache['l' + a], B = M.cache['l' + (a + 1)],
              za = A && A.get(k), zb = B && B.get(k);
            L.push(za && zb && Math.abs(za - zb) < 0.012 ? [x, y, s * (za + (zb - za) * (y * 50 - a) + 0.004)] : null);
          }
          return L;
        });
        fita(V, I, lin[0], lin[1]);
      }
    I.length && G.add(malha(V, I, pad((CORF[v.fc || 0] || CORF[0])[1])));
  }
  if (v.p && PCH[v.p]) {
    const V = [], I = [], zs = [...M.cache.f2.keys()], a = Math.min(...zs), b = Math.max(...zs),
      L = [0, 1, 2, 3, 4].map(i => { const o = []; for (let k = a; k <= b; k++) { const x = M.cache['f' + i].get(k); o.push(x > M.xb - 0.45 ? [x + 0.006, M.y0 + ((M.y1 - M.y0) * i) / 4, k * PX_] : null); } return o; });
    for (let i = 0; i < 4; i++) fita(V, I, L[i], L[i + 1]);
    I.length && G.add(malha(V, I, v.p == 1 ? pad('#e4e8ea', 0.12, 1) : pad(PCH[v.p][1], 0.4)));
  }
  const pr = () => new THREE.MeshStandardMaterial({ color: '#17191b', roughness: 0.5, metalness: 0.3 }),
    cr = () => new THREE.MeshStandardMaterial({ color: '#dfe3e6', roughness: 0.15, metalness: 1 });
  if (v.m) {
    const c = new THREE.CylinderGeometry(0.085, 0.06, 0.09, 20).rotateZ(-Math.PI / 2), l = new THREE.CylinderGeometry(0.074, 0.074, 0.012, 20).rotateZ(-Math.PI / 2),
      lm = new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#ffd970', emissiveIntensity: 0.55, roughness: 0.2 }), cm = cr();
    for (const z of [-0.62, 0.62]) {
      const x = (M.cache.f4.get(Math.round(z / PX_)) ?? M.xb) + 0.02, y = M.y1 + 0.075;
      (add(c, cm, x, y, z), add(l, lm, x + 0.048, y, z), add(new THREE.CylinderGeometry(0.012, 0.012, 0.09, 8), cm, x - 0.02, y - 0.07, z));
    }
  }
  const [tx, ty, tz] = M.teto;
  if (v.t) {
    const lm = new THREE.MeshStandardMaterial({ color: '#ffb02e', emissive: '#ff8a00', emissiveIntensity: 0.8, roughness: 0.35 }), g = new THREE.CapsuleGeometry(0.026, 0.07, 4, 10).rotateX(Math.PI / 2), b = new THREE.BoxGeometry(0.09, 0.02, 0.16), pm = pr();
    for (const k of [-1, -0.5, 0, 0.5, 1]) {
      const z = k * (tz - 0.2), y = ty - 0.02 - 0.05 * k * k;
      (add(b, pm, tx - 0.1, y + 0.025, z), add(g, lm, tx - 0.09, y + 0.05, z));
    }
  }
  // antena do PX: presa no para-choque, longa, caindo para a frente como vara de pesca
  if (v.a) {
    const cu = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.5, 1.25, 0), new THREE.Vector3(1.45, 2.05, 0)),
      g = new THREE.TubeGeometry(cu, 18, 0.0085, 6), po = new THREE.SphereGeometry(0.02, 10, 8), b = new THREE.CylinderGeometry(0.03, 0.036, 0.07, 12),
      mo = new THREE.CylinderGeometry(0.021, 0.021, 0.16, 10).translate(0, 0.08, 0).rotateZ(-0.38), m = new THREE.MeshStandardMaterial({ color: '#eef0f0', roughness: 0.3, metalness: 0.4 }), pm = pr();
    for (const s of v.a > 1 ? [-1, 1] : [1]) {
      let k = Math.round(1.02 / PX_), x;
      for (; k > 8 && (x = M.cache.f4.get(s * k)) == null; k--);
      x = Math.min(x ?? M.xb, M.xb) - 0.06;
      const y = M.y1 + 0.03, z = s * (k * PX_ - 0.06);
      (add(b, pm, x, y, z), add(mo, pm, x, y + 0.03, z), add(g, m, x + 0.055, y + 0.17, z), add(po, pm, x + 0.055 + 1.45, y + 0.17 + 2.05, z));
    }
  }
  // cornetas cromadas no teto, viradas para a frente
  if (v.h) {
    const cm = cr(), pm = pr(), g = new THREE.LatheGeometry([[0.018, 0], [0.02, 0.3], [0.03, 0.44], [0.055, 0.54], [0.085, 0.58]].map(q => new THREE.Vector2(...q)), 18).rotateZ(-Math.PI / 2);
    cm.side = THREE.DoubleSide;
    for (const [z, k] of [[0.34, 1], [0.52, 0.8], [-0.34, 1], [-0.52, 0.8]]) {
      const q = add(g, cm, tx - 0.95, ty + 0.13, z);
      (q.scale.set(k, 1, 1), add(new THREE.BoxGeometry(0.05, 0.12, 0.05), pm, tx - 0.8, ty + 0.05, z));
    }
  }
  // climatizador de teto
  if (v.k) {
    const w = new THREE.MeshStandardMaterial({ color: '#eceeea', roughness: 0.5 }), pm = pr(), x = tx - (v.h ? 1.3 : 0.75);
    const g = new THREE.Shape();
    (g.moveTo(-0.36, 0), g.lineTo(0.42, 0), g.quadraticCurveTo(0.36, 0.13, 0.16, 0.19), g.lineTo(-0.26, 0.21), g.quadraticCurveTo(-0.36, 0.2, -0.36, 0.1), g.closePath());
    add(new THREE.ExtrudeGeometry(g, { depth: 0.74, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }), w, x, ty - 0.01, -0.37);
    for (let i = 0; i < 4; i++) add(new THREE.BoxGeometry(0.014, 0.014, 0.6), pm, x - 0.395, ty + 0.05 + i * 0.035, 0);
  }
  // luz por baixo do chassi
  if (v.n && LED[v.n]) {
    const c = LED[v.n][1], R_ = car.userData.wheels.map(w => w.position.x), a = Math.min(...R_) + 0.75, b = Math.max(...R_) - 0.75,
      lm = new THREE.MeshBasicMaterial({ color: c }), hm = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending, map: brilho() });
    for (const z of [-1, 1]) b > a && add(new THREE.BoxGeometry(b - a, 0.025, 0.03), lm, (a + b) / 2, 0.5, z * 0.98);
    b > a && add(new THREE.PlaneGeometry(b - a + 1.6, 3.9).rotateX(-Math.PI / 2), hm, (a + b) / 2, 0.035, 0);
  }
  if (v.d) cola(G, M, v.d, car);
  G.traverse(o => (o.raycast = () => {}));
  (car.add(G), v.s && !semFrase && frase(car, v.s));
  if (v.l) lameira(car, v, lamX(car));
  empina(car, v.e);
  return G;
}
/* ---- traseira alta ---- a carroceria gira em volta do eixo da frente e as rodas descem de volta para o chao */
export function empina(car, e) {
  const W = car.userData.wheels, h = ALT[e || 0] || 0;
  if (!W || !W.length || (!h && !car.userData.emp)) return;
  const xs = W.map(w => w.position.x), xf = Math.max(...xs), tr = xs.filter(x => x < xf - 1), xt = tr.reduce((a, b) => a + b, 0) / (tr.length || 1),
    p = tr.length ? -h / (xf - xt) : 0;
  car.userData.emp = h ? { p, h: -xf * p } : null;
  apruma(car);
}
// carro parado (oficina, revenda, patio): na estrada quem faz isso sao as molas
export function apruma(car) {
  const e = car.userData.emp || { p: 0, h: 0 };
  ((car.rotation.z = e.p), (car.position.y = e.h));
  for (const w of car.userData.wheels) { const u = w.userData; ((u.y0 ??= w.position.y), (w.position.y = u.y0 - e.h - w.position.x * e.p)); }
}
let BR_ = null;
function brilho() {
  if (BR_) return BR_;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d'), I = x.createImageData(64, 64);
  for (let i = 0; i < 4096; i++) { const u = Math.abs((i % 64) / 31.5 - 1), v = Math.abs(((i / 64) | 0) / 31.5 - 1), a = Math.max(0, 1 - Math.hypot(Math.max(0, u - 0.6) / 0.4, v)); ((I.data[i * 4] = I.data[i * 4 + 1] = I.data[i * 4 + 2] = 255 * a * a), (I.data[i * 4 + 3] = 255)); }
  x.putImageData(I, 0, 0);
  return (BR_ = new THREE.CanvasTexture(c));
}
/* ---- para-barro com letra, atras das rodas de tras ---- */
const lamX = car => { const W = car.userData.wheels, a = W.reduce((m, w) => (w.position.x < m.position.x ? w : m), W[0]); return a.position.x - (a.userData.R || car.userData.wheelR || 0.5) - 0.13; };
export function lameira(o, v, x) {
  const L = LAM[v.l];
  if (!L || !L[1]) return;
  const c = document.createElement('canvas'), w = 0.62, h = 0.6;
  ((c.width = 512), (c.height = 496));
  const g = c.getContext('2d'), t = limpaL(v.lt), pal = t.split(' '), li = pal.length > 1 ? [pal.slice(0, Math.ceil(pal.length / 2)).join(' '), pal.slice(Math.ceil(pal.length / 2)).join(' ')] : [t];
  ((g.fillStyle = L[1]), g.fillRect(0, 0, 512, 496), (g.fillStyle = L[3]), g.fillRect(0, 400, 512, 26), g.fillRect(0, 440, 512, 10));
  ((g.fillStyle = L[2]), (g.textAlign = 'center'), (g.textBaseline = 'middle'));
  li.forEach((q, i) => {
    let z = li.length > 1 ? 170 : 220;
    const f = () => (g.font = `800 ${z}px "Barlow Condensed","Arial Narrow",Arial`);
    for (f(); g.measureText(q).width > 470 && z > 20; z -= 4) f();
    g.fillText(q, 256, li.length > 1 ? 120 + i * 165 : 205);
  });
  const k = new THREE.CanvasTexture(c);
  ((k.colorSpace = THREE.SRGBColorSpace), (k.anisotropy = 4));
  const lado = new THREE.MeshStandardMaterial({ color: '#17191a', roughness: 0.9 }), mt = [lado, new THREE.MeshStandardMaterial({ map: k, roughness: 0.75 }), lado, lado, lado, lado],
    ge = new THREE.BoxGeometry(0.016, h, w), fe = new THREE.BoxGeometry(0.03, 0.05, w + 0.05), fm = new THREE.MeshStandardMaterial({ color: '#c9ced1', roughness: 0.3, metalness: 0.8 }),
    G = new THREE.Group();
  for (const s of [-1, 1]) {
    const q = new THREE.Mesh(ge, mt), b = new THREE.Mesh(fe, fm);
    (q.position.set(x, 0.47, s * 0.95), b.position.set(x, 0.79, s * 0.95), G.add(q, b));
  }
  ((G.name = 'enf'), G.traverse(q => (q.raycast = () => {})), o.add(G));
}
/* ---- adesivo da porta ---- acompanha a curva da lataria */
const DES = {
  1(g) {
    ((g.fillStyle = '#00913f'), g.fillRect(8, 40, 240, 168), (g.fillStyle = '#ffcb00'), g.beginPath(), g.moveTo(128, 54), g.lineTo(234, 124), g.lineTo(128, 194), g.lineTo(22, 124), g.fill());
    ((g.fillStyle = '#1b2f7a'), g.beginPath(), g.arc(128, 124, 42, 0, 7), g.fill(), (g.strokeStyle = '#fff'), (g.lineWidth = 8), g.beginPath(), g.arc(112, 190, 70, -1.95, -0.62), g.stroke());
  },
  2(g) {
    ((g.fillStyle = '#d4202a'), g.fillRect(8, 40, 240, 168), (g.fillStyle = '#fff'), g.fillRect(8, 96, 240, 56), (g.fillStyle = '#3f9d4b'), g.beginPath(), g.moveTo(128, 48), g.lineTo(226, 124), g.lineTo(128, 200), g.lineTo(30, 124), g.fill());
    ((g.fillStyle = '#f4f1e6'), g.beginPath(), g.arc(128, 124, 34, 0, 7), g.fill(), (g.fillStyle = '#d4202a'), est(g, 128, 124, 28));
  },
  3(g) {
    const f = (k, c) => { ((g.fillStyle = c), g.beginPath(), g.moveTo(250, 128 - 88 * k), g.bezierCurveTo(190, 110 - 70 * k, 150, 60, 60 - 50 * k + 50, 78 - 20 * k), g.bezierCurveTo(130, 92, 120, 112, 60 - 52 * k + 50, 124), g.bezierCurveTo(120, 130, 130, 150, 80 - 50 * k + 40, 182 + 14 * k), g.bezierCurveTo(160, 180, 190, 160, 250, 128 + 88 * k), g.closePath(), g.fill()); };
    (f(1, '#b3190f'), f(0.74, '#ec6a12'), f(0.46, '#ffc52e'));
  },
  4(g) { ((g.fillStyle = '#f0b429'), est(g, 70, 150, 50), est(g, 140, 104, 40), est(g, 196, 66, 30), est(g, 232, 36, 20)); },
  5(g) {
    // cabeca de touro
    ((g.fillStyle = '#15181a'), g.beginPath(), g.moveTo(128, 232), g.bezierCurveTo(92, 226, 96, 170, 82, 128), g.bezierCurveTo(50, 122, 20, 96, 14, 40), g.bezierCurveTo(40, 82, 74, 88, 100, 84), g.quadraticCurveTo(128, 74, 156, 84), g.bezierCurveTo(182, 88, 216, 82, 242, 40), g.bezierCurveTo(236, 96, 206, 122, 174, 128), g.bezierCurveTo(160, 170, 164, 226, 128, 232), g.fill());
    ((g.fillStyle = '#f0b429'), g.beginPath(), g.ellipse(106, 134, 11, 6, 0.5, 0, 7), g.ellipse(150, 134, 11, 6, -0.5, 0, 7), g.fill(), (g.strokeStyle = '#f0b429'), (g.lineWidth = 7), g.beginPath(), g.arc(128, 212, 18, 0.2, 2.94), g.stroke());
  },
  6(g) { ((g.fillStyle = '#f4f1e6'), g.fillRect(106, 16, 44, 224), g.fillRect(50, 70, 156, 44), (g.fillStyle = '#b98a2c'), g.fillRect(114, 24, 28, 208), g.fillRect(58, 78, 140, 28)); },
  7(g) {
    // araucaria
    ((g.fillStyle = '#4a3422'), g.fillRect(119, 70, 18, 172), (g.strokeStyle = '#1f6b3a'), (g.lineWidth = 15), (g.lineCap = 'round'));
    for (const [y, w] of [[98, 104], [72, 86], [46, 58]]) (g.beginPath(), g.moveTo(128 - w, y - 26), g.quadraticCurveTo(128 - w * 0.5, y + 22, 128, y + 8), g.quadraticCurveTo(128 + w * 0.5, y + 22, 128 + w, y - 26), g.stroke());
  },
  8(g) { ((g.fillStyle = '#15181a'), g.beginPath()); const P = [[250, 30], [110, 92], [142, 118], [8, 226], [166, 150], [130, 126]]; (P.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))), g.fill(), (g.strokeStyle = '#ffc52e'), (g.lineWidth = 9), (g.lineJoin = 'round'), g.closePath(), g.stroke()); },
  9(g) { for (let y = 0; y < 5; y++) for (let x = 0; x < 9; x++) ((g.fillStyle = (x + y) % 2 ? '#15181a' : '#f4f1e6'), (g.globalAlpha = Math.min(1, (x + 1.5) / 5)), g.fillRect(x * 28 + 2, 58 + y * 28, 28, 28)); g.globalAlpha = 1; },
};
function est(g, x, y, r) {
  g.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.42 : r; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); }
  (g.closePath(), g.fill());
}
function cola(G, M, d, car) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  DES[d] && DES[d](g);
  const k = new THREE.CanvasTexture(c);
  ((k.colorSpace = THREE.SRGBColorSpace), (k.anisotropy = 4));
  // no meio da porta; se ali tem o brasao da empresa, o adesivo entra no lugar dele
  const it = car.userData.int || { sx: 0, dx: 0.6 };
  let xc = it.sx + 0.16, yc = M.ya - 0.16;
  car.traverse(q => q.userData.bra && q.position.x > 0.5 && ((xc = q.position.x), (yc = q.position.y), (q.visible = false)));
  const w = 0.46, h = 0.46, nx = 12, ny = 11, y0 = Math.min(M.ya - 0.13, Math.max(M.ya - 0.39, yc - h / 2)), mt = new THREE.MeshStandardMaterial({ map: k, roughness: 0.5, transparent: !0, alphaTest: 0.3, side: THREE.DoubleSide, polygonOffset: !0, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  for (const s of [1, -1]) {
    const V = [], U = [], I = [];
    for (let j = 0; j <= ny; j++)
      for (let i = 0; i <= nx; i++) {
        const x = xc - w / 2 + (w * i) / nx, y = y0 + (h * j) / ny, L = M.cache['l' + Math.round(y * 50)], z = (L && L.get(Math.round(x / PX_))) || 1;
        (V.push(x, y, s * (z + 0.006)), U.push(i / nx, j / ny));
      }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, e = a + nx + 1; I.push(a, b, e, b, e + 1, e); }
    const q = malha(V, I, mt);
    (q.geometry.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)), G.add(q));
  }
}
/* ---- tela: ve antes, paga no fim ---- */
/* parte: 'cor' = pintura e enfeites; 'mola' = feixe de molas e altura da rabeta */
export function telaVisual(X, volta, parte = 'cor') {
  const { folha, topo, ev, diz, din } = X,
    c = X.C,
    de = { cor: c.cor, corNova: c.corNova, vis: { ...(c.vis || {}) } },
    n = { cor: c.corNova || c.cor, ...(c.vis || {}) },
    esc = t => String(t).replace(/[&<>"']/g, q => '&#' + q.charCodeAt(0) + ';'),
    total = () => {
      let t = n.cor != (de.corNova || de.cor) ? PRECO.cor : 0;
      for (const k of ['f', 'p', 'm', 't', 'a', 's', 'e', 'l', 'd', 'h', 'k', 'n']) if ((n[k] || 0) != (de.vis[k] || 0) || (k == 'f' && n.f && (n.fc || 0) != (de.vis.fc || 0)) || (k == 'l' && n.l && (n.lt || '') != (de.vis.lt || ''))) n[k] && (t += PRECO[k] * (k == 'a' ? n.a : 1));
      return t;
    },
    poeT = q => {
      (q.cor != (c.corNova || c.cor) && ((c.cor = q.cor), delete c.corNova), (c.vis = { f: q.f || 0, fc: q.fc || 0, p: q.p || 0, m: q.m || 0, t: q.t || 0, a: q.a || 0, s: q.s || '', e: q.e || 0, l: q.l || 0, lt: q.lt || '', d: q.d || 0, h: q.h || 0, k: q.k || 0, n: q.n || 0 }));
    },
    sai = () => {
      sh_.onscroll = null;
      ((c.cor = de.cor), de.corNova ? (c.corNova = de.corNova) : delete c.corNova, (c.vis = de.vis), X.poe(c), volta());
    },
    bola = (id, k, on) => `<button id="${id}" class="cr${on ? ' on' : ''}" aria-label="${k[0]}" style="background:${k[1]}!important"></button>`,
    op = (id, t, on) => `<button class="it${on ? ' on' : ''}" id="${id}"><div><b>${t}</b></div></button>`;
  let sc = 0, foco = '', calma = 0;
  const sh_ = document.getElementById('sh'),
    OND = { cor: 'cor', f: 'f', fc: 'f', p: 'p', l: 'l', lt: 'l', d: 'd', h: 'h', k: 'h', t: 'h', n: 'n', m: 'm', a: 'a', s: 's' };
  // pecas de mola que mudam como ele anda: ficam junto da altura
  const PM = [['feixe', 'Feixe de molas reforçado', 'Mais lâminas. Deita menos na curva quando está carregado.', 1700], ['bolsa', 'Suspensão a ar', 'Balança menos e a carga sofre metade nas pancadas.', 3200]];
  function molas(t) {
    const T = X.tn(c), I = T.i, O = T.o, e = n.e || 0;
    folha(
      `<div class="sec" data-k="e">Altura da rabeta<small>${din(PRECO.e)}</small></div><div class="ln"><span>Traseira</span><b id="veN">${NALT(e)}</b></div><input type="range" id="veR" min="0" max="${ALT.length - 1}" step="1" value="${e}" aria-label="Altura da rabeta" style="width:100%;height:44px"><div class="ln"><span>Original</span><b>No talo</b></div>
      <div class="sec">Molas</div>${PM.map(([k, a, d, v]) => `<button class="it${I[k] ? ' on' : ''}" id="pm_${k}"><div><b>${a}</b><small>${d}</small></div><b>${I[k] ? 'No caminhão' : O[k] ? 'Guardado' : din(v)}</b></button>`).join('')}
      <div class="pe g2"><button id="vis0" class="l big">Desistir</button><button id="vis1" class="p big">${t ? `Fazer por ${din(t)}` : 'Pronto'}</button></div>`,
    );
    const h = {
      vis0: sai,
      vis1() {
        if (X.S.m < t) return diz(`Falta ${din(t - X.S.m)}.`, 4);
        ((X.S.m -= t), poeT(n), X.guarda(), X.grana(), X.ef(t ? 'vitoria' : 'encaixa'), (sh_.onscroll = null), X.foco('cor'), volta());
      },
    };
    for (const [k, a, , v] of PM)
      h['pm_' + k] = () => {
        if (I[k]) I[k] = 0;
        else {
          if (!O[k]) {
            if (X.S.m < v) return diz(`Falta ${din(v - X.S.m)}.`, 4);
            ((X.S.m -= v), (O[k] = 1));
          }
          for (const [q] of PM) I[q] = q == k ? 1 : 0;
        }
        (X.ef('torque'), X.grana(), diz(I[k] ? `${a}: montado.` : `${a}: tirado e guardado.`, 3), mostra(0));
      };
    ev(h);
    const b = document.getElementById('veR');
    b.oninput = () => ((n.e = +b.value), (document.getElementById('veN').textContent = NALT(n.e)), X.car && empina(X.car, n.e));
    b.onchange = () => ((n.e = +b.value), mostra(1), X.foco('e'));
    foco != 'e' && X.foco((foco = 'e'));
  }
  const mostra = refaz => {
    const el = document.getElementById('sh');
    refaz && (sc = el.scrollTop);
    if (refaz) (poeT(n), X.poe(c));
    const t = total();
    topo(parte == 'mola' ? 'Feixe de molas e rabeta' : 'Pintura e visual', c.nome, sai);
    if (parte == 'mola') return molas(t);
    folha(
      `<div class="sec" data-k="cor">Cor<small>${din(PRECO.cor)}</small></div><div class="crs">${CORT.map((k, i) => bola('vk' + i, k, n.cor == k[1])).join('')}</div><label class="it" style="display:flex;align-items:center;gap:12px;margin-top:10px"><div style="flex:1"><b>Outra cor</b><small>Escolha qualquer uma na paleta</small></div><input id="vkX" type="color" value="${/^#[0-9a-f]{6}$/i.test(n.cor) ? n.cor : '#1f5fa8'}" aria-label="Outra cor" style="width:64px;height:44px;padding:0;border:0;background:none"></label>
      <div class="sec" data-k="f">Faixa na porta<small>${din(PRECO.f)}</small></div><div class="op">${FAIXAS.map((k, i) => op('vf' + i, k, (n.f || 0) == i)).join('')}</div>${n.f ? `<div class="crs" style="margin-top:12px">${CORF.map((k, i) => bola('vc' + i, k, (n.fc || 0) == i)).join('')}</div>` : ''}
      <div class="sec" data-k="p">Para-choque<small>${din(PRECO.p)}</small></div><div class="op dois">${PCH.map((k, i) => op('vp' + i, k[0], (n.p || 0) == i)).join('')}</div>
      <div class="sec" data-k="l">Para-barro com escrita<small>${din(PRECO.l)}</small></div><div class="op">${LAM.map((k, i) => op('vl' + i, k[0], (n.l || 0) == i)).join('')}</div>${n.l ? `<input id="vlT" class="cod" style="height:52px;font-size:18px;font-weight:600;font-family:inherit;margin:12px 0 10px;letter-spacing:0" maxlength="12" autocomplete="off" placeholder="Até 12 letras" value="${esc(n.lt || '')}"><div class="op dois">${FLAM.map((k, i) => op('vz' + i, k, n.lt == k)).join('')}</div>` : ''}
      <div class="sec" data-k="d">Adesivo na porta<small>${din(PRECO.d)}</small></div><div class="op">${ADS.map((k, i) => op('vd' + i, k, (n.d || 0) == i)).join('')}</div>
      <div class="sec" data-k="h">No teto</div><button class="it${n.h ? ' on' : ''}" id="vh"><div><b>Cornetas cromadas</b></div><b>${din(PRECO.h)}</b></button><button class="it${n.k ? ' on' : ''}" id="vq"><div><b>Climatizador</b></div><b>${din(PRECO.k)}</b></button>
      <div class="sec" data-k="n">Luz embaixo do caminhão<small>${din(PRECO.n)}</small></div><div class="op">${LED.map((k, i) => op('vn' + i, k[0], (n.n || 0) == i)).join('')}</div>
      <div class="sec" data-k="m">Luzes</div><button class="it${n.m ? ' on' : ''}" id="vm"><div><b>Farol de milha</b></div><b>${din(PRECO.m)}</b></button><button class="it${n.t ? ' on' : ''}" id="vt"><div><b>Luzes no teto</b></div><b>${din(PRECO.t)}</b></button>
      <div class="sec" data-k="a">Antena do PX<small>${din(PRECO.a)} cada</small></div><div class="op">${['Nenhuma', 'Uma', 'Duas'].map((k, i) => op('va' + i, k, (n.a || 0) == i)).join('')}</div>
      <div class="sec" data-k="s">Frase no para-choque de trás<small>${din(PRECO.s)}</small></div><input id="vsT" class="cod" style="height:52px;font-size:18px;font-weight:600;font-family:inherit;margin:0 0 10px;letter-spacing:0;text-transform:none" maxlength="34" autocomplete="off" placeholder="Escreva a sua frase" value="${esc(n.s || '')}"><button class="it" id="vsO"><div><b>Ver a frase no caminhão</b></div></button>${FRASES.map((k, i) => op('vs' + i, k, n.s == k)).join('')}${n.s ? op('vsN', 'Tirar a frase') : ''}
      <div class="pe g2"><button id="vis0" class="l big">Desistir</button><button id="vis1" class="p big">${t ? `Fazer por ${din(t)}` : 'Pronto'}</button></div>`,
    );
    document.getElementById('sh').scrollTop = sc;
    // a camera vai para a parte que esta sendo mexida, e acompanha quem rola a lista
    sh_.onscroll = () => {
      if (performance.now() < calma) return;
      const y = sh_.getBoundingClientRect().top + 110;
      let k = 'cor';
      for (const q of sh_.querySelectorAll('.sec[data-k]')) q.getBoundingClientRect().top < y && (k = q.dataset.k);
      if (sh_.scrollTop > 40 && sh_.scrollTop + sh_.clientHeight > sh_.scrollHeight - 6) k = 's';
      k != foco && X.foco((foco = k));
    };
    const muda = o => () => (Object.assign(n, o), (foco = OND[Object.keys(o)[0]] || 'cor'), (calma = performance.now() + 700), mostra(1), X.foco(foco)),
      h = {
        vis0: sai,
        vm: muda({ m: n.m ? 0 : 1 }),
        vt: muda({ t: n.t ? 0 : 1 }),
        vh: muda({ h: n.h ? 0 : 1 }),
        vq: muda({ k: n.k ? 0 : 1 }),
        vsN: muda({ s: '' }),
        vsO: () => muda({ s: limpaF(document.getElementById('vsT').value) })(),
        vis1() {
          const s = limpaF(document.getElementById('vsT').value);
          if (s != (n.s || '')) return (muda({ s })(), diz('Confira a frase e toque de novo.', 3));
          const q = document.getElementById('vlT');
          if (q && limpaL(q.value) != (n.lt || '')) return (muda({ lt: limpaL(q.value) })(), diz('Confira o para-barro e toque de novo.', 3));
          const t = total();
          if (X.S.m < t) return diz(`Falta ${din(t - X.S.m)}.`, 4);
          ((X.S.m -= t), poeT(n), X.guarda(), X.grana(), X.ef(t ? 'vitoria' : 'encaixa'), (sh_.onscroll = null), X.foco('cor'), volta());
        },
      };
    CORT.forEach((k, i) => (h['vk' + i] = muda({ cor: k[1] })));
    FAIXAS.forEach((_, i) => (h['vf' + i] = muda({ f: i })));
    CORF.forEach((_, i) => (h['vc' + i] = muda({ fc: i })));
    LAM.forEach((_, i) => (h['vl' + i] = muda({ l: i, lt: n.lt || FLAM[0] })));
    FLAM.forEach((k, i) => (h['vz' + i] = muda({ lt: k })));
    ADS.forEach((_, i) => (h['vd' + i] = muda({ d: i })));
    LED.forEach((_, i) => (h['vn' + i] = muda({ n: i })));
    PCH.forEach((_, i) => (h['vp' + i] = muda({ p: i })));
    [0, 1, 2].forEach(i => (h['va' + i] = muda({ a: i })));
    FRASES.forEach((k, i) => (h['vs' + i] = muda({ s: k })));
    ev(h);
    const vx = document.getElementById('vkX');
    vx && (vx.onchange = () => muda({ cor: vx.value })());
  };
  mostra(0);
  parte != 'mola' && X.foco((foco = 'cor'));
}
/* Quem junta o caminhao inteiro numa malha so perde as pecas pequenas e a placa:
   tira os enfeites antes de juntar e devolve depois, no mesmo lugar */
export function destaca(raiz) {
  const L = [];
  (raiz.updateMatrixWorld(!0), raiz.traverse(q => q.name == 'enf' && L.push(q)));
  for (const q of L) (q.matrixWorld.decompose(q.position, q.quaternion, q.scale), q.removeFromParent());
  return L;
}

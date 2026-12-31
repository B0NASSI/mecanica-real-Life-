/* Cabine do Scania P 93, copiada da foto de uma cabine real: painel preto numa peca so,
   que dobra para o lado do motorista, blocos de teclas, console baixo e alavanca com coifa.
   x para a frente, y para cima, z para a direita. */
import * as THREE from 'three';
const PI = Math.PI,
  GR = '#565551', // plastico
  MD = '#2b2d2f', // blocos encaixados
  PT = '#121314',
  LN = '#6f7375';
let tw = null,
  gr = null,
  marca = null;
const tela = (w, h, f) => {
    const c = document.createElement('canvas');
    ((c.width = w), (c.height = h), f(c.getContext('2d'), w, h));
    const t = new THREE.CanvasTexture(c);
    return ((t.colorSpace = THREE.SRGBColorSpace), (t.wrapS = t.wrapT = THREE.RepeatWrapping), t);
  },
  // tecido cinza salpicado do banco
  tweed = () =>
    (tw ||= tela(256, 256, (c, w, h) => {
      ((c.fillStyle = '#8b8379'), c.fillRect(0, 0, w, h));
      const K = ['#4d4842', '#b5ab9d', '#6a6f7c', '#8d5f4e', '#3a3733', '#c9c0b2'];
      for (let y = 0; y < h; y += 3) for (let x = (y % 2) * 2; x < w; x += 4) Math.random() < 0.62 && ((c.fillStyle = K[(Math.random() * 6) | 0]), c.fillRect(x, y, 3, 2));
    })),
  // granulado do plastico
  grao = () =>
    (gr ||= tela(128, 128, (c, w, h) => {
      ((c.fillStyle = '#808080'), c.fillRect(0, 0, w, h));
      for (let i = 0; i < 2600; i++) ((c.fillStyle = Math.random() < 0.5 ? '#9a9a9a' : '#666'), c.fillRect(Math.random() * w, Math.random() * h, 2, 2));
    }));
// cubo do volante: nome em relevo e o emblema redondo
export const cubo93 = () =>
  (marca ||= tela(512, 256, (c, w, h) => {
    ((c.fillStyle = '#232527'), c.fillRect(0, 0, w, h), (c.textAlign = 'center'), (c.textBaseline = 'middle'), (c.font = '800 76px Arial'));
    ((c.letterSpacing = '6px'), (c.fillStyle = '#0c0d0e'), c.fillText('SCANIA', w / 2, 163), (c.fillStyle = '#5d6164'), c.fillText('SCANIA', w / 2 + 2, 166));
    ((c.fillStyle = '#c9ced0'), c.beginPath(), c.arc(372, 66, 35, 0, 7), c.fill(), (c.fillStyle = '#1f3f8f'), c.beginPath(), c.arc(372, 66, 30, 0, 7), c.fill());
    ((c.fillStyle = '#c9342b'), c.beginPath(), c.moveTo(352, 52), c.lineTo(392, 52), c.lineTo(384, 82), c.lineTo(372, 90), c.lineTo(360, 82), c.fill());
  }));

export function cabine93(H) {
  const { o, i, r, u, f, m, p, d, R, mostrador, rbox, N } = H,
    y = i.dx,
    v = i.dy,
    T = i.w,
    S = i.fy,
    E = r.z,
    TI = 0.32, // inclinacao da face
    GI = -0.42, // quanto a parte direita vira para o motorista
    XF = y - 0.15,
    YF = v - 0.055,
    ZQ = E + 0.45, // onde o painel dobra
    LB = 0.66,
    HF = 0.27;
  // ponto da face: s ao longo, a altura a partir do meio
  const cs = Math.cos(GI),
    sn = Math.sin(GI),
    fora = (z, dx, h) => [XF + dx, h, z],
    dir = (s, dx, h) => [XF + sn * s + cs * dx, h, ZQ + cs * s - sn * dx],
    alt = YF + HF / 2,
    bai = YF - HF / 2,
    cur = Math.tan(TI) * (HF / 2),
    par = y + 0.36;
  /* ---- casca: topo ate o vidro, quina, face, dobra de baixo ---- */
  const col = [];
  for (const z of [-T - 0.06, -T + 0.12, -0.45, -0.25, ZQ - 0.03]) col.push([[par, alt - 0.02, z], fora(z, cur + 0.035, alt + 0.018), fora(z, cur + 0.008, alt + 0.012), fora(z, cur - 0.004, alt - 0.004), fora(z, -cur, bai), fora(z, -cur + 0.02, bai - 0.02), fora(z, 0.13, bai - 0.05)]);
  for (const s of [0.03, LB * 0.5, LB]) col.push([[par, alt - 0.02, ZQ + s * 0.9], dir(s, cur + 0.035, alt + 0.018), dir(s, cur + 0.008, alt + 0.012), dir(s, cur - 0.004, alt - 0.004), dir(s, -cur, bai), dir(s, -cur + 0.02, bai - 0.02), dir(s, 0.13, bai - 0.05)]);
  // lateral do bloco e o painel baixo do passageiro
  const fim = dir(LB, 0, 0)[2],
    zp = fim + 0.05;
  for (const z of [zp, (zp + T) / 2, T + 0.06]) col.push([[par, alt - 0.02, z], [y + 0.02, alt - 0.05, z], [y - 0.02, alt - 0.075, z], [y - 0.035, alt - 0.095, z], [y - 0.05, bai + 0.03, z], [y - 0.03, bai + 0.01, z], [y + 0.1, bai - 0.05, z]]);
  {
    const P = [],
      U = [],
      n = 7;
    for (let k = 0; k < col.length - 1; k++)
      for (let q = 0; q < n - 1; q++) {
        const [a, b, c, e] = [col[k][q], col[k + 1][q], col[k][q + 1], col[k + 1][q + 1]];
        for (const w of [a, b, c, c, b, e]) (P.push(...w), U.push((w[2] + w[0]) * 5, (w[1] + w[0]) * 5));
      }
    const g = new THREE.BufferGeometry();
    (g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)), g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)), g.computeVertexNormals());
    d(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: GR, roughness: 0.62, bumpMap: grao(), bumpScale: 0.6, side: THREE.DoubleSide })));
  }
  /* ---- pecas repetidas, desenhadas no plano do bloco ---- */
  const bloco = (G, x, w) => {
      // moldura clara e chapa encaixada
      (G.cx(w, HF - 0.018, 0.008, '#5a5d60', x, 0, 0.002), G.cx(w - 0.007, HF - 0.025, 0.01, MD, x, 0, 0.0025));
    },
    tecla = (G, x, h, c, w = 0.027, a = 0.046) => {
      (G.cx(w + 0.005, a + 0.005, 0.006, '#0b0c0d', x, h, 0.007), G.cx(w, a, 0.01, c || '#2c2f32', x, h, 0.008), G.cx(w - 0.006, a - 0.006, 0.014, c || '#383b3f', x, h, 0.009), G.cx(w * 0.6, 0.0025, 0.002, LN, x, h + a * 0.28, 0.0165));
    },
    grade = (G, x, h, w, a) => {
      G.cx(w, a, 0.008, PT, x, h, 0.0065);
      for (let k = 0; k < 5; k++) G.cx(w * 0.9, 0.0045, 0.009, '#54585b', x, h - a * 0.36 + k * a * 0.18, 0.0095, 0.5);
      for (let k = 0; k < 4; k++) G.cx(0.0035, a * 0.86, 0.006, '#3d4043', x - w * 0.33 + k * w * 0.22, h, 0.009);
    },
    giro = (G, x, h, R_, aro) => {
      (G.cil(R_ * 1.28, R_ * 1.28, 0.006, PT, x, h, 0.0075, PI / 2, 0, 0, 26), G.p(new THREE.TorusGeometry(R_ * 1.2, 0.0022, 6, 28), aro || LN, x, h, 0.011));
      (G.cil(R_ * 0.86, R_, 0.022, '#26292b', x, h, 0.019, PI / 2, 0, 0, 22), G.rb(R_ * 0.42, R_ * 1.8, 0.013, 0.004, '#3c4043', x, h, 0.034, 0, 0, 0.5), G.cx(0.0025, R_ * 0.7, 0.002, '#eceae0', x - R_ * 0.22, h + R_ * 0.4, 0.041, 0, 0, 0.5));
    },
    nicho = (G, x, h, w, a) => (G.rb(w, a, 0.006, 0.01, '#5a5d60', x, h, 0.0055), G.rb(w - 0.007, a - 0.007, 0.007, 0.009, '#0a0b0c', x, h, 0.006), G.cx(w - 0.016, 0.004, 0.012, '#3a3d40', x, h - a / 2 + 0.006, 0.01));

  /* ---- parte da frente do motorista: grade e luz, relogios, grade e teclas ---- */
  {
    const zc = (-T + ZQ) / 2 - 0.01,
      A = f(XF, YF, zc, TI),
      W = ZQ + T,
      G = u({ roughness: 0.6 }),
      xe = -W / 2 + 0.085,
      xd = W / 2 - 0.085,
      re = (xe + xd) / 2,
      wr = xd - xe - 0.135;
    (bloco(G, xe, 0.125), grade(G, xe, 0.066, 0.098, 0.076), giro(G, xe - 0.012, -0.052, 0.024), G.rb(0.018, 0.04, 0.01, 0.004, '#b9b3a2', xe + 0.042, -0.05, 0.008), G.cx(0.01, 0.008, 0.003, '#d2562a', xe + 0.042, -0.04, 0.014));
    (bloco(G, xd, 0.125), grade(G, xd, 0.066, 0.098, 0.076));
    for (let a = 0; a < 3; a++) for (let b = 0; b < 2; b++) tecla(G, xd - 0.034 + a * 0.034, -0.012 - b * 0.056, a == 2 && b == 1 ? '#c9552a' : 0);
    G.cx(0.02, 0.003, 0.003, '#e9e4d6', xd + 0.034, -0.057, 0.0175);
    // quadro de relogios: moldura funda e chapa cinza fosca
    (G.rb(wr, HF - 0.018, 0.012, 0.012, '#1a1c1d', re, 0, 0.002), G.rb(wr - 0.03, HF - 0.05, 0.006, 0.008, '#686d70', re, -0.004, 0.0065), G.rb(wr - 0.036, HF - 0.056, 0.006, 0.007, '#34383b', re, -0.004, 0.0072));
    G.rb(wr - 0.07, 0.024, 0.004, 0.003, '#101213', re, 0.082, 0.0095);
    G.pronto(A);
    const Q = new THREE.Group();
    ((Q.position.set(re, -0.018, 0.0095)), A.add(Q));
    for (const [x, h, k, mx, n] of [
      [-wr * 0.4, 0.036, 'oleo', 8, 'óleo'],
      [-wr * 0.255, 0.036, 'agua', 120, '°C'],
      [-wr * 0.4, -0.045, 'ar', 10, 'ar'],
      [-wr * 0.255, -0.045, 'comb', 1, 'diesel'],
    ])
      m(Q, x, h, 0.0345, mostrador({ max: mx, p: mx / 4, sub: 2, pula: mx == 1 ? 9 : 2, n, fs: 46 }), k, mx, { aro: '#4d5255', pc: '#ff8a3a' });
    m(Q, -wr * 0.02, -0.002, 0.071, mostrador({ max: 3e3, p: 500, div: 100, sub: 1, n: 'x100 rpm', verde: [1100, 1600], verm: [2300, 3e3] }), 'rpm', 3e3, { aro: '#4d5255', pc: '#ff8a3a' });
    m(Q, wr * 0.32, -0.002, 0.078, mostrador({ max: 120, p: 20, n: 'km/h', odo: 1 }), 'kmh', 120, { aro: '#8b9194', pc: '#ff8a3a' });
    ['#2fb36f', '#c9a227', '#d23a26', '#2b6bd0', '#c9a227', '#d23a26', '#2fb36f'].forEach((c, k) => p(A, re - wr * 0.3 + k * wr * 0.1, 0.082, c, 0.0055).position.setZ(0.0125));
  }
  /* ---- parte virada: quatro blocos ---- */
  const cb = dir(LB / 2, 0, 0),
    B = f(cb[0], YF, cb[2], TI, GI);
  {
    const G = u({ roughness: 0.6 }),
      w = (LB - 0.02) / 4,
      X = k => -LB / 2 + 0.012 + w * (k + 0.5);
    for (let k = 0; k < 4; k++) bloco(G, X(k), w - 0.004);
    (G.rb(w - 0.03, 0.058, 0.006, 0.006, PT, X(0), 0.092, 0.006), giro(G, X(0) - 0.022, 0.092, 0.017), giro(G, X(0), 0.012, 0.027, '#c02a24'), giro(G, X(0), -0.078, 0.029, '#c9ced0'));
    (G.rb(w - 0.03, 0.066, 0.006, 0.006, PT, X(1), 0.088, 0.006), giro(G, X(1), 0.088, 0.021));
    for (let a = 0; a < 3; a++) (tecla(G, X(1) - 0.041 + a * 0.041, 0.018, 0, 0.032, 0.05), tecla(G, X(1) - 0.041 + a * 0.041, -0.03, 0, 0.032, 0.026), tecla(G, X(1) - 0.041 + a * 0.041, -0.083, 0, 0.032, 0.05));
    (nicho(G, X(2), 0.088, w - 0.032, 0.062), nicho(G, X(2), -0.04, w - 0.032, 0.158), G.cx(w - 0.044, 0.004, 0.02, '#46494c', X(2), -0.012, 0.012));
    (nicho(G, X(3), 0.088, w - 0.032, 0.062), G.rb(w - 0.03, 0.066, 0.008, 0.005, '#17191a', X(3), 0.006, 0.006), G.rb(0.046, 0.034, 0.008, 0.004, '#0a0b0c', X(3) - 0.034, 0.008, 0.011));
    (G.p(new THREE.TorusGeometry(0.018, 0.004, 8, 24), '#c9ced0', X(3) + 0.03, 0.006, 0.013), G.cil(0.014, 0.014, 0.012, '#2a2d2f', X(3) + 0.03, 0.006, 0.013, PI / 2));
    for (let a = 0; a < 3; a++) tecla(G, X(3) - 0.041 + a * 0.041, -0.078, a == 1 ? '#a8842c' : 0, 0.032, 0.05);
    G.pronto(B);
  }
  /* ---- console baixo: freio de mao com coifa, bandeja, radio e dois botoes ---- */
  {
    const c0 = dir(LB * 0.54, -0.105, 0),
      K = f(c0[0], bai - 0.085, c0[2], 0.62, GI),
      G = u({ roughness: 0.6 });
    (G.rb(LB * 0.94, 0.15, 0.2, 0.024, GR, 0, 0, -0.1), G.rb(LB * 0.94, 0.05, 0.08, 0.02, '#3a3c3e', 0, -0.085, -0.05));
    // coifa sanfonada e a alavanca
    for (let k = 0; k < 4; k++) G.rb(0.074 - k * 0.013, 0.066 - k * 0.012, 0.013, 0.006, k % 2 ? '#1b1d1e' : '#26292b', -0.21, 0.018, 0.006 + k * 0.011);
    (G.rb(0.1, 0.09, 0.005, 0.012, '#17191a', -0.21, 0.018, 0.001), G.osso([-0.21, 0.018, 0.04], [-0.21, 0.034, 0.088], 0.008, '#1d1f20'), G.rb(0.02, 0.026, 0.042, 0.008, '#26292b', -0.21, 0.038, 0.1, -0.3));
    (G.rb(0.1, 0.07, 0.008, 0.008, '#232527', -0.085, 0.022, 0.001), G.rb(0.205, 0.066, 0.012, 0.008, '#08090a', 0.135, 0.02, 0.003));
    G.rb(0.3, 0.016, 0.004, 0.006, '#1b1d1e', -0.13, -0.047, 0.002);
    for (const [x, t] of [[-0.21, '#dfe3e2'], [-0.05, '#dfe3e2'], [0.09, '#d2562a'], [0.2, '#dfe3e2']]) G.cx(0.009, 0.006, 0.002, t, x, -0.047, 0.005);
    G.pronto(K);
    R(K, 0.135, 0.02, 0.0105, 0.16, 0.03);
    const L = f(c0[0] - 0.035, bai - 0.165, c0[2] - 0.015, 0.1, GI),
      J = u({ roughness: 0.4, metalness: 0.3 });
    for (const x of [0.03, 0.17]) (J.p(new THREE.TorusGeometry(0.028, 0.006, 8, 26), '#7d8386', x, 0, 0.012), J.cil(0.024, 0.026, 0.03, '#17191a', x, 0, 0.018, PI / 2, 0, 0, 22), J.cx(0.006, 0.03, 0.006, '#8b9194', x, 0, 0.035));
    J.pronto(L);
  }
  /* ---- tampa do motor forrada de courvin, com as dobras, e a alavanca de marcha ---- */
  {
    const g = new THREE.BoxGeometry(0.98, 0.4, 0.52, 20, 6, 14),
      q = g.attributes.position,
      cl = (a, h) => Math.max(-h, Math.min(h, a)),
      R0 = 0.11;
    for (let k = 0; k < q.count; k++) {
      const [a, b, c] = [q.getX(k), q.getY(k), q.getZ(k)],
        [ia, ib, ic] = [cl(a, 0.49 - R0), cl(b, 0.2 - R0), cl(c, 0.26 - R0)],
        [da, db, dc] = [a - ia, b - ib, c - ic],
        l = Math.hypot(da, db, dc) || 1,
        w = (R0 + Math.sin(a * 13 + c * 9) * 0.007 + Math.sin(c * 23 - a * 7) * 0.004) / l;
      q.setXYZ(k, ia + da * w, ib + db * w - Math.max(0, a - 0.03) * 0.46, ic + dc * w);
    }
    g.computeVertexNormals();
    d(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#2a2c2e', roughness: 0.36, bumpMap: grao(), bumpScale: 0.8 }))).position.set(y - 0.58, S + 0.13, 0.09);
    const x = r.x - 0.24,
      z = E + 0.4,
      b = S + 0.31,
      C = u({ roughness: 0.42 });
    // aro redondo no chao, coifa de couro franzida, fita e manopla
    (C.p(new THREE.TorusGeometry(0.1, 0.012, 10, 34), '#17191a', x, b + 0.012, z, PI / 2), C.cil(0.1, 0.1, 0.012, '#0f1011', x, b + 0.005, z, 0, 0, 0, 30));
    const co = new THREE.CylinderGeometry(0.02, 0.09, 0.15, 26, 6, true),
      qq = co.attributes.position;
    for (let k = 0; k < qq.count; k++) {
      const h = qq.getY(k) / 0.15 + 0.5,
        a = Math.atan2(qq.getZ(k), qq.getX(k)),
        s = 1 + Math.sin(a * 7 + h * 5) * 0.13 * (1 - h) + Math.sin(h * 14) * 0.05;
      (qq.setX(k, qq.getX(k) * s), qq.setZ(k, qq.getZ(k) * s));
    }
    (co.computeVertexNormals(), C.p(co, '#1c1d1e', x, b + 0.085, z));
    (C.cil(0.021, 0.023, 0.034, '#d8ceb6', x, b + 0.172, z, 0, 0, 0, 16), C.cil(0.015, 0.016, 0.03, '#1b1d1e', x, b + 0.2, z), C.cil(0.0235, 0.02, 0.095, '#1d1f20', x, b + 0.255, z, 0, 0, 0.04, 18));
    (C.cil(0.0215, 0.0235, 0.008, '#33373a', x - 0.002, b + 0.305, z), C.rb(0.012, 0.03, 0.018, 0.004, '#9aa0a3', x - 0.022, b + 0.28, z));
    C.pronto();
  }
  /* ---- coluna com sanfona, pedais, assoalho e laterais ---- */
  {
    const G = u({ roughness: 0.7 }),
      x0 = r.x + 0.02,
      y0 = r.y - 0.14;
    (G.osso([r.x + 0.03, r.y - 0.05, E], [x0 + 0.04, y0 - 0.02, E], 0.045, '#26292b'), G.osso([x0 + 0.04, y0, E], [x0 + 0.09, S + 0.03, E], 0.036, '#1a1c1d'));
    for (let k = 0; k < 6; k++) G.cil(0.05 - (k % 2) * 0.007, 0.05 - (k % 2) * 0.007, 0.018, '#202325', x0 + 0.082 - k * 0.004, S + 0.05 + k * 0.018, E, 0, 0, 0, 18);
    // chaves de seta e limpador
    (G.osso([r.x + 0.045, r.y - 0.03, E - 0.03], [r.x + 0.02, r.y + 0.015, E - 0.2], 0.008, '#17191a'), G.osso([r.x + 0.045, r.y - 0.03, E + 0.03], [r.x + 0.02, r.y + 0.015, E + 0.2], 0.008, '#17191a'));
    G.rb(2.2, 0.02, T * 2 + 0.34, 0.006, '#191a1b', y - 0.85, S + 0.05, 0);
    G.rb(0.05, 0.62, T * 2 + 0.34, 0.01, '#1b1c1d', y + 0.13, S + 0.28, 0);
    for (let k = 0; k < 9; k++) G.cx(0.5, 0.004, 0.012, '#2b2d2f', x0 + 0.02, S + 0.061, E - 0.24 + k * 0.05);
    for (const l of [-1, 1]) (G.rb(2, 0.42, 0.05, 0.02, '#202224', y - 0.8, S + 0.2, l * (T - 0.03)), G.rb(0.34, 0.5, 0.03, 0.02, '#26282a', y - 0.02, S + 0.36, l * (T + 0.08)));
    G.pronto();
    // bandeja clara do passageiro
    const P = u({ roughness: 0.55 });
    P.rb(0.012, 0.012, T - zp - 0.03, 0.005, '#5a5d60', y - 0.026, alt - 0.09, (zp + T) / 2);
    const V = f(y - 0.043, alt - 0.17, T - 0.13, 0.12);
    (P.pronto(), grade((H.gv = u({ roughness: 0.6 })), 0, 0, 0.13, 0.075), H.gv.pronto(V));
  }
  /* ---- tecido do banco do motorista e do passageiro ---- */
  {
    const t = new THREE.MeshStandardMaterial({ map: tweed(), color: '#a39c93', roughness: 1 });
    for (const z of [E, -E]) {
      const g = rbox(0.5, 0.1, 0.5, 0.045),
        q = g.attributes.position,
        U = new Float32Array(q.count * 2);
      for (let k = 0; k < q.count; k++) ((U[k * 2] = q.getX(k) * 4), (U[k * 2 + 1] = (q.getZ(k) + q.getY(k)) * 4));
      (g.setAttribute('uv', new THREE.BufferAttribute(U, 2)), d(new THREE.Mesh(g, t)).position.set(i.sx + 0.01, i.sy + 0.05, z));
    }
  }
  ((N.estilo = 'sc93'), (N.vol = '#26282a'), (N.y = -0.045), (N.p = -0.03));
}

import * as THREE from 'three';
import { criaMalha } from './gente.js';
import { sujaMaterial } from './chao.js';

/* Ala dos carros: salao ao lado do box, com seis vagas (tres com elevador), dois portoes para a rua
   e passagem por dentro. Aqui ficam a mostra os carros que esperam a vez no box. */
export const PORTA_A = [2, 3.95], // passagem do box para a ala, em x (parede z = 9)
  PORTOES = [12.6, 22.2], // portoes da rua, em z (parede x = 9.1)
  LP = 2.15, // meia largura do portao
  FUN = 27; // parede do fundo
// vaga: x, z, altura do carro (elevador)
export const VAGAS_A = [[-5.1, 12.6, 1.5], [3.1, 12.6, 0], [-5.1, 17.4, 1.5], [3.1, 17.4, 0], [-5.1, 22.2, 1.5], [3.1, 22.2, 0]];
export const CX_A = [
  ...[12.6, 17.4, 22.2].flatMap(z => [-1.42, 1.42].map(s => [-5.3, -4.9, z + s - 0.2, z + s + 0.2])),
  [-8.6, 1.6, 26, 27], // bancada
  [2.2, 5.4, 26, 27], // pneus
  [6, 8.9, 25.6, 27], // compressor e tambores
  [-9.1, -8.4, 9.2, 10.6], // armario
  [6.6, 7.7, 16.9, 17.9], // girafa
  [8, 9.1, 15.4, 19.4],
];
const CR = '#d9cfb6', VD = '#23606a', VM = '#c23a1e', AZ = '#1f5aa8', FE = '#3d484b';

export function criaAla({ tex, leve }) {
  const G = new THREE.Group(),
    P = criaMalha(),
    // parede de faixa: creme em cima, verde embaixo, filete vermelho
    pz = (z, x0, x1, y0 = 0, y1 = 4.6, w = 0.2) => tira(x1 - x0, w, (x0 + x1) / 2, z, y0, y1, 1),
    px = (x, z0, z1, y0 = 0, y1 = 4.6, w = 0.2) => tira(w, z1 - z0, x, (z0 + z1) / 2, y0, y1, 0),
    tira = (w, p, x, z, y0, y1, d) => {
      const c = (a, b, k, f = 0) => b > a && P.cx(w + (d ? 0 : f), b - a, p + (d ? f : 0), k, x, (a + b) / 2, z);
      (c(y0, Math.min(y1, 2.3), VD), c(Math.max(y0, 2.3), y1, CR), y0 < 2.3 && c(2.27, 2.38, VM, 0.01));
    };
  pz(FUN + 0.1, -9.2, 9.2);
  px(-8.95, 9.1, FUN, 0, 4.6, 0.3); // mais grossa: esconde a parede do pavilhao
  {
    let a = 9.1;
    for (const z of PORTOES) (px(9.1, a, z - LP), px(9.1, z - LP, z + LP, 3.6), (a = z + LP));
    px(9.1, a, FUN);
  }
  for (const z of PORTOES) {
    for (const s of [-1, 1]) P.cx(0.26, 3.6, 0.14, FE, 9.05, 1.8, z + s * (LP + 0.05));
    (P.cil(0.25, 0.25, LP * 2, '#7d868a', 8.82, 3.72, z, Math.PI / 2, 0, 0, 16), P.cx(0.05, 0.3, LP * 2, '#8d969a', 8.8, 3.42, z), P.cx(0.08, 0.06, LP * 2, '#c9a227', 8.8, 3.26, z));
  }
  // batente da passagem
  for (const x of PORTA_A) P.cx(0.12, 2.6, 0.26, FE, x, 1.3, 9.03);
  P.cx(PORTA_A[1] - PORTA_A[0] + 0.12, 0.12, 0.26, FE, (PORTA_A[0] + PORTA_A[1]) / 2, 2.6, 9.03);
  // cobertura: forro escuro, vigas e telhado de duas aguas
  for (let i = 0; i < 6; i++) P.cx(18.2, 0.24, 0.12, '#3a4441', 0, 4.45, 10.6 + i * 3);
  for (const x of [-6, 0, 6]) P.cx(0.1, 0.12, 17.8, '#333c3a', x, 4.34, 18);
  P.cx(18.5, 0.06, 18.2, '#2a302e', 0, 4.62, 18.05);
  for (const s of [-1, 1]) P.cx(18.9, 0.08, 9.5, '#a9b1b2', 0, 5.25, 18.05 + s * 4.55, s * 0.13);
  P.cx(0.16, 1.1, 18, CR, 9.12, 5, 18.05);
  P.cx(0.16, 1.1, 18, CR, -9.12, 5, 18.05);
  // elevadores de duas colunas
  for (const z of [12.6, 17.4, 22.2]) {
    for (const s of [-1, 1]) {
      const c = z + s * 1.42;
      (P.cx(0.32, 3, 0.3, AZ, -5.1, 1.5, c), P.cx(0.62, 0.05, 0.6, FE, -5.1, 0.03, c), P.cx(0.38, 0.5, 0.34, '#c9a227', -5.1, 1.55, c - s * 0.05), P.cx(0.2, 0.44, 0.1, '#8d969a', -4.9, 1.7, c - s * 0.12));
      for (const d of [-1, 1]) (P.cx(1.25, 0.09, 0.1, FE, -5.1 + d * 0.62, 1.42, c - s * 0.42, 0, d * s * 0.45), P.cil(0.09, 0.09, 0.08, '#17181a', -5.1 + d * 1.15, 1.48, c - s * 0.68, 0, 0, 0, 12));
    }
    P.cx(0.2, 0.12, 2.9, AZ, -5.1, 3.04, z);
  }
  // bancada do fundo, morsa, paineis e prateleira
  (P.cx(9.8, 0.08, 0.8, '#7a5230', -3.5, 0.95, 26.5), P.cx(9.6, 0.1, 0.6, '#5d3d23', -3.5, 0.25, 26.5));
  for (let i = 0; i < 6; i++) P.cx(0.1, 0.92, 0.6, FE, -8.3 + i * 1.92, 0.46, 26.5);
  (P.cx(0.3, 0.22, 0.2, '#2b5b8c', -7.4, 1.1, 26.35), P.cx(0.5, 0.1, 0.12, '#2b5b8c', -7.4, 1.2, 26.35));
  (P.cx(4, 1.3, 0.05, '#b89562', -5.4, 2, 26.96), P.cx(3.6, 0.05, 0.3, '#8d969a', 0, 1.7, 26.85), P.cx(3.6, 0.05, 0.3, '#8d969a', 0, 2.2, 26.85));
  for (let i = 0; i < 14; i++) P.cx(0.05 + (i % 3) * 0.03, 0.34 + (i % 4) * 0.14, 0.03, i % 5 ? '#c9ccd0' : VM, -7.2 + i * 0.27, 2.05, 26.92);
  for (let i = 0; i < 20; i++) P.cil(0.07, 0.075, 0.26, ['#c23a1e', '#c9a227', '#2f7d4f', '#efe6d0', '#2b5b8c'][(i * 3) % 5], -1.6 + (i % 10) * 0.35, i < 10 ? 1.86 : 2.36, 26.85, 0, 0, 0, 8);
  // motor em cima da bancada
  (P.cx(0.62, 0.36, 0.42, '#6b7276', -3.6, 1.18, 26.45), P.cx(0.6, 0.14, 0.3, '#b8261a', -3.6, 1.43, 26.45), P.cil(0.11, 0.11, 0.05, '#17181a', -3.26, 1.18, 26.45, 0, 0, Math.PI / 2, 14));
  // pneus em pe na estante
  for (const y of [0.42, 1.24, 2.06]) {
    (P.cx(3.2, 0.05, 0.6, FE, 3.8, y - 0.33, 26.6));
    for (let i = 0; i < 9; i++) P.p(new THREE.TorusGeometry(0.22, 0.09, leve ? 6 : 8, leve ? 12 : 16), '#17181a', 2.45 + i * 0.335, y, 26.6, 0, Math.PI / 2);
  }
  for (const x of [2.2, 5.4]) P.cx(0.06, 2.5, 0.6, FE, x, 1.25, 26.6);
  // compressor, tambores, desmontadora de pneu
  (P.cil(0.3, 0.3, 1.3, VM, 7, 0.55, 26.4, 0, 0, Math.PI / 2, 18), P.cx(0.5, 0.3, 0.3, FE, 7, 1, 26.4));
  for (const [z, k] of [[26.1, '#2b5b8c'], [26.7, '#c9a227']]) P.cil(0.27, 0.27, 0.86, k, 8.5, 0.43, z, 0, 0, 0, 18);
  (P.cx(0.7, 0.75, 0.7, VM, 8.5, 0.38, 16), P.cil(0.32, 0.32, 0.08, '#8d969a', 8.5, 0.82, 16, 0, 0, 0, 18), P.cx(0.1, 1.7, 0.1, VM, 8.85, 1.2, 16), P.cx(0.6, 0.08, 0.08, VM, 8.6, 2.02, 16));
  // carrinhos de ferramenta
  for (const [x, z, k] of [[8.55, 18.6, '#b8261a'], [-8.75, 9.9, AZ]]) {
    P.cx(0.62, 0.8, 0.9, k, x, 0.52, z);
    for (let i = 0; i < 4; i++) P.cx(0.64, 0.02, 0.84, '#c9ccd0', x, 0.27 + i * 0.18, z);
    P.cx(0.66, 0.03, 0.94, FE, x, 0.94, z);
  }
  // girafa de tirar motor
  (P.cx(1, 0.09, 0.09, '#e0a51d', 7.1, 0.12, 17), P.cx(1, 0.09, 0.09, '#e0a51d', 7.1, 0.12, 17.8), P.cx(0.12, 1.7, 0.12, '#e0a51d', 7.5, 0.95, 17.4), P.cx(1.3, 0.11, 0.1, '#e0a51d', 7, 1.85, 17.4, 0, 0, -0.16), P.cil(0.012, 0.012, 0.6, '#c9ccd0', 6.42, 1.66, 17.4));
  // calcada na frente da ala
  (P.cx(4.4, 0.1, 15.2, '#9c988c', 11.3, -0.07, 20.6), P.cx(0.2, 0.16, 15.2, '#c4bfb0', 13.45, -0.05, 20.6));
  const m = P.fim();
  sujaMaterial(m.material, { tex: 'reboco', tam: 1.6, k: 0.6, kn: 0.5, forca: 0.07, sujo: 0.26, alt: 1.1 });
  ((m.castShadow = m.receiveShadow = !leve), G.add(m));

  // piso com as vagas pintadas
  const f = new THREE.Mesh(
    new THREE.PlaneGeometry(18.3, 18),
    new THREE.MeshStandardMaterial({
      map: tex(1024, 1008, (x, W, H) => {
        ((x.fillStyle = '#74756f'), x.fillRect(0, 0, W, H));
        for (let i = 0; i < 5200; i++) ((x.fillStyle = `rgba(${i % 2 ? '20,20,18' : '190,188,178'},${Math.random() * 0.09})`), x.fillRect(Math.random() * W, Math.random() * H, 1 + Math.random() * 5, 1 + Math.random() * 4));
        const k = W / 18.3, X = v => (v + 9.15) * k, Z = v => (v - 9) * k;
        for (let i = 0; i < 16; i++) { const a = X(-7 + Math.random() * 13), b = Z(11 + Math.random() * 13), r = 14 + Math.random() * 40, g = x.createRadialGradient(a, b, 0, a, b, r); (g.addColorStop(0, 'rgba(18,16,12,.34)'), g.addColorStop(1, 'rgba(18,16,12,0)'), (x.fillStyle = g), x.fillRect(a - r, b - r, r * 2, r * 2)); }
        ((x.strokeStyle = '#d8a92acc'), (x.lineWidth = 6), (x.textAlign = 'center'), (x.fillStyle = '#d8a92acc'), (x.font = '800 40px "Barlow Condensed",Arial'));
        VAGAS_A.forEach(([a, b], i) => { (x.strokeRect(X(a - 2.75), Z(b - 1.75), 5.5 * k, 3.5 * k), x.save(), x.translate(X(a + 2.4), Z(b)), x.rotate(-Math.PI / 2), x.fillText('CARRO ' + (i + 1), 0, 12), x.restore()); });
      }),
      roughness: 0.86,
    }),
  );
  (sujaMaterial(f.material, { tex: 'concreto', tam: 3.2, plano: 1, k: 1, kn: 0.9, forca: 0.06, sujo: 0, rug: 0.2 }), (f.rotation.x = -Math.PI / 2), f.position.set(0, 0, 18), (f.receiveShadow = !0), G.add(f));
  // luz de teto e placas
  const L = criaMalha();
  for (const x of [-5.1, 3.1]) for (const z of [11.6, 16.4, 21.2, 25]) L.cx(3.4, 0.05, 0.16, '#fff6e0', x, 4.24, z);
  const l = L.fim({ emissive: '#fff1cf', emissiveIntensity: 1.5 });
  ((l.castShadow = !1), G.add(l));
  const pl = (w, h, x, y, z, ry, t, s) => {
    const k = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshStandardMaterial({
        roughness: 0.7,
        map: tex(1024, Math.round((1024 * h) / w), (c, W, H) => {
          ((c.fillStyle = VM), c.fillRect(0, 0, W, H), (c.strokeStyle = '#efe6d0'), (c.lineWidth = 8), c.strokeRect(12, 12, W - 24, H - 24), (c.fillStyle = '#efe6d0'), (c.textAlign = 'center'), (c.textBaseline = 'middle'));
          ((c.font = `800 ${H * (s ? 0.44 : 0.58)}px "Barlow Condensed","Arial Narrow",Arial`), c.fillText(t, W / 2, H * (s ? 0.36 : 0.54), W - 60));
          s && ((c.font = `700 ${H * 0.24}px "Barlow Condensed","Arial Narrow",Arial`), c.fillText(s, W / 2, H * 0.76, W - 60));
        }),
      }),
    );
    (k.position.set(x, y, z), (k.rotation.y = ry), G.add(k));
  };
  pl(6.4, 1.2, 9.24, 4.95, 17.4, Math.PI / 2, 'MECÂNICA REAL', 'CARROS E CAMINHÕES');
  pl(2.6, 0.56, (PORTA_A[0] + PORTA_A[1]) / 2, 3.05, 8.96, Math.PI, 'CARROS');
  pl(3.4, 0.7, 6.8, 3.4, 26.97, Math.PI, 'PNEUS E ALINHAMENTO');

  G.traverse(o => o.isMesh && (o.matrixAutoUpdate = !1, o.updateMatrix()));
  return G;
}

/* A rua em frente, vista de dentro da oficina. Na hora de dirigir ela some e entra Concordia. */
export function criaRuaFrente({ tex, casas }) {
  const G = new THREE.Group(),
    B = criaMalha(),
    g = new THREE.Mesh(new THREE.CircleGeometry(170, 40).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#5d7a43', roughness: 1 }));
  g.position.y = -0.24;
  (B.cx(8.4, 0.1, 190, '#4a4c4c', 17.7, -0.17, 4), B.cx(3.4, 0.14, 190, '#a8a395', 23.5, -0.1, 4));
  for (const [a, b] of [[-91, -42], [28.3, 99]]) B.cx(4.4, 0.14, b - a, '#a8a395', 11.3, -0.1, (a + b) / 2);
  for (let i = 0; i < 32; i++) B.cx(0.12, 0.012, 2.4, '#d9b23a', 17.7, -0.11, -88 + i * 6);
  for (let i = 0; i < 6; i++) {
    const z = -72 + i * 30;
    (B.cil(0.11, 0.15, 8, '#a9a59a', 22.6, 4, z, 0, 0, 0, 8), B.cx(2, 0.1, 0.1, '#6d6a60', 21.8, 7.6, z), B.cx(0.1, 0.1, 1.6, '#6d5a44', 22.6, 7.2, z));
    (B.cil(0.12, 0.17, 2.4, '#5a432c', 24.4, 1.2, z + 12, 0, 0, 0, 7), B.bola(1.3, '#3f6b38', 24.4, 3.2, z + 12), B.bola(0.95, '#4d7d40', 24.8, 4, z + 12.6));
  }
  const m = B.fim();
  ((m.castShadow = !1), G.add(g, m));
  // fachadas: o desenho da casa se repete, mais fundo e em outro ponto a cada lance
  for (let i = -2; i <= 2; i++) {
    const f = casas.clone();
    ((f.visible = !0), f.position.set(26 + (i & 1) * 0.5, 6.9, 4 + i * 46), i & 1 && (f.scale.x = -1), G.add(f));
  }
  // so as casas: o ceu de verdade aparece por cima
  Object.assign(casas.material, { side: THREE.DoubleSide, alphaTest: 0.5 });
  return G;
}

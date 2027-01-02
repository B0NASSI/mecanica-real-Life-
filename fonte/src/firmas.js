import { marcaSadia, marcaCop } from './marcas.js';
import { faixa, cartao } from './empresa.js';

/* Firmas do mapa novo, em lote plano igual ao das granjas: posto, frigorífico, armazém de grãos,
   madeireira, incubatório, revenda, laticínio, transportadora e fábrica de farinhas.
   (u, v): u ao longo da estrada, v para dentro do lote. */
// tipo a partir de 4, na mesma ordem do gerador (geo/fret.py)
export const FIRMA = ['posto', 'frigc', 'graos', 'madeira', 'incub', 'revenda', 'leite', 'transp', 'farinha', 'prf', 'base', 'borr', 'saoj', 'graxa', 'ofic'];
export const TAMF = [
  [84, 46, -32], [118, 66, -46], [118, 66, -46], [118, 66, -46], [118, 66, -46], [84, 46, -32], [118, 66, -46], [118, 66, -46], [118, 66, -46],
  [54, 26, 0], // recuo da base da PRF, montada em estrada.js
  [42, 30, -7], // a nossa transportadora, na Rua Dr. Maruri
  [34, 26, -9], [118, 66, -46],
  [60, 40, -20], // graxaria da Sadia, no fundo da descida
  [46, 34, -13], // oficina da beira da estrada
];
// onde o caminhão para: u, v e raio
export const VAGA = [[4, 9, 14], [8, 24, 24], [-2, 22, 20], [6, 20, 22], [6, 24, 22], [-18, 9, 16], [16, 24, 22], [4, 20, 24], [6, 24, 22], [0, 8, 14], [-7, 12, 14], [1, 7, 10], [-33, 35, 15], [8, 9, 8], [2, 8.5, 13]];

const VD = '#17703f', AZ = '#1f4f8f', CZ = '#8f999c', BR = '#eceee9', ASF = '#5b5f60', CON = '#a9aaa2';

export function pecasF(p) {
  const { cx, q, m, d } = p,
    // piso de asfalto ou concreto
    piso = (u0, v0, u1, v1, k = ASF, y = 0.05) => {
      p.pisoG(u0, v0, u1, v1);
      const a = Math.min(m * u0, m * u1), b = Math.max(m * u0, m * u1);
      q(p.B.solo, [[a, y, v1], [b, y, v1], [b, y, v0], [a, y, v0]], k);
    },
    faixa = (u, v, w, h, k = '#e9e6da') => piso(u - w / 2, v - h / 2, u + w / 2, v + h / 2, k, 0.075),
    // galpão com platibanda: corpo, faixa de cor em cima e telhado
    bloco = (w, h, P, u, v, k = BR, fx, y = 0) => {
      cx(w, h, P, k, u, y + h / 2, v, 0, 'galp', 1.4);
      cx(w + 0.3, 0.4, P + 0.3, fx || '#c6cbca', u, y + h, v);
      cx(w - 0.8, 0.1, P - 0.8, '#a9b1b2', u, y + h + 0.24, v);
      fx && cx(w + 0.12, 0.8, P + 0.12, fx, u, y + h - 1.1, v);
    },
    // doca virada para a rua do pátio
    doca = (u, v, n) => {
      cx(3.6, 1.1, 1.2, '#7d8182', u, 0.55, v - 0.5);
      cx(3.3, 3.2, 0.3, '#16191b', u, 2.75, v - 0.15);
      cx(2.6, 2.6, 0.1, '#d9dcda', u, 2.45, v - 0.32);
      for (const s of [-1, 1]) (cx(0.3, 0.9, 0.3, '#e3b21c', u + s * 1.9, 0.45, v - 1.3), cx(0.25, 3.3, 0.5, '#23282a', u + s * 1.6, 2.7, v - 0.35));
    },
    janelas = (u, y, v, n, L, w = 1.5, h = 1.1) => {
      for (let i = 0; i < n; i++) {
        const X = m * (u - L / 2 + ((i + 0.5) * L) / n);
        q(p.B.luz, [[X + w / 2, y - h / 2, v], [X - w / 2, y - h / 2, v], [X - w / 2, y + h / 2, v], [X + w / 2, y + h / 2, v]], '#ffffff');
      }
    },
    // carreta parada no pátio, de costas para o fundo
    carreta = (u, v, k = '#e9ebe8', L = 12.6) => {
      cx(2.55, 2.75, L, k, u, 2.55, v);
      cx(2.6, 0.12, L + 0.05, CZ, u, 1.15, v);
      cx(0.9, 0.35, L - 1, '#2b2f31', u, 0.95, v);
      for (const w of [0, 1.25, 2.5]) for (const s of [-1, 1]) d.cil(0.5, 0.5, 0.36, '#17191a', m * (u + s * 1.02), 0.5, v + L / 2 - 1.6 - w, 0, 0, Math.PI / 2, 12);
      for (const s of [-1, 1]) cx(0.14, 1.05, 0.14, CZ, u + s * 0.8, 0.55, v - L / 2 + 2.4);
    },
    // caminhão simples, para fila de revenda e pátio
    caminhao = (u, v, k, car = '#8b6a45') => {
      const W = 2.3;
      cx(W, 1.5, 1.75, k, u, 1.55, v - 3.5);
      cx(W - 0.12, 0.85, 1.5, '#23303a', u, 2.55, v - 3.42);
      cx(W, 0.12, 1.65, k, u, 3.02, v - 3.42);
      for (const s of [-1, 1]) cx(0.14, 0.8, 0.14, k, u + s * (W / 2 - 0.08), 2.55, v - 4.2);
      (cx(W - 0.2, 0.32, 0.2, '#d8dcdc', u, 0.62, v - 4.45), cx(1.4, 0.6, 0.06, '#2a2f31', u, 1.4, v - 4.4));
      for (const s of [-1, 1]) cx(0.3, 0.26, 0.08, '#fff3cf', u + s * 0.85, 1.05, v - 4.41);
      cx(0.85, 0.25, 8, '#2b2f31', u, 0.8, v - 0.4);
      (cx(W + 0.1, 0.16, 5.6, '#4a3a2a', u, 1.12, v + 0.75), cx(0.08, 0.8, 5.6, car, u - W / 2, 1.6, v + 0.75), cx(0.08, 0.8, 5.6, car, u + W / 2, 1.6, v + 0.75), cx(W, 0.8, 0.08, car, u, 1.6, v + 3.5), cx(W, 1.25, 0.08, car, u, 1.8, v - 2.02));
      for (const w of [-3.4, 1.5, 2.7]) for (const s of [-1, 1]) (d.cil(0.5, 0.5, 0.4, '#17191a', m * (u + s * 0.98), 0.5, v + w, 0, 0, Math.PI / 2, 12), d.cil(0.2, 0.2, 0.44, '#d9dcda', m * (u + s * 0.98), 0.5, v + w, 0, 0, Math.PI / 2, 10));
    },
    guarita = (u, v, k) => {
      (cx(3, 2.6, 2.6, BR, u, 1.3, v), cx(3.1, 1, 2.7, '#2a3b45', u, 1.75, v), cx(3.9, 0.22, 3.5, k, u, 2.72, v));
      cx(0.3, 1, 0.3, '#e3b21c', u + 2.4, 0.5, v);
    },
    // muro de tela na cor da firma
    tela = (W, P, ac, k) => {
      const L = [[ac + 5, 0.2, W / 2 - 0.3, 0.2], [W / 2 - 0.3, 0.2, W / 2 - 0.3, P - 0.3], [W / 2 - 0.3, P - 0.3, -W / 2 + 0.3, P - 0.3], [-W / 2 + 0.3, P - 0.3, -W / 2 + 0.3, 0.2], [-W / 2 + 0.3, 0.2, ac - 5, 0.2]];
      for (const [a, b, c, e] of L) {
        const h = Math.abs(c - a) > Math.abs(e - b), l = Math.hypot(c - a, e - b), n = Math.max(1, Math.round(l / 3));
        cx(h ? l : 0.16, 0.5, h ? 0.16 : l, '#cfcfc6', (a + c) / 2, 0.25, (b + e) / 2);
        for (let i = 0; i <= n; i++) cx(0.09, 1.9, 0.09, k, a + ((c - a) * i) / n, 1.2, b + ((e - b) * i) / n);
        for (const y of [0.95, 1.5, 2.1]) cx(h ? l : 0.04, 0.05, h ? 0.04 : l, k, (a + c) / 2, y, (b + e) / 2);
      }
    },
    tanque = (r, h, u, v, k = '#dfe4e5') => {
      (d.cil(r, r, h, k, m * u, 0.5 + h / 2, v, 0, 0, 0, 20), d.cil(r * 0.35, r, r * 0.3, '#c6cdce', m * u, 0.5 + h + r * 0.15, v, 0, 0, 0, 20), d.cil(r + 0.15, r + 0.15, 0.5, CON, m * u, 0.25, v, 0, 0, 0, 20));
      cx(0.4, h, 0.06, CZ, u, 0.5 + h / 2, v - r - 0.12);
    };
  return { ...p, piso, faixa, bloco, doca, janelas, carreta, caminhao, guarita, tela, tanque };
}

const patio = (p, ac, k = ASF) => (p.piso(ac - 4.6, -0.4, ac + 4.6, 6, k), p.piso(ac - 7, 6, 55, 33, k));

// posto: cobertura com duas ilhas, loja e borracharia. D empurra tudo ao longo da estrada
function posto(p0, D, COR, so) {
    const p = D ? { ...p0, cx: (w, h, l, k, u, ...r) => p0.cx(w, h, l, k, u + D, ...r), cil: (a, b, h, k, u, ...r) => p0.cil(a, b, h, k, u + D, ...r), piso: (a, b, c, d, ...r) => p0.piso(a + D, b, c + D, d, ...r), bloco: (w, h, l, u, ...r) => p0.bloco(w, h, l, u + D, ...r), janelas: (u, ...r) => p0.janelas(u + D, ...r), caminhao: (u, ...r) => p0.caminhao(u + D, ...r), poste: (u, ...r) => p0.poste(u + D, ...r) } : p0;
    const { cx, piso, bloco, cil, m } = p;
    (piso(-37, -0.4, 38, 27, '#66696a'), piso(-20, 2.6, 20, 18, CON, 0.07));
    so || p.gramado(84, 46);
    const V = 10.2;
    cx(34, 0.95, 15, '#f3f4f0', 0, 5.65, V);
    (cx(34.2, 0.42, 15.2, COR, 0, 5.72, V), cx(33, 0.06, 14, '#f7f7f2', 0, 5.15, V));
    for (const u of [-11, 11]) for (const v of [-4.6, 4.6]) cx(0.45, 5.2, 0.45, '#dfe3e2', u, 2.6, V + v);
    for (const v of [-4.6, 4.6]) {
      cx(27, 0.24, 1.3, '#c9c8bf', 0, 0.12, V + v);
      for (const u of [-6.5, 0, 6.5]) (cx(0.95, 1.75, 0.6, '#f1f2ee', u, 1.1, V + v), cx(0.97, 0.5, 0.62, COR == '#e2a21c' ? '#1d7a4a' : COR, u, 1.75, V + v), cx(0.5, 0.3, 0.64, '#16191b', u, 1.35, V + v), cx(0.12, 0.5, 0.12, '#16191b', u + 0.62, 1.1, V + v));
    }
    (bloco(24, 4, 9, -4, 34, '#f1efe6', COR == '#e2a21c' ? '#1d7a4a' : COR), cx(18, 2.2, 0.1, '#23323b', -5, 1.5, 29.44), cx(2, 2.4, 0.12, '#c9d3d6', -4, 1.4, 29.4), cx(24, 0.14, 2.4, '#d9dcda', -4, 2.9, 28.4));
    p.janelas(-8, 1.6, 29.36, 4, 14, 2.6, 1.6);
    // borracharia e lavagem
    if (!so) {
    (bloco(16, 4.6, 9, 26, 34, '#dfdccf', '#6b7275'), cx(5, 3.6, 0.1, '#2b3133', 22.5, 1.9, 29.44), cx(5, 3.6, 0.1, '#2b3133', 29.5, 1.9, 29.44));
    for (let i = 0; i < 7; i++) p.d.cil(0.52, 0.52, 0.3, '#17191a', m * (16.2 + (i % 2) * 0.05), 0.16 + (i % 4) * 0.3, 29 - (i > 3 ? 1.2 : 0), 0, 0, 0, 12);
    }
    // tanque e respiros
    for (const i of [0, 1, 2]) cil(0.05, 0.05, 3.4, CZ, -22 + i * 0.5, 1.7, 30);
    (so || p.caminhao(-28, 33, '#c9a227'), p.poste(so ? -24 : -39, 20), p.poste(39, 20), p.poste(39, 3));
}
// pilha de pneus deitados, e pneus em pe encostados
function pilhas(p, u, v, n, h, du = 1.15) {
  for (let i = 0; i < n; i++) for (let j = 0; j < h - ((i * 7) % 3); j++) p.d.cil(0.53, 0.53, 0.27, j % 3 == 1 ? '#232628' : '#17191a', p.m * (u + i * du + ((j * 5) % 3) * 0.03), 0.15 + j * 0.28, v, 0, 0, 0, 12);
}
function emPe(p, u, v, n, k = '#17191a') {
  for (let i = 0; i < n; i++) (p.d.cil(0.53, 0.53, 0.28, k, p.m * (u + i * 1.16), 0.55, v, Math.PI / 2 - 0.16, 0, 0, 14), p.d.cil(0.27, 0.27, 0.3, '#8d9295', p.m * (u + i * 1.16), 0.55, v - 0.01, Math.PI / 2 - 0.16, 0, 0, 10));
}
// galpao de borracharia: telhado de duas aguas, frente aberta, bancada, compressor e placa de pneus
function borracharia(p, u0, v0, W, P, K) {
  const { cx, d, m } = p, H = 4.7, vf = v0 - P / 2;
  p.piso(u0 - W / 2, vf, u0 + W / 2, v0 + P / 2, '#8f8c83', 0.07);
  (cx(W, H, 0.25, BR, u0, H / 2, v0 + P / 2, 0, 'galp', 1.4), cx(0.25, H, P, BR, u0 - W / 2, H / 2, v0, 0, 'galp', 1.4), cx(0.25, H, P, BR, u0 + W / 2, H / 2, v0, 0, 'galp', 1.4));
  (cx(W - 0.3, 1.3, 0.1, K, u0, 0.65, v0 + P / 2 - 0.18), cx(0.1, 1.3, P - 0.3, K, u0 - W / 2 + 0.17, 0.65, v0), cx(0.1, 1.3, P - 0.3, K, u0 + W / 2 - 0.17, 0.65, v0));
  p.agua2(W, P, '#a7aeb0', u0, H, v0, 0.2, 'galp', BR);
  (cx(W + 0.4, 1.5, 0.3, K, u0, H - 0.35, vf - 0.1), cx(0.35, H - 1, 0.35, '#3a464c', u0, (H - 1) / 2, vf));
  // prateleira cheia no fundo, maquina de montar, compressor, tanque de agua e mangueira
  for (const y of [1.45, 2.75]) cx(W * 0.52, 0.1, 1.1, '#6b523a', u0 - W * 0.2, y, v0 + P / 2 - 0.8);
  for (const y of [0.1, 1.5, 2.8]) for (let i = 0; i < Math.floor(W * 0.42); i++) d.cil(0.5, 0.5, 0.26, '#191b1c', m * (u0 - W * 0.43 + i * 1.12), y + 0.5, v0 + P / 2 - 0.8, Math.PI / 2, 0, 0, 12);
  (cx(1.1, 1, 0.9, '#b8261a', u0 + W * 0.2, 0.5, v0 + 0.6), d.cil(0.09, 0.09, 1.7, '#9aa2a6', m * (u0 + W * 0.2), 1.5, v0 + 0.8, 0, 0, 0, 8), d.cil(0.56, 0.56, 0.28, '#17191a', m * (u0 + W * 0.2), 1.15, v0 + 0.5, 0, 0, 0, 14));
  (d.cil(0.36, 0.36, 1.7, '#e2a21c', m * (u0 + W * 0.38), 0.75, v0 + P / 2 - 0.9, 0, 0, Math.PI / 2, 12), cx(0.6, 0.45, 0.4, '#2b2f31', u0 + W * 0.38, 1.3, v0 + P / 2 - 0.9), cx(1.7, 0.65, 0.9, '#7f8a90', u0 + W * 0.38, 0.33, v0 - P * 0.1), cx(1.5, 0.04, 0.7, '#35606b', u0 + W * 0.38, 0.62, v0 - P * 0.1));
}
// pneu branco enterrado pela metade, na beira da estrada
const meios = (p, a, b, v) => { for (let u = a; u <= b; u += 1.5) p.d.cil(0.5, 0.5, 0.24, '#eceae2', p.m * u, 0.06, v, Math.PI / 2, 0, 0, 12); };
export const FAZF = [
  p => posto(p, 0, p.va == 1 ? '#c4261d' : p.va == 2 ? '#0f7a46' : '#e2a21c'),
  // frigorífico da Copérdia
  p => {
    const { cx, bloco, doca, m, cil } = p;
    patio(p, -46);
    p.gramado(118, 66);
    (bloco(66, 8.5, 26, 4, 48, BR, VD), bloco(22, 14, 24, 45, 47, '#f2f3ef', VD), bloco(20, 6, 14, -40, 45, '#e6e2d4', '#d9a11c'));
    for (const u of [-16, -10, -4, 2, 8, 14, 20, 26]) doca(u, 35);
    cx(52, 0.2, 3.4, '#dfe3e2', 5, 5.6, 33.4);
    // recepção e escritório de dois andares
    (bloco(13, 6.6, 8, -46, 31, '#f1efe6', VD), p.janelas(-46, 1.8, 26.94, 4, 12), p.janelas(-46, 4.6, 26.94, 4, 12));
    // desembarque dos suínos: rampa e currais cobertos
    cx(3.6, 1.2, 5, '#a7a294', -31, 0.6, 34.6);
    for (const s of [-1, 1]) for (const y of [1.7, 2.2]) cx(0.1, 0.1, 5, '#c23b2c', -31 + s * 1.7, y, 34.6);
    // condensadores, chaminé e tanques
    for (let i = 0; i < 6; i++) (cx(3, 1.6, 2.2, '#c2c9ca', -20 + i * 8, 9.7, 50), p.d.cil(0.8, 0.8, 0.2, '#2b3133', m * (-20 + i * 8), 10.6, 50, 0, 0, 0, 12));
    (cil(0.7, 0.9, 19, '#b7b2a3', -54, 9.5, 56, 14), p.tanque(2.2, 6, -54, 47), cil(1.6, 1.6, 9, '#e9ecec', 57, 4.5, 38, 14));
    for (const u of [34, 39, 44]) p.carreta(u, 25, u == 39 ? '#dfe8e2' : '#f1f2ee');
    (p.guarita(-38, 4, VD), p.tela(118, 66, -46, VD), p.poste(-54, 9), p.poste(20, 7), p.poste(56, 10));
    for (const u of [-30, -20, -10, 0]) p.faixa(u, 9.5, 0.14, 5);
  },
  // armazém de grãos: quatro silos grandes, elevador, moega e balança
  p => {
    const { cx, m, d, bloco } = p;
    patio(p, -46, '#87857b');
    p.gramado(118, 66);
    const R = 7.2, H = 13;
    for (const u of [-12, 6, 24, 42]) {
      (d.cil(R, R, H, '#cfd5d6', m * u, H / 2 + 0.4, 49, 0, 0, 0, 30), d.cil(R + 0.4, R + 0.4, 0.8, CON, m * u, 0.4, 49, 0, 0, 0, 30));
      for (let i = 1; i < 9; i++) d.cil(R + 0.05, R + 0.05, 0.1, '#a5aeb0', m * u, 0.6 + i * 1.42, 49, 0, 0, 0, 30);
      (d.cil(0.6, R + 0.2, 3.2, '#bcc4c6', m * u, H + 2, 49, 0, 0, 0, 30), d.cil(0.55, 0.55, 0.7, '#8f999c', m * u, H + 3.8, 49));
      cx(0.5, H + 1, 0.07, CZ, u + R * 0.6, H / 2 + 0.6, 49 - R * 0.86);
    }
    // passarela, elevador e moega coberta
    (cx(62, 0.9, 1.3, '#8b9396', 11, H + 5, 49), cx(2.2, 23, 2.2, '#aab3b5', -22.5, 11.5, 45), cx(3.2, 2, 3.2, VD, -22.5, 23.6, 45), d.osso([m * -22.5, 22, 45], [m * -12, H + 5.2, 49], 0.35, CZ));
    for (const y of [5, 10, 15, 20]) cx(2.7, 0.12, 2.7, '#d9a11c', -22.5, y, 45);
    for (const u of [-10, 6]) for (const v of [15, 31]) cx(0.4, 6, 0.4, '#d5d9d8', u, 3, v);
    (p.agua2(18, 17, '#c9cfcf', -2, 6, 23, 0.3, 'galp', VD), p.piso(-6, 16, 2, 30, '#34383a', 0.08));
    for (let i = 0; i < 12; i++) cx(7.6, 0.05, 0.12, '#8f999c', -2, 0.1, 17 + i * 1.1);
    d.osso([m * -4, 1, 31], [m * -21.6, 3, 44], 0.5, '#9aa3a6');
    // balança, escritório, secador
    (p.piso(-34, 8, -16, 11.4, '#6f7779', 0.09), cx(18.4, 0.1, 0.16, '#e3b21c', -25, 0.12, 7.9), cx(18.4, 0.1, 0.16, '#e3b21c', -25, 0.12, 11.5), bloco(6, 3, 4, -25, 15.4, BR, VD), p.janelas(-25, 1.7, 13.34, 2, 5));
    (bloco(16, 4, 9, -46, 33, '#f1efe6', VD), p.janelas(-46, 1.9, 28.44, 5, 15), bloco(7, 12, 7, -34, 51, '#b9c1c4', '#8b9396'), p.d.cil(0.6, 0.7, 5, CZ, m * -34, 14.5, 51));
    for (const [u, v, k] of [[26, 24, '#8b4a2a'], [31, 24, '#c8c2b0'], [36, 24, '#4a6b52']]) p.caminhao(u, v, k);
    (p.guarita(-38, 4, VD), p.tela(118, 66, -46, '#7d8a86'), p.poste(-54, 9), p.poste(12, 7), p.poste(56, 10));
  },
  // madeireira: galpão aberto, toras, tábuas empilhadas e o monte de maravalha
  p => {
    const { cx, m, d } = p;
    (p.terra(-50.6, -0.4, -41.4, 6, 0.05), p.terra(-53, 6, 55, 33, 0.05));
    p.gramado(118, 66);
    for (const v of [38, 58]) for (let i = 0; i <= 8; i++) cx(0.35, 6, 0.35, '#7a5b3c', -26 + i * 6, 3, v);
    (p.agua2(48, 20, '#b0aa9c', -2, 6, 48, 0.3, 'galp', '#7a5b3c'), p.piso(-26, 38, 22, 58, '#8d8878', 0.06));
    // serra-fita com carrinho, plaina e ciclone
    (cx(9, 0.8, 1.4, '#4a6b52', -14, 0.7, 46), cx(1, 3, 1.6, '#3d5a80', -14, 1.7, 48), d.cil(0.9, 0.9, 0.2, '#c2c9ca', m * -14, 2.9, 47.1, Math.PI / 2, 0, 0, 16), cx(6, 1.4, 2, '#8b4a2a', 4, 0.8, 48));
    (d.cil(1.7, 1.7, 2.6, '#aab3b5', m * 28, 10, 46, 0, 0, 0, 16), d.cil(1.7, 0.3, 3, '#aab3b5', m * 28, 7.2, 46, 0, 0, 0, 16), d.osso([m * 4, 3, 48], [m * 28, 10.6, 46], 0.35, '#c2c9ca'));
    for (const a of [-1.3, 1.3]) for (const b of [-1.3, 1.3]) cx(0.2, 9, 0.2, CZ, 28 + a, 4.5, 46 + b);
    // monte de maravalha
    (d.cil(0.6, 6.2, 4, '#dcbf86', m * 28, 2, 46, 0, 0, 0, 18), d.cil(1, 5, 2.6, '#e6cd9a', m * 35, 1.3, 49, 0, 0, 0, 16));
    // toras
    for (const [u, n] of [[44, 5], [52, 4]]) for (let j = 0; j < n; j++) for (let i = 0; i < n - j; i++) (d.cil(0.42, 0.45, 8, ['#7a5a3e', '#8a6a4a', '#6b4e36'][(i + j) % 3], m * (u - n / 2 + i * 0.9 + j * 0.45), 0.45 + j * 0.78, 22, Math.PI / 2, 0, 0, 9), d.cil(0.4, 0.4, 0.04, '#d8b888', m * (u - n / 2 + i * 0.9 + j * 0.45), 0.45 + j * 0.78, 17.97, Math.PI / 2, 0, 0, 9));
    // pilhas de tábua
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) (cx(4.6, 0.62, 1.9, ['#d9b27a', '#cfa468', '#e2c08c'][(i + j) % 3], -34 + (i % 3) * 6, 0.45 + j * 0.74, 26 + (i > 2 ? 4 : 0)), cx(4.6, 0.1, 0.12, '#7a5b3c', -34 + (i % 3) * 6, 0.82 + j * 0.74, 26 + (i > 2 ? 4 : 0)));
    (p.casa(-50, 40, '#d9c39a', '#7a4a34'), p.caminhao(14, 27, '#b8482e', '#7a5b3c'), p.poste(-56, 9), p.poste(30, 6));
    p.cerca([[-41.6, 0.2], [58.7, 0.2], [58.7, 65.7], [-58.7, 65.7], [-58.7, 0.2], [-50.4, 0.2]]);
  },
  // incubatório: prédio branco comprido, tudo fechado e com exaustão no teto
  p => {
    const { cx, bloco, doca, m } = p, VM = '#dc4131';
    patio(p, -46);
    p.gramado(118, 66);
    (bloco(76, 6.4, 24, 6, 48, '#f4f5f1', VM), bloco(18, 5, 12, -43, 42, '#f1efe6', VM));
    for (const u of [-18, -8, 2, 12, 22, 32]) doca(u, 36);
    for (let i = 0; i < 9; i++) for (const v of [43, 53]) (cx(2.6, 1.1, 2.6, '#dfe3e4', -26 + i * 8, 7.2, v), p.d.cil(0.7, 0.7, 0.3, '#2b3133', m * (-26 + i * 8), 7.9, v, 0, 0, 0, 12));
    (p.janelas(-43, 2, 35.94, 5, 16), cx(2.4, 2.5, 0.1, '#2f6fae', -36, 1.3, 35.92));
    // gerador, caixa d'água
    (cx(5, 2.6, 2.6, '#3d6e52', 50, 1.5, 45), p.cil(1.5, 1.5, 9, '#e9ecec', 52, 4.5, 54, 14));
    for (const u of [40, 45]) (p.carreta(u, 24, '#f4f5f1', 9));
    (p.arco(p, -46), p.tela(118, 66, -46, '#b9c1c4'), p.poste(-54, 9), p.poste(10, 7), p.poste(56, 10));
  },
  // revenda: pátio aberto para a estrada, caminhões em fila e bandeirinhas
  p => {
    const { cx, bloco, m, d } = p;
    p.piso(-37, -0.4, 38, 30, '#7c7e7b');
    p.gramado(84, 46);
    [['#b8482e'], ['#2c5a86'], ['#c9a227'], ['#3f7f5a'], ['#e9e6da'], ['#7d2a2a']].forEach(([k], i) => p.caminhao(-2 + i * 6.4, 17, k, i % 2 ? '#8b6a45' : '#5d7a86'));
    (bloco(24, 5, 10, -14, 36, '#f1efe6', '#d9651c'), cx(20, 3, 0.1, '#23323b', -14, 1.8, 30.94), p.janelas(-14, 1.8, 30.86, 5, 19, 3.2, 2.4), cx(25, 0.2, 3, '#d9651c', -14, 3.9, 29.6));
    // varal de bandeirinhas entre os postes
    const P = [-24, -8, 8, 24, 40];
    P.forEach((u, i) => {
      p.cil(0.08, 0.1, 6, '#dfe3e2', u, 3, 3, 8);
      if (i < P.length - 1) for (let k = 0; k < 16; k++) { const t = (k + 0.5) / 16, y = 5.9 - Math.sin(t * Math.PI) * 0.9; cx(0.42, 0.44, 0.03, ['#c4261d', '#e2a21c', '#1f4f8f', '#f4f5f1', '#1d7a4a'][k % 5], u + 16 * t, y - 0.24, 3); }
    });
    (p.poste(-39, 14), p.poste(39, 24));
  },
  // laticínio: prédio branco e azul, tanques de inox e plataforma coberta para os caminhões
  p => {
    const { cx, bloco, m, d } = p;
    patio(p, -46);
    p.gramado(118, 66);
    (bloco(54, 9, 26, -6, 48, '#f4f6f5', AZ), bloco(20, 12, 22, 33, 50, '#e9eef2', AZ), bloco(14, 7, 9, -47, 32, '#f4f6f5', AZ), p.janelas(-47, 1.8, 27.44, 4, 12), p.janelas(-47, 4.8, 27.44, 4, 12));
    for (let i = 0; i < 4; i++) for (const v of [40, 47]) p.tanque(1.7, 8, 46 + i * 0 + (i % 2) * 4.4, v + (i > 1 ? 14 : 0) - (v == 47 ? 0.4 : 0), '#e3e8ea');
    for (const u of [-2, 10, 22]) for (const v of [20, 33]) cx(0.4, 5.6, 0.4, '#d5d9d8', u, 2.8, v);
    (cx(27, 0.7, 15, AZ, 10, 5.9, 26.5), cx(26.6, 0.1, 14.6, '#f4f6f5', 10, 5.5, 26.5));
    for (const u of [4, 16]) (cx(1.2, 1.5, 0.8, '#c2c9ca', u, 0.8, 33.4), d.osso([m * u, 1.3, 33], [m * u, 1, 29], 0.09, '#23282a'));
    d.osso([m * 16, 6.6, 34], [m * 46, 8, 40], 0.16, '#d9dcda');
    (p.cil(0.6, 0.8, 17, '#b7b2a3', -36, 8.5, 57, 14), p.carreta(32, 26, '#dfe6ea'), p.carreta(37, 26, '#f4f6f5'));
    (p.guarita(-38, 4, AZ), p.tela(118, 66, -46, AZ), p.poste(-54, 9), p.poste(14, 7), p.poste(56, 10));
  },
  // transportadora: armazém de docas e pátio cheio de carretas
  p => {
    const { cx, bloco, doca } = p, K = '#1b6b3a';
    patio(p, -46);
    p.piso(-53, 33, 55, 62, ASF);
    p.gramado(118, 66);
    bloco(70, 8, 20, 8, 46, '#e6e8e4', K);
    for (let i = 0; i < 9; i++) doca(-22 + i * 7.4, 36);
    cx(68, 0.2, 3.6, '#dfe3e2', 8, 5.6, 34.4);
    (bloco(16, 7, 11, -44, 44, '#f1efe6', K), p.janelas(-44, 1.9, 38.44, 5, 15), p.janelas(-44, 5, 38.44, 5, 15));
    for (const [i, k] of ['#f1f2ee', '#1b6b3a', '#f1f2ee', '#dfe3e2'].entries()) p.carreta(36 + i * 4.6, 22, k);
    (p.caminhao(-8, 27.5, '#1b6b3a', '#dfe3e2'), p.caminhao(20, 27.5, '#e9e6da', '#5d7a86'));
    (cx(5, 3, 3, '#f1f2ee', -24, 1.5, 12), cx(0.8, 1.6, 0.5, '#e2a21c', -24, 0.9, 9.6));
    (p.guarita(-38, 4, K), p.tela(118, 66, -46, K), p.poste(-54, 9), p.poste(6, 7), p.poste(56, 10));
  },
  // fábrica de farinhas: tijolo, chaminé alta, moega e lagoas
  p => {
    const { cx, m, d, bloco } = p, TJ = '#9c6a50';
    patio(p, -46, '#77766e');
    p.gramado(118, 66);
    for (const [w, P, u, v, h] of [[40, 22, -10, 48, 8], [20, 18, 22, 48, 11]]) (cx(w, h, P, TJ, u, h / 2, v, 0, 'solo'), p.agua2(w, P, '#8f8a80', u, h, v, 0.3, 'galp', TJ));
    for (let i = 0; i < 5; i++) cx(4, 1, 0.12, '#2a3136', -26 + i * 8, 6, 36.9);
    // moega funda onde o caminhão bascula
    (p.piso(-16, 28, 0, 36.6, CON, 0.08), cx(12, 1.1, 0.4, '#8b8f8c', -8, 0.55, 30.4), cx(12, 0.2, 5, '#23282a', -8, 0.12, 33.4), cx(16, 0.3, 9, '#8f8a80', -8, 7, 32.4));
    for (const u of [-15.6, -0.4]) cx(0.4, 7, 0.4, CZ, u, 3.5, 28.4);
    (p.cil(0.9, 1.5, 27, '#9c5f48', 38, 13.5, 54, 18), p.cil(1, 1, 0.6, '#5c3f34', 38, 26.6, 54, 18));
    (p.tanque(2.4, 7, 36, 42), p.tanque(2.4, 7, 42, 42), d.osso([m * 22, 11, 48], [m * 38, 12, 54], 0.5, CZ));
    (p.silo(8, 33.6, 1.7, 5), p.silo(13, 33.6, 1.7, 5));
    p.lagoa(51, 56, 5, 6.5, '#3a3022', '#17191a');
    (bloco(12, 4, 8, -46, 34, '#e6e2d4', '#8f999c'), p.janelas(-46, 1.9, 29.94, 4, 11), p.caminhao(30, 25, '#7d2a2a', '#4a5a62'));
    (p.guarita(-38, 4, '#8b5a45'), p.tela(118, 66, -46, '#8f999c'), p.poste(-54, 9), p.poste(18, 7));
  },
  p => (p.piso(-24, -2, 24, 22, '#8b8a84', 0.01), p.gramado(54, 26), p.d.cx(48, 0.16, 0.2, '#c9c6bb', 0, 0.06, 22.2)),
  // a base da transportadora: galpão de três vãos aberto para a rua e o escritório de dois andares
  p => {
    const { cx, m, d } = p;
    p.gramado(42, 30);
    (p.piso(-20.6, -0.4, 20.6, 8, ASF), p.piso(-19, 8, 5, 27, CON, 0.06), p.piso(5, 8, 20.6, 14, '#b9b6aa', 0.06));
    for (const u of [-11, -3]) p.faixa(u, 17, 0.16, 17, '#e3b21c');
    // galpão
    (cx(24, 7, 0.3, BR, -7, 3.5, 27, 0, 'galp', 1.4), cx(0.3, 7, 19, BR, -19, 3.5, 17.5, 0, 'galp', 1.4), cx(0.3, 7, 19, BR, 5, 3.5, 17.5, 0, 'galp', 1.4));
    (cx(24, 1.5, 0.12, '#7f8a90', -7, 0.75, 26.8), cx(0.12, 1.5, 18.6, '#7f8a90', -18.8, 0.75, 17.5), cx(0.12, 1.5, 18.6, '#7f8a90', 4.8, 0.75, 17.5));
    p.agua2(24, 19, '#aeb6b8', -7, 7, 17.5, 0.16, 'galp', BR);
    cx(24.4, 2.2, 0.4, AZ, -7, 6.5, 7.9);
    cx(24.4, 0.24, 0.44, '#e9b21c', -7, 5.3, 7.9);
    for (const u of [-19, -11, -3, 5]) (cx(0.42, 5.5, 0.42, '#3a464c', u, 2.75, 8), cx(0.6, 1, 0.6, '#e3b21c', u, 0.5, 8));
    for (const v of [12, 17, 22]) (cx(23.6, 0.24, 0.16, '#59656b', -7, 6.7, v), cx(20, 0.08, 0.3, '#fffbe8', -7, 6.5, v + 2));
    // carreta parada, bancada, pneus e tambores
    p.carreta(1.2, 18.6, '#f1f2ee');
    (cx(5, 0.1, 0.9, '#7a5230', -15.4, 0.95, 26.2), cx(4.8, 0.8, 0.7, '#5d3d23', -15.4, 0.45, 26.2), cx(1.3, 1.1, 0.6, '#b8261a', -11.6, 0.6, 26.2));
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) d.cil(0.52, 0.52, 0.3, '#1a1c1d', m * (-18), 0.2 + j * 0.31, 11 + i * 1.25, 0, 0, 0, 14);
    for (const [u, v, k] of [[-18, 23.4, AZ], [-18, 22.6, '#c23a1e'], [-17.3, 23, AZ]]) d.cil(0.3, 0.3, 0.9, k, m * u, 0.5, v, 0, 0, 0, 14);
    // escritório
    (cx(13.6, 6.4, 13, '#f1efe6', 13.2, 3.2, 21, 0, 'galp', 1.4), cx(14, 0.5, 13.4, '#c6cbca', 13.2, 6.5, 21), cx(13.7, 0.9, 13.1, AZ, 13.2, 5.6, 21));
    (p.janelas(14.6, 1.7, 14.44, 3, 9.6, 2, 1.3), p.janelas(13.2, 4.3, 14.44, 4, 12.6, 1.9, 1.2));
    (cx(1.5, 2.3, 0.1, '#23303a', 8.2, 1.2, 14.46), cx(3, 0.16, 1.6, AZ, 8.2, 2.7, 13.7));
    for (const u of [10, 15.6]) for (const s of [-1, 1]) p.faixa(u + s * 1.35, 11.4, 0.1, 4.6);
    (p.guarita(-15, 3.4, AZ), p.tela(42, 30, -7, AZ), p.poste(18.6, 6), p.poste(-19.6, 5));
  },
  // borracharia da beira da estrada
  p => {
    p.piso(-16, -0.4, 16, 13, '#6b6d6c');
    borracharia(p, 4, 18.5, 17, 10, p.va == 1 ? '#1f4f8f' : p.va == 2 ? '#1d7a4a' : '#c4261d');
    (p.cx(6, 3, 5.5, '#e8dcc0', -10.5, 1.5, 18.5), p.cx(6.6, 0.16, 6.1, '#9c5a40', -10.5, 3.05, 18.5), p.cx(1, 2.1, 0.08, '#5d3d23', -9, 1.05, 15.72), p.janelas(-11.8, 1.7, 15.7, 1, 1.6, 1.3, 1));
    (pilhas(p, -4, 12.2, 3, 7), pilhas(p, 9.4, 12.2, 3, 6), emPe(p, 1.2, 1.6, 7), meios(p, -3.5, 15.6, 0.1));
    (p.cx(1.9, 0.5, 0.5, '#7a5230', -13, 0.45, 13.6), p.poste(15.4, 3), p.gramado(34, 26));
  },
  // Posto São Jorge e, nos fundos à direita, a borracharia do Adelar
  p => {
    (p.piso(-54, -0.4, 52, 27, '#66696a'), p.piso(-54, 27, -13, 43, '#7b766c', 0.045));
    posto(p, 16, '#1f4f8f', 1);
    borracharia(p, -33, 49.5, 30, 12, '#c4261d');
    (pilhas(p, -52, 42, 4, 8), pilhas(p, -17.5, 42, 4, 7), pilhas(p, -52, 40.6, 3, 5), emPe(p, -50, 29.2, 8), emPe(p, -26.5, 42.6, 5, '#232628'));
    // montanha de pneu velho atras
    for (let i = 0; i < 46; i++) { const a = i * 2.4, r = Math.sqrt(i) * 0.62; p.d.cil(0.53, 0.53, 0.27, i % 4 ? '#1b1d1e' : '#2a2d2e', p.m * (-10 + r * Math.cos(a)), 0.2 + Math.max(0, 2.6 - r * 0.62), 54 + r * Math.sin(a), (i % 5) * 0.24 - 0.4, 0, (i % 3) * 0.3 - 0.3, 12); }
    (p.caminhao(8, 44, '#8b3a2a', '#7a5a3c'), p.caminhao(14, 44, '#2f5f8a', '#8b6a45'), p.carreta(20.5, 46, '#d9dcd6'));
    (p.poste(-55, 30), p.poste(-14, 30), p.poste(52, 24), p.cx(2.4, 0.5, 0.5, '#7a5230', -20, 0.45, 41), p.gramado(118, 66));
  },
  // graxaria: moega suspensa onde o caminhão passa por baixo, caldeira, tanques e a esteira que desce da fábrica
  p => {
    const { cx, d, m, cil } = p, FE = '#7f8a8e', AM = '#e0a92c', Y = 5.9;
    (p.piso(-29, -0.4, 29, 27, '#77736a'), p.piso(0, 4, 17, 14, '#8f897c', 0.06));
    // pilares listrados e plataforma
    for (const u of [0.6, 8, 15.4]) for (const v of [5.2, 12.8]) {
      cx(0.55, Y, 0.55, '#a39d90', u, Y / 2, v);
      for (let i = 0; i < 4; i++) cx(0.6, 0.28, 0.6, i % 2 ? '#22262a' : AM, u, 0.5 + i * 0.28, v);
    }
    cx(16.4, 0.4, 8.8, '#8d877a', 8, Y + 0.2, 9);
    // duas moegas de aco com boca embaixo
    for (const u of [4.4, 11.6]) {
      (cx(5.4, 3, 5.6, '#a7aeb0', u, Y + 4.2, 9), d.cil(3.5, 0.9, 2.3, '#8f979a', m * u, Y + 1.55, 9, 0, Math.PI / 4, 0, 4), cx(1.5, 0.7, 1.5, '#4a5255', u, Y - 0.35, 9));
      for (const s of [-1, 1]) (cx(0.16, 3, 0.16, '#6f787b', u + s * 2.7, Y + 4.2, 6.14), cx(5.5, 0.16, 0.16, '#6f787b', u, Y + 4.2 + s * 1.2, 6.14));
      // ossada aparecendo por cima
      for (let i = 0; i < 14; i++) cx(0.9 + (i % 3) * 0.3, 0.22, 0.24, i % 3 ? '#e6dcc4' : '#b9654e', u - 2 + (i % 5), Y + 5.75 + (i % 4) * 0.12, 7.2 + ((i * 7) % 10) * 0.38, i * 1.1);
    }
    for (const y of [0.9, 1.5]) for (const v of [4.7, 13.3]) cx(16.4, 0.08, 0.08, AM, 8, Y + 0.3 + y, v);
    // escada
    for (let i = 0; i < 10; i++) cx(1, 0.1, 0.5, FE, 17.3, 0.5 + i * 0.6, 13 - i * 0.75);
    // casa da digestora, caldeira com chamine, tanques de sebo
    (p.bloco(26, 7.5, 9, 6, 34.5, '#9c6a50', '#c8281f'), p.janelas(0, 4.6, 29.96, 4, 11, 1.8, 1.2), cx(4, 4, 0.1, '#3a4145', 13, 2, 29.94));
    (cil(0.75, 0.95, 17, '#b7b2a3', -12, 8.5, 35, 14), cil(0.8, 0.8, 1, '#c8281f', -12, 16.6, 35, 14), d.cil(1.7, 1.7, 6, '#5d6568', m * -17, 2.2, 35, 0, 0, Math.PI / 2, 16));
    for (const u of [23, 27]) p.tanque(1.7, 6.5, u, 34);
    // esteira coberta que traz os restos la de cima
    for (let i = 0; i < 9; i++) { const k = i / 8; d.cx(2, 1.9, 3.7, i % 2 ? '#c6cbca' : '#b9bfbe', m * (11.6 - 0.6 * k), Y + 7 + k * 9, 11 + k * 27, -0.322, 0, 0); }
    (cx(3.4, 3.2, 3, '#b9bfbe', 11, Y + 16.2, 38.2), cx(3.8, 0.2, 3.4, '#8c8272', 11, Y + 17.9, 38.2));
    for (const [v, h] of [[20, 14], [29, 17], [37.6, Y + 15], [39.4, Y + 15]]) for (const s of [-1, 1]) cx(0.3, h, 0.3, FE, 11.2 + s * 1, h / 2, v);
    // tambores, balde e guarita
    for (let i = 0; i < 7; i++) cil(0.32, 0.32, 0.95, i % 3 ? '#2b5b8c' : '#c23a1e', -26 + (i % 4) * 0.75, 0.48, 29 + (i > 3) * 0.8, 10);
    (p.guarita(-26, 4, '#c8281f'), p.tela(60, 40, -20, '#5f7d68'), p.poste(28, 4), p.poste(-28, 24), p.gramado(60, 40));
  },
  // oficina da beira da estrada: tres boxes abertos, escritorio e patio
  p => {
    const { cx, d, m } = p, K = ['#1f4f8f', '#b8261a', '#1d6a4a'][p.va], AM = '#f0b429', H = 5.8, u0 = 5, v0 = 23, W = 27, P = 13, vf = v0 - P / 2;
    (p.piso(-22, -0.4, 22, 16.5, '#66696a'), p.piso(u0 - W / 2, vf, u0 + W / 2, v0 + P / 2, '#9b9c96', 0.07));
    (cx(W, H, 0.25, BR, u0, H / 2, v0 + P / 2, 0, 'galp', 1.4), cx(0.25, H, P, BR, u0 - W / 2, H / 2, v0, 0, 'galp', 1.4), cx(0.25, H, P, BR, u0 + W / 2, H / 2, v0, 0, 'galp', 1.4));
    (cx(W - 0.3, 1.5, 0.1, K, u0, 0.75, v0 + P / 2 - 0.18), cx(0.1, 1.5, P - 0.3, K, u0 - W / 2 + 0.17, 0.75, v0), cx(0.1, 1.5, P - 0.3, K, u0 + W / 2 - 0.17, 0.75, v0));
    p.agua2(W, P, '#a7aeb0', u0, H, v0, 0.18, 'galp', BR);
    (cx(W + 0.4, 1.7, 0.35, K, u0, H - 0.5, vf - 0.1), cx(W + 0.44, 0.2, 0.4, AM, u0, H - 1.42, vf - 0.1));
    for (const u of [-W / 2, -W / 6, W / 6, W / 2]) (cx(0.4, H - 1.3, 0.4, '#3a464c', u0 + u, (H - 1.3) / 2, vf), cx(0.58, 0.9, 0.58, AM, u0 + u, 0.45, vf));
    for (const v of [v0 - 3, v0 + 2.5]) cx(W - 1, 0.08, 0.3, '#fffbe8', u0, H - 0.5, v);
    // valeta de troca de oleo no box do meio, com borda amarela
    (p.piso(u0 - 0.55, vf + 1.5, u0 + 0.55, v0 + 3.6, '#1b1e20', 0.085), p.piso(u0 - 0.75, vf + 1.5, u0 - 0.55, v0 + 3.6, AM, 0.09), p.piso(u0 + 0.55, vf + 1.5, u0 + 0.75, v0 + 3.6, AM, 0.09));
    // bancada, painel de ferramentas, prateleira, tambores e compressor
    (cx(7, 0.1, 0.9, '#7a5230', u0 - 8.8, 0.95, v0 + 5.7), cx(6.8, 0.8, 0.7, '#5d3d23', u0 - 8.8, 0.45, v0 + 5.7), cx(6.4, 1.5, 0.06, '#c9ced1', u0 - 8.8, 2.2, v0 + 6.3));
    for (let i = 0; i < 12; i++) cx(0.08, 0.35 + (i % 4) * 0.16, 0.05, i % 3 ? '#4a5255' : '#b8261a', u0 - 11.6 + i * 0.5, 2.35, v0 + 6.24);
    (cx(1.1, 1.15, 0.6, '#b8261a', u0 - 3.9, 0.58, v0 + 5.8), cx(4.6, 0.08, 0.8, '#6b523a', u0 + 9.5, 1.5, v0 + 5.9), cx(4.6, 0.08, 0.8, '#6b523a', u0 + 9.5, 2.5, v0 + 5.9));
    for (let i = 0; i < 9; i++) cx(0.36, 0.42, 0.34, ['#f0b429', '#1f4f8f', '#e9ebe8'][i % 3], u0 + 7.6 + i * 0.47, 1.75 + (i % 2), v0 + 5.9);
    for (let i = 0; i < 4; i++) d.cil(0.3, 0.3, 0.9, i % 2 ? '#1f4f8f' : '#c23a1e', m * (u0 + 7.4 + i * 0.68), 0.45, v0 + 5.9, 0, 0, 0, 14);
    // talha de motor: cavalete, corrente e o motor pendurado
    (cx(3.2, 0.16, 0.16, AM, u0 - 9, 3.1, v0 + 1.5), cx(0.14, 3.1, 0.14, AM, u0 - 10.5, 1.55, v0 + 1.5), cx(0.14, 3.1, 0.14, AM, u0 - 7.5, 1.55, v0 + 1.5), cx(0.05, 1.1, 0.05, '#8d9295', u0 - 9, 2.5, v0 + 1.5), cx(0.62, 0.72, 1.15, '#59656b', u0 - 9, 1.6, v0 + 1.5), cx(0.34, 0.24, 1.05, '#8a5433', u0 - 9, 2.05, v0 + 1.5));
    // um caminhao no conserto e a carreta esperando
    p.caminhao(u0 + 9, v0 - 1, ['#a3191a', '#1f5fa8', '#e6b01e'][p.va], '#8b6a45');
    // escritorio
    (cx(8, 3.3, 7, '#f1efe6', -15.5, 1.65, 21.5), cx(8.4, 0.2, 7.4, '#9c5a40', -15.5, 3.4, 21.5), cx(8.1, 0.5, 7.1, K, -15.5, 2.95, 21.5), cx(1, 2.1, 0.08, '#23303a', -13, 1.05, 17.96), p.janelas(-16.8, 1.7, 17.94, 2, 3.8, 1.5, 1.1));
    (pilhas(p, -20, 15.4, 3, 6), emPe(p, 17.6, 15.6, 3), cx(1.9, 0.5, 0.5, '#7a5230', -15.5, 0.45, 16.8), p.poste(21, 3), p.poste(-21.4, 14), p.gramado(46, 34));
  },
];

// caixas de batida: u, v, largura, fundo
const G38 = [-38, 4, 3.4, 3];
export const BATEF = [
  [[-4, 34, 24, 9], [26, 34, 16, 9], [0, 5.6, 27, 1.3], [0, 14.8, 27, 1.3], [-28, 33, 2.4, 9]],
  [[4, 47, 66, 27], [45, 47, 22, 24], [-40, 45, 20, 14], [-46, 31, 13, 8], [-31, 34.6, 3.6, 5], [39, 25, 13, 13], G38],
  [[-12, 49, 14, 14], [6, 49, 14, 14], [24, 49, 14, 14], [42, 49, 14, 14], [-22.5, 45, 3, 3], [-25, 15.4, 6, 4], [-46, 33, 16, 9], [-34, 51, 7, 7], [31, 24, 12.6, 9], [-10, 15, 0.8, 0.8], [6, 15, 0.8, 0.8], [-10, 31, 0.8, 0.8], [6, 31, 0.8, 0.8], G38],
  [[-2, 48, 48, 20], [30, 47, 15, 11], [47, 22, 14, 8], [-28, 28, 17, 6], [-50, 39, 9, 9], [14, 27, 2.4, 9]],
  [[6, 48, 76, 24], [-43, 42, 18, 12], [51, 49, 6, 13], [42.5, 24, 8, 9]],
  [[14, 17, 35, 9.4], [-14, 36, 24, 10]],
  [[-6, 48, 54, 26], [33, 50, 20, 22], [48, 48, 8, 28], [-47, 32, 14, 9], [34.5, 26, 8, 13], [-2, 20, 0.8, 0.8], [10, 20, 0.8, 0.8], [22, 20, 0.8, 0.8], [10, 33, 25, 0.8], [-36, 57, 2, 2], G38],
  [[8, 46, 70, 20], [-44, 44, 16, 11], [43, 22, 17, 13], [-8, 27.5, 2.4, 9], [20, 27.5, 2.4, 9], [-24, 12, 5, 3], G38],
  [[-10, 48, 40, 22], [22, 48, 20, 18], [38, 54, 3, 3], [39, 42, 11, 5], [10.5, 33.6, 9, 4], [51, 56, 12, 14], [-46, 34, 12, 8], [30, 25, 2.4, 9], [-8, 32, 12, 4], G38],
  [],
  [[-7, 27, 24, 0.5], [-19, 17.5, 0.5, 19], [5, 17.5, 0.5, 19], [-11, 8, 0.5, 0.5], [-3, 8, 0.5, 0.5], [1.2, 18.6, 2.6, 12.8], [-14.6, 26.2, 7.4, 1.2], [-18, 12.2, 1.2, 3.8], [13.2, 21, 13.6, 13], [-14.7, 3.4, 3.4, 3]],
  [[4, 23.4, 17, 0.5], [-4.5, 18.5, 0.5, 10], [12.5, 18.5, 0.5, 10], [-10.5, 18.5, 6, 5.5], [4, 13.5, 0.5, 0.5], [-2.9, 12.2, 3.4, 1.1], [10.5, 12.2, 3.4, 1.1], [4.7, 1.6, 8, 0.6]],
  [[12, 34, 24, 9], [16, 5.6, 27, 1.3], [16, 14.8, 27, 1.3], [-33, 55.4, 30, 0.5], [-48, 49.5, 0.5, 12], [-18, 49.5, 0.5, 12], [-33, 43.5, 0.5, 0.5], [-50.2, 41.4, 4.8, 2.4], [-15.8, 42, 4.6, 1.1], [-10, 54, 8, 8], [8, 44, 2.6, 9], [14, 44, 2.6, 9], [20.5, 46, 2.6, 13], [-46, 29.2, 9, 0.6]],
  [...[0.6, 8, 15.4].flatMap(u => [5.2, 12.8].map(v => [u, v, 0.7, 0.7])), [6, 34.5, 26, 9], [-15.5, 35, 9, 4], [25, 34, 7.5, 3.6], [17.3, 9.6, 1.2, 7.4], [-26, 4, 3.2, 2.8], [11.2, 20, 2.4, 0.4], [-25, 29.4, 3, 1.6]],
  [[5, 29.5, 27, 0.5], [-8.5, 23, 0.5, 13], [18.5, 23, 0.5, 13], [0.5, 16.5, 0.6, 0.6], [9.5, 16.5, 0.6, 0.6], [14, 22, 2.6, 9], [-4, 24.5, 3.4, 1.4], [-3.8, 28.7, 7.2, 1.2], [14, 28.9, 6, 1.2], [-15.5, 21.5, 8, 7], [-18.9, 15.4, 3.4, 1.1], [18.8, 15.6, 3.4, 0.7]],
];
// de longe: u, v, largura, fundo, altura, telhado, parede
export const LONGEF = [
  [[0, 10.2, 34, 15, 5.8, '#f3f4f0', '#dfe3e2'], [-4, 34, 24, 9, 4, '#c6cbca', '#f1efe6'], [26, 34, 16, 9, 4.6, '#c6cbca', '#dfdccf']],
  [[4, 48, 66, 26, 8.5, '#a9b1b2', BR], [45, 47, 22, 24, 14, '#a9b1b2', BR], [-40, 45, 20, 14, 6, '#a9b1b2', '#e6e2d4']],
  [[-12, 49, 13, 13, 14, '#bcc4c6', '#cfd5d6'], [6, 49, 13, 13, 14, '#bcc4c6', '#cfd5d6'], [24, 49, 13, 13, 14, '#bcc4c6', '#cfd5d6'], [42, 49, 13, 13, 14, '#bcc4c6', '#cfd5d6'], [-2, 23, 18, 17, 6, '#c9cfcf', VD]],
  [[-2, 48, 48, 20, 6, '#b0aa9c', '#7a5b3c'], [-50, 40, 8.4, 6.8, 3.4, '#9c5a40', '#d9c39a']],
  [[6, 48, 76, 24, 6.4, '#a9b1b2', '#f4f5f1'], [-43, 42, 18, 12, 5, '#a9b1b2', '#f1efe6']],
  [[-14, 36, 24, 10, 5, '#d9651c', '#f1efe6']],
  [[-6, 48, 54, 26, 9, '#a9b1b2', '#f4f6f5'], [33, 50, 20, 22, 12, '#a9b1b2', '#e9eef2']],
  [[8, 46, 70, 20, 8, '#a9b1b2', '#e6e8e4'], [-44, 44, 16, 11, 7, '#a9b1b2', '#f1efe6']],
  [[-10, 48, 40, 22, 8, '#8f8a80', '#9c6a50'], [22, 48, 20, 18, 11, '#8f8a80', '#9c6a50']],
  [],
  [[-7, 17.5, 24, 19, 7, '#aeb6b8', BR], [13.2, 21, 13.6, 13, 6.4, '#c6cbca', '#f1efe6']],
  [[4, 18.5, 17, 10, 4.7, '#a7aeb0', BR], [-10.5, 18.5, 6, 5.5, 3, '#9c5a40', '#e8dcc0']],
  [[16, 10.2, 34, 15, 5.8, '#f3f4f0', '#dfe3e2'], [12, 34, 24, 9, 4, '#c6cbca', '#f1efe6'], [-33, 49.5, 30, 12, 4.7, '#a7aeb0', BR]],
  [[8, 9, 16, 8, 11, '#a7aeb0', '#a39d90'], [6, 34.5, 26, 9, 7.5, '#8c8272', '#9c6a50']],
  [[5, 23, 27, 13, 5.8, '#a7aeb0', BR], [-15.5, 21.5, 8, 7, 3.3, '#9c5a40', '#f1efe6']],
];

const FT = z => `800 ${z}px "Barlow Condensed","Arial Narrow",Arial`,
  escreve = (c, W, H, L, cor, x = W / 2) => {
    ((c.textAlign = 'center'), (c.textBaseline = 'middle'), (c.fillStyle = cor));
    L.forEach((t, i) => ((c.font = FT(Math.round((H / L.length) * (i ? 0.62 : 0.74)))), c.fillText(t, x, H * ((i + 0.54) / L.length), W * 0.94)));
  };
/* letreiros da firma: [u, y, v, largura, altura, desenho]. Viram para a estrada */
export function letreiros(f) {
  const N = f.n.toUpperCase(),
    fundo = (c, W, H, k) => ((c.fillStyle = k), c.fillRect(0, 0, W, H)),
    t = k => (c, W, H) => (fundo(c, W, H, k[0]), escreve(c, W, H, k[2] || [N], k[1])),
    cop = l => (c, W, H) => (fundo(c, W, H, '#ffffff'), marcaCop(c, W * 0.06, H * 0.1, W * 0.42), escreve(c, W * 0.46, H, l, VD, W * 0.74)),
    sad = l => (c, W, H) => (fundo(c, W, H, '#ffffff'), marcaSadia(c, W * 0.05, H * 0.12, W * 0.36), escreve(c, W * 0.5, H, l, '#17181a', W * 0.72));
  if (f.t == 18) return [[5, 5.3, 16.26, 22, 1.45, t([['#1f4f8f', '#b8261a', '#1d6a4a'][f.va], '#ffffff'])], [-15.5, 2.62, 17.9, 6.4, 0.62, t(['#f1efe6', '#1b1e20', ['PEÇAS E ESCRITÓRIO']])]];
  return [
    [[0, 5.65, 2.6, 15, 0.85, t([f.va == 1 ? '#c4261d' : f.va == 2 ? '#0f7a46' : '#e2a21c', f.va == 0 ? '#1b1e20' : '#ffffff'])], [-4, 4.05, 29.3, 11, 0.9, t(['#f1efe6', '#1b1e20', ['CONVENIÊNCIA E LANCHONETE']])], [26, 4.2, 29.3, 9, 0.8, t(['#6b7275', '#ffffff', ['BORRACHARIA']])]],
    [[4, 7.1, 34.75, 22, 2.1, cop(['FRIGORÍFICO'])], [45, 11, 34.7, 14, 2.8, cop(['CÂMARA FRIA'])]],
    [[-2, 6.9, 14.2, 11, 1.5, cop(['ARMAZÉM DE GRÃOS'])]],
    [[-2, 6.1, 37.2, 22, 1.7, t(['#3a2a1c', '#f0d9a8'])]],
    [[6, 5.3, 35.8, 22, 1.7, sad(['INCUBATÓRIO'])]],
    [[-14, 4.7, 28, 20, 1.5, t(['#d9651c', '#ffffff'])]],
    [[10, 5.9, 18.9, 16, 0.95, t([AZ, '#ffffff', ['RECEPÇÃO DE LEITE']])], [-6, 7.2, 34.75, 20, 2.2, t(['#ffffff', AZ])]],
    [[8, 6.9, 35.7, 26, 1.9, t(['#1b6b3a', '#ffffff'])]],
    [[-10, 7.2, 36.75, 20, 1.6, t(['#3a2a22', '#f3efe4'])]],
    [],
    [[-7, 6.5, 7.68, 23.8, 2.1, Object.assign((c, W, H, e) => faixa(c, W, H, e), { viva: 'fach' })], [14.6, 5.6, 14.42, 10, 0.8, t([AZ, '#ffffff', ['CARGAS EM GERAL']])]],
    [[4, 4.35, 13.22, 15.6, 1.3, t(['#f4c81e', '#17181a', [N]])], [-10.5, 2.55, 15.6, 4.6, 0.6, t(['#f1efe6', '#b8261a', ['FURO? É AQUI']])]],
    [[16, 5.65, 2.6, 15, 0.85, t(['#1f4f8f', '#ffffff', ['POSTO SÃO JORGE']])], [12, 4.05, 29.3, 11, 0.9, t(['#f1efe6', '#1b1e20', ['CONVENIÊNCIA E LANCHONETE']])], [-33, 4.35, 43.22, 24, 1.35, t(['#f4c81e', '#17181a', ['BORRACHARIA DO ADELAR']])]],
    [[8, 7.1, 4.5, 12, 1.3, t(['#c8281f', '#ffffff', ['CARGA DE RESTOS']])], [0, 6.5, 29.85, 13, 1.2, sad(['GRAXARIA'])]],
  ][f.t - 4];
}
// placa de entrada na beira da estrada
export function placaFirma(f) {
  if (f.t == 14) return Object.assign((c, W, H, e) => cartao(c, W, H, e, 'TRANSPORTES'), { viva: 'totem' });
  const k = f.t == 18 ? [['#1f4f8f', '#b8261a', '#1d6a4a'][f.va], '#ffffff'] : [['#1b1e20', '#ffffff'], ['#ffffff', VD], ['#ffffff', VD], ['#3a2a1c', '#f0d9a8'], ['#ffffff', '#17181a'], ['#d9651c', '#ffffff'], [AZ, '#ffffff'], ['#1b6b3a', '#ffffff'], ['#3a2a22', '#f3efe4'], 0, [AZ, '#ffffff'], ['#f4c81e', '#17181a'], ['#1f4f8f', '#ffffff'], ['#ffffff', '#17181a']][f.t - 4],
    m = f.t == 5 || f.t == 6 ? marcaCop : f.t == 8 || f.t == 17 ? marcaSadia : null,
    s = ['DIESEL E GASOLINA', 'FRIGORÍFICO', 'ARMAZÉM DE GRÃOS', 'MADEIRA E MARAVALHA', 'INCUBATÓRIO', 'COMPRA, VENDA E TROCA', 'RECEPÇÃO DE LEITE', 'CARGA E DESCARGA', 'FARINHA DE CARNE E OSSO', '', 'TRANSPORTES', 'PNEU, RODA E ESTEPE', 'BORRACHARIA DO ADELAR NOS FUNDOS', 'GRAXARIA E RESTOS', 'MECÂNICA, PINTURA E MOLAS'][f.t - 4];
  return (c, W, H) => {
    ((c.fillStyle = k[0]), c.fillRect(0, 0, W, H), (c.textAlign = 'center'), (c.textBaseline = 'middle'), (c.fillStyle = k[1]));
    if (m) (m(c, W * 0.24, H * 0.05, W * 0.52), (c.fillStyle = k[1]));
    else ((c.font = FT(H * 0.34)), c.fillText(f.n.toUpperCase(), W / 2, H * 0.34, W * 0.92));
    ((c.font = FT(H * 0.2)), c.fillText(s, W / 2, H * 0.8, W * 0.9));
  };
}

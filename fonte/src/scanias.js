// Scania P 93 H 250 cabine avançada: trucado com caçamba basculante e cavalo mecânico 4x2 com leito
import * as THREE from 'three';
import { S, mats, fin, toGeo, rpoly, plate2, arch, windowS, windowX, bumper, wiper, lerp } from './cars.js';
import { matP, matT, rodaAlu, defletor, aletas, desloca, novo, cabine, paralama, arco, tubo, cano, gap, letras, chassi, chassiF, tanque, retrovisor, interiorP } from './pesados1.js';
export const INFO6 = {
  p93: { nome: 'Scania P 93 H 250 caçamba (1996)', L: 7.6, W: 2.50, H: 3.05, WB: 4.0, massa: 10200, cx: .82, area: 7.4, R: .52, motor: 'sc113', engineAt: 'frente', cores: [{ n: 'Branco', c: '#ecece8' }, { n: 'Vermelho', c: '#a3191a' }, { n: 'Azul', c: '#1f4c8c' }, { n: 'Amarelo', c: '#dca61e' }, { n: 'Verde', c: '#1f5c46' }, { n: 'Prata', c: '#b0b4b8' }] },
  p93c: { nome: 'Scania P 93 H 250 cavalo (1997)', L: 6.05, W: 2.50, H: 3.45, WB: 3.5, massa: 6700, cx: .70, area: 7.9, R: .52, motor: 'sc113', engineAt: 'frente', cores: [{ n: 'Branco', c: '#ecece8' }, { n: 'Vermelho', c: '#a3191a' }, { n: 'Azul', c: '#1f4c8c' }, { n: 'Amarelo', c: '#dca61e' }, { n: 'Verde', c: '#1f5c46' }, { n: 'Prata', c: '#b0b4b8' }] },
};
const { PI, abs } = Math, V = (...a) => new THREE.Vector3(...a), R = .52;
function matS() { matP(); matT(); const m = mats(); if (!m.cacamba) Object.assign(m, { cacamba: S('#15171a', .34, .25), cacDentro: S('#33363a', .7, .3, { side: 2 }), laranja: S('#d9730f', .5, .05), refl: S('#c81a17', .3, .1), malha: S('#26282b', .6, .2) }); }
// [faixa principal, filete do meio, traço] conforme a pintura
function coresP(c, leito) { const h = {}; new THREE.Color(c).getHSL(h, THREE.SRGBColorSpace); if (leito && h.s < .25) return ['#74787f', '#a9adb3', '#2f3136']; return h.s < .25 ? ['#1c9187', '#c42a7d', '#c42a7d'] : h.h > .08 && h.h < .2 ? ['#1d4f9a', '#c9281e', '#c9281e'] : ['#ece9e0', '#e2a33c', '#ece9e0']; }

function cabP(b, X, leito) {
  const E = leito ? .60 : 0, D = X + 1.32, W = 1.205, P = a => a.map(([x, y]) => [x + X, y]);
  cabine(b, { R, y0: 1.045, y1: 2.84, ro: .13, rx: .17, crown: .05, n: 12, xf: [[1.045, D], [1.74, D], [1.84, D - .015], [2.64, D - .20]], xr: [[1.045, X - .52 - E], [2.64, X - .49 - E]], w: [[1.045, W - .008], [1.45, W], [1.84, W - .006], [2.64, W - .095]], rf: [[1.045, .10], [1.8, .12], [2.64, .15]], rr: .09, bow: .06 });
  delete b.bk.dark; b.box('dark', [X + .98, 1.06, 0], [.56, .02, 2.26], .01);
  paralama(b, [[X - .68, .60], ...arco(X, R, .66, .67, 172, 6, 20), [X + .665, .52]], [[.80, 0], [1.10, 0], [1.19, .004], [1.232, .020], [1.248, .05], [1.250, .10]], [X, .5]);
  b.normals(33); arch(b, X, .655, { y: R, y0: 1.045, lip: .008, zone: ['side'] });
  const T = (z, y) => b.at('x', 1, z, y);

  // grade larga: vão preto, tela no meio e quatro barras da cor
  const gd = rpoly([[-1.075, 1.075], [1.075, 1.075], [1.075, 1.535], [-1.075, 1.535]], .012, 2); b.cut('x', 1, gd, 'blk', { nmin: .3, zone: ['side'] });
  { const h = T(0, 1.3); b.box('malha', [h.p[0] + .003, 1.31, 0], [.006, .44, .80], .001); for (let i = 0; i <= 20; i++) b.box('dk2', [h.p[0] + .008, 1.31, lerp(-.39, .39, i / 20)], [.006, .44, .006], .001); for (let i = 0; i <= 11; i++) b.box('dk2', [h.p[0] + .008, lerp(1.10, 1.52, i / 11), 0], [.006, .005, .80], .001); }
  for (const y of [1.438, 1.328, 1.218, 1.100]) { const Q = []; for (let j = 0; j <= 12; j++) { const z = lerp(-1.085, 1.085, j / 12), h = T(z, y); Q.push({ p: [h.p[0] - .004, y, z], n: h.n }); } b.sweep('paint2t', Q, [[-.027, -.006], [-.025, .024], [-.016, .034], [.014, .034], [.024, .022], [.027, -.006]]); }
  for (const [z, w, t] of [[.455, .27, '93H'], [-.465, .23, '250']]) { const x = D + .046; b.box('blk', [x - .006, .985, z], [.012, .074, w], .004); letras(b, 'white', t, { ax: 'x', sg: 1, c: z, y: .985, h: .050, w: .052, gap: .012, t: .011, d: .004, fixo: x }); }
  // tampa da frente, placa SCANIA
  b.strip('gap', 'x', 1, [[-1.10, 1.545], [1.10, 1.545]], .008, 0, { step: .06 }); b.strip('gap', 'x', 1, [[-1.10, 1.545], [-1.10, 1.83], [1.10, 1.83], [1.10, 1.545]], .007, 0, { step: .06 });
  { const h = T(0, 1.655), x = h.p[0]; b.box('blk', [x + .004, 1.655, 0], [.024, .118, .66], .006); letras(b, 'white', 'SCANIA', { ax: 'x', sg: 1, c: 0, y: 1.655, h: .080, w: .092, gap: .009, t: .020, d: .008, fixo: x + .015 }); }

  // quina arredondada: a faixa acompanha a curva da chapa
  const quina = (s, m, y, l) => { const f = b.cf, rf = f.rf(y), w = f.w(y), Q = []; for (let i = -1; i <= 11; i++) { const a = Math.min(10, Math.max(0, i)) / 10 * PI / 2, z = w - rf + rf * Math.cos(a) - (i > 10 ? .02 : 0), x = f.xf(y) - rf + rf * Math.sin(a) - .06 * (z / w) ** 2 - (i < 0 ? .02 : 0); Q.push({ p: [x, y, s * z], n: [Math.sin(a), 0, s * Math.cos(a)] }); } for (const g of [1, -1]) b.sweep(m, Q, [[-l / 2 * g, .0025], [l / 2 * g, .0025]]); };
  const xq = D - .165, zq = W - .118;
  // faixas: no leito sobem atrás da porta; na cabine curta são três fios que param na placa
  if (leito) { const y0 = 1.665, p = [[xq, y0], [X, y0]]; for (let k = 0; k <= 8; k++) { const a = k / 8 * PI / 2; p.push([X - .86 - .16 * Math.sin(a), y0 + .16 - .16 * Math.cos(a)]); } p.push([X - 1.018, 2.2], [X - 1.000, 2.62]); b.both(s => {
    for (const [m, d, l] of [['faixa1', -.030, .026], ['faixa2', 0, .020], ['faixa3', .032, .030]]) { b.strip(m, 'z', s, desloca(p, d), l, 0, { step: .05 }); b.strip(m, 'x', 1, [[s * zq, y0 - d], [s * .39, y0 - d]], l, 0, { step: .04 }); quina(s, m, y0 - d, l); }
    for (const [m, y, l] of [['faixa1', 1.432, .024], ['faixa3', 1.396, .026]]) b.strip(m, 'z', s, [[X - 1.05, y], [xq, y]], l, 0, { step: .1 }); }); } else
  b.both(s => {
    for (const [m, y, l] of [['faixa1', 1.690, .017], ['faixa1', 1.660, .017], ['faixa2', 1.633, .010], ['faixa1', 1.606, .017], ['faixa1', 1.578, .014]]) { b.strip(m, 'z', s, [[X - .43, y], [xq, y]], l, 0, { step: .08 }); b.strip(m, 'x', 1, [[s * zq, y], [s * .39, y]], l, 0, { step: .04 }); quina(s, m, y, l); }
    b.strip('faixa3', 'z', s, [[X - .43, 1.415], [xq, 1.395]], .018, 0, { step: .08 });
    for (let i = 0; i < 5; i++) b.strip('faixa3', 'z', s, [[X - .43, 1.855 - i * .014], [X - .30, 1.735 - i * .009], [X - .13 - i * .012, 1.600]], .013, 0, { step: .04 });
  });

  // vidros
  windowX(b, 1, [[-1.055, 1.875], [1.055, 1.875], [.955, 2.620], [-.955, 2.620]], { r: .10, rub: .036 }); for (const z of [.90, .10]) wiper(b, 1, z, 1.852, z - .58, 1.985);
  for (const z of [.86, .62, .06, -.18]) b.box('blk', [D + .008, 1.850, z], [.05, .026, .14], .008); { const h = T(-.42, 1.845); b.lathe('blk', [[0, .035], [.022, .03], [.026, 0]], h.p, [1, .3, 0], 12); }
  windowS(b, P([[-.215, 1.925], [.945, 1.925], [.800, 2.560], [-.215, 2.560]]), { r: .055, rub: .024 }); if (!leito) windowX(b, -1, [[-.62, 2.05], [.62, 2.05], [.58, 2.50], [-.58, 2.50]], { r: .07, rub: .022 });
  b.both(s => { b.strip('blk', 'z', s, P([[-.215, 2.592], [.78, 2.592], [.985, 1.93]]), .036, .024, { step: .08 }); b.strip('chrome', 'z', s, P([[.63, 1.93], [.63, 2.555]]), .014, .010); });
  // porta e vincos
  gap(b, rpoly(P([[-.300, 1.250], [.36, 1.225], [.56, 1.090], [1.055, 1.090], [1.055, 1.86], [.840, 2.640], [-.300, 2.640]]), .035), true, .010);
  b.both(s => {
    for (const y of [1.475, 1.300]) b.strip('gap', 'z', s, [[X - .45 - E, y], [D - .09, y]], .006, 0, { step: .1 }); b.strip('gap', 'z', s, P([[1.215, 1.06], [1.215, 1.83]]), .006, 0);
    const h = b.at('z', s, X - .15, 1.525); b.box('blk', [X - .13, 1.520, h.p[2] + s * .014], [.19, .032, .024], .010); b.box('blk', [X - .37, 1.535, h.p[2] + s * .003], [.055, .065, .008], .010); b.box('polido', [X - .37, 1.535, h.p[2] + s * .008], [.034, .036, .004], .006);
    for (const y of [1.36, 1.84]) { const q = b.at('z', s, X + 1.055, y); b.box('paint2t', [X + 1.065, y, q.p[2] + s * .010], [.03, .08, .022], .006); }
    if (leito) { const v = rpoly(P([[-.94, 1.955], [-.44, 1.955], [-.44, 2.520], [-.94, 2.520]]), .06); b.strip('paint2t', 'z', s, v, .026, .010, { closed: true, step: .1 }); b.strip('gap', 'z', s, v.map(([x, y]) => [X - .69 + (x - X + .69) * .93, 2.2375 + (y - 2.2375) * .935]), .005, 0, { closed: true, step: .1 }); } else for (const [y, w] of [[2.28, .06], [2.18, .06]]) b.box('dk2', [X - .37, y, b.at('z', s, X - .37, y).p[2] + s * .003], [w, .05, .005], .002);
  });
  b.strip('paint2t', 'x', 1, [[-.95, 2.668], [.95, 2.668]], .020, .012, { step: .08 }); b.both(s => b.strip('paint2t', 'z', s, P([[-.44 - E, 2.672], [1.02, 2.672]]), .018, .012, { step: .1 }));

  // parte de baixo da frente: caixas dos faróis, piscas de canto, painel central com fresta
  b.box('dk2', [D - .10, .90, 0], [.10, .34, 2.2], .01); b.box('paint2t', [D - .005, .945, 0], [.085, .185, 1.26], .018); b.box('paint2t', [D - .012, .835, 0], [.060, .060, .86], .016); b.box('dark', [D + .0385, .985, 0], [.004, .034, .46], .002); for (const z of [-.30, .30]) b.box('dk2', [D + .037, .86, z], [.006, .05, .16], .004); b.both(s => { b.box('blk', [D + .039, .955, s * .612], [.006, .05, .022], .004); b.lathe('dk2', [[0, .006], [.012, .004], [.013, 0]], [D + .038, .885, s * .585], [1, 0, 0], 10); });
  b.both(s => {
    b.box('blk', [D - .035, .895, s * .895], [.11, .300, .50], .016); b.box('silver', [D + .012, .895, s * .845], [.03, .205, .300], .02); b.lathe('mir', [[0, -.022], [.050, -.016], [.082, 0]], [D + .030, .895, s * .845], [1, 0, 0], 20); b.box('lamp', [D + .027, .895, s * .845], [.022, .215, .310], .02); for (let i = -4; i <= 4; i++) b.box('lens', [D + .039, .895, s * (.845 + i * .032)], [.003, .19, .003], .001);
    b.box('amber', [D - .045, .895, s * 1.135], [.150, .225, .120], .022); b.box('blk', [D - .13, .895, s * 1.150], [.05, .300, .10], .010);
  });
  // para-choque de aço preto, neblina, vão do engate, placa
  bumper(b, 'blk', 1, { x: D + .145, w: 1.245, r: .09, ret: .50, bow: .06, y: .555, prof: [[-.05, -.175], [-.010, -.170], [.004, -.150], [.006, .145], [-.004, .168], [-.05, .175], [-.17, .175]] });
  { const x = D + .150; b.box('chassi', [D - .02, .54, 0], [.20, .26, 1.9], .02); b.box('dark', [x + .001, .635, -.02], [.012, .062, .27], .012); for (const z of [-.42, -.30, .30, .42]) b.lathe('dark', [[0, .003], [.014, .002], [.015, 0]], [x - .003, .62, z], [1, 0, 0], 10); b.box('blk', [x + .006, .475, 0], [.012, .150, .42], .004); b.dec.push({ k: 'plate', x: x + .013, y: .475, z: 0, w: .40, h: .13, sg: 1 }); b.both(s => { const q = x - .060 * (.90 / 1.245) ** 2; b.box('silver', [q + .001, .555, s * .90], [.022, .110, .235], .010); b.box('lamp2', [q + .011, .555, s * .90], [.020, .118, .245], .012); }); }
  // escada na frente da roda: painel na cor e dois pisos de alumínio
  b.both(s => { b.box('paint2t', [X + .895, .80, s * 1.010], [.48, .54, .03], .008); b.box('paint2t', [X + .690, .80, s * 1.105], [.03, .52, .20], .010); for (const y of [.965, .655]) { b.box('alum', [X + .930, y, s * 1.120], [.44, .034, .20], .008); for (let i = 0; i < 6; i++) b.box('dk2', [X + .77 + i * .064, y + .018, s * 1.120], [.022, .003, .15], .001); } for (const y of [.78, .86]) b.box('dark', [X + .88, y, s * 1.027], [.018, .040, .004], .002); });
  // guarda-sol preto comprido e luzes do teto
  { const pr = [[D - .30, 2.800], [D - .13, 2.790], [D + .02, 2.735], [D + .19, 2.640], [D + .205, 2.615]], N = 16, q = (i, j) => { const z = lerp(-1.13, 1.13, j / N), u = abs(z) / 1.13, p = pr[i]; return [p[0] - .11 * u ** 4 * (i ? 1 : .3) - .03 * u * u, p[1] - .035 * u ** 4, z]; }, ns = [[.2, .98, 0], [.3, .95, 0], [.5, .86, 0], [.55, .84, 0], [.9, .4, 0]];
    for (let i = 0; i < 4; i++) for (let j = 0; j < N; j++) { const e = (a, c, d, g) => { const p = q(a, c); return { p: [p[0], p[1] - d, p[2]], n: ns[a].map(v => v * g) }; }; b.quad('blk', e(i, j, 0, 1), e(i, j + 1, 0, 1), e(i + 1, j + 1, 0, 1), e(i + 1, j, 0, 1)); b.quad('blk', e(i, j, .008, -1), e(i, j + 1, .008, -1), e(i + 1, j + 1, .008, -1), e(i + 1, j, .008, -1)); }
    b.both(s => { for (const z of [.35, .85]) { const j = Math.round((s * z / 1.13 + 1) / 2 * N), a = q(1, j), c = q(3, j); tubo(b, 'dk2', [a[0], a[1] + .012, a[2]], [c[0], c[1] + .012, c[2]], .010, 6); } b.box('blk', [D - .34, 2.822, s * .92], [.15, .065, .10], .012); b.box('red', [D - .42, 2.825, s * .92], [.012, .045, .08], .004); b.box('amber', [D - .262, 2.825, s * .92], [.012, .045, .08], .004); }); }
  retrovisor(b, [X + .90, 2.47, 1.12], [X + 1.12, 1.835, 1.18], [X + 1.16, 2.18, 1.40], .50, .22); b.both(s => b.box('blk', [X + 1.165, 2.18, s * 1.40], [.07, .47, .19], .03));
  // tomada de ar alta atrás da cabine
  if (!leito) { b.box('blk', [X - .61, 2.25, .98], [.15, .56, .26], .02); for (let i = 0; i < 11; i++) b.box('dk2', [X - .61, 2.03 + i * .044, 1.112], [.13, .014, .010], .002); cano(b, 'blk', [[X - .61, 1.98, .98], [X - .61, 1.6, .98], [X - .60, 1.35, .80], [X - .45, 1.22, .55]], .075, 12, 14); }
  b.both(s => b.box('borr', [X - .71, .50, s * 1.03], [.012, .44, .42], .003));
  interiorP(b, { dx: X + .98, dy: 1.70, w: .98, sx: X + .10, sy: 1.50, t: .28, cama: leito ? X - .80 : 0 }); b.box('dark', [X + .35, 1.30, 0], [1.6, .03, 2.0], .01);
  return { forro: [X - .6 - E, X + 1.5, 1.50] };
}

// basculante: eixo atras, dobradica da tampa em cima, base e ponta do pistao
const EB = [-3.48, 1.27], PB = [.62, .93], PT = [1.30, 1.33], ANG = .84;
function malhas(b) { const G = new THREE.Group(), M = mats(); b.normals(50); for (const t of b.tri) b.raw(t.mat, t.v); for (const k in b.bk) if (b.bk[k].p.length) { const m = new THREE.Mesh(toGeo(b.bk[k]), M[k]); m.name = k; m.castShadow = m.receiveShadow = true; G.add(m); } return G; }
// p de 0 (deitada) a 1 (em pe)
function basculante(G, b, t, x0) {
  const M = mats(), B = new THREE.Group(), I = new THREE.Group(), T = new THREE.Group(), P = new THREE.Group(), ht = 2.30, n = 5, l = .80, E = [];
  B.position.set(...EB, 0); I.position.set(-EB[0], -EB[1], 0); I.name = 'basc'; T.position.set(x0, ht, 0);
  const g = malhas(t); g.position.set(-x0, -ht, 0); T.add(g); I.add(malhas(b), T); B.add(I);
  for (let i = 0; i < n; i++) { const r = .098 - i * .012, m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, 14).rotateZ(-PI / 2).translate(l / 2, 0, 0), i ? M.steel : M.chassi); m.castShadow = true; P.add(m); E.push(m); }
  P.position.set(...PB, 0); G.add(B, P);
  const ab = p => {
    const a = p * ANG, c = Math.cos(a), s = Math.sin(a), X = PT[0] - EB[0], Y = PT[1] - EB[1], x = EB[0] + X * c - Y * s - PB[0], y = EB[1] + X * s + Y * c - PB[1], d = Math.hypot(x, y);
    B.rotation.z = a; T.rotation.z = -a; P.rotation.z = Math.atan2(y, x); E.forEach((m, i) => { m.position.x = Math.max(0, (d - l) * i / (n - 1)); m.visible = !i || d > l + .02 || i == n - 1; });
  };
  ab(0); G.userData.basc = ab;
}

// f: o que fica no chassi; b: a caixa que levanta; t: a tampa de tras
function cacamba(f, b, t, x0, x1) { // x0 cauda, x1 testa
  const y0 = 1.33, y1 = 2.30, yb = 1.86, w = 1.215, L = x1 - x0, xm = (x0 + x1) / 2, m = 'cacamba', n = 11;
  // testa alta de cantos chanfrados, com reforços
  { const g = plate2([[-w - .02, 1.42], [-w + .10, 1.29], [w - .10, 1.29], [w + .02, 1.42], [w + .02, 2.80], [w - .22, 3.02], [-w + .22, 3.02], [-w - .02, 2.80]].map(([z, y]) => [-z, y]), .05, .006); g.rotateY(PI / 2); g.translate(x1 - .05, 0, 0); b.geo(m, g); b.box(m, [x1 + .015, 2.98, 0], [.06, .07, 1.98], .012); for (const z of [-.55, .55]) b.box(m, [x1 + .025, 2.12, z], [.06, 1.62, .10], .012); }
  b.both(s => {
    // lado: chapa de cima inclinada, cinta e parte de baixo com costelas
    const q = (x, y, z, n) => ({ p: [x, y, s * z], n: [n[0], n[1], s * n[2]] }), nn = [0, -.10, 1], a = x0 + .02, c = x1 - .02;
    b.quad(m, q(a, yb, w - .045, nn), q(c, yb, w - .045, nn), q(c, y1, w, nn), q(a, y1, w, nn)); b.quad(m, q(a, y0, w - .07, [0, 0, 1]), q(c, y0, w - .07, [0, 0, 1]), q(c, yb, w - .07, [0, 0, 1]), q(a, yb, w - .07, [0, 0, 1]));
    b.quad('cacDentro', q(a, 1.42, w - .13, [0, 0, -1]), q(c, 1.42, w - .13, [0, 0, -1]), q(c, y1, w - .05, [0, 0, -1]), q(a, y1, w - .05, [0, 0, -1]));
    b.box(m, [xm, y1 + .01, s * (w - .02)], [L - .02, .075, .09], .014); b.box(m, [xm, yb, s * (w - .025)], [L - .02, .075, .085], .014); b.box(m, [xm, y0, s * (w - .055)], [L - .02, .085, .10], .012);
    for (let i = 0; i < n; i++) { const x = lerp(x0 + .08, x1 - .14, i / (n - 1)); b.box(m, [x, (y0 + yb) / 2, s * (w - .045)], [.075, yb - y0, .085], .010); }
    for (let i = 0; i < n - 1; i++) { const x = lerp(x0 + .08, x1 - .14, (i + .5) / (n - 1)); for (const [d, k] of [[-.05, 'refl'], [.05, 'white']]) b.box(k, [x + d, y0, s * (w - .003)], [.10, .045, .004], .001); }
    // sobrechassi, apoios e braço da tampa
    f.box('chassi', [xm - .1, 1.19, s * .42], [L - .5, .12, .09], .008); for (let i = 0; i < 6; i++) b.box('chassi', [lerp(x0 + .4, x1 - .4, i / 5), 1.25, s * .80], [.08, .10, .72], .006); b.box(m, [x0 + .02, y1 + .07, s * (w - .06)], [.20, .12, .05], .012); b.lathe('steel', [[0, .03], [.022, .028], [.026, 0]], [x0 - .02, y1 + .08, s * (w - .035)], [0, 0, s], 10);
  });
  b.box('cacDentro', [xm, 1.42, 0], [L - .06, .02, 2 * w - .24], .002); b.box('cacDentro', [x1 - .06, 2.2, 0], [.01, 1.5, 2 * w - .12], .002);
  // tampa de trás
  t.box(m, [x0 - .005, 1.84, 0], [.05, 1.0, 2 * w - .06], .010); for (const y of [1.37, 1.86, 2.30]) t.box(m, [x0 - .04, y, 0], [.06, .08, 2 * w - .04], .010); for (const z of [-1.12, -.56, 0, .56, 1.12]) t.box(m, [x0 - .035, 1.84, z], [.05, .92, .08], .008);
  for (let i = 0; i < 8; i++) t.box(i % 2 ? 'white' : 'refl', [x0 - .072, 1.37, lerp(-1.05, 1.05, i / 7)], [.004, .045, .20], .001);
  f.box('chassi', [PB[0], .92, 0], [.26, .16, .84], .01); b.box('chassi', [PT[0], PT[1] - .02, 0], [.22, .10, .34], .01);
}

function vesteFaixa(G, leito) {
  const U = G.userData, fx = {}; G.traverse(o => { if (/^faixa/.test(o.name)) o.material = fx[o.name] = o.material.clone(); }); let base; const pinta = c => { const k = coresP(c, leito); for (let i = 0; i < 3; i++) fx['faixa' + (i + 1)]?.color.set(k[i]); }; pinta('#ecece8');
  Object.defineProperty(U, 'setCor', { configurable: true, enumerable: true, set(f) { base = f; }, get() { return c => { base?.(c); pinta(c); }; } });
  return G;
}
function p93() {
  matS(); const b = novo(), cx = novo(), tp = novo(), X = 2.45, E = [-1.50, -2.76], x0 = -3.62, x1 = 1.60, c = cabP(b, X), xt = -3.52;
  chassiF(b, { x0: xt, x1: X + 1.24, FX: X, RX: E[0], R2: E[1], R, y: 1.12, zf: 1.02, zr: .93 });
  cacamba(b, cx, tp, x0, x1);
  b.both(s => {
    // tanque redondo polido com cintas
    { const k = [[0, 0], [.22, .008], [.290, .035], [.312, .08], [.312, 1.12], [.290, 1.165], [.22, 1.192], [0, 1.20]]; k.keep = 1; b.lathe('polido', k.reverse(), [.02, .80, s * .86], [1, 0, 0], 30); for (const x of [.30, .92]) { b.lathe('steel', [[.312, 0], [.318, .002], [.318, .048], [.312, .05]], [x, .80, s * .86], [1, 0, 0], 30); b.box('chassi', [x + .02, .86, s * .56], [.06, .46, .26], .01); } b.lathe('blk', [[0, .06], [.045, .056], [.05, .04], [.05, 0]], [1.02, 1.09, s * .92], [0, 1, s * .2], 14); }
    // para-lamas e para-barros de trás
    b.box('plas', [E[0] + .66, .92, s * .93], [.014, .46, .60], .003); b.box('borr', [xt - .02, .66, s * .93], [.014, .72, .62], .003); b.box('chassi', [xt - .01, 1.03, s * .80], [.05, .05, .86], .006);
    b.box('blk', [xt - .03, 1.13, s * .84], [.05, .15, .40], .01); for (const [z, m, w] of [[.965, 'amber', .11], [.84, 'red', .12], [.715, 'red', .10]]) b.box(m, [xt - .058, 1.13, s * z], [.02, .12, w], .006);
  });
  b.box('blk', [xt - .02, 1.03, 0], [.02, .15, .42], .004); b.dec.push({ k: 'plate', x: xt - .033, y: 1.03, z: 0, w: .40, h: .13, sg: -1 });
  // caixa laranja, bateria e bombona de ar atrás da cabine
  b.box('laranja', [X - .72, 1.34, .82], [.26, .24, .30], .03); b.box('blk', [X - .72, 1.475, .82], [.20, .03, .22], .01); b.box('blk', [1.50, .84, -.86], [.36, .34, .46], .03); b.box('dk2', [1.50, 1.02, -.86], [.38, .03, .48], .01);
  cano(b, 'polido', [[X - .55, .58, .45], [X - .80, .50, .70], [X - .88, .47, .95], [X - .92, .46, 1.20]], .042, 12, 12);
  const d = rodaAlu(R, false, true), t = rodaAlu(R, true, false, 26);
  const G = fin(b, 'p93', { R, FX: X, RX: E[0], rodas: [[X, 1.02, d], [X, -1.02, d], ...E.flatMap(x => [[x, .93, t], [x, -.93, t]])].map(([x, z, geos]) => ({ x, z, R, geos })), tail: V(X - .94, .46, 1.24), plate: 'ABC-1996', black: 0, ...c });
  basculante(G, cx, tp, x0);
  return vesteFaixa(G);
}
function p93c() {
  matS(); const b = novo(), X = 1.55, RX = -1.95, x0 = -3.02, c = cabP(b, X, 1);
  chassi(b, { x0, x1: X + 1.24, FX: X, RX, R, y: 1.00, zf: 1.02, zr: .93, xm: X - 1.18, a0: 12, a1: 172, mp: 'tanqueC' });
  defletor(b, { x0: X + .22, x1: X - 1.18, dy: -.055 }); aletas(b, { dx: X - 1.545, dy: -.05, dw: .027 });
  b.both(s => {
    tanque(b, 'tanqueC', -.92, .02, .74, s * .90, .56, .54, { r: .10 });
    b.box('blk', [.36, .78, s * .92], [.52, .34, .44], .03); b.box('dk2', [.36, .96, s * .92], [.54, .03, .46], .01); for (const x of [.23, .49]) b.box('dk2', [x, .80, s * 1.145], [.15, .22, .012], .005);
    cano(b, 'alum', [[.60, .60, s * 1.10], [.60, .42, s * 1.14], [.36, .40, s * 1.16], [.12, .42, s * 1.14], [.12, .60, s * 1.10]], .014, 8, 24); b.box('alum', [.36, .415, s * 1.09], [.44, .02, .14], .006);
    b.box('alum', [X + .92, .325, s * 1.08], [.36, .022, .20], .008); for (const x of [.78, 1.05]) b.box('chassi', [X + x, .43, s * 1.04], [.025, .20, .04], .006);
  });
  cano(b, 'polido', [[-.98, .62, -.35], [-1.10, .58, -.62], [-1.16, .56, -.90], [-1.20, .55, -1.18]], .042, 12, 12);
  const d = rodaAlu(R, false, true), t = rodaAlu(R, true, false);
  const G = fin(b, 'p93c', { R, FX: X, RX, rodas: [[X, 1.02, d], [X, -1.02, d], [RX, .93, t], [RX, -.93, t]].map(([x, z, geos]) => ({ x, z, R, geos })), tail: V(-1.22, .55, -1.22), plate: 'ABC-1997', black: 0, ...c });
  return vesteFaixa(G, 1);
}
export const VEIC6 = { p93, p93c };

// FNM de cabine nova, anos 70: 180 com baú frigorífico (8x2) e 210 cavalo mecânico
import * as THREE from 'three';
import { S, mats, fin, rpoly, arch, windowS, windowX, bumper, wiper, roundLamp, lerp } from './cars.js';
import { matP, matF, novo, farol, cabine, paralama, arco, tubo, cano, gap, letras, rodaP, chassi, chassiF, tanque, interiorP } from './pesados1.js';
import { bauFrio, quadro, brasao } from './pesados2.js';
export const INFO5 = {
  fnm180: { nome: 'FNM 180 Baú Sadia (1974)', L: 10.3, W: 2.50, H: 3.85, WB: 5.6, massa: 9800, cx: .98, area: 8.6, R: .53, motor: 'fnm', engineAt: 'frente', blusa: '#ebe4cc', cores: [{ n: 'Azul Sadia', c: '#5fa3a8' }] },
  fnm210: { nome: 'FNM 210 cavalo mecânico (1975)', L: 5.95, W: 2.50, H: 2.88, WB: 3.6, massa: 6400, cx: .88, area: 6.8, R: .53, motor: 'fnm', engineAt: 'frente', cores: [{ n: 'Cinza-azulado', c: '#5d6c86' }, { n: 'Laranja', c: '#c9571f' }, { n: 'Verde', c: '#5f8f7e' }, { n: 'Branco', c: '#e9e7dd' }, { n: 'Vermelho', c: '#9c211c' }, { n: 'Amarelo', c: '#dca322' }] },
};
const { PI, abs } = Math, V = (...a) => new THREE.Vector3(...a), R = .53;
// cabine comum; X é o eixo dianteiro e todas as medidas em x partem dele
function cab(b, X, sad) {
  const D = X + 1.35, P = a => a.map(([x, ...r]) => [x + X, ...r]), T = (z, y) => b.at('x', 1, z, y), W = 1.205;
  cabine(b, { R, y0: .76, y1: 2.86, ro: .13, rx: .20, crown: .075, n: 13, xf: [[.76, D - .03], [1.3, D], [1.8, D - .012], [1.96, D - .04], [2.62, D - .235]], xr: [[.76, X - .75], [2.0, X - .75], [2.62, X - .71]], w: [[.76, W - .012], [1.3, W], [1.85, W - .006], [1.98, W - .018], [2.62, W - .105]], rf: [[.76, .17], [1.9, .17], [2.62, .16]], rr: .12, bow: .085 });
  delete b.bk.dark; b.box('dark', [X + 1.0, .79, 0], [.54, .02, 2.26], .01); // assoalho só na frente da roda
  paralama(b, [[X - .70, .56], ...arco(X, R, .70, .72, 172, 12, 18), [X + .705, .60]], [[1.02, 0], [1.16, 0], [1.205, .006], [1.235, .024], [1.248, .055], [1.250, .085]], [X, .5]);
  b.normals(34); arch(b, X, .69, { y: R, y0: .76, lip: .012, zone: ['side'] });
  // para-brisa em duas folhas com coluna fina, e vidros do lado
  b.both(s => windowX(b, 1, [[s * .030, 1.975], [s * 1.070, 1.985], [s * .975, 2.590], [s * .030, 2.610]], { r: .085, rub: .022 }));
  b.cut('x', 1, [[-1, 2.545], [1, 2.545], [1, 2.7], [-1, 2.7]], 'fumeF', { from: 'glass', nmin: .2 });
  windowS(b, P([[.780, 1.995], [1.115, 1.995], [.925, 2.580], [.780, 2.580]]), { r: .035, rub: .016 }); windowS(b, P([[.150, 1.995], [.735, 1.995], [.735, 2.580], [.150, 2.580]]), { r: .05, rub: .018 }); windowS(b, P([[-.560, 1.995], [.050, 1.995], [.050, 2.570], [-.520, 2.570]]), { r: .10, rub: .022 });
  b.both(s => b.strip('chrome', 'z', s, P([[.757, 1.99], [.757, 2.58]]), .020, .010)); windowX(b, -1, [[-.62, 2.06], [.62, 2.06], [.58, 2.50], [-.58, 2.50]], { r: .08, rub: .022 });
  if (sad) { // faixa creme da frente (com degrau), colunas e portas: segue na pintura, com ferrugem e tudo
    for (const Q of [[[-.66, 1.785], [.66, 1.785], [.73, 1.865], [.73, 2.64], [-.73, 2.64], [-.73, 1.865]], [[.73, 1.865], [1.3, 1.865], [1.3, 2.64], [.73, 2.64]], [[-.73, 1.865], [-1.3, 1.865], [-1.3, 2.64], [-.73, 2.64]]]) b.cut('x', 1, Q, 'blusa', { nmin: .42, zone: ['side'] });
    b.both(s => b.cut('z', s, rpoly(P([[.135, 1.345], [.42, 1.215], [1.135, 1.165], [1.135, 1.945], [.135, 1.945]]), .035), 'blusa', { zone: ['side'], nmin: .5 }));
  }
  // calha do teto, vincos e tampa da frente
  b.both(s => b.strip('paint2t', 'z', s, P([[-.60, 2.635], [.2, 2.645], [.90, 2.640]]), .022, .016, { step: .12 })); b.strip('paint2t', 'x', 1, [[-.98, 2.648], [-.4, 2.660], [.4, 2.660], [.98, 2.648]], .024, .020, { step: .1 });
  b.strip('gap', 'x', 1, [[-.70, .80], [-.70, 1.70], [-.665, 1.765], [.665, 1.765], [.70, 1.70], [.70, .80]], .009, 0, { step: .06 }); b.both(s => { b.strip('chrome', 'x', 1, [[s * .712, 1.00], [s * .712, 1.72]], .008, .007, { step: .1 }); for (const [z, y] of [[.655, 1.71], [.655, 1.40], [.30, 1.735]]) { const h = T(s * z, y); b.lathe('cromoF', [[0, .014], [.010, .012], [.016, 0]], h.p, h.n, 10); } });
  // grade em U: bojo na cor, fundo escuro e barras claras
  const U = rpoly([[-.545, 1.585], [-.40, 1.640], [.40, 1.640], [.545, 1.585], [.515, 1.30], [.375, 1.00], [-.375, 1.00], [-.515, 1.30]], .07, 4), k = 1.0; b.cut('x', 1, U, 'dark', { nmin: .3 });
  { const pts = U.map(([z, y]) => [z * k, y]), S0 = [], n = pts.length; for (let i = 0; i < n; i++) { const a = pts[i], c = pts[(i + 1) % n], l = Math.hypot(c[0] - a[0], c[1] - a[1]), m = Math.max(1, Math.round(l / .07)); for (let j = 0; j < m; j++) { const h = T(lerp(a[0], c[0], j / m), lerp(a[1], c[1], j / m)); S0.push(h); } } const A = S0.map(h => h.p), sg = (() => { const a = A[0], c = A[1], m = [0, 1.32, 0], t = V(c[0] - a[0], c[1] - a[1], c[2] - a[2]), nn = V(...S0[0].n), bn = t.clone().cross(nn); return bn.dot(V(0, m[1] - a[1], m[2] - a[2])) > 0 ? -1 : 1; })(); // lado de fora do anel
    b.sweep('paint2t', S0, [[-.020, -.004], [-.016, .030], [.004, .050], [.030, .052], [.062, .036], [.092, .010], [.100, -.003]].map(([q, h]) => [q * sg, h]), true); }
  const mw = y => y > 1.585 ? lerp(.545, .43, (y - 1.585) / .055) : y > 1.30 ? lerp(.515, .545, (y - 1.30) / .285) : lerp(.375, .515, (y - 1.0) / .30);
  for (let i = 0; i < 9; i++) { const y = 1.052 + i * .0655, l = mw(y) - .012, Q = []; for (let j = 0; j <= 6; j++) { const z = lerp(-l, l, j / 6), h = T(z, y); Q.push({ p: [h.p[0] + .006, y, z], n: h.n }); } b.sweep('lamina', Q, [[-.012, -.012], [-.011, .008], [-.004, .015], [.006, .013], [.012, -.012]]); }
  { const h = T(0, 1.600); b.lathe('cromoF', [[0, .050], [.022, .046], [.032, .034], [.034, .0]], h.p, h.n, 16); }
  // emblema FNM, tomadas de ar, piscas e faróis
  letras(b, sad ? 'chassi' : 'cromoF', 'FNM', { ax: 'x', sg: 1, c: 0, y: 1.865, h: .062, w: .055, gap: .012, t: .012, d: .010, e: .004 }); b.both(s => b.strip('cromoF', 'x', 1, [[s * .125, 1.862], [s * .20, 1.878]], .014, .008, { step: .03 }));
  b.both(s => {
    const Q = rpoly([[s * .795, 1.505], [s * 1.045, 1.505], [s * 1.075, 1.440], [s * .965, 1.335], [s * .865, 1.335], [s * .780, 1.440]], .02); b.strip('gap', 'x', 1, Q, .007, 0, { closed: true, step: .06 }); b.strip('paint2t', 'x', 1, [[s * .785, 1.512], [s * 1.055, 1.512]], .030, .022, { step: .06 });
    farol(b, s, .940, 1.045, .098, { rim: .022, v: .07, d: .050 }); const h = T(s * 1.075, 1.225); b.lathe('cromoF', [[.034, -.01], [.034, .016], [.028, .020]], h.p, h.n, 14); b.lathe('amber', [[0, .046], [.018, .040], [.028, .018]], h.p, h.n, 14); });
  // portas e detalhes do lado
  gap(b, rpoly(P([[.105, 1.310], [.40, 1.185], [1.165, 1.135], [1.165, 1.965], [.955, 2.625], [.105, 2.625]]), .035), true, .009);
  b.both(s => { const h = b.at('z', s, X + 1.03, 1.80), z = h.p[2]; b.box('cromoF', [X + .99, 1.80, z + s * .034], [.15, .022, .022], .008); b.lathe('cromoF', [[0, .03], [.013, .028], [.02, 0]], h.p, h.n, 12); for (const y of [1.45, 1.86]) { const q = b.at('z', s, X + .105, y); b.box('paint2t', [X + .095, y, q.p[2] + s * .008], [.03, .07, .02], .006); }
    const g = b.at('z', s, X - .05, 1.72); tubo(b, 'cromoF', [X - .05, 1.42, g.p[2] + s * .035], [X - .05, 1.90, g.p[2] + s * .030], .011, 8); b.box('chassi', [X + .95, .70, s * 1.09], [.36, .025, .20], .004); for (const x of [.80, 1.10]) b.box('chassi', [X + x, .76, s * 1.09], [.02, .12, .16], .004);
    b.strip('lamina', 'z', s, P([[.74, .785], [1.16, .785]]), .030, .010, { step: .1 }); });
  // retrovisores em haste, limpadores de baixo e buzina
  b.both(s => { const c = [X + 1.02, 2.27, s * 1.43]; tubo(b, 'cromoF', [X + .98, 2.62, s * 1.10], [c[0], 2.50, c[2]], .009, 8); tubo(b, 'cromoF', [c[0], 2.50, c[2]], [c[0], 2.04, c[2]], .009, 8); tubo(b, 'cromoF', [X + 1.05, 1.90, s * 1.19], [c[0], 2.06, c[2]], .009, 8); tubo(b, 'cromoF', [X + .80, 1.93, s * 1.18], [c[0], 2.06, c[2]], .007, 6); b.box('cromoF', c, [.045, .36, .20], .018); b.box('mir', [c[0] - .024, c[1], c[2]], [.004, .32, .17], .001); });
  b.both(s => { wiper(b, 1, s * .30, 1.955, s * .80, 2.055); });
  // para-choque reto claro
  const xb = D + .115; bumper(b, sad ? 'cremeK' : 'lamina', 1, { x: xb, w: 1.235, r: .07, ret: .18, bow: .075, y: .800, prof: [[-.03, -.105], [.004, -.105], [.018, -.085], [.020, -.030], [.012, 0], [.020, .030], [.018, .085], [.004, .105], [-.03, .105]] }); b.box('chassi', [D - .06, .62, 0], [.10, .22, 1.7], .02); b.box('chassi', [D - .02, .80, 0], [.10, .12, 1.9], .01);
  b.both(s => { for (const [z, m] of [[1.10, 'dk2'], [.70, 'amber']]) { const p = [xb - .075 * (z / 1.235) ** 2 - .03, .632, s * z]; tubo(b, 'chassi', [p[0], .70, p[2]], [p[0], .655, p[2]], .010, 6); b.lathe('cromoF', [[0, -.05], [.03, -.044], [.048, -.01], [.050, .006]], p, [1, 0, 0], 14); b.lathe(m, [[0, .028], [.026, .022], [.046, .004]], p, [1, 0, 0], 14); } });
  { const h = T(0, 1.085), x = h.p[0] + .055; b.box('blk', [x, 1.075, 0], [.012, .150, .42], .003); b.dec.push({ k: 'plate', x: x + .007, y: 1.075, z: 0, w: .40, h: .13, sg: 1 }); }
  // para-barro atrás da roda dianteira
  b.both(s => { b.box('borr', [X - .72, .44, s * 1.03], [.012, .42, .40], .003); });
  interiorP(b, { dx: X + .93, dy: 1.74, w: .98, sx: X + .15, sy: 1.50, t: .30 }); b.box('dark', [X + .3, 1.28, 0], [1.7, .03, 2.0], .01); if (sad) b.box('seat', [X - .48, 1.72, 0], [.42, .16, 1.9], .04);
  return { forro: [X - .8, X + 1.5, 1.50] };
}
function matN() { matP(); matF(); const m = mats(); if (!m.fumeF) Object.assign(m, { fumeF: S('#2a2333', .25, 0), cremeK: S('#e6dfc6', .38, .08), aroN: S('#7d868a', .5, .15) }); }
const rodaN = (a, c) => [rodaP(R, 'disco', false, true, a), rodaP(R, 'disco', true, false, c)].map(g => g.map(([k, q]) => [k === 'aro' ? 'aroN' : k, q])); // roda cinza própria
function fnm180() {
  matN(); const b = novo(), X = 2.90, E = [-2.70, -3.84, -4.98], x0 = -5.92, x1 = 1.88, c = cab(b, X, 1);
  bauFrio(b, { nerv: 1, x0, x1, y0: 1.30, y1: 3.85, w: 1.225, ys: 2.17, a: 3.62, y2: 3.00, y3: 3.80, z: 1.13, tp: .22, yl: 0 });
  chassiF(b, { x0: x0 + .10, x1: X + 1.2, FX: X, RX: E[1], R2: E[2], R, y: 1.15, zf: 1.02, zr: .93 });
  tubo(b, 'chassi', [E[0], R, -.93], [E[0], R, .93], .075, 12); b.both(s => { for (let i = 0; i < 6; i++) b.geo('chassi', new THREE.BoxGeometry(1.0 * (1 - i * .12), .013, .08), [E[0], R + .20 + i * .015, s * .47]); b.box('chassi', [E[0], R + .30, s * .47], [.12, .34, .10], .01); });
  // tanque, estepe e para-barros
  b.both(s => { const k = [[0, 0], [.20, .006], [.275, .03], [.30, .07], [.30, 1.13], [.275, 1.17], [.20, 1.194], [0, 1.20]]; k.keep = 1; b.lathe(s > 0 ? 'chassi' : 'cinzaF', k.reverse(), [.55, .82, s * .88], [1, 0, 0], 24); for (const x of [.80, 1.45]) b.box('chassi', [x, .86, s * .60], [.06, .50, .36], .01); b.box('chassi', [-.55, .92, s * .95], [.90, .50, .46], .02); b.box('cinzaF', [-.55, .92, s * 1.184], [.80, .42, .008], .003);
    b.box('borr', [E[2] - .68, .62, s * .93], [.014, .66, .62], .003); b.box('chassi', [E[2] - .67, .96, s * .93], [.03, .05, .64], .006); b.box('borr', [E[0] + .68, .78, s * .93], [.014, .50, .60], .003); });
  const xt = x0 + .06; b.box('chassi', [xt - .02, 1.00, 0], [.06, .16, 2.1], .012); b.both(s => { for (const [z, m, r] of [[.76, 'red', .062], [.94, 'amber', .052]]) { b.lathe('cromoF', [[r + .012, 0], [r + .012, .02], [r, .028]], [xt - .05, 1.00, s * z], [-1, 0, 0], 18); b.lathe(m, [[0, .045], [r * .6, .040], [r, .024]], [xt - .05, 1.00, s * z], [-1, 0, 0], 16); } }); b.dec.push({ k: 'plate', x: xt - .060, y: 1.00, z: 0, w: .40, h: .13, sg: -1 });
  cano(b, 'steel', [[X - .62, .72, -.48], [X - .82, .62, -.72], [X - .92, .56, -.96], [X - .97, .54, -1.17]], .04, 10, 12);
  const [d, t] = rodaN(24, 22);
  const G = fin(b, 'fnm180', { R, FX: X, RX: E[0], rodas: [[X, 1.02, d], [X, -1.02, d], ...E.flatMap(x => [[x, .93, t], [x, -.93, t]])].map(([x, z, geos]) => ({ x, z, R, geos })), tail: V(X - .98, .54, -1.19), plate: 'ABC-1974', black: 0, ...c });
  // letreiros pintados
  for (const s of [1, -1]) {
    const ry = s > 0 ? 0 : PI, h = b.at('z', s, X + .60, 1.60); quadro(G, .47, .56, [X + .60, 1.565, h.p[2] + s * .010], ry, 512, 568, brasao); quadro(G, .98, 1.32, [-4.95, 2.985, s * 1.250], ry, 512, 568, brasao);
    quadro(G, 1.45, .36, [-1.55, 1.74, s * 1.252], ry, 1024, 254, x => { x.fillStyle = '#eceadf'; x.fillRect(0, 0, 1024, 254); x.fillStyle = '#2b3338'; x.textAlign = 'center'; x.font = 'bold 84px Arial,sans-serif'; x.fillText('TRANS RODO PANORAMA', 512, 118, 960); x.font = 'bold 56px Arial,sans-serif'; x.fillText('CONCÓRDIA - SC', 512, 200, 700); });
  }
  quadro(G, 1.90, .16, [3.629, 3.69, 0], PI / 2, 1024, 86, x => { x.fillStyle = '#17181a'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'bold 72px Arial,sans-serif'; x.fillText('TRANSPORTE PERECÍVEL', 512, 46, 990); });
  return G;
}
function fnm210() {
  matN(); const b = novo(), X = 1.60, RX = -2.0, x0 = -2.90, c = cab(b, X, 0);
  chassi(b, { x0, x1: X + 1.2, FX: X, RX, R, y: 1.04, zf: 1.02, zr: .93, mp: 'paint2t', redondas: 1, xm: X - .72 });
  b.both(s => { tanque(b, 'alum', -.62, .58, .78, s * .88, .58, .58, { r: .16 }); });
  // escape em pé atrás da cabine e estepe
  { const z = -1.02, x = X - .90; cano(b, 'steel', [[x + .25, .75, -.5], [x, .80, -.75], [x, 1.0, z], [x, 1.3, z]], .045, 10, 14); b.lathe('steel', [[0, 0], [.085, .01], [.095, .04], [.095, .86], [.085, .89], [.045, .90]], [x, 1.25, z], [0, 1, 0], 18); tubo(b, 'cromoF', [x, 2.1, z], [x, 2.92, z], .042, 14); cano(b, 'cromoF', [[x, 2.90, z], [x - .02, 3.0, z], [x - .12, 3.08, z]], .042, 12, 8); for (const y of [1.45, 1.95]) b.box('chassi', [x + .07, y, z + .10], [.16, .03, .20], .006); }
  b.box('chassi', [X - .92, 1.12, .2], [.20, .10, 1.3], .01);
  const [d, t] = rodaN(28, 28);
  return fin(b, 'fnm210', { R, FX: X, RX, rodas: [[X, 1.02, d], [X, -1.02, d], [RX, .93, t], [RX, -.93, t]].map(([x, z, geos]) => ({ x, z, R, geos })), tail: V(X - 1.03, 3.08, -1.02), plate: 'ABC-1975', black: 0, ...c });
}
export const VEIC5 = { fnm180, fnm210 };

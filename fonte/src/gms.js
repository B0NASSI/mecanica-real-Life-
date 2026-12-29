// Omega CD 4.1 (sedã) e Omega Suprema (perua). Usa as ferramentas de cars.js (import circular: só dentro de funções).
import * as THREE from 'three';
import { B, fin, toGeo, pf, rpoly, circ, crv, openS, grow, plate2, shell, arch, windowS, windowY, windowX, wiper, plate, interior, lerp } from './cars.js';
export const INFO4 = {
  omega: { nome: 'Omega CD 4.1 (1995)', L: 4.74, W: 1.76, H: 1.45, WB: 2.73, massa: 1410, cx: .30, area: 2.05, R: .318, motor: 'injet', engineAt: 'frente', cores: [{ n: 'Grafite azulado', c: '#242a34' }, { n: 'Azul Strauss', c: '#1b2f55' }, { n: 'Vermelho Goya', c: '#6e1220' }, { n: 'Prata Argenta', c: '#b4b8bb' }, { n: 'Preto Liszt', c: '#0d0e10' }, { n: 'Verde Mozart', c: '#1c4038' }, { n: 'Branco Mahler', c: '#eeeeea' }, { n: 'Cinza Bartok', c: '#5b6066' }] },
  suprema: { nome: 'Omega Suprema CD (1995)', L: 4.77, W: 1.76, H: 1.48, WB: 2.73, massa: 1480, cx: .33, area: 2.08, R: .318, motor: 'injet', engineAt: 'frente', cores: [{ n: 'Vinho', c: '#4c0d1d' }, { n: 'Verde Mozart', c: '#1c4038' }, { n: 'Azul Strauss', c: '#1b2f55' }, { n: 'Prata Argenta', c: '#b4b8bb' }, { n: 'Vermelho Goya', c: '#6e1220' }, { n: 'Preto Liszt', c: '#0d0e10' }, { n: 'Branco Mahler', c: '#eeeeea' }] },
};
const { sin, cos, PI, abs, max, hypot } = Math;
const V = (...a) => new THREE.Vector3(...a), esp = p => p.map(q => [-q[0], q[1], q[2]]), sym = p => [...p, ...esp(p).reverse()];
const vao = (b, path, w = .006) => b.both(s => b.strip('gap', 'z', s, path, w, 0, { step: .035 }));
const FR = { zone: ['front', 'side'], nmin: .02 }, TR = { zone: ['rear', 'side'], nmin: .02 };
const X = (b, sg, z, y, d) => b.at('x', sg, z, y)?.p[0] ?? d;
// peça que dobra a quina: primeiro o limite visto de lado (Pz), depois o contorno visto de frente/trás (P)
function quina(b, s, sg, Pz, P, m, partes) {
  const z = { zone: [sg > 0 ? 'front' : 'rear', 'side'], nmin: -9 };
  b.cut('z', s, Pz, 'tmpL', { ...z, deep: .3 }); b.cut('x', sg, P, m, { ...z, from: 'tmpL' }); for (const t of b.tri) if (t.mat === 'tmpL') t.mat = 'paint';
  for (const [Q, k, o] of partes) b.cut('x', sg, Q, k, { ...z, from: m, ...o });
}
// "saia" da roda traseira: a lataria desce reta sobre o pneu (borda quase horizontal); por dentro a caixa continua redonda e folgada
function saia(b, x, yTopo, rw) {
  const P = rpoly([[x + .372, .10], [x + .352, .40], [x + .292, yTopo - .004], [x - .285, yTopo + .006], [x - .352, .42], [x - .378, .10]], .085, 6), c = [x, .33];
  b.both(s => {
    b.cut('z', s, P, null, { nmin: .1, min: .3 });
    const S = []; const Q = [[x + .3655, .20], ...P.filter(p => p[1] > .20), [x - .3715, .20]].map(p => p.slice(0, 2)); const D = []; for (let i = 0; i < Q.length - 1; i++) { const a = Q[i], e = Q[i + 1], k = max(1, Math.ceil(hypot(e[0] - a[0], e[1] - a[1]) / .045)); for (let j = 0; j < k; j++) D.push([lerp(a[0], e[0], j / k), lerp(a[1], e[1], j / k)]); } D.push(Q[Q.length - 1]);
    for (let i = 0; i < D.length; i++) { const q = D[i], a = D[max(0, i - 1)], e = D[Math.min(D.length - 1, i + 1)], l = hypot(e[0] - a[0], e[1] - a[1]), h = b.at('z', s, ...q); let n = [(e[1] - a[1]) / l, -(e[0] - a[0]) / l]; if (n[0] * (q[0] - c[0]) + n[1] * (q[1] - c[1]) < 0) n = n.map(k => -k); if (h) S.push({ q, n, z: h.p[2] }); }
    const G = S.map(({ q, n, z }) => { const pt = (d, e) => { const u = q[0] + n[0] * d, w = q[1] + n[1] * d, h = b.at('z', s, u, w); return [u, w, (h ? h.p[2] : z) + s * e]; }; return [pt(.018, .0004), pt(.011, .005), pt(.001, .007), [q[0] - n[0] * .005, q[1] - n[1] * .005, z + s * .002], [q[0] - n[0] * .003, q[1] - n[1] * .003, z - s * .032]]; });
    b.voteFn = T => T.reduce((k, t) => k + t.n[2] * s, 0); b.grid(G, 'lip', null, null, false); b.voteFn = null;
    const n = 24, C = i => { const a = lerp(-.5, PI + .5, i / n); return [cos(a), sin(a)]; }, zb = (i) => { const [u, w] = C(i), h = b.at('z', s, x + u * rw, .33 + w * rw); return h ? abs(h.p[2]) - .014 : .8; };
    for (let i = 0; i < n; i++) { const q = (i, z) => { const [u, w] = C(i); return { p: [x + u * rw, max(.235, .33 + w * rw), z * s], n: [-u, -w, 0] }; }; b.quad('dark', q(i, .5), q(i + 1, .5), q(i + 1, zb(i + 1)), q(i, zb(i))); b.tri3('dark', [x, .33, .5 * s], q(i, .5).p, q(i + 1, .5).p, [0, 0, s]); }
  });
}
// liga leve de doze raios finos
function rodaO(R) {
  const w = new B(), h = .10, r = R - .096, f = h * .74, L = (m, p, s = 30) => w.lathe(m, p, null, null, s);
  L('tire', [[r - .004, -h * .72], [r + .02, -h * .95], [r + (R - r) * .5, -h * 1.03], [R - .018, -h * .92], [R, -h * .55], [R, h * .55], [R - .018, h * .92], [r + (R - r) * .5, h * 1.03], [r + .02, h * .95], [r - .004, h * .72]].reverse());
  { const k = [[r - .012, -f], [r - .018, f * .2]]; k.keep = 1; L('tire', k, 24); } L('drum', [[.14, -f * .5], [.14, -f * .1], [.13, 0], [0, f * .02]], 24);
  L('alloy', [[r + .007, f], [r + .005, f + .007], [r - .006, f + .006], [r - .014, f - .006], [r - .019, f - .024], [r - .021, -f]], 36);
  for (let i = 0; i < 12; i++) { // raio: estreito no cubo, abre no aro, crista no meio
    const n = 4, G = []; for (let k = 0; k <= n; k++) { const t = k / n, q = lerp(.046, r - .012, t), l = lerp(.0085, .0155, t) * (k === n ? 1.25 : 1), z = f + .010 - .022 * t * t; G.push([[q, -l, z - .018], [q, -l * .8, z - .003], [q, 0, z], [q, l * .8, z - .003], [q, l, z - .018]]); }
    const a = i / 12 * 2 * PI + PI / 12, c = cos(a), s = sin(a), T = (p, m) => ({ p: [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]], n: [-m[0] * s, m[0] * c, m[1]] }), N = [[-1, .1], [-.5, .87], [0, 1], [.5, .87], [1, .1]];
    for (let k = 0; k < n; k++) for (let j = 0; j < 4; j++) w.quad('alloy', T(G[k][j], N[j]), T(G[k + 1][j], N[j]), T(G[k + 1][j + 1], N[j + 1]), T(G[k][j + 1], N[j + 1]));
  }
  L('alloy', [[0, f + .017], [.034, f + .016], [.040, f + .012], [.052, f + .006], [.058, f - .016]], 24);
  { const g = plate2(gravS(.022), .0015, 0); g.translate(0, 0, f + .0165); w.geo('dk2', g); }
  for (const k of ['drum', 'dk2']) { w.bk.tire.p.push(...w.bk[k].p); w.bk.tire.n.push(...w.bk[k].n); delete w.bk[k]; }
  return Object.entries(w.bk).map(([k, v]) => [k, toGeo(v)]);
}
const gravS = r => [[-1, -.30], [-.38, -.30], [-.38, -.50], [.30, -.50], [.30, -.30], [1, -.30], [.86, .30], [.38, .30], [.38, .50], [-.30, .50], [-.30, .30], [-.86, .30]].map(q => [q[0] * r, q[1] * r]);
function emblema(b, p, n, r = .03) { b.lathe('chrome', [[r * .84, .004], [r * .92, .008], [r, .005], [r, -.004]], p, n, 24); b.lathe('dk2', [[0, .004], [r * .86, .004]], p, n, 20); const g = plate2(gravS(r * .84), .003, 0); g.translate(0, 0, .0045); b.geo('chrome', g, p, n); }
function letras(b, z0, y, n, w, sg = -1, m = 'steel') { for (let i = 0; i < n; i++) { const z = z0 - i * w, h = b.at('x', sg, z, y); if (h) b.geo(m, new THREE.BoxGeometry(w * .66, .013, .004), h.p, h.n); } }
function espelho(b, x, y) { // retrovisor preto, base larga
  b.both(s => { const h = b.at('z', s, x, y); if (!h) return; const z = h.p[2], g = new THREE.SphereGeometry(1, 14, 8), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const q = [P.getX(i), P.getY(i), P.getZ(i)].map(c => Math.sign(c) * Math.pow(abs(c), .6)); P.setXYZ(i, q[0] > 0 ? q[0] * .070 : max(q[0], -.62) * .055, q[1] * .058, q[2] * .096 * (1 - .10 * q[1])); } g.computeVertexNormals(); b.geo('blk', g, [x + .01, y + .062, z + s * .125]); b.geo('mir', new THREE.CircleGeometry(1, 20).scale(.082, .047, 1), [x - .0255, y + .062, z + s * .125], [-1, 0, 0]); b.box('blk', [x + .012, y + .022, z + s * .025], [.065, .04, .09], .012); });
}

function omegao(wag) {
  const b = new B(), R = .318, FX = 1.475, RX = -1.255, xr = wag ? -2.33 : -2.31, xf = 2.32, yS = .552;
  const base = pf([[0, -.060], [.07, -.030], [.16, -.012], [.32, 0], [.55, .002], [.70, -.006], [.84, -.017], [.93, -.028], [1, -.042]]);
  const fr = [[1.0, .952], [1.2, .925], [1.5, .872], [1.8, .806], [2.05, .738], [2.2, .690], [xf, .645]];
  shell(b, {
    R, ax: [FX, RX], ar: .36, xf, xr, step: wag ? .17 : .15, er: [.10, wag ? .075 : .07], zn: .8, nF: 6, nA: 10, nD: 4,
    top: wag ? [[xr, .93], [-2.295, .985], [-2.10, 1.335], [-2.05, 1.388], [-1.95, 1.412], [-1.5, 1.440], [-.9, 1.458], [-.4, 1.456], [-.12, 1.440], [.04, 1.408], [.18, 1.358], [.28, 1.308], ...fr]
      : [[xr, 1.030], [-2.24, 1.050], [-2.05, 1.050], [-1.80, 1.056], [-1.68, 1.076], [-1.20, 1.340], [-1.10, 1.380], [-.9, 1.416], [-.6, 1.438], [-.35, 1.442], [-.12, 1.430], [.04, 1.402], [.18, 1.354], [.28, 1.306], ...fr],
    bow: wag ? [[xr, 0], [-2.1, -.05], [-1.85, 0], [-.15, 0], [.18, .15], [.98, .22], [1.4, .16], [1.8, .09], [xf, 0]] : [[xr, 0], [-2.05, -.02], [-1.7, -.12], [-1.15, -.12], [-.75, 0], [-.15, 0], [.18, .15], [.98, .22], [1.4, .16], [1.8, .09], [xf, 0]],
    belt: [...(wag ? [[xr, .915], [-2.0, .948], [-1.2, .938]] : [[xr, .968], [-1.9, .985], [-1.6, .962], [-1.2, .938]]), [-.3, .915], [.5, .890], [.95, .868], [1.4, .820], [1.75, .755], [2.05, .708], [xf, .640]],
    hw: [...(wag ? [[xr, .775], [-2.2, .815], [-2.0, .848], [-1.7, .868], [-1.0, .877]] : [[xr, .765], [-2.2, .803], [-2.0, .843], [-1.7, .866], [-1.0, .877]]), [.4, .879], [1.2, .875], [1.65, .860], [1.9, .840], [2.1, .806], [2.22, .772], [xf, .735]],
    gw: [...(wag ? [[xr, .71], [-2.1, .755], [-1.6, .785], [-.7, .80]] : [[xr, .69], [-2.0, .735], [-1.6, .765], [-.7, .80]]), [.5, .80], [1.05, .785], [1.5, .755], [1.9, .70], [xf, .59]],
    sill: [[xr, .31], [-1.75, .255], [-1.05, .195], [1.1, .185], [1.8, .195], [xf, .205]], crown: [[xr, .018], [-1, .030], [0, .036], [.9, .030], [xf, .028]],
    rs: [[xr, .05], [0, .040], [1, .05], [1.8, .05], [xf, .042]], rr: [[xr, .06], [-1, .075], [.5, .075], [xf, .05]], rc: [[xr, .06], [-1, .10], [.3, .10], [xf, .08]], tum: wag ? [[xr, .27], [-1.2, .36], [0, .40], [xf, .42]] : [[xr, .50], [-1.2, .46], [0, .40], [xf, .42]],
    side: t => base(t), gc: .18, wf: [1.8, .100, 2.4], lf: pf([[.2, -.045], [.27, -.01], [.36, 0], [.50, 0], [.555, -.008], [.585, -.040], [.66, -.085], [.74, -.135]]),
    wr: [-1.9, .070, 2.4], lr: wag ? pf([[.25, -.04], [.36, 0], [.51, 0], [.545, -.028], [.62, -.034], [.90, -.046], [1.05, -.06]]) : pf([[.28, -.045], [.38, 0], [.585, 0], [.625, -.034], [.80, -.040], [.95, -.026], [1.02, -.012]]),
  });
  arch(b, FX, .350, { y: .322, ry: .330, y0: .235, lip: .020 }); saia(b, RX, yS, .352);
  // vidros laterais: moldura preta contínua e encostada, vidros por dentro
  const W = x => lerp(.905, .966, (.86 - x) / 2.9), i = .020;
  const O = wag ? [[.86, W(.86), .03], [.24, 1.262, .09], [.05, 1.328, .08], [-.28, 1.352, .20], [-1.0, 1.356, .3], [-1.985, 1.322, .035], [-2.09, W(-2.09), .04]]
    : [[.86, W(.86), .03], [.24, 1.260, .09], [.05, 1.326, .08], [-.28, 1.346, .20], [-.80, 1.332, .16], [-1.09, 1.236, .08], [-1.515, W(-1.5) + .008, .03], [-1.47, W(-1.47), .02]];
  const Op = rpoly(O, .03), tp = pf(O.slice(1, -1).map(q => [q[0], q[1]]));
  b.both(s => { b.cut('z', s, Op, 'rub', { zone: ['side'] }); b.strip('blk', 'z', s, Op, .009, .005, { closed: true, step: .1 }); b.strip('chrome', 'z', s, [[.84, W(.84) - .008], [wag ? -2.05 : -1.47, W(wag ? -2.05 : -1.47) - .008]], .007, .006, { step: .12 }); });
  const v = (p, r) => windowS(b, p, { from: 'rub', r: r ?? .020 });
  v([[.735, W(.735) + i], [.24, 1.236, .08], [.05, 1.303, .08], [-.165, tp(-.165) - i], [-.180, W(-.18) + i]]);
  if (wag) {
    v([[-.262, W(-.26) + i], [-.248, tp(-.25) - i], [-.745, tp(-.74) - i], [-.800, W(-.8) + i]], .014); v([[-.770, tp(-.77) - i], [-.995, tp(-1) - i], [-1.085, W(-1.08) + i], [-.825, W(-.82) + i]], .014);
    v([[-1.165, W(-1.16) + i], [-1.075, tp(-1.08) - i], [-1.945, 1.322 - i, .035], [-2.035, W(-2.03) + i, .035]], .02);
    b.both(s => b.strip('chrome', 'z', s, [[-1.985, 1.330], [-1.0, 1.366]], .006, .006, { step: .14 }));
  } else {
    v([[-.262, W(-.26) + i], [-.248, tp(-.25) - i], [-.735, tp(-.73) - i, .02], [-.800, W(-.8) + i]], .014); v([[-.762, tp(-.76) - i - .002], [-.93, tp(-.93) - i - .004, .03], [-1.035, W(-1.04) + i], [-.826, W(-.82) + i]], .014);
    v([[-1.090, W(-1.09) + i], [-1.022, 1.226, .02], [-1.09, 1.205, .03], [-1.440, W(-1.44) + i, .02]], .014);
  }
  b.both(s => b.strip('blk', 'z', s, [[.64, W(.64) + .008], [.57, 1.045]], .018, .005));
  windowX(b, 1, sym([[.03, 1.345, .001], [.560, 1.312, .08], [.735, .985, .06], [.03, .968, .001]]), { rub: .014 });
  if (wag) { const G = [[.01, 1.352, .001], [.530, 1.330, .07], [.655, .975, .05], [.01, .968, .001]]; windowX(b, -1, sym(G), { rub: .018, r: .05, min: 1.7 }); b.strip('steel', 'x', -1, rpoly(sym([[.01, 1.366, .001], [.545, 1.344, .07], [.675, .962, .05], [.01, .954, .001]]), .05), .007, .005, { closed: true, step: .1 }); for (let k = 1; k < 8; k++) { const t = k / 8, y = lerp(1.0, 1.32, t), z = lerp(.60, .50, t); b.strip('dk2', 'x', -1, [[-z, y], [z, y]], .0025, 0, { step: .2 }); } }
  else { windowY(b, [[.02, -1.135, .001], [.540, -1.090, .09], [.690, -1.555, .08], [.35, -1.665, .05], [.02, -1.690, .001]], .06, .014); for (let k = 1; k < 9; k++) { const x = lerp(-1.18, -1.64, k / 9); b.strip('dk2', 'y', 1, [[x + .035, -.50], [x, -.2], [x, .2], [x + .035, .50]], .0025, 0, { step: .16 }); } }
  // vãos das portas, capô e tampa
  vao(b, [[.930, .28], [.945, .62], [.925, .80], [.885, .895]]); vao(b, [[-.215, W(-.21) - .010], [-.205, .28]]);
  vao(b, [[-1.110, W(-1.11) - .010], [-1.115, .86], [-1.080, .74], [-1.0, .635], [-.955, .59], [-.90, .50]]);
  b.strip('gap', 'y', 1, openS(crv([[0, 2.150], [.30, 2.130], [.52, 2.055], [.66, 1.88], [.725, 1.45], [.745, 1.0]])).map(p => [p[1], p[0]]), .008, 0, { step: .06 });
  if (wag) b.strip('gap', 'x', -1, openS([[0, .515], [.60, .515], [.632, .53], [.640, .935], [.632, .965]]), .008, 0, { step: .04 });
  else { b.strip('gap', 'y', 1, openS([[0, -1.765], [.36, -1.735], [.64, -1.635], [.678, -1.70], [.655, -2.20]]).map(p => [p[1], p[0]]), .008, 0, { step: .05 }); b.both(s => b.strip('gap', 'x', -1, [[s * .625, 1.02], [s * .628, .62]], .007, 0, { step: .03 })); }
  // friso largo na linha do para-choque, com filete cromado; soleira preta
  b.both(s => {
    const F = (a, c) => { b.strip('blk', 'z', s, [[a, .553], [c, .553]], .066, .010, { step: .14 }); b.strip('chrome', 'z', s, [[a, .591], [c, .591]], .010, .012, { step: .14 }); };
    F(1.105, .950); F(.938, -.203); F(-.215, -.900); b.strip('blk', 'z', s, [[-.910, .588], [-1.63, .592]], .022, .009, { step: .1 }); b.strip('chrome', 'z', s, [[-.910, .602], [-1.63, .608]], .010, .012, { step: .1 });
    b.strip('blk', 'z', s, [[1.105, .252], [-.872, .252]], .078, .014, { step: .16 }); b.strip('gap', 'z', s, [[1.105, .297], [-.872, .297]], .006, 0, { step: .1 });
    const h = b.at('z', s, 1.07, .665); for (const d of [.016, -.016]) b.geo('steel', new THREE.BoxGeometry(.024, .020, .005), [1.07 + d, .665, h.p[2]]);
  });
  // maçanetas embutidas retangulares
  b.both(s => { for (const x of [-.085, -.985]) { const y = .838, h = b.at('z', s, x, y); if (!h) continue; const P = rpoly([[x - .064, y - .026], [x + .064, y - .026], [x + .064, y + .026], [x - .064, y + .026]], .012); b.cut('z', s, P, 'blk', { zone: ['side'] }); b.strip('blk', 'z', s, P, .008, .004, { closed: true, step: .06 }); b.box('paint2t', [x + .004, y + .006, h.p[2] + s * .002], [.096, .024, .014], .006); } });
  espelho(b, .745, .885);
  b.strip('gap', 'z', -1, circ(-1.62, .775, .060, 24, .066), .005, 0, { closed: true, step: .05 });
  // frente: faróis trapezoidais lisos, pisca claro por fora, grade fina
  const zf = { ...FR, min: 1.8 };
  b.both(s => {
    const P = rpoly([[.350, .592, .012], [.480, .690, .05], [.62, .712, .06], [.93, .722, .001], [.93, .604, .001], [.70, .598, .1]].map(p => [p[0] * s, p[1], p[2]]), .012);
    const Pz = [[2.015, .56], [1.945, .74], [2.7, .74], [2.7, .56]], corte = [[s * .672, .5], [s * .650, .8], [s * .99, .8], [s * .99, .5]], lado = rpoly([[.372, .600, .008], [.486, .683, .045], [.62, .704, .05], [.96, .714, .001], [.96, .612, .001], [.70, .605, .1]].map(p => [p[0] * s, p[1], p[2]]), .008);
    quina(b, s, 1, Pz, P, 'blk', [[corte, 'tmpA'], [lado, 'amber', { from: 'tmpA' }], [lado, 'lamp2', { push: .030 }]]); for (const t of b.tri) if (t.mat === 'tmpA') t.mat = 'blk';
    b.strip('blk', 'z', s, [[1.997, .605], [1.956, .712]], .008, .003, { step: .03 });
    for (const [zz, y, r] of [[.500, .640, .034], [.625, .650, .044]]) { const h = b.at('x', 1, s * zz, y); if (h) b.lathe('silver', [[r, 0], [r * .8, -.02], [r * .3, -.034], [0, -.036]].reverse(), h.p.map((q, k) => q - h.n[k] * .005), [1, 0, s * .06], 20); }
    for (let k = 0; k < 6; k++) { const z = .47 + k * .044; b.strip('steel', 'x', 1, [[s * z, .603], [s * z, .685]], .0022, .0008, { step: .03 }); }
  });
  { const g = rpoly(sym([[.01, .672, .001], [.435, .666, .015], [.335, .590, .012], [.01, .586, .001]]), .012); b.cut('x', 1, g, 'blk', zf); b.strip('chrome', 'x', 1, [[-.43, .669], [0, .675], [.43, .669]], .007, .007, { step: .06 }); for (let k = 0; k < 3; k++) { const y = .604 + k * .021, l = .335 + k * .026; b.strip('dk2', 'x', 1, [[-l, y], [0, y - .001], [l, y]], .011, .011, { step: .1 }); } }
  { const h = b.at('x', 1, 0, .703) ?? b.at('y', 1, 2.12, 0); emblema(b, h.p, [.62, .78, 0], .030); }
  // para-choque dianteiro: filete, faixa preta, vinco, tomada e milhas, lábio preto
  b.strip('chrome', 'x', 1, [[-.79, .576], [-.4, .574], [.4, .574], [.79, .576]], .010, .012, { step: .06 }); b.strip('blk', 'x', 1, [[-.79, .535], [-.4, .533], [.4, .533], [.79, .535]], .062, .012, { step: .06 });
  b.both(s => { b.strip('chrome', 'z', s, [[2.125, .577], [1.82, .589]], .010, .012, { step: .04 }); b.strip('blk', 'z', s, [[2.125, .536], [1.84, .548]], .062, .010, { step: .04 }); });
  b.strip('gap', 'x', 1, [[-.68, .458], [0, .456], [.68, .458]], .005, 0, { step: .07 }); b.cut('z', 1, [[1.7, .1], [1.7, .276], [2.6, .286], [2.6, .1]], 'blk', { zone: ['front', 'side'], nmin: -9 }); b.strip('gap', 'x', 1, [[-.72, .284], [0, .284], [.72, .284]], .006, 0, { step: .07 });
  { const g = rpoly(sym([[.01, .425, .001], [.40, .420, .02], [.385, .320, .02], [.01, .318, .001]]), .02); b.cut('x', 1, g, 'blk', zf); for (let k = 0; k < 2; k++) b.strip('paint2t', 'x', 1, [[-.385, .350 + k * .036], [0, .350 + k * .036], [.385, .350 + k * .036]], .010, .008, { step: .1 }); }
  b.both(s => { const F = rpoly([[s * .435, .328], [s * .435, .412], [s * .665, .412], [s * .655, .328]], .012); b.cut('x', 1, F, 'blk', zf); b.cut('x', 1, rpoly([[s * .445, .338], [s * .445, .402], [s * .655, .402], [s * .646, .338]], .008), 'lens2', { ...zf, from: 'blk', push: .022 }); b.strip('steel', 'x', 1, [[s * .55, .340], [s * .55, .40]], .003, .001, { step: .03 }); });
  plate(b, X(b, 1, 0, .47, xf) + .024, .482, 1);
  // traseira
  const px = y => X(b, -1, 0, y, xr), faixa = (a, c, m) => s => [[[s * .5, a], [s * .5, c], [s * .96, c], [s * .96, a]], m];
  if (wag) {
    b.both(s => { // lanternas baixas nos cantos: vermelho, fumê, vermelho
      const P = rpoly([[s * .650, .628], [s * .650, .925], [s * .96, .925], [s * .96, .628]], .010), Pz = rpoly([[-2.5, .628], [-2.135, .628], [-2.120, .925], [-2.5, .925]], .010);
      quina(b, s, -1, Pz, P, 'red', [faixa(.735, .835, 'smoke'), faixa(.832, .838, 'dk2'), faixa(.732, .737, 'dk2'), faixa(.62, .645, 'dk2')].map(f => f(s)));
      b.strip('blk', 'z', s, [[-2.26, .625], [-2.135, .628], [-2.120, .925], [-2.26, .928]], .009, .003, { step: .05 }); b.strip('blk', 'x', -1, [[s * .76, .626], [s * .650, .626], [s * .650, .927], [s * .76, .927]], .009, .003, { step: .06 });
      for (let k = 0; k < 7; k++) b.strip('dk2', 'x', -1, [[s * .658, .665 + k * .036], [s * .755, .665 + k * .036]], .002, .0008, { step: .06 });
      // faixa preta alta com filete, contornando até a caixa de roda
      b.strip('blk', 'z', s, [[-2.24, .570], [-1.635, .566]], .062, .010, { step: .06 }); b.strip('chrome', 'z', s, [[-2.24, .609], [-1.63, .608]], .010, .012, { step: .06 }); b.strip('blk', 'z', s, [[-2.24, .505], [-1.90, .505]], .040, .016, { step: .05 });
    });
    b.strip('blk', 'x', -1, [[-.79, .570], [0, .568], [.79, .570]], .062, .012, { step: .07 }); b.strip('chrome', 'x', -1, [[-.79, .609], [0, .607], [.79, .609]], .010, .013, { step: .07 }); b.strip('blk', 'x', -1, [[-.79, .505], [0, .503], [.79, .505]], .044, .022, { step: .07 }); b.cut('z', 1, [[-1.6, .1], [-1.6, .338], [-2.6, .398], [-2.6, .1]], 'blk', { zone: ['rear', 'side'], nmin: -9 }); b.strip('blk', 'x', -1, [[-.70, .374], [0, .372], [.70, .374]], .022, .012, { step: .07 });
    b.box('blk', [px(.862) - .012, .868, 0], [.036, .044, .56], .010); b.box('steel', [px(.862) - .031, .872, 0], [.004, .018, .54], .002);
    b.cut('x', -1, rpoly(sym([[.01, .842, .001], [.235, .842, .02], [.225, .675, .02], [.01, .675, .001]]), .02), 'blk', { ...TR, min: 1.7 }); plate(b, px(.755) - .012, .758, -1); wiper(b, -1, .06, .945, -.34, 1.010);
    letras(b, .60, .645, 8, .022); letras(b, -.42, .645, 9, .020);
    b.both(s => { // racks altos: trilho claro com pés pretos
      const P = []; for (let k = 0; k <= 22; k++) { const t = k / 22, x = lerp(-.30, -1.98, t), e = Math.pow(max(0, 1 - Math.pow(abs(2 * t - 1), 9)), .8), h = b.at('y', 1, x, s * lerp(.600, .585, t)); if (h) P.push({ p: [x, h.p[1] + .004 + e * .058, h.p[2]], n: [0, 1, 0] }); }
      b.sweep('steel', P, [[-.015, -.010], [-.016, .004], [-.007, .012], [.007, .012], [.016, .004], [.015, -.010], [-.015, -.010]]); for (const x of [-.40, -1.12, -1.87]) { const h = b.at('y', 1, x, s * .593); if (h) b.geo('blk', new THREE.BoxGeometry(.11, .056, .026), [x, h.p[1] + .022, h.p[2]]); }
    });
  } else {
    b.both(s => { // lanternas fumê em pé nos cantos
      const P = rpoly([[s * .632, .628], [s * .632, .945], [s * .96, .958], [s * .96, .628]], .012), Pz = rpoly([[-2.5, .628], [-2.130, .628], [-2.150, .945], [-2.5, .965]], .012);
      quina(b, s, -1, Pz, P, 'smoke', [faixa(.700, .800, 'red'), faixa(.798, .803, 'dk2'), faixa(.697, .702, 'dk2'), faixa(.872, .876, 'dk2')].map(f => f(s)));
      b.strip('blk', 'z', s, [[-2.24, .625], [-2.130, .626], [-2.150, .947], [-2.24, .955]], .008, .003, { step: .05 }); b.strip('blk', 'x', -1, [[s * .76, .626], [s * .632, .626], [s * .632, .946], [s * .76, .955]], .008, .003, { step: .06 });
      for (let k = 0; k < 8; k++) b.strip('dk2', 'x', -1, [[s * .642, .655 + k * .036], [s * .745, .655 + k * .036]], .002, .0008, { step: .06 });
    });
    // nicho da placa, emblema na tampa, lábio
    { const N = rpoly(sym([[.01, .895, .001], [.325, .895, .02], [.300, .675, .02], [.01, .672, .001]]), .02); b.strip('gap', 'x', -1, N, .007, 0, { closed: true, step: .08 }); b.strip('paint2t', 'x', -1, grow(N, .008), .012, .006, { closed: true, step: .1 }); b.strip('dk2', 'x', -1, [[-.10, .872], [.10, .872]], .020, .006, { step: .1 }); plate(b, px(.77) - .012, .772, -1); }
    { const P = []; for (let k = 0; k <= 16; k++) { const zz = lerp(-.64, .64, k / 16), h = b.at('y', 1, xr + .050 + .055 * (zz / .64) ** 2, zz); if (h) P.push({ p: h.p, n: [0, 1, 0] }); } b.sweep('paint2t', P, [[-.070, -.004], [-.014, .018], [.014, .017], [.030, .004], [.026, -.022]]); }
    emblema(b, [px(.985) - .004, .982, 0], [-1, .10, 0], .031); letras(b, .60, .648, 8, .022); letras(b, -.40, .648, 9, .021);
    b.strip('chrome', 'x', -1, [[-.79, .608], [0, .606], [.79, .608]], .016, .014, { step: .07 }); b.strip('blk', 'x', -1, [[-.79, .572], [0, .570], [.79, .572]], .052, .012, { step: .07 }); b.cut('z', 1, [[-1.6, .1], [-1.6, .338], [-2.6, .398], [-2.6, .1]], 'blk', { zone: ['rear', 'side'], nmin: -9 }); b.strip('blk', 'x', -1, [[-.70, .374], [0, .372], [.70, .374]], .022, .012, { step: .07 }); b.strip('gap', 'x', -1, [[-.84, .478], [0, .476], [.84, .478]], .005, 0, { step: .08 });
    b.both(s => { b.strip('chrome', 'z', s, [[-2.22, .609], [-1.63, .608]], .014, .013, { step: .06 }); b.strip('blk', 'z', s, [[-2.22, .572], [-1.635, .572]], .052, .010, { step: .06 }); b.strip('gap', 'z', s, [[-2.22, .478], [-1.63, .47]], .005, 0, { step: .08 }); });
  }
  b.lathe('steel', [[.024, 0], [.0265, .003], [.028, .008], [.028, .24]], [xr + .06, .285, .52], [1, 0, 0], 18); b.lathe('dark', [[.024, 0], [0, .001]], [xr + .064, .285, .52], [-1, 0, 0], 14);
  wiper(b, 1, -.04, .985, -.58, 1.02); wiper(b, 1, .56, .985, .04, 1.015);
  interior(b, { dx: .74, dy: .915, dw: .68, sz: -.37, sr: .19, st: .45, sy: .49, hb: .55, seats: [[-.02, .37, .52], [-.02, -.37, .52], [-.88, 0, 1.3]], fx: 1.0, rx: wag ? -2.1 : -1.5, fy: .27 });
  b.both(s => { b.box('seat', [-.33, 1.16, s * .37], [.09, .15, .25], .04); b.box('seat', [-1.18, 1.12, s * .36], [.09, .12, .23], .04); });
  if (wag) b.box('dark', [-1.68, .66, 0], [1.0, .03, 1.36], .01); else b.box('dark', [-1.44, .985, 0], [.50, .02, 1.24], .005);
  const g = rodaO(R), tf = .745, tr = .718; // roda de trás recolhida sob a saia
  const c = fin(b, wag ? 'suprema' : 'omega', { R, wid: .20, FX, RX, tf, rodas: [[FX, tf], [FX, -tf], [RX, tr], [RX, -tr]].map(([x, z]) => ({ x, z, R, geos: g })), tail: V(xr - .10, .285, .52), plate: 'ABC-1995', forro: [wag ? -2.4 : -1.85, 1.05, .8] });
  const [am, sm] = c.userData.sinais; am.color.set('#d8b7a6'); sm.color.set(wag ? '#3a1410' : '#2b2325'); if (!wag) c.userData.tails[0].color.set('#7d0f16'); // pisca claro na frente e fumê atrás
  return c;
}
export const VEIC4 = { omega: () => omegao(false), suprema: () => omegao(true) };

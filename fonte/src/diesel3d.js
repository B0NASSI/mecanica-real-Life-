// Motores diesel em 3D. Usa as ferramentas de engines.js (import circular: só use dentro de funções).
import * as THREE from 'three';
import { Motor3D, cyl as cyl0, box, rbox, lathe as lathe0, sph, tor, tubo as tubo0, polyR, ret, furo, ext as ext0, correiaGeo, arco, ZD, XD, RX, RY, quatDir, ruido } from './engines.js';
const vs = (p, n) => Array.from({ length: n }, (_, i) => p + (i + 1));
const lista = (n, o = {}) => ['filtro', ...(o.turbo ? ['turbo'] : []), ...(o.inter ? ['intercooler'] : []), 'coletor', 'filtro_comb', 'bomba_alim', ...vs('cano', n), ...vs('bico', n), 'bomba_inj', 'correia', 'alternador', 'ventoinha', 'polia', 'bomba_agua', 'radiador', 'tampa_valv', 'balancins', 'cabecote', 'escapamento', 'filtro_oleo', 'embreagem', 'volante', 'carter', 'bomba_oleo', ...vs('pistao', n), 'bronzinas', 'virabrequim'];
export const PECAS_D = { sc111: lista(6, { turbo: 1 }), sc113: lista(6, { turbo: 1, inter: 1 }), fnm: lista(6), om352: lista(6), mwm4: lista(4), mwm3: lista(3) };
const T = { sc111: 6, sc113: 6, fnm: 6, om352: 6, mwm4: 4, mwm3: 3 }, cada = f => Object.fromEntries(Object.keys(T).map(t => [t, f(t, T[t])]));
const tb = t => t === 'sc111' || t === 'sc113';
export const INFO_D = {
  novas: {
    bomba_inj: ['Bomba injetora', 'Mede o diesel e manda para cada bico na hora certa, com mais de 200 atmosferas.', cada((t, n) => [...vs('cano', n), 'filtro_comb', 'bomba_alim'])],
    bomba_alim: ['Bomba alimentadora', 'Puxa o diesel do tanque. Tem a alavanca manual para sangrar o ar.', cada(() => [])],
    filtro_comb: ['Filtro de diesel', 'Segura água e sujeira antes da bomba injetora.', cada(() => [])],
    cano: ['Cano de alta pressão', 'Leva o diesel da bomba injetora até o bico.', cada(() => [])],
    turbo: ['Turbina', 'O escape gira um lado e o outro empurra ar para dentro do motor.', { sc111: ['filtro'], sc113: ['filtro', 'intercooler'] }],
    intercooler: ['Intercooler', 'Esfria o ar que sai da turbina. Ar frio ocupa menos espaço e cabe mais.', { sc113: [] }],
  },
  antes: {
    filtro: cada(() => []), coletor: cada((t, n) => t === 'sc113' ? ['intercooler', ...vs('cano', n)] : t === 'sc111' ? ['turbo', ...vs('cano', n)] : ['filtro']), bico: cada(() => ['cano#']), correia: cada(() => []), alternador: cada(() => ['correia']), ventoinha: cada(() => ['radiador']), polia: cada(() => ['correia', 'radiador', 'ventoinha']),
    bomba_agua: cada(() => ['correia', 'ventoinha']), radiador: cada(t => t === 'sc113' ? ['intercooler'] : []), tampa_valv: cada(() => []), balancins: cada(() => ['tampa_valv']), cabecote: cada((t, n) => ['balancins', 'coletor', 'escapamento', 'radiador', ...vs('bico', n)]), escapamento: cada(t => tb(t) ? ['turbo'] : []), filtro_oleo: cada(() => []),
    embreagem: cada(() => []), volante: cada(() => ['embreagem']), carter: cada(() => []), bomba_oleo: cada(() => ['carter']), pistao: cada(() => ['cabecote', 'carter', 'bomba_oleo']), bronzinas: cada(() => ['carter', 'bomba_oleo']), virabrequim: cada((t, n) => ['bronzinas', 'volante', 'polia', ...vs('pistao', n)]),
  },
};

/* ---------- parâmetros de cada família ----------
   k: escala da seção; esp: distância entre cilindros; R: raio do cilindro; RC: raio da manivela; LB: biela; HC: altura de compressão
   cab: cilindros por cabeçote; adm: lado da admissão (+1 = lado da bomba injetora); kb: escala da bomba injetora */
const PI = Math.PI, TAU = PI * 2;
// perfil torneado sempre com a face para fora, qualquer que seja a ordem dos pontos
const lathe = (p, s) => { let a = 0; for (let i = 1; i < p.length; i++) a += (p[i][1] - p[i - 1][1]) * (p[i][0] + p[i - 1][0]) ** 2; const R = Math.max(...p.map(q => q[0])); return lathe0(a < 0 ? [...p].reverse() : p, Math.min(s, R < .02 ? 14 : R < .045 ? 18 : R < .09 ? 24 : 36)); };
const tubo = (p, r, n = 24, s = 10) => tubo0(p, r, n * (r < .012 ? .75 : .7), Math.min(s, r < .008 ? 7 : r < .02 ? 10 : 14));
const ext = (f, d, b = 0, cs = 2, bs = 1) => ext0(f, d, b, Math.min(cs, 3), Math.min(bs, 2));
// cilindro com lados conforme o tamanho
const cyl = (a, b, h, s = 24, ab) => { const r = Math.max(a, b); return cyl0(a, b, h, s < 10 ? s : r < .012 ? 8 : Math.min(s, r < .022 ? 12 : r < .036 ? 15 : r < .07 ? 20 : 38), ab); };
const PAR = {
  sc111: { k: 1, esp: .158, R: .0635, RC: .0725, LB: .255, HC: .07, cab: 3, adm: 1, kb: 1, cor: 0x59635c, tampa: 'fundida', helice: [6, 0xb9bdb8], alt: .98 },
  sc113: { k: 1, esp: .158, R: .0635, RC: .0725, LB: .255, HC: .07, cab: 3, adm: 1, kb: 1, cor: 0x5a6166, tampa: 'preta', helice: [9, 0x1b1c1e], alt: 1.08 },
  fnm: { k: 1, esp: .157, R: .0625, RC: .075, LB: .285, HC: .075, cab: 3, adm: -1, kb: .98, cor: 0x55605a, tampa: 'aletada', helice: [4, 0x9a2a20], alt: 1.05 },
  om352: { k: .79, esp: .119, R: .0485, RC: .064, LB: .23, HC: .06, cab: 6, adm: -1, kb: .84, cor: 0x3c444a, tampa: 'chapa', helice: [6, 0xc9ccc8], alt: .95 },
  mwm4: { k: .81, esp: .132, R: .051, RC: .06, LB: .205, HC: .062, cab: 1, adm: -1, kb: .84, cor: 0x2b4053, tampa: 'individual', helice: [6, 0x1b1c1e], alt: .93 },
  mwm3: { k: .81, esp: .132, R: .051, RC: .06, LB: .205, HC: .062, cab: 1, adm: -1, kb: .84, cor: 0x4c5152, tampa: 'individual', helice: [4, 0xd8a020], alt: .9 },
};
const FASE = { 3: [0, 240, 120], 4: [0, 180, 180, 0], 6: [0, 240, 120, 120, 240, 0] };

// canal em V de polia
const gola = (r, e) => lathe([[0, -e / 2], [r, -e / 2], [r - .012, -.0028], [r - .012, .0028], [r, e / 2], [0, e / 2]], 34);
function diesel(tipo) {
  const P = PAR[tipo], n = T[tipo], { k, esp, R, RC, LB, HC, kb, cor } = P, E = new Motor3D(tipo), m = E.m, B = E.base;
  const arruela = /tampa_valv|coletor|embreagem|radiador/, pf0 = E.paraf; E.paraf = (s, p, d, o = {}) => { const w = o.lista !== false && s.bolts && arruela.test(s.id); pf0.call(E, s, p, d, w ? o : { ...o, lista: false }); if (o.lista !== false && s.bolts && !w) s.fix(p, d, o.tipo || 'parafuso'); return s; };
  const turbo = tb(tipo), inter = tipo === 'sc113', fnm = tipo === 'fnm', om = tipo === 'om352', mwm = tipo[0] === 'm', trator = tipo === 'mwm3';
  // tintas
  m.pint.color.set(cor); m.pint.metalness = .15; m.zinco.color.set(0xa89868); m.aco.color.set(0x8f9396); ruido(m.pint, 380, .0011, .15); const nova = (c, me, ro) => { const x = m.aluEsc.clone(); x.color.set(c); x.metalness = me; x.roughness = ro; return x; };
  const hel = nova(P.helice[1], inter || tipo === 'mwm4' ? .05 : .3, .5), cabM = fnm ? m.alu : m.pint, lata = nova(om ? 0x1f2529 : fnm ? 0x4c564f : trator ? 0x23272a : tipo === 'mwm4' ? 0x1d2023 : inter ? 0x1a1c1e : 0x4d574f, .25, .42);
  if (inter) m.core.color.set(0xa4a9ac); if (fnm || om) m.core.color.set(0x8a6a3a);
  const rb = .0105 * (.35 + .65 * k); // cabeça de parafuso
  const L = n * esp + .03 * k, zF = L / 2, zB = -L / 2, Z = i => (n - 1) / 2 * esp - i * esp, JZ = Array.from({ length: n + 1 }, (_, i) => Z(0) + esp / 2 - i * esp);
  const YD = RC + LB + HC + .0006, hh = .115 * k, hw = .125 * k, YH = YD + hh;
  const z1 = zF + .05 * k, zP = z1 + .066 * k, WY = .235 * k + (YD - .4 * k) * .3, zV = zP + .062 * k, RF = (trator ? .235 : .27) * k, zR = zV + .115 * k;
  const segs = []; for (let i = 0; i < n; i += P.cab) segs.push([i, Math.min(n, i + P.cab) - 1]);
  const segL = P.cab * esp - (P.cab === 6 ? -.024 * k : .010), segZ = s => (Z(s[0]) + Z(s[1])) / 2;
  const K = (...a) => a.map(x => x * k), kp = a => a.map(q => q.map((x, i) => i < 2 ? x * k : x));

  /* ===== bloco ===== */
  const YL = .165 * k, saia = [[.168, -.1], [.168, -.02], [.132, .1], [.12, .175], [.106, .175], [.117, .095], [.152, -.025], [.152, -.1]];
  for (const e of [-1, 1]) { const w = kp(saia).map(([x, y]) => [x * e, y]); B.add(m.pint, ext(e < 0 ? w.reverse() : w, L, .002), [0, 0, 0]); }
  const deck = ret(.24 * k, L, .014); for (let i = 0; i < n; i++) furo(deck, 0, -Z(i), R + .001);
  B.add(m.pint, ext(deck, YD - YL), [0, (YD + YL) / 2, 0], RX);
  for (let i = 0; i < n; i++) { B.add(m.usin, new THREE.CylinderGeometry(R, R, YD - YL - .001, 28, 1, true).scale(-1, 1, 1), [0, (YD + YL) / 2, Z(i)]); B.add(m.usin, lathe([[R + .0005, .0006], [R + .007 * k, .0006], [R + .007 * k, 0]], 34), [0, YD, Z(i)]); }
  const jr = .045 * k, ry = .038 * k;
  for (const z of JZ) B.add(m.pint, ext([...kp([[.155, .002], [.118, .09], [.112, .17], [-.112, .17], [-.118, .09], [-.155, .002]]), ...arco(jr + .003, PI, 0)], .024 * k, .001), [0, 0, z]);
  for (const s of [-1, 1]) for (const z of JZ) B.add(m.acoEsc, cyl(.007 * k, .007 * k, .001, 10), [s * .108 * k, YD + .0005, z]);
  // nervuras, reforços e tampões
  for (let i = 0; i <= n; i++) for (const s of [-1, 1]) B.add(m.pint, box(.014 * k, YD - YL + .02, .016 * k), [s * .121 * k, (YD + YL) / 2 - .008, JZ[i]]);
  for (const s of [-1, 1]) { B.add(m.pint, rbox(.016 * k, .022 * k, L, .005), [s * .122 * k, YD - .013 * k, 0]); B.add(m.pint, rbox(.02 * k, .016 * k, L, .004), [s * .166 * k, -.092 * k, 0]); B.add(m.pint, rbox(.014 * k, .018 * k, L - .01, .005), [s * .142 * k, .062 * k, 0]); }
  for (let i = 0; i < n; i++) { B.add(m.pint, cyl(.031 * k, .031 * k, .008, 26), [-.121 * k, (YD + YL) / 2 + .01, Z(i)], XD); B.add(m.zinco, cyl(.0235 * k, .0235 * k, .003, 20), [-.1262 * k, (YD + YL) / 2 + .01, Z(i)], XD); }
  // tampas dos tuchos no lado da bomba
  for (const s of (n === 6 ? [[Z(1), 2.6], [Z(4), 2.6]] : [[0, n - .5]])) { B.add(m.pint, ext(ret(s[1] * esp, .085 * k, .014), .008, .003), [.124 * k, YL + .06 * k, s[0]], RY); B.add(m.pint, ext(ret(s[1] * esp - .05, .045 * k, .012), .008, .003), [.129 * k, YL + .06 * k, s[0]], RY); for (const e of [-1, 0, 1]) E.paraf(B, [.129 * k, YL + (e ? .06 : .09) * k, s[0] + e * (s[1] * esp / 2 - .014)], [1, 0, 0], { r: rb * .8 }); }
  // caixa das engrenagens da distribuição (toca a bomba injetora) e flange traseiro
  B.add(m.pint, ext(polyR(kp([[-.16, -.1], [.17, -.1], [.2, .05], [.315, .075], [.315, .2], [.2, .235], [.115, .3], [-.115, .3], [-.15, .15]]), .03 * k), .05 * k, .008, 3, 2), [0, 0, zF + .025 * k]);
  B.add(m.pint, ext(polyR(kp([[-.1, -.075], [.1, -.075], [.13, .06], [.255, .1], [.255, .175], [.16, .19], [.075, .15], [-.085, .15], [-.11, .05]]), .03 * k), .012 * k, .004), [0, 0, z1 + .002]);
  for (const [x, y] of [[-.14, -.08], [.15, -.08], [.185, .03], [.29, .1], [.29, .18], [.2, .215], [.1, .28], [-.1, .28], [-.135, .14], [-.145, .03]]) E.paraf(B, [x * k, y * k, z1], [0, 0, 1], { r: rb * .85 });
  B.add(m.usin, cyl(.05 * k, .055 * k, .02 * k, 30), [0, 0, z1 + .012 * k], ZD);
  const rF = .225 * k; B.add(m.pint, ext([...arco(rF, -.35, PI + .35, 26), ...arco(.125 * k, PI + .35, -.35, 20)], .018 * k, .002), [0, 0, zB - .006 * k]);
  for (let i = 0; i < 8; i++) { const a = -.2 + i * (PI + .4) / 7; E.paraf(B, [Math.cos(a) * rF * .93, Math.sin(a) * rF * .93, zB - .015 * k], [0, 0, -1], { r: rb * .9 }); }
  // coxins dianteiros
  for (const s of [-1, 1]) { B.add(m.ferro, ext(polyR(kp([[.12, -.085], [.15, .02], [.18, .01], [.235, -.045], [.235, -.065]]), .008), .08 * k, .003), [0, 0, zF - .06 * k], s < 0 ? [0, PI, 0] : null); B.add(m.borr, cyl(.032 * k, .036 * k, .035 * k, 20), [s * .212 * k, -.082 * k, zF - .06 * k]); }
  // motor de partida, lado do escape
  { const x = -.205 * k, y = .0, z = zB + .005; B.add(m.chapa, lathe([[0, .05], [.05, .05], [.052, .06], [.052, .21], [.044, .235], [0, .235]].map(([a, b]) => [a * (.3 + .7 * k), b * k]).reverse(), 28), [x, y, z], ZD); B.add(m.chapa, cyl(.028 * k, .028 * k, .11 * k, 20), [x - .015 * k, y + .072 * k, z + .11 * k], ZD); B.add(m.ferro, rbox(.12 * k, .13 * k, .05 * k, .016), [x + .008, y + .01, z + .03 * k]); for (const e of [-1, 1]) { B.add(m.cobre, cyl(.005, .005, .018, 8), [x - .015 * k + e * .012, y + .076 * k, z + .172 * k], ZD); E.paraf(B, [x - .03 * k, y + e * .05 * k, z + .056 * k], [0, 0, 1], { r: rb }); } }
  // vareta de nível
  { const z = -.03 * k; B.add(m.aco, tubo([K(-.165, -.04), K(-.18, .03), K(-.168, .12), K(-.172, .2)].map(q => [...q, z]), .0045, 16, 6)); B.add(m.amar, tor(.013, .0026, 6, 16), [-.172 * k, .2 * k + .013, z], RY); }

  /* ===== internos ===== */
  const fase = FASE[n].map(a => a * PI / 180), pinos = fase.map(a => [Math.sin(a) * RC, Math.cos(a) * RC]);
  for (let i = 0; i < n; i++) pistao(E, i, { z: Z(i), pino: pinos[i], R, LB, HC, k, rc: ry, rb });
  { const s = E.peca('virabrequim', [0, -.42, 0]), pw = (esp - .030 * k - .034 * k) / 2 - .001;
    JZ.forEach(z => s.add(m.usin, cyl(jr, jr, .034 * k, 34), [0, 0, z], ZD));
    pinos.forEach(([x, y], i) => { const a = Math.atan2(y, x), z = Z(i), f = q => q * k; s.add(m.usin, cyl(ry, ry, .034 * k, 30), [x, y, z], ZD); s.add(m.escuro, cyl(.004 * k, .004 * k, .001, 8), [x * (1 + ry / RC), y * (1 + ry / RC), z], { d: [x, y, 0] });
      const w = polyR([[RC + ry * 1.12, -ry * .75], [RC + ry * 1.12, ry * .75], [f(.02), f(.058)], [f(-.02), f(.094)], [f(-.078), f(.076)], [f(-.104), 0], [f(-.078), f(-.076)], [f(-.02), f(-.094)], [f(.02), f(-.058)]], .02 * k);
      for (const e of [-1, 1]) s.add(m.acoEsc, ext(w, pw, 0), [0, 0, z + e * (.017 * k + pw / 2)], [0, 0, a]); });
    s.add(m.usin, cyl(.024 * k, .024 * k, .1 * k, 22), [0, 0, zF + .035 * k], ZD); s.add(m.aco, cyl(.055 * k, .055 * k, .02 * k, 28), [0, 0, zF + .012 * k], ZD); s.add(m.usin, cyl(.062 * k, .062 * k, .022 * k, 34), [0, 0, zB - .012 * k], ZD);
    for (const z of [JZ[0], JZ[n]]) s.fix([0, -jr, z], [0, -1, 0], 'encosto'); }
  { const s = E.peca('bronzinas', [0, -.26, 0]), a = jr + .003, f = x => x * k, cap = [...arco(a, 0, -PI), [-a - f(.03), 0], [-a - f(.03), -f(.022)], [-a - f(.006), -a - f(.02)], [a + f(.006), -a - f(.02)], [a + f(.03), -f(.022)], [a + f(.03), 0]], casq = [...arco(a, 0, -PI), ...arco(jr + .0004, -PI, 0)];
    JZ.forEach((z, i) => { s.add(m.ferro, ext(cap, .028 * k), [0, 0, z]); s.add(m.cobre, ext(casq, .031 * k), [0, 0, z]); for (const e of [-1, 1]) s.paraf([e * (a + f(.018)), -f(.024), z], [0, -1, 0], { r: rb, mat: m.acoEsc, lista: n === 3 || (n === 4 ? i !== 2 : i % 2 === 0) }); }); }
  /* cárter: chapa ou ferro oco */
  { const s = E.peca('carter', [0, -.5, 0]), mat = trator ? m.pint : turbo || fnm ? m.pint : m.chapa, yt = -.106 * k, ya = (trator ? -.27 : -.195) * k, yb = (fnm ? -.33 : trator ? -.29 : om ? -.3 : -.31) * k, w = .148 * k, a = zF - .012, b = zB + .012, zd = trator ? a - .03 : b + L * (om ? .5 : .56), e = .006;
    const pf = [[a, yt], [a, ya + .03 * k], [a - .03 * k, ya], [zd + .06 * k, ya], [zd + .03 * k, ya - .02 * k], [zd - .02 * k, yb + .025 * k], [zd - .05 * k, yb], [b + .04 * k, yb], [b, yb + .04 * k], [b, yt]];
    const cz = (a + b) / 2, inn = pf.map(([z, y], i) => [z + (z > cz ? -e : e), i === 0 || i === 9 ? y : y + e]);
    s.add(mat, ext([...pf, ...inn.reverse()].reverse(), w * 2 - .002, 0), [0, 0, 0], [0, -PI / 2, 0]);
    for (const x of [-1, 1]) s.add(mat, ext([...pf].reverse(), .007, .002), [x * w, 0, 0], [0, -PI / 2, 0]);
    const fl = ret(.35 * k, L, .016); fl.holes.push(new THREE.Path([[-w, b], [-w, a], [w, a], [w, b]].map(q => new THREE.Vector2(q[0], q[1])))); s.add(mat, ext(fl, .008, .002), [0, -.106 * k, 0], RX);
    if (trator || turbo) for (let i = 0; i < n + 1; i++) for (const x of [-1, 1]) s.add(mat, rbox(.01 * k, .075 * k, .012 * k, .003), [x * (w + .005), -.148 * k, zF * .9 - i * L * .9 / n]);
    const np = 7; for (let i = 0; i < np; i++) for (const x of [-1, 1]) s.paraf([x * .163 * k, -.11 * k, zF - .03 - i * (L - .06) / (np - 1)], [0, -1, 0], { r: rb * .8, lista: i % 2 === 0 });
    E.paraf(s, [0, yb - .001, b + .09 * k], [0, -1, 0], { r: rb * 1.4, lista: false, mat: m.latao }); }
  { const zo = (JZ[n - 2] + JZ[n - 1]) / 2, s = E.peca('bomba_oleo', [.03, -.36, 0]), y = -.165 * k, x = .03 * k; s.add(m.ferro, rbox(...K(.12, .055, .075), .01), [x, y, zo]); s.add(m.aluEsc, rbox(...K(.124, .02, .079), .006), [x, y - .036 * k, zo]); for (const e of [-1, 1]) s.add(m.aco, cyl(.026 * k, .026 * k, .018 * k, 20), [x + e * .028 * k, y + .0, zo + .042 * k], ZD);
    const rod = cyl(.036 * k, .036 * k, .012 * k, 26); s.add(m.aco, rod, [x + .028 * k, y, zo + .055 * k], ZD); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; s.add(m.aco, box(.007 * k, .006 * k, .012 * k), [x + .028 * k + Math.cos(a) * .038 * k, y + Math.sin(a) * .038 * k, zo + .055 * k], [0, 0, a]); }
    s.add(m.aco, tubo([[x - .05 * k, y - .01 * k, zo], [x - .1 * k, y - .03 * k, zo - .01], [x - .105 * k, y - .07 * k, zo - .02], [x - .08 * k, y - .088 * k, zo - .03]], .01 * k, 18, 9)); s.add(m.acoEsc, lathe([[0, 0], [.036 * k, 0], [.03 * k, .014 * k], [0, .018 * k]].reverse(), 24), [x - .08 * k, y - .105 * k, zo - .032]);
    for (const e of [-1, 1]) for (const g of [-1, 1]) s.paraf([x + e * .05 * k, y - .046 * k, zo + g * .028 * k], [0, -1, 0], { r: rb * .75 }); }
  volEmb(E, { zv: zB - .049 * k, R: .212 * k, k, rb });

  /* ===== cabeçotes ===== */
  const h = E.peca('cabecote', [0, .42, 0]), lado = [-1, 1], pe = i => Z(i) + (P.adm > 0 ? 0 : (i % 2 ? 1 : -1) * .03 * k), pa = i => Z(i) + (P.adm > 0 ? 0 : (i % 2 ? -1 : 1) * .034 * k);
  const ye = YD + (P.adm > 0 ? .052 : .034) * k, ya = YD + (P.adm > 0 ? .055 : .083) * k, xS = -.055 * k, xE = -.008 * k, xV = .038 * k, dv = .03 * k;
  segs.forEach((s, j) => { const zc = segZ(s), nc = s[1] - s[0] + 1;
    h.add(m.acoEsc, box(hw * 2 - .006, .002, segL - .003), [0, YD + .0012, zc]);
    h.add(cabM, ext(polyR([[-hw, .002], [hw, .002], [hw, hh * .72], [hw * .93, hh], [-hw * .93, hh], [-hw, hh * .72]], .008), segL, .003), [0, YD, zc]);
    // nervura longitudinal e ressaltos entre os dutos
    for (const e of lado) h.add(cabM, rbox(.008 * k, .012 * k, segL - .01, .003), [e * (hw + .001), YD + .011 * k, zc]);
    const col = nc === 1 ? [zc + segL / 2 - .017 * k, zc - segL / 2 + .017 * k] : Array.from({ length: nc + 1 }, (_, i) => i === 0 ? zc + segL / 2 - .018 * k : i === nc ? zc - segL / 2 + .018 * k : Z(s[0] + i) + esp / 2);
    col.forEach((z, i) => { for (const e of lado) { const x = e < 0 ? -.108 * k : .11 * k; h.add(cabM, cyl(.0165 * k, .0175 * k, .008 * k, 9), [x, YH + .002 * k, z]); const nl = P.cab === 1 ? (n === 3 ? i === 0 || j < 1 : i === (e > 0 ? 0 : 1)) : P.cab === 3 ? i === 0 || i === 3 : [0, 2, 4, 6].includes(i); h.paraf([x, YH + .006 * k, z], [0, 1, 0], { r: rb * 1.12, mat: m.acoEsc, lista: nl }); } });
    if (nc > 1) for (let i = s[0]; i < s[1]; i++) h.add(cabM, rbox(.01 * k, hh * .8, .022 * k, .004), [hw, YD + hh * .42, Z(i) + -esp / 2]);
  });
  for (let i = 0; i < n; i++) { const z = Z(i);
    h.add(m.escuro, lathe([[R * .97, 0], [R * .9, .0006], [0, .0006]].reverse(), 26), [0, YD + .0002, z], { d: [0, -1, 0] }); for (const e of lado) h.add(e > 0 ? m.escape : m.aco, cyl(R * .4, R * .37, .003, 22), [xS * .35, YD - .0014, z + e * R * .45]); h.add(m.cobre, cyl(.006 * k, .004 * k, .006, 12), [R * .42, YD - .002, z]);
    h.add(m.escuro, cyl(.0145 * k, .0145 * k, .001, 14), [.083 * k, YH + .0005, z]); // assento do bico (aparece com o bico fora)
    h.add(cabM, cyl(.024 * k, .029 * k, .014 * k, 20), [.083 * k, YH + .001, z]);
    // dutos
    h.add(cabM, rbox(.016 * k, .056 * k, .056 * k, .009), [-hw, ye, pe(i)]); h.add(m.escuro, ext(ret(.034 * k, .034 * k, .008), .001), [-hw - .0082 * k, ye, pe(i)], RY);
    h.add(cabM, rbox(.016 * k, .05 * k, .06 * k, .009), [P.adm * hw, ya, pa(i)]); h.add(m.escuro, ext(ret(.04 * k, .03 * k, .01), .001), [P.adm * (hw + .0082 * k), ya, pa(i)], RY);
    for (const e of lado) { const zz = z + e * dv; for (let q = 0; q < 3; q++) h.add(m.aco, tor(.0165 * k, .0036 * k, 3, 11).rotateX(PI / 2), [xS, YH + (.007 + q * .0115) * k, zz], [.12, 0, 0]); h.add(m.aco, cyl(.016 * k, .0185 * k, .005 * k, 18), [xS, YH + .039 * k, zz]); h.add(m.usin, cyl(.0052 * k, .0052 * k, .014 * k, 8), [xS, YH + .045 * k, zz]); h.add(m.escuro, cyl(.011 * k, .011 * k, .0012, 14), [xV, YH + .0005, zz]); } }
  // carcaça do termostato na ponta da frente
  const zT = segZ(segs[0]) + segL / 2; h.add(m.aluEsc, rbox(...K(.09, .07, .05), .014), [-.01 * k, YD + .06 * k, zT + .018 * k]);

  // eixo de balancins
  { const s = E.peca('balancins', [0, .26, 0]), y = YH + .052 * k; segs.forEach(g => { s.add(m.usin, cyl(.011 * k, .011 * k, Math.min(segL, (g[1] - g[0]) * esp + .1 * k), 18), [xE, y, segZ(g)], ZD); });
    for (let i = 0; i < n; i++) { const z = Z(i); s.add(m.ferro, box(...K(.034, .052, .024)), [xE, YH + .027 * k, z]); s.add(m.ferro, cyl(.019 * k, .019 * k, .024 * k, 18), [xE, y, z], ZD); s.paraf([xE, y + .018 * k, z], [0, 1, 0], { r: rb * .95 });
      for (const e of lado) { const zz = z + e * dv, a = e > 0 ? .05 : -.05; s.add(m.aco, cyl(.0185 * k, .0185 * k, .02 * k, 18), [xE, y, zz], ZD); s.add(m.aco, box(.054 * k, .015 * k, .012 * k), [xE - .028 * k, y + .001 * k, zz], [0, 0, a]); s.add(m.aco, box(.05 * k, .013 * k, .012 * k), [xE + .026 * k, y, zz], [0, 0, a]); s.add(m.usin, cyl(.0075 * k, .0075 * k, .013 * k, 8), [xS, y - .002 * k, zz], ZD);
        s.add(m.acoEsc, cyl(.0056 * k, .0056 * k, .024 * k, 8), [xV, y - .002, zz]); s.add(m.zinco, cyl(.0095 * k, .0095 * k, .007 * k, 6), [xV, y + .0095 * k, zz]); { const A = [xV, y - .008 * k, zz], b = [.099 * k, YL + .02, zz], d = [A[0] - b[0], A[1] - b[1], 0]; s.add(m.aco, cyl(.0048 * k, .0048 * k, Math.hypot(d[0], d[1]), 8), A.map((q, j) => (q + b[j]) / 2), { d }); } } } }

  // tampas de válvulas
  { const s = E.peca('tampa_valv', [0, .34, 0]), xc = -.021 * k, w = .154 * k, al = .082 * k, cx = (H, W, r) => polyR([[-W / 2, 0, .001], [W / 2, 0, .001], [W / 2, H * .62], [W / 2 - .02 * k, H], [-W / 2 + .02 * k, H], [-W / 2, H * .62]], r);
    segs.forEach((g, j) => { const zc = segZ(g), l = segL - .012; s.add(m.borr, ext(ret(w + .004, l, .012), .003), [xc, YH + .0025, zc], RX);
      if (P.tampa === 'chapa') { s.add(m.pint, ext(ret(w + .008, l + .002, .012), .004, .0015), [xc, YH + .006, zc], RX); s.add(m.pint, ext(cx(al * .94, w - .01, .022 * k), l - .012, .012, 6, 4), [xc, YH + .005, zc]); s.add(m.pint, ext(ret(w * .42, l - .09, .016), .006, .0025), [xc, YH + al * .94 + .005, zc], RX); for (const e of lado) s.add(m.pint, rbox(.004, .01, l - .07, .002), [xc + e * (w / 2 - .005), YH + .028 * k, zc]);
        for (let i = 0; i < 4; i++) { const z = zc + (i - 1.5) * l * .27; s.add(m.borr, cyl(.0135 * k, .0135 * k, .004, 16), [xc, YH + al * .94 + .01, z]); s.paraf([xc, YH + al * .94 + .011, z], [0, 1, 0], { r: rb }); }
        s.add(m.pint, cyl(.022 * k, .022 * k, .022, 24), [xc, YH + al + .008, zF - .06]); s.add(m.preto, lathe([[.03 * k, 0], [.03 * k, .012], [.024 * k, .016], [0, .016]].reverse(), 24), [xc, YH + al + .018, zF - .06]); s.add(m.preto, rbox(.05 * k, .008, .009, .003), [xc, YH + al + .037, zF - .06]); }
      else if (P.tampa === 'individual') { const c = m.aluEsc; s.add(c, ext(ret(w + .006, l - .002, .012), .008, .002), [xc, YH + .008, zc], RX); s.add(c, ext(cx(al * .92, w - .014, .02 * k), l - .02, .01, 5, 3), [xc, YH + .008, zc]); for (const e of [-1, 0, 1]) s.add(c, rbox(w * .56, .006, .006, .002), [xc, YH + al * .92 + .009, zc + e * .026 * k]); for (const e of lado) { const z = zc + e * l * .31; s.add(c, cyl(.013 * k, .013 * k, .01, 16), [xc, YH + al * .92 + .008, z]); s.paraf([xc, YH + al * .92 + .013, z], [0, 1, 0], { r: rb * .95 }); }
        if (j === 0) { s.add(m.preto, lathe([[.026 * k, 0], [.026 * k, .012], [.02 * k, .018], [0, .018]].reverse(), 22), [xc, YH + al * .92 + .011, zc]); } }
      else { const c = P.tampa === 'aletada' ? m.alu : P.tampa === 'preta' ? m.preto : m.pint; s.add(c, ext(ret(w + .008, l, .012), .012, .003), [xc, YH + .01, zc], RX); s.add(c, ext(cx(al, w - .014, .02 * k), l - .02, .01, 5, 3), [xc, YH + .012, zc]);
        if (P.tampa === 'aletada') for (let q = -3; q <= 3; q++) s.add(c, rbox(.0045, .012, l - .07, .002), [xc + q * .0135 * k, YH + al + .016, zc]);
        else if (P.tampa === 'preta') { for (let q = -4; q <= 4; q++) s.add(c, rbox(w - .055, .007, .009, .003), [xc, YH + al + .013, zc + q * l * .095]); }
        else { s.add(c, ext(ret(w * .42, l * .7, .014), .007, .003), [xc, YH + al + .013, zc], RX); s.add(m.aluEsc, ext(ret(w * .25, l * .32, .006), .002, .0005), [xc, YH + al + .018, zc], RX); }
        for (const e of lado) for (const f of lado) { const x = xc + e * (w / 2 - .002), z = zc + f * (l / 2 - .06 * k); s.add(c, rbox(.02 * k, .03 * k, .03 * k, .006), [x - e * .003, YH + .02 * k, z]); s.paraf([x - e * .002, YH + .035 * k, z], [0, 1, 0], { r: rb * .9 }); }
        if (j === 0) { s.add(c, cyl(.024, .026, .02, 24), [xc, YH + al + .02, zc + l * .39]); s.add(fnm ? m.cromo : m.preto, lathe([[.032, 0], [.032, .012], [.026, .018], [0, .018]].reverse(), 24), [xc, YH + al + .03, zc + l * .39]); }
        else { s.add(m.borr, tubo([[xc, YH + al + .012, zc - l * .3], [xc, YH + al + .04, zc - l * .3], [xc - .03, YH + al + .05, zc - l * .32], [xc - .1, YH + al + .03, zc - l * .34]], .011, 18, 9)); } } }); }

  /* ===== alimentação de diesel ===== */
  const F = injecao(E, { P, n, k, kb, Z, YD, YH, zF, zB, z1, rb, tipo, adm: P.adm });

  /* ===== escape ===== */
  const xL = -.205 * k, yL = YD + (P.adm > 0 ? .04 : .008) * k, rL = .032 * k, zt = -.02;
  { const s = E.peca('escapamento', [-.3, turbo ? .04 : -.1, 0]);
    const pts = []; for (let i = 0; i < n; i++) pts.push([xL, yL + (i % 2 ? .002 : 0), pe(i)]); s.add(m.escape, tubo(pts, rL, 50, 16)); for (const i of [0, n - 1]) s.add(m.escape, sph(rL, 16, 10), pts[i]);
    if (n === 6) for (const z of [Z(1) - esp / 2, Z(3) - esp / 2]) s.add(m.escape, cyl(rL * 1.13, rL * 1.13, .03 * k, 24), [xL, yL, z], ZD); // luvas de dilatação
    for (let i = 0; i < n; i++) { const z = pe(i), x = -hw - .008 * k; s.add(m.escape, tubo([[x, ye, z], [x - .03 * k, ye - .002, z], [xL + .012 * k, yL + .004, z]], .027 * k, 10, 14)); s.add(m.escape, ext(ret(.082 * k, .046 * k, .012), .011 * k, .002), [x - .0055 * k, ye, z], RY); for (const e of lado) s.paraf([x - .011 * k, ye, z + e * .031 * k], [-1, 0, 0], { r: rb * .85, mat: m.latao, lista: n === 6 ? (e > 0 ? i < 3 : i > 2) : e > 0 || n === 3 }); }
    if (turbo) { s.add(m.escape, tubo([[xL, yL, zt - .06], [xL, yL + .03, zt - .06], [xL - .012, yL + .056, zt - .06]], .034, 10, 14)); s.add(m.escape, ext(ret(.1, .085, .01), .012, .002), [xL - .014, yL + .058, zt - .06], RX); }
    else { const zc = n === 3 ? (pe(1) + pe(2)) / 2 : (pe(n >> 1) + pe((n >> 1) - 1)) / 2; s.add(m.escape, tubo([[xL, yL, zc], [xL - .03 * k, yL - .03 * k, zc], [xL - .05 * k, yL - .075 * k, zc]], .031 * k, 12, 14)); const x = xL - .05 * k; s.add(m.escape, ext(polyR([[-.055 * k, 0], [0, -.045 * k], [.055 * k, 0], [0, .045 * k]], .016), .012, .002), [x, yL - .078 * k, zc], RX); s.add(m.ferro, ext(polyR([[-.055 * k, 0], [0, -.045 * k], [.055 * k, 0], [0, .045 * k]], .016), .01, .002), [x, yL - .09 * k, zc], RX);
      for (const e of lado) E.paraf(s, [x + e * .04 * k, yL - .07 * k, zc], [0, 1, 0], { r: rb * .9, mat: m.latao, lista: false });
      s.add(m.ferro, tubo([[x, yL - .09 * k, zc], [x - .01, yL - .2 * k, zc], [x - (n === 3 ? .05 : .02) * k, .0, zc - .01], [x - (n === 3 ? .04 : 0) * k, -.12 * k, zc - .05 * k], [x + .005, -.17 * k, zc - .15 * k], [x + .005, -.18 * k, zB - .02]], .028 * k, 40, 16)); s.add(m.escuro, cyl(.026 * k, .026 * k, .002, 18), [x + .005, -.18 * k, zB - .0205], ZD); } }

  /* ===== admissão, turbina e filtro ===== */
  admissao(E, { tipo, P, k, n, Z, YD, YH, hw, ya, pa, zF, zB, zP, z1, L, rb, lata, turbo, inter, fnm, om, trator, xL, yL, zt, segs, esp });

  /* ===== frente do motor ===== */
  // bomba d'água
  { const s = E.peca('bomba_agua', [0, .06, .32]); s.add(m.pint === cabM && !fnm ? m.pint : m.aluEsc, ext(polyR(kp([[-.1, -.045], [.1, -.045], [.105, .03], [.07, .085], [-.07, .085], [-.105, .03]]), .025 * k), .026 * k, .005), [0, WY, z1 + .013 * k + .004]); s.add(m.aluEsc, lathe([[0, .014], [.03, .014], [.045, .01], [.058, 0]].map(q => q.map(x => x * k)), 30), [0, WY, z1 + .024 * k], ZD);
    s.add(m.aluEsc, tubo([K(.03, 0), K(.08, -.012), K(.13, -.03)].map(q => [q[0], WY + q[1], z1 + .022 * k]), .024 * k, 10, 16)); for (const [x, y] of [[-.09, -.03], [.055, -.034], [-.07, .066], [.07, .066]]) s.paraf([x * k, WY + y * k, z1 + .031 * k], [0, 0, 1], { r: rb * .9 });
    const e = s.sub([0, WY, 0]); e.add(m.aco, cyl(.011 * k, .011 * k, .06 * k, 14), [0, 0, zP - .012 * k], ZD); e.add(m.aco, cyl(.034 * k, .034 * k, .007, 24), [0, 0, zP - .012 * k], ZD); E.spin.push({ obj: e.g, eixo: 'z', k: 1.1, peca: 'bomba_agua' }); }
  const canais = turbo || fnm ? 2 : 1, dzC = i => (i - (canais - 1) / 2) * .019 * k, rW = .082 * k, rA = .038, rP = .1 * k;
  // hélice com polia
  { const s = E.peca('ventoinha', [0, .03, .36]), g = s.sub([0, WY, 0]), np = P.helice[0]; for (let c = 0; c < canais; c++) g.add(m.acoEsc, gola(rW, .019 * k), [0, 0, zP + dzC(c)], ZD);
    g.add(m.acoEsc, cyl(.04 * k, .04 * k, zV - zP, 24), [0, 0, (zP + zV) / 2], ZD); g.add(np === 9 ? m.alu : hel, cyl(.07 * k, .07 * k, .008, 30), [0, 0, zV], ZD);
    if (np === 9) { g.add(m.alu, lathe([[0, .04], [.03, .04], [.07, .034], [.082, .024], [.082, .008], [.07, 0]], 34), [0, 0, zV], ZD); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; g.add(m.alu, box(.036, .003, .008), [Math.cos(a) * .056, Math.sin(a) * .056, zV + .036], [0, 0, a]); } }
    for (let i = 0; i < np; i++) { const a = i / np * TAU + .3, w0 = .06 * k, w1 = (np > 6 ? .085 : np > 4 ? .1 : .125) * k, sh = polyR([[.065 * k, -w0 / 2], [RF * .7, -w1 / 2], [RF, -w1 * .44], [RF, w1 * .36], [RF * .7, w1 / 2], [.065 * k, w0 / 2]], .018 * k), q = ext(sh, .004, 0, 3); q.rotateX(.48); q.rotateZ(a); g.add(hel, q, [0, 0, zV]);
      if (np < 9) { const br = rbox(.1 * k, .036 * k, .007, .002); br.translate(.085 * k, 0, .002); br.rotateX(.3); br.rotateZ(a); g.add(hel, br, [0, 0, zV + .003]); for (const r of [.09, .12]) g.add(m.aco, sph(.006 * k, 8, 5), [Math.cos(a) * r * k, Math.sin(a) * r * k, zV + .009]); } }
    for (let i = 0; i < 4; i++) { const a = i * PI / 2 + .4, r = (np === 9 ? .02 : .03) * k, z = zV + (np === 9 ? .04 : .004); E.paraf(g, [Math.cos(a) * r, Math.sin(a) * r, z], [0, 0, 1], { r: rb }); s.fix([Math.cos(a) * r, WY + Math.sin(a) * r, z], [0, 0, 1], 'parafuso'); }
    E.spin.push({ obj: g.g, eixo: 'z', k: 1.1, peca: 'ventoinha' }); }
  // alternador
  const AX = -.262 * k - (k < 1 ? .008 : 0), AY = .185 * k + .01; { const s = E.peca('alternador', [-.3, .06, .1]), q = P.alt, AZ = zP - .115 * q, at = d => [AX, AY, AZ + d * q], r = x => x * q;
    s.add(m.alu, lathe([[0, -.056], [.034, -.056], [.056, -.049], [.066, -.032], [.068, -.014]].map(a => a.map(r)), 32), at(0), ZD); s.add(m.acoEsc, cyl(r(.0695), r(.0695), r(.028), 36), at(0), ZD); s.add(m.alu, lathe([[.068, .014], [.066, .032], [.054, .047], [.022, .054], [0, .054]].map(a => a.map(r)).reverse(), 32), at(0), ZD);
    for (let i = 0; i < 12; i++) for (const e of lado) { const a = i / 12 * TAU; s.add(m.escuro, box(r(.022), r(.0085), .003), [AX + Math.cos(a) * r(.046), AY + Math.sin(a) * r(.046), AZ + e * r(.0505)], [0, 0, a]); }
    s.add(m.alu, rbox(.03, .03, .034, .007), [AX + .022, AY - r(.072), AZ + .008]); s.add(m.alu, rbox(.028, .028, .026, .007), [AX - .004, AY + r(.074), AZ + r(.03)]);
    const ex = -.128 * k, eyy = .262 * k, zz = AZ + r(.05); s.add(m.ferro, tubo([[AX - .01, AY + r(.077), zz], [(AX + ex) / 2 - .01, AY + r(.077) + .012, zz], [ex, eyy, z1 + .006]], .0075, 12, 8)); s.paraf([AX - .004, AY + r(.078), zz + .006], [0, 0, 1], { r: rb }); s.paraf([ex, eyy, z1 + .012], [0, 0, 1], { r: rb }); s.paraf([AX + .022, AY - r(.074), AZ + .027], [0, 0, 1], { r: rb });
    s.add(m.plast, rbox(.036, .024, .018, .003), [AX - .02, AY - .018, AZ - r(.061)]); s.add(m.verm, tubo([[AX - .02, AY - .02, AZ - r(.066)], [AX - .03, AY - .05, AZ - .1], [AX + .035, AY - .1, AZ - .12]], .0045, 12, 6));
    B.add(m.ferro, rbox(Math.abs(AX) - .125 * k, .028 * k, .05 * k, .006), [(AX - .125 * k) / 2 + .012, AY - r(.072) - .028 * k, AZ - .0]); // suporte
    const g = s.sub([AX, AY, 0]), za = AZ + r(.062); g.add(m.aco, cyl(r(.052), r(.052), .003, 30), [0, 0, za], ZD); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.add(m.aco, box(.026, .002, .014), [Math.cos(a) * r(.042), Math.sin(a) * r(.042), za + .008], [0, 0, a + .3]); }
    g.add(m.aco, cyl(.0095, .0095, zP - AZ, 12), [0, 0, (zP + AZ) / 2 + .01], ZD); for (let c = 0; c < canais; c++) g.add(m.acoEsc, gola(rA, .019 * k), [0, 0, zP + dzC(c)], ZD); g.add(m.zinco, cyl(.014, .014, .014, 6), [0, 0, zP + .019 * k + .003], ZD); E.spin.push({ obj: g.g, eixo: 'z', k: 2.4, peca: 'alternador' }); }
  // polia do virabrequim, com amortecedor e a marca do ponto da bomba
  const ma = .55, RP = .118 * k, zd = z1 + .025 * k; let mk, fixa; { const s = E.peca('polia', [0, -.03, .3]), g = s.sub([0, 0, 0]);
    g.add(m.ferro, cyl(RP, RP, .026 * k, 50), [0, 0, zd], ZD); g.add(m.borr, cyl(RP - .016 * k, RP - .016 * k, .0275 * k, 40), [0, 0, zd], ZD); g.add(m.ferro, cyl(RP - .021 * k, RP - .021 * k, .029 * k, 40), [0, 0, zd], ZD); for (let c = 0; c < canais; c++) g.add(m.acoEsc, gola(rP, .019 * k), [0, 0, zP + dzC(c)], ZD);
    g.add(m.ferro, cyl(.05 * k, .05 * k, .035 * k, 26), [0, 0, zP - .008 * k], ZD); g.add(m.zinco, cyl(.03 * k, .03 * k, .006, 24), [0, 0, zP + .012 * k], ZD); g.add(m.zinco, cyl(.022 * k, .022 * k, .018 * k, 6), [0, 0, zP + .022 * k], ZD); s.fix([0, 0, zP + .031 * k], [0, 0, 1], 'parafuso'); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, x = Math.cos(a) * .058 * k, y = Math.sin(a) * .058 * k, z = zP + dzC(canais - 1) + .0015; E.paraf(g, [x, y, z], [0, 0, 1], { r: rb * .85 }); s.fix([x, y, z + .009], [0, 0, 1], 'parafuso'); }
    E.spin.push({ obj: g.g, eixo: 'z', k: 1, peca: 'polia' }); const rot = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, ma - PI / 2)); mk = g.sub([Math.cos(ma) * (RP - .005), Math.sin(ma) * (RP - .005), zd + .0135 * k], rot); mk.add(m.branco, box(.003, .013, .0016)); mk.add(m.branco, box(.003, .0016, .026 * k), [0, .0052, -.0135 * k]);
    fixa = B.sub([Math.cos(ma) * (RP + .009), Math.sin(ma) * (RP + .009), zd + .004 * k], rot); fixa.add(m.zinco, box(.04, .014, .002), [0, .008, 0]); fixa.add(m.zinco, box(.04, .002, .03 * k), [0, .0145, -.014 * k]); for (let i = -3; i <= 3; i++) fixa.add(i ? m.escuro : m.branco, box(i ? .0014 : .003, i ? .007 : .012, .001), [i * .0056, .006, .0014]); }
  { const s = E.peca('correia', [0, .02, .36]); for (let c = 0; c < canais; c++) s.add(m.borr, correiaGeo([[0, 0, rP - .001], [0, WY, rW - .001], [AX, AY, rA - .001]], zP + dzC(c), .0125 * (canais > 1 ? 1 : 1.1), .009)); s.fix([AX, AY + rA, zP + .012 * canais], [0, 0, 1], 'esticador'); }

  radiador(E, { tipo, k, YD, WY, z1, zP, zV, zR, zT, zF, rb, inter, fnm, om, trator, lata });

  /* filtro de óleo, lado do escape */
  { const s = E.peca('filtro_oleo', [-.16, -.24, 0]), x = -.24 * k, z = zF - (n === 3 ? .165 : .2) * k, r = (turbo || fnm ? .052 : .044), c = turbo || fnm ? m.pint : trator ? m.branco : m.filtroOl, h = (turbo || fnm ? .19 : .15); B.add(m.pint, rbox(.11 * k, .05 * k, .11 * k, .012), [x + .035 * k, .065 * k, z]); B.add(m.pint, cyl(r * .95, r * .95, .02, 26), [x, .05 * k, z]); const y = .05 * k - .01;
    s.add(m.borr, cyl(r * .93, r * .93, .005, 28), [x, y - .002, z]);
    if (turbo || fnm) { s.add(c, lathe([[0, -h], [.02, -h], [r * .8, -h + .008], [r, -h + .024], [r, -.01], [r + .004, -.006], [r + .004, 0], [0, 0]], 34), [x, y - .004, z]); s.add(m.zinco, cyl(.016, .016, .012, 6), [x, y - h - .008, z]); s.fix([x, y - h - .014, z], [0, -1, 0], 'parafuso'); }
    else { s.add(c, lathe([[0, -h], [r * .55, -h], [r * .92, -h + .006], [r, -h + .016], [r, -.012], [r + .002, -.006], [r + .002, 0], [0, 0]], 34), [x, y - .004, z]); s.add(trator ? m.azul : m.branco, cyl(r + .0004, r + .0004, .03, 32, true), [x, y - h * .5, z]); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; s.add(c, box(.004, .018, .006), [x + Math.cos(a) * r * .95, y - h + .016, z + Math.sin(a) * r * .95], [0, -a, 0]); } s.fix([x, y - h - .004, z], [0, -1, 0], 'rosca'); } }
  // trocador de calor do óleo nos motores turbo
  if (turbo) { B.add(m.pint, rbox(.06, .085, .26, .014), [.188, -.01, zB + .16]); for (let i = 0; i < 5; i++) B.add(m.pint, rbox(.006, .065, .01, .002), [.219, -.01, zB + .07 + i * .045]); for (const e of lado) for (const f of lado) E.paraf(B, [.218, -.01 + e * .032, zB + .16 + f * .115], [1, 0, 0], { r: rb * .8 }); }

  E.hits = () => { for (const [id, g] of F.toque) E.hit(id, 0, 0, g); for (let i = 1; i <= n; i++) E.hit('bico' + i, .02, .05); E.hit('bomba_alim', .014, .06); E.hit('filtro_oleo', .01, .06); };
  return E.fim({ mark: { polia: mk.g, fixa: fixa.g } });
}

// pistão de diesel: câmara em ômega na cabeça, anéis e biela em I
function pistao(E, i, { z, pino: [x, y], R, LB, HC, k, rc, rb }) {
  const m = E.m, s = E.peca('pistao' + (i + 1), [0, .48, 0]), py = y + Math.sqrt(LB * LB - x * x), top = py + HC, q = R - .0014, b = R * .54, d = R * .34, a = .0042 * k + .0006, H = HC + .042 * k;
  const pf = [[0, -d * .5], [b * .3, -d * .62], [b * .62, -d], [b * .95, -d * .93], [b * 1.06, -d * .55], [b * .98, -.0015], [b * 1.03, 0], [q - .001, 0], [q, -.001]]; let yy = -.012 * k; for (let j = 0; j < 4; j++) {  yy -= a + .0065 * k; } pf.push([q, -H], [q - .005, -H], [q - .005, -HC * .75], [0, -HC * .75]);
  s.add(m.aluEsc, lathe(pf, 28), [0, top, z]); s.add(m.escuro, lathe([[0, -d * .5 + .0006], [b * .3, -d * .62 + .0006], [b * .6, -d + .0008], [b * .92, -d * .93 + .0008]], 17), [0, top, z]); yy = -.012 * k; for (let j = 0; j < 4; j++) { const an = (r, h) => lathe([[q + r, yy - a / 2 - h], [q + r, yy - a / 2 + h]], 28); s.add(m.escuro, an(.0003, a * .85), [0, top, z]); s.add(j < 3 ? m.aco : m.acoEsc, an(.0007, a * .42), [0, top, z]); yy -= a + .0065 * k; }
  for (const e of [-1, 1]) {  s.add(m.aco, cyl(.0185 * k, .0185 * k, .004, 20), [0, py, z + e * (q - .002)], ZD); }
  const dx = x, dy = y - py, l = Math.hypot(dx, dy), an = [0, 0, Math.atan2(dy, dx) + PI / 2], s0 = .022 * k, s1 = l - rc - .006 * k, sm = (s0 + s1) / 2 / l, M = [x * sm, py + dy * sm, z], w = .032 * k; s.add(m.acoEsc, rbox(.03 * k, s1 - s0, .012 * k, .003), M, an); for (const e of [-1, 1]) s.add(m.aco, rbox(.008 * k, s1 - s0, .022 * k, .003), [M[0] + e * .014 * k * Math.cos(an[2]), M[1] + e * .014 * k * Math.sin(an[2]), z], an);
  s.add(m.aco, cyl(.03 * k, .03 * k, w, 24), [0, py, z], ZD); const an2 = new THREE.Shape(arco(rc + .015 * k, 0, TAU, 18).map(p => new THREE.Vector2(...p))); an2.holes.push(new THREE.Path(arco(rc + .0008, 0, -TAU, 16).map(p => new THREE.Vector2(...p)))); s.add(m.aco, ext(an2, w * .95), [x, y, z]);
  const u = [-dy / l, dx / l], v = [dx / l, dy / l]; for (const e of [-1, 1]) { const p = [x + u[0] * e * (rc + .014 * k), y + u[1] * e * (rc + .014 * k)]; s.add(m.aco, box(.021 * k, .06 * k, w * .88), [...p, z], an); s.paraf([p[0] + v[0] * .03 * k, p[1] + v[1] * .03 * k, z], [v[0], v[1], 0], { r: rb * .85, mat: m.acoEsc }); }
}

function volEmb(E, { zv, R, k, rb }) {
  const m = E.m, s = E.peca('volante', [0, 0, -.32]), t = .04 * k, atras = { d: [0, 0, -1] }, face = zv - t / 2;
  s.add(m.ferro, cyl(R, R, t, 54), [0, 0, zv], ZD); s.add(m.acoEsc, cyl(R + .003, R + .003, .016 * k, 60), [0, 0, zv + .01 * k], ZD); for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; s.add(m.acoEsc, box(.007, R * .055, .016 * k), [Math.cos(a) * (R + .006), Math.sin(a) * (R + .006), zv + .01 * k], [0, 0, a]); }
  s.add(m.usin, lathe([[R * .4, 0], [R * .4, .001], [R * .84, .001], [R * .84, 0]].reverse(), 44), [0, 0, face], atras); s.add(m.aco, cyl(.055 * k, .055 * k, .006, 30), [0, 0, face - .002], ZD); s.add(m.escuro, cyl(.016 * k, .016 * k, .001, 18), [0, 0, face - .0055], ZD); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; s.paraf([Math.cos(a) * .04 * k, Math.sin(a) * .04 * k, face - .005], [0, 0, -1], { r: rb }); }
  const e = E.peca('embreagem', [0, 0, -.5]), zp = face - .012 * k; e.add(m.papel, lathe([[R * .48, -.005], [R * .8, -.005], [R * .8, .005], [R * .48, .005], [R * .48, -.005]], 42), [0, 0, face - .0075], ZD); e.add(m.acoEsc, cyl(R * .5, R * .5, .003, 32), [0, 0, face - .0075], ZD);
  const c = [[R * .34, .045 * k], [R * .4, .052 * k], [R * .72, .052 * k], [R * .8, .042 * k], [R * .82, .008 * k], [R * .95, .006 * k], [R * .95, 0]]; e.add(m.chapa, lathe(c.reverse(), 44), [0, 0, zp], atras); e.add(m.acoEsc, cyl(R * .8, R * .8, .012 * k, 40), [0, 0, zp - .009 * k], ZD);
  for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; e.add(m.aco, box(R * .27, .006 * k, .003), [Math.cos(a) * R * .27, Math.sin(a) * R * .27, zp - .043 * k], [0, 0, a]); } e.add(m.usin, tor(R * .15, .005 * k, 5, 26), [0, 0, zp - .044 * k]);
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + .2; e.paraf([Math.cos(a) * R * .885, Math.sin(a) * R * .885, zp - .006 * k], [0, 0, -1], { r: rb * .85 }); }
}

// bomba injetora em linha, alimentadora, filtro de copo, canos e bicos
function injecao(E, { P, n, k, kb, Z, YD, YH, zF, zB, z1, rb, tipo, adm }) {
  const m = E.m, B = E.base, b = kb, xB = .247 * k, yB = .14 * k, ez = .036 * b, len = n * ez + .03 * b, z0 = zF - .05 * k, zc = z0 - len / 2, zp = i => zc + ((n - 1) / 2 - i) * ez, toque = [];
  // berço
  B.add(m.pint, rbox(.15 * k, .022 * k, len * .8, .006), [xB - .045 * k, yB - .083 * b, zc]); for (const e of [-1, 1]) B.add(m.pint, ext(polyR([[.11 * k, yB - .09 * b], [xB + .02 * k, yB - .09 * b], [.14 * k, -.03 * k], [.12 * k, -.03 * k]], .008), .014 * k, .002), [0, 0, zc + e * len * .28]);
  const s = E.peca('bomba_inj', [.3, .06, 0]), al = m.alu;
  s.add(al, rbox(.076 * b, .1 * b, len, .01), [xB, yB - .02 * b, zc]); s.add(al, rbox(.056 * b, .045 * b, len, .008), [xB, yB + .045 * b, zc]); s.add(al, rbox(.092 * b, .012 * b, len, .004), [xB, yB - .066 * b, zc]);
  s.add(m.aluEsc, ext(ret(len * .82, .055 * b, .008), .005, .0015), [xB + .0395 * b, yB - .002, zc], RY); for (const e of [-1, 1]) E.paraf(s, [xB + .042 * b, yB - .002, zc + e * len * .36], [1, 0, 0], { r: rb * .65, lista: false }); s.add(m.latao, ext(ret(.05 * b, .025 * b, .002), .001), [xB + .0425 * b, yB + .002, zc], RY); // plaqueta
  for (const e of [-1, 1]) for (const f of [-1, 1]) s.paraf([xB + e * .041 * b, yB - .06 * b, zc + f * len * .32], [0, 1, 0], { r: rb * .85 });
  for (let i = 0; i < n; i++) { const z = zp(i); s.add(m.aco, cyl(.0155 * b, .0155 * b, .012 * b, 6), [xB, yB + .073 * b, z]); s.add(m.aco, cyl(.011 * b, .012 * b, .024 * b, 16), [xB, yB + .088 * b, z]); s.add(m.usin, cyl(.0085 * b, .0085 * b, .008 * b, 12), [xB, yB + .102 * b, z]); }
  // regulador centrífugo atrás, com alavancas de aceleração e corte
  const zr = z0 - len; s.add(m.aluEsc, lathe([[0, .105], [.03, .105], [.05, .085], [.058, .05], [.062, .02], [.062, 0]].map(q => q.map(x => x * b)), 32), [xB, yB - .012 * b, zr], { d: [0, 0, -1] }); s.add(m.aluEsc, rbox(.07 * b, .05 * b, .07 * b, .012), [xB, yB + .045 * b, zr - .035 * b]); s.add(m.aluEsc, cyl(.018 * b, .018 * b, .02 * b, 18), [xB, yB + .072 * b, zr - .035 * b]);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; E.paraf(s, [xB + Math.cos(a) * .052 * b, yB - .012 * b + Math.sin(a) * .052 * b, zr - .02 * b], [0, 0, -1], { r: rb * .6, lista: false }); }
  s.add(m.aco, cyl(.007 * b, .007 * b, .03 * b, 12), [xB + .046 * b, yB + .048 * b, zr - .04 * b], XD); s.add(m.zinco, rbox(.005, .075 * b, .015 * b, .002), [xB + .058 * b, yB + .078 * b, zr - .046 * b], [.2, 0, 0]); s.add(m.aco, sph(.0075 * b, 10, 6), [xB + .064 * b, yB + .108 * b, zr - .053 * b]); s.add(m.zinco, rbox(.005, .05 * b, .013 * b, .002), [xB - .044 * b, yB + .06 * b, zr - .03 * b], [-.4, 0, 0]);
  // acoplamento / avanço na frente
  s.add(m.ferro, cyl(.05 * b, .05 * b, .03 * k, 30), [xB, yB - .012 * b, z0 + .017 * k], ZD); s.add(m.aco, cyl(.03 * b, .03 * b, .05 * k, 24), [xB, yB - .012 * b, z0 + .024 * k], ZD); 
  // alimentadora com alavanca de sangria, do lado de fora
  const a = E.peca('bomba_alim', [.2, -.05, 0]), xa = xB + .066 * b, ya = yB - .03 * b, za = zc - len * .08; a.add(m.aluEsc, rbox(.05 * b, .04 * b, .056 * b, .008), [xa, ya, za]); a.add(m.aluEsc, cyl(.021 * b, .021 * b, .03 * b, 20), [xa - .008 * b, ya, za], XD); a.add(m.aluEsc, cyl(.0175 * b, .02 * b, .034 * b, 20), [xa + .006 * b, ya + .03 * b, za + .014 * b]); a.add(m.zinco, cyl(.014 * b, .014 * b, .01 * b, 6), [xa + .006 * b, ya + .05 * b, za + .014 * b]);
  a.add(m.aco, cyl(.006 * b, .006 * b, .064 * b, 10), [xa + .02 * b, ya + .004 * b, za], ZD); a.add(m.acoEsc, tubo([[xa + .02 * b, ya + .004 * b, za - .03 * b], [xa + .04 * b, ya + .012 * b, za - .034 * b], [xa + .058 * b, ya + .035 * b, za - .034 * b], [xa + .064 * b, ya + .062 * b, za - .034 * b]], .0045 * b, 14, 7)); a.add(m.preto, sph(.0095 * b, 12, 8), [xa + .065 * b, ya + .068 * b, za - .034 * b]);
  a.add(m.zinco, lathe([[0, -.034], [.012, -.034], [.0165, -.028], [.0165, -.004], [.018, 0], [0, 0]].map(q => q.map(x => x * b)), 20), [xa + .004 * b, ya - .02 * b, za + .012 * b]); for (const e of [-1, 1]) a.paraf([xa - .017 * b, ya + .012 * b * e, za + e * .036 * b], [1, 0, 0], { r: rb * .7 }); a.add(m.aluEsc, rbox(.008 * b, .044 * b, .09 * b, .003), [xa - .022 * b, ya, za]);
  // filtro de copo
  const f = E.peca('filtro_comb', [.22, .02, -.04]), dois = k === 1, xf = .225 * k, yf = (n === 6 ? .22 : .238) * k, zf = zB + (n === 3 ? .07 : dois ? .165 : .13) * k, cz = dois ? [-.055, .055] : [0]; B.add(m.pint, rbox(.09 * k, .05 * k, .05 * k, .008), [.155 * k, yf + .012 * k, zf]);
  f.add(m.aluEsc, rbox(.09 * k, .034 * k, dois ? .2 : .092 * k, .01), [xf, yf, zf]); for (const e of [-1, 1]) f.paraf([xf - .028 * k, yf + .017 * k, zf + e * .018 * k], [0, 1, 0], { r: rb * .9 });
  const vidro = E.m.vidro ||= new THREE.MeshStandardMaterial({ color: 0xd9a24a, metalness: .05, roughness: .08, transparent: true, opacity: .55 });
  cz.forEach((d, i) => { const z = zf + d, y = yf - .017 * k, r = .04 * k; f.add(m.borr, cyl(r * 1.02, r * 1.02, .005, 26), [xf, y - .002, z]); f.add(i || !dois ? E.m.lataF ||= Object.assign(m.pint.clone(), {}) : m.pint, lathe([[0, -.085], [r / k * .7, -.085], [r / k, -.076], [r / k, -.006], [r / k + .002, 0], [0, 0]].map(q => q.map(x => x * k)), 28), [xf, y - .004, z]);
    f.add(vidro, lathe([[0, -.05], [.022, -.05], [.031, -.043], [.034, -.03], [.034, 0], [0, 0]].map(q => q.map(x => x * k)), 26), [xf, y - .09 * k, z]); f.add(m.aco, cyl(.0355 * k, .0355 * k, .006 * k, 26), [xf, y - .092 * k, z]); f.add(m.zinco, cyl(.009 * k, .009 * k, .014 * k, 6), [xf, y - .146 * k, z]); f.add(m.zinco, cyl(.012 * k, .012 * k, .014 * k, 6), [xf, yf + .023 * k, z]); f.fix([xf, yf + .03 * k, z], [0, 1, 0], 'parafuso'); });
  const zfr = zf + (dois ? .1 : .046 * k), banjo = (p, o, d) => { p.add(m.zinco, cyl(.011 * b, .011 * b, .012 * b, 14), o, { d }); p.add(m.latao, cyl(.008 * b, .008 * b, .02 * b, 6), o, { d }); };
  { const p = [xB + .02 * b, yB + .058 * b, zr + .018 * b]; banjo(f, [xB + .032 * b, yB + .05 * b, zr + .018 * b], [1, 0, 0]); f.add(m.cabo, tubo([[xf + .02 * k, yf + .004, zfr - .006], [xf + .024 * k, yf + .004, zfr + .02], [xB + .06 * b, yB + .07 * b, zr - .1 * b], [xB + .085 * b, yB + .056 * b, zr - .03 * b], [xB + .058 * b, yB + .05 * b, zr + .012 * b], [xB + .036 * b, yB + .05 * b, zr + .018 * b]], .0065 * b, 34, 8)); void p; }
  { const q = [xa + .022 * b, ya - .012 * b, za - .02 * b]; banjo(a, q, [1, 0, 0]); a.add(m.cabo, tubo([q, [q[0] + .01, q[1] - .014 * b, za - .06 * b], [xB + .085 * b, yB - .07 * b, zr - .02 * b], [xB + .08 * b, yB - .05 * b, zr - .13 * b], [xf + .05 * k, yf - .03 * k, zfr + .025], [xf + .036 * k, yf - .004 * k, zfr + .004]], .0065 * b, 36, 8)); }
  // bicos e canos
  const dir = [.3, 1, 0], ln = Math.hypot(...dir), D = dir.map(x => x / ln), Q = quatDir(dir), pB = i => [.083 * k, YH + .002, Z(i)], at = (i, h) => pB(i).map((x, j) => x + D[j] * h * k), y0 = yB + .1 * b, off = [.004, -.006, .008, -.009, .006, -.004];
  for (let i = 0; i < n; i++) { const z = Z(i), s = E.peca('bico' + (i + 1), [.05, .2, 0]);
    s.add(m.aco, cyl(.0085 * k, .0045 * k, .05 * k, 14), at(i, -.028), Q); s.add(m.acoEsc, cyl(.0135 * k, .0135 * k, .04 * k, 18), at(i, .014), Q); s.add(m.aco, cyl(.0155 * k, .0155 * k, .016 * k, 6), at(i, .038), Q); s.add(m.aco, cyl(.0095 * k, .0115 * k, .02 * k, 16), at(i, .055), Q); s.add(m.zinco, box(.017 * k, .008 * k, .07 * k), at(i, .02), Q); // garra
    for (const e of [-1, 1]) { const p = at(i, .025); p[2] += e * .027 * k; E.paraf(s, p, D, { r: rb * .72, lista: false }); s.fix(p, D, 'parafuso'); }
    // retorno: cada bico leva o seu trecho até o próximo
    const r = at(i, .045); r[0] -= .012 * k; s.add(m.latao, cyl(.007 * k, .007 * k, .012 * k, 10), r, XD); if (i < n - 1) { const g = at(i + 1, .045); g[0] -= .012 * k; s.add(m.cobre, tubo([r, [r[0] - .006 * k, r[1] + .012 * k, z - .02 * k], [r[0] - .006 * k, r[1] + .012 * k, Z(i + 1) + .02 * k], g], .0026, 18, 6)); }
    E.cil[i] = new THREE.Vector3(...pB(i));
    // cano: sobe da bomba, corre em altura própria e desce no bico
    const c = E.peca('cano' + (i + 1), [.16, .16, 0]), p0 = [xB, y0, zp(i)], yr = y0 + (.035 + (n - 1 - i) * .0145) * (k < 1 ? .8 : 1), dz = z - zp(i), o = off[i] * k, fim = at(i, .068), topo = at(i, .1), xr = xB + (.006 + .003 * (i % 3)) * k;
    const zi = zp(i), g = Math.sign(dz) || 1, pts = [p0, [xB, y0 + .02 * b, zi], [xB + .001, yr - .012 * k, zi + dz * .02]]; if (Math.abs(dz) > .06 * k) pts.push([xr, yr, zi + g * .022 * k], [xr + .003 * k, yr + .004, z - g * .03 * k]); else pts.push([xr, yr, zi + dz * .4]);
    if (adm > 0) pts.push([.243 * k + o * .5, YD - .02 * k, z + o * .4], [.241 * k + o, YD + .12 * k, z + o], [.19 * k, YD + .222 * k + o * .6, z + o * .5]); else pts.push([.225 * k + o * .5, yr + .06 * k, z + o * .5], [.185 * k + o, YD + .1 * k, z + o], [.158 * k, YD + .2 * k + o * .6, z + o * .4]);
    pts.push([topo[0] + .014 * k, topo[1] + .008 * k, z], topo, fim); c.add(m.aco, tubo(pts, .0034, 84, 6));
    c.add(m.zinco, cyl(.0105 * b, .0105 * b, .015 * b, 6), [xB, y0 + .009 * b, zp(i)]); c.add(m.zinco, cyl(.0062 * b, .0095 * b, .008 * b, 12), [xB, y0 + .02 * b, zp(i)]); c.add(m.zinco, cyl(.0105 * k, .0105 * k, .016 * k, 6), at(i, .073), Q); c.add(m.zinco, cyl(.006 * k, .0095 * k, .008 * k, 12), at(i, .084), Q);
    c.fix(at(i, .08), D, 'porca'); c.fix([xB, y0 + .015 * b, zp(i)], [0, 1, 0], 'porca'); toque.push(['cano' + (i + 1), tubo(pts, .012, 40, 6)]); }
  return { toque };
}

// coletor de admissão, turbina, intercooler e filtro de ar
function admissao(E, { tipo, P, k, n, Z, YD, YH, hw, ya, pa, zF, zB, zP, z1, L, rb, lata, turbo, inter, fnm, om, trator, xL, yL, zt, esp }) {
  const m = E.m, B = E.base, lado = [-1, 1], cinta = (s, r, p, d) => { s.add(m.aco, cyl(r + .003, r + .003, .012, 26), p, { d }); s.add(m.zinco, rbox(.014, .014, .018, .003), [p[0], p[1] + r + .007, p[2]]); };
  const c = E.peca('coletor', turbo ? [.34, .14, 0] : [-.34, .2, 0]), mc = turbo || fnm ? m.alu : m.pint, S = P.adm, za = pa(0) + .05 * k, zb = pa(n - 1) - .05 * k;
  for (let i = 0; i < n; i++) { const z = pa(i), x = S * (hw + .008 * k); c.add(mc, ext(ret(.088 * k, .046 * k, .012), .01 * k, .002), [x + S * .005 * k, ya, z], RY); for (const e of lado) c.paraf([x + S * .0105 * k, ya + (S > 0 ? .0 : .006 * k), z + e * .034 * k], [S, 0, 0], { r: rb * .85, lista: n === 6 ? e > 0 : true }); }
  if (S > 0) { const x = .168 * k, y = YD + .062 * k; c.add(mc, ext(ret(.062 * k, .082 * k, .022), za - zb, .012, 4, 3), [x, y, (za + zb) / 2]); for (let i = 0; i < n; i++) c.add(mc, rbox(.04 * k, .05 * k, .062 * k, .012), [.146 * k, ya, pa(i)]); for (let i = 0; i < n - 1; i++) c.add(mc, rbox(.066 * k, .086 * k, .007, .002), [x, y, Z(i) - esp / 2]); c.add(m.latao, cyl(.008, .008, .016, 6), [x + .034 * k, y, Z(2)], XD);
    c.add(mc, tubo([[x, y, za - .02], [x, y, za + .02], [x + .002, y + .002, zF - .012]], .036, 10, 18)); }
  else { const x = -.198 * k, y = YD + .142 * k, r = .032 * k; c.add(mc, tubo([[x, y, za], [x, y, 0], [x, y, zb]], r, 30, 18)); for (const z of [za, zb]) c.add(mc, sph(r, 18, 10), [x, y, z]); for (let i = 0; i < n; i++) { const z = pa(i); c.add(mc, tubo([[-hw - .012 * k, ya, z], [-hw - .035 * k, ya + .008 * k, z], [x + .012 * k, y - .012 * k, z]], .0265 * k, 10, 14)); } }

  if (turbo) {
    const X = -.256, Y = YD + .212, zc = zt + .078, ztu = zt - .06, s = E.peca('turbo', [-.4, .14, 0]);
    // carcaça quente
    const vol = (mat, z, R0, r0, r1) => { for (let i = 0; i < 22; i++) { const a = i / 22 * TAU, q = r0 + (r1 - r0) * i / 21; s.add(mat, new THREE.CylinderGeometry(q, q, R0 * TAU / 22 * 1.36, 10, 1, true), [X + Math.cos(a) * R0, Y + Math.sin(a) * R0, z], [0, 0, a]); } };
    vol(m.escape, ztu, .052, .020, .032); s.add(m.escape, cyl(.054, .054, .05, 30), [X, Y, ztu], ZD); s.add(m.escape, tubo([[X + .048, Y - .02, ztu], [X + .046, Y - .07, ztu], [xL - .014, yL + .085, ztu]], .031, 12, 14)); s.add(m.escape, ext(ret(.1, .085, .01), .013, .002), [xL - .014, yL + .0715, ztu], RX); for (const e of lado) for (const f of lado) s.paraf([xL - .014 + e * .04, yL + .078, ztu + f * .033], [0, 1, 0], { r: .0085, mat: m.latao });
    s.add(m.escape, lathe([[0, .04], [.036, .04], [.042, 0], [0, 0]], 28), [X, Y, ztu - .024], { d: [0, 0, -1] });
    // miolo
    s.add(m.ferro, cyl(.034, .034, .07, 26), [X, Y, (zc + ztu) / 2], ZD); s.add(m.ferro, cyl(.056, .056, .008, 30), [X, Y, ztu + .032], ZD); s.add(m.ferro, rbox(.05, .1, .034, .008), [X, Y, (zc + ztu) / 2 + .003]);
    // carcaça fria
    vol(m.alu, zc, .058, .017, .030); s.add(m.alu, cyl(.06, .06, .03, 32), [X, Y, zc], ZD); s.add(m.alu, lathe([[.026, .05], [.041, .05], [.041, .03], [.052, .012], [.052, 0], [.026, 0], [.026, .05]].reverse(), 32), [X, Y, zc + .008], ZD); s.add(m.escuro, cyl(.034, .034, .002, 22), [X, Y, zc + .04], ZD);
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; s.add(m.alu, box(.024, .0022, .012), [X + Math.cos(a) * .018, Y + Math.sin(a) * .018, zc + .047], [.5, 0, a]); } s.add(m.aco, cyl(.007, .008, .02, 10), [X, Y, zc + .05], ZD);
    // óleo: entrada por cima, retorno ao bloco
    s.add(m.aco, tubo([[X, Y + .05, zt + .012], [X, Y + .085, zt + .012], [X + .05, Y + .09, zt + .01], [-.156, YD + .15, zt + .005], [-.152, YD + .0, zt + .002], [-.124, YD - .05, zt]], .005, 30, 7)); s.add(m.zinco, cyl(.011, .011, .014, 6), [X, Y + .057, zt + .012]); s.add(m.acoEsc, tubo([[X, Y - .05, zt + .012], [X - .015, Y - .12, zt + .012], [X - .02, Y - .24, zt + .02], [-.2, .12, zt + .03], [-.15, .06, zt + .03]], .011, 34, 9));
    // saída do escape
    s.add(m.aco, cyl(.045, .045, .014, 28), [X, Y, ztu - .066], ZD); s.add(m.ferro, tubo([[X, Y, ztu - .06], [X, Y, ztu - .1], [X - .02, Y - .06, ztu - .18], [X - .035, Y - .2, ztu - .22], [X - .035, .1, ztu - .23], [X - .035, -.08, ztu - .24], [X - .03, -.15, ztu - .3], [X - .03, -.155, zB - .02]], .041, 44, 18)); s.add(m.escuro, cyl(.038, .038, .002, 20), [X - .03, -.155, zB - .0205], ZD);
    // filtro: tambor deitado à frente da turbina
    const f = E.peca('filtro', [-.3, .16, .12]), fx = inter ? -.372 : -.365, fy = YD + .185, fr = inter ? .118 : .112, f0 = zc + .15, f1 = f0 + .285; f.add(lata, lathe([[0, -.004], [.05, -.004], [fr - .012, 0], [fr, .014], [fr, f1 - f0 - .03], [fr + .004, f1 - f0 - .028], [fr + .004, f1 - f0 - .012], [fr - .014, f1 - f0], [.03, f1 - f0 + .004], [0, f1 - f0 + .004]].reverse(), 40), [fx, fy, f0], ZD);
    for (const z of [f0 + .06, f0 + .17]) { f.add(m.aco, cyl(fr + .0025, fr + .0025, .022, 40, true), [fx, fy, z], ZD); f.add(m.zinco, rbox(.05, .018, .02, .003), [fx, fy - fr - .006, z]); } if (inter) for (let i = 0; i < 5; i++) f.add(lata, tor(fr, .003, 3, 32), [fx, fy, f0 + .085 + i * .015]);
    f.add(m.aco, cyl(.006, .006, .02, 8), [fx, fy, f1 + .01], ZD); f.add(m.zinco, rbox(.052, .012, .008, .003), [fx, fy, f1 + .018]); f.fix([fx, fy, f1 + .022], [0, 0, 1], 'borboleta');
    f.add(m.borr, tubo([[X, Y, zc + .044], [X, Y, zc + .075], [X - .05, Y - .012, zc + .11], [fx + .01, fy, f0 - .02], [fx, fy, f0 + .004]], .0455, 22, 18)); f.add(m.aco, cyl(.049, .049, .012, 26), [X, Y, zc + .054], ZD); f.add(m.aco, cyl(.049, .049, .012, 26), [fx + .003, fy, f0 - .012], { d: [-.1, 0, 1] }); f.fix([X, Y + .05, zc + .054], [0, 1, 0], 'abraçadeira');
    f.add(lata, tubo([[fx - .03, fy + fr * .8, f1 - .07], [fx - .03, fy + fr + .03, f1 - .07], [fx - .03, fy + fr + .06, f1 - .07]], .042, 8, 18)); f.add(m.escuro, cyl(.038, .038, .002, 20), [fx - .03, fy + fr + .0605, f1 - .07]);
    B.add(m.acoEsc, rbox(.02, .012, .03, .002), [-.135, YD - .03, f0 + .1]);
    if (!inter) { // cano de pressurização cruza pela frente até o coletor
      const yy = Y + .07; const p = [[X + .012, yy - .002, zc], [X + .06, yy + .002, zc + .004], [-.162, yy + .004, zc + .05], [-.152, yy + .004, zc + .14], [-.152, yy, zF - .06], [-.1, yy - .006, zF + .035], [0, yy - .012, zF + .042], [.11, yy - .02, zF + .038], [.176, YD + .2, zF + .034], [.182, YD + .115, zF + .032], [.172, YD + .066, zF + .005], [.169, YD + .063, zF - .02]]; c.add(m.aco, tubo(p, .0335, 90, 18)); c.add(m.borr, cyl(.0385, .0385, .05, 24), [X + .042, yy, zc + .001], XD); for (const e of lado) c.add(m.aco, cyl(.040, .040, .009, 24), [X + .042 + e * .016, yy, zc + .001], XD); c.add(m.borr, cyl(.039, .039, .05, 24), [.183, YD + .15, zF + .034]); for (const e of lado) c.add(m.aco, cyl(.041, .041, .009, 24), [.183, YD + .15 + e * .016, zF + .034]); }
    else E.saidaTurbo = [X - .066, Y - .01, zc];
    return;
  }
  /* aspirados */
  const x = -.198 * k, y = YD + .142 * k, f = E.peca('filtro', fnm ? [-.36, .22, 0] : [-.2, .32, 0]);
  if (fnm) { // banho de óleo: pote vertical grande atrás, preso por cintas
    const X = -.355, z = zb + .03, R = .128, b = YD - .13; f.add(lata, lathe([[0, 0], [R * .8, 0], [R * .93, .012], [R * .93, .1], [R * 1.02, .104], [R * 1.02, .116], [R, .12], [R, .33], [R * .9, .35], [.06, .362], [0, .362]].reverse(), 44), [X, b, z]); for (const h of [.17, .27]) f.add(m.aco, cyl(R + .0025, R + .0025, .02, 42, true), [X, b + h, z]);
    f.add(lata, cyl(.052, .052, .05, 28), [X, b + .38, z]); f.add(lata, lathe([[0, .058], [.05, .055], [.088, .03], [.094, .008], [.09, 0], [0, 0]], 34), [X, b + .4, z]); f.add(m.zinco, rbox(.055, .012, .009, .003), [X, b + .466, z]); f.add(m.zinco, cyl(.009, .009, .014, 8), [X, b + .46, z]); f.fix([X, b + .468, z], [0, 1, 0], 'borboleta');
    for (let i = 0; i < 3; i++) { const a = PI * .75 + i * TAU / 3; f.add(m.aco, rbox(.006, .055, .018, .002), [X + Math.cos(a) * R * 1.04, b + .11, z + Math.sin(a) * R * 1.04], [0, -a, 0]); f.fix([X + Math.cos(a) * R * 1.04, b + .11, z + Math.sin(a) * R * 1.04], [Math.cos(a), 0, Math.sin(a)], 'grampo'); }
    f.add(m.borr, tubo([[X + R * .7, b + .3, z], [X + R + .012, b + .302, z], [x - .02, y + .012, z], [x, y, z]].map((q, i) => i === 3 ? [x - .024, y + .004, z] : q), .042, 12, 18)); cinta(f, .042, [X + R + .02, b + .301, z], [1, 0, 0]); B.add(m.ferro, rbox(.05, .02, .16, .005), [-.15, YD - .12, z]); B.add(m.ferro, rbox(.1, .012, .05, .003), [-.2, YD - .12, z]); }
  else if (om) { // tambor redondo deitado em cima do coletor
    const X = x - .03, z = Z(2) - esp / 2, R = .15, b = y + .088; c.add(m.pint, tubo([[x, y, z], [x - .002, y + .03, z], [X, b - .022, z]], .034, 10, 16)); c.add(m.pint, cyl(.045, .045, .012, 26), [X, b - .018, z]);
    f.add(lata, lathe([[0, 0], [.05, 0], [R * .9, .004], [R, .016], [R, .05], [R + .005, .052], [R + .005, .062], [R, .064], [R, .098], [R * .93, .112], [R * .5, .12], [.03, .116], [0, .116]].reverse(), 48), [X, b, z]); f.add(m.borr, cyl(.047, .047, .016, 26), [X, b - .005, z]); f.add(m.zinco, cyl(.007, .007, .02, 8), [X, b + .126, z]); f.add(m.zinco, rbox(.05, .012, .008, .003), [X, b + .13, z]); f.fix([X, b + .134, z], [0, 1, 0], 'borboleta'); f.add(m.branco, ext(ret(.06, .03, .004), .0008), [X - .06, b + .1195, z + .05], [-PI / 2 , 0, .7]);
    f.add(lata, tubo([[X - R * .75, b + .055, z + .05], [X - R - .03, b + .055, z + .075], [X - R - .075, b + .055, z + .1]], .036, 8, 18)); f.add(m.escuro, cyl(.032, .032, .002, 20), [X - R - .0752, b + .055, z + .1], { d: [-.045, 0, .025] }); for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + .5; f.add(m.aco, rbox(.006, .04, .016, .002), [X + Math.cos(a) * (R + .005), b + .057, z + Math.sin(a) * (R + .005)], [0, -a, 0]); f.fix([X + Math.cos(a) * (R + .005), b + .057, z + Math.sin(a) * (R + .005)], [Math.cos(a), 0, Math.sin(a)], 'grampo'); } }
  else if (!trator) { // picape/caminhão leve: elemento seco em tambor horizontal ao longo do motor
    const X = -.295, Y = y + .115, R = .088, a = zb + .1, l = .29; f.add(lata, lathe([[0, 0], [R - .01, 0], [R, .01], [R, l - .035], [R + .005, l - .033], [R + .005, l - .018], [R - .012, l], [0, l]].reverse(), 40), [X, Y, a], ZD); for (const z of [.07, .19]) { f.add(m.aco, cyl(R + .0025, R + .0025, .018, 40, true), [X, Y, a + z], ZD); f.add(m.aco, tubo([[X + .05, Y - R * .84, a + z], [X + .07, Y - R - .02, a + z], [x - .01, y + .028, a + z]], .011, 8, 9)); f.fix([X, Y + R, a + z], [0, 1, 0], 'cinta'); }
    f.add(m.zinco, rbox(.05, .012, .008, .003), [X, Y, a + l + .012]); f.add(m.aco, cyl(.006, .006, .02, 8), [X, Y, a + l + .006], ZD); f.fix([X, Y, a + l + .016], [0, 0, 1], 'borboleta'); f.add(m.borr, tubo([[X, Y, a + .004], [X, Y, a - .03], [X + .03, Y - .025, a - .066], [x - .006, y + .06, zb - .012], [x, y + .03, zb + .012]], .031, 20, 16)); cinta(f, .031, [X, Y, a - .014], [0, 0, 1]); f.add(m.aco, cyl(.034, .034, .01, 24), [x - .003, y + .043, zb + .003], { d: [0, 1, -.5] }); f.add(lata, cyl(.034, .034, .05, 22), [X - .02, Y + R + .012, a + l - .07]); f.add(m.escuro, cyl(.03, .03, .002, 20), [X - .02, Y + R + .0375, a + l - .07]); }
  else { // trator: banho de óleo estreito com pré-purificador
    const X = -.285, z = zb + .02, R = .076, b = YD - .02; f.add(lata, lathe([[0, 0], [R * .85, 0], [R * .97, .01], [R * .97, .075], [R * 1.05, .078], [R * 1.05, .09], [R, .094], [R, .235], [R * .85, .25], [.032, .256], [0, .256]].reverse(), 40), [X, b, z]); f.add(m.aco, cyl(R + .002, R + .002, .018, 40, true), [X, b + .15, z]); f.add(lata, cyl(.03, .03, .2, 24), [X, b + .35, z]); f.add(m.aco, cyl(.033, .033, .012, 24), [X, b + .435, z]); f.add(lata, lathe([[0, 0], [.034, 0], [.06, .014], [.063, .02], [.063, .024], [0, .024]].reverse(), 32), [X, b + .45, z]); f.add(E.m.vidro, cyl(.058, .06, .05, 30), [X, b + .499, z]); f.add(lata, lathe([[0, .02], [.03, .018], [.062, .004], [.062, 0], [0, 0]], 32), [X, b + .524, z]); f.add(m.zinco, cyl(.009, .009, .012, 6), [X, b + .548, z]); f.fix([X, b + .552, z], [0, 1, 0], 'porca');
    for (let i = 0; i < 2; i++) { const a = PI * .7 + i * 2; f.add(m.aco, rbox(.006, .05, .016, .002), [X + Math.cos(a) * R * 1.07, b + .084, z + Math.sin(a) * R * 1.07], [0, -a, 0]); f.fix([X + Math.cos(a) * R * 1.07, b + .084, z + Math.sin(a) * R * 1.07], [Math.cos(a), 0, Math.sin(a)], 'grampo'); }
    f.add(m.borr, tubo([[X + R * .7, b + .19, z], [X + R + .01, b + .186, z], [x - .035, y + .006, z], [x - .018, y, z]], .028, 10, 16)); f.add(m.aco, cyl(.031, .031, .01, 22), [X + R + .008, b + .186, z], XD); B.add(m.ferro, rbox(.07, .014, .05, .003), [-.135, YD - .035, z]); }
}

// radiador, colmeia, mangueiras e (no 113) o intercooler com a tubulação
function radiador(E, { tipo, k, YD, WY, z1, zV, zP, zR, zT, zF, rb, inter, fnm, om, trator }) {
  const m = E.m, r = E.peca('radiador', [0, .1, .5]), lado = [-1, 1], W = (trator ? .56 : .74) * k, y0 = -.13 * k, y1 = YD + (trator ? .1 : .17) * k, H = y1 - y0, yc = (y0 + y1) / 2, e = (inter ? .055 : .07) * k + .008;
  const tq = inter ? m.alu : fnm ? m.latao : m.preto; r.add(m.core, box(W, H, e * .75), [0, yc, zR]); if (inter) for (let i = -4; i <= 4; i++) r.add(m.acoEsc, box(W, .0016, e * .78), [0, yc + i * H / 10, zR]);
  for (const [y, h] of [[y1 + .04 * k, .085 * k], [y0 - .03 * k, .065 * k]]) { r.add(tq, rbox(W + .02, h, e * 1.15, .018), [0, y, zR]); r.add(inter ? m.alu : m.preto, rbox(W + .04, .012 * k, e * 1.35, .003), [0, y > yc ? y1 : y0, zR]); }
  for (const s of lado) { r.add(m.preto, rbox(.03 * k, H + .16 * k, e * 1.25, .004), [s * (W / 2 + .013 * k), yc + .004, zR]); for (const y of [y0 + .07 * k, y1 - .07 * k]) { r.add(m.chapa, rbox(.045 * k, .05 * k, .006, .002), [s * (W / 2 + .045 * k), y, zR - .012]); r.paraf([s * (W / 2 + .05 * k), y, zR - .009], [0, 0, -1], { r: rb }); } }
  { const y = y1 + .083 * k, x = inter ? -.2 : 0; r.add(tq, cyl(.028 * k, .032 * k, .03 * k, 22), [x, y, zR]); r.add(inter ? m.preto : fnm ? m.latao : m.cromo, lathe([[0, .016], [.016, .015], [.036, .008], [.038, 0], [.036, -.008]].map(q => q.map(a => a * k)), 28), [x, y + .02 * k, zR]); r.add(inter ? m.preto : m.cromo, rbox(.09 * k, .008, .016 * k, .003), [x, y + .034 * k, zR]); }
  if (fnm) for (let i = 0; i < 7; i++) r.add(m.preto, rbox(.012, H, .006, .002), [(i - 3) * W / 8, yc, zR + e * .55]);
  if (om || trator) r.add(m.preto, rbox(W, .02, .006, .002), [0, yc, zR + e * .5]);
  const mg = (pts, rr) => { r.add(m.borr, tubo(pts, rr, 40, 16)); for (const [a, b] of [[pts[0], pts[1]], [pts[pts.length - 1], pts[pts.length - 2]]]) { const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A).normalize(); r.add(m.aco, cyl(rr + .0022, rr + .0022, .011, 22), A.addScaledVector(d, .014), { d: d.toArray() }); } };
  const yt = YD + .068 * k; r.add(m.aluEsc, lathe([[.042 * k, 0], [.042 * k, .01], [.03 * k, .016], [.024 * k, .03 * k], [.024 * k, .055 * k], [0, .055 * k]].reverse(), 26), [-.01 * k, yt, zT + .043 * k], { d: [0, .25, 1] }); for (const s of lado) r.paraf([-.01 * k + s * .034 * k, yt + .004, zT + .054 * k], [0, .25, 1], { r: rb * .85 });
  const re = .026 * k; mg([[-.01 * k, yt + .012 * k, zT + .085 * k], [.0, yt + .022 * k, zT + .12 * k], [.03 * k, yt + .07 * k, zP + .03 * k], [.06 * k, y1 + .036 * k, zV + .03 * k], [.075 * k, y1 + .04 * k, zR - e * .5]], re);
  mg([[.125 * k, WY - .028 * k, z1 + .022 * k], [.18 * k, WY - .055 * k, z1 + .04 * k], [.3 * k, WY - .13 * k, zP + .008], [.315 * k, .03 * k, zV - .005], [.27 * k, y0 + .02 * k, zR - .085 * k], [.24 * k, y0 - .026 * k, zR - e * .5]], .029 * k);
  if (!inter) return;
  const s = E.peca('intercooler', [0, .12, .75]), zI = zR + .1, y = .27, hI = .44, wI = .66, silic = m.preto; m.core2 = m.core.clone(); m.core2.color.set(0xc3c8ca);
  s.add(m.core2, box(wI, hI, .05), [0, y, zI]); for (let i = 0; i <= 8; i++) s.add(m.alu, box(wI, .004, .054), [0, y - hI / 2 + i * hI / 8, zI]); for (const g of lado) { s.add(m.alu, ext(polyR([[-hI / 2, -.035], [hI / 2, -.035], [hI / 2, .01], [hI * .2, .04], [-hI * .2, .04], [-hI / 2, .01]], .016), .07, .01), [g * (wI / 2 + .034), y, zI], new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -g * PI / 2)));
    for (const h of [-.17, .17]) { s.add(m.chapa, rbox(.03, .05, .06, .003), [g * (wI / 2 - .01), y + h * 1.4, zI - .02]); s.paraf([g * (wI / 2 - .01), y + h * 1.4, zI + .013], [0, 0, 1], { r: rb }); } }
  const [tx, ty, tz] = E.saidaTurbo, q = .038, X = W / 2 + .078; const tubos = [[[tx, ty + .02, tz], [tx - .004, ty - .04, tz], [tx - .02, YD + .03, tz + .02], [tx - .035, YD - .025, tz + .1], [tx - .04, YD - .035, tz + .24], [-X, YD - .06, zP - .02], [-X, y + .06, zR - .05], [-X, y + .05, zI - .03], [-X + .01, y + .05, zI], [-wI / 2 - .055, y + .05, zI]], [[wI / 2 + .055, y + .05, zI], [X - .01, y + .05, zI], [X, y + .055, zI - .03], [X, y + .07, zR - .05], [X - .01, YD - .02, zV - .02], [.33, YD + .045, zP - .03], [.225, YD + .066, zF + .045], [.181, YD + .066, zF + .01], [.177, YD + .063, zF - .02]]];
  tubos.forEach((p, i) => { s.add(m.aco, tubo(p, q, 90, 20)); const lv = i ? [[.18, YD + .064, zF - .002, [.1, 0, 1]], [X, y + .063, zR - .015, [0, .1, -1]]] : [[tx - .003, ty - .03, tz, [0, 1, 0]], [-X, y + .063, zR - .015, [0, .1, -1]]]; for (const [a, b, c, d] of lv) { const D = new THREE.Vector3(...d).normalize(); s.add(silic, cyl(q + .005, q + .005, .065, 26), [a, b, c], { d }); for (const g of lado) s.add(m.aco, cyl(q + .0075, q + .0075, .01, 26), [a + D.x * g * .022, b + D.y * g * .022, c + D.z * g * .022], { d }); s.fix([a, b, c], [Math.sign(a), 0, 0], 'abraçadeira'); } });
}
export const DIESEL3D = Object.fromEntries(Object.keys(T).map(t => [t, () => diesel(t)]));

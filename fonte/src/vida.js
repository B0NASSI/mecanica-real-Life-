/* Vida na Estrada: caminhao proprio, frete, peso e divida */
// t: toneladas; p: preco; n: fretes para financiar (cavalo so vende com n fretes); b: carroceria fixa
const T = {
    f4000: { t: 4, p: 28e3, n: 0, b: 'm', d: 'Leve e barato. Carroceria de madeira, para carga pequena.' },
    m1113b: { t: 7, p: 42e3, n: 0, d: 'Truck pequeno. Gasta pouco e sobe devagar.' },
    m1113: { t: 8, p: 5e4, n: 2, b: 'm', d: 'Carroceria de madeira. Leva sacaria, madeira, maravalha, adubo e mudan\xE7a.' },
    fnm: { t: 9, p: 56e3, n: 3, b: 'm', d: 'O Fenem\xEA antigo, de carroceria de madeira. Forte e lento.' },
    fnm180: { t: 10, p: 68e3, n: 4, d: 'Leva 3 toneladas a mais. Troca de carroceria igual ao 1113.' },
    p93: { t: 11, p: 9e4, n: 8, b: 'c', d: 'Ca\xE7amba para servi\xE7o sujo: adubo, calc\xE1rio, cama de avi\xE1rio, animais mortos e ossos.' },
    p93t: { t: 12, p: 98e3, n: 10, d: 'Truck Scania. O maior dos inteiros, e troca de carroceria.' },
    fnm210: { t: 22, p: 115e3, n: 10, cav: 1, d: 'Primeiro cavalo. Puxa carreta de qualquer tipo.' },
    p93c: { t: 25, p: 135e3, n: 20, cav: 1, d: 'Scania mais novo e econ\xF4mico, com defletor no teto.' },
    jacare: { t: 26, p: 145e3, n: 20, cav: 1, d: 'Scania 111. Sobe carregado sem reclamar.' },
    s113: { t: 28, p: 19e4, n: 20, cav: 1, d: 'O topo da estrada. Carga cheia e turbo.' },
  },
  AV = ['Avi\xE1rio Biasi', 'Avi\xE1rio Engel', 'Avi\xE1rio Sartoretto', 'pinhal', 'vitoria', 'outubro'],
  GR = ['Granja Schuh', 'Granja Dal Bello', 'Granja Koch', 'carav', 'tverm', 'sbras'],
  // de quem e cada granja: so entra racao da propria empresa. Aves e sempre Sadia
  INTEG = {
    ...Object.fromEntries(AV.map(q => [q, 'S'])),
    ...{ 'Granja Schuh': 'S', 'Granja Dal Bello': 'C', 'Granja Koch': 'S', carav: 'S', tverm: 'C', sbras: 'C', guarani: 'S', sluiz: 'C' },
    ...{ 'Ra\xE7\xF5es Sadia': 'S', 'Cop\xE9rdia': 'C' },
  },
  // racao e farelo so vao para granja da mesma empresa que fornece
  // porco vai para o frigorifico da empresa da granja, e a farinha volta para a fabrica dela
  FRI = { frig: 'S', 'Frigor\xEDfico Cop\xE9rdia': 'C' },
  combina = (c, a, b) =>
    c == 'suino' || c == 'morto' ? INTEG[a] == FRI[b] : c == 'farinha' ? FRI[a] == INTEG[b] : !/^(racao|saco|farelo)$/.test(c) || !INTEG[b] || RA.includes(b) || INTEG[a] == INTEG[b],
  RA = ['Ra\xE7\xF5es Sadia', 'Cop\xE9rdia'];
// Graneleiro inteiro e caminhao de racao: so grao, farelo e racao. Adubo, maravalha e farinha de osso contaminam.
// b: carroceria do caminhao inteiro (g graneleiro, f bau); cr: carreta do cavalo; fr: fragilidade; m: multiplicador
const CG = {
    racao: { n: 'Ra\xE7\xE3o a granel', b: 'g', cr: 'racao', de: ['Ra\xE7\xF5es Sadia', 'Ra\xE7\xF5es Sadia', 'Cop\xE9rdia'], pa: [...AV, ...GR], m: 1, fr: 0.3 },
    soja: { n: 'Soja em gr\xE3o', b: 'g', cr: 'gran', de: ['catarina'], pa: ['Cop\xE9rdia', 'Coopercarga'], m: 1.12, fr: 0.3 },
    farinha: { n: 'Farinha de carne e osso', cr: 'gran', de: ['frig', 'Frigor\xEDfico Cop\xE9rdia'], pa: RA, m: 1.15, fr: 0.3 },
    marav: { n: 'Maravalha para avi\xE1rio', b: 'm', cr: 'gran', de: ['suruvi', 'Madeireira Arauc\xE1ria'], pa: AV, m: 1.2, fr: 0.3 },
    cama: { n: 'Adubo de avi\xE1rio', b: 'mc', de: AV, pa: ['guarani', 'sluiz', 'catarina'], m: 1.1, fr: 0.3 },
    trigo: { n: 'Trigo em gr\xE3o', b: 'g', cr: 'gran', de: ['guarani'], pa: ['Cop\xE9rdia', 'Coopercarga'], m: 1.14, fr: 0.3 },
    sorgo: { n: 'Sorgo em gr\xE3o', b: 'g', cr: 'gran', de: ['sluiz'], pa: RA, m: 1.1, fr: 0.3 },
    milho: { n: 'Milho a granel', b: 'g', cr: 'gran', de: ['catarina', 'Coopercarga'], pa: RA, m: 1.12, fr: 0.3 },
    farelo: { n: 'Farelo de soja', b: 'g', cr: 'gran', de: ['Cop\xE9rdia', 'Coopercarga'], pa: ['Ra\xE7\xF5es Sadia', 'Ra\xE7\xF5es Sadia', ...GR], m: 1.05, fr: 0.3 },
    cong: { n: 'Frango congelado', b: 'f', cr: 'fria', de: ['frig', 'sadia'], pa: ['Vila Oper\xE1ria', 'Posto Roda Viva', 'Coopercarga'], m: 1.25, fr: 0.5, pz: 1 },
    carne: { n: 'Carne su\xEDna', b: 'f', cr: 'fria', de: ['Frigor\xEDfico Cop\xE9rdia'], pa: ['Vila Oper\xE1ria', 'Posto Roda Viva', 'Coopercarga'], m: 1.3, fr: 0.5, pz: 1 },
    embut: { n: 'Presunto e salame', b: 'f', cr: 'fria', de: ['sadia'], pa: ['Coopercarga', 'Vila Oper\xE1ria', 'Posto Roda Viva'], m: 1.35, fr: 0.5, pz: 1 },
    geral: { n: 'Carga fechada', b: 'f', cr: 'fria', de: ['Coopercarga'], pa: ['sadia', 'Cop\xE9rdia', 'Metal\xFArgica Oeste'], m: 1.1, fr: 0.5 },
    adubo: { n: 'Adubo e semente', b: 'mc', cr: 'gran', de: ['Cop\xE9rdia'], pa: ['carav', 'guarani', 'catarina', 'sluiz', 'tverm', 'sbras'], m: 1.15, fr: 0.3 },
    calc: { n: 'Calc\xE1rio', b: 'c', de: ['Cop\xE9rdia'], pa: ['guarani', 'catarina', 'sluiz', 'carav', 'tverm', 'sbras'], m: 1, fr: 0.2 },
    morto: { n: 'Animais mortos', b: 'c', de: GR, pa: ['frig', 'Frigor\xEDfico Cop\xE9rdia'], m: 1.35, fr: 0.2 },
    osso: { n: 'Ossos e restos do abate', b: 'c', de: ['sadia'], pa: ['frig'], m: 1.25, fr: 0.2 },
    matriz: { n: 'Matrizes de su\xEDno', b: 's', cr: 'porc', de: ['Embrapa Su\xEDnos e Aves'], pa: GR, m: 1.7, fr: 1.4, pz: 1 },
    festa: { n: 'Carne para a festa da linha', b: 'f', de: ['sadia'], pa: ['s:pinhal', 's:carav', 's:guarani', 's:catarina', 's:suruvi'], m: 1.45, fr: 0.6, pz: 1, min: 2, max: 7 },
    pinto: { n: 'Pintinhos de um dia', b: 'p', de: ['Incubat\xF3rio Sadia'], pa: ['Avi\xE1rio Biasi', 'pinhal', 'vitoria', 'outubro'], m: 2.4, fr: 1.6, pz: 1, max: 3 },
    ovos: { n: 'Ovos f\xE9rteis', b: 'p', de: ['Avi\xE1rio Engel', 'Avi\xE1rio Sartoretto'], pa: ['Incubat\xF3rio Sadia'], m: 1.9, fr: 1.5, pz: 1, max: 4 },
    saco: { n: 'Ra\xE7\xE3o ensacada', b: 'm', de: RA, pa: [...GR, 'guarani', 'sluiz'], m: 1.1, fr: 0.3 },
    mud: { n: 'Mudan\xE7a', b: 'm', de: ['Vila Oper\xE1ria', 'm:pinhal', 'm:suruvi'], pa: ['m:guarani', 'm:carav', 'm:catarina', 'Vila Oper\xE1ria'], m: 2.2, fr: 1.4, min: 0, max: 3.5 },
    frango: { n: 'Frango vivo', b: 'v', cr: 'frango', de: AV, pa: ['frig', 'frig', 'sadia'], m: 1.4, fr: 1.1, pz: 1 },
    leitao: { n: 'Leit\xF5es da maternidade', b: 's', cr: 'porc', de: GR, pa: GR, m: 1.75, fr: 1.3, pz: 1, max: 8 },
    suino: { n: 'Porcos para o abate', b: 's', cr: 'porc', de: GR, pa: ['frig', 'Frigor\xEDfico Cop\xE9rdia'], m: 1.3, fr: 1.2, pz: 1 },
    leite: { n: 'Leite cru', cr: 'tanq', de: ['guarani', 'sluiz'], pa: ['Latic\xEDnio Serrano'], m: 1.35, fr: 0.8, pz: 1 },
    tora: { n: 'Madeira serrada', b: 'm', cr: 'gran', de: ['suruvi'], pa: ['Madeireira Arauc\xE1ria'], m: 1.1, fr: 0.3 },
  },
  R = Math.random,
  pick = a => a[(R() * a.length) | 0],
  cl = (v, a, b) => (v < a ? a : v > b ? b : v),
  TROCA = 1500,
  // carrocerias do caminhao inteiro, na ordem de c.gr
  CARR = [
    { b: 'f', n: 'ba\xFA', t: 'Ba\xFA frigor\xEDfico', d: 'Frango congelado, carne e embutidos.' },
    { b: 'g', n: 'graneleiro', t: 'Graneleiro', d: 'S\xF3 ra\xE7\xE3o, gr\xE3os e farelo.' },
    { b: 'v', n: 'frangueiro', t: 'Frangueiro', d: 'Frango vivo, do avi\xE1rio ao frigor\xEDfico.' },
    { b: 'p', n: 'climatizado', t: 'Ba\xFA climatizado', d: 'Pintinhos de um dia e ovos f\xE9rteis. Carga delicada.' },
    { b: 's', n: 'porcadeiro', t: 'Porcadeiro', d: 'Leit\xF5es da maternidade para a granja e porcos prontos para o abate. Carrega de r\xE9, na rampa.' },
  ],
  tag = c => c.id + CARR[c.gr || 0].b + 8,
  MECA = 5e4,
  // jeitos de comecar
  INI = [
    { n: 'Heran\xE7a do pai', d: '1113 velho, R$ 1.500 no bolso e nenhuma d\xEDvida', c: ['m1113b', 0.76, 0.6], m: 1500, div: 0, f: 'O 1113 do seu pai agora \xE9 seu. Est\xE1 cansado, mas n\xE3o deve nada a ningu\xE9m.' },
    { n: 'Financiado', d: 'FNM 180 revisado, R$ 3 mil no bolso e R$ 60 mil para pagar', c: ['fnm180', 0.95, 0.1], m: 3e3, div: 6e4, parc: 3500, f: 'O FNM 180 est\xE1 revisado e leva mais carga. Falta pagar <b>R$ 60 mil</b>.' },
    { n: 'Escolher na revenda', d: 'R$ 60 mil emprestados. O que sobrar fica no bolso', m: 6e4, div: 6e4, parc: 3500, esc: 1 },
  ],
  // patio do primeiro caminhao: so inteiros, do inteiro ao cansado
  PRIM = [['p93t', 0.72, 58e3], ['p93', 0.7, 55e3], ['m1113b', 0.95], ['fnm180', 0.7], ['fnm', 0.86], ['m1113', 0.92], ['f4000', 0.94], ['m1113b', 0.76]];
export const relo = s => ((s = Math.max(0, Math.round(s))), `${(s / 60) | 0}:${String(s % 60).padStart(2, '0')}`);

import { EMP } from './empresa.js';
import { criaFrota } from './frota.js';
import { criaBanco, bolso, pode } from './banco.js';
import { fl } from './mecanica.js';
import { criaPneus } from './pneus.js';
export function criaVida(X) {
  let vez = null;
  const { folha, topo: topo_, ev, diz, din, nb, ef, cria, rua } = X,
    ton = v => nb(v, v % 1 ? 1 : 0) + ' t',
    LU = () => rua().LU,
    pt = id => rua().ponto(id),
    dist = (a, b) => LU().metros(a, b),
    listas = c => (LU().mesa() || {})[c] || [[], []],
    casa_ = (c, a, b) => LU().mesa().combina(c, a, b),
    dono = id => (pt(id).granja ? pt(id).mc : ''),
    // granja aparece com a empresa dela
    quem = (id, li) => pt(id).n + (li && pt(id).li ? ', ' + pt(id).li : '') + (dono(id) ? (dono(id) == 'S' ? ' (Sadia)' : ' (Cop\xE9rdia)') : ''),
    cam = () => {
      const c = vez || X.C; // vez: escolhendo carga para um caminhao da frota
      return c && c.dono == 'meu' && T[c.mod] ? T[c.mod] : null;
    },
    novo = () => ({ mec: 0, div: 3e4, parc: 3e3, ate: 4, n: 0, est: 0, ganho: 0, of: [], at: null, mapa: 1 }),
    nome = c => {
      c.mod == 'm1113b' && (c.nome = 'Mercedes 1113 ' + CARR[c.gr || 0].n);
      c.mod == 'p93t' && (c.nome = 'Scania P 93 ' + CARR[c.gr || 0].n);
      c.mod == 'fnm180' && (c.nome = 'FNM 180 ' + CARR[c.gr || 0].n);
      return c;
    };
  // caminhao cansado, mas inteiro: nasce bom e depois envelhece por igual
  function caminhao(mod, q, rust) {
    const c = cria(mod, { q: 0.98, rust });
    for (const k in c.p) c.p[k] = cl(c.p[k] * q * (0.94 + R() * 0.12), 0.45, 1);
    c.gr = mod == 'm1113b' || mod == 'fnm180' || mod == 'p93t' ? 1 : 0;
    c.comb = 0.7;
    return nome(c);
  }
  // comeco escolhido na capa
  function inicia(S, i = 0) {
    const o = INI[i];
    S.vida = { ...novo(), ini: i, div: o.div, parc: o.parc || 3e3, ...(o.esc ? { esc: 1 } : {}) };
    S.m = o.m;
    o.c && S.carros.push(caminhao(...o.c));
  }
  const boas = () => `<p>${(INI[X.S.vida.ini] || INI[0]).f || ''} Ele est\xE1 no galp\xE3o da transportadora, na Rua Dr. Maruri. Pegue um frete e comece a trabalhar. A mec\xE2nica da estrada est\xE1 \xE0 venda por <b>R$ 50 mil</b>.</p>`;
  // racao vai de preferencia para a granja que tem mais estrada de chao no caminho
  const puxa = (key, L) => {
    if (!/^(racao|saco)$/.test(key)) return pick(L);
    const w = L.map(q => 0.25 + ((pt(q).ch || 0) / 1e3) ** 1.5);
    let t = R() * w.reduce((a, b) => a + b, 0);
    return L[w.findIndex(v => (t -= v) <= 0)] || L[L.length - 1];
  };
  // veto: diz se o par ja esta na lista, antes de medir a estrada
  function oferta(key, onde, veto) {
    const g = CG[key],
      k = cam();
    let a, b;
    // sorteia de onde sai e depois um destino que combine, de preferencia a mais de 700 m
    let [de, pa] = listas(key);
    // racao a granel sai da empresa escolhida na sede
    key == 'racao' && (de = de.filter(q => (pt(q).mc == 'C') == (X.S.vida.emp == 'coperdia')));
    if (!de.length || !pa.length) return null;
    const pt_ = de.filter(q => LU().perto(onde, pt(q)) < 7e3),
      dd = pt_.length ? pt_ : de;
    for (let i = 0; i < 20 && !b; i++) {
      a = pick(dd);
      // no mapa grande, quase sempre a carga mais perto de tres
      if (R() < 0.75) for (let k = 0; k < 2; k++) { const q = pick(dd); LU().perto(onde, pt(q)) < LU().perto(onde, pt(a)) && (a = q); }
      const L = pa.filter(q => q != a && casa_(key, a, q)),
        G = L.filter(q => LU().perto(pt(a), pt(q)) >= 700),
        N_ = G.filter(q => LU().perto(pt(a), pt(q)) < 9e3);
      N_.length ? (b = puxa(key, N_)) : i < 14 ? 0 : G.length ? (b = puxa(key, G)) : i > 8 && L.length && (b = pick(L));
    }
    return b && !(veto && veto({ c: key, a, b })) ? conta(key, a, b, onde) : null;
  }
  // peso, valor e prazo de uma carga no caminhao de agora. cheio: sem sorteio
  function conta(key, a, b, onde, cheio) {
    const g = CG[key],
      k = cam(),
      A = pt(a),
      B = pt(b),
      km = dist(A, B) / 1e3,
      vz = dist(A, onde) / 1e3,
      S = X.S.vida,
      t = Math.round(Math.min(k.t, g.max || 99) * (cheio || R() < 0.6 ? 1 : 0.75 + R() * 0.25) * 2) / 2,
      nota = S.n ? S.est / S.n : 4,
      pay = Math.round((t * 240 * g.m * (0.55 + km * 0.13 + vz * 0.05 + ((A.ch || 0) + (B.ch || 0)) * 6e-5) * (0.88 + nota * 0.03) * (cheio ? 1 : 0.94 + R() * 0.12)) / 10) * 10;
    return { c: key, a, b, t, km, pay, prazo: g.pz ? Math.round(((km + vz) * 1e3) / 7.4 + 130) : 0 };
  }
  const serve = (key, c, k) => (k.cav ? !!CG[key].cr : (CG[key].b || '').includes(k.b || CARR[c.gr || 0].b));
  function sorteia(onde) {
    const V = X.S.vida,
      c = X.C,
      k = cam();
    if (!k) return;
    const L = Object.keys(CG).filter(q => serve(q, c, k) && V.n >= (CG[q].min || 0) && listas(q)[0].length && listas(q)[1].length),
      o = [];
    let r = [];
    for (let i = 0; i < 80 && o.length < 5 && L.length; i++) {
      r.length || (r = [...L]);
      const q = oferta(r.splice((R() * r.length) | 0, 1)[0], onde, q => o.some(v => (v.a == q.a && i < (L.length < 4 ? 8 : 30)) || (v.c == q.c && v.a == q.a && v.b == q.b)));
      if (!q) continue;
      // cada frete sai de um lugar diferente, enquanto houver lugar
      o.push(q);
    }
    // de vez em quando oferecem mais do que o caminhao pode levar
    V.n >= 2 &&
      o.forEach(v => {
        if (v.t < k.t * 0.95 || CG[v.c].max || CG[v.c].pz || R() > 0.4) return;
        const e = Math.max(1, Math.round(k.t * (0.15 + R() * 0.13) * 2) / 2);
        v.pay = Math.round((v.pay * ((v.t + e) / v.t) * 1.15) / 10) * 10;
        ((v.t += e), (v.ex = e));
      });
    ((V.of = o), (V.ofc = tag(c)));
  }
  const ponto = () => (X.naRua() ? { x: rua().pos.X, z: rua().pos.Z } : sem() ? (([x, z] = X.S.vida.posR || [(rua().base() || {}).px ?? 17, (rua().base() || {}).pz ?? 0]) => ({ x, z }))() : { x: 17, z: -1 });
  // na estrada, o X larga o menu e volta a dirigir de qualquer tela
  const topo = (a, b, c, d) => (topo_(a, b, c, d), c && X.naRua() && X.fechaX(fechaRua));
  const topoV = () => topo('Vida na Estrada', `${bolso(X.S, din)}, ${din(X.S.vida.div + BC.saldo())} de d\xEDvida`, X.naRua() ? fechaRua : sem() && !X.S.vida.box ? X.menuInicial : X.casa, !X.naRua() && sem() && !X.S.vida.box ? 'Menu inicial' : ''),
    // sem oficina propria: vive na estrada e paga mecanico de fora
    sem = () => !!X.S.vida && !X.S.vida.mec,
    gasto = c => Object.values(c.p).reduce((a, v) => a + Math.max(0, 0.95 - v), 0) + Object.values(c.off).filter(Boolean).length * 1.6,
    saude = c => { const v = Object.entries(c.p).map(([q, x]) => (c.off[q] ? 0 : x)); return v.reduce((a, x) => a + x, 0) / v.length; },
    conserto = c => Math.round((350 + gasto(c) * 420 * Math.sqrt(T[c.mod].p / 42e3)) / 10) * 10,
    // motor, cambio e mangueiras em ordem; o resto fica como estava
    revisado = c => {
      const n = cria(c.mod, { q: 0.95, rust: c.rust });
      for (const q in n.p) n.p[q] = Math.max(0.9, n.p[q]);
      for (const q of ['id', 'nome', 'dono', 'cor', 'corNova', 'placa', 'gr', 'comb', 'rust', 'km', 'lata', 'seed', 'gasto', 'gv', 'vis', 'tn', 'pnt']) c[q] !== undefined ? (n[q] = c[q]) : delete n[q];
      ((n.rl = c.rl), (n.fl = c.fl), (n.ch = c.ch), (n.este = c.este), (n.mg = 1));
      n.qp = Object.fromEntries(Object.entries(c.qp || {}).filter(([q]) => !(q in n.p)));
      n.qo = { ...c.qo };
      // sai rodando: oleo e agua no nivel e cambio fechado
      const f = fl(n);
      for (const q of ['oleo', 'agua']) f[q] = { ...f[q], n: 1, q: Math.max(0.9, f[q].q) };
      const x = n.rl && n.rl.cx;
      x && ((x.off = {}), (x.aberto = 0), x.vazio && ((x.vazio = 0), (x.oleo = 1)));
      return n;
    },
    naSede = na => !na && !(sem() && (X.S.vida.posR || X.S.vida.box)),
    // parado no portao da mecanica
    noBox = () => { const p = X.S.vida.posR; return !!X.S.vida.box || (!!p && Math.hypot(p[0] - 17, p[1]) < 85); },
    GUI = 180,
    // caminho de volta para a mecanica: a pe se esta no portao, de guincho se o caminhao nao liga
    volta_ = na => {
      if (na || !sem()) return '';
      const bl = X.impede(X.C);
      return noBox()
        ? '<button class="it" id="vmc"><div><b>Entrar na mec\xE2nica</b><small>Voc\xEA est\xE1 parado na frente dela</small></div></button>'
        : bl ? `<button class="it" id="vmc"><div><b>Guincho at\xE9 a mec\xE2nica</b><small>L\xE1 voc\xEA p\xF5e \xF3leo, \xE1gua e pe\xE7a. Se faltar dinheiro, vira d\xEDvida.</small></div><b>${din(GUI)}</b></button>` : '';
    },
    // na aba do caminhao
    mecanico = na => {
      if (na || !sem()) return '';
      const S = X.S, c = X.C, bl = X.impede(c);
      return `${bl ? `<p><b>O caminh\xE3o n\xE3o sai do lugar.</b> ${bl}</p>` : ''}${volta_(na)}<button class="it" id="vr"><div><b>Mec\xE2nico da estrada</b><small>Motor em ${Math.round(saude(c) * 100)}%. Arruma motor, c\xE2mbio e mangueiras.${S.m < conserto(c) ? ' O que faltar vira d\xEDvida.' : ''}</small></div><b>${din(conserto(c))}</b></button>`;
    },
    // na aba da empresa
    compra = na => (na || !sem() ? '' : `<button class="it" id="vm"><div><b>Comprar a mec\xE2nica</b><small>${X.S.m < MECA ? `Faltam ${din(MECA - X.S.m)}.` : 'Voc\xEA j\xE1 tem o dinheiro.'} Conserte o seu e atenda clientes.</small></div><b>${din(MECA)}</b></button><button class="it" id="vs"><div><b>Ajustes e salvar</b></div></button>`),
    // a tela tem tres abas: fretes, caminhao e empresa
    abas = () => `<div class="abas" role="tablist">${[X.S.vida.at ? 'Meu frete' : 'Fretes', 'Caminh\xE3o', 'Empresa'].map((t, i) => `<button role="tab" id="ab${i}"${aba == i ? ' class="on" aria-selected="true"' : ''}>${t}</button>`).join('')}</div>`,
    evA = { ab0: () => ((aba = 0), tela()), ab1: () => ((aba = 1), tela()), ab2: () => ((aba = 2), tela()) },
    // cartao de um frete: carga e valor, de onde para onde, e o que importa saber
    cartao = (o, i, onde) => {
      const g = CG[o.c],
        A = pt(o.a),
        B = pt(o.b),
        vz = onde ? dist(A, onde) / 1e3 : 0,
        at = i < 0, // o frete que ja e meu: so mostra
        tg = at ? 'div' : 'button',
        jt = at ? X.sala.mesmos(o) : [],
        lug = (p, id, r) => `<div><i>${r}</i><b>${p.n}</b><small>${[p.li, dono(id) == 'S' ? 'Sadia' : dono(id) ? 'Cop\xE9rdia' : ''].filter(Boolean).join(', ') || 'Conc\xF3rdia'}</small></div>`;
      return `<${tg} class="fre"${at ? '' : ` id="f${i}"`}><div class="fc"><span><b>${g.n}</b><small>${ton(o.t)}</small></span><strong>${din(o.pay)}</strong></div><div class="fr">${lug(A, o.a, 'Carregar')}${lug(B, o.b, 'Entregar')}</div><div class="fi"><span>${nb(o.km)} km de viagem</span>${at ? '' : `<span>${vz < 0.1 ? 'carga aqui do lado' : `carga a ${nb(vz)} km`}</span>`}${A.terra || B.terra ? `<span>${(A.ch || 0) + (B.ch || 0) > 300 ? `${nb(((A.ch || 0) + (B.ch || 0)) / 1e3)} km de ch\xE3o` : 'estrada de ch\xE3o'}</span>` : ''}${o.prazo ? `<span class="av">prazo ${relo(o.prazo - (at ? o.tempo || 0 : 0))}</span>` : ''}${g.fr > 1 ? '<span class="av">delicada</span>' : ''}${o.ex ? `<span class="no">${ton(o.ex)} acima do peso, a balan\xE7a multa</span>` : ''}${jt.length ? `<span>junto com ${esc(jt.join(' e '))}</span>` : ''}</div></${tg}>`;
    },
    evR = {
      vmc() {
        const S = X.S, V = S.vida;
        if (!noBox()) {
          pode(S, GUI) ? (S.m -= GUI) : (V.div += GUI);
          (ef('moeda'), diz('O guincho deixou o caminh\xE3o na mec\xE2nica.', 5));
        }
        ((V.posR = rua().MR.beira(17.4, 40, 0)), (V.box = 1), (V.of = []), (aba = 0), X.guarda(), X.grana(), X.casa());
      },
      vm: () => mecanica(),
      vs: () => X.ajustes(),
      vr() {
        const S = X.S, c = X.C, v = conserto(c), pg = Math.min(Math.max(0, S.m), v);
        if (saude(c) > 0.93 && !X.impede(c)) return diz('O motor est\xE1 em ordem. Guarde o dinheiro.', 4);
        const n = revisado(c);
        ((S.m -= pg), (S.vida.div += v - pg));
        (S.carros.splice(S.carros.indexOf(c), 1, n), X.poe(n), X.guarda(), ef('torque'), tela(`<p><b>Caminh\xE3o revisado.</b> ${v > pg ? `${din(v - pg)} foram para a d\xEDvida.` : ''}</p>`));
      },
    };

  // o mapa grande e baixado na primeira vez; ate la nao da para ler os nomes dos lugares
  let abrindo = 0,
    aba = 0;
  function espera(depois) {
    if (abrindo) return;
    abrindo = 1;
    (X.modo('lista'), topo('Vida na Estrada', 'Abrindo o mapa de Conc\xF3rdia', null), folha('<p>Abrindo o mapa de Conc\xF3rdia\u2026</p>'));
    LU_carrega().then(
      () => ((abrindo = 0), depois()),
      () => {
        abrindo = 0;
        folha(`<p><b>N\xE3o consegui abrir o mapa de Conc\xF3rdia.</b> Confira a internet.</p>${X.S.vida.at ? '<p>O seu frete est\xE1 guardado.</p>' : ''}<div class="pe"><button id="mv1" class="p big w">Tentar de novo</button></div>`);
        ev({ mv1: () => espera(depois) });
      },
    );
  }
  const LU_carrega = () => rua().MR.carrega().then(() => LU().monta());
  function tela(aviso = '') {
    if (X.S.vida.esc) return revenda();
    if (!rua().MR.D) return espera(() => tela(aviso));
    LU().monta();
    if (X.S.vida.avm) (delete X.S.vida.avm, X.guarda(), (aviso += '<p><b>O mapa antigo saiu do jogo.</b> O frete que estava nele foi cancelado, sem multa. Agora tudo acontece em Conc\xF3rdia.</p>'));
    const S = X.S,
      V = S.vida,
      k = cam(),
      na = X.naRua();
    na && !rua().menu && (aba = 0);
    (na ? X.pausa(2) : X.modo('lista'), topoV());
    if (!k) {
      folha('<p>Este ve\xEDculo n\xE3o pega frete. Coloque o seu caminh\xE3o no box, em Menu, Ve\xEDculos.</p><div class="pe"><button id="vl" class="l big w">Revenda de caminh\xF5es</button></div>');
      ev({ vl: vaRevenda });
      return;
    }
    const c = X.C;
    (!V.at && (!V.of.length || V.ofc != tag(c))) && sorteia(ponto());
    const pct = i => Math.round(X.estrada.estado(c)[i] * 100) + '%';
    const nota = V.n ? nb(V.est / V.n) : 'novo',
      cab = `<div class="bl"><div class="ln"><span>${V.div > 0 ? `Parcela de ${din(Math.min(V.parc, V.div))}` : 'D\xEDvida'}</span><b>${V.div > 0 ? (V.ate == 1 ? 'no pr\xF3ximo frete' : `em ${V.ate} fretes`) : V.n ? 'quitada' : 'nenhuma'}</b></div><div class="ln"><span>${V.n} ${V.n == 1 ? 'frete feito' : 'fretes feitos'}</span><b>${V.n ? 'nota ' + nota : 'sem nota ainda'}</b></div></div>`,
      camb = X.cambio(),
      tCam = `<div class="sec">${c.nome}</div><button class="it" id="vrv"><div><b>Revis\xE3o</b><small>Pneu ${pct(0)}, lona ${pct(1)}, \xF3leo ${pct(2)}</small></div></button><button class="it" id="vpn"><div><b>Pneus da sede</b><small>${(V.pn || []).length ? `${V.pn.length} guardado${V.pn.length > 1 ? 's' : ''}` : V.enc ? 'Encomenda a caminho' : 'Encomende do Paraguai com o Seu Muamba'}</small></div></button>${mecanico(na)}<button class="it" id="vcb"><div><b>C\xE2mbio ${['autom\xE1tico', 'manual', 'manual com embreagem'][camb]}</b><small>${['As marchas passam sozinhas. Toque para mudar', 'Voc\xEA passa as marchas. No teclado: Shift sobe, Z desce', 'Voc\xEA passa as marchas e pisa na embreagem. No teclado ela \xE9 autom\xE1tica'][camb]}</small></div></button><p><b>Pintura, antena, feixe de molas e altura da rabeta</b> ficam na oficina: a da sede ou as da beira da estrada, marcadas no mapa.</p>${na ? '<p>Para trocar de caminh\xE3o, de carroceria ou chamar o mec\xE2nico, pare e saia do caminh\xE3o.</p>' : !V.at ? `<button class="it" id="vl"><div><b>Trocar de caminh\xE3o</b><small>Vai at\xE9 a revenda</small></div></button>${k.cav || k.b ? '' : `<div class="sec">Trocar a carroceria</div>${CARR.map((q, i) => (i == (c.gr || 0) ? '' : `<button class="it" id="vc${i}"><div><b>${q.t}</b><small>${q.d}</small></div><b>${din(TROCA)}</b></button>`)).join('')}`}` : ''}`,
      tEmp = `<div class="sec">${esc(EMP.n)}</div>${cab}${V.div > 0 ? `<button class="it" id="vq"><div><b>Adiantar uma parcela</b></div><b>${din(Math.min(V.parc, V.div))}</b></button>` : ''}<button class="it" id="vmk"><div><b>Empresa: ${V.emp == 'coperdia' ? 'Cop\xE9rdia' : 'Sadia'}</b><small>${naSede(na) ? `Toque para trocar para a ${V.emp == 'coperdia' ? 'Sadia' : 'Cop\xE9rdia'}. Muda a marca do graneleiro e os fretes de ra\xE7\xE3o` : 'Para trocar de empresa, guarde o caminh\xE3o na sede'}</small></div></button><button class="it" id="vem"><div><b>Nome e logo</b><small>Personalize a sua transportadora</small></div></button>${BC.botao()}${FR.html(na)}${compra(na)}`,
      // o caminhao nao liga: avisa antes dos fretes e mostra a saida
      pres = !na && sem() && X.impede(c) ? `<p><b>O caminh\xE3o n\xE3o sai do lugar.</b> ${X.impede(c)}</p>${volta_(na)}` : '',
      comum = {
        ...evA,
        ...FR.ev(),
        ...(na || !sem() ? {} : evR),
        vf: () => ((aba = 0), na ? fechaRua() : X.dirigir()),
        vi: () => ((aba = 0), na ? fechaRua() : X.dirigir()),
        vsa: sai,
        mni: X.menuInicial,
        amg: () => X.sala.tela(() => tela()),
        vrv: () => X.estrada.revisao(() => tela()),
        vbk: () => BC.tela(() => tela()),
        vpn: () => PN.guardados(naSede(na), () => tela()),
        vmk() {
          if (!naSede(na)) return diz('A troca de empresa \xE9 na sede, na Rua Dr. Maruri. Guarde o caminh\xE3o no galp\xE3o.', 5);
          if (V.at) return diz('Termine o frete antes de trocar de empresa.', 4);
          ((V.emp = V.emp == 'coperdia' ? 'sadia' : 'coperdia'), (V.of = []), X.poe(X.C), X.guarda(), ef('torque'));
          tela(`<p><b>Agora voc\xEA puxa ra\xE7\xE3o para a ${V.emp == 'coperdia' ? 'Cop\xE9rdia' : 'Sadia'}.</b></p>`);
        },
        vem: () => X.empresa(() => tela()),
        vcb: () => (X.trocaCambio(), tela()),
        vl: () => ((V.mais = 0), vaRevenda()),
        vq() {
          const v = Math.min(V.parc, V.div);
          if (S.m < v) return diz(`Falta dinheiro. A parcela \xE9 de ${din(v)}.`, 3);
          ((S.m -= v), (V.div -= v), (V.ate = 4), X.guarda(), ef('moeda'), diz(V.div > 0 ? 'Parcela paga.' : 'D\xEDvida quitada!', 4), tela());
        },
      };
    if (V.at) {
      const o = V.at,
        erra = !serve(o.c, c, k);
      folha(
        `${aviso}${abas()}${aba == 1 ? tCam : aba == 2 ? tEmp : `${pres}${cartao(o, -1)}<p>${erra ? `<b>O ${c.nome} n\xE3o leva essa carga.</b> Volte para o caminh\xE3o do frete ou desista.` : o.st ? 'A carga j\xE1 est\xE1 no caminh\xE3o.' : 'Ainda falta carregar.'}</p>${X.sala.botao()}<button class="it" id="vd"><div><b>Desistir do frete</b><small>Paga multa de ${din(Math.round(o.pay * (o.st ? 0.3 : 0.1)))}</small></div></button>`}<div class="pe${na ? ' g2 tr' : ''}">${na ? '<button id="mni" class="l big">Menu inicial</button><button id="vsa" class="l big">Parar e sair</button>' : ''}<button id="vi" class="p big"${erra ? ' disabled' : ''}>${na ? 'Continuar' : 'Pegar a estrada'}</button></div>`,
      );
      let s = 0;
      ev({
        ...comum,
        vd(e) {
          const multa = Math.round(o.pay * (o.st ? 0.3 : 0.1));
          if (!s) return ((s = 1), (e.querySelector('b').textContent = 'Toque de novo para desistir'));
          ((S.m -= Math.min(Math.max(0, S.m), multa)), rua().descarrega(), (V.at = null), (V.of = []), X.guarda(), tela());
        },
      });
      return;
    }
    const onde = ponto();
    folha(
      `${aviso}${abas()}${aba == 1 ? tCam : aba == 2 ? tEmp : `${pres}${junto.lista().length ? junto.html() : ''}<div class="sec">Para ${c.nome}<small>at\xE9 ${ton(k.t)}</small></div>${V.of.map((o, i) => cartao(o, i, onde)).join('')}${X.sala.botao()}`}<div class="pe${na ? ' g2 tr' : ''}">${na ? '<button id="mni" class="l big">Menu inicial</button><button id="vsa" class="l big">Parar e sair</button>' : ''}<button id="vf" class="p big">Dirigir sem carga</button></div>`,
    );
    const h = { ...comum, ...junto.ev() };
    CARR.forEach((q, i) => {
      h['vc' + i] = () => {
        if (S.m < TROCA) return diz('Falta dinheiro para trocar a carroceria.', 3);
        ((S.m -= TROCA), (c.gr = i), nome(c), (V.of = []), X.poe(c), X.guarda(), ef('torque'), tela());
      };
    });
    V.of.forEach((o, i) => {
      h['f' + i] = () => {
        pega(o);
      };
    });
    ev(h);
  }
  /* ---------- frota ---------- */
  const BC = criaBanco({ folha, topo, ev, diz, din, ef, guarda: () => X.guarda(), grana: () => X.grana(), get S() { return X.S; } });
  const PN = criaPneus({ folha, topo, ev, diz, din, ef, guarda: () => X.guarda(), get S() { return X.S; }, get C() { return X.C; }, get estrada() { return X.estrada; } });
  const FR = criaFrota({
    folha, topo, ev, diz, din, nb, ef, rua, pt, CG, T, saude, conserto,
    esc: t => esc(t),
    get S() { return X.S; },
    naRua: () => X.naRua(),
    guarda: () => X.guarda(),
    grana: () => X.grana(),
    livre: () => X.naRua() && !X.calado(),
    barra: X.barra,
    tela: a => tela(a),
    get estrada() { return X.estrada; },
    vale: c => vale(c),
    vaRevenda: () => { X.S.vida.mais = 1; vaRevenda(); },
    sede() {
      const b = rua().base() || {};
      return { x: b.px ?? 17, z: b.pz ?? 0 };
    },
    arruma(c) {
      const n = revisado(c);
      for (const k in c) k in n || delete c[k];
      Object.assign(c, n);
    },
    // a melhor de tres cargas para este caminhao
    cargaPara(c, p) {
      vez = c;
      try {
        const k = T[c.mod],
          L = Object.keys(CG).filter(q => q != 'mud' && q != 'festa' && serve(q, c, k) && listas(q)[0].length && listas(q)[1].length),
          O = [];
        for (let i = 0; i < 12 && O.length < 2 && L.length; i++) { const o = oferta(pick(L), p); o && O.push({ ...o, vz: dist(pt(o.a), p) / 1e3 }); }
        return O.sort((a, b) => b.pay / (b.km + b.vz + 1.5) - a.pay / (a.km + a.vz + 1.5))[0] || null;
      } finally {
        vez = null;
      }
    },
    // troca: o jogador passa a dirigir este, e o dele vai para a frota
    assume(f) {
      const S = X.S, eu = X.C, L = S.vida.fr;
      if (S.vida.at) return;
      const i = S.carros.indexOf(eu);
      eu._l && (eu.lata = X.empacota(eu)), delete eu._l, delete eu._map;
      S.carros.splice(i, 1, f.c);
      const nc = f.c;
      ((f.c = eu), (f.v = null), (f.av = 0), (f.id = 'f' + Date.now().toString(36)));
      (delete S.vida.posR, (S.ativo = i), (S.vida.of = []), X.poe(nc), X.guarda(), ef('porta'), tela(`<p><b>Agora você dirige o ${nc.nome}.</b></p>`));
    },
  });
  /* ---------- mesmo frete com os amigos da sala ---------- */
  const esc = t => String(t).replace(/[&<>"']/g, q => '&#' + q.charCodeAt(0) + ';'),
    junto = {
      // o que veio da rede: carga,origem,destino
      le(f) {
        const [c, a, b] = String(f || '').split(',');
        return CG[c] ? { c, a: 'r:' + a, b: 'r:' + b } : { c: Object.keys(CG).find(k => CG[k].n == f) };
      },
      nome: f => (f ? (CG[junto.le(f).c] || {}).n || '' : ''),
      // um por frete diferente, com quem ja esta nele
      lista() {
        const S = X.S;
        if (!S || !S.vida || S.vida.at || S.vida.esc || !X.sala.on || !rua().MR.D || !cam()) return [];
        const M = new Map();
        for (const g of X.sala.gente.values()) {
          if (!g.i || !g.i.f) continue;
          const o = junto.le(g.i.f);
          if (!o.a || pt(o.a).falta || pt(o.b).falta || o.a == o.b) continue;
          M.has(g.i.f) ? M.get(g.i.f).q.push(g.i.n) : M.set(g.i.f, { ...o, q: [g.i.n] });
        }
        return [...M.values()].map(o => ({ ...o, ok: serve(o.c, X.C, cam()) }));
      },
      // que caminhao leva essa carga
      precisa(c) {
        const g = CG[c],
          l = CARR.filter(q => (g.b || '').includes(q.b)).map(q => q.n);
        (g.b || '').includes('m') && l.push('carroceria de madeira');
        (g.b || '').includes('c') && l.push('ca\xE7amba');
        g.cr && l.push('cavalinho com carreta');
        return l.length > 1 ? l.slice(0, -1).join(', ') + ' ou ' + l.at(-1) : l[0] || 'outro caminh\xE3o';
      },
      html() {
        const L = junto.lista();
        if (!L.length) return X.sala.on && X.S && X.S.vida && !X.S.vida.at ? '<div class="sec">Mesmo frete</div><p>Quando um amigo pegar um frete, ele aparece aqui para voc\xEA ir junto.</p>' : '';
        return `<div class="sec">Ir junto com os amigos</div>${L.map((o, i) => {
          const v = o.ok && conta(o.c, o.a, o.b, ponto(), 1);
          return `<button class="it" id="fj${i}" style="padding:12px"${o.ok ? '' : ' disabled'}><div><b>${CG[o.c].n} com ${esc(o.q.join(' e '))}</b><small>${pt(o.a).n} at\xE9 ${quem(o.b)}</small><small${o.ok ? '' : ' class="no"'}>${o.ok ? `${ton(v.t)} no seu caminh\xE3o, ${nb(v.km)} km. Chegando junto, 10% a mais` : `O seu caminh\xE3o n\xE3o leva. Precisa de ${junto.precisa(o.c)}`}</small></div>${o.ok ? `<b>${din(v.pay)}</b>` : ''}</button>`;
        }).join('')}`;
      },
      ev(antes = f => f()) {
        const h = {};
        junto.lista().forEach((o, i) => {
          o.ok && (h['fj' + i] = () => antes(() => pega(conta(o.c, o.a, o.b, ponto(), 1))));
        });
        return h;
      },
      // o amigo pegou ou largou um frete
      novo(i) {
        const S = X.S;
        if (!S || !S.vida || S.vida.at || S.vida.esc) return;
        i.f && junto.nome(i.f) && diz(`${i.n} pegou um frete: ${junto.nome(i.f).toLowerCase()}. Abra os fretes para ir junto.`, 6);
        document.getElementById('f0') && tela();
      },
    };
  function pega(o) {
    const V = X.S.vida,
      na = X.naRua();
    ((V.at = { ...o, st: 0, tempo: 0, dano: 0 }), (V.of = []), X.guarda(), ef('encaixa'));
    na ? (fechaRua(), diz(`Carregue em ${quem(o.a, 1)}. Siga a linha amarela.`, 6)) : X.dirigir();
  }
  function mecanica() {
    const S = X.S,
      ok = S.m >= MECA;
    (X.modo('lista'), topo('Mec\xE2nica \xE0 venda', bolso(S, din), () => (S.vida.box ? X.casa() : tela())));
    folha(
      `<h2>${din(MECA)}</h2><p>Oficina completa na beira da estrada, com box, p\xE1tio de carretas e guincho.</p><p>Comprando, voc\xEA conserta o pr\xF3prio caminh\xE3o, atende clientes, compra carros e faz prepara\xE7\xE3o.</p><div class="br"><i style="width:${Math.max(0, Math.min(100, (S.m / MECA) * 100))}%;background:var(--vd)"></i></div><div class="pe"><button id="vk" class="p big w"${ok ? '' : ' disabled'}>${ok ? 'Comprar a mec\xE2nica' : `Faltam ${din(MECA - S.m)}`}</button></div>`,
    );
    ev({
      vk() {
        if (S.m < MECA || S.vida.mec) return;
        ((S.m -= MECA), (S.vida.mec = 1), X.guarda(), ef('vitoria'), X.comprou());
      },
    });
  }
  // larga o caminhao onde esta e abre o resto: revenda, mecanico, ajustes
  function sai() {
    if (Math.abs(rua().pos.v) > 1.5) return diz('Pare o caminh\xE3o antes de sair dele.', 3);
    X.sairPara(() => {});
  }
  function fechaRua() {
    (folha(''), X.pausa(0));
  }
  function chegou() {
    const S = X.S,
      V = S.vida,
      o = V.at,
      g = CG[o.c],
      atr = o.prazo ? Math.max(0, o.tempo - o.prazo) : 0,
      bom = 1 - cl(o.dano, 0, 1),
      fa = atr ? cl(0.85 - atr / 400, 0.5, 0.85) : 1,
      jn = X.sala.mesmos(o, 1), // chegou com amigo no mesmo frete: 10% a mais para cada um
      pr = jn.length ? Math.round((o.pay * 0.1 * bom) / 10) * 10 : 0,
      paga = Math.round((o.pay * (0.4 + 0.6 * bom) * fa) / 10) * 10 + pr,
      est = cl(5 - Math.ceil(o.dano * 8 - 0.25) - (atr ? 1 + (atr > 90) : 0), 1, 5);
    ((S.m += paga), V.n++, (V.est += est), (V.ganho += paga), (V.at = null), (V.of = []));
    let div = '';
    if (V.div > 0 && --V.ate <= 0) {
      const p = Math.min(V.parc, V.div);
      V.ate = 4;
      if (S.m >= p) ((S.m -= p), (V.div -= p), (div = `<div class="ln"><span>Parcela do caminh\xE3o</span><b>- ${din(p)}</b></div>`), V.div <= 0 && (div += '<p><b>D\xEDvida quitada. O caminh\xE3o \xE9 todo seu.</b></p>'));
      else {
        const j = Math.round(p * 0.1);
        ((V.div += j), (div = `<p><b>Faltou dinheiro para a parcela.</b> Entrou ${din(j)} de juros na d\xEDvida.</p>`));
      }
    }
    div += BC.cobra() + PN.chega();
    const ct = X.estrada.fechaFrete(o, paga);
    const lib = Object.keys(T).find(m => T[m].n == V.n);
    (X.guarda(), X.grana(), ef('moeda'));
    tela(
      `<h2>Entregue: ${din(paga)}</h2><p>${'\u2605'.repeat(est)}${'\u2606'.repeat(5 - est)} ${o.dano > 0.03 ? `${Math.round(bom * 100)}% da carga chegou bem.` : 'A carga chegou inteira.'} ${atr ? `Atraso de ${relo(atr)}.` : o.prazo ? 'Dentro do prazo.' : ''}</p>${pr ? `<p><b>Chegou junto com ${esc(jn.join(' e '))}:</b> ${din(pr)} a mais, j\xE1 na conta.</p>` : ''}${ct}${div}${lib ? `<p><b>Liberou na loja:</b> ${X.nomeDe(lib)}.</p>` : ''}`,
    );
  }
  /* ---------- revenda: caminhao usado, visto de perto, com proposta e troca ---------- */
  const REV = 'Revenda de Caminh\xF5es',
    ANO = { f4000: [79, 90], fnm: [66, 72], p93: [91, 97], p93t: [91, 97], p93c: [92, 98], m1113b: [72, 86], m1113: [70, 86], fnm180: [72, 79], fnm210: [73, 79], jacare: [76, 81], s113: [91, 98] },
    media = c => saude(c) * 0.62 + X.notaLata(c) * 0.2 + ((X.estrada.estado(c)[0] + X.estrada.estado(c)[1]) / 2) * 0.18,
    vale = c => Math.round((T[c.mod].p * (0.3 + 0.5 * media(c))) / 500) * 500,
    fala = v => (v > 0.84 ? 'Caminh\xE3o de \xFAnico dono, sempre na revis\xE3o. \xC9 ligar e rodar.' : v > 0.7 ? 'Trabalhou direitinho. Tem uma coisinha ou outra para fazer.' : 'Est\xE1 cansado, mas o pre\xE7o \xE9 de quem quer vender.'),
    selo = v => (v > 0.84 ? 'Bem cuidado' : v > 0.7 ? 'Regular' : 'Cansado');
  function estoque() {
    const V = X.S.vida;
    // sempre tem inteiro no patio, um P 93 e um ou dois cavalos para sonhar
    const P93 = m => m == 'p93' || m == 'p93t',
      sor = f => Object.keys(T).filter(f).sort(() => R() - 0.5),
      faz = k => {
        const m = V.esc ? k[0] : k,
          q = V.esc ? k[1] : 0.66 + R() * 0.32,
          c = caminhao(m, q, cl(1.02 - q, 0.05, 0.4)),
          a = ANO[m];
        T[m].cav || T[m].b || (c.gr = V.esc ? 1 : (R() * 5) | 0);
        nome(c);
        ((c.dono = 'loja'), (c.ano = 1900 + a[0] + ((R() * (a[1] - a[0] + 1)) | 0)), (c.km = Math.round((1.05 - q) * 9e5 + 9e4 + R() * 5e4)));
        const e = X.estrada.poeEstado;
        e && e(c, cl(q - 0.1 + R() * 0.2, 0.3, 1), cl(q - 0.1 + R() * 0.2, 0.3, 1));
        const an = c.nome.match(/ \((\d{4})\)/);
        an && (c.ano = +an[1]);
        c.pr = Math.round((T[m].p * (0.5 + 0.56 * q) * (0.95 + R() * 0.12)) / 500) * 500;
        V.esc && (c.pr = k[2] || Math.min(c.pr, 59e3));
        c.pi = 0; // propostas ja feitas
        return c;
      };
    if (V.lj && V.lj.c.length && V.n - V.lj.n < 4) {
      // vendeu o P 93, ou o patio e de antes: chega outro
      if (!V.esc && !V.lj.c.some(c => P93(c.mod))) (V.lj.c.push(faz(sor(P93)[0])), X.guarda());
      return V.lj.c;
    }
    const ms = V.esc ? PRIM : [sor(P93)[0], ...sor(m => !T[m].cav && !P93(m) && m != 'm1113b').slice(0, 2), ...sor(m => T[m].cav).slice(0, 2), 'm1113b'];
    V.lj = { n: V.n, c: ms.map(faz) };
    X.guarda();
    return V.lj.c;
  }
  // cavalo so depois de rodar bastante, nem a vista
  const preso = c => !!T[c.mod].cav && X.S.vida.n < T[c.mod].n;
  // oficina da beira da estrada: 15% mais cara que a da sede
  const MAIS = 1.15;
  function oficina(o, aviso = '') {
    const S = X.S, c = X.C, v = Math.round((conserto(c) * MAIS) / 10) * 10, ok = saude(c) > 0.93 && !X.impede(c), pct = i => Math.round(X.estrada.estado(c)[i] * 100) + '%',
      eu = a => oficina(o, a), sai = () => ((X.estrada.taxa = 1), X.dirigir());
    X.modo('lista');
    X.vista();
    X.estrada.taxa = MAIS;
    topo(o.n, bolso(S, din), sai);
    folha(
      `${aviso}${X.impede(c) ? `<p><b>O caminhão não sai do lugar.</b> ${X.impede(c)}</p>` : ''}<div class="sec">${c.nome}</div><button class="it" id="ofr"><div><b>Óleo, lona e pneu</b><small>Pneu ${pct(0)}, lona ${pct(1)}, óleo ${pct(2)}</small></div></button><button class="it" id="ofm"${ok ? ' disabled' : ''}><div><b>Consertar motor e câmbio</b><small>Motor em ${Math.round(saude(c) * 100)}%.${ok ? ' Está em ordem.' : S.m < v ? ' O que faltar vira dívida.' : ''}</small></div><b>${ok ? '' : din(v)}</b></button><div class="sec">Visual</div><button class="it" id="ofc"><div><b>Pintura e visual</b><small>Cor, faixa, para-choque, luzes, antena e frase</small></div></button><button class="it" id="ofe"><div><b>Feixe de molas e rabeta</b><small>Molas mais fortes e altura da traseira</small></div></button><div class="pe"><button id="ofv" class="p big w">Voltar para a estrada</button></div>`,
    );
    ev({
      ofr: () => X.estrada.revisao(() => eu()),
      ofm() {
        const n = revisado(c), pg = Math.min(Math.max(0, S.m), v);
        ((S.m -= pg), (S.vida.div += v - pg));
        (S.carros.splice(S.carros.indexOf(c), 1, n), X.poe(n), X.guarda(), X.grana(), ef('torque'), eu(`<p><b>Motor e câmbio prontos.</b> ${v > pg ? `${din(v - pg)} foram para a dívida.` : ''}</p>`));
      },
      ofc: () => X.visual(() => eu(), 'cor'),
      ofe: () => (X.vista(1.5), X.visual(() => eu(), 'mola')),
      ofv: sai,
    });
  }
  function revenda(aviso = '') {
    X.calaMsg();
    const S = X.S,
      V = S.vida,
      L = estoque(),
      meu = S.carros.find(c => c.dono == 'meu' && T[c.mod]);
    V.ir = null;
    X.modo('lista');
    meu && X.C !== meu && X.poe(meu);
    V.esc && !X.C && X.poe(L[0]);
    V.esc ? topo('Seu primeiro caminh\xE3o', `${din(S.m)} para gastar`, X.inicio) : topo('Revenda de caminh\xF5es', bolso(S, din), () => X.casa());
    folha(
      `${aviso}${V.esc ? '<p>Os <b>R$ 60 mil</b> s\xE3o emprestados. O que sobrar da compra fica no seu bolso. Toque num caminh\xE3o para ver de perto.</p>' : ''}${meu ? `<p>O vendedor olhou o seu ${meu.nome} e avalia em <b>${din(vale(meu))}</b> na troca. Caminh\xE3o revisado vale mais.</p>` : ''}${L.map((c, i) => `<button class="it" id="rv${i}" style="padding:12px"><div><b>${c.nome.replace(/ \(\d+\)/, '')}, ${c.ano}</b><small>${Math.round(c.km / 1e3)} mil km. ${selo(saude(c))}. Leva ${T[c.mod].t} t.</small>${preso(c) ? `<small class="no"><b>Cavalo: libera com ${T[c.mod].n} fretes.</b></small>` : ''}</div><b>${din(c.pr)}</b></button>`).join('')}<div class="pe"><button id="rs" class="l big w">${V.esc ? 'Ver os outros come\xE7os' : 'Sair da revenda'}</button></div>`,
    );
    const h = { rs: () => (V.esc ? X.inicio() : X.casa()) };
    L.forEach((c, i) => (h['rv' + i] = () => ficha(c, meu)));
    ev(h);
  }
  function ficha(c, meu0, aviso = '') {
    X.calaMsg();
    const mais = !!meu0 && !!X.S.vida.mais, // comprar mais um, sem dar o seu na troca
      meu = mais ? null : meu0,
      S = X.S,
      V = S.vida,
      q = T[c.mod],
      e = X.estrada.estado(c),
      tr = meu ? vale(meu) : 0,
      falta = Math.max(0, c.pr - tr),
      ent = Math.round((falta * 0.3) / 100) * 100,
      fin = V.n >= q.n,
      pr = preso(c);
    X.C !== c && X.poe(c);
    topo(c.nome.replace(/ \(\d+\)/, ''), `${c.ano}, ${Math.round(c.km / 1e3)} mil km`, () => revenda());
    folha(
      `${aviso || `<p>\u201C${fala(saude(c))}\u201D</p>`}${meu0 && FR.F().length < FR.MAXF ? `<div class="op" style="margin-bottom:12px"><button class="it${mais ? '' : ' on'}" id="tc0"><div><b>Trocar pelo meu</b></div></button><button class="it${mais ? ' on' : ''}" id="tc1"><div><b>Comprar mais um</b></div></button></div>` : ''}<p>${q.d} At\xE9 <b>${ton(q.t)}</b>.</p><div class="cd"><div>${X.barra('Motor', X.notaMotor(c))}</div><div>${X.barra('Lataria', X.notaLata(c))}</div><div>${X.barra('Pneus', e[0])}</div><div>${X.barra('Freio', e[1])}</div></div><div class="ln"><span>Pre\xE7o</span><b>${din(c.pr)}</b></div>${meu ? `<div class="ln"><span>Seu ${meu.nome} na troca</span><b style="white-space:nowrap">-\u00a0${din(tr).replace(' ', '\u00a0')}</b></div>` : ''}${meu ? `<div class="ln"><span>${c.pr >= tr ? 'Diferen\xE7a' : 'Voc\xEA recebe'}</span><b>${din(Math.abs(c.pr - tr))}</b></div>` : `<div class="ln"><span>Sobra no bolso</span><b>${din(Math.max(0, S.m - c.pr))}</b></div>`}${c.pr > tr && fin ? `<div class="ln"><span>Financiado: fica devendo</span><b>${din(V.div + falta - ent)}</b></div><div class="ln"><span>Nova parcela</span><b>${din(Math.max(3e3, Math.ceil((V.div + falta - ent) / 12 / 500) * 500))}</b></div>` : ''}<div class="g2" style="margin:10px 0"><button id="fr" class="l">Ligar o motor</button><button id="fo" class="l"${c.pi > 1 ? ' disabled' : ''}>${c.pi > 1 ? 'Pre\xE7o fechado' : 'Fazer proposta'}</button></div><div class="pe${V.esc || pr ? '' : ' g2'}"><button id="fv" class="p big${V.esc || pr ? ' w' : ''}"${pr ? ' disabled' : ''}>${pr ? `Libera com ${q.n} fretes. Voc\xEA fez ${V.n}` : V.esc ? 'Comprar' : c.pr > tr ? '\xC0 vista' : 'Trocar'}</button>${c.pr > tr && !V.esc && !pr ? `<button id="ff" class="big"${fin ? '' : ' disabled'}>${fin ? `Entrada ${din(ent)}` : `Financia com ${q.n} fretes`}</button>` : ''}</div>`,
    );
    let s = '';
    const fecha = (k, pg, div) => b => {
      if (pr) return;
      if (V.at) return diz('Termine o frete antes de trocar de caminh\xE3o.', 4);
      if (S.m < pg) return diz(`Falta ${din(pg - S.m)}.`, 4);
      if (s != k) return ((s = k), (b.textContent = 'Toque para fechar'));
      ((S.m -= pg), (V.div += div));
      div > 0 && ((V.parc = Math.max(3e3, Math.ceil(V.div / 12 / 500) * 500)), (V.ate = 4));
      c.dono = 'meu';
      for (const w of ['pr', 'pi']) delete c[w];
      V.lj.c.splice(V.lj.c.indexOf(c), 1);
      const pri = V.esc;
      pri && (delete V.esc, (V.lj = null));
      if (mais) {
        c._l && (c.lata = X.empacota(c)), delete c._l, delete c._map;
        const f = FR.entra(c);
        ((V.mais = 0), X.poe(meu0), X.guarda(), X.grana(), ef('vitoria'));
        return FR.ficha(f, `<p><b>Negócio fechado.</b> O ${c.nome} está na sede, esperando um motorista.${div > 0 ? ` Ficaram ${din(div)} para pagar em parcelas.` : ''}</p>`);
      }
      const i = meu ? S.carros.indexOf(meu) : -1;
      i >= 0 ? S.carros.splice(i, 1, c) : S.carros.unshift(c);
      ((S.ativo = S.carros.indexOf(c)), (V.of = []), X.poe(c), X.guarda(), X.grana(), ef('vitoria'));
      tela(`<p><b>Neg\xF3cio fechado.</b> O ${c.nome} \xE9 seu.${div > 0 ? ` Ficaram ${din(div)} para pagar em parcelas.` : pri ? ` Sobraram ${din(S.m)} no bolso.` : ''}</p>`);
    };
    ev({
      fr: () => X.ronco(),
      fo: () => proposta(c, meu0),
      tc0: () => ((V.mais = 0), ficha(c, meu0)),
      tc1: () => ((V.mais = 1), ficha(c, meu0)),
      fv: fecha('v', c.pr - tr, 0),
      ff: fecha('f', ent, falta - ent),
    });
  }
  function proposta(c, meu) {
    X.calaMsg();
    const v = k => Math.round((c.pr * (1 - k)) / 100) * 100,
      O = [0.05, 0.1, 0.18];
    topo('Proposta', c.nome, () => ficha(c, meu));
    folha(`<p>Ele pede <b>${din(c.pr)}</b>. Quanto voc\xEA oferece?</p>${O.map((k, i) => `<button class="it" id="po${i}" style="padding:12px"><div><b>${din(v(k))}</b><small>${['Dif\xEDcil ele recusar.', 'Pode ser que aceite.', 'Ele pode se ofender.'][i]}</small></div></button>`).join('')}`);
    const h = {};
    O.forEach((k, i) => {
      h['po' + i] = () => {
        c.pi++;
        // caminhao cansado da mais margem
        const ch = [0.85, 0.5, 0.18][i] + (0.84 - saude(c)) * 0.8,
          ok = R() < ch;
        let t;
        if (ok) ((c.pr = v(k)), (c.pi = 2), (t = `\u201CFechado. Fica ${din(c.pr)} e n\xE3o se fala mais nisso.\u201D`), ef('moeda'));
        else if (i == 2) ((c.pi = 2), (t = '\u201CA\xED voc\xEA quer que eu d\xEA o caminh\xE3o. O pre\xE7o \xE9 esse.\u201D'), ef('erro'));
        else ((c.pr = v(k * 0.4)), (t = `\u201CN\xE3o d\xE1. O melhor que eu fa\xE7o \xE9 ${din(c.pr)}.\u201D`));
        (X.guarda(), ficha(c, meu, `<p>${t}</p>`));
      };
    });
    ev(h);
  }
  // leva ate la dirigindo: marca no GPS
  function vaRevenda() {
    if (!cam()) return revenda();
    const V = X.S.vida;
    V.ir = 'r:rev';
    X.guarda();
    X.naRua() ? fechaRua() : X.dirigir();
    diz('A revenda est\xE1 marcada no GPS. Fica perto da mec\xE2nica.', 6);
  }
  return {
    // carreira do tempo do mapa antigo: passa para Concordia
    migra(S) {
      const V = S.vida;
      if (!V || V.mapa) return;
      V.mapa = 1;
      V.at && !/^r:/.test(V.at.a) && ((V.at = null), (V.avm = 1));
      (V.of = []), (V.ir = null), delete V.pos;
    },
    INI,
    inicia,
    boas,
    novo,
    revenda,
    junto,
    frota: FR,
    sem,
    voltarRua: fechaRua,
    pausar: v => X.pausa(v),
    mecanica,
    oficina,
    visual: (v, p) => X.visual(v, p),
    caminhao,
    tela,
    chegou,
    CG,
    T,
    get cap() {
      return cam();
    },
    // o que a rua precisa saber da viagem
    viagem() {
      const k = cam();
      if (!X.S.vida || !k) return null;
      return {
        cav: k.cav,
        get sem() {
          return sem();
        },
        get fr() {
          const o = X.S.vida.at;
          return o && serve(o.c, X.C, k) ? o : null;
        },
        cg: o => CG[o.c],
        abre: () => tela(),
        chegou,
        get ir() {
          return X.S.vida.at ? null : X.S.vida.ir;
        },
        porta(x, z) {
          const b = rua().base();
          if (b && rua().MR.roca.em(x, z) == b.f) return rua().pos.km > 60 ? { t: 'Guardar no galp\xE3o', f: () => X.sairPara(() => {}) } : null;
          const o = LU().borrs.find(q => Math.hypot(x - q.x, z - q.z) < q.r);
          if (o) return { t: o.ad ? 'Falar com o Adelar' : 'Parar na borracharia', f: () => (X.pausa(1), PN.loja(o.ad ? 'Borracharia do Adelar' : o.n, o.ad, fechaRua)) };
          const m = LU().ofics.find(q => Math.hypot(x - q.x, z - q.z) < q.r);
          if (m) return { t: 'Entrar na oficina', f: () => X.oficinaEstrada({ n: m.n }) };
          const p = pt('r:rev');
          if (Math.hypot(x - p.x, z - p.z) > p.r) return null;
          return { t: 'Entrar na revenda', f: () => (X.S.vida.at ? diz('Entregue a carga antes de negociar o caminh\xE3o.', 4) : X.sairPara(() => revenda())) };
        },
        pausar: v => X.pausa(v),
        carregou(o) {
          (X.guarda(), diz(`${CG[o.c].n} no caminh\xE3o, ${ton(o.t)}. Agora ele freia mais longe e sobe mais devagar.`, 7));
        },
      };
    },
  };
}

import { emS, BICA, DOCA } from './planta.js';
import { VAGA } from './firmas.js';

/* Lugares de carga e descarga do mapa novo. Todo nome comeca com "r:", e assim o jogo sabe em que
   mapa o frete acontece. Granja e firma: numero do lote; o resto fica em lugar fixo da cidade. */
const LOJA = [
  ['caita', 'Caitá Supermercados'], ['passa', 'Passarela Center'], ['scop', 'Super Copérdia'], ['nacoes', 'Supermercado Nações'], ['xtra', 'Xtra Mercado'],
  ['luca', 'Rede Luca 10 / Concórdia - SC', 'Rede Luca'], ['melo', 'Melo Supermercado'], ['constr', 'Casa da Construção'], ['agro', 'Agropecuária Agroaves'],
  ['hotel', 'Hotel Alvorada'], ['embrapa', 'Embrapa Suínos e Aves', 'Embrapa'], ['prod', 'Casa do produtor Rural', 'Casa do Produtor'], ['luz', 'Solar Materiais Elétricos'],
  // cidades em volta
  ['msea', 'Supermercado Copérdia', 'Supermercado Copérdia', 'Seara'], ['csea', 'Casa de Carnes Dalle Laste', 0, 'Seara'], ['mita', 'Fruteira e Atacado La Tierra', 'Atacado La Tierra', 'Itá'], ['hita', 'Ita Park Hotel', 'Itá Park Hotel', 'Itá'],
  ['mara', 'Mercado Rauschkolb', 0, 'Arabutã'], ['cara', 'Coperdia', 'Copérdia', 'Arabutã'], ['aara', 'Agropecuária Pampa - Arabutã', 'Agropecuária Pampa', 'Arabutã'], ['mper', 'Mercado Dona Ana', 0, 'Peritiba'], ['cper', 'SORDI Materiais de Construção', 'Sordi Materiais', 'Peritiba'],
  ['mcas', 'Supermercado Schranck', 0, 'Castello Branco'], ['msan', 'Vargas Supermercado', 0, 'Santo Antônio'], ['mpla', 'Mercado Planalto', 0, 'Planalto'],
];
const hy = Math.hypot;

export function criaLugares(MR) {
  let L = null, // id -> lugar
    G = null, // tipo de lote -> ids
    B = null,
    MESA = null;
  const mede = new Map();

  function monta() {
    if (L || !MR.D) return !!L;
    L = new Map();
    G = {};
    B = [];
    const RO = MR.roca;
    for (const f of RO.F) {
      const id = 'r:' + f.i,
        firma = f.t > 3,
        [u, v, r] = firma ? VAGA[f.t - 4] : f.t == 3 ? [6, 12, 17] : [f.t == 1 ? -12 : f.t == 2 ? 4 : -18, 11, 22],
        [x, z] = RO.mundo(f, u, v),
        [px, pz] = RO.mundo(f, f.ac, -f.g);
      L.set(id, { x, z, r, n: f.t == 3 ? (/^Capela/.test(f.n) ? f.n : 'Comunidade ' + f.n) : f.n, li: f.li || '', mc: f.mc, terra: firma && f.t != 7 ? 0 : 1, nx: f.vx, nz: f.vz, fs: 5.2, px, pz, granja: f.t < 3 ? 1 : 0, mat: f.mat, ch: (MR.D.ch || [])[f.i] || 0 });
      if (f.t == 1) {
        const [X, Z] = RO.mundo(f, -37, 15.6);
        L.get(id).rp = { x: X, z: Z, r: 5, re: [-f.vx, -f.vz] };
      }
      (G[f.t] ||= []).push(id);
      if (f.t == 4 || f.t == 16) for (const a of f.t == 4 ? [-9, 0, 9] : [7, 16, 25]) for (const b of [1.4, 10.2, 19.4]) { const [X, Z] = RO.mundo(f, a, b); B.push({ x: X, z: Z }); }
    }
    const fixo = (id, n, p, r, mc, o) => L.set('r:' + id, { x: p[0], z: p[1], r, n, mc, li: '', terra: 0, ...o });
    // o GPS vai ate o portao; la dentro quem guia e a seta
    const PT = { px: emS(20, -50)[0], pz: emS(20, -50)[1] };
    fixo('exp', 'Expedição da Sadia', emS(232, 131), 19, 'S');
    // encosta de ré: re = para onde a frente do caminhão olha
    {
      const a = emS(DOCA[1], 129), b = emS(DOCA[1], 130);
      fixo('doca', "Doca da caixa d'água, Sadia", a, 6.5, 'S', { re: [b[0] - a[0], b[1] - a[1]] });
    }
    fixo('aba', 'Abatedouro da Sadia', emS(262, -74), 24, 'S', PT);
    fixo('rs', 'Rações Sadia', emS(BICA.x[1], BICA.z), 13, 'S', PT);
    if (MR.D.fab) {
      const [X, Z, a, b] = MR.D.fab;
      fixo('rc', 'Rações Copérdia', [X + 41 * a - 21.5 * b, Z + 41 * b + 21.5 * a], 12.5, 'C');
    }
    for (const [id, n, curto, li] of LOJA) {
      const b = MR.predio(n);
      b && fixo(id, curto || n, MR.margem(b.x, b.z), 15, '', { li: li || '' });
    }
    // posto da cidade: abastece na frente dele
    for (const b of MR.predios(/Posto\b|^Shell$|^Ipiranga$/)) { const [x, z] = MR.margem(b.x, b.z); B.push({ x, z }); }
    MESA = mesa();
    return true;
  }

  // de onde sai e para onde vai cada carga
  function mesa() {
    const g = (...t) => t.flatMap(k => G[k] || []).filter(ok),
      ok = id => L.has(id),
      mat = v => g(1).filter(id => !!L.get(id).mat == !!v),
      c = (...q) => q.map(k => 'r:' + k).filter(ok),
      merc = c('caita', 'passa', 'scop', 'nacoes', 'xtra', 'luca', 'melo', 'msea', 'csea', 'mita', 'mara', 'mper', 'mcas', 'msan', 'mpla'),

      RA = c('rs', 'rc'),
      m = {
        racao: [c('rs', 'rs', 'rc'), g(0, 1, 2)],
        soja: [g(6), c('rc')],
        milho: [[...g(6), ...g(2)], RA],
        sorgo: [[...g(2), ...g(6)], RA],
        trigo: [g(6), c('rc')],
        farelo: [[...c('rc'), ...g(6)], [...c('rs', 'rs'), ...g(1)]],
        farinha: [g(12), RA],
        osso: [[...g(17, 17), ...g(5)], g(12)],
        morto: [g(1, 0), g(12)],
        marav: [g(7), g(0)],
        cama: [g(0), g(2, 3)],
        tora: [g(7), [...g(7), ...c('constr', 'cper')]],
        cong: [c('exp', 'doca', 'doca'), [...merc, ...g(4, 11), ...c('hotel', 'hita')]],
        carne: [g(5), [...merc, ...g(4), ...c('hotel', 'hita')]],
        embut: [c('exp', 'doca'), [...merc, ...g(4, 11)]],
        geral: [[...g(11), ...c('luz')], [...c('scop', 'constr', 'agro', 'luz', 'prod', 'exp', 'cara', 'cper', 'aara', 'msea', 'mita'), ...g(10)]],
        adubo: [c('rc', 'agro', 'prod', 'cara', 'aara'), g(2, 3, 6)],
        calc: [c('rc', 'prod'), g(2, 3)],
        matriz: [c('embrapa'), g(1)],
        festa: [c('exp'), g(3)],
        pinto: [g(8), g(0)],
        ovos: [g(0).filter((_, i) => i % 4 == 1), g(8)],
        saco: [RA, g(1, 2)],
        mud: [[...c('hotel', 'scop'), ...g(3)], [...g(3), ...c('luz')]],
        frango: [g(0), c('aba')],
        // maternidade cria o leitao; a granja de engorda recebe e depois manda para o abate
        leitao: [mat(1), mat(0)],
        suino: [mat(0), [...c('aba'), ...g(5)]],
        leite: [g(2), g(10)],
      };
    // bicho e racao respeitam a empresa da granja
    m.combina = (k, a, b) => {
      const A = L.get(a), D = L.get(b);
      if (/^(racao|farelo|saco|suino|leitao)$/.test(k)) return !D.granja && !A.granja ? !(A.mc && D.mc && A.mc != D.mc) : A.mc == D.mc;
      return 1;
    };

    return m;
  }

  // caminho medido de um destino para tudo; guarda os ultimos
  function campo(p) {
    const k = Math.round(p.x) + ',' + Math.round(p.z);
    if (!mede.has(k)) {
      mede.size > 5 && mede.delete(mede.keys().next().value);
      mede.set(k, MR.mede(p.x, p.z));
    }
    const c = mede.get(k); // o usado agora vai para o fim da fila
    (mede.delete(k), mede.set(k, c));
    return c;
  }
  return {
    monta,
    ponto: id => (monta() && L.get(id == 'r:rev' ? (G[9] || [])[0] : id)) || { x: 17, z: 0, r: 15, n: 'Lugar desconhecido', falta: 1 },
    // rapido, para escolher; e o de verdade, pela estrada
    perto: (a, b) => hy(a.x - b.x, a.z - b.z) * 1.35,
    // pontos da estrada de a ate b: [x, z, 1 se for de chao]
    caminho(a, b) {
      const c = campo(b),
        o = [];
      let i = MR.no(a.x, a.z);
      for (let n = 0; i >= 0 && n < 9999; i = c.nx[i], n++) {
        const [x, z] = MR.pt(i);
        o.push([x, z, 0]);
      }
      for (let k = 1; k < o.length; k++) {
        const q = MR.olha((o[k][0] + o[k - 1][0]) / 2, (o[k][1] + o[k - 1][1]) / 2, 1);
        ((o[k][3] = q.b && q.b.r), (o[k][2] = q.b && q.b.r.t ? 1 : 0));
      }
      o[1] && ((o[0][3] = o[1][3]), (o[0][2] = o[1][2]));
      return o;
    },
    metros(a, b) {
      const c = campo(b),
        i = MR.no(a.x, a.z);
      return c.c[i] < 1e8 ? c.m[i] + hy(a.x - MR.pt(i)[0], a.z - MR.pt(i)[1]) : hy(a.x - b.x, a.z - b.z) * 1.35;
    },
    mesa: () => (monta() ? MESA : null),
    get postos() {
      return monta() ? [...(G[4] || []), ...(G[16] || [])].map(id => L.get(id)) : [];
    },
    // onde trocam pneu: as da beira da estrada e a do Adelar
    get borrs() {
      return monta() ? [...(G[15] || []), ...(G[16] || [])].map(id => ({ ...L.get(id), ad: (G[16] || []).includes(id) ? 1 : 0 })) : [];
    },
    // oficinas da beira da estrada
    get ofics() {
      return monta() ? (G[18] || []).map(id => L.get(id)) : [];
    },
    get bombas() {
      return monta() ? B : [];
    },
    get ids() {
      return monta() ? [...L.keys()] : [];
    },
    // a comunidade e a firma tem tipo; serve para nota e placa
    tipo: G_ => G[G_] || [],
  };
}

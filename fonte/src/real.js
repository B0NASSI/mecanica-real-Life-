import { DIESEL, DIANT, PRECO, INJ, NCIL, TDZ, FALHAS } from './dados.js';

const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
const R = Math.random;
const pick = a => a[(R() * a.length) | 0];
/* peca paralela ou usada gasta mais rapido que a original */
const dura = (c, k) => ({ p: 1.7, u: 2.8 })[c.qp && c.qp[k]] || 1;
const DENT = t => /^(quatro|mpi|ohc|cinco)$/.test(t);
const ATROPELA = t => t == 'cinco';
const VENTEL = t => /^(quatro|mpi|ohc|cinco)$/.test(t);
const CARDA = t => t == 'seis' || t == 'injet' || DIESEL(t);
const NG = {
  besouro: 4,
  kombi: 4,
  opala: 4,
  caravan: 4,
  omega: 5,
  suprema: 5,
  kadett: 5,
  f147: 4,
  corcel: 4,
  delrey: 5,
  belina: 5,
  palio: 5,
  marea: 5,
  mareaw: 5,
  jacare: 10,
  s113: 10,
  p93: 10,
  p93c: 10,
  p93t: 10,
  fnm: 8,
  fnm180: 8,
  fnm210: 8,
  m1113: 5,
  m1113b: 5,
  f4000: 4,
  valmet: 8,
};
let modo = () => 0;
const defModo = f => {
  modo = f;
};
const real = c => !!(c && (modo() || (c.ped && c.ped.real)));
const media = c => {
  const v = Object.values(c.p || {});
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0.9;
};
function rl(c) {
  if (c.rl) return c.rl;
  const cli = c.dono == 'cliente',
    q = cli ? 0.9 : cl(media(c), 0.3, 1),
    v = k => cl(q + (R() - 0.5) * (cli ? 0.12 : k), cli ? 0.72 : 0.1, 1),
    n = NG[c.mod] || 4;
  return (
    (c.km = c.km || Math.round((cli ? 6e4 + R() * 8e4 : 25e3 + (1 - q) * 19e4 + R() * 2e4) / 10) * 10),
    (c.rl = {
      dent: { v: v(0.5), d: 0, rot: 0 },
      cx: {
        sinc: Array.from({ length: n }, () => v(0.4)),
        rol: v(0.4),
        garfo: v(0.3),
        cp: v(0.3),
        sat: v(0.3),
        homo: v(0.4),
        folga: cl(0.15 + (R() - 0.5) * (1 - q) * 0.12, 0.08, 0.4),
        oleo: v(0.4),
        off: {},
      },
      sus: { bucha: v(0.4), pivo: v(0.4), term: v(0.4), rolr: v(0.4), pneu: v(0.5) },
      el: {
        fus: { ign: 1, far: 1, lan: 1, ven: 1 },
        lam: { fe: 1, fd: 1, le: 1, ld: 1, pe: 1, pd: 1 },
        ter: { motor: v(0.3) > 0.4 ? 1 : 0.4, farol: 1, tras: 1 },
        chi: { ig: 1, fe: 1, fd: 1, tr: 1, ve: 1 },
      },
    })
  );
}
const SUS = ['bucha', 'pivo', 'term', 'rolr', 'pneu'];
const CX = ['rol', 'garfo', 'cp', 'sat', 'homo'];
const susReal = SUS;
function valR(c, k) {
  const m = /^sinc(\d+)$/.exec(k);
  if (!m && !SUS.includes(k) && !CX.includes(k) && !/^(dent|cxoleo|folga|el_\w+)$/.test(k)) return null;
  const r = rl(c);
  if (m) return r.cx.off['sinc' + m[1]] ? 0 : (r.cx.sinc[m[1] - 1] ?? 1);
  if (SUS.includes(k)) return r.sus[k];
  if (CX.includes(k)) return r.cx.off[k] ? 0 : r.cx[k];
  if (k == 'dent') return r.dent.rot ? 0 : r.dent.d ? 0.3 : r.dent.v;
  if (k == 'cxoleo') return r.cx.oleo;
  if (k == 'folga') return folgaOk(r.cx.folga) ? 1 : 0.3;
  const [, g, i] = k.split('_');
  return r.el[g][i];
}
const folgaOk = f => f >= 0.12 && f <= 0.2;
function nomeR(c, k) {
  const m = /^sinc(\d+)$/.exec(k);
  if (m) return `Anel sincronizador da ${m[1]}\xAA`;
  const e = {
    el_fus_ign: DIESEL(c.t) ? 'Fus\xEDvel do solenoide da bomba' : 'Fus\xEDvel da igni\xE7\xE3o',
    el_fus_far: 'Fus\xEDvel do farol',
    el_fus_lan: 'Fus\xEDvel das lanternas',
    el_fus_ven: 'Fus\xEDvel da ventoinha',
    el_ter_motor: 'Aterramento do motor',
    el_ter_farol: 'Aterramento dos far\xF3is',
    el_ter_tras: 'Aterramento traseiro',
    el_chi_ig: DIESEL(c.t) ? 'Fio do solenoide da bomba' : 'Fio da igni\xE7\xE3o',
    el_chi_fe: 'Fio do farol esquerdo',
    el_chi_fd: 'Fio do farol direito',
    el_chi_tr: 'Fio das lanternas',
    el_chi_ve: 'Fio da ventoinha',
    el_lam_fe: 'L\xE2mpada do farol esquerdo',
    el_lam_fd: 'L\xE2mpada do farol direito',
    el_lam_le: 'L\xE2mpada da lanterna esquerda',
    el_lam_ld: 'L\xE2mpada da lanterna direita',
    el_lam_pe: 'L\xE2mpada do freio esquerda',
    el_lam_pd: 'L\xE2mpada do freio direita',
  };
  return (
    {
      dent: 'Correia dentada',
      rol: 'Rolamentos do c\xE2mbio',
      garfo: 'Garfos e trambulador',
      cp: CARDA(c.t) ? 'Coroa e pinh\xE3o do diferencial' : 'Coroa e pinh\xE3o',
      sat: CARDA(c.t) ? 'Sat\xE9lites do diferencial' : 'Sat\xE9lites e planet\xE1rias',
      homo:
        c.mod == 'valmet'
          ? 'Cruzeta da tomada de for\xE7a'
          : DIANT(c.t)
            ? 'Juntas homocin\xE9ticas'
            : c.t == 'boxer'
              ? 'Trizetas dos semieixos'
              : 'Cruzetas do card\xE3',
      cxoleo: '\xD3leo do c\xE2mbio',
      folga: 'Folga da coroa',
      bucha: 'Buchas da suspens\xE3o',
      pivo: 'Piv\xF4s',
      term: 'Terminais de dire\xE7\xE3o',
      rolr: 'Rolamentos de roda',
      pneu: 'Pneus',
    }[k] || e[k]
  );
}
Object.assign(PRECO, {
  '#dent': 90,
  '#sinc': 150,
  '#rol': 210,
  '#garfo': 140,
  '#cp': 620,
  '#sat': 330,
  '#homo': 260,
  '#cxoleo': 70,
  '#folga': 60,
  '#bucha': 120,
  '#pivo': 150,
  '#term': 110,
  '#rolr': 160,
  '#pneu': 520,
  '#el_fus_ign': 20,
  '#el_fus_far': 20,
  '#el_fus_ven': 20,
  '#el_ter_motor': 50,
  '#el_ter_farol': 50,
  '#el_chi_ig': 80,
  '#el_chi_fe': 60,
  '#el_chi_fd': 60,
  '#el_chi_tr': 60,
  '#el_chi_ve': 60,
  '#el_lam_fe': 30,
  '#el_lam_fd': 30,
  '#el_lam_pe': 20,
});
const PREL = { fus: 4, lam: 18, ter: 0, chi: 12 };
function luz(c, k) {
  const e = rl(c).el,
    b = c.bat > 0.15 ? 1 : 0,
    f = (a, l, t, h) => b * a * Math.sqrt(Math.max(0, l * (t < 0.5 ? 0.35 : 1) * (h < 0.05 ? 0 : h < 0.9 ? 0.5 : 1)));
  return k == 'fe' || k == 'fd'
    ? f(e.fus.far, e.lam[k], e.ter.farol, e.chi[k])
    : f(k[0] == 'p' ? 1 : e.fus.lan, e.lam[k], e.ter.tras, e.chi.tr);
}
function estR(c, E) {
  if (!real(c)) return E;
  const r = rl(c),
    d = r.dent,
    e = r.el;
  if (DENT(c.t)) {
    if ((d.rot && (E.semComp = 1), d.emp && !d.rot)) for (const k of E.cil) k.comp = Math.min(k.comp, 0.12);
    if (d.rot) for (const k of E.cil) ((k.comp *= 0.1), INJ(c.t) || (k.faisca = 0));
    else if (d.d) {
      const f = [1, 0.7, 0.5, 0.2, 0.08][Math.min(4, Math.abs(d.d))];
      for (const k of E.cil) k.comp *= f;
      (INJ(c.t) || (E.ponto -= d.d * 4), (E.foraDent = d.d));
    }
  }
  const ig = e.fus.ign * (e.chi.ig < 0.05 ? 0 : 1);
  return (
    ig || (E.bobina = 0),
    e.ter.motor < 0.5 && (E.bateria = Math.min(E.bateria, 0.24)),
    VENTEL(c.t) && (!e.fus.ven || e.chi.ve < 0.5) && (E.arref = Math.min(E.arref, 0.42)),
    (E.falhaFio = ig && e.chi.ig < 0.9 ? 1 : 0),
    E
  );
}
const impedeR = c => {
  if (!real(c)) return '';
  const r = rl(c);
  return Object.keys(r.cx.off).length || r.cx.aberto
    ? 'O c\xE2mbio est\xE1 aberto. Feche em C\xE2mbio.'
    : r.cx.vazio
      ? 'O c\xE2mbio est\xE1 sem \xF3leo. Ponha em C\xE2mbio.'
      : '';
};
function pistaR(c) {
  const r = rl(c),
    g = (v, a = 0.12, b = 0.55) => cl((v - a) / (b - a), 0, 1),
    x = r.cx,
    s = r.sus;
  return {
    sinc: x.sinc.map(v => 1 - g(v)),
    ronca: 1 - g(x.rol),
    escapa: 1 - g(x.garfo),
    zune: Math.max(1 - g(x.cp), folgaOk(x.folga) ? 0 : 0.6),
    tranco: cl((x.folga - 0.2) * 5, 0, 1) + (1 - g(x.sat)) * 0.6,
    estala: 1 - g(x.homo),
    dur: 1 - g(x.oleo),
    jogo: 1 - g(Math.min(s.term, s.pivo)),
    solta: 1 - g(s.bucha),
    roncaR: 1 - g(s.rolr),
    pneu: 0.8 + 0.2 * g(s.pneu, 0.05, 0.6),
  };
}
const FATOR = 200;
function rodou(c, km, o = {}) {
  if (!real(c)) return;
  const r = rl(c),
    K = km * FATOR;
  if (((c.km += K), c.dono != 'meu')) return;
  const d = (k, vida) => {
      c.p[k] != null && (c.p[k] = Math.max(0.05, c.p[k] - (K * dura(c, k)) / vida));
    },
    D = (b, k, v) => (b[k] = Math.max(0.04, b[k] - K / v));
  for (let i = 1; i <= NCIL[c.t]; i++) (d('vela' + i, 3e4), DIESEL(c.t) && d('bico' + i, 9e4));
  (DIESEL(c.t) && (d('filtro_comb', 2e4), d('turbo', 26e4)),
    d('platinado', 18e3),
    d('filtro', 25e3),
    d('correia', 7e4),
    d('cabo1', 9e4),
    d('filtro_oleo', 14e3),
    D(r.dent, 'v', 75e3),
    D(r.cx, 'oleo', 9e4));
  const so = r.cx.oleo < 0.3 ? 3 : 1;
  if (
    (D(r.cx, 'rol', 26e4 / so),
    D(r.cx, 'cp', 3e5 / so),
    D(r.cx, 'homo', 22e4),
    D(r.sus, 'bucha', 12e4),
    D(r.sus, 'pivo', 15e4),
    D(r.sus, 'term', 14e4),
    D(r.sus, 'rolr', 18e4),
    // na Vida na Estrada, pneu e oleo ja sao gastos em estrada.js: aqui contava de novo
    o.est || D(r.sus, 'pneu', 6e4 / dura(c, 'pneu')),
    !o.est && c.fl && (c.fl.oleo.q = Math.max(0.05, c.fl.oleo.q - K / 12e3)),
    c.ch && ((c.ch.amort_d = Math.max(0.1, c.ch.amort_d - K / 13e4)), (c.ch.amort_t = Math.max(0.1, c.ch.amort_t - K / 14e4))),
    DENT(c.t) && !r.dent.rot && r.dent.v < 0.14 && R() < km * 0.35)
  )
    return quebraDent(c);
}
function quebraDent(c) {
  const r = rl(c);
  return (
    (r.dent.rot = 1),
    (r.dent.v = 0.04),
    ATROPELA(c.t) && ((c.p.cabecote = Math.min(c.p.cabecote ?? 1, 0.08)), (r.dent.emp = 1)),
    'dent'
  );
}
function revisao(c) {
  const r = rl(c);
  return [
    ['\xD3leo do motor', c.fl ? c.fl.oleo.q : 1, 12e3, 'flu'],
    ...(DIESEL(c.t)
      ? [
          ['Filtro de diesel', c.off.filtro_comb ? 0 : (c.p.filtro_comb ?? 1), 2e4, 'mot', 'filtro_comb'],
          [
            'Bicos',
            Math.min(...Array.from({ length: NCIL[c.t] }, (_, i) => (c.off['bico' + (i + 1)] ? 0 : (c.p['bico' + (i + 1)] ?? 1)))),
            9e4,
            'mot',
            'bico1',
          ],
        ]
      : [
          [
            'Velas',
            Math.min(...Array.from({ length: NCIL[c.t] }, (_, i) => (c.off['vela' + (i + 1)] ? 0 : (c.p['vela' + (i + 1)] ?? 1)))),
            3e4,
            'mot',
            'vela1',
          ],
        ]),
    ...(c.p.platinado != null ? [['Platinado', c.p.platinado, 18e3, 'mot', 'platinado']] : []),
    ['Filtro de ar', c.p.filtro ?? 1, 25e3, 'mot', 'filtro'],
    ['Correia do alternador', c.p.correia ?? 1, 7e4, 'mot', 'correia'],
    ...(DENT(c.t) ? [['Correia dentada', r.dent.rot ? 0 : r.dent.v, 75e3, 'mot', 'correia']] : []),
    ['Embreagem', c.p.embreagem ?? 1, 12e4, 'mot', 'embreagem'],
    ...(c.mod == 'valmet' ? [] : [['Freio dianteiro', c.ch ? c.ch.pastilha : 1, 45e3, 'ch']]),
    [c.mod == 'valmet' ? 'Freio' : 'Freio traseiro', c.ch ? c.ch.lona : 1, 8e4, 'ch'],
    ['Pneus', r.sus.pneu, 6e4, 'ch'],
    ['\xD3leo do c\xE2mbio', r.cx.oleo, 9e4, 'cx'],
  ].map(([n, v, vida, t, id]) => ({ n, v, id, km: Math.max(0, Math.round(((v - 0.35) * vida) / 100) * 100), t }));
}
const T = 'boxer seis ohv ohc injet quatro mpi cinco ' + TDZ;
const TD = 'ohc quatro mpi cinco';
const TF = 'ohc ohv quatro mpi cinco';
const F = (k, t, n, q, f, d, x) => ({ k, t, n, q, f: c => f(c, rl(c)), d, x, r: 1 });
const REALF = [
  F(
    'dentp',
    TD,
    2,
    [
      'Trocaram a correia dentada em outra oficina e ele voltou fraco, sem for\xE7a nenhuma.',
      'Depois que mexeram na correia do comando, nunca mais foi o mesmo.',
    ],
    (c, r) => ((r.dent.v = 0.95), (r.dent.d = pick([-2, 2])), ['#dent']),
    'Compress\xE3o baixa e igual em todos os cilindros: comando fora do ponto. Confira as marcas da correia dentada.',
    150,
  ),
  F(
    'dentv',
    TD,
    1,
    ['Comprei usado e ningu\xE9m sabe quando trocaram a correia dentada. Quero dormir tranquilo.'],
    (c, r) => ((r.dent.v = 0.18), ['#dent']),
    'Tire a correia do alternador e a capa. A dentada fica atr\xE1s. Alinhe as marcas antes de soltar.',
  ),
  F(
    'dentq',
    TD,
    2,
    ['Estava andando, deu um estalo e apagou. O motor de partida gira leve, leve, e n\xE3o pega.'],
    (c, r) => (quebraDent(c), ATROPELA(c.t) ? ['#dent', 'cabecote'] : ['#dent']),
    'Gira leve e sem compress\xE3o em nenhum cilindro: correia dentada arrebentada. Veja se as v\xE1lvulas sobreviveram.',
    300,
  ),
  F(
    'sinc',
    T,
    2,
    ['Arranha toda vez que eu engato, mesmo com a embreagem no fundo.'],
    (c, r) => {
      const i = 1 + ((R() * Math.min(3, r.cx.sinc.length)) | 0);
      return ((r.cx.sinc[i - 1] = 0.12), (c.ped_m = i), ['#sinc' + i]);
    },
    'Ande e ache a marcha que arranha. Dentro do c\xE2mbio, troque o anel sincronizador dela.',
    350,
  ),
  F(
    'rolcx',
    T,
    2,
    ['Faz um ronco grosso andando, em qualquer marcha. No ponto morto parado some.'],
    (c, r) => ((r.cx.rol = 0.12), (r.cx.oleo = 0.2), ['#rol', '#cxoleo']),
    'Ronco em qualquer marcha: rolamento do c\xE2mbio. Quase sempre foi falta de \xF3leo.',
    350,
  ),
  F(
    'cp',
    T,
    3,
    ['Zune na estrada feito avi\xE3o. Se eu tiro o p\xE9, o barulho muda.'],
    (c, r) => ((r.cx.cp = 0.14), (r.cx.folga = 0.34), ['#cp', '#folga']),
    'Zunido que muda com o p\xE9: coroa e pinh\xE3o. Depois de trocar, acerte a folga entre eles.',
    500,
  ),
  F(
    'garfo',
    T,
    2,
    ['A marcha pula fora sozinha quando acelero na subida.'],
    (c, r) => ((r.cx.garfo = 0.12), ['#garfo']),
    'Marcha que escapa sob carga: garfo gasto. Abra o c\xE2mbio.',
    300,
  ),
  F(
    'homo',
    TF,
    1,
    ['Estala quando viro o volante todo, tec, tec, tec.'],
    (c, r) => ((r.cx.homo = 0.12), ['#homo']),
    'Estalo s\xF3 virando: junta homocin\xE9tica. Sai junto com o c\xE2mbio, em C\xE2mbio.',
    150,
  ),
  F(
    'cruz',
    'seis injet ' + TDZ,
    1,
    ['D\xE1 uma pancada embaixo quando arranco e vibra na estrada.'],
    (c, r) => ((r.cx.homo = 0.12), ['#homo']),
    'Pancada na sa\xEDda e vibra\xE7\xE3o: cruzeta do card\xE3. Em C\xE2mbio.',
    150,
  ),
  F(
    'bucha',
    T,
    1,
    ['Toc-toc na frente em qualquer buraquinho.'],
    (c, r) => ((r.sus.bucha = 0.14), ['#bucha']),
    'Suba o carro e force a suspens\xE3o com a alavanca. Bucha rasgada deixa folga.',
  ),
  F(
    'pivo',
    T,
    2,
    ['A dire\xE7\xE3o est\xE1 boba e d\xE1 um estalo quando passo na lombada.'],
    (c, r) => ((r.sus.pivo = 0.13), ['#pivo']),
    'Alavanca embaixo do pneu: se a roda sobe e desce, \xE9 o piv\xF4.',
  ),
  F(
    'term',
    T,
    1,
    ['O volante tem folga, viro um tanto e nada acontece.'],
    (c, r) => ((r.sus.term = 0.13), ['#term']),
    'Segure a roda dos lados e balance. Folga ali \xE9 terminal de dire\xE7\xE3o.',
  ),
  F(
    'rolr',
    T,
    1,
    ['Um ronco que aumenta com a velocidade e muda quando fa\xE7o curva.'],
    (c, r) => ((r.sus.rolr = 0.13), ['#rolr']),
    'Gire a roda no ar e escute. Ronco \xE1spero \xE9 rolamento de roda.',
  ),
  F(
    'farol',
    T,
    1,
    ['Um farol n\xE3o acende. O guarda j\xE1 me parou.'],
    (c, r) => {
      const l = pick(['fe', 'fd']);
      return R() < 0.5 ? ((r.el.lam[l] = 0), ['#el_lam_' + l]) : ((r.el.chi[l] = 0), ['#el_chi_' + l]);
    },
    'Se um farol acende e o outro n\xE3o, o fus\xEDvel est\xE1 bom. \xC9 l\xE2mpada ou fio daquele lado.',
  ),
  F(
    'fusq',
    T,
    2,
    ['Os dois far\xF3is apagaram. Troquei o fus\xEDvel e queimou de novo na hora.'],
    (c, r) => ((r.el.fus.far = 0), (r.el.chi.fd = 0), (r.el.curto = 'far'), ['#el_chi_fd', '#el_fus_far']),
    'Fus\xEDvel que queima de novo tem fio encostando na lata. Ache o fio em curto antes de p\xF4r outro.',
    80,
  ),
  F(
    'terra',
    T,
    2,
    ['A bateria \xE9 nova e mesmo assim ele s\xF3 faz clac na partida.'],
    (c, r) => ((r.el.ter.motor = 0.3), ['#el_ter_motor']),
    'Me\xE7a a queda de tens\xE3o entre o motor e o negativo da bateria. Acima de 0,5 V \xE9 aterramento ruim.',
    100,
  ),
  F(
    'terraf',
    T,
    1,
    ['Os far\xF3is est\xE3o fracos, amarelados, os dois.'],
    (c, r) => ((r.el.ter.farol = 0.3), ['#el_ter_farol']),
    'Os dois fracos ao mesmo tempo: aterramento dos far\xF3is oxidado.',
  ),
  F(
    'interm',
    T,
    3,
    ['Do nada ele corta e volta. J\xE1 fui em tr\xEAs mec\xE2nicos e na oficina ele nunca faz.'],
    (c, r) => ((r.el.chi.ig = 0.5), ['#el_chi_ig']),
    'Defeito que vai e vem \xE9 mau contato. Me\xE7a o fio da igni\xE7\xE3o balan\xE7ando o chicote.',
    250,
  ),
  F(
    'vent',
    TD,
    2,
    ['Na estrada vai bem, no tr\xE2nsito ferve. J\xE1 troquei o radiador.'],
    (c, r) => (R() < 0.5 ? ((r.el.fus.ven = 0), ['#el_fus_ven']) : ((r.el.chi.ve = 0), ['#el_chi_ve'])),
    'A ventoinha \xE9 el\xE9trica. Se ela n\xE3o liga, veja o fus\xEDvel e o fio dela.',
    80,
  ),
];
FALHAS.push(...REALF);

export { real, DENT, rl, ATROPELA, CARDA, NG, nomeR, folgaOk, VENTEL, luz, PREL, revisao, defModo, estR, impedeR, rodou, pistaR, quebraDent, susReal, valR, FATOR, REALF };

import { MAX, LEVE } from './leve.js';
import GRAVA from './diesel.bin';
import FLUT from './flutter.bin';
import PENTE from './pente.bin';
import * as L from './lata.js';
import * as THREE from 'three';
import { Som, DADOS, Motor } from './motor.js';
import { NOME, MOTOR_DE, reg, NCIL, INJ, DIESEL, VARIANTE, TURBO, VALOR, FALHAS, serve, PRECO, base, CLIENTES, ANUNCIO, TRANS, V24, CODIGO, GIRO, REG } from './dados.js';
import { CAR_INFO, buildCar } from './cars.js';
import { criaVida } from './vida.js';
import { criaAla, criaRuaFrente, PORTA_A } from './ala.js';
import { cargaAberta } from './carga.js';
import { criaEstrada, dura, marcaPeca } from './estrada.js';
import { pnt } from './pneus.js';
import { MARCA, vesteMarca } from './conjunto.js';
import { LIM, pode, sem_ } from './banco.js';
import { defModo, estR, impedeR, rl, DENT, real, rodou, ATROPELA, pistaR, quebraDent } from './real.js';
import { k_l6, k__1 } from './conjunto.js';
import { criaNoite } from './noite.js';
import { pontosLuz } from './luzes.js';
import { enfeita, telaVisual, apruma } from './visual.js';
import { viva, faixa, vesteEmpresa, telaEmpresa, leva, traz } from './empresa.js';
import { criaSala } from './sala.js';
import { sorteia, val, batida, cooler, seco, notaCh, INT, nomeX, pressao, ch, criaMec, pistaMec, fl } from './mecanica.js';
import { extra, pedidoPrep, macio, veste, prepDe, caracol, confere, criaTuning, carga, tn } from './tuning.js';
import { k_Fa, criaSombraAmb, k_zS, k_vv, k_o6, sujaMaterial, k_HS, k_GS, luzGalpao } from './chao.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { k__l, criaPatio } from './patio.js';
import { criaMalha } from './gente.js';
import { buildEngine, PECA_INFO } from './engines.js';
import { criaCapo } from './capo.js';
import { criaMaos, criaMaoCena, aqueceMaos } from './maos.js';
import { criaRadio } from './radio.js';
import { criaPessoaEu } from './pessoa.js';
import { criaReal } from './banca.js';
import { criaRua } from './rua.js';
import { criaCircuito } from './circuito.js';
import { criaPista } from './pista.js';
import { criaCopia } from './copia.js';

Som.banco = GRAVA;
Som.flut = FLUT;
Som.pente = PENTE;
for (const k in NOME) CAR_INFO[k].nome = NOME[k];
const $ = i => document.getElementById(i);
const R = Math.random;
const pick = a => a[(R() * a.length) | 0];
const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
const PI = Math.PI;
const din = v => 'R$\xA0' + Math.round(v).toLocaleString('pt-BR');
const nb = (v, d = 1) => v.toFixed(d).replace('.', ',');
let KEY = 'mrlife-1';
let S = null;
let som = null;
defModo(() => S && S.real);
const novo = livre => ({
  m: livre ? 5e5 : 900,
  fama: 0,
  feitos: 0,
  carros: [],
  ativo: 0,
  fila: [],
  anun: [],
  livre: livre ? 1 : 0,
  uid: 1,
  n: 0,
  rec: {},
  visto: {},
  pat: k_l6(),
  jr: 1,
});
const pacote = c => ({ ...c, lata: c._l ? L.empacota(c._l) : c.lata, _l: void 0, _map: void 0 });
let k_AT = () => ({
  ...S,
  emp: leva(),
  carros: S.carros.map(pacote),
  pat: S.pat && S.pat.vg ? { ...S.pat, vg: S.pat.vg.map(t => (t && t.c ? { ...t, c: pacote(t.c) } : t)) } : S.pat,
  // caminhoes da revenda tambem vao compactados: a lataria aberta enche o espaco de salvar
  vida: S.vida ? { ...S.vida, ...(S.vida.lj ? { lj: { ...S.vida.lj, c: S.vida.lj.c.map(pacote) } } : {}), ...(S.vida.fr ? { fr: S.vida.fr.map(f => ({ ...f, c: pacote(f.c) })) } : {}) } : S.vida,
});
// onde o caminhao esta agora: se o jogo fechar no meio da estrada, volta do mesmo lugar
function marcaPos() {
  if (!S || !S.vida || mode != 'rua' || !ruaTela.vida || !k_Oc.pos) return;
  const p = k_Oc.pos,
    ar = v => Math.round(v * 100) / 100,
    lo = k_Oc.MR.roca && k_Oc.MR.roca.em(p.X, p.Z);
  if (!Number.isFinite(p.X) || (lo && lo.t == 14)) return;
  S.vida[VIDA.sem() ? 'posR' : 'pv'] = [ar(p.X), ar(p.Z), ar(p.psi)];
}
function guarda() {
  if (!S) return;
  marcaPos();
  let o = k_AT();
  try {
    (localStorage.setItem(KEY, JSON.stringify(o)), localStorage.setItem('mrlife-ult', KEY));
  } catch {
    diz('O celular est\xE1 sem espa\xE7o para salvar. Venda algum carro.');
  }
}
const le = k => {
  try {
    return JSON.parse(localStorage.getItem(k));
  } catch {
    return null;
  }
};
const pecasDe = t => [...motorBase(t).userData.parts.keys()];
const EST = [
  [0.85, 'Como nova'],
  [0.6, 'Boa'],
  [0.4, 'Gasta'],
  [0.22, 'Ruim'],
  [-1, 'Condenada'],
];
const nomeEst = v => EST.find(e => v >= e[0])[1];
function k_K0(t, e = {}) {
  let n = carro(t, e);
  return (
    (t == 'fnm180' || t == 'm1113b') &&
      R() < 0.85 &&
      ((n.gr = R() < 0.75 ? 1 : 2), (n.nome = (t == 'fnm180' ? 'FNM 180' : 'Mercedes 1113') + (n.gr == 2 ? ' frangueiro' : ' graneleiro de ra\xE7\xE3o'))),
    n
  );
}
function carro(mod, { dono: dono = 'meu', q: q = 1, rust: rust = 0.2, cor: cor2 } = {}) {
  let t = MOTOR_DE[mod],
    r = reg({ mod: mod, t: t }),
    cs = CAR_INFO[mod].cores,
    c = {
      id: S.uid++,
      mod: mod,
      t: t,
      nome: CAR_INFO[mod].nome,
      dono: dono,
      cor:
        cor2 ||
        (/^(valmet|jacare|s113|p93|p93c|p93t|fnm|fnm210|m1113|palio|marea|mareaw|delrey|belina|omega|suprema)$/.test(mod) && R() < 0.55
          ? cs[0]
          : pick(cs)
        ).c,
      placa: '',
      p: {},
      off: {},
      tq: {},
      orig: {},
      vi: {},
      bat: 1,
      seed: R() * 99,
      rust: rust,
      ped: null,
      comb: 0.3 + R() * 0.5,
    };
  for (let id of pecasDe(t)) c.p[id] = cl(q + (R() - 0.5) * 0.24, 0.3, 1);
  if (
    (sorteia(c, q),
    (c.aj = {
      ponto: r.ponto ?? 0,
      plat: r.plat ?? 0,
      mist: 0,
      lenta: r.lenta,
      valv: Array.from({ length: NCIL[t] }, () => r.valv ?? 0),
      cod: 0,
    }),
    !INJ(t))
  ) {
    let k = (1 - q) * 1.4 + 0.1;
    ((c.aj.ponto += (R() - 0.5) * 4 * k),
      (c.aj.plat = cl(c.aj.plat + (R() - 0.5) * 0.2 * k, 0.2, 0.65)),
      (c.aj.mist = cl((R() - 0.5) * k, -0.9, 0.9)),
      (c.aj.lenta *= 1 + (R() - 0.5) * 0.25 * k),
      r.valv && (c.aj.valv = c.aj.valv.map(v => cl(v + (R() - 0.5) * 0.16 * k, 0.02, 0.4 + (DIESEL(t) ? 0.3 : 0)))),
      DIESEL(t) && (c.aj.plat = 0));
  }
  return c;
}
const V = (c, id) => (id[0] == '#' ? val(c, id) : c.off[id] ? 0 : (c.p[id] ?? 1) * (c.tq[id] === 'ruim' ? 0.75 : 1));
function est(c, canc2) {
  return estR(c, est0(c, canc2));
}
function estD(c, canc2) {
  const n = NCIL[c.t],
    r = reg(c),
    D = DADOS[VARIANTE[c.mod]],
    g = (id, a = 0.12, b = 0.55) => cl((V(c, id) - a) / (b - a), 0, 1),
    m = (id, a, b, k = 0.34) => (c.off[id] || V(c, id) < 0.05 ? 0 : k + (1 - k) * g(id, a, b)),
    ar = c.ar || 0,
    al = Math.min(m('filtro_comb', 0.1, 0.5, 0.42), m('bomba_alim', 0.1, 0.5, 0.42)),
    bi = m('bomba_inj', 0.1, 0.5, 0.55),
    cil = [],
    cab = V(c, 'cabecote'),
    meio = Math.ceil(n / 2);
  for (let i = 1; i <= n; i++) {
    const a = V(c, 'pistao' + i),
      j = i == meio || i == meio + 1;
    let comp = cl((cab + (j ? 0 : 0.5)) / 0.55, 0, 1);
    comp = Math.min(comp, a < 0.05 ? 0 : cl(0.7 + (0.3 * (a - 0.15)) / 0.45, 0.7, 1));
    const cb = Math.min(al, bi) * (canc2 == i ? 0 : g('bico' + i, 0.05, 0.5) * g('cano' + i, 0.05, 0.5)) * (1 - 0.6 * ar);
    cil.push({ faisca: 1, comp, comb: cb });
  }
  const gota = cil.some((_, i) => V(c, 'bico' + (i + 1)) < 0.4) ? 0.2 : 0,
    tb = TURBO(c.t) ? Math.min(g('turbo', 0.1, 0.5), c.t == 'sc113' ? 0.25 + 0.75 * g('intercooler', 0.1, 0.5) : 1) : 1;
  return {
    ponto: c.aj.ponto,
    folgaPlat: null,
    mistura: cl(c.aj.mist + gota + (V(c, 'filtro') < 0.35 ? 0.35 : 0) + (TURBO(c.t) ? (1 - tb) * 0.2 : 0), -1, 1),
    lenta: c.aj.lenta,
    folgaValv: c.aj.valv.map(v => (V(c, 'balancins') < 0.4 ? r.valv + 0.25 : v)),
    cil,
    bateria: c.bat,
    bobina: 1,
    bomba: ar > 0.6 ? 0 : Math.min(al, bi),
    correia: V(c, 'correia'),
    escape: c.off.escapamento ? 0 : V(c, 'escapamento'),
    sensorTemp: 1,
    tps: 1,
    sonda: 1,
    atuador: 1,
    sensorRot: 1,
    bateMotor: batida(c, V),
    anel: cl((0.6 - Math.min(...cil.map((_, i) => V(c, 'pistao' + (i + 1))))) / 0.35, 0, 1),
    turbo: tb,
    oleoTb: TURBO(c.t) ? cl((0.45 - V(c, 'turbo')) / 0.3, 0, 1) : 0,
    arref: cl(Math.min(V(c, 'bomba_agua'), V(c, 'radiador')) * 1.5, 0, 1) * cooler(c),
  };
}
function est0(c, canc2) {
  if (DIESEL(c.t)) return estD(c, canc2);
  const t = c.t,
    n = NCIL[t],
    g = (id, a = 0.12, b = 0.55) => cl((V(c, id) - a) / (b - a), 0, 1),
    carb = !INJ(t),
    m = (id, a, b, k = 0.34) => (c.off[id] || V(c, id) < 0.05 ? 0 : k + (1 - k) * g(id, a, b)),
    faiscaG = carb
      ? Math.min(m('platinado'), m('condensador', 0.05, 0.4), m('tampa_dist', 0.1, 0.6), m('rotor'), m('distribuidor'), platOk(c))
      : Math.min(g('sensor_rot', 0.04, 0.2)),
    comb = carb
      ? Math.min(m('carburador', 0, 0.5, 0.6), m('bomba_comb', 0.15, 0.5, 0.46))
      : Math.min(m('flauta'), m('medidor_ar', 0.1, 0.5, 0.44), m('sensor_map', 0.1, 0.5, 0.44)),
    cil = [];
  for (let i = 1; i <= n; i++) {
    const cab = t == 'boxer' ? V(c, i <= 2 ? 'cabecote_d' : 'cabecote_e') : V(c, 'cabecote') * (t != 'boxer' && (i == 3 || i == 4), 1);
    let comp = cl((cab - (t == 'boxer' || i == 3 || i == 4 ? 0 : -0.5)) / 0.55, 0, 1);
    const f = c.aj.valv[i - 1];
    t == 'boxer' && f < 0.04 && (comp *= 0.45);
    {
      const a = V(c, 'pistao' + i);
      comp = Math.min(comp, a < 0.05 ? 0 : cl(0.7 + (0.3 * (a - 0.15)) / 0.45, 0.7, 1));
    }
    cil.push({
      faisca: canc2 == i ? 0 : Math.min(faiscaG, g('vela' + i), g('cabo' + i)),
      comp,
      comb: comb * (carb ? 1 : g('bico' + i, 0.05, 0.5)),
    });
  }
  return {
    ponto: carb ? c.aj.ponto : DADOS[VARIANTE[c.mod]].ponto.ideal,
    folgaPlat: carb ? c.aj.plat : null,
    mistura: carb
      ? cl(c.aj.mist + (V(c, 'filtro') < 0.35 ? 0.08 : 0) - 0, -1, 1)
      : cl((V(c, 'sonda') < 0.3 ? 0.5 : 0) + (V(c, 'sensor_temp') < 0.3 ? 0.35 : 0) + (V(c, 'sensor_ar') < 0.3 ? 0.25 : 0), 0, 1),
    lenta: c.aj.lenta * (!carb && Math.min(V(c, 'medidor_ar'), V(c, 'sensor_map')) < 0.3 ? 0.78 : 1),
    folgaValv: reg(c).valv
      ? c.aj.valv.map(v => (V(c, 'balancins') < 0.4 && t != 'boxer' ? 0.42 : v))
      : Array(n).fill(V(c, 'balancins') < 0.4 ? 0.42 : DADOS[VARIANTE[c.mod]].folgaValv.ideal),
    cil,
    bateria: c.bat,
    bobina: m('bobina', 0.1, 0.5),
    bomba: carb ? m('bomba_comb', 0.15, 0.5, 0.4) : 1,
    correia: V(c, 'correia'),
    escape: c.off.escapamento ? 0 : V(c, 'escapamento'),
    sensorTemp: V(c, 'sensor_temp'),
    tps: V(c, 'tps'),
    sonda: V(c, 'sonda'),
    atuador: V(c, 'atuador_ml'),
    bateMotor: batida(c, V),
    anel: cl((0.6 - Math.min(...cil.map((_, i) => V(c, 'pistao' + (i + 1))))) / 0.35, 0, 1),
    sensorRot: INJ(t) ? V(c, 'sensor_rot') : 1,
    arref: (t == 'boxer' ? Math.min(V(c, 'correia') * 1.4, 1) : cl(Math.min(V(c, 'bomba_agua'), V(c, 'radiador')) * 1.5, 0, 1)) * cooler(c),
  };
}
const impede = c => {
  const f = falta(c);
  return f.length ? `Falta montar: ${f.slice(0, 4).map(nomeP).join(', ').toLowerCase()}.` : impedeR(c) || seco(c);
};
const pontoReal = c => c.aj.ponto + (c.aj.plat - reg(c).plat) * 30;
const platOk = c => {
  const d = Math.abs(c.aj.plat - reg(c).plat);
  return c.aj.plat < 0.08 ? 0 : cl(1.25 - d * 5, 0.42, 1);
};
const falta = c => pecasDe(c.t).filter(id => c.off[id]);
function regula(c) {
  const r = reg(c),
    o = [];
  if (INJ(c.t)) return o;
  const pt = pontoReal(c),
    di = DIESEL(c.t);
  return (
    di || o.push(['Platinado', Math.abs(c.aj.plat - r.plat) <= r.tolG, cl(1 - Math.abs(c.aj.plat - r.plat) / 0.25, 0, 1)]),
    o.push([di ? 'Ponto da bomba' : 'Ponto de igni\xE7\xE3o', Math.abs(pt - r.ponto) <= r.tolP, cl(1 - Math.abs(pt - r.ponto) / 12, 0, 1)]),
    o.push([di ? 'D\xE9bito da bomba' : 'Mistura', Math.abs(c.aj.mist) <= 0.16, cl(1 - Math.abs(c.aj.mist), 0, 1)]),
    o.push(['Marcha lenta', Math.abs(c.aj.lenta - r.lenta) <= r.tolL, cl(1 - Math.abs(c.aj.lenta - r.lenta) / 500, 0, 1)]),
    r.valv &&
      o.push([
        'Folga das v\xE1lvulas',
        c.aj.valv.every(v => Math.abs(v - r.valv) <= r.tolV),
        c.aj.valv.reduce((a, v) => a + cl(1 - Math.abs(v - r.valv) / 0.2, 0, 1), 0) / c.aj.valv.length,
      ]),
    o
  );
}
function notaMotor(c) {
  const ps = pecasDe(c.t);
  let s = 0;
  for (const id of ps) s += V(c, id);
  const a = s / ps.length,
    g = regula(c);
  return cl(a * (g.length ? 0.7 + (0.3 * g.reduce((x, o) => x + o[2], 0)) / g.length : 1), 0, 1);
}
function notaLata(c) {
  return !c._l || !c._map ? (c.nl ?? 1 - c.rust) : (c.nl = L.nota(c._l, c._map).total);
}
const notaRe = c => {
  const r = rl(c),
    l = [
      ...r.cx.sinc,
      r.cx.rol,
      r.cx.garfo,
      r.cx.cp,
      r.cx.homo,
      r.sus.pneu,
      r.sus.bucha,
      r.sus.pivo,
      ...(DENT(c.t) ? [r.dent.rot ? 0 : r.dent.v] : []),
    ];
  return l.reduce((a, b) => a + b, 0) / l.length;
};
const valor = c =>
  VALOR[c.mod] *
    (0.1 + 0.42 * notaMotor(c) ** 1.5 + 0.48 * notaLata(c) ** 1.7) *
    (0.9 + (0.1 * notaCh(c)) / 0.9) *
    (real(c) ? 0.86 + 0.14 * notaRe(c) : 1) *
    (1 + 0.12 * (Object.values(c.orig).filter(Boolean).length / 20)) +
  extra(c);
function aperta(n, et, ok, sai) {
  let e = 1;
  const ini = () => {
    const a = 0.5 + R() * 0.24;
    (topo(n, 'Montando', () => {
      ((seg = null), sai());
    }),
      folha(
        `<h2>${n}</h2><p>${et > 1 ? `Etapa ${e} de ${et}. ` : ''}Segure e solte dentro da faixa verde.</p><div id="tq"><i style="width:0"></i><u style="left:${a * 100}%;width:14%"></u></div><button id="sg" class="p big" style="width:100%">Segure para apertar</button>`,
      ));
    let k = 0,
      q = 0;
    ((seg = {
      el: $('sg'),
      on: 0,
      passo(dt) {
        this.on &&
          ((k = Math.min(1, k + dt * (k < a - 0.2 ? 0.75 : 0.36))),
          ($('tq').firstChild.style.width = k * 100 + '%'),
          k * 9 > q + 1 && (q++, ef('chave')),
          k > a && !this.c && ((this.c = 1), ef('torque')));
      },
      solta() {
        if (!(k < 0.05)) {
          if (k < a - 5e-3) {
            diz('Ainda frouxo. Segure mais um pouco.');
            return;
          }
          if (((seg = null), k > a + 0.15)) {
            (ef('espana'), diz('Passou do aperto. Solte e fa\xE7a de novo.'), ini());
            return;
          }
          if (e < et) {
            (e++, ini());
            return;
          }
          (prende(), (trava = performance.now() + 380), ok());
        }
      },
    }),
      segura());
  };
  ini();
}
let k_LA = Object.keys(MOTOR_DE).filter(t => t != 'p93t');
function pedido(px0, mx) {
  S.n++;
  let nv = 1 + S.fama / 7,
    mods = k_LA,
    mod = mx || (S.n < 7 && !px0) ? mx || ['besouro', 'f147', 'f4000', 'corcel', 'jacare', 'opala'][S.n - 1] : pick(mods),
    prep = px0 || S.n == 3 || (S.n > 4 && R() < 0.36),
    c = k_K0(mod, { dono: 'cliente', q: prep ? 0.95 : 0.86, rust: 0.06 + R() * 0.14 }),
    q = R(),
    ped;
  if (prep) ped = { tipo: 'prep' };
  else if (S.n > 2 && q < 0.27) {
    c.rust = 0.68 + R() * 0.2;
    let nova = R() < 0.45 ? pick(CAR_INFO[mod].cores.filter(k => k.c != c.cor)) : null;
    ped = {
      tipo: 'lata',
      fala: nova
        ? `Quero ele inteiro na cor ${nova.n}. E tira essa ferrugem, por favor.`
        : pick([
            'A ferrugem t\xE1 comendo a lataria. Quero deixar bonito de novo.',
            'Vou levar no encontro de antigos, capricha na pintura.',
          ]),
      cor: nova && nova.c,
      corN: nova && nova.n,
      pay: nova ? 2100 : 1500,
    };
  } else if (S.n > 2 && q < 0.42 && !INJ(c.t)) {
    let r = reg(c);
    ((c.aj.ponto = r.ponto + pick([-5, 5, 6])),
      (c.aj.plat = DIESEL(c.t) ? 0 : pick([0.32, 0.33, 0.49])),
      (c.aj.mist = pick([-0.3, 0.4, 0.5])),
      (c.aj.lenta = r.lenta * pick([0.88, 1.3])),
      r.valv && (c.aj.valv = c.aj.valv.map(v => v + R() * 0.12)),
      (ped = {
        tipo: 'regula',
        fala: pick(['Faz uma regulagem completa, quero ele redondinho.', 'Vou viajar no fim de semana. Deixa o motor no jeito.']),
        pay: c.t == 'boxer' ? 380 : DIESEL(c.t) ? Math.round(42 * fator(c)) * 10 : 420,
      }));
  } else {
    let l0 = FALHAS.filter(f2 => serve(f2, c) && f2.n <= nv && (!f2.r || S.real) && !(f2.k == 'tucho' && mod == 'opala')),
      l1 = l0.filter(f2 => f2.r),
      l = S.real && l1.length && S.n > 1 && R() < 0.5 ? l1 : l0,
      f = S.n == 1 ? l.slice().sort((b, _) => b.n - _.n)[0] : pick(l),
      cp = f.f(c),
      g = null;
    if (nv > 2.5 && R() < 0.4 && ((g = pick(l.filter(x => x != f && x.k != 'junta' && !x.x))), g))
      for (let i of g.f(c)) cp.includes(i) || cp.push(i);
    let cu = cp.reduce((a, id) => a + (PRECO[base(id)] || 100), 0) * fator(c),
      fD = q2 =>
        (DIESEL(c.t) &&
          {
            'Com gente atr\xE1s ele quica na estrada de terra.': 'Vazio, ele pula demais na estrada de terra.',
            'T\xE1 soprando e estourando quando tiro o p\xE9.': 'T\xE1 soprando e roncando alto embaixo da cabine.',
            'Virou um avi\xE3o, o vizinho j\xE1 reclamou.': 'O ronco dobrou, chego e acordo o posto inteiro.',
          }[q2]) ||
        q2,
      dD = f.k == 'escape' && DIESEL(c.t) ? 'Ou\xE7a de onde vem o sopro. Escape furado ronca mais alto em carga.' : f.d;
    ped = {
      tipo: 'defeito',
      ...(S.real ? { real: 1 } : {}),
      k: g ? [f.k, g.k] : [f.k],
      fala: fD(pick(f.q)) + (g ? ' ' + fD(pick(g.q)) : ''),
      culpa: cp,
      dica: dD,
      ...(DIESEL(c.t) ? { sinalP: Math.round(Math.max(cu * 1.7, (230 + f.n * 120) * 0.3) / 5) * 5 } : {}),
      pay: Math.round((230 + f.n * 120 + cu * 1.45 + (g ? 200 : 0) + ((f.x || 0) + ((g && g.x) || 0)) * fator(c)) / 10) * 10,
    };
  }
  c.ped = ped;
  {
    let l = [...S.fila, ...S.carros].map(u => u.ped && u.ped.cli),
      d = CLIENTES.filter(CLIENTES_2 => !l.includes(CLIENTES_2));
    ped.cli = pick(d.length ? d : CLIENTES);
  }
  if (prep) {
    let r = reg(c);
    c.aj.lenta = r.lenta;
  }
  if (!INJ(c.t) && ped.tipo != 'regula') {
    let r = reg(c),
      m = ped.k || [];
    (m.some(k => /^d?(ponto|atras)$/.test(k)) || (c.aj.ponto = r.ponto + (R() - 0.5) * 2),
      DIESEL(c.t) ? (c.aj.plat = 0) : m.includes('plat') || (c.aj.plat = r.plat + (R() - 0.5) * 0.04),
      !m.includes('carb') && !m.includes('rico') && !m.includes('ddeb') && (c.aj.mist = (R() - 0.5) * 0.2),
      m.includes('carb') || (c.aj.lenta = r.lenta + (R() - 0.5) * 60),
      r.valv && !m.includes('valvulas') && !m.includes('valvpresa') && (c.aj.valv = c.aj.valv.map(() => r.valv + (R() - 0.5) * 0.02)));
  }
  return (
    prep && (c.ped = pedidoPrep(c, S.fama, { est: est, fator: fator(c), k: typeof px0 == 'string' ? px0 : S.n == 3 ? 'turbo' : 0 })),
    c
  );
}
const fator = c =>
  ({
    besouro: 1,
    kombi: 1.1,
    opala: 1.5,
    caravan: 1.5,
    omega: 1.9,
    suprema: 1.9,
    kadett: 1.5,
    f147: 0.9,
    corcel: 1,
    delrey: 1.1,
    belina: 1.1,
    palio: 1.1,
    marea: 2,
    mareaw: 2,
    jacare: 3.2,
    s113: 4,
    p93: 3.6,
    p93c: 3.6,
    p93t: 3.6,
    fnm: 3.1,
    fnm180: 3.1,
    fnm210: 3.1,
    m1113: 2.5,
    m1113b: 2.5,
    f4000: 2,
    valmet: 1.8,
  })[c.mod];
const frase = r => pick(ANUNCIO.filter(f => (r < 0.5 ? !/sobra ferrugem/.test(f) : !/Lataria boa/.test(f))));
function enche() {
  for (; S.fila.length < 3;) S.fila.push(pedido());
  for (; S.anun.length < 3;) {
    let mods = k_LA.filter(m => !S.anun.some(a => a.mod == m)),
      mod = pick(mods),
      q = 0.3 + R() * 0.4,
      rust = 0.35 + R() * 0.6,
      c = k_K0(mod, { q: q, rust: rust });
    ((c.frase = frase(rust)), (c.preco = 0), S.anun.push(c));
  }
}
const cv = $('c');
const rd = new THREE.WebGLRenderer({ canvas: cv, antialias: !0, powerPreference: 'high-performance' });
rd.toneMapping = THREE.ACESFilmicToneMapping;
rd.toneMappingExposure = 1.02;
rd.shadowMap.enabled = !0;
rd.shadowMap.type = k_Fa ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
const cena = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(38, 1, 0.05, 120);
const pm = new THREE.PMREMGenerator(rd);
let amb = pm.fromScene(new RoomEnvironment(), 0.03).texture;
let k_NA = null;
cena.environment = amb;
cena.environmentIntensity = 0.62;
cena.background = new THREE.Color('#9dafb9');
cena.fog = new THREE.Fog('#8e9c94', k_Fa ? 90 : 120, k_Fa ? 300 : 400);
let k_YL = criaSombraAmb();
let k_xT = null;
const tex = (w, h, f) => {
  let c = document.createElement('canvas');
  ((c.width = w), (c.height = h), f(c.getContext('2d'), w, h));
  let t = new THREE.CanvasTexture(c);
  return ((t.colorSpace = THREE.SRGBColorSpace), (t.anisotropy = 4), t);
};
let k_UA = k_zS(pm, tex);
k_vv('ceu.webp', t => {
  ((k_NA = t), (k_UA = pm.fromEquirectangular(t).texture), (cena.background = t));
  for (let e of [pista, circ]) e && ((e.cena.environment = k_UA), (e.cena.background = t));
});
k_vv('galpao.webp', t => {
  amb = pm.fromEquirectangular(t).texture;
});
function oficina() {
  let g_2 = new THREE.Group(),
    M_2 = (c, r = 0.9, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m }),
    pt = tex(1024, 1024, (x, w, h) => {
      ((x.fillStyle = '#6f706b'), x.fillRect(0, 0, w, h));
      for (let i = 0; i < 9e3; i++)
        ((x.fillStyle = `rgba(${R() < 0.5 ? '20,20,18' : '190,188,178'},${R() * 0.09})`),
          x.fillRect(R() * w, R() * h, 1 + R() * 5, 1 + R() * 4));
      for (let i = 0; i < 24; i++) {
        let a = R() * w,
          b = R() * h,
          r = 20 + R() * 90,
          q = x.createRadialGradient(a, b, 2, a, b, r);
        (q.addColorStop(0, 'rgba(22,18,14,.35)'), q.addColorStop(1, 'rgba(22,18,14,0)'), (x.fillStyle = q), x.fillRect(0, 0, w, h));
      }
      ((x.strokeStyle = '#0004'), (x.lineWidth = 3));
      for (let k of [256, 512, 768]) (x.beginPath(), x.moveTo(k, 0), x.lineTo(k, h), x.moveTo(0, k), x.lineTo(w, k), x.stroke());
    });
  ((pt.wrapS = pt.wrapT = THREE.RepeatWrapping), pt.repeat.set(3, 3));
  let f_2 = new THREE.Mesh(
    (() => {
      let f = new THREE.Shape();
      (f.moveTo(-9.2, -11), f.lineTo(9.2, -11), f.lineTo(9.2, 11), f.lineTo(-9.2, 11), f.closePath());
      let m = new THREE.Path();
      (m.moveTo(k__l.x0, -0.46),
        m.lineTo(k__l.x0, 0.46),
        m.lineTo(k__l.x1, 0.46),
        m.lineTo(k__l.x1, -0.46),
        m.closePath(),
        f.holes.push(m));
      let h = new THREE.ShapeGeometry(f),
        p = h.attributes.position,
        A = h.attributes.uv;
      for (let g = 0; g < p.count; g++) A.setXY(g, (p.getX(g) + 9.2) / 18.4, (p.getY(g) + 11) / 22);
      return h;
    })(),
    new THREE.MeshStandardMaterial({ map: pt, roughness: 0.72 }),
  );
  (k_o6(f_2.material, 3),
    (f_2.material.roughness = 0.55),
    sujaMaterial(f_2.material, { tex: 'concreto', tam: 3.2, plano: 1, k: 1, kn: 0.9, forca: 0.06, sujo: 0, rug: 0.2 }),
    (f_2.rotation.x = -PI / 2),
    (f_2.receiveShadow = !0),
    g_2.add(f_2));
  {
    let par = criaMalha(),
      m = criaMalha(),
      h = k__l,
      p = 1.45,
      A = h.x1 - h.x0,
      g = (h.x0 + h.x1) / 2;
    par.cx(A + 0.3, 0.12, 1.2, '#6c6960', g, -p - 0.06, 0);
    for (let x of [-1, 1]) {
      (par.cx(A + 0.3, p + 0.1, 0.14, '#99958a', g, -p / 2 - 0.05, x * 0.53), par.cx(A + 0.2, 0.05, 0.08, '#e2b52a', g, 0.02, x * 0.5));
      for (let M of [-3.4, -1, 1.6]) m.cx(0.42, 0.13, 0.05, '#fff3c4', M, -0.42, x * 0.455);
    }
    (par.cx(0.14, p + 0.1, 1.2, '#99958a', h.x1 + 0.07, -p / 2 - 0.05, 0),
      par.cx(0.14, p + 0.1, 1.2, '#99958a', h.x0 - 0.07, -p / 2 - 0.05, 0));
    for (let x = 0; x < 5; x++) {
      let M = (-p * (x + 1)) / 6;
      (par.cx(0.44, p + M, 0.92, '#8a877d', h.x0 + 0.22 + x * 0.44, (M - p) / 2, 0),
        par.cx(0.06, 0.02, 0.92, '#e2b52a', h.x0 + 0.41 + x * 0.44, M + 0.011, 0));
    }
    let b = par.fim();
    ((b.receiveShadow = !0), g_2.add(b));
    let _ = m.fim({ emissive: '#ffe9a8', emissiveIntensity: 1.8 });
    ((_.castShadow = !1), g_2.add(_));
  }
  let par_2 = tex(1024, 512, (x, w, h) => {
      ((x.fillStyle = '#d9cfb6'),
        x.fillRect(0, 0, w, h),
        (x.fillStyle = '#23606a'),
        x.fillRect(0, h * 0.52, w, h * 0.48),
        (x.fillStyle = '#c23a1e'),
        x.fillRect(0, h * 0.5, w, h * 0.025));
      for (let i = 0; i < 2600; i++)
        ((x.fillStyle = `rgba(40,30,20,${R() * 0.06})`), x.fillRect(R() * w, R() * h, 2 + R() * 18, 1 + R() * 8));
      for (let i = 0; i < 60; i++) {
        let X = R() * w;
        ((x.fillStyle = `rgba(30,22,14,${R() * 0.1})`), x.fillRect(X, h * 0.6 + R() * h * 0.2, 2 + R() * 3, h));
      }
    }),
    pared = (x, z, r, w = 18.2, y0 = 0) => {
      let G_ = new THREE.PlaneGeometry(w, 4.6 - y0),
        u_ = G_.attributes.uv;
      for (let i = 0; i < 4; i++) u_.setXY(i, 0.5 + ((x + (u_.getX(i) - 0.5) * w) / 18.2), (y0 + u_.getY(i) * (4.6 - y0)) / 4.6);
      let m = new THREE.Mesh(G_, new THREE.MeshStandardMaterial({ map: par_2, roughness: 0.92 }));
      (k_HS(m.material),
        sujaMaterial(m.material, { tex: 'reboco', tam: 1.9, k: 0.6, kn: 0.6, forca: 0.05, sujo: 0.22, alt: 1 }),
        (m.material.shadowSide = THREE.DoubleSide),
        (m.castShadow = m.receiveShadow = !0),
        m.position.set(x, 2.3 + y0 / 2, z),
        (m.rotation.y = r),
        g_2.add(m));
    };
  // a parede de tras tem a passagem para a ala dos carros
  (pared(0, -5.2, 0), pared((PORTA_A[0] - 9.1) / 2, 9, PI, PORTA_A[0] + 9.1), pared((PORTA_A[1] + 9.1) / 2, 9, PI, 9.1 - PORTA_A[1]), pared((PORTA_A[0] + PORTA_A[1]) / 2, 9, PI, PORTA_A[1] - PORTA_A[0], 2.6));
  let teto = new THREE.Mesh(new THREE.PlaneGeometry(18.4, 17.2), M_2('#2a302e'));
  (k_GS(teto.material),
    (teto.material.shadowSide = THREE.DoubleSide),
    (teto.castShadow = !0),
    (teto.rotation.x = PI / 2),
    teto.position.set(0, 4.6, 0.55),
    g_2.add(teto));
  let lz = new THREE.MeshBasicMaterial({ color: '#fff6e0' });
  for (let x of [-3.2, 0, 3.2]) {
    let m = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 4.2), lz);
    (m.position.set(x, 4.2, -0.2), g_2.add(m));
  }
  let pl = (w, h, x, y, z, fn2) => {
    let m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshStandardMaterial({ map: (fn2.viva ? viva.bind(null, fn2.viva) : tex)(512, ((512 * h) / w) | 0, fn2), roughness: 0.8 }),
    );
    (m.position.set(x, y, z), g_2.add(m));
  };
  (pl(3.2, 0.8, 5.4, 3.3, -5.18, Object.assign((x, w, h, e) => faixa(x, w, h, e), { viva: 'box' })),
    pl(2.4, 1.3, -3.6, 2.2, -5.17, (x, w, h) => {
      ((x.fillStyle = '#b89562'), x.fillRect(0, 0, w, h), (x.fillStyle = '#2a2119'));
      for (let i = 0; i < 13; i++) for (let j = 0; j < 7; j++) x.fillRect(20 + i * 38, 20 + j * 38, 3, 3);
      x.fillStyle = '#bfc4c4';
      for (let i = 0; i < 9; i++) {
        let X = 36 + i * 50,
          l = 70 + i * 12;
        (x.fillRect(X, 40, 11, l), x.beginPath(), x.arc(X + 5, 40, 13, 0, 7), x.arc(X + 5, 40 + l, 12, 0, 7), x.fill());
      }
    }),
    pl(1.1, 1.5, 3.1, 2.3, -5.17, (x, w, h) => {
      ((x.fillStyle = '#efe6d0'),
        x.fillRect(0, 0, w, h),
        (x.fillStyle = '#14323a'),
        x.fillRect(0, 0, w, 120),
        (x.fillStyle = '#fff'),
        (x.font = '800 60px Arial'),
        (x.textAlign = 'center'),
        x.fillText('1 9 9 5', w / 2, 82),
        (x.fillStyle = '#1b2420'),
        (x.font = '700 34px Arial'));
      for (let i = 1; i < 32; i++) x.fillText(i, 60 + ((i + 1) % 7) * 66, 190 + (((i + 1) / 7) | 0) * 72);
    }));
  let banc = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.09, 0.75), M_2('#7a5230', 0.75));
  banc.position.set(-3.4, 0.93, -4.75);
  let perna = new THREE.Mesh(new THREE.BoxGeometry(5, 0.88, 0.6), M_2('#35403d', 0.8));
  (perna.position.set(-3.4, 0.44, -4.75), g_2.add(banc, perna));
  let cx = (x, y, z, w, h, d, c) => {
    let m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M_2(c, 0.5, 0.2));
    (m.position.set(x, y, z), (m.castShadow = !0), g_2.add(m));
  };
  (cx(-5, 1.12, -4.7, 0.6, 0.3, 0.35, '#c23a1e'),
    cx(-2.4, 1.05, -4.75, 0.35, 0.16, 0.25, '#2b5b8c'),
    cx(4.6, 0.5, -4.6, 0.9, 1, 0.6, '#b8261a'));
  for (let i = 0; i < 4; i++) cx(4.6, 0.18 + i * 0.22, -4.28, 0.8, 0.17, 0.04, '#d8452f');
  for (let i = 0; i < 4; i++) {
    let m = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.1, 10, 24), M_2('#151515', 0.95));
    ((m.rotation.x = PI / 2), m.position.set(6.2, 0.1 + i * 0.2, -4.2), g_2.add(m));
  }
  for (let [x, c] of [
    [5.9, '#2b5b8c'],
    [6.5, '#c9a227'],
  ]) {
    let m = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.88, 24), M_2(c, 0.5, 0.3));
    (m.position.set(x, 0.44, -3.2), (m.castShadow = !0), g_2.add(m));
  }
  for (let o of g_2.children) o.position.z < -3.1 && (o.position.z -= 2.7);
  return g_2;
}
cena.add(oficina());
const sol = new THREE.SpotLight('#fff1d8', 95, 0, 0.85, 0.7, 1.6);
sol.position.set(2.2, 4.2, 3.6);
sol.castShadow = !0;
sol.shadow.mapSize.set(k_Fa ? 1024 : 2048, k_Fa ? 1024 : 2048);
sol.shadow.radius = 3;
sol.shadow.bias = -6e-4;
sol.shadow.normalBias = 0.03;
sol.shadow.autoUpdate = !1;
cena.add(sol, sol.target);
const l3 = new THREE.DirectionalLight('#ffe9c8', 1.1);
l3.position.set(2, 3.5, -6);
cena.add(l3);
k_xT = luzGalpao(cena, [l3]);
const somb = new THREE.Mesh(
  new THREE.PlaneGeometry(1, 1),
  new THREE.MeshBasicMaterial({
    map: tex(256, 128, (x, w, h) => {
      macio(x, w, h, 46, 40, 36, '0,0,0');
    }),
    transparent: !0,
    opacity: 0.75,
    depthWrite: !1,
  }),
);
somb.rotation.x = -PI / 2;
somb.position.y = 6e-3;
cena.add(somb);
const O = {
  t: new THREE.Vector3(0, 0.7, 0),
  yaw: 0.7,
  pit: 0.24,
  d: 6.5,
  T: new THREE.Vector3(0, 0.7, 0),
  Y: 0.7,
  P: 0.24,
  D: 6.5,
  min: 1,
  max: 11,
  livre: 0,
  off: 0,
};
let k_Io = 1;
let k_QE = 1;
let k_EA = 0;
let k_TA = 0;
let k__0 = { t: 1, p: new THREE.Vector3(), q: new THREE.Quaternion() };
let k__T = (t, e) => (k_Io ? (t < e ? 64 : 48) : t < e ? 74 : 60);
function vai(t, y, p, d, min, max) {
  if (((k_Io = 1), O.T.copy(t), y != null)) {
    for (; y - O.yaw > PI;) y -= 2 * PI;
    for (; y - O.yaw < -PI;) y += 2 * PI;
    O.Y = y;
  }
  ((O.P = p ?? O.P), (O.D = d ?? O.D), (O.min = min ?? O.min), (O.max = max ?? O.max));
}
function tela() {
  let w = innerWidth,
    h = innerHeight;
  (rd.setPixelRatio(Math.min(devicePixelRatio || 1, MAX ? 2.5 : LEVE ? 1.2 : 2) * ql),
    rd.setSize(w, h, !1),
    (cam.aspect = w / h),
    (cam.fov = k__T(w, h)),
    cam.updateProjectionMatrix(),
    pista && pista.tela(w / h),
    circ && circ.tela(w / h));
}
const QMIN = LEVE ? 0.6 : 0.75; // nunca borra mais que isso
let ql = 1;
// nitidez automatica: desce quando o quadro atrasa e volta a subir quando sobra folga
let nzA = 0,
  nzB = 0,
  nzT = 0,
  nzM = 1;
function nitidez(dt) {
  if (aqN) return; // aquecimento da capa nao conta
  ((nzA += dt), nzB++, (nzT += dt));
  if (nzB < 30) return;
  const m = nzA / nzB,
    muda = q => ((ql = q), (nzT = 0), tela());
  nzA = nzB = 0;
  if (m > 0.024 && nzT > nzE) {
    // baixou e nao adiantou: o limite e do aparelho (modo de pouca energia trava em 30), entao devolve
    if (nzP && m > nzP * 0.94 && m < 0.037) {
      if (++nzI > 1) return ((nzI = nzP = 0), (nzE = 25), muda(nzV));
    } else ((nzI = 0), nzP || (nzV = ql));
    if (ql <= QMIN) return;
    ((nzP = m), (nzE = 0), (nzM = Math.max(QMIN, ql * 0.94)), muda(Math.max(QMIN, ql * cl(Math.sqrt(0.0175 / m), 0.65, 0.9))));
    try {
      localStorage.setItem('mrlife-nit', ql.toFixed(2));
    } catch {}
  } else if (m < 0.0185) {
    ((nzP = nzI = 0), (nzE = 0));
    if (ql < nzM && nzT > 8) muda(Math.min(nzM, ql * 1.1));
    else if (nzT > 45 && nzM < 1) ((nzM = Math.min(1, nzM * 1.15)), (nzT = 0));
  }
}
let nzP = 0,
  nzI = 0,
  nzE = 0,
  nzV = 1;
try {
  ql = nzV = cl(+localStorage.getItem('mrlife-nit') || 1, QMIN, 1);
} catch {}
/* Aquecimento: enquanto a capa esta na tela, compila todos os efeitos e manda malhas e texturas
   da oficina, do galpao e do portao para a placa. Antes isso acontecia andando, em trancos. */
let aqN = 1,
  aqE = 0,
  aqQ = 0,
  aqC = null;
const aqV = [[3, 3, 3.9], [8, 0, 0], [14, 0, 0], [24, 3, 3.1], [-8, -1, 3.1], [-13, -3, 3.1], [-26, -4, 0], [-18, 3, 1.6], [-18, 3, 4.7], [8, 0, 3.1], [-13, -3, 1.6], [-13, -3, 4.7], [18, 6, 2.5]];
function aquece() {
  if (!aqN || ++aqQ % (mode == 'capa' ? 2 : 6)) return;
  if (aqE == 0) {
    if (aqQ > 8 && !PATIO.prepara()) aqE = 1;
  } else if (aqE == 1) {
    aqE = 2;
    poeOrdem();
    const f = () => ((aqE = 3), (aqN = aqV.length));
    rd.compileAsync(cena, cam).then(f, f);
  } else if (aqE == 3) {
    const [x, z, a] = aqV[--aqN],
      w = innerWidth,
      h = innerHeight;
    aqC ||= new THREE.PerspectiveCamera(80, 1, 0.1, 400);
    (aqC.position.set(x, 1.65, z), aqC.lookAt(x + Math.cos(a), 1.6, z + Math.sin(a)), aqC.updateMatrixWorld());
    (k_Oc.corta(aqC), S && PATIO.quadro(0, aqC, 'casa', aqC));
    (rd.setViewport(0, 0, 16, 16), rd.setScissor(0, 0, 16, 16), rd.setScissorTest(!0), rd.render(cena, aqC));
    (rd.setScissorTest(!1), rd.setViewport(0, 0, w, h));
    // efeito compilado fica guardado: trocar de carro nao joga fora
    for (const p of rd.info.programs) p.fixo || ((p.fixo = 1), p.usedTimes++);
    (k_Oc.corta(k_MA()), S && PATIO.quadro(0, k_MA(), mode, cam));
  }
}
let pista = null;
let circ = null;
const l2 = new THREE.Vector3();
let k_th = new THREE.Vector3();
function camera(dt) {
  let k = 1 - Math.exp(-dt * 7),
    w = innerWidth,
    h_2 = innerHeight,
    ls = h_2 < 480,
    ab = $('sh').classList.contains('hide') || mode == 'capa',
    sh = ab ? 0 : $('sh').offsetHeight,
    fw = ls && sh ? w - 340 : w,
    fh = ls ? h_2 - 30 : Math.max(170, h_2 - sh - 64);
  if (k_Io !== k_QE && ((k_QE = k_Io), (k__0.t = 0), k__0.p.copy(cam.position), k__0.q.copy(cam.quaternion), k_Io && mode != 'capa')) {
    let f = cam.position.x - O.T.x,
      m = cam.position.y - O.T.y,
      h = cam.position.z - O.T.z,
      p = Math.hypot(f, h);
    for (O.t.copy(O.T), O.yaw = Math.atan2(h, f); O.Y - O.yaw > PI;) O.yaw += 2 * PI;
    for (; O.Y - O.yaw < -PI;) O.yaw -= 2 * PI;
    ((O.pit = cl(Math.atan2(m, p), -0.4, 1.3)), (O.d = cl(Math.hypot(p, m), 0.6, 12)));
  }
  if (((cam.fov += (k__T(w, h_2) - cam.fov) * k), k_Io)) {
    let f = h_2 / 2 / Math.tan((cam.fov * PI) / 360),
      dd = mode == 'lata' ? 0.84 : 1,
      dd_2 = Math.max((O.D * dd * f) / fw, (O.D * (mode == 'motor' ? 0.8 : 0.4) * f) / fh);
    (O.t.lerp(O.T, k), (O.yaw += (O.Y - O.yaw) * k * 0.8), (O.pit += (O.P - O.pit) * k), (O.d += (cl(dd_2, 0.35, 12) - O.d) * k));
    let c = Math.cos(O.pit),
      A = C && DIESEL(C.t);
    if (
      (l2.set(O.t.x + Math.cos(O.yaw) * c * O.d, O.t.y + Math.sin(O.pit) * O.d, O.t.z + Math.sin(O.yaw) * c * O.d),
      mode != 'patio'
        ? ((l2.x = cl(l2.x, -8.5, k_Es ? Math.min(10.5, -9.7 - k_Es.x) : mode == 'capa' ? 8.5 : 10.5)),
          (l2.z = k_Es ? cl(l2.z, -3.7, 3.7) : cl(l2.z, -7.4, 8.4)),
          // fora do vao do portao tem parede em x = 9,1
          k_Es || mode == 'capa' || (l2.x = Math.min(l2.x, 8.75 + 1.75 * cl(3.4 - Math.abs(l2.z), 0, 1))))
        : PATIO.limite(l2),
      mode == 'capa')
    )
      l2.y = cl(l2.y, 0.12, 4.1);
    else {
      l2.y = cl(
        l2.y,
        0.34,
        mode == 'motor' ? (A ? 2.7 : 2.1) : O.pit > 0.7 ? (A ? 4 : 2.7) : mode == 'patio' ? (O.T.y > 2.4 ? 2.7 : 1.95) : A ? 2.4 : 1.9,
      );
      let cam_2 = Math.hypot(l2.x - k_th.x, l2.z - k_th.z) / Math.max(dt, 0.001);
      k_EA += (cl(cam_2 / 1.6, 0, 1) - k_EA) * Math.min(1, dt * 7);
      let b = k_TA;
      ((k_TA += Math.min(cam_2, 3) * dt * 4.1),
        k_EA > 0.4 && k__0.t >= 1 && Math.floor(k_TA / PI) != Math.floor(b / PI) && ef('pisa'),
        k_th.copy(l2),
        (l2.y += Math.abs(Math.sin(k_TA)) * 0.026 * k_EA));
    }
    (cam.position.copy(l2), cam.lookAt(O.t));
  } else (PES.camera(cam), k_th.copy(cam.position));
  if (k__0.t < 1) {
    k__0.t = Math.min(1, k__0.t + dt / 0.6);
    let f = k__0.t * k__0.t * (3 - 2 * k__0.t);
    (l2.copy(cam.position), cam.position.lerpVectors(k__0.p, l2, f));
    let ox = cam.quaternion.clone();
    cam.quaternion.slerpQuaternions(k__0.q, ox, f);
  }
  let ox_2 = ls && sh ? 170 : 0,
    oy = ls ? 0 : ((sh - (k_Io ? 40 : 0)) / 2) * (k_Io || sh ? 1 : 0);
  ((O.ox = (O.ox || 0) + (ox_2 - (O.ox || 0)) * k),
    (O.oy = (O.oy || 0) + (oy - (O.oy || 0)) * k),
    cam.setViewOffset(w, h_2, O.ox, O.oy, w, h_2),
    cam.updateMatrixWorld(),
    (O.vis = [fw, ls ? h_2 : h_2 - sh, ls ? 0 : sh]));
  let u = (ls ? h_2 : h_2 - sh) * 0.5 + 'px';
  O.st != u + (ls && sh) &&
    ((O.st = u + (ls && sh)),
    ($('fpE').style.top = $('fpD').style.top = u),
    ($('fpD').style.right = ls && sh ? 'calc(350px + var(--sr))' : ''));
}
let k_eh = 0;
let k_bA = new THREE.Vector3();
function passoMaos(t) {
  k_eh += t;
  let e = O.vis,
    n =
      mode == 'casa'
        ? 'chave'
        : mode == 'motor'
          ? aba == 'pecas'
            ? modo == 'ver'
              ? 'vazia'
              : 'catraca'
            : aba == 'diag'
              ? 'ponta'
              : aba == 'flu'
                ? 'garrafa'
                : 'chave'
          : mode == 'lata'
            ? k_El.DE[fer]
            : mode == 'patio'
              ? k_wT || 'catraca'
              : /^(chassi|cambio)$/.test(mode)
                ? 'catraca'
                : mode == 'tuning'
                  ? 'chave'
                  : null;
  if ((k_El.pega(n), !n)) return;
  let a = 0;
  if (mode == 'lata' && usa && ult) {
    a = 1;
    let i = fer == 'tinta' || fer == 'fundo' ? 0 : 1;
    k_El.mira(
      (ult.clientX / e[0]) * 2 - 1 + (i ? Math.sin(k_eh * 17) * 0.03 : 0.06),
      1 - (ult.clientY / e[1]) * 2 + (i ? Math.cos(k_eh * 15) * 0.02 : -0.1),
      i ? 0.6 : 0.52,
    );
  } else if (seg && seg.on)
    if (((a = 1), mode == 'motor' && sel && mot)) {
      let i = mot.userData.parts.get(sel);
      (i.group.getWorldPosition(k_bA), i.c0 && k_bA.copy(i.c0), k_bA.project(cam));
      let r = k_tT(n, k_eh);
      k_El.mira(
        cl(((((k_bA.x + 1) / 2) * innerWidth) / e[0]) * 2 - 1, -0.7, 0.7) + r[0],
        cl(1 - ((((1 - k_bA.y) / 2) * innerHeight) / e[1]) * 2, -0.6, 0.6) + r[1],
        0.74,
        r[2],
      );
    } else {
      let i = k_tT(n, k_eh);
      k_El.mira(0.05 + i[0], -0.05 + i[1], 0.58, i[2]);
    }
  if (!a) {
    let i = k_Io ? k_EA : PES.P.bob,
      r = k_Io ? k_TA : PES.P.ph;
    k_El.descansa(Math.cos(r) * 0.012 * i, Math.abs(Math.sin(r)) * 0.012 * i + Math.sin(k_eh * 1.4) * 0.0025);
  }
  (k_El.passo(t, a ? 18 : 9), k_El.desenha(rd, 0, e[2], e[0], e[1]));
}
const cacheM = {};
function motorBase(t) {
  return cacheM[t] || (cacheM[t] = buildEngine(t));
}
let k_Dc = criaCapo({ rd: rd, cena: cena });
let k_El = criaMaos({ amb: amb });
let k_Zo = criaMaoCena();
let porDentro = 1;
try {
  porDentro = localStorage.getItem('mrlife-cam') !== 'fora';
} catch {}
let C = null;
let car = null;
let mot = null;
let mat = null;
let eng = null;
let grupoM = null;
let ghost = new THREE.MeshPhysicalMaterial({ color: '#7fb6c4', transparent: !0, opacity: 0.09, roughness: 0.2, depthWrite: !1 });
function cor(c) {
  return c.corNova || c.cor;
}
function poe(c) {
  if ((tiraCarro(), (C = c), !c)) return;
  MARCA.m = (S && S.vida && S.vida.emp) || 'sadia';
  if (
    ((mat = L.material(c.cor)),
    c.corNova && mat.userData.nova.value.set(c.corNova),
    (car = c.cjt ? PATIO.corpo(c, mat) : buildCar(c.mod, { paint: mat })),
    (c.gr || (c.gr === 0 && c.mod == 'p93t')) && (k__1(car, tex, 1, c.gr, MARCA.m), car.traverse(o => o.isMesh && !o.visible && (o.userData.oc = 1))),
    !c.gr && c.dono == 'meu' && vesteMarca(car, MARCA.m),
    car.userData.frg && car.userData.frg(S && S.vida && S.vida.at && S.vida.at.st && /^(frango|pinto|ovos|suino|leitao|matriz)$/.test(S.vida.at.c) ? 1 : 0, S && S.vida && S.vida.at && S.vida.at.c),
    S && S.vida && S.vida.at && S.vida.at.st && c.dono == 'meu' && cargaAberta(car, c.mod, S.vida.at.c, 1, tex),
    car.userData.setCor && car.userData.setCor(c.corNova || c.cor),
    car.userData.pintarBlusa && CAR_INFO[c.mod].blusa)
  ) {
    let M = tex(1024, 1024, (x, w, h) => {
      ((x.fillStyle = '#000'), x.fillRect(0, 0, w, h), car.userData.pintarBlusa(x, w, h, '#fff'));
    });
    ((M.colorSpace = ''), (mat.userData.M.value = M), mat.userData.cM.value.set(CAR_INFO[c.mod].blusa));
  }
  (car.traverse(o => {
    o.isMesh && (o.castShadow = !0);
  }),
    c.dono == 'meu' && vesteEmpresa(car),
    c.vis && enfeita(car, c.vis, !!(VIDA && VIDA.T[c.mod] && VIDA.T[c.mod].cav)),
    cena.add(car),
    (sol.shadow.needsUpdate = !0));
  let b = car.userData.body;
  ((c._map = mapa(c.mod, b, car)),
    c._l || (c.lata ? (c._l = L.desempacota(c.lata)) : ((c._l = L.novaLata()), L.enferruja(c._l, c._map, c.rust, c.seed))),
    L.sangra(c._l, c._map),
    mat.userData.envia(c._l),
    notaLata(c),
    veste(car, mat, c),
    somb.scale.set(car.userData.length * 1.12, car.userData.width * 1.5, 1),
    sol.target.position.set(0, 0.4, 0),
    liga(c));
}
const mapas = {};
function mapa(m, b, g) {
  return mapas[m] || (mapas[m] = L.mapear(b, g));
}
function liga(c) {
  (desligaMotor(), (eng = new Motor(VARIANTE[c.mod])), eng.setPrep(prepDe(c)), (eng.est = est(c)));
}
function desligaMotor() {
  eng && (eng.desliga(), (eng.acel = 0));
}
function tiraCarro() {
  if ((desligaMotor(), (eng = null), car)) {
    (cena.remove(car),
      car.traverse(o => {
        if (o.isMesh) {
          o.geometry.dispose();
          for (const m of [].concat(o.material)) {
            for (const k of ['map', 'normalMap', 'roughnessMap', 'emissiveMap', 'alphaMap']) m[k] && m[k].dispose();
            m.dispose();
          }
        }
      }));
    const u = mat.userData;
    (u.A.dispose(), u.B.dispose(), u.M.value.dispose(), (car = null));
  }
  saiMotor();
}
function lugarMotor() {
  let u = car.userData,
    xs = u.wheels.map(w => w.position.x),
    f = Math.max(...xs),
    t = Math.min(...xs);
  if (DIESEL(C.t)) {
    let [a, b] = {
      jacare: [0.12, 1.14],
      s113: [0.22, 1.12],
      p93: [0.2, 1.05],
      p93c: [0.2, 1.05],
      p93t: [0.15, 1.05],
      fnm: [0.2, 1.05],
      fnm180: [0.2, 1.05],
      fnm210: [0.2, 1.05],
      m1113: [0.28, 1.02],
      m1113b: [0.28, 1.02],
      f4000: [-0.05, 0.86],
      valmet: [-0.55, 0.92],
    }[C.mod];
    return { p: new THREE.Vector3(f + a, b, 0), r: PI / 2 };
  }
  return TRANS(C.t)
    ? { p: new THREE.Vector3(f - 0.05, 0.52, 0), r: 0 }
    : C.t == 'boxer'
      ? { p: new THREE.Vector3(t - 0.32, 0.5, 0), r: -PI / 2 }
      : { p: new THREE.Vector3(f - (C.t == 'ohv' ? -0.02 : 0.05), C.t == 'ohv' ? 0.55 : 0.58, 0), r: PI / 2 };
}
function entraMotor() {
  if (mot) return;
  mot = motorBase(C.t);
  let q = lugarMotor();
  ((grupoM = new THREE.Group()),
    grupoM.position.copy(q.p),
    (grupoM.rotation.y = q.r),
    grupoM.add(mot),
    C.tn && (C.tn.i.turbo1 || C.tn.i.turbo2) && grupoM.add(caracol(C, mot)),
    cena.add(grupoM));
  for (let [id, p] of mot.userData.parts)
    (p.o || (p.o = p.group.position.clone()),
      (p.dest = void 0),
      (p.k = C.off[id] ? 1 : 0),
      (p.group.visible = !0),
      p.group.position.copy(p.o),
      (p.c0 = new THREE.Box3().setFromObject(p.group).getCenter(new THREE.Vector3())),
      (p.group.visible = !C.off[id]));
  ((k_Dc.trator = C.mod == 'valmet'),
    k_Dc.abre(car, C.mod, mat, ghost),
    (somb.visible = k_Dc.solido),
    ef('porta'),
    (sol.shadow.needsUpdate = !0));
}
let k_SE = 0;
let k_vA = 0;
let k_Zv = new THREE.Raycaster();
let k_Xv = new THREE.Vector3();
function passoCapo(t) {
  k_Dc.passo(t);
  let e = k_Dc.caixa();
  if (!e || !mot || (k_SE -= t) > 0) return;
  k_SE = 0.14;
  let n = sel && mot.userData.parts.get(sel);
  (n && n.c0 ? k_Xv.copy(n.c0) : k_Xv.copy(grupoM.position).setY(grupoM.position.y + 0.16), l2.copy(k_Xv).sub(cam.position));
  let a = l2.length();
  (k_Zv.set(cam.position, l2.normalize()),
    (k_Zv.far = a - 0.03),
    (k_vA = k_Zv.intersectObject(car.userData.body, !1).some(s => {
      let c = s.point;
      return !(c.x > e.x0 && c.x < e.x1 && c.y > e.y && c.y < (e.Y ?? 9) && Math.abs(c.z) < e.z);
    })
      ? k_vA + 1
      : 0));
  let o = !(k_vA > 2);
  o != k_Dc.solido && (k_vA > 2 || k_vA == 0) && (k_Dc.pele(o ? 1 : 0), (somb.visible = o), (sol.shadow.needsUpdate = !0));
}
function saiMotor() {
  if ((k_Dc.fecha(), grupoM)) {
    for (let o of grupoM.children)
      o !== mot &&
        o.traverse(m => {
          m.isMesh && (m.geometry.dispose(), m.material.dispose());
        });
    (cena.remove(grupoM), (grupoM = null), (mot = null));
  }
  (car &&
    car.traverse(o => {
      o.isMesh && o.userData.mt && ((o.material = o.userData.mt), (o.visible = !o.userData.oc));
    }),
    (somb.visible = !!car),
    (sol.shadow.needsUpdate = !0),
    marca(null));
}
let sel = null;
let hl = [];
function marca(id) {
  for (const [m, e, i] of hl) m.material = e;
  if (((hl = []), (sel = id), !id || !mot)) return;
  const p = mot.userData.parts.get(id);
  p &&
    p.group.traverse(o => {
      if (o.isMesh && o.material && o.material.opacity !== 0 && o.material.emissive) {
        hl.push([o, o.material]);
        const n = o.material.clone();
        (n.emissive.set('#ff8a1e'), (n.emissiveIntensity = 0.55), (o.material = n));
      }
    });
}
let mode = 'capa';
let msgT = 0;
let volta = null;
const diz = (s, t = 3.4) => {
  (($('msg').textContent = s), ($('msg').style.opacity = 1), $('msg').classList.add('ve'), $('ui').classList.add('av'), (msgT = t));
};
$('msg').onclick = () => (msgT = 0.01);
const ef = (n, o) => som && som.efeito(n, o);
const rol = /* @__PURE__ */ new Map();
let rolK = '';
const filasH = () =>
  [...$('sh').querySelectorAll('.mg')].map((e, i) => {
    const b = e.querySelector('button'),
      d = b && b.id.match(/^[a-z]+_?/i);
    return [e, (d ? d[0] : 'x') + i];
  });
function fixa(sh) {
  let d = sh.querySelector('.pe');
  const u = sh.lastElementChild;
  if (!d && u && u.matches('button.big')) {
    const q = u.previousElementSibling;
    ((d = document.createElement('div')), (d.className = 'pe'), sh.append(d), q && q.id == 'tq' && d.append(q), d.append(u));
  }
  (sh.classList.toggle('cp', !!d), (sh.style.scrollPaddingBottom = d ? d.offsetHeight + 8 + 'px' : ''));
}
const calaMsg = () => ((msgT = 0), ($('msg').style.opacity = 0), $('msg').classList.remove('ve'), $('ui').classList.remove('av'));
function folha(h) {
  const sh = $('sh');
  if (sh.innerHTML) {
    rolK && rol.set(rolK, sh.scrollTop);
    for (const [e, k] of filasH()) rol.set(k, e.scrollLeft);
  }
  (sh.classList.toggle('hide', !h), (sh.innerHTML = h || ''), pintaX(), ruaTela.car || ($('pn').innerHTML = ''), mode == 'casa' && rol.clear());
  const tt = $('tt').children[0].textContent,
    on = [...sh.querySelectorAll('.on,.a')].find(b => !b.closest('.mg'));
  (fixa(sh),
    (rolK = !h || mode == 'casa' || tt == 'Entrega' || sh.querySelector('#sg') ? '' : '|' + tt + '|' + (on ? on.textContent : '')),
    (sh.scrollTop = (!/^(<h2>Entregue|<p><b>)/.test(h || '') && rolK && rol.get(rolK)) || 0));
  for (const [e, k] of filasH()) {
    const f = e.firstElementChild;
    if (f && f.classList.contains('p')) continue;
    e.scrollLeft = rol.get(k) || 0;
    const s = e.querySelector('.on,.a');
    if (s) {
      const r = e.getBoundingClientRect(),
        q = s.getBoundingClientRect(),
        m = 44;
      q.left < r.left + 14 ? (e.scrollLeft -= r.left + m - q.left) : q.right > r.right - 14 && (e.scrollLeft += q.right - r.right + m);
    }
  }
}
let trava = 0;
const largou = () => {
  trava == 1 / 0 && (trava = performance.now() + 380);
};
for (const t of ['pointerup', 'pointercancel', 'touchend']) addEventListener(t, largou, !0);
const prende = () => {
  ((trava = 1 / 0),
    setTimeout(() => {
      trava == 1 / 0 && (trava = 0);
    }, 2500),
    setTimeout(() => {
      const s = document.elementFromPoint;
    }, 0));
};
function ev(m) {
  for (const k in m) {
    const e = $(k);
    e &&
      (e.onclick = () => {
        performance.now() < trava || (ef('encaixa'), m[k](e));
      });
  }
}
// X no canto de cima: fecha a tela aberta. Na estrada volta direto a dirigir
let fechaX = null;
const pintaX = () => $('xx').classList.toggle('hide', $('bk').classList.contains('hide') || $('bk').classList.contains('mn') || $('sh').classList.contains('hide') || mode == 'casa');
$('xx').onclick = () => {
  const f = fechaX || volta;
  (ef('porta'), f && f());
};
function topo(t, s, bk, bt) {
  (($('tt').children[0].textContent = t),
    ($('tt').children[1].textContent = s || ''),
    $('bk').classList.toggle('hide', !bk),
    ($('bk').textContent = bt || 'Voltar'),
    $('bk').classList.remove('mn'),
    (volta = bk),
    (fechaX = null),
    pintaX(),
    ($('gr').innerHTML = S ? `${din(S.m)}<small>\u2605 ${S.fama}</small>` : ''));
}
$('prt').onclick = () => {
  mode == 'casa' && (ef('encaixa'), $('prt').classList.add('hide'), telaProntos());
};
$('bk').onclick = () => {
  (ef('porta'), volta && volta());
};
const barra = (n, v) =>
  `<div class="ln"><span>${n}</span><b>${Math.round(v * 100)}%</b></div><div class="br"><i style="width:${v * 100}%;background:${v > 0.75 ? 'var(--vd)' : v > 0.45 ? '#c98a12' : 'var(--v)'}"></i></div>`;
const CXV = { p93t: [2, 1.7, -3.8], p93: [1.35, 0, -1.4], fnm: [1.35, 0, -2], fnm180: [2.1, -0.8, -3.7], m1113b: [0, -1.2, -3.4] };
function vistaCarro(y = 0.72, ty = 0) {
  vai(
    new THREE.Vector3(car && C && CXV[C.mod] ? CXV[C.mod][Math.cos(y) < 0 ? 2 : 0] : 0, (car ? car.userData.height * 0.45 : 0.7) + ty, 0),
    y,
    0.2,
    car
      ? Math.max(
          car.userData.length * 1.02,
          C && DIESEL(C.t) ? Math.max(car.userData.height * 1.35 + car.userData.length * 0.62, car.userData.length * 1.13) : 0,
        )
      : 5,
    1.2,
    C && DIESEL(C.t) ? 9.5 : 6.5,
  );
}
// leva a camera para um pedaco do caminhao: frente, traseira, lado, teto
function focoCarro(k) {
  if (!car) return;
  if (k == 'cor') return vistaCarro(0.72);
  car.updateMatrixWorld(!0);
  const b = new THREE.Box3();
  for (const q of car.children) q.name == 'enf' || b.expandByObject(q); // sem contar a antena
  const R_ = car.userData.wheels.map(w => w.position.x),
    fr = b.max.x, tr = Math.min(...R_) - 1, ed = Math.max(...R_), h = car.userData.height || b.max.y;
  // alvo x, altura, giro, inclinacao, distancia
  const [x, y, g, i, d] = {
    p: [fr - 0.3, 0.75, 0.42, 0.12, 4.6],
    m: [fr - 0.3, 0.85, 0.35, 0.12, 4.4],
    a: [fr + 0.4, 1.9, 0.95, 0.1, 6.6],
    f: [ed - 0.1, 1.5, 1.35, 0.12, 5.6],
    d: [ed - 0.1, 1.5, 1.3, 0.12, 4.6],
    h: [ed - 0.2, Math.min(h, 3.1) - 0.2, 0.62, 0.42, 5.6],
    l: [tr + 0.3, 0.75, 2.6, 0.12, 4.8],
    s: [b.min.x, 0.8, 2.85, 0.12, 4.6],
    n: [(ed + tr) / 2, 0.6, 1.25, 0.06, 7.4],
    e: [(ed + 2 * tr) / 3, 1, 1.75, 0.1, 9],
  }[k] || [0, 1, 0.72, 0.2, 9];
  vai(new THREE.Vector3(x, y, 0), g, i, d, 1.2, 10);
}
let k_k6 = 0;
// Vida na Estrada sem oficina: o caminhao fica na beira da estrada, nao no box
let foraG = null,
  foraE = null,
  foraB = null, // estrada ou galpao da transportadora
  foraL = null;
function foraCena(v) {
  if (!v == !foraL) return void (v && fundoFora());
  if (!v) {
    for (const o of foraL) o.visible = !0;
    ((foraL = null), (foraG.visible = !1));
    return;
  }
  if (!foraG) {
    foraG = new THREE.Group();
    const g = new THREE.Mesh(
      new THREE.CircleGeometry(110, 40).rotateX(-Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: '#4d6a34', roughness: 1 }),
    );
    g.position.y = -0.03;
    const t = new THREE.Mesh(new THREE.PlaneGeometry(220, 17).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#8a5433', roughness: 1 })),
      a = new THREE.Mesh(new THREE.PlaneGeometry(220, 7.4).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#3f4246', roughness: 0.95 })),
      f = new THREE.Mesh(new THREE.PlaneGeometry(220, 0.14).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#d9b23a', roughness: 0.9 })),
      s = new THREE.DirectionalLight('#fff0d6', 2.4);
    (t.position.set(0, -0.015, -1.5), a.position.set(0, -0.005, -8.6), f.position.set(0, 0, -8.6), s.position.set(9, 14, 10));
    for (const m of [g, t, a, f]) m.receiveShadow = !0;
    ((foraE = new THREE.Group()).add(g, t, a, f), (foraB = galpaoFora()));
    (foraG.add(foraE, foraB, s, s.target, new THREE.HemisphereLight('#dfeaf2', '#6a5a3a', 0.9)), cena.add(foraG));
  }
  foraL = [];
  for (const o of cena.children) o !== car && o !== somb && o !== foraG && o.visible && ((o.visible = !1), foraL.push(o));
  foraG.visible = !0;
  fundoFora();
}
// parado no caminho, aparece a estrada; guardado, o galpao da Dr. Maruri
function fundoFora() {
  const p = !!(S && S.vida && (S.vida.posR || S.vida.pv));
  ((foraE.visible = p), (foraB.visible = !p));
}
function galpaoFora() {
  const G = new THREE.Group(),
    W = 38,
    P = 24,
    A = 7,
    mt = map => new THREE.MeshStandardMaterial({ map, roughness: 0.9, side: THREE.BackSide }),
    par = tex(1024, 256, (x, w, h) => {
      ((x.fillStyle = '#d6d9d6'), x.fillRect(0, 0, w, h));
      for (let i = 0; i < w; i += 8) ((x.fillStyle = i % 16 ? '#c6cac8' : '#e2e5e2'), x.fillRect(i, 0, 3, h));
      ((x.fillStyle = '#6f7a80'), x.fillRect(0, h * 0.76, w, h), (x.fillStyle = '#1f4f8f'), x.fillRect(0, h * 0.1, w, h * 0.09), (x.fillStyle = '#e9b21c'), x.fillRect(0, h * 0.75, w, 5));
    }),
    te = new THREE.MeshStandardMaterial({ color: '#59646a', roughness: 1, side: THREE.BackSide }),
    pa = mt(par),
    cx = new THREE.Mesh(new THREE.BoxGeometry(W, A, P), [pa, pa, te, te, pa, pa]),
    ch = new THREE.Mesh(
      new THREE.PlaneGeometry(W, P).rotateX(-PI / 2),
      new THREE.MeshStandardMaterial({
        roughness: 0.75,
        map: tex(1024, 640, (x, w, h) => {
          ((x.fillStyle = '#9b9c96'), x.fillRect(0, 0, w, h));
          for (let i = 0; i < 4e3; i++) ((x.fillStyle = `rgba(${i % 2 ? '30,30,28' : '220,218,208'},${Math.random() * 0.1})`), x.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 5, 1 + Math.random() * 3));
          ((x.strokeStyle = '#00000022'), (x.lineWidth = 2));
          for (let i = 1; i < 8; i++) (x.beginPath(), x.moveTo((i * w) / 8, 0), x.lineTo((i * w) / 8, h), x.stroke());
          x.fillStyle = '#e3b21ccc';
          for (const q of [0.33, 0.67]) x.fillRect(w * 0.1, h * q - 3, w * 0.8, 6);
        }),
      }),
    ),
    pl = new THREE.Mesh(
      new THREE.PlaneGeometry(13, 1.7),
      new THREE.MeshStandardMaterial({
        roughness: 0.7,
        map: viva('galpao', 1024, 134, (x, w, h, e) => faixa(x, w, h, e)),
      }),
    ),
    p2 = pl.clone(),
    M = criaMalha();
  (cx.position.set(0, A / 2, 0), (ch.position.y = -0.005), (ch.receiveShadow = !0), pl.position.set(0, 4.7, -P / 2 + 0.06), p2.position.set(0, 4.7, P / 2 - 0.06), (p2.rotation.y = PI));
  for (const z of [-P / 2 + 0.25, P / 2 - 0.25]) for (let i = 0; i < 7; i++) M.cx(0.3, A, 0.3, '#59656b', -W / 2 + 0.6 + i * 6.13, A / 2, z);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) M.cil(0.5, 0.5, 0.3, '#1a1c1d', -12 + j * 1.15, 0.15 + i * 0.31, -10.6, 0, 0, 0, 16);
  for (const [x, k] of [[10, '#1f4f8f'], [10.7, '#c23a1e'], [11.4, '#1f4f8f']]) M.cil(0.29, 0.29, 0.88, k, x, 0.44, -10.8, 0, 0, 0, 16);
  (M.cx(4.6, 0.1, 0.8, '#7a5230', 5, 0.95, -11), M.cx(4.4, 0.8, 0.6, '#5d3d23', 5, 0.45, -11));
  const L = criaMalha();
  for (const x of [-11, 0, 11]) for (const z of [-5, 5]) L.cx(5, 0.06, 0.3, '#fffbe8', x, 6.7, z);
  G.add(cx, ch, pl, p2, M.fim(), L.fim({ emissive: '#fff3d6', emissiveIntensity: 1.4 }));
  return G;
}
function telaFora() {
  mode = 'lista';
  (MEC.fecha(), RE.fecha(), saiMotor(), $('pd').classList.add('hide'), (seg = null), PES.liga(0), (PES.lig = 0));
  const c = C && C.dono == 'meu' && VIDA.T[C.mod] ? C : S.carros.find(a => a.dono == 'meu' && VIDA.T[a.mod]) || S.carros.find(a => a.dono == 'meu');
  if (c) {
    ((c.fora = 0), (S.ativo = S.carros.indexOf(c)));
    c !== C && (tiraCarro(), (C = null), poe(c));
  }
  (foraCena(1), guarda(), c && vistaCarro());
  VIDA.tela();
}
function telaBox() {
  if (S && VIDA.sem()) {
    if (!S.vida.box) return telaFora();
    if (!meuGrande()) return ((S.vida.box = 0), telaFora());
  }
  if (ESTR.temReclama() >= 0) {
    (MEC.fecha(), RE.fecha(), saiMotor(), $('pd').classList.add('hide'), (mode = 'lista'), (seg = null));
    return ESTR.reclama(telaBox);
  }
  if (k_Es) return (MEC.fecha(), RE.fecha(), saiMotor(), $('pd').classList.add('hide'), (seg = null), guarda(), menuBox());
  (MEC.fecha(), RE.fecha());
  let t = k_Io && k_k6;
  if (
    ((mode = 'casa'),
    saiMotor(),
    $('pd').classList.add('hide'),
    enche(),
    S.visto.radio ||
      (S.visto.casa &&
        S.visto.gar &&
        setTimeout(() => {
          mode == 'casa' &&
            diz('Novo: tem um r\xE1dio na bancada dos fundos. Chegue perto e toque em R\xE1dio para escolher a m\xFAsica.', 9);
        }, 1800),
      (S.visto.radio = 1)),
    !S.visto.gar)
  ) {
    ((S.visto.gar = 1),
      S.visto.casa &&
        setTimeout(() => {
          mode == 'casa' &&
            diz(
              'Novo: carro e cavalo no box, que agora tem vala. Conjunto e carreta v\xE3o para o galp\xE3o, na vaga que voc\xEA escolher em Clientes. Seus ve\xEDculos ficam na garagem particular, ao lado do guincho.',
              13,
            );
        }, 1800));
    let n = 0;
    for (let a of S.carros) a.dono == 'meu' && n < 4 && ((a.fora = 1), (a.gv = n++));
    C && C.fora && (tiraCarro(), (C = null));
  }
  if ((C && C.fora && (tiraCarro(), (C = null)), !C)) {
    let n = S.carros[S.ativo] && !S.carros[S.ativo].fora ? S.ativo : S.carros.findIndex(a => !a.fora);
    n >= 0 && ((S.ativo = n), poe(S.carros[n]));
  }
  (guarda(), (seg = null));
  let e = C;
  if (
    (folha(''),
    topo(e ? e.nome : 'Oficina', e ? (e.dono == 'cliente' ? `Ve\xEDculo de ${e.ped.cli}` : 'Seu ve\xEDculo') : 'Vaga livre', () => casa()),
    ($('bk').textContent = 'Menu'),
    $('bk').classList.add('mn'),
    PATIO.enche(),
    PES.atualiza(),
    PATIO.atualiza(),
    S.visto.pat4 ||
      ((S.visto.pat4 = 1),
      S.visto.casa &&
        (S.visto.pat2 || S.visto.pat3) &&
        setTimeout(() => {
          mode == 'casa' &&
            diz(
              'Novo: a oficina agora \xE9 um pavilh\xE3o na estrada, s\xF3 de caminh\xE3o e carreta. S\xE3o 10 vagas, mec\xE2nicos na equipe e o guincho Scania 111 no p\xE1tio de manobra.',
              11,
            );
        }, 1500),
      (S.visto.pat2 = S.visto.pat3 = 1)),
    !S.visto.pat3)
  ) {
    let n = S.visto.pat2 ? 1200 : 9800;
    ((S.visto.pat3 = 1),
      S.visto.casa &&
        setTimeout(() => {
          mode == 'casa' &&
            diz(
              'Novo: o p\xE1tio cresceu. S\xE3o 4 vagas, duas debaixo do galp\xE3o aberto.' +
                (S.visto.box2 ? ' O Galp\xE3o pesado que voc\xEA tinha comprado virou esse, e os R$ 14.000 voltaram para o caixa.' : ''),
              9,
            );
        }, n));
  }
  (S.visto.pat2 ||
    ((S.visto.pat2 = 1),
    S.visto.casa &&
      setTimeout(() => {
        mode == 'casa' && diz('Novo: o p\xE1tio das carretas est\xE1 aberto. Saia pelo port\xE3o dos fundos, atr\xE1s do carro.', 8);
      }, 1200)),
    PES.pontos(),
    t && PES.chega(cam.position.x, cam.position.z, Math.atan2(O.t.z - cam.position.z, O.t.x - cam.position.x)),
    (k_k6 = 1),
    (k_Io = 0),
    (PES.lig = 1),
    PES.liga(1),
    S.visto.casa ||
      ((S.visto.casa = 1),
      diz(
        S.livre
          ? 'Modo livre: o jornal no balc\xE3o tem qualquer carro \xE0 venda.'
          : 'Esta oficina agora \xE9 sua. Fale com quem espera no banco.',
        7,
      ),
      (S.visto.anda = 1),
      setTimeout(() => {
        mode == 'casa' &&
          diz(
            'Nos fundos, pelo port\xE3o atr\xE1s do caminh\xE3o, fica o pavilh\xE3o das carretas, com a equipe. O guincho fica no p\xE1tio de manobra.',
            7,
          );
      }, 15500),
      setTimeout(() => {
        mode == 'casa' &&
          diz(
            'Polegar esquerdo anda, o direito olha. Tocou num lugar, o mec\xE2nico vai at\xE9 l\xE1.',
            8,
          );
      }, 7200)));
}
let k_Es = null;
let k_y6 = new THREE.PerspectiveCamera();
let k_MA = () =>
  k_Es
    ? (k_y6.position.set(cam.position.x + k_Es.x, cam.position.y, cam.position.z + k_Es.z),
      k_y6.quaternion.copy(cam.quaternion),
      k_y6.updateMatrixWorld(),
      k_y6)
    : cam;
let k_aN = t => {
  if (!t.c) {
    let e = k_K0(t.mod, { dono: 'meu', q: 0.85, rust: 0, cor: t.cor });
    ((e.gr = 0), (e.cjt = t.cj ? t.tipo : 0), (t.c = e));
  }
  return ((t.c.nome = PATIO.nomeC(t)), t.c);
};
function poeBoxConjunto(t) {
  let e = S.pat.vg[t];
  if (!e || k_Es) return;
  (C && C._l && guarda(), TU.sai());
  let n = k_aN(e),
    a = PATIO.lugarCj(t);
  (tiraCarro(), (C = null), (k_Es = { i: t, j: e, x: a.x, z: a.z, l: cena.children.filter(i => (i.isGroup || i.isMesh) && i !== somb) }));
  for (let i of k_Es.l) ((i.position.x -= a.x), (i.position.z -= a.z));
  ((cam.position.x -= a.x),
    (cam.position.z -= a.z),
    k_th.copy(cam.position),
    PATIO.oculta(t, e.cj ? 1 : 2),
    poe(n),
    (mode = 'menu'),
    vistaCarro(),
    ef('porta'),
    menuBox());
}
function tiraBoxConjunto() {
  let t = k_Es,
    e = C;
  if (t) {
    (guarda(), saiMotor(), tiraCarro(), (C = null));
    for (let n of t.l) ((n.position.x += t.x), (n.position.z += t.z));
    for (let n of [cam.position, O.t, O.T, k_th]) ((n.x += t.x), (n.z += t.z));
    ((k_Es = null),
      e &&
        ((t.j.cor = e.corNova || e.cor),
        (t.j.gasto = (t.j.gasto || 0) + (e.gasto || 0)),
        (e.gasto = 0),
        e._l && (e.lata = L.empacota(e._l)),
        delete e._l,
        delete e._map),
      PATIO.oculta(t.i, 0),
      guarda());
  }
}
function menuBox() {
  mode = 'menu';
  let t = C,
    e = k_Es.i;
  (topo(t.nome, `Vaga ${e + 1} \xB7 ${PATIO.tipoC(k_Es.j)}`, () => {
    (tiraBoxConjunto(), telaBox());
  }),
    folha(
      `<div class="g2"><div>${barra('Motor', notaMotor(t))}</div><div>${barra('Lataria', notaLata(t))}</div></div><div class="g3"><button id="a1" class="p">Motor</button><button id="a2" class="p">Lataria</button><button id="a5" class="p">Freio e suspens\xE3o</button>${real(t) ? '<button id="a6" class="p">C\xE2mbio</button><button id="a7" class="p">El\xE9trica</button>' : ''}</div><div class="pe g2"><button id="a3" class="big">Dirigir</button><button id="t1" class="a big">Tuning</button></div>`,
    ),
    vistaCarro(),
    ev({
      a1: motorTela,
      a2: lataTela,
      a5: () => MEC.chassi(),
      a6: () => RE.cambio(),
      a7: () => RE.eletrica(),
      t1: TU.tela,
      a3() {
        let n = impede(C);
        if (n) {
          diz(n, 5);
          return;
        }
        (tiraBoxConjunto(), ruaTela(e));
      },
    }));
}
let k_V6 = () => {
  ((PES.P.yaw = Math.atan2(-PES.P.z, 0.6 - PES.P.x)), (PES.P.pit = -0.14));
};
const DES = {
  motor: '<path d="M7 8h8l2 3h2v6h-2l-2 2H8l-2-2V8zM3 10v6M3 13h3M9 5h5M11 5v3"/>',
  lata: '<path d="M3 15v-3l3-1 2-4h7l3 4 3 1v3"/><circle cx="7.500" cy="16" r="2"/><circle cx="16.500" cy="16" r="2"/><path d="M9.500 16h5"/>',
  roda: '<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="3"/><path d="M12 3.500V9M12 15v5.500M3.500 12H9M15 12h5.500"/>',
  cambio: '<path d="M6 5v14M12 5v14M18 5v7H6"/><circle cx="6" cy="4.500" r="1.500"/><circle cx="12" cy="4.500" r="1.500"/><circle cx="18" cy="4.500" r="1.500"/>',
  raio: '<path d="M13 3 5 14h6l-1 7 9-12h-6z"/>',
  relogio: '<path d="M4 17a9 9 0 1 1 16 0"/><path d="m12 14 4-5M7 17h10"/>',
  turbo: '<circle cx="11" cy="13" r="7.500"/><circle cx="11" cy="13" r="2"/><path d="M11 5.500h10V10h-3.500M11 11V8M13 14l2.500 1.500M9 14l-2.500 1.500"/>',
  gente: '<circle cx="9" cy="8" r="3.500"/><path d="M3 20v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3M16 5a3.500 3.500 0 0 1 0 6.500M18 14a4 4 0 0 1 3 4v2"/>',
  chave: '<circle cx="7.500" cy="8" r="4"/><path d="m10.500 11 9 9M16 16.500l2.500-2.500"/>',
  jornal: '<path d="M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M7 9h7M7 12.500h7M7 16h4"/>',
  taca: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 14v4M8 20h8"/>',
  obra: '<path d="M4 20V10l8-6 8 6v10zM12 11v6M9 14h6"/>',
  ajuste: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
};
const tijolo = (id, d, n, s) =>
  `<button id="${id}" class="tl"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${DES[d]}</svg><span>${n}${s ? `<small>${s}</small>` : ''}</span></button>`;
// o caminhao do jogador no box, pronto para mexer. Vale para quem ainda nao comprou a mecanica
function meuGrande() {
  const c = C && C.dono == 'meu' && VIDA.T[C.mod] ? C : S.carros.find(a => a.dono == 'meu' && VIDA.T[a.mod]);
  if (!c) return 0;
  ((c.fora = 0), (S.ativo = S.carros.indexOf(c)));
  foraCena(0);
  c !== C && (tiraCarro(), (C = null), poe(c));
  return 1;
}
// pintura, rabeta e molas do caminhao: so dentro da oficina
const visOf = (parte, volta) => () => ((mode = 'menu'), vistaCarro(parte == 'mola' ? 1.5 : 0.72), VIDA.visual(volta, parte));
const tijVis = () => tijolo('vz1', 'lata', 'Pintura e visual', 'cor, faixa, antena') + tijolo('vz2', 'roda', 'Feixe e rabeta', 'molas e altura');
// menu da mecanica que ainda nao e dele: a mesma oficina, so os clientes e que sao do dono
function telaAlugada() {
  const c = C;
  ((mode = 'menu'), guarda());
  topo('Mec\xE2nica', c.nome, telaBox);
  folha(
    `<div class="cd"><div>${barra('Motor', notaMotor(c))}</div><div>${barra('Lataria', notaLata(c))}</div></div><div class="tls">${tijolo('a1', 'motor', 'Motor')}${tijolo('a2', 'lata', 'Lataria')}${tijolo('a5', 'roda', 'Freio e suspens\xE3o')}${tijolo('a6', 'cambio', 'C\xE2mbio')}${tijolo('a7', 'raio', 'El\xE9trica')}${tijolo('t1', 'turbo', 'Tuning', 'dinam\xF4metro')}${tijolo('a9', 'relogio', 'Revis\xE3o', '\xF3leo, pneu, freio')}${tijolo('t2', 'taca', 'Eventos')}${tijVis()}</div><button id="v1" class="a big w" style="width:100%;margin-bottom:10px">${S.vida.at ? 'Frete em andamento' : 'Fretes'}</button><button class="it" id="vm"><div><b>Comprar a mec\xE2nica</b><small>Com ela, voc\xEA atende clientes, compra carros e usa o p\xE1tio</small></div></button><div class="pe g2"><button id="sai" class="l big w">Sair daqui</button><button id="a3" class="p big w">Dirigir</button></div>`,
  );
  ev({
    vz1: visOf('cor', casa), vz2: visOf('mola', casa),
    a1: motorTela, a2: lataTela, a5: () => MEC.chassi(), a6: () => RE.cambio(), a7: () => RE.eletrica(), t1: TU.tela, t2: TU.entra,
    a9: () => ESTR.revisao(casa),
    v1: () => VIDA.tela(),
    vm: () => VIDA.mecanica(),
    a3: () => VIDA_dirigir(),
    sai: () => ((S.vida.box = 0), telaFora()),
  });
}
// guarda tudo e volta para a capa, de onde da para continuar ou trocar de modo
function menuInicial() {
  if (!S || mode == 'capa') return;
  mode == 'rua' && ruaTela.fim(null);
  k_Es && tiraBoxConjunto();
  guarda();
  SALA.on && SALA.sai();
  (MEC.fecha(), RE.fecha(), saiMotor(), PES.liga(0), (PES.lig = 0), (seg = null), calaMsg());
  (tiraCarro(), (C = null), (S = null), (volta = null));
  for (const i of ['pd', 'ui', 'prt']) $(i).classList.add('hide');
  (folha(''), $('capa').classList.remove('hide'), (mode = 'capa'), capa());
}
function casa() {
  if (S && VIDA.sem()) return S.vida.box && meuGrande() ? telaAlugada() : telaFora();
  mode = 'menu';
  let c = C;
  (topo(c ? c.nome : 'Oficina', c ? (c.dono == 'cliente' ? `Ve\xEDculo de ${c.ped.cli}` : 'Seu ve\xEDculo') : 'Vaga livre', telaBox),
    folha(
      (c
        ? (c.dono == 'cliente'
            ? `${guia('casa') || k_rN(dicaNelson(c))}${htmlMecanico(c)}<p><b>${c.ped.cli}:</b> \u201C${c.ped.fala}\u201D</p>${TU.lista()}`
            : `<div class="cd"><div>${barra('Motor', notaMotor(c))}</div><div>${barra('Lataria', notaLata(c))}</div></div>`) +
          `<div class="tls">${tijolo('a1', 'motor', 'Motor')}${tijolo('a2', 'lata', 'Lataria')}${tijolo('a5', 'roda', 'Freio e suspens\xE3o')}${real(c) || S.vida ? tijolo('a6', 'cambio', 'C\xE2mbio') + tijolo('a7', 'raio', 'El\xE9trica') + (c.dono == 'meu' ? tijolo('a8', 'relogio', 'Revis\xE3o', (rl(c), Math.round(c.km)).toLocaleString('pt-BR') + ' km') : '') : ''}${c.dono != 'meu' && c.ped.tipo == 'prep' ? tijolo('t1', 'turbo', 'Tuning') : ''}${S.vida && c.dono == 'meu' && VIDA.T[c.mod] ? tijolo('t1', 'turbo', 'Tuning') + tijVis() : ''}</div><div class="sec">Oficina</div>`
        : '<p>O box est\xE1 livre. Escolha um cliente ou compre um carro para restaurar.</p>') +
        (nProntos() ? `<button id="prm" class="a big w" style="width:100%;margin-bottom:10px">Serviços prontos (${nProntos()})</button>` : '') +
        (S.vida ? `<button id="v1" class="a big w" style="width:100%;margin-bottom:10px">${S.vida.at ? 'Frete em andamento' : 'Fretes'}</button>` : '') +
        `<div class="tls">${tijolo('b1', 'gente', 'Clientes')}${tijolo('b3', 'chave', 'Ve\xEDculos')}${tijolo('b2', 'jornal', 'Classifi\xADcados')}${tijolo('t2', 'taca', 'Eventos')}${tijolo('b5', 'obra', 'Ampliar')}${tijolo('b4', 'ajuste', 'Ajustes e salvar')}</div>${SALA.botao()}<button id="mni" class="l big w" style="width:100%;margin-top:10px">Menu inicial</button>${c ? `<div class="pe g2"><button id="a3" class="big">${c.dono == 'cliente' ? 'Testar' : 'Dirigir'}</button>${c.dono == 'cliente' ? '<button id="a4" class="p big">Entregar</button>' : '<button id="t1" class="p big">Tuning</button>'}</div>` : ''}`,
    ),
    ev({
      vz1: visOf('cor', casa),
      vz2: visOf('mola', casa),
      a5: () => MEC.chassi(),
      a1: motorTela,
      a2: lataTela,
      a3: ondeAndar,
      a6: () => RE.cambio(),
      a7: () => RE.eletrica(),
      a8: () => RE.revis(),
      b4: () =>
        RE.escolha(
          v => {
            (telaBox(),
              diz(
                v
                  ? 'Modo Realista ligado. Chegaram clientes novos.'
                  : C && real(C)
                    ? 'Modo Normal ligado. Este carro ainda termina no Realista.'
                    : 'Modo Normal ligado. Chegaram clientes novos.',
                5,
              ));
          },
          telaBox,
          () => COPIA.salvar(telaBox),
        ),
      t1: TU.tela,
      t2: TU.entra,
      a4: entrega,
      prm: telaProntos,
      v1: () => VIDA.tela(),
      amg: () => SALA.tela(casa),
      mni: menuInicial,
      b1: clientesGalpao,
      b2: classif,
      b3: garagem,
      b5: PATIO.obras,
    }));
}
let k_oN = () =>
  RE.escolha(
    t => {
      (telaBox(),
        diz(
          t
            ? 'Modo Realista ligado. Chegaram clientes novos.'
            : C && real(C)
              ? 'Modo Normal ligado. Este carro ainda termina no Realista.'
              : 'Modo Normal ligado. Chegaram clientes novos.',
          5,
        ));
    },
    telaBox,
    () => COPIA.salvar(telaBox),
  );
function conversaCliente(t) {
  let e = S.fila[t];
  if (!e) return telaBox();
  ((mode = 'lista'),
    topo(e.ped.cli, e.nome, telaBox),
    folha(
      `<h2>${e.nome}</h2><p>\u201C${e.ped.fala}\u201D</p><div class="ln"><span>Paga</span><b>${din(e.ped.pay)}</b></div><div class="pe g2"><button id="nao" class="l big">Agora n\xE3o</button><button id="sim" class="p big">Pegar o servi\xE7o</button></div>`,
    ),
    ev({ nao: telaBox, sim: () => clientes(t) }));
}
function conversaDono() {
  let t = C,
    e = t.ped;
  ((mode = 'lista'),
    topo(e.cli, t.nome, telaBox),
    folha(
      `${guia('casa')}<p>\u201C${e.fala}\u201D</p>${TU.lista()}<div class="ln"><span>Combinado</span><b>${din(e.pay)}</b></div><div class="pe g2"><button id="nao" class="l big">Voltar ao servi\xE7o</button><button id="a4" class="a big">Entregar</button></div>`,
    ),
    ev({ nao: telaBox, a4: entrega }));
}
let k_rN = t =>
  t ? `<p class="nel"><b>Mestre Nelson:</b> ${t}</p>` : '';
function dicaNelson(t) {
  let e = t.ped;
  if (!e) return '';
  if (e.mecOk) return 'O servi\xE7o est\xE1 pronto. Confira se quiser e entregue.';
  if (e.mec) return `${e.mn} est\xE1 nesse ve\xEDculo. Enquanto isso tem carreta no pavilh\xE3o e chamado de guincho.`;
  let n = falta(t);
  return n.length
    ? `Falta montar: ${n.slice(0, 3).map(nomeP).join(', ').toLowerCase()}. Monte, ou passe para um mec\xE2nico terminar.`
    : e.tipo == 'defeito'
      ? (e.dica || 'Antes de desmontar, ligue e escute. Metade do defeito o motor conta sozinho.') +
        ' Depois de trocar a pe\xE7a, teste e entregue.'
      : e.tipo == 'regula'
        ? 'Regulagem \xE9 no ouvido e no instrumento. Abra o motor, v\xE1 em Regulagem e comece pelo ponto da bomba.'
        : e.tipo == 'lata'
          ? 'Lave primeiro. Tinta em cima de ferrugem volta em um m\xEAs.'
          : e.tipo == 'prep'
            ? 'Prepara\xE7\xE3o a gente confere no dinam\xF4metro. Abra Tuning e veja o que o cliente pediu.'
            : '';
}
function htmlMecanico(t) {
  let e = t.ped;
  return !e || !S.pat.mec || e.mecOk
    ? ''
    : e.mec
      ? `<p><b>${e.mn}</b> est\xE1 no ve\xEDculo: ${Math.round((e.mpg || 0) * 100)}% feito.</p>`
      : /^(defeito|regula)$/.test(e.tipo)
        ? '<div class="pe"><button class="l w" onclick="oficina.PT.escalaBox()">Passar para um mec\xE2nico</button></div>'
        : '';
}
function lanternas(t) {
  botaoProntos(t);
  if (car && car.userData.lg && C && C.lan) {
    let a = C.lan,
      i = car.userData.lg,
      r = t * 0.32;
    ((i.p.rotation.z += cl(a.a - i.p.rotation.z, -r, r)), (i.y.rotation.y += cl((a.a < 0.05 ? 0 : a.g) - i.y.rotation.y, -r, r)));
  }
  let e = S && S.carros.find(a => a.dono == 'cliente' && a.ped && a.ped.mec && !a.ped.mecOk);
  if (!e) return;
  let n = e.ped;
  if (((n.mpg = Math.min(1, (n.mpg || 0) + t / (n.mdur || 200))), !(n.mpg < 1 || mode != 'casa'))) {
    ((n.mecOk = 1), (e.off = {}), (e.ar = 0));
    for (let a of n.culpa || []) a[0] != '#' && a in e.p && (e.p[a] = 1);
    ((n.pay = Math.round((n.pay * (1 - (n.mpc || 0.3))) / 5) * 5),
      (S.pat.boxMec = null),
      C === e && poe(e),
      ef('vitoria'),
      telaBox(),
      (S.vida && !S.vida.mec) || diz(
        `${n.mn} terminou o ve\xEDculo de ${n.cli} e fica com ${Math.round((n.mpc || 0.3) * 100)}% do servi\xE7o. Toque em Prontos para despachar.`,
        9,
      ),
      guarda());
  }
}
let k_wT = null;
function k_tT(t, e) {
  let n = (e * 1.7) % 1;
  return t == 'catraca'
    ? [0, 0, (n < 0.72 ? n / 0.72 : 1 - (n - 0.72) / 0.28) * 0.95 - 0.5]
    : t == 'chave'
      ? [0, 0, Math.sin(e * 4.6) * 0.6]
      : t == 'martelo'
        ? (() => {
            let a = (e * 2.3) % 1,
              i = a < 0.14 ? a / 0.14 : 1 - (a - 0.14) / 0.86;
            return [0, 0.16 - i * 0.2, 0.75 - i * 0.95];
          })()
        : t == 'spray'
          ? [Math.sin(e * 1.5) * 0.2, Math.cos(e * 1.1) * 0.05, Math.sin(e * 10) * 0.05]
          : t == 'lanterna'
            ? [Math.sin(e * 1.05) * 0.24, Math.cos(e * 0.8) * 0.08, 0]
            : t == 'calibre'
              ? [0, Math.sin(e * 1.2) * 0.015, Math.sin(e * 2.4) * 0.06]
              : t == 'solda'
                ? [((e * 0.22) % 1) * 0.34 - 0.17 + Math.sin(e * 31) * 0.006, Math.sin(e * 27) * 0.008, 0.1]
                : t == 'graxa'
                  ? [0, Math.abs(Math.sin(e * 3.2)) * 0.05, Math.sin(e * 3.2) * 0.12]
                  : [0, 0, Math.sin(e * 8.5) * 0.55];
}
function avisoCasa() {
  let t = C,
    e = t && t.ped,
    n = t && guia('casa');
  if (!n) {
    let a = t && impede(t);
    ((n = t
      ? a ||
        (t.dono != 'cliente'
          ? 'Esse \xE9 seu, sem pressa. D\xEA uma volta com ele para sentir o que falta.'
          : e.tipo == 'lata'
            ? 'Lave primeiro. Tinta em cima de ferrugem volta em um m\xEAs.'
            : e.tipo == 'regula'
              ? 'Regulagem \xE9 no ouvido e no instrumento. Abra o cap\xF4 e comece pelo ponto.'
              : e.tipo == 'prep'
                ? 'Prepara\xE7\xE3o a gente confere no dinam\xF4metro, ali no console azul.'
                : dicaNelson(t) || 'Antes de desmontar, ligue e escute. Metade do defeito o motor conta sozinho.')
      : 'A vaga est\xE1 livre. Tem gente esperando no banco, e no jornal do balc\xE3o tem carro para restaurar.'),
      (n = `<p class="nel"><b>Mestre Nelson:</b> ${n}</p>`));
  }
  (casa(),
    $('sh')
      .querySelectorAll('p')
      .forEach(a => /^Mestre Nelson/.test(a.textContent) && a.remove()),
    $('sh').insertAdjacentHTML('afterbegin', n));
}
function k_lN() {
  if (!S || S.livre) return null;
  let t = C;
  if (!t || t.dono != 'cliente') return S.feitos < 3 || !t ? 'fila' : null;
  if (S.feitos > 2) return null;
  let e = t.ped;
  return e.tipo == 'lata'
    ? L.nota(t._l, t._map).total > 0.93
      ? 'dono'
      : 'lata'
    : e.tipo == 'prep'
      ? confere(t).every(n => n[1])
        ? 'dono'
        : 'dino'
      : e.tipo == 'defeito'
        ? (e.culpa || []).every(n => n[0] != '#' && !t.off[n] && V(t, n) >= 0.58) && !impede(t)
          ? 'dono'
          : 'motor'
        : regula(t).every(n => n[1]) && !impede(t)
          ? 'dono'
          : 'motor';
}
let PATIO = criaPatio({
  alug: () => !!(S && VIDA && VIDA.sem()),
  get SOL() {
    return k_xT;
  },
  get amb() {
    return amb;
  },
  get ambFora() {
    return k_UA;
  },
  cena: cena,
  tex: tex,
  $: $,
  folha: folha,
  topo: topo,
  ev: ev,
  diz: diz,
  din: din,
  ef: ef,
  O: O,
  get fundo() {
    return PES.fundo.material;
  },
  sombra: somb.material,
  vai: (...t) => vai(...t),
  modo(t) {
    ((mode = t), (k_Io = t == 'patio' ? k_Io : 0));
  },
  hold(t) {
    ((seg = t), segura());
  },
  seg(t) {
    seg = t;
  },
  prende() {
    (prende(), (trava = performance.now() + 380));
  },
  espera() {
    trava = performance.now() + 380;
  },
  dirige: t => ruaTela(t),
  motorCj: t => poeBoxConjunto(t),
  cavalo: t => geraChamado(t),
  boxLan: () => (C && C.gr == 1 && car && car.userData.lg ? C.lan || (C.lan = { a: 0, g: 0 }) : null),
  ferr: t => {
    k_wT = t;
  },
  boxTick: lanternas,
  trazBox: t => {
    let e = S.carros.find(n => n.id == t);
    e && poeNoBox(e);
  },
  boxUb: () => (C && car ? C.ub || (C.ub = cabeNoBox(C)) : null),
  boxLen: () => (car ? car.userData.length : 4),
  boxInfo: () => {
    let t = C && C.dono == 'cliente' ? C : S.carros.find(e => e.dono == 'cliente');
    return t && t.ped ? { cli: t.ped.cli, pg: t.ped.mpg || 0 } : null;
  },
  boxDur: t => Math.round(210 * (1.3 - t.niv * 0.18)),
  boxPassa: t => {
    let e = C && C.dono == 'cliente' ? C : S.carros.find(a => a.dono == 'cliente'),
      n = e.ped;
    ((n.mec = t.id),
      (n.mn = t.n),
      (n.mpg = 0),
      (n.mdur = Math.round(210 * (1.3 - t.niv * 0.18))),
      (n.mq = 0.74 + t.niv * 0.08),
      (n.mpc = t.pc),
      ef('torque'),
      diz(`${t.n} pegou o ve\xEDculo de ${n.cli}. Deve levar uns ${Math.ceil(n.mdur / 60)} min.`, 6),
      guarda());
  },
  lugares: () => CHAMADOS,
  ativo: () => C,
  grande: m => !!VIDA.T[m],
  boxLivre: () => S.carros.filter(t => t.dono == 'cliente').length < 3 && (S.livre || S.feitos > 0),
  guincho: () => ruaTela('g'),
  leva: (t, e) => ruaTela(t, e),
  rcar: () => ruaTela.car,
  cavaloOk: () => !!(S.livre || S.feitos) && S.carros.filter(t => t.dono == 'cliente').length < 3,
  aperta2: (t, e, n) => MEC.X.aperta2(t, e, n),
  casa: () => telaBox(),
  guarda: () => guarda(),
  get PES() {
    return PES;
  },
  get S() {
    return S;
  },
});
let RAD = criaRadio({
  cena: cena,
  tex: tex,
  ef: ef,
  diz: diz,
  folha: folha,
  topo: topo,
  ev: ev,
  $: $,
  som: () => som,
  casa: () => telaBox(),
  modo: t => {
    mode = t;
  },
});
let PES = criaPessoaEu({
  radio: () => RAD.tela(),
  patio: PATIO,
  cena: cena,
  cam: cam,
  tex: tex,
  $: $,
  ef: ef,
  get S() {
    return S;
  },
  get C() {
    return C;
  },
  get car() {
    return car;
  },
  real: c => real(c) || !!(S && S.vida),
  alug: () => !!(S && VIDA.sem()),
  compra: () => VIDA.mecanica(),
  di: t => DIESEL(t.t),
  lugar: () => lugarMotor(),
  livre: () => mode == 'casa' && performance.now() > trava,
  dica: k_lN,
  motor: () => motorTela(),
  lata: () => lataTela(),
  chassi: () => MEC.chassi(),
  andar: () => (S.vida && C && C.dono == 'meu' && VIDA.T[C.mod] ? VIDA_dirigir() : ruaTela()),
  dono: conversaDono,
  conversa: conversaCliente,
  nelson: avisoCasa,
  classif: () => classif(),
  garagem: () => garagem(),
  eventos: () => TU.entra(),
  config: k_oN,
  tuning: () => TU.tela(),
  cambio: () => RE.cambio(),
  eletrica: () => RE.eletrica(),
  revis: () => RE.revis(),
});
function cabeNoBox(t) {
  let e = /^(jacare|s113|p93t|p93|p93c|fnm|fnm180|fnm210|m1113|m1113b|f4000|valmet)$/.test(t.mod),
    n = e ? ['card', 'dif', 'cxm', 'esc', 'mfl', 'tqc'] : ['esc', 'cxm', 'flx', 'amo', 'prt', 'tqc'],
    a = {},
    i = [];
  for (let r of n) a[r] = 0.6 + R() * 0.38;
  for (let r = 0, o = t.dono == 'cliente' ? 1 + (R() < 0.4) : R() < 0.5 ? 1 : 0; r < o; r++) {
    let s = pick(n);
    a[s] >= 0.5 && ((a[s] = 0.12 + R() * 0.25), i.push(s));
  }
  return { tipo: 'bx', alto: e ? 1 : 0, nome: t.nome, cli: t.ped ? t.ped.cli : '', g: a, vi: {}, gasto: 0, ext: i };
}
function clientesGalpao() {
  ((mode = 'lista'),
    PATIO.mt && PATIO.enche(),
    topo('Clientes', 'Quem est\xE1 esperando', telaBox),
    folha(
      '<h2>Para o box: carros e cavalos</h2>' +
        S.fila
          .map(
            (e, n) =>
              `<button class="it" id="c${n}"><div><b>${e.nome}</b><small>${e.ped.cli}: \u201C${e.ped.fala}\u201D</small></div><span>${din(e.ped.pay)}</span></button>`,
          )
          .join('') +
        (PATIO.mt ? PATIO.cliHtml() : '') +
        '<button id="cp" class="l" style="width:100%;margin-top:8px">Dispensar e ver outros</button>',
    ));
  let t = {
    cp() {
      ((S.fila = []), PATIO.dispensa(), enche(), clientesGalpao());
    },
    ...(PATIO.mt ? PATIO.cliEv() : {}),
  };
  (S.fila.forEach((e, n) => (t['c' + n] = () => clientes(n))), ev(t));
}
function geraChamado(t) {
  let e = S.n,
    n;
  for (let a = 0; a < 8 && ((S.n = Math.max(e, 7)), (n = pedido(0, t.mod)), !!/^(lata|prep)$/.test(n.ped.tipo)); a++);
  return (
    (S.n = e),
    (n.ped.cli = t.cli),
    (t.cor = n.cor),
    (t.sc = n.id),
    S.carros.push(n),
    (S.ativo = S.carros.length - 1),
    (n.ped.sinal = n.ped.sinalP || Math.round((n.ped.pay * 0.3) / 5) * 5),
    (S.m += n.ped.sinal),
    poe(n),
    (n.ped.tipo == 'lata' || n.ped.sub == 'visual') && (n.ped.foto = k_vx()),
    n
  );
}
function entregaChamado(t) {
  if (!t) return;
  if (((S.m += t.taxa), S.carros.filter(a => a.dono == 'cliente').length >= 3)) {
    let a = S.n,
      i;
    for (let r = 0; r < 8 && ((S.n = Math.max(a, 7)), (i = pedido(0, t.mod)), !!/^(lata|prep)$/.test(i.ped.tipo)); r++);
    ((S.n = a),
      (i.ped.cli = t.cli),
      (i.cor = t.cor),
      S.fila.unshift(i),
      telaBox(),
      diz(`${t.cli} pagou ${din(t.taxa)} pelo guincho. O box est\xE1 ocupado: o caminh\xE3o dele espera a vez em Clientes.`, 10));
    return;
  }
  let e = { mod: t.mod, cli: t.cli },
    n = geraChamado(e);
  ((n.cor = t.cor), poe(n), telaBox());
  {
    let a = car.userData;
    PES.chega(a.vol ? a.vol.x - 0.3 : 0, -a.width / 2 - 0.8, 0.5);
  }
  (k_V6(),
    diz(
      `${t.cli} pagou ${din(t.taxa)} pelo guincho. O ve\xEDculo est\xE1 no box: o servi\xE7o come\xE7ou. Fale com ele ou abra o motor.`,
      10,
    ));
}
function clientes(c) {
  let c_2 = S.fila[c],
    enche = S.carros.filter(x => x.dono == 'cliente').length;
  if (enche >= 3) {
    diz('J\xE1 tem tr\xEAs servi\xE7os de box contratados. Entregue um antes de pegar outro.', 5);
    return;
  }
  (S.fila.splice(c, 1),
    S.carros.push(c_2),
    (S.ativo = S.carros.length - 1),
    (c_2.ped.sinal = c_2.ped.sinalP || Math.round((c_2.ped.pay * 0.3) / 5) * 5),
    (S.m += c_2.ped.sinal),
    poe(c_2),
    (c_2.ped.tipo == 'lata' || c_2.ped.sub == 'visual') && (c_2.ped.foto = k_vx()));
  let ef_2 = S.feitos && /^(jacare|s113|fnm210)$/.test(c_2.mod) ? PATIO.junto(c_2) : -1;
  (ef('porta'),
    telaBox(),
    k_V6(),
    ef_2 >= 0
      ? diz(`${c_2.ped.cli} deixou o cavalo aqui e a carreta l\xE1 fora, na vaga ${ef_2 + 1} do p\xE1tio. Tem servi\xE7o nos dois.`, 9)
      : enche
        ? diz(
            `${c_2.ped.cli} deixou ${din(c_2.ped.sinal)} de sinal. O outro ve\xEDculo ficou esperando: troque em Menu, Ve\xEDculos na oficina.`,
            8,
          )
        : S.feitos
          ? diz(`${c_2.ped.cli} deixou ${din(c_2.ped.sinal)} de sinal para as pe\xE7as.`, 4)
          : diz(
              c_2.t == 'boxer'
                ? 'O carro entrou na vaga. O motor dele fica atr\xE1s: d\xEA a volta e abra a tampa.'
                : 'O carro entrou na vaga. V\xE1 at\xE9 a frente dele e abra o cap\xF4.',
              6,
            ));
}
function precifica(c) {
  if (!mapas[c.mod]) {
    const g = buildCar(c.mod, { paint: ghost });
    (mapa(c.mod, g.userData.body, g), g.traverse(o => o.isMesh && o.geometry.dispose()));
  }
  const l = L.novaLata();
  (L.enferruja(l, mapas[c.mod], c.rust, c.seed),
    (c.nl = L.nota(l, mapas[c.mod]).total),
    (c.preco = Math.round((valor(c) * (1.06 + R() * 0.22)) / 100) * 100));
}
const venda = c => Math.round((valor(c) * 0.92) / 50) * 50;
function classif() {
  if (((mode = 'lista'), !S.livre)) for (let c of S.anun) c.preco || precifica(c);
  topo('Classificados', 'Carros e caminh\xF5es \xE0 venda', telaBox);
  let l = S.livre ? k_LA : null;
  folha(
    (l
      ? '<p>Modo livre: escolha o carro e o estado.</p>' +
        l
          .map(
            m2 =>
              `<div class="it"><div><b>${CAR_INFO[m2].nome}</b></div><button id="r_${m2}" style="padding:6px 10px">Largado</button><button id="n_${m2}" class="p" style="padding:6px 10px">Inteiro</button></div>`,
          )
          .join('')
      : S.anun
          .map(
            (c, i) =>
              `<button class="it" id="n${i}"><div><b>${c.nome}</b><small>\u201C${c.frase}\u201D</small><small>Motor ${c.p && notaMotor(c) > 0.55 ? 'razo\xE1vel' : 'ruim'}, lataria ${c.rust < 0.6 ? 'com ferrugem' : 'bem podre'}</small></div><span>${din(c.preco)}</span></button>`,
          )
          .join('') + '<button id="ot" class="l" style="width:100%;margin-top:8px">Ver outros an\xFAncios</button>') + PATIO.classHtml(),
  );
  let m = {
      ot() {
        ((S.anun = []), (S.pat.anc = []), enche(), classif());
      },
      ...PATIO.classEv(),
    },
    qual = null,
    compra = c => {
      if (S.carros.filter(x => x.dono == 'meu').length >= VAGAS) {
        diz('A garagem est\xE1 cheia. Venda um carro antes.');
        return;
      }
      (S.carros.push(c), (S.ativo = S.carros.length - 1), poe(c), ef('moeda'), telaBox(), k_V6());
    };
  if (l)
    for (let k of l)
      ((m['r_' + k] = () => compra(k_K0(k, { q: 0.4, rust: 0.75 }))), (m['n_' + k] = () => compra(k_K0(k, { q: 0.97, rust: 0 }))));
  (S.anun.forEach(
    (c, i) =>
      (m['n' + i] = () => {
        if (S.m < c.preco) {
          diz(`Faltam ${din(c.preco - S.m)}. Atenda mais clientes.`);
          return;
        }
        if (qual != c) {
          ((qual = c),
            S.anun.forEach((a, j) => {
              let b = $('n' + j);
              (b.classList.toggle('on', a == c),
                (b.lastElementChild.innerHTML = a == c ? `Comprar?<small>${din(a.preco)}</small>` : din(a.preco)));
            }),
            (trava = performance.now() + 380));
          return;
        }
        ((S.m -= c.preco), S.anun.splice(i, 1), compra(c));
      }),
  ),
    ev(m));
}
const VAGAS = 40;
function k_hN(t, e) {
  ((t.fora = 1),
    (t.gv = e),
    C === t && (C._l && guarda(), tiraCarro(), (C = null)),
    telaBox(),
    diz(`${t.nome} foi para a vaga ${e + 1} da garagem particular, no p\xE1tio de manobra.`, 6));
}
function poeNoBox(t) {
  if ((C && C._l && guarda(), C && C !== t && C.dono == 'meu')) {
    let e = t.fora && t.gv != null ? t.gv : [0, 1, 2, 3].find(n => !S.carros.some(a => a.fora && a.gv == n));
    e != null && ((C.fora = 1), (C.gv = e));
  }
  ((t.fora = 0), delete t.gv, tiraCarro(), (C = null), (S.ativo = S.carros.indexOf(t)), poe(t), telaBox(), k_V6());
}
function garagemParticular(t) {
  ((mode = 'lista'), topo('Garagem particular', t.nome, garagem));
  let e = {};
  (folha(
    '<div class="g2" style="gap:6px">' +
      [0, 1, 2, 3]
        .map(n => {
          let a = S.carros.find(i => i.fora && i.gv == n && i !== t);
          return (
            a || (e['gv' + n] = () => k_hN(t, n)),
            `<button id="gv${n}" class="${a ? 'l' : 'p'}" ${a ? 'disabled' : ''} style="text-align:left;line-height:1.2;padding:8px 10px${a ? ';opacity:.55' : ''}"><b>Vaga ${n + 1}</b><br><small>${a ? a.nome : 'Livre'}</small></button>`
          );
        })
        .join('') +
      '</div>',
  ),
    ev(e));
}
function garagem() {
  const rg2 = mode == 'lista' && $('g0') ? $('sh').scrollTop : 0;
  mode = 'lista';
  let topo_2 = a =>
    a === C ? 'No box' : a.fora ? (a.gv != null ? `Garagem particular, vaga ${a.gv + 1}` : 'Garagem particular') : 'Esperando a vez no box';
  (topo('Ve\xEDculos na oficina', `${S.carros.filter(x => x.dono == 'meu').length} de ${VAGAS} vagas. Toque para p\xF4r no box`, telaBox),
    folha(
      S.carros
        .map(
          (c, i) =>
            `<button class="it ${c === C ? 'on' : ''}" id="g${i}"><div><b>${c.nome}</b><small>${c.dono == 'cliente' ? 'Servi\xE7o de ' + c.ped.cli : `Motor ${Math.round(notaMotor(c) * 100)}%, lataria ${Math.round((c.nl ?? 1 - c.rust) * 100)}%`} \xB7 ${topo_2(c)}</small></div><span>${c.dono == 'meu' ? din(venda(c)) : ''}</span></button>`,
        )
        .join('') +
        (C && C.dono == 'meu'
          ? `<div class="pe"><button id="gf" class="a w">Guardar na garagem particular</button></div><div class="pe g2"><button id="nm" class="l">Mudar o nome</button><button id="vd" class="x">Vender por ${din(venda(C))}</button></div>`
          : '') || '<p>Nenhum carro ainda.</p>',
    ));
  let m_2 = {};
  (S.carros.forEach(
    (c, i) =>
      (m_2['g' + i] = () => {
        c !== C && poeNoBox(c);
      }),
  ),
    (m_2.gf = () => garagemParticular(C)));
  let sure = 0;
  ((m_2.vd = e => {
    if (impedeR(C)) {
      diz(impedeR(C) + ' Depois venda.');
      return;
    }
    if (falta(C).length) {
      diz('Monte o motor antes de vender.');
      return;
    }
    if (!sure) {
      ((sure = 1), (e.textContent = 'Toque de novo para vender'));
      return;
    }
    ((S.m += venda(C)), S.carros.splice(S.carros.indexOf(C), 1), (S.ativo = 0), tiraCarro(), (C = null), ef('moeda'), telaBox());
  }),
    (m_2.nm = () => {
      (topo('Mudar o nome', '', garagem),
        folha(
          '<h2>Nome do carro</h2><input id="nmI" class="cod" style="height:52px;font:600 18px inherit;margin:8px 0 12px" maxlength="28" autocomplete="off"><button id="nmO" class="p big" style="width:100%">Salvar</button>',
        ));
      let n = $('nmI'),
        m = () => {
          let C_2 = n.value
            .trim()
            .slice(0, 28)
            .replace(/[<>&"]/g, '');
          (C_2 && ((C.nome = C_2), guarda()), garagem());
        };
      ((n.value = C.nome),
        n.focus(),
        n.select(),
        (n.onkeydown = r => {
          r.key == 'Enter' && m();
        }),
        ev({ nmO: m }));
    }),
    ev(m_2),
    rg2 && ($('sh').scrollTop = rg2));
}
let aba = 'pecas';
let canc = 0;
let modo = 'ver';
const barraModo = () => {
  const n = falta(C).length;
  return `<div class="g3" style="margin-bottom:10px"><button id="mv" class="${modo == 'ver' ? 'a' : 'l'}">Olhar</button><button id="ti" class="${modo == 'tirar' ? 'a' : 'l'}">Tirar</button><button id="mm" class="${modo == 'montar' ? 'a' : 'l'}">Montar${n ? ` (${n})` : ''}</button></div>`;
};
const nvModo = id => ({
  mv() {
    ((modo = 'ver'), id ? peca(id) : motorAba());
  },
  ti() {
    ((modo = 'tirar'), id && !C.off[id] ? tira(id) : motorAba());
  },
  mm() {
    modo = 'montar';
    const o = ordem();
    o.length ? peca(id && C.off[id] ? id : o[0]) : motorAba();
  },
});
const dois = (txt, f) => {
  let t = 0;
  return e => {
    const d = performance.now() - t;
    if (t && d < 380) return;
    if (t && d < 4e3) {
      ((t = 0), f());
      return;
    }
    t = performance.now();
    const o = e.textContent;
    ((e.textContent = txt),
      setTimeout(() => {
        e.isConnected && e.textContent == txt && (e.textContent = o);
      }, 4e3));
  };
};
function motorTela() {
  (entraMotor(), (mode = 'motor'), (aba = 'pecas'), (modo = 'ver'), vistaMotor(), motorAba());
}
function vistaMotor() {
  let q = lugarMotor(),
    e = k_Dc.tem(C.mod);
  if (DIESEL(C.t)) {
    vai(q.p.clone(), e ? (C.mod == 'valmet' ? 0.95 : 1.2) : 0.85, e ? 0.62 : 0.34, NCIL[C.t] == 6 ? 1.75 : 1.35, 0.35, 3.4);
    return;
  }
  vai(
    q.p.clone().add(new THREE.Vector3(0, 0.03, 0)),
    C.t == 'boxer' ? PI - 0.5 : TRANS(C.t) ? 0.8 : 0.7,
    C.t == 'boxer' ? (C.mod == 'kombi' ? 0.1 : 0.42) : 0.8,
    C.t == 'boxer' ? 1.05 : 1.2,
    0.3,
    2.6,
  );
}
const ABAS = [
  ['pecas', 'Pe\xE7as'],
  ['diag', 'Diagn\xF3stico'],
  ['reg', 'Regulagem'],
  ['flu', 'Fluidos'],
];
const DG = [
  ['cab', 'Cabe\xE7ote', /^(cabecote|balanci|tampa_valv)/],
  ['ign', 'Inje\xE7\xE3o', /^(bico|cano|bomba_inj|bomba_alim|filtro_comb)/],
  ['com', 'Ar e escape', /^(?!)/],
  ['fre', 'Correia e \xE1gua', /^(polia|correia|alternador|bomba_agua|radiador|ventoinha|filtro_oleo)/],
];
const GC = [
  ['cab', 'Cabe\xE7ote', /^(cabecote|balanci|tampa_valv)/],
  ['ign', 'Igni\xE7\xE3o', /^(vela|cabo|bobina|distrib|platin|condens|rotor|tampa_dist|sensor_rot)/],
  ['com', 'Ar e combust\xEDvel', /^(?!)/],
  ['fre', 'Correia e \xE1gua', /^(polia|correia|dinamo|alternador|bomba_agua|radiador|ventoinha|capela|sensor_temp|filtro_oleo)/],
];
const gru = () => (DIESEL(C.t) ? DG : GC);
const grupo = id => {
  const i = gru().findIndex(g => g[2].test(id));
  return i < 0 ? 2 : i;
};
const curto = id =>
  nomeP(id)
    .replace(/, anéis e (biela|cilindro)/, '')
    .replace(' de igni\xE7\xE3o', '');
function motorAba() {
  (marca(null),
    (canc = 0),
    (eng.est = est(C)),
    topo('Motor', C.nome, () => {
      (desligaMotor(), (vista = null), telaBox());
    }),
    (seg = null));
  let nav = `<div class="g4 ab" style="margin-bottom:10px">${ABAS.map(([k, n]) => `<button id="ab_${k}" class="${aba == k ? 'on' : ''}">${n}</button>`).join('')}</div>`,
    nv = {};
  for (let [k] of ABAS)
    nv['ab_' + k] = () => {
      ((aba = k), motorAba());
    };
  if (((vista = null), aba == 'pecas')) {
    let f = ordem();
    folha(
      nav +
        barraModo() +
        guia('pecas') +
        `<p>${modo == 'montar' ? (f.length ? 'Monte nesta ordem:' : 'O motor est\xE1 completo. Nada para montar.') : modo == 'tirar' ? 'Toque na pe\xE7a que voc\xEA quer tirar.' : 'Toque na pe\xE7a que voc\xEA quer ver.' + (f.length ? ` Faltam ${f.length} para montar.` : '')}</p>${
          modo == 'montar'
            ? `<div class="mg">${f.map((id, i) => `<button id="f_${id}" class="${i ? '' : 'p'}">${i + 1}. ${nomeP(id)}</button>`).join('')}</div>`
            : [0, 1]
                .map(
                  d =>
                    `${
                      d
                        ? '<p style="margin:0 0 4px"><b>Por dentro</b></p>'
                        : `<div class="g4 ab gr" style="margin-bottom:8px">${gru()
                            .map(([k, n]) => `<button id="gr_${k}">${n}</button>`)
                            .join('')}</div>`
                    }<div class="mg${d ? '' : ' dl'}">${pecasDe(C.t)
                      .filter(id => !C.off[id] && INT.test(id) == !!d)
                      .sort((a, b) => (d ? 0 : grupo(a) - grupo(b)))
                      .map(
                        (id, i, l) =>
                          `<button class="l"${!d && (!i || grupo(id) != grupo(l[i - 1])) ? ` data-g="${gru()[grupo(id)][0]}" style="grid-row:1"` : ''} id="p_${id}">${curto(id)}${C.vi[id] ? `, ${nomeEst(C.p[id] ?? 1).toLowerCase()}` : ''}</button>`,
                      )
                      .join('')}</div>`,
                )
                .join('')
        }${modo != 'tirar' && !f.length && MEC.baixo(C) ? `<button id="bf" class="p big">Falta ${MEC.baixo(C) == 'oleo' ? '\xF3leo' : '\xE1gua'}: abrir Fluidos</button>` : ''}`,
    );
    for (let [k] of gru())
      nv['gr_' + k] = () => {
        let b = $('sh').querySelector(`[data-g=${k}]`);
        if (b) {
          let e = b.parentNode;
          e.scrollLeft += b.getBoundingClientRect().left - e.getBoundingClientRect().left - 14;
        } else diz('Essas j\xE1 est\xE3o na bancada.', 2);
      };
    ((nv.bf = () => {
      (MEC.vaiFl(MEC.baixo(C)), (aba = 'flu'), motorAba());
    }),
      Object.assign(nv, nvModo()));
    for (let id of pecasDe(C.t)) ((nv['f_' + id] = () => peca(id)), (nv['p_' + id] = () => (modo == 'tirar' ? tira(id) : peca(id))));
    ev(nv);
  } else aba == 'diag' ? diag(nav, nv) : aba == 'flu' ? MEC.fluidos(nav, nv) : regul(nav, nv);
}
const nomeP = id => {
  if (id[0] == '#') return nomeX(C, id);
  if (id == 'correia' && C && DENT(C.t) && real(C)) return 'Correias e capa';
  if (C && C.t == 'boxer' && base(id) == 'pistao') return 'Pist\xE3o, an\xE9is e cilindro ' + id.slice(6);
  if (C && C.t == 'cinco' && id == 'bobina') return 'Bobinas das velas';
  if (C && C.t == 'cinco' && id == 'balancins') return 'Comandos de v\xE1lvulas';
  if (C && C.t == 'mpi' && id == 'atuador_ml') return 'Motor de passo da marcha lenta';
  const i = PECA_INFO[base(id)] || PECA_INFO[id],
    n = id.match(/\d+$/);
  return (PECA_INFO[id] ? PECA_INFO[id].n : i ? i.n : id) + (n ? ' ' + n[0] : '');
};
const antes = id => {
  const i = PECA_INFO[id] || PECA_INFO[base(id)];
  let l = (i && i.antes && i.antes[C.t]) || [];
  const n = (id.match(/\d+$/) || [''])[0],
    all = pecasDe(C.t),
    o = [];
  for (const a of l) all.includes(a) ? o.push(a) : n && all.includes(a + n) ? o.push(a + n) : o.push(...all.filter(x => base(x) == a));
  return o;
};
const depende = id => pecasDe(C.t).filter(x => antes(x).includes(id));
function foco(id) {
  const p = mot.userData.parts.get(id),
    q = new THREE.Vector3(),
    mc = lugarMotor().p,
    gv = p.group.visible;
  if (((p.group.visible = !0), new THREE.Box3().setFromObject(p.group).getCenter(q), (p.group.visible = gv), isFinite(q.x)))
    if (TRANS(C.t)) {
      const fr = q.x > mc.x + 0.03;
      vai(q.lerp(mc, 0.35), fr ? 0.75 : 2.3, null, Math.min(O.D, 0.85));
    } else {
      const lz = q.z - mc.z,
        lado = Math.abs(lz) < 0.04 ? 0 : Math.sign(lz),
        b = C.t == 'boxer';
      vai(
        q.lerp(mc, 0.35),
        lado ? (b ? PI - lado * 0.95 : lado * 1.15) : null,
        null,
        Math.min(O.D, DIESEL(C.t) ? (NCIL[C.t] == 6 ? 1.35 : 1.15) : 0.85),
      );
    }
}
function peca(id) {
  (marca(id), foco(id));
  let p = mot.userData.parts.get(id),
    off = C.off[id],
    v = C.p[id] ?? 1,
    me = off ? MEC.interno(id) : null,
    fechado = !off && INT.test(id) && id != 'carter',
    vi = me ? me.med : C.vi[id] || off,
    pr = Math.round((PRECO[base(id)] || PRECO[id] || 100) * fator(C) * PATIO.desc()),
    info = {
      ...(PECA_INFO[id] || PECA_INFO[base(id)]),
      ...(id == 'balancins' && /ohc|quatro|mpi|cinco/.test(C.t) ? { d: 'O comando gira aqui em cima e abre as v\xE1lvulas.' } : {}),
      ...(DIESEL(C.t) && DTX[base(id)] ? { d: DTX[base(id)] } : {}),
      ...(C.t == 'mpi' && id == 'tubo_ar'
        ? { d: 'Mangueira sanfonada que leva o ar da caixa do filtro \xE0 borboleta.' }
        : C.t == 'mpi' && id == 'atuador_ml'
          ? { d: 'Avan\xE7a e recua passo a passo para dosar o ar com o p\xE9 fora do acelerador.' }
          : {}),
    };
  if (((C.vi[id] = C.vi[id] || off), off)) {
    let e = EST.find(e2 => v >= e2[0]);
  }
  let px1 = off ? null : ordem()[0],
    pt = off && modo == 'tirar' ? proxTirar(id) : null;
  topo(nomeP(id), off ? 'Na bancada' : 'No motor', motorAba);
  let rec =
    C.t == 'ohc' && id == 'balancins'
      ? ['Trocar as pastilhas']
      : DIESEL(C.t) && id == 'balancins'
        ? ['Trocar buchas e regular']
        : DIESEL(C.t) && base(id) == 'bico'
          ? ['Trocar a ponta e calibrar']
          : RECUP[base(id)];
  (folha(
    barraModo() +
      `<h2>${nomeP(id)}</h2><p>${info ? info.d : ''}</p><div class="ln"><span>Estado</span><b class="${vi ? (v >= 0.6 ? 'ok' : 'no') : ''}">${vi ? nomeEst(v) + (v < 0.6 ? '. ' + ((C.t == 'ohc' && id == 'balancins' ? 'Pastilhas gastas, folga grande.' : id == 'cabecote' && C.rl && C.rl.dent.emp ? 'V\xE1lvulas empenadas, marcas nos pist\xF5es.' : DIESEL(C.t) && id == 'balancins' ? LAUDO.balancinsD : LAUDO[base(id)]) || 'Desgaste vis\xEDvel.') : '') : me ? 'Falta medir' : fechado ? 'S\xF3 tirando para ver' : 'N\xE3o examinada'}</b></div>${me ? me.l : ''}${id == 'correia' && DENT(C.t) && real(C) && (off || rl(C).dent.sab) ? (d => `<div class="ln"><span>Correia dentada</span><b class="${d.rot || d.d || d.v < 0.4 ? 'no' : 'ok'}">${d.rot ? 'Arrebentada' : d.d ? 'Fora do ponto' : d.v < 0.4 ? 'Ressecada, trocar' : 'Em ordem'}</b></div>`)(rl(C).dent) : ''}${C.tq[id] == 'ruim' && !off ? '<div class="ln"><span>Aperto</span><b class="no">Errado</b></div>' : ''}
 <div class="g2" style="margin-top:8px">${off ? `${me && (!me.med || me.h) ? me.h : ''}${me ? '' : `<button id="nv">Nova original, ${din(pr * 1.6)}</button><button id="np" class="l">Paralela, ${din(pr)}</button><button id="us" class="l${rec && v < 0.8 ? '' : ' w'}">Usada, ${din(pr * 0.5)}</button>${rec && v < 0.8 ? `<button id="rc">${rec[0]}, ${din(pr * 0.3)}</button>` : ''}`}${pt ? '<button id="mo" class="l w">Montar esta de volta</button>' : ''}` : px1 && !C.vi[id] && !fechado ? `<button id="px" class="l w">Montar a pr\xF3xima: ${nomeP(px1).toLowerCase()}</button>` : ''}</div>${(b => (b ? `<div class="pe">${b}</div>` : ''))(off ? (pt ? `<button id="pt1" class="p big">Tirar a pr\xF3xima: ${nomeP(pt).toLowerCase()}</button>` : `<button id="mo" class="${me && me.h ? '' : 'p '}big">Montar</button>`) : !C.vi[id] && !fechado ? '<button id="ex" class="p big">Examinar</button>' : px1 ? `<button id="px" class="p big">Montar a pr\xF3xima: ${nomeP(px1).toLowerCase()}</button>` : '')}`,
  ),
    ev({
      ...(me ? me.e : {}),
      ex() {
        ((C.vi[id] = 1), ESC.includes(base(id)) && diz(v >= 0.6 ? 'Por fora parece boa.' : 'Tem sinal de problema aqui.'), peca(id));
      },
      ...nvModo(id),
      pt1() {
        tira(pt);
      },
      px() {
        ((modo = 'montar'), peca(px1));
      },
      mo() {
        monta(id);
      },
      nv: dois(`Comprar por ${din(pr * 1.6)}?`, () => compraP(id, pr * 1.6, 1, 1)),
      np: dois(`Comprar por ${din(pr)}?`, () => compraP(id, pr, 0.88, 0, 'p', pr * 1.6)),
      us: dois(`Comprar por ${din(pr * 0.5)}?`, () => compraP(id, pr * 0.5, 0.64 + R() * 0.12, 0, 'u', pr * 1.6)),
      rc: dois(`Gastar ${din(pr * 0.3)}?`, () => {
        if (S.m < pr * 0.3) return diz('Falta dinheiro.');
        ((S.m -= Math.round(pr * 0.3)),
          (C.gasto = (C.gasto || 0) + Math.round(pr * 0.3)),
          C.tn && /^cabecote/.test(id) && (C.tn.dano = 0),
          (C.p[id] = Math.max(C.p[id], 0.8)),
          id == 'cabecote' && C.rl && delete C.rl.dent.emp,
          ef('lixa'),
          guarda(),
          peca(id));
      }),
    }));
}
const ESC = [];
const RECUP = {
  bomba_inj: ['Mandar para a bancada'],
  turbo: ['Trocar o reparo da turbina'],
  bomba_alim: ['Trocar as v\xE1lvulas'],
  intercooler: ['Soldar e testar'],
  carter: ['Desamassar e trocar a junta'],
  volante: ['Retificar a face'],
  carburador: ['Limpar e trocar o reparo'],
  distribuidor: ['Limpar e lubrificar'],
  dinamo: ['Trocar escovas e rolamento'],
  alternador: ['Trocar escovas e rolamento'],
  radiador: ['Mandar varetar'],
  cabecote: ['Retificar e trocar a junta'],
  cabecote_d: ['Retificar o cabe\xE7ote'],
  cabecote_e: ['Retificar o cabe\xE7ote'],
  balancins: ['Trocar os tuchos'],
  atuador_ml: ['Limpar o atuador'],
  medidor_ar: ['Limpar o fio aquecido'],
  corpo_borb: ['Limpar o corpo de borboleta'],
  bico: ['Limpar no ultrassom'],
  vela: ['Limpar e calibrar'],
  coletor: ['Limpar e trocar a junta'],
  escapamento: ['Soldar o furo'],
};
const LAUDO = {
  embreagem: 'Disco no rebite, plat\xF4 azulado.',
  volante: 'Face queimada, com trincas finas.',
  carter: 'Amassado, junta vazando.',
  bomba_oleo: 'Engrenagens riscadas, sem press\xE3o.',
  pistao: 'An\xE9is colados, saia riscada.',
  bronzinas: 'Riscadas, aparecendo o cobre.',
  virabrequim: 'Colos riscados.',
  carcaca: 'Mancais marcados.',
  vela: 'Eletrodo carbonizado.',
  cabo: 'Resist\xEAncia alta, capa rachada.',
  platinado: 'Contatos queimados.',
  condensador: 'N\xE3o segura carga.',
  tampa_dist: 'Trinca por dentro.',
  rotor: 'Ponta corro\xEDda.',
  bobina: 'Fraca quando esquenta.',
  carburador: 'Gicl\xEA entupido, borra na cuba.',
  filtro: 'Entupido de sujeira.',
  bomba_comb: 'Diafragma ressecado.',
  dinamo: 'Escovas no fim.',
  alternador: 'Escovas no fim.',
  correia: 'Vitrificada e frouxa.',
  balancins: 'Tucho colado.',
  cabecote: 'Junta queimada, passagem de \xE1gua.',
  cabecote_d: 'V\xE1lvula queimada.',
  cabecote_e: 'V\xE1lvula queimada.',
  escapamento: 'Furado.',
  bomba_agua: 'Vazando pelo selo.',
  radiador: 'Colmeia entupida.',
  sensor_temp: 'Resist\xEAncia fora da tabela.',
  tps: 'Trilha falhando.',
  sonda: 'Contaminada, n\xE3o oscila.',
  medidor_ar: 'Fio aquecido sujo.',
  sensor_map: 'Leitura travada, n\xE3o acompanha o v\xE1cuo.',
  sensor_ar: 'Resist\xEAncia fora da tabela.',
  atuador_ml: 'Travando com carv\xE3o.',
  bico: 'Pinga em vez de pulverizar.',
  balancinsD: 'Buchas gastas, folga grande.',
  bomba_inj: 'Elementos gastos, d\xE9bito desigual.',
  bomba_alim: 'V\xE1lvula n\xE3o segura, press\xE3o baixa.',
  filtro_comb: 'Borra e \xE1gua no copo.',
  cano: 'Trincado, molhado de diesel.',
  turbo: 'Eixo com folga, \xF3leo na carca\xE7a.',
  intercooler: 'Furado, mangueira solta.',
  sensor_rot: 'Sem sinal.',
};
function compraP(id, pr, q, o, g, vo) {
  if (!pode(S, pr)) {
    diz(S.vida ? sem_(S, din) : 'Falta dinheiro para essa pe\xE7a.', 5);
    return;
  }
  ((S.m -= Math.round(pr)),
    (C.p[id] = q),
    (C.orig[id] = o),
    marcaPeca(C, id, g, vo),
    (C.vi[id] = 1),
    id == 'cabecote' && C.rl && delete C.rl.dent.emp,
    (C.gasto = (C.gasto || 0) + pr),
    C.tn && /^cabecote/.test(id) && (C.tn.dano = 0),
    ef('moeda'),
    guarda(),
    peca(id));
}
let seg = null;
let alvoT = null;
function proxTirar(u) {
  const l = ordem(pecasDe(C.t))
      .reverse()
      .filter(x => !C.off[x] && !antesTirar(x)),
    n = x => +(x.match(/\d+$/) || [0])[0],
    g = l.filter(x => base(x) == base(u)).sort((a, b) => n(a) - n(b)),
    r = g.find(x => n(x) > n(u)) || g[0] || l.find(x => antes(x).includes(u)) || l[0];
  return r && base(r) != base(u) ? l.filter(x => base(x) == base(r)).sort((a, b) => n(a) - n(b))[0] : r;
}
function tira(id, cad) {
  if ((cad || (alvoT = id), eng.ligado || eng.rpm > 30)) {
    (diz('Desligue o motor antes.'), desligaMotor());
    return;
  }
  modo = 'tirar';
  let b = antesTirar(id);
  if (b) {
    (tira(b, 1), cad || diz(`Para tirar ${nomeP(id).toLowerCase()}, primeiro sai esta: ${nomeP(b).toLowerCase()}.`, 5));
    return;
  }
  (marca(id), foco(id));
  let p = mot.userData.parts.get(id),
    n = Math.max(1, p.bolts ? p.bolts.length : 1);
  (topo(nomeP(id), 'Tirar pe\xE7a', () => {
    ((seg = null), motorAba());
  }),
    folha(
      barraModo() +
        `<h2>Tirar ${nomeP(id).toLowerCase()}</h2><p>${alvoT && alvoT != id ? `No caminho at\xE9: <b>${nomeP(alvoT).toLowerCase()}</b>. ` : ''}${/^tampa_valv_/.test(id) ? 'Presa por grampo de arame.' : n == 1 ? 'Uma fixa\xE7\xE3o.' : n + ' parafusos.'} Segure o bot\xE3o at\xE9 o fim. Se soltar antes, nada acontece.</p><div id="tq"><i style="width:0"></i></div><button id="sg" class="p big" style="width:100%">Segure para tirar</button>`,
    ));
  {
    let q = nvModo(id);
    ev({
      mv() {
        ((seg = null), q.mv());
      },
      ti() {},
      mm() {
        ((seg = null), q.mm());
      },
    });
  }
  let k = 0,
    u = 0;
  ((seg = {
    el: $('sg'),
    on: 0,
    passo(dt) {
      if (
        this.on &&
        ((k += (dt * (PATIO.tem('ar') ? 1.8 : 1)) / (0.32 * Math.min(n, 6) + 0.5)),
        ($('tq').firstChild.style.width = cl(k, 0, 1) * 100 + '%'),
        (k * n >= u + 1 || u == 0) && (u++, ef('chave')),
        k >= 1)
      )
        if (
          ((seg = null),
          prende(),
          (C.off[id] = 1),
          (C.vi[id] = 1),
          delete C.tq[id],
          (p.dest = 1),
          ef('solta'),
          aoTirar(id),
          guarda(),
          alvoT && alvoT != id && !C.off[alvoT])
        ) {
          let d = id == 'distribuidor';
          (tira(alvoT, 1),
            d || diz(`Saiu: ${nomeP(id).toLowerCase()}. Estado: ${nomeEst(C.p[id]).toLowerCase()}. Segure de novo para a pr\xF3xima.`, 3));
        } else peca(id);
    },
    solta() {
      k = u = 0;
      let t = $('tq');
      t && (t.firstChild.style.width = 0);
    },
  }),
    segura());
}
function segura() {
  const e = seg.el,
    d = v => x => {
      (x.preventDefault(), seg && ((seg.on = v), !v && seg.solta && seg.solta()));
    };
  ((e.onpointerdown = d(1)), (e.onpointerup = e.onpointercancel = e.onpointerleave = d(0)));
}
function aoTirar(id) {
  const ag = MEC.tirou(id) || (id == 'correia' ? RE.correiaFora() : '');
  if (
    (ag && setTimeout(() => diz(ag, 5), 60),
    DIESEL(C.t) &&
      /^(filtro_comb|bomba_alim|bomba_inj|cano\d|bico\d)$/.test(id) &&
      ((C.ar = Math.max(C.ar || 0, /^(cano|bico)/.test(id) ? 0.5 : 1)),
      id == 'bomba_inj'
        ? ((C.aj.ponto = reg(C).ponto + pick([-8, -6, 6, 8])),
          setTimeout(() => diz('A bomba saiu do lugar: depois de montar, acerte o ponto dela e sangre o diesel.', 5), 60))
        : !ag &&
          !aoTirar.ar &&
          ((aoTirar.ar = 1), setTimeout(() => diz('Entrou ar na linha. Depois de montar, sangre em Fluidos, Diesel.', 4), 60))),
    id == 'distribuidor')
  )
    ((C.aj.ponto = reg(C).ponto - (C.aj.plat - reg(C).plat) * 30 + pick([-9, -7, 7, 9])),
      diz('O distribuidor saiu do lugar: depois de montar, acerte o ponto em Regulagem.', 5));
  else if (id == 'platinado') C.aj.plat = pick([0.22, 0.28, 0.56, 0.6]);
  else if (id == 'carburador') ((C.aj.mist = pick([-0.5, 0.5])), (C.aj.lenta = reg(C).lenta * pick([0.8, 1.3])));
  else if (id == 'balancim_d' || id == 'balancim_e') {
    const o = id == 'balancim_d' ? 0 : 2;
    for (const i of [0, 1]) C.aj.valv[o + i] = pick([0.02, 0.22, 0.3]);
  } else
    id == 'balancins' &&
      reg(C).valv &&
      (C.aj.valv = C.aj.valv.map(() => (DIESEL(C.t) ? Math.max(0.05, reg(C).valv + pick([-0.14, 0.13, 0.2])) : pick([0.08, 0.34, 0.4]))));
  eng.est = est(C);
}
const DTX = {
  bico: 'Abre com a press\xE3o da bomba e pulveriza o diesel direto dentro do cilindro.',
  coletor: 'Leva o ar limpo at\xE9 cada cilindro. N\xE3o tem borboleta: quem dosa a for\xE7a \xE9 a bomba injetora.',
  cabecote: 'Fecha os cilindros e abriga v\xE1lvulas e bicos. Aqui a compress\xE3o passa de 350 libras.',
  pistao: 'Comprime o ar at\xE9 ele acender o diesel sozinho. Os an\xE9is seguram a compress\xE3o e raspam o \xF3leo.',
  ventoinha: 'Puxa ar pelo radiador.',
  polia: 'Move a correia e traz a marca para acertar o ponto da bomba.',
};
const TQD = {
  cabecote: 210,
  bico: 55,
  bomba_inj: 48,
  turbo: 48,
  pistao: 130,
  bronzinas: 170,
  volante: 130,
  polia: 260,
  coletor: 45,
  escapamento: 48,
  cano: 28,
  balancins: 60,
  embreagem: 45,
};
const TQ = {
  cabecote: 128,
  cabecote_d: 31,
  cabecote_e: 31,
  vela: 25,
  polia: 45,
  embreagem: 25,
  volante: 80,
  pistao: 45,
  bronzinas: 80,
  carcaca: 35,
  coletor: 28,
  escapamento: 28,
  balancins: 25,
  balancim_d: 25,
  balancim_e: 25,
};
function monta(id, dok) {
  if (((modo = 'montar'), id == 'correia' && !dok && DENT(C.t) && real(C) && !antesMontar(id).length)) {
    RE.dentada(
      d => {
        (monta('correia', 1),
          diz(
            d
              ? 'Ficou fora do ponto. Agora a correia do alternador e a capa.'
              : 'Comando no ponto. Agora a correia do alternador e a capa.',
            4,
          ));
      },
      () => {
        ((RE.D.t = ''), peca('correia'));
      },
    );
    return;
  }
  {
    const ns = MEC.naoServe(id);
    if (ns == 'troca') {
      (tira('bronzinas'), diz('Antes do virabrequim, troque a bronzina: a medida mudou.', 5));
      return;
    }
    if (ns) {
      (diz(ns, 4), peca(id));
      return;
    }
  }
  const b = depende(id).filter(x => !C.off[x]),
    f = antes(id);
  b.length;
  const ob = antesMontar(id);
  if (ob.length) {
    (peca(ob[0]), diz(`Antes de ${nomeP(id).toLowerCase()} vem esta: ${nomeP(ob[0]).toLowerCase()}.`, 5));
    return;
  }
  const p = mot.userData.parts.get(id);
  ((p.group.visible = !0), (p.k = 1), (p.dest = 0.55));
  const nm = C.t == 'boxer' && id == 'volante' ? 340 : DIESEL(C.t) && TQD[base(id)] ? TQD[base(id)] : TQ[id] || TQ[base(id)] || 10,
    et = /^cabecote/.test(id) ? 3 : 1;
  let e = 1;
  const ini = () => {
      const alvo = 0.55 + R() * 0.2,
        lar = id.startsWith('vela') ? 0.1 : 0.13;
      (topo(nomeP(id), 'Montando', () => {
        ((seg = null), (p.dest = 1), peca(id));
      }),
        folha(
          `<h2>Apertar ${nomeP(id).toLowerCase()}</h2><p>${et > 1 ? `Etapa ${e} de ${et}, do centro para fora. ` : ''}Segure e solte dentro da faixa verde: ${Math.round((nm * e) / et)} N\xB7m.</p><div id="tq"><i style="width:0"></i><u style="left:${alvo * 100}%;width:${lar * 100}%"></u></div><button id="sg" class="p big" style="width:100%">Segure para apertar</button>`,
        ));
      let k = 0,
        cq = 0;
      ((seg = {
        el: $('sg'),
        on: 0,
        passo(dt) {
          this.on &&
            ((k += dt * (k < alvo - 0.2 ? 0.75 : 0.36)),
            ($('tq').firstChild.style.width = cl(k, 0, 1) * 100 + '%'),
            k * 9 > cq + 1 && (cq++, ef('chave')),
            k > alvo && !this.c && ((this.c = 1), ef('torque')),
            k >= 1 &&
              ((this.on = 0), prende(), ef('espana'), (C.tq[id] = 'ruim'), fim('Espanou! Passou do aperto. A pe\xE7a ficou mal fixada.')));
        },
        solta() {
          if (k < 0.05) return;
          if (k >= alvo - 5e-3 && k <= alvo + lar + 0.01) {
            if (e < et) {
              (e++, (p.dest = 0.55 * (1 - e / et)), ini());
              return;
            }
            ((C.tq[id] = 'ok'), fim('Aperto certo.'));
          } else
            k < alvo
              ? diz('Ainda frouxo. Segure mais um pouco.')
              : ((C.tq[id] = 'ruim'), fim('Apertou demais. D\xE1 para soltar e refazer.'));
        },
      }),
        segura());
    },
    fim = m => {
      if (
        ((seg = null),
        trava != 1 / 0 && (trava = performance.now() + 380),
        delete C.off[id],
        (p.dest = 0),
        ef('encaixa'),
        diz(m),
        (eng.est = est(C)),
        guarda(),
        C.tq[id] == 'ruim')
      ) {
        peca(id);
        return;
      }
      const o = ordem();
      if (o.length) (diz(m + ` Pr\xF3xima: ${nomeP(o[0]).toLowerCase()}.`), peca(o[0]));
      else {
        {
          const b2 = MEC.baixo(C);
          diz(m + (b2 ? ` Motor completo. Agora falta ${b2 == 'oleo' ? '\xF3leo' : '\xE1gua'}.` : ' O motor est\xE1 completo.'), 4);
        }
        ((modo = 'ver'), motorAba());
      }
    };
  ini();
}
function ordem(f = falta(C)) {
  f = [...f].sort((a, b) => INT.test(b) - INT.test(a));
  const o = [],
    r = new Set(f);
  for (; r.size;) {
    const n = f.find(id => r.has(id) && ![...r].some(x => x != id && antes(x).includes(id)));
    if (!n) {
      o.push(...r);
      break;
    }
    const g = f.filter(id => r.has(id) && base(id) == base(n) && ![...r].some(x => x != id && antes(x).includes(id)));
    for (const i of g) (o.push(i), r.delete(i));
  }
  return o;
}
const antesMontar = id => {
  const q = /* @__PURE__ */ new Set(),
    v = i => {
      for (const x of precisa(i)) q.has(x) || (q.add(x), v(x));
    };
  return (v(id), ordem().filter(x => q.has(x)));
};
const antesTirar = id => {
  let i = id,
    n = 0;
  for (; n++ < 40;) {
    const b = antes(i).filter(x => !C.off[x]);
    if (!b.length) break;
    i = b[0];
  }
  return i == id ? null : i;
};
const precisa = id => pecasDe(C.t).filter(x => C.off[x] && antes(x).includes(id));
let vista = null;
let laudo = [];
function diag(nav, nv) {
  const c = C,
    r = reg(c),
    inj = INJ(c.t),
    di = DIESEL(c.t),
    re = real(c),
    pd = Math.round((60 * fator(c)) / 5) * 5;
  (folha(
    nav +
      guia('diag') +
      `<p style="margin:0 0 4px"><b>${di ? 'Afrouxar o cano do bico' : 'Cancelar cilindro'}</b>, com o motor ligado:</p><div class="mg">${Array.from({ length: NCIL[c.t] }, (_, i) => `<button class="cc" data-i="${i + 1}">${i + 1}</button>`).join('')}</div><div class="g3"><button id="tf">${di ? 'Testar bicos' : 'Fa\xEDsca'}</button><button id="tc">Compress\xE3o</button><button id="tb">${di ? 'Press\xE3o do diesel' : re ? 'Man\xF4metro' : 'Combust\xEDvel'}</button>${re ? `<button id="vz">Vazamento</button>${di ? '' : '<button id="vc">Vacu\xF4metro</button>'}` : ''}${di && TURBO(c.t) ? '<button id="tu">Press\xE3o da turbina</button>' : ''}<button id="tg">Carga</button><button id="to">Press\xE3o do \xF3leo</button>${inj ? `<button id="tl">${SCAN(c) ? 'Passar o scanner' : 'Ler c\xF3digo'}</button>` : ''}${re ? '<button id="mu">Mult\xEDmetro</button><button id="mn" class="l">Manual</button>' : ''}<button id="dc" class="a" ${re ? `style="grid-column:${inj ? 'span 2' : '1/-1'}"` : ''}>Dica do mestre${re && !c.ped?.dicaP ? `, ${din(pd)}` : ''}</button></div><div id="ld">${laudo.c == c.id ? laudo.h : ''}</div><div class="pe g2"><button id="pt" class="p big">Dar partida</button><button id="ac" class="big">Acelerar</button></div>`,
  ),
    (vista = 'relogios'),
    painel(150));
  const L0 = h => {
      (re &&
        (h = [String(h[0]).replace(/ \(refer.*/, ''), ...h.slice(1).filter(l => l[0] != 'Refer\xEAncia' && !/^Referência/.test(l[0]))]),
        (laudo = {
          c: c.id,
          h:
            `<h3>${h[0]}</h3>` +
            h
              .slice(1)
              .map(l => `<div class="ln"><span>${l[0]}</span><b class="${re ? '' : l[2] ? 'ok' : 'no'}">${l[1]}</b></div>`)
              .join(''),
        }),
        ($('ld').innerHTML = laudo.h),
        $('ld').scrollIntoView({ block: 'nearest' }));
    },
    par = () => {
      if (eng.ligado || eng.rpm > 60) return (diz('Esse teste \xE9 com o motor desligado.'), 1);
    };
  ev({
    ...nv,
    pt: e => {
      if (eng.ligado) {
        (desligaMotor(), (e.textContent = 'Dar partida'));
        return;
      }
      {
        const i = impede(c);
        if (i) {
          diz(i, 5);
          return;
        }
      }
      ((eng.est = est(c, canc)), eng.partida(!0), (partT = 2.6), (e.textContent = 'Desligar'));
    },
    tu() {
      const ok = eng.est.turbo ?? 1,
        li2 = eng.ligado,
        D = eng.D.turbo;
      if (!li2) {
        L0(['Press\xE3o da turbina', ['Observa\xE7\xE3o', 'Ligue o motor e me\xE7a de novo', 1]]);
        return;
      }
      const P = eng.D.rpmMax * 0.85,
        v = eng._tb(P);
      L0([
        `Press\xE3o da turbina, a ${nb(P / 1e3, 1)} mil giros em carga`,
        ['Medida', nb(v, 2) + ' bar', v > D.bar * 0.85],
        ['Refer\xEAncia', `${nb(D.bar * 0.9, 2)} a ${nb(D.bar * 1.05, 2)} bar`, 1],
        ['\xD3leo no tubo de sa\xEDda', V(c, 'turbo') < 0.45 ? 'Molhado de \xF3leo' : 'Seco', V(c, 'turbo') >= 0.45],
        ...(c.t == 'sc113'
          ? [['Mangueiras do intercooler', V(c, 'intercooler') < 0.45 ? 'Soprando ar' : 'Sem vazamento', V(c, 'intercooler') >= 0.45]]
          : []),
      ]);
    },
    tf() {
      if (par()) return;
      if (di) {
        (L0([
          `Teste dos bicos (refer\xEAncia: abre a ${r.bico} bar)`,
          ...Array.from({ length: NCIL[c.t] }, (_, i) => {
            const b = V(c, 'bico' + (i + 1)),
              q = V(c, 'cano' + (i + 1)),
              of = c.off['bico' + (i + 1)];
            return [
              `Cilindro ${i + 1}`,
              of
                ? 'Fora do motor'
                : (b > 0.5
                    ? `${Math.round(r.bico * (0.95 + b * 0.05))} bar, n\xE9voa fina`
                    : b > 0.3
                      ? `${Math.round(r.bico * 0.8)} bar, jato torto`
                      : `${Math.round(r.bico * 0.55)} bar, pinga`) + (q < 0.4 ? ', cano vazando' : ''),
              !of && b > 0.5 && q >= 0.4,
            ];
          }),
        ]),
          ef('torque'));
        return;
      }
      const E = est(c);
      (L0([
        'Fa\xEDsca',
        ...E.cil.map((q, i) => {
          const v = Math.min(q.faisca, cl(c.bat * 2, 0, 1), E.bobina);
          return [
            `Cilindro ${i + 1}`,
            v > 0.7 ? 'Azul e forte' : v > 0.35 ? 'Amarela e fraca' : v > 0.05 ? 'Quase nada' : 'Sem fa\xEDsca',
            v > 0.7,
          ];
        }),
      ]),
        ef('torque'));
    },
    tc() {
      if (par()) return;
      const E = est(c),
        [a2, b] = r.comp;
      L0([
        `Compress\xE3o (refer\xEAncia ${a2} a ${b} lb/pol\xB2)`,
        ...E.cil.map((q, i) => {
          const pv = V(c, 'pistao' + (i + 1)),
            v = Math.round(
              (b - (di ? 12 : 4) - ((i * 7) % 5) * (di ? 3 : 1)) *
                (0.35 + 0.65 * q.comp) *
                (pv < 0.58 ? 0.55 + pv * 0.45 : 1) *
                (E.semComp ? 0.12 : 1),
            ),
            an = pv < 0.58 && v < a2 ? `, com \xF3leo ${Math.round(v + (b - v) * 0.6)}` : '';
          return [`Cilindro ${i + 1}`, v + ' lb/pol\xB2' + an, v >= a2];
        }),
      ]);
    },
    vz() {
      par() || RE.vazamento();
    },
    vc() {
      RE.inst('vac', L0);
    },
    mn() {
      RE.inst('man', L0);
    },
    mu() {
      (desligaMotor(), saiMotor(), RE.multi());
    },
    tb() {
      if (di) {
        const li2 = eng.ligado || eng.rpm > 60,
          q = Math.min(cl((V(c, 'filtro_comb') - 0.05) / 0.5, 0, 1), cl((V(c, 'bomba_alim') - 0.05) / 0.5, 0, 1)),
          v2 = 1.35 * q * (1 - 0.8 * (c.ar || 0));
        L0([
          'Diesel na entrada da bomba injetora',
          ['Medido', nb(v2, 2) + ' bar', v2 > 0.9],
          ['Refer\xEAncia', '1,0 a 1,5 bar', 1],
          ['Mangueira transparente', (c.ar || 0) > 0.15 ? 'Passando bolhas de ar' : 'Sem bolhas', (c.ar || 0) <= 0.15],
          ['Press\xE3o antes do filtro', nb(1.4 * cl((V(c, 'bomba_alim') - 0.05) / 0.5, 0, 1), 2) + ' bar', V(c, 'bomba_alim') > 0.4],
        ]);
        return;
      }
      if (re) {
        RE.inst('comb', L0);
        return;
      }
      const v = inj ? cl(V(c, 'flauta') * 1.2, 0, 1) * 3 : cl((V(c, 'bomba_comb') - 0.05) / 0.5, 0, 1) * 0.25;
      L0([
        'Press\xE3o de combust\xEDvel',
        ['Medido', nb(v, inj ? 1 : 2) + ' bar', inj ? v > 2.4 : v > 0.17],
        ['Refer\xEAncia', inj ? '2,5 a 3,0 bar' : '0,17 a 0,25 bar', 1],
      ]);
    },
    tg() {
      const li2 = eng.ligado && eng.rpm > 400,
        g = V(c, c.t == 'boxer' ? 'dinamo' : 'alternador') * cl(V(c, 'correia') * 2, 0, 1),
        k24 = V24(c.t) ? 2 : 1,
        v = li2 ? 12 + 1.9 * cl(g * 1.4, 0, 1) : 11.2 + 1.4 * c.bat;
      L0([
        li2 ? 'Carga com o motor ligado' : 'Bateria parada',
        ['Tens\xE3o', nb(v * k24) + ' V', li2 ? v > 13.4 : v > 12.2],
        ['Refer\xEAncia', k24 > 1 ? (li2 ? '27 a 29 V' : '24,8 a 25,4 V') : li2 ? '13,5 a 14,5 V' : '12,4 a 12,7 V', 1],
        ...(li2 ? [] : [['Observa\xE7\xE3o', 'Ligue o motor e me\xE7a de novo', 1]]),
      ]);
    },
    to() {
      const li2 = eng.ligado && eng.rpm > 400,
        v = li2 ? pressao(c, V, eng.rpm) : 0;
      L0([
        'Press\xE3o do \xF3leo',
        ...(li2
          ? [
              ['Medida', nb(v) + ' bar', v > (eng.rpm > 1800 ? 2 : 0.9)],
              ['Refer\xEAncia na lenta', 'acima de 0,9 bar', 1],
            ]
          : [['Observa\xE7\xE3o', 'Ligue o motor e me\xE7a de novo', 1]]),
      ]);
    },
    tl() {
      lerCodigo(c);
    },
    dc: e => {
      if (re && !c.ped?.dicaP) {
        if (!e._2) {
          ((e._2 = 1),
            (e.textContent = `Pagar ${din(pd)} ao mestre?`),
            setTimeout(() => {
              e.isConnected && e._2 && ((e._2 = 0), (e.textContent = `Dica do mestre, ${din(pd)}`));
            }, 4e3));
          return;
        }
        if (S.m < pd) {
          diz('Falta dinheiro.');
          return;
        }
        ((S.m -= pd),
          (c.gasto = (c.gasto || 0) + pd),
          ef('moeda'),
          c.ped && (c.ped.dicaP = 1),
          (e._2 = 0),
          (e.textContent = 'Dica do mestre'),
          guarda());
      }
      if (c.dono != 'cliente' || !c.ped.dica) {
        const pior = [
          ...pecasDe(c.t).filter(i => c.p[i] < 0.45),
          ...[
            '#oleo',
            '#agua',
            '#fluido',
            '#pastilha',
            '#disco',
            '#lona',
            '#amort_d',
            '#amort_t',
            '#alinha',
            ...(re
              ? [
                  ...(DENT(c.t) ? ['#dent'] : []),
                  ...rl(c).cx.sinc.map((_, i) => '#sinc' + (i + 1)),
                  '#rol',
                  '#garfo',
                  '#cp',
                  '#sat',
                  '#homo',
                  '#cxoleo',
                  '#bucha',
                  '#pivo',
                  '#term',
                  '#rolr',
                  '#pneu',
                  '#el_ter_motor',
                ]
              : []),
            ...(di ? ['#ar'] : []),
          ].filter(i => val(c, i) < 0.45),
        ];
        diz(
          pior.length
            ? `Tem ${pior.length} ${pior.length > 1 ? 'coisas' : 'coisa'} no fim da vida. Eu come\xE7aria por ${nomeP(pior[0]).toLowerCase()}.`
            : regula(c).find(g => !g[1])
              ? `Falta acertar: ${regula(c)
                  .find(g => !g[1])[0]
                  .toLowerCase()}. V\xE1 em Regulagem.`
              : 'Esse motor est\xE1 redondo. Parab\xE9ns.',
          6,
        );
        return;
      }
      (re || (c.ped.dicaU = 1), diz(c.ped.dica, 8));
    },
  });
  for (const b of $('sh').querySelectorAll('.cc'))
    b.onclick = () => {
      const i = +b.dataset.i;
      canc = canc == i ? 0 : i;
      for (const x of $('sh').querySelectorAll('.cc')) x.classList.toggle('on', +x.dataset.i == canc);
      ((eng.est = est(c, canc)),
        eng.ligado || diz('D\xEA a partida para ouvir a diferen\xE7a.'),
        marca(canc ? (di ? 'cano' : c.t == 'cinco' ? 'vela' : 'cabo') + canc : null));
    };
  const a = $('ac');
  ((a.onpointerdown = e => {
    (e.preventDefault(), (eng.acel = 0.42), a.classList.add('on'));
  }),
    (a.onpointerup =
      a.onpointerleave =
      a.onpointercancel =
        () => {
          (eng && (eng.acel = 0), a.classList.remove('on'));
        }));
}
let partT = 0;
let pisca = null;
const SCAN = c => /palio|marea/.test(c.mod);
const temCod = c => Object.keys(CODIGO).filter(id => pecasDe(c.t).includes(id) && (id != 'bobina' || c.t == 'cinco'));
function scanner(c) {
  const li2 = eng && eng.ligado && eng.rpm > 400,
    cod = temCod(c).filter(id => V(c, id) < 0.35),
    bom = id => V(c, id) >= 0.35,
    le1 = (id, n, v) =>
      `<span class="ln"><span>${n}</span><b class="${bom(id) ? '' : 'no'}">${bom(id) ? v : 'Sem sinal v\xE1lido'}</b></span>`,
    T = eng ? eng.temp : 25;
  (folha(
    `<h2>Scanner</h2><p>${li2 ? 'Leitura com o motor ligado.' : 'Leitura com a chave ligada e o motor parado.'}</p>${cod.length ? cod.map(id => `<span class="ln"><span>Falha</span><b class="no">${CODIGO[id][1]}</b></span>`).join('') : '<span class="ln"><span>Falhas</span><b class="ok">Nenhuma gravada</b></span>'}<h3>Leituras</h3>${le1('sensor_rot', 'Rota\xE7\xE3o', (li2 ? Math.round(eng.rpm / 10) * 10 : 0) + ' rpm')}${c.t == 'mpi' ? le1('sensor_map', 'Press\xE3o no coletor', (li2 ? Math.round((1013 - eng.vac * 33.9) / 5) * 5 : 1013) + ' mbar') + le1('sensor_ar', 'Temperatura do ar', '31 \xB0C') : le1('medidor_ar', 'Massa de ar', (li2 ? nb(eng.rpm / 82) : '0,0') + ' kg/h')}${le1('sensor_temp', 'Temperatura da \xE1gua', Math.round(T) + ' \xB0C')}${le1('tps', 'Borboleta', (eng && eng.acel > 0.02 ? Math.round(eng.acel * 100) : 0) + ' %')}${le1('sonda', 'Sonda lambda', li2 ? 'Oscilando' : 'Parada')}<div class="g2"><button id="sr">Ler de novo</button></div>`,
  ),
    topo('Diagn\xF3stico', 'Scanner', motorAba),
    ev({ sr: () => scanner(c) }));
}
function lerCodigo(c) {
  if (SCAN(c)) return scanner(c);
  const l = temCod(c)
      .filter(id => V(c, id) < 0.35)
      .map(id => CODIGO[id]),
    t3 = a => [a, a, a],
    seq = [...t3([12]), ...l.flatMap(t3)];
  (folha(
    '<h2>Luz da inje\xE7\xE3o</h2><p>Ponte entre os terminais A e B do conector de diagn\xF3stico, chave ligada, sem dar partida. Conte as piscadas: dezena, pausa, unidade. Cada c\xF3digo repete tr\xEAs vezes.</p><div style="display:flex;justify-content:center;padding:10px"><div id="lz" style="width:92px;height:62px;border-radius:12px;background:#2a2113;display:grid;place-items:center;font-size:34px;color:#0006">\u2699</div></div><p id="lt" style="text-align:center;min-height:24px"></p><div class="g2"><button id="rv">Ver de novo</button><button id="lb" class="l">Tabela de c\xF3digos</button></div>',
  ),
    topo('Diagn\xF3stico', 'C\xF3digo de falha', () => {
      ((pisca = null), motorAba());
    }));
  const ev0 = [];
  for (const [n] of seq) {
    for (let i = 0; i < ((n / 10) | 0); i++) ev0.push([1, 0.28], [0, 0.3]);
    ev0.push([0, 0.75]);
    for (let i = 0; i < n % 10; i++) ev0.push([1, 0.28], [0, 0.3]);
    ev0.push([2, 1.7]);
  }
  ((pisca = { l: ev0, i: 0, t: 0 }),
    ev({
      rv() {
        pisca = { l: ev0, i: 0, t: 0 };
      },
      lb() {
        (($('lt').innerHTML = temCod(c)
          .map(id => CODIGO[id])
          .concat([[12, 'In\xEDcio do diagn\xF3stico']])
          .sort((a, b) => a[0] - b[0])
          .map(x => `<span class="ln"><span>${x[0]}</span><b>${x[1]}</b></span>`)
          .join('')),
          ($('sh').scrollTop = 999));
      },
    }));
}
let rg = 'ponto';
function regul(nav, nv) {
  const c = C,
    r = reg(c);
  if (INJ(c.t)) {
    (folha(
      nav +
        '<p>Neste motor a central acerta ponto, mistura e marcha lenta sozinha. N\xE3o h\xE1 platinado nem carburador para regular.</p><p>Se algo est\xE1 fora, procure o sensor ou o atuador com defeito em Diagn\xF3stico.</p>',
    ),
      ev(nv),
      (vista = 'relogios'),
      painel(150));
    return;
  }
  const di = DIESEL(c.t),
    T = [
      ['ponto', di ? 'Ponto da bomba' : 'Ponto'],
      ...(di ? [] : [['plat', 'Platinado']]),
      ['mist', di ? 'D\xE9bito' : 'Mistura'],
      ['lenta', 'Lenta'],
      ...(r.valv ? [['valv', 'V\xE1lvulas']] : []),
    ];
  T.some(t => t[0] == rg) || (rg = 'ponto');
  const TXT = {
      ponto: di
        ? `Motor desligado. Arraste para girar a bomba injetora at\xE9 o cano pingar gota a gota: \xE9 o ponto certo, ${nb(r.ponto, 0)}\xB0 antes. Jorrando est\xE1 atrasada, seco est\xE1 adiantada.`
        : `Arraste para girar o distribuidor at\xE9 o risco parar na bolinha amarela (${nb(r.ponto, r.ponto % 1 ? 1 : 0)}\xB0). Desligado voc\xEA s\xF3 chega perto, o bastante para o motor pegar. O acerto certo \xE9 com ele ligado.`,
      plat: `Motor desligado. Ajuste at\xE9 a l\xE2mina de ${nb(r.plat, 2)} mm passar justa. Mexer aqui tamb\xE9m muda o ponto.`,
      mist: di
        ? 'Motor ligado. Abra o parafuso do d\xE9bito at\xE9 a for\xE7a parar de subir. Se a fuma\xE7a passar do verde, volte um pouco.'
        : 'Motor ligado. Gire a agulha e pare onde o v\xE1cuo \xE9 maior e o motor soa mais liso.',
      lenta: `Motor ligado. Acerte ${r.lenta} rpm.`,
      valv: r.valv
        ? `${c.t == 'boxer' || di ? 'Motor frio' : 'Tucho mec\xE2nico: motor quente'} e desligado. Deixe cada cilindro com ${nb(r.valv, 2)} mm.`
        : '',
    },
    liga2 = (rg == 'ponto' && !di) || rg == 'mist' || rg == 'lenta';
  folha(
    nav +
      `<div style="display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:5px;margin-bottom:8px" class="t5">${T.map(([k, n]) => `<button id="rg_${k}" class="${rg == k ? 'on' : 'l'}">${n}</button>`).join('')}</div><p>${TXT[rg]}</p>${rg == 'valv' ? `<div style="display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:5px;margin-bottom:8px" class="t5">${c.aj.valv.map((_, i) => `<button id="vc${i}" class="${vc == i ? 'on' : ''}">${i + 1}</button>`).join('')}</div>` : ''}${liga2 ? `<button id="pt" class="p big">${eng.ligado ? 'Desligar' : 'Dar partida'}</button>` : `<button id="lam" class="big">${rg == 'ponto' ? 'Conferir o gotejamento' : 'Passar a l\xE2mina'}</button>`}`,
  );
  for (const [k] of T)
    nv['rg_' + k] = () => {
      ((rg = k), motorAba());
    };
  vc >= c.aj.valv.length && (vc = 0);
  for (let i = 0; i < c.aj.valv.length; i++)
    nv['vc' + i] = () => {
      ((vc = i), motorAba());
    };
  ((nv.pt = e => {
    if (eng.ligado) {
      (desligaMotor(), (e.textContent = 'Dar partida'));
      return;
    }
    {
      const i = impede(c);
      if (i) {
        diz(i, 5);
        return;
      }
    }
    ((eng.est = est(c)), eng.partida(!0), (partT = 2.6), (e.textContent = 'Desligar'));
  }),
    (nv.lam = () => {
      if (rg == 'ponto') {
        const d = c.aj.ponto - r.ponto;
        (ef('torque'),
          diz(
            Math.abs(d) <= r.tolP
              ? 'Uma gota por vez. Ponto certo, pode apertar a bomba.'
              : d > 0
                ? 'Secou cedo demais: est\xE1 adiantada. Arraste para a direita.'
                : 'Ainda est\xE1 jorrando: est\xE1 atrasada. Arraste para a esquerda.',
          ));
        return;
      }
      const v = rg == 'plat' ? c.aj.plat : c.aj.valv[vc],
        a = rg == 'plat' ? r.plat : r.valv,
        t = rg == 'plat' ? 0.03 : 0.018;
      (ef('torque'),
        diz(
          v < a - t
            ? 'N\xE3o passa. Est\xE1 fechado demais.'
            : v > a + t
              ? 'Passa folgada. Est\xE1 aberto demais.'
              : 'Passa justa, raspando de leve. Est\xE1 certo.',
        ));
    }),
    !liga2 && eng.ligado && desligaMotor(),
    ev(nv),
    (vista = rg),
    painel(rg == 'ponto' ? 230 : 190));
}
let vc = 0;
let pc = null;
let px = null;
function painel(h) {
  const w = Math.min(innerWidth - 20, innerHeight < 480 ? innerWidth - 380 : 420);
  (($('pn').innerHTML = ''), (pc = document.createElement('canvas')));
  const d = 2;
  ((pc.width = w * d),
    (pc.height = h * d),
    (pc.style.cssText = `width:${w}px;height:${h}px`),
    (pc._w = w),
    (pc._h = h),
    $('pn').append(pc),
    (px = pc.getContext('2d')),
    px.scale(d, d));
  let a = null;
  ((pc.onpointerdown = e => {
    ((a = e.clientX), (pc._t = 0), pc.setPointerCapture(e.pointerId));
  }),
    (pc.onpointermove = e => {
      if (a == null) return;
      const x = e.clientX - a;
      ((a = e.clientX), (pc._t += Math.abs(x)), gira(x));
    }),
    (pc.onpointerup = pc.onpointercancel =
      e => {
        if (a != null && (guarda(), vista == 'real')) {
          const b = e.currentTarget.getBoundingClientRect();
          RE.fimGira(e.type == 'pointerup' && pc._t < 9 ? e.clientX - b.left : null, e.clientY - b.top, b.width);
        }
        a = null;
      }));
}
function gira(x) {
  const c = C,
    j = c.aj;
  if (vista == 'real') {
    RE.gira(x);
    return;
  }
  if (vista == 'mec') {
    MEC.gira(x);
    return;
  }
  if (vista == 'ponto') j.ponto = cl(j.ponto - x * 0.06, -25, 40);
  else if (vista == 'plat') j.plat = cl(j.plat + x * 12e-4, 0.05, 0.8);
  else if (vista == 'mist') j.mist = cl(j.mist + x * 5e-3, -1, 1);
  else if (vista == 'lenta') j.lenta = cl(j.lenta + x * (DIESEL(c.t) ? 1.2 : 2.2), 350, 1900);
  else if (vista == 'valv') j.valv[vc] = cl(j.valv[vc] + x * 9e-4, 0, DIESEL(c.t) ? 0.8 : 0.45);
  else return;
  eng.est = est(c, canc);
}
function relogio(x, cx, cy, r, v, mx, n, u, red) {
  ((x.fillStyle = '#0b1c1ee8'),
    x.beginPath(),
    x.arc(cx, cy, r, 0, 7),
    x.fill(),
    (x.lineWidth = 3),
    (x.strokeStyle = '#b9c0bb'),
    x.stroke(),
    (x.strokeStyle = '#efe6d0'));
  for (let i = 0; i <= 8; i++) {
    const a2 = PI * 0.75 + (i / 8) * PI * 1.5;
    ((x.lineWidth = i % 2 ? 1 : 2),
      x.beginPath(),
      x.moveTo(cx + Math.cos(a2) * r * 0.86, cy + Math.sin(a2) * r * 0.86),
      x.lineTo(cx + Math.cos(a2) * r * 0.72, cy + Math.sin(a2) * r * 0.72),
      x.stroke());
  }
  red &&
    ((x.strokeStyle = '#d9402a'),
    (x.lineWidth = 4),
    x.beginPath(),
    x.arc(cx, cy, r * 0.9, PI * 0.75 + (red / mx) * PI * 1.5, PI * 2.25),
    x.stroke());
  const a = PI * 0.75 + cl(v / mx, 0, 1.02) * PI * 1.5;
  ((x.strokeStyle = '#ff5a35'),
    (x.lineWidth = 3),
    x.beginPath(),
    x.moveTo(cx - Math.cos(a) * r * 0.15, cy - Math.sin(a) * r * 0.15),
    x.lineTo(cx + Math.cos(a) * r * 0.78, cy + Math.sin(a) * r * 0.78),
    x.stroke(),
    (x.fillStyle = '#efe6d0'),
    (x.textAlign = 'center'),
    (x.font = `700 ${r * 0.3}px "Barlow Condensed","Avenir Next",sans-serif`),
    x.fillText(u, cx, cy + r * 0.52),
    (x.font = `600 ${Math.max(11, r * 0.19)}px "Barlow Condensed","Avenir Next",sans-serif`),
    x.fillText(n, cx, cy + r * 0.76));
}
let rA = 0;
function desenha(dt) {
  if (!vista || !px || !eng) return;
  const x = px,
    w = pc._w,
    h = pc._h,
    l = eng.leitura(),
    r = reg(C);
  if ((x.clearRect(0, 0, w, h), (rA += (l.rpm - rA) * Math.min(1, dt * 14)), vista == 'relogios')) {
    const s = Math.min(w / 3.35, h) / 2 - 3;
    (relogio(x, w * 0.17, h / 2, s, rA, GIRO[C.t][0], 'rpm', Math.round(rA / 10) * 10, GIRO[C.t][1]),
      DIESEL(C.t)
        ? TURBO(C.t) || (eng.P && eng.P.bar)
          ? relogio(x, w * 0.5, h / 2, s, Math.max(0, eng.bo || 0), 2, 'turbo bar', nb(eng.bo || 0))
          : relogio(
              x,
              w * 0.5,
              h / 2,
              s,
              eng.rpm > 100 ? pressao(C, V, l.rpm) : 0,
              5,
              '\xF3leo bar',
              nb(eng.rpm > 100 ? pressao(C, V, l.rpm) : 0),
            )
        : relogio(x, w * 0.5, h / 2, s, l.vacuo, 30, 'v\xE1cuo pol', nb(l.vacuo)),
      relogio(x, w * 0.83, h / 2, s, l.temp, 140, 'temp \xB0C', Math.round(l.temp), 110),
      eng.chave &&
        (!eng.ligado || pressao(C, V, l.rpm) < 0.45) &&
        ((x.fillStyle = '#e0301e'),
        x.beginPath(),
        x.roundRect(w / 2 - 26, h - 19, 52, 18, 5),
        x.fill(),
        (x.fillStyle = '#fff'),
        (x.textAlign = 'center'),
        (x.font = '700 12px "Barlow Condensed","Avenir Next",sans-serif'),
        x.fillText('\xD3LEO', w / 2, h - 6)));
    return;
  }
  if (vista == 'real') {
    RE.desenha(x, w, h, dt);
    return;
  }
  if (vista == 'mec' && MEC) {
    ((x.fillStyle = '#0f1b1eee'), x.beginPath(), x.roundRect(0, 0, w, h, 12), x.fill(), (x.textAlign = 'center'), MEC.desenha(x, w, h, dt));
    return;
  }
  if (
    ((x.fillStyle = '#0f1b1eee'),
    x.beginPath(),
    x.roundRect(0, 0, w, h, 12),
    x.fill(),
    (x.textAlign = 'center'),
    vista == 'ponto' && DIESEL(C.t))
  ) {
    const d = C.aj.ponto - r.ponto,
      cx = w * 0.3,
      cy = h * 0.47,
      q = h * 0.33;
    (x.save(), x.translate(cx, cy), (x.fillStyle = '#8d9798'), x.beginPath(), x.arc(0, 0, q, 0, 7), x.fill(), (x.fillStyle = '#5a6466'));
    for (const a of [-0.55, 0.55])
      for (const o of [0, PI]) (x.beginPath(), x.arc(Math.cos(a + o) * q * 0.72, Math.sin(a + o) * q * 0.72, 6, 0, 7), x.fill());
    ((x.fillStyle = '#b9c0bb'),
      x.beginPath(),
      x.arc(0, 0, q * 0.5, 0, 7),
      x.fill(),
      x.rotate(d * 0.05),
      (x.strokeStyle = '#fff'),
      (x.lineWidth = 4),
      x.beginPath(),
      x.moveTo(0, -q * 0.55),
      x.lineTo(0, -q),
      x.stroke(),
      x.restore(),
      (x.strokeStyle = '#f0b429'),
      (x.lineWidth = 4),
      x.beginPath(),
      x.moveTo(cx, cy - q - 2),
      x.lineTo(cx, cy - q - 15),
      x.stroke());
    const X = w * 0.7;
    ((x.strokeStyle = '#c9d0cc'),
      (x.lineWidth = 9),
      (x.lineJoin = 'round'),
      x.beginPath(),
      x.moveTo(w * 0.93, h * 0.12),
      x.lineTo(X, h * 0.12),
      x.lineTo(X, h * 0.3),
      x.stroke(),
      (x.fillStyle = '#e0b84a'));
    const ok = Math.abs(d) <= r.tolP;
    if (d < -r.tolP) {
      const e = cl(-d / 8, 0.35, 1) * 7;
      x.fillRect(X - e / 2, h * 0.31, e, h * 0.4);
    } else if (ok) {
      const u = (performance.now() / 900) % 1;
      (x.beginPath(),
        x.arc(X, h * 0.33 + u * u * h * 0.4, 5, 0, 7),
        x.fill(),
        x.beginPath(),
        x.arc(X, h * 0.325, 3 + u * 2, 0, 7),
        x.fill());
    }
    ((x.fillStyle = '#dfe8e233'),
      x.fillRect(X - 26, h * 0.72, 52, h * 0.1),
      (x.fillStyle = '#e0b84a99'),
      x.fillRect(X - 26, h * 0.77, 52, h * 0.05),
      (x.fillStyle = ok ? '#7be08f' : '#efe6d0'),
      (x.font = '600 14px "Barlow Condensed","Avenir Next",sans-serif'),
      x.fillText(
        ok ? 'Gota a gota: ponto certo' : d < 0 ? 'Jorrando: arraste para a esquerda' : 'Seco: arraste para a direita',
        w / 2,
        h - 10,
      ));
  } else if (vista == 'ponto') {
    const cx = w / 2,
      cy = h * 1.28,
      R0 = h * 0.98,
      on = eng.ligado && rA > 350,
      E = est(C);
    ((x.fillStyle = on ? '#3a4245' : '#1d2527'),
      x.beginPath(),
      x.arc(cx, cy, R0, 0, 7),
      x.fill(),
      (x.strokeStyle = '#6d7778'),
      (x.lineWidth = 5),
      x.stroke());
    const jit = on ? (R() - 0.5) * (0.5 + l.tremor * 5) : 0,
      A = d => -PI / 2 + ((d * PI) / 180) * 1.15,
      adv = pontoReal(C) + (on ? Math.max(0, (rA - r.lenta - 200) / 220) + jit : 0),
      G = d => {
        const a2 = A(d);
        return [Math.cos(a2), Math.sin(a2)];
      };
    ((x.strokeStyle = '#efe6d0'), (x.fillStyle = '#efe6d0'), (x.font = '600 13px "Barlow Condensed","Avenir Next",sans-serif'));
    for (let d = -10; d <= 30; d += 5) {
      const [a2, b2] = G(-d);
      ((x.lineWidth = d % 10 ? 1.5 : 2.5),
        x.beginPath(),
        x.moveTo(cx + a2 * (R0 + 5), cy + b2 * (R0 + 5)),
        x.lineTo(cx + a2 * (R0 + (d % 10 ? 12 : 18)), cy + b2 * (R0 + (d % 10 ? 12 : 18))),
        x.stroke(),
        d % 10 || x.fillText(d, cx + a2 * (R0 + 31), cy + b2 * (R0 + 31) + 4));
    }
    const [a, b] = G(-r.ponto);
    if (((x.fillStyle = '#f0b429'), x.beginPath(), x.arc(cx + a * (R0 + 9), cy + b * (R0 + 9), 5, 0, 7), x.fill(), on)) {
      if (R() < 0.82) {
        const q = x.createRadialGradient(cx, h * 0.5, 10, cx, h * 0.5, w * 0.45);
        (q.addColorStop(0, '#cfe4ff55'), q.addColorStop(1, '#cfe4ff00'), (x.fillStyle = q), x.fillRect(0, 0, w, h));
        const [c1, s1] = G(-adv);
        ((x.strokeStyle = '#fff'),
          (x.lineWidth = 5),
          x.beginPath(),
          x.moveTo(cx + c1 * (R0 - 34), cy + s1 * (R0 - 34)),
          x.lineTo(cx + c1 * (R0 - 2), cy + s1 * (R0 - 2)),
          x.stroke());
      }
    } else {
      const er = (C.id % 2 ? 1 : -1) * (4 + ((C.id * 7) % 3)),
        m = -(adv + er),
        g = x.createRadialGradient(cx, cy, R0 - 46, cx, cy, R0 - 2);
      (g.addColorStop(0, '#c9d0cc00'), g.addColorStop(0.6, '#c9d0cc66'), g.addColorStop(1, '#c9d0cc33'), (x.fillStyle = g));
      for (const q of [7, 4.5])
        (x.beginPath(), x.arc(cx, cy, R0 - 3, A(m - q), A(m + q)), x.arc(cx, cy, R0 - 44, A(m + q), A(m - q), !0), x.fill());
    }
    ((x.fillStyle = '#efe6d0'),
      (x.font = '600 14px "Barlow Condensed","Avenir Next",sans-serif'),
      x.fillText(
        on ? `${Math.round(rA / 10) * 10} rpm. Arraste para girar o distribuidor` : 'Motor parado: s\xF3 d\xE1 para chegar perto',
        cx,
        h - 12,
      ));
  } else if (vista == 'plat' || vista == 'valv') {
    const v = vista == 'plat' ? C.aj.plat : C.aj.valv[vc],
      a = vista == 'plat' ? r.plat : r.valv,
      cy = h * 0.46,
      g = v * 120;
    ((x.fillStyle = '#8d9798'),
      vista == 'plat'
        ? (x.fillRect(w * 0.1, cy - 14 - g / 2, w * 0.4, 14),
          x.fillRect(w * 0.5, cy + g / 2, w * 0.4, 14),
          (x.fillStyle = '#d8b26a'),
          x.fillRect(w * 0.44, cy - g / 2 - 2, w * 0.12, 6),
          x.fillRect(w * 0.44, cy + g / 2 - 4, w * 0.12, 6))
        : (x.fillRect(w * 0.2, cy - 34 - g / 2, w * 0.42, 26),
          x.fillRect(w * 0.47, cy - 20 - g / 2, w * 0.06, 20),
          (x.fillStyle = '#b9c0bb'),
          x.fillRect(w * 0.46, cy + g / 2, w * 0.08, 50)),
      (x.strokeStyle = '#f0b429'),
      (x.lineWidth = Math.max(1.5, a * 120)),
      (x.globalAlpha = 0.55),
      x.beginPath(),
      x.moveTo(w * 0.62, cy),
      x.lineTo(w * 0.98, cy),
      x.stroke(),
      (x.globalAlpha = 1),
      (x.fillStyle = '#efe6d0'),
      (x.font = '600 14px "Barlow Condensed","Avenir Next",sans-serif'),
      x.fillText('Arraste para ajustar. Confira com a l\xE2mina.', w / 2, h - 14),
      x.fillText(vista == 'plat' ? 'Contatos do platinado' : `Balancim e v\xE1lvula do cilindro ${vc + 1}`, w / 2, 22));
  } else {
    const s = Math.min(h * 0.36, w * 0.2);
    (DIESEL(C.t) && vista == 'mist') || relogio(x, w * 0.2, h * 0.46, s, rA, DIESEL(C.t) ? 1500 : 2e3, 'rpm', Math.round(rA / 10) * 10);
    const di = DIESEL(C.t),
      em = eng.est.mistura,
      fu = eng.ligado ? cl(8 + Math.max(0, em) * 95 + (em > 0.25 ? 20 : 0), 0, 100) : 0,
      fo = eng.ligado ? cl(100 - Math.max(0, -em - 0.06) * 62, 0, 100) : 0;
    di && vista == 'mist'
      ? (relogio(x, w * 0.2, h * 0.46, s, fo, 110, 'for\xE7a %', Math.round(fo)),
        relogio(x, w * 0.8, h * 0.46, s, fu, 100, 'fuma\xE7a %', Math.round(fu), 28))
      : di
        ? relogio(x, w * 0.8, h * 0.46, s, l.temp, 140, 'temp \xB0C', Math.round(l.temp), 110)
        : relogio(x, w * 0.8, h * 0.46, s, l.vacuo, 30, 'v\xE1cuo pol', nb(l.vacuo));
    const a = vista == 'mist' ? C.aj.mist * 2.4 : C.aj.lenta / 110,
      q = s * 0.72;
    (x.save(), x.translate(w / 2, h * 0.46), x.rotate(a), (x.fillStyle = '#c9a24c'), x.beginPath());
    for (let i = 0; i < 24; i++) {
      const k = (i / 24) * PI * 2;
      x.lineTo(Math.cos(k) * q * (i % 2 ? 1 : 0.9), Math.sin(k) * q * (i % 2 ? 1 : 0.9));
    }
    (x.fill(),
      (x.fillStyle = '#4a3a17'),
      x.fillRect(-q * 0.75, -4, q * 1.5, 8),
      x.restore(),
      (x.fillStyle = '#efe6d0'),
      (x.font = '600 14px "Barlow Condensed","Avenir Next",sans-serif'),
      x.fillText(
        vista == 'mist' && di
          ? rA < 350
            ? 'D\xEA a partida para ver for\xE7a e fuma\xE7a.'
            : 'Parafuso do d\xE9bito: arraste para girar'
          : vista == 'mist'
            ? rA < 350
              ? Math.abs(C.aj.mist) < 0.3
                ? 'A agulha est\xE1 perto do meio. D\xEA a partida.'
                : C.aj.mist > 0
                  ? 'Muito aberta: arraste para a esquerda'
                  : 'Muito fechada: arraste para a direita'
              : 'Agulha da mistura: arraste para girar'
            : 'Parafuso da lenta: arraste para girar',
        w / 2,
        h - 12,
      ));
  }
}
const cF = new THREE.PerspectiveCamera(32, 1.5, 0.1, 60);
function k_vx() {
  PES.gente(!1);
  try {
    return foto();
  } finally {
    PES.gente(!0);
  }
}
function foto() {
  const v = car.userData.length;
  (cF.position.set(v * 1.15, 1.5, v * 1.35), cF.lookAt(0, 0.6, 0));
  const k = rd.getPixelRatio(),
    W = Math.min(300, cv.width),
    H = Math.round(W / 1.5),
    w = W / k,
    h = H / k;
  (rd.setViewport(0, 0, w, h), rd.render(cena, cF));
  const c = document.createElement('canvas');
  return (
    (c.width = 300),
    (c.height = 200),
    c.getContext('2d').drawImage(cv, 0, cv.height - H, W, H, 0, 0, 300, 200),
    rd.setViewport(0, 0, innerWidth, innerHeight),
    c.toDataURL('image/jpeg', 0.7)
  );
}
function guia(o) {
  let c = C;
  if (S.feitos || S.livre || !c || c.dono != 'cliente' || c.ped.tipo != 'defeito') return '';
  let id = c.ped.culpa[0],
    i = id && id.slice(-1),
    id_2 = id == '#oleo';
  return `<p class="nel"><b>Mestre Nelson:</b> ${(id_2 ? c.fl.oleo.q > 0.6 && c.fl.oleo.n > 0.6 : id && !c.off[id] && c.p[id] > 0.58) && !falta(c).length ? (o == 'casa' ? 'Agora entregue o caminh\xE3o.' : 'Resolvido. Toque em Voltar e entregue o caminh\xE3o.') : id_2 ? (o == 'casa' ? 'Vamos come\xE7ar pelo simples. Entre em Motor e abra Fluidos.' : 'Em Fluidos, puxe a vareta. \xD3leo preto e baixo pede troca, n\xE3o s\xF3 completar. Troque o \xF3leo e entregue o caminh\xE3o.') : o == 'casa' ? 'Vamos achar o defeito. Entre em Motor.' : o == 'diag' ? 'D\xEA a partida e cancele um cilindro por vez. Naquele em que nada mudar, est\xE1 o problema. Desligue e confirme em Fa\xEDsca.' : 'Comece por Diagn\xF3stico. Quando souber o cilindro, volte aqui, toque em Tirar e tire o cabo e a vela dele. Troque a vela, toque em Montar e monte tudo.'}</p>`;
}
/* nota de um conserto: peças reclamadas, regulagem, níveis e aperto */
function avalia(c) {
  let p = c.ped,
    q = 1,
    l = [];
  let cu = (p.culpa || []).map(id => [nomeP(id), V(c, id) >= 0.58 ? 1 : 0]),
    g = regula(c).map(o => [o[0], o[1] ? 1 : o[2] * 0.6]);
  l = [...cu, ...g];
  let res = cu.every(o => o[1] == 1),
    G = n => (g.find(o => o[0].startsWith(n)) || [0, 1])[1],
    rk = (p.k || []).every(k =>
      /^d?(ponto|atras)$/.test(k)
        ? G('Ponto') == 1
        : k == 'rico' || k == 'carb'
          ? G('Mistura') >= 0.45
          : k == 'ddeb'
            ? G('D\xE9bito') >= 0.45
            : k == 'valvulas' || k == 'valvpresa'
              ? G('Folga') == 1
              : !0,
    ),
    mg = g.length ? g.reduce((a, o) => a + o[1], 0) / g.length : 1;
  q = res && rk ? (p.tipo == 'regula' ? mg : 0.72 + 0.28 * mg) : 0.2;
  {
    let b = MEC.baixo(c),
      k = '#' + b;
    if (
      (b && !(p.culpa || []).includes(k) && ((q -= 0.15), l.push([b == 'oleo' ? 'N\xEDvel do \xF3leo' : 'N\xEDvel da \xE1gua', 0])),
      ch(c).mexeu && !(p.culpa || []).includes('#alinha'))
    ) {
      let a = val(c, '#alinha') == 1;
      (a || (q -= 0.12), l.push(['Alinhamento', a ? 1 : 0]));
    }
  }
  let ru = Object.values(c.tq).filter(v => v == 'ruim').length;
  ru && ((q -= 0.12 * ru), l.push(['Aperto dos parafusos', cl(1 - ru * 0.3, 0, 1)]));
  return [q, l];
}
function contaBox(c, q) {
  let p = c.ped,
    st = q >= 0.93 ? 3 : q >= 0.75 ? 2 : 1,
    pg =
      Math.round(
        (p.pay * (0.7 + 0.3 * q) * (st == 3 ? 1.12 : 1) * (p.dicaU ? 0.92 : 1) * (p.tipo == 'lata' && PATIO.tem('cabine') ? 1.2 : 1)) / 5,
      ) * 5,
    l_2 = c.ub ? c.ub.ext.filter(u => c.ub.g[u] >= 0.5) : [],
    d = l_2.length * 140;
  return { st, pg, l_2, d, m: Math.max(0, pg - (p.sinal || 0)) + d };
}
function fechaBox(c, { st, pg, d }) {
  ESTR.garantia(c, k => (/^(pneu|lona|pastilha|disco|bucha|pivo|term|rolr|amort_[dt])$/.test(k) ? nomeX(c, '#' + k) : nomeP(k)));
  ((S.m += Math.max(0, pg - (c.ped.sinal || 0)) + d),
    (S.fama += st),
    S.feitos++,
    (S.enc = Math.min(3, (S.enc ?? 1) + 1)),
    (S.rv = {}),
    S.carros.splice(S.carros.indexOf(c), 1),
    (S.ativo = Math.max(0, C && C !== c ? S.carros.indexOf(C) : 0)));
}
/* ---- Prontos: despacha de qualquer lugar o que os mecânicos terminaram ---- */
const boxPronto = c => c.dono == 'cliente' && c.ped && c.ped.mecOk && !falta(c).length;
const nProntos = () => (S && !(S.vida && !S.vida.mec) ? S.carros.filter(boxPronto).length + PATIO.nProntos() : 0);
function listaProntos() {
  let l = S.carros
    .filter(c => c.dono == 'cliente' && c.ped && c.ped.mec)
    .map(c => {
      let ok = boxPronto(c),
        k = ok && contaBox(c, Math.max(avalia(c)[0], c.ped.mq || 0.8));
      return { c, onde: 'Box', nome: c.nome, cli: c.ped.cli, mec: c.ped.mn, pg: c.ped.mpg || 0, ok, preso: 0, falta: c.ped.mecOk && !ok, m: ok ? k.m : 0, st: ok ? k.st : 0, k };
    });
  return [...l, ...PATIO.comMec().map(v => ({ ...v, onde: 'Vaga ' + (v.i + 1) }))];
}
function despacha(v) {
  if (!v.c) return PATIO.despacha(v.i);
  if (!S.carros.includes(v.c)) return null;
  if (v.c === C) (desligaMotor(), tiraCarro(), (C = null));
  fechaBox(v.c, v.k);
  return v.k;
}
function telaProntos() {
  if (S.vida && !S.vida.mec) return telaBox();
  mode = 'lista';
  let l = listaProntos(),
    vai1 = l.filter(v => v.ok && !v.preso),
    // carreta que só espera o cavalo, e o cavalo também está pronto: sai junto em "todos"
    vai2 = l.filter(v => v.ok && v.preso && vai1.some(o => o.c && o.c.id == v.preso)),
    outros = l.filter(v => !vai1.includes(v)),
    tot = [...vai1, ...vai2].reduce((n, v) => n + v.m, 0),
    solta = f => {
      let n = 0,
        m = 0,
        e = 0;
      for (let v of f) {
        let k = despacha(v);
        k && (n++, (m += v.m), (e += v.st));
      }
      (ef(n > 1 || e > 1 ? 'vitoria' : 'moeda'), guarda(), nProntos() ? telaProntos() : telaBox());
      diz(`${n > 1 ? n + ' serviços despachados' : f[0].cli + ' levou o veículo'}: ${m < 0 ? '−' : '+'} ${din(Math.abs(m))} e ${e} ${e > 1 ? 'estrelas' : 'estrela'}.`, 5);
    },
    m = {};
  (topo('Serviços prontos', 'Despache daqui mesmo', telaBox),
    folha(
      (vai1.length
        ? vai1
            .map((v, n) => ((m['dp' + n] = () => solta([v])), `<div class="it"><div><b>${v.nome}</b><small>${v.onde} · ${v.cli} · feito por ${v.mec}<br>${'★'.repeat(v.st)}${'☆'.repeat(3 - v.st)} · a receber ${din(v.m)}</small></div><button id="dp${n}" class="p">Despachar</button></div>`))
            .join('')
        : '<p>Nada pronto agora. Quando um mecânico terminar, o serviço aparece aqui.</p>') +
        (outros.length
          ? '<div class="sec">Ainda na oficina</div>' +
            outros
              .map(
                v =>
                  `<div class="ln"><span>${v.onde}: ${v.nome}</span><b>${v.preso ? (vai2.includes(v) ? 'Sai com o cavalo' : 'Espera o cavalo') : v.falta ? 'Falta montar peça' : Math.round(v.pg * 100) + '%'}</b></div>`,
              )
              .join('')
          : '') +
        (vai1.length + vai2.length > 1 ? `<div class="pe"><button id="dpt" class="a big w">Despachar todos (${vai1.length + vai2.length}), ${din(tot)}</button></div>` : ''),
    ),
    ev({ ...m, dpt: () => solta([...vai1, ...vai2]) }));
}
let prT = 0;
function botaoProntos(t) {
  if ((prT -= t) > 0) return;
  prT = 0.4;
  let n = mode == 'casa' ? nProntos() : 0,
    b = $('prt');
  (b.classList.toggle('hide', !n), n && b.dataset.n != n && ((b.dataset.n = n), (b.innerHTML = `<b>${n}</b>${n > 1 ? 'Prontos' : 'Pronto'}`)));
}
function entrega() {
  let c = C,
    p = c.ped,
    larga = () => {
      let s = 0;
      ev({
        z1: telaBox,
        z2: e => {
          if (!s) {
            ((s = 1), (e.textContent = 'Devolver o sinal e desistir?'));
            return;
          }
          ((S.fama = Math.max(0, S.fama - 1)),
            (S.m -= Math.max(0, (p.sinal || 0) - (c.gasto || 0))),
            S.carros.splice(S.carros.indexOf(c), 1),
            tiraCarro(),
            (C = null),
            (S.ativo = 0),
            telaBox());
        },
      });
    },
    f = falta(c),
    ft2 = p.foto ? k_vx() : '';
  {
    let i =
      impede(c) || (DIESEL(c.t) && (c.ar || 0) > 0.15 ? 'Tem ar no diesel e o motor n\xE3o pega. Sangre em Motor, Fluidos, Diesel.' : '');
    if (i) {
      (topo('Entrega', c.nome, telaBox),
        folha(
          `<h2>Ainda n\xE3o d\xE1 para entregar</h2><p>${i}</p><button id="z2" class="x" style="width:100%">Desistir do carro</button><button id="z1" class="p big">Continuar o servi\xE7o</button>`,
        ),
        larga());
      return;
    }
  }
  desligaMotor();
  let q = 1,
    l = [];
  if (p.tipo == 'lata') {
    let n = L.nota(c._l, c._map),
      u = p.cor ? (c.corNova == p.cor ? n.nova : 0) : 1;
    ((q = Math.min(1, n.total * 1.07) * Math.min(1, u * 1.08)),
      (n.ferrugem > 0.08 || n.buracos + n.lixar > 0.12 || n.tinta < 0.82 || u < 0.82) && (q = 0.2),
      (l = [
        ['Ferrugem retirada', 1 - n.ferrugem],
        ['Buracos e massa', 1 - n.buracos - n.lixar],
        ['Pintura', n.tinta],
        ['Brilho', n.brilho],
        ...(p.cor ? [[`Cor ${p.corN}`, u]] : []),
      ]));
  } else if (p.tipo == 'prep') {
    l = confere(c).map(o => [o[0], o[1] ? 1 : 0]);
    let g = p.req.find(r => r.cv);
    q = l.every(o => o[1]) ? (g ? 0.84 + 0.16 * cl((c.tn.cv / g.cv - 1) / 0.035, 0, 1) : 1) : 0.2;
  } else {
    [q, l] = avalia(c);
  }
  if ((p.mecOk && ((q = Math.max(q, p.mq || 0.8)), (l = l.map(u => [u[0], 1]))), q < 0.45)) {
    (folha(
      `<h2>${p.cli} n\xE3o aceitou</h2><p>${p.tipo == 'defeito' ? '\u201CDei a volta no quarteir\xE3o e o defeito continua.\u201D' : '\u201CAinda n\xE3o ficou como combinamos.\u201D'}</p>${l.map(o => `<div class="ln"><span>${o[0]}</span><b class="${o[1] > 0.75 ? 'ok' : 'no'}">${o[1] >= 0.99 ? 'Certo' : o[1] > 0.75 ? 'Bom' : 'Falta'}</b></div>`).join('')}<button id="z2" class="x" style="width:100%;margin-top:10px">Desistir do carro</button><button id="z1" class="p big">Continuar o servi\xE7o</button>`,
    ),
      p.tipo == 'defeito' &&
        $('sh')
          .querySelectorAll('.ln')
          .forEach(e => e.remove()),
      topo('Entrega', '', telaBox),
      ef('erro'),
      larga());
    return;
  }
  let { st, pg, l_2, d } = contaBox(c, q);
  (fechaBox(c, { st, pg, d }),
    topo('Entrega', c.nome, null),
    (mode = 'fim'),
    PES.posa(),
    vistaCarro(1.1),
    ef(st > 1 ? 'vitoria' : 'moeda'),
    folha(
      `<h2>${'\u2605'.repeat(st)}${'\u2606'.repeat(3 - st)} ${p.cli}</h2><p>\u201C${st == 3 ? pick(['Ficou melhor que novo!', 'Meu pai ia chorar se visse isso.', 'Agora sim, t\xE1 uma seda.']) : st == 2 ? 'Ficou bom. Valeu o servi\xE7o.' : 'Resolveu, mas dava para caprichar mais.'}\u201D</p>${p.foto ? `<div class="g2" style="margin-bottom:8px"><div><img src="${p.foto}" style="width:100%;border-radius:8px;display:block"><small>Antes</small></div><div><img src="${ft2}" style="width:100%;border-radius:8px;display:block"><small>Depois</small></div></div>` : ''}${l.map(o => `<div class="ln"><span>${o[0]}</span><b class="${o[1] > 0.75 ? 'ok' : 'no'}">${o[1] >= 0.99 ? 'Certo' : o[1] ? Math.round(o[1] * 100) + '%' : 'Faltou'}</b></div>`).join('')}${d ? `<div class="ln"><span>Achado por baixo, na vala</span><b class="ok">+ ${din(d)}</b></div>` : ''}<div class="ln" style="font-size:18px;margin-top:6px"><span>Pagamento${p.sinal ? ', j\xE1 com o sinal' : ''}</span><b>${din(pg)}</b></div>${p.dicaU ? '<p>O mestre ficou com 8% pela dica.</p>' : ''}<button id="ok" class="p big" style="width:100%;margin-top:8px">Pr\xF3ximo carro</button>`,
    ),
    guarda(),
    ev({
      ok() {
        (tiraCarro(), (C = null), telaBox(), clientesGalpao());
      },
    }));
}
let semU = 0;
let fer = 'agua';
let lados = 1;
let corS = null;
let dica = 0;
let util = 0;
function lataTela() {
  (saiMotor(), (mode = 'lata'));
  const c = C;
  ((fer = c._l.s.some ? (L.nota(c._l, c._map).sujeira > 0.08 ? 'agua' : L.nota(c._l, c._map).ferrugem > 0.02 ? 'disco' : 'tinta') : 'agua'),
    (corS = (c.ped && c.ped.cor) || c.corNova || c.cor),
    c.ped && c.ped.cor && !c.corNova && ((c.corNova = corS), mat.userData.nova.value.set(corS)),
    vaiLado(0),
    lataUI(),
    S.visto.lata3 ||
      ((S.visto.lata3 = 1),
      diz('Passe a ferramenta marcada pelo carro. O ajudante termina o que sobrar e j\xE1 troca para a pr\xF3xima.', 7)));
}
const LADO = [
  ['Lado', PI / 2, 0.12],
  ['Frente', 0.25, 0.2],
  ['Outro lado', -PI / 2, 0.12],
  ['Traseira', PI - 0.25, 0.2],
  ['Teto', PI / 2, 1.15],
];
let li = 0;
let uf = null;
function vaiLado(i) {
  li = i;
  const v = LADO[i],
    cl_ = C && CXV[C.mod] ? CXV[C.mod][1] : 0,
    cb = C && { fnm: 3.35, fnm180: 3.3, p93: 3, m1113b: 2.05, m1113: 2.25 }[C.mod];
  if (cb && i != 3) {
    vai(new THREE.Vector3(cb, i == 1 ? 1.35 : 1.45, 0), v[1], v[2], i == 1 ? 5.2 : 4.9, 0.7, 10);
    return;
  }
  vai(
    new THREE.Vector3(cl_, car.userData.height * 0.46, 0),
    v[1],
    v[2],
    i == 1 || i == 3
      ? (car.userData.length > 7.5 ? car.userData.length * 0.32 : 0) +
          Math.max(2.7, car.userData.width * 1.75, car.userData.height * 1.55 * (C && DIESEL(C.t) ? 1 : 0))
      : car.userData.length * 1.05,
    0.7,
    C && DIESEL(C.t) ? 10 : 6.5,
  );
}
function lataUI() {
  let c = C,
    cs = CAR_INFO[c.mod].cores;
  (topo('Lataria', c.nome, () => {
    ((seg = null), notaLata(c), veste(car, mat, c), telaBox());
  }),
    folha(
      `<div class="g4" id="fs" style="margin-bottom:8px">${Object.keys(L.FERR)
        .map((k, i) => `<button data-k="${k}" class="${k == fer ? 'on' : ''}">${i + 1}. ${L.FERR[k].n}</button>`)
        .join(
          '',
        )}</div><p id="fd" style="margin:0 0 8px">${L.FERR[fer].d}</p>${fer == 'tinta' ? `<div class="mg">${cs.map(k => `<button class="sw ${k.c == corS ? 'on' : ''}" data-c="${k.c}" aria-label="${k.n}" style="background:${k.c}!important"></button>`).join('')}</div><p style="margin:0 0 8px"><b>${(cs.find(k => k.c == corS) || { n: 'Cor atual' }).n}</b></p>` : ''}<div id="lnn"></div><div class="g3" style="margin-top:8px"><button id="gl" class="l">Girar</button><button id="tz" class="l">Aproximar</button><button id="el" class="${lados ? 'on' : 'l'}">Dois lados</button></div><button id="oq" class="p big"></button>`,
    ),
    numeros(),
    ($('fs').onclick = e => {
      let b = e.target.closest('button');
      b && b.dataset.k && ((fer = b.dataset.k), (semU = 0), ef(fer == 'tinta' || fer == 'fundo' ? 'lata' : 'encaixa'), lataUI());
    }));
  for (let b of $('sh').querySelectorAll('.sw'))
    b.onclick = () => {
      if (((corS = b.dataset.c), corS != (c.corNova || null))) {
        if (c.corNova && c._l.n.some(v => v)) for (let i = 0; i < L.NC; i++) c._l.n[i] = 0;
        ((c.corNova = corS), mat.userData.nova.value.set(corS), car.userData.setCor && car.userData.setCor(corS));
      }
      lataUI();
    };
  ev({
    gl() {
      (vaiLado((li + 1) % 5), diz(LADO[li][0], 1.2));
    },
    el() {
      ((lados = lados ? 0 : 1), lataUI());
    },
    oq() {
      let q = L.pendente(c._l, c._map, c.corNova && c.corNova != c.cor);
      if (!q) {
        diz('Lataria pronta. Pode entregar ou guardar.');
        return;
      }
      if (uf && uf.t == q.t && Math.hypot(uf.p[0] - q.p[0], uf.p[1] - q.p[1], Math.abs(uf.p[2]) - Math.abs(q.p[2])) < 0.12) {
        (L.canto(c._l, c._map, q.t, q.p),
          L.sangra(c._l, c._map),
          mat.userData.envia(c._l),
          (uf = null),
          ef('encaixa'),
          numeros(),
          diz('O ajudante terminou esse cantinho.', 2));
        return;
      }
      ((uf = q), (fer = q.t), lataUI());
      let h = Math.hypot(q.v[0], q.v[2]);
      (vai(
        new THREE.Vector3(q.p[0], q.p[1] - (car.userData.desce || 0), q.p[2]),
        h > 0.15 ? Math.atan2(q.v[2], q.v[0]) : O.yaw,
        cl(Math.asin(cl(q.v[1], -1, 1)), 0.02, 1.2),
        1.7,
      ),
        diz(`${L.FERR[q.t].n} aqui.`, 2));
    },
    tz() {
      vai(O.T.clone(), null, null, O.D > 2.2 ? 1.5 : car.userData.length * 1.05);
    },
  });
}
function numeros() {
  const e = $('lnn');
  if (!e) return;
  const n = L.nota(C._l, C._map),
    q = (t, v, k) => `<div><small>${t}</small><br><b class="${k == null ? '' : k ? 'ok' : 'no'}">${v}%</b></div>`;
  {
    const ks = Object.keys(L.FERR),
      q2 = L.pendente(C._l, C._map, C.corNova && C.corNova != C.cor),
      b = $('oq');
    b &&
      (b.textContent = q2
        ? q2.t == fer
          ? `Mostrar onde falta: ${L.FERR[q2.t].n.toLowerCase()}`
          : `Pr\xF3ximo passo: ${ks.indexOf(q2.t) + 1}. ${L.FERR[q2.t].n}`
        : 'Lataria pronta');
  }
  e.innerHTML = `<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:4px;line-height:1.2;text-align:center">${q('Ferrugem', Math.ceil(n.ferrugem * 100 - 0.4), n.ferrugem < 0.04)}${q('Buracos', Math.ceil(n.buracos * 100 - 0.4), n.buracos < 0.04)}${q('Lixar', Math.ceil(n.lixar * 100 - 0.4), n.lixar < 0.04)}${C.corNova && C.corNova != C.cor ? q('Cor nova', Math.floor(n.nova * 100 + 0.4)) : q('Pintura', Math.round(n.tinta * 100))}${q('Brilho', Math.round(n.brilho * 100))}</div>`;
}
const MEC = criaMec({
  ef: ef,
  diz: diz,
  folha: folha,
  topo: topo,
  ev: ev,
  din: din,
  dois: dois,
  cena: cena,
  ghost: ghost,
  V: V,
  fator: fator_2 => fator(fator_2) * PATIO.desc(),
  nomeEst: nomeEst,
  vai: vai,
  nomeP: i => nomeP(i),
  peca: i => peca(i),
  tira: i => tira(i),
  aba: () => motorAba(),
  casa: () => telaBox(),
  guarda: () => guarda(),
  desliga: desligaMotor,
  vista: y => vistaCarro(y),
  atual() {
    eng && C && (eng.est = est(C));
  },
  pecas: () => pecasDe(C.t),
  modo(m) {
    ((mode = m), desligaMotor());
  },
  prende() {
    (prende(), (trava = performance.now() + 380));
  },
  hold(o) {
    ((seg = o), segura());
  },
  seg(o) {
    seg = o;
  },
  painel(h) {
    (painel(h), (vista = 'mec'));
  },
  semPainel() {
    ((vista = null), ($('pn').innerHTML = ''));
  },
  sombra() {
    sol.shadow.needsUpdate = !0;
  },
  aperta2(n, t, ok) {
    let a = 0.5 + R() * 0.24;
    folha(
      `<h2>${n}</h2><p>${t}</p><div id="tq"><i style="width:0"></i><u style="left:${a * 100}%;width:15%"></u></div><button id="sg" class="p big" style="width:100%">Segure para apertar</button>`,
    );
    let k = 0,
      q = 0;
    ((seg = {
      el: $('sg'),
      on: 0,
      passo(dt) {
        this.on &&
          ((k = Math.min(1, k + dt * (k < a - 0.2 ? 0.75 : 0.36))),
          ($('tq').firstChild.style.width = k * 100 + '%'),
          k * 9 > q + 1 && (q++, ef('chave')),
          k > a && !this.c && ((this.c = 1), ef('torque')));
      },
      solta() {
        if (!(k < 0.05)) {
          if (k < a - 0.005) {
            diz('Ainda frouxo. Segure mais um pouco.');
            return;
          }
          if (k > a + 0.17) {
            (ef('espana'), diz('Apertou demais. Solte e refa\xE7a.'), (k = q = 0), (this.c = 0), ($('tq').firstChild.style.width = 0));
            return;
          }
          ((seg = null), prende(), (trava = performance.now() + 380), ok());
        }
      },
    }),
      segura());
  },
  get C() {
    return C;
  },
  get S() {
    return S;
  },
  get car() {
    return car;
  },
});
const RE = criaReal({
  ef: ef,
  diz: diz,
  folha: folha,
  topo: topo,
  ev: ev,
  din: din,
  dois: dois,
  cena: cena,
  V: V,
  est: est,
  reg: reg,
  vai: vai,
  fator: fator_2 => fator(fator_2) * PATIO.desc(),
  casa: () => telaBox(),
  aba: () => motorAba(),
  guarda: () => guarda(),
  chassi: () => MEC.chassi(),
  atual() {
    eng && C && (eng.est = est(C));
  },
  sombra() {
    sol.shadow.needsUpdate = !0;
  },
  sombraCarro(v) {
    ((somb.visible = !!v), (sol.shadow.needsUpdate = !0));
  },
  vistaL: y => vistaCarro(y),
  modo(m) {
    (saiMotor(), desligaMotor(), (mode = m), m == 'lista' && k_k6 && (k_Io = 0));
  },
  motor(a, id) {
    (motorTela(), a != 'pecas' ? ((aba = a), motorAba()) : id && peca(id));
  },
  prende() {
    (prende(), (trava = performance.now() + 380));
  },
  hold(o) {
    ((seg = o), segura());
  },
  seg(o) {
    seg = o;
  },
  painel(h) {
    (painel(h), (vista = 'real'));
  },
  painelR(h) {
    (painel(h), (vista = 'real'));
  },
  semPainel() {
    ((vista = null), ($('pn').innerHTML = ''));
  },
  aperta2: (n, t, ok) => MEC.X.aperta2(n, t, ok),
  get C() {
    return C;
  },
  get S() {
    return S;
  },
  get car() {
    return car;
  },
  get eng() {
    return eng;
  },
});
const TU = criaTuning({
  cena: cena,
  $: $,
  folha: folha,
  ev: ev,
  topo: topo,
  diz: diz,
  ef: ef,
  din: din,
  nb: nb,
  guarda: guarda,
  falta: falta,
  seco: c => impedeR(c) || seco(c),
  est: est,
  fator: fator,
  notaLata: notaLata,
  notaMotor: notaMotor,
  aperta: aperta,
  casa: () => {
    (TU.para(), TU.sai(), telaBox());
  },
  modo(m) {
    (mode == 'motor' && saiMotor(), (mode = m), m == 'lista' && (k_Io = 0), TU.sai());
  },
  vista: vistaCarro,
  troca(c) {
    (guarda(), (S.ativo = S.carros.indexOf(c)), poe(c));
  },
  sombra() {
    sol.shadow.needsUpdate = !0;
  },
  nomeMod: m => CAR_INFO[m].nome,
  corrida: r => pistaTela(r),
  get C() {
    return C;
  },
  get S() {
    return S;
  },
  get eng() {
    return eng;
  },
  get car() {
    return car;
  },
  get mat() {
    return mat;
  },
});
const usoR = (km, fre, emb, des = 0) => {
  const c = C;
  if (!c || !real(c)) return;
  const q = rodou(c, km, { est: !!S.vida && mode == 'rua' });
  (c.dono == 'meu' &&
    ((c.p.embreagem = Math.max(0.05, (c.p.embreagem ?? 1) - Math.min(0.02, emb / 9e6))),
    (c.ch.pastilha = Math.max(0.05, c.ch.pastilha - (fre * dura(c, 'pastilha')) / 16e3)),
    (c.ch.disco = Math.max(0.1, c.ch.disco - (fre * dura(c, 'disco')) / 6e4)),
    (c.ch.lona = Math.max(0.05, c.ch.lona - (fre * dura(c, 'lona')) / 34e3)),
    (rl(c).sus.pneu = Math.max(0.05, rl(c).sus.pneu - des / 3500))),
    (eng.est = est(c)),
    q == 'dent' &&
      (ef('espana'),
      eng.desliga(),
      (eng.quebrou = 1),
      diz(`A correia dentada arrebentou.${ATROPELA(c.t) ? ' Entortou v\xE1lvula.' : ''} Volte de guincho.`, 7)),
    guarda());
};
const gastaR = (k, v) => {
  const m = /^sinc(\d+)$/.exec(k);
  if (m && C.dono == 'meu') {
    const s = rl(C).cx.sinc;
    s[m[1] - 1] = Math.max(0.05, s[m[1] - 1] - v);
  }
};
const giroR = () => {
  const e = eng,
    c = C;
  if (!e || !real(c) || c.dono != 'meu') return;
  const x = e.rpm / e.D.rpmMax;
  x > 1.12 &&
    ((c.p.balancins = Math.max(0.05, (c.p.balancins ?? 1) - (4e-3 * (x - 1.1) * 60) / 60)),
    (c.p.bronzinas = Math.max(0.05, (c.p.bronzinas ?? 1) - 3e-3)),
    (!giroR.t || performance.now() - giroR.t > 6e3) &&
      ((giroR.t = performance.now()), diz('Passou do giro na redu\xE7\xE3o. Isso machuca o motor.', 4)));
};
let k_Oc = criaRua({ cena: cena, tex: tex, PES: PES, PT: PATIO });
const ruaFrente = criaRuaFrente({ tex, casas: PES.fundo });
cena.add(criaAla({ tex, leve: k_Fa }), ruaFrente);
let tGu = 12;
let irMapa = 0,
  nevoa = null;
// Concordia de verdade: baixa o mapa, monta o que esta perto e so entao sai
// onde o guincho busca caminhao: beira de rua de Concordia, medida no mapa
const CHAMADOS = [
  { x: -1.5, z: 759.1, a: -0.1, n: 'na BR-153, perto do Trevo', km: 1 },
  { x: 976.7, z: -98.2, a: -2.76, n: 'na Rodovia Caetano Chiuchetta', km: 1.1 },
  { x: 393.4, z: 815.3, a: -0.14, n: 'na BR-153, depois do Trevo', km: 1.4 },
  { x: -1159, z: 150.4, a: 2.47, n: 'na BR-153, a caminho do Tamanduá', km: 1.7 },
  { x: 431.9, z: -1586.4, a: 0.25, n: 'na Rua Adolfo Konder, no centro', km: 2.7 },
  { x: 1012.6, z: 2007.8, a: 2.97, n: 'na BR-153, a caminho do Planalto', km: 3 },
  { x: -2055.2, z: -858, a: -0.37, n: 'na BR-153, a caminho do Tamanduá', km: 3.1 },
  { x: 2248.6, z: -1854.1, a: 1.81, n: 'na Rodovia Caetano Chiuchetta', km: 3.5 },
  { x: 491.1, z: -2255.4, a: -2.02, n: 'na Rua Marechal Deodoro', km: 3.6 },
  { x: -2330.3, z: -1388.7, a: 2.36, n: 'na BR-153, perto do Tamanduá', km: 3.8 },
];
// tudo o que roda, roda aqui: passeio, frete, guincho (t == 'g') e conjunto do patio (t = vaga)
async function mapaNovo(volta, t = null, e = null) {
  if (irMapa) return;
  let i = t == null && impede(C);
  if (i) return diz(i, 5);
  irMapa = 1;
  let q = document.createElement('div');
  q.style.cssText = 'position:fixed;inset:0;z-index:60;background:#0b1c1e;color:#efe6d0;display:flex;align-items:center;justify-content:center;text-align:center;font-weight:700;font-size:20px;padding:20px';
  q.textContent = 'Montando Conc\xF3rdia...';
  document.body.append(q);
  let ok = 0;
  try {
    await k_Oc.MR.carrega();
    k_Oc.LU.monta();
    ruaJa(t, e);
    mode == 'rua' && (await k_Oc.MR.apronta(k_Oc.pos.X, k_Oc.pos.Z));
    ok = 1;
  } catch (e) {
    console.error(e);
  }
  irMapa = 0;
  q.remove();
  ok || (mode == 'rua' ? ruaTela.fim(null) : volta && volta(), diz('N\xE3o consegui abrir o mapa. Confira a internet e tente de novo.', 5));
}
function ruaTela(t, e) {
  mapaNovo(null, t, e);
}
function ruaJa(t, e) {
  let n = t === 'g',
    a = n ? PATIO.guincho : PATIO.vs[t],
    i = n ? S.pat.cham : null,
    r = n ? PATIO.guincho.dados : t != null && S.pat.vg[t];
  if (r && !n) {
    if (PATIO.solto(r)) {
      diz('Feche o servi\xE7o das rodas antes de rodar.', 4);
      return;
    }
    S.pat.pt[1] = 1;
  } else if (!n) {
    let f = impede(C);
    if (f) {
      diz(f, 5);
      return;
    }
  }
  (foraCena(0), folha(''), $('pd').classList.remove('hide'), (mode = 'rua'), (k_Io = 0), $('ui').classList.add('pst'));
  let o = r ? r.c || k_K0(r.mod, { q: 0.95, rust: 0, cor: r.cor }) : C,
    s = r ? (r.cj ? PATIO.desce(t) : a.t) : car;
  r && !r.c && S.uid--;
  let c = r ? new Motor(VARIANTE[o.mod]) : eng;
  (r && (desligaMotor(), (eng = c), c.setPrep(prepDe(o))),
    (c.est = est(o)),
    r ? (o.comb = r.comb ?? (r.comb = 0.55)) : C.comb == null && (C.comb = 0.6));
  let l = f => {
    let perto = 0;
    if (vg) {
      const p = k_Oc.pos,
        lo = k_Oc.MR.roca.em(p.X, p.Z),
        naB = lo && lo.t == 14 ? 1 : 0,
        ar = v => Math.round(v * 100) / 100;
      if (VIDA.sem()) {
        perto = p.X < 22 && p.X > -60 && Math.abs(p.Z) < 45;
        // guardado na base: volta a sair do galpao
        S.vida.posR = naB ? null : perto ? k_Oc.MR.beira(17.4, 40, 0) : [ar(p.X), ar(p.Z), ar(p.psi)];
        S.vida.box = perto ? 1 : 0;
      } else ((S.vida.bs = naB), delete S.vida.pv);
      for (const i of ['cvw', 'gps', 'rdb', 'sal', 'bzf', 'fmt', 'fpk', 'fmo', 'rcb', 'rcp', 'pxb']) $(i) && ($(i).style.visibility = '');
    }
    if ((r && (r.comb = o.comb), f && f.seco)) {
      let m = Math.min(25, Math.max(0, S.m));
      ((S.m -= m), (o.comb = 0.08), r && (r.comb = 0.08));
    }
    if (
      (som && som.sala(1),
      $('ui').classList.remove('pst'),
      k_Zo.sai(),
      (k_Zo.on = 0),
      k_Oc.sai(),
      (ruaFrente.visible = !0),
      NOITE.sai(),
      c.desliga(),
      nevoa && ((cena.fog.near = nevoa[0]), (cena.fog.far = nevoa[1]), (nevoa = null)),
      (cam.far = 120),
      (cam.near = 0.05),
      (ruaTela.car = null),
      (ruaTela.c = null),
      ($('pn').style.display = ''),
      n)
    )
      (PATIO.guincho.volta(),
        (eng = null),
        C && car && liga(C),
        telaBox(),
        PES.chega(PATIO.GP.x - 2.6, PATIO.GP.z, 0),
        f && f.rebocou && entregaChamado(PATIO.fimCham(1)));
    else if (r) {
      (PATIO.rebaixa(t), (eng = null), C && car && liga(C), telaBox());
      let m = PATIO.VG[t];
      (PES.chega(m.x + 4, m.z - 2.2, Math.PI / 2), f && f.entregue && PATIO.recebe(t, e.frete));
    } else {
      (car.position.set(0, 0, 0),
        car.userData.emp && apruma(car),
        car.rotation.set(0, 0, 0),
        somb.position.set(0, 0.006, 0),
        (somb.rotation.z = 0),
        (eng = null),
        liga(C),
        veste(car, mat, C),
        telaBox());
      if (vg && VIDA.sem()) return perto && 0;
      let m = car.userData;
      PES.chega(m.vol ? m.vol.x - 0.3 : 0, -m.width / 2 - 0.8, 0.5);
    }
    f && f.seco
      ? diz('Acabou o combust\xEDvel. O guincho trouxe de volta e deixou um gal\xE3o: R$ 25.', 7)
      : f && f.voltou && !f.entregue && !f.rebocou && diz(`Rodou ${nb(f.km)} km e chegou a ${Math.round(f.max)} km/h.`, 5);
  };
  (topo(
    n
      ? i
        ? 'Chamado de guincho'
        : 'Guincho'
      : e
        ? 'Entrega do conjunto'
        : r
          ? r.cj
            ? 'Na rua'
            : 'Cavalo e carreta'
          : C.dono == 'cliente'
            ? 'Teste na rua'
            : 'Na rua',
    n
      ? i
        ? `Buscar o caminh\xE3o de ${i.cli}`
        : 'Scania 111 da oficina'
      : e
        ? `At\xE9 o ${e.nome}`
        : r
          ? r.meu
            ? PATIO.tit(r)
            : `Conjunto de ${r.cli}`
          : C.nome,
    () => l(null),
  ),
    (ruaTela.car = s),
    (ruaTela.c = o),
    (k_Ga.y = k_Ga.p = 0),
    (cam.far = 700),
    (cam.near = 0.08));
  ruaTela.fim = l;
  let vg = !r && !n && S.vida ? VIDA.viagem() : null;
  ruaTela.vida = vg;
  !r && !n && topo('Conc\xF3rdia', C.nome, () => (vg ? VIDA.tela() : l(null)));
  let d = r ? null : carga(C),
    u = n
      ? { fre: 1, puxa: 0, quica: 0.15, emb: 1 }
      : r
        ? {
            fre:
              0.62 +
              (0.38 *
                Object.values(r.e).reduce(
                  (f, m) => f + Math.min(m.lona < 0.5 ? 0.4 : 1, m.cui < 0.5 ? 0.4 : 1, m.cat < 0.5 ? 0.6 : 1),
                  0,
                )) /
                6,
            puxa: Object.keys(r.e).reduce((f, m) => f + (m[1] == 'e' ? 1 : -1) * (r.e[m].cat < 0.5 || r.e[m].cui < 0.5 ? 1 : 0), 0) * 2,
            quica: Object.values(r.e).some(f => f.mola < 0.5 || f.bal < 0.5) ? 0.9 : 0.15,
            emb: 1,
          }
        : Object.defineProperty(pistaMec(C, V), 'ch', { get: () => pnt(C).ch });
  ruaFrente.visible = !1;
  k_Oc.entra({
    car: s,
    c: o,
    eng: c,
    dados: c.D,
    mc: u,
    rx:
      !r && real(o)
        ? pistaR(o)
        : {
            sinc: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
            ronca: 0,
            escapa: 0,
            zune: 0,
            tranco: 0,
            estala: 0,
            dur: 0,
            jogo: 0,
            solta: 0,
            roncaR: 0,
            pneu: 1,
          },
    auto: !S.embP,
    manual: !!S.mm,
    ...(d ? { k: d.k, grip: d.grip * u.grip } : { grip: 1 }),
    pd: $('pd'),
    pn: $('pn'),
    diz: diz,
    ef: ef,
    uso: usoR,
    grana: () => Math.max(0, S.m + (S.vida ? LIM : 0)),
    paga(f) {
      ((S.m -= f), ($('gr').innerHTML = `${din(S.m)}<small>\u2605 ${S.fama}</small>`));
    },
    destino: e || null,
    reg: 1,
    es: (ESTR.entra(o, !!vg && !r && !n && C.dono == 'meu'), ESTR),
    vida: vg,
    patio: vg && vg.cav && vg.fr && (vg.fr.st || /^(frango|suino|leitao|matriz)$/.test(vg.fr.c)) ? [-0.5, -19.9, 0] : n ? [PATIO.GP.x, PATIO.GP.z, PATIO.GP.psi] : r ? [-0.5, -19.9, 0] : null,
    gp: n,
    reboque: i,
    ...(r && !n && !r.cj
      ? { carreta: PATIO.vs[t].g, engate: PATIO.QR[r.mod] }
      : r
        ? {}
        : {
            dano(f, m) {
              giroR();
              let h = TU.dano(f, m);
              return (
                h == 1 && diz(DIESEL(C.t) ? 'Est\xE1 batendo duro.' : 'Est\xE1 batendo pino.', 4),
                h == 2 && (ef('espana'), diz('Queimou a junta do cabe\xE7ote! Volte e conserte em Motor.', 6)),
                h
              );
            },
          }),
    sair: l,
  });
  {
    nevoa = [cena.fog.near, cena.fog.far];
    ((cena.fog.near = 220), (cena.fog.far = 880), (cam.far = 1400));
    if (!vg && !r && !n) diz('Toque no GPS para escolher aonde ir.', 7);
  }
  if (vg && VIDA.sem() && S.vida.box) S.vida.box = 0;
  else if (vg && (VIDA.sem() || S.vida.bs || S.vida.pv)) {
    // comeca no galpao da transportadora, de frente para a rua; quem parou no caminho volta de la
    let be = k_Oc.MR.beira,
      ba = k_Oc.MR.base(vg.cav ? 7.5 : 12),
      ps = VIDA.sem() ? S.vida.posR : S.vida.pv,
      p = ps || (ba && !SALA.vez ? [ba.x, ba.z, ba.psi] : ba ? be(ba.px, ba.pz, 0) : be(17.4, 40, 0));
    S.vida.bs = 0;
    delete S.vida.pv;
    ps || !SALA.vez || (p = be(p[0] - Math.cos(p[2]) * 22 * SALA.vez, p[1] + Math.sin(p[2]) * 22 * SALA.vez, p[2]));
    (k_Oc.poe(...p), diz(S.embP ? 'Embreagem, \u25B2 1\xAA, acelere e solte devagar.' : S.mm ? 'C\xE2mbio manual: \u25B2 engata, depois acelere. No teclado, Shift sobe e Z desce.' : 'Segure Acelerar e arraste no volante. P \xE9 o freio de parada.', 6));
  }
}
function ondeAndar() {
  let i = impede(C);
  if (i) {
    diz(i, 5);
    return;
  }
  ((mode = 'lista'), topo(C.dono == 'cliente' ? 'Teste do conserto' : 'Pista', C.nome, telaBox));
  let rc = S.rec[C.mod] || {},
    f = t => (t ? `${(t / 60) | 0}:${(t % 60).toFixed(1).padStart(4, '0').replace('.', ',')}` : '');
  (folha(
    `<button class="it" id="o6" style="padding:14px"><div><b>Ruas de Conc\xF3rdia</b><small>Sai pelo port\xE3o da oficina. O centro, a BR-153, as linhas de ch\xE3o e as cidades em volta.</small></div></button>${C.dono == 'meu' ? '<button class="it" id="o5" style="padding:14px"><div><b>Revis\xE3o antes de sair</b><small>Pneu, freio, \xF3leo, luzes, \xE1gua e estepe.</small></div></button>' : ''}<button class="it" id="o1" style="padding:14px"><div><b>Reta de 400 m</b><small>Arrancada, freada e troca de marcha.</small></div></button>${real(C) ? `<button class="it" id="o2" style="padding:14px"><div><b>Circuito</b><small>${(circ ? circ.LT / 1e3 : 1.2).toFixed(1).replace('.', ',')} km com curvas. Pneu frio escorrega, quente gruda.</small></div><span>${f(rc.volta)}</span></button>` : ''}<button id="o3" class="l" style="width:100%">Embreagem: ${S.embP ? 'no p\xE9' : 'autom\xE1tica'}</button>${real(C) || S.real ? `<button id="o4" class="l" style="width:100%;margin-top:8px">Ajuda no circuito: ${['nenhuma', 'pouca', 'muita'][S.ajd ?? 2]}</button>` : ''}`,
  ),
    ev({
      o5: () => ESTR.revisao(ondeAndar),
      o6: () => mapaNovo(ondeAndar),
      o4() {
        ((S.ajd = ((S.ajd ?? 2) + 2) % 3), guarda(), ondeAndar());
      },
      o1: () => pistaTela(),
      o2: circTela,
      o3() {
        ((S.embP = S.embP ? 0 : 1), guarda(), ondeAndar());
      },
    }));
}
function circTela() {
  (folha(''),
    som && som.sala(0),
    $('pd').classList.remove('hide'),
    circ || ((circ = criaCircuito({ THREE: THREE, amb: k_UA, tex: tex })), k_NA && (circ.cena.background = k_NA)),
    tela(),
    (mode = 'circ'),
    $('ui').classList.add('pst', 'cir'),
    topo('Circuito', C.nome, () => {
      (som && som.sala(1),
        $('ui').classList.remove('pst', 'cir'),
        k_Zo.sai(),
        (k_Zo.on = 0),
        circ.sai(),
        cena.add(car),
        car.position.set(0, 0, 0),
        car.userData.emp && apruma(car),
        car.rotation.set(0, 0, 0),
        desligaMotor(),
        (eng = null),
        liga(C),
        veste(car, mat, C),
        telaBox());
    }),
    (eng.est = est(C)),
    cena.remove(car));
  let cg = carga(C),
    mc = pistaMec(C, V);
  circ.entra({
    ajuda: S.ajd ?? 2,
    mc: mc,
    rx: pistaR(C),
    auto: !S.embP,
    k: cg.k,
    grip: cg.grip * mc.grip,
    uso: usoR,
    gasta: gastaR,
    dano(p, dt) {
      giroR();
      let a = TU.dano(p, dt);
      return (
        a == 1 && diz(DIESEL(C.t) ? 'Est\xE1 batendo duro.' : 'Est\xE1 batendo pino.', 4),
        a == 2 && (ef('espana'), diz('Queimou a junta do cabe\xE7ote! Volte e conserte em Motor.', 6)),
        a
      );
    },
    car: car,
    eng: eng,
    c: C,
    dados: eng.D,
    pd: $('pd'),
    pn: $('pn'),
    diz: diz,
    ef: ef,
    fim({ volta: volta2 }) {
      if (C.dono == 'cliente') return 0;
      let o = S.rec[C.mod] || (S.rec[C.mod] = {});
      return !o.volta || volta2 < o.volta - 0.05 ? ((o.volta = volta2), guarda(), 1) : 0;
    },
  });
}
function pistaTela(riv) {
  if (riv && C.dono != 'meu') return;
  {
    let i = impede(C);
    if (i) {
      diz(i, 5);
      return;
    }
  }
  if (
    (folha(''),
    som && som.sala(0),
    pista || ((pista = criaPista({ THREE: THREE, rd: rd, amb: k_UA, tex: tex })), k_NA && (pista.cena.background = k_NA)),
    tela(),
    (mode = 'pista'),
    $('ui').classList.add('pst'),
    $('bk').classList.remove('hide'),
    topo(riv ? 'Arrancada' : C.dono == 'cliente' ? 'Teste do conserto' : 'Pista de teste', riv ? `Contra ${riv.nome}` : C.nome, () => {
      (som && som.sala(1),
        $('ui').classList.remove('pst'),
        k_Zo.sai(),
        (k_Zo.on = 0),
        pista.sai(),
        cena.add(car),
        car.position.set(0, 0, 0),
        car.userData.emp && apruma(car),
        car.rotation.set(0, 0, 0),
        desligaMotor(),
        $('pd').classList.add('hide'),
        (eng = null),
        liga(C),
        veste(car, mat, C),
        riv ? TU.eventos() : telaBox());
    }),
    (eng.est = est(C)),
    cena.remove(car),
    riv)
  ) {
    riv.car = buildCar(riv.mod, {});
    let cs = CAR_INFO[riv.mod].cores.filter(k2 => k2.c != cor(C)),
      k = pick(cs);
    riv.car.userData.body.material.map || (riv.car.userData.body.material.color.set(k.c), riv.car.userData.setCor(k.c));
  }
  let cg = carga(C),
    mc = pistaMec(C, V);
  pista.entra({
    riv: riv,
    mc: mc,
    ...(real(C) ? { rx: pistaR(C), auto: !S.embP, uso: usoR, gasta: gastaR } : {}),
    k: cg.k,
    grip: cg.grip * mc.grip,
    dano(p, dt) {
      giroR();
      let a = TU.dano(p, dt);
      return (
        a == 1 && diz((DIESEL(C.t) ? 'Est\xE1 batendo duro' : 'Est\xE1 batendo pino') + '. Volte ao dinam\xF4metro antes que quebre.', 4),
        a == 2 && (ef('espana'), diz('Queimou a junta do cabe\xE7ote! Volte e conserte em Motor.', 6)),
        a
      );
    },
    car: car,
    eng: eng,
    c: C,
    info: CAR_INFO[C.mod],
    dados: eng.D,
    pd: $('pd'),
    pn: $('pn'),
    diz: diz,
    ef: ef,
    rec: S.rec,
    fim(r) {
      if (C.dono == 'cliente') return 0;
      let k = C.mod,
        o = S.rec[k] || {},
        n = 0;
      return (
        r.t100 && (!o.t100 || r.t100 < o.t100 - 0.05) && ((o.t100 = r.t100), (n = 1)),
        r.t400 && (!o.t400 || r.t400 < o.t400 - 0.05) && ((o.t400 = r.t400), (n = 1)),
        (o.max = Math.max(o.max || 0, r.max)),
        (S.rec[k] = o),
        guarda(),
        n
      );
    },
  });
}
const ray = new THREE.Raycaster();
const pts = /* @__PURE__ */ new Map();
let tq0 = 0;
let multi = 0;
let mov = 0;
let pin = 0;
let usa = 0;
let hit = null;
const nd = e => new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
function acerta(e) {
  if ((cam.updateMatrixWorld(), ray.setFromCamera(nd(e), cam), mode == 'lata'))
    return ray.intersectObject(car.userData.body, !1)[0] || null;
  if (mode == 'motor' && mot) {
    const h = ray.intersectObjects(
      [...mot.userData.parts.values()].filter(p => p.group.visible).map(p => p.group),
      !0,
    );
    for (const q of h) {
      let o = q.object;
      for (; o && !o.userData.pid;) o = o.parent;
      if (o) return { id: o.userData.pid };
    }
  }
  return null;
}
cv.addEventListener('pointerdown', e => {
  if ((som && som.iniciar(), cv.setPointerCapture(e.pointerId), mode == 'casa')) {
    PES.baixa(e);
    return;
  }
  if (/^(pista|circ|rua)$/.test(mode)) {
    ((k_Ga.on = e.pointerId + 1), (k_Ga.x = e.clientX), (k_Ga.z = e.clientY));
    return;
  }
  k_Io &&
    (pts.set(e.pointerId, { x: e.clientX, y: e.clientY }),
    (mov = 0),
    (tq0 = e.timeStamp),
    pts.size > 1 && (multi = 1),
    pts.size == 1 && mode == 'lata' ? ((hit = acerta(e)), (usa = hit ? 1 : 0), (ult = e)) : ((usa = 0), (hit = null)),
    (pin = 0));
});
let ult = null;
cv.addEventListener('pointermove', e => {
  if (mode == 'casa') {
    PES.move(e);
    return;
  }
  if (k_Ga.on) {
    k_Ga.on == e.pointerId + 1 &&
      ((k_Ga.y += (e.clientX - k_Ga.x) * 0.005),
      k_Zo.on ? (k_Ga.y = cl(k_Ga.y, -2.2, 2.4)) : Math.abs(k_Ga.y) > 2.1 && (k_Ga.y -= Math.sign(k_Ga.y) * 4.18879),
      (k_Ga.p = cl(k_Ga.p - (e.clientY - k_Ga.z) * 0.004, -0.9, 0.6)),
      (k_Ga.x = e.clientX),
      (k_Ga.z = e.clientY));
    return;
  }
  let p = pts.get(e.pointerId);
  if (!p) return;
  let dx = e.clientX - p.x,
    dy = e.clientY - p.y;
  if (((p.x = e.clientX), (p.y = e.clientY), (mov += Math.abs(dx) + Math.abs(dy)), pts.size >= 2)) {
    let [a, b] = [...pts.values()],
      d = Math.hypot(a.x - b.x, a.y - b.y);
    (pin && (O.D = cl((O.D * pin) / d, O.min, O.max)), (pin = d), (O.Y += dx * 0.004), (O.P = cl(O.P + dy * 0.003, -0.05, 1.35)));
    return;
  }
  if (usa) {
    ult = e;
    return;
  }
  mode == 'pista' || mode == 'circ' || ((O.Y += dx * 0.0075), (O.P = cl(O.P + dy * 0.006, mode == 'motor' ? -0.5 : -0.02, 1.4)));
});
const solta = e => {
  if (
    (k_Ga.on == e.pointerId + 1 && ((k_Ga.on = 0), (k_Ga.t = performance.now() + 1800)),
    mode == 'casa' && PES.sobe(e),
    !pts.has(e.pointerId))
  )
    return;
  (pts.delete(e.pointerId), (pin = 0));
  let dur = e.timeStamp - tq0,
    limpo = !multi && dur < 500 && e.type == 'pointerup' && e.clientX > 12 && e.clientX < innerWidth - 12;
  if ((pts.size || (multi = 0), mode == 'motor' && limpo && mov < 9 && aba == 'pecas' && (!seg || (modo == 'tirar' && !seg.on)))) {
    if (!mot.userData.ids) {
      mot.userData.ids = 1;
      for (let [id, p] of mot.userData.parts) p.group.userData.pid = id;
    }
    let h = acerta(e);
    h &&
      (modo == 'montar'
        ? C.off[h.id] || diz('Modo Montar: escolha a pe\xE7a na lista de baixo.', 2)
        : (ef('encaixa'), (seg = null), (trava = Math.max(trava, performance.now() + 350)), modo == 'tirar' ? tira(h.id) : peca(h.id)));
  }
  if (usa) {
    ((usa = 0), (hit = null));
    let nq = L.completa(C._l, C._map, fer, toc, C.corNova && C.corNova != C.cor);
    (toc.clear(),
      nq && (L.sangra(C._l, C._map), mat.userData.envia(C._l), ef('encaixa'), diz(nq > 1 ? 'Pain\xE9is prontos.' : 'Painel pronto.', 1.3)));
    let nv = C.corNova && C.corNova != C.cor;
    if (L.etapa(C._l, C._map, fer, nv)) {
      (L.sangra(C._l, C._map), mat.userData.envia(C._l), ef('encaixa'));
      let f0 = L.FERR[fer].n,
        q = L.pendente(C._l, C._map, nv);
      (q && q.t != fer ? ((fer = q.t), (semU = 0), lataUI()) : numeros(),
        diz(q ? `${f0}: etapa pronta. Agora: ${L.FERR[q.t].n.toLowerCase()}.` : 'Lataria pronta!', 2.6));
    } else numeros();
    guarda();
  }
};
cv.addEventListener('pointerup', solta);
cv.addEventListener('pointercancel', solta);
cv.addEventListener(
  'wheel',
  e => {
    O.D = cl(O.D * (1 + e.deltaY * 1e-3), O.min, O.max);
  },
  { passive: !0 },
);
document.addEventListener(
  'touchmove',
  e => {
    e.target.closest('#sh,#gpsL,#gpsC,.rola') || e.preventDefault();
  },
  { passive: !1 },
);
document.addEventListener('gesturestart', e => e.preventDefault());
for (const t of ['touchend', 'click']) addEventListener(t, () => som && som.iniciar(!0), { passive: !0, capture: !0 });
const toc = /* @__PURE__ */ new Set();
let efT = 0;
let parts = [];
const pmat = {};
function po(p, n, cor2, q) {
  for (let i = 0; i < q && !(parts.length > 90); i++) {
    const m = pmat[cor2] || (pmat[cor2] = new THREE.MeshBasicMaterial({ color: cor2, transparent: !0, opacity: 0.8 })),
      s = new THREE.Mesh(gq, m);
    (s.position.copy(p).addScaledVector(n, 0.03),
      (s.v = n
        .clone()
        .multiplyScalar(0.4 + R() * 1.1)
        .add(new THREE.Vector3((R() - 0.5) * 1.3, R() * 1.2, (R() - 0.5) * 1.3))),
      (s.t = 0),
      s.scale.setScalar(0.4 + R()),
      cena.add(s),
      parts.push(s));
  }
}
const gq = new THREE.IcosahedronGeometry(9e-3, 0);
function trabalha(dt) {
  if (!usa || !ult) return;
  const h = acerta(ult);
  if (!h) return;
  const dc = car.userData.desce || 0,
    pv = h.point.clone();
  h.point.y += dc;
  const n = h.face.normal.clone();
  (n.dot(ray.ray.direction) > 0 && n.negate(), (util = L.aplica(C._l, C._map, fer, h.point, n, dt, lados)));
  {
    const m = C._map,
      R2 = 0.05;
    for (let i = 0; i < L.NC; i += 3) {
      if (!m.cob[i]) continue;
      const dx = m.pos[i * 3] - h.point.x,
        dy = m.pos[i * 3 + 1] - h.point.y,
        z = m.pos[i * 3 + 2];
      (dx * dx + dy * dy + (z - h.point.z) ** 2 < R2 || (lados && dx * dx + dy * dy + (z + h.point.z) ** 2 < R2)) && toc.add(m.pan[i]);
    }
  }
  if ((L.sangra(C._l, C._map), mat.userData.envia(C._l), (efT -= dt), efT < 0)) {
    efT = { agua: 0.16, disco: 0.145, massa: 0.36, lixa: 0.19, fundo: 0.155, tinta: 0.155, polir: 0.145 }[fer];
    const fz = cl(util * 1.6, 0, 1);
    if ((ef(util < 0.01 && (fer == 'massa' || fer == 'lixa') ? 'f_nada' : 'f_' + fer, { forca: fz }), Math.abs(util) < 0.012)) {
      if (++semU >= 6) {
        semU = -14;
        const q = L.porque(C._l, C._map, fer, h.point);
        q && diz(q, 2.6);
      }
    } else util > 0.05 && (semU = 0);
    util > 0.05 &&
      po(
        pv,
        n,
        fer == 'disco' ? '#ffb04a' : fer == 'agua' ? '#bfe3ee' : fer == 'tinta' ? corS : fer == 'lixa' ? '#d8cbb8' : '#cfcfca',
        fer == 'disco' ? 7 : 3,
      );
  }
  util < 0 && (dica -= dt) < 0 && ((dica = 3), diz('A tinta escorreu. Lixe fino e passe de novo sem parar a m\xE3o.'));
}
let ant = 0;
let ft = 0;
let fn = 0;
let t0 = 0;
const fum = [];
const fgeo = new THREE.SphereGeometry(0.06, 8, 6);
function fumaca(dt, l) {
  if (!car || !eng) return;
  let tot = l.fumaca.preta + l.fumaca.azul + l.fumaca.branca;
  if (eng.rpm > 200 && R() < dt * (3 + tot * 22) && fum.length < 34 && mode != 'pista' && mode != 'circ' && mode != 'rua') {
    let q = tot < 0.12 ? 0.1 : 0.4,
      m = new THREE.Mesh(
        fgeo,
        new THREE.MeshBasicMaterial({
          color:
            l.fumaca.preta > Math.max(l.fumaca.azul, l.fumaca.branca) ? '#1b1a19' : l.fumaca.azul > l.fumaca.branca ? '#8fa3c4' : '#dfe3e2',
          transparent: !0,
          opacity: q,
          depthWrite: !1,
        }),
      );
    (m.position.copy(car.userData.tail), (m.q = q), (m.t = 0), cena.add(m), fum.push(m));
  }
  for (let i = fum.length; i--;) {
    let m = fum[i];
    ((m.t += dt),
      (m.position.x -= dt * 0.9 * Math.exp(-m.t)),
      (m.position.y += dt * 0.35),
      m.scale.setScalar(1 + m.t * 4.5),
      (m.material.opacity = m.q * (1 - m.t / 1.5)),
      m.t > 1.5 && (cena.remove(m), m.material.dispose(), fum.splice(i, 1)));
  }
}
function quadro(n) {
  requestAnimationFrame(quadro);
  let dt = cl((n - ant) / 1e3, 0, 0.1);
  ((ant = n),
    (t0 += dt),
    document.hidden || nitidez(dt));
  {
    let a = mode == 'pista' || mode == 'circ' || k_MA().position.x < -9.1 || k_MA().position.x > 9.25;
    k_YL.passo(
      dt,
      som && som.ctx,
      a && mode != 'capa',
      mode == 'rua' ? Math.abs(k_Oc.v) / 3.6 : mode == 'pista' ? pista.v / 3.6 : mode == 'circ' ? circ.v / 3.6 : 0,
      document.hidden,
    );
  }
  (k_Oc.corta(k_MA()),
    RAD.quadro(
      dt,
      k_MA(),
      mode,
      /^(rua|circ|pista)$/.test(mode) && (ruaTela.c || C).mod != 'valmet'
        ? { car: mode == 'rua' ? ruaTela.car : car, cam: mode == 'rua' ? cam : mode == 'circ' ? circ.cam : pista.cam, dentro: !!k_Zo.on }
        : null,
    ),
    msgT > 0 && (msgT -= dt) <= 0 && (($('msg').style.opacity = 0), $('msg').classList.remove('ve'), $('ui').classList.remove('av')),
    seg && seg.passo(dt));
  let l = null;
  if (eng) {
    if (partT > 0 && (partT -= dt) <= 0)
      if (eng.rpm < 330 || !eng.ligado) {
        eng.partida(!1);
        let b2 = $('pt');
        if (!eng.ligado || eng.rpm < 330) {
          let l0 = eng.motivo;
          (eng.desliga(),
            b2 && (b2.textContent = 'Dar partida'),
            diz(
              l0 == 'bateria'
                ? 'A bateria est\xE1 fraca.'
                : DIESEL(C.t)
                  ? est(C).bobina < 0.05
                    ? 'Girou e n\xE3o pegou: o solenoide da bomba n\xE3o abriu. Veja fus\xEDvel e fio em El\xE9trica.'
                    : (C.ar || 0) > 0.6
                      ? 'Girou e n\xE3o pegou: tem ar no diesel. Sangre em Fluidos, Diesel.'
                      : l0 == 'ponto'
                        ? 'N\xE3o pegou: o ponto da bomba est\xE1 muito fora. Acerte em Regulagem.'
                        : l0 == 'compressao' || est(C).cil.filter(k => k.comp < 0.45).length > 1
                          ? 'Girou leve e n\xE3o pegou: compress\xE3o baixa. Me\xE7a em Diagn\xF3stico.'
                          : 'Girou e n\xE3o pegou: o diesel n\xE3o est\xE1 chegando. Me\xE7a a press\xE3o do diesel.'
                  : l0 == 'afogado'
                    ? 'Afogou: cheiro de gasolina. Espere uns segundos e tente de novo.'
                    : l0 == 'ponto'
                      ? 'N\xE3o pegou: o ponto est\xE1 muito fora. Acerte em Regulagem, Ponto.'
                      : l0 == 'mistura'
                        ? 'N\xE3o pegou: a mistura est\xE1 muito fora. Acerte em Regulagem, Mistura.'
                        : l0 == 'compressao' || est(C).cil.filter(k => k.comp < 0.45).length > 1
                          ? 'Girou leve e n\xE3o pegou: compress\xE3o baixa. Me\xE7a em Diagn\xF3stico.'
                          : 'Girou e n\xE3o pegou.',
              5,
            ));
        }
      } else eng.partida(!1);
    if (
      (!eng.est.falhaFio && eng.prox != null && ((eng.prox = null), (eng.corte = 0), (eng.est = est(C))),
      eng.est.falhaFio &&
        ((eng.corte = (eng.corte || 0) - dt),
        (eng.corte < -eng.prox || eng.prox == null) && ((eng.prox = (mode == 'pista' ? 3 : 9) + R() * 8), (eng.corte = 0.25 + R() * 0.7)),
        eng.est.bobina > 0 && (eng.bob0 = eng.est.bobina),
        (eng.est.bobina = eng.corte > 0 ? 0 : eng.bob0 || 1)),
      eng.est.foraDent && Math.abs(eng.est.foraDent) > 2 && eng.rpm > 40 && ATROPELA(C.t) && real(C) && !rl(C).dent.emp)
    ) {
      ((rl(C).dent.emp = 1), (C.p.cabecote = 0.08), (eng.est = est(C)), (partT = 0), eng.partida(!1), eng.desliga());
      {
        let b2 = $('pt');
        b2 && (b2.textContent = 'Dar partida');
      }
      (ef('espana'), diz('Os pist\xF5es bateram nas v\xE1lvulas. Vai ter que tirar o cabe\xE7ote.', 6), guarda());
    }
    (mode != 'pista' && mode != 'circ' && mode != 'rua' && eng.passo(dt), MEC.uso(dt, eng), (l = eng.leitura()));
    let b = $('pt');
    (b &&
      !eng.ligado &&
      partT <= 0 &&
      b.textContent == 'Desligar' &&
      ((b.textContent = 'Dar partida'), diz('O motor morreu. D\xEA a partida de novo.')),
      som && som.atualizar(eng));
  }
  {
    let a = mode == 'casa' ? 1 : 0;
    a !== PES.lig && ((PES.lig = a), PES.liga(a));
  }
  {
    let a = k_Io && /^(motor|lata|chassi|cambio|tuning|dino|eletrica|patio)$/.test(mode) ? 1 : 0;
    (a !== k_N6 && ((k_N6 = a), PES.lados(a)), a || (k_P1 = 0), k_P1 && (O.Y += k_P1 * dt * 1.15));
  }
  if (mode == 'pista') {
    (pista.passo(dt), cameraDentro(pista.cam, pista.v / 3.6, Math.sin(t0 * 1.7) * 0.02), rd.render(pista.cena, pista.cam));
    return;
  }
  if (mode == 'circ') {
    (circ.passo(dt), cameraDentro(circ.cam, circ.v / 3.6, circ.st), rd.render(circ.cena, circ.cam));
    return;
  }
  if (mode == 'rua') {
    let a = innerWidth,
      i = innerHeight,
      r = a < i;
    if (
      ((cam.fov = r ? 66 : 50),
      cam.setViewOffset(a, i, 0, r ? $('pd').offsetHeight * 0.3 : i * 0.05, a, i),
      k_Oc.passo(dt, cam),
      S && S.vida && !k_Oc.pausa && VIDA.frota.passo(dt),
      S && S.vida && (tGu -= dt) < 0 && ((tGu = 12), guarda()),
      mode != 'rua' || SALA.passo(dt, cam))
    )
      return;
    let o = ruaTela.car;
    (o === car &&
      (somb.position.set(o.position.x, o.position.y + 0.008, o.position.z),
      (somb.rotation.z = o.rotation.y),
      (somb.visible = Math.abs(o.position.x) < 9 && Math.abs(o.position.z) < 9)),
      // pausado e por fora a camera fica parada: olhar para o lado somava a cada quadro e ela girava sem fim
      (k_Oc.pausa && !k_Oc.cano && !(porDentro && o && o.userData.vol)) || cameraDentro(cam, k_Oc.v / 3.6, k_Oc.st, o, ruaTela.c),
      PES.vivos(dt),
      PATIO.quadro(dt, cam, mode),
      NOITE.passo(dt, cam),
      cam.updateProjectionMatrix(),
      rd.render(cena, cam));
    return;
  }
  if (
    (mode == 'casa' ? PES.passo(dt) : mode != 'capa' && PES.vivos(dt),
    S && PATIO.quadro(dt, k_MA(), mode, cam),
    mode == 'motor' && passoCapo(dt),
    mode == 'capa' && car && (O.Y += dt * 0.16),
    mode == 'lata' && trabalha(dt),
    mot)
  ) {
    let u = mot.userData,
      am = eng ? (eng.rpm * 2 * PI) / 60 : 0,
      vis = Math.min(am, 26);
    if (u.spin) for (let s of u.spin) s.obj && (s.obj.rotation.z -= vis * dt * (s.k || 1));
    let gd = (C.aj.ponto - (reg(C).ponto || 0)) * 0.02;
    u.girarDist ? u.girarDist(gd) : u.distBody && (u.distBody.rotation.y = gd);
    let tr = eng && eng.rpm > 100 ? 9e-4 + l.tremor * 0.007 : 0;
    mot.position.set((R() - 0.5) * tr, (R() - 0.5) * tr, (R() - 0.5) * tr * 0.4);
    for (let [id, p] of u.parts) {
      let d = p.dest ?? (C.off[id] ? 1 : 0);
      (d == 1 && C.off[id] && sel === id && (d = Math.min(1, 0.14 / (p.out.length() || 1))),
        (p.k += (d - p.k) * Math.min(1, dt * 6)),
        Math.abs(p.k) > 0.002 && p.out ? p.group.position.copy(p.o).addScaledVector(p.out, p.k) : p.group.position.copy(p.o),
        C.off[id] && (d == 1 || sel === id) && (p.group.visible = p.k < 0.96 || sel === id));
    }
  } else if (car && eng && l && mode != 'chassi' && mode != 'cambio') {
    let tr = eng.rpm > 100 ? 6e-4 + l.tremor * 0.006 : 0;
    car.position.y = (R() - 0.5) * tr + (car.userData.emp ? car.userData.emp.h : 0);
  }
  l && fumaca(dt, l);
  for (let i = parts.length; i--;) {
    let p = parts[i];
    ((p.t += dt), (p.v.y -= dt * 5), p.position.addScaledVector(p.v, dt), p.t > 0.5 && (cena.remove(p), parts.splice(i, 1)));
  }
  if (pisca && $('lz')) {
    let p = pisca;
    p.t += dt;
    let e = p.l[p.i];
    e &&
      (($('lz').style.background = e[0] == 1 ? '#ffb31a' : '#2a2113'),
      ($('lz').style.boxShadow = e[0] == 1 ? '0 0 26px #ffb31a' : ''),
      p.t >= e[1] && ((p.t = 0), p.i++));
  }
  (mode == 'dino' && TU.quadro(dt),
    mode == 'chassi' && MEC.quadro(dt),
    mode == 'cambio' && RE.quadro(dt),
    desenha(dt),
    camera(dt),
    aquece(),
    mode == 'casa' && (PES.escolhe(), PES.marcas(innerWidth, innerHeight)),
    pinta(dt));
}
/* So desenha o pedaco da tela que o painel nao cobre. Com tudo parado (menu aberto, motor desligado,
   camera quieta e sem toque ha pouco) desenha um quadro sim, um nao: imagem igual, celular mais frio. */
let tocou = 0,
  pula = 0,
  mvA = new THREE.Matrix4();
for (const e of ['pointerdown', 'pointermove', 'pointerup']) addEventListener(e, () => (tocou = performance.now()), { capture: !0, passive: !0 });
function pinta(dt) {
  const s = $('sh'),
    w = innerWidth,
    h = innerHeight,
    A = cam.matrixWorld.elements,
    B = mvA.elements;
  let quieta = 1;
  for (let i = 0; i < 16; i++) Math.abs(A[i] - B[i]) > 2e-4 && (quieta = 0);
  mvA.copy(cam.matrixWorld);
  const parado = quieta && $('sh').offsetHeight > 60 && !s.classList.contains('hide') && /^(casa|motor|chassi|cambio|eletrica|tuning|patio)$/.test(mode) && !(eng && eng.rpm > 5) && !(seg && seg.on) && !parts.length && performance.now() - tocou > 2000;
  pulaA += dt;
  if (parado && (pula = !pula)) return;
  if (!s.classList.contains('hide') && mode != 'capa' && s.offsetHeight > 60) {
    const r = s.getBoundingClientRect();
    // painel embaixo (em pe) ou na direita (deitado); 6 px de folga para a borda
    if (r.width > w * 0.9 && r.bottom > h - 2 && r.top > 40) (rd.setScissor(0, Math.max(0, h - r.top - 6), w, r.top + 6), rd.setScissorTest(!0));
    else if (r.height > h * 0.9 && r.right > w - 2 && r.left > 40) (rd.setScissor(0, 0, r.left + 6, h), rd.setScissorTest(!0));
  }
  // na capa quem aparece e a foto: so aquece as texturas e para de desenhar
  ((mode == 'capa' && t0 > 4) || rd.render(cena, cam), rd.setScissorTest(!1), rd.setScissor(0, 0, w, h));
  (passoMaos(Math.min(0.1, pulaA)), (pulaA = 0));
}
let pulaA = 0;
// terreno da rua por ultimo: o que esta na frente ja tampou, e a placa nao pinta duas vezes.
// na oficina nao: la a parede e que esconde o galpao
function poeOrdem() {
  const poe = m => {
    if (!m.isMesh || m.renderOrder || m.isInstancedMesh || Array.isArray(m.material)) return;
    const q = m.material,
      g = m.geometry;
    if (q.transparent || q.polygonOffset || !q.depthTest || !q.depthWrite || q.side == THREE.BackSide) return;
    g.boundingSphere || g.computeBoundingSphere();
    g.boundingSphere && g.boundingSphere.radius * m.matrixWorld.getMaxScaleOnAxis() > 6.5 && !m.castShadow && (m.renderOrder = 4);
  };
  k_Oc.W.traverse(poe);
}
let k_N6 = 0;
let k_P1 = 0;
let botaoVista = () => {
  let t = $('cvw');
  t.setAttribute('aria-label', porDentro ? 'Ver por fora' : 'Ver de dentro');
  // mostra para onde vai: o caminhao por fora ou o volante
  t.innerHTML = porDentro
    ? '<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2.500 16.500V7h11v9.500M13.500 10h4l4 3.500v3h-1.500M4 16.500H2.500M9.500 16.500h5.500"/><circle cx="6.700" cy="17" r="2.300"/><circle cx="17.500" cy="17" r="2.300"/></svg>'
    : '<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.300"/><path d="M3.300 10.500 9.800 11.400M20.700 10.500l-6.500.9M12 14.300V21"/></svg>';
};
function cameraDentro(t, e, n, a = car, i = C) {
  let r = porDentro && !k_Oc.cano && a && a.userData.vol;
  k_Oc.cano && (k_Ga.y = k_Ga.p = 0);
  if (!k_Ga.on && performance.now() > k_Ga.t) {
    let l = Math.min(1, 0.016666666666666666 * (Math.abs(e) > 2 ? 2.4 : 0));
    ((k_Ga.y -= k_Ga.y * l), (k_Ga.p -= k_Ga.p * l));
  }
  if (!r) {
    (k_Zo.on && ((k_Zo.on = 0), k_Zo.sai(), tela()), olhaLados(t, a));
    return;
  }
  (k_Zo.on !== a && (k_Zo.on && k_Zo.sai(), k_Zo.entra(a, cor(i)), (k_Zo.on = a)),
    k_Zo.passo(1 / 60, {
      rpm: eng.rpm,
      kmh: Math.abs(e) * 3.6,
      ar: 8.2,
      agua: 88,
      comb: mode == 'rua' ? k_Oc.comb : (i.comb ?? 0.6),
      oleo: eng.rpm > 300 ? 2.2 + Math.min(3, eng.rpm / 700) : 0,
    }));
  let o = innerWidth,
    s = innerHeight,
    c = o < s;
  ((t.fov = c ? 88 : 64),
    t.setViewOffset(o, s, 0, c ? $('pd').offsetHeight * 0.42 : s * 0.06, o, s),
    k_Zo.gira((n || 0) * 1.75),
    k_Zo.camera(t, t0, e, (n || 0) * 0.05, k_Ga.y, k_Ga.p + (c ? 0.1 : 0)));
}
let k_Ga = { y: 0, p: 0, on: 0, x: 0, z: 0, t: 0 };
let k_Wf = new THREE.Vector3();
let k_zf = new THREE.Vector3();
let k_hT = new THREE.Quaternion();
let k_pT = new THREE.Quaternion();
function olhaLados(t, e) {
  let n = Math.abs(k_Ga.y) + Math.abs(k_Ga.p);
  if (n < 0.004 || !e) return;
  (k_Wf.copy(e.position), (k_Wf.y += e.userData.height * 0.45), k_zf.copy(t.position).sub(k_Wf));
  let a = Math.hypot(k_zf.x, k_zf.z),
    i = k_zf.length(),
    r = Math.atan2(k_zf.z, k_zf.x) + k_Ga.y * 1.5,
    o = cl(Math.atan2(k_zf.y, a) - k_Ga.p * 1.2, 0.04, 1.3);
  (k_hT.copy(t.quaternion),
    t.position.set(k_Wf.x + Math.cos(r) * Math.cos(o) * i, k_Wf.y + Math.sin(o) * i, k_Wf.z + Math.sin(r) * Math.cos(o) * i),
    t.lookAt(k_Wf),
    k_pT.copy(t.quaternion),
    t.quaternion.copy(k_hT).slerp(k_pT, Math.min(1, n / 0.3)));
}
$('cvw').onclick = () => {
  ((k_Ga.y = k_Ga.p = 0), (porDentro = !porDentro));
  try {
    localStorage.setItem('mrlife-cam', porDentro ? 'dentro' : 'fora');
  } catch {}
  (botaoVista(), ef('encaixa'));
};
botaoVista();
for (let [t, e] of [
  ['fpE', 1],
  ['fpD', -1],
]) {
  let n = $(t);
  ((n.onpointerdown = a => {
    (a.preventDefault(), (k_P1 = e), n.setPointerCapture(a.pointerId));
  }),
    (n.onpointerup = n.onpointercancel =
      () => {
        k_P1 = 0;
      }));
}
addEventListener('keydown', t => {
  if (!/INPUT|TEXTAREA/.test(t.target.tagName)) {
    // C troca a camera
    if (t.code == 'KeyC' && !t.repeat && !t.ctrlKey && !t.metaKey && !k_Oc.cano && !k_Oc.menu) {
      const b = $('cvw');
      b.offsetWidth && b.style.visibility != 'hidden' && b.click();
      return;
    }
    if (t.code == 'Escape' && $('gpsG') && $('gpsG').style.display != 'none') return void ($('gpsG').style.display = 'none');
    if (t.code == 'Escape' && volta && volta != menuInicial && mode != 'capa' && !$('bk').classList.contains('hide')) {
      $('bk').click();
      return;
    }
    (k_N6 && /^(KeyA|ArrowLeft)$/.test(t.code) && (k_P1 = 1), k_N6 && /^(KeyD|ArrowRight)$/.test(t.code) && (k_P1 = -1));
  }
});
addEventListener('keyup', t => {
  /^(KeyA|KeyD|ArrowLeft|ArrowRight)$/.test(t.code) && (k_P1 = 0);
});
function atualiza(c) {
  if (!c || c.mod != 'palio' || c.t == 'mpi') return;
  c.t = 'mpi';
  for (const k of ['p', 'off', 'tq', 'vi', 'orig']) {
    const o = c[k];
    o && 'medidor_ar' in o && ((o.sensor_map = o.medidor_ar), delete o.medidor_ar);
  }
  c.off && (c.off.filtro && (c.off.sensor_ar = 1), c.off.coletor && (c.off.sensor_map = 1));
  const p = c.ped;
  p &&
    (p.culpa && (p.culpa = p.culpa.map(i => (i == 'medidor_ar' ? 'sensor_map' : i))),
    p.k &&
      p.k.includes &&
      p.k.includes('maf') &&
      ((p.k = p.k.map(x => (x == 'maf' ? 'map' : x))), (p.dica = FALHAS.find(f => f.k == 'map').d)));
}
// jogo vindo dos outros dois: o P93 trucado do galpao tem codigo proprio aqui
function adapta(s) {
  if (!s || s.jr) return s;
  if (s.pat) {
    const vai = v => {
      if (v && typeof v == 'object')
        for (const k of Object.keys(v)) {
          if (v[k] === 'p93') v[k] = 'p93t';
          else vai(v[k]);
        }
    };
    vai(s);
    s.rec && s.rec.p93 != null && ((s.rec.p93t = s.rec.p93), delete s.rec.p93);
  } else s.visto = { ...s.visto, casa: 0, gar: 0 };
  return ((s.jr = 1), s);
}
function comeca(k, ex, ini) {
  adapta(ex);
  ex && traz(ex.emp);
  ((KEY = k),
    (S = ex),
    S ||
      ((S = novo(k == 'mrlife-livre')),
      k == 'mrlife-vida'
        ? ((S.real = 0), Object.assign(S.visto, { gar: 1, casa: 1, radio: 1, pat2: 1, pat3: 1, pat4: 1, tun: 1, br5: 1 }), VIDA.inicia(S, ini))
        : S.livre
        ? S.carros.push(k_K0('s113', { q: 0.97, rust: 0 }))
        : (S.carros.push(k_K0('fnm', { q: 0.5, rust: 0.7, cor: CAR_INFO.fnm.cores[0].c })), (S.carros[0].nome += ' do tio'))),
    (S = { ...novo(0), ...S }));
  {
    let n = k_l6();
    for (S.pat = { ...n, ...S.pat, ar: { ...(S.pat && S.pat.ar), patio: 1 } }; S.pat.vg.length < 10;) S.pat.vg.push(null);
    ((S.anun = (S.anun || []).filter(a => k_LA.includes(a.mod))), (S.fila = (S.fila || []).filter(a => k_LA.includes(a.mod))));
    {
      let a = k_l6();
      for (let i of ['mec', 'cand', 'pt', 'mu']) S.pat[i] == null && (S.pat[i] = a[i]);
      S.pat.ar.patio || ((S.pat.ar.patio = 1), (S.pat.ini2 = 1));
    }
    S.pat.ar.box2 && (delete S.pat.ar.box2, (S.m += 14e3), (S.visto.box2 = 1));
  }
  for (let c of [...S.carros, ...S.fila, ...S.anun]) atualiza(c);
  VIDA.migra(S);
  if (!S.visto.emb2) {
    S.visto.emb2 = 1;
    for (const c of S.carros)
      c.dono != 'cliente' && !c.ped && c.p && c.p.embreagem < 0.8 && !(c.off && c.off.embreagem) && (c.p.embreagem = 0.9);
  }
  if (!S.visto.br5 && ((S.visto.br5 = 1), !S.livre && S.n > 5)) {
    (S.fila.length >= 3 && (S.fila.pop(), S.fila.push(pedido(0, pick(['f147', 'corcel', 'delrey', 'belina', 'palio', 'marea', 'mareaw'])))),
      (S.anun.length = Math.min(S.anun.length, 1)));
    for (let m of pick([
      ['f147', 'marea'],
      ['corcel', 'palio'],
      ['delrey', 'f147'],
    ])) {
      let rust = 0.35 + R() * 0.6,
        c = k_K0(m, { q: 0.3 + R() * 0.4, rust: rust });
      ((c.frase = frase(rust)), (c.preco = 0), S.anun.push(c));
    }
  }
  (S.visto.tun || ((S.visto.tun = 1), S.fila.length >= 3 && (S.fila.pop(), S.fila.push(pedido('turbo', 'kadett')))),
    $('capa').classList.add('hide'),
    $('ui').classList.remove('hide'),
    som || ((som = new Som()), som.mudo && som.mudo(!1)),
    som.iniciar(),
    (C = null),
    tiraCarro(),
    (S.ativo = Math.min(S.ativo, Math.max(0, S.carros.length - 1))),
    S.real == null
      ? (S.carros[S.ativo] && !S.carros[S.ativo].fora && poe(S.carros[S.ativo]), RE.escolha(() => telaBox()), vistaCarro())
      : telaBox());
  S.vida && C && (VIDA.cap || S.vida.at) && ($('msg').textContent = '', VIDA.tela(ex ? '' : VIDA.boas()));
  if (CONV && SALA.tem && S.real != null && !(S.vida && S.vida.esc)) {
    const k = CONV;
    ((CONV = ''), SALA.tela(() => telaBox(), k));
  }
}
function PAUSA(v) {
    (v && calaMsg(), ($('pn').style.display = v ? 'none' : ''));
    // 2: so o menu por cima; o caminhao segue andando, sem ninguem no volante
    ((k_Oc.pausa = v == 2 ? 0 : v), (k_Oc.solto = v == 2), $('pd').classList.toggle('hide', !!v), v || topo(S.vida ? 'Vida na Estrada' : 'Na rua', C.nome, () => (ruaTela.vida ? VIDA.tela() : ruaTela.fim(null))));
    for (let i of ['cvw', 'gps', 'rdb', 'sal', 'bzf', 'fmt', 'fpk', 'fmo', 'rcb', 'rcp']) $(i) && ($(i).style.visibility = v ? 'hidden' : '');
  }
let VIDA = criaVida({
  fechaX: f => { fechaX = f; },
  folha, topo, ev, diz, din, nb, ef, guarda, casa: () => telaBox(),
  cria: k_K0,
  rua: () => k_Oc,
  nomeDe: m => NOME[m].replace(' Ba\xFA Sadia', ''),
  get S() { return S; },
  get C() { return C; },
  naRua: () => mode == 'rua',
  modo(m) { ((mode = m), k_k6 && (k_Io = 0)); },
  poe(c) { (tiraCarro(), (C = null), poe(c), vistaCarro()); },
  impede: c => impede(c) || '',
  visual: (volta, parte) => telaVisual({ foco: focoCarro, tn: c => TU.tn(c), get car() { return car; }, folha, topo, ev, diz, din, ef, guarda, grana: () => VIDA_grana(), get S() { return S; }, get C() { return C; }, poe(c) { c._l && (c.lata = L.empacota(c._l)); (tiraCarro(), (C = null), poe(c), foraL && fundoFora()); } }, volta, parte),
  empacota: c => L.empacota(c._l),
  calado: () => msgT > 0,
  ajustes: () => RE.escolha(() => telaBox(), telaBox, () => COPIA.salvar(telaBox)),
  comprou() {
    (foraCena(0), telaBox(), diz('A mec\xE2nica \xE9 sua! Fale com quem espera no banco ou conserte o seu caminh\xE3o.', 8));
  },
  mapaNovo: () => mapaNovo(() => VIDA.tela()),
  // desiste do comeco na revenda e volta para os outros, na capa
  inicio() {
    (desligaMotor(), tiraCarro(), (C = null), (S = null), (eng = null));
    try {
      localStorage.removeItem('mrlife-vida');
    } catch {}
    (folha(''), $('ui').classList.add('hide'), $('capa').classList.remove('hide'), (mode = 'capa'), capa(1));
  },
  // cambio: 0 automatico, 1 manual, 2 manual com a embreagem no pe
  cambio: () => (S.embP ? 2 : S.mm ? 1 : 0),
  trocaCambio() {
    const n = (S.embP ? 3 : S.mm ? 2 : 1) % 3;
    ((S.mm = n == 1 ? 1 : 0), (S.embP = n == 2 ? 1 : 0), guarda(), k_Oc.cambio(n > 0, n == 2));
  },
  // para o caminhao e entra num lugar da estrada
  sairPara(f) { (ruaTela.fim(null), f()); },
  // oficina da beira da estrada: sai do volante e depois volta para o mesmo ponto
  oficinaEstrada(o) {
    const p = k_Oc.pos,
      ps = [p.X, p.Z, p.psi].map(v => Math.round(v * 100) / 100);
    ruaTela.fim(null);
    VIDA.sem() ? ((S.vida.posR = ps), (S.vida.box = 0)) : (S.vida.pv = ps);
    (PES.liga(0), (PES.lig = 0), meuGrande(), foraCena(1), vistaCarro(), guarda());
    VIDA.oficina(o);
  },
  vista: (y = 0.72) => vistaCarro(y),
  menuInicial,
  barra, notaLata, notaMotor, calaMsg: () => calaMsg(),
  ronco() {
    if (!eng) return;
    (eng.partida(!0), setTimeout(() => eng && mode == 'lista' && eng.desliga(), 4200));
  },
  dirigir() {
    let i = impede(C);
    i ? diz(i, 5) : mapaNovo(() => VIDA.tela());
  },
  pausa: PAUSA,
  grana() { $('gr').innerHTML = `${din(S.m)}<small>\u2605 ${S.fama}</small>`; },
  get sala() { return SALA; },
  empresa: v => telaEmpresa({ folha, topo, ev, diz, guarda }, v),
  get estrada() { return ESTR; },
});
let ESTR = criaEstrada({
  // nomes do frete para a conversa da blitz: o certo e dois ou tres errados
  nomes(f) {
    const CG = VIDA.CG, n = i => (k_Oc.LU.ponto(i) || {}).n, mix = l => l.map(q => [Math.random(), q]).sort((a, b) => a[0] - b[0]).map(q => q[1]),
      ou = (certo, L) => mix([...new Set(L)].filter(q => q && q != certo)).slice(0, 3), ids = k_Oc.LU.ids;
    if (!CG[f.c] || !n(f.a) || !n(f.b)) return null;
    const a = n(f.a), b = n(f.b);
    return { c: CG[f.c].n, oc: ou(CG[f.c].n, Object.values(CG).map(g => g.n)), a, oa: ou(a, [b, ...ids.map(n)]), b, ob: ou(b, [a, ...ids.map(n)]) };
  },
  folha, topo, ev, diz, din, nb, ef, tex, guarda,
  rua: () => k_Oc,
  naRua: () => mode == 'rua',
  pausa: v => PAUSA(v),
  preco: m => (VIDA.T[m] || { p: 6e4 }).p,
  atual() { eng && C && (eng.est = est(C)); },
  grana() { $('gr').innerHTML = `${din(S.m)}<small>\u2605 ${S.fama}</small>`; },
  get S() { return S; },
  get C() { return C; },
  get eng() { return eng; },
});
const NOITE = criaNoite({
  cena, SOL: k_xT, mancha: somb.material.map, spot: sol, sol: k_xT.sun, ceu: k_xT.hemi, l3, dentro: () => !!k_Zo.on, tex, diz, ef,
  rua: () => k_Oc,
  carro: () => ruaTela.car,
  motor: () => MOTOR_DE[(ruaTela.c || {}).mod] || 'om352',
  outros: () => SALA.farois(),
  altura: () => rd.domElement.height,
});
const SALA = criaSala({
  cena,
  noite: NOITE,
  som: () => som,
  abafa: k => (som && som._par && som._par({ vol: som._mudo ? 0 : k }), RAD.abafa(k)),
  folha, topo, ev, diz, ef, tex,
  ver: +(((document.currentScript || {}).src || '').match(/v=(\d+)/) || [])[1] || 0,
  rua: () => k_Oc,
  get S() { return S; },
  get C() { return C; },
  tem: m => !!MOTOR_DE[m],
  motor: m => MOTOR_DE[m] || 'om352',
  carro: () => ruaTela.c,
  naRua: () => mode == 'rua',
  podePx: () => mode != 'capa' && $('capa').classList.contains('hide'),
  modo(m) { mode == 'rua' ? VIDA.pausar(2) : ((mode = m), k_k6 && (k_Io = 0)); },
  frete: o => [o.c, o.a, o.b].join().replace(/r:/g, ''),
  carga: f => VIDA.junto.le(f).c,
  freteNome: f => VIDA.junto.nome(f),
  freteNovo: (i, novo) => VIDA.junto.novo(i, novo),
  get fretes() { return VIDA.junto; },
  rodar() { mode == 'rua' ? VIDA.voltarRua() : S.vida ? VIDA.tela() : C ? VIDA_dirigir() : telaBox(); },
});
const VIDA_grana = () => ($('gr').innerHTML = `${din(S.m)}<small>\u2605 ${S.fama}</small>`);
const VIDA_dirigir = () => {
  let i = impede(C);
  i ? (telaBox(), diz(i, 5)) : mapaNovo(telaBox);
};
k_Oc.amigos = () => SALA.obst();
k_Oc.outros = () => [...SALA.pontos(), ...VIDA.frota.pontos()];
k_Oc.frota = () => VIDA.frota.naEstrada();
const COPIA = criaCopia({
  folha: folha,
  topo: topo,
  ev: ev,
  diz: diz,
  din: din,
  ef: ef,
  carros: CAR_INFO,
  pacote: k_AT,
  guarda: guarda,
  modo(m) {
    ((mode = m), k_k6 && (k_Io = 0));
  },
  get S() {
    return S;
  },
  anterior: () => le('mrlife-antes'),
  tem: s => !!le(s.vida ? 'mrlife-vida' : s.livre ? 'mrlife-livre' : 'mrlife-1'),
  usa(s) {
    let k = s.vida ? 'mrlife-vida' : s.livre ? 'mrlife-livre' : 'mrlife-1',
      a = le(k);
    try {
      (a ? localStorage.setItem('mrlife-antes', JSON.stringify(a)) : localStorage.removeItem('mrlife-antes'),
        localStorage.setItem(k, JSON.stringify(s)));
    } catch {
      diz('O celular est\xE1 sem espa\xE7o para carregar esse jogo.', 6);
      return;
    }
    (desligaMotor(), tiraCarro(), (C = null), (S = null), (eng = null), comeca(k, s), guarda(), ef('vitoria'), diz('Jogo carregado.', 4));
  },
});
let CONV = (new URLSearchParams(location.search).get('sala') || '').toUpperCase().replace(/[^A-Z2-9]/g, '').slice(0, 5);
function capa(ini) {
  foraCena(0);
  let a = le('mrlife-1'),
    b = le('mrlife-livre'),
    vd = le('mrlife-vida'),
    vA = !a && !b && [le(localStorage.getItem('oficina-ult') || 'x'), le('oficina-1'), le('oficina-livre')].find(o => o && Array.isArray(o.carros) && o.carros.length),
    q = (id, cl, t, d) => `<button id="${id}" class="mo ${cl}"><b>${t}</b>${d ? `<small>${d}</small>` : ''}</button>`,
    fr = n => (n == 1 ? '1 frete feito' : `${n || 0} fretes feitos`);
  $('cs').innerHTML = VER ? `Vers\xE3o ${VER}` : '';
  const cam0 = vd && vd.carros && (vd.carros[vd.ativo] || vd.carros[0]);
  function menu() {
    $('cb').innerHTML =
      q('k7', 'w', 'Vida na Estrada', vd && vd.vida ? `${cam0 ? cam0.nome.replace(/ de ra.*/, '') + ', ' : ''}${fr(vd.vida.n)}` : '') +
      (vA ? q('k6', 'w', 'Trazer meu jogo da Mec\xE2nica Real', `${vA.carros.length} ${vA.carros.length == 1 ? 've\xEDculo' : 've\xEDculos'}`) : '') +
      q(a ? 'k1' : 'k2', '', 'Oficina', a ? `${a.carros.length} ${a.carros.length == 1 ? 'carro' : 'carros'}` : '') +
      q('k3', '', 'Modo livre', b ? `${b.carros.length} ${b.carros.length == 1 ? 'carro' : 'carros'}` : '') +
      `<button id="k5" class="lk${a || vd || b ? '' : ' w'}">Carregar jogo</button>${a || vd || b ? '<button id="k4" class="lk">Reiniciar</button>' : ''}`;
    ev({
      k1: () => comeca('mrlife-1', a),
      k6: () => (comeca(vA.livre ? 'mrlife-livre' : 'mrlife-1', vA), guarda()),
      k2: () => comeca('mrlife-1', null),
      k3: () => comeca('mrlife-livre', b),
      k7: () => (vd ? comeca('mrlife-vida', vd) : comecos()),
      k5() {
        ($('capa').classList.add('hide'),
          $('ui').classList.remove('hide'),
          COPIA.carregar(() => {
            (folha(''), $('ui').classList.add('hide'), $('capa').classList.remove('hide'), (mode = 'capa'), capa());
          }));
      },
      k4: reinicia,
    });
  }
  // como comecar o Vida na Estrada
  function comecos(ok) {
    $('cb').innerHTML = VIDA.INI.map((i, n) => q('i' + (n + 1), 'w', i.n, i.d)).join('') + '<button id="i0" class="lk w">Voltar</button>';
    const h = { i0: menu };
    VIDA.INI.forEach((i, n) => (h['i' + (n + 1)] = () => (comeca('mrlife-vida', null, n), guarda(), ok && diz('Jogo novo. O antigo ainda volta em Carregar jogo.', 6))));
    ev(h);
  }
  // reiniciar: escolhe o modo e confirma. O jogo apagado ainda volta por Carregar jogo salvo
  function reinicia() {
    const L = [
      ['z7', 'mrlife-vida', vd, 'Reiniciar Vida na Estrada', vd && vd.vida ? `Apaga ${cam0 ? cam0.nome + ', ' : ''}${fr(vd.vida.n)}` : ''],
      ['z1', 'mrlife-1', a, 'Reiniciar Oficina', 'Apaga carros, dinheiro e equipe'],
      ['z3', 'mrlife-livre', b, 'Reiniciar Modo livre', 'Volta aos carros do come\xE7o'],
    ].filter(l => l[2]);
    $('cb').innerHTML = L.map(l => q(l[0], 'w r', l[3], l[4])).join('') + '<button id="z0" class="lk w">Voltar</button>';
    const h = { z0: menu };
    let s = '';
    for (const l of L)
      h[l[0]] = e => {
        const t = e.closest ? e.closest('button') : e;
        if (s != l[0]) {
          (reinicia(), (s = l[0]));
          const n = $(l[0]);
          (n.classList.add('p'), (n.innerHTML = `<b>${l[3]}?</b><small>Toque outra vez para apagar e come\xE7ar de novo</small>`));
          n.onclick = () => {
            try {
              localStorage.setItem('mrlife-antes', JSON.stringify(l[2]));
            } catch {}
            if (l[1] == 'mrlife-vida') return comecos(1);
            (comeca(l[1], null), guarda(), diz('Jogo novo. O antigo ainda volta em Carregar jogo.', 6));
          };
        }
      };
    ev(h);
  }
  ini ? comecos() : menu();
}
addEventListener('resize', tela);
document.addEventListener('visibilitychange', () => {
  document.hidden
    ? (guarda(), eng && mode != 'pista' && mode != 'circ' && mode != 'rua' && desligaMotor(), som && som.mudo && som.mudo(!0))
    : (som && som.mudo && som.mudo(!1), som && som.iniciar());
});
addEventListener('pagehide', guarda);
const VER = +(((document.currentScript || {}).src || '').match(/v=(\d+)/) || [])[1] || 0;
let vT = -1e9,
  depois = 0;
let mexeu = 0;
addEventListener('pointerdown', () => (mexeu = 1), { capture: !0, passive: !0 });
async function novaV() {
  if (!(!VER || performance.now() - vT < 2e4)) {
    vT = performance.now();
    try {
      const h = await (await fetch('index.html?t=' + Date.now(), { cache: 'no-store' })).text(),
        n = +(h.match(/jogo\.js\?v=(\d+)/) || [])[1] || 0;
      if (!(n > VER)) return;
      const vai2 = () => {
        (S && guarda(), location.replace(location.pathname + '?v=' + n + '.' + (Date.now() % 1e6) + ((CONV || SALA.cod) ? '&sala=' + (CONV || SALA.cod) : '')));
      };
      let ja = 0;
      try {
        ((ja = sessionStorage.getItem('v') == n), sessionStorage.setItem('v', n));
      } catch {}
      if (!S && !mexeu && !ja) return vai2();
      if ($('nv') || depois == n) return;
      // dirigindo nao aparece: espera ele parar num menu, para nao cobrir os pedais
      if (mode == 'rua' && !k_Oc.pausa) return void (vT = -1e9);
      const b = document.createElement('div');
      ((b.id = 'nv'),
        (b.className = 'nvb'),
        (b.innerHTML = '<b>Saiu uma versão nova do jogo</b><small>O seu caminhão volta do mesmo lugar.</small><div class="g2"><button id="nv0" class="l big">Atualizar depois</button><button id="nv1" class="p big">Atualizar agora</button></div>'),
        document.body.append(b));
      $('nv0').onclick = () => ((depois = n), b.remove(), diz('Certo. A versão nova entra quando você abrir o jogo de novo.', 5));
      $('nv1').onclick = vai2;
    } catch {}
  }
}
document.addEventListener('visibilitychange', () => {
  document.hidden || novaV();
});
setTimeout(novaV, 50);
setInterval(() => document.hidden || novaV(), 3e4);
// some quando ele volta a dirigir
setInterval(() => { const b = $('nv'); b && (b.style.display = mode == 'rua' && !k_Oc.pausa ? 'none' : ''); }, 500);
tela();
setTimeout(() => {
  (capa(), requestAnimationFrame(quadro));
}, 30);
window.oficina = {
  luzes: pontosLuz,
  faz: id => buildCar(id, {}),
  NOITE,
  SALA,
  get ESTR() {
    return ESTR;
  },
  get VIDA() {
    return VIDA;
  },
  ruaTela: ruaTela,
  RAD: RAD,
  clientes: clientesGalpao,
  garagem: garagem,
  get rua() {
    return k_Oc;
  },
  PES: PES,
  PT: PATIO,
  vol3: k_Ga,
  CAPO: k_Dc,
  MAO: k_El,
  CAB: k_Zo,
  conversa: conversaCliente,
  comDono: conversaDono,
  nelson: avisoCasa,
  prancheta: casa,
  aceita: clientes,
  get orb() {
    return k_Io;
  },
  set dentro(t) {
    porDentro = t;
  },
  RE: RE,
  rl: rl,
  real: real,
  pistaR: pistaR,
  circTela: circTela,
  ondeAndar: ondeAndar,
  quebraDent: quebraDent,
  get circ() {
    return circ;
  },
  MEC: MEC,
  fl: fl,
  ch: ch,
  val: val,
  impede: impede,
  ordem: ordem,
  tira: tira,
  monta: monta,
  pistaMec: pistaMec,
  pressao: pressao,
  TU: TU,
  tn: tn,
  prepDe: prepDe,
  confere: confere,
  THREE: THREE,
  cena: cena,
  cam: cam,
  classif: classif,
  venda: venda,
  toca: (x, y) => !!acerta({ clientX: x, clientY: y }),
  reg: reg,
  get som() {
    return som;
  },
  Motor: Motor,
  VARIANTE: VARIANTE,
  get S() {
    return S;
  },
  get C() {
    return C;
  },
  get eng() {
    return eng;
  },
  get rd() {
    return rd;
  },
  get mode() {
    return mode;
  },
  get car() {
    return car;
  },
  get mot() {
    return mot;
  },
  get pista() {
    return pista;
  },
  O: O,
  L: L,
  FALHAS: FALHAS,
  REG: REG,
  est: est,
  regula: regula,
  notaMotor: notaMotor,
  notaLata: notaLata,
  carro: k_K0,
  poe: poe,
  casa: telaBox,
  motorTela: motorTela,
  lataTela: lataTela,
  pistaTela: pistaTela,
  entrega: entrega,
  peca: peca,
  antes: antes,
  precisa: precisa,
  pecasDe: pecasDe,
  falta: falta,
  comeca: comeca,
  guarda: guarda,
  pedido: pedido,
  V: V,
  vaiLado: vaiLado,
  aba(a) {
    ((aba = a), motorAba());
  },
  rg(r) {
    ((rg = r), (aba = 'reg'), motorAba());
  },
  lataEnvia() {
    (L.sangra(C._l, C._map), mat.userData.envia(C._l));
  },
  setFer(f) {
    ((fer = f), lataUI());
  },
};
aqueceMaos();

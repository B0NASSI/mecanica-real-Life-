

const MOTOR_DE = {
  besouro: 'boxer',
  kombi: 'boxer',
  opala: 'seis',
  caravan: 'seis',
  omega: 'injet',
  suprema: 'injet',
  kadett: 'quatro',
  f147: 'ohc',
  corcel: 'ohv',
  delrey: 'ohv',
  belina: 'ohv',
  palio: 'mpi',
  marea: 'cinco',
  mareaw: 'cinco',
  jacare: 'sc111',
  s113: 'sc113',
  p93: 'sc113',
  p93c: 'sc113',
  p93t: 'sc113',
  fnm: 'fnm',
  fnm180: 'fnm',
  fnm210: 'fnm',
  m1113: 'om352',
  m1113b: 'om352',
  f4000: 'mwm4',
  valmet: 'mwm3',
};
const TDZ = 'sc111 sc113 fnm om352 mwm4 mwm3';
const DIESEL = t => /^(sc11[13]|fnm|om352|mwm[34])$/.test(t);
const TURBO = t => t == 'sc111' || t == 'sc113';
const V24 = t => TURBO(t) || t == 'fnm';
const INJ = t => t == 'injet' || t == 'quatro' || t == 'mpi' || t == 'cinco';
const TRANS = t => t == 'quatro' || t == 'mpi' || t == 'cinco' || t == 'ohc';
const DIANT = t => TRANS(t) || t == 'ohv';
const GIRO = {
  boxer: [6e3, 4800],
  seis: [6500, 5400],
  injet: [6500, 5400],
  quatro: [7500, 6200],
  mpi: [7500, 6200],
  ohc: [7e3, 5900],
  ohv: [6500, 5400],
  cinco: [8e3, 6600],
  sc111: [3e3, 2200],
  sc113: [3e3, 2050],
  fnm: [3e3, 2e3],
  fnm180: [3e3, 2e3],
  fnm210: [3e3, 2e3],
  om352: [4e3, 2800],
  mwm4: [4e3, 2800],
  mwm3: [3e3, 2300],
};
const NCIL = {
  ohc: 4,
  ohv: 4,
  cinco: 5,
  quatro: 4,
  mpi: 4,
  boxer: 4,
  seis: 6,
  injet: 6,
  sc111: 6,
  sc113: 6,
  fnm: 6,
  om352: 6,
  mwm4: 4,
  mwm3: 3,
};
const REG = {
  boxer: { ponto: 7.5, tolP: 2, plat: 0.4, tolG: 0.05, valv: 0.12, tolV: 0.03, lenta: 850, tolL: 80, comp: [100, 130], vac: [15, 19] },
  seis: { ponto: 4, tolP: 2, plat: 0.4, tolG: 0.05, valv: null, lenta: 700, tolL: 70, comp: [120, 150], vac: [17, 21] },
  injet: { ponto: null, plat: null, valv: null, lenta: 800, tolL: 90, comp: [140, 170], vac: [17, 21] },
  quatro: { ponto: null, plat: null, valv: null, lenta: 850, tolL: 90, comp: [150, 180], vac: [17, 21] },
  mpi: { ponto: null, plat: null, valv: null, lenta: 850, tolL: 90, comp: [140, 170], vac: [17, 21] },
  ohc: { ponto: 10, tolP: 2, plat: 0.4, tolG: 0.05, valv: null, lenta: 850, tolL: 80, comp: [130, 160], vac: [16, 20] },
  ohv: { ponto: 8, tolP: 2, plat: 0.4, tolG: 0.05, valv: 0.2, tolV: 0.04, lenta: 800, tolL: 80, comp: [130, 160], vac: [16, 20] },
  cinco: { ponto: null, plat: null, valv: null, lenta: 820, tolL: 90, comp: [160, 190], vac: [17, 21] },
  /* diesel: ponto = início da injeção; plat 0 = não tem */
  sc111: { ponto: 25, tolP: 1.5, plat: 0, valv: 0.45, tolV: 0.05, lenta: 550, tolL: 45, comp: [370, 430], bico: 200, vac: [0, 1] },
  sc113: { ponto: 18, tolP: 1.5, plat: 0, valv: 0.45, tolV: 0.05, lenta: 520, tolL: 45, comp: [370, 430], bico: 250, vac: [0, 1] },
  fnm: { ponto: 24, tolP: 1.5, plat: 0, valv: 0.3, tolV: 0.05, lenta: 500, tolL: 45, comp: [350, 410], bico: 180, vac: [0, 1] },
  om352: { ponto: 18, tolP: 1.5, plat: 0, valv: 0.2, tolV: 0.04, lenta: 600, tolL: 50, comp: [340, 400], bico: 200, vac: [0, 1] },
  mwm4: { ponto: 23, tolP: 1.5, plat: 0, valv: 0.2, tolV: 0.04, lenta: 650, tolL: 50, comp: [340, 400], bico: 180, vac: [0, 1] },
  mwm3: { ponto: 23, tolP: 1.5, plat: 0, valv: 0.2, tolV: 0.04, lenta: 650, tolL: 50, comp: [340, 400], bico: 180, vac: [0, 1] },
};
const VARIANTE = {
  besouro: 'boxer',
  kombi: 'boxer1600',
  opala: 'seis250s',
  caravan: 'seis',
  omega: 'injet',
  suprema: 'injet',
  kadett: 'quatro',
  f147: 'ohc',
  corcel: 'ohv',
  delrey: 'ohvdr',
  belina: 'ohvdr',
  palio: 'quatro10',
  marea: 'cinco',
  mareaw: 'cinco',
  jacare: 'sc111',
  s113: 'sc113',
  p93: 'p93',
  p93c: 'p93',
  p93t: 'sc113',
  fnm: 'fnm',
  fnm180: 'fnm180',
  fnm210: 'fnm210',
  m1113: 'om352',
  m1113b: 'om352',
  f4000: 'mwm4',
  valmet: 'mwm3',
};
const RK = { ...REG.boxer, valv: 0.15, comp: [110, 140] };
const R2 = { ...REG.seis, ponto: 8, valv: 0.22, tolV: 0.04 };
const reg = c => (c.mod == 'kombi' ? RK : c.mod == 'opala' ? R2 : REG[c.t]);
const NOME = {
  besouro: 'Besouro 1300 (1975)',
  kombi: 'Corujinha 1500 (1974)',
  opala: 'Opal\xE3o 250-S (1976)',
  caravan: 'Caravana 4.1 (1976)',
  omega: 'Omeg\xE3o 4.1 CD (1995)',
  suprema: 'Supremona 4.1 CD (1995)',
  kadett: 'Kadet\xE3o GSi 2.0 (1993)',
  f147: 'Fiat 147 L 1.3 (1979)',
  corcel: 'Corcel II L 1.6 (1982)',
  delrey: 'Del Rey Ghia 1.6 (1984)',
  belina: 'Del Rey Belina 1.6 (1987)',
  palio: 'Palio EDX 1.0 (1997)',
  marea: 'Marea HLX 2.0 20V (1999)',
  mareaw: 'Marea Weekend HLX 2.0 20V (1999)',
  jacare: 'Scania 111 Jacar\xE9 (1979)',
  s113: 'Scania 113 H Bicudo (1995)',
  p93: 'Scania P93 ca\xE7amba (1996)',
  p93c: 'Scania P93 cavalo (1997)',
  p93t: 'Scania P93 trucado (1996)',
  fnm: 'FNM D-11000 (1968)',
  fnm180: 'FNM 180 Ba\xFA Sadia (1974)',
  fnm210: 'FNM 210 (1975)',
  m1113: 'Mercedes 1113 (1977)',
  m1113b: 'Mercedes 1113 Ba\xFA Sadia (1980)',
  f4000: 'Ford F-4000 (1982)',
  valmet: 'Trator Valmet 65 (1978)',
};
const VALOR = {
  besouro: 26e3,
  kombi: 42e3,
  opala: 68e3,
  caravan: 62e3,
  omega: 58e3,
  suprema: 64e3,
  kadett: 42e3,
  f147: 24e3,
  corcel: 26e3,
  delrey: 25e3,
  belina: 25e3,
  palio: 16e3,
  marea: 3e4,
  mareaw: 31e3,
  jacare: 95e3,
  s113: 165e3,
  p93: 16e4,
  p93c: 15e4,
  p93t: 12e4,
  fnm: 13e4,
  fnm180: 125e3,
  fnm210: 105e3,
  m1113: 82e3,
  m1113b: 98e3,
  f4000: 7e4,
  valmet: 48e3,
};
const PRECO = {
  filtro: 35,
  carburador: 420,
  coletor: 260,
  distribuidor: 280,
  tampa_dist: 45,
  rotor: 20,
  bobina: 120,
  vela: 18,
  cabo: 22,
  correia: 30,
  dinamo: 320,
  alternador: 380,
  polia: 90,
  capela: 260,
  bomba_comb: 95,
  tampa_valv_d: 40,
  tampa_valv_e: 40,
  tampa_valv: 70,
  balancim_d: 180,
  balancim_e: 180,
  balancins: 320,
  cabecote_d: 780,
  cabecote_e: 780,
  cabecote: 1450,
  escapamento: 340,
  platinado: 28,
  condensador: 16,
  ventoinha: 110,
  bomba_agua: 140,
  radiador: 480,
  filtro_oleo: 28,
  tubo_ar: 80,
  corpo_borb: 390,
  tps: 130,
  atuador_ml: 190,
  flauta: 210,
  bico: 165,
  sensor_temp: 55,
  sensor_rot: 140,
  sonda: 220,
  medidor_ar: 640,
  sensor_map: 170,
  sensor_ar: 60,
  bomba_inj: 950,
  bomba_alim: 110,
  filtro_comb: 32,
  cano: 35,
  turbo: 1300,
  intercooler: 520,
  '#ar': 20,
  embreagem: 380,
  volante: 240,
  carter: 150,
  bomba_oleo: 190,
  pistao: 190,
  bronzinas: 160,
  virabrequim: 900,
  carcaca: 1100,
  '#oleo': 95,
  '#agua': 45,
  '#fluido': 50,
  '#pastilha': 110,
  '#disco': 190,
  '#lona': 95,
  '#amort_d': 260,
  '#amort_t': 230,
  '#alinha': 60,
};
const base = id => id.replace(/\d+$/, '');
const R = Math.random;
const pick = a => a[(R() * a.length) | 0];
const cilN = t => 1 + ((R() * NCIL[t]) | 0);
const FALHAS = [
  {
    k: 'vela',
    t: 'boxer seis ohv ohc injet quatro mpi cinco',
    n: 1,
    q: ['T\xE1 falhando, parece que anda com um cilindro a menos.', 'Treme parado no sinal e perdeu for\xE7a na subida.'],
    f(c) {
      const i = cilN(c.t);
      return ((c.p['vela' + i] = 0.12), ['vela' + i]);
    },
    d: 'Com o motor ligado, cancele um cilindro por vez. No que n\xE3o mudar nada, est\xE1 o problema.',
  },
  /* fluidos, freios, suspensão e embreagem ('#' = não é peça do motor) */
  {
    k: 'oleo',
    t: 'boxer seis ohv ohc injet quatro mpi cinco',
    n: 1,
    q: ['O \xF3leo est\xE1 preto e grosso, faz tempo que n\xE3o troco.', 'Nem lembro quando foi a \xFAltima troca de \xF3leo.'],
    f(c) {
      return ((c.fl.oleo = { n: 0.42, q: 0.12 }), ['#oleo']);
    },
    d: 'Puxe a vareta em Motor, Fluidos. \xD3leo preto e baixo pede troca, n\xE3o s\xF3 completar.',
  },
  {
    k: 'aguaf',
    t: 'seis ohv ohc injet quatro mpi cinco',
    n: 1,
    q: ['Ferveu na subida da serra. Completei com \xE1gua da torneira.', 'A \xE1gua saiu marrom do radiador.'],
    f(c) {
      return ((c.fl.agua = { n: 0.35, q: 0.12 }), ['#agua']);
    },
    d: 'Olhe a cor e o n\xEDvel da \xE1gua em Motor, Fluidos.',
  },
  {
    k: 'pedal',
    t: 'boxer seis ohv ohc injet quatro mpi cinco',
    n: 1,
    q: ['O pedal do freio est\xE1 mole, vai quase no fundo.', 'Desci a serra e o freio sumiu.'],
    f(c) {
      return ((c.fl.freio.q = 0.1), ['#fluido']);
    },
    d: 'Pedal mole \xE9 fluido velho ou ar no sistema. Troque e fa\xE7a a sangria.',
  },
  {
    k: 'pastilha',
    t: 'boxer seis ohv ohc injet quatro mpi cinco',
    n: 1,
    q: ['Quando freio ele chia feito trem.', 'Demora demais para parar, d\xE1 medo.'],
    f(c) {
      return ((c.ch.pastilha = 0.12), ['#pastilha']);
    },
    d: 'Tire a roda da frente e me\xE7a o que sobrou do material de freio.',
  },
  {
    k: 'discoe',
    t: 'seis ohv ohc injet quatro mpi cinco',
    n: 2,
    q: ['O volante treme todo quando eu freio na estrada.'],
    f(c) {
      return ((c.ch.disco = 0.85), (c.ch.emp = 1), ['#disco']);
    },
    d: 'Treme s\xF3 ao frear: disco empenado. Se ainda tiver espessura, a ret\xEDfica resolve.',
  },
  {
    k: 'lona',
    t: 'boxer seis ohv ohc injet quatro mpi cinco',
    n: 1,
    q: ['O freio de m\xE3o n\xE3o segura nem na garagem.'],
    f(c) {
      return ((c.ch.lona = 0.12), ['#lona']);
    },
    d: 'Freio de m\xE3o trabalha nas rodas de tr\xE1s. Olhe l\xE1.',
  },
  {
    k: 'amd',
    t: 'boxer seis ohv ohc injet quatro mpi cinco',
    n: 1,
    q: ['Passa numa lombada e fica balan\xE7ando igual barco.', 'A frente mergulha quando eu freio.'],
    f(c) {
      return ((c.ch.amort_d = 0.15), ['#amort_d']);
    },
    d: 'Empurre o carro para baixo e solte. Se quicar, \xE9 amortecedor.',
  },
  {
    k: 'amt',
    t: 'boxer seis ohv ohc injet quatro mpi cinco',
    n: 1,
    q: ['Com gente atr\xE1s ele quica na estrada de terra.'],
    f(c) {
      return ((c.ch.amort_t = 0.15), ['#amort_t']);
    },
    d: 'Empurre a traseira e solte. Se quicar, \xE9 amortecedor.',
  },
  {
    k: 'alinha',
    t: 'boxer seis ohv ohc injet quatro mpi cinco',
    n: 1,
    q: ['Solto o volante e ele puxa para o lado.', 'Est\xE1 comendo pneu s\xF3 de um lado.'],
    f(c) {
      return ((c.ch.al = pick([-6, -5, 5, 6])), ['#alinha']);
    },
    d: 'Puxa para o lado e come pneu: alinhamento.',
  },
  {
    k: 'embr',
    t: 'boxer seis ohv ohc injet quatro mpi cinco',
    n: 2,
    q: ['Eu acelero, o motor grita e o carro n\xE3o anda.', 'Na subida sobe o giro, cheira a queimado e nada.'],
    f(c) {
      return ((c.p.embreagem = 0.15), ['embreagem']);
    },
    d: 'Giro sobe e a velocidade n\xE3o: embreagem patinando. Fica atr\xE1s do motor.',
  },
  {
    k: 'vaza',
    t: 'seis ohv ohc injet quatro mpi cinco',
    n: 2,
    q: ['Est\xE1 pingando \xF3leo na garagem, minha mulher j\xE1 reclamou.'],
    f(c) {
      return ((c.p.carter = 0.2), (c.fl.oleo = { n: 0.4, q: 0.5 }), ['carter', '#oleo']);
    },
    d: 'Olhe o c\xE1rter por baixo. Depois de consertar, ponha \xF3leo novo.',
  },
  {
    k: 'bombaol',
    t: 'boxer seis ohv ohc injet quatro mpi cinco',
    n: 3,
    x: 250,
    q: ['A luz do \xF3leo acende, mas o \xF3leo est\xE1 no n\xEDvel.'],
    f(c) {
      return ((c.p.bomba_oleo = 0.15), ['bomba_oleo']);
    },
    d: 'Me\xE7a a press\xE3o do \xF3leo em Diagn\xF3stico. N\xEDvel certo e press\xE3o baixa, sem batida: bomba.',
  },
  {
    k: 'aneis',
    t: 'boxer seis ohv ohc injet quatro mpi cinco',
    n: 3,
    x: 500,
    q: ['Solta fuma\xE7a azul e bebe um litro de \xF3leo por semana.', 'Ficou fraco e enfuma\xE7a tudo quando acelero.'],
    f(c) {
      const a = cilN(c.t),
        b = (a % NCIL[c.t]) + 1;
      return ((c.p['pistao' + a] = 0.4), (c.p['pistao' + b] = 0.44), ['pistao' + a, 'pistao' + b]);
    },
    d: 'Compress\xE3o baixa que melhora com \xF3leo no cilindro: an\xE9is. Vai ter que abrir o motor.',
  },
  {
    k: 'bronz',
    t: 'boxer seis ohv ohc injet quatro mpi cinco',
    n: 3,
    x: 700,
    q: ['Tem uma batida grossa l\xE1 embaixo, toc, toc, toc.', 'Andei sem \xF3leo e agora est\xE1 batendo.'],
    f(c) {
      return ((c.p.bronzinas = 0.14), (c.p.virabrequim = 0.42), ['bronzinas', 'virabrequim']);
    },
    d: 'Batida grossa e press\xE3o de \xF3leo baixa: bronzina. Abra embaixo e me\xE7a o virabrequim tamb\xE9m.',
  },
  {
    k: 'retif',
    t: 'boxer seis ohv ohc injet quatro mpi cinco',
    n: 4,
    x: 900,
    q: ['Esse motor rodou a vida inteira e est\xE1 sem for\xE7a nenhuma. Quero fazer ele inteiro.'],
    f(c) {
      const o = [];
      for (let i = 1; i <= NCIL[c.t]; i++) ((c.p['pistao' + i] = 0.23 + R() * 0.1), o.push('pistao' + i));
      return ((c.p.bronzinas = 0.35), o.push('bronzinas'), o);
    },
    d: 'Compress\xE3o baixa em todos os cilindros. Abra, me\xE7a e mande para a ret\xEDfica.',
  },
  {
    k: 'cabo',
    t: 'boxer seis ohv ohc injet quatro mpi',
    n: 1,
    q: ['Em dia de chuva falha, no seco melhora um pouco.', 'D\xE1 uns trancos quando acelero.'],
    f(c) {
      const i = cilN(c.t);
      return ((c.p['cabo' + i] = 0.15), ['cabo' + i]);
    },
    d: 'A vela pode estar boa. Se o cilindro n\xE3o tem fa\xEDsca, olhe o cabo.',
  },
  {
    k: 'bobcil',
    t: 'cinco',
    n: 2,
    q: ['Acendeu a luz da inje\xE7\xE3o e ele treme inteiro. J\xE1 me falaram que \xE9 coisa cara.'],
    f(c) {
      return ((c.p.bobina = 0.14), ['bobina']);
    },
    d: 'Aqui cada vela tem a sua bobina. Fa\xEDsca fraca sem cabo para culpar: olhe as bobinas.',
  },
  {
    k: 'plat',
    t: 'boxer seis ohv ohc',
    n: 1,
    q: ['Custa a pegar de manh\xE3 e falha em alta.', 'Morreu na rua, esperou e pegou de novo.'],
    f(c) {
      return ((c.p.platinado = 0.18), (c.aj.plat = 0.3), ['platinado']);
    },
    d: 'Fa\xEDsca fraca em todos os cilindros vem de antes da tampa do distribuidor. Abra e olhe o platinado.',
  },
  {
    k: 'cond',
    t: 'boxer seis ohv ohc',
    n: 2,
    q: ['D\xE1 uns estouros e a fa\xEDsca anda fraquinha, j\xE1 troquei as velas.', 'Troquei o platinado faz um m\xEAs e j\xE1 queimou.'],
    f(c) {
      return ((c.p.condensador = 0.1), (c.p.platinado = 0.45), ['condensador', 'platinado']);
    },
    d: 'Platinado que queima r\xE1pido tem culpado: o condensador.',
  },
  {
    k: 'bobina',
    t: 'boxer seis ohv ohc injet quatro mpi cinco',
    n: 2,
    q: ['Esquenta e morre. Depois que esfria, pega.', 'Falha tudo quando pega estrada.'],
    f(c) {
      return ((c.p.bobina = 0.13), ['bobina']);
    },
    d: 'Fa\xEDsca fraca em todos, com platinado bom? Bobina.',
  },
  {
    k: 'tampa',
    t: 'boxer seis ohv ohc',
    n: 2,
    q: ['Depois que lavei o motor n\xE3o ficou mais bom.', 'Falha embaralhada, uma hora \xE9 um cilindro, outra hora \xE9 outro.'],
    f(c) {
      return ((c.p.tampa_dist = 0.14), ['tampa_dist']);
    },
    d: 'Tampa trincada deixa a fa\xEDsca fugir. Tire e olhe por dentro.',
  },
  {
    k: 'carb',
    t: 'boxer seis ohv ohc',
    n: 1,
    q: ['Acelero e ele engasga, parece que vai morrer.', 'N\xE3o segura a lenta, tenho que ficar no pedal.'],
    f(c) {
      return ((c.p.carburador = 0.3), (c.aj.mist = -0.38), (c.aj.lenta *= 0.9), ['carburador']);
    },
    d: 'Gicl\xEA sujo empobrece a mistura. Limpe o carburador e depois regule.',
  },
  {
    k: 'rico',
    t: 'boxer seis ohv ohc',
    n: 1,
    q: ['T\xE1 bebendo demais e fumando preto.', 'Cheiro forte de gasolina e vela preta.'],
    f(c) {
      return ((c.aj.mist = 0.62), (c.p.filtro = 0.2), ['filtro']);
    },
    d: 'Fuma\xE7a preta \xE9 gasolina sobrando. Veja o filtro de ar e a mistura.',
  },
  {
    k: 'bomba',
    t: 'boxer seis ohv ohc',
    n: 1,
    q: ['Na subida ele apaga, no plano vai.', 'Anda um pouco e morre como se faltasse gasolina.'],
    f(c) {
      return ((c.p.bomba_comb = 0.2), ['bomba_comb']);
    },
    d: 'Teste a press\xE3o de combust\xEDvel. Diafragma da bomba resseca.',
  },
  {
    k: 'dinamo',
    t: 'boxer seis ohv ohc injet quatro mpi cinco',
    n: 1,
    q: ['A bateria arria de um dia pro outro. A luz vermelha fica acesa.', 'Farol fraco e j\xE1 troquei a bateria.'],
    f(c) {
      const p = c.t == 'boxer' ? 'dinamo' : 'alternador';
      return ((c.p[p] = 0.15), (c.p.correia = 0.5), (c.bat = 0.35), [p]);
    },
    d: 'Me\xE7a a carga com o motor ligado. Bateria nova n\xE3o resolve gerador ruim.',
  },
  {
    k: 'correia',
    t: 'boxer seis ohv ohc injet quatro mpi cinco',
    n: 1,
    q: ['T\xE1 gritando quando ligo de manh\xE3.', 'Chiado na frente do motor quando acelero.'],
    f(c) {
      return ((c.p.correia = 0.12), ['correia']);
    },
    d: 'Chiado que acompanha o giro na partida \xE9 correia.',
  },
  {
    k: 'valvulas',
    t: 'boxer ohv',
    n: 1,
    q: ['T\xE1 batendo tec-tec-tec, igual m\xE1quina de costura.', 'Um barulhinho met\xE1lico que aumenta quando acelero.'],
    f(c) {
      const n = NCIL[c.t],
        v = reg(c).valv;
      return ((c.aj.valv[(R() * n) | 0] = v + 0.2), (c.aj.valv[(R() * n) | 0] = v + 0.16), []);
    },
    d: 'Tec-tec na metade da rota\xE7\xE3o \xE9 folga de v\xE1lvula. Regule com o motor frio.',
  },
  {
    k: 'valvpresa',
    t: 'boxer',
    n: 2,
    q: ['Perdeu for\xE7a e na lenta fica capenga, mas n\xE3o faz barulho nenhum.'],
    f(c) {
      const i = pick([0, 2]);
      return ((c.aj.valv[i] = 0), []);
    },
    d: 'Motor quieto demais tamb\xE9m \xE9 defeito. Me\xE7a a compress\xE3o e confira a folga da v\xE1lvula.',
  },
  {
    k: 'pastval',
    t: 'ohc',
    n: 3,
    q: ['T\xE1 com um tec-tec na tampa que n\xE3o some nem quente.'],
    f(c) {
      return ((c.p.balancins = 0.2), ['balancins']);
    },
    d: 'O barulho vem de cima. Nesse motor a folga \xE9 acertada com pastilhas debaixo do comando. Olhe esse conjunto.',
  },
  {
    k: 'tucho',
    t: 'seis injet quatro mpi cinco',
    n: 3,
    q: ['T\xE1 com um tec-tec na tampa que n\xE3o some nem quente.'],
    f(c) {
      return ((c.p.balancins = 0.2), ['balancins']);
    },
    d: 'Nesse motor a folga n\xE3o se acerta com l\xE2mina. Olhe o conjunto que abre as v\xE1lvulas.',
  },
  {
    k: 'junta',
    t: 'seis ohv ohc injet quatro mpi cinco',
    n: 3,
    q: ['Baixa \xE1gua, sai fuma\xE7a branca e o \xF3leo ficou cor de caf\xE9 com leite.'],
    f(c) {
      return ((c.p.cabecote = 0.18), ['cabecote']);
    },
    d: '\xD3leo com \xE1gua e compress\xE3o baixa em cilindros vizinhos: junta do cabe\xE7ote.',
  },
  {
    k: 'cabvw',
    t: 'boxer',
    n: 3,
    q: ['Perdeu a for\xE7a de um lado s\xF3, e o mec\xE2nico anterior j\xE1 trocou tudo de el\xE9trica.'],
    f(c) {
      const p = pick(['cabecote_d', 'cabecote_e']);
      return ((c.p[p] = 0.28), [p]);
    },
    d: 'Compress\xE3o baixa em dois cilindros do mesmo lado: cabe\xE7ote.',
  },
  {
    k: 'escape',
    t: 'boxer seis ohv ohc injet quatro mpi cinco',
    n: 1,
    q: ['Virou um avi\xE3o, o vizinho j\xE1 reclamou.', 'T\xE1 soprando e estourando quando tiro o p\xE9.'],
    f(c) {
      return ((c.p.escapamento = 0.12), ['escapamento']);
    },
    d: 'Ou\xE7a de onde vem o ronco. Escape furado estoura na redu\xE7\xE3o.',
  },
  {
    k: 'agua',
    t: 'seis ohv ohc injet quatro mpi cinco',
    n: 2,
    q: ['O ponteiro da temperatura sobe no tr\xE2nsito.', 'Pinga \xE1gua na frente do motor.'],
    f(c) {
      return ((c.p.bomba_agua = 0.18), ['bomba_agua']);
    },
    d: 'Olhe a bomba de \xE1gua e o radiador antes de culpar o motor.',
  },
  {
    k: 'radiador',
    t: 'seis ohv ohc injet quatro mpi cinco',
    n: 2,
    q: ['Em estrada vai bem, parado no tr\xE2nsito ferve.'],
    f(c) {
      return ((c.p.radiador = 0.2), ['radiador']);
    },
    d: 'Radiador entupido n\xE3o d\xE1 conta no tr\xE2nsito.',
  },
  {
    k: 'ponto',
    t: 'boxer seis ohv ohc',
    n: 1,
    q: ['Bate pino na subida que d\xE1 d\xF3.', 'Mexeram nele e ficou grilando.'],
    f(c) {
      return ((c.aj.ponto += 9), []);
    },
    d: 'Grilando na subida: ponto adiantado. L\xE2mpada estrobosc\xF3pica nele.',
  },
  {
    k: 'atras',
    t: 'boxer seis ohv ohc',
    n: 1,
    q: ['Ficou manco, esquenta e n\xE3o anda nada.'],
    f(c) {
      return ((c.aj.ponto -= 9), []);
    },
    d: 'Sem for\xE7a e quente, sem falhar cilindro: confira o ponto.',
  },
  {
    k: 'temp',
    t: 'injet quatro mpi cinco',
    n: 2,
    q: ['A luz da inje\xE7\xE3o acendeu e de manh\xE3 custa a pegar.', 'T\xE1 gastando muito e a luz amarela acendeu.'],
    f(c) {
      return ((c.p.sensor_temp = 0.1), ['sensor_temp']);
    },
    d: 'Leia o c\xF3digo antes de trocar qualquer pe\xE7a.',
  },
  {
    k: 'tps',
    t: 'injet quatro mpi cinco',
    n: 2,
    q: ['D\xE1 um buraco quando piso no acelerador.', 'Acelera sozinho \xE0s vezes, luz da inje\xE7\xE3o acesa.'],
    f(c) {
      return ((c.p.tps = 0.1), ['tps']);
    },
    d: 'Buraco na retomada com luz acesa: leia o c\xF3digo.',
  },
  {
    k: 'sonda',
    t: 'injet quatro mpi cinco',
    n: 2,
    q: ['O consumo dobrou e o escape cheira forte.'],
    f(c) {
      return ((c.p.sonda = 0.1), ['sonda']);
    },
    d: 'Consumo alto com o resto bom: sonda. O c\xF3digo confirma.',
  },
  {
    k: 'map',
    t: 'mpi',
    n: 3,
    q: ['Morre quando paro no sinal e ficou sem for\xE7a.', 'A luz da inje\xE7\xE3o acendeu e ele anda amarrado.'],
    f(c) {
      return ((c.p.sensor_map = 0.12), ['sensor_map']);
    },
    d: 'Esse carro n\xE3o tem medidor de ar. A central calcula o ar pela press\xE3o do coletor. Passe o scanner e olhe o sensor MAP.',
  },
  {
    k: 'tar',
    t: 'mpi',
    n: 2,
    q: ['Acendeu a luz da inje\xE7\xE3o e est\xE1 bebendo mais que o normal.'],
    f(c) {
      return ((c.p.sensor_ar = 0.1), ['sensor_ar']);
    },
    d: 'Passe o scanner. A leitura que n\xE3o faz sentido entrega o sensor.',
  },
  {
    k: 'maf',
    t: 'injet quatro cinco',
    n: 3,
    q: ['Morre quando paro no sinal e ficou sem for\xE7a.'],
    f(c) {
      return ((c.p.medidor_ar = 0.12), ['medidor_ar']);
    },
    d: 'A central calcula o combust\xEDvel pelo ar que entra. Leia o c\xF3digo.',
  },
  {
    k: 'lentaml',
    t: 'injet quatro mpi cinco',
    n: 2,
    q: ['A lenta sobe e desce sozinha, vum, vum, vum.'],
    f(c) {
      return ((c.p.atuador_ml = 0.15), ['atuador_ml']);
    },
    d: 'Lenta oscilando sem c\xF3digo costuma ser o atuador da marcha lenta sujo.',
  },
  {
    k: 'bico',
    t: 'injet quatro mpi cinco',
    n: 2,
    q: ['Falha na lenta e acima de tr\xEAs mil fica bom.'],
    f(c) {
      const i = cilN(c.t);
      return ((c.p['bico' + i] = 0.2), ['bico' + i]);
    },
    d: 'Tem fa\xEDsca, tem compress\xE3o e mesmo assim falha? Bico injetor.',
  },
  {
    k: 'rot',
    t: 'injet quatro mpi cinco',
    n: 3,
    q: ['Do nada apagou andando. Agora gira e n\xE3o pega.'],
    f(c) {
      return ((c.p.sensor_rot = 0.03), ['sensor_rot']);
    },
    d: 'Sem sinal de rota\xE7\xE3o a central n\xE3o solta fa\xEDsca nem combust\xEDvel. Leia o c\xF3digo.',
  },
];
{
  const G =
    'oleo aguaf pedal lona amd amt alinha embr vaza bombaol aneis bronz retif dinamo correia valvulas junta escape agua radiador'.split(
      ' ',
    );
  for (const f of FALHAS) G.includes(f.k) && (f.t += ' ' + TDZ);
}
const cd = (k, t, n, q, f, d, x) => ({ k, t, n, q, f, d, x });
FALHAS.push(
  cd(
    'dfiltro',
    TDZ,
    1,
    ['Abasteci numa bomba de beira de estrada e ele ficou amarrado.', 'No plano vai, na subida carregada n\xE3o tem for\xE7a nenhuma.'],
    c => ((c.p.filtro_comb = 0.14), ['filtro_comb']),
    'Diesel sujo entope o filtro. Me\xE7a a press\xE3o de alimenta\xE7\xE3o antes de culpar a bomba.',
  ),
  cd(
    'dbico',
    TDZ,
    1,
    ['T\xE1 batendo de um lado s\xF3 e soltando fuma\xE7a.', 'Treme na lenta, parece que est\xE1 com um cilindro a menos.'],
    c => {
      const i = cilN(c.t);
      return ((c.p['bico' + i] = 0.13), ['bico' + i]);
    },
    'Com o motor ligado, afrouxe um cano de bico por vez. No que n\xE3o mudar nada, tire o bico e teste.',
  ),
  cd(
    'dcano',
    TDZ,
    1,
    ['Tem diesel molhando o motor todo e ele manca.'],
    c => {
      const i = cilN(c.t);
      return ((c.p['cano' + i] = 0.12), ['cano' + i]);
    },
    'Cano de alta press\xE3o trincado molha tudo e o bico n\xE3o abre. Ache o cilindro que falha e olhe o cano dele.',
  ),
  cd(
    'dalim',
    TDZ,
    2,
    ['Anda um pouco e vai perdendo for\xE7a at\xE9 apagar.', 'Precisa bombear na m\xE3o para ele pegar.'],
    c => ((c.p.bomba_alim = 0.15), ['bomba_alim']),
    'Filtro bom e press\xE3o baixa na linha: bomba alimentadora cansada.',
  ),
  cd(
    'dar',
    TDZ,
    1,
    [
      'Acabou o diesel na estrada. Enchi o tanque e ele n\xE3o pega mais de jeito nenhum.',
      'Troquei o filtro em casa e depois ele n\xE3o ligou mais.',
    ],
    c => ((c.ar = 1), ['#ar']),
    'Entrou ar na linha. V\xE1 em Motor, Fluidos, Diesel e sangre na bombinha.',
  ),
  cd(
    'dponto',
    TDZ,
    2,
    ['Mexeram na bomba e agora ele bate feito martelo.'],
    c => ((c.aj.ponto += 8), []),
    'Batida dura em todos os cilindros: inje\xE7\xE3o adiantada. Acerte o ponto da bomba em Regulagem.',
  ),
  cd(
    'datras',
    TDZ,
    2,
    ['Solta fuma\xE7a branca, esquenta e n\xE3o tem for\xE7a.'],
    c => ((c.aj.ponto -= 8), []),
    'Fuma\xE7a branca com motor quente e sem for\xE7a: inje\xE7\xE3o atrasada. Acerte o ponto da bomba.',
  ),
  cd(
    'ddeb',
    TDZ,
    1,
    ['Virou uma maria-fuma\xE7a. O guarda j\xE1 mandou parar.', 'T\xE1 bebendo que \xE9 uma tristeza e fuma preto o tempo todo.'],
    c => ((c.aj.mist = 0.62), (c.p.filtro = 0.2), ['filtro']),
    'Fuma\xE7a preta \xE9 diesel sobrando ou ar faltando. Veja o filtro de ar e o d\xE9bito da bomba.',
  ),
  cd(
    'dbomba',
    TDZ,
    3,
    ['Custa a pegar, falha embaralhado e perdeu metade da for\xE7a.'],
    c => ((c.p.bomba_inj = 0.16), ['bomba_inj']),
    'Alimenta\xE7\xE3o boa, bicos bons e for\xE7a pela metade: bomba injetora gasta. Vai para a bancada.',
    300,
  ),
  cd(
    'dturbo',
    'sc111 sc113',
    3,
    ['Fuma azul e a turbina est\xE1 fazendo um chiado esquisito.', 'Ficou mole. Antes o turbo empurrava, agora nada.'],
    c => ((c.p.turbo = 0.14), ['turbo']),
    'Acelere e olhe a press\xE3o da turbina. N\xE3o enche e fuma azul: retentor e eixo da turbina.',
    400,
  ),
  cd(
    'dinter',
    'sc113',
    2,
    ['D\xE1 um assobio quando acelero e perdeu for\xE7a na serra.'],
    c => ((c.p.intercooler = 0.15), ['intercooler']),
    'A turbina gira e a press\xE3o n\xE3o sobe: vazamento entre ela e o motor. Olhe o intercooler e as mangueiras.',
    150,
  ),
);
const SEMF = {
  jacare: ['pedal'],
  s113: ['pedal'],
  p93: ['pedal'],
  p93c: ['pedal'],
  p93t: ['pedal'],
  fnm: ['pedal'],
  fnm180: ['pedal'],
  fnm210: ['pedal'],
  valmet: 'amd amt pedal bucha pivo homo cruz alinha'.split(' '),
};
const serve = (f, c) => f.t.split(' ').includes(c.t) && !(SEMF[c.mod] || []).includes(f.k);
const CODIGO = {
  sensor_temp: [14, 'Sensor de temperatura da \xE1gua, tens\xE3o baixa'],
  tps: [21, 'Sensor da borboleta (TPS), tens\xE3o alta'],
  sonda: [13, 'Sonda lambda sem varia\xE7\xE3o'],
  medidor_ar: [73, 'Medidor de massa de ar, sinal baixo'],
  sensor_rot: [19, 'Sem sinal de rota\xE7\xE3o'],
  bobina: [42, 'Bobina de igni\xE7\xE3o, circuito falhando'],
  sensor_map: [33, 'Sensor de press\xE3o absoluta (MAP), sinal baixo'],
  sensor_ar: [69, 'Sensor de temperatura do ar, circuito aberto'],
};
const CLIENTES = [
  'Dona C\xE9lia',
  'Seu Osvaldo',
  'Marc\xE3o',
  'Professora Ivone',
  'Tonho da feira',
  'Doutor Renato',
  'Neide',
  'Seu Agenor',
  'Beto do t\xE1xi',
  'Dona Lurdes',
  'Claudinho',
  'Seu Matias',
  'Sandra',
  'Padre Lino',
  'Juarez',
  'Dona Zuleica',
];
const ANUNCIO = [
  'Parado h\xE1 anos na garagem do av\xF4. Vendo no estado.',
  'Motor bom, lataria pede carinho.',
  'Era do meu pai. S\xF3 para quem gosta.',
  'Pega no tranco. Documento em dia.',
  'Falta tempo, sobra ferrugem. Fa\xE7o neg\xF3cio.',
  'Lataria boa, motor precisa de acerto.',
];

export { PRECO, INJ, DIESEL, TURBO, V24, NCIL, DIANT, GIRO, NOME, MOTOR_DE, reg, VARIANTE, VALOR, FALHAS, serve, base, CLIENTES, ANUNCIO, TRANS, CODIGO, REG, TDZ };

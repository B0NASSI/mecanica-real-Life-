import { pnt } from './pneus.js';
/* O que acontece na estrada: desgaste, quebra, freio-motor, balança, base da PRF e as contas do dono */
import * as THREE from 'three';
import { DIESEL } from './dados.js';
import { fl, ch } from './mecanica.js';
import { rl } from './real.js';
import { placa } from './placas.js';
import { pode, sem_, bolso } from './banco.js';
import { criaMalha, criaPessoa } from './gente.js';

const cl = (v, a, b) => (v < a ? a : v > b ? b : v),
  R = Math.random,
  hy = Math.hypot,
  pc = v => Math.round(cl(v, 0, 1) * 100) + '%';
/* procedência da peça: quanto dura a menos que a original */
export const DURA = { p: 1.7, u: 2.8 };
export const dura = (c, k) => DURA[c.qp && c.qp[k]] || 1;
export const marcaPeca = (c, k, g, preco) => {
  c.qp = c.qp || {};
  c.qo = c.qo || {};
  g ? ((c.qp[k] = g), (c.qo[k] = Math.round(preco))) : (delete c.qp[k], delete c.qo[k]);
};
const LIMITE = 80,
  FRETES_MES = 8,
  LUZ = ['fe', 'fd', 'le', 'ld', 'pe', 'pd'],
  G3 = [
    ['', 'Original'],
    ['p', 'Paralela'],
    ['u', 'Usada'],
  ];
export const pesado = c => !!c && DIESEL(c.t) && c.mod != 'valmet';

let o_taxa = 1; // oficina da estrada cobra um pouco mais
export function criaEstrada(X) {
  const { folha, topo, ev, diz, din, nb, ef } = X;
  let o = null, // viagem atual
    q = null, // o que quebrou
    q0 = {}, // último estado da pista
    ac = 0,
    ult = 0,
    fm = 0,
    bt = null,
    tB = 0,
    tM = 0,
    obras = null,
    OB = [null, null], // balancas e base de cada mapa
    bl = null,
    po = null,
    av = '',
    seg = null,
    fumo = null;
  const m = { fre: 1, puxa: 0, arr: 0, tomba: 0, quica: 0 },
    V = () => X.S.vida,
    nt = v => nb(v, v % 1 ? 1 : 0) + ' t',
    din0 = v => Math.round(v),
    /* paga ou vira dívida; anota na conta do mês e na do frete */
    anota = (k, v) => {
      const d = V();
      if (!d) return;
      d.mes = d.mes || { n: 0 };
      d.mes[k] = (d.mes[k] || 0) + v;
      if (d.at) ((d.at.cx = d.at.cx || {}), (d.at.cx[k] = (d.at.cx[k] || 0) + v));
    },
    cobra = (v, k) => {
      v = din0(v);
      const S = X.S,
        a = k == 'ma' ? v : Math.min(Math.max(0, S.m), v); // peca e oleo usam o limite da conta
      S.m -= a;
      V() && v > a && (V().div += v - a);
      (anota(k, v), X.grana());
      return v;
    },
    fp = c => (pesado(c) ? Math.sqrt(X.preco(c.mod) / 42e3) : 0.32),
    tab = c => {
      const f = fp(c) * o_taxa,
        a = (v, n = 1) => Math.round((v * f * n) / 10) * 10;
      return {
        pneu: [a(2400), a(1300), a(700)],
        lona: [a(620), a(360), a(180)],
        oleo: [a(420), a(260)],
        mg: a(160),
        luz: 35,
        agua: 30,
        este: a(380),
      };
    },
    luzes = c => {
      const L = rl(c).el.lam;
      return LUZ.filter(k => L[k] != null && L[k] < 0.5);
    },
    pega = {
      pneu: c => rl(c).sus.pneu,
      lona: c => ch(c).lona,
      oleo: c => fl(c).oleo.q * (fl(c).oleo.n < 0.5 ? 0.5 : 1),
      mg: c => c.mg ?? (c.mg = 0.8),
    },
    poe = {
      pneu: (c, v) => (rl(c).sus.pneu = v),
      lona: (c, v) => ((ch(c).lona = v), pesado(c) && ((ch(c).pastilha = v), (ch(c).disco = Math.max(ch(c).disco, 0.85)))),
      oleo: (c, v) => (fl(c).oleo = { n: 1, q: v }),
      mg: (c, v) => (c.mg = v),
    };

  /* ---------- desgaste ---------- */
  function gasta(c, km, p) {
    const vida = V() ? 1 : 0,
      ex = o.fr && o.fr.ex ? 1.5 : 1,
      a = [pega.pneu(c), pega.lona(c), pega.oleo(c)];
    poe.pneu(c, Math.max(0.04, a[0] - (km / (vida ? 1150 : 260)) * dura(c, 'pneu') * (p.terra ? 1.3 * pnt(c).te : pnt(c).as) * ex - p.arr * (vida ? 0.00006 : 0.0009) * dura(c, 'pneu')));
    const l = Math.max(0.04, a[1] - p.calor * 0.0085 * dura(c, 'lona') * (1 + 4 * cl((p.hot - 0.5) * 3, 0, 1)));
    ch(c).lona = l;
    pesado(c) && (ch(c).pastilha = Math.min(ch(c).pastilha, Math.max(l, 0.04)));
    vida && (fl(c).oleo.q = Math.max(0.05, fl(c).oleo.q - (km / 500) * dura(c, 'oleo')));
    c.mg = Math.max(0.03, pega.mg(c) - km / (vida ? 300 : 85));
    if (vida) for (const k in c.p) c.p[k] = Math.max(0.2, c.p[k] - km / (c.tn && c.tn.i && c.tn.i.reforco ? 1000 : 600));
    if (R() < km * 0.022) {
      const L = LUZ.filter(k => rl(c).el.lam[k] >= 0.5);
      L.length && (rl(c).el.lam[L[(R() * L.length) | 0]] = 0);
    }
    if (V() && V().at) {
      const t = tab(c);
      anota('ds', Math.max(0, a[0] - pega.pneu(c)) * t.pneu[0] + Math.max(0, a[1] - l) * t.lona[0] + Math.max(0, a[2] - pega.oleo(c)) * t.oleo[0]);
    }
  }
  /* ---------- quebra ---------- */
  const NOMEQ = { pneu: 'Pneu furado', ar: 'Mangueira de ar estourada', ferve: 'Motor fervendo', junta: 'Junta queimada' };
  function sorteiaQ(c, km, p) {
    if (q || p.vkm < 1.2 || (V() && V().n < 1) || p.naCid) return;
    const g = v => Math.pow(cl((0.55 - v) / 0.5, 0, 1), 1.5),
      ex = o.fr && o.fr.ex ? 1.6 : 1,
      peso = pesado(c);
    if (R() < km * (0.004 + 0.13 * g(pega.pneu(c))) * (p.terra ? 1.8 : 1) * ex * pnt(c).fu * (dura(c, 'pneu') > 2 ? 1.6 : 1)) return quebra('pneu');
    if (peso && R() < km * (0.005 + 0.14 * g(pega.mg(c)))) return quebra('ar');
    if (p.sobe > 0.045 && p.v > 2 && c.t != 'boxer') {
      const f = fl(c),
        pt = k => c.p[k] ?? 1,
        r = Math.min(pt('radiador'), pt('bomba_agua'), pt('correia')),
        z = f.agua.n < 0.62 || f.agua.q < 0.3 ? 1 : g(r);
      if (R() < km * (0.05 + 3.2 * z) * (c.tn && c.tn.i && c.tn.i.intercooler ? 0.5 : 1) * (o.fr && o.fr.st ? 1.5 : 1)) return quebra('ferve');
    }
  }
  function quebra(t) {
    q = { t, k: 0, s: R() < 0.5 ? -1 : 1, d: 0 };
    ult = 0;
    ef(t == 'ferve' ? 'f_agua' : 'pancada', t == 'ferve' ? { forca: 0.4 } : { g: 1 });
    t == 'ferve' && (fl(X.C).agua.n = Math.min(fl(X.C).agua.n, 0.45));
    diz(
      {
        pneu: 'O pneu furou! Segure o volante e encoste no acostamento.',
        ar: 'Estourou a mangueira de ar! O freio vai travar. Encoste logo.',
        ferve: 'O motor está fervendo. Encoste antes que queime a junta.',
        junta: 'Queimou a junta do cabeçote. Só de guincho.',
      }[t],
      7,
    );
  }
  function efeitos(dt, p) {
    m.fre = 1;
    m.puxa = m.arr = m.tomba = m.quica = 0;
    if (!q) return;
    q.k += dt;
    q.d += Math.abs(p.v) * dt;
    if (q.t == 'pneu') {
      m.puxa = q.s * 2.6;
      m.arr = 0.55;
      m.tomba = q.s * 0.035;
      m.fre = 0.75;
      m.quica = 0.7;
      if (q.d > 700 && !q.ruim) ((q.ruim = 1), ef('pancada', { g: 1 }), diz('O pneu se rasgou todo e amassou a roda. Agora só de guincho.', 6));
    } else if (q.t == 'ar') {
      m.fre = cl(1 - q.k / 16, 0.25, 1);
      if (q.k > 16) ((m.arr = 5), q.tr || ((q.tr = 1), ef('pancada', { g: 0.7 }), diz('Acabou o ar e o freio travou.', 4)));
    } else if (q.t == 'ferve') {
      const e = X.eng;
      e.temp = Math.max(e.temp, Math.min(115, 100 + q.k));
      if (q.k > 45 && Math.abs(p.v) > 1.5) {
        const c = X.C;
        c.p.cabecote != null && (c.p.cabecote = Math.min(c.p.cabecote, 0.18));
        ef('espana');
        q = null;
        quebra('junta');
        X.eng.desliga();
      }
    } else if (q.t == 'junta') m.arr = 2.5;
  }

  /* ---------- na beira da estrada ---------- */
  const nv = () => (X.rua().MR.ativo ? 1 : 0),
    noMapa = () => (nv() ? X.rua().MR.G : X.rua().cena),
    eixo = () => (nv() ? X.rua().MR.eixo : X.rua()),
    W = (k, lat, ao = 0) => {
      const r = eixo(),
        n = r.N,
        i = ((k % n) + n) % n,
        a = r.P[i],
        t = r.tg[i];
      return [a.x - t.z * lat + t.x * ao, a.z + t.x * lat + t.z * ao, t];
    },
    passoK = () => eixo().LT / eixo().N,
    ajusta = () => (nv() ? ((BAL = eixo().bal), (PRF = eixo().prf)) : ((BAL = [372, 1690]), (PRF = 122)));
  let BAL = [372, 1690],
    PRF = 122;
  function finca(k, d, longe, lat, g) {
    const r = X.rua(),
      i = Math.round(k - (d * longe) / passoK()),
      [x, z, t] = W(i, lat * d);
    (g.position.set(x, r.alto(x, z), z), (g.rotation.y = Math.atan2(-t.x * d, -t.z * d)), noMapa().add(g));
    return g;
  }
  function monta() {
    const r = X.rua(),
      tex = X.tex,
      mt = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 });
    obras = OB[nv()] = { bal: [], blz: null, luz: [] };
    const junta = (b, k) => {
      const [x, z, t] = W(k, 0),
        g = b.fim();
      (g.material.dispose(), (g.material = mt), g.position.set(x, r.alto(x, z), z), (g.rotation.y = Math.atan2(-t.z, t.x)), noMapa().add(g));
      return g;
    };
    for (const k of BAL) {
      const b = criaMalha();
      // chapas da balança nas duas mãos, cabine e semáforo
      for (const s of [-1, 1]) (b.cx(6, 0.05, 3.3, '#6f7779', 0, 0.02, s * 2), b.cx(6.3, 0.03, 0.14, '#e3b21c', 0, 0.045, s * 3.7), b.cx(0.14, 0.03, 3.3, '#e3b21c', -3.1, 0.045, s * 2), b.cx(0.14, 0.03, 3.3, '#e3b21c', 3.1, 0.045, s * 2));
      (b.cx(3.2, 2.7, 2.4, '#e9e6da', 0, 1.35, 9.4), b.cx(3.7, 0.16, 2.9, '#2c5a86', 0, 2.78, 9.4), b.cx(2.4, 0.95, 0.06, '#22313a', 0, 1.75, 8.18), b.cx(0.06, 0.95, 1.6, '#22313a', -1.62, 1.75, 9.4), b.cx(0.06, 0.95, 1.6, '#22313a', 1.62, 1.75, 9.4));
      junta(b, k);
      for (const d of [1, -1]) {
        obras.bal.push(finca(k, d, 110, 6.8, placa(tex, { w: 3.6, hr: 0.62, cor: 'b', linhas: [['BALANÇA', '110 m'], ['CAMINHÕES: 40 km/h']] })));
      }
    }
    base(tex, mt);
  }
  /* base da PRF: prédio, cobertura por cima da pista, viaturas e policiais */
  function base(tex, mt) {
    const r = X.rua(),
      T = r.transito,
      [x0, z0, t] = W(PRF, 0),
      g = new THREE.Group(),
      b = criaMalha(),
      az = '#14356e',
      am = '#f2c21a',
      br = '#eceae0',
      vd = '#22313a',
      nome = (w, h, tx, fundo, cor) =>
        new THREE.Mesh(
          new THREE.PlaneGeometry(w, h),
          new THREE.MeshStandardMaterial({
            roughness: 0.6,
            map: tex(1024, Math.round((1024 * h) / w), (c, a, u) => {
              ((c.fillStyle = fundo), c.fillRect(0, 0, a, u), (c.fillStyle = cor), (c.textAlign = 'center'), (c.textBaseline = 'middle'));
              ((c.font = `800 ${Math.round(u * 0.7)}px "Barlow Condensed","Arial Narrow",Arial`), c.fillText(tx, a / 2, u * 0.54, a * 0.94));
            }),
          }),
        );
    g.position.set(x0, r.alto(x0, z0), z0);
    g.rotation.y = Math.atan2(-t.z, t.x);
    // pátio e recuo asfaltado dos dois lados
    (b.cx(48, 0.06, 20, '#8b8a84', 0, 0.02, 18.6), b.cx(48, 0.05, 4.2, '#4a4d50', 0, 0.02, 6.6), b.cx(48, 0.45, 5.6, '#4a4d50', 0, -0.16, -7.3));
    for (const s of [-1, 1]) for (let i = -5; i < 6; i++) b.cx(2.2, 0.02, 0.14, am, i * 4.2, 0.055, s * 4.75);
    // prédio
    (b.cx(20, 3.5, 8, br, 2, 1.75, 21), b.cx(20.1, 0.75, 8.1, az, 2, 0.4, 21), b.cx(20.12, 0.14, 8.12, am, 2, 0.84, 21), b.cx(21.4, 0.34, 9.4, az, 2, 3.66, 21), b.cx(21.44, 0.1, 9.44, am, 2, 3.5, 21));
    for (const q of [-5.6, -2.6, 5.4, 8.6, 11]) (b.cx(1.7, 1.1, 0.06, vd, q, 2.1, 16.97), b.cx(1.86, 0.08, 0.14, '#c8c6bc', q, 1.5, 16.94));
    (b.cx(2.6, 2.5, 0.06, vd, 1.4, 1.3, 16.96), b.cx(0.05, 2.5, 0.08, '#c8c6bc', 1.4, 1.3, 16.94), b.cx(4.4, 0.16, 2, br, 1.4, 2.95, 16.1), b.cx(2.2, 1.6, 0.1, '#6b7478', 12.03, 1.9, 21, 0, Math.PI / 2));
    for (const q of [-4, 6]) (b.cx(1, 0.7, 0.9, '#d6d8d6', q, 4.15, 22.5), b.cil(0.3, 0.3, 0.03, '#3a4145', q, 4.15, 22.04, Math.PI / 2));
    (b.cil(0.05, 0.09, 9, '#9aa2a6', 9.5, 8, 23.5), b.cx(1.1, 0.05, 0.05, '#9aa2a6', 9.5, 11, 23.5), b.cx(0.8, 0.05, 0.05, '#9aa2a6', 9.5, 11.7, 23.5));
    // cobertura por cima da pista
    for (const s of [-1, 1]) for (const q of [-3.6, 3.6]) (b.cx(0.5, 5.9, 0.5, br, q, 2.95, s * 10.3), b.cx(0.54, 1, 0.54, az, q, 0.5, s * 10.3), b.cx(0.55, 0.14, 0.55, am, q, 1.05, s * 10.3));
    (b.cx(10, 0.3, 23, '#dcdbd2', 0, 5.95, 0), b.cx(10.4, 1.1, 23.4, az, 0, 6.5, 0), b.cx(10.44, 0.13, 23.44, am, 0, 6.06, 0));
    for (const q of [-7.6, -2, 2, 7.6]) b.cx(1.6, 0.05, 0.3, '#fbf8ea', 0, 5.78, q);
    // mastro com a bandeira, cones e cavaletes
    (b.cil(0.05, 0.07, 8, '#c9ced0', -12, 4, 13.2), b.cx(1.9, 1.3, 0.03, '#12803c', -11, 7.2, 13.2));
    (b.p(new THREE.CylinderGeometry(0.58, 0.58, 0.05, 4), am, -11, 7.2, 13.2, Math.PI / 2, 0, 0, [1.4, 1, 0.92]), b.cil(0.29, 0.29, 0.07, '#1b3f8f', -11, 7.2, 13.2, Math.PI / 2));
    for (const s of [-1, 1])
      for (let i = 0; i < 4; i++) {
        const cxx = s * (13 + i * 2.6);
        (b.cil(0.03, 0.17, 0.6, '#e0581c', cxx, 0.32, s * 4.9, 0, 0, 0, 10), b.cil(0.075, 0.105, 0.12, '#f4f1e8', cxx, 0.38, s * 4.9, 0, 0, 0, 10));
      }
    const h = b.fim();
    (h.material.dispose(), (h.material = mt), g.add(h));
    // letreiros: um para cada sentido e um no prédio
    for (const s of [-1, 1]) {
      const n = nome(15, 0.86, 'POLÍCIA RODOVIÁRIA FEDERAL', az, '#fff');
      (n.position.set(s * 5.24, 6.56, 0), (n.rotation.y = (s * Math.PI) / 2), g.add(n));
    }
    const n2 = nome(6.4, 0.62, 'POLÍCIA RODOVIÁRIA FEDERAL', br, az);
    (n2.position.set(7.4, 3.02, 16.96), (n2.rotation.y = Math.PI), g.add(n2));
    // viaturas
    obras.luz = [];
    if (T && T.M && T.M.length) {
      const M = T.M[Math.min(2, T.M.length - 1)];
      for (const [vx, vz, a, pisca] of [
        [-15, 13.4, 0.5, 1],
        [-19.5, 13.4, 0.5, 0],
        [17, -8.3, Math.PI, 1],
      ]) {
        const v = new THREE.Group(),
          f = criaMalha();
        (v.add(M.G.clone()), f.cx(M.L * 0.62, 0.13, M.W + 0.02, az, 0, 0.62, 0), f.cx(M.L * 0.62, 0.05, M.W + 0.03, am, 0, 0.72, 0), f.cx(0.3, 0.05, 0.95, '#23282b', 0, 1.47, 0));
        v.add(f.fim());
        for (const s of [-1, 1]) {
          const l = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.13, 0.42), new THREE.MeshBasicMaterial({ color: s > 0 ? '#ff2a1c' : '#2f6bff' }));
          (l.position.set(0, 1.55, s * 0.24), v.add(l));
          pisca && obras.luz.push(l);
        }
        (v.position.set(vx, 0.05, vz), (v.rotation.y = a), g.add(v));
      }
    }
    // policiais, um de cada lado
    for (const [px, pz, a, pele] of [
      [-2, 9.3, Math.PI / 2, '#b98058'],
      [5, 9.6, Math.PI / 2 + 0.5, '#d8a37c'],
      [2, -9.4, -Math.PI / 2, '#c78f66'],
    ]) {
      const pp = criaPessoa({ pele, cabelo: '#231a14', camisa: '#22355c', calca: '#1b2740', bone: '#14213f', colete: 1 }, 0);
      (pp.position.set(px, 0.05, pz), (pp.rotation.y = a), g.add(pp));
    }
    (g.updateMatrixWorld(true), noMapa().add(g), (obras.blz = g));
    // batida: prédio, colunas da cobertura e viaturas
    const col = nv() ? [] : r.cidade && r.cidade.col;
    if (col)
      for (const [a, c, w, l] of [
        [2, 21, 20, 8],
        ...[-1, 1].flatMap(s => [-3.6, 3.6].map(q => [q, s * 10.3, 0.5, 0.5])),
        [-15, 13.4, 3.4, 3],
        [-19.5, 13.4, 3.4, 3],
        [17, -8.3, 4.2, 1.8],
      ]) {
        const p = [
          [a - w / 2, c - l / 2],
          [a + w / 2, c - l / 2],
          [a + w / 2, c + l / 2],
          [a - w / 2, c + l / 2],
        ].map(([ao, lat]) => W(PRF, lat, ao).slice(0, 2));
        if (nv()) { const [x, z] = W(PRF, c, a); r.MR.bloco(x, z, w, l, Math.atan2(-t.z, t.x)); }
        else col.push({ p, b: [Math.min(...p.map(v => v[0])), Math.max(...p.map(v => v[0])), Math.min(...p.map(v => v[1])), Math.max(...p.map(v => v[1]))] });
      }
    for (const d of [1, -1]) finca(PRF, d, 190, 6.8, placa(tex, { w: 4.4, hr: 0.62, cor: 'b', linhas: [['POSTO DA PRF', '190 m'], [`VELOCIDADE MÁXIMA: ${LIMITE} km/h`]] }));
  }
  const BLZ_LAT = 6.9;
  /* blitz movel: viatura, cones e policiais montados na beira da pista, cada vez num lugar */
  const BLZ_KM = 20e3, // uma a cada 20 km rodados; a conta fica no jogo salvo
    PARA = 1 / 3; // e a chance de mandarem encostar
  let mv = null;
  // doc: documentos e vistoria; sec: lei seca; cao: cachorro farejador; cid: barreira sanitaria; son: cansaco; con: conversa
  const TIPO = {
    doc: { n: 'Blitz da PRF', pl: [['BLITZ'], ['REDUZA A VELOCIDADE']], d: 'Blitz! Encoste à direita e pare perto do policial.' },
    sec: { n: 'Operação Lei Seca', pl: [['LEI SECA'], ['OPERAÇÃO POLICIAL']], d: 'Lei Seca! Encoste à direita e pare perto do policial.' },
    cao: { n: 'Blitz com cachorro', pl: [['OPERAÇÃO'], ['CÃO FAREJADOR']], d: 'O cachorro farejador está na pista. Encoste à direita.' },
    cid: { n: 'Barreira sanitária', pl: [['BARREIRA SANITÁRIA'], ['PARADA DE CARGA']], d: 'Barreira sanitária: encoste à direita para desinfetar as rodas.' },
    son: { n: 'Comando de saúde', pl: [['COMANDO DE SAÚDE'], ['PARE E DESCANSE']], d: 'Comando de saúde do caminhoneiro. Encoste à direita.' },
    con: { n: 'Blitz da PRF', pl: [['BLITZ'], ['FAROL BAIXO']], d: 'O policial mandou encostar. Pare perto dele.' },
  };
  function montaBlitz(k, d, tipo_) {
    const r = X.rua(),
      T = r.transito;
    if (!mv) {
      const g = new THREE.Group(),
        b = criaMalha();
      for (let i = 0; i < 9; i++)
        for (const [c, a, y, k_] of [[0.17, 0.6, 0.32, '#e0581c'], [0.105, 0.12, 0.38, '#f4f1e8']]) b.cil(k_ == '#e0581c' ? 0.03 : 0.075, c, a, k_, -16 + i * 4.2, y, i < 4 ? 3.6 + i * 0.5 : 8.6, 0, 0, 0, 10);
      // cavalete no comeco do recuo e mesa com o bafometro
      (b.cx(0.08, 1, 1.9, '#f4f1e8', -20, 0.75, 6.4), b.cx(0.1, 0.24, 1.9, '#e0581c', -20.02, 0.95, 6.4), b.cx(0.1, 0.24, 1.9, '#e0581c', -20.02, 0.5, 6.4));
      (b.cx(1.4, 0.06, 0.7, '#dcd9cd', 5, 0.8, 9.6), b.cx(0.3, 0.16, 0.2, '#22282b', 5.2, 0.9, 9.6));
      for (const q of [-0.6, 0.6]) for (const w of [-0.28, 0.28]) b.cx(0.05, 0.8, 0.05, '#8b9397', 5 + q, 0.4, 9.6 + w);
      const h = b.fim();
      g.add(h);
      // uma placa para cada tipo de blitz, e o que so aparece em um deles
      const EX = {};
      for (const k in TIPO) {
        const q = new THREE.Group(), pl = placa(X.tex, { w: 2.9, hr: 0.6, cor: k == 'cid' ? 'v' : 'b', linhas: TIPO[k].pl });
        (pl.position.set(-24, 0, 7.4), (pl.rotation.y = -Math.PI / 2), q.add(pl), (q.visible = false), g.add((EX[k] = q)));
      }
      {
        // cachorro sentado do lado do policial
        const d = criaMalha(), c = '#5a3d22', e = '#1d1713';
        (d.cx(0.3, 0.34, 0.22, c, 7.6, 0.42, 5.2, 0, 0, 0.7), d.cx(0.2, 0.3, 0.2, c, 7.76, 0.62, 5.2), d.cx(0.26, 0.2, 0.18, c, 7.86, 0.86, 5.2), d.cx(0.16, 0.1, 0.11, e, 8.04, 0.82, 5.2));
        for (const s of [-1, 1]) (d.cx(0.05, 0.13, 0.06, e, 7.8, 1, 5.2 + s * 0.07), d.cx(0.07, 0.42, 0.07, c, 7.84, 0.22, 5.2 + s * 0.08), d.cx(0.26, 0.08, 0.09, c, 7.58, 0.06, 5.2 + s * 0.11));
        (d.cx(0.3, 0.05, 0.05, e, 7.34, 0.1, 5.2), d.cx(0.1, 0.05, 0.22, '#c3261c', 7.76, 0.74, 5.2), EX.cao.add(d.fim()));
        // barreira sanitaria: arco que borrifa, tapete e galoes
        const a = criaMalha();
        for (const s of [3.7, 8.2]) a.cx(0.14, 4.6, 0.14, '#dfe3e2', -4, 2.3, s);
        (a.cx(0.14, 0.14, 4.6, '#dfe3e2', -4, 4.6, 5.95), a.cx(2.6, 0.03, 4.2, '#2f7d4f', -4, 0.03, 5.95), a.cx(1.1, 1.1, 1.1, '#f1f2ee', -4, 0.6, 9.4), a.cx(1.14, 0.1, 1.14, '#3a4045', -4, 0.3, 9.4));
        for (let i = 0; i < 5; i++) a.cil(0.03, 0.05, 0.14, '#2b5b8c', -4, 4.48, 4.2 + i * 0.85);
        EX.cid.add(a.fim());
      }
      const L = [];
      if (T && T.M && T.M.length) {
        const M = T.M[Math.min(2, T.M.length - 1)];
        for (const [vx, vz, a] of [[17, 7.6, 0.12], [23.5, 7.9, 0]]) {
          const v = new THREE.Group(),
            f = criaMalha();
          (v.add(M.G.clone()), f.cx(M.L * 0.62, 0.13, M.W + 0.02, '#14356e', 0, 0.62, 0), f.cx(M.L * 0.62, 0.05, M.W + 0.03, '#f2c21a', 0, 0.72, 0), f.cx(0.3, 0.05, 0.95, '#23282b', 0, 1.47, 0));
          v.add(f.fim());
          for (const q of [-1, 1]) {
            const l = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.13, 0.42), new THREE.MeshBasicMaterial({ color: q > 0 ? '#ff2a1c' : '#2f6bff' }));
            (l.position.set(0, 1.55, q * 0.24), v.add(l), L.push(l));
          }
          (v.position.set(vx, 0.02, vz), (v.rotation.y = a), g.add(v));
        }
      }
      for (const [px, pz, a, pele] of [[9, 4.3, Math.PI, '#b98058'], [6.2, 10.4, Math.PI / 2, '#d8a37c']]) {
        const pp = criaPessoa({ pele, cabelo: '#231a14', camisa: '#22355c', calca: '#1b2740', bone: '#14213f', colete: 1 }, 0);
        (pp.position.set(px, 0.02, pz), (pp.rotation.y = a), g.add(pp));
      }
      mv = { g, L, EX };
      ((g.userData.din = 1), r.cena.add(g));
    }
    // o eixo x do grupo aponta para onde o jogador vai, e o z para a direita dele
    const [x, z, t] = W(k, 0);
    (mv.g.position.set(x, r.alto(x, z), z), (mv.g.rotation.y = Math.atan2(-t.z * d, t.x * d)), (mv.g.visible = true));
    const [ax, az] = W(k, BLZ_LAT * d);
    // nunca o mesmo tipo duas vezes seguidas
    const op = Object.keys(TIPO).filter(q => q != X.S.blzt && (q != 'cid' || pesado(X.C))),
      tp = tipo_ || op[(R() * op.length) | 0];
    X.S.blzt = tp;
    for (const q in mv.EX) mv.EX[q].visible = q == tp;
    ((po = { k, d, x: ax, z: az, st: 0, t: 0, mv: 1, d0: d, tp }), (X.S.blzm = 0));
  }
  // de tempos em tempos aparece uma, longe da base, das balancas e da cidade
  function talvezBlitz(p) {
    X.S.blzm = (X.S.blzm || 0) + (p.dist || 0);
    if (X.S.blzm < BLZ_KM || !po || po.mv || po.st || !p.naPista || q) return;
    const n = eixo().N,
      i = nv() ? eixo().perto(p.x, p.z) : X.rua().pos.ix;
    if (i < 0) return;
    const t = eixo().tg[i],
      d = p.hx * t.x + p.hz * t.z > 0 ? 1 : -1,
      k = (((i + Math.round((d * 300) / passoK())) % n) + n) % n,
      longe = (a, m) => {
        const [x, z] = W(k, 0),
          [u, v] = W(a, 0);
        return hy(x - u, z - v) > m;
      },
      [x, z] = W(k, 0),
      reto = [-24, -12, 0, 12, 24].every(m => {
        const w = W((((k + Math.round(m / passoK())) % n) + n) % n, 0)[2];
        return w.x * W(k, 0)[2].x + w.z * W(k, 0)[2].z > 0.985;
      });
    if (nv() && !eixo().serve(i, k)) return void (X.S.blzm -= 60);
    if (!reto || !longe(PRF, 650) || BAL.some(a => !longe(a, 260)) || hy(x, z) < 200 || (!nv() && X.rua().LI.perto(x, z).d < 45) || Math.abs(X.rua().alto(...W(k, 9 * d).slice(0, 2)) - X.rua().alto(x, z)) > 0.6) return void (X.S.blzm -= 60);
    montaBlitz(k, d);
  }
  // cada passagem pela base sorteia de novo se mandam encostar
  function novaBlitz() {
    mv && (mv.g.visible = false);
    const [x, z] = W(PRF, 0);
    po = { k: PRF, d: 1, x, z, st: 0, t: 0 };
  }
  const excesso = () => {
    const f = o.fr;
    return f && f.st && f.ex ? f.ex : 0;
  };
  function transborda() {
    const f = o.fr,
      ant = f.t;
    f.t = Math.round((f.t - f.ex) * 2) / 2;
    f.pay = Math.round((f.pay * 0.92 * f.t) / ant / 10) * 10;
    f.ex = 0;
    X.rua().repesa(f);
  }
  function passaBalanca(p) {
    if (!pesado(X.C)) return;
    if (Math.abs(p.v) > 11.9) return void (ef('erro'), diz(`Passou rápido demais na balança. Multa de ${din(cobra(290, 'mu'))}.`, 6));
    const e = excesso();
    if (!e) return void (ef('torque'), diz('Balança: peso certo. Boa viagem.', 4));
    const v = cobra(180 + e * 260, 'mu');
    transborda();
    (ef('erro'), diz(`Balança: ${nt(e)} acima do limite. Multa de ${din(v)} e o excesso ficou no pátio.`, 8), X.guarda());
  }
  /* abordagem: documentos, bafometro e depois a vistoria do caminhao */
  const pick_ = l => l[(R() * l.length) | 0],
    titulo = s => topo(po.mv ? TIPO[po.tp].n : 'Base da PRF', s, null),
    // termina sem vistoria completa. Quem passou correndo ou esta com excesso nao escapa dela
    libera = (h, t, v = 0, premio = 0) => {
      if (!v && (po.vel || excesso())) return vistoria();
      po.st = 3;
      X.pausa(1);
      titulo(X.C.nome);
      folha(`<h2>${h}</h2><p>${t}</p>${v ? `<div class="ln"><span>Multa</span><b class="no">${din(v)}</b></div>` : premio ? `<div class="ln"><span>Você ganhou</span><b class="ok">${din(premio)}</b></div>` : ''}<div class="pe"><button id="gp" class="p big">Seguir viagem</button></div>`);
      ev({
        gp() {
          v && (cobra(v, 'mu'), ef('moeda'));
          premio && ((X.S.m += premio), X.grana && X.grana(), ef('vitoria'));
          (volta(), X.guarda(), diz(v ? 'Siga com cuidado.' : 'Boa viagem.', 4));
        },
      });
    },
    op_ = (fala, L) => {
      // botoes embaralhados: [texto, o que faz]
      const M = [...L].sort(() => R() - 0.5), h = {};
      folha(`<p>${fala}</p>${M.map((m, i) => `<button class="it" id="bo${i}" style="padding:13px"><div><b>${m[0]}</b></div></button>`).join('')}`);
      M.forEach((m, i) => (h['bo' + i] = m[1]));
      ev(h);
    };
  const SAB = (o_, a) => [`\u201C${o_}\u201D`, a];
  function abordagem() {
    // na base o policial escolhe na hora
    const tp = po.mv ? po.tp : pick_(['doc', 'doc', 'sec', 'con', 'son']);
    X.pausa(1);
    ({ doc: documentos, sec: leiSeca, cao: farejador, cid: sanitaria, son: cansaco, con: conversa })[tp]();
  }
  function leiSeca() {
    titulo('Lei Seca');
    op_(pick_(['\u201CBoa noite, motorista. Bebeu alguma coisa hoje?\u201D', '\u201CTudo bem? Tomou uma no almoço?\u201D']), [
      SAB('Só café, seu guarda', () => bafometro('\u201CEntão sopre aqui, sem parar, até apitar.\u201D', () => libera('Zerado', pick_(['\u201CMuito bem. Motorista assim a gente quer na estrada.\u201D', '\u201CParabéns. Pode ir.\u201D'])))),
      SAB('Um bombom de licor conta?', () => bafometro('O policial riu. \u201CVamos ver esse bombom. Sopre até apitar.\u201D', () => libera('Zerado', '\u201CO bombom passou. Da próxima, divide comigo.\u201D'))),
      SAB('Não vou soprar', () => libera('Recusou o bafômetro', '\u201CRecusar também é infração. Está anotado.\u201D', 480)),
    ]);
  }
  // o cachorro anda pelo caminhao: o jogador acompanha e diz onde ele parou
  function farejador() {
    titulo('Cachorro farejador');
    const N = ['Cabine', 'Caixa de ferramenta', 'Carroceria', 'Pneu de trás'], certo = (R() * 4) | 0, passos = [];
    for (let i = 0; i < 5; i++) passos.push((passos[i - 1] ?? 0) + 1 + ((R() * 3) | 0));
    passos.push(certo);
    folha(`<p>\u201CO Thor vai dar uma volta no seu caminhão. Fique de olho onde ele senta.\u201D</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:12px 0">${N.map((n, i) => `<button class="it" id="ff${i}" style="padding:22px 12px;justify-content:center;text-align:center" disabled><div><b>${n}</b></div></button>`).join('')}</div>`);
    let i = 0, fim = 0;
    const B = N.map((_, k) => document.getElementById('ff' + k)), h = {};
    parou();
    seg = setInterval(() => {
      if (!document.getElementById('ff0')) return parou();
      if (i < passos.length) { B.forEach((b, k) => b.classList.toggle('on', k == passos[i] % 4)); ef('encaixa'); return void i++; }
      (B.forEach(b => (b.classList.remove('on'), (b.disabled = false))), (fim = 1), parou());
    }, 430);
    N.forEach((n, k) => (h['ff' + k] = () => {
      if (!fim) return;
      if (k != certo) return (ef('erro'), libera('Não foi ali', '\u201CEstava distraído? O Thor sentou em outro lugar. Vou olhar o caminhão inteiro.\u201D Perdeu um bom tempo, mas não acharam nada.'));
      ef('encaixa');
      const A = { Cabine: ['um sanduíche de mortadela', 'Dar o sanduíche para o Thor'], 'Caixa de ferramenta': ['um salame colonial embrulhado', 'Dar um pedaço para o Thor'], Carroceria: ['o cheiro da carga', 'Mostrar a nota da carga'], 'Pneu de trás': ['a marca do cachorro do posto', 'Deixar o Thor marcar também'] }[n];
      op_(`O Thor sentou e latiu. O policial abriu e achou ${A[0]}.`, [[A[1], () => libera('O Thor aprovou', 'O cachorro abanou o rabo e o policial liberou na hora.')], ['Reclamar da demora', () => vistoria()]]);
    }));
    ev(h);
  }
  // barreira sanitaria: segura para lavar cada eixo
  function sanitaria() {
    const f = o.fr && o.fr.st ? o.fr : null, viva = f && /^(frango|suino|leitao|pinto|ovos|matriz|leite|racao|cama|morto)$/.test(f.c);
    titulo('Barreira sanitária');
    const lava = () => {
      let v = 0, on = 0, ap = 0;
      folha(`<p>\u201CPode ligar o arco. Passe o desinfetante nas rodas até o fim.\u201D</p><div style="margin:14px 0;height:22px;border-radius:6px;background:#1b2225;overflow:hidden"><div id="sab" style="height:100%;width:0;background:#4fb0d8"></div></div><p id="sat">Rodas da frente</p><div class="pe"><button id="sas" class="p big">Segure para lavar</button></div>`);
      const b = document.getElementById('sas');
      b.onpointerdown = z => (z.preventDefault(), b.setPointerCapture && b.setPointerCapture(z.pointerId), (on = 1));
      b.onpointerup = b.onpointercancel = () => (on = 0);
      (ev({ sas() {} }), parou());
      seg = setInterval(() => {
        const e = document.getElementById('sab');
        if (!e) return parou();
        if (!on) return;
        ((v += 0.05 / 3.2), (ap -= 0.05) < 0 && ((ap = 0.35), ef('spray', { dur: 0.4 })));
        e.style.width = Math.min(100, v * 100) + '%';
        document.getElementById('sat').textContent = v < 0.35 ? 'Rodas da frente' : v < 0.7 ? 'Rodas do meio' : 'Rodas de trás';
        v >= 1 && (parou(), ef('moeda'), libera('Rodas limpas', viva ? '\u201CObrigado. É assim que a doença não chega nas granjas.\u201D' : '\u201CTudo certo. Obrigado pela paciência.\u201D'));
      }, 50);
    };
    op_(viva ? '\u201CBoa tarde. Carga de granja precisa da guia sanitária. Está com ela?\u201D' : '\u201CBoa tarde. Passou por alguma granja hoje?\u201D', viva
      ? [['Entregar a guia da carga', () => (ef('encaixa'), lava())], ['Entregar o recibo do posto', () => (ef('erro'), op_('\u201CIsso é diesel, não é guia.\u201D', [['Entregar a guia da carga', lava]]))], ['Dizer que ficou na granja', () => libera('Sem a guia', '\u201CSem guia, tem multa. Mande trazer a segunda via.\u201D', 260)]]
      : [['Passei, pode desinfetar', lava], ['Não sei, pode lavar', lava]]);
  }
  // teste de cansaco: tocar so quando a luz fica verde
  function cansaco() {
    titulo('Teste de reflexo');
    let n = 0, soma = 0, t0 = 0, mao = 0;
    const roda = aviso => {
      folha(`<p>${aviso}</p><button id="rfx" style="width:100%;height:150px;border:0;border-radius:10px;background:#8c2419!important;color:#fff;font-size:26px;font-weight:800">Espere</button><p>Tentativa ${n + 1} de 3</p>`);
      const b = document.getElementById('rfx');
      (parou(), (t0 = 0), clearTimeout(mao));
      mao = setTimeout(() => document.getElementById('rfx') == b && ((t0 = performance.now()), (b.textContent = 'Toque!'), b.style.setProperty('background', '#1f9d55', 'important'), ef('encaixa')), 900 + R() * 2200);
      b.onpointerdown = z => {
        z.preventDefault();
        if (!t0) return (ef('erro'), roda('\u201CCalma, ainda estava vermelho. De novo.\u201D'));
        const d = Math.round(performance.now() - t0);
        ((soma += d), n++, ef('torque'));
        n < 3 ? roda(`\u201C${(d / 1e3).toFixed(2).replace('.', ',')} segundo. Mais uma.\u201D`) : acaba();
      };
      ev({ rfx() {} });
    };
    const acaba = () => {
      const m = soma / 3, s = (m / 1e3).toFixed(2).replace('.', ',');
      m < 420 ? libera('Reflexo de piloto', `Média de ${s} segundo. \u201CDescansado, hein? Leve um vale-almoço do comando.\u201D`, 0, 60)
        : m < 800 ? libera('Tudo certo', `Média de ${s} segundo. \u201CPode seguir. Tome uma água.\u201D`)
        : libera('Está com sono', `Média de ${s} segundo. \u201CPare no próximo posto e tome um café. Hoje é só conselho.\u201D`);
    };
    roda('\u201CQueremos ver se você está descansado. Toque assim que a luz ficar verde.\u201D');
  }
  // conversa: de onde vem, o que leva, para onde vai
  function conversa() {
    titulo('Conversa com o policial');
    const f = o.fr && o.fr.st ? o.fr : null, O = f && X.nomes && X.nomes(f);
    if (!O) return op_('\u201CBoa tarde. Está vazio? Indo para onde?\u201D', [
      SAB('Vazio, procurando frete', () => libera('Boa sorte', '\u201CO movimento está bom na Sadia e na Copérdia. Vá com Deus.\u201D')),
      SAB('Passeando com o caminhão', () => libera('Cada um com seu gosto', 'O policial riu e mandou seguir.')),
      SAB('Não é da sua conta', () => documentos()),
    ]);
    const P = [['\u201CO que o senhor leva aí?\u201D', O.c, O.oc], ['\u201CCarregou onde?\u201D', O.a, O.oa], ['\u201CE vai descarregar onde?\u201D', O.b, O.ob]];
    let i = 0;
    const faz = av_ => op_((av_ || '') + P[i][0], [[P[i][1], () => (ef('encaixa'), ++i < 3 ? faz('\u201CCerto.\u201D ') : libera('História confere', pick_(['\u201CBate com a nota. Boa viagem.\u201D', '\u201CMeu pai também puxava isso. Vá com calma.\u201D', '\u201CTudo certo. Cuidado com a serra.\u201D'])))],
      ...P[i][2].slice(0, 2).map(n => [n, () => (ef('erro'), diz('A história não bateu com a nota.', 4), documentos())])]);
    faz('\u201CBoa tarde.\u201D ');
  }
  function documentos() {
    const carga = pesado(X.C) && o.fr && o.fr.st,
      D = [
        ['cnh', 'CNH', 'Categoria E'],
        ['crlv', 'Documento do caminh\u00e3o', 'CRLV do ano'],
        ...(carga ? [['nota', 'Nota fiscal da carga', `${nt(o.fr.t)}`]] : []),
        ['rev', 'Recibo do posto', 'Diesel e caf\u00e9'],
        ['foto', 'Foto da fam\u00edlia', 'Vai no quebra-sol'],
      ],
      P = { cnh: 'Boa tarde. A sua carteira de motorista, por favor.', crlv: 'Agora o documento do caminh\u00e3o.', nota: 'E a nota fiscal da carga?' },
      F = ['cnh', 'crlv', ...(carga ? ['nota'] : [])];
    let i = 0,
      erros = 0;
    X.pausa(1);
    const pede = (aviso = '') => {
      topo(po.mv ? TIPO[po.tp].n : 'Base da PRF', 'Documentos', null);
      const L = [...D].sort(() => R() - 0.5);
      folha(`<p>${aviso}\u201C${P[F[i]]}\u201D</p>${L.map(d => `<button class="it" id="dc_${d[0]}" style="padding:12px"><div><b>${d[1]}</b><small>${d[2]}</small></div></button>`).join('')}`);
      const h = {};
      for (const d of D)
        h['dc_' + d[0]] = () => {
          if (d[0] != F[i]) return (erros++, ef('erro'), pede(d[0] == 'foto' ? '\u201CBonita fam\u00edlia, mas n\u00e3o \u00e9 isso.\u201D ' : '\u201CEsse n\u00e3o.\u201D '));
          (ef('encaixa'), i++);
          D.splice(D.indexOf(d), 1);
          i < F.length ? pede() : bafometro();
        };
      ev(h);
    };
    pede();
  }
  // segure para soprar: o ar tem de sair firme ate encher a barra
  function bafometro(fala, fimB) {
    titulo('Baf\u00f4metro');
    folha(
      `<p id="bft">${fala || '\u201CTudo certo com os documentos. Agora sopre aqui, sem parar, at\u00e9 apitar.\u201D'}</p><div style="margin:12px auto;width:min(240px,70vw);padding:14px;border-radius:14px;background:#1b2225;border:3px solid #3a464b"><div id="bfv" style="background:#b9c7a0;color:#1d2618;font:800 40px/1.1 'Barlow Condensed',sans-serif;text-align:center;border-radius:6px;padding:10px">PRONTO</div><div class="br" style="margin:12px 0 0;height:14px"><i id="bfb" style="width:0%"></i></div></div><div class="pe"><button id="bfs" class="p big w" style="min-height:64px;touch-action:none">Segure para soprar</button></div>`,
    );
    let on = 0,
      v = 0,
      fim = 0,
      ap = 0;
    const e = q => document.getElementById(q),
      b = e('bfs'),
      solta = () => {
        if (!on || fim) return;
        on = 0;
        v < 1 && ((v = 0), ef('erro'), (e('bfv').textContent = 'FALHOU'), (e('bft').textContent = '\u201CParou antes da hora. Encha o peito e sopre de novo.\u201D'), (e('bfb').style.width = '0%'));
      };
    b.onpointerdown = z => (z.preventDefault(), b.setPointerCapture && b.setPointerCapture(z.pointerId), fim ? (fim = 2) : ((on = 1), (e('bfv').textContent = 'SOPRE')));
    b.onpointerup = b.onpointercancel = solta;
    ev({
      bfs() {
        fim == 2 && (parou(), fimB ? fimB() : vistoria());
      },
    });
    parou();
    seg = setInterval(() => {
      if (!e('bfb')) return parou();
      if (!on || fim) return;
      ((v += 0.05 / 3.6), (ap -= 0.05) < 0 && ((ap = 0.4), ef('spray', { dur: 0.45 })));
      e('bfb').style.width = Math.min(100, v * 100) + '%';
      if (v >= 1) {
        ((fim = 1), (on = 0), ef('moeda'));
        e('bfv').textContent = '0,00 mg/L';
        e('bft').textContent = fimB ? 'O aparelho apitou.' : '\u201CZerado. Muito bem. Vou s\u00f3 dar uma volta no caminh\u00e3o.\u201D';
        setTimeout(() => e('bfs') && (b.textContent = 'Continuar'), 350);
      }
    }, 50);
  }
  /* mostra a vistoria do policial */
  function vistoria() {
    const c = X.C,
      L = luzes(c),
      e = excesso(),
      it = [
        ['Luzes', L.length ? `${L.length} queimada${L.length > 1 ? 's' : ''}` : 'Certas', L.length ? 130 : 0],
        ['Pneus', pega.pneu(c) < 0.25 ? 'Carecas' : 'Bons', pega.pneu(c) < 0.25 ? 195 : 0],
        ['Freio', pega.lona(c) < 0.2 ? 'Lona no fim' : 'Bom', pega.lona(c) < 0.2 ? 195 : 0],
        ...(pesado(c) && o.fr && o.fr.st ? [['Nota e peso', e ? `${nt(e)} a mais` : 'Certos', e ? 180 + e * 260 : 0]] : []),
        ...(po.vel ? [['Velocidade', `${po.vel} km/h`, 195]] : []),
      ],
      t0 = it.reduce((a, i) => a + i[2], 0),
      // a primeira irregularidade fica só na conversa, menos excesso de peso e velocidade
      av1 = t0 && !X.S.prf && !e && !po.vel,
      t = av1 ? 0 : t0;
    t0 && (X.S.prf = 1);
    po.st = 3;
    X.pausa(1);
    topo(po.mv ? TIPO[po.tp].n : 'Base da PRF', c.nome, null);
    folha(
      `<h2>${t ? `Multa de ${din(t)}` : av1 ? 'Só advertência desta vez' : 'Tudo em ordem'}</h2>${it.map(i => `<div class="ln"><span>${i[0]}</span><b class="${i[2] ? 'no' : 'ok'}">${i[1]}${i[2] && !av1 ? `, ${din(i[2])}` : ''}</b></div>`).join('')}<div class="pe"><button id="gp" class="p big w">${t ? 'Pagar e seguir' : 'Seguir viagem'}</button></div>`,
    );
    ev({
      gp() {
        (t && (cobra(t, 'mu'), ef('moeda')), e && transborda(), volta(), X.guarda());
        diz(t ? 'Resolva isso, ou a PRF multa de novo.' : av1 ? 'Resolva isso. Da próxima vez tem multa.' : 'Boa viagem.', 5);
      },
    });
  }
  const volta = () => (parou(), folha(''), X.pausa(0));

  let nvE = -1;
  function beira(dt, p) {
    av = '';
    if (nvE != nv()) {
      ((nvE = nv()), ajusta());
      for (const k of BAL) bl[k] = { on: R() < 0.6 ? 1 : 0, v: 0, a: 0 };
    }
    if (!obras) {
      if (!X.rua().transito || !X.rua().transito.M) return;
      (OB[nv()] ? (obras = OB[nv()]) : monta(), novaBlitz());
    }
    const pk = k => {
      const [x, z] = W(k, 0);
      return hy(p.x - x, p.z - z);
    };
    // balança
    if (pesado(X.C) && bl)
      for (const k of BAL) {
        const d = pk(k),
          b = bl[k];
        if (d > 200) b.v = b.a = 0;
        else if (d < 135 && !b.a && !b.v) ((b.a = 1), diz(b.on ? 'Balança aberta: passe a até 40 km/h.' : 'Balança fechada hoje. Pode seguir.', 5));
        if (b.on && d < 135 && b.a == 1 && !b.v) av = 'Balança: até 40 km/h';
        if (d < 7 && !b.v) ((b.v = 1), b.on && passaBalanca(p));
      }
    // polícia
    talvezBlitz(p);
    if (po) {
      const d = hy(p.x - po.x, p.z - po.z),
        ind = p.hx * (po.x - p.x) + p.hz * (po.z - p.z);
      po.t += dt;
      (po.mv ? mv.L : obras.luz).forEach((l, i) => (l.visible = ((po.t * 5) | 0) % 2 == i % 2));
      if (po.st == 0 && d < 165 && ind > 0 && p.naPista) {
        const c = X.C,
          t = W(po.k, 0)[2];
        if (po.mv && p.hx * t.x * po.d0 + p.hz * t.z * po.d0 < 0) return null;
        po.d = p.hx * t.x + p.hz * t.z > 0 ? 1 : -1;
        [po.x, po.z] = W(po.k, BLZ_LAT * po.d);
        // mandam parar um em cada tres, na blitz e na base
        if (R() < PARA) ((po.st = 1), ef('buzina', { tipo: 'ohv', dur: 0.25, g: 0.5 }), diz(po.mv ? TIPO[po.tp].d : 'PRF: encoste e pare embaixo da cobertura.', 7));
        else ((po.st = 2), diz(po.mv ? pick_(['O policial fez sinal para seguir. Passe devagar.', 'Pararam o carro da frente. Pode seguir, devagar.', 'O policial reconheceu o caminhão e acenou. Siga devagar.', 'A blitz está cheia e mandaram você passar. Devagar.']) : `Base da PRF à frente. O limite é ${LIMITE} km/h.`, 4));
      }
      if (po.st > 0 && po.st < 3 && d < 90 && Math.abs(p.v) * 3.6 > LIMITE + 7 && !po.vel) {
        po.vel = Math.round(Math.abs(p.v) * 3.6);
        po.st == 2 && (ef('erro'), diz(`Radar: ${po.vel} km/h. Multa de ${din(cobra(195, 'mu'))}.`, 5));
      }
      if (po.st == 1) {
        av = po.mv ? TIPO[po.tp].n + ': encoste à direita' : 'Encoste na base da PRF';
        if (d < 26 && Math.abs(p.v) < 0.7) return { t: 'Falar com o policial', f: abordagem };
        if (d > 45 && ind < 0) ((po.st = 3), ef('erro'), diz(`Você furou a fiscalização. Multa de ${din(cobra(585, 'mu'))}.`, 7));
      }
      (po.st || (po.mv && ind < 0)) && d > 380 && novaBlitz();
      po && po.mv && d > 700 && novaBlitz();
    }
    return null;
  }

  /* ---------- consertar na estrada ---------- */
  const PASSOS = {
    pneu: [
      ['Calce as rodas e suba no macaco', 'Segure para levantar', 'catraca'],
      ['Solte as porcas', 'Segure para soltar', 'solta'],
      ['Coloque o estepe', 'Segure para encaixar', 'encaixa'],
      ['Aperte as porcas em cruz', 'Segure para apertar', 'chave'],
    ],
    ar: [
      ['Siga o chiado até achar o rasgo', 'Segure para procurar', 'spray'],
      ['Corte o pedaço rasgado', 'Segure para cortar', 'lixa'],
      ['Ponha a emenda e aperte', 'Segure para apertar', 'chave'],
    ],
    ferve: [
      ['Espere o motor esfriar', 'Segure para esperar', 'spray'],
      ['Abra a tampa com um pano, devagar', 'Segure para abrir', 'solta'],
      ['Complete a água', 'Segure para despejar', 'f_agua'],
    ],
  };
  const parou = () => seg && (clearInterval(seg), (seg = null));
  function socorro() {
    const c = X.C,
      t = q.t,
      T = tab(c),
      temE = (c.este ?? 1) > 0,
      pode = t != 'junta' && !q.ruim && !(t == 'pneu' && !temE),
      g = Math.round((260 * Math.max(0.6, fp(c)) + (t == 'junta' ? 900 * fp(c) : t == 'pneu' ? T.pneu[1] / 6 : 0)) / 10) * 10;
    X.pausa(1);
    topo(NOMEQ[t], c.nome, volta);
    folha(
      `<h2>${NOMEQ[t]}</h2><p>${
        {
          pneu: temE ? 'Você tem um estepe. Depois de usar, compre outro no posto.' : 'Você já usou o estepe. Só o guincho resolve.',
          ar: 'Sem ar, a mola trava as rodas. Dá para emendar a mangueira aqui.',
          ferve: 'Nunca abra o radiador quente. Espere esfriar e complete a água.',
          junta: 'O motor não roda assim.',
        }[t]
      }${q.ruim && t == 'pneu' ? ' A roda amassou, o estepe não entra.' : ''}</p><div class="pe g2"><button id="gu" class="l big">Guincho, ${din(g)}</button><button id="co" class="p big"${pode ? '' : ' disabled'}>Consertar aqui</button></div>`,
    );
    let s = 0;
    ev({
      co: () => conserta(0),
      gu(e) {
        if (!s) return ((s = 1), (e.textContent = `Pagar ${din(g)}?`));
        cobra(g, 'so');
        resolve(1);
        const r = X.rua(),
          a = (nv() ? r.LU.postos.map(q => ({ ...q, x: q.px, z: q.pz })) : ['posto0', 'posto1'].map(r.ponto)).sort((x, y) => hy(x.x - q0.x, x.z - q0.z) - hy(y.x - q0.x, y.z - q0.z))[0];
        o.fr && (o.fr.tempo += 60);
        (r.poe(...(nv() ? r.MR.beira(a.x, a.z, 0) : r.beira(a.x, a.z))), volta(), ef('moeda'), diz(`O guincho deixou você no ${a.n}, consertado.`, 6));
      },
    });
  }
  function conserta(i) {
    const P = PASSOS[q.t],
      [tt, bb, som] = P[i];
    topo(NOMEQ[q.t], `Passo ${i + 1} de ${P.length}`, volta);
    folha(`<h2>${tt}</h2><div id="tq"><i style="width:0"></i></div><button id="sgc" class="p big w" style="width:100%">${bb}</button>`);
    const b = document.getElementById('sgc'),
      br = document.querySelector('#tq i');
    let on = 0,
      k = 0,
      u = 0;
    b.onpointerdown = e => (e.preventDefault(), (on = 1));
    b.onpointerup = b.onpointercancel = b.onpointerleave = () => (on = 0);
    b.oncontextmenu = e => e.preventDefault();
    parou();
    seg = setInterval(() => {
      if (!b.isConnected) return parou();
      if (!on) return;
      k += 0.05 / (q.t == 'ferve' && !i ? 3 : 1.4);
      (u -= 0.05) < 0 && ((u = 0.3), ef(som, som == 'spray' ? { dur: 0.25 } : som == 'f_agua' ? { forca: 0.3 } : {}));
      br.style.width = cl(k, 0, 1) * 100 + '%';
      if (k < 1) return;
      parou();
      o.fr && (o.fr.tempo += 8);
      if (i + 1 < P.length) return conserta(i + 1);
      const t = q.t;
      resolve(0);
      (volta(), ef('torque'), diz({ pneu: 'Estepe no lugar. Compre outro quando passar no posto.', ar: 'Mangueira emendada, o ar está subindo.', ferve: 'Água no lugar. Suba com calma.' }[t], 5));
    }, 50);
  }
  function resolve(gu) {
    const c = X.C;
    if (q.t == 'pneu') (gu || (c.este = 0), poe.pneu(c, Math.min(1, pega.pneu(c) * 0.85 + 0.12)));
    if (q.t == 'ar') c.mg = Math.max(c.mg, gu ? 0.9 : 0.6);
    if (q.t == 'ferve' || q.t == 'junta') ((fl(c).agua.n = 1), (X.eng.temp = 85));
    if (q.t == 'junta' && c.p.cabecote != null) ((c.p.cabecote = 0.85), X.atual());
    q = null;
    (efeitos(0, { v: 0 }), X.guarda());
  }

  /* ---------- botão do freio-motor ---------- */
  function botao() {
    if (!pesado(o.c)) return;
    bt = document.createElement('button');
    bt.id = 'fmt';
    bt.textContent = 'Freio motor';
    bt.style.cssText =
      'position:fixed;z-index:4;width:66px;height:50px;min-height:0;padding:2px 6px;border-radius:12px;border:2px solid #efe6d055;background:#0b1c1ed0;color:#efe6d0;font:700 14px/1.05 "Barlow Condensed","Avenir Next",sans-serif;box-shadow:0 4px 12px #0009;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none';
    bt.onpointerdown = e => (e.preventDefault(), liga(!fm));
    document.body.append(bt);
    lugar();
  }
  function liga(v) {
    fm = v ? 1 : 0;
    ef('encaixa');
    if (!bt) return;
    bt.style.background = fm ? '#f5b91f' : '#0b1c1ee0';
    bt.style.color = fm ? '#14100a' : '#f4ead2';
  }
  function lugar() {
    if (!bt) return;
    const g = i => {
        const e = document.getElementById(i),
          r = e && e.getBoundingClientRect();
        return r && r.width ? r : null;
      },
      f = g('q1'),
      t = g('q4') || f;
    // no teclado nao ha pedal na tela: canto direito, com a tecla escrita
    const tc = !f && !!document.querySelector('#pd.tc');
    bt.style.display = (f || tc) && !X.rua().menu ? '' : 'none';
    bt.textContent = tc ? 'Freio motor (B)' : 'Freio motor';
    if (tc) ((bt.style.left = innerWidth - 90 + 'px'), (bt.style.top = innerHeight - 74 + 'px'));
    if (!f) return;
    const deit = innerHeight < 480;
    bt.style.left = (deit ? Math.min(t.left, f.left) - 76 : Math.min(f.left, t.left)) + 'px';
    bt.style.top = (deit ? f.bottom - 58 : Math.min(f.top, t.top) - 60) + 'px';
  }
  addEventListener('keydown', e => o && !e.repeat && e.code == 'KeyB' && !X.rua().menu && !/INPUT|TEXTAREA/.test(e.target.tagName) && pesado(o.c) && liga(!fm));

  /* vapor na frente quando ferve */
  function vapor(dt, p) {
    const on = q && (q.t == 'ferve' || q.t == 'junta');
    if (!on && !fumo) return;
    if (!fumo) {
      const T = X.tex(64, 64, c => {
        const g = c.createRadialGradient(32, 32, 2, 32, 32, 31);
        (c.clearRect(0, 0, 64, 64), g.addColorStop(0, 'rgba(240,244,246,.8)'), g.addColorStop(1, 'rgba(240,244,246,0)'), (c.fillStyle = g), c.fillRect(0, 0, 64, 64));
      });
      fumo = Array.from({ length: 5 }, (_, i) => {
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: T, transparent: true, depthWrite: false, opacity: 0 }));
        ((s.userData.k = i / 5), X.rua().cena.add(s));
        return s;
      });
    }
    const y = X.rua().alto(p.x, p.z);
    for (const s of fumo) {
      s.visible = !!on;
      const k = (s.userData.k = (s.userData.k + dt * 0.6) % 1),
        z = 0.5 + k * 1.6;
      (s.position.set(p.x + p.hx * (p.len / 2 + 0.1) - p.hz * (s.id % 3 - 1) * 0.4, y + 1.1 + k * 1.6, p.z + p.hz * (p.len / 2 + 0.1) + p.hx * (s.id % 3 - 1) * 0.4), s.scale.set(z, z, 1));
      s.material.opacity = 0.5 * Math.sin(k * 3.14);
    }
  }

  /* ---------- revisão ---------- */
  const perto = () => (nv() ? [...X.rua().LU.postos, ...X.rua().LU.borrs, ...X.rua().LU.ofics] : ['posto0', 'posto1'].map(X.rua().ponto)).some(a => {
    return hy(a.x - X.rua().pos.X, a.z - X.rua().pos.Z) < (nv() ? 44 : 32);
  });
  function revisao(sai, aviso = '') {
    const c = X.C,
      T = tab(c),
      na = X.naRua(),
      ok = !na || perto(),
      L = luzes(c),
      it = [
        ['pneu', 'Pneus', pega.pneu(c), T.pneu[2]],
        ['lona', 'Lona de freio', pega.lona(c), T.lona[2]],
        ['oleo', 'Óleo do motor', pega.oleo(c), T.oleo[1]],
        ...(pesado(c) ? [['mg', 'Mangueiras de ar', pega.mg(c), T.mg]] : []),
      ],
      est = (k, v) => `${pc(v)}${c.qp && c.qp[k] ? (c.qp[k] == 'p' ? ', paralela' : ', usada') : ''}${v < 0.3 ? '. Trocar logo' : ''}`,
      bar = v => `<div class="br"><i style="width:${cl(v, 0, 1) * 100}%;background:${v < 0.3 ? 'var(--no,#c2402a)' : v < 0.55 ? '#d99a1c' : 'var(--vd)'}"></i></div>`,
      h = {};
    topo('Revisão', c.nome, sai);
    folha(
      `${aviso}${ok ? '' : '<p>Para trocar peça, pare em um posto ou volte para a base.</p>'}${it
        .map(([k, n, v, p]) => `<button class="it" id="rv_${k}" style="padding:12px"${ok ? '' : ' disabled'}><div style="flex:1"><b>${n}</b><small>${est(k, v)}</small>${bar(v)}</div><b>${k == 'mg' ? '' : 'de '}${din(p)}</b></button>`)
        .join('')}<button class="it" id="rv_luz" style="padding:12px"${ok && L.length ? '' : ' disabled'}><div><b>Luzes</b><small>${L.length ? `${L.length} queimada${L.length > 1 ? 's' : ''}. A polícia multa.` : 'Todas acesas'}</small></div><b>${L.length ? din(T.luz * L.length) : ''}</b></button><button class="it" id="rv_agua" style="padding:12px"${ok && fl(c).agua.n < 0.9 ? '' : ' disabled'}><div><b>Água do radiador</b><small>${fl(c).agua.n < 0.62 ? 'Baixa, ferve na subida' : fl(c).agua.n < 0.9 ? 'Um pouco baixa' : 'No nível'}</small></div><b>${fl(c).agua.n < 0.9 ? din(T.agua) : ''}</b></button><button class="it" id="rv_este" style="padding:12px"${ok && (c.este ?? 1) < 1 ? '' : ' disabled'}><div><b>Estepe</b><small>${(c.este ?? 1) < 1 ? 'Sem estepe' : 'Cheio e no lugar'}</small></div><b>${(c.este ?? 1) < 1 ? din(T.este) : ''}</b></button>${mesHtml()}`,
    );
    const paga = (v, f) => () => {
      if (!pode(X.S, v)) return diz(sem_(X.S, din), 5);
      (cobra(v, 'ma'), f(), X.atual(), X.guarda(), ef('torque'), revisao(sai));
    };
    for (const k of ['pneu', 'lona', 'oleo']) h['rv_' + k] = () => escolhe(k, sai);
    h.rv_mg = paga(T.mg, () => poe.mg(c, 1));
    h.rv_luz = paga(T.luz * L.length, () => L.forEach(k => (rl(c).el.lam[k] = 1)));
    h.rv_agua = paga(T.agua, () => (fl(c).agua = { ...fl(c).agua, n: 1, q: 1 }));
    h.rv_este = paga(T.este, () => (c.este = 1));
    ev(h);
  }
  function escolhe(k, sai) {
    const c = X.C,
      P = tab(c)[k],
      nm = { pneu: 'Pneus', lona: 'Lona de freio', oleo: 'Óleo do motor' }[k],
      n3 = k == 'pneu' ? ['Novos, originais', 'Recapados', 'Usados'] : k == 'oleo' ? ['Óleo original', 'Óleo paralelo'] : ['Original', 'Paralela', 'Usada'],
      d3 = ['Dura mais.', 'Mais barato, gasta quase no dobro da velocidade.', k == 'pneu' ? 'Já vem gasto e fura mais.' : 'Já vem gasta e acaba logo.'],
      h = {};
    topo(nm, bolso(X.S, din), () => revisao(sai));
    folha(P.map((p, i) => `<button class="it" id="es${i}" style="padding:12px"><div><b>${n3[i]}</b><small>${d3[i]}</small></div><b>${din(p)}</b></button>`).join(''));
    P.forEach((p, i) => {
      h['es' + i] = () => {
        if (!pode(X.S, p)) return diz(sem_(X.S, din), 5);
        (cobra(p, 'ma'), k == 'pneu' && delete c.pnt, poe[k](c, [1, 0.92, 0.6][i]), marcaPeca(c, k, G3[i][0], P[0]), X.atual(), X.guarda(), ef('torque'), revisao(sai, `<p><b>${nm}: feito.</b></p>`));
      };
    });
    ev(h);
  }

  /* ---------- contas do dono ---------- */
  const LIN = [
      ['di', 'Diesel'],
      ['ma', 'Peças e óleo'],
      ['so', 'Socorro'],
      ['mu', 'Multas'],
      ['ip', 'IPVA e seguro'],
    ],
    soma = x => LIN.reduce((a, [k]) => a + (x[k] || 0), 0),
    ln = (a, b, z = '') => `<div class="ln"><span>${a}</span><b class="${z}">${b}</b></div>`;
  function mesHtml() {
    const d = V(),
      x = d && d.mes;
    if (!x) return '';
    const l = (x.re || 0) - soma(x);
    return `<div class="sec">Contas do mês, ${x.n || 0} de ${FRETES_MES} fretes</div>${ln('Recebeu', din(din0(x.re || 0)))}${LIN.filter(([k]) => x[k] >= 1)
      .map(([k, n]) => ln(n, '- ' + din(din0(x[k]))))
      .join('')}${ln('Lucro', `${din0(l) < 0 ? '- ' : ''}${din(Math.abs(din0(l)))}`, din0(l) < 0 ? 'no' : 'ok')}`;
  }
  /* chamado na entrega: devolve o resumo do frete e fecha o mês quando chega a hora */
  function fechaFrete(f, paga) {
    const d = V(),
      c = X.C,
      x = f.cx || {};
    d.mes = d.mes || { n: 0 };
    d.mes.re = (d.mes.re || 0) + paga;
    d.mes.n = (d.mes.n || 0) + 1;
    const gs = soma(x) + (x.ds || 0) - (x.ma || 0),
      l = paga - gs;
    let h = `<div class="sec">Quanto sobrou deste frete</div>${ln('Recebeu', din(paga))}${[...LIN.filter(i => i[0] != 'ma'), ['ds', 'Desgaste de pneu, lona e óleo']]
      .filter(([k]) => x[k] >= 1)
      .map(([k, n]) => ln(n, '- ' + din(din0(x[k]))))
      .join('')}${ln('Lucro', `${din0(l) < 0 ? '- ' : ''}${din(Math.abs(din0(l)))}`, din0(l) < 0 ? 'no' : 'ok')}`;
    if (d.mes.n >= FRETES_MES) {
      const at = d.at;
      d.at = null;
      cobra(Math.round((X.preco(c.mod) * 0.006) / 10) * 10, 'ip');
      d.at = at;
      const t = mesHtml();
      h += t.replace(/<div class="sec">.*?<\/div>/, '<div class="sec">Fechou o mês</div>');
      d.mesA = d.mes;
      d.mes = { n: 0 };
    }
    return h;
  }

  /* ---------- cliente que volta reclamando ---------- */
  function garantia(c, nomeP) {
    if (c.dono != 'cliente' || !c.qp) return;
    const L = Object.keys(c.qp).filter(k => R() < (c.qp[k] == 'u' ? 0.5 : 0.2));
    if (!L.length) return;
    const k = L[(R() * L.length) | 0];
    (X.S.recl = X.S.recl || []).push({ cli: c.ped.cli, nome: c.nome, pc: nomeP(k), g: c.qp[k], v: Math.max(40, c.qo[k] || 100), em: X.S.feitos + 1 + ((R() * 3) | 0) });
  }
  const temReclama = () => (X.S && X.S.recl ? X.S.recl.findIndex(r => r.em <= X.S.feitos) : -1);
  function reclama(sai) {
    const S = X.S,
      i = temReclama(),
      r = S.recl[i];
    if (!r) return sai();
    const us = r.g == 'u',
      p2 = Math.round((r.v * 0.62) / 5) * 5,
      fim = t => (S.recl.splice(i, 1), X.guarda(), sai(), diz(t, 6));
    topo('Cliente voltou', r.nome, null);
    folha(
      `<h2>${r.cli} voltou reclamando</h2><p>“A peça ${us ? 'usada' : 'paralela'} que você pôs não durou nada: ${r.pc.toLowerCase()}.”</p><button class="it" id="rc0" style="padding:12px"><div><b>Trocar pela original</b><small>De graça para o cliente. Não volta mais.</small></div><b>${din(r.v)}</b></button><button class="it" id="rc1" style="padding:12px"><div><b>Pôr outra paralela</b><small>Pode voltar de novo.</small></div><b>${din(p2)}</b></button><button class="it" id="rc2" style="padding:12px"><div><b>Não dar garantia</b><small>Você perde ${us ? '3 estrelas' : '2 estrelas'}.</small></div></button>`,
    );
    const pg = v => (S.m < v ? (diz('Falta dinheiro.', 3), 0) : ((S.m -= v), X.grana(), ef('moeda'), 1));
    ev({
      rc0: () => pg(r.v) && ((S.fama += 1), fim(`${r.cli} gostou da garantia e vai recomendar você.`)),
      rc1() {
        if (!pg(p2)) return;
        R() < 0.4 && S.recl.push({ ...r, g: 'p', em: S.feitos + 2 });
        fim(`${r.cli} levou o carro, desconfiado.`);
      },
      rc2: () => ((S.fama = Math.max(0, S.fama - (us ? 3 : 2))), ef('erro'), fim(`${r.cli} saiu falando mal da oficina.`)),
    });
  }

  return {
    m,
    poeEstado: (c, a, b) => ((rl(c).sus.pneu = a), (ch(c).lona = b), (fl(c).oleo.q = b)),
    tab, cobra,
    set taxa(v) { o_taxa = v; },
    poePneu: poe.pneu,
    trocaPneu: (c, q) => (poe.pneu(c, q), marcaPeca(c, 'pneu', '', 0)),
    estado: c => [pega.pneu(c), pega.lona(c), pega.oleo(c)],
    // caminhao da frota: gasto por viagem, precos e revisao
    roda(c, km, k = 1) {
      poe.pneu(c, Math.max(0.04, pega.pneu(c) - (km / 950) * k));
      const l = Math.max(0.04, pega.lona(c) - (km / 380) * k);
      poe.lona(c, l);
      fl(c).oleo.q = Math.max(0.05, fl(c).oleo.q - km / 420);
      for (const q in c.p) c.p[q] = Math.max(0.2, c.p[q] - (km / 900) * k);
    },
    custoPneu: c => Math.round(tab(c).pneu[0] / 60) * 10,
    custoRevisao(c) {
      const t = tab(c);
      return (pega.pneu(c) < 0.6 ? t.pneu[0] : 0) + (pega.lona(c) < 0.6 ? t.lona[0] : 0) + (pega.oleo(c) < 0.6 ? t.oleo[0] : 0);
    },
    renova(c) {
      for (const q of ['pneu', 'lona', 'oleo']) pega[q](c) < 0.6 && poe[q](c, 1);
    },
    revisao,
    fechaFrete,
    garantia,
    temReclama,
    reclama,
    quebra,
    get fm() {
      return fm && o ? 1 : 0;
    },
    set fm(v) {
      liga(v);
    },
    get av() {
      return q ? NOMEQ[q.t] + ': encoste' : av;
    },
    get q() {
      return q;
    },
    get po() {
      return po;
    },
    get bl() {
      return bl;
    },
    get BAL() {
      return BAL;
    },
    get PRF() {
      return PRF;
    },
    W,
    novaBlitz,
    /* meu: veículo do jogador, com desgaste, quebra e fiscalização */
    entra(c, meu) {
      this.sai();
      o = { c, meu, fr: null };
      q = null;
      ult = 0;
      av = '';
      q0 = {};
      bl = {};
      ((obras = null), (nvE = -1));
      efeitos(0, { v: 0 });
      botao();
    },
    abordagem,
    montaBlitz,
    apressa: () => (X.S.blzm = 1e9),
    get blitz() {
      return po && po.mv ? [Math.round(po.x), Math.round(po.z), po.d0] : null;
    },
    sai() {
      mv && (mv.g.visible = false);
      (parou(), bt && bt.remove(), (bt = null), (fm = 0), (o = null), (q = null), (po = null));
      fumo && fumo.forEach(s => (s.visible = false));
    },
    diesel(v) {
      o && o.meu && anota('di', v);
    },
    /* uma vez por quadro. Devolve o botão que deve aparecer */
    passo(dt, p) {
      if (!o) return null;
      (tB -= dt) < 0 && ((tB = 0.4), lugar());
      if (!o.meu) return null;
      q0 = p;
      o.fr = V() && V().at && p.fr ? V().at : null;
      (tM += p.dist);
      ult += p.dist / 1e3;
      ac += p.dist / 1e3;
      o.cal = (o.cal || 0) + p.calor;
      o.arr = (o.arr || 0) + p.arrasta * dt;
      if (ac > 0.05) {
        gasta(o.c, ac, { ...p, calor: o.cal, arr: o.arr });
        sorteiaQ(o.c, ac, { ...p, vkm: ult });
        ac = o.cal = o.arr = 0;
      }
      efeitos(dt, p);
      vapor(dt, p);
      const b = beira(dt, p);
      if (q && Math.abs(p.v) < 0.6) {
        if (p.lado >= 3.1 || p.fora || q.t == 'junta' || q.tr) return { t: 'Resolver: ' + NOMEQ[q.t].toLowerCase(), f: socorro };
        return { t: 'Encoste mais no acostamento', f: () => diz('Tire o caminhão da pista antes de descer.', 3) };
      }
      return b;
    },
  };
}

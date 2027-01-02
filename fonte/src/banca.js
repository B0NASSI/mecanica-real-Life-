import { caixaLeve } from './leve.js';
import { caixaPx } from './px.js';
import * as THREE from 'three';
import { PRECO, INJ, DIESEL, TURBO, V24, NCIL } from './dados.js';
import { real, DENT, rl, ATROPELA, CARDA, NG, nomeR, folgaOk, VENTEL, luz, PREL, revisao } from './real.js';
import { criaCambio } from './cambio3d.js';
import { CAMBIO } from './pista.js';
import { pode, sem_ } from './banco.js';

const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
const PI = Math.PI;
const R = Math.random;
const pick = a => a[(R() * a.length) | 0];
const $ = i => document.getElementById(i);
const nb = (v, d = 1) => v.toFixed(d).replace('.', ',');
const FT = '"Barlow Condensed","Avenir Next",sans-serif';
function criaReal(X) {
  let { ef: ef, diz: diz, folha: folha, topo: topo, ev: ev, din: din, dois: dois } = X,
    pr = (k, m = 1) => Math.max(4, Math.round(((PRECO['#' + k.replace(/\d+$/, '')] || 60) * X.fator(X.C) * m) / 5) * 5),
    paga = p => (!pode(X.S, p) ? (diz(sem_(X.S, din), 5), 0) : ((X.S.m -= p), (X.C.gasto = (X.C.gasto || 0) + p), ef('moeda'), 1)),
    ln = (a, b, ok) => `<div class="ln"><span>${a}</span><b class="${ok == null ? '' : ok ? 'ok' : 'no'}">${b}</b></div>`,
    tq = '<div id="tq"><i style="width:0"></i></div>',
    btn = t => `<button id="sg" class="p big" style="width:100%">${t}</button>`,
    est = v => (v >= 0.85 ? 'Em ordem' : v >= 0.6 ? 'Em bom estado' : v >= 0.4 ? 'No limite' : v >= 0.2 ? 'Ruim' : 'No fim da vida'),
    D = { t: '' };
  function segure(d, som, ok, a = {}) {
    let k = 0,
      u = 0;
    X.hold({
      el: $('sg'),
      on: 0,
      passo(dt) {
        if (((D.seg = this.on), !this.on)) return;
        ((k += dt / d), (u -= dt), u < 0 && ((u = a.cada || 0.25), som && ef(som, a.o)));
        let b = $('tq');
        (b && (b.firstChild.style.width = cl(k, 0, 1) * 100 + '%'),
          (D.k = cl(k, 0, 1)),
          a.anda && a.anda(D.k, dt),
          k >= 1 && (X.seg(null), X.prende(), (D.seg = 0), ok()));
      },
      solta() {
        if (a.guarda) return;
        ((k = u = 0), (D.k = 0));
        let b = $('tq');
        b && (b.firstChild.style.width = 0);
      },
    });
  }
  let NC = 40,
    NV = 20;
  function correiaFora() {
    let c = X.C;
    if (!real(c) || !DENT(c.t)) return '';
    let d = rl(c).dent;
    d.solta = { cam: pick([-4, -3, -2, 2, 3, 4]) + (d.d || 0), vir: pick([-2, -1, 0, 1]) };
    let s = d.rot
      ? `A correia dentada est\xE1 arrebentada.${d.emp ? ' Bateu pist\xE3o com v\xE1lvula: olhe o cabe\xE7ote.' : ATROPELA(c.t) ? '' : ' Nesse motor o pist\xE3o n\xE3o alcan\xE7a a v\xE1lvula.'}`
      : `Correia dentada: ${est(d.v).toLowerCase()}. ${d.d ? 'As marcas n\xE3o batiam: o comando estava fora do ponto.' : 'As marcas estavam certas.'}`;
    return ((d.sab = 1), s);
  }
  function dentada(ok, volta) {
    let c = X.C,
      d = rl(c).dent;
    d.solta = d.solta || { cam: d.d || 0, vir: 0 };
    let qual = Math.abs(d.solta.cam) ? 'cam' : 'vir',
      s = d.solta,
      pn = pr('dent'),
      tela = () => {
        X.seg(null);
        let al = !s.cam && !s.vir;
        (topo('Correia dentada', 'P\xF4r o comando no ponto', volta),
          folha(
            `<h2>${al ? 'Marcas alinhadas' : 'Alinhe as duas marcas'}</h2><p>${al ? 'Comando e virabrequim no ponto. Agora coloque a correia.' : 'Arraste no desenho para girar a engrenagem at\xE9 a marca branca encostar na seta amarela.'}</p><div class="g2"><button id="qc" class="${qual == 'cam' ? 'on' : 'l'}">Comando ${s.cam ? '' : '\u2713'}</button><button id="qv" class="${qual == 'vir' ? 'on' : 'l'}">Virabrequim ${s.vir ? '' : '\u2713'}</button></div><div class="pe g2">${d.rot ? '' : `<button id="mc" class="${d.v >= 0.5 ? 'p' : 'l'}">Mesma correia (${est(d.v).toLowerCase()})</button>`}<button id="nc" class="${d.v < 0.5 || d.rot ? 'p' : 'l'} ${d.rot ? 'w big' : ''}">Correia nova, ${din(pn)}</button></div>`,
          ),
          X.painel(210),
          (D = {
            t: 'dent',
            s: s,
            get q() {
              return qual;
            },
            ac: 0,
            cor: 0,
          }),
          ev({
            qc() {
              ((qual = 'cam'), tela());
            },
            qv() {
              ((qual = 'vir'), tela());
            },
            mc() {
              poe();
            },
            nc: dois(`Gastar ${din(pn)}?`, () => {
              paga(pn) && ((d.v = 1), (d.rot = 0), X.guarda(), poe());
            }),
          }));
      };
    D.muda = 0;
    let poe = () => {
        (topo('Correia dentada', 'Esticar', tela),
          X.aperta2('Esticar a correia', 'Gire o tensor at\xE9 a faixa verde. Frouxa pula dente, esticada demais ronca.', () => {
            (X.guarda(), gira2());
          }),
          X.painel(190),
          (D = { t: 'dent', s: s, q: '', cor: 1, ac: 0 }));
      },
      gira2 = () => {
        (topo('Correia dentada', 'Conferir', tela),
          folha(
            `<h2>Duas voltas na m\xE3o</h2><p>Gire o motor duas voltas e veja se as marcas voltam para as setas.</p>${tq}${btn('Segure para girar')}`,
          ),
          X.painel(190),
          (D = { t: 'dent', s: s, q: '', cor: 1, ac: 0 }),
          segure(
            2.2,
            'chave',
            () => {
              let e = s.cam - s.vir;
              ((D.vo = 0),
                e
                  ? (ef('erro'),
                    folha(
                      `<h2>As marcas n\xE3o bateram</h2><p>O comando ficou ${Math.abs(e)} dente${Math.abs(e) > 1 ? 's' : ''} fora. ${Math.abs(e) > 2 && ATROPELA(c.t) ? 'Se der a partida assim, entorta v\xE1lvula.' : 'Assim o motor fica fraco ou nem pega.'}</p><div class="g2"><button id="rf" class="p big">Refazer</button><button id="lx" class="l big">Deixar assim</button></div>`,
                    ),
                    X.painel(190),
                    ev({ rf: tela, lx: fim }))
                  : (ef('torque'), fim()));
            },
            {
              guarda: 1,
              cada: 0.35,
              anda(k) {
                D.vo = k * 4 * PI;
              },
            },
          ));
      },
      fim = () => {
        ((d.d = s.cam - s.vir), delete d.solta, (d.rot = 0), d.d || delete d.sab, X.guarda(), X.semPainel(), X.atual(), ok(d.d));
      };
    ((D = {}), tela(), (D.tela = tela));
  }
  function engren(x, cx, cy, r, n, a, cor) {
    (x.save(), x.translate(cx, cy), x.rotate(a), (x.fillStyle = cor), x.beginPath());
    for (let i = 0; i < n; i++)
      for (let [k, q] of [
        [0, -3],
        [0.3, -3],
        [0.42, 2.5],
        [0.62, 2.5],
        [0.75, -3],
      ]) {
        let t = ((i + k) / n) * 2 * PI;
        x.lineTo(Math.cos(t) * (r + q), Math.sin(t) * (r + q));
      }
    (x.fill(), (x.fillStyle = '#4a5354'));
    for (let i = 0; i < 5; i++)
      (x.beginPath(), x.arc(Math.cos(i * 1.2566) * r * 0.55, Math.sin(i * 1.2566) * r * 0.55, r * 0.17, 0, 7), x.fill());
    ((x.fillStyle = '#1b2420'),
      x.beginPath(),
      x.arc(0, 0, r * 0.2, 0, 7),
      x.fill(),
      (x.fillStyle = '#fff'),
      x.beginPath(),
      x.moveTo(-3.5, -r + 13),
      x.lineTo(3.5, -r + 13),
      x.lineTo(0, -r - 1),
      x.fill(),
      x.restore());
  }
  function desDent(x, w, h) {
    let s = D.s,
      vo = D.vo || 0,
      rc = h * 0.235,
      rv = rc / 2,
      cx = w * 0.5,
      yc = h * 0.34,
      yv = h * 0.8,
      cam = (s.cam / NC) * 2 * PI + vo / 2,
      vir = (s.vir / NV) * 2 * PI + vo,
      tx = cx - rc * 0.95,
      ty = h * 0.6;
    (D.cor &&
      ((x.strokeStyle = '#64706f'),
      (x.lineWidth = 8),
      x.setLineDash([5, 2]),
      x.beginPath(),
      x.arc(cx, yc, rc + 3, PI * 1, PI * 2),
      x.lineTo(cx + rv + 3, yv),
      x.arc(cx, yv, rv + 3, 0, PI),
      x.lineTo(tx + 13, ty + 4),
      x.lineTo(cx - rc - 3, yc),
      x.stroke(),
      x.setLineDash([]),
      (x.fillStyle = '#6d7778'),
      x.beginPath(),
      x.arc(tx, ty, 12, 0, 7),
      x.fill()),
      engren(x, cx, yc, rc, NC, cam, D.q == 'cam' ? '#d2dad8' : '#8d9798'),
      engren(x, cx, yv, rv, NV, vir, D.q == 'vir' ? '#d2dad8' : '#8d9798'),
      (x.fillStyle = '#f0b429'));
    for (let [a, b] of [
      [yc - rc - 6, 0],
      [yv - rv - 6, 1],
    ])
      (x.beginPath(), x.moveTo(cx - 7, a - 9), x.lineTo(cx + 7, a - 9), x.lineTo(cx, a), x.fill());
    ((x.font = `600 13px ${FT}`),
      (x.textAlign = 'left'),
      (x.fillStyle = s.cam || vo ? '#efe6d0' : '#7be08f'),
      x.fillText('Comando', cx + rc + 14, yc + 4),
      (x.fillStyle = s.vir || vo ? '#efe6d0' : '#7be08f'),
      x.fillText('Virabrequim', cx + rc + 14, yv + 4),
      (x.textAlign = 'center'));
  }
  function manual() {
    let c = X.C,
      r = X.reg(c),
      inj = INJ(c.t);
    return [
      ['Compress\xE3o', `${r.comp[0]} a ${r.comp[1]} lb/pol\xB2`],
      ['Diferen\xE7a entre cilindros', DIESEL(c.t) ? 'at\xE9 45 lb/pol\xB2' : 'at\xE9 15 lb/pol\xB2'],
      ['Vazamento de cilindro', 'at\xE9 15%'],
      ...(DIESEL(c.t)
        ? [
            ['Alimenta\xE7\xE3o da bomba', '1,0 a 1,5 bar'],
            ['Abertura dos bicos', r.bico + ' bar'],
            ['In\xEDcio da inje\xE7\xE3o', `${r.ponto}\xB0 antes do ponto morto`],
            ['Folga das v\xE1lvulas', nb(r.valv, 2) + ' mm, motor frio'],
            ...(TURBO(c.t) ? [['Press\xE3o da turbina', c.t == 'sc113' ? '1,2 a 1,35 bar' : '0,8 a 0,95 bar']] : []),
          ]
        : [
            ['V\xE1cuo na lenta', `${r.vac[0]} a ${r.vac[1]} pol`],
            ['Press\xE3o de combust\xEDvel', inj ? '2,5 a 3,0 bar' : '0,17 a 0,25 bar'],
          ]),
      ...(inj ? [['Press\xE3o 10 s depois de desligar', 'acima de 2,0 bar']] : []),
      ['Bateria parada', V24(c.t) ? '24,8 a 25,4 V' : '12,4 a 12,7 V'],
      ['Carga, motor ligado', V24(c.t) ? '27 a 29 V' : '13,5 a 14,5 V'],
      ['\xD3leo na lenta', 'acima de 0,9 bar'],
      ['Queda no aterramento', 'at\xE9 0,2 V'],
    ];
  }
  let combP = 0;
  function gauge(x, cx, cy, r, v, mx, u, dec, verd) {
    ((x.fillStyle = '#f3efe2'),
      x.beginPath(),
      x.arc(cx, cy, r, 0, 7),
      x.fill(),
      (x.lineWidth = 6),
      (x.strokeStyle = '#8a6a2c'),
      x.stroke());
    let A = k => PI * 0.75 + k * PI * 1.5;
    (verd &&
      ((x.strokeStyle = '#2f7d4f55'),
      (x.lineWidth = 8),
      x.beginPath(),
      x.arc(cx, cy, r * 0.8, A(verd[0] / mx), A(verd[1] / mx)),
      x.stroke()),
      (x.fillStyle = x.strokeStyle = '#1b2420'),
      (x.font = `700 12px ${FT}`),
      (x.textAlign = 'center'));
    let nd = mx == 100 ? 25 : 30;
    for (let i = 0; i <= nd; i++) {
      let a2 = A(i / nd),
        g = i % 5 == 0;
      ((x.lineWidth = g ? 2.2 : 1),
        x.beginPath(),
        x.moveTo(cx + Math.cos(a2) * r * 0.92, cy + Math.sin(a2) * r * 0.92),
        x.lineTo(cx + Math.cos(a2) * r * (g ? 0.8 : 0.86), cy + Math.sin(a2) * r * (g ? 0.8 : 0.86)),
        x.stroke(),
        g && x.fillText(nb((mx * i) / nd, dec), cx + Math.cos(a2) * r * 0.65, cy + Math.sin(a2) * r * 0.65 + 4));
    }
    let a = A(cl(v / mx, 0, 1.03));
    ((x.strokeStyle = '#c23a1e'),
      (x.lineWidth = 3),
      x.beginPath(),
      x.moveTo(cx - Math.cos(a) * r * 0.16, cy - Math.sin(a) * r * 0.16),
      x.lineTo(cx + Math.cos(a) * r * 0.84, cy + Math.sin(a) * r * 0.84),
      x.stroke(),
      (x.fillStyle = '#1b2420'),
      x.beginPath(),
      x.arc(cx, cy, 5, 0, 7),
      x.fill(),
      (x.font = `700 13px ${FT}`),
      x.fillText(u, cx, cy + r * 0.74));
  }
  function vacuo(c, e, t) {
    let v = e.leitura().vacuo;
    if (!e.ligado) return v;
    let r = rl(c),
      E = e.est;
    DENT(c.t) && r.dent.d && (v -= 2.6 * Math.abs(r.dent.d));
    let cs = E.cil.map(k => k.comp),
      mn = Math.min(...cs),
      mx = Math.max(...cs);
    return (
      mx - mn > 0.18 && (v -= Math.max(0, Math.sin(((t * e.rpm) / 60) * PI * 0.5)) ** 6 * 7 * (mx - mn)),
      Math.max(0, v + (R() - 0.5) * 0.3)
    );
  }
  function inst(k, L0) {
    let c = X.C;
    k == 'vac'
      ? (X.painelR(190),
        (D = { t: 'vac', a: 0, v: 0 }),
        L0([
          'Vacu\xF4metro no coletor',
          ['Ligue o motor e observe o ponteiro', ''],
          ['Firme e alto', 'motor vedando bem'],
          ['Firme e baixo', 'ponto atrasado ou comando fora'],
          ['Caindo em ritmo certo', 'um cilindro sem veda\xE7\xE3o'],
          ['Balan\xE7ando devagar', 'mistura fora'],
        ]))
      : k == 'comb'
        ? (X.painelR(190),
          (D = { t: 'comb' }),
          L0([
            'Man\xF4metro na linha de combust\xEDvel',
            ['Ligue o motor e leia a press\xE3o', ''],
            ...(INJ(c.t) ? [['Depois desligue', 'e veja se a press\xE3o segura']] : []),
          ]))
        : k == 'man' && L0(['Manual de servi\xE7o', ...manual()]);
  }
  function vazamento(i = 1, md = 0) {
    let c = X.C,
      n = NCIL[c.t],
      E = X.est(c),
      a = X.V(c, 'pistao' + i),
      r = rl(c),
      an = cl((0.6 - a) / 0.45, 0, 1),
      bx = c.t == 'boxer',
      cab = bx ? X.V(c, i < 3 ? 'cabecote_d' : 'cabecote_e') : X.V(c, 'cabecote'),
      jt =
        !bx && !r.dent.emp && (DIESEL(c.t) ? i == Math.ceil(n / 2) || i == Math.ceil(n / 2) + 1 : i == 3 || i == 4)
          ? cl((0.5 - cab) / 0.4, 0, 1)
          : !bx && !r.dent.emp
            ? cl((0.25 - cab) / 0.6, 0, 0.4)
            : 0,
      vl2 =
        r.dent.emp && !bx
          ? cl((0.5 - cab) / 0.4, 0, 1)
          : bx
            ? Math.max(cl((0.55 - cab) / 0.4, 0, 1), c.aj.valv[i - 1] < 0.04 ? 0.6 : 0)
            : 0,
      p = Math.round(5 + ((i * 13) % 5) + an * 42 + jt * 58 + vl2 * 75);
    (topo('Diagn\xF3stico', 'Vazamento de cilindro', () => {
      (X.semPainel(), X.aba());
    }),
      folha(
        `<div class="mg">${Array.from({ length: n }, (_, k) => `<button id="v${k + 1}" class="${k + 1 == i ? 'on' : ''}" style="min-width:46px">${k + 1}</button>`).join('')}</div>${md ? ln(`Cilindro ${i} perde`, `${Math.min(p, 96)}%`) + '<p>O ar est\xE1 entrando. Escute por onde ele foge:</p><div class="g2"><button id="e1">Escapamento</button><button id="e2">Admiss\xE3o</button><button id="e3">Vareta do \xF3leo</button>' + (bx ? '<span></span>' : '<button id="e4">Boca do radiador</button>') + '</div><div id="eo"></div>' : `<p>Pist\xE3o no alto, v\xE1lvulas fechadas. Encha o cilindro de ar e veja quanto ele perde.</p>${tq}${btn('Segure para p\xF4r ar')}`}`,
      ),
      X.painelR(150),
      (D = { t: 'vaza', v: md ? p : 0, k: 0, p: p }));
    let m = {};
    for (let k = 1; k <= n; k++) m['v' + k] = () => vazamento(k, 0);
    let o = (id, nm2, q) =>
      (m[id] = () => {
        (ef('chiado', { g: 0.08 + q * 1.1, f: id == 'e4' ? 700 : id == 'e3' ? 1600 : 4200 }),
          ($('eo').innerHTML = ln(
            nm2,
            q > 0.35 ? (id == 'e4' ? 'Bolhas subindo' : 'Chiado forte') : q > 0.12 ? 'Chiado leve' : 'Sil\xEAncio',
          )));
      });
    (o('e1', 'Escapamento', vl2),
      o('e2', 'Admiss\xE3o', r.dent.emp ? vl2 * 0.8 : 0),
      o('e3', 'Vareta do \xF3leo', an),
      o('e4', 'Boca do radiador', jt),
      ev(m),
      md ||
        segure(
          1.1,
          'chiado',
          () => {
            (ef('torque'), vazamento(i, 1));
          },
          { cada: 0.24, o: { g: 0.35 } },
        ));
  }
  let B = null,
    sent = 1,
    alvo = '',
    ORD = c =>
      CARDA(c.t) && (gr = rl(c).cx.off.cp || rl(c).cx.off.sat ? 'dif' : rl(c).cx.off.tampa ? 'cx' : gr) == 'dif'
        ? ['homo', 'sat', 'cp']
        : [
            'homo',
            'tampa',
            'garfo',
            ...Array.from({ length: NG[c.mod] }, (_, i) => 'sinc' + (NG[c.mod] - i)),
            'rol',
            ...(CARDA(c.t) ? [] : ['sat', 'cp']),
          ],
    nm = (c, k) => (k == 'tampa' ? 'Tampa da carca\xE7a' : /^sinc/.test(k) ? `Engrenagem e anel da ${k.slice(4)}\xAA` : nomeR(c, k)),
    vl = (c, k) => (k == 'tampa' ? 1 : /^sinc/.test(k) ? rl(c).cx.sinc[k.slice(4) - 1] : rl(c).cx[k]),
    LAU = {
      sinc: 'Dentes do anel arredondados: n\xE3o freia a engrenagem e arranha.',
      rol: 'Pista marcada, esferas soltas.',
      garfo: 'Ponta comida: n\xE3o empurra a luva at\xE9 o fim.',
      cp: 'Dentes lascados e azulados.',
      sat: 'Folga grande entre os dentes.',
      homo: 'Gaiola quebrada e sem graxa.',
      cruz: 'Roletes secos, folga na cruzeta.',
    },
    gr = 'cx';
  function sai3() {
    (B && (X.cena.remove(B.G), B.solta(), (B = null)), X.car && (X.car.visible = !0), X.sombraCarro(1));
  }
  function cambio() {
    X.modo('cambio');
    let c = X.C,
      r = rl(c).cx;
    if (!B) {
      ((B = criaCambio(NG[c.mod], CAMBIO[c.mod].g, !!/^(quatro|mpi|ohc|cinco|ohv)$/.test(c.t))),
        B.G.position.set(0, 0.95, 0),
        B.G.scale.setScalar(1.5),
        X.cena.add(B.G));
      for (let [k, p2] of B.P) ((p2.k = r.off[k] ? 1 : 0), (p2.g.visible = !r.off[k]), p2.g.position.copy(p2.out).multiplyScalar(p2.k));
      ((X.car.visible = !1),
        X.sombraCarro(0),
        X.vai(new THREE.Vector3(0.05, 0.94, 0), PI / 2 - 0.35, 0.22, 1.35, 0.5, 3),
        (D = { t: 'cx' }));
    }
    X.seg(null);
    let O = ORD(c),
      fo = O.filter(k => r.off[k]),
      ab = fo.length > 0,
      px = O.find(k => !r.off[k]),
      mt = [...O].reverse().find(k => r.off[k]);
    (ab || (sent = 1), px || (sent = 0));
    let s = alvo && r.off[alvo] ? alvo : '';
    alvo = s;
    let v = s ? vl(c, s) : 1,
      p = s && s != 'tampa' ? pr(s) : 0,
      po = pr('cxoleo');
    (topo('C\xE2mbio', c.nome, () => {
      (X.semPainel(), sai3(), X.casa());
    }),
      folha(
        ab
          ? `<div class="g2" style="margin-bottom:10px"><button id="dt" class="${sent ? 'a' : 'l'}" ${px ? '' : 'disabled'}>Desmontar</button><button id="dm" class="${sent ? 'l' : 'a'}">Montar</button></div><div class="mg">${O.map(k => `<button id="k_${k}" class="${k == s ? 'on' : r.off[k] ? '' : 'l'}" ${r.off[k] ? '' : 'disabled'}>${nm(c, k)}</button>`).join('')}</div>${s ? `<h2>${nm(c, s)}</h2>${s == 'tampa' ? '<p>O \xF3leo escorreu. No fim, ponha \xF3leo novo.</p>' : ln('Estado', est(v), v >= 0.58) + (v < 0.58 ? `<p>${LAU[s == 'homo' && CARDA(c.t) ? 'cruz' : s.replace(/\d+$/, '')]}</p>` : '') + (v < 0.9 ? `<div class="g2"><button id="nv" class="${v < 0.58 ? '' : 'l'} w">Trocar por nova, ${din(p)}</button></div>` : '')}` : ''}
   ${tq}${btn(sent ? 'Segure para tirar: ' + nm(c, px).toLowerCase() : 'Segure para montar: ' + nm(c, mt).toLowerCase())}`
          : `<p>${r.vazio ? 'O c\xE2mbio est\xE1 fechado e sem \xF3leo.' : 'Teste na pista: arranhar, roncar, zunir ou escapar marcha, cada um aponta uma pe\xE7a.'}</p>${ln('\xD3leo do c\xE2mbio', r.vazio ? 'Vazio' : r.oleo > 0.6 ? 'Limpo' : r.oleo > 0.35 ? 'Escuro' : 'Queimado, com limalha', !r.vazio && r.oleo > 0.6)}<div class="g2" style="margin:8px 0"><button id="ol" class="${r.vazio ? 'p big' : r.oleo < 0.6 ? '' : 'l'} w">${r.vazio ? 'P\xF4r \xF3leo' : 'Trocar o \xF3leo'}, ${din(po)}</button></div>${r.vazio ? '' : `${CARDA(c.t) ? `<div class="g2"><button id="gc" class="${gr == 'cx' ? 'a' : 'l'}">Abrir o c\xE2mbio</button><button id="gd" class="${gr == 'dif' ? 'a' : 'l'}">Abrir o diferencial</button></div>` : ''}${tq}${btn('Segure para tirar: ' + nm(c, 'homo').toLowerCase())}`}`,
      ));
    let m = {
      gc() {
        ((gr = 'cx'), cambio());
      },
      gd() {
        ((gr = 'dif'), cambio());
      },
      dt() {
        ((sent = 1), cambio());
      },
      dm() {
        ((sent = 0), cambio());
      },
      ol: dois(`Gastar ${din(po)}?`, () => {
        paga(po) &&
          ((r.oleo = 1),
          delete r.vazio,
          ef('f_agua', { forca: 0.3 }),
          diz('\xD3leo novo at\xE9 a boca do buj\xE3o.'),
          X.guarda(),
          cambio());
      }),
      nv: dois(`Gastar ${din(p)}?`, () => {
        paga(p) &&
          (/^sinc/.test(s) ? (r.sinc[s.slice(4) - 1] = 1) : (r[s] = 1),
          s == 'cp' && (r.folga = pick([0.06, 0.07, 0.29, 0.33])),
          X.guarda(),
          cambio());
      }),
    };
    for (let k of O)
      m['k_' + k] = () => {
        ((alvo = k), cambio());
      };
    (ev(m),
      $('sg') &&
        segure(ab ? 0.75 : 0.9, 'chave', () => {
          if (sent) ((r.off[px] = 1), (alvo = px), px == 'tampa' && ((r.vazio = 1), (r.oleo = Math.min(r.oleo, 0.3))), ef('solta'));
          else {
            if ((delete r.off[mt], (alvo = ''), ef('encaixa'), mt == 'cp' && !folgaOk(r.folga))) return (X.guarda(), folga());
            mt == 'homo' && diz(r.vazio ? 'Fechado. Falta o \xF3leo.' : 'Tudo montado.');
          }
          (X.guarda(), cambio());
        }));
  }
  function folga() {
    let c = X.C,
      r = rl(c).cx;
    (topo('C\xE2mbio', 'Folga entre coroa e pinh\xE3o', () => {
      (X.semPainel(), cambio());
    }),
      folha(
        '<h2>Acertar a folga</h2><p>Arraste no desenho para mudar os cal\xE7os. Folga de menos zune e esquenta, de mais bate e quebra dente.</p><div id="fg"></div><button id="ok3" class="p big" style="width:100%;margin-top:8px">Pronto</button>',
      ),
      X.painelR(190),
      (D = { t: 'folga' }),
      pinta(),
      ev({
        ok3() {
          if (!folgaOk(r.folga)) {
            diz('Ainda fora da medida.');
            return;
          }
          (ef('torque'), diz('Folga certa.'), X.guarda(), X.semPainel(), cambio());
        },
      }));
  }
  let pinta = () => {
    let f = rl(X.C).cx.folga,
      e = $('fg');
    e && (e.innerHTML = ln('Rel\xF3gio comparador', nb(f, 2) + ' mm', folgaOk(f)) + ln('Certo', '0,12 a 0,20 mm'));
  };
  function quadro(dt) {
    if (!B || !X.C) return;
    let r = rl(X.C).cx;
    for (let [k, p] of B.P) {
      let d = r.off[k] ? 1 : 0;
      p.k += (d - p.k) * Math.min(1, dt * 5);
      let vis = !r.off[k] || p.k < 0.97 || alvo == k;
      ((p.g.visible = vis), p.g.position.copy(p.out).multiplyScalar(r.off[k] && alvo == k ? Math.min(p.k, 0.62) : p.k));
    }
    (Object.keys(r.off).length || B.gira(dt * 1.2), X.sombra());
  }
  let ori = 0,
    lg = { far: 0, fre: 0, ven: 0 },
    ea = 'luz',
    fs = '',
    pt = '',
    GL = null,
    cho = 0,
    FUS = c => [
      ['ign', DIESEL(c.t) ? 'Solenoide da bomba' : 'Igni\xE7\xE3o', '10'],
      ['far', 'Far\xF3is', '20'],
      ['lan', 'Lanternas', '10'],
      ...(VENTEL(c.t) ? [['ven', 'Ventoinha', '30']] : []),
    ],
    FIO = c => [
      ['chi_ig', DIESEL(c.t) ? 'Fio do solenoide' : 'Fio da igni\xE7\xE3o'],
      ['chi_fe', 'Farol esquerdo'],
      ['chi_fd', 'Farol direito'],
      ['chi_tr', 'Lanternas'],
      ...(VENTEL(c.t) ? [['chi_ve', 'Ventoinha']] : []),
      ['ter_motor', 'Terra do motor'],
      ['ter_farol', 'Terra dos far\xF3is'],
      ['ter_tras', 'Terra traseiro'],
    ],
    LAM = [
      ['fe', 'Farol esquerdo'],
      ['fd', 'Farol direito'],
      ['le', 'Lanterna esquerda'],
      ['ld', 'Lanterna direita'],
      ['pe', 'Freio esquerdo'],
      ['pd', 'Freio direito'],
    ];
  function luzes3(on) {
    if (!on) {
      if (
        (GL &&
          (X.car && X.car.remove(GL),
          GL.traverse(o => {
            o.isSprite && o.material.dispose();
          }),
          (GL = null)),
        X.car)
      )
        for (let m of X.car.userData.lamps) m.emissiveIntensity = 0;
      if (X.car) for (let m of X.car.userData.tails) m.emissiveIntensity = 0.06;
      return;
    }
    if (!GL) {
      let c2 = document.createElement('canvas');
      c2.width = c2.height = 64;
      let x = c2.getContext('2d'),
        g = x.createRadialGradient(32, 32, 1, 32, 32, 32);
      (g.addColorStop(0, '#fff'),
        g.addColorStop(0.25, '#ffffffb0'),
        g.addColorStop(1, '#fff0'),
        (x.fillStyle = g),
        x.fillRect(0, 0, 64, 64));
      let t = new THREE.CanvasTexture(c2);
      GL = new THREE.Group();
      let U = X.car.userData,
        xs = U.wheels.map(w => w.position.x),
        L2 = U.length / 2,
        cx = U.body.geometry.boundingBox || (U.body.geometry.computeBoundingBox(), U.body.geometry.boundingBox),
        xf = cx.max.x,
        xt = cx.min.x,
        fa = FAR[X.C.mod] || [0.6, 0.65],
        tr = TRA[X.C.mod] || [0.6, 0.7];
      for (let [k] of LAM) {
        let s = /d$/.test(k) ? 1 : -1,
          f = k[0] == 'f',
          p = f ? fa : tr,
          m = new THREE.Sprite(
            new THREE.SpriteMaterial({
              map: t,
              color: f ? '#fff0c4' : k[0] == 'p' ? '#ff2a14' : '#ff3a20',
              blending: THREE.AdditiveBlending,
              depthWrite: !1,
              transparent: !0,
              opacity: 0,
            }),
          );
        (m.position.set(p[3] ?? (f ? xf - (p[2] || 0.05) : xt + (p[2] || 0.03)), p[1], s * p[0]),
          (m.k = k),
          m.scale.setScalar(f ? 0.6 : k[0] == 'p' ? 0.42 : 0.3),
          GL.add(m));
      }
      X.car.add(GL);
    }
    let c = X.C;
    for (let m of GL.children) {
      let k = m.k,
        l = k[0] == 'p' ? lg.fre : lg.far,
        v = l ? luz(c, k) : 0;
      ((m.material.opacity = v > 0.05 ? 0.25 + 0.75 * v * v : 0), (m.visible = v > 0.02));
    }
  }
  let FAR = {
      besouro: [0.55, 0.7, 0.35],
      kombi: [0.58, 0.78, 0.06],
      opala: [0.62, 0.64, 0.12],
      caravan: [0.62, 0.64, 0.12],
      omega: [0.54, 0.65, 0.16],
      suprema: [0.54, 0.65, 0.16],
      kadett: [0.56, 0.62, 0.16],
      f147: [0.535, 0.632, 0.06],
      corcel: [0.57, 0.652, 0.08],
      delrey: [0.525, 0.652, 0.08],
      belina: [0.525, 0.652, 0.08],
      palio: [0.46, 0.655, 0.12],
      marea: [0.52, 0.65, 0.16],
      mareaw: [0.52, 0.65, 0.16],
      jacare: [0.895, 0.965, 0, 2.76],
      s113: [0.845, 1.042, 0, 3.03],
      p93: [0.845, 0.895, 0, 3.8],
      p93c: [0.845, 0.895, 0, 2.9],
      p93t: [0.845, 0.894, 0, 3.17],
      fnm: [0.8, 1.07, 0, 4.15],
      fnm180: [0.94, 1.045, 0, 4.28],
      fnm210: [0.94, 1.045, 0, 2.98],
      m1113: [0.8, 1.075, 0, 3.38],
      m1113b: [0.8, 1.075, 0, 3.38],
      f4000: [0.755, 1, 0, 3.07],
      valmet: [0.1, 1.25, 0, 1.55],
    },
    TRA = {
      besouro: [0.62, 0.62, 0.35],
      kombi: [0.72, 0.8, 0.08],
      opala: [0.6, 0.66, 0.1],
      caravan: [0.68, 0.66, 0.06],
      omega: [0.71, 0.75, 0.08],
      suprema: [0.72, 0.78, 0.08],
      kadett: [0.6, 0.76, 0.08],
      f147: [0.62, 0.68, 0.06],
      corcel: [0.6, 0.7, 0.08],
      delrey: [0.6, 0.7, 0.08],
      belina: [0.62, 0.72, 0.08],
      palio: [0.62, 0.8, 0.09],
      marea: [0.6, 0.79, 0.09],
      mareaw: [0.63, 1.12, 0.08],
      jacare: [0.62, 0.85, 0, -3.22],
      s113: [0.68, 0.86, 0, -3.34],
      p93t: [0.8, 0.84, 0, -5.82],
      fnm: [0.7, 0.9, 0, -4.37],
      fnm180: [0.76, 1, 0, -5.99],
      fnm210: [0.62, 0.91, 0, -3.01],
      m1113: [0.76, 0.93, 0, -3.48],
      m1113b: [0.76, 0.93, 0, -5.86],
      f4000: [0.66, 0.74, 0, -3.16],
      valmet: [0.8, 1.18, 0, -1.66],
    };
  function eletrica() {
    X.modo('eletrica');
    let c = X.C,
      r = rl(c).el;
    (X.seg(null), X.semPainel(), luzes3(1));
    let T = [
      ['luz', 'Luzes'],
      ['fus', 'Fus\xEDveis'],
      ['fio', 'Fios e terra'],
    ];
    topo('El\xE9trica', c.nome, () => {
      (luzes3(0), (lg = { far: 0, fre: 0, ven: 0 }), X.semPainel(), ori ? ((ori = 0), X.motor('diag')) : X.casa());
    });
    let nav = `<div class="g3 t5" style="margin-bottom:8px">${T.map(([k, n]) => `<button id="e_${k}" class="${ea == k ? 'on' : ''}">${n}</button>`).join('')}</div>`,
      m = {};
    for (let [k] of T)
      m['e_' + k] = () => {
        ((ea = k), eletrica());
      };
    if (ea == 'luz') {
      let l = [...(lg.far ? LAM.slice(0, 4) : []), ...(lg.fre ? LAM.slice(4) : [])],
        pl = PREL.lam,
        e = v => (v > 0.75 ? 'acende' : v > 0.05 ? 'acende fraco' : 'n\xE3o acende');
      (folha(
        nav +
          `<div class="g3"><button id="lf" class="${lg.far ? 'on' : 'l'}">Farol</button><button id="lr" class="${lg.fre ? 'on' : 'l'}">Pedal de freio</button>${VENTEL(c.t) ? `<button id="lv" class="${lg.ven ? 'on' : 'l'}">Ventoinha</button>` : '<span></span>'}</div>${l.length ? '' : '<p style="margin-top:8px">Ligue e confira cada luz.</p>'}<div style="margin-top:6px">${lg.ven ? ln('Ventoinha', r.fus.ven && r.chi.ve > 0.5 ? 'Girando' : 'Parada') : ''}${l
            .map(([k, n]) => {
              let v = luz(c, k);
              return `<div class="ln" style="align-items:center"><span>${n}: <b>${e(v)}</b></span>${v <= 0.05 ? `<button id="t_${k}" class="l" style="padding:6px 10px">Trocar l\xE2mpada, ${din(pl)}</button>` : ''}</div>`;
            })
            .join('')}</div>`,
      ),
        Object.assign(m, {
          lf() {
            ((lg.far ^= 1), lg.far && X.vistaL(0.45), eletrica());
          },
          lr() {
            ((lg.fre ^= 1), lg.fre && X.vistaL(PI - 0.45), eletrica());
          },
          lv() {
            ((lg.ven ^= 1), lg.ven && r.fus.ven && r.chi.ve > 0.5 && ef('ronca', { f: 70, g: 0.5 }), eletrica());
          },
        }));
      for (let [k, n] of LAM)
        m['t_' + k] = dois(`Gastar ${din(pl)}?`, () => {
          if (!paga(pl)) return;
          let a = r.lam[k];
          ((r.lam[k] = 1),
            diz(
              luz(c, k) > 0.05
                ? 'Acendeu.'
                : a
                  ? 'L\xE2mpada nova e continua apagada. O problema est\xE1 antes dela.'
                  : 'Trocou, mas ainda n\xE3o acende.',
              4,
            ),
            X.guarda(),
            eletrica());
        });
      ev(m);
    } else if (ea == 'fus') {
      let p = PREL.fus,
        f = FUS(c),
        s = f.find(o => o[0] == fs);
      (folha(
        nav +
          (s
            ? `<h2>Fus\xEDvel ${s[1].toLowerCase()}, ${s[2]} A</h2>${ln('Filamento', r.fus[s[0]] ? 'Inteiro' : 'Rompido', !!r.fus[s[0]])}<button id="tf" class="${r.fus[s[0]] ? 'l' : 'p'} big" style="width:100%;margin-top:8px">Trocar, ${din(p)}</button>`
            : '<p>Toque num fus\xEDvel na caixa para tirar e olhar.</p>'),
      ),
        X.painelR(150),
        (D = { t: 'fus', f: f }),
        (D.toca = (x, y, w) => {
          let i = Math.floor((x - w * 0.06) / ((w * 0.88) / f.length));
          f[i] && ((fs = f[i][0]), ef('encaixa'), eletrica());
        }),
        (m.tf = dois(`Gastar ${din(p)}?`, () => {
          paga(p) &&
            (r.curto == s[0]
              ? ((r.fus[s[0]] = 0), ef('clac'), diz('Queimou na hora. Tem fio encostando na lata nesse circuito.', 5))
              : ((r.fus[s[0]] = 1), diz('Fus\xEDvel novo no lugar.')),
            X.atual(),
            X.guarda(),
            eletrica());
        })),
        ev(m));
    } else {
      let f = FIO(c),
        s = f.find(o => o[0] == pt),
        g = s && s[0].split('_'),
        v = s ? r[g[0]][g[1]] : 1,
        te = s && g[0] == 'ter',
        qf = s && !te && !r.fus[{ ig: 'ign', fe: 'far', fd: 'far', tr: 'lan', ve: 'ven' }[g[1]]],
        p = te ? 0 : PREL.chi;
      (folha(
        nav +
          `<div class="g3" style="margin-bottom:8px">${f.map(([k, n]) => `<button id="f_${k}" class="${pt == k ? 'on' : 'l'}">${n}</button>`).join('')}</div>${s ? `<p>${te ? 'Uma ponta no negativo da bateria, outra na lata. Quanto mais tens\xE3o perdida, pior o contato.' : qf ? 'O fus\xEDvel desse circuito est\xE1 queimado e n\xE3o chega tens\xE3o. Medindo a resist\xEAncia entre o fio e a lata: perto de zero \xE9 curto, OL \xE9 fio isolado.' : 'Tens\xE3o que chega no fim do fio. Se estiver boa, segure Balan\xE7ar e olhe se ela some.'}</p><div class="pe g2">${te || qf ? '' : '<button id="sg" class="big">Balan\xE7ar o chicote</button>'}<button id="cs" class="${te || qf ? 'w big ' : ''}p">${te ? 'Limpar e apertar' : 'Refazer o fio, ' + din(p)}</button></div>` : '<p>Escolha onde encostar as pontas do mult\xEDmetro.</p>'}`,
      ),
        X.painelR(120),
        (D = { t: 'mult', v: v, te: te, qf: qf, cu: qf && r.curto && v < 0.05, s: !!s, k: 0 }));
      for (let [k] of f)
        m['f_' + k] = () => {
          ((pt = k), ef('encaixa'), eletrica());
        };
      ((m.cs = te
        ? () => {
            ((r[g[0]][g[1]] = 1), ef('chave', { n: 6 }), diz('Contato raspado e apertado.'), X.atual(), X.guarda(), eletrica());
          }
        : dois(`Gastar ${din(p)}?`, () => {
            paga(p) &&
              ((r.chi[g[1]] = 1),
              r.curto == 'far' && /^f/.test(g[1]) && r.chi.fe > 0.9 && r.chi.fd > 0.9 && delete r.curto,
              ef('encaixa'),
              diz('Fio emendado e isolado.'),
              X.atual(),
              X.guarda(),
              eletrica());
          })),
        ev(m),
        s &&
          !te &&
          !qf &&
          X.hold({
            el: $('sg'),
            on: 0,
            passo() {
              D.seg = this.on;
            },
            solta() {
              D.seg = 0;
            },
          }));
    }
  }
  function gira(dx) {
    if (D.t == 'dent' && D.q && !D.cor) {
      let s = D.s,
        p = D.q == 'cam' ? 9 : 15;
      for (D.ac += dx; Math.abs(D.ac) > p;) {
        let g = Math.sign(D.ac);
        D.ac -= g * p;
        let k = D.q == 'cam' ? s.cam : s.vir,
          n = cl(k + g, -7, 7);
        n != k && (D.q == 'cam' ? (s.cam = n) : (s.vir = n), ef('tec', { g: 0.5 }), n || (ef('torque'), (D.pronto = 1)));
      }
    } else if (D.t == 'folga') {
      let r = rl(X.C).cx;
      ((r.folga = cl(r.folga + dx * 0.0011, 0.02, 0.5)), pinta());
    }
  }
  function fimGira(x, y, w) {
    if (D.pronto) {
      D.pronto = 0;
      let s = D.s,
        b = D.q == 'cam' ? 'qv' : 'qc';
      if ((D.q == 'cam' ? s.vir : s.cam) && !(D.q == 'cam' ? s.cam : s.vir)) {
        let e = $(b);
        e && e.onclick && setTimeout(() => e.isConnected && e.click(), 120);
      } else if (!s.cam && !s.vir) {
        let e = $('qc');
        setTimeout(() => e && e.isConnected && e.click(), 120);
      }
    } else D.toca && x != null && D.toca(x, y, w);
  }
  let tt = 0;
  function desenha(x, w, h, dt) {
    tt += dt;
    let c = X.C,
      e = X.eng;
    if (!c) return;
    ((x.fillStyle = '#0f1b1eee'), x.beginPath(), x.roundRect(0, 0, w, h, 12), x.fill(), (x.textAlign = 'center'));
    let t = D.t;
    if (t == 'dent') desDent(x, w, h);
    else if (t == 'vac') {
      let v = e ? vacuo(c, e, tt) : 0;
      ((D.v += (v - D.v) * Math.min(1, dt * 22)), gauge(x, w / 2, h * 0.5, h * 0.43, D.v, 30, 'v\xE1cuo pol', 0));
    } else if (t == 'comb') {
      let inj = INJ(c.t),
        mx = inj ? 6 : 0.5,
        V = X.V,
        al = inj ? cl(V(c, 'flauta') * 1.2, 0, 1) * 3 : cl((V(c, 'bomba_comb') - 0.05) / 0.5, 0, 1) * 0.25,
        bi = 1;
      if (inj) for (let i = 1; i <= NCIL[c.t]; i++) bi = Math.min(bi, V(c, 'bico' + i));
      let on = e && (e.rpm > 60 || e.arranque);
      (on
        ? (combP += (al - combP) * Math.min(1, dt * 4))
        : (combP = Math.max(0, combP - dt * (inj ? (bi < 0.4 ? 0.34 : 0.012) : 0.004) * combP)),
        gauge(x, w / 2, h * 0.5, h * 0.43, combP * (on ? 1 + Math.sin(tt * 40) * 0.01 : 1), mx, 'bar', inj ? 0 : 2),
        (x.fillStyle = '#efe6d0'),
        (x.font = `800 20px ${FT}`),
        x.fillText(nb(combP, inj ? 1 : 2), w * 0.86, h * 0.54));
    } else if (t == 'vaza') {
      let v = D.v || D.p * D.k;
      (gauge(x, w * 0.32, h * 0.5, h * 0.42, 100 - v, 100, '% segura', 0),
        (x.fillStyle = '#efe6d0'),
        (x.font = `800 34px ${FT}`),
        x.fillText(Math.round(v) + '%', w * 0.74, h * 0.5),
        (x.font = `600 14px ${FT}`),
        x.fillText('perdido', w * 0.74, h * 0.66));
    } else if (t == 'folga') {
      let f = rl(c).cx.folga;
      gauge(x, w * 0.27, h * 0.5, h * 0.4, f, 0.6, 'mm', 1);
      let g = f * 70,
        cx = w * 0.72,
        cy = h * 0.42;
      x.fillStyle = '#8d9798';
      for (let s of [-1, 0, 1])
        (x.beginPath(),
          x.moveTo(cx - 60, cy + s * 44 - 16),
          x.lineTo(cx - 14, cy + s * 44 - 8),
          x.lineTo(cx - 14, cy + s * 44 + 8),
          x.lineTo(cx - 60, cy + s * 44 + 16),
          x.fill());
      x.fillStyle = '#c79a48';
      for (let s of [-0.5, 0.5])
        (x.beginPath(),
          x.moveTo(cx + 48, cy + s * 44 - 14 + g * 0.5),
          x.lineTo(cx - 8, cy + s * 44 - 7 + g * 0.5 - 6),
          x.lineTo(cx - 8, cy + s * 44 + 7 + g * 0.5 - 6),
          x.lineTo(cx + 48, cy + s * 44 + 14 + g * 0.5),
          x.fill());
      ((x.fillStyle = folgaOk(f) ? '#7be08f' : '#efe6d0'),
        (x.font = `600 14px ${FT}`),
        x.fillText(
          folgaOk(f) ? 'Folga certa' : f < 0.12 ? 'Apertada: arraste para a direita' : 'Solta: arraste para a esquerda',
          w / 2,
          h - 10,
        ));
    } else if (t == 'fus') {
      let r = rl(c).el,
        n = D.f.length,
        L = (w * 0.88) / n,
        x0 = w * 0.06;
      D.f.forEach(([k, nm2, a], i) => {
        let cx = x0 + L * (i + 0.5),
          s = fs == k,
          cy = h * 0.46 - (s ? 12 : 0),
          W = Math.min(54, L * 0.7);
        ((x.fillStyle = { 10: '#c9302c', 20: '#e0b02c', 30: '#3f8f56' }[a]),
          (x.globalAlpha = 0.9),
          x.beginPath(),
          x.roundRect(cx - W / 2, cy - 30, W, 46, 6),
          x.fill(),
          (x.globalAlpha = 1),
          (x.fillStyle = '#b9c0bb'),
          x.fillRect(cx - W * 0.32, cy + 16, 8, 18),
          x.fillRect(cx + W * 0.32 - 8, cy + 16, 8, 18),
          (x.fillStyle = '#0f1b1e66'),
          x.fillRect(cx - W * 0.36, cy - 16, W * 0.72, 22),
          s
            ? ((x.strokeStyle = '#e8ecea'),
              (x.lineWidth = 3),
              x.beginPath(),
              x.moveTo(cx - W * 0.28, cy + 4),
              r.fus[k]
                ? x.bezierCurveTo(cx - W * 0.1, cy - 20, cx + W * 0.1, cy - 20, cx + W * 0.28, cy + 4)
                : (x.quadraticCurveTo(cx - W * 0.2, cy - 8, cx - W * 0.09, cy - 10),
                  x.moveTo(cx + W * 0.09, cy - 10),
                  x.quadraticCurveTo(cx + W * 0.2, cy - 8, cx + W * 0.28, cy + 4)),
              x.stroke())
            : ((x.fillStyle = '#fff'), (x.font = `800 15px ${FT}`), x.fillText(a, cx, cy)),
          (x.fillStyle = '#efe6d0'),
          (x.font = `600 13px ${FT}`),
          x.fillText(nm2, cx, h - 14));
      });
    } else if (t == 'mult') {
      let lw = Math.min(230, w * 0.62),
        lx = (w - lw) / 2;
      ((x.fillStyle = '#d9a21e'),
        x.beginPath(),
        x.roundRect(lx - 16, 8, lw + 32, h - 16, 14),
        x.fill(),
        (x.fillStyle = '#b9c7ad'),
        x.beginPath(),
        x.roundRect(lx, 18, lw, h - 54, 8),
        x.fill());
      let b = c.bat * 1.2 + 11.4,
        v = D.te ? (D.v < 0.5 ? 1.84 : 0.06) : D.v < 0.05 ? 0 : b - 0.1;
      (!D.te && D.v > 0.05 && D.v < 0.9 && D.seg && (v = Math.sin(tt * 23) + Math.sin(tt * 9.7) > 0.1 ? v : R() * 1.4),
        (D.m = (D.m ?? 0) + (v - (D.m ?? 0)) * Math.min(1, dt * 30)),
        (x.fillStyle = '#1b2420'),
        (x.font = `700 ${Math.round(h * 0.38)}px "Courier New",monospace`),
        x.fillText(
          D.qf ? (D.cu ? '0,3 \u03A9' : 'OL') : D.s ? nb(D.m * (V24(c.t) && !D.te ? 2 : 1), 2) + ' V' : '- - -',
          w / 2,
          18 + (h - 54) * 0.68,
        ),
        (x.font = `700 12px ${FT}`),
        x.fillText(D.qf ? 'Resist\xEAncia contra a lata' : D.te ? 'Queda de tens\xE3o' : 'Tens\xE3o cont\xEDnua', w / 2, h - 20));
    }
  }
  function revis() {
    X.modo('lista');
    let c = X.C,
      l = revisao(c);
    (topo('Revis\xE3o', `${Math.round(c.km).toLocaleString('pt-BR')} km`, X.casa),
      folha(
        `<p>Cada quil\xF4metro na pista vale 200 km de uso. Toque num item para ir at\xE9 ele.</p>${l.map((o, i) => `<button class="it" id="r${i}" style="padding:8px 12px"><div><b>${o.n}</b><div class="br" style="margin:4px 0 0"><i style="width:${cl(o.v, 0, 1) * 100}%;background:${o.v > 0.6 ? 'var(--vd)' : o.v > 0.35 ? '#c98a12' : 'var(--v)'}"></i></div></div><span>${o.v <= 0.35 ? 'Trocar j\xE1' : 'mais ' + o.km.toLocaleString('pt-BR') + ' km'}</span></button>`).join('')}`,
      ));
    let m = {};
    (l.forEach(
      (o, i) => (m['r' + i] = () => (o.t == 'ch' ? X.chassi() : o.t == 'cx' ? cambio() : X.motor(o.t == 'flu' ? 'flu' : 'pecas', o.id))),
    ),
      ev(m));
  }
  function escolha(fim, volta, salvar) {
    (X.modo('lista'),
      topo(volta ? 'Configura\xE7\xF5es' : 'Como voc\xEA quer jogar?', volta ? '' : 'D\xE1 para trocar depois', volta || null),
      folha(
        `<button class="it ${volta && X.S.real === 0 ? 'on' : ''}" id="mN" style="padding:14px"><div><b>Normal</b><small>O jogo como sempre foi. Diagnosticar, desmontar, regular, pintar e correr.</small></div>${X.S.real === 0 ? '<span>Atual</span>' : ''}</button><button class="it ${volta && X.S.real ? 'on' : ''}" id="mR" style="padding:14px"><div><b>Realista</b><small>O carro gasta com o uso. Correia dentada com marcas, c\xE2mbio e el\xE9trica para abrir, instrumentos sem resposta pronta e circuito com curvas. A dica do mestre \xE9 paga.</small></div>${X.S.real ? '<span>Atual</span>' : ''}</button>`,
      ),
      volta &&
        setTimeout(
          () =>
            $('mR') &&
            $('sh').insertAdjacentHTML(
              'beforeend',
              '<p style="margin-top:14px;font-size:12px;opacity:.75">Ronco de FNM e Scania feito com grava\xE7\xF5es reais do Freesound, modificadas: Yuval e Stevious42 (CC BY) e ReadeOnly (CC0), pelo acervo ESC-50 de K. J. Piczak (CC BY-NC).</p>',
            ),
          0,
        ),
      volta &&
        X.S.real &&
        $('sh').insertAdjacentHTML(
          'beforeend',
          `<h3>Embreagem na pista</h3><div class="g2"><button id="xa" class="${X.S.embP ? 'l' : 'on'}">Autom\xE1tica</button><button id="xp" class="${X.S.embP ? 'on' : 'l'}">No p\xE9</button></div><p style="margin-top:8px">No p\xE9, voc\xEA segura o pedal para trocar de marcha e solta aos poucos para sair.</p><h3>Ajuda no circuito</h3><div class="g3">${[
            ['x2', 'Muita'],
            ['x1', 'Pouca'],
            ['x0', 'Nenhuma'],
          ]
            .map(([i, n], k) => `<button id="${i}" class="${(X.S.ajd ?? 2) == 2 - k ? 'on' : 'l'}">${n}</button>`)
            .join(
              '',
            )}</div><p style="margin-top:8px">Muita: o carro troca as marchas, freia antes da curva e segue a pista. Pouca: s\xF3 d\xE1 uma for\xE7a. Nenhuma: \xE9 tudo com voc\xEA.</p>`,
        ),
      volta &&
        (caixaPx($('sh')), caixaLeve($('sh'), () => X.guarda())),
      volta &&
        $('sh').insertAdjacentHTML('afterbegin', '<button id="xs" style="width:100%;margin-bottom:12px">Salvar e carregar jogo</button>'));
    let quer,
      vai = v => {
        X.S.visto.modo = 1;
        let a = X.S.real;
        if (volta && (a || 0) == v) return volta();
        if (volta && quer !== v) {
          ((quer = v), diz(`Toque de novo para mudar para o modo ${v ? 'Realista' : 'Normal'}. Chegam clientes novos.`, 4));
          return;
        }
        ((X.S.real = v), (X.S.fila = []), X.guarda(), fim(v));
      };
    ev({
      xs: () => salvar(),
      mN: () => vai(0),
      mR: () => vai(1),
      xa() {
        ((X.S.embP = 0), X.guarda(), escolha(fim, volta, salvar));
      },
      x2() {
        ((X.S.ajd = 2), X.guarda(), escolha(fim, volta, salvar));
      },
      x1() {
        ((X.S.ajd = 1), X.guarda(), escolha(fim, volta, salvar));
      },
      x0() {
        ((X.S.ajd = 0), X.guarda(), escolha(fim, volta, salvar));
      },
      xp() {
        ((X.S.embP = 1), X.guarda(), escolha(fim, volta, salvar));
      },
    });
  }
  return {
    multi() {
      ((ori = 1), X.vistaL(0.45), (ea = 'fio'), (pt = pt || 'ter_motor'), eletrica());
    },
    correiaFora: correiaFora,
    dentada: dentada,
    inst: inst,
    vazamento: vazamento,
    cambio: cambio,
    eletrica: eletrica,
    revis: revis,
    escolha: escolha,
    desenha: desenha,
    gira: gira,
    fimGira: fimGira,
    quadro: quadro,
    fecha() {
      ((ori = 0), sai3(), luzes3(0), (lg = { far: 0, fre: 0, ven: 0 }));
    },
    get D() {
      return D;
    },
    get B() {
      return B;
    },
  };
}

export { criaReal };

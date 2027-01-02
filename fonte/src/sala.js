/* Sala por codigo: ate 4 amigos na mesma estrada. Cada um manda so a propria posicao;
   os outros aparecem como caminhoes sem colisao, 0,25 s atrasados para o movimento sair liso. */
import * as THREE from 'three';
import { NUVEM } from './nuvem.js';
import { codigo, doCodigo, medePorta, adesivo } from './empresa.js';
import { pontosLuz } from './luzes.js';
import { MARCA, criaCarreta, k_J2, k_x1, k__1, vesteMarca } from './conjunto.js';
import { juntaRodando } from './rua.js';
import { criaPx } from './px.js';
import { criaRonco, poeR, leR } from './ronco.js';
import { enfeita, frase, lameira, destaca, visCod, visLe } from './visual.js';
import { ABERTA, cargaAberta } from './carga.js';
const AL = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789',
  MAX = 4,
  ATR = 0.25,
  COR = ['#4fd1ff', '#ff8ad1', '#9dff7a'],
  sorte = (n, a) => Array.from({ length: n }, () => a[(Math.random() * a.length) | 0]).join(''),
  esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'),
  gira = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

export function criaSala(X) {
  const { folha, topo, ev, diz, ef, rua } = X,
    url = () => {
      try {
        return localStorage.getItem('mrlife-nuvem') || NUVEM;
      } catch {
        return NUVEM;
      }
    },
    gente = new Map(),
    pronto = new Map();
  let id = sorte(8, 'abcdefghijkmnpqrstuvwxyz23456789'),
    cod = '',
    con = null,
    online = false,
    ocup = 0,
    tI = '',
    tP = 0,
    uP = '',
    uM = '',
    parado = 0,
    bat = 0,
    relo = 0,
    aberta = null,
    pn = null;
  const nome = () => {
      try {
        return localStorage.getItem('mrlife-nome') || '';
      } catch {
        return '';
      }
    },
    limpo = t => t.replace(/[<>&"'`]/g, '').replace(/\s+/g, ' ').trim().slice(0, 14);

  // ---------- PX
  const RC = criaRonco({ som: X.som });
  let bpx = null,
    tE = '';
  const px = criaPx({ manda: v => con && con.voz(v), som: X.som, diz, abafa: k => (X.abafa(k), RC.abafa(k)), muda: () => pintaPx() }),
    temPx = () => !!(con && con.extra);
  // so fala enquanto o dedo (ou a tecla) segura
  const pxUp = () => (px.falo || px.quer) && px.solta();
  function pintaPx() {
    if (!bpx) return;
    const o = px.falando();
    bpx.style.background = px.falo ? '#c8281f' : o.length ? '#1c7a49' : '#0b1c1ee0';
    bpx.style.outline = px.quer && !px.falo ? '2px solid #f5b91f' : 'none';
    bpx.querySelector('i').textContent = px.falo ? 'no ar' : o.length ? (gente.get(o[0]) && gente.get(o[0]).i ? gente.get(o[0]).i.n.slice(0, 8) : 'ouvindo') : tecla() ? 'PX (X)' : 'PX';
    pn && (pn.t = 0);
  }
  const tecla = () => !!document.querySelector('#pd.tc');
  function botaoPx() {
    const v = temPx() && X.podePx();
    if (!v) return void (bpx && ((bpx.style.display = 'none'), px.falo && px.solta()));
    if (!bpx) {
      bpx = document.createElement('button');
      bpx.id = 'pxb';
      bpx.setAttribute('aria-label', 'Falar no PX');
      bpx.style.cssText = 'position:fixed;z-index:4;width:62px;height:62px;min-height:0;min-width:0;padding:0;border:0;border-radius:50%;color:#fff;font:800 21px/1 "Barlow Condensed","Avenir Next",sans-serif;display:grid;place-content:center;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none';
      bpx.innerHTML = '<svg viewBox="0 0 24 24" width="33" height="33" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="pointer-events:none;display:block;margin:0 auto"><path d="M7.500 2.500h8a2.500 2.500 0 0 1 2.500 2.500v5.500l-1.800 5a1.800 1.800 0 0 1-1.700 1.200h-6a1.800 1.800 0 0 1-1.700-1.200L5 10.500V5a2.500 2.500 0 0 1 2.500-2.500z"/><path d="M8.500 5.700h6M8.500 8.200h6M8.500 10.700h6"/><path d="M18 6.200h1.300v4.300H18"/><path d="M11.500 16.700v2.300q0 2.500 2.500 2.500h1.500q1.500 0 1.500-1.500t1.500-1.500 1.500 1.500v1.500"/></svg><i style="pointer-events:none;font:800 12px/1 Barlow,Arial;text-align:center"></i>';
      bpx.onpointerdown = e => {
        e.preventDefault();
        try { bpx.setPointerCapture(e.pointerId); } catch {}
        px.fala();
      };
      bpx.onpointerup = bpx.onpointercancel = bpx.onlostpointercapture = pxUp;
      bpx.oncontextmenu = e => e.preventDefault();
      document.body.append(bpx);
    }
    bpx.style.display = 'grid';
    if (!X.naRua() || rua().menu) return foraPx();
    const r = document.getElementById('rcb'), q = r && r.offsetWidth ? r.getBoundingClientRect() : null;
    ((bpx.style.left = (q ? q.right - 62 : innerWidth - 72) + 'px'), (bpx.style.top = (q ? q.bottom + 10 : 260) + 'px'));
    pintaPx();
  }
  // na oficina e nos menus: em cima da folha, no canto direito; deitado, do lado esquerdo dela
  function foraPx() {
    const s = document.getElementById('sh'),
      q = s && s.offsetWidth ? s.getBoundingClientRect() : null,
      lado = q && q.left > 120;
    let x = innerWidth - 74,
      y = innerHeight * 0.36;
    if (lado) ((x = q.left - 74), (y = innerHeight - 78));
    else if (q) y = q.top > 150 ? q.top - 72 : innerHeight - 76;
    ((bpx.style.left = x + 'px'), (bpx.style.top = y + 'px'));
    pintaPx();
  }
  addEventListener('keydown', e => e.code == 'KeyX' && !e.repeat && !e.ctrlKey && !e.metaKey && temPx() && X.podePx() && !/INPUT|TEXTAREA/.test(e.target.tagName) && !px.falo && !px.quer && px.fala());
  addEventListener('keyup', e => e.code == 'KeyX' && pxUp());
  addEventListener('blur', pxUp);
  setInterval(() => (con || bpx) && botaoPx(), 400);
  const mandaEnf = () => {
    const c = X.naRua() ? X.carro() : X.C, e = visCod(c && c.vis);
    con && con.extra && e != tE && con.enf((tE = e));
  };

  // ---------- rede
  const carrega = () =>
    window.MRrede
      ? Promise.resolve()
      : new Promise((ok, no) => {
          const s = document.createElement('script');
          ((s.src = 'rede.js?v=' + X.ver), (s.onload = ok), (s.onerror = () => (s.remove(), no(new Error('rede')))), document.head.append(s));
        });
  function info() {
    const c = X.C,
      S = X.S,
      R = rua(),
      at = S && S.vida && S.vida.at,
      car = R.reboque;
    return {
      n: nome() || 'Motorista',
      m: (X.naRua() && X.carro() && X.carro().mod) || (c && c.mod) || 'm1113b',
      // as regras do banco so aceitam de 0 a 2: a carroceria 3 (climatizado) viaja como 1.5
      // e quem puxa para a Coperdia soma 0,25 no graneleiro e no cavalo
      g: c && c.gr == 4 ? 1.75 : c && c.gr == 3 ? 1.5 : ((c && c.gr) || 0) + (c && (c.gr || 0) < 2 && S.vida && MARCA.m != 'sadia' ? 0.25 : 0),
      c: /^#[0-9a-f]{6}$/i.test((c && (c.corNova || c.cor)) || '') ? c.corNova || c.cor : '#6fa9c4',
      t: (X.naRua() && car && car.userData.tipo) || '',
      q: at && at.st ? 1 : 0,
      f: codigo(at ? X.frete(at) : ',,'), // carga,origem,destino,transportadora: cabe nos 40 da regra do banco
    };
  }
  async function entra(codigo, nova) {
    if (ocup) return;
    ocup = 1;
    desenha('Conectando\u2026');
    let falha = '';
    try {
      await carrega();
      await MRrede.abre(url());
      if (nova) {
        for (let k = 0; k < 5; k++) {
          codigo = sorte(5, AL);
          if (!(await MRrede.conta(codigo))) break;
        }
      } else {
        const n = await MRrede.conta(codigo);
        if (!n) throw new Error('vazia');
        if (n >= MAX) throw new Error('cheia');
      }
      const i = info();
      tI = JSON.stringify(i);
      uP = '';
      cod = codigo;
      con = await MRrede.entra(codigo, id, i, {
        linha(v) {
          online && !v && con && diz('Sem internet. Tentando voltar para a sala.', 4);
          online = v;
          aberta && con && desenha();
        },
        entrou(k) {
          gente.set(k, { id: k, i: null, b: [], cor: COR[gente.size % COR.length], bz: null, visto: 0 });
        },
        saiu(k) {
          const g = gente.get(k);
          g && g.i && diz(`${g.i.n} saiu da sala.`, 3);
          (g && (cala(g), some(g), px.saiu(k), RC.fecha(k)), gente.delete(k), aberta && desenha());
        },
        info(k, i) {
          const g = gente.get(k);
          if (!g || typeof i.n != 'string') return;
          const novo = !g.i,
            fv = g.i ? g.i.f : '';
          g.i = { n: limpo(i.n) || 'Motorista', m: String(i.m), g: i.g == 1.75 ? 4 : i.g == 1.5 ? 3 : i.g | 0, mk: i.g % 1 == 0.25 ? 'coperdia' : 'sadia', c: /^#[0-9a-f]{6}$/i.test(i.c) ? i.c : '#6fa9c4', t: String(i.t || ''), q: i.q ? 1 : 0, f: String(i.f || '').split(',').slice(0, 3).join().replace(/^,+$/, ''), e: String(i.f || '').split(',').slice(3).join() };
          g.e != g.i.e && ((g.e = g.i.e), pinta(g));
          if (g.i.f != fv) {
            // guarda o que acabou de entregar, para o premio de quem chega junto
            fv && (g.uf = { f: fv, t: Date.now() });
            X.freteNovo(g.i, novo);
          }
          novo && (diz(`${g.i.n} est\xE1 na sala.`, 4), ef('encaixa'));
          aberta && desenha();
        },
        voz(k, v) {
          const g = gente.get(k);
          if (v[0] == 'T') return trafChega(k, v);
          g && g.i && px.chega(k, v, g.p ? g.d : 4e3);
        },
        enf(k, e) {
          const g = gente.get(k);
          // o caminhao dele e refeito com os enfeites na proxima vez que aparecer
          g && ((g.en = visLe(e)), (g.ec = visCod(g.en)));
        },
        pos(k, p) {
          const g = gente.get(k);
          if (!g) return;
          if (!p) return (cala(g), (g.b = []), (g.visto = 0), aberta && desenha());
          const P = p.split(','),
            v = P.slice(0, 8).map(Number);
          g.mt = leR(P[9]);
          if (v.length < 6 || !v.every(Number.isFinite)) return;
          // z somado de 60 mil: esta no mapa de Concordia
          const mp = v[1] > 3e4 ? 1 : 0;
          mp && (v[1] -= 6e4);
          mp != g.mp && (g.b = []);
          g.mp = mp;
          const fora = !g.visto;
          g.visto = relo;
          (fora || (g.b.length && Math.hypot(v[0] - g.b.at(-1).x, v[1] - g.b.at(-1).z) > 60)) && (g.b = []);
          g.b.push({ t: relo, x: v[0], z: v[1], a: v[2], q: v[3], v: v[4] });
          g.b.length > 12 && g.b.shift();
          corneta(g, v[5], P[8] || '');
          const fa = v[6] || 0;
          (g.fa != null && fa >> 1 != g.fa >> 1 && (g.pis = relo), (g.fa = fa));
          fora && aberta && desenha();
        },
      });
      ((tE = ''), mandaEnf());
      ef('vitoria');
    } catch (e) {
      falha = { vazia: 'N\xE3o achei essa sala. Confira o c\xF3digo, e se o seu amigo ainda est\xE1 nela.', cheia: `Essa sala j\xE1 tem ${MAX} motoristas.` }[e.message] || 'N\xE3o consegui conectar. Veja a internet e tente de novo.';
      (con && con.sai(), (con = null), (cod = ''), limpa());
    }
    ocup = 0;
    aberta && desenha(falha);
  }
  function limpa() {
    for (const g of gente.values()) (cala(g), some(g));
    gente.clear();
  }
  async function sai() {
    const c = con;
    px.tudo();
    ((con = null), (cod = ''), (online = false), limpa(), tiraPn());
    aberta && desenha();
    c && (await c.sai());
  }

  let bzE = 0;
  // ---------- buzina dos outros
  // hora em centesimos, em 3 letras. A menor demora ja vista acerta os dois relogios;
  // tudo toca com uma folga fixa, assim o ritmo nao muda quando a internet oscila
  const VT = 46656,
    c3 = t => (Math.round(t / 10) % VT).toString(36).padStart(3, '0'),
    vol = d => (d > 420 ? 0.001 : 1 / (1 + Math.pow(d / 45, 1.5)));
  function cala(g) {
    g.bz % 2 && ef('buzina', { on: 0, id: g.id });
    ((g.bz = null), (g.hT = null));
  }
  function corneta(g, n, h) {
    const T = h.match(/[0-9a-z]{3}/g);
    if (!T || !g.i || !X.naRua() || rua().pausa) return cala(g);
    const L = T.map(q => parseInt(q, 36)),
      eu = performance.now() / 1e3,
      m = L.shift();
    // mensagem velha que chegou atrasada: nao toca de novo
    if (g.hT != null && (m - g.hT + VT) % VT > VT / 2) return;
    if (g.hT == null) ((g.hT = m), (g.hA = m / 100), (g.of = eu - g.hA), (g.fol = 0.3));
    else ((g.hA += ((m - g.hT + VT) % VT) / 100), (g.hT = m), (g.of = Math.min(g.of + 0.001, eu - g.hA)));
    const novos = g.bz == null ? n % 2 : Math.min(L.length, (n - g.bz + 1000) % 1000);
    g.bz = n;
    for (let k = novos; k > 0; k--) {
      const quando = g.hA - ((m - L[L.length - k] + VT) % VT) / 100 + g.of,
        falta = eu - quando - g.fol;
      falta > 0 && falta < 0.6 && (g.fol += falta);
      const em = Math.max(0, quando + g.fol - eu),
        on = (n - k + 1) % 2 ? 1 : 0;
      ef('buzina', on ? { on, id: g.id, em, tipo: X.motor(g.i.m), g: vol(g.p ? g.d : 60) } : { on, id: g.id, em });
    }
  }

  // ---------- caminhao dos outros
  // nome e logo da transportadora do amigo na porta do caminhao dele
  function pinta(g) {
    if (g.ad) (g.ad.parent && g.ad.parent.remove(g.ad), g.ad.userData.solta(), (g.ad = null));
    const e = g.o && g.i && doCodigo((g.i.e || '').split(','));
    e && (g.ad = adesivo(g.i.m, e)) && g.o.add(g.ad);
  }
  function some(g) {
    if (g.ad) (g.ad.parent && g.ad.parent.remove(g.ad), g.ad.userData.solta(), (g.ad = null));
    g.ex = null;
    g.o && (g.o.parent && g.o.parent.remove(g.o), (g.o = null));
    g.r && (g.r.parent && g.r.parent.remove(g.r), (g.r = null));
    if (g.et) (g.et.parent && g.et.parent.remove(g.et), g.et.material.map.dispose(), g.et.material.dispose(), (g.et = null));
    g.ch = '';
  }
  // junta tudo por material e guarda as caixas do frangueiro separadas
  function funde(m) {
    const u = m.userData,
      luz = pontosLuz(m),
      enf = destaca(m),
      G = juntaRodando([m]),
      I = [];
    m.traverse(q => q.isInstancedMesh && I.push(q));
    for (const q of I) G.add(q);
    enf.length && G.add(...enf);
    m.traverse(q => q.isMesh && !q.isInstancedMesh && q.geometry.dispose());
    return { G, frg: u.frg, h: u.height || 3.2, len: u.length || 7, luz };
  }
  // o cavalo ou caminhao e, se tiver, a carreta: [chave, como fazer]
  const marcaDe = i => i.mk || 'sadia';
  const pecas = (i, en, ec = '') => [
    [
      [i.m, i.g, i.mk, i.c, i.t ? 1 : 0, ec].join(),
      () => {
        const m = i.m == 'm1113' && i.t ? k_x1(i.m, i.c) : k_J2(X.tem(i.m) ? i.m : 'm1113b', i.c);
        (i.g || i.m == 'p93t') && k__1(m, X.tex, 0, i.g || 0, marcaDe(i));
        i.t || i.g || vesteMarca(m, marcaDe(i));
        medePorta(m);
        en && enfeita(m, en, !!i.t);
        return m;
      },
    ],
    ...(i.t ? [['c' + i.t + marcaDe(i) + ((en && en.s) || '') + (en && en.l ? en.l + en.lt : ''), () => { const u = criaCarreta(i.t, { tex: X.tex, fr: 'rodo', liv: 0, mc: marcaDe(i) }); en && en.s && frase(u, en.s); en && en.l && lameira(u, en, u.userData.xl); return u; }]] : []),
  ];
  const feita = ([k, f]) => pronto.get(k) || (pronto.set(k, funde(f())), pronto.get(k));
  function usa(q) {
    const L = feita(q),
      // o mesmo modelo pode estar em uso por outro amigo: clona so os nos
      o = L.G.parent && !L.aq ? L.G.clone() : L.G;
    L.aq && fimAq(L);
    return { o, frg: o == L.G ? L.frg : null, h: L.h, len: L.len, luz: L.luz };
  }
  // Montar um caminhao segura a tela por um instante. Entao e feito assim que o amigo entra,
  // uma peca por vez, e ja mandado para a placa de video escondido debaixo do chao.
  function fimAq(L) {
    L.aq = 0;
    L.G.traverse(q => (q.frustumCulled = !0));
    L.G.position.y = 0;
    L.G.parent && L.G.parent.remove(L.G);
  }
  setInterval(() => {
    if (!con || document.hidden) return;
    for (const L of pronto.values()) if (L.aq && --L.aq == 0) return fimAq(L);
    for (const g of gente.values())
      if (g.i && !g.o)
        for (const q of pecas(g.i, g.en, g.ec))
          if (!pronto.has(q[0]))
            try {
              const L = feita(q);
              ((L.aq = 2), (L.G.position.y = -400), L.G.traverse(e => (e.frustumCulled = !1)), X.cena.add(L.G));
              return;
            } catch {
              return;
            }
  }, 300);
  const ENG = { jacare: -1.72, s113: -1.95, fnm210: -1.72, m1113: -1.72, p93c: -1.88 };
  function monta(g) {
    const i = g.i,
      ch = [i.m, i.g, i.mk, i.c, i.t, g.ec || ''].join();
    if (g.ch != ch) {
      some(g);
      g.ch = ch;
      try {
        const [a, b] = pecas(i, g.en, g.ec).map(q => usa(q));
        ((g.o = a.o), (g.f = a.frg), (g.h = a.h), (g.len = a.len), (g.luz = a.luz));
        !b && ABERTA[i.m] && (g.f = q => cargaAberta(a.o, i.m, X.carga(g.i.f), q ? 1 : 0, X.tex));
        if (b) ((g.r = b.o), (g.f = b.frg || g.f));
        pinta(g);
      } catch {
        ((g.o = new THREE.Group()), (g.h = 3), (g.len = 7));
      }
      const c = document.createElement('canvas');
      ((c.width = 256), (c.height = 64));
      const k = c.getContext('2d');
      ((k.font = '700 40px "Barlow Condensed","Arial Narrow",Arial'), (k.textAlign = 'center'), (k.textBaseline = 'middle'));
      const w = Math.min(250, k.measureText(i.n).width + 34);
      ((k.fillStyle = '#0b1c1ed8'), k.fillRect(128 - w / 2, 4, w, 52), (k.fillStyle = g.cor), k.fillRect(128 - w / 2, 52, w, 6), (k.fillStyle = '#fff'), k.fillText(i.n, 128, 30, 236));
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      g.et = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: !0, depthWrite: !1, fog: !1 }));
      g.nm = i.n;
    }
    g.f && g.f(i.q, String(i.f || '').split(',')[0]);
    const cena = rua().cena;
    for (const o of [g.o, g.r, g.et]) o && o.parent != cena && cena.add(o);
  }
  const chao = (o, x, z, a, L) => {
    const R = rua(),
      c = Math.cos(a),
      s = Math.sin(a),
      f = R.alto(x + c * L, z - s * L),
      t = R.alto(x - c * L, z + s * L);
    (o.position.set(x, (f + t) / 2, z), (o.rotation.order = 'YXZ'), o.rotation.set(0, a, Math.atan2(f - t, 2 * L)));
  };
  function move(g, eu, cam) {
    const b = g.b,
      vis = g.i && b.length && relo - g.visto < 10 && !!g.mp == !!rua().MR.ativo;
    if (!vis) {
      for (const o of [g.o, g.r, g.et]) o && (o.visible = !1);
      g.p = null;
      g.bz % 2 && cala(g);
      return;
    }
    const t = relo - ATR;
    let k = b.length - 1;
    while (k > 0 && b[k - 1].t > t) k--;
    const B = b[k],
      A = b[k - 1] || B;
    let x, z, a, q;
    if (t >= B.t || A == B) {
      const d = Math.min(0.6, Math.max(0, t - B.t)) * B.v;
      ((x = B.x + Math.cos(B.a) * d), (z = B.z - Math.sin(B.a) * d), (a = B.a), (q = B.q));
    } else {
      const u = (t - A.t) / Math.max(0.02, B.t - A.t);
      ((x = A.x + (B.x - A.x) * u), (z = A.z + (B.z - A.z) * u), (a = gira(A.a, B.a, u)), (q = gira(A.q, B.q, u)));
    }
    // amacia o que sobrar
    if (g.p) {
      const n = 0.35;
      if (Math.hypot(x - g.p.x, z - g.p.z) < 25) ((x = g.p.x + (x - g.p.x) * n), (z = g.p.z + (z - g.p.z) * n), (a = gira(g.p.a, a, n)), (q = gira(g.p.q, q, n)));
    }
    g.p = { x, z, a, q };
    const d = Math.hypot(x - eu.X, z - eu.Z),
      v = d > 4.5 && d < 420;
    g.d = d;
    if (g.bz % 2 && relo - (g.tv || 0) > 0.2) ((g.tv = relo), ef('buzina', { on: 2, id: g.id, g: vol(d) }));
    v && monta(g);
    for (const o of [g.o, g.r]) o && (o.visible = v);
    g.et && (g.et.visible = v && d < 260);
    if (!v || !g.o) return;
    chao(g.o, x, z, a, Math.max(1.6, g.len * 0.3));
    // as rodas giram com o que ele andou
    if (!g.ex) for (const o of ((g.ex = []), [g.o, g.r])) o && o.traverse(q => q.name == 'eixo' && g.ex.push(q));
    const an = g.px ? (x - g.px[0]) * Math.cos(a) - (z - g.px[1]) * Math.sin(a) : 0;
    g.px = [x, z];
    if (Math.abs(an) < 4 && d < 200) for (const q of g.ex) q.rotation.z -= an / q.userData.R;
    if (g.r) {
      const e = ENG[g.i.m] || -1.72,
        hx = x + Math.cos(a) * e,
        hz = z - Math.sin(a) * e;
      chao(g.r, hx, hz, q, 5);
      g.r.position.y = rua().alto(hx, hz);
    }
    const e = Math.max(1, Math.min(4.5, d / 22));
    (g.et.position.set(x, g.o.position.y + (g.i.g || g.i.t ? 4.6 : g.h + 0.9) + e * 0.4, z), g.et.scale.set(3 * e, 0.75 * e, 1));
  }

  // ---------- o mesmo transito para quem esta perto
  // manda quem tem o menor codigo entre os que estao perto; o outro so mostra
  const noT = k => (k[0] == 't' ? 'u' : 't') + k.slice(1);
  let tT = 0, chefe = null;
  const aoVivo = g => g.i && g.p && !!g.mp == !!rua().MR.ativo;
  function trafego(dt, e) {
    const T = rua().traf;
    if (!T) return;
    const L = [...gente.values()].filter(aoVivo), perto = L.filter(g => g.d < (chefe ? 620 : 520));
    T.sala = L.length ? 1 : 0;
    const c = perto.length ? [id, ...perto.map(g => g.id)].sort()[0] : null;
    if (c != chefe) ((chefe = c), (!c || c == id) && T.solta());
    if (c != id || !online || !con.traf || (tT += dt) < 0.25) return;
    tT = 0;
    con.traf('T|' + Math.round(performance.now() / 10).toString(36) + '|' + T.estado());
  }
  function trafChega(k, v) {
    const T = X.naRua() && rua().traf;
    if (!T || !chefe || chefe == id || k != noT(chefe)) return;
    const P = v.split('|');
    T.recebe(P[2] || '', parseInt(P[1], 36) / 100);
  }
  // ---------- por quadro, so na rua
  function passo(dt, cam) {
    relo += dt;
    if (!con) return;
    const e = rua().pos;
    if (!rua().dentroDaRua) return;
    ((tP += dt), (parado += dt));
    if (tP > 0.125 || (tP > 0.04 && X.noite.bz != bzE)) {
      bzE = X.noite.bz;
      tP = 0;
      const p = [e.X.toFixed(2), (e.Z + (rua().MR.ativo ? 6e4 : 0)).toFixed(2), e.psi.toFixed(3), rua().yaw.toFixed(3), e.v.toFixed(1), X.noite.bz, X.noite.farol].join(',');
      const hr = c3(performance.now()) + X.noite.toques.map(c3).join(''),
        q = rua().ronco,
        mt = poeR(q),
        // parado, so manda de novo quando o giro muda de verdade
        mq = q ? Math.round(q.r / 90) + '.' + Math.round(q.c * 4) + '.' + q.e : '';
      if (online && (p != uP || mq != uM || parado > 3)) (con.pos(p + ',' + (bat = (bat + 1) % 1000) + ',' + hr + (mt ? ',' + mt : '')), (uP = p), (uM = mq), (parado = 0));
      const i = JSON.stringify(info());
      i != tI && ((tI = i), con.info(JSON.parse(i)));
    }
    mandaEnf();
    for (const g of gente.values()) move(g, e, cam);
    trafego(dt, e);
    const sx = Math.sin(e.psi), cx = Math.cos(e.psi);
    RC.passo(dt, rua().pausa ? [] : [...gente.values()].filter(g => g.p && g.i).map(g => ({ id: g.id, mod: g.i.m, d: g.d, mt: g.mt, pan: (((g.p.x - e.X) * sx + (g.p.z - e.Z) * cx) / Math.max(12, g.d)) * 0.8 })));
    painel(dt);
  }
  // amigos no mesmo frete; perto: os que estao a menos de 800 m, contando quem entregou ha pouco
  function mesmos(o, perto) {
    if (!con || !o) return [];
    const f = X.frete(o),
      e = rua().pos;
    return [...gente.values()].filter(g => g.i && (g.i.f == f || (perto && g.uf && g.uf.f == f && Date.now() - g.uf.t < 3e5)) && (!perto || (g.p && Math.hypot(g.p.x - e.X, g.p.z - e.Z) < 800))).map(g => g.i.n);
  }
  // fora da rua: some para os outros
  setInterval(() => {
    if (!con || (X.naRua() && !document.hidden)) return;
    if (online) {
      mandaEnf();
      const i = JSON.stringify(info());
      i != tI && ((tI = i), con.info(JSON.parse(i)));
    }
    uP && (con.pos(''), (uP = ''));
    tiraPn();
  }, 700);
  // relogio anda tambem com o jogo em menu, para nao congelar a fila
  function painel(dt) {
    if (!pn) {
      pn = document.createElement('div');
      pn.id = 'sal';
      pn.style.cssText = `position:fixed;z-index:3;left:calc(10px + env(safe-area-inset-left,0px));top:calc(${innerHeight < 480 ? 232 : 294}px + env(safe-area-inset-top,0px));display:flex;flex-direction:column;align-items:flex-start;gap:6px;pointer-events:none`;
      pn.innerHTML =
        '<div id="slL" style="background:#0b1c1ed0;color:#fff;border-radius:6px;padding:5px 9px;font:600 14px/1.35 Barlow,Arial"></div>';
      document.body.append(pn);
      pn.t = 0;
    }
    if ((pn.t -= dt) > 0) return;
    pn.t = 0.5;
    const L = [...gente.values()].filter(g => g.i);
    const h = !online
      ? 'Reconectando\u2026'
      : L.length
        ? L.map(g => `<span style="color:${g.cor}">\u25CF</span> ${esc(g.i.n)} ${px.falando().includes(g.id) ? '<b style="color:#7ee2a0">no PX</b>' : g.p ? (g.d < 1000 ? Math.round(g.d / 10) * 10 + ' m' : (g.d / 1000).toFixed(1).replace('.', ',') + ' km') : 'parado'}`).join('<br>')
        : `Sala ${cod}: s\xF3 voc\xEA`;
    h != pn.h && (pn.querySelector('#slL').innerHTML = pn.h = h);
    pn.style.visibility = rua().menu ? 'hidden' : '';
  }
  function tiraPn() {
    pn && (pn.remove(), (pn = null));
    RC.tudo();
    for (const g of gente.values()) (cala(g), (g.p = null), [g.o, g.r, g.et].forEach(o => o && (o.visible = !1)));
  }

  // ---------- tela
  function tela(volta, codigo = '') {
    aberta = { volta, codigo };
    X.modo('lista');
    desenha();
  }
  function fecha(f) {
    aberta = null;
    f();
  }
  function desenha(aviso = '') {
    if (aberta && X.naRua() && !rua().menu) aberta = null;
    if (!aberta) return;
    const v = aberta.volta;
    topo('Rodar com amigos', con ? `Sala ${cod}` : 'At\xE9 4 na mesma estrada', () => fecha(v));
    const av = aviso ? `<p class="nel">${aviso}</p>` : '';
    if (con) {
      const L = [...gente.values()].filter(g => g.i),
        lin = (n, cor, s) => `<div class="ln"><span><span style="color:${cor}">\u25CF</span> ${esc(n)}</span><b style="font-size:16px">${esc(s)}</b></div>`;
      folha(
        `${av}<p style="margin-bottom:0">Passe este c\xF3digo para o seu amigo:</p><div id="slC" style="font:700 58px/1.1 'Barlow Condensed',sans-serif;letter-spacing:.12em;color:var(--am);user-select:all;-webkit-user-select:all">${cod}</div>${online ? '' : '<p>Sem internet. Tentando voltar\u2026</p>'}<button id="sl4" class="l big" style="width:100%;margin:6px 0 12px">Mandar o convite</button>${con.extra ? '<p>Segure o microfone do PX para falar com a turma, na estrada ou na oficina. No teclado, segure o X.</p>' : ''}<div class="sec">Na sala</div>${lin(nome() || 'Motorista', '#fff', 'voc\xEA')}${L.map(g => lin(g.i.n, g.cor, X.freteNome(g.i.f) || (g.b.length ? 'na estrada' : 'parado'))).join('')}${L.length ? '' : '<p>Esperando algu\xE9m entrar. Pode ir rodando, ele aparece no mapa.</p>'}${X.fretes.html()}<div class="pe g2"><button id="sl5" class="l big">Sair da sala</button><button id="sl6" class="p big">Ir rodar</button></div>`,
      );
      return ev({
        ...X.fretes.ev(f => fecha(f)),
        async sl4(b) {
          const u = location.origin + location.pathname + '?sala=' + cod,
            t = `Bora rodar no Rodo Panorama! Sala ${cod}`;
          try {
            if (navigator.share) return await navigator.share({ text: t, url: u });
            await navigator.clipboard.writeText(t + ' ' + u);
            b.textContent = 'Convite copiado';
          } catch (e) {
            e.name != 'AbortError' && (b.textContent = `Diga o c\xF3digo ${cod}`);
          }
        },
        sl5: () => sai(),
        sl6: () => fecha(X.rodar),
      });
    }
    const dis = ocup ? ' disabled' : '';
    folha(
      `${av}<p>Um cria a sala e passa o c\xF3digo. O outro entra e os dois rodam na mesma estrada, cada um com o seu caminh\xE3o e o seu dinheiro.</p><label class="ln" for="slN"><span>Seu nome</span></label><input id="slN" class="cod" style="height:52px;font:600 18px inherit;margin:4px 0 14px" maxlength="14" autocomplete="off" placeholder="Como v\xE3o te ver" value="${esc(nome())}"><label class="ln" for="slK"><span>C\xF3digo da sala do amigo</span></label><div style="display:grid;grid-template-columns:1fr auto;gap:8px;margin:4px 0 14px"><input id="slK" class="cod" style="height:56px;margin:0;font:700 28px 'Barlow Condensed',sans-serif;letter-spacing:.14em;text-transform:uppercase" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(aberta.codigo)}"><button id="sl2" class="${aberta.codigo ? 'p' : 'l'} big" style="min-width:110px"${dis}>Entrar</button></div><div class="pe"><button id="sl1" class="${aberta.codigo ? 'l' : 'p'} big w"${dis}>Criar uma sala</button></div>`,
    );
    const guardaN = () => {
      const n = limpo(document.getElementById('slN').value);
      if (!n) return (diz('Escreva o seu nome primeiro.', 3), document.getElementById('slN').focus(), 0);
      try {
        localStorage.setItem('mrlife-nome', n);
      } catch {}
      return 1;
    };
    ev({
      sl1: () => guardaN() && entra('', 1),
      sl2() {
        const k = document.getElementById('slK').value.toUpperCase().replace(/[^A-Z2-9]/g, '');
        aberta.codigo = k;
        if (!guardaN()) return;
        if (k.length != 5) return diz('O c\xF3digo tem 5 letras ou n\xFAmeros.', 3);
        entra(k);
      },
    });
  }
  return {
    tela,
    passo,
    sai,
    get tem() {
      return !!url();
    },
    get on() {
      return !!con;
    },
    get cod() {
      return cod;
    },
    get online() {
      return online;
    },
    gente,
    px,
    ronco: RC,
    get extra() { return temPx(); },
    mesmos,
    farois: () => [...gente.values()].filter(g => g.p && g.o && g.o.visible).map(g => ({ x: g.p.x, z: g.p.z, a: g.p.a, q: g.p.q, hl: g.len / 2, lz: g.luz, o: g.o, r: !!g.r, al: g.fa & 1 || (g.pis != null && X.noite.piscou(relo - g.pis)) ? 1 : 0 })),
    // pontos no mapa
    // para o transito: onde estao os caminhoes dos amigos
    obst: () => [...gente.values()].filter(aoVivo).map(g => ({ x: g.p.x, z: g.p.z, hx: Math.cos(g.p.a), hz: -Math.sin(g.p.a), v: g.b.length ? g.b.at(-1).v : 0, L: (g.len || 7) + (g.r ? 10 : 0) })),
    pontos: () => [...gente.values()].filter(g => g.p && g.i).map(g => ({ x: g.p.x, z: g.p.z, a: g.p.a, c: g.cor, n: g.i.n })),
    // lugar na fila de saida, para nao nascer um dentro do outro
    get vez() {
      return con ? [...[...gente.values()].filter(g => g.i).map(g => g.id), id].sort().indexOf(id) : 0;
    },
    botao: () => (url() ? `<button class="sla" id="amg"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 6h11v10H2zM13 9h4l4 4v3h-8"/><circle cx="6.500" cy="17.500" r="2"/><circle cx="16.500" cy="17.500" r="2"/></svg><div><b>Rodar com amigos</b><small>${con ? `Sala ${cod}, ${gente.size + 1} ${gente.size ? 'motoristas' : 'motorista'}.` : 'Crie uma sala e passe o c\xF3digo.'}</small></div><i></i></button>` : ''),
  };
}

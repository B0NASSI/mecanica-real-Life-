/* Ronco do caminhao dos amigos: um som para cada um dos mais proximos,
   com o giro que veio pela sala. Longe some e fica abafado. */
import { Motor, Som, criaNucleo } from './motor.js';
import { VARIANTE } from './dados.js';
const LONGE = 260,
  MAXR = 2,
  lim = (v, a, b) => (v < a ? a : v > b ? b : v);
// giro (em passos de 20), carga de 0 a 9 e estado: 4 letras no fim do pacote
export const poeR = q => (q ? lim(Math.round(q.r / 20), 0, 1295).toString(36).padStart(2, '0') + lim(Math.round(q.c * 9), 0, 9) + q.e : '');
export const leR = t => (/^[0-9a-z]{2}[0-9][0-3]$/.test(t || '') ? { r: parseInt(t.slice(0, 2), 36) * 20, c: +t[2] / 9, e: +t[3] } : null);
export const perda = d => (d > LONGE ? 0 : (0.95 / (1 + Math.pow(d / 24, 1.7))) * Math.min(1, (LONGE - d) / 60));

/* O motor do amigo nao e calculado ao vivo, que pesava no encontro: grava tres giros de cada modelo
   uma vez, aos pedacinhos entre os quadros, e depois so acelera e desacelera a gravacao. */
const GIROS = [650, 1200, 1900],
  DUR = 1.5, // segundos de cada gravacao
  EM = 0.25; // emenda do fim com o comeco
const FITA = new Map(); // tipo de motor -> { b: [gravacoes], pronto }
function grava(tipo, c) {
  let f = FITA.get(tipo);
  if (f) return f;
  ((f = { b: [], pronto: 0 }), FITA.set(tipo, f));
  const sr = 24000, n = Math.round(DUR * sr), em = Math.round(EM * sr), pre = sr >> 1,
    L = new Float32Array(128), R = new Float32Array(128);
  let g = -1, k = 0, nu = null, o = null;
  const abre = () => {
    const m = new Motor(tipo);
    ((m.chave = !0), (m.temp = 80), (m.rpm = GIROS[g]), (m.map = 0.6), (m.ab = 0.55), (m.ligado = !0), (m.queimou = m.t));
    nu = criaNucleo(sr);
    Som.banco && nu.banco(Som.banco);
    (nu.param({ vol: 1, sala: 0 }), nu.param(m.audio()));
    ((o = new Float32Array(n + em)), (k = -pre));
  };
  const anda = () => {
    const t = performance.now();
    try {
      while (performance.now() - t < 3) {
        if (!o) {
          if (++g >= GIROS.length) return void (f.pronto = 1);
          abre();
        }
        nu.bloco(L, R, 128);
        for (let i = 0; i < 128; i++, k++) k >= 0 && k < o.length && (o[k] = (L[i] + R[i]) * 0.5);
        if (k >= o.length) {
          // o fim entra por cima do comeco, para dar a volta sem estalo
          for (let i = 0; i < em; i++) { const u = i / em; o[i] = o[i] * Math.sqrt(u) + o[n + i] * Math.sqrt(1 - u); }
          const b = c.createBuffer(1, n, sr);
          (b.copyToChannel(o.subarray(0, n), 0), f.b.push(b), (o = null));
        }
      }
    } catch {
      return void FITA.delete(tipo);
    }
    setTimeout(anda, 12);
  };
  setTimeout(anda, 0);
  return f;
}

export function criaRonco(X) {
  const V = new Map(); // id -> no de som
  let baixa = 1,
    t = 0;
  function abre(mod) {
    const s = X.som(), c = s && !s._mudo && s.ctx;
    if (!c || c.state == 'closed') return null;
    const fi = grava(VARIANTE[mod] || 'om352', c);
    if (!fi.pronto) return null;
    const f = c.createBiquadFilter(), g = c.createGain(), p = c.createStereoPanner ? c.createStereoPanner() : null;
    ((f.type = 'lowpass'), (f.frequency.value = 9e3), (g.gain.value = 0));
    (f.connect(g), p ? (g.connect(p), p.connect(c.destination)) : g.connect(c.destination));
    const q = fi.b.map(b => {
      const o = c.createBufferSource(), a = c.createGain();
      ((o.buffer = b), (o.loop = !0), (a.gain.value = 0), o.connect(a), a.connect(f), o.start(0, Math.random() * DUR));
      return { o, a };
    });
    return { ctx: c, f, g, p, q, mod, r: 0, c: 0 };
  }
  function fecha(id) {
    const v = V.get(id);
    if (!v) return;
    V.delete(id);
    try {
      v.g.gain.setTargetAtTime(0, v.ctx.currentTime, 0.05);
    } catch {}
    setTimeout(() => {
      try {
        for (const q of v.q) (q.o.stop(), q.o.disconnect(), q.a.disconnect());
        (v.f.disconnect(), v.g.disconnect(), v.p && v.p.disconnect());
      } catch {}
    }, 260);
  }
  const tudo = () => [...V.keys()].forEach(fecha);
  // L: [{id, mod, d, mt, pan}] de todos que tem posicao agora
  function passo(dt, L) {
    if ((t += dt) < 0.05) return;
    const k = Math.min(1, t * 7),
      s = X.som();
    t = 0;
    if (!s || s._mudo || !s.ctx) return V.size ? tudo() : 0;
    const P = L.filter(g => g.mt && g.d < (V.has(g.id) ? LONGE : LONGE - 25)).sort((a, b) => a.d - b.d).slice(0, MAXR),
      tem = new Set(P.map(g => g.id));
    for (const [id, v] of V) (!tem.has(id) || v.ctx != s.ctx) && fecha(id);
    for (const g of P) {
      let v = V.get(g.id);
      if (v && v.mod != g.mod) (fecha(g.id), (v = null));
      if (!v) {
        if (!(v = abre(g.mod))) continue;
        ((v.r = g.mt.e == 1 ? g.mt.r : 0), (v.c = g.mt.c), V.set(g.id, v));
      }
      const e = g.mt.e, q = v.ctx.currentTime;
      v.d = g.d;
      v.r += ((e ? g.mt.r : 0) - v.r) * k;
      v.c += (g.mt.c - v.c) * k;
      // entre dois giros gravados, mistura os dois
      const r = lim(v.r, 120, 2900);
      let i = 0;
      while (i < GIROS.length - 2 && r > GIROS[i + 1]) i++;
      const u = lim((r - GIROS[i]) / (GIROS[i + 1] - GIROS[i]), 0, 1);
      v.q.forEach((o, n) => {
        (o.a.gain.setTargetAtTime(n == i ? Math.sqrt(1 - u) : n == i + 1 ? Math.sqrt(u) : 0, q, 0.06), o.o.playbackRate.setTargetAtTime(r / GIROS[n], q, 0.05));
      });
      const forca = lim((v.r - 60) / 300, 0, 1) * (e == 3 ? 1 : 0.55 + 0.5 * v.c);
      v.g.gain.setTargetAtTime(perda(g.d) * baixa * forca, q, 0.08);
      v.forca = forca;
      v.f.frequency.setTargetAtTime((700 + 11e3 * Math.exp(-g.d / 55)) * (e == 3 ? 0.6 : 0.55 + 0.45 * v.c), q, 0.1);
      v.p && v.p.pan.setTargetAtTime(lim(g.pan || 0, -0.8, 0.8), q, 0.1);
    }
  }
  return {
    passo,
    tudo,
    fecha,
    abafa(v) {
      baixa = v;
      for (const q of V.values()) q.g.gain.setTargetAtTime(perda(q.d || LONGE) * v * (q.forca || 0), q.ctx.currentTime, 0.04);
    },
    V,
  };
}

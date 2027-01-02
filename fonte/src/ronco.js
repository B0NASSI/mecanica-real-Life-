/* Ronco do caminhao dos amigos: um motor de som para cada um dos mais proximos,
   com o giro que veio pela sala. Longe some e fica abafado. */
import { Motor } from './motor.js';
import { VARIANTE } from './dados.js';
const LONGE = 260,
  MAXR = 2,
  lim = (v, a, b) => (v < a ? a : v > b ? b : v);
// giro (em passos de 20), carga de 0 a 9 e estado: 4 letras no fim do pacote
export const poeR = q => (q ? lim(Math.round(q.r / 20), 0, 1295).toString(36).padStart(2, '0') + lim(Math.round(q.c * 9), 0, 9) + q.e : '');
export const leR = t => (/^[0-9a-z]{2}[0-9][0-3]$/.test(t || '') ? { r: parseInt(t.slice(0, 2), 36) * 20, c: +t[2] / 9, e: +t[3] } : null);
export const perda = d => (d > LONGE ? 0 : (0.95 / (1 + Math.pow(d / 24, 1.7))) * Math.min(1, (LONGE - d) / 60));

export function criaRonco(X) {
  const V = new Map(); // id -> no de som
  let baixa = 1,
    t = 0;
  function abre(mod) {
    const s = X.som(),
      o = s && !s._mudo && s.outro && s.outro();
    if (!o) return null;
    const c = s.ctx,
      f = c.createBiquadFilter(),
      g = c.createGain(),
      p = c.createStereoPanner ? c.createStereoPanner() : null,
      m = new Motor(VARIANTE[mod] || 'om352');
    ((f.type = 'lowpass'), (f.frequency.value = 9e3), (g.gain.value = 0));
    (o.no.connect(f), f.connect(g), p ? (g.connect(p), p.connect(c.destination)) : g.connect(c.destination));
    ((m.chave = !0), (m.temp = 80));
    o.manda({ p: { vol: 1, sala: 0 } });
    return { ...o, ctx: c, f, g, p, m, mod, r: 0, c: 0 };
  }
  function fecha(id) {
    const v = V.get(id);
    if (!v) return;
    V.delete(id);
    try {
      v.g.gain.setTargetAtTime(0, v.ctx.currentTime, 0.05);
    } catch {}
    // quem nao tem mais saida ligada para de gastar o processador
    setTimeout(() => {
      try {
        ((v.no.onaudioprocess = null), v.no.disconnect(), v.f.disconnect(), v.g.disconnect(), v.p && v.p.disconnect());
        v.no.port && v.no.port.postMessage({ x: 1 });
      } catch {}
    }, 260);
  }
  const tudo = () => [...V.keys()].forEach(fecha);
  // L: [{id, mod, d, mt, pan}] de todos que tem posicao agora
  function passo(dt, L) {
    if ((t += dt) < 0.04) return;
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
      const m = v.m,
        e = g.mt.e;
      v.d = g.d;
      v.r += (g.mt.r - v.r) * k;
      v.c += (g.mt.c - v.c) * k;
      ((m.rpm = v.r < 25 ? 0 : v.r), (m.map = v.c), (m.ab = e == 3 ? 0 : v.c > 0.35 ? v.c : 0), (m.fmt = e == 3 ? 1 : 0), (m.chave = e > 0), (m.ligado = e == 1 || e == 3), (m.arranque = e == 2));
      m.queimou = e == 1 || e == 3 || (e == 2 && v.r > 260) ? m.t : m.t - 9;
      v.manda({ p: m.audio() });
      const q = v.ctx.currentTime;
      v.g.gain.setTargetAtTime(perda(g.d) * baixa, q, 0.08);
      v.f.frequency.setTargetAtTime(700 + 11e3 * Math.exp(-g.d / 55), q, 0.1);
      v.p && v.p.pan.setTargetAtTime(lim(g.pan || 0, -0.8, 0.8), q, 0.1);
    }
  }
  return {
    passo,
    tudo,
    fecha,
    abafa(v) {
      baixa = v;
      for (const q of V.values()) q.g.gain.setTargetAtTime(perda(q.d || LONGE) * v, q.ctx.currentTime, 0.04);
    },
    V,
  };
}

/* PX: voz entre os amigos da sala, um aperta e fala. A voz vira pedacinhos de 0,3 s
   (8 mil amostras por segundo, 4 bits cada) e passa pelo mesmo banco da sala.
   Do outro lado sai com a faixa estreita e o chiado de um PX. */
const TX = 8000,
  PED = 2400,
  B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/',
  STEP = [7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 21, 23, 25, 28, 31, 34, 37, 41, 45, 50, 55, 60, 66, 73, 80, 88, 97, 107, 118, 130, 143, 157, 173, 190, 209, 230, 253, 279, 307, 337, 371, 408, 449, 494, 544, 598, 658, 724, 796, 876, 963, 1060, 1166, 1282, 1411, 1552, 1707, 1878, 2066, 2272, 2499, 2749, 3024, 3327, 3660, 4026, 4428, 4871, 5358, 5894, 6484, 7132, 7845, 8630, 9493, 10442, 11487, 12635, 13899, 15289, 16818, 18500, 20350, 22385, 24623, 27086, 29794, 32767],
  IDX = [-1, -1, -1, -1, 2, 4, 6, 8],
  lim = (v, a, b) => (v < a ? a : v > b ? b : v);
const passo = (s, n) => {
  const q = STEP[s.i];
  let d = q >> 3;
  (n & 4 && (d += q), n & 2 && (d += q >> 1), n & 1 && (d += q >> 2));
  s.p = lim(s.p + (n & 8 ? -d : d), -32768, 32767);
  s.i = lim(s.i + IDX[n & 7], 0, 88);
};
// cada pedaco leva o proprio estado: se um se perder, o proximo sai limpo
export function aperta(f, s) {
  const o = new Uint8Array(3 + (f.length >> 1));
  ((o[0] = (s.p >> 8) & 255), (o[1] = s.p & 255), (o[2] = s.i));
  for (let k = 0; k < f.length; k++) {
    let d = lim(Math.round(f[k] * 32767), -32768, 32767) - s.p, n = 0, q = STEP[s.i];
    (d < 0 && ((n = 8), (d = -d)), d >= q && ((n |= 4), (d -= q)), d >= q >> 1 && ((n |= 2), (d -= q >> 1)), d >= q >> 2 && (n |= 1));
    passo(s, n);
    o[3 + (k >> 1)] |= k & 1 ? n : n << 4;
  }
  let t = '';
  for (let k = 0; k < o.length; k += 3) {
    const v = (o[k] << 16) | ((o[k + 1] || 0) << 8) | (o[k + 2] || 0);
    t += B64[v >> 18] + B64[(v >> 12) & 63] + B64[(v >> 6) & 63] + B64[v & 63];
  }
  return t;
}
export function abre(t) {
  if (t.length < 8 || t.length > 3600 || /[^A-Za-z0-9+/]/.test(t)) return null;
  const o = new Uint8Array((t.length >> 2) * 3);
  for (let k = 0, j = 0; k + 3 < t.length; k += 4) {
    const v = (B64.indexOf(t[k]) << 18) | (B64.indexOf(t[k + 1]) << 12) | (B64.indexOf(t[k + 2]) << 6) | B64.indexOf(t[k + 3]);
    ((o[j++] = v >> 16), (o[j++] = (v >> 8) & 255), (o[j++] = v & 255));
  }
  const s = { p: ((o[0] << 8) | o[1]) << 16 >> 16, i: Math.min(88, o[2]) },
    f = new Float32Array((o.length - 3) * 2);
  for (let k = 0; k < f.length; k++) (passo(s, (o[3 + (k >> 1)] >> (k & 1 ? 0 : 4)) & 15), (f[k] = s.p / 32768));
  return f;
}
const sessao = t => {
  try {
    navigator.audioSession && (navigator.audioSession.type = t);
  } catch {}
};
// volume so do PX, de 0 a 100
export const pxVol = () => {
  try {
    const v = localStorage.getItem('mrlife-pxv');
    return v == null ? 50 : lim(+v || 0, 0, 100);
  } catch {
    return 50;
  }
};
export function caixaPx(sh) {
  sh.insertAdjacentHTML('beforeend', `<h3>Volume do PX</h3><input type="range" id="pxv" min="0" max="100" step="5" value="${pxVol()}" aria-label="Volume do PX" style="width:100%;height:44px"><div class="ln"><span>Baixo</span><b>Bem alto</b></div><p style="margin-top:8px">Só a voz dos amigos. Quando alguém fala, o motor e o rádio baixam sozinhos.</p>`);
  sh.querySelector('#pxv').oninput = e => {
    try {
      localStorage.setItem('mrlife-pxv', e.target.value);
    } catch {}
  };
}
/* X: manda(texto), som() -> Som do jogo, diz, abafa(0..1), muda() */
export function criaPx(X) {
  let mic = null, // {ctx, st, no}
    abrindo = null,
    falo = 0,
    quer = 0,
    ini = 0,
    fecha = 0,
    ses = 0,
    seq = 0,
    fila = [],
    est = { p: 0, i: 0 },
    pos = 0,
    ult = 0,
    tCor = 0,
    nivel = 0;
  const quem = new Map(),
    // 0 quase nada, 50 bem acima do motor, 100 no limite do alto-falante
    saida = () => 0.15 + 20 * Math.pow(pxVol() / 100, 1.5);
  // ---- falar
  function pega(f, sr) {
    if (!falo) return;
    const r = sr / TX;
    let m = 0;
    for (; pos < f.length; pos += r) {
      const i = Math.floor(pos), a = i ? f[i - 1] : ult, v = Math.tanh((a + (f[i] - a) * (pos - i)) * 1.35);
      (fila.push(v), (m = Math.max(m, Math.abs(v))));
    }
    ((pos -= f.length), (ult = f[f.length - 1]), (nivel = m));
    while (fila.length >= PED) envia(fila.splice(0, PED));
  }
  const envia = f => X.manda(`${ses.toString(36)}.${(seq++).toString(36)}.${aperta(f, est)}`);
  async function abreMic() {
    if (mic) return mic;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('sem');
    sessao('play-and-record');
    const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: !0, noiseSuppression: !0, autoGainControl: !0 } }),
      AC = window.AudioContext || window.webkitAudioContext,
      ctx = new AC();
    const p = ctx.resume();
    p && p.catch && p.catch(() => {});
    const s = ctx.createMediaStreamSource(st), h = ctx.createBiquadFilter(), l = ctx.createBiquadFilter(), z = ctx.createGain();
    ((h.type = 'highpass'), (h.frequency.value = 280), (l.type = 'lowpass'), (l.frequency.value = 3000), (z.gain.value = 0));
    let no;
    try {
      const u = URL.createObjectURL(new Blob(["registerProcessor('px',class extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(2048);this.n=0}process(i){const c=i[0][0];if(c)for(let k=0;k<c.length;k++){this.b[this.n++]=c[k];if(this.n==2048){this.port.postMessage(this.b.slice());this.n=0}}return true}})"], { type: 'application/javascript' }));
      await ctx.audioWorklet.addModule(u);
      URL.revokeObjectURL(u);
      no = new AudioWorkletNode(ctx, 'px');
      no.port.onmessage = e => pega(e.data, ctx.sampleRate);
    } catch {
      no = ctx.createScriptProcessor(2048, 1, 1);
      no.onaudioprocess = e => pega(e.inputBuffer.getChannelData(0).slice(), ctx.sampleRate);
    }
    (s.connect(h), h.connect(l), l.connect(no), no.connect(z), z.connect(ctx.destination));
    const eu = (mic = { ctx, st, no });
    // ligacao ou outro aplicativo tomou o microfone
    st.getTracks().forEach(t => (t.onended = () => mic == eu && (solta(), fechaMic())));
    return mic;
  }
  function fechaMic() {
    clearTimeout(fecha);
    if (!mic) return;
    const m = mic;
    mic = null;
    m.st.getTracks().forEach(t => ((t.onended = null), t.stop()));
    m.ctx.close().catch(() => {});
    sessao('playback');
    const s = X.som();
    s && s._acorda && s._acorda();
  }
  async function fala() {
    if (falo || quer) return;
    quer = 1;
    clearTimeout(fecha);
    const pedia = !mic, t0 = performance.now();
    X.muda();
    try {
      await (abrindo ||= abreMic().finally(() => (abrindo = null)));
    } catch (e) {
      ((quer = 0), sessao('playback'), X.muda());
      return X.diz(e && e.message == 'sem' ? 'Este navegador não deixa usar o microfone.' : 'O PX precisa do microfone. Libere nos ajustes do navegador e tente de novo.', 5);
    }
    // soltou enquanto o aparelho pedia a permissao
    if (!quer) return (guarda(), pedia && performance.now() - t0 > 900 && X.diz('Microfone liberado. Segure o PX para falar.', 4), X.muda());
    ((falo = 1), (ini = performance.now()), (ses = (Math.random() * 46656) | 0), (seq = 0), (fila = []), (est = { p: 0, i: 0 }), (pos = 0), (ult = 0));
    meu(0);
    clearTimeout(tCor);
    tCor = setTimeout(() => (X.diz('PX: passou de 40 segundos, dê a vez.', 3), solta()), 4e4);
    (abafa(), X.muda());
  }
  const guarda = () => (clearTimeout(fecha), (fecha = setTimeout(fechaMic, 6e3)));
  function solta() {
    quer = 0;
    if (!falo) return;
    ((falo = 0), clearTimeout(tCor));
    if (fila.length > 400) (fila.length & 1 && fila.pop(), envia(fila));
    fila = [];
    X.manda(`${ses.toString(36)}.${(seq++).toString(36)}.`);
    meu(1);
    (guarda(), abafa(), X.muda());
  }
  // ---- ouvir
  // com alguem falando, motor, radio e caminhoes dos outros baixam bastante
  const abafa = () => X.abafa(falo ? 0.2 : [...quem.values()].some(q => q.on) ? 0.06 : 1);
  function canal(q, c) {
    if (q.ctx == c) return;
    ((q.ctx = c), (q.t = 0));
    const e = c.createGain(), h = c.createBiquadFilter(), l = c.createBiquadFilter(), p = c.createBiquadFilter(), k = c.createDynamicsCompressor(), g = c.createGain(), u = c.createGain(), fi = c.createDynamicsCompressor();
    ((h.type = 'highpass'), (h.frequency.value = 300), (l.type = 'lowpass'), (l.frequency.value = 3400), (p.type = 'peaking'), (p.frequency.value = 1900), (p.gain.value = 5), (k.threshold.value = -26), (k.ratio.value = 4), (g.gain.value = saida()), (u.gain.value = 0));
    // segura o pico para a voz subir sem estourar
    ((fi.threshold.value = -4), (fi.knee.value = 3), (fi.ratio.value = 20), (fi.attack.value = 0.002), (fi.release.value = 0.12));
    (e.connect(h), h.connect(l), l.connect(p), p.connect(k), k.connect(g), g.connect(fi), fi.connect(c.destination), u.connect(l));
    const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0), s = c.createBufferSource();
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    ((s.buffer = b), (s.loop = !0), s.connect(u), s.start());
    ((q.e = e), (q.u = u), (q.s = s), (q.g = g));
  }
  function bipe(c, para, t, f, d, v) {
    const o = c.createOscillator(), g = c.createGain();
    ((o.frequency.value = f), g.gain.setValueAtTime(0, t), g.gain.linearRampToValueAtTime(v, t + 0.008), g.gain.setValueAtTime(v, t + d - 0.01), g.gain.linearRampToValueAtTime(0, t + d));
    (o.connect(g), g.connect(para), o.start(t), o.stop(t + d + 0.02));
  }
  // barulho do aparelho: estalo da tecla e um sopro de chiado que abre ou fecha a transmissao
  function clec(q, c, t, fecha) {
    const b = c.createBuffer(1, Math.floor(c.sampleRate * 0.03), c.sampleRate), d = b.getChannelData(0), o = c.createBufferSource(), g = c.createGain();
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (c.sampleRate * 0.004));
    ((o.buffer = b), (g.gain.value = 0.7), o.connect(g), g.connect(q.e), o.start(t));
    const u = q.u.gain;
    (u.cancelScheduledValues(t), u.setValueAtTime(fecha ? 0.06 : 0.05, t + 0.01), u.setTargetAtTime(fecha ? 0 : q.fundo || 0, t + (fecha ? 0.16 : 0.12), 0.045));
  }
  const eu = { t: 0, fundo: 0 };
  function meu(fecha) {
    const s = X.som(), c = s && s.ctx;
    if (!c || c.state == 'closed' || s._mudo) return;
    canal(eu, c);
    eu.g.gain.value = 0.8;
    const t = c.currentTime + 0.01;
    if (fecha) (bipe(c, eu.e, t, 1180, 0.09, 0.22), bipe(c, eu.e, t + 0.1, 880, 0.1, 0.22), clec(eu, c, t + 0.21, 1));
    else clec(eu, c, t);
  }
  function fim(q) {
    if (!q.on) return;
    ((q.on = 0), clearTimeout(q.to));
    const c = q.ctx;
    if (c && c.state != 'closed') {
      const t = Math.max(c.currentTime + 0.02, q.t);
      // o "bip" de quem devolve a vez e o rabicho de chiado
      (bipe(c, q.e, t + 0.03, 1180, 0.09, 0.22), bipe(c, q.e, t + 0.13, 880, 0.1, 0.22));
      clec(q, c, t + 0.24, 1);
      setTimeout(() => !q.on && (abafa(), X.muda()), Math.max(0, (t - c.currentTime + 0.55) * 1e3));
    } else (abafa(), X.muda());
  }
  function chega(id, v, longe) {
    const m = /^([0-9a-z]{1,4})\.([0-9a-z]{1,4})\.(.*)$/.exec(v || ''),
      q = quem.get(id) || { on: 0, t: 0, s0: '', n: -1 };
    quem.set(id, q);
    if (!m) return fim(q);
    const n = parseInt(m[2], 36);
    if (q.s0 == m[1] && n <= q.n) return;
    const nova = q.s0 != m[1];
    ((q.s0 = m[1]), (q.n = n));
    if (!m[3]) return fim(q);
    const s = X.som(), c = s && s.ctx, f = abre(m[3]);
    if (!f || !c || c.state == 'closed' || s._mudo) return;
    canal(q, c);
    q.g.gain.value = saida();
    const ag = c.currentTime;
    if (nova || !q.on) ((q.t = Math.max(q.t, ag + 0.45)), (q.ul = f[0]), (q.fundo = 0.002 + 0.008 * Math.min(1, (longe || 0) / 9e3)), (q.en = 0), clec(q, c, q.t - 0.2));
    else if (q.t < ag + 0.02) q.t = ag + 0.25;
    if (q.t > ag + 3) return; // fila longa demais: pula para nao falar atrasado
    // sobe para 24 mil: Safari antigo nao toca 8 mil
    const b = c.createBuffer(1, f.length * 3, TX * 3), d = b.getChannelData(0), o = c.createBufferSource();
    // entre uma palavra e outra so sobra chiado do microfone: abaixa
    for (let k = 0, e = q.en || 0; k < f.length; k++) {
      const a = Math.abs(f[k]);
      ((e += (a - e) * (a > e ? 0.06 : 0.0016)), (f[k] *= 0.12 + 0.88 * Math.min(1, (e / 0.022) ** 1.5)), (q.en = e));
    }
    for (let k = 0; k < f.length; k++) {
      const a = k ? f[k - 1] : q.ul;
      for (let j = 0; j < 3; j++) d[k * 3 + j] = a + ((f[k] - a) * (j + 1)) / 3;
    }
    ((q.ul = f[f.length - 1]), (o.buffer = b), o.connect(q.e), o.start(q.t), (q.t += b.duration));
    q.toc = (q.toc || 0) + 1;
    clearTimeout(q.to);
    q.to = setTimeout(() => fim(q), 2500);
    if (!q.on) ((q.on = 1), abafa(), X.muda());
  }
  function saiu(id) {
    const q = quem.get(id);
    if (!q) return;
    fim(q);
    quem.delete(id);
    q.s && setTimeout(() => { try { q.s.stop(); q.g.disconnect(); } catch {} }, 1500);
  }
  function tudo() {
    (solta(), fechaMic());
    for (const k of [...quem.keys()]) saiu(k);
    X.abafa(1);
  }
  document.addEventListener('visibilitychange', () => document.hidden && (solta(), fechaMic()));
  return {
    fala, solta, chega, saiu, tudo,
    get falo() { return falo; },
    get quer() { return quer; },
    get mic() { return mic ? 'aberto' : 'fechado'; },
    get tempo() { return performance.now() - ini; },
    get nivel() { return nivel; },
    falando: () => [...quem].filter(q => q[1].on).map(q => q[0]),
    quem,
  };
}

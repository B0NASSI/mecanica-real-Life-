// Som e física dos motores. Sem dependências.
// criaNucleo é AUTOCONTIDA (vira texto para o AudioWorklet): não pode citar nada de fora dela.

/* ===================== NÚCLEO DE SOM ===================== */
export function criaNucleo(sr) {
  const PI = Math.PI, TAU = 2 * PI, sin = Math.sin, exp = Math.exp, abs = Math.abs, min = Math.min, max = Math.max;
  const sem = new Int32Array([22222]);
  const rnd = () => { sem[0] = Math.imul(sem[0], 1664525) + 1013904223; return (sem[0] >>> 0) / 4294967296; };
  const rnb = () => rnd() * 2 - 1;
  // biquads (forma direta II transposta)
  function Bq(tipo, f, q) { this.t = tipo; this.a = 0; this.b = 0; this.f(f, q); }
  Bq.prototype.f = function (f, q) {
    const w = TAU * min(f, sr * 0.45) / sr, c = Math.cos(w); this.w = sin(w); const al = sin(w) / (2 * q), n = 1 + al;
    if (this.t === 0) { this.b1 = (1 - c) / n; this.b0 = this.b2 = this.b1 / 2; }
    else if (this.t === 1) { this.b1 = -(1 + c) / n; this.b0 = this.b2 = -this.b1 / 2; }
    else { this.b0 = al / n; this.b1 = 0; this.b2 = -al / n; }
    this.a1 = -2 * c / n; this.a2 = (1 - al) / n;
  };
  Bq.prototype.p = function (x) {
    const y = this.b0 * x + this.a; this.a = this.b1 * x - this.a1 * y + this.b; this.b = this.b2 * x - this.a2 * y; return y;
  };
  const LP = (f, q) => new Bq(0, f, q || 0.707), HP = (f, q) => new Bq(1, f, q || 0.707), BP = (f, q) => new Bq(2, f, q);
  // tubo: guia de onda com reflexão invertida na ponta aberta e perda nos agudos
  function Tubo(ms, r, perda) { this.n = max(2, Math.round(ms * sr / 1000)); this.d = new Float32Array(this.n); this.i = 0; this.r = r; this.k = 1 - exp(-TAU * perda / sr); this.z = 0; }
  Tubo.prototype.p = function (x) {
    const o = this.d[this.i]; this.z += (o - this.z) * this.k; const y = x - this.r * this.z;
    this.d[this.i] = y; if (++this.i >= this.n) this.i = 0; return y;
  };

  // chute num ressonador: a resposta sai com amplitude ~k em qualquer frequência
  const bate1 = (b, k) => { b.a += k * b.w; };

  const TIPOS = {
    // Boxer: 2 e 4 saem direto no silencioso; 1 e 3 passam pelo trocador de calor. Como a ordem
    // 1-4-3-2 alterna curto/longo, nasce a componente de meia ignição, o "pó-pó-pó" do Fusca.
    boxer: { ordem: [0, 3, 2, 1], gan: [0.78, 1.0, 0.70, 1.08], atraso: [9, 0, 13, 0], via: [1, 0, 1, 0], sub: 6.5, ms: 0.36, cauda: 30, gordo: 0.24, irr: 0.17, jit: 2.6,
      tuboA: [1.9, 0.52, 2600], tuboB: [4.3, 0.58, 1500], tuboS: [1.35, 0.42, 3800], silF: 1150, silQ: 0.8, modos: [[128, 2.2, 0.9], [245, 3, 0.9], [410, 4, 0.75], [690, 5, 0.5]],
      apito: [[1240, 16, 1.0], [1790, 20, 0.7]], apG: 0.95, adm: [[210, 3], [480, 3]], admG: 0.45, vent: 0.95, pas: 28 * 1.8, valv: 0.85, vf: [1750, 3300], pinoF: [7100, 3700], dentes: 130, mot: 1, ge: 2.0, gr: 0.6, inj: 0 },
    seis: { ordem: [0, 4, 2, 5, 1, 3], gan: [0.96, 1.02, 1.05, 1.03, 1.0, 0.94], atraso: [3, 1.5, 0, 0, 1.5, 3], via: [0, 0, 0, 1, 1, 1], sub: 11, ms: 0.50, cauda: 52, gordo: 0.15, irr: 0.085, jit: 1.2,
      tuboA: [5.6, 0.50, 1500], tuboB: [6.0, 0.50, 1500], tuboS: [3.4, 0.46, 2000], silF: 760, silQ: 0.9, modos: [[88, 1.6, 0.8], [142, 2.2, 1.2], [225, 2.8, 1.3], [345, 3.5, 0.9], [560, 4, 0.45]],
      apito: [[300, 3, 0.5], [620, 4, 0.25]], apG: 0.5, adm: [[105, 2.5], [265, 2.6]], admG: 0.95, vent: 0.34, pas: 4, valv: 0.24, vf: [1350, 2600], pinoF: [5700, 2900], dentes: 153, mot: 0.8, ge: 1.7, gr: 0.9, inj: 0 },
    injet: { ordem: [0, 4, 2, 5, 1, 3], gan: [0.98, 1.0, 1.01, 1.01, 1.0, 0.98], atraso: [1, 0, 0, 0, 0, 1], via: [0, 0, 0, 1, 1, 1], sub: 15, ms: 0.62, cauda: 62, gordo: 0.11, irr: 0.03, jit: 0.4,
      tuboA: [4.6, 0.36, 1200], tuboB: [4.6, 0.36, 1200], tuboS: [3.9, 0.34, 1700], silF: 600, silQ: 0.75, modos: [[104, 1.6, 0.7], [185, 2, 1.1], [310, 2.4, 0.9], [520, 3, 0.4]],
      apito: [[420, 3, 0.4], [900, 3, 0.2]], apG: 0.32, adm: [[170, 3.2], [345, 3.6]], admG: 1.5, vent: 0.16, pas: 9, valv: 0.12, vf: [1900, 3900], pinoF: [5800, 3000], dentes: 142, mot: 0.72, ge: 1.6, gr: 0.8, inj: 1 },
    // quatro em linha: ignição a cada 180 graus, segunda ordem forte, ronco mais seco e agudo que o seis
    quatro: { ordem: [0, 2, 3, 1], gan: [0.94, 1.05, 0.97, 1.02], atraso: [2, 0, 0, 2], via: [0, 0, 0, 0], sub: 11, ms: 0.50, cauda: 48, gordo: 0.14, irr: 0.045, jit: 0.7,
      tuboA: [3.6, 0.46, 1700], tuboB: [3.6, 0.46, 1700], tuboS: [3.0, 0.44, 2200], silF: 800, silQ: 0.85, modos: [[112, 1.7, 0.8], [205, 2.2, 1.2], [370, 2.6, 1.0], [640, 3.2, 0.55]],
      apito: [[520, 3, 0.4], [1100, 4, 0.22]], apG: 0.4, adm: [[190, 2.8], [430, 3]], admG: 1.3, vent: 0.10, pas: 9, valv: 0.20, vf: [2100, 4100], pinoF: [6300, 3200], dentes: 135, mot: 0.85, ge: 1.8, gr: 0.75, inj: 1 },
    // quatro pequeno a carburador, comando no cabeçote: ronco curto e estalado, gosta de giro
    ohc: { ordem: [0, 2, 3, 1], gan: [0.92, 1.06, 0.95, 1.04], atraso: [3, 0, 0, 3], via: [0, 0, 0, 0], sub: 9, ms: 0.42, cauda: 38, gordo: 0.15, irr: 0.085, jit: 1.3,
      tuboA: [2.9, 0.50, 2100], tuboB: [2.9, 0.50, 2100], tuboS: [2.4, 0.46, 2700], silF: 960, silQ: 0.9, modos: [[134, 1.9, 0.8], [248, 2.4, 1.2], [455, 3.0, 1.0], [780, 3.6, 0.6]],
      apito: [[640, 4, 0.4], [1280, 5, 0.22]], apG: 0.5, adm: [[230, 2.8], [520, 3]], admG: 1.0, vent: 0.10, pas: 9, valv: 0.42, vf: [2000, 3900], pinoF: [6700, 3400], dentes: 124, mot: 0.8, ge: 1.9, gr: 0.75, inj: 0 },
    // quatro com varetas: mais grave e abafado, com o tique das válvulas aparecendo na lenta
    ohv: { ordem: [0, 2, 3, 1], gan: [0.96, 1.04, 0.98, 1.0], atraso: [4, 0, 0, 4], via: [0, 0, 0, 0], sub: 10, ms: 0.48, cauda: 44, gordo: 0.17, irr: 0.090, jit: 1.4,
      tuboA: [4.2, 0.48, 1500], tuboB: [4.2, 0.48, 1500], tuboS: [3.3, 0.44, 1900], silF: 720, silQ: 0.85, modos: [[98, 1.7, 0.9], [176, 2.2, 1.2], [315, 2.8, 0.95], [560, 3.4, 0.45]],
      apito: [[440, 3, 0.4], [900, 4, 0.2]], apG: 0.42, adm: [[165, 2.6], [380, 2.8]], admG: 0.95, vent: 0.26, pas: 5, valv: 0.55, vf: [1600, 3100], pinoF: [6100, 3100], dentes: 132, mot: 0.85, ge: 1.8, gr: 0.8, inj: 0 },
    // cinco em linha 20V: ignição a cada 144 graus, pulsação ímpar que dá o ronco rouco e cantado
    cinco: { ordem: [0, 1, 3, 4, 2], gan: [0.90, 1.08, 0.97, 1.06, 0.92], atraso: [3.2, 0.8, 0, 1.6, 4.2], via: [0, 0, 0, 0, 0], sub: 13, ms: 0.50, cauda: 54, gordo: 0.13, irr: 0.030, jit: 0.5,
      tuboA: [4.4, 0.52, 1900], tuboB: [4.4, 0.52, 1900], tuboS: [3.4, 0.46, 2400], silF: 860, silQ: 0.95, modos: [[118, 1.7, 0.8], [230, 2.4, 1.3], [410, 3.0, 1.15], [720, 3.4, 0.6]],
      apito: [[560, 4, 0.45], [1180, 5, 0.25]], apG: 0.42, adm: [[180, 3], [400, 3.4]], admG: 1.45, vent: 0.10, pas: 9, valv: 0.17, vf: [2400, 4600], pinoF: [6300, 3200], dentes: 135, mot: 0.8, ge: 1.7, gr: 0.78, inj: 1 },
    // ===== diesel: rm = giro cheio; dz = batida seca da combustão [ganho, 4 ressonâncias do bloco]; tg = assobio da turbina =====
    // Scania 11 litros turbo dos anos 70: grave, áspero, com muita batida e escape aberto para cima
    sc111: { ordem: [0, 4, 2, 5, 1, 3], gan: [0.93, 1.05, 1.0, 1.06, 0.97, 1.0], atraso: [2, 0, 1, 1, 0, 2], via: [0, 0, 0, 1, 1, 1], sub: 11, ms: 0.95, cauda: 60, gordo: 0.22, irr: 0.055, jit: 0.8, rm: 2300, tg: 0.8, tf: [1100, 5200], dz: [1.0, 620, 1180, 1950, 3100],
      tuboA: [5.8, 0.48, 1100], tuboB: [6.9, 0.48, 1100], tuboS: [5.4, 0.46, 1700], silF: 520, silQ: 0.9, modos: [[72, 1.5, 0.55], [128, 1.9, 1.1], [215, 1.9, 1.4], [345, 2.4, 1.4], [560, 3.4, 0.8]],
      apito: [[330, 3, 0.5], [760, 4, 0.35]], apG: 0.6, adm: [[120, 2.5], [310, 2.6]], admG: 0.7, vent: 0.75, pas: 6, valv: 0.45, vf: [1500, 2700], pinoF: [4300, 2400], dentes: 158, mot: 0.62, ge: 2.0, gr: 1.05, corpo: 2.9, hp: 90, inj: 1,
      am: { a: 'gA', b: 'gB', c: 'e3', cg: 0.45, x: [780, 1350], eq: [[230, 0.8, 0.9], [620, 0.9, 0.4], [2600, 0.8, 0.4]], bt: 0.42, pul: 0.40, sat: 1.4, g: 0.20, ir: 0.12 } },
    // Scania 113: mais redondo e encorpado, pulsos cheios, ronco rasgado em carga e turbina cantando por cima
    sc113: { ordem: [0, 4, 2, 5, 1, 3], gan: [0.97, 1.03, 1.0, 1.04, 0.98, 1.0], atraso: [1, 0, 0.5, 0.5, 0, 1], via: [0, 0, 0, 1, 1, 1], sub: 12, ms: 0.95, cauda: 62, gordo: 0.24, irr: 0.032, jit: 0.45, rm: 2150, tg: 1.25, tf: [900, 4300], dz: [0.95, 480, 900, 1500, 2500],
      tuboA: [6.6, 0.42, 1100], tuboB: [7.6, 0.42, 1100], tuboS: [4.6, 0.40, 1700], silF: 560, silQ: 0.9, modos: [[72, 1.3, 0.5], [130, 1.3, 1.2], [205, 1.5, 1.6], [310, 1.8, 1.3], [480, 2.2, 1.4]],
      apito: [[280, 3, 0.55], [640, 4, 0.32]], apG: 0.55, adm: [[105, 2.5], [280, 2.6]], admG: 0.8, vent: 0.60, pas: 8, valv: 0.28, vf: [1400, 2500], pinoF: [4100, 2300], dentes: 158, mot: 0.62, ge: 1.5, gr: 1.3, corpo: 3.4, hp: 85, inj: 1,
      am: { a: 'gA', b: 'gB', c: 'e3', cg: 0, x: [760, 1300], eq: [[190, 0.7, 1.5], [420, 0.8, 0.7], [1900, 0.7, -0.35]], bt: 0.20, pul: 0.48, sat: 1.1, g: 0.215, ir: 0.06 } },
    // FNM: a base é o ronco do 113 (sem turbina, mais irregular) com pancada e lata por cima
    fnm: { ordem: [0, 4, 2, 5, 1, 3], gan: [0.88, 1.08, 0.96, 1.10, 0.94, 1.02], atraso: [1, 0, 0.5, 0.5, 0, 1], via: [0, 0, 0, 1, 1, 1], sub: 12, ms: 0.95, cauda: 62, gordo: 0.24, irr: 0.05, jit: 0.6, rm: 2100, tg: 0, dz: [1.25, 760, 1480, 2450, 3700],
      tuboA: [6.6, 0.42, 1100], tuboB: [7.6, 0.42, 1100], tuboS: [4.6, 0.40, 1700], silF: 560, silQ: 0.9, modos: [[72, 1.3, 0.5], [130, 1.3, 1.2], [205, 1.5, 1.6], [310, 1.8, 1.3], [480, 2.2, 1.4]],
      apito: [[280, 3, 0.55], [640, 4, 0.32]], apG: 0.55, adm: [[105, 2.5], [280, 2.6]], admG: 0.5, vent: 0.25, pas: 6, valv: 0.45, vf: [1700, 3100], pinoF: [4600, 2600], dentes: 150, mot: 0.66, ge: 1.5, gr: 1.3, corpo: 3.4, hp: 85, inj: 1,
      am: { a: 'gA', b: 'gB', c: 'e3', cg: 0, x: [760, 1300], eq: [[85, 0.8, -0.35], [190, 0.7, 1.1], [420, 0.8, 0.9], [1900, 0.7, -0.25]], bt: 0.20, pul: 0.26, sat: 1.1, g: 0.185, ir: 0.10, lata: 1 } },
    // Mercedes 352: mesma base gravada da Scania, sem turbina, mais leve e mais aberto
    om352: { ordem: [0, 4, 2, 5, 1, 3], gan: [0.90, 1.09, 0.97, 1.10, 0.92, 1.02], atraso: [1.5, 0, 0.5, 0.5, 0, 1.5], via: [0, 0, 0, 1, 1, 1], sub: 11, ms: 0.95, cauda: 60, gordo: 0.23, irr: 0.050, jit: 0.7, rm: 2900, gv: 0.24, tg: 0, dz: [0.95, 560, 1050, 1750, 2900],
      tuboA: [6.2, 0.44, 1150], tuboB: [7.0, 0.44, 1150], tuboS: [4.8, 0.42, 1700], silF: 560, silQ: 0.9, modos: [[78, 1.3, 0.6], [138, 1.4, 1.2], [215, 1.6, 1.5], [330, 1.9, 1.2], [510, 2.4, 1.0]],
      apito: [[300, 3, 0.5], [680, 4, 0.3]], apG: 0.5, adm: [[110, 2.5], [290, 2.6]], admG: 0.42, vent: 0.28, pas: 6, valv: 0.34, vf: [1500, 2700], pinoF: [4500, 2500], dentes: 148, mot: 0.66, ge: 1.5, gr: 1.2, corpo: 3.2, hp: 80, inj: 1,
      am: { a: 'gA', b: 'gB', c: 'e3', cg: 0.22, x: [800, 1400], eq: [[165, 0.7, 1.3], [420, 0.8, 0.8], [1100, 0.9, 0.75], [2700, 0.7, 0.9]], bt: 0.26, pul: 0.42, sat: 1.25, g: 0.20, ir: 0.10, de: 2.6 } },
    // MWM de quatro cilindros: batida forte e separada, a gravação anda no passo de quatro explosões
    mwm4: { ordem: [0, 2, 3, 1], gan: [0.92, 1.07, 0.96, 1.04], atraso: [2, 0, 0, 2], via: [0, 0, 0, 0], sub: 11.5, ms: 0.95, cauda: 58, gordo: 0.23, irr: 0.060, jit: 0.9, rm: 2900, gv: 0.18, tg: 0, dz: [1.1, 640, 1200, 2000, 3200],
      tuboA: [6.0, 0.46, 1200], tuboB: [6.0, 0.46, 1200], tuboS: [4.6, 0.42, 1800], silF: 580, silQ: 0.9, modos: [[74, 1.3, 0.8], [132, 1.4, 1.3], [215, 1.7, 1.4], [340, 2.0, 1.1], [540, 2.5, 0.8]],
      apito: [[320, 3, 0.45], [720, 4, 0.28]], apG: 0.5, adm: [[115, 2.5], [300, 2.6]], admG: 0.42, vent: 0.24, pas: 6, valv: 0.38, vf: [1600, 2900], pinoF: [4700, 2600], dentes: 140, mot: 0.7, ge: 1.6, gr: 1.15, corpo: 3.0, hp: 75, inj: 1,
      am: { a: 'gA', b: 'gB', c: 'e3', cg: 0.30, x: [560, 1050], eq: [[150, 0.7, 1.2], [440, 0.8, 0.9], [1300, 0.9, 0.6], [2700, 0.7, 0.7]], bt: 0.40, pul: 0.46, sat: 1.3, g: 0.20, ir: 0.13, de: 2.2 } },
    // três cilindros de trator: "tuc-tuc-tuc" grave e marcado no cano de pé
    mwm3: { ordem: [0, 2, 1], gan: [0.93, 1.08, 1.0], atraso: [2, 0, 1], via: [0, 0, 0], sub: 12, ms: 1.0, cauda: 60, gordo: 0.24, irr: 0.070, jit: 1.1, rm: 2400, gv: 0.12, tg: 0, dz: [1.2, 620, 1150, 1900, 3000],
      tuboA: [5.2, 0.50, 1300], tuboB: [5.2, 0.50, 1300], tuboS: [4.4, 0.46, 1900], silF: 620, silQ: 1.0, modos: [[70, 1.3, 0.9], [125, 1.5, 1.4], [205, 1.8, 1.4], [330, 2.2, 1.1]],
      apito: [[330, 4, 0.5], [760, 5, 0.3]], apG: 0.55, adm: [[115, 2.5], [300, 2.6]], admG: 0.40, vent: 0.24, pas: 6, valv: 0.42, vf: [1600, 2900], pinoF: [4700, 2600], dentes: 136, mot: 0.7, ge: 1.7, gr: 1.15, corpo: 3.0, hp: 70, inj: 1,
      am: { a: 'gA', b: 'gB', c: 'e3', cg: 0.25, x: [430, 860], eq: [[140, 0.7, 1.2], [460, 0.8, 1.0], [1300, 0.9, 0.9], [2700, 0.7, 0.9]], bt: 0.46, pul: 0.60, sat: 1.3, g: 0.20, ir: 0.15, de: 1.5 } }
  };

  // gravações reais de diesel, já fatiadas em ciclos do motor: a posição do virabrequim escolhe o ponto do som
  const CAB = {"gA": [0, 20, 4652, 6.2904], "gB": [93040, 46, 1988, 5.6153], "e3": [184488, 19, 3600, 4.8688], "ht": [252888, 32, 700, 5.2122]};
  let G = null;
  let FL = null, PN = null; const fls = [];
  function le16(u8) { const n = u8.length >> 1, b = new Float32Array(n + 1); for (let i = 0; i < n; i++) { const v = u8[2 * i] | u8[2 * i + 1] << 8; b[i] = (v > 32767 ? v - 65536 : v) / 32768; } return b; }
  function som2(u8) { FL = le16(u8); }
  function som3(u8) { PN = le16(u8); }
  function banco(u8) {
    const mu = new Float32Array(256); for (let i = 0; i < 256; i++) { const v = (i > 127 ? i - 256 : i) / 127; mu[i] = (v < 0 ? -1 : 1) * (Math.pow(256, abs(v)) - 1) / 255; }
    const g = {}; for (const k in CAB) { const c = CAB[k], N = c[1] * c[2], d = new Float32Array(N + 1); for (let i = 0; i < N; i++) d[i] = mu[u8[c[0] + i]] * c[3]; g[k] = { d, n: c[1], N: c[2] }; } G = g;
  }
  // toca-ciclos: anda pela gravação e de tempos em tempos salta para outro trecho, misturando durante uma volta
  function Fita() { this.i = 0; this.j = -1; this.k = 6; }
  Fita.prototype.vira = function (q) { if (this.j >= 0) { this.i = this.j + 1; this.j = -1; this.k = 4 + Math.floor(rnd() * 5); } else this.i++; if (this.i >= q.n - 1) this.i = q.n - 2; if (--this.k <= 0 || this.i >= q.n - 2) this.j = Math.floor(rnd() * (q.n - 3)); };
  Fita.prototype.p = function (q, f) { const x = f * q.N, a = Math.floor(x), w = x - a; let o = this.i * q.N + a, y = q.d[o] + (q.d[o + 1] - q.d[o]) * w; if (this.j >= 0) { o = this.j * q.N + a; const z = q.d[o] + (q.d[o + 1] - q.d[o]) * w, c = f * f * (3 - 2 * f); y += (z - y) * c; } return y; };
  const fA = new Fita(), fB = new Fita(), fC = new Fita(), bat = [0, 1, 2, 3].map(() => ({ o: 0, t: 1e9, g: 0, v: 0.5 })); let batI = 0, amEq = null, amLP = null, amHP = null, amAr = null;

  // FNM: tudo calculado, sem gravação e sem chiado. Corpo = um filtro por faixa (ganho na lenta e em carga); lata = chapas que ressoam
  // passa-tudo: o cano espalha a explosão no tempo sem abafar
  function Espalha(ms, g) { this.b = new Float32Array(Math.max(1, Math.round(ms * sr / 1000))); this.i = 0; this.g = g; }
  Espalha.prototype.p = function (x) { const d = this.b[this.i], y = d - this.g * x; this.b[this.i] = x + this.g * y + 1e-20; if (++this.i >= this.b.length) this.i = 0; return y; };
  const BKF = [[62, 1.0], [118, 1.3], [215, 1.6], [350, 1.9], [520, 2.2], [760, 2.6], [1080, 2.6], [1500, 2.6], [2050, 2.4], [2850, 2.0], [4000, 1.8], [6000, 1.4]], BK0 = [0.16, 0.218, 0.593, 0.859, 0.488, 1.487, 1.693, 1.932, 3.178, 4.622, 2.209, 10.295], BK1 = [0.174, 0.557, 0.628, 0.444, 0.361, 2.208, 1.914, 1.534, 2.128, 2.35, 0.857, 1.754], LTG = [1, 1, 0.95, 0.9, 0.8, 0.6], LTF = [[1210, 22], [1730, 26], [2290, 30], [2980, 32], [3870, 34], [5150, 34]];
  let bk = null, lt = null, ltg = [1, 1, 1, 1, 1, 1], gvS = null, esp = null;
  let T = null, n = 4, nome = '';
  let tA, tB, tS, sil, sil2, modos, apitos, adm, valv, fan, tq, pinoB, bateB, dzB, dzN, hpD, escHP, escBP, admN, tiqB, sopB;
  const alvo = { rpm: 0, carga: 0, acel: 0, pino: 0, rico: 0, pobre: 0, atraso: 0, furo: 0, correia: 0, bate: 0, motorArr: 0, vol: 1, sala: 1, queima: 0, turbo: 0, asp: 0, eixo: 0, pente: 0, tub: 0, vento: 0 };
  const s = {}; for (const k in alvo) s[k] = alvo[k]; s.vol = 0;
  let pf = [1, 1, 1, 1, 1, 1], qq = [1, 1, 1, 1, 1, 1], tec = [0, 0, 0, 0, 0, 0], vaz = [0, 0, 0, 0, 0, 0];
  const ini = new Float64Array(6), amp = new Float64Array(6), chama = new Float64Array(6), tiq = new Float64Array(12);
  // estado que muda a cada amostra vive num objeto só (variável solta de closure aloca memória a cada escrita)
  const V = { fw: 0.5, fp: 0.5, tbW: 0.5, ronco: 0.5, maoL: 1, tbF: 0.5, fase: 0.5, rpm1: 0.5, rpm2: 0.5, tranco: 0.5, trMed: 0.5, lento: 0.5, galA: 0.5, correiaF: 0.5, corA: 0.5, corM: 0.5, mesh: 0.5, vf: 0.5, dcx: 0.5, dcy: 0.5, marrom: 0.5, pop: 0.5, popV: 0.5, popN: 0.5, esp: 0.5, espV: 0.5, popS: 0.5, espS: 0.5, gTroca: 0.5, dzE: 0.5, amG: 0.5, amAlvo: 0.5, amX: 0.5, l2: 0.5, l3: 0.5, pa: 0.5, pq: 0.5, pr: 0.5, pn: 0.5, pd: 0.5, pv: 0.5, la: 0.5, lb: 0.5 }; for (const k in V) V[k] = 0; V.gTroca = 1;
  const pnB = BP(760, 1.5), pnB2 = BP(760, 1.1), pnL = LP(1250, 0.6), tbB = BP(5200, 9), tbS = BP(1150, 0.9), grv = LP(210, 0.8), grvH = HP(230, 0.8), ven = LP(520, 0.6), ven2 = BP(1700, 0.6);
  const espB = BP(620, 1.1), espC = BP(1900, 0.9);
  let trocar = null;
  const suj = LP(6500), popL = LP(260), chi = BP(2300, 0.7), fanB = BP(700, 0.55), arrB = BP(1500, 0.8), sibBP = BP(4200, 0.8), pres = HP(260);
  // sala de oficina: 4 atrasos realimentados
  const sD = [0.0297, 0.0371, 0.0411, 0.0437].map(t => new Float32Array(Math.round(t * sr))), sI = [0, 0, 0, 0], sZ = [0, 0, 0, 0];

  function monta(tp) {
    T = TIPOS[tp]; nome = tp; n = T.ordem.length;
    tA = new Tubo(...T.tuboA); tB = new Tubo(...T.tuboB); tS = new Tubo(...T.tuboS);
    sil = LP(T.silF, T.silQ); sil2 = LP(T.silF * 1.9, 0.6);
    modos = T.modos.map(m => ({ b: BP(m[0], m[1]), g: m[2] })); apitos = T.apito.map(m => ({ b: BP(m[0], m[1]), g: m[2] }));
    adm = T.adm.map(m => BP(m[0], m[1])); admN = BP(T.adm[1][0] * 2.2, 0.8);
    valv = [BP(T.vf[0], 9), BP(T.vf[1], 11)]; tiqB = []; for (let c = 0; c < 6; c++) tiqB.push(BP((nome === 'boxer' ? 2350 : 1950) + c * 95, 13), BP(950 + c * 40, 7));
    pinoB = [BP(T.pinoF[0], 30), BP(T.pinoF[1], 22)]; bateB = [BP(165, 5), BP(430, 7), BP(880, 9)];
    dzB = T.dz ? T.dz.slice(1).map((f, i) => BP(f, 4.5 + i)) : null; dzN = T.dz ? BP(T.dz[3] * 1.15, 1.1) : null; V.dzE = 0; hpD = T.dz ? HP(T.hp || 60, 0.7) : null;
    sopB = BP(1150, 0.9); escHP = HP(180); escBP = BP(1500, 0.7);
    amEq = T.am ? T.am.eq.map(e => ({ b: BP(e[0], e[1]), g: e[2] })) : null; amLP = LP(480, 0.7); amHP = HP(70, 0.7); amAr = LP(9000, 0.7); V.amG = 0; V.amAlvo = 0; bk = BKF.map(m => BP(m[0], m[1])); lt = LTF.map(m => BP(m[0], m[1])); gvS = LP(260, 0.8); esp = [new Espalha(1.3, 0.55), new Espalha(2.9, 0.55), new Espalha(4.7, 0.5), new Espalha(7.9, 0.4)]; V.l2 = V.l3 = V.pa = V.pq = V.pr = V.pn = V.pd = V.pv = V.la = V.lb = 0;
    ini.fill(-9); amp.fill(0); chama.fill(0);
  }
  monta('boxer');

  // ---- efeitos: listas de grãos [tipo, início s, duração s, ganho, f0, f1, Q/harmônicos, ataque s, sustentado]
  const graos = [], dF1 = exp(-1 / (0.015 * sr)), dF2 = exp(-1 / (0.10 * sr)), FLG = 1.2;
  function grao(tipo, t0, dur, g, f0, f1, q, atk, sus) {
    if (graos.length > 90) graos.shift();
    graos.push({ tipo, t: -t0, dur, g, f0, f1: f1 || f0, q: q || 1, atk: atk || 0.0012, sus: sus || 0, ph: 0, b: tipo === 'r' ? BP(f0, q || 1) : null, k: 0 });
  }
  // um ciclo da buzina: caminhao com os harmonicos medios fortes (latao), carro mais nasal
  const onda = A => { const w = new Float32Array(1025); let m = 0; for (let i = 0; i < 1025; i++) { let v = 0; for (let n = 0; n < A.length; n++) v += A[n] * Math.sin(TAU * (n + 1) * i / 1024 + n * n * 0.7); w[i] = v; m = Math.max(m, Math.abs(v)); } for (let i = 0; i < 1025; i++) w[i] /= m; return w; };
  // tres cornetas a ar, a "verdureira": notas e harmonicos medidos numa buzina de verdade
  const dB = a => a.map(v => Math.pow(10, v / 20));
  const CN = [[-6, -8, -7, -8, -10, -15, -22, -20, -26], [-6, -2, -8, -5, -13, -14, -16, -21, -27], [-14, 0, -6, -9, -8, -11, -20, -24]].map(a => onda(dB(a)));
  const BZC = onda([0.6, 0.5, 0.75, 0.55, 0.5, 0.32, 0.2, 0.12, 0.06]), CNT = { sc113: 1, sc111: 0.975, fnm: 0.95, om352: 1.03, mwm4: 1.055 }, bzs = [];
  const EF = {
    chave(o) { const m = o.n || 5; for (let i = 0; i < m; i++) { const t = i * 0.052 + rnd() * 0.004, f = 2900 + rnd() * 350; grao('r', t, 0.016, 0.55, f, f, 5); grao('t', t, 0.02, 0.10, f * 1.62, f * 1.6); grao('t', t, 0.014, 0.10, 880); } },
    torque() { grao('r', 0, 0.02, 0.8, 1900, 0, 3); grao('t', 0, 0.09, 0.35, 1480, 1440); grao('t', 0, 0.05, 0.3, 310, 240); grao('r', 0.045, 0.014, 0.45, 3300, 0, 4); grao('t', 0.045, 0.06, 0.16, 2210); },
    espana() { for (let i = 0; i < 7; i++) { const t = i * 0.035 + rnd() * 0.012; grao('r', t, 0.03, 0.55 - i * 0.05, 1100 - i * 70, 0, 2.5); grao('t', t, 0.03, 0.2, 520 - i * 35, 300); } grao('r', 0.02, 0.28, 0.35, 2600, 900, 3, 0.03); grao('t', 0.27, 0.12, 0.35, 150, 90); },
    lixa(o) { const f = o.forca == null ? 0.6 : o.forca; grao('r', 0, o.dur || 0.16, 0.22 + 0.3 * f, 3300 + rnd() * 900, 4300, 0.9, 0.035, 1); grao('r', 0, o.dur || 0.16, 0.16 * f, 1300, 1600, 1.2, 0.035, 1); },
    spray(o) { const d = o.dur || 0.2; grao('r', 0, d, 0.42, 6200, 6200, 0.7, 0.03, 1); grao('r', 0, d, 0.14, 2600, 2600, 0.9, 0.03, 1); },
    martelo() { grao('r', 0, 0.018, 0.9, 2400, 0, 1.2); grao('t', 0, 0.30, 0.30, 1130, 1120); grao('t', 0, 0.22, 0.22, 2685); grao('t', 0, 0.12, 0.15, 4310); grao('t', 0, 0.07, 0.6, 190, 110); },
    pisa() { grao('r', 0, 0.05, 0.16, 300 + rnd() * 90, 0, 1.1, 0.004); grao('t', 0, 0.06, 0.13, 74, 52, 1, 0.003); },
    moeda() { grao('t', 0, 0.09, 0.3, 1976, 0, 1, 0.002); grao('t', 0.075, 0.42, 0.34, 2637, 0, 1, 0.002); grao('t', 0.075, 0.25, 0.1, 5274); },
    vitoria() { [[0, 392], [0.13, 523.25], [0.26, 659.25], [0.39, 783.99], [0.62, 659.25], [0.75, 783.99], [0.75, 1046.5], [0.75, 523.25]].forEach(x => grao('m', x[0], x[0] > 0.7 ? 1.0 : 0.3, 0.17, x[1], 0, 1, 0.008)); },
    porta() { grao('t', 0, 0.16, 0.9, 98, 62, 1, 0.003); grao('r', 0, 0.09, 0.75, 420, 0, 1.2, 0.002); grao('r', 0.018, 0.03, 0.5, 1700, 0, 2.5); grao('t', 0.018, 0.10, 0.1, 740); grao('r', 0.06, 0.05, 0.18, 2500, 0, 2); },
    solta() { grao('r', 0, 0.02, 0.5, 1500, 0, 2); grao('t', 0, 0.06, 0.35, 330, 210); grao('r', 0.09, 0.03, 0.25, 2300, 0, 3); grao('t', 0.09, 0.08, 0.12, 1650); },
    encaixa() { grao('r', 0, 0.012, 0.5, 2600, 0, 3); grao('t', 0.012, 0.075, 0.55, 230, 170); grao('r', 0.05, 0.018, 0.6, 1500, 0, 2.5); grao('t', 0.05, 0.05, 0.2, 980); },
    erro() { grao('m', 0, 0.16, 0.26, 207, 200, 1, 0.006); grao('m', 0.15, 0.28, 0.26, 155, 146, 1, 0.006); },
    // lataria: um som para cada ferramenta (chamado em sequência enquanto o dedo está na chapa)
    f_agua() { grao('r', 0, 0.22, 0.34, 7200, 6200, 0.6, 0.05, 1); grao('r', 0, 0.22, 0.30, 900, 760, 0.7, 0.05, 1); for (let i = 0; i < 3; i++) grao('t', rnd() * 0.15, 0.03, 0.10, 900 + rnd() * 1500, 500 + rnd() * 500); },
    f_disco(o) { const f = o.forca || 0; grao('b', 0, 0.20, 0.10, 232 - 26 * f, 228 - 26 * f, 1, 0.045, 1); grao('b', 0, 0.20, 0.06, 466 - 50 * f, 460 - 50 * f, 1, 0.045, 1); grao('r', 0, 0.20, 0.12 + 0.55 * f, 3900, 4500, 2.6, 0.045, 1); grao('r', 0, 0.20, 0.30 * f, 6800, 6100, 3, 0.045, 1); },
    f_massa() { grao('r', 0, 0.26, 0.42, 520, 300, 1.4, 0.07, 1); grao('r', 0.05, 0.16, 0.12, 1500, 900, 5, 0.04, 1); grao('t', 0.24, 0.05, 0.16, 210, 130); },
    f_lixa(o) { V.maoL = V.maoL > 0 ? -1 : 1; const g = 0.20 + 0.20 * (o.forca || 0), v = V.maoL > 0; grao('r', 0, 0.17, g, v ? 2300 : 3500, v ? 3500 : 2200, 0.9, 0.06, 1); grao('r', 0, 0.15, g * 0.4, v ? 5200 : 6000, 5600, 0.8, 0.06, 1); },
    f_fundo() { grao('r', 0, 0.21, 0.36, 2700, 2700, 0.7, 0.05, 1); grao('r', 0, 0.21, 0.12, 1100, 1100, 0.8, 0.05, 1); },
    f_tinta() { grao('r', 0, 0.21, 0.40, 7600, 7600, 0.8, 0.05, 1); grao('r', 0, 0.21, 0.07, 4000, 4000, 1.5, 0.05, 1); },
    f_polir(o) { grao('b', 0, 0.20, 0.12, 92, 92, 1, 0.045, 1); grao('t', 0, 0.20, 0.16, 184, 184, 1, 0.045, 1); grao('r', 0, 0.20, 0.14 + 0.1 * (o.forca || 0), 750, 820, 1.2, 0.045, 1); },
    f_nada() { grao('r', 0, 0.10, 0.10, 900, 700, 1, 0.03, 1); },
    lata() { for (let i = 0; i < 6; i++) { grao('t', i * 0.075 + rnd() * 0.02, 0.05, 0.16, 2600 + rnd() * 500); grao('r', i * 0.075, 0.02, 0.2, 1900, 0, 3); } },
    alivio(o) { const g = o.g || 0.6; const d = 0.22 + 0.28 * g; grao('r', 0, d, 0.95 * g, 6200, 2300, 0.9, 0.006, 1); grao('r', 0, d * 0.8, 0.55 * g, 2900, 1100, 1.3, 0.006, 1); grao('r', 0, 0.03, 0.5 * g, 900, 500, 1.2, 0.002); grao('t', 0.01, d * 0.7, 0.05 * g, 3600, 1500, 1, 0.02, 1); },
    // turbo de caminhão: sem válvula e sem flutter, só o ar da admissão esvaziando, baixo e curto
    sopro(o) { const g = o.g || 0.6, d = 0.26 + 0.2 * g; grao('r', 0, d, 0.26 * g, 2100, 800, 0.8, 0.035, 1); grao('r', 0, d * 0.8, 0.12 * g, 4200, 1900, 0.9, 0.04, 1); },
    // turbo sem válvula de alívio: a pressão volta em golpes pelo compressor, "stu-tu-tu-tu"
// gravação do flutter: pressão alta toca desde o começo; pressão baixa entra no terceiro sopro, mais fraca
    flutter(o) { if (!FL) return; const g = Math.max(0.25, min(1, (o.g || 0.6) * 1.3)); for (const f of fls) f.fim = 1; fls.push({ t: g < 0.5 ? 0.229 * 32000 : 0, n: 0, v: (0.5 + 0.5 * g) * (g < 0.5 ? 1.3 : 1), r: 32000 / sr * (o.d ? 0.88 : 1) * (0.97 + 0.06 * rnd()), e: 0, fim: 0 }); if (fls.length > 3) fls.shift(); },
    // pente na turbina: gravacao real. Turbina mais lenta entra mais adiante no som, onde ele ja esta mais grosso
    pente(o) { if (!PN) return; const e = max(0, min(1, o.x == null ? 0.9 : o.x)); for (const f of fls) if (f.b === PN) f.fim = 1; fls.push({ b: PN, t: max(max(0, 0.92 - e) * 1.5 * 16000, V.pnT || 0), n: 0, v: (0.45 + 0.55 * e) * 1.5, r: 16000 / sr * (0.98 + 0.04 * rnd()), e: 0, fim: 0 }); if (fls.length > 3) fls.shift(); },
    pneu(o) { const d = o.dur || 0.22; grao('b', 0, d, 0.05, 780 + rnd() * 120, 700, 1, 0.03, 1); grao('r', 0, d, 0.20, 1500, 1300, 3, 0.03, 1); },
    semaforo(o) { grao('m', 0, o.v ? 0.5 : 0.16, 0.24, o.v ? 1046 : 523, 0, 1, 0.004); },
    // câmbio e suspensão
    arranha(o) { const g = o.g == null ? 0.7 : o.g; for (let i = 0; i < 9; i++) grao('b', i * 0.026, 0.022, 0.16 * g, 150 + rnd() * 60, 120, 1, 0.002); grao('r', 0, 0.25, 0.5 * g, 1900, 1500, 1.6, 0.01, 1); grao('r', 0, 0.25, 0.3 * g, 3400, 2900, 4, 0.01, 1); },
    zuni(o) { const g = o.g || 0.3, f = o.f || 500; grao('t', 0, 0.24, 0.16 * g, f, f, 1, 0.05, 1); grao('t', 0, 0.24, 0.07 * g, f * 2.01, f * 2.01, 1, 0.05, 1); },
    ronca(o) { const g = o.g || 0.3, f = o.f || 90; grao('b', 0, 0.24, 0.12 * g, f, f, 1, 0.05, 1); grao('r', 0, 0.24, 0.5 * g, 260 + f, 260 + f, 1.4, 0.05, 1); },
    tec(o) { const g = o.g || 0.6; grao('r', 0, 0.012, 0.8 * g, 2100, 0, 3); grao('t', 0, 0.035, 0.4 * g, 820, 600); },
    pancada(o) { const g = o.g || 0.6; grao('t', 0, 0.09, 0.8 * g, 120, 70); grao('r', 0, 0.04, 0.7 * g, 600, 0, 1.4); },
    chiado(o) { grao('r', 0, 0.3, 0.5 * (o.g || 0.6), o.f || 4200, o.f || 4200, 0.8, 0.04, 1); },
    // freio a ar: a válvula solta a pressão
    ar(o) { const g = o.g || 0.6; grao('r', 0, 0.05, 0.9 * g, 1500, 900, 1.2, 0.003); grao('r', 0, 0.42, 1.0 * g, 5200, 3600, 0.7, 0.01, 1); grao('r', 0.02, 0.62, 0.45 * g, 2600, 1700, 0.9, 0.02); },
    // freio de estacionamento a ar. Puxou: o botao estala e o ar das molas sai de uma vez, "pssshhh", e vai morrendo. Soltou: enche de novo, curto e mais baixo
    estaciona(o) {
      if (o.solta) {
        grao('r', 0, 0.018, 0.6, 1500, 0, 2); grao('t', 0, 0.05, 0.3, 240, 160);
        grao('r', 0.03, 0.3, 0.5, 3000, 4600, 0.7, 0.05, 1); grao('r', 0.03, 0.26, 0.25, 1300, 1900, 0.9, 0.05, 1);
        grao('t', 0.3, 0.08, 0.35, 130, 80); return;
      }
      grao('r', 0, 0.02, 0.9, 1700, 0, 2); grao('t', 0, 0.05, 0.4, 270, 170);
      grao('r', 0.03, 0.16, 1.1, 1300, 700, 0.8, 0.004);
      grao('r', 0.03, 1.8, 1.4, 4600, 2700, 0.5, 0.006); grao('r', 0.03, 1.4, 0.7, 7600, 5000, 0.6, 0.006); grao('r', 0.03, 1.3, 0.8, 2100, 1300, 0.8, 0.01);
      grao('t', 0.2, 0.12, 0.5, 105, 62);
      grao('r', 1.55, 0.07, 0.2, 5200, 3600, 0.9, 0.004);
    },
    // sangria: a bombinha manual da alimentadora
    bombinha() { grao('r', 0, 0.05, 0.3, 900, 600, 1.5, 0.01); grao('t', 0.02, 0.05, 0.25, 240, 170); grao('r', 0.09, 0.06, 0.2, 2400, 1700, 1.2, 0.01); },
    clac() { grao('r', 0, 0.02, 0.8, 1300, 0, 2); grao('t', 0, 0.05, 0.45, 260, 170); grao('t', 0, 0.045, 0.14, 1750); },
    // corneta: soa enquanto o dedo segura (on 1 / on 0) ou por um tempo certo (dur)
    buzina(o) {
      // id: de quem e (vazio = minha). em: daqui a quantos segundos. on 2: so muda o volume
      if (o.on === 0) { for (const z of bzs) if (z.on && z.id === o.id) { z.fim = z.t + (o.em || 0); z.on = 0; } return; }
      if (o.on === 2) { for (const z of bzs) if (z.id === o.id) z.vA = z.v0 * o.g; return; }
      const T = { seis: [345, 432], injet: [415, 500], cinco: [405, 490], quatro: [440], ohv: [370, 455], ohc: [425], mwm3: [410] };
      const c = CNT[o.tipo], f = c ? [610 * c, 758 * c, 822 * c] : T[o.tipo] || [388]; if (bzs.length > 9) bzs.shift();
      const v0 = (c ? 0.42 : 0.36) / Math.sqrt(f.length), v = v0 * (o.g || 1);
      bzs.push({ id: o.id, v0, vA: v, f, ph: f.map(() => rnd()), p2: f.map(() => rnd()), w: f.map((_, k) => (c ? CN[k] : BZC)), a: c ? 1 : 0, on: o.on ? 1 : 0, t: -(o.em || 0), e: 0, fim: o.on ? 20 : (o.dur || 0.55), v });
    },
  };

  function aciona(e) {
    if (e.t === 'pop') { V.popV = 0.0015 * sr; V.popN = 1; V.pop = max(V.pop, 0) + (e.g || 1); }
    else if (e.t === 'espirro') { V.espV = 0.004 * sr; V.esp += e.g || 1; }
    else if (e.t === 'ef' && EF[e.nome]) EF[e.nome](e.o || {});
  }
  // sempre seis valores: na troca de motor o som antigo ainda toca um instante com a lista do novo
  const seis = (a, x) => { const o = Array.from(a); while (o.length < 6) o.push(x); return o; };
  function param(p) {
    if (p.tipo && p.tipo !== nome && TIPOS[p.tipo]) trocar = p.tipo; else if (p.tipo === nome) trocar = null;
    for (const k in alvo) if (p[k] != null && p[k] === p[k]) alvo[k] = p[k];
    if (p.pf) pf = seis(p.pf, 1); if (p.q) qq = seis(p.q, 1); if (p.tec) tec = seis(p.tec, 0); if (p.vaz) vaz = seis(p.vaz, 0);
  }

  const kL = 1 - exp(-1 / (0.03 * sr)), kR = 1 - exp(-1 / (0.016 * sr)), kV = 1 - exp(-1 / (0.02 * sr));
  const dPop = exp(-1 / (0.028 * sr)), dEsp = exp(-1 / (0.035 * sr)), dTr = exp(-1 / (0.09 * sr)), dNois = exp(-1 / (0.05 * sr)), dDz = exp(-1 / (0.0045 * sr)), kAm = 1 - exp(-1 / (0.004 * sr)), dPa = exp(-1 / (0.0011 * sr)), kPq = 1 - exp(-1 / (0.00007 * sr)), dLa = exp(-1 / (0.0004 * sr)), kLa = 1 - exp(-1 / (0.0002 * sr));

  function bloco(L, R, N) {
    // cortes que mudam devagar: uma vez por bloco
    const rr = V.rpm2;
    sil.f(T.silF * (1 + 1.1 * s.carga) * (1 - 0.3 * s.rico) * (1 - 0.22 * s.atraso), T.silQ);
    fanB.f(320 + rr * 0.24, 0.55); tbB.f((T.tf ? T.tf[0] : 1300) + (T.tf ? T.tf[1] : 7400) * s.eixo, 9); ven.f(260 + 700 * s.vento, 0.6); if (s.pente > 0.01) { const f = 520 + 280 * s.eixo; pnB.f(f, 1.5); pnB2.f(f, 1.1); }
    const AM = G && T.am, xr = AM ? max(0, min(1, (rr * n / 6 + 120 * s.carga - AM.x[0]) / (AM.x[1] - AM.x[0]))) : 0, xb1 = sin(xr * PI / 2), xa1 = Math.cos(xr * PI / 2);
    for (let i = 0; i < N; i++) {
      s.turbo += (alvo.turbo - s.turbo) * kL; s.eixo += (alvo.eixo - s.eixo) * kL; s.pente += (alvo.pente - s.pente) * kL; s.tub += (alvo.tub - s.tub) * kL; s.vento += (alvo.vento - s.vento) * kL; s.asp += (alvo.asp - s.asp) * kL;
      s.carga += (alvo.carga - s.carga) * kL; s.acel += (alvo.acel - s.acel) * kL; s.pino += (alvo.pino - s.pino) * kL; s.rico += (alvo.rico - s.rico) * kL; s.pobre += (alvo.pobre - s.pobre) * kL; s.atraso += (alvo.atraso - s.atraso) * kL; s.furo += (alvo.furo - s.furo) * kL; s.correia += (alvo.correia - s.correia) * kL; s.bate += (alvo.bate - s.bate) * kL; s.motorArr += (alvo.motorArr - s.motorArr) * kL; s.vol += (alvo.vol - s.vol) * kL; s.sala += (alvo.sala - s.sala) * kL; s.queima += (alvo.queima - s.queima) * kL;
      V.rpm1 += ((T.gv ? alvo.rpm * (1 - T.gv * min(1, alvo.rpm / T.rm)) : alvo.rpm) - V.rpm1) * kR; V.rpm2 += (V.rpm1 - V.rpm2) * kR;
      let x = 0; const bruto = rnb(); V.marrom += (bruto - V.marrom) * 0.12;
      if (trocar) { V.gTroca -= 0.0006; if (V.gTroca <= 0) { monta(trocar); trocar = null; } } else if (V.gTroca < 1) V.gTroca = min(1, V.gTroca + 0.0006);

      if (V.rpm2 > 3) {
        const rpm = V.rpm2, alto = min(1, rpm / (T.rm || 4500));
        // -- virabrequim: o cilindro que falha freia; na partida cada compressão freia
        V.tranco *= dTr; V.trMed += (V.tranco - V.trMed) * 0.00006; // a média fica no rpm pedido
        const comprime = s.motorArr * 0.42 * Math.cos(TAU * V.fase * n) * (1 - vaz[T.ordem[Math.floor(V.fase * n + 0.5) % n]]);
        const passo = rpm / 120 / sr * max(0.2, 1 - comprime - V.tranco + V.trMed);
        V.fase += passo;
        const g = V.fase * n, gi = Math.floor(g), gAnt = Math.floor(g - passo * n);
        if (gi !== gAnt) {
          if (V.fase >= 1) { V.fase -= 1; if (AM && n === 6) { fA.vira(G[AM.a]); fB.vira(G[AM.b]); fC.vira(G[AM.c]); } }
          const idx = gi % n, c = T.ordem[idx];
          V.lento += (rnb() - V.lento) * 0.3;
          const ok = s.queima > 0.5 && rnd() < pf[c];
          ini[c] = idx / n + (T.atraso[c] + rnd() * T.jit) / 720;
          const irr = T.irr * (1.25 - alto);
          V.galA += 0.16; const emb = 1 - s.rico * (0.30 + 0.34 * sin(V.galA * 2.1 + 1.7 * V.lento));
          amp[c] = ok ? qq[c] * (1 + irr * rnb() + irr * 0.8 * V.lento) * emb * (1 - s.pobre * 0.45 * rnd() * rnd()) : 0.07;
          chama[c] = ok ? 1 : 0;
          if (!ok && s.queima > 0.5) V.tranco += 0.10 * (1 - 0.7 * alto) * (4 / n);
          // válvulas: batida normal baixinha, e o tec-tec do cilindro folgado
          const v = T.valv * (0.3 + 0.7 * rnd()) * (0.35 + alto) * 5; bate1(valv[0], v * 0.030); bate1(valv[1], v * 0.022);
          if (ok && s.pino > 0.02 && rnd() < 0.35 + s.pino) { const k = s.pino * (0.35 + rnd()) * 2.0; bate1(pinoB[0], k * 0.30); bate1(pinoB[1], k * 0.26); }
          if (T.inj && s.queima > 0.5) { bate1(valv[1], 0.010); }
          // diesel: a combustão bate seco no bloco. Mais dura na lenta e com ponto adiantado, mais macia com a turbina cheia
          if (dzB && ok) { const k = T.dz[0] * qq[c] * (0.78 + 0.44 * rnd()) * (0.75 + 0.55 * alto + 0.25 * s.carga) * (1 - 0.35 * s.turbo) * (1 + 0.9 * s.pino) * (1 - 0.45 * s.atraso) * (0.92 + 0.16 * T.gan[c]); bate1(dzB[0], k * 0.62); bate1(dzB[1], k * 0.50); bate1(dzB[2], k * 0.34); bate1(dzB[3], k * 0.17); V.dzE = k; }
          tiq[c] = 1;
          if (AM && T.am === AM) {
            V.amAlvo = ok ? qq[c] * (AM.de ? 1 + AM.de * (T.gan[c] - 1) : 1) * (1 + AM.ir * (1.2 - alto) * (rnb() + 0.5 * V.lento)) : 0.16;
            if (AM.lata) { const v = T.via[c]; V.pv = (ok ? qq[c] : 0.12) * T.gan[c] * (v ? 0.80 : 1.20) * (1 + (0.07 + 0.13 * (1 - alto)) * rnb() + 0.06 * V.lento); V.pd = Math.floor(sr * ((v ? 0.0011 : 0.0001) + 0.00025 * rnd())) + 1; }
            if (ok) { const h = bat[batI = (batI + 1) & 3]; h.o = Math.floor(rnd() * G.ht.n) * G.ht.N; h.t = 0; h.v = (0.55 + 0.35 * rnd()) * 24000 / sr; h.g = AM.bt * qq[c] * (0.6 + 0.6 * rnd()) * (1 - 0.45 * alto) * (1 + 0.9 * s.pino) * (1 - 0.45 * s.atraso) * (1 - 0.3 * s.turbo); }
          }
        }
        // tec-tec a 250 graus da ignição do próprio cilindro: uma batida a cada duas voltas
        const sub = min(T.sub, T.ms * 0.006 * rpm + 1) * (1 + 0.9 * s.atraso) * (1 + 0.45 * s.tub * (1 - s.furo));
        let sop = 0, xa = 0, xb = 0, fl = 0, ad = 0, tq1 = 0;
        for (let c = 0; c < n; c++) {
          let d = V.fase - ini[c]; if (d < 0) { if (d > -0.05) continue; d += 1; } d *= 720;
          if (tiq[c] && d > 250 && d < 400) { tiq[c] = 0; if (tec[c] > 0.01) { const k = tec[c] * (0.85 + 0.3 * rnd()) * (0.7 + 0.5 * alto) * 6; bate1(tiqB[c * 2], k * 0.075); bate1(tiqB[c * 2 + 1], k * 0.045); } }
          if (vaz[c] > 0.25 && d > 590) { const h = sin((d - 590) / 130 * PI); sop += vaz[c] * h * h; } // compressão escapando: "pfff" antes do buraco
          if (d < 270) {
            const u = d / sub, w = d / T.cauda;
            const f = amp[c] * (u * exp(1 - u) * (0.75 + 0.35 * s.carga) + T.gordo * w * exp(1 - w) * (1 + 0.8 * s.atraso)) * T.gan[c] * (1 - d * d / 72900);
            fl += f; if (T.via[c]) xb += f; else xa += f;
          }
          if (d > 380 && d < 580) { const h = sin((d - 380) / 200 * PI); ad += h * h; }
        }
        const nivel = (0.36 + 0.75 * s.carga + 0.30 * alto) * T.ge * (1 + 0.45 * s.atraso);
        // -- estouro no escape entra no cano
        if (V.popV > 0) { V.popV--; V.popS += (V.pop - V.popS) * 0.03; } else { V.pop *= dPop; V.popS += (V.pop - V.popS) * 0.08; V.popN *= dNois; }
        const est = V.popS * (2.6 + 2.2 * bruto * V.popN);
        // -- escape: dois ramos, silencioso, ponteira
        const chiado = fl * V.marrom * (0.9 + 1.4 * s.carga) * (1 + 0.9 * s.tub * s.carga);
        const ya = tA.p(xa * nivel + chiado * 0.25 + est * 0.6), yb = tB.p(xb * nivel + chiado * 0.15 + est * 0.5);
        const cano = ya + yb; const h = escHP.p(cano);
        let m = sil2.p(sil.p(cano)); let y = m * 0.42;
        for (let k = 0; k < modos.length; k++) y += modos[k].b.p(cano) * modos[k].g;
        y = tS.p(y);
        if (hpD) y = hpD.p(y);
        let ap = 0; const sopro = (fl * nivel) * (V.marrom * 1.6 + 0.35) ; for (let k = 0; k < apitos.length; k++) ap += apitos[k].b.p(sopro + h * 0.10) * apitos[k].g;
        y += ap * T.apG * (1 + 0.5 * alto);
        y = y * 0.62; y = y / (1 + 0.45 * abs(y));
        y += pres.p(y) * T.gr;
        // -- escape furado: pulso cru, seco e soprado, sem passar pelo silencioso
        const fu = s.furo; if (fu > 0.003) { const b = h * 0.95 + escBP.p(fl * nivel * bruto) * 2.6; y += fu * b / (1 + 0.5 * abs(b)); }
        // corpo: caixinha de celular não toca grave, então o ronco ganha harmônicos do próprio grave
        const lo = grv.p(y); y += grvH.p(Math.tanh(lo * 2.4) * 0.5 + abs(lo) * 0.9) * (0.45 + 0.55 * s.carga) * (T.corpo || 1);
        // carga alta satura o escape: ronco rasgado
        if (s.carga > 0.4) { const c = (s.carga - 0.4) * (0.5 + 0.9 * s.furo); y = y * (1 - 0.35 * c) + 0.42 * c * Math.tanh(y * 3.2); }
        if (AM && T.am === AM) {
          V.amG += (V.amAlvo - V.amG) * kAm; let f = min(0.999999, max(0, V.fase));
          // a gravação tem seis explosões por ciclo: com quatro ou três cilindros ela anda mais devagar e cada batida cai na hora certa
          if (n !== 6) { let d = f - V.fp; if (d < 0) d += 1; V.fp = f; V.fw += d * n / 6; if (V.fw >= 1) { V.fw -= 1; fA.vira(G[AM.a]); fB.vira(G[AM.b]); fC.vira(G[AM.c]); } f = min(0.999999, V.fw); }
          let q = (xa1 > 0.001 ? fA.p(G[AM.a], f) * xa1 : 0) + (xb1 > 0.001 ? fB.p(G[AM.b], f) * xb1 : 0) + (AM.cg ? fC.p(G[AM.c], f) * AM.cg : 0);
          q *= V.amG; for (let k = 0; k < bat.length; k++) { const h = bat[k]; if (h.t < G.ht.N - 1) { const a = Math.floor(h.t), w = h.t - a, d = G.ht.d; q += h.g * (d[h.o + a] + (d[h.o + a + 1] - d[h.o + a]) * w); h.t += h.v; } }
          // sob carga cada explosão empurra mais: o som incha no ritmo da queima e rasga
          q *= 1 + s.carga * 0.35 * Math.cos(TAU * V.fase * n);
          let e = q; for (let k = 0; k < amEq.length; k++) e += amEq[k].b.p(q) * amEq[k].g;
          e = amHP.p(e); const du = 0.2 + AM.sat * s.carga; e = Math.tanh(e * du * 0.55) / (0.55 * Math.sqrt(du));
          if (AM.lata) {
            const c = s.carga;
            if (V.pd > 0 && --V.pd < 1) { // a explosão bate no bloco e chacoalha as chapas; às vezes a tampa solta repica
              V.pa += V.pv; V.la += V.pv; for (let k = 0; k < 6; k++) ltg[k] = 0.35 + 1.3 * rnd();
              if (rnd() < 0.30 + 0.25 * (1 - alto)) { V.l2 = Math.floor((0.0025 + 0.005 * rnd()) * sr); V.l3 = V.pv * (0.35 + 0.55 * rnd()); }
            }
            if (V.l2 > 0 && --V.l2 < 1) V.la += V.l3;
            V.pa *= dPa; V.pq += (V.pa - V.pq) * kPq; V.pr += (V.pq - V.pr) * kPq; V.la *= dLa; const lx = V.la - V.lb; V.lb += lx * kLa;
            let bo = 0; for (let k = 0; k < 12; k++) bo += bk[k].p(V.pr) * (BK0[k] + (BK1[k] - BK0[k]) * c);
            for (let k = 0; k < 4; k++) bo = esp[k].p(bo); bo += gvS.p(bo) * 0.25; bo = 0.72 * bo + 0.30 * Math.tanh(bo * 2.2);
            let la = 0; for (let k = 0; k < 6; k++) la += lt[k].p(lx) * ltg[k] * LTG[k];
            bo *= 7.5; bo = bo / (1 + 0.16 * abs(bo));
            e = e * 0.8 + bo * (0.12 + 0.28 * c) + la * (25 + 13 * c); e *= 1.22 - 0.22 * c;
          }
          e += s.furo * escBP.p(e) * 1.6;
          e = amAr.p(e) * (1 - 0.18 * s.atraso);
          y = e * AM.g * (0.80 + 0.45 * alto + 0.55 * s.carga) + amLP.p(y) * AM.pul * (0.45 + 0.9 * s.carga);
        }
        x += y + sopB.p(sop * bruto) * 0.42;
        // -- admissão
        const ab = s.acel * (0.3 + 0.7 * s.carga), ag = T.admG * (1 + 1.5 * s.asp) * (0.10 + 1.0 * ab) * (0.35 + 0.65 * alto);
        const ex = (ad - 0.55) * 0.9; let a = adm[0].p(ex) * 1.1 + adm[1].p(ex + ad * V.marrom) * 1.5 + admN.p(ad * bruto) * 0.6 * (0.3 + ab);
        x += a * ag;
        // -- turbina: o eixo assobia (tom que passeia + ar em faixa estreita), o compressor sopra grave quando enche
        if (s.eixo > 0.02) {
          V.tbW += (rnb() - V.tbW) * 0.0009; V.tbF += ((T.tf ? T.tf[0] : 1300) + (T.tf ? T.tf[1] : 7400) * s.eixo) * (1 + 0.05 * V.tbW + 0.006 * sin(TAU * V.fase * 2)) / sr; if (V.tbF > 1) V.tbF -= 1;
          const e2 = s.eixo * s.eixo, g = e2 * (0.25 + 0.75 * s.carga) * (T.tg || 1) * (1 - 0.6 * s.pente);
          x += g * (0.050 * sin(TAU * V.tbF) + 0.022 * sin(TAU * V.tbF * 0.5) + 0.012 * sin(TAU * V.tbF * 1.5)) + tbB.p(bruto) * g * 0.85 + tbS.p(bruto) * s.turbo * (0.25 + 0.75 * s.carga) * 0.75;
        }
        // -- pente acelerando: so o chiado de ar no escape. O assobio forte vem da gravacao, quando tira o pe
        if (s.pente > 0.01 && s.eixo > 0.02) { x += pnB2.p(pnB.p(bruto)) * s.pente * Math.pow(s.eixo, 1.4) * s.carga * 4; const lp = pnL.p(x); x += (lp - x) * 0.8 * s.pente * min(1, s.eixo * 1.2) * s.carga; } // a chapa abafa os agudos do escape
        // -- vento e pneu na pista
        // -- mecânica
        x += valv[0].p(0) + valv[1].p(0);
        for (let c = 0; c < n; c++) if (tec[c] > 0.01 || tiqB[c * 2].a > 1e-7 || tiqB[c * 2].a < -1e-7) tq1 += tiqB[c * 2].p(0) + tiqB[c * 2 + 1].p(0);
        x += tq1;
        if (dzB) { V.dzE *= dDz; if (AM && T.am === AM) { dzB[0].p(0); dzB[1].p(0); dzB[2].p(0); dzB[3].p(0); dzN.p(0); } else x += dzB[0].p(0) + dzB[1].p(0) + dzB[2].p(0) + dzB[3].p(0) + dzN.p(bruto * V.dzE) * 0.55; }
        x += (pinoB[0].p(0) * 1.0 + pinoB[1].p(0) * 1.0);
        // biela/bronzina: uma pancada surda por volta, mais forte sob carga
        const gv = Math.floor(V.fase * 2), gv0 = Math.floor(V.fase * 2 - passo * 2);
        if ((gv !== gv0) && s.bate > 0.02) { const k = s.bate * (gv & 1 ? 1 : 0.72) * (0.8 + 0.6 * s.carga) * (0.9 + 0.2 * rnd()) * 6.5; bate1(bateB[0], k * 0.055); bate1(bateB[1], k * 0.045); bate1(bateB[2], k * 0.022); }
        x += bateB[0].p(0) * 1.5 + bateB[1].p(0) + bateB[2].p(0);
        // ventoinha: ar largo e zumbido das pás
        const va = T.vent * alto * (0.38 + 0.62 * alto);
        V.vf += rpm / 60 * T.pas / sr; if (V.vf > 1) V.vf -= 1;
        x += fanB.p(bruto) * va * 0.8 * (1 + (T.pas < 12 ? 0.6 * sin(TAU * V.vf) : 0)) + (T.pas > 12 ? sin(TAU * V.vf) * va * 0.022 : 0);
        // correia: chiado agarra-e-solta, mais forte quando acelera ou a carga elétrica puxa
        if (s.correia > 0.004) {
          V.corM += (rnb() - V.corM) * 0.0006; const fc = min(2900, 1050 + rpm * 0.30) * (1 + 0.9 * V.corM + 0.012 * sin(TAU * V.fase * 2));
          V.correiaF += fc / sr; if (V.correiaF > 1) V.correiaF -= 1; const q = TAU * V.correiaF;
          const pisca = 0.55 + 0.45 * sin(TAU * V.fase * 2 + 2.2 * sin(TAU * V.fase));
          V.corA += (pisca * s.correia - V.corA) * 0.004;
          x += V.corA * 0.24 * (sin(q) + 0.55 * sin(2 * q + 0.6) + 0.3 * sin(3 * q) + 0.35 * V.marrom);
        }
      } else if (V.rpm2 < 3 && V.popS > 1e-5) { V.pop = 0; V.popS *= 0.99; }
      // -- motor de partida: engrenamento na cremalheira que geme a cada compressão
      if (s.motorArr > 0.002) {
        const f = max(60, V.rpm2) / 60 * T.dentes * T.mot * (1 - 0.30 * Math.cos(TAU * V.fase * n));
        V.mesh += f / sr; if (V.mesh > 1) V.mesh -= 1; const q = TAU * V.mesh;
        const w = sin(q) + 0.6 * sin(2 * q + 0.5) + 0.42 * sin(3 * q + 1) + 0.2 * sin(5 * q);
        const forca = 0.72 + 0.38 * Math.cos(TAU * V.fase * n + 0.6);
        x += s.motorArr * forca * (0.105 * w + arrB.p(bruto) * 0.32);
      }
      if (s.vento > 0.004) x += (ven.p(bruto) * 1.1 + ven2.p(bruto) * 0.12 * s.vento) * s.vento * s.vento * 0.55;
      // -- espirro no carburador: sopro curto, oco, para fora da boca
      if (V.esp > 1e-4 || V.espS > 1e-4) {
        if (V.espV > 0) { V.espV--; V.espS += (V.esp - V.espS) * 0.02; } else { V.esp *= dEsp; V.espS += (V.esp - V.espS) * 0.05; }
        const p = bruto * V.espS; x += espB.p(p + V.espS * 0.5) * 2.4 + espC.p(p) * 1.1;
      }
      x *= V.gTroca;
      // -- efeitos
      if (graos.length) {
        for (let k = graos.length - 1; k >= 0; k--) {
          const o = graos[k]; o.t += 1 / sr; const t = o.t; if (t < 0) continue;
          if (t > o.dur * (o.sus ? 1 : 1.6)) { graos.splice(k, 1); continue; }
          let e = t < o.atk ? 0.5 - 0.5 * Math.cos(PI * t / o.atk) : 1;
          if (o.sus) { const r = o.dur - t, l = min(0.05, o.dur * 0.3); if (r < l) e *= 0.5 - 0.5 * Math.cos(PI * r / l); }
          else { e *= exp(-4.2 * t / o.dur); const r = o.dur * 1.6 - t; if (r < 0.004) e *= r / 0.004; }
          const f = o.f0 + (o.f1 - o.f0) * min(1, t / o.dur);
          let v;
          if (o.tipo === 'r') { if (o.f1 !== o.f0 && !(o.k++ & 31)) o.b.f(f, o.q); v = o.b.p(bruto) * 2.0 * Math.sqrt(o.q); }
          else {
            o.ph += f / sr; if (o.ph > 1) o.ph -= 1; const q = TAU * o.ph;
            v = o.tipo === 't' ? sin(q) : o.tipo === 'm' ? sin(q) + 0.35 * sin(2 * q) + 0.18 * sin(3 * q) + 0.08 * sin(4 * q)
              : 0.6 * sin(q) + 0.55 * sin(2 * q) + 0.6 * sin(3 * q + 0.3) + 0.45 * sin(4 * q) + 0.35 * sin(5 * q) + 0.25 * sin(6 * q) + 0.15 * sin(7 * q);
          }
          x += v * e * o.g * 0.8;
        }
      }
      for (let k = bzs.length - 1; k >= 0; k--) {
        const z = bzs[k]; z.t += 1 / sr; if (z.t < 0) continue; z.v += (z.vA - z.v) * 12 / sr; if (z.t > z.fim) { z.e *= 1 - (z.a ? 48 : 26) / sr; if (z.e < 0.002) { bzs.splice(k, 1); continue; } } else z.e += (1 - z.e) * (z.a ? 170 : 130) / sr;
        const gl = 0.975 + 0.025 * z.e, dt = z.a ? 1.0008 : 1.0035, m2 = z.a ? 0.3 : 0.5; let v = 0;
        for (let n = 0; n < z.f.length; n++) { const d = z.f[n] * gl / sr, w = z.w[n]; if ((z.ph[n] += d) >= 1) z.ph[n] -= 1; if ((z.p2[n] += d * dt) >= 1) z.p2[n] -= 1; v += w[(z.ph[n] * 1024) | 0] + m2 * w[(z.p2[n] * 1024) | 0]; }
        x += (v * (z.a ? 1 + 0.45 * Math.exp(-z.t * 40) : 1) + (z.a ? bruto * 0.12 : 0)) * z.e * z.v;
      }
      // -- corta contínua, volume, sala e limitador suave
      V.dcy = x - V.dcx + (1 - 280 / sr) * V.dcy; V.dcx = x; x = suj.p(V.dcy) * 0.35 + V.dcy * 0.65;
      // onde o assobio esta: anda com o som solto e volta aos poucos acelerando, para nao recomecar do agudo num toque curto
      V.pnA = 0; for (const f of fls) if (f.b === PN && !f.fim && alvo.acel < 0.3) V.pnA = min(f.t, 24000); V.pnT = V.pnA || max(0, (V.pnT || 0) - 22000 / sr * (alvo.acel > 0.3 ? 1 : 0.2));
      let fE = 0; for (const f of fls) fE = max(fE, f.e * f.v * max(0, 1 - f.n / (1.3 * sr))); V.dk = (V.dk || 0) + (fE - (V.dk || 0)) * 0.002;
      x *= s.vol * 0.62 * (1 - 0.55 * V.dk);
      for (let k = fls.length - 1; k >= 0; k--) { // toca limpo, por fora dos filtros; se o pé volta ao acelerador, some rápido
        const f = fls[k], B = f.b || FL, a = Math.floor(f.t), w = f.t - a; if (a >= B.length - 1 || (f.n > 200 && f.e < 1e-4)) { fls.splice(k, 1); continue; }
        if (f.fim || (alvo.acel > 0.3 && f.n > 0.22 * sr)) f.e *= f.fim ? dF1 : dF2; else f.e += (1 - f.e) * 0.01;
        x += (B[a] + (B[a + 1] - B[a]) * w) * f.e * f.v * s.vol * FLG; f.t += f.r; f.n++;
      }
      let rl = 0, rrr = 0;
      const a0 = sD[0][sI[0]], a1 = sD[1][sI[1]], a2 = sD[2][sI[2]], a3 = sD[3][sI[3]];
      const hs = (a0 + a1 + a2 + a3) * 0.5;
      for (let k = 0; k < 4; k++) { const v = k === 0 ? a0 : k === 1 ? a1 : k === 2 ? a2 : a3; const fb = v - hs; sZ[k] += (fb - sZ[k]) * 0.42; sD[k][sI[k]] = x + sZ[k] * 0.70 + 1e-18; if (++sI[k] >= sD[k].length) sI[k] = 0; }
      const ec = 0.085 * s.sala * (T.am && T.am.lata ? 0.5 : 1); rl = (a0 + a2) * ec; rrr = (a1 + a3) * ec;
      L[i] = 0.94 * Math.tanh(x + rl); R[i] = 0.94 * Math.tanh(x + rrr);
    }
  }
  return { param, aciona, bloco, banco, som2, som3, get rpm() { return V.rpm2; }, get ocioso() { return V.rpm2 < 3 && !graos.length && !fls.length && !bzs.length; } };
}

const FONTE = () => 'const criaNucleo=' + criaNucleo.toString() + `;
registerProcessor('oficina-motor',class extends AudioWorkletProcessor{constructor(){super();this.n=criaNucleo(sampleRate);this.port.onmessage=e=>{const d=e.data;if(d.x)this.x=1;if(d.b)this.n.banco(d.b);if(d.f)this.n.som2(d.f);if(d.g)this.n.som3(d.g);if(d.p)this.n.param(d.p);if(d.e)for(const x of d.e)this.n.aciona(x);};}
process(i,o){if(this.x)return false;const s=o[0];if(s&&s[0])this.n.bloco(s[0],s[1]||s[0],s[0].length);return true;}});`;

/* ===================== DADOS ===================== */
// torque = curva líquida no volante [rpm, Nm] com motor perfeito e borboleta toda aberta.
export const DADOS = {
  boxer: {
    nome: 'Boxer 1300 a ar', cil: 4, ordem: [1, 4, 3, 2], cilindrada: 1285, inercia: 0.135, freio: 20, atrito: [12, 0.0022], rpmMax: 5000, corte: null,
    ponto: { ideal: 7.5, min: 5, max: 10, curso: [-10, 30], un: '° APMS' }, folgaPlat: { ideal: 0.40, min: 0.35, max: 0.45, curso: [0, 0.9], un: 'mm' },
    lenta: { ideal: 850, min: 800, max: 900, curso: [450, 1500], un: 'rpm' }, mistura: { ideal: 0, min: -0.12, max: 0.12, curso: [-1, 1] },
    folgaValv: { ideal: 0.12, min: 0.10, max: 0.15, curso: [0, 0.5], un: 'mm', hidraulico: false },
    vacuo: { min: 15, max: 19 }, temp: { ideal: 90, alerta: 120 }, compressao: { min: 7, max: 9, un: 'kgf/cm²' },
    torque: [[0, 40], [500, 58], [850, 70], [1300, 79], [2000, 87], [2600, 89.2], [3200, 86], [4000, 78], [4600, 70.2], [5000, 60], [5500, 30], [6000, -10]],
    potMax: { cv: 46, rpm: 4600, norma: 'SAE bruta' }, torqueMax: { kgfm: 9.1, rpm: 2600 }, arranque: [60, 265]
  },
  boxer1600: {
    nome: 'Boxer 1600 a ar', base: 'boxer', cilindrada: 1584, inercia: 0.145,
    torque: [[0, 52], [500, 76], [850, 90], [1300, 99], [2000, 106], [2600, 107.9], [3400, 103.5], [4000, 97.5], [4400, 92.6], [5000, 74], [5500, 38], [6000, -10]],
    folgaValv: { ideal: 0.15, min: 0.12, max: 0.18, curso: [0, 0.5], un: 'mm', hidraulico: false },
    potMax: { cv: 58, rpm: 4400, norma: 'SAE bruta' }, torqueMax: { kgfm: 11, rpm: 2600 }
  },
  seis: {
    nome: 'Seis em linha 4.1 (250)', cil: 6, ordem: [1, 5, 3, 6, 2, 4], cilindrada: 4093, inercia: 0.34, freio: 80, atrito: [30, 0.0058], rpmMax: 4800, corte: null,
    ponto: { ideal: 4, min: 2, max: 6, curso: [-10, 30], un: '° APMS' }, folgaPlat: { ideal: 0.40, min: 0.35, max: 0.45, curso: [0, 0.9], un: 'mm' },
    lenta: { ideal: 700, min: 650, max: 750, curso: [350, 1400], un: 'rpm' }, mistura: { ideal: 0, min: -0.12, max: 0.12, curso: [-1, 1] },
    folgaValv: { ideal: 0, min: 0, max: 0.05, curso: [0, 0.5], un: 'mm', hidraulico: true },
    vacuo: { min: 17, max: 21 }, temp: { ideal: 88, alerta: 110 }, compressao: { min: 8.4, max: 10.6, un: 'kgf/cm²' },
    torque: [[0, 150], [500, 215], [700, 235], [1200, 264], [1800, 280], [2400, 284.4], [3000, 278], [3500, 265], [4000, 245.8], [4400, 214], [4800, 170], [5300, 80], [5800, -40]],
    potMax: { cv: 140, rpm: 4000, norma: 'SAE bruta' }, torqueMax: { kgfm: 29, rpm: 2400 }, arranque: [140, 240]
  },
  seis250s: {
    nome: 'Seis em linha 250-S', base: 'seis', rpmMax: 5300,
    ponto: { ideal: 8, min: 6, max: 10, curso: [-10, 30], un: '° APMS' }, folgaValv: { ideal: 0.22, min: 0.18, max: 0.27, curso: [0, 0.6], un: 'mm', hidraulico: false },
    torque: [[0, 145], [500, 210], [700, 230], [1200, 268], [1800, 300], [2600, 318.7], [3400, 308], [4000, 286], [4800, 250.2], [5300, 200], [5800, 90], [6200, -40]],
    potMax: { cv: 171, rpm: 4800, norma: 'SAE bruta' }, torqueMax: { kgfm: 32.5, rpm: 2600 }
  },
  injet: {
    nome: 'Seis em linha 4.1i', cil: 6, ordem: [1, 5, 3, 6, 2, 4], cilindrada: 4093, inercia: 0.32, freio: 75, atrito: [27, 0.0055], rpmMax: 5600, corte: 5800,
    ponto: { ideal: 9, min: 8, max: 10, curso: [0, 20], un: '° APMS', automatico: true }, folgaPlat: null,
    lenta: { ideal: 800, min: 760, max: 840, curso: [500, 1300], un: 'rpm', automatico: true }, mistura: { ideal: 0, min: -0.12, max: 0.12, curso: [-1, 1], automatico: true },
    folgaValv: { ideal: 0, min: 0, max: 0.05, curso: [0, 0.5], un: 'mm', hidraulico: true },
    vacuo: { min: 17, max: 21 }, temp: { ideal: 92, alerta: 112 }, compressao: { min: 9.8, max: 12, un: 'kgf/cm²' },
    torque: [[0, 150], [500, 200], [800, 222], [1200, 243], [2000, 266], [2800, 281], [3500, 285.4], [4000, 278], [4500, 262.2], [5000, 230], [5600, 175], [6000, 60], [6400, -40]],
    potMax: { cv: 168, rpm: 4500, norma: 'ABNT líquida' }, torqueMax: { kgfm: 29.1, rpm: 3500 }, arranque: [140, 252]
  },
  quatro: {
    nome: 'Quatro em linha 2.0i', cil: 4, ordem: [1, 3, 4, 2], cilindrada: 1998, inercia: 0.165, freio: 40, atrito: [15, 0.0032], rpmMax: 6200, corte: 6450,
    ponto: { ideal: 10, min: 9, max: 11, curso: [0, 20], un: '° APMS', automatico: true }, folgaPlat: null,
    lenta: { ideal: 850, min: 800, max: 900, curso: [500, 1400], un: 'rpm', automatico: true }, mistura: { ideal: 0, min: -0.12, max: 0.12, curso: [-1, 1], automatico: true },
    folgaValv: { ideal: 0, min: 0, max: 0.05, curso: [0, 0.5], un: 'mm', hidraulico: true },
    vacuo: { min: 17, max: 21 }, temp: { ideal: 92, alerta: 112 }, compressao: { min: 10, max: 12.5, un: 'kgf/cm²' },
    torque: [[0, 78], [500, 104], [850, 122], [1300, 138], [2000, 157], [2600, 168], [3000, 172.6], [3600, 171], [4400, 167], [5000, 161.5], [5400, 157.4], [5900, 138], [6300, 112], [6800, 40], [7300, -30]],
    potMax: { cv: 121, rpm: 5400, norma: 'ABNT líquida' }, torqueMax: { kgfm: 17.6, rpm: 3000 }, arranque: [80, 262]
  },
  quatro10: {
    nome: 'Quatro em linha 1.0i', base: 'quatro', cilindrada: 994, inercia: 0.105, freio: 24, atrito: [8.5, 0.0017], rpmMax: 6500, corte: 6750,
    torque: [[0, 34], [500, 47], [850, 56], [1300, 64], [2000, 73], [2600, 78], [3000, 79.5], [3600, 79], [4400, 77.5], [5200, 75], [6000, 71.4], [6500, 62], [7000, 34], [7500, -20]],
    potMax: { cv: 61, rpm: 6000, norma: 'ABNT líquida' }, torqueMax: { kgfm: 8.1, rpm: 3000 }, arranque: [48, 275]
  },
  cinco: {
    nome: 'Cinco em linha 2.0 20V', cil: 5, ordem: [1, 2, 4, 5, 3], cilindrada: 1998, inercia: 0.17, freio: 40, atrito: [16, 0.0031], rpmMax: 6800, corte: 7050,
    ponto: { ideal: 10, min: 9, max: 11, curso: [0, 20], un: '° APMS', automatico: true }, folgaPlat: null,
    lenta: { ideal: 820, min: 770, max: 870, curso: [500, 1400], un: 'rpm', automatico: true }, mistura: { ideal: 0, min: -0.12, max: 0.12, curso: [-1, 1], automatico: true },
    folgaValv: { ideal: 0, min: 0, max: 0.05, curso: [0, 0.5], un: 'mm', hidraulico: true },
    vacuo: { min: 17, max: 21 }, temp: { ideal: 92, alerta: 112 }, compressao: { min: 11, max: 13.3, un: 'kgf/cm²' },
    torque: [[0, 74], [500, 98], [850, 116], [1300, 132], [2000, 150], [2800, 164], [3600, 175], [4500, 180.5], [5200, 176], [6000, 166.2], [6500, 151], [7000, 118], [7400, 40], [7800, -30]],
    potMax: { cv: 142, rpm: 6000, norma: 'ABNT líquida' }, torqueMax: { kgfm: 18.4, rpm: 4500 }, arranque: [84, 265]
  },
  ohc: {
    nome: 'Quatro em linha 1.3', cil: 4, ordem: [1, 3, 4, 2], cilindrada: 1297, inercia: 0.115, freio: 26, atrito: [10, 0.0021], rpmMax: 6000, corte: null,
    ponto: { ideal: 10, min: 8, max: 12, curso: [-10, 30], un: '° APMS' }, folgaPlat: { ideal: 0.40, min: 0.35, max: 0.45, curso: [0, 0.9], un: 'mm' },
    lenta: { ideal: 850, min: 800, max: 900, curso: [450, 1500], un: 'rpm' }, mistura: { ideal: 0, min: -0.12, max: 0.12, curso: [-1, 1] },
    folgaValv: { ideal: 0, min: 0, max: 0.05, curso: [0, 0.5], un: 'mm', hidraulico: true },
    vacuo: { min: 16, max: 20 }, temp: { ideal: 90, alerta: 112 }, compressao: { min: 9, max: 11.3, un: 'kgf/cm²' },
    torque: [[0, 42], [500, 60], [850, 72], [1300, 82], [2000, 92], [2600, 96.5], [3000, 97], [3800, 94], [4600, 87], [5400, 79.4], [6000, 65], [6500, 35], [7000, -15]],
    potMax: { cv: 61, rpm: 5400, norma: 'ABNT' }, torqueMax: { kgfm: 9.9, rpm: 3000 }, arranque: [58, 268]
  },
  ohv: {
    nome: 'Quatro em linha 1.6 com varetas', cil: 4, ordem: [1, 3, 4, 2], cilindrada: 1555, inercia: 0.14, freio: 30, atrito: [12, 0.0026], rpmMax: 5500, corte: null,
    ponto: { ideal: 8, min: 6, max: 10, curso: [-10, 30], un: '° APMS' }, folgaPlat: { ideal: 0.40, min: 0.35, max: 0.45, curso: [0, 0.9], un: 'mm' },
    lenta: { ideal: 800, min: 750, max: 850, curso: [450, 1500], un: 'rpm' }, mistura: { ideal: 0, min: -0.12, max: 0.12, curso: [-1, 1] },
    folgaValv: { ideal: 0.20, min: 0.16, max: 0.24, curso: [0, 0.5], un: 'mm', hidraulico: false },
    vacuo: { min: 16, max: 20 }, temp: { ideal: 90, alerta: 112 }, compressao: { min: 9, max: 11.3, un: 'kgf/cm²' },
    torque: [[0, 58], [500, 80], [800, 92], [1300, 105], [2000, 115], [2800, 117.7], [3400, 115], [4200, 106], [5200, 91.8], [5700, 72], [6200, 30], [6600, -20]],
    potMax: { cv: 68, rpm: 5200, norma: 'ABNT' }, torqueMax: { kgfm: 12, rpm: 2800 }, arranque: [68, 262]
  },
  ohvdr: {
    nome: 'Quatro em linha 1.6 a álcool', base: 'ohv', compressao: { min: 10.5, max: 13, un: 'kgf/cm²' },
    torque: [[0, 61], [500, 84], [800, 97], [1300, 110], [2000, 121], [2800, 123.6], [3400, 121], [4200, 113], [5200, 98.6], [5700, 78], [6200, 34], [6600, -20]],
    potMax: { cv: 73, rpm: 5200, norma: 'ABNT' }, torqueMax: { kgfm: 12.6, rpm: 2800 }
  }
};
for (const k in DADOS) if (DADOS[k].base) DADOS[k] = Object.assign({}, DADOS[DADOS[k].base], DADOS[k]);

/* ---------- diesel ---------- */
// die = governador no lugar do corte; turbo = turbina de fábrica (a curva já vem com a pressão cheia); un24 = sistema de 24 V
const DZ = (nome, o) => Object.assign({ nome, die: 1, corte: null, folgaPlat: null, mistura: { ideal: 0, min: -0.12, max: 0.12, curso: [-1, 1] }, vacuo: { min: 0, max: 1 }, temp: { ideal: 86, alerta: 110 }, compressao: { min: 23, max: 30, un: 'kgf/cm²' } }, o);
const PT_ = i => ({ ideal: i, min: i - 1.5, max: i + 1.5, curso: [i - 15, i + 15], un: '° APMS' }), LE_ = i => ({ ideal: i, min: i - 40, max: i + 40, curso: [300, 1200], un: 'rpm' }), FV_ = i => ({ ideal: i, min: i - 0.05, max: i + 0.05, curso: [0, 0.9], un: 'mm', hidraulico: false });
Object.assign(DADOS, {
  sc111: DZ('Seis em linha 11.0 turbo diesel', { cil: 6, ordem: [1, 5, 3, 6, 2, 4], cilindrada: 11020, inercia: 3.1, freio: 150, atrito: [95, 0.045], rpmMax: 2200, ponto: PT_(25), lenta: LE_(550), folgaValv: FV_(0.45),
    torque: [[0, 480], [400, 610], [550, 690], [800, 830], [1000, 960], [1200, 1055], [1400, 1089], [1600, 1078], [1800, 1045], [2000, 1000], [2200, 945], [2400, 850], [2700, 700]],
    potMax: { cv: 296, rpm: 2200, norma: 'DIN' }, torqueMax: { kgfm: 111, rpm: 1400 }, arranque: [620, 190], turbo: { bar: 0.9, ini: 850, cheio: 1500 }, un24: 1 }),
  sc113: DZ('Seis em linha 11.0 turbo e intercooler', { cil: 6, ordem: [1, 5, 3, 6, 2, 4], cilindrada: 11020, inercia: 3.2, freio: 160, atrito: [95, 0.047], rpmMax: 2050, ponto: PT_(18), lenta: LE_(520), folgaValv: FV_(0.45),
    torque: [[0, 600], [400, 760], [520, 880], [700, 1130], [900, 1420], [1100, 1620], [1300, 1615], [1500, 1545], [1800, 1390], [2000, 1264], [2200, 1130], [2500, 900]],
    potMax: { cv: 360, rpm: 2000, norma: 'DIN' }, torqueMax: { kgfm: 165, rpm: 1100 }, arranque: [640, 190], turbo: { bar: 1.3, ini: 750, cheio: 1250 }, un24: 1 }),
  fnm: DZ('Seis em linha 11.0 aspirado', { cil: 6, ordem: [1, 5, 3, 6, 2, 4], cilindrada: 11050, inercia: 3.0, freio: 120, atrito: [90, 0.044], rpmMax: 2000, ponto: PT_(24), lenta: LE_(500), folgaValv: FV_(0.30),
    torque: [[0, 380], [400, 480], [500, 520], [800, 575], [1100, 606], [1300, 608], [1600, 580], [1800, 556], [2000, 527], [2200, 480], [2500, 380]],
    potMax: { cv: 150, rpm: 2000, norma: 'DIN' }, torqueMax: { kgfm: 62, rpm: 1200 }, arranque: [560, 180], un24: 1 }),
  om352: DZ('Seis em linha 5.7 aspirado', { cil: 6, ordem: [1, 5, 3, 6, 2, 4], cilindrada: 5675, inercia: 1.25, freio: 70, atrito: [46, 0.018], rpmMax: 2800, ponto: PT_(18), lenta: LE_(600), folgaValv: FV_(0.20),
    torque: [[0, 210], [400, 275], [600, 300], [1000, 334], [1500, 355], [2000, 363], [2400, 350], [2800, 326], [3100, 285], [3500, 200]],
    potMax: { cv: 130, rpm: 2800, norma: 'DIN' }, torqueMax: { kgfm: 37, rpm: 2000 }, arranque: [300, 210] }),
  mwm4: DZ('Quatro em linha 3.9 aspirado', { cil: 4, ordem: [1, 3, 4, 2], cilindrada: 3922, inercia: 0.85, freio: 46, atrito: [32, 0.012], rpmMax: 2800, ponto: PT_(23), lenta: LE_(650), folgaValv: FV_(0.20),
    torque: [[0, 145], [400, 185], [650, 208], [1000, 232], [1600, 248], [2000, 241], [2400, 228], [2800, 208], [3100, 178], [3500, 120]],
    potMax: { cv: 83, rpm: 2800, norma: 'DIN' }, torqueMax: { kgfm: 25.3, rpm: 1600 }, arranque: [220, 215] }),
  mwm3: DZ('Três em linha 2.9 aspirado', { cil: 3, ordem: [1, 3, 2], cilindrada: 2942, inercia: 0.8, freio: 36, atrito: [25, 0.010], rpmMax: 2300, ponto: PT_(23), lenta: LE_(650), folgaValv: FV_(0.20),
    torque: [[0, 120], [400, 152], [650, 170], [1000, 190], [1500, 201], [1900, 192], [2300, 177], [2600, 150], [3000, 90]],
    potMax: { cv: 58, rpm: 2300, norma: 'DIN' }, torqueMax: { kgfm: 20.5, rpm: 1500 }, arranque: [180, 215] })
});

// FNM dos anos 70: mesmo bloco de 11 litros, mais forte
for (const [k, n, q, cv] of [['fnm180', 'Seis em linha 11.0 FNM 180', 1.2, 180], ['fnm210', 'Seis em linha 11.0 FNM 210', 1.433, 215]]) { const F = DADOS.fnm; DADOS[k] = { ...F, base: 'fnm', nome: n, torque: F.torque.map(([r, t]) => [r, t > 0 ? t * q : t]), potMax: { ...F.potMax, cv }, torqueMax: { ...F.torqueMax, kgfm: Math.round(F.torqueMax.kgfm * q) } }; }
// Scania P 93 H 250: nove litros nominais (8,5 L) com turbo e intercooler
{ const S = DADOS.sc113; DADOS.p93 = { ...S, base: 'sc113', nome: 'Seis em linha 8.5 turbo e intercooler', cilindrada: 8480, inercia: 2.5, freio: 125, atrito: [75, 0.037], torque: [[0, 430], [400, 540], [520, 620], [700, 790], [900, 950], [1100, 1040], [1200, 1050], [1400, 1040], [1600, 1000], [1800, 945], [2000, 878], [2200, 790], [2500, 620]], potMax: { cv: 250, rpm: 2000, norma: 'DIN' }, torqueMax: { kgfm: 107, rpm: 1200 }, turbo: { bar: 1.1, ini: 750, cheio: 1250 } }; }
/* ===================== FÍSICA ===================== */
const lim = (x, a, b) => x < a ? a : x > b ? b : x;
const deg = (a, b, x) => { x = lim((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
function curva(t, r) { for (let i = 1; i < t.length; i++) if (r <= t[i][0]) { const a = t[i - 1], b = t[i]; return a[1] + (b[1] - a[1]) * (r - a[0]) / (b[0] - a[0]); } return t[t.length - 1][1]; }
const RPM = 30 / Math.PI;

export class Motor {
  // tipo: 'boxer' | 'seis' | 'injet' ou as variantes 'boxer1600' | 'seis250s'
  constructor(tipo) {
    const D = DADOS[tipo] || DADOS.boxer; this.variante = tipo; this.D = D; this.tipo = D.base || (DADOS[tipo] ? tipo : 'boxer');
    this.die = !!D.die; this.inj = this.die || this.tipo === 'injet' || this.tipo === 'quatro' || this.tipo === 'cinco'; const n = this.n = D.cil; this.ord = D.ordem.map(x => x - 1);
    this.est = {
      ponto: D.ponto.ideal, folgaPlat: D.folgaPlat ? D.folgaPlat.ideal : null, mistura: 0, lenta: D.lenta.ideal,
      folgaValv: Array(n).fill(D.folgaValv.ideal), cil: Array.from({ length: n }, () => ({ faisca: 1, comp: 1, comb: 1 })),
      bateria: 1, bobina: 1, bomba: 1, correia: 1, escape: 1, bateMotor: 0, arref: 1, sensorTemp: 1, tps: 1, sonda: 1, atuador: 1, sensorRot: 1
    };
    this.acel = 0; this.carga = 0; this.rpmImposta = null; this.temp = 60; this.rpm = 0; this.chave = false; this.arranque = false; this.ligado = false;
    this.ab = 0; this.map = 0; this.fase = 0; this.cAt = 0; this.tq = 0; this.tqM = 0; this.vapor = 0; this.cuba = 1; this.afog = 0; this.crua = 0; this.iac = 0; this.lentoR = 0; this.pobreDin = 0; this.bo = 0; this.eixo = 0;
    this.ema = Array(n).fill(0); this.tEst = 9; this.tEsp = 9; this.nPop = 0; this.nEsp = 0; this.nClac = 0; this.gPop = 1; this.tClac = 0; this.t = 0; this.tLig = 9; this.vac = 0; this.trem = 0; this.pn = 0; this.queimou = 0; this.sinc = 0;
    this._pf = Array(n).fill(1); this._q = Array(n).fill(1); this._tec = Array(n).fill(0); this._d = {}; this._deriva(0);
  }
  // preparação: null = original. {torque:[[rpm,Nm]], rpmMax, corte, bar, ini, cheio, kn, fp, brabo, furo, asp}
  setPrep(P) { const B = DADOS[this.variante] || DADOS.boxer; this.P = P || null; this.bo = 0; this.D = P ? Object.assign({}, B, { torque: P.torque, rpmMax: P.rpmMax, corte: P.corte || B.corte }) : B; }
  // turbina em uso: a da preparação ou a de fábrica. est.turbo = saúde dela
  get _Tb() { const P = this.P; return P && P.bar ? P : this.D.turbo || null; }
  _tb(r) { const P = this._Tb; return P ? P.bar * (P === this.P ? 1 : this.est.turbo ?? 1) * deg(P.ini, P.cheio, r) : 0; }
  // a curva do motor turbo de fábrica já é com pressão cheia: sem pressão, sobra menos
  _mt(r) { const t = this.P && this.P.bar ? null : this.D.turbo; return t ? (1 + 0.72 * (this.bo || 0)) / (1 + 0.72 * t.bar * deg(t.ini, t.cheio, r)) : 1 + 0.72 * (this.bo || 0); }
  // governador: perto do giro máximo a bomba corta o débito
  _gov(r) { return this.die ? deg(this.D.rpmMax * 1.07, this.D.rpmMax * 0.995, r) : 1; }
  partida(on) {
    on = !!on;
    if (on && !this.arranque) { this.chave = true; this.vapor = this.rpm > 300 ? this.vapor : 0; this.tClac = 0; this.sinc = 0; if (this.rpm < 60 && this.est.bomba < 0.3) this.cuba = 0; }
    this.arranque = on;
  }
  desliga() { this.chave = false; this.arranque = false; }
  // área de borboleta que sustenta a lenta pedida no motor PERFEITO: assim todo defeito derruba a lenta sozinho
  _a0(r) {
    const D = this.D, tf = D.atrito[0] + D.atrito[1] * r, L = lim(tf / (curva(D.torque, r) + tf), 0.03, 0.9);
    return (r / D.rpmMax) * L / Math.pow(1 - L ** 4, 0.25);
  }
  _enche(a, r) { const x = a / (Math.max(r, 60) / this.D.rpmMax); return x / Math.pow(1 + x ** 4, 0.25); }
  // probabilidade de queima e força de cada cilindro, dado rpm e enchimento
  _deriva(load) {
    const e = this.est, D = this.D, d = this._d, r = this.rpm, idle = 1 - deg(900, 3000, r), inj = this.inj;
    let mix = e.mistura + this.pobreDin;
    if (inj) mix += 0.75 * (1 - e.sensorTemp) * (this.temp > 50 ? 1 : 0.25) + (1 - e.sonda) * (0.38 + 0.22 * Math.sin(this.t * 4.1)) - (1 - e.tps) * 0.5 * Math.max(0, this.acel - this.ab) * 6;
    if (!this.die) mix -= deg(0.75, 0.2, e.bomba) * (0.15 + 0.9 * load * Math.max(0.3, r / D.rpmMax)) + (this.cuba < 0.25 ? 1.3 * (1 - this.cuba * 4) : 0);
    // platinado: menos folga atrasa o ponto e queima contato; muita folga encurta o tempo de carga da bobina
    let dw = 1, dp = 0; const fp = e.folgaPlat;
    if (fp != null) { dp = lim((fp - 0.40) * 30, -9, 12); dw = fp < 0.40 ? 0.12 + 0.88 * deg(0.05, 0.28, fp) : 1 - 0.75 * deg(0.48, 0.85, fp) * (0.45 + 0.55 * r / D.rpmMax); if (fp < 0.05) dw = 0; }
    d.pontoEf = e.ponto + dp; const a = d.a = d.pontoEf - D.ponto.ideal;
    const volt = r > 500 && e.correia > 0.25 ? Math.max(0.92, e.bateria) : 0.25 + 0.75 * e.bateria; if (e.bateria < 0.03 && r < 300) d.semV = 1; else d.semV = 0;
    const en = e.bobina * dw * volt * (inj ? e.sensorRot > 0.2 ? 1 : 0 : 1), pob = Math.max(0, -mix), ric = Math.max(0, mix);
    const nec = 0.27 + 0.22 * load * deg(250, 800, r) + 0.10 * r / D.rpmMax + 0.22 * pob + 0.07 * ric;
    const molh = 1 - deg(0.6, 0.95, this.afog);
    // rendimento: em carga, máximo perto do ponto certo; na lenta, adiantar acelera e atrasar derruba
    const mbt = a < 0 ? 1 - 0.0011 * a * a : 1 - 0.0007 * a * a, len = lim(1 + 0.028 * a - (a > 14 ? 0.05 * (a - 14) : 0), 0.35, 1.38), w = deg(0.65, 0.25, load);
    const ig = Math.max(0.2, mbt * (1 - w) + len * w);
    for (let c = 0; c < this.n; c++) {
      const k = e.cil[c], fo = e.folgaValv[c], F = D.folgaValv;
      let comp = k.comp; if (!F.hidraulico && fo < 0.06) comp *= 1 - 0.62 * deg(0.06, 0, fo) * (0.3 + 0.7 * idle);
      const mc = mix - (1 - k.comb) * 1.1, p1 = Math.max(0, -mc), p2 = Math.max(0, mc);
      let pf = deg(nec - 0.20, nec + 0.20, k.faisca * en) * deg(0.22, 0.52, comp) * (1 - deg(0.45, 1.25, p1) * (0.75 + 0.2 * idle)) * (1 - 0.55 * deg(0.6, 1.3, p2)) * molh * deg(0.02, 0.2, k.comb);
      // diesel: pouco combustível só tira força (e o cilindro para quando o bico não abre); quem acende é a compressão
      if (this.die) pf = deg(0.04, 0.5, k.comb) * deg(0.30, 0.58, comp) * (r < 350 ? 0.97 : 1);
      if (k.faisca < 0.03 || en < 0.03) pf = 0;
      const ex = Math.max(0, fo - F.max);
      this._pf[c] = pf; this._q[c] = Math.pow(comp, 1.25) * (1 - 0.34 * Math.min(1, p1) ** 1.5) * (1 - 0.24 * Math.min(1, p2) ** 1.5) * (1 - 0.22 * Math.min(1, ex / 0.35));
      if (this.die) this._q[c] = Math.pow(comp, 0.9) * Math.pow(k.comb, 0.8) * (1 - 0.6 * Math.min(1, pob)) * (1 - 0.12 * Math.min(1, ric)) * (1 - 0.22 * Math.min(1, ex / 0.35));
      this._tec[c] = deg(0.02, 0.32, ex) * 0.9 + (ex > 0.02 ? 0.10 : 0);
    }
    const quente = Math.max(0, this.temp - (D.temp.alerta - 3)) / 25;
    d.pino = lim(((Math.max(0, a - 2.5) / 10) + pob * 0.45 + quente * 0.6) * deg(0.42, 0.85, load) * (inj ? 0.7 : 1) * deg(5200, 3600, r), 0, 1);
    let gp = 1; if (this.P) { const P = this.P, cg = deg(0.45, 0.9, load); gp = 1 - (1 - P.fp) * cg; d.pino = Math.max(d.pino, P.kn * cg * deg(1300, 2600, r) * (P.bar ? 0.35 + 0.65 * lim((this.bo || 0) / P.bar, 0, 1) : 1)); }
    d.mix = mix; d.ig = gp * ig * (1 - 0.35 * lim(quente - 0.3, 0, 1)) * (1 - 0.06 * d.pino) * (0.965 + 0.035 * lim(e.escape * 1.4, 0, 1)); d.en = en; d.ric = ric; d.pob = pob; d.molh = molh;
  }
  _tf(r) { const D = this.D; return (D.atrito[0] + D.atrito[1] * r) * (1 + 0.35 * deg(70, 10, this.temp)) * (1 + 0.14 * this.est.bateMotor); }
  // freio-motor: borboleta fechada acima da lenta
  _fm(r, load) { return this.D.freio * deg(1.15, 2.4, r / this.est.lenta) * (1 - load) ** 2; }
  // torque médio líquido (Nm) com os defeitos atuais. Use no teste de estrada: força na roda = torqueEm * relação / raio
  torqueEm(rpm, acel = 1, cheio = 0) {
    const b0 = this.bo; if (cheio) this.bo = this._tb(rpm); const tm = this._mt(rpm);
    const r0 = this.rpm, p0 = this.pobreDin, t = this.ab; this.rpm = rpm; this.pobreDin = 0; this.ab = this.acel;
    const L = this._enche(this._a0(this.est.lenta) + 3 * Math.pow(acel, 1.8), rpm) * this._gov(rpm); this._deriva(L);
    let s = 0; for (let c = 0; c < this.n; c++) s += this._pf[c] * this._q[c]; s /= this.n;
    const tb = curva(this.D.torque, rpm), tf = this.D.atrito[0] + this.D.atrito[1] * rpm, cort = this.D.corte && rpm > this.D.corte ? 0 : 1;
    const o = tm * (tb + tf) * L * this._d.ig * s * cort - this._tf(rpm) - this._fm(rpm, L); this.rpm = r0; this.pobreDin = p0; this.ab = t; this.bo = b0; this._deriva(this.map); return o;
  }
  // puxada completa: [{rpm, torque, cv}] + máximos
  dinamometro(passo = 100) {
    const c = []; let P = { cv: 0, rpm: 0 }, Q = { torque: 0, rpm: 0 };
    for (let r = 800; r <= this.D.rpmMax; r += passo) { const torque = this.torqueEm(r, 1, 1), cv = torque * r / RPM / 735.5; c.push({ rpm: r, torque, cv }); if (cv > P.cv) P = { cv, rpm: r }; if (torque > Q.torque) Q = { torque, rpm: r }; }
    return { curva: c, pot: P, torque: Q };
  }
  passo(dt) { dt = Math.min(dt, 0.1); const k = Math.max(1, Math.ceil(dt / 0.0025)); for (let i = 0; i < k; i++) this._p(dt / k); }
  _p(dt) {
    const e = this.est, D = this.D, d = this._d, gira = this.arranque; this.t += dt; this.tEst += dt; this.tEsp += dt; this.tLig += dt;
    const ab0 = this.ab; this.ab += (lim(this.acel, 0, 1) - this.ab) * Math.min(1, dt / 0.045); const dab = (this.ab - ab0) / dt;
    if (this._Tb) { const P = this._Tb, ex = this.ligado ? lim((this.die && P !== this.P ? 0.62 * deg(500, P.cheio * 1.15, this.rpm) + 0.38 * lim((this.rpm - 500) / (this.D.rpmMax - 500), 0, 1) : deg(500, P.cheio * 1.15, this.rpm)) * (0.22 + 0.78 * this.map), 0, 1) * (P.ini > 2000 ? 0.88 : 1) : 0; this.eixo = (this.eixo || 0) + (ex - (this.eixo || 0)) * Math.min(1, dt / (ex > (this.eixo || 0) ? 0.42 : 1.1)); const al = this.ab > 0.5 ? this._tb(this.rpm) : 0; if (this.ab < 0.4 && this.bo > 0.28 * P.bar && !this.solto) { this.solto = 1; this.nAli = (this.nAli || 0) + 1; this.gAli = lim(this.bo, 0.3, 1); } if (this.ab > 0.6) this.solto = 0; this.bo += (al - this.bo) * Math.min(1, dt / (al > this.bo ? 0.38 : 0.1)); }
    this.lentoR += -this.lentoR * dt / 0.5 + (Math.random() - 0.5) * Math.sqrt(dt) * 0.30;
    // bomba de aceleração: motor carburado parado e pedal bombado = afogado
    if (!this.inj && dab > 0 && this.rpm < 350) this.afog = Math.min(1.3, this.afog + dab * dt * 0.17);
    this.pobreDin += ((dab > 0.5 ? -Math.min(0.30, dab * 0.035) * (this.inj ? 0.2 : 1) : 0) - this.pobreDin) * Math.min(1, dt / 0.09);
    // área de ar na lenta
    let A = this._a0(e.lenta);
    if (this.inj) {
      const at = e.atuador;
      if (this.ligado && this.ab < 0.03 && at > 0.3) this.iac = lim(this.iac + (e.lenta - this.rpm) * dt * 0.00032 * (1 + 2.4 * (1 - at)), -0.06, 0.13);
      const pd = this.ligado && at > 0.3 ? this.die ? lim((e.lenta - this.rpm) * 0.0005, -0.03, 0.14) : lim((e.lenta - this.rpm) * 0.00007, -0.02, 0.03) : 0;
      A = A * (at > 0.3 ? 1 : 0.70 + 0.10 * Math.sin(this.t * 1.9)) + (at > 0.3 ? this.iac : 0) + pd + (1 - e.tps) * 0.007 * Math.sin(this.t * 5.3) + (at > 0.3 ? 0.016 * deg(0.85, 0.35, at) * Math.sin(this.t * 2.6) : 0);
    }
    A = Math.max(0.004, A * (1 + this.lentoR * (this.inj ? 0.05 : this.tipo === 'boxer' ? 0.16 : 0.10)));
    if (this.tLig < 2.2) A *= 1 + 0.30 * (1 - this.tLig / 2.2);
    if (gira) A = Math.max(A, this.die ? 0.12 : 0.03);
    const alvo = this._enche(A + 3 * Math.pow(this.ab, 1.8), this.rpm); this.map += (alvo * this._gov(this.rpm) - this.map) * Math.min(1, dt / 0.05);
    this._deriva(this.map);
    // combustível
    if (e.bomba < 0.3) this.cuba = Math.max(0, this.cuba - dt * (this.inj ? 1.4 : 0.16) * (this.rpm > 100 ? 1 : 0)); else if (this.rpm > 60) this.cuba = Math.min(1, this.cuba + dt * 1.5);
    if (gira && this.ab > 0.85) this.afog = Math.max(0, this.afog - dt * 0.45); else if (this.rpm > 400) this.afog = Math.max(0, this.afog - dt * 0.6); else this.afog = Math.max(0, this.afog - dt * 0.012);
    if (gira && this.vapor > 1.6 && this.cuba > 0.3 && this.rpm < 350) this.afog = Math.min(1.3, this.afog + dt * (this.inj ? 0.03 : 0.07) * (1 + 3 * d.ric));
    // ---- virabrequim
    this.fase += this.rpm / 120 * dt * this.n; let teve = 0;
    while (this.fase >= 1) {
      this.fase -= 1; this.cAt = (this.cAt + 1) % this.n; const c = this.ord[this.cAt]; let pf = this._pf[c]; teve = 1;
      const comGas = this.cuba > 0.04 && e.cil[c].comb > 0.03;
      if (comGas) this.vapor += (this.temp < 30 && !this.inj && this.afog < 0.1 ? 0.12 : 0.34) * Math.min(1, e.bomba + 0.35);
      if (this.vapor < 1 || !this.chave || !comGas || d.semV) pf = 0;
      if (this.rpm < 350) { if (d.a > 11) pf *= 0.35; if (d.a < -11) pf *= d.a < -14 ? 0 : 0.15; pf *= 0.93; if (d.mix < -0.35) pf *= 0.6; }
      if (this.P && this.P.brabo && !gira) pf *= 1 - 0.20 * this.P.brabo * (1 - deg(1000, 1900, this.rpm));
      if (!gira) pf *= deg(0.18, 0.34, this.rpm / D.lenta.ideal);
      if (D.corte && this.rpm > D.corte) pf = 0;
      const ok = Math.random() < pf, irr = this.inj ? 0.05 : this.tipo === 'boxer' ? 0.13 : 0.09;
      this.qAt = ok ? this._q[c] * (1 + (Math.random() - 0.5) * 2 * irr * (1 - 0.7 * this.map) - d.ric * 0.20 * Math.max(0, Math.sin(this.t * 13)) * (1 - this.map)) : 0;
      if (ok && gira && d.a > 11 && this.rpm < 350) { this.qAt = -0.5; if (Math.random() < 0.4) this.nClac++; } // coice
      if (ok) this.queimou = this.t;
      this.ema[c] += ((ok ? 0 : 1) - this.ema[c]) * 0.09;
      const cort = D.corte && this.rpm > D.corte;
      if (this.chave && !ok && !cort && comGas && this.rpm > 120 && e.cil[c].comp > 0.2) this.crua = Math.min(4, this.crua + 0.5 * e.cil[c].comb);
      else this.crua *= 0.985;
      if (ok && this.chave) {
        const fecha = this.rpm > D.lenta.ideal * 2 && this.ab < 0.05 ? 1 : 0;
        const pp = (this.crua > 0.8 ? 0.0045 * this.crua : 0) + fecha * (0.02 * (1 - e.escape) + 0.03 * d.ric + (this.P ? 0.022 * (this.P.furo || 0) + (this.P.bar ? 0.012 : 0) : 0)) + (d.a < -9 ? 0.0035 * -d.a * (0.3 + fecha) : 0);
        if (!this.die && Math.random() < pp && this.tEst > 0.25) { this.tEst = 0; this.nPop++; this.gPop = lim(0.5 + this.crua * 0.35, 0.5, 1.6); this.crua *= 0.2; }
        if (!this.inj && this.tEsp > 0.28 && Math.random() < 0.05 * deg(0.28, 0.9, d.pob) * (1 + (dab > 0.5 ? 7 : 0)) + (d.a > 14 ? 0.004 : 0)) { this.tEsp = 0; this.nEsp++; this.qAt = -0.15; }
      }
    }
    // ---- torque
    const tb = curva(D.torque, this.rpm), tf0 = D.atrito[0] + D.atrito[1] * this.rpm, tf = this._tf(this.rpm) + this._fm(this.rpm, this.map);
    const ind = this._mt(this.rpm) * (tb + tf0) * this.map * d.ig * (this.qAt || 0); this.tq += (ind - tf - this.tq) * Math.min(1, dt / 0.02);
    let T = ind - (this.rpm > 1 ? tf * (this.rpm < 260 && !gira ? 2.2 : 1) : 0);
    this.tqM += (ind - tf - this.tqM) * Math.min(1, dt / 0.28);
    if (gira) {
      if (e.bateria >= 0.3) { const f = D.arranque[1] * (0.35 + 0.65 * e.bateria); if (this.rpm < f) T += D.arranque[0] * (0.25 + 0.75 * e.bateria) * (1 - this.rpm / f) * (1 + 0.12 * Math.cos(this.fase * 6.283)); }
      else if (e.bateria > 0.06 && this.rpm < 60) { this.tClac -= dt; if (this.tClac <= 0) { this.nClac++; this.tClac = 0.11 + 0.3 * (0.3 - e.bateria); } }
      if (e.bateria < 0.3 && this.rpm < 60) T = 0;
    }
    if (this.carga > 0) T -= this.carga * D.torqueMax.kgfm * 9.81 * Math.pow(this.rpm / D.torqueMax.rpm, 1.5) * (this.rpm > D.lenta.ideal * 0.8 ? 1 : 0);
    if (this.rpmImposta != null && this.ligado) this.rpm += (this.rpmImposta - this.rpm) * Math.min(1, dt / 0.03);
    else this.rpm = Math.max(0, this.rpm + T / D.inercia * RPM * dt);
    if (!gira && this.rpm < 45) this.rpm = 0;
    if (!this.ligado && this.rpm > D.lenta.ideal * 0.62 && this.t - this.queimou < 0.1) { this.ligado = true; this.tLig = 0; }
    if (this.ligado && (this.rpm < 170 || (!this.chave))) this.ligado = false;
    if (this.rpm === 0) { this.crua = 0; this.vapor = 0; this.iac = 0; }
    // ---- temperatura (tempo de jogo, bem mais rápido que o real)
    const fri = Math.min(deg(0.1, 0.5, e.correia), e.arref), girando = this.rpm > 300;
    const tAlvo = girando ? D.temp.ideal + 9 * this.map * this.rpm / D.rpmMax + 1.6 * Math.max(0, -d.a) * (0.5 + 0.5 * this.map) + 0.8 * Math.max(0, d.a - 5) + 16 * d.pob * this.map + (1 - fri) * 62 : 25;
    this.temp += (tAlvo - this.temp) * dt / (girando ? 22 : 240);
    // ---- leituras suavizadas
    const inst = this.rpm > 100 ? 29.9 * (1 - (this.tipo === 'boxer' ? 0.35 : 0.24) - (this.tipo === 'boxer' ? 0.65 : 0.76) * this.map) : 0; let mf = 0; for (const x of this.ema) mf += x; mf /= this.n;
    const vA = Math.max(0, inst - (this.ligado ? 6 * mf * (0.7 + 0.3 * Math.sin(this.t * 9)) + 0.32 * Math.max(0, -d.a) + 2 * d.pob + 1.4 * d.ric : 0)); this.vac += (vA - this.vac) * Math.min(1, dt / 0.12);
    const base = { boxer: 0.07, seis: 0.045, injet: 0.018, quatro: 0.03, ohc: 0.045, ohv: 0.05, cinco: 0.022, sc111: 0.075, sc113: 0.055, fnm: 0.09, om352: 0.06, mwm4: 0.09, mwm3: 0.11 }[this.tipo], baixo = 1 - 0.65 * deg(900, 3000, this.rpm);
    let des = 0, mq = 0; for (let c = 0; c < this.n; c++) mq += this._q[c] / this.n; for (let c = 0; c < this.n; c++) des += Math.abs(this._q[c] - mq) / this.n;
    const tr = this.rpm < 60 ? 0 : !this.ligado ? 0.3 : (base + 1.25 * Math.sqrt(mf) * (this.n === 4 ? 0.72 : 0.62) * (mf > 0.02 ? 1 : 0.4) + 0.5 * des + 0.16 * d.ric + 0.2 * d.pob + 0.25 * e.bateMotor) * baixo; this.trem += (lim(tr, 0, 1) - this.trem) * Math.min(1, dt / 0.2);
    this.pn += ((this.ligado ? d.pino : 0) - this.pn) * Math.min(1, dt / 0.08);
  }
  // por que não pega / por que morreu: 'chave','bateria','faisca','combustivel','afogado','ponto','compressao','mistura' ou null
  get motivo() {
    const e = this.est, d = this._d; if (this.ligado) return null; const m = f => Math.max(...e.cil.map(f));
    if (e.bateria < 0.3) return 'bateria'; if (d.en < 0.25 || m(c => c.faisca) < 0.25) return 'faisca';
    if (e.bomba < 0.3 || m(c => c.comb) < 0.15) return 'combustivel'; if (this.afog > 0.72) return 'afogado';
    if (Math.abs(d.a) > 11) return 'ponto'; if (m(c => c.comp) < 0.4) return 'compressao'; if (Math.abs(d.mix) > 0.85) return 'mistura';
    return this.chave ? null : 'chave';
  }
  leitura() {
    const d = this._d, e = this.est, on = this.ligado, mc = Math.min(...e.cil.map(c => c.comp)), falhas = []; if (this.rpm > 60 && this.chave) this.ema.forEach((x, i) => { if (x > 0.35) falhas.push(i); });
    const ac = 0.35 + 0.65 * Math.max(this.map, this.ab);
    const estouro = this.tEst < 0.15 || this.tEsp < 0.15, torque = on ? this.tqM : 0;
    return {
      rpm: this.rpm, tremor: this.trem, vacuo: this.vac, temp: this.temp, torque, pot: Math.max(0, torque * this.rpm / RPM / 735.5), estouro, espirro: this.tEsp < 0.15, pino: this.pn, falhas,
      fumaca: { preta: on ? lim(1.05 * deg(0.15, 0.95, d.ric) * ac * 1.4 + (this.die ? 0.10 * ac + 0.55 * this.ab * lim((this._Tb ? this._tb(this.rpm) - (this.bo || 0) : 0) + (this.P ? this.P.fum || 0 : 0), 0, 1) : 0), 0, 1) : 0, azul: on ? lim(0.8 * (e.oleoTb || 0) * ac + (1 - deg(0.45, 0.82, mc)) * ac + 0.25 * e.bateMotor * ac + 0.75 * (e.anel || 0) * ac, 0, 1) : 0, branca: on ? lim((this.die ? 0.75 * lim(-d.a / 10 - 0.25, 0, 1) : 0) + 0.35 * deg(55, 20, this.temp) + deg(D_al(this), D_al(this) + 20, this.temp), 0, 1) : 0 },
      suavidade: on ? lim(1 - this.trem * 1.15 - 0.25 * this.pn - 0.12 * Math.max(...this._tec) - (this.tEst < 1 ? 0.1 : 0) - 0.15 * (1 - e.escape), 0, 1) : 0,
      pontoEf: d.pontoEf, mistEf: d.mix, afogado: this.afog, luzBateria: this.chave && (!on || e.correia < 0.25), ligado: on, motivo: this.motivo
    };
  }
  // parâmetros que o núcleo de som recebe
  audio() {
    const d = this._d, e = this.est;
    return {
      tipo: this.tipo, rpm: this.rpm, carga: this.fmt ? Math.max(this.map, 0.3 + 0.3 * this.fmt) : this.map, acel: this.ab, pino: this.pn, rico: lim(deg(0.2, 1, d.ric), 0, 1), pobre: lim(d.pob, 0, 1), atraso: lim(-d.a / 16, 0, 1), furo: Math.max(1 - e.escape, (this.fmt || 0) * 0.45, this.P ? this.P.furo || 0 : 0), turbo: this._Tb ? lim((this.bo || 0) / Math.max(1.1, this._Tb.bar), 0, 1) : 0, asp: this.P ? this.P.asp || 0 : 0, eixo: this.eixo || 0, pente: this._Tb && this.P && this.P.pente ? 1 : 0, tub: this._Tb ? 1 : 0, vento: this.vento || 0,
      correia: e.correia < 0.04 ? 0 : lim((1 - e.correia) * 1.25 - 0.12, 0, 1) * (0.5 + 0.5 * Math.min(1, this.map + (this.arranque || this.tLig < 1.5 ? 0.7 : 0))), bate: e.bateMotor,
      motorArr: this.arranque && e.bateria >= 0.3 && this.rpm < this.D.arranque[1] * 1.6 ? 1 : 0,
      queima: this.chave && this.rpm > 60 && this.t - this.queimou < 0.35 ? 1 : 0, pf: this.D.corte && this.rpm > this.D.corte ? this._pf.map(() => 0) : this._pf.slice(), q: this._q.slice(), tec: this._tec.slice(), vaz: e.cil.map(c => lim((0.75 - c.comp) / 0.6, 0, 1))
    };
  }
}
const D_al = m => m.D.temp.alerta;

/* ===================== SAÍDA DE ÁUDIO ===================== */
export class Som {
  constructor() { this.ctx = null; this.no = null; this.modo = 'parado'; this._mudo = false; this._sala = 1; this._fila = []; this._c = {}; this._pr = null; }
  // chame DENTRO do gesto (pointerup/touchend/click). Pode chamar de novo a cada toque: só retoma o contexto.
  // toque=true só em touchend/click: depois de sair e voltar, o iOS pode devolver o contexto "running" e mudo, então um novo é criado no gesto.
  iniciar(toque) {
    if (this.ctx && toque && (this._velho || this.ctx.state === 'closed')) this._solta();
    if (this.ctx) { this._acorda(); return this._pr; }
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext; if (!AC) { this.modo = 'sem'; return Promise.resolve(false); }
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* só Safari novo */ }
    let ctx; try { ctx = new AC({ latencyHint: 'interactive' }); } catch (e) { ctx = new AC(); } this.ctx = ctx;
    // destrava o iOS com um buffer mudo tocado no próprio gesto
    try { const b = ctx.createBuffer(1, 1, ctx.sampleRate), s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start(0); } catch (e) { /* segue */ }
    this._acorda();
    ctx.onstatechange = () => { if (this.ctx === ctx && ctx.state === 'interrupted') this._velho = true; }; // ligação, Siri, outro app
    if (typeof document !== 'undefined' && !this._ouve) {
      this._ouve = true;
      document.addEventListener('visibilitychange', () => { if (!this.ctx) return; if (document.hidden) { this._velho = true; const p = this.ctx.suspend(); p && p.catch && p.catch(() => {}); } else this._acorda(); });
      addEventListener('pageshow', e => { if (e.persisted) this._velho = true; });
    }
    return this._pr = this._liga(ctx);
  }
  _solta() {
    const c = this.ctx, n = this.no; this.ctx = this.no = this._manda = this._m = null; this._velho = false; this.modo = 'parado'; this._fila = [];
    try { if (n) { n.onaudioprocess = n.onprocessorerror = null; n.disconnect(); } } catch (e) { /* já solto */ }
    try { c.onstatechange = null; const p = c.close(); p && p.catch && p.catch(() => {}); } catch (e) { /* já fechado */ }
  }
  _acorda() { const c = this.ctx; if (c && c.state !== 'running') { try { const p = c.resume(); p && p.catch && p.catch(() => {}); } catch (e) { /* espera outro gesto */ } } }
  async _liga(ctx) {
    if (ctx.audioWorklet && globalThis.AudioWorkletNode) {
      let u = null;
      try {
        u = URL.createObjectURL(new Blob([FONTE()], { type: 'application/javascript' }));
        await ctx.audioWorklet.addModule(u);
        if (this.ctx !== ctx) { URL.revokeObjectURL(u); return false; }
        const no = new AudioWorkletNode(ctx, 'oficina-motor', { numberOfInputs: 0, numberOfOutputs: 1, outputChannelCount: [2] });
        no.onprocessorerror = () => { try { no.disconnect(); } catch (e) { /* já solto */ } this._reserva(ctx); };
        this._manda = m => no.port.postMessage(m); if (Som.banco) no.port.postMessage({ b: Som.banco, f: Som.flut, g: Som.pente }); no.connect(ctx.destination); this.no = no; this.modo = 'worklet';
      } catch (e) { this._reserva(ctx); }
      if (u) URL.revokeObjectURL(u);
    } else this._reserva(ctx);
    this._par({ vol: this._mudo ? 0 : 1, sala: this._sala }); const f = this._fila; this._fila = []; if (f.length) this._manda({ e: f }); return true;
  }
  _reserva(ctx) {
    if (this.ctx !== ctx) return;
    const nu = criaNucleo(ctx.sampleRate), no = ctx.createScriptProcessor(2048, 0, 2); if (Som.banco) { nu.banco(Som.banco); if (Som.flut) nu.som2(Som.flut); if (Som.pente) nu.som3(Som.pente); }
    no.onaudioprocess = ev => { const o = ev.outputBuffer, L = o.getChannelData(0), R = o.getChannelData(1); nu.bloco(L, R, L.length); };
    this._manda = m => { if (m.p) nu.param(m.p); if (m.e) m.e.forEach(nu.aciona); };
    no.connect(ctx.destination); this.no = no; this.modo = 'reserva'; this._par({ vol: this._mudo ? 0 : 1, sala: this._sala });
  }
  // outro motor tocando no mesmo aparelho (o caminhao do amigo): devolve { no, manda } ou null
  outro() {
    const ctx = this.ctx; if (!ctx || ctx.state === 'closed' || !this.no) return null;
    if (this.modo === 'worklet') {
      const no = new AudioWorkletNode(ctx, 'oficina-motor', { numberOfInputs: 0, numberOfOutputs: 1, outputChannelCount: [2] });
      if (Som.banco) no.port.postMessage({ b: Som.banco, f: Som.flut, g: Som.pente }); return { no, manda: m => no.port.postMessage(m) };
    }
    if (this.modo !== 'reserva') return null;
    const nu = criaNucleo(ctx.sampleRate), no = ctx.createScriptProcessor(4096, 0, 2); if (Som.banco) { nu.banco(Som.banco); if (Som.flut) nu.som2(Som.flut); if (Som.pente) nu.som3(Som.pente); }
    no.onaudioprocess = ev => { const o = ev.outputBuffer; nu.bloco(o.getChannelData(0), o.getChannelData(1), o.length); };
    return { no, manda: m => { if (m.p) nu.param(m.p); if (m.e) m.e.forEach(nu.aciona); } };
  }
  _par(p) { if (this._manda) this._manda({ p }); }
  // chame uma vez por quadro, depois de motor.passo(dt). atualizar(null) silencia o motor (tela sem motor).
  atualizar(m) {
    if (!this._manda) return;
    if (!m) { if (this._m) this._par({ rpm: 0, motorArr: 0, queima: 0 }); this._m = null; return; }
    const e = []; if (this._m !== m) { this._m = m; this._c = { l: m.nAli || 0, p: m.nPop, s: m.nEsp, c: m.nClac, a: m.arranque }; }
    const c = this._c;
    if (m.nPop !== c.p) e.push({ t: 'pop', g: m.gPop }); if (m.nEsp !== c.s) e.push({ t: 'espirro', g: 1 }); if (m.nClac !== c.c || (m.arranque && !c.a && m.est.bateria > 0.06)) e.push({ t: 'ef', nome: 'clac' });
    if ((m.nAli || 0) !== c.l) e.push({ t: 'ef', nome: m.P && m.P.flut ? 'flutter' : m.die ? 'sopro' : 'alivio', o: { g: m.gAli, d: m.die ? 1 : 0 } });
    if ((m.nAli || 0) !== c.l && m.P && m.P.pente && m._Tb) { m.P.flut || (e.length = Math.max(0, e.length - 1)); e.push({ t: 'ef', nome: 'pente', o: { x: Math.max(m.eixo, 0.95 * m.gAli / Math.min(1, m._Tb.bar)) } }); }
    c.l = m.nAli || 0;
    c.p = m.nPop; c.s = m.nEsp; c.c = m.nClac; c.a = m.arranque;
    this._manda(e.length ? { p: m.audio(), e } : { p: m.audio() });
  }
  mudo(b) { this._mudo = !!b; this._par({ vol: b ? 0 : 1 }); }
  // eco da oficina: 1 dentro, 0 na estrada
  sala(v) { this._sala = v; this._par({ sala: v }); }
  efeito(nome, o) {
    const ev = { t: 'ef', nome, o: o || {} }; if (nome === 'buzina' && !ev.o.tipo && this._m) ev.o = Object.assign({}, ev.o, { tipo: this._m.tipo });
    if (this._manda) this._manda({ e: [ev] }); else if (this.ctx && this._fila.length < 8) this._fila.push(ev);
  }
}

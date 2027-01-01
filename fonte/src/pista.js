import { DIESEL, DIANT, V24, GIRO } from './dados.js';
import { criaTrem } from './trem.js';

const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
const PI = Math.PI;
const CAMBIO = {
  besouro: { g: [3.8, 2.06, 1.32, 0.89], f: 4.375, cx: 0.48, A: 1.8, m: 830, r: 0.315 },
  kombi: { g: [3.8, 2.06, 1.26, 0.82], f: 5.143, cx: 0.46, A: 3, m: 1150, r: 0.33 },
  opala: { g: [3.07, 2.02, 1.39, 1], f: 3.08, cx: 0.44, A: 2.05, m: 1180, r: 0.315 },
  caravan: { g: [3.07, 2.02, 1.39, 1], f: 3.08, cx: 0.43, A: 2.1, m: 1250, r: 0.315 },
  omega: { g: [3.81, 2.11, 1.34, 1, 0.81], f: 3.15, cx: 0.3, A: 2.15, m: 1450, r: 0.317 },
  suprema: { g: [3.81, 2.11, 1.34, 1, 0.81], f: 3.15, cx: 0.33, A: 2.2, m: 1500, r: 0.317 },
  kadett: { g: [3.55, 1.95, 1.28, 0.89, 0.71], f: 3.94, cx: 0.32, A: 1.95, m: 1110, r: 0.298 },
  f147: { g: [4.09, 2.24, 1.46, 0.96], f: 4.08, cx: 0.47, A: 1.78, m: 840, r: 0.278 },
  corcel: { g: [3.62, 2.12, 1.36, 0.97], f: 3.84, cx: 0.44, A: 1.9, m: 1e3, r: 0.288 },
  delrey: { g: [3.62, 2.12, 1.36, 0.97, 0.78], f: 3.84, cx: 0.43, A: 1.9, m: 1090, r: 0.288 },
  belina: { g: [3.62, 2.12, 1.36, 0.97, 0.78], f: 3.84, cx: 0.43, A: 1.9, m: 1090, r: 0.288 },
  palio: { g: [4.27, 2.24, 1.52, 1.16, 0.92], f: 4.36, cx: 0.33, A: 2, m: 940, r: 0.283 },
  marea: { g: [3.55, 2.27, 1.54, 1.16, 0.94], f: 3.56, cx: 0.32, A: 2.05, m: 1340, r: 0.303 },
  mareaw: { g: [3.55, 2.27, 1.54, 1.16, 0.94], f: 3.56, cx: 0.34, A: 2.12, m: 1410, r: 0.303 },
  jacare: { g: [13.5, 10, 7.5, 5.6, 4.2, 3.2, 2.4, 1.78, 1.33, 1], f: 4.25, cx: 0.8, A: 6.4, m: 6900, r: 0.52 },
  s113: { g: [13.5, 10, 7.5, 5.6, 4.2, 3.2, 2.4, 1.78, 1.33, 1], f: 3.8, cx: 0.7, A: 8, m: 7100, r: 0.51 },
  p93: { g: [13.5, 10, 7.5, 5.6, 4.2, 3.2, 2.4, 1.78, 1.33, 1], f: 4, cx: 0.82, A: 7.4, m: 10200, r: 0.52, pula: 1 },
  p93c: { g: [13.5, 10, 7.5, 5.6, 4.2, 3.2, 2.4, 1.78, 1.33, 1], f: 3.8, cx: 0.7, A: 7.9, m: 6700, r: 0.52, pula: 1 },
  p93t: { g: [13.5, 10, 7.5, 5.6, 4.2, 3.2, 2.4, 1.78, 1.33, 1], f: 4, cx: 0.8, A: 7.4, m: 11200, r: 0.51, pula: 1 },
  fnm: { g: [8.6, 6.2, 4.5, 3.3, 2.45, 1.8, 1.35, 1], f: 5, cx: 0.9, A: 6.6, m: 8200, r: 0.53 },
  fnm180: { g: [8.6, 6.2, 4.5, 3.3, 2.45, 1.8, 1.35, 1], f: 5, cx: 0.9, A: 8.4, m: 11500, r: 0.53 },
  fnm210: { g: [8.6, 6.2, 4.5, 3.3, 2.45, 1.8, 1.35, 1], f: 5, cx: 0.85, A: 6.8, m: 6600, r: 0.53 },
  m1113: { g: [8.02, 4.77, 2.75, 1.66, 1], f: 5.3, cx: 0.8, A: 5.2, m: 4300, r: 0.51 },
  m1113b: { g: [8.02, 4.77, 2.75, 1.66, 1], f: 5.3, cx: 0.88, A: 7.9, m: 8200, r: 0.51 },
  f4000: { g: [6.4, 3.09, 1.69, 1], f: 4.3, cx: 0.65, A: 3.7, m: 2550, r: 0.39 },
  valmet: { g: [8.9, 6.5, 4.9, 3.6, 2.5, 1.8, 1.36, 1], f: 22.5, cx: 0.95, A: 2.6, m: 2700, r: 0.7 },
};
const LIQ = {
  besouro: 0.76,
  kombi: 0.84,
  opala: 0.77,
  caravan: 0.78,
  omega: 1,
  suprema: 0.97,
  kadett: 0.97,
  f147: 0.93,
  corcel: 0.93,
  delrey: 0.93,
  belina: 0.93,
  palio: 0.97,
  marea: 0.97,
  mareaw: 0.97,
  jacare: 0.95,
  s113: 0.95,
  p93: 0.95,
  p93c: 0.95,
  p93t: 0.95,
  fnm: 0.95,
  fnm180: 0.95,
  fnm210: 0.95,
  m1113: 0.95,
  m1113b: 0.95,
  f4000: 0.95,
  valmet: 0.93,
};
const VMAX = c => (c.mod == 'valmet' ? 40 : DIESEL(c.t) ? 140 : 0);
const presos = /* @__PURE__ */ new Set();
document.addEventListener('visibilitychange', () => {
  if (document.hidden) for (const f of [...presos]) f();
});
const semToque = e => {
  e.ontouchstart = a => {
    a.cancelable && a.preventDefault();
  };
};
function prende(e, ini, fim, move) {
  let on = 0,
    id;
  const sai = () => {
      on && ((on = 0), presos.delete(sai), e.classList.remove('on'), fim());
    },
    s = a => {
      on && a.pointerId === id && sai();
    };
  (semToque(e),
    (e.onpointerdown = a => {
      (a.preventDefault(), (on = 1), (id = a.pointerId));
      try {
        e.setPointerCapture(id);
      } catch {}
      (presos.add(sai), e.classList.add('on'), ini(a));
    }),
    (e.onpointermove = a => {
      on && a.pointerId === id && move && move(a);
    }),
    (e.onpointerup = e.onpointercancel = e.onlostpointercapture = s));
}
function rotulo(mar, n, sobe, desce, sai = 1) {
  const a = document.getElementById('q2'),
    b = document.getElementById('q4');
  if (!a || !b) return;
  (a.classList.toggle('on', !!sobe), b.classList.toggle('on', !!desce));
  const cm = mar || -sai;
  a.m !== cm &&
    ((a.m = cm),
    (a.disabled = mar >= n),
    (b.disabled = mar < 1),
    b.classList.toggle('nt', mar == 1),
    (a.firstChild.textContent = '\u25B2 ' + (mar < n ? (mar ? mar + 1 : sai) + '\xAA' : '')),
    (b.firstChild.textContent = mar == 1 ? 'N' : '\u25BC ' + (mar > 1 ? mar - 1 + '\xAA' : '')),
    b.lastChild != b.firstChild && (b.lastChild.textContent = mar == 1 ? 'Neutro' : 'Reduzir'));
}
const gira = (q, g) => (DIESEL(q.c.t) ? q.dados.inercia * ((g * q.k.f) / q.k.r) ** 2 * 0.55 : 0);
const saida = (c, k, Nm) =>
  DIESEL(c.t)
    ? Math.min(
        Math.ceil(k.g.length / 2),
        1 +
          Math.max(
            0,
            k.g.findIndex(g => (Nm * (k.tq || 1) * LIQ[c.mod] * g * k.f * 0.9) / k.r < k.m * 9.81 * 0.46),
          ),
      )
    : 1;
function criaPista({ THREE, rd, amb, tex }) {
  const cena = new THREE.Scene(),
    cam = new THREE.PerspectiveCamera(52, 1, 0.1, 900);
  ((cena.environment = amb), (cena.environmentIntensity = 0.75));
  const ceu = '#a9cbd6';
  ((cena.background = new THREE.Color(ceu)), (cena.fog = new THREE.Fog(ceu, 120, 620)));
  const sol = new THREE.DirectionalLight('#fff0d0', 2.6);
  (sol.position.set(-6, 9, 5), (sol.castShadow = !0), sol.shadow.mapSize.set(1024, 1024));
  const s = sol.shadow.camera;
  ((s.left = s.bottom = -5),
    (s.right = s.top = 5),
    (sol.shadow.bias = -8e-4),
    cena.add(sol, sol.target, new THREE.HemisphereLight('#cfe6ee', '#6b6a3c', 0.7)));
  const at = tex(256, 1024, (x2, w, h) => {
    ((x2.fillStyle = '#4c4d4c'), x2.fillRect(0, 0, w, h));
    for (let i = 0; i < 9e3; i++)
      ((x2.fillStyle = `rgba(${Math.random() < 0.5 ? '20,20,20' : '150,150,145'},${Math.random() * 0.16})`),
        x2.fillRect(Math.random() * w, Math.random() * h, 2, 2));
    ((x2.fillStyle = '#e7e2d2'),
      x2.fillRect(8, 0, 5, h),
      x2.fillRect(w - 13, 0, 5, h),
      (x2.fillStyle = '#e0b02c'),
      x2.fillRect(w / 2 - 3, 0, 6, h * 0.45));
  });
  ((at.wrapT = THREE.RepeatWrapping), at.repeat.set(1, 100));
  const est = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 1200), new THREE.MeshStandardMaterial({ map: at, roughness: 0.95 }));
  ((est.rotation.x = -PI / 2), (est.receiveShadow = !0));
  const ch = new THREE.Group();
  ch.add(est);
  const gr = new THREE.Mesh(
    new THREE.PlaneGeometry(900, 1200),
    new THREE.MeshStandardMaterial({ color: '#7f8d4a', roughness: 1, depthWrite: !1 }),
  );
  ((gr.renderOrder = -1), (gr.rotation.x = -PI / 2), (gr.position.y = -0.04), ch.add(gr), (ch.rotation.y = PI / 2), cena.add(ch));
  const N = 90,
    O = new THREE.Object3D(),
    copa = new THREE.InstancedMesh(
      new THREE.IcosahedronGeometry(1.7, 1),
      new THREE.MeshStandardMaterial({ color: '#4c6b32', roughness: 1, flatShading: !0 }),
      N,
    ),
    tr = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.12, 0.2, 3, 6), new THREE.MeshStandardMaterial({ color: '#6b4c33' }), N),
    po = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.07, 0.1, 7, 6), new THREE.MeshStandardMaterial({ color: '#8c8375' }), 30),
    ar = [];
  for (let i = 0; i < N; i++)
    ar.push({
      x: (i / N) * 600 - 100 + Math.random() * 5,
      z: (Math.random() < 0.5 ? -1 : 1) * (8 + Math.random() ** 2 * 45),
      s: 0.7 + Math.random() * 1.1,
    });
  cena.add(copa, tr, po);
  const mor = new THREE.Mesh(
    new THREE.PlaneGeometry(1500, 120),
    new THREE.MeshBasicMaterial({
      map: tex(1024, 128, (x2, w, h) => {
        for (const [c, k, b] of [
          ['#8fb0b8', 0.45, 40],
          ['#7b9c9a', 0.62, 26],
          ['#6b8a72', 0.8, 16],
        ]) {
          ((x2.fillStyle = c), x2.beginPath(), x2.moveTo(0, h));
          for (let i = 0; i <= w; i += 8)
            x2.lineTo(i, h * k - Math.abs(Math.sin(i * 0.011 + k * 9) * b + Math.sin(i * 0.027 + k * 3) * b * 0.4) * 0.7);
          (x2.lineTo(w, h), x2.fill());
        }
      }),
      transparent: !0,
      fog: !1,
    }),
  );
  (mor.position.set(560, 44, 0), (mor.rotation.y = -PI / 2), cena.add(mor));
  const placas = [];
  for (const [d, t2] of [
    [100, '100 m'],
    [200, '200 m'],
    [402, 'CHEGADA'],
  ]) {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(d > 300 ? 8.4 : 2, d > 300 ? 1.1 : 0.9),
      new THREE.MeshBasicMaterial({
        map: tex(512, d > 300 ? 68 : 230, (x2, w, h) => {
          ((x2.fillStyle = d > 300 ? '#c23a1e' : '#1f5e3a'),
            x2.fillRect(0, 0, w, h),
            (x2.fillStyle = '#fff'),
            (x2.font = `800 ${h * 0.6}px Arial`),
            (x2.textAlign = 'center'),
            x2.fillText(t2, w / 2, h * 0.72));
        }),
      }),
    );
    ((m.rotation.y = -PI / 2), m.position.set(d, d > 300 ? 4.6 : 2, d > 300 ? 0 : 5.4), (m.d = d), cena.add(m), placas.push(m));
  }
  let esc = 0,
    avE = 0,
    fr0 = null,
    qk = 0,
    qv = 0,
    avP = 0,
    v400 = 0,
    q = null,
    v = 0,
    x = 0,
    mar = 0,
    emb = 1,
    ped = 0,
    fre = 0,
    t = 0,
    t100 = 0,
    t400 = 0,
    max = 0,
    larg = 0,
    ph = 0,
    luz = null,
    xr = 0,
    tv = 0,
    meu = 0,
    pne = 0,
    queb = 0,
    foi = 0,
    rea = 0,
    rc = 0,
    px,
    pc,
    troca = 0,
    fim = 0,
    rpmR = 0,
    embA = 0,
    embP = 0,
    emT = 0,
    kmA = 0,
    freA = 0,
    avM = 0;
  function pedalE(e) {
    let y0 = 0;
    const f = e.querySelector('i');
    (prende(
      e,
      a => {
        ((y0 = a.clientY), (emT = 1), (embA = 1));
      },
      () => {
        ((emT = 0), (embA = 0));
      },
      a => {
        embA = cl(1 - (y0 - a.clientY) / 95, 0, 1);
      },
    ),
      (e.pinta = v2 => {
        f && (f.style.height = v2 * 100 + '%');
      }));
  }
  const trava = (e, on) =>
      prende(
        e,
        () => on(1),
        () => on(0),
      ),
    marchas = () => {
      for (const [i, d] of [
        ['q2', 1],
        ['q4', -1],
      ]) {
        const b = document.getElementById(i);
        (semToque(b),
          (b.onpointerdown = e => {
            (e.preventDefault(), sobe(d));
          }));
      }
    };
  function relog(xx, cx, cy, r, val, mx, n, u, red) {
    ((xx.fillStyle = '#0f1b1ee0'),
      xx.beginPath(),
      xx.arc(cx, cy, r, 0, 7),
      xx.fill(),
      (xx.lineWidth = 3),
      (xx.strokeStyle = '#b9c0bb'),
      xx.stroke());
    for (let i = 0; i <= 10; i++) {
      const a2 = PI * 0.75 + (i / 10) * PI * 1.5;
      ((xx.strokeStyle = red && i / 10 >= red / mx ? '#ff5136' : '#efe6d0'),
        (xx.lineWidth = 2.5),
        xx.beginPath(),
        xx.moveTo(cx + Math.cos(a2) * r * 0.9, cy + Math.sin(a2) * r * 0.9),
        xx.lineTo(cx + Math.cos(a2) * r * 0.75, cy + Math.sin(a2) * r * 0.75),
        xx.stroke());
    }
    const a = PI * 0.75 + cl(val / mx, 0, 1.03) * PI * 1.5;
    ((xx.strokeStyle = '#ff5a35'),
      (xx.lineWidth = 3.5),
      xx.beginPath(),
      xx.moveTo(cx, cy),
      xx.lineTo(cx + Math.cos(a) * r * 0.8, cy + Math.sin(a) * r * 0.8),
      xx.stroke(),
      (xx.fillStyle = '#efe6d0'),
      (xx.textAlign = 'center'),
      (xx.font = `800 ${r * 0.36}px "Barlow Condensed","Avenir Next",sans-serif`),
      xx.fillText(n, cx, cy + r * 0.55),
      (xx.font = `600 ${r * 0.19}px "Barlow Condensed","Avenir Next",sans-serif`),
      xx.fillText(u, cx, cy + r * 0.78));
  }
  function botoes() {
    const p = q.pd;
    if ((p.classList.remove('hide'), p.classList.toggle('re', !!(q.tr && !q.tr.auto)), q.tr && !q.tr.auto)) {
      ((p.innerHTML =
        '<button id="q5"><i></i><span>Embreagem</span></button><button id="q1">Freio</button><div id="qm"><button id="q2"><b>\u25B2 1\xAA</b>Subir</button><button id="q4"><b>\u25BC</b>Reduzir</button></div><button id="q3" class="p">Acelerar</button>'),
        pedalE(p.children[0]),
        trava(p.children[1], o => (fre = o)),
        trava(p.children[3], o => (ped = o)),
        marchas());
      return;
    }
    ((p.innerHTML =
      '<button id="q1">Freio</button><div id="qm"><button id="q2"><b>\u25B2 1\xAA</b>Subir</button><button id="q4"><b>\u25BC</b>Reduzir</button></div><button id="q3" class="p">Acelerar</button>'),
      trava(p.children[0], o => (fre = o)),
      trava(p.children[2], o => (ped = o)),
      marchas());
  }
  const dist = t2 => {
    const T = q.riv.T,
      k = T * 0.5;
    return (402 / (T - k * (1 - Math.exp(-2)))) * (t2 - k * (1 - Math.exp(-t2 / k)));
  };
  function sobe(d) {
    if (q.tr) {
      if (fim == 1 && q.riv) return;
      (!q.tr.mar && d > 0 && v < 1 && q.tr.sai > 1 && (q.tr.mar = q.tr.sai - 1),
        q.tr.marcha(d, v),
        q.tr.mar == q.tr.sai - 1 && v < 1 && d > 0 && (q.tr.mar = 0),
        (mar = q.tr.mar));
      return;
    }
    const g = q.k.g,
      n = !mar && d > 0 && v < 1 ? q.sai : mar + d;
    if (!(n < 0 || n > g.length || troca > 0)) {
      if (n && (((v / q.k.r) * 60) / (2 * PI)) * g[n - 1] * q.k.f > limite(q)) {
        (q.ef('erro'), q.diz(`R\xE1pido demais para a ${n}\xAA. Freie antes.`, 2));
        return;
      }
      ((mar = n), (troca = 0.28), q.ef('encaixa'));
    }
  }
  function zera() {
    ((embA = embP = emT = 0),
      (avM = 0),
      q && q.tr && (q.tr.mar = 0),
      (esc = avE = avP = qk = qv = 0),
      (fr0 = null),
      (v = x = t = t100 = t400 = max = larg = 0),
      (mar = 0),
      (troca = 0),
      (fim = 0),
      (ped = fre = 0),
      (queb = foi = 0),
      (xr = tv = meu = 0),
      (luz = q && q.riv ? { f: 0, t: 0 } : null),
      sema(-1));
  }
  const SG = new THREE.Group(),
    lp = [];
  {
    const mp = new THREE.MeshStandardMaterial({ color: '#1b1d1e', roughness: 0.7 }),
      a = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.9, 0.12), mp),
      b = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.5, 0.5), mp);
    ((a.position.y = 1.45), (b.position.y = 2.5), SG.add(a, b));
    for (let i = 0; i < 4; i++) {
      const m = new THREE.Mesh(new THREE.CircleGeometry(0.155, 24).rotateY(-PI / 2), new THREE.MeshBasicMaterial({ color: '#222' }));
      (m.position.set(-0.11, 3.05 - i * 0.36, 0), SG.add(m), lp.push(m));
    }
    ((SG.visible = !1), cena.add(SG));
  }
  function sema(n) {
    lp.forEach((m, i) =>
      m.material.color.set(
        n == -2
          ? '#ff2a1a'
          : n < 0
            ? '#26292a'
            : i == 3
              ? n == 3
                ? '#2bff62'
                : '#123018'
              : (n > i && n < 3) || n == i
                ? '#ffb21e'
                : '#33270e',
      ),
    );
  }
  function fimR(qm) {
    if (fim) return;
    fim = 1;
    const dele = q.riv.re + q.riv.T,
      v2 = !qm && meu && meu < dele;
    meu && q.fim({ t100, t400, max });
    const s2 = q.riv.fim(v2, meu, dele, qm, rea);
    ((q.pd.innerHTML = ''),
      (ped = fre = 0),
      qm && (fre = 1),
      q.diz(s2 + (queb ? ' Queimou a junta do cabe\xE7ote: conserte em Motor.' : ''), 12));
    const b = document.createElement('button');
    ((b.className = 'a'),
      (b.style.gridColumn = '1/-1'),
      (b.textContent = 'Voltar aos eventos'),
      (b.onclick = () => document.getElementById('bk').click()),
      setTimeout(() => {
        q && q.pd.append(b);
      }, 900));
  }
  const api = {
    cena,
    cam,
    tela(a) {
      ((cam.aspect = a), (cam.fov = a < 1 ? 60 : 42), cam.updateProjectionMatrix());
    },
    get v() {
      return v * 3.6;
    },
    get marcha() {
      return mar;
    },
    get tr() {
      return q && q.tr;
    },
    emb(v2) {
      ((embA = v2), (emT = 1));
    },
    get verde() {
      return !!luz && luz.f == 2;
    },
    get res() {
      return { t100, t400, max };
    },
    pedal(p) {
      ped = p;
    },
    sobe,
    entra(o) {
      ((q = o),
        (q.k = o.k || CAMBIO[o.c.mod]),
        (q.tr = null),
        (q.sai = saida(o.c, q.k, o.dados.torqueMax.kgfm * 9.81)),
        o.rx &&
          ((q.liq = LIQ[o.c.mod]),
          (q.morreu = () => {
            foi = 1;
          }),
          (q.tr = criaTrem(q)),
          (q.tr.auto = o.auto ? 1 : 0)),
        zera(),
        (SG.visible = !!o.riv),
        SG.scale.setScalar(innerHeight < 720 && innerWidth < innerHeight ? 0.72 : 1));
      const ne = o.car.userData.neon;
      (ne && ((ne.position.y = 0.05), (ne.material.opacity = 0.3)),
        cam.clearViewOffset(),
        o.riv && (cena.add(o.riv.car), o.riv.car.position.set(0, 0, -1.75)),
        cena.add(o.car),
        o.car.position.set(0, 0, o.riv ? 1.75 : 2));
      const w = innerHeight <= 480 ? 350 : Math.min(innerWidth - 20, 420),
        h = 120;
      ((q.pn.innerHTML = ''),
        (pc = document.createElement('canvas')),
        (pc.width = w * 2),
        (pc.height = h * 2),
        (pc.style.cssText = `width:${w}px;height:${h}px;pointer-events:none`),
        q.pn.append(pc),
        (px = pc.getContext('2d')),
        px.scale(2, 2),
        (pc._w = w),
        botoes(),
        q.eng.partida(!0),
        (api.pt = 2.6),
        q.diz(
          q.tr && !q.tr.auto
            ? o.riv
              ? 'Pise na embreagem, engate a 1\xAA e suba o giro. No verde, solte a embreagem.'
              : 'Segure a embreagem, toque em Subir, acelere e solte a embreagem deslizando o dedo para cima.'
            : o.riv
              ? 'Segure Acelerar para subir o giro. No verde, toque em Subir.'
              : 'Segure Acelerar e toque em Subir (verde) para sair. Reduzir vai at\xE9 o N, o ponto morto.',
          5,
        ));
    },
    sai() {
      (usoF(),
        q.pd.classList.remove('re'),
        (q.eng.rpmImposta = null),
        (q.eng.vento = 0),
        cena.remove(q.car),
        q.riv &&
          (cena.remove(q.riv.car),
          q.riv.car.traverse(o => {
            if (o.isMesh) {
              o.geometry.dispose();
              for (const k of ['map', 'emissiveMap']) o.material[k] && o.material[k].dispose();
              o.material.dispose();
            }
          })),
        (SG.visible = !1),
        (q.pn.innerHTML = ''),
        q.pd.classList.add('hide'),
        (q = null));
    },
    passo(dt) {
      const e = q.eng,
        k = q.k,
        L = e.leitura();
      if (
        (api.pt > 0 &&
          (api.pt -= dt) <= 0 &&
          (e.partida(!1), (!e.ligado || e.rpm < 330) && q.diz('O motor n\xE3o pega. Volte e veja o que falta.', 5)),
        luz && !fim)
      )
        if (luz.f == 0) e.ligado && api.pt <= 0 && ((luz.t += dt), luz.t > 1.8 && ((luz.f = 1), (luz.t = 0), (luz.n = -1)));
        else if (luz.f == 1) {
          luz.t += dt;
          const i2 = Math.min(3, Math.floor(luz.t / 0.55));
          (i2 != luz.n && ((luz.n = i2), sema(i2), q.ef('semaforo', { v: i2 == 3 })),
            i2 == 3 ? ((luz.f = 2), (tv = 0)) : v > 0.35 && (sema(-2), fimR(1)));
        } else ((tv += dt), (xr = dist(Math.max(0, tv - q.riv.re))), fim || ((meu || tv > q.riv.re + q.riv.T + 3) && fimR()));
      else luz && luz.f == 2 && (xr += ((402 * 1.4) / q.riv.T) * dt * Math.max(0.3, 1 - (tv += dt) * 4e-3));
      if (
        (q.dano && !fim && q.dano(L.pino, dt) == 2 && ((e.est.bomba = 0), (ped = 0), (queb = 1)),
        e.ligado && (foi = 1),
        e.quebrou ||
          (!e.ligado && foi && !queb && api.pt <= 0 && q.tr && !q.tr.auto && mar && embP < 0.6
            ? avM || ((avM = 1), q.diz('O motor morreu. Pise na embreagem para dar a partida.', 4))
            : !e.ligado &&
              foi &&
              !queb &&
              !(fim && q.riv) &&
              !(fim && !q.tr) &&
              api.pt <= 0 &&
              ((foi = 0),
              (avM = 0),
              q.tr && q.tr.auto && (q.tr.mar = mar = 0),
              (api.pt = 1.5),
              (e.afog = 0),
              e.partida(!0),
              q.diz('O motor morreu. Dando a partida de novo.', 2))),
        q.riv)
      ) {
        q.riv.car.position.x = xr - x;
        for (const w2 of q.riv.car.userData.wheels) w2.rotation.z = -xr / (w2.userData.R || q.riv.car.userData.wheelR);
        (SG.position.set(7 - x, 0, 0), (SG.visible = x < 6));
      }
      const n = Math.ceil(dt / 0.02) || 1,
        h = dt / n;
      for (let i2 = 0; i2 < n; i2++) {
        troca = Math.max(0, troca - h);
        const on = e.ligado && e.rpm > 200;
        let F = 0,
          tr2 = mar ? k.g[mar - 1] * k.f : 0,
          rr = (((v / k.r) * 60) / (2 * PI)) * tr2;
        if (!q.tr)
          if (((e.acel = troca > 0 ? 0 : ped), mar && troca <= 0 && on)) {
            const dz = DIESEL(q.c.t) ? limite(q) / 3700 : 1,
              alvo = Math.max(rr, ped ? Math.min((1500 + ped * 900) * dz, rr + 1700 * dz * (1 - cl(v / 7, 0, 1))) : 0),
              rm = Math.max(alvo, DIESEL(q.c.t) ? q.dados.lenta.ideal : 900),
              T = ped
                ? e.torqueEm(rm, 1) * (rr > limite(q) + 250 ? 0 : 1)
                : -(0.05 + 0.15 * cl(rm / limite(q), 0, 1)) * q.dados.torqueMax.kgfm * 9.8;
            if (((F = (T * tr2 * 0.86 * LIQ[q.c.mod]) / k.r), q.mc.emb < 1 && ped)) {
              const cap = q.dados.torqueMax.kgfm * 9.8 * (k.tq || 1) * (0.55 + 0.6 * q.mc.emb);
              (T > cap ? ((F *= cap / T), (esc = Math.min(1, esc + h * 2.5))) : (esc = Math.max(0, esc - h * 3)),
                esc > 0.3 &&
                  !avE &&
                  t > 1.2 &&
                  ((avE = 1), q.diz('O giro sobe e o carro n\xE3o acompanha: embreagem patinando. Troque em Motor, Pe\xE7as.', 5)));
            } else esc = Math.max(0, esc - h * 3);
            const ad =
              k.m * 9.81 * (q.c.t == 'boxer' ? 0.62 : q.c.mod == 'valmet' ? 0.66 : DIANT(q.c.t) ? 0.54 : 0.5) * 0.82 * (q.grip || 1);
            (F > ad ? ((F = ad), (pat = 1), (pne -= h) < 0 && ((pne = 0.18), q.ef('pneu', { dur: 0.24 }))) : (pat = 0),
              rr > (DIESEL(q.c.t) ? 450 : 650) || ped
                ? ((e.engrenado = 1),
                  (e.rpmImposta = Math.min(
                    Math.max(alvo, DIESEL(q.c.t) ? q.dados.lenta.ideal : 700) +
                      esc * (limite(q) * 0.92 - Math.min(alvo, limite(q) * 0.92)) * 0.8,
                    limite(q) + 350,
                  )))
                : ((e.engrenado = 0), (e.rpmImposta = null)),
              (e.carga = ped ? cl(F / 3500 + 0.35, 0, 1) : 0.1));
          } else ((e.rpmImposta = null), (e.carga = 0), (pat = 0));
        const v1 = v;
        if (q.tr) {
          const T = q.tr;
          embP += cl(embA - embP, -h * (emT ? 9 : 2.3), h * 14);
          const hh = h / 5;
          for (let j = 0; j < 5; j++) {
            const f = T.passo(hh, v, ped, fre, embP),
              fr = fre * Math.min(k.m * 7.2 * q.mc.fre, k.m * 9.81 * T.mu);
            v = Math.max(
              0,
              v +
                ((f - 0.6 * k.cx * k.A * v * v - (v > 0.05 ? k.m * 9.81 * 0.014 : 0) - fr) /
                  (k.m * 1.05 + (T.mar && T.preso ? gira(q, k.g[T.mar - 1]) : 0))) *
                  hh,
            );
          }
          ((mar = T.mar), (kmA += v * h), (freA += fre * v * h), kmA > 150 && usoF(), (x += v * h));
        } else
          ((F -= 0.6 * k.cx * k.A * v * v + (v > 0.05 ? k.m * 9.81 * 0.014 : 0) + fre * k.m * 7.2 * q.mc.fre),
            (v = Math.max(0, v + (F / (k.m * 1.05 + (mar ? gira(q, k.g[mar - 1]) : 0))) * h)),
            (x += v * h));
        if (fre && !fr0 && v1 > 11) ((fr0 = { v: v1, x }), q.mc.chia && q.ef('pneu', { dur: 0.5 }));
        else if (fr0 && !fre) fr0 = null;
        else if (fr0 && v <= 0.05) {
          const d2 = (x - fr0.x) * (22.22 / fr0.v) ** 2;
          ((fr0 = null),
            q.diz(
              `Freada: ${Math.round(d2)} m para parar a 80 km/h. ${d2 < 44 ? 'Freio bom.' : d2 < 62 ? 'Freio fraco.' : 'Quase sem freio: veja Freio e suspens\xE3o.'}${q.mc.treme ? ' O volante tremeu.' : ''}${q.mc.puxa ? ` Puxou para a ${q.mc.puxa > 0 ? 'direita' : 'esquerda'}.` : ''}`,
              7,
            ));
        }
        if (
          (v > 0.15 && !larg && ((larg = 1), (rea = q.riv ? tv : 0)),
          larg && !fim && (t += h),
          !t100 && v * 3.6 >= 100 && (t100 = t),
          !t400 &&
            x >= 402 &&
            ((t400 = t),
            (v400 = v * 3.6),
            (meu = tv + (i2 + 1) * h - dt),
            q.riv && (meu = Math.max(0.1, tv - dt + (i2 + 1) * h)),
            !t100 &&
              !q.riv &&
              !DIESEL(q.c.t) &&
              q.diz(`400 m em ${t.toFixed(1).replace('.', ',')} s. Siga acelerando at\xE9 100 km/h.`, 4)),
          !q.riv && t400 && !fim && (t100 || !ped || t > 70 || DIESEL(q.c.t)))
        ) {
          fim = 1;
          const nv = q.fim({ t100, t400, max });
          (q.ef('vitoria'), res(nv, v400));
        }
        ((max = Math.max(max, v * 3.6)), e.passo(h));
      }
      if ((fre != frA && (!fre && V24(q.c.t) && q.ef('ar', { g: 0.5 }), (frA = fre)), q.tr)) {
        q.tr.sons(dt, v, ped, 0);
        const b = document.getElementById('q5');
        b && b.pinta && b.pinta(embP);
      }
      ((e.vento = cl(v / 55, 0, 1)), (rpmR += (e.rpm - rpmR) * Math.min(1, dt * 15)));
      for (const w2 of q.car.userData.wheels) w2.rotation.z -= (v / (w2.userData.R || q.car.userData.wheelR)) * dt;
      const ac = ped && v < 30 && mar ? 0.018 : 0,
        mu = 1 + q.mc.quica * 2;
      if (
        ((qv +=
          (-qk * 70 -
            qv * (9 - 8.2 * q.mc.quica) +
            (Math.random() - 0.5) * q.mc.quica * cl(v / 10, 0, 1) * 22 +
            (q.mc.treme && fre && v > 4 ? Math.sin(t * 90 + x * 6) * 9 : 0)) *
          dt),
        (qk = cl(qk + qv * dt, -0.09, 0.09)),
        (q.car.rotation.z += (ac * mu - fre * 0.012 * mu * (v > 1) + qk * 0.12 - q.car.rotation.z) * Math.min(1, dt * 5)),
        !q.riv)
      ) {
        const pz = q.mc.puxa * 0.09 * cl(v / 14, 0, 1);
        ((q.car.position.z += (2 + pz - q.car.position.z) * Math.min(1, dt * 0.8)),
          (q.car.rotation.y += (-pz * 0.12 - q.car.rotation.y) * Math.min(1, dt * 2)),
          q.mc.puxa &&
            v > 14 &&
            !avP &&
            ((avP = 1), q.diz(`Est\xE1 puxando para a ${q.mc.puxa > 0 ? 'direita' : 'esquerda'}: confira o alinhamento.`, 4)));
      }
      ((q.car.position.y = qk * 0.7 + Math.sin(x * 0.9) * 4e-3 * cl(v / 12, 0, 1) + (Math.random() - 0.5) * L.tremor * 6e-3),
        (at.offset.y = x / 12));
      for (const p of placas) p.position.x = p.d - x + 2;
      mor.position.z = Math.sin(x * 2e-4) * 20;
      let i = 0;
      for (const a of ar) {
        let X = ((((a.x - x + 100) % 600) + 600) % 600) - 100;
        (O.position.set(X, 1.5 * a.s, a.z),
          O.scale.setScalar(a.s),
          O.updateMatrix(),
          tr.setMatrixAt(i, O.matrix),
          (O.position.y = 3.7 * a.s),
          O.updateMatrix(),
          copa.setMatrixAt(i++, O.matrix));
      }
      for (let j = 0; j < 30; j++)
        (O.position.set(((((j * 20 - x + 60) % 600) + 600) % 600) - 60, 3.5, -6.6),
          O.scale.setScalar(1),
          O.updateMatrix(),
          po.setMatrixAt(j, O.matrix));
      copa.instanceMatrix.needsUpdate = tr.instanceMatrix.needsUpdate = po.instanceMatrix.needsUpdate = !0;
      const cc = q.car.userData,
        d = cc.length * (cam.aspect < 1 ? 1.35 : 1.9) + v * 0.03,
        pt = cam.aspect < 1;
      if (
        (pt
          ? cam.clearViewOffset()
          : cam.setViewOffset(
              innerWidth,
              innerHeight,
              -innerWidth * (q.tr && !q.tr.auto ? 0.055 : 0.11),
              innerHeight * 0.05,
              innerWidth,
              innerHeight,
            ),
        cam.position.set(
          -d * (pt ? 1.5 : 1),
          (pt ? 2.3 : 1.7) + cc.height * (DIESEL(q.c.t) ? 0.6 : 0.25),
          2 + (pt ? 1.5 : 2) * (DIESEL(q.c.t) ? 1.35 : 1),
        ),
        cam.lookAt(5, pt ? 0.2 : 0.7, 2 - (pt ? 0.6 : 0.9)),
        q.riv)
      ) {
        const D = (pt ? cc.length * 1.5 + 5 : cc.length + 9) + v * 0.03;
        (pt
          ? cam.clearViewOffset()
          : cam.setViewOffset(innerWidth, innerHeight, -innerWidth * 0.02, -innerHeight * 0.04, innerWidth, innerHeight),
          cam.position.set(-D, pt ? 3.6 : 2.4, 0.25),
          cam.lookAt(6, pt ? -0.2 : 0.5, 0));
      }
      cam.position.y += (Math.random() - 0.5) * 4e-3 * v * 0.1;
      const c = px,
        w = pc._w;
      c.clearRect(0, 0, w, 120);
      const bx = q.c.t == 'boxer',
        vx = VMAX(q.c),
        tp = (((limite(q) / 60) * 2 * PI * k.r) / (k.g[k.g.length - 1] * k.f)) * 3.6,
        v0 = vx || (bx ? 160 : 240),
        vv = tp > v0 * 1.04 && vx != 40 ? Math.ceil(tp / 40) * 40 : v0;
      if (
        (relog(
          c,
          62,
          60,
          56,
          rpmR,
          vx ? GIRO[q.c.t][0] : bx ? 6e3 : /quatro|mpi|cinco/.test(q.c.t) ? 8e3 : 7e3,
          Math.round(rpmR / 50) * 50,
          'rpm',
          vx ? limite(q) : limite(q) - 300,
        ),
        relog(c, w - 62, 60, 56, v * 3.6, vv, Math.round(v * 3.6), 'km/h'),
        (c.fillStyle = '#0f1b1ee0'),
        c.beginPath(),
        c.roundRect(w / 2 - 40, 18, 80, 84, 10),
        c.fill(),
        q.tr && !q.riv)
      ) {
        const T = q.tr.Tp;
        ((c.fillStyle = T < 60 ? '#8fc4d8' : T < 108 ? '#7be08f' : '#ff6a4a'),
          (c.textAlign = 'center'),
          (c.font = '700 12px "Barlow Condensed","Avenir Next",sans-serif'),
          c.fillText('pneu ' + Math.round(T) + '\xB0', w / 2, 99));
      }
      if (
        ((c.fillStyle = '#efe6d0'),
        (c.textAlign = 'center'),
        (c.font = '800 44px "Barlow Condensed","Avenir Next",sans-serif'),
        c.fillText(mar || 'N', w / 2, 66),
        (c.font = '600 14px "Barlow Condensed","Avenir Next",sans-serif'),
        c.fillText((q.riv ? (luz && luz.f == 2 ? meu || tv : 0) : t).toFixed(1).replace('.', ',') + ' s', w / 2, q.riv || q.tr ? 83 : 90),
        q.riv)
      ) {
        const g = Math.round(x - xr);
        ((c.font = '700 12px "Barlow Condensed","Avenir Next",sans-serif'),
          (c.fillStyle = g < 0 ? '#ff8a62' : '#7be08f'),
          luz && luz.f == 2 && c.fillText((g > 0 ? '+' : '') + g + ' m', w / 2, 97));
        const L2 = 112,
          X = w / 2 - L2 / 2;
        ((c.fillStyle = '#0f1b1ee0'),
          c.beginPath(),
          c.roundRect(X - 8, 105, L2 + 16, 15, 7),
          c.fill(),
          (c.fillStyle = '#ffffff40'),
          c.fillRect(X, 111.5, L2, 2));
        for (const [p, k2] of [
          [xr, '#cfd6d3'],
          [x, '#ff5a35'],
        ])
          ((c.fillStyle = k2), c.beginPath(), c.arc(X + cl(p / 402, 0, 1) * L2, 112.5, 5, 0, 7), c.fill());
      }
      rotulo(
        mar,
        k.g.length,
        (mar && rpmR > limite(q) - (DIESEL(q.c.t) ? 260 : 700) && mar < k.g.length) || !mar,
        mar > 1 && rpmR < limite(q) * 0.3,
        v < 1 ? q.sai : 1,
      );
    },
  };
  function usoF() {
    (q && q.tr && q.uso && (q.uso(kmA / 1e3, freA, q.tr.gastoE), (q.tr.gastoE = 0)), (kmA = freA = 0));
  }
  let pat = 0,
    frA = 0;
  const limite = q2 => q2.dados.rpmMax;
  function res(nv, vf) {
    const f = s2 => (s2 ? s2.toFixed(1).replace('.', ',') + ' s' : 'n\xE3o chegou');
    q.diz(
      `${nv ? 'Recorde! ' : ''}400 m em ${f(t400)}, a ${Math.round(vf)} km/h. ${DIESEL(q.c.t) && !t100 ? '' : `0 a 100: ${f(t100)}.`}${queb ? ' Queimou a junta do cabe\xE7ote: conserte em Motor.' : ''} Pode seguir andando.`,
      9,
    );
    const b = document.createElement('button');
    ((b.className = 'a cn'),
      (b.textContent = 'Correr de novo'),
      (b.onclick = () => {
        (zera(), botoes(), q.diz('', 0.01));
      }),
      setTimeout(() => {
        q && fim && q.pd.append(b);
      }, 900));
  }
  return api;
}

export { CAMBIO, prende, semToque, LIQ, gira, rotulo, criaPista, VMAX, saida };

import * as THREE from 'three';
import { k_kc, abreCompactado } from './fitas.js';

let k_qu = (t, e, n) => (t < e ? e : t > n ? n : t);
let k__E = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
let k_br = { x: -3.72, y: 1.16, z: -7.42 };
let k_p6 = { x0: -9.05, x1: 9.1, z0: -7.9, z1: 9 };
let k_SL = [
  { x: 9.1, a: -3.1, b: 3.1 },
  { x: -9.05, a: -6.4, b: -1.2 },
];
function volumePorDistancia(t, e) {
  let n = Math.hypot(t - k_br.x, e - k_br.z),
    a = r => 1 / (1 + 0.45 * Math.max(0, r - 1));
  if (t > k_p6.x0 && t < k_p6.x1 && e > k_p6.z0 && e < k_p6.z1)
    return { g: a(n), d: n, x: k_br.x, z: k_br.z, lp: 18e3 - k_qu(n, 0, 12) * 600, dentro: 1 };
  let i = { g: a(n) * 0.16, d: n, x: k_br.x, z: k_br.z, lp: 330 };
  for (let r of k_SL) {
    let o = r.x > 0 ? t > r.x : t < r.x,
      s = (r.x - k_br.x) / (t - k_br.x || 1e-6),
      c = k_br.z + (e - k_br.z) * s,
      l;
    if (o && s > 0 && s < 1 && c > r.a && c < r.b)
      l = { g: a(n) * 0.8, d: n, x: k_br.x, z: k_br.z, lp: 7e3 - k_qu(Math.abs(t - r.x), 0, 30) * 130 };
    else {
      let d = k_qu(e, r.a + 0.3, r.b - 0.3),
        u = Math.hypot(t - r.x, e - d),
        f = u + Math.hypot(r.x - k_br.x, d - k_br.z);
      l = { g: a(f) * (o ? 0.6 : 0.42), d: f, x: r.x, z: d, lp: Math.max(450, 2600 - u * 70) };
    }
    l.g > i.g && (i = l);
  }
  return i;
}
let k_A6 = document.createElement('canvas');
k_A6.width = 320;
k_A6.height = 60;
let k_Zu = new THREE.CanvasTexture(k_A6);
k_Zu.colorSpace = THREE.SRGBColorSpace;
k_Zu.anisotropy = 8;
function criaRadio(t) {
  let { cena: e, tex: n, ef: a, diz: i, folha: r, topo: o, ev: s, $: c } = t,
    l = null,
    d,
    u,
    f,
    m,
    h,
    p,
    A,
    g = null,
    b = null,
    _ = 0,
    x = 0,
    M = 0,
    y = new THREE.Vector3(),
    v = new THREE.Vector3(),
    T = { g: 0, d: 0 },
    S = 0.8,
    E = 0;
  let dk = 1; // o PX baixa o radio enquanto alguem fala
  try {
    S = +(localStorage.getItem('mrlife-radio') ?? 0.8);
  } catch {}
  function R() {
    let ie = t.som(),
      ce = ie && ie.ctx;
    if (!ce || ce === l) return !!ce;
    let W = M;
    (l && ((M = 0), (g = null)),
      (l = ce),
      (d = l.createGain()),
      (u = l.createBiquadFilter()),
      (u.type = 'lowpass'),
      (u.frequency.value = 18e3),
      (u.Q.value = 0.3),
      (m = l.createGain()),
      (m.gain.value = 0),
      (f = l.createPanner()),
      (f.panningModel = 'HRTF'),
      (f.distanceModel = 'linear'),
      (f.rolloffFactor = 0));
    let z = l.createConvolver(),
      ye = (l.sampleRate * 1.6) | 0,
      be = l.createBuffer(2, ye, l.sampleRate);
    for (let Ze = 0; Ze < 2; Ze++) {
      let We = be.getChannelData(Ze),
        qe = 0;
      for (let Ce = 0; Ce < ye; Ce++) {
        let tt = Ce / ye,
          ft = (Math.random() * 2 - 1) * Math.pow(1 - tt, 3.2);
        ((qe += (ft - qe) * (0.55 - 0.4 * tt)), (We[Ce] = qe));
      }
    }
    ((z.buffer = be), (h = l.createGain()), (h.gain.value = 0));
    let Fe = l.createDynamicsCompressor();
    return (
      (Fe.threshold.value = -10),
      (Fe.ratio.value = 6),
      (p = l.createAnalyser()),
      (p.fftSize = 512),
      (A = new Uint8Array(p.frequencyBinCount)),
      d.connect(p),
      d.connect(u),
      u.connect(m),
      m.connect(f),
      f.connect(Fe),
      u.connect(z),
      z.connect(h),
      h.connect(Fe),
      Fe.connect(l.destination),
      (l._radio = Fe),
      W && C(),
      !0
    );
  }
  let j = () => {
    if (g) {
      g.onended = null;
      try {
        g.stop();
      } catch {}
      (g.disconnect(), (g = null));
    }
  };
  function C() {
    !b ||
      M ||
      !R() ||
      ((g = l.createBufferSource()),
      (g.buffer = b),
      g.connect(d),
      (g.onended = () => {
        M && ((M = 0), (x = 0), (g = null), V(Z.i + 1));
      }),
      g.start(0, x % b.duration),
      (_ = l.currentTime - (x % b.duration)),
      (M = 1));
  }
  function N() {
    M && ((x = l.currentTime - _), (M = 0), j());
  }
  let O = (ie, ce = 0.7, W = 0, z) => new THREE.MeshStandardMaterial({ color: ie, roughness: ce, metalness: W, ...z }),
    ne = (ie, ce, W, z, ye, be, Fe, Ze = 'y') => {
      let We = new THREE.CylinderGeometry(ie, ie, ce, 24);
      (Ze == 'z' && We.rotateX(k_kc / 2), Ze == 'x' && We.rotateZ(k_kc / 2));
      let qe = new THREE.Mesh(We, W);
      return (qe.position.set(z, ye, be), (qe.castShadow = !0), Fe.add(qe), qe);
    },
    Q = (ie, ce, W, z, ye, be, Fe, Ze) => {
      let We = new THREE.Mesh(new THREE.BoxGeometry(ie, ce, W), z);
      return (We.position.set(ye, be, Fe), (We.castShadow = !0), Ze.add(We), We);
    },
    X = new THREE.Group(),
    re = [],
    Ae = [],
    Me,
    oe,
    ve,
    G;
  {
    (X.position.set(k_br.x, 0.976, k_br.z), (X.rotation.y = 0.1), e.add(X));
    let ie = O('#c4c8ca', 0.34, 0.75),
      ce = O('#1b1d1f', 0.55, 0.15),
      W = O('#e9ecec', 0.15, 1),
      z = 0.78,
      ye = 0.36,
      be = 0.2,
      Fe = (We, qe, Ce, tt, ft) => {
        let Rt = new THREE.Shape(),
          St = -We / 2,
          Nt = -qe / 2;
        (Rt.moveTo(St + Ce, Nt),
          Rt.lineTo(St + We - Ce, Nt),
          Rt.quadraticCurveTo(St + We, Nt, St + We, Nt + Ce),
          Rt.lineTo(St + We, Nt + qe - Ce),
          Rt.quadraticCurveTo(St + We, Nt + qe, St + We - Ce, Nt + qe),
          Rt.lineTo(St + Ce, Nt + qe),
          Rt.quadraticCurveTo(St, Nt + qe, St, Nt + qe - Ce),
          Rt.lineTo(St, Nt + Ce),
          Rt.quadraticCurveTo(St, Nt, St + Ce, Nt));
        let rn = new THREE.ExtrudeGeometry(Rt, {
          depth: tt - ft * 2,
          bevelEnabled: !0,
          bevelSize: ft,
          bevelThickness: ft,
          bevelSegments: 4,
          curveSegments: 10,
        });
        return (rn.translate(0, 0, -(tt - ft * 2) / 2), rn);
      },
      Ze = (We, qe, Ce, tt, ft) => {
        let Rt = new THREE.Mesh(We, qe);
        return (Rt.position.set(Ce, tt, ft), (Rt.castShadow = !0), X.add(Rt), Rt);
      };
    (Ze(Fe(z - 0.02, ye - 0.02, 0.03, be, 0.012), ce, 0, ye / 2, 0),
      Ze(Fe(z - 0.05, ye - 0.06, 0.022, 0.03, 0.006), ie, 0, ye / 2 - 0.005, be / 2));
    for (let We of [-1, 1]) {
      let qe = We * 0.262,
        Ce = 0.15;
      ne(0.118, 0.022, ce, qe, Ce, be / 2 + 0.017, X, 'z');
      let tt = new THREE.Mesh(new THREE.TorusGeometry(0.113, 0.008, 12, 48), W);
      (tt.position.set(qe, Ce, be / 2 + 0.029), X.add(tt));
      let ft = new THREE.Group();
      ft.position.set(qe, Ce, be / 2 + 0.024);
      let Rt = new THREE.Mesh(
        new THREE.LatheGeometry(
          [
            [0, -0.004],
            [0.03, -0.002],
            [0.034, 0],
            [0.088, 0.018],
            [0.094, 0.022],
            [0.102, 0.018],
            [0.106, 0.01],
          ].map(Nt => new THREE.Vector2(...Nt)),
          44,
        ).rotateX(k_kc / 2),
        O('#2a2c2e', 0.85, 0, { side: 2 }),
      );
      ft.add(Rt);
      let St = new THREE.Mesh(
        new THREE.SphereGeometry(0.032, 24, 12, 0, 7, 0, k_kc / 2).scale(1, 0.55, 1).rotateX(k_kc / 2),
        O('#8d9396', 0.3, 0.8),
      );
      ((St.position.z = 0.002), ft.add(St), X.add(ft), re.push(ft));
      for (let Nt = 0; Nt < 4; Nt++)
        ne(
          0.006,
          0.008,
          W,
          qe + Math.cos((Nt * k_kc) / 2 + k_kc / 4) * 0.122,
          Ce + Math.sin((Nt * k_kc) / 2 + k_kc / 4) * 0.122,
          be / 2 + 0.018,
          X,
          'z',
        );
      ne(0.026, 0.014, ce, We * 0.335, 0.293, be / 2 + 0.016, X, 'z');
    }
    {
      Ze(Fe(0.236, 0.15, 0.01, 0.02, 0.003), ce, 0, 0.105, be / 2 + 0.016);
      let We = Ze(
        new THREE.PlaneGeometry(0.176, 0.098),
        O('#fff', 0.5, 0, {
          map: n(704, 392, (Ce, tt, ft) => {
            ((Ce.fillStyle = '#ece2c8'),
              Ce.fillRect(0, 0, tt, ft),
              (Ce.fillStyle = '#c33a1f'),
              Ce.fillRect(0, ft * 0.58, tt, 46),
              (Ce.fillStyle = '#e8a92a'),
              Ce.fillRect(0, ft * 0.58 + 46, tt, 22),
              (Ce.fillStyle = '#22282a'),
              Ce.fillRect(tt * 0.2, ft * 0.3, tt * 0.6, ft * 0.34),
              (Ce.fillStyle = '#22282a'),
              (Ce.font = '800 58px "Avenir Next",Arial'),
              (Ce.textAlign = 'center'),
              Ce.fillText('OFICINA 90 MIN', tt / 2, 82));
          }),
        }),
        0,
        0.108,
        be / 2 + 0.0275,
      );
      for (let Ce of [-1, 1]) {
        let tt = new THREE.Group();
        (tt.position.set(Ce * 0.032, 0.113, be / 2 + 0.0285), ne(0.0145, 0.003, O('#f1efe6', 0.4), 0, 0, 0, tt, 'z'));
        for (let ft = 0; ft < 3; ft++) {
          let Rt = Q(0.024, 0.004, 0.003, ce, 0, 0, 0.0018, tt);
          Rt.rotation.z = (ft * k_kc) / 3;
        }
        (X.add(tt), Ae.push(tt));
      }
      let qe = Ze(
        new THREE.PlaneGeometry(0.21, 0.128),
        new THREE.MeshPhysicalMaterial({ color: '#8fa3a8', transparent: !0, opacity: 0.12, roughness: 0.05 }),
        0,
        0.106,
        be / 2 + 0.034,
      );
      qe.castShadow = !1;
    }
    {
      let We = document.createElement('canvas');
      ((We.width = 1024),
        (We.height = 160),
        (oe = new THREE.CanvasTexture(We)),
        (oe.colorSpace = THREE.SRGBColorSpace),
        (oe.anisotropy = 8),
        (Me = We.getContext('2d')),
        Ze(Fe(0.44, 0.082, 0.008, 0.012, 0.002), ce, 0, 0.246, be / 2 + 0.016));
      let qe = Ze(
        new THREE.PlaneGeometry(0.42, 0.0656),
        new THREE.MeshStandardMaterial({ map: oe, emissiveMap: oe, emissive: '#fff', emissiveIntensity: 0.95, roughness: 0.35 }),
        0,
        0.246,
        be / 2 + 0.0235,
      );
      ((qe.castShadow = !1), (qe.name = 'vivo'));
    }
    {
      let We = document.createElement('canvas');
      ((We.width = 240),
        (We.height = 10),
        (G = new THREE.CanvasTexture(We)),
        (G.colorSpace = THREE.SRGBColorSpace),
        (ve = We.getContext('2d')));
      let qe = Ze(
        new THREE.PlaneGeometry(0.25, 0.0104),
        new THREE.MeshStandardMaterial({ map: G, emissiveMap: G, emissive: '#fff', emissiveIntensity: 1.6, roughness: 0.4 }),
        0,
        0.1945,
        be / 2 + 0.0195,
      );
      ((qe.castShadow = !1), (qe.name = 'vivo'));
    }
    for (let We = 0; We < 6; We++)
      Ze(Fe(0.038, 0.016, 0.003, 0.03, 0.003), We == 1 ? O('#c33a1f', 0.4) : W, -0.108 + We * 0.0432, ye + 0.004, 0.045);
    for (let [We, qe] of [
      [0.17, 0.022],
      [0.24, 0.022],
      [0.31, 0.028],
    ])
      (ne(qe, 0.026, W, We, ye + 0.008, 0.02, X), ne(qe * 0.8, 0.004, ce, We, ye + 0.022, 0.02, X));
    for (let We of [-1, 1]) {
      let qe = Q(0.02, 0.1, 0.026, ie, We * 0.345, ye + 0.03, -0.05, X);
    }
    ne(0.013, 0.7, ce, 0, ye + 0.085, -0.05, X, 'x');
    {
      let We = ne(0.0036, 0.62, W, -0.21, ye + 0.27, -0.085, X);
      ((We.rotation.z = 0.42), ne(0.007, 0.014, W, -0.335, ye + 0.555, -0.085, X));
    }
    {
      let We = new Set([...re, ...Ae]),
        qe = new Map(),
        Ce = [];
      X.updateMatrixWorld(!0);
      let tt = X.matrixWorld.clone().invert();
      for (let ft of [X, ...re, ...Ae]) {
        let Rt = new Map();
        ft.updateMatrixWorld(!0);
        let St = ft.matrixWorld.clone().invert();
        for (let Nt of ft.children.slice()) {
          if (!Nt.isMesh || Nt.name == 'vivo' || Nt.material.map || Nt.material.transparent) continue;
          let rn = (Nt.geometry.index ? Nt.geometry.toNonIndexed() : Nt.geometry.clone()).applyMatrix4(St.clone().multiply(Nt.matrixWorld));
          (Rt.has(Nt.material) || Rt.set(Nt.material, []), Rt.get(Nt.material).push(rn), ft.remove(Nt), Nt.geometry.dispose());
        }
        for (let [Nt, rn] of Rt) {
          let Lt = rn.reduce((qt, Ht) => qt + Ht.attributes.position.count, 0),
            Bn = new Float32Array(Lt * 3),
            En = new Float32Array(Lt * 3),
            Wn = 0;
          for (let qt of rn)
            (Bn.set(qt.attributes.position.array, Wn * 3),
              En.set(qt.attributes.normal.array, Wn * 3),
              (Wn += qt.attributes.position.count),
              qt.dispose());
          let ot = new THREE.BufferGeometry();
          (ot.setAttribute('position', new THREE.BufferAttribute(Bn, 3)), ot.setAttribute('normal', new THREE.BufferAttribute(En, 3)));
          let gt = new THREE.Mesh(ot, Nt);
          ((gt.castShadow = ft === X), ft.add(gt));
        }
      }
    }
  }
  let $ = () => {
      let ie = Me,
        ce = 1024,
        W = 160;
      ((ie.fillStyle = '#07151a'), ie.fillRect(0, 0, ce, W));
      let z = ie.createLinearGradient(0, 0, 0, W);
      (z.addColorStop(0, '#0b3b3a'),
        z.addColorStop(1, '#0a2a2c'),
        (ie.fillStyle = z),
        ie.fillRect(6, 6, ce - 12, W - 12),
        (ie.fillStyle = '#7ff0d0'),
        (ie.font = '700 60px "Avenir Next",Arial'),
        (ie.textBaseline = 'middle'));
      let ye = Z.atual ? Z.atual.n : 'R\xC1DIO DESLIGADO',
        be = ie.measureText(ye).width;
      (ie.save(), ie.beginPath(), ie.rect(24, 6, ce - 48, 92), ie.clip());
      let Fe = be > ce - 60 ? -((Z.rola * 90) % (be + 120)) : 0;
      (ie.fillText(ye, 28 + Fe, 56),
        Fe && ie.fillText(ye, 28 + Fe + be + 120, 56),
        ie.restore(),
        (ie.strokeStyle = '#3ba590'),
        (ie.lineWidth = 3));
      for (let Ze = 0; Ze <= 40; Ze++) {
        let We = 28 + Ze * 24.2;
        (ie.beginPath(), ie.moveTo(We, 142), ie.lineTo(We, Ze % 5 ? 128 : 114), ie.stroke());
      }
      ((ie.fillStyle = '#ff5a35'),
        ie.fillRect(28 + 968 * (Z.i < 0 ? 0.8 : 0.12 + 0.13 * (Z.i % 7)) - 3, 106, 7, 44),
        (oe.needsUpdate = !0));
    },
    me = ie => {
      ((ve.fillStyle = '#0b1210'), ve.fillRect(0, 0, 240, 10));
      for (let ce = 0; ce < 12; ce++)
        ((ve.fillStyle = ce < ie ? (ce < 7 ? '#39e06a' : ce < 10 ? '#ffc22e' : '#ff3b24') : '#16241c'), ve.fillRect(ce * 20 + 2, 1, 16, 8));
      G.needsUpdate = !0;
    },
    Z = { lista: FITAS.map((ie, ce) => ({ n: ie[0], k: ce, demo: 1 })), i: 0, atual: null, rola: 0, yt: 0 },
    F = () =>
      new Promise((ie, ce) => {
        let W = indexedDB.open('radio-mrlife', 1);
        ((W.onupgradeneeded = () => W.result.createObjectStore('m', { autoIncrement: !0 })),
          (W.onsuccess = () => ie(W.result)),
          (W.onerror = () => ce(W.error)));
      }),
    P = async ie => {
      try {
        let ce = await F();
        return await new Promise((W, z) => {
          let ye = ce.transaction('m', 'readwrite').objectStore('m').add({ n: ie.nome, t: ie.type, b: ie.dados });
          ((ye.onsuccess = () => W(ye.result)), (ye.onerror = () => z(ye.error)));
        });
      } catch {
        return null;
      }
    },
    I = async ie => {
      try {
        (await F()).transaction('m', 'readwrite').objectStore('m').delete(ie);
      } catch {}
    },
    w = async ie => {
      let ce = await F();
      return new Promise((W, z) => {
        let ye = ce.transaction('m').objectStore('m').get(ie);
        ((ye.onsuccess = () => W(ye.result && ye.result.b)), (ye.onerror = () => z(ye.error)));
      });
    };
  (async () => {
    try {
      let ie = await F(),
        ce = ie.transaction('m').objectStore('m').openCursor();
      ce.onsuccess = () => {
        let W = ce.result;
        if (!W) return Ee();
        (Z.lista.push({ n: W.value.n, id: W.key }), W.continue());
      };
    } catch {}
  })();
  let U = 0;
  async function V(ie) {
    let ce = t.som();
    if ((ce && ce.iniciar(), !R())) return;
    Te();
    let W = Z.lista.length;
    ((ie = (ie + W) % W), (Z.i = ie));
    let z = Z.lista[ie],
      ye = ++U;
    (N(), j(), (b = null), (x = 0), (Z.atual = z), (Z.carrega = 1), Ee());
    try {
      let be = z.buf;
      if (!be)
        if (z.demo) be = z.buf = await gravaFita(z.k);
        else {
          let Fe = z.b || (await w(z.id));
          be = await new Promise((Ze, We) => {
            let qe = l.decodeAudioData(Fe.slice(0), Ze, We);
            qe && qe.catch && qe.catch(We);
          });
        }
      if (ye != U) return;
      ((b = be), (Z.carrega = 0), C());
    } catch {
      if (ye != U) return;
      ((Z.carrega = 0), (Z.atual = null), i('N\xE3o consegui abrir essa m\xFAsica. Tente um arquivo MP3 ou M4A.', 5));
    }
    Ee();
  }
  let k = null,
    q = -1,
    K = 0,
    Y = null,
    fe = ie => {
      let ce =
        String(ie).match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([\w-]{11})/) ||
        String(ie)
          .trim()
          .match(/^([\w-]{11})$/);
      return ce && ce[1];
    };
  function J() {
    Y ||
      ((Y = document.createElement('div')),
      (Y.id = 'rdy'),
      (Y.style.cssText = `position:fixed;z-index:5;right:calc(10px + env(safe-area-inset-right,0px));top:calc(${innerHeight < 480 ? 10 : 142}px + env(safe-area-inset-top,0px));width:200px;background:#14262b;border-radius:12px;overflow:hidden;display:none;box-shadow:0 4px 16px #0008`),
      (Y.innerHTML =
        '<div style="height:200px;background:#000"></div><p style="position:absolute;left:0;right:0;top:0;height:200px;margin:0;padding:16px;display:none;place-items:center;text-align:center;background:#14262b;color:#f4ead2"></p><button style="width:100%;min-height:44px;border-radius:0;font-size:15px">Desligar</button>'),
      document.body.append(Y),
      (Y.lastChild.onclick = () => {
        (Te(), Ee());
      }));
  }
  let de = ie => {
    ((Y.children[1].textContent = ie), (Y.children[1].style.display = 'grid'));
  };
  function Te() {
    if (Z.yt) {
      ((Z.yt = Z.ytOn = 0), clearTimeout(K));
      try {
        k && k.destroy();
      } catch {}
      ((k = null), (Y.style.display = 'none'), (Y.firstChild.innerHTML = ''), Z.atual && Z.atual.yt && (Z.atual = null));
    }
  }
  function ze(ie) {
    let ce = fe(ie);
    if (!ce) {
      i('Esse link n\xE3o parece ser do YouTube.', 4);
      return;
    }
    try {
      localStorage.setItem('mrlife-radio-yt', ie);
    } catch {}
    (J(),
      N(),
      Te(),
      U++,
      (Z.yt = 1),
      (Z.i = -1),
      (Z.atual = { n: 'YOUTUBE', yt: 1 }),
      (q = -1),
      (Y.style.display = ''),
      (Y.children[1].style.display = 'none'),
      (Y.firstChild.innerHTML = '<div id="rdyf"></div>'),
      Ee());
    let W = 'O YouTube n\xE3o abriu aqui. Jogue pelo link do seu site no GitHub e confira a internet.';
    if (!/^https?:$/.test(location.protocol) || !location.hostname) {
      de(W);
      return;
    }
    let z = () => {
      Z.yt &&
        (k = new YT.Player('rdyf', {
          width: '100%',
          height: '100%',
          videoId: ce,
          playerVars: { playsinline: 1, autoplay: 1, rel: 0, origin: location.origin },
          events: {
            onReady: ye => {
              clearTimeout(K);
              let be = ye.target.getVideoData && ye.target.getVideoData();
              (be && be.title && Z.atual && (Z.atual.n = be.title),
                ye.target.playVideo(),
                Ee(),
                i(
                  k__E
                    ? 'Toque no play do v\xEDdeo. No iPhone ele s\xF3 cala quando voc\xEA se afasta.'
                    : 'Se n\xE3o come\xE7ar sozinho, toque no play do v\xEDdeo.',
                  7,
                ));
            },
            onStateChange: ye => {
              let be = ye.target.getVideoData && ye.target.getVideoData();
              (be && be.title && Z.atual && Z.yt && (Z.atual.n = be.title), (Z.ytOn = ye.data == 1), Ee());
            },
            onError: ye =>
              de(
                ye.data == 101 || ye.data == 150
                  ? 'O dono desse v\xEDdeo n\xE3o deixa tocar fora do YouTube. Use outro link ou o arquivo da m\xFAsica.'
                  : ye.data == 100
                    ? 'Esse v\xEDdeo n\xE3o existe mais ou \xE9 privado.'
                    : 'O YouTube recusou este v\xEDdeo aqui (erro ' + ye.data + ').',
              ),
          },
        }));
    };
    if (((K = setTimeout(() => de(W), 12e3)), window.YT && YT.Player)) z();
    else if (((window.onYouTubeIframeAPIReady = z), !c('ytapi'))) {
      let ye = document.createElement('script');
      ((ye.id = 'ytapi'),
        (ye.src = 'https://www.youtube.com/iframe_api'),
        (ye.onerror = () => {
          (ye.remove(), de(W));
        }),
        document.head.append(ye));
    }
  }
  let rt = ie => ie.replace(/[<>&"]/g, ce => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[ce]);
  function Ee() {
    ge();
    let ie = c('rdL');
    ie &&
      ((c('rdT').textContent = Z.carrega ? 'Carregando\u2026' : Z.atual ? Z.atual.n : 'Desligado'),
      (c('rdP').textContent = M ? 'Pausar' : 'Tocar'),
      (ie.innerHTML = Z.lista
        .map(
          (ce, W) =>
            `<div style="display:flex;gap:6px"><button class="it ${W == Z.i && !Z.yt && Z.atual ? 'on' : ''}" data-i="${W}" style="min-width:0"><div style="min-width:0"><b style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${rt(ce.n)}</b><small>${ce.demo ? 'Fita da oficina' : 'Do seu aparelho'}</small></div></button>${ce.demo ? '' : `<button class="l" data-x="${W}" aria-label="Tirar ${rt(ce.n)}" style="flex:none;width:48px;margin-bottom:7px">\u2715</button>`}</div>`,
        )
        .join('')));
  }
  function pe() {
    (t.modo('lista'), o('R\xE1dio', 'Bancada da oficina', t.casa));
    let ie = 'https://www.youtube.com/watch?v=g4n2L5fY8e4';
    try {
      ie = localStorage.getItem('mrlife-radio-yt') || ie;
    } catch {}
    (r(
      `<div class="ln"><span>Tocando</span><b id="rdT" style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"></b></div><div class="g2" style="grid-template-columns:1fr 1.5fr 1fr;margin:8px 0"><button id="rdA" class="l">Anterior</button><button id="rdP" class="p">Tocar</button><button id="rdN" class="l">Pr\xF3xima</button></div><div class="ln"><span>Volume</span></div><input type="range" id="rdV" min="0" max="1" step=".02" value="${S}" aria-label="Volume do r\xE1dio"><div id="rdL" style="margin-top:8px"></div><label class="a" id="rdF" style="display:block;position:relative;text-align:center;border-radius:12px;padding:14px 10px;font-weight:700;cursor:pointer;background:#1f4b54;color:#f4ead2">P\xF4r m\xFAsica do meu aparelho<input id="rdI" type="file" multiple style="position:absolute;opacity:0;width:1px;height:1px"></label><h2 style="margin-top:14px">Link do YouTube</h2><div style="display:grid;grid-template-columns:1fr auto;gap:8px"><input id="rdU" autocomplete="off" aria-label="Link do YouTube" style="font:inherit;font-size:16px;min-width:0;height:48px;border:1px solid #1f4a5366;border-radius:10px;padding:0 10px;background:#fff;color:#1b2420;-webkit-user-select:text;user-select:text"><button id="rdY" class="p" style="padding:0 18px">Tocar</button></div>`,
    ),
      (c('rdU').value = ie),
      Ee(),
      s({
        rdP() {
          let ce = t.som();
          if ((ce && ce.iniciar(), Z.yt || !Z.atual)) return V(Math.max(0, Z.i));
          (M ? N() : C(), Ee());
        },
        rdA: () => V((Z.i < 0 ? 0 : Z.i) - 1),
        rdN: () => V(Z.i + 1),
        rdY: () => {
          (ze(c('rdU').value), Z.yt && t.casa());
        },
      }),
      (c('rdV').oninput = () => {
        S = +c('rdV').value;
        try {
          localStorage.setItem('mrlife-radio', S);
        } catch {}
      }),
      (c('rdL').onclick = ce => {
        let W = ce.target.closest('button');
        if (W)
          if ((a('encaixa'), W.dataset.x)) {
            let z = +W.dataset.x,
              ye = Z.lista[z];
            (ye.id != null && I(ye.id),
              Z.lista.splice(z, 1),
              Z.i == z && !Z.yt ? (U++, N(), (b = null), (Z.atual = null), (Z.carrega = 0), (Z.i = 0)) : Z.i > z && Z.i--,
              Ee());
          } else V(+W.dataset.i);
      }),
      (c('rdI').onchange = async () => {
        let ce = [...c('rdI').files];
        c('rdI').value = '';
        let W = -1,
          z = 0,
          ye = async (be, Fe, Ze) => {
            let We = { nome: be.replace(/\.[^.]+$/, '').trim() || 'M\xFAsica', type: Fe, dados: Ze },
              qe = await P(We);
            (Z.lista.push(qe == null ? { n: We.nome, b: We.dados } : { n: We.nome, id: qe }),
              qe == null && (z = 1),
              W < 0 && (W = Z.lista.length - 1));
          };
        for (let be of ce) {
          let Fe = await be.arrayBuffer(),
            Ze = null;
          try {
            (/\.(rar|zip)$/i.test(be.name) && i('Abrindo o arquivo\u2026', 4), (Ze = await abreCompactado(Fe)));
          } catch {
            i('N\xE3o consegui abrir esse arquivo compactado.', 6);
            continue;
          }
          if (!Ze) await ye(be.name, be.type, Fe);
          else if (!Ze.length) i('N\xE3o tem m\xFAsica dentro desse arquivo.', 6);
          else for (let We of Ze) await ye(We.nome, '', We.dados);
        }
        (W >= 0 && V(W), z && i('A m\xFAsica toca agora, mas o aparelho n\xE3o deixou guardar para depois.', 6));
      }));
  }
  let Ue = 0,
    He = 0;
  ($(), me(0));
  let Ve = 0,
    Ne = 0,
    Qe = 0,
    et = 0,
    ue = 0,
    te = null,
    Oe = null,
    Ye = new THREE.Vector3(),
    H = new THREE.Vector3(),
    B = new THREE.Quaternion();
  try {
    et = localStorage.getItem('mrlife-radio-carro') == '1' ? 1 : 0;
  } catch {}
  let xe = () => {
      try {
        localStorage.setItem('mrlife-radio-carro', et);
      } catch {}
    },
    Re = () => {
      let ie = k_A6.getContext('2d'),
        ce = 320,
        W = 60;
      if (((ie.fillStyle = '#04100c'), ie.fillRect(0, 0, ce, W), Ne)) {
        ((ie.fillStyle = '#0a2a20'),
          ie.fillRect(0, 0, ce, W),
          (ie.fillStyle = M ? '#6dffc0' : '#2f8f69'),
          (ie.font = '700 38px "Avenir Next",Arial'),
          (ie.textBaseline = 'middle'));
        let z = Z.carrega ? 'CARREGANDO' : Z.atual ? Z.atual.n.toUpperCase() : 'R\xC1DIO',
          ye = ie.measureText(z).width,
          be = ye > ce - 20 ? -((Z.rola * 70) % (ye + 60)) : 0;
        (ie.fillText(z, 10 + be, 32), be && ie.fillText(z, 10 + be + ye + 60, 32));
      }
      k_Zu.needsUpdate = !0;
    };
  Re();
  function ge() {
    Oe &&
      ((c('rcT').textContent = Z.carrega ? 'Carregando\u2026' : Ne && Z.atual ? Z.atual.n : 'Desligado'),
      (c('rcP').textContent = Ne && M ? 'Pausar' : 'Tocar'),
      (c('rcV').value = S));
  }
  function Pe(ie) {
    let ce = t.som();
    (ce && ce.iniciar(), Te(), (et = Ne = 1), (E = 0), xe(), ie != null || !b || !Z.atual ? V(ie ?? Math.max(0, Z.i)) : C(), Ee());
  }
  function _e() {
    if (te) return;
    let ie = innerHeight < 480 ? '126px' : '194px',
      ce =
        'position:fixed;z-index:4;right:calc(10px + env(safe-area-inset-right,0px));top:calc(' + ie + ' + env(safe-area-inset-top,0px));';
    ((te = document.createElement('button')),
      (te.id = 'rcb'),
      te.setAttribute('aria-label', 'R\xE1dio'),
      (te.innerHTML = '<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="12" rx="2"/><path d="M6 8 17 3"/><circle cx="8.500" cy="14" r="2.700"/><path d="M14.500 12h3.500M14.500 16h3.500"/></svg>'),
      (te.style.cssText =
        ce + 'display:none'),
      document.body.append(te),
      (Oe = document.createElement('div')),
      (Oe.id = 'rcp'),
      (Oe.style.cssText =
        ce +
        'z-index:6;width:min(280px,calc(100vw - 20px));padding:12px;border-radius:12px;background:#0f3438f7;color:#f4ead2;display:none;box-shadow:0 4px 16px #0008'),
      (Oe.innerHTML =
        '<b id="rcT" style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-bottom:8px"></b><div style="display:grid;grid-template-columns:48px 1fr 48px;gap:6px"><button id="rcA" aria-label="Anterior" style="padding:0">\u25C0</button><button id="rcP" class="p"></button><button id="rcN" aria-label="Pr\xF3xima" style="padding:0">\u25B6</button></div><input type="range" id="rcV" min="0" max="1" step=".02" aria-label="Volume do r\xE1dio" style="display:block;width:100%;height:44px;margin:4px 0;accent-color:#f5b91f;touch-action:pan-y"><button id="rcF" style="width:100%">Fechar</button>'),
      document.body.append(Oe),
      (te.onclick = () => {
        (a('encaixa'), (te.style.display = 'none'), (Oe.style.display = ''), Ne || Pe(), ge());
      }),
      (c('rcF').onclick = () => {
        ((Oe.style.display = 'none'), (te.style.display = ''));
      }),
      (c('rcP').onclick = () => {
        Ne && M ? (N(), (et = 0), xe(), Ee()) : Pe();
      }),
      (c('rcA').onclick = () => Pe((Z.i < 0 ? 0 : Z.i) - 1)),
      (c('rcN').onclick = () => Pe(Z.i + 1)),
      (c('rcV').oninput = () => {
        S = +c('rcV').value;
        try {
          localStorage.setItem('mrlife-radio', S);
        } catch {}
      }));
  }
  function D(ie, ce) {
    (ce.cam.updateMatrixWorld(),
      ce.cam.getWorldPosition(y),
      ce.cam.getWorldDirection(v),
      ce.car.getWorldQuaternion(B),
      ce.dentro ? H.set(0.62, -0.32, 0.36).applyQuaternion(B) : (ce.car.getWorldPosition(H), (H.y += 1.2), H.sub(y)));
    let W = H.length(),
      z = ce.dentro ? 0.62 : 0.42 / (1 + 0.1 * Math.max(0, W - 4));
    if (((T = { g: z, d: W, carro: 1, dentro: ce.dentro }), l && M)) {
      let ye = l.currentTime,
        be = (Ce, tt) => Ce.setTargetAtTime(tt, ye, 0.06);
      (be(m.gain, z * S * dk * 1.1),
        be(u.frequency, ce.dentro ? 15e3 : 1500),
        be(h.gain, (ce.dentro ? 0.025 : 0) * S),
        f.positionX ? (be(f.positionX, H.x), be(f.positionY, H.y), be(f.positionZ, H.z)) : f.setPosition(H.x, H.y, H.z));
      let Fe = l.listener,
        Ze = Math.hypot(v.x, v.z) || 1,
        We = v.x / Ze,
        qe = v.z / Ze;
      Fe.positionX
        ? (be(Fe.positionX, 0),
          be(Fe.positionY, 0),
          be(Fe.positionZ, 0),
          be(Fe.forwardX, We),
          be(Fe.forwardY, 0),
          be(Fe.forwardZ, qe),
          be(Fe.upX, 0),
          be(Fe.upY, 1),
          be(Fe.upZ, 0))
        : (Fe.setPosition(0, 0, 0), Fe.setOrientation(We, 0, qe, 0, 1, 0));
    }
    ((Z.rola += ie), (ue -= ie) < 0 && ((ue = 0.12), Re()));
  }
  function Se(ie, ce, W, z) {
    if (
      (z && !z.car && (z = null),
      z && !Ve
        ? ((Ve = 1), (Qe = M || E), _e(), (te.style.display = ''), et && Pe(), Re())
        : !z &&
          Ve &&
          ((Ve = 0),
          (te.style.display = Oe.style.display = 'none'),
          Ne && ((Ne = 0), Qe ? !M && b && C() : (N(), Z.carrega && (U++, (Z.carrega = 0), (Z.atual = null))))),
      Ne)
    ) {
      (M && R(), Z.yt && Te(), (X.visible = !1), D(ie, z));
      return;
    }
    let ye = /^(pista|circ|capa)$/.test(W);
    if ((ye ? M && !E && (N(), (E = 1)) : E && ((E = 0), C()), (M || E) && R(), Z.yt)) {
      let qe = /^(casa|lista)$/.test(W),
        Ce = qe ? '' : 'none';
      if (Y.style.display != Ce) {
        Y.style.display = Ce;
        try {
          k && (qe ? Z.ytV && k.playVideo() : ((Z.ytV = Z.ytOn), k.pauseVideo()));
        } catch {}
      }
    }
    if (ye) {
      X.visible = !1;
      return;
    }
    (ce.getWorldPosition(y), ce.getWorldDirection(v));
    let be = (T = volumePorDistancia(y.x, y.z)),
      Fe = Z.yt ? Z.ytOn : M;
    if (((X.visible = be.d < 22), l && M)) {
      let qe = l.currentTime,
        Ce = (Nt, rn) => Nt.setTargetAtTime(rn, qe, 0.09);
      (Ce(m.gain, be.g * S * dk * 1.1),
        Ce(u.frequency, be.lp),
        Ce(h.gain, (be.dentro ? 0.08 + 0.14 * k_qu(be.d / 10, 0, 1) : 0.1 * be.g) * S),
        f.positionX ? (Ce(f.positionX, be.x), Ce(f.positionY, k_br.y), Ce(f.positionZ, be.z)) : f.setPosition(be.x, k_br.y, be.z));
      let tt = l.listener,
        ft = Math.hypot(v.x, v.z) || 1,
        Rt = v.x / ft,
        St = v.z / ft;
      tt.positionX
        ? (Ce(tt.positionX, y.x),
          Ce(tt.positionY, y.y),
          Ce(tt.positionZ, y.z),
          Ce(tt.forwardX, Rt),
          Ce(tt.forwardY, 0),
          Ce(tt.forwardZ, St),
          Ce(tt.upX, 0),
          Ce(tt.upY, 1),
          Ce(tt.upZ, 0))
        : (tt.setPosition(y.x, y.y, y.z), tt.setOrientation(Rt, 0, St, 0, 1, 0));
    }
    if (Z.yt && k && k.setVolume) {
      let qe = Math.round(k_qu(be.g * S, 0, 1) * 100);
      if (Math.abs(qe - q) > 1) {
        q = qe;
        try {
          (k.setVolume(qe), qe < (k__E ? 13 : 2) ? k.mute() : k.unMute());
        } catch {}
      }
    }
    if (!X.visible) return;
    let Ze = 0,
      We = 0;
    if (M) {
      p.getByteFrequencyData(A);
      for (let qe = 1; qe < 6; qe++) Ze += A[qe] / 1275;
      for (let qe = 20; qe < 90; qe++) We += A[qe] / 17850;
    } else Fe && (Ze = We = 0.45 + 0.25 * Math.sin(Z.rola * 13));
    He += ((Fe ? Math.max(0, Ze - 0.35) * 1.5 : 0) - He) * Math.min(1, ie * 26);
    for (let qe of re) qe.position.z = 0.124 + He * 0.011;
    if (Fe) for (let qe of Ae) qe.rotation.z -= ie * 2.4;
    ((Z.rola += ie),
      (Ue -= ie) < 0 && ((Ue = 0.12), be.d < 9 && (me(Fe ? Math.round(k_qu((Ze * 0.75 + We * 0.7) * 13, 1, 12)) : 0), be.d < 6 && $())));
  }
  return {
    tela: pe,
    quadro: Se,
    poe: V,
    tocaYt: ze,
    pausa: N,
    abafa: k => (dk = k),
    E: Z,
    RG: X,
    caminho: volumePorDistancia,
    get noCarro() {
      return Ne;
    },
    get at() {
      return T;
    },
    get toca() {
      return !!M;
    },
    get ctx() {
      return l;
    },
  };
}
let FITAS = [
  ['Baile da oficina', 128, 0],
  ['Estrada de ch\xE3o', 104, 1],
  ['Noite no posto', 84, 2],
];
async function gravaFita(t) {
  let [, e, n] = FITAS[t],
    a = 44100,
    i = 60 / e,
    r = 16,
    o = r * 4 * i,
    s = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(2, (a * o) | 0, a),
    c = s.createGain();
  c.gain.value = 0.62;
  let l = s.createDynamicsCompressor();
  (c.connect(l), l.connect(s.destination));
  let d = _ => 440 * 2 ** ((_ - 69) / 12),
    u = s.createBuffer(1, a, a),
    f = u.getChannelData(0);
  for (let _ = 0; _ < a; _++) f[_] = Math.random() * 2 - 1;
  let m = (_, x, M, y, v = 'highpass', T = 0) => {
      if (_ >= o) return;
      let S = s.createBufferSource(),
        E = s.createBiquadFilter(),
        R = s.createGain(),
        j = s.createStereoPanner ? s.createStereoPanner() : s.createGain();
      (j.pan && (j.pan.value = T),
        (S.buffer = u),
        (E.type = v),
        (E.frequency.value = y),
        R.gain.setValueAtTime(M, _),
        R.gain.exponentialRampToValueAtTime(0.001, _ + x),
        S.connect(E),
        E.connect(R),
        R.connect(j),
        j.connect(c),
        S.start(_, (_ * 7.3) % 0.5, x + 0.02));
    },
    h = (_, x, M, y, v, T = 9e3, S = 0, E = 0.7) => {
      if (_ >= o) return;
      let R = s.createOscillator(),
        j = s.createBiquadFilter(),
        C = s.createGain(),
        N = s.createStereoPanner ? s.createStereoPanner() : s.createGain();
      (N.pan && (N.pan.value = S),
        (R.type = v),
        (R.frequency.value = d(x)),
        (j.type = 'lowpass'),
        (j.Q.value = E),
        j.frequency.setValueAtTime(T, _),
        j.frequency.exponentialRampToValueAtTime(Math.max(120, T * 0.25), _ + M),
        C.gain.setValueAtTime(1e-4, _),
        C.gain.linearRampToValueAtTime(y, _ + 0.006),
        C.gain.exponentialRampToValueAtTime(0.001, _ + M),
        R.connect(j),
        j.connect(C),
        C.connect(N),
        N.connect(c),
        R.start(_),
        R.stop(_ + M + 0.03));
    },
    p = (_, x = 0.95) => {
      if (_ >= o) return;
      let M = s.createOscillator(),
        y = s.createGain();
      (M.frequency.setValueAtTime(150, _),
        M.frequency.exponentialRampToValueAtTime(44, _ + 0.11),
        y.gain.setValueAtTime(x, _),
        y.gain.exponentialRampToValueAtTime(0.001, _ + 0.32),
        M.connect(y),
        y.connect(c),
        M.start(_),
        M.stop(_ + 0.35));
    },
    A = (_, x = 0.5) => {
      (m(_, 0.17, x, 1500, 'bandpass'), m(_, 0.12, x * 0.6, 3500), h(_, 50, 0.09, x * 0.5, 'triangle'));
    },
    g = [
      [
        [45, 60, 64, 69],
        [41, 60, 65, 69],
        [48, 60, 64, 67],
        [43, 59, 62, 67],
      ],
      [
        [43, 59, 62, 67],
        [48, 60, 64, 67],
        [50, 57, 62, 66],
        [43, 59, 62, 67],
      ],
      [
        [40, 59, 64, 67],
        [45, 60, 64, 69],
        [38, 57, 62, 65],
        [43, 59, 62, 65],
      ],
    ][n],
    b = [
      [76, 0, 74, 72, 0, 69, 72, 0, 74, 0, 72, 69, 0, 67, 69, 0],
      [67, 0, 71, 74, 0, 72, 71, 0, 69, 0, 71, 67, 0, 64, 62, 0],
      [71, 0, 0, 69, 67, 0, 64, 0, 0, 65, 0, 67, 69, 0, 0, 0],
    ][n];
  for (let _ = 0; _ < r; _++) {
    let x = _ * 4 * i,
      M = g[(_ >> (n == 1, 0)) % 4],
      y = _ >= 4;
    if (n == 0) {
      for (let v = 0; v < 4; v++) (p(x + v * i), m(x + (v + 0.5) * i, 0.09, 0.26, 8e3, 'highpass', 0.15), v % 2 && A(x + v * i, 0.42));
      for (let v = 0; v < 16; v++) m(x + (v * i) / 4, 0.03, 0.07, 9500, 'highpass', -0.2);
      for (let v = 0; v < 8; v++) (v % 2 || v == 6) && h(x + (v * i) / 2, M[0] - 12 + 12, 0.19, 0.42, 'sawtooth', 620, 0, 5);
      for (let v of [0.5, 1.25, 2.5, 3.25]) M.slice(1).forEach((T, S) => h(x + v * i, T, 0.16, 0.12, 'sawtooth', 3600, (S - 1) * 0.5));
      if (y)
        for (let v = 0; v < 8; v++) {
          let T = b[(_ % 2) * 8 + v];
          T && h(x + (v * i) / 2, T, 0.24, 0.17, 'square', 4200, 0.2);
        }
    }
    if (n == 1) {
      let v = T => (T * i) / 2 + (T % 2 ? i * 0.09 : 0);
      (p(x), p(x + 2 * i, 0.8), A(x + i, 0.34), A(x + 3 * i, 0.34));
      for (let T = 0; T < 8; T++)
        (m(x + v(T), 0.05, T % 2 ? 0.07 : 0.13, 7500, 'highpass', 0.2),
          M.slice(1).forEach((S, E) => T % 2 && h(x + v(T) + E * 0.012, S + 12, 0.22, 0.1, 'triangle', 5200, -0.35)),
          T % 2 == 0 && h(x + v(T), T % 4 ? M[0] + 7 - 12 : M[0] - 12 + 12, 0.34, 0.44, 'triangle', 900));
      if (y)
        for (let T = 0; T < 8; T++) {
          let S = b[(_ % 2) * 8 + T];
          S &&
            (h(x + v(T), S + 12, 0.36, 0.15, 'sawtooth', 2600, 0.3, 2), h(x + v(T) + 0.004, S + 12.07, 0.36, 0.06, 'sawtooth', 1900, 0.3));
        }
    }
    if (n == 2) {
      (p(x, 0.8), p(x + 2.5 * i, 0.6), A(x + 2 * i, 0.3));
      for (let v = 0; v < 8; v++) m(x + (v * i) / 2, 0.06, 0.07, 8500, 'highpass', 0.25);
      if (
        (h(x, M[0], 1.7 * i, 0.42, 'triangle', 700),
        h(x + 2.5 * i, M[0] + 7, 1.2 * i, 0.32, 'triangle', 700),
        M.slice(1).forEach((v, T) => {
          (h(x + T * 0.025, v, 3.6 * i, 0.1, 'sawtooth', 1300, (T - 1) * 0.6),
            h(x + i * (1 + T * 0.5), v + 12, 0.7, 0.08, 'sine', 4e3, -(T - 1) * 0.5));
        }),
        y)
      )
        for (let v = 0; v < 8; v++) {
          let T = b[(_ % 2) * 8 + v];
          T && h(x + (v * i) / 2, T + 5, 0.75, 0.15, 'triangle', 3e3, 0.15);
        }
    }
  }
  return s.startRendering
    ? new Promise((_, x) => {
        s.oncomplete = y => _(y.renderedBuffer);
        let M = s.startRendering();
        M && M.then && M.then(_, x);
      })
    : null;
}
let k_Fc = [-1500, 120];

export { k_Zu, criaRadio, k_Fc };

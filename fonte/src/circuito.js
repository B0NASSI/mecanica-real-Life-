import { prende, semToque, CAMBIO, LIQ, gira, rotulo } from './pista.js';
import { criaTrem } from './trem.js';
import { DIANT, GIRO } from './dados.js';

const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
const PI = Math.PI;
const R = Math.random;
const TX = t => (t ? `${(t / 60) | 0}:${(t % 60).toFixed(1).padStart(4, '0').replace('.', ',')}` : '\u2013');
const $ = i => document.getElementById(i);
const PT = [
  [0, 0],
  [95, 0],
  [190, -2],
  [262, -18],
  [292, -66],
  [270, -112],
  [214, -122],
  [176, -98],
  [132, -92],
  [104, -124],
  [108, -176],
  [76, -214],
  [18, -214],
  [-14, -182],
  [-22, -136],
  [-58, -112],
  [-112, -124],
  [-160, -104],
  [-168, -52],
  [-132, -12],
  [-70, 0],
];
function criaCircuito({ THREE: THREE, amb: amb, tex: tex }) {
  let cena = new THREE.Scene(),
    cam = new THREE.PerspectiveCamera(60, 1, 0.1, 700),
    V3 = THREE.Vector3;
  ((cena.environment = amb),
    (cena.environmentIntensity = 0.75),
    (cena.background = new THREE.Color('#a9cbd6')),
    (cena.fog = new THREE.Fog('#a9cbd6', 140, 520)));
  let sol = new THREE.DirectionalLight('#fff0d0', 2.6);
  ((sol.castShadow = !0), sol.shadow.mapSize.set(1024, 1024));
  {
    let s = sol.shadow.camera;
    ((s.left = s.bottom = -5), (s.right = s.top = 5));
  }
  ((sol.shadow.bias = -8e-4), cena.add(sol, sol.target, new THREE.HemisphereLight('#cfe6ee', '#6b6a3c', 0.7)));
  let cv = new THREE.CatmullRomCurve3(
      PT.map(p => new V3(p[0], 0, p[1])),
      !0,
      'centripetal',
    ),
    N = 700,
    P = cv.getSpacedPoints(N).slice(0, N),
    LT = cv.getLength(),
    ds = LT / N,
    LG = 10,
    tg = P.map((p, i) =>
      P[(i + 1) % N]
        .clone()
        .sub(P[(i - 1 + N) % N])
        .normalize(),
    ),
    nr = tg.map(t2 => new V3(-t2.z, 0, t2.x)),
    kp = tg.map((t2, i) => {
      let a = tg[(i - 3 + N) % N],
        b = tg[(i + 3) % N];
      return (a.x * b.z - a.z * b.x) / (6 * ds);
    });
  function fita(a, b, y, mat, uv = 12, so) {
    let p = [],
      u = [],
      ix2 = [],
      n = 0;
    for (let i = 0; i <= N; i++) {
      let j = i % N,
        q2 = P[j],
        m2 = nr[j];
      for (let d of [a, b]) p.push(q2.x + m2.x * d, y, q2.z + m2.z * d);
      (u.push(0, (i * ds) / uv, 1, (i * ds) / uv), i < N && (!so || so(j)) && ix2.push(n, n + 1, n + 2, n + 1, n + 3, n + 2), (n += 2));
    }
    let g = new THREE.BufferGeometry();
    if (
      (g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)),
      g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)),
      g.setIndex(ix2),
      g.computeVertexNormals(),
      g.attributes.normal.getY(0) < 0)
    ) {
      for (let i = 0; i < ix2.length; i += 3) {
        let t2 = ix2[i];
        ((ix2[i] = ix2[i + 1]), (ix2[i + 1] = t2));
      }
      (g.setIndex(ix2), g.computeVertexNormals());
    }
    let m = new THREE.Mesh(g, mat);
    return ((m.receiveShadow = !0), (m.frustumCulled = !1), cena.add(m), m);
  }
  let at = tex(256, 512, (x, w, h) => {
    ((x.fillStyle = '#4a4b4b'), x.fillRect(0, 0, w, h));
    for (let i = 0; i < 6e3; i++)
      ((x.fillStyle = `rgba(${R() < 0.5 ? '20,20,20' : '150,150,145'},${R() * 0.15})`), x.fillRect(R() * w, R() * h, 2, 2));
    let g = x.createLinearGradient(0, 0, w, 0);
    (g.addColorStop(0.25, '#0000'),
      g.addColorStop(0.5, '#00000038'),
      g.addColorStop(0.75, '#0000'),
      (x.fillStyle = g),
      x.fillRect(0, 0, w, h),
      (x.fillStyle = '#ece7d8'),
      x.fillRect(5, 0, 5, h),
      x.fillRect(w - 10, 0, 5, h));
  });
  at.wrapS = at.wrapT = THREE.RepeatWrapping;
  let gt = tex(256, 256, (x, w, h) => {
    ((x.fillStyle = '#76873f'), x.fillRect(0, 0, w, h));
    for (let i = 0; i < 5e3; i++)
      ((x.fillStyle = `rgba(${R() < 0.5 ? '50,66,24' : '160,168,92'},${R() * 0.3})`), x.fillRect(R() * w, R() * h, 2, 3));
  });
  ((gt.wrapS = gt.wrapT = THREE.RepeatWrapping), gt.repeat.set(90, 90));
  let gr = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), new THREE.MeshStandardMaterial({ map: gt, roughness: 1 }));
  ((gr.rotation.x = -PI / 2),
    gr.position.set(60, -0.05, -100),
    (gr.receiveShadow = !0),
    cena.add(gr),
    fita(-LG / 2, LG / 2, 0, new THREE.MeshStandardMaterial({ map: at, roughness: 0.95 })));
  let zt = tex(64, 64, (x, w, h) => {
    ((x.fillStyle = '#e9e4d6'), x.fillRect(0, 0, w, h), (x.fillStyle = '#c22f1c'), x.fillRect(0, 0, w, h / 2));
  });
  zt.wrapS = zt.wrapT = THREE.RepeatWrapping;
  let zm = new THREE.MeshStandardMaterial({ map: zt, roughness: 0.8 }),
    cur = i => {
      let m = 0;
      for (let k = -8; k <= 8; k++) m = Math.max(m, Math.abs(kp[(i + k + N) % N]));
      return m > 0.011;
    };
  for (let s of [-1, 1]) fita(s < 0 ? -LG / 2 - 0.95 : LG / 2 - 0.05, s < 0 ? -LG / 2 + 0.05 : LG / 2 + 0.95, 0.012, zm, 2.4, cur);
  {
    let O = new THREE.Object3D(),
      n = 230,
      copa = new THREE.InstancedMesh(
        new THREE.IcosahedronGeometry(1.9, 1),
        new THREE.MeshStandardMaterial({ color: '#4c6b32', roughness: 1, flatShading: !0 }),
        n,
      ),
      tr2 = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.13, 0.22, 3, 6), new THREE.MeshStandardMaterial({ color: '#6b4c33' }), n),
      i = 0;
    for (; i < n;) {
      let x = -250 + R() * 640,
        z = 80 - R() * 400;
      if (P.some((p, k) => k % 6 == 0 && Math.hypot(p.x - x, p.z - z) < 17)) continue;
      let s = 0.8 + R() * 1.5;
      (O.position.set(x, 1.5 * s, z),
        O.scale.setScalar(s),
        O.updateMatrix(),
        tr2.setMatrixAt(i, O.matrix),
        (O.position.y = 3.9 * s),
        O.updateMatrix(),
        copa.setMatrixAt(i++, O.matrix));
    }
    cena.add(copa, tr2);
    let l = [];
    for (let j = 0; j < N; j += 3) Math.abs(kp[j]) > 0.017 && l.push(j);
    let pn = new THREE.InstancedMesh(
        new THREE.CylinderGeometry(0.36, 0.36, 0.8, 12),
        new THREE.MeshStandardMaterial({ color: '#1a1b1c', roughness: 0.95 }),
        l.length * 2,
      ),
      bm = new THREE.InstancedMesh(
        new THREE.CylinderGeometry(0.37, 0.37, 0.2, 12),
        new THREE.MeshStandardMaterial({ color: '#e9e4d6', roughness: 0.8 }),
        l.length,
      );
    (O.scale.setScalar(1),
      l.forEach((j, k) => {
        let d = -Math.sign(kp[j]) * (LG / 2 + 6.5);
        for (let a = 0; a < 2; a++) {
          let q2 = P[(j + a) % N],
            m = nr[(j + a) % N];
          (O.position.set(q2.x + m.x * d, 0.4, q2.z + m.z * d),
            O.updateMatrix(),
            pn.setMatrixAt(k * 2 + a, O.matrix),
            a || ((O.position.y = 0.6), O.updateMatrix(), bm.setMatrixAt(k, O.matrix)));
        }
      }),
      cena.add(pn, bm));
    let F = new THREE.Group(),
      mp2 = new THREE.MeshStandardMaterial({ color: '#23606a', roughness: 0.6 });
    for (let s of [-1, 1]) {
      let c = new THREE.Mesh(new THREE.BoxGeometry(0.3, 5.4, 0.3), mp2);
      (c.position.set(0, 2.7, s * (LG / 2 + 1.3)), F.add(c));
    }
    let fx = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.1, LG + 2.9), [
      new THREE.MeshBasicMaterial({
        map: tex(1024, 90, (x, w, h) => {
          ((x.fillStyle = '#c23a1e'),
            x.fillRect(0, 0, w, h),
            (x.fillStyle = '#fff'),
            (x.font = '800 58px Arial'),
            (x.textAlign = 'center'),
            x.fillText('AUT\xD3DROMO MEC\xC2NICA REAL', w / 2, 65));
        }),
      }),
      new THREE.MeshBasicMaterial({
        map: tex(1024, 90, (x, w, h) => {
          ((x.fillStyle = '#c23a1e'),
            x.fillRect(0, 0, w, h),
            (x.fillStyle = '#fff'),
            (x.font = '800 58px Arial'),
            (x.textAlign = 'center'),
            x.fillText('LARGADA E CHEGADA', w / 2, 65));
        }),
      }),
      mp2,
      mp2,
      mp2,
      mp2,
    ]);
    ((fx.position.y = 5), F.add(fx), F.position.copy(P[14]), cena.add(F));
    let fc = new THREE.Mesh(
      new THREE.PlaneGeometry(1.2, LG - 0.6),
      new THREE.MeshStandardMaterial({
        map: tex(64, 512, (x, w, h) => {
          for (let a = 0; a < 4; a++)
            for (let b = 0; b < 32; b++) ((x.fillStyle = (a + b) % 2 ? '#eee' : '#1a1a1a'), x.fillRect(a * 16, b * 16, 16, 16));
        }),
      }),
    );
    ((fc.rotation.x = -PI / 2), fc.position.set(P[14].x, 0.012, P[14].z), cena.add(fc));
    for (let j = 0; j < N; j++) {
      if (!(Math.abs(kp[j]) > 0.02 && Math.abs(kp[(j - 1 + N) % N]) <= 0.02)) continue;
      let s = -Math.sign(kp[j]);
      for (let m of [50, 100]) {
        let i2 = (j - Math.round(m / ds) + N) % N;
        if (Math.abs(kp[i2]) > 0.012) continue;
        let b = new THREE.Mesh(
          new THREE.PlaneGeometry(1.3, 0.8),
          new THREE.MeshBasicMaterial({
            map: tex(128, 80, (x, w, h) => {
              ((x.fillStyle = '#f3efe2'),
                x.fillRect(0, 0, w, h),
                (x.fillStyle = '#1b2420'),
                (x.font = '800 58px Arial'),
                (x.textAlign = 'center'),
                x.fillText(m, w / 2, 61));
            }),
            side: 2,
          }),
        );
        (b.position.copy(P[i2]).addScaledVector(nr[i2], s * (LG / 2 + 2.2)),
          (b.position.y = 1.1),
          (b.rotation.y = Math.atan2(-tg[i2].x, -tg[i2].z)),
          cena.add(b));
      }
    }
  }
  let q = null,
    X = 0,
    Z = 0,
    psi = 0,
    v = 0,
    beta = 0,
    yr = 0,
    st = 0,
    sA = 0,
    sE = 0,
    ped = 0,
    fre = 0,
    embA = 0,
    embP = 0,
    emT = 0,
    ix = 0,
    ac = 0,
    t = 0,
    vt = 0,
    ult = 0,
    volta = 0,
    fora = 0,
    kmA = 0,
    freA = 0,
    foi = 0,
    pt = 0,
    avM = 0,
    rpmR = 0,
    cy = 0,
    px,
    pc,
    mp = null,
    tr = null,
    av = {},
    bmp = 0,
    lat = 0,
    semP = 0,
    T0 = 0,
    aj = 0,
    am = 0,
    tM = 0,
    sH = 0,
    fH = 0,
    pH = 1,
    aS = 1,
    trava = (e, on) =>
      prende(
        e,
        () => on(1),
        () => on(0),
      );
  function botoes() {
    let p = q.pd;
    ((p.className = 'ci' + (am ? ' sm' : '')),
      (p.innerHTML = `<div id="cv1">${tr.auto ? '' : '<button id="q5"><i></i><span>Embreagem</span></button>'}<div id="vo"><b></b><span>\u25C0 Arraste \u25B6</span></div></div><div id="cv2">${am ? '' : '<button id="q4"><b>\u25BC</b></button><button id="q2"><b>\u25B2</b></button>'}<button id="q1">Freio</button><button id="q3" class="p">Acelerar</button></div>`));
    let x0 = 0,
      re = 62;
    if (
      (prende(
        $('vo'),
        a => {
          ((x0 = a.clientX), (re = cl(x0 - 8, 30, 62)), (sA = 0));
        },
        () => {
          sA = 0;
        },
        a => {
          let d = a.clientX - x0;
          d > 62 ? ((x0 += d - 62), (d = 62)) : d < -re && ((x0 += d + re), (d = -re));
          let u = d / (d < 0 ? re : 62);
          sA = Math.sign(u) * Math.pow(cl((Math.abs(u) - 0.06) / 0.94, 0, 1), 1.3);
        },
      ),
      trava($('q1'), o => (fre = o)),
      trava($('q3'), o => (ped = o)),
      !am)
    )
      for (let [i, d] of [
        ['q2', 1],
        ['q4', -1],
      ]) {
        let b = $(i);
        (semToque(b),
          (b.onpointerdown = a => {
            (a.preventDefault(),
              !tr.mar && d > 0 && v < 1 && tr.sai > 1
                ? ((tr.mar = tr.sai - 1), tr.marcha(d, v), tr.mar == tr.sai - 1 && (tr.mar = 0))
                : tr.marcha(d, v));
          }));
      }
    let c = $('q5');
    if (c) {
      let y0 = 0;
      prende(
        c,
        a => {
          ((y0 = a.clientY), (emT = 1), (embA = 1));
        },
        () => {
          ((emT = 0), (embA = 0));
        },
        a => {
          embA = cl(1 - (y0 - a.clientY) / 80, 0, 1);
        },
      );
    }
  }
  function vista() {
    let w = innerWidth,
      h = innerHeight;
    cam.setViewOffset(w, h, 0, w < h ? q.pd.offsetHeight * 0.18 : h * 0.1, w, h);
  }
  function larga() {
    ((X = P[6].x),
      (Z = P[6].z + 1.6),
      (psi = Math.atan2(-tg[6].z, tg[6].x)),
      (cy = psi),
      (v = beta = yr = 0),
      (ix = 6),
      (ac = 0),
      (vt = 0),
      (volta = 0),
      (fora = 0));
  }
  function repoe() {
    ((X = P[ix].x),
      (Z = P[ix].z),
      (psi = Math.atan2(-tg[ix].z, tg[ix].x)),
      (v = 0),
      (beta = yr = 0),
      (fora = 0),
      (tr.mar = 0),
      q.diz('O guincho p\xF4s voc\xEA de volta na pista.', 3));
  }
  function ajuda(dt, e, lim) {
    if (((sH = fH = 0), (pH = 1), !aj)) return;
    let w = aj == 2 ? 1 : 0.55,
      A = tr.mu * 9.81,
      Ld = 7 + v * 0.5,
      i = (ix + Math.round(Ld / ds)) % N,
      o = cl(lat, -2.6, 2.6),
      dx = P[i].x + nr[i].x * o - X,
      dz = P[i].z + nr[i].z * o - Z,
      c = Math.cos(psi),
      s = -Math.sin(psi),
      er = Math.atan2(-dx * s + dz * c, dx * c + dz * s);
    sH =
      cl(Math.atan((2 * 2.45 * Math.sin(er)) / Ld) / Math.min(0.56, Math.atan((2.45 * 1.28 * A) / Math.max(v * v, 1))), -1, 1) *
      w *
      (1 - 0.35 * Math.abs(sA));
    let vv = 99;
    for (let d = 0; d < 80; d += 4) {
      let j = (ix + Math.round(d / ds)) % N,
        k = Math.max(Math.abs(kp[j]), 1e-4);
      vv = Math.min(vv, Math.sqrt(((aj == 2 ? 0.62 : 0.8) * A) / k + 2 * (aj == 2 ? 4 : 5) * q.mc.fre * Math.max(0, d - 3)));
    }
    if (
      (v > vv && ((pH = 0), (fH = cl((v - vv) * (aj == 2 ? 0.5 : 0.3), 0, aj == 2 ? 1 : 0.6))),
      am && ((tM -= dt), tM < 0 && e.ligado && pt <= 0))
    ) {
      let r = e.rpm,
        g = q.k.g,
        m = tr.mar,
        L = lim < 3200;
      m
        ? r > lim * 0.9 && ped && m < g.length && v > (L ? 0.4 : 3)
          ? (tr.marcha(1, v), (tM = 0.7))
          : m > tr.sai && r < lim * 0.48 && (r * g[m - 2]) / g[m - 1] < lim * 0.82 && (tr.marcha(-1, v), (tM = 0.6))
        : ped && ((tr.mar = tr.sai - 1), tr.marcha(1, v), (tM = 0.7));
    }
  }
  let usoF = () => {
    (q && q.uso && (q.uso(kmA / 1e3, freA, tr.gastoE, tr.derr || 0), (tr.gastoE = 0), (tr.derr = 0)), (kmA = freA = 0));
  };
  return {
    cena: cena,
    cam: cam,
    LT: LT,
    get v() {
      return v * 3.6;
    },
    get pos() {
      return { X: X, Z: Z, psi: psi, ix: ix, fora: fora, beta: beta, volta: volta, ult: ult, vt: vt };
    },
    get tr() {
      return tr;
    },
    get st() {
      return st;
    },
    P: P,
    tg: tg,
    N: N,
    comando(o) {
      ('s' in o && (sA = o.s), 'a' in o && (ped = o.a), 'f' in o && (fre = o.f), 'e' in o && ((embA = o.e), (emT = 1)));
    },
    tela(a) {
      ((cam.aspect = a), (cam.fov = a < 1 ? 66 : 46), cam.updateProjectionMatrix(), q && vista());
    },
    entra(o) {
      ((q = o),
        (q.k = o.k || CAMBIO[o.c.mod]),
        (q.liq = LIQ[o.c.mod]),
        (q.morreu = () => {
          foi = 1;
        }),
        (tr = criaTrem(q)),
        (tr.auto = o.auto ? 1 : 0),
        (aj = o.ajuda || 0),
        (am = aj == 2 && tr.auto ? 1 : 0),
        (tM = 0),
        (av = {}),
        (ped = fre = sA = sE = st = embA = embP = emT = 0),
        (t = ult = 0),
        (foi = 0),
        (avM = 0),
        larga(),
        cena.add(o.car));
      for (let w2 of o.car.userData.wheels) w2.rotation.order = 'YXZ';
      let w = innerHeight < 480 ? 350 : Math.min(innerWidth - 20, 430),
        h = 104;
      ((q.pn.innerHTML = ''),
        (pc = document.createElement('canvas')),
        (pc.width = w * 2),
        (pc.height = h * 2),
        (pc.style.cssText = `width:${w}px;height:${h}px;pointer-events:none`),
        q.pn.append(pc),
        (px = pc.getContext('2d')),
        px.scale(2, 2),
        (pc._w = w));
      {
        let xs = P.map(p => p.x),
          zs = P.map(p => p.z),
          a = Math.min(...xs),
          b = Math.max(...xs),
          c = Math.min(...zs),
          d = Math.max(...zs),
          s = Math.min(96 / (b - a), 84 / (d - c));
        mp = p => [(p.x - a) * s, (p.z - c) * s];
      }
      (botoes(),
        vista(),
        q.eng.partida(!0),
        (pt = 2.6),
        q.diz(
          am
            ? 'Segure Acelerar e arraste o dedo no volante. O carro troca as marchas.'
            : tr.auto
              ? 'Toque em \u25B2 1\xAA, acelere e arraste o dedo no volante.'
              : 'Segure a embreagem, toque em \u25B2 1\xAA, acelere e solte devagar. Arraste o dedo no volante.',
          5,
        ));
    },
    sai() {
      (usoF(), (q.eng.rpmImposta = null), (q.eng.vento = 0));
      for (let w of q.car.userData.wheels) ((w.rotation.y = 0), (w.rotation.x = 0));
      (q.car.rotation.set(0, 0, 0),
        cena.remove(q.car),
        (q.pn.innerHTML = ''),
        (q.pd.className = 'hide'),
        (q.pd.innerHTML = ''),
        (q = null));
    },
    passo(dt) {
      let e = q.eng,
        k = q.k,
        L = e.leitura(),
        rx = q.rx,
        LE = 2.45,
        dia = DIANT(q.c.t);
      (pt > 0 &&
        (pt -= dt) <= 0 &&
        (e.partida(!1), (!e.ligado || e.rpm < 330) && q.diz('O motor n\xE3o pega. Volte e veja o que falta.', 5)),
        e.quebrou ||
          (e.ligado
            ? (foi = 1)
            : foi &&
              pt <= 0 &&
              (tr.mar && !tr.auto && embP < 0.6
                ? avM || ((avM = 1), q.diz('O motor morreu. Pise na embreagem para dar a partida.', 4))
                : ((foi = 0), (avM = 0), tr.auto && (tr.mar = 0), (pt = 1.5), (e.afog = 0), e.partida(!0)))),
        q.dano && q.dano(L.pino, dt) == 2 && ((e.est.bomba = 0), (ped = 0)),
        ajuda(dt, e, q.dados.rpmMax));
      let pU = ped * pH,
        fU = Math.max(fre, fH),
        bs = aj == 2 ? 0 : aj ? 0.5 : 1,
        n = Math.max(1, Math.ceil(dt / 0.0045)),
        h = dt / n,
        g = 9.81,
        rat = 0;
      for (let i = 0; i < n; i++) {
        embP += cl(embA - embP, -h * (emT ? 9 : 2.3), h * 14);
        {
          let al2 = cl(sA * (aj == 2 ? 0.6 : aj ? 0.8 : 1) + sH, -1, 1);
          st += cl(al2 - st, -h * 5.2, h * 5.2);
        }
        let fg = rx.jogo * 0.26;
        st - sE > fg ? (sE = st - fg) : sE - st > fg && (sE = st + fg);
        let off = Math.abs(lat) > LG / 2 + 1,
          mu = tr.mu * (off ? [0.52, 0.68, 0.8][aj] : 1) * (1 - 0.12 * q.mc.quica),
          A = mu * g;
        tr.lat = cl(Math.abs(yr * v) / A, 0, 0.98);
        let F = tr.passo(h, v, pU, fU, embP),
          fm = k.m * 7.2 * q.mc.fre,
          fr = fU * Math.min(fm, k.m * A * 0.97),
          dg = 0.6 * k.cx * k.A * v * v + (v > 0.05 ? k.m * g * (off ? 0.09 : 0.014) : 0),
          F2 = F;
        off && F > k.m * g * 0.26 && ((F2 = k.m * g * 0.26), (tr.pat = 1));
        let dmax = Math.min(0.56, Math.atan((LE * 1.28 * A) / Math.max(v * v, 1))),
          de =
            sE * dmax + q.mc.puxa * 0.0022 * Math.min(1, v / 12) + rx.solta * 0.006 * Math.sin(T0 * 3.1 + X * 0.05) * Math.min(1, v / 15),
          al = cl(Math.max((Math.abs(F2) / (k.m * A)) * (dia ? 1.5 : 1.15), fr / (k.m * A)), 0, 0.94),
          AL = A * Math.sqrt(1 - al * al * (dia ? 0.8 : 0.55)),
          yT = (v / LE) * Math.tan(de);
        ((rat = Math.abs(yT * v) / AL), rat > 1 && (yT *= 1 / rat));
        let bT = 0;
        (bs &&
          !dia &&
          ped > 0.5 &&
          tr.mar &&
          tr.mar < 4 &&
          rat > 0.72 &&
          v > 5 &&
          (bT = Math.sign(de) * cl((F2 / (k.m * A) - 0.16) * 1.5, 0, 0.55) * bs * (sE * de > 0 ? 1 : 0.2)),
          (beta += (bT - beta) * h * (Math.abs(bT) > Math.abs(beta) ? 1.7 : 3.2)),
          (yT += (bT - beta) * 0.5),
          (yr += (yT - yr) * Math.min(1, h * (8 - 3 * rx.solta))),
          (psi -= yr * h));
        const pe = Math.max(0, rat - 1);
        v = Math.max(
          0,
          v +
            ((F2 - dg - fr) / (k.m * 1.05 + (tr.mar && tr.preso ? gira(q, k.g[tr.mar - 1]) : 0))) * h -
            (pe * 0.9 + Math.abs(beta) * 3.2) * Math.min(v, 8) * 0.22 * h,
        );
        const th = psi + beta * 0.9;
        ((X += Math.cos(th) * v * h),
          (Z -= Math.sin(th) * v * h),
          (kmA += v * h),
          (freA += fU * v * h),
          (tr.derr = (tr.derr || 0) + (pe + Math.abs(beta)) * v * h),
          (pe > 0.02 || Math.abs(beta) > 0.12) && (tr.pat = 1),
          (T0 += h),
          volta && (vt += h),
          e.passo(h));
      }
      kmA > 200 && usoF();
      {
        let b2 = 1e9,
          bi = ix;
        for (let j = -14; j <= 26; j++) {
          let i = (ix + j + N) % N,
            p = P[i],
            d = (p.x - X) ** 2 + (p.z - Z) ** 2;
          d < b2 && ((b2 = d), (bi = i));
        }
        let pa = ix,
          dl = bi - pa;
        if (
          (dl > N / 2 && (dl -= N),
          dl < -N / 2 && (dl += N),
          (ac += dl),
          (ix = bi),
          (lat = (X - P[bi].x) * nr[bi].x + (Z - P[bi].z) * nr[bi].z),
          pa < 14 && bi >= 14 && dl > 0)
        )
          if (volta && ac > N * 0.85) {
            ult = vt;
            let r = q.fim({ volta: vt });
            (q.ef(r ? 'vitoria' : 'torque'), q.diz(`Volta em ${TX(vt)}.${r ? ' Recorde!' : ''}`, 5), (vt = 0), (ac = 0));
          } else (!volta || ac <= 0 || ac > N * 0.85) && ((volta = 1), (vt = 0), (ac = 0));
        let o = Math.abs(lat) > LG / 2 + 1.2;
        (o ? ((fora += dt), av.g || ((av.g = 1), q.diz('Na grama o pneu n\xE3o segura. Alivie e volte.', 3))) : (fora = 0),
          (Math.abs(lat) > 32 || (fora > 14 && v < 1.5)) && repoe(),
          ((Math.abs(lat) > LG / 2 - 0.3 && !o && cur(ix)) || o) &&
            v > 3 &&
            ((bmp -= dt * v),
            bmp < 0 &&
              ((bmp = o ? 3 + R() * 5 : 1.1), q.ef('pancada', { g: (0.12 + 0.7 * Math.max(rx.solta, q.mc.quica)) * (o ? 1 : 0.8) }))));
      }
      if (Math.abs(lat) > LG / 2 + 5.6 && Math.abs(kp[ix]) > 0.017 && lat * kp[ix] < 0 && v > 1.5) {
        ((v *= 0.25), (beta = 0));
        let s = Math.sign(lat);
        ((X -= nr[ix].x * s * 0.7),
          (Z -= nr[ix].z * s * 0.7),
          q.ef('pancada', { g: 1 }),
          av.b || ((av.b = 1), q.diz('Bateu na barreira de pneus.', 2)));
      }
      tr.sons(dt, v, pU, sE);
      {
        let b2 = $('q5');
        b2 && (b2.firstChild.style.height = embP * 100 + '%');
        let vb = $('vo');
        vb && (vb.firstChild.style.transform = `rotate(${st * 100}deg)`);
      }
      ((e.vento = cl(v / 55, 0, 1)), (rpmR += (e.rpm - rpmR) * Math.min(1, dt * 15)));
      let c = q.car,
        U = c.userData,
        xf = Math.max(...U.wheels.map(w2 => w2.position.x));
      for (let w2 of U.wheels)
        ((w2.rotation.z -= (v / (w2.userData.R || U.wheelR)) * dt),
          w2.position.x > xf - 0.3 && (w2.rotation.y = -(sE * Math.min(0.5, 0.12 + 3 / Math.max(v, 4)))));
      c.position.set(X, (R() - 0.5) * L.tremor * 0.006 + (fora ? (R() - 0.5) * 0.02 * cl(v / 8, 0, 1) : 0), Z);
      let aL = cl((yr * v) / 9.8, -1, 1);
      ((c.rotation.order = 'YXZ'),
        (c.rotation.y = psi),
        (c.rotation.x += (-aL * (0.035 + 0.03 * q.mc.quica) - c.rotation.x) * Math.min(1, dt * 6)),
        (c.rotation.z += ((ped && tr.mar && v < 30 ? 0.012 : 0) - fre * 0.014 * (v > 1) - c.rotation.z) * Math.min(1, dt * 5)));
      {
        let d = psi + beta * 0.5 - cy;
        for (; d > PI;) d -= 2 * PI;
        for (; d < -PI;) d += 2 * PI;
        cy += d * Math.min(1, dt * 5);
      }
      let pt1 = cam.aspect < 1,
        D = U.length * (pt1 ? 1.8 : 1.65) + v * 0.025,
        cx = Math.cos(cy),
        sx = -Math.sin(cy);
      (cam.position.set(X - cx * D, (pt1 ? 3 : 2.2) + U.height * 0.2, Z - sx * D),
        cam.lookAt(X + cx * 11, pt1 ? -0.8 : 0.2, Z + sx * 11),
        sol.position.set(X - 6, 9, Z + 5),
        sol.target.position.set(X, 0, Z));
      let x = px,
        w = pc._w,
        lm = q.dados.rpmMax;
      (x.clearRect(0, 0, w, 104),
        ((cx2, cy2, r, val, mx, n2, u, red) => {
          ((x.fillStyle = '#0f1b1ee0'),
            x.beginPath(),
            x.arc(cx2, cy2, r, 0, 7),
            x.fill(),
            (x.lineWidth = 2.5),
            (x.strokeStyle = '#b9c0bb'),
            x.stroke());
          for (let i = 0; i <= 10; i++) {
            let a3 = PI * 0.75 + (i / 10) * PI * 1.5;
            ((x.strokeStyle = red && i / 10 >= red / mx ? '#ff5136' : '#efe6d0'),
              (x.lineWidth = 2),
              x.beginPath(),
              x.moveTo(cx2 + Math.cos(a3) * r * 0.9, cy2 + Math.sin(a3) * r * 0.9),
              x.lineTo(cx2 + Math.cos(a3) * r * 0.76, cy2 + Math.sin(a3) * r * 0.76),
              x.stroke());
          }
          let a2 = PI * 0.75 + cl(val / mx, 0, 1.03) * PI * 1.5;
          ((x.strokeStyle = '#ff5a35'),
            (x.lineWidth = 3),
            x.beginPath(),
            x.moveTo(cx2, cy2),
            x.lineTo(cx2 + Math.cos(a2) * r * 0.8, cy2 + Math.sin(a2) * r * 0.8),
            x.stroke(),
            (x.fillStyle = '#efe6d0'),
            (x.textAlign = 'center'),
            (x.font = `800 ${r * 0.36}px "Barlow Condensed","Avenir Next",sans-serif`),
            x.fillText(n2, cx2, cy2 + r * 0.55),
            (x.font = `600 ${Math.max(10, r * 0.2)}px "Barlow Condensed","Avenir Next",sans-serif`),
            x.fillText(u, cx2, cy2 + r * 0.8));
        })(50, 53, 47, rpmR, lm < 3200 ? GIRO[q.c.t][0] : lm > 5600 ? 8e3 : 6e3, Math.round(rpmR / 50) * 50, 'rpm', lm - 300),
        (x.fillStyle = '#0f1b1ee0'),
        x.beginPath(),
        x.roundRect(104, 6, w - 104 - 112, 94, 10),
        x.fill());
      let m = 104 + (w - 216) / 2;
      ((x.fillStyle = '#efe6d0'),
        (x.textAlign = 'center'),
        (x.font = '800 34px "Barlow Condensed","Avenir Next",sans-serif'),
        x.fillText(tr.mar || 'N', m - (w - 216) * 0.27, 42),
        x.fillText(Math.round(v * 3.6), m + (w - 216) * 0.17, 42),
        (x.font = '600 11px "Barlow Condensed","Avenir Next",sans-serif'),
        x.fillText('km/h', m + (w - 216) * 0.17, 55),
        (x.font = '700 15px "Barlow Condensed","Avenir Next",sans-serif'),
        x.fillText(volta ? TX(vt + 0.001) : 'Cruze a linha', m, 74),
        (x.font = '600 11px "Barlow Condensed","Avenir Next",sans-serif'),
        (x.fillStyle = tr.Tp < 60 ? '#8fc4d8' : tr.Tp < 108 ? '#7be08f' : '#ff6a4a'),
        x.fillText(`pneu ${Math.round(tr.Tp)} \xB0C`, m, 90),
        (x.fillStyle = '#0f1b1ee0'),
        x.beginPath(),
        x.roundRect(w - 106, 6, 106, 94, 10),
        x.fill(),
        x.save(),
        x.translate(w - 101, 11),
        (x.strokeStyle = '#cfd6d3'),
        (x.lineWidth = 3),
        x.beginPath());
      for (let i = 0; i < N; i += 6) {
        let [a2, b2] = mp(P[i]);
        i ? x.lineTo(a2, b2) : x.moveTo(a2, b2);
      }
      (x.closePath(), x.stroke());
      let [a, b] = mp({ x: X, z: Z });
      ((x.fillStyle = '#ff5a35'),
        x.beginPath(),
        x.arc(a, b, 5, 0, 7),
        x.fill(),
        x.restore(),
        rotulo(tr.mar, k.g.length, !tr.mar || (rpmR > lm - (lm < 3200 ? 260 : 600) && tr.mar < k.g.length), 0));
    },
  };
}

export { criaCircuito };

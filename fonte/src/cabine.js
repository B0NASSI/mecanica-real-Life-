import * as THREE from 'three';
import { k_v6, k_Ku, k_Su, k_Rn, k_Vv, k_Ms, k_Qu, k_dA } from './rua.js';
import { criaMalha } from './gente.js';
import { rbox } from './cars.js';
import { k_Zu } from './radio.js';
import { cabine93, cubo93 } from './cab93.js';

function mostrador(t) {
  return k_v6(384, 384, (e, n) => {
    let a = n / 2,
      i = a;
    ((e.fillStyle = t.fundo || '#101213'), e.beginPath(), e.arc(i, i, a - 2, 0, 7), e.fill());
    let r = (s, c, l, d = 0.1, u = 0.8) => {
      ((e.strokeStyle = l),
        (e.lineWidth = a * d),
        e.beginPath(),
        e.arc(i, i, a * u, k_Ku + (s / t.max) * k_Su, k_Ku + (c / t.max) * k_Su),
        e.stroke());
    };
    (t.verde && r(t.verde[0], t.verde[1], '#2fb36f', 0.13), t.verm && r(t.verm[0], t.verm[1], '#d23a26', 0.1));
    let o = Math.round(t.max / t.p);
    e.lineCap = 'round';
    for (let s = 0; s <= o * (t.sub || 2); s++) {
      let c = k_Ku + (s / (o * (t.sub || 2))) * k_Su,
        l = s % (t.sub || 2) == 0;
      ((e.strokeStyle = '#eceae0'),
        (e.lineWidth = l ? 6 : 3),
        e.beginPath(),
        e.moveTo(i + Math.cos(c) * a * 0.9, i + Math.sin(c) * a * 0.9),
        e.lineTo(i + Math.cos(c) * a * (l ? 0.76 : 0.82), i + Math.sin(c) * a * (l ? 0.76 : 0.82)),
        e.stroke());
    }
    ((e.fillStyle = '#eceae0'), (e.textAlign = 'center'), (e.textBaseline = 'middle'), (e.font = `700 ${t.fs || (a * 0.2) | 0}px Arial`));
    for (let s = 0; s <= o; s++) {
      if (t.pula && s % t.pula) continue;
      let c = k_Ku + (s / o) * k_Su;
      e.fillText(String(Math.round((s * t.p) / (t.div || 1))), i + Math.cos(c) * a * 0.58, i + Math.sin(c) * a * 0.58);
    }
    ((e.font = `700 ${(a * 0.13) | 0}px Arial`),
      e.fillText(t.n || '', i, i + a * 0.36),
      t.odo &&
        ((e.fillStyle = '#050505'),
        e.fillRect(i - a * 0.34, i + a * 0.5, a * 0.68, a * 0.17),
        (e.fillStyle = '#eceae0'),
        (e.font = `700 ${(a * 0.15) | 0}px "Courier New",monospace`),
        e.fillText('1 5 8 6 1 7', i, i + a * 0.59)));
  });
}
function relogioDigital() {
  return k_v6(384, 384, (t, e) => {
    let n = e / 2,
      a = n;
    ((t.fillStyle = '#101213'),
      t.beginPath(),
      t.arc(n, n, a - 2, 0, 7),
      t.fill(),
      (t.strokeStyle = '#d23a26'),
      (t.lineWidth = 20),
      t.beginPath(),
      t.arc(n, n, a * 0.8, -k_Rn * 0.62, -k_Rn * 0.38),
      t.stroke(),
      (t.strokeStyle = '#eceae0'));
    for (let [i, r] of [
      [-k_Rn * 0.62, -k_Rn * 0.38],
      [-k_Rn * 0.16, k_Rn * 0.1],
      [k_Rn * 0.38, k_Rn * 0.62],
      [k_Rn * 0.88, k_Rn * 1.16],
    ])
      for (let o = 0; o <= 6; o++) {
        let s = i + ((r - i) * o) / 6;
        ((t.lineWidth = o % 3 ? 3 : 6),
          t.beginPath(),
          t.moveTo(n + Math.cos(s) * a * 0.9, n + Math.sin(s) * a * 0.9),
          t.lineTo(n + Math.cos(s) * a * 0.76, n + Math.sin(s) * a * 0.76),
          t.stroke());
      }
    ((t.lineWidth = 3), t.beginPath(), t.arc(n, n, a * 0.42, 0, 7), t.stroke());
    for (let i = 0; i <= 20; i++) {
      let r = k_Ku + (i / 20) * k_Su;
      (t.beginPath(),
        t.moveTo(n + Math.cos(r) * a * 0.42, n + Math.sin(r) * a * 0.42),
        t.lineTo(n + Math.cos(r) * a * 0.35, n + Math.sin(r) * a * 0.35),
        t.stroke());
    }
    ((t.fillStyle = '#eceae0'),
      (t.font = '700 24px Arial'),
      (t.textAlign = 'center'),
      t.fillText('AR', n, n - a * 0.6),
      t.fillText('\xB0C', n + a * 0.62, n + 4),
      t.fillText('DIESEL', n, n + a * 0.66),
      t.fillText('\xD3LEO', n - a * 0.6, n + 4),
      (t.font = '700 20px Arial'),
      t.fillText('bar', n, n + a * 0.24));
  });
}
let k_IE = null;
let k_LL = () =>
  k_IE ||
  (k_IE = (t => ((t.wrapS = t.wrapT = THREE.RepeatWrapping), t))(
    k_v6(64, 64, (t, e, n) => {
      ((t.fillStyle = '#26292a'), t.fillRect(0, 0, e, n), (t.fillStyle = '#15181a'));
      for (let a = 0; a < 8; a++) t.fillRect(a * 8, 0, 4, n);
    }),
  ));
function criaPainelCarro(t, e, n) {
  let a = t.userData,
    i = a.int,
    r = a.vol;
  if (!i || !r) return null;
  let o = new THREE.Group(),
    s = [],
    c = [],
    l = [],
    d = (X, re = o) => (re.add(X), (X.castShadow = !1), X),
    u = (X = {}) => {
      let re = criaMalha();
      return (
        (re.rb = (Ae, Me, oe, ve, G, $ = 0, me = 0, Z = 0, F = 0, P = 0, I = 0) => re.p(rbox(Ae, Me, oe, ve), G, $, me, Z, F, P, I)),
        (re.pronto = (Ae = o, Me = {}) => d(re.fim({ roughness: 0.72, ...X, ...Me }), Ae)),
        re
      );
    },
    f = (X, re, Ae, Me = 0.42, oe = 0) => {
      let ve = new THREE.Group(),
        G = new k_Vv(-Math.cos(Me), Math.sin(Me), 0),
        $ = new k_Vv(0, 0, 1),
        me = G.clone().cross($);
      return (
        ve.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis($, me, G)),
        oe && ve.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(new k_Vv(0, 1, 0), oe)),
        ve.position.set(X, re, Ae),
        o.add(ve),
        ve
      );
    },
    m = (X, re, Ae, Me, oe, ve, G, $ = {}) => {
      (l.push(oe),
        d(
          new THREE.Mesh(
            new THREE.CircleGeometry(Me, 40),
            new THREE.MeshStandardMaterial({ map: oe, roughness: 0.5, emissive: '#ffffff', emissiveMap: oe, emissiveIntensity: 0.3 }),
          ),
          X,
        ).position.set(re, Ae, 0.006));
      let Z = u({ metalness: 0.6, roughness: 0.3 });
      if ((Z.p(new THREE.TorusGeometry(Me * 1.03, Me * 0.055, 8, 40), $.aro || '#2a2d2f', re, Ae, 0.008), Z.pronto(X), !ve)) return;
      let F = new THREE.Group();
      F.position.set(re, Ae, 0.013);
      let P = u({ emissive: '#ffffff', emissiveIntensity: 0.12 });
      (P.cx(Me * 0.7, Me * 0.045, 0.003, $.pc || '#ff5a35', Me * 0.27, 0, 0),
        P.cil(Me * 0.11, Me * 0.11, 0.008, $.cc || '#e8e6dc', 0, 0, 0.002, k_Rn / 2),
        P.pronto(F),
        X.add(F),
        s.push({ p: F, k: ve, max: G, v: 0 }));
    },
    h = (X, re, Ae, Me, oe, ve, G, $) => {
      let me = new THREE.Group();
      me.position.set(re + Math.cos((oe + ve) / 2) * Me * 0.34, Ae + Math.sin((oe + ve) / 2) * Me * 0.34, 0.014);
      let Z = u({ emissive: '#ffffff', emissiveIntensity: 0.15 });
      (Z.cx(Me * 0.42, Me * 0.04, 0.003, '#f2f0e6', Me * 0.21, 0, 0),
        Z.pronto(me),
        X.add(me),
        s.push({ p: me, k: G, max: $, v: 0, a0: oe, a1: ve }));
    },
    p = (X, re, Ae, Me, oe = 0.01) => {
      let ve = d(
        new THREE.Mesh(
          new THREE.SphereGeometry(oe, 12, 8),
          new THREE.MeshStandardMaterial({ color: Me, roughness: 0.25, emissive: Me, emissiveIntensity: 0.25 }),
        ),
        X,
      );
      return (ve.position.set(re, Ae, 0.006), (ve.scale.z = 0.6), c.push(ve), ve);
    },
    A = (X, re, Ae) => {
      let Me = X.clone();
      return (Me.repeat.set(re, Ae), (Me.needsUpdate = !0), l.push(Me), Me);
    },
    g = /^fnm/.test(e),
    b = e == 'jacare',
    _ = e == 's113' || /^p93/.test(e),
    p9 = /^p93/.test(e),
    x = /^m1113/.test(e),
    M = g || b || _ || x || e == 'f4000',
    y = i.dx,
    v = i.dy,
    T = i.w,
    S = i.fy,
    E = r.z,
    R = (X, re, Ae, Me, oe, ve) => {
      let G = d(
        new THREE.Mesh(
          new THREE.PlaneGeometry(oe, ve),
          new THREE.MeshStandardMaterial({ map: k_Zu, emissive: '#fff', emissiveMap: k_Zu, emissiveIntensity: 0.9, roughness: 0.4 }),
        ),
        X,
      );
      return (G.position.set(re, Ae, Me), G);
    },
    j = (X, re, Ae, Me, oe) => {
      let ve = f(X, re, Ae, Me, oe),
        G = u({ roughness: 0.5 });
      (G.rb(0.19, 0.056, 0.13, 0.006, '#141617', 0, 0, -0.066),
        G.rb(0.182, 0.048, 0.01, 0.004, '#25282a', 0, 0, 0.001),
        G.rb(0.104, 0.024, 0.006, 0.003, '#050707', 0, 0.006, 0.006));
      for (let $ of [-1, 1])
        (G.cil(0.0125, 0.0135, 0.018, k_Ms, $ * 0.074, 0, 0.014, k_Rn / 2),
          G.cil(0.008, 0.008, 0.004, '#141617', $ * 0.074, 0, 0.024, k_Rn / 2),
          G.cx(0.006, 0.045, 0.1, '#8b9397', $ * 0.099, 0.03, -0.06));
      for (let $ = 0; $ < 5; $++) G.rb(0.015, 0.007, 0.008, 0.002, '#cfd4d6', -0.04 + $ * 0.02, -0.0155, 0.008);
      (G.pronto(ve), R(ve, 0, 0.006, 0.0098, 0.098, 0.0184));
    };
  {
    let X = A(k_LL(), M ? 9 : 7, 1),
      re = d(
        new THREE.Mesh(
          new THREE.PlaneGeometry(1.5, T * 2 + 0.1),
          new THREE.MeshStandardMaterial({ map: X, color: _ || b ? '#8a8a86' : '#ffffff', roughness: 0.95 }),
        ),
      );
    ((re.rotation.x = -k_Rn / 2), re.position.set(y - 0.55, S + 0.022, 0), e == 'valmet' && (re.visible = !1));
    let Ae = u(),
      Me = y - (M ? 0.1 : 0.06),
      oe = S + (M ? 0.13 : 0.11);
    for (let [me, Z] of [
      [-0.17, 0.085],
      [-0.01, 0.085],
      [0.13, 0.065],
    ])
      (x && me < 0.1) ||
      (Ae.rb(0.018, me > 0.1 ? 0.17 : 0.1, Z, 0.006, k_Qu, Me, oe, E + me, 0, 0, 0.55),
        Ae.osso([Me + 0.02, oe + 0.02, E + me], [Me + 0.1, oe + 0.24, E + me], 0.009, '#3c4144'));
    // o P 93 tem alavanca propria, com coifa
    if (p9) Ae.pronto();
    else {
    let ve = r.x - (M ? 0.16 : 0.24),
      G = E + (M ? 0.36 : 0.34),
      $ = M ? r.y - 0.18 : S + 0.42;
    (Ae.osso([ve + 0.12, S + 0.04, G + 0.02], [ve, $, G], 0.0105, b || M ? '#1a1c1d' : k_Ms),
      Ae.bola(M ? 0.034 : 0.026, k_Qu, ve, $ + 0.02, G, [1, 0.9, 1]),
      Ae.cil(0.035, 0.075, 0.09, k_Qu, ve + 0.115, S + 0.07, G + 0.02, 0, 0, 0, 16),
      Ae.pronto());
    }
  }
  let C = (X, re, Ae) => {
      for (let Me of [-1, 1]) {
        let oe = u(),
          ve = Me * (T + (M ? 0.13 : 0.05)),
          G = i.sx - 0.3,
          $ = y + 0.05,
          me = $ - G,
          Z = (G + $) / 2;
        (oe.rb(me, Ae, 0.03, 0.01, X, Z, S + Ae / 2 + 0.03, ve),
          oe.rb(me * 0.82, Ae * 0.56, 0.022, 0.012, re, Z, S + Ae * 0.55, ve - Me * 0.018),
          oe.rb(me * 0.62, 0.035, 0.045, 0.012, k_Qu, Z - 0.02, S + Ae * 0.72, ve - Me * 0.04),
          oe.cil(0.02, 0.02, 0.02, k_Ms, Z + me * 0.24, S + Ae * 0.55, ve - Me * 0.035, k_Rn / 2),
          oe.osso([Z + me * 0.24, S + Ae * 0.55, ve - Me * 0.045], [Z + me * 0.24 - 0.1, S + Ae * 0.5, ve - Me * 0.045], 0.007, k_Ms),
          oe.bola(0.013, k_Qu, Z + me * 0.24 - 0.1, S + Ae * 0.5, ve - Me * 0.058),
          oe.osso([Z + me * 0.3, S + Ae * 0.86, ve - Me * 0.035], [Z + me * 0.3 - 0.085, S + Ae * 0.86, ve - Me * 0.04], 0.008, k_Ms),
          oe.pronto());
      }
    },
    N = { estilo: 'fino', vol: '#17181a' };
  if (g) {
    let X = n,
      re = k_dA(n, 0.72),
      Ae = u({ roughness: 0.36, metalness: 0.08 });
    (Ae.rb(0.46, 0.1, T * 2 + 0.2, 0.045, X, y + 0.16, v + 0.03, 0),
      Ae.rb(0.1, 0.36, T * 2 + 0.16, 0.04, X, y + 0.06, v - 0.17, 0),
      Ae.rb(0.05, 0.28, T * 2 + 0.16, 0.02, re, y + 0.12, v - 0.42, 0),
      Ae.rb(0.92, 0.52, 0.56, 0.13, X, y - 0.34, S + 0.24, 0.03),
      Ae.rb(0.42, 0.62, 0.6, 0.16, X, y - 0.02, S + 0.33, 0.03),
      Ae.cx(0.012, 0.012, 0.57, re, y - 0.3, S + 0.505, 0.03),
      Ae.rb(0.03, 0.2, 0.42, 0.012, X, y - 0, v - 0.1, 0.66),
      Ae.rb(0.012, 0.17, 0.38, 0.008, re, y - 0.012, v - 0.1, 0.66),
      Ae.pronto());
    let Me = u({ roughness: 0.9 });
    Me.rb(0.62, 0.07, 0.5, 0.035, '#b9b3a4', y - 0.52, S + 0.525, 0.03);
    for (let $ = 0; $ < 6; $++) Me.cx(0.6, 0.004, 0.006, '#9d978a', y - 0.52, S + 0.562, -0.17 + $ * 0.08);
    Me.pronto();
    let oe = u({ roughness: 0.35, metalness: 0.6 });
    (oe.osso([y - 0.2, S + 0.53, -0.02], [y - 0.2, S + 0.57, 0.06], 0.01, re),
      oe.bola(0.018, k_Ms, y - 0.02, v - 0.1, 0.52),
      oe.osso([y - 0.05, v + 0.1, -T - 0.02], [y - 0.05, v + 0.34, -T - 0.02], 0.012, X),
      oe.pronto());
    let ve = f(y - 0.1, v - 0.125, E, 0.38),
      G = u({ roughness: 0.5 });
    (G.rb(0.6, 0.235, 0.03, 0.045, '#111314', 0, 0, -0.018),
      G.rb(0.62, 0.255, 0.02, 0.05, re, 0, 0, -0.028),
      G.rb(0.5, 0.007, 0.012, 0.003, k_Ms, 0, -0.121, -0.004));
    for (let [$, me, Z] of [
      [-0.245, -0.005, 0.011],
      [-0.235, -0.065, 0.014],
      [-0.05, -0.075, 0.013],
      [0.1, -0.08, 0.012],
      [0.255, -0.07, 0.012],
    ])
      G.cil(Z, Z, 0.02, '#2b2f31', $, me, 0.004, k_Rn / 2);
    (G.cx(0.008, 0.045, 0.004, k_Ms, -0.262, 0.045, 0.004),
      G.cil(0.013, 0.013, 0.006, k_Ms, -0.262, 0.068, 0.002, k_Rn / 2),
      G.pronto(ve),
      m(ve, -0.135, 0.005, 0.088, mostrador({ max: 120, p: 20, n: 'km/h', odo: 1 }), 'kmh', 120, { pc: '#f2f0e6' }),
      m(ve, 0.135, 0.005, 0.08, relogioDigital(), null),
      h(ve, 0.135, 0.005, 0.08, k_Rn * 0.62, k_Rn * 0.38, 'ar', 10),
      h(ve, 0.135, 0.005, 0.08, -k_Rn * 0.1, k_Rn * 0.16, 'agua', 120),
      h(ve, 0.135, 0.005, 0.08, -k_Rn * 0.62, -k_Rn * 0.38, 'comb', 1),
      h(ve, 0.135, 0.005, 0.08, k_Rn * 1.12, k_Rn * 0.84, 'oleo', 8),
      p(ve, 0.235, 0.045, '#d23a26', 0.007),
      p(ve, 0.235, 0.02, '#2b6bd0', 0.007),
      j(y - 0.03, v + 0.112, E + 0.47, 0.25, -0.42),
      C(re, X, 0.62),
      (N.estilo = 'quatro'),
      (N.miolo = '#b5271c'));
  } else if (b) {
    let X = u({ roughness: 0.86 });
    (X.rb(0.42, 0.055, T * 2 + 0.22, 0.018, '#232526', y + 0.12, v + 0.045, 0),
      X.rb(0.12, 0.27, T * 2 + 0.2, 0.015, '#1a1c1d', y + 0.02, v - 0.1, 0, 0, 0, 0.06),
      X.rb(0.05, 0.32, T * 2 + 0.16, 0.02, '#2f3132', y + 0.13, v - 0.4, 0),
      X.rb(1.1, 0.24, 0.42, 0.06, '#141617', y - 0.42, S + 0.1, -0.02),
      X.pronto());
    let re = f(y - 0.052, v - 0.1, 0, 0.07),
      Ae = u({ roughness: 0.7 }),
      Me = E;
    Ae.rb(0.25, 0.2, 0.012, 0.012, '#0f1112', Me + 0.375, 0.005, 0);
    for (let G = 0; G < 3; G++)
      for (let $ = 0; $ < 2; $++)
        (Ae.rb(0.026, 0.048, 0.014, 0.005, '#2f3335', Me + 0.555 + $ * 0.042, 0.062 - G * 0.062, 0.004),
          Ae.cx(0.014, 0.004, 0.004, '#dfe3e2', Me + 0.555 + $ * 0.042, 0.075 - G * 0.062, 0.011));
    (Ae.rb(0.215, 0.19, 0.012, 0.012, '#0f1112', Me + 0.755, 0, 0),
      Ae.rb(0.18, 0.155, 0.008, 0.008, '#6d7173', Me + 0.755, 0, 0.006),
      Ae.rb(0.52, 0.2, 0.012, 0.012, '#121415', Me + 1.17, 0, 0),
      Ae.rb(0.17, 0.03, 0.022, 0.01, '#3b4654', Me + 1.17, -0.015, 0.012),
      Ae.pronto(re));
    let oe = u({ metalness: 0.8, roughness: 0.25 });
    for (let G = 0; G < 4; G++)
      (oe.cil(0.012, 0.013, 0.012, k_Ms, Me + 0.32 + G * 0.085 + (G == 3 ? 0.05 : 0), -0.165, 0.006, k_Rn / 2),
        oe.osso(
          [Me + 0.32 + G * 0.085 + (G == 3 ? 0.05 : 0), -0.165, 0.012],
          [Me + 0.32 + G * 0.085 + (G == 3 ? 0.05 : 0), -0.15, 0.036],
          0.005,
          k_Ms,
        ));
    (oe.pronto(re),
      m(re, Me - 0.125, 0, 0.078, mostrador({ max: 120, p: 20, n: 'km/h', odo: 1 }), 'kmh', 120, { pc: '#f2f0e6' }),
      m(
        re,
        Me + 0.15,
        0.02,
        0.078,
        mostrador({ max: 3500, p: 500, div: 100, sub: 1, n: 'x100 rpm', verde: [1200, 2e3], verm: [2600, 3500] }),
        'rpm',
        3500,
        { pc: '#f2f0e6' },
      ));
    for (let [G, $, me, Z, F] of [
      [0.315, 0.045, 'oleo', 8, '\xF3leo'],
      [0.435, 0.045, 'ar', 10, 'ar'],
      [0.315, -0.045, 'agua', 120, '\xB0C'],
      [0.435, -0.045, 'comb', 1, 'diesel'],
    ])
      m(re, Me + G, $, 0.036, mostrador({ max: Z, p: Z / 4, sub: 2, pula: Z == 1 ? 9 : 2, n: F, fs: 46 }), me, Z, {
        aro: '#9aa0a3',
        pc: '#f2f0e6',
      });
    for (let [G, $] of [
      [-0.185, '#2fb36f'],
      [-0.045, '#d23a26'],
      [0.1, '#d23a26'],
      [0.2, '#2fb36f'],
    ])
      p(re, Me + G, 0.108, $, 0.013);
    let ve = A(
      (G => ((G.wrapS = G.wrapT = THREE.RepeatWrapping), G))(
        k_v6(64, 64, (G, $, me) => {
          ((G.fillStyle = '#3b4f9c'), G.fillRect(0, 0, $, me), (G.strokeStyle = '#dfe4f2'), (G.lineWidth = 4));
          for (let Z = 0; Z < 4; Z++)
            for (let F = 0; F < 4; F++)
              (G.beginPath(),
                G.moveTo(Z * 16 + 3, F * 16 + 4),
                G.lineTo(Z * 16 + 9, F * 16 + 7),
                G.lineTo(Z * 16 + 5, F * 16 + 13),
                G.stroke());
        }),
      ),
      5,
      5,
    );
    for (let G of [-0.55, 0.55]) {
      let $ = d(new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.55), new THREE.MeshStandardMaterial({ map: ve, roughness: 0.95 })));
      (($.rotation.x = -k_Rn / 2), $.position.set(i.sx, i.sy + 0.084, G));
    }
    (j(y - 0.08, v - 0.275, E + 0.5, 0.22, -0.3), C('#1b1d1e', '#262829', 0.6), (N.estilo = 'tres'), (N.miolo = '#27468a'), (N.aro2 = 1));
  } else if (p9) {
    cabine93({ o, i, r, u, f, m, p, d, R, mostrador, rbox, N });
    C('#1d1f20', '#2b2d2f', 0.62);
  } else if (_) {
    let X = '#3b3d3f',
      re = '#2a2c2e',
      Ae = u({ roughness: 0.88 });
    (Ae.rb(0.4, 0.07, T * 2 + 0.2, 0.03, re, y + 0.18, v + 0.02, 0),
      Ae.rb(0.26, 0.08, 0.8, 0.038, X, y - 0.02, v + 0.108, E - 0.02),
      Ae.rb(0.1, 0.36, T * 2 + 0.16, 0.03, re, y + 0.12, v - 0.2, 0),
      Ae.rb(0.26, 0.17, 0.62, 0.05, re, y + 0.04, v + 0.01, 0.66),
      Ae.rb(0.06, 0.13, 0.56, 0.02, X, y - 0.09, v - 0, 0.66),
      Ae.rb(0.7, 0.3, 0.46, 0.05, '#232527', y - 0.5, S + 0.13, 0.02));
    for (let Z of [-0.1, 0.14]) for (let F of [-0.28, -0.6]) Ae.rb(0.27, 0.012, 0.2, 0.008, '#3a3d40', y + F, S + 0.288, Z);
    Ae.pronto();
    let Me = f(y - 0.165, v - 0.065, E, 0.38),
      oe = u({ roughness: 0.8 });
    (oe.rb(0.8, 0.27, 0.05, 0.04, X, 0, 0, -0.03),
      oe.rb(0.4, 0.21, 0.012, 0.012, '#17191a', -0.01, 0, 0),
      oe.rb(0.15, 0.21, 0.012, 0.012, '#232527', 0.275, 0, 0));
    for (let Z of [
      [-0.315, 0.055],
      [0.285, 0.075],
    ]) {
      oe.rb(0.135, 0.075, 0.012, 0.008, '#121415', Z[0], Z[1], 0);
      for (let F = 0; F < 5; F++) oe.cx(0.125, 0.006, 0.008, '#3a3d40', Z[0], Z[1] - 0.028 + F * 0.014, 0.006);
      for (let F = 0; F < 4; F++) oe.cx(0.004, 0.07, 0.008, '#3a3d40', Z[0] - 0.04 + F * 0.027, Z[1], 0.005);
    }
    (oe.cil(0.03, 0.032, 0.02, '#101213', -0.315, -0.05, 0.008, k_Rn / 2), oe.cx(0.01, 0.05, 0.012, '#2e3133', -0.315, -0.05, 0.022));
    for (let Z = 0; Z < 3; Z++) oe.rb(0.03, 0.042, 0.012, 0.004, '#8f866b', 0.235 + Z * 0.04, -0.065, 0.006);
    (oe.pronto(Me),
      m(
        Me,
        0.005,
        0.025,
        0.062,
        mostrador({ max: 3e3, p: 500, div: 100, sub: 1, n: 'x100 rpm', verde: [1100, 1600], verm: [2300, 3e3] }),
        'rpm',
        3e3,
      ),
      m(Me, 0.13, 0.012, 0.066, mostrador({ max: 120, p: 20, n: 'km/h', odo: 1 }), 'kmh', 120));
    for (let [Z, F, P, I, w] of [
      [-0.155, 0.045, 'oleo', 8, '\xF3leo'],
      [-0.085, 0.045, 'agua', 120, '\xB0C'],
      [-0.155, -0.035, 'ar', 10, 'ar'],
      [-0.085, -0.035, 'comb', 1, 'diesel'],
    ])
      m(Me, Z, F, 0.031, mostrador({ max: I, p: I / 4, sub: 2, pula: I == 1 ? 9 : 2, n: w, fs: 46 }), P, I);
    for (let Z = 0; Z < 6; Z++)
      p(Me, -0.02 + Z * 0.03, -0.078, ['#2fb36f', '#c9a227', '#d23a26', '#2b6bd0', '#c9a227', '#d23a26'][Z], 0.0055);
    let ve = f(y - 0.14, v - 0.055, E + 0.66, 0.26, -0.5),
      G = u({ roughness: 0.85 });
    G.rb(0.6, 0.32, 0.1, 0.02, X, 0, 0, -0.055);
    for (let Z = 0; Z < 4; Z++) G.rb(0.138, 0.295, 0.012, 0.006, '#202224', -0.216 + Z * 0.144, 0, 0);
    let $ = (Z, F) => {
      (G.rb(0.04, 0.056, 0.016, 0.005, '#9c9378', Z, F, 0.008), G.cx(0.03, 0.004, 0.005, '#57523f', Z, F + 0.004, 0.017));
    };
    for (let [Z, F] of [
      [0.095, '#101213'],
      [0, '#b5271c'],
      [-0.095, '#d5d9da'],
    ])
      (G.p(new THREE.TorusGeometry(0.036, 0.0045, 8, 28), F, -0.216, Z, 0.007),
        G.cil(0.026, 0.03, 0.022, '#0d0f10', -0.216, Z, 0.014, k_Rn / 2),
        G.cx(0.007, 0.05, 0.01, '#3a3d40', -0.216, Z, 0.028));
    (G.rb(0.115, 0.06, 0.01, 0.006, '#0d0f10', -0.072, 0.095, 0.006),
      G.cx(0.085, 0.03, 0.004, '#31473d', -0.072, 0.098, 0.012),
      $(-0.098, 0.005),
      $(-0.046, 0.005),
      $(-0.098, -0.085),
      $(-0.046, -0.085),
      G.rb(0.12, 0.25, 0.01, 0.006, '#0b0c0d', 0.072, -0.01, 0.004),
      G.cx(0.118, 0.006, 0.03, '#4a4e51', 0.072, 0.015, 0.012),
      G.cx(0.118, 0.006, 0.03, '#4a4e51', 0.072, -0.09, 0.012),
      G.rb(0.1, 0.045, 0.01, 0.005, '#0d0f10', 0.216, 0.105, 0.006),
      G.cx(0.05, 0.02, 0.004, '#2fb36f', 0.2, 0.105, 0.012),
      $(0.19, 0.025),
      $(0.242, 0.025),
      $(0.19, -0.075),
      $(0.242, -0.075),
      G.pronto(ve),
      R(ve, -0.072, 0.098, 0.0145, 0.085, 0.016));
    let me = u();
    me.rb(0.2, 0.05, 0.58, 0.03, X, y - 0.22, v - 0.245, E + 0.6, 0, -0.5);
    for (let Z of [0, 1]) {
      let F = y - 0.24 + Z * 0.03,
        P = E + 0.62 + Z * 0.1;
      (me.cil(0.022, 0.04, 0.05, '#101213', F, v - 0.2, P, 0, 0, 0, 16),
        me.osso([F, v - 0.18, P], [F - 0.01, v - 0.09, P], 0.007, '#17191a'),
        me.bola(0.014, '#17191a', F - 0.01, v - 0.085, P));
    }
    (me.bola(0.01, '#d23a26', y - 0.28, v - 0.21, E + 0.48),
      me.rb(0.05, 0.1, 0.2, 0.012, '#101213', y - 0.02, v + 0.18, E + 0.3),
      me.cil(0.008, 0.008, 0.05, '#17191a', y + 0, v + 0.11, E + 0.3),
      me.pronto(),
      C('#303234', '#3f4550', 0.62),
      (N.estilo = 'almofada'));
  } else if (x) {
    // Mercedes 1113, copiado da foto da cabine real. x para a frente, y para cima, z para a direita
    let tinta = k_dA(n, 0.92),
      pt = '#17191a',
      cou = '#202325',
      // o painel dobra para tras perto das colunas, senao fura o para-brisa curvo
      dob = z => 0.17 * Math.pow(Math.max(0, Math.abs(z) - 0.74) / 0.16, 1.5),
      calha = (perf, z0, z1, nz = 28) => {
        let P = [],
          I = [],
          np = perf.length;
        for (let i = 0; i <= nz; i++) {
          let z = z0 + ((z1 - z0) * i) / nz;
          for (let [a, b] of perf) P.push(a - dob(z), b, z);
        }
        for (let i = 0; i < nz; i++)
          for (let k = 0; k < np - 1; k++) {
            let q = i * np + k;
            I.push(q, q + np, q + 1, q + 1, q + np, q + np + 1);
          }
        let g = new THREE.BufferGeometry();
        return (g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)), g.setIndex(I), g.computeVertexNormals(), g);
      },
      chapa = u({ roughness: 0.52, metalness: 0.03, side: THREE.DoubleSide });
    // chapa pintada: topo, quina arredondada, face inclinada e aba de baixo
    (chapa.p(
      calha([[2.4, 1.772], [2.3, 1.766], [2.272, 1.762], [2.256, 1.752], [2.247, 1.738], [2.243, 1.728], [2.2, 1.61], [2.158, 1.497], [2.153, 1.484], [2.144, 1.478], [2.14, 1.472], [2.14, 1.452], [2.146, 1.446], [2.19, 1.446]], -0.93, 0.93, 44),
      tinta,
    ),
      chapa.pronto());
    let esc = u({ roughness: 0.9, side: THREE.DoubleSide });
    // borracha do vidro, vao escuro embaixo do painel, caixas de roda e forro do pe
    (esc.p(calha([[2.37, 1.79], [2.335, 1.796], [2.312, 1.786], [2.305, 1.768]], -0.93, 0.93, 44), '#0e1011'),
      esc.p(calha([[2.19, 1.45], [2.26, 1.44], [2.3, 1.36], [2.34, 1.02]], -0.93, 0.93, 30), '#101213'));
    for (let q of [-1, 1]) esc.rb(1.3, 0.42, 0.52, 0.05, '#191b1c', 1.86, 1.205, q * 0.82);
    esc.pronto();
    let par = u({ metalness: 0.7, roughness: 0.35 });
    for (let i = 0; i < 9; i++) par.cil(0.0045, 0.0045, 0.004, '#8b9397', 2.139, 1.462, -0.7 + i * 0.175, 0, 0, k_Rn / 2, 1, 8);
    par.pronto();

    // quadro de instrumentos
    let A0 = 0.35,
      oe = f(2.2, 1.607, E, A0),
      fo = new THREE.Shape();
    (fo.moveTo(-0.285, -0.118),
      fo.lineTo(0.2, -0.118),
      fo.quadraticCurveTo(0.232, -0.112, 0.24, -0.07),
      fo.quadraticCurveTo(0.256, 0.055, 0.16, 0.098),
      fo.quadraticCurveTo(0.03, 0.134, -0.12, 0.112),
      fo.quadraticCurveTo(-0.262, 0.088, -0.296, 0),
      fo.quadraticCurveTo(-0.314, -0.07, -0.305, -0.1),
      fo.quadraticCurveTo(-0.3, -0.118, -0.285, -0.118));
    let q1 = u({ roughness: 0.66 });
    (q1.p(new THREE.ExtrudeGeometry(fo, { depth: 0.02, bevelEnabled: !0, bevelSize: 0.009, bevelThickness: 0.009, bevelSegments: 3, curveSegments: 16 }), pt, 0, 0, -0.008),
      // copinho fundo de cada relogio
      q1.p(new THREE.TorusGeometry(0.082, 0.011, 10, 44), '#24282a', -0.118, -0.018, 0.022),
      q1.p(new THREE.TorusGeometry(0.069, 0.009, 10, 44), '#24282a', 0.13, 0.004, 0.022));
    // botoes redondos riscados, chave e puxadores
    for (let [a, b, c] of [
      [-0.252, 0.022, 0.0165],
      [-0.238, -0.088, 0.0165],
      [-0.2, -0.09, 0.015],
      [0.215, -0.062, 0.013],
    ]) {
      (q1.cil(c, c * 1.12, 0.018, '#2a2e30', a, b, 0.03, k_Rn / 2), q1.cil(c * 0.62, c * 0.7, 0.012, '#0f1112', a, b, 0.043, k_Rn / 2));
      for (let i = 0; i < 6; i++) q1.cx(0.003, c * 2, 0.012, '#3b4043', a, b, 0.032, 0, 0, (i / 6) * k_Rn);
    }
    (q1.cil(0.012, 0.012, 0.004, '#050606', -0.257, -0.028, 0.022, k_Rn / 2),
      q1.cil(0.0105, 0.012, 0.014, '#d9cfb4', -0.212, 0.074, 0.03, k_Rn / 2),
      q1.cx(0.052, 0.03, 0.002, '#e4e8ea', 0.012, 0.03, 0.0225),
      q1.cx(0.052, 0.01, 0.002, '#3f73c4', 0.012, 0.045, 0.0232),
      q1.cx(0.04, 0.003, 0.002, '#8b9397', 0.012, 0.03, 0.0235),
      q1.cx(0.034, 0.003, 0.002, '#8b9397', 0.009, 0.022, 0.0235),
      q1.cx(0.05, 0.007, 0.003, '#7a6a4a', 0.01, -0.095, 0.022),
      q1.pronto(oe));
    let q2 = u({ metalness: 0.85, roughness: 0.22 });
    (q2.p(new THREE.TorusGeometry(0.0145, 0.003, 8, 24), k_Ms, -0.228, 0.05 - 0.002, 0.023),
      q2.cil(0.0135, 0.0135, 0.006, '#3a2f22', -0.228, 0.048, 0.022, k_Rn / 2),
      q2.cx(0.004, 0.017, 0.022, k_Ms, -0.228, 0.048, 0.032),
      q2.cil(0.006, 0.008, 0.02, k_Ms, -0.155, 0.083, 0.03, k_Rn / 2),
      q2.bola(0.0095, k_Ms, -0.155, 0.083, 0.043),
      q2.cil(0.009, 0.011, 0.016, k_Ms, 0.092, 0.086, 0.028, k_Rn / 2),
      q2.cil(0.006, 0.006, 0.02, k_Ms, 0.162, 0.082, 0.03, k_Rn / 2),
      q2.bola(0.008, k_Ms, 0.162, 0.088, 0.043),
      q2.cil(0.007, 0.007, 0.01, '#e8e6dc', -0.206, -0.05, 0.027, k_Rn / 2),
      q2.pronto(oe));
    p(oe, -0.228, -0.056, '#a01f24', 0.0105).position.z = 0.026;
    // velocimetro com o conta-giros dentro
    let velo = k_v6(512, 512, (t, w) => {
        let c = w / 2,
          an = v => k_Ku + v * k_Su,
          risco = (v, a, b, l, cor = '#eceae0') => {
            let q = an(v);
            ((t.strokeStyle = cor), (t.lineWidth = l), t.beginPath(), t.moveTo(c + Math.cos(q) * a, c + Math.sin(q) * a), t.lineTo(c + Math.cos(q) * b, c + Math.sin(q) * b), t.stroke());
          },
          arco = (r, a, b, l, cor) => ((t.strokeStyle = cor), (t.lineWidth = l), t.beginPath(), t.arc(c, c, r, an(a), an(b)), t.stroke());
        ((t.fillStyle = '#0d0f10'), t.beginPath(), t.arc(c, c, c - 2, 0, 7), t.fill());
        for (let i = 0; i <= 24; i++) risco(i / 24, 244, i % 4 ? (i % 2 ? 228 : 220) : 206, i % 4 ? 4 : 9);
        ((t.fillStyle = '#eceae0'), (t.textAlign = 'center'), (t.textBaseline = 'middle'), (t.font = '700 46px Arial'));
        for (let i = 0; i <= 6; i++) t.fillText(String(i * 20), c + Math.cos(an(i / 6)) * 168, c + Math.sin(an(i / 6)) * 168);
        (arco(118, 13 / 35, 22 / 35, 14, '#2fb36f'), arco(118, 29 / 35, 1, 14, '#d23a26'));
        for (let i = 0; i <= 14; i++) risco(i / 14, 126, i % 2 ? 114 : 106, 4);
        t.font = '700 24px Arial';
        for (let i = 0; i <= 7; i++) t.fillText(String(i * 5), c + Math.cos(an(i / 7)) * 86, c + Math.sin(an(i / 7)) * 86);
        ((t.font = '700 22px Arial'), t.fillText('km/h', c, c + 150), t.fillText('x100', c, c + 66));
        ((t.fillStyle = '#000'), t.fillRect(c - 66, c + 176, 132, 36), (t.fillStyle = '#eceae0'), (t.font = '700 30px "Courier New",monospace'), t.fillText('158617', c, c + 195));
      }),
      gira = (r, k, max, cor, z) => {
        let F = new THREE.Group(),
          P = u({ emissive: '#ffffff', emissiveIntensity: 0.12 });
        (F.position.set(-0.118, -0.018, z), P.cx(r, r * 0.055, 0.002, cor, r * 0.5, 0, 0), P.cil(0.007, 0.007, 0.005, '#d8d6cc', 0, 0, 0.001, k_Rn / 2), P.pronto(F), oe.add(F), s.push({ p: F, k, max, v: 0 }));
      };
    let rel = new THREE.Group();
    ((rel.position.z = 0.017), oe.add(rel));
    (m(rel, -0.118, -0.018, 0.074, velo, 'kmh', 120, { pc: '#f4f2ea', aro: '#3b4043' }), gira(0.036, 'rpm', 3500, '#ff5a35', 0.029));
    // relogio conjugado: ar em cima, temperatura, diesel e oleo
    (m(rel, 0.13, 0.004, 0.061, relogioDigital(), null, 0, { aro: '#c9ced0' }),
      h(rel, 0.13, 0.004, 0.061, k_Rn * 0.62, k_Rn * 0.38, 'ar', 10),
      h(rel, 0.13, 0.004, 0.061, -k_Rn * 0.1, k_Rn * 0.16, 'agua', 120),
      h(rel, 0.13, 0.004, 0.061, -k_Rn * 0.62, -k_Rn * 0.38, 'comb', 1),
      h(rel, 0.13, 0.004, 0.061, k_Rn * 1.12, k_Rn * 0.84, 'oleo', 8));
    // teclas e luzes de aviso em cima
    let luz = k_v6(560, 64, (t, w, H) => {
        ((t.fillStyle = '#0b0c0d'), t.fillRect(0, 0, w, H), (t.textAlign = 'center'), (t.textBaseline = 'middle'));
        [['#3a3f43', '\u21c4'], ['#3a3f43', '\u2600'], ['#2f7fd0', '\u25d0'], ['#3a3f43', '\u2b58'], ['#c02a2e', 'STOP'], ['#3a3f43', '+ \u2212'], ['#3a3f43', '\u26a0']].forEach(([cor, tx], i) => {
          ((t.fillStyle = cor), t.fillRect(i * 80 + 4, 5, 72, 54), (t.fillStyle = '#ffffff22'), t.fillRect(i * 80 + 4, 5, 72, 16));
          ((t.fillStyle = '#eef1f2'), (t.font = `700 ${tx.length > 2 ? 24 : 34}px Arial`), t.fillText(tx, i * 80 + 40, 34));
        });
      }),
      fai = d(new THREE.Mesh(new THREE.PlaneGeometry(0.196, 0.0225), new THREE.MeshStandardMaterial({ map: luz, roughness: 0.4, emissive: '#fff', emissiveMap: luz, emissiveIntensity: 0.3 })), oe);
    (l.push(luz), fai.position.set(-0.024, 0.093, 0.0225), (fai.rotation.z = -0.03));

    // meio do painel: radio, tampa com o oval e as duas grades em pe
    let me = f(2.201, 1.607, 0.075, A0),
      Z = u({ roughness: 0.5 });
    (Z.rb(0.32, 0.096, 0.03, 0.012, '#1c1f20', 0, 0.066, 0.002),
      Z.rb(0.32, 0.135, 0.036, 0.016, '#232728', 0, -0.054, 0.002),
      Z.p(new THREE.TorusGeometry(0.052, 0.003, 8, 36), '#0c0e0f', 0, -0.052, 0.02, 0, 0, 0, [1.5, 0.86, 1]),
      Z.cil(0.05, 0.05, 0.003, '#2b2f31', 0, -0.052, 0.019, k_Rn / 2, 0, 0, [1.48, 1, 0.84], 30));
    for (let q of [-0.192, 0.192]) {
      Z.rb(0.036, 0.215, 0.022, 0.01, '#121415', q, 0, 0.002);
      for (let i = 0; i < 11; i++) Z.cx(0.024, 0.005, 0.008, '#33383a', q, -0.082 + i * 0.0165, 0.0135, 0.5);
    }
    // porta-luvas abaulado, com puxador cromado
    let lu = f(2.196, 1.607, 0.545, A0);
    Z.pronto(me);
    let L1 = u({ roughness: 0.36 });
    (L1.rb(0.4, 0.2, 0.09, 0.044, '#1d2021', 0, 0.012, 0.004), L1.rb(0.37, 0.05, 0.05, 0.022, '#15181a', 0, -0.085, 0.004), L1.pronto(lu));
    let L2 = u({ metalness: 0.85, roughness: 0.25 });
    (L2.cx(0.38, 0.0035, 0.004, '#aeb4b7', 0, -0.062, 0.04),
      L2.cil(0.011, 0.013, 0.012, k_Ms, 0, 0.088, 0.044, k_Rn / 2),
      L2.rb(0.034, 0.008, 0.014, 0.003, k_Ms, 0, 0.088, 0.054),
      L2.pronto(lu));
    j(2.2035, 1.676, 0.075, A0);

    // tampa do motor em courvin vinho, aba preta do meio e assoalho
    let mo = u({ roughness: 0.88 });
    (mo.rb(0.62, 0.42, 0.46, 0.09, '#43262e', 2.02, 1.21, 0.08),
      mo.rb(0.3, 0.02, 0.32, 0.008, '#4d2d36', 1.94, 1.422, 0.08),
      mo.rb(0.07, 0.2, 0.42, 0.02, cou, 2.17, 1.385, 0.08, 0, 0, -0.35),
      mo.rb(0.5, 0.05, 0.05, 0.015, '#15181a', 1.98, 1.02, -0.16));
    for (let i = 0; i < 5; i++) mo.cx(0.28, 0.003, 0.004, '#311a21', 1.94, 1.434, -0.04 + i * 0.06);
    mo.pronto();

    // banco inteirico com a capa de tecido e banco do motorista cinza
    let felpa = (cor, risca) =>
        k_v6(256, 256, (t, w, H) => {
          ((t.fillStyle = cor), t.fillRect(0, 0, w, H));
          for (let i = 0; i < 9000; i++) {
            let v = Math.random();
            ((t.fillStyle = v < 0.5 ? 'rgba(0,0,0,.16)' : 'rgba(255,255,255,.10)'), t.fillRect(Math.random() * w, Math.random() * H, 2, risca ? 2 : 3 + v * 4));
          }
          if (risca) for (let i = 0; i < 40; i++) ((t.fillStyle = 'rgba(190,120,60,.35)'), t.fillRect(Math.random() * w, Math.random() * H, 3, 3));
        }),
      fofo = (a, b, c, X, Y, W, mat, amp, R = 0.055) => {
        let g = new THREE.BoxGeometry(a, b, c, 14, 10, Math.round(c * 34)),
          q = g.attributes.position,
          cl = (v, h) => Math.max(-h, Math.min(h, v));
        for (let i = 0; i < q.count; i++) {
          let x = q.getX(i),
            y = q.getY(i),
            z = q.getZ(i),
            ix = cl(x, a / 2 - R),
            iy = cl(y, b / 2 - R),
            iz = cl(z, c / 2 - R),
            dx = x - ix,
            dy = y - iy,
            dz = z - iz,
            m = Math.hypot(dx, dy, dz) || 1,
            k = (R + Math.sin(x * 31 + z * 17) * Math.sin(z * 27 - y * 21) * amp) / m;
          q.setXYZ(i, ix + dx * k, iy + dy * k, iz + dz * k);
        }
        g.computeVertexNormals();
        return d(new THREE.Mesh(g, mat)).position.set(X, Y, W);
      },
      pano = (cor, r) => {
        let q = felpa(cor, r);
        return ((q.wrapS = q.wrapT = THREE.RepeatWrapping), q.repeat.set(2, 2), l.push(q), new THREE.MeshStandardMaterial({ map: q, bumpMap: q, bumpScale: 1.5, roughness: 1 }));
      },
      m1 = pano(k_dA(n, 0.6)),
      m2 = pano('#8d9092', 1),
      m3 = new THREE.MeshStandardMaterial({ color: '#222527', roughness: 0.7 });
    (fofo(0.54, 0.2, 0.89, 1.5, 1.245, 0.3, m1, 0.007),
      fofo(0.17, 0.54, 0.89, 1.24, 1.54, 0.3, m1, 0.007),
      fofo(0.52, 0.19, 0.55, 1.5, 1.243, -0.46, m3, 0.001),
      fofo(0.45, 0.2, 0.38, 1.49, 1.246, -0.46, m2, 0.003),
      fofo(0.16, 0.53, 0.55, 1.24, 1.54, -0.46, m3, 0.001),
      fofo(0.17, 0.46, 0.38, 1.243, 1.54, -0.46, m2, 0.003));

    // coluna de direcao, alavanca de seta cromada, freio de mao e pedais
    let co = u({ roughness: 0.55, metalness: 0.15 });
    (co.osso([1.985, 1.548, E], [2.26, 1.177, E], 0.024, '#1d2022'),
      co.osso([2.005, 1.521, E], [2.075, 1.427, E], 0.037, '#24282a'),
      co.osso([2.1, 1.35, E - 0.06], [2.24, 1.4, E - 0.12], 0.012, '#8a6a4a'),
      co.osso([1.72, 1.09, -0.135], [1.82, 1.4, -0.15], 0.0095, '#1a1c1d'),
      co.bola(0.021, '#b98a7c', 1.827, 1.425, -0.151, [0.9, 1.7, 0.9]),
      co.rb(0.03, 0.115, 0.085, 0.012, '#8e2c2c', 2.09, 1.2, E - 0.095, 0, 0, 0.55),
      co.rb(0.03, 0.115, 0.085, 0.012, '#6f7678', 2.09, 1.2, E + 0.025, 0, 0, 0.55),
      co.pronto());
    let cr = u({ metalness: 0.85, roughness: 0.22 });
    (cr.osso([2.03, 1.49, E - 0.03], [1.985, 1.51, E - 0.2], 0.0055, k_Ms), cr.bola(0.013, '#dfe3e4', 1.983, 1.511, E - 0.207), cr.pronto());

    // portas em courvin preto com gomos deitados, manivela e trinco cromados
    for (let q of [-1, 1]) {
      let po = u({ roughness: 0.62 }),
        z = q * 1.0;
      po.rb(0.92, 0.66, 0.03, 0.01, '#141617', 1.63, 1.4, z + q * 0.02);
      for (let i = 0; i < 6; i++) po.rb(0.9, [0.15, 0.1, 0.07, 0.07, 0.07, 0.13][i], 0.034, 0.014, cou, 1.63, [1.645, 1.515, 1.425, 1.35, 1.275, 1.17][i], z + q * 0.004);
      (po.rb(0.96, 0.045, 0.07, 0.016, tinta, 1.63, 1.745, z + q * 0.02), po.pronto());
      let cm = u({ metalness: 0.55, roughness: 0.3 }),
        zi = z - q * 0.02;
      (cm.cil(0.021, 0.024, 0.014, k_Ms, 1.86, 1.62, zi, k_Rn / 2),
        cm.osso([1.86, 1.62, zi - q * 0.012], [1.852, 1.53, zi - q * 0.018], 0.0065, k_Ms),
        cm.cil(0.009, 0.009, 0.036, '#e9e4d6', 1.852, 1.53, zi - q * 0.034, k_Rn / 2),
        cm.cil(0.018, 0.02, 0.012, k_Ms, 1.63, 1.615, zi, k_Rn / 2),
        cm.osso([1.63, 1.615, zi - q * 0.012], [1.55, 1.612, zi - q * 0.016], 0.0065, k_Ms),
        cm.osso([1.72, 1.61, zi], [1.705, 1.635, zi - q * 0.022], 0.005, k_Ms),
        cm.pronto());
    }
    // correntinha pendurada no vidro
    let qs = u({ roughness: 0.8 });
    for (let i = 0; i < 24; i++) qs.p(new THREE.TorusGeometry(0.006, 0.0016, 5, 8), '#6d7478', 2.1, 2.26 - i * 0.0095, -0.8, 0, i % 2 ? k_Rn / 2 : 0, 0, [0.75, 1, 1]);
    qs.pronto();
    ((N.estilo = 'mb'), (N.r = 0.272), (N.x = -0.043), (N.y = -0.025), (N.p = -0.05));
  } else if (e == 'valmet') N.estilo = 'tres';
  else {
    let X = /besouro|kombi/.test(e),
      re = X || e == 'f4000',
      Ae = /omega|suprema|kadett|palio|marea/.test(e),
      Me = re ? n : Ae ? '#3a3c3f' : '#1f2122',
      oe = re ? '#17191a' : Ae ? '#2b2d30' : '#151718',
      ve = u({ roughness: re ? 0.36 : 0.85 });
    (ve.rb(0.3, 0.06, T * 2 + 0.02, 0.028, oe, y + 0.06, v + 0.005, 0),
      ve.rb(0.14, 0.17, T * 2, 0.03, Me, y + 0.01, v - 0.085, 0),
      ve.rb(0.05, 0.22, T * 2 - 0.04, 0.02, '#141617', y + 0.07, v - 0.26, 0),
      X ||
        (ve.rb(0.24, 0.055, 0.42, 0.026, oe, y - 0.02, v + 0.045, E),
        ve.rb(0.36, 0.3, 0.24, 0.03, oe, y - 0.08, S + 0.24, 0),
        ve.rb(0.6, 0.1, 0.18, 0.03, oe, y - 0.42, S + 0.08, 0)),
      ve.pronto());
    let G = f(y - 0.075, v - 0.045, E, 0.2),
      $ = u({ roughness: 0.6 });
    if (X) {
      $.cil(0.075, 0.08, 0.03, '#101213', 0, 0, -0.006, k_Rn / 2, 0, 0, 34);
      for (let F = 0; F < 3; F++) $.cil(0.011, 0.012, 0.014, '#e9e2cd', 0.13 + F * 0.055, -0.035, 0.012, k_Rn / 2);
      ($.pronto(G), m(G, 0, 0, 0.07, mostrador({ max: 160, p: 20, n: 'km/h', odo: 1, pula: 2 }), 'kmh', 160, { pc: '#f2f0e6', aro: k_Ms }));
    } else
      ($.rb(0.37, 0.125, 0.02, 0.018, '#0f1112', 0, 0.012, -0.008),
        $.rb(0.05, 0.022, 0.014, 0.005, '#2b2f31', 0.225, 0.03, 0),
        $.rb(0.05, 0.022, 0.014, 0.005, '#2b2f31', 0.225, -0.005, 0),
        $.pronto(G),
        m(G, -0.095, 0.014, 0.054, mostrador({ max: 200, p: 20, pula: 2, fs: 42, n: 'km/h', odo: 1 }), 'kmh', 200),
        m(
          G,
          0.06,
          0.014,
          0.054,
          mostrador(
            M
              ? { max: 3500, p: 500, div: 100, sub: 1, fs: 42, n: 'x100 rpm', verde: [1300, 2200], verm: [2900, 3500] }
              : { max: 8e3, p: 1e3, div: 1e3, fs: 46, n: 'x1000', verm: [6300, 8e3] },
          ),
          'rpm',
          M ? 3500 : 8e3,
        ),
        m(G, 0.15, 0.036, 0.022, mostrador({ max: 120, p: 60, sub: 2, fs: 60, pula: 9, n: '\xB0C' }), 'agua', 120),
        m(G, 0.15, -0.018, 0.022, mostrador({ max: 1, p: 0.5, sub: 2, fs: 60, pula: 9, n: 'comb' }), 'comb', 1));
    let me = f(y - 0.072, v - 0.075, 0, 0.12),
      Z = u({ roughness: 0.6 });
    (Z.rb(0.18, 0.05, 0.014, 0.006, '#0d0f10', 0, 0.012, 0.004), Z.cx(0.095, 0.018, 0.004, Ae ? '#2fb36f' : '#d8cfae', 0, 0.018, 0.012));
    for (let F of [-1, 1]) Z.cil(0.011, 0.012, 0.018, k_Ms, F * 0.075, 0.006, 0.014, k_Rn / 2);
    if (!X)
      for (let F of [-0.065, 0.065]) {
        Z.rb(0.115, 0.04, 0.012, 0.006, '#0d0f10', F, 0.068, 0.004);
        for (let P = 0; P < 3; P++) Z.cx(0.105, 0.004, 0.006, '#3a3d40', F, 0.056 + P * 0.012, 0.011);
      }
    for (let F = 0; F < 3; F++) Z.cil(0.012, 0.014, 0.016, '#0d0f10', -0.05 + F * 0.05, -0.04, 0.01, k_Rn / 2);
    (Z.rb(0.34, 0.11, 0.01, 0.014, re ? k_dA(Me, 0.85) : oe, 0.38, 0, 0.002),
      Z.rb(0.055, 0.014, 0.014, 0.005, re ? k_Ms : '#0d0f10', 0.38, 0.03, 0.008),
      Z.pronto(me),
      R(me, 0, 0.018, 0.0145, 0.095, 0.0178),
      C(re ? k_dA(n, 0.8) : '#1f2122', re ? '#2a2622' : '#2c2e30', M ? 0.52 : 0.44),
      (N.estilo = X ? 'dois' : Ae ? 'almofada' : 'tres'),
      (N.miolo = X ? '#17181a' : '#1b1d1e'));
  }
  let O = t.children.find(X => X.name == 'forro'),
    ne = null;
  if (O) {
    let X = O.geometry,
      re = X.attributes.normal,
      Ae = re.count,
      Me = new Float32Array(Ae * 3),
      oe = new THREE.Color(_ || !M ? '#8d8c86' : '#a7a294'),
      ve = new THREE.Color(_ ? '#3a3c3e' : M || /besouro|kombi/.test(e) ? k_dA(n, x ? 0.85 : 0.62) : '#2b2d2f');
    for (let G = 0; G < Ae; G++) {
      let $ = re.getY(G) > 0.55 ? oe : ve;
      Me.set([$.r, $.g, $.b], G * 3);
    }
    (X.setAttribute('color', new THREE.BufferAttribute(Me, 3)),
      (ne = new THREE.MeshStandardMaterial({ vertexColors: !0, roughness: 0.85, side: THREE.BackSide })));
  }
  let Q = t.children.filter(X => X.name == 'painel');
  o.name = 'interior';
  return {
    G: o,
    n0: N,
    ag: s,
    entra() {
      t.add(o);
      for (let X of Q) X.visible = !1;
      O && ((O.userData.m0 = O.userData.m0 || O.material), (O.material = ne));
    },
    sai() {
      t.remove(o);
      for (let X of Q) X.visible = !0;
      O && O.userData.m0 && (O.material = O.userData.m0);
    },
    fora() {
      (o.traverse(X => {
        X.isMesh && (X.geometry.dispose(), X.material.dispose());
      }),
        l.forEach(X => X.dispose()),
        ne && ne.dispose());
    },
    passo(X, re) {
      for (let Ae of s) {
        let Me = Math.max(0, Math.min(1.02, (re[Ae.k] || 0) / Ae.max));
        ((Ae.v += (Me - Ae.v) * Math.min(1, X * (Ae.k == 'rpm' ? 16 : 7))),
          (Ae.p.rotation.z = Ae.a0 != null ? Ae.a0 + (Ae.a1 - Ae.a0) * Ae.v : -(k_Ku + Ae.v * k_Su)));
      }
    },
  };
}
function criaVolante(t, e) {
  let n = criaMalha(),
    a = e.vol || '#17181a',
    cubo = null,
    i = e.estilo,
    r = (s, c, l, d = 0.014, u = -0.006) => {
      let f = t - 0.03,
        m = new THREE.BoxGeometry(f, 1, d, 3, 1, 1),
        h = m.attributes.position;
      for (let p = 0; p < h.count; p++) {
        let A = h.getX(p) / f + 0.5;
        (h.setY(p, h.getY(p) * (c + (l - c) * A)), h.setZ(p, h.getZ(p) + u * (1 - A) * 1.5));
      }
      (m.translate(f / 2 + 0.02, 0, 0), m.rotateZ(s), n.p(m, a));
    },
    o = i == 'mb' ? 0.0112 : i == 'almofada' || i == 'sc93' ? 0.0175 : i == 'dois' ? 0.0165 : 0.0125;
  if ((n.p(new THREE.TorusGeometry(t, o, 12, 56), a), i == 'quatro')) {
    for (let s of [k_Rn * 0.36, k_Rn * 0.8, k_Rn * 1.36, k_Rn * 1.8]) r(s, 0.02, 0.014, 0.012);
    (n.cil(0.036, 0.04, 0.03, a, 0, 0, -0.002, k_Rn / 2),
      n.cil(0.028, 0.028, 0.01, e.miolo, 0, 0, 0.016, k_Rn / 2),
      n.p(new THREE.TorusGeometry(0.028, 0.003, 8, 24), '#d8b98a', 0, 0, 0.02));
  } else if (i == 'tres') {
    for (let s of [k_Rn / 2, k_Rn * 1.17, k_Rn * 1.83]) r(s, 0.026, 0.024, 0.014);
    (n.cil(0.044, 0.05, 0.028, a, 0, 0, -0.002, k_Rn / 2),
      n.cil(0.034, 0.034, 0.01, e.aro2 ? '#b9a06a' : a, 0, 0, 0.014, k_Rn / 2),
      n.cil(0.026, 0.026, 0.012, e.miolo || a, 0, 0, 0.016, k_Rn / 2));
  } else if (i == 'mb') {
    // dois raios caidos que abrem perto do aro, miolo alto com a estrela
    for (let s of [-0.2, k_Rn + 0.2]) (r(s, 0.036, 0.052, 0.013, -0.004), n.osso([Math.cos(s) * 0.05, Math.sin(s) * 0.05, 0.002], [Math.cos(s) * (t - 0.012), Math.sin(s) * (t - 0.012), 0.001], 0.0095, a));
    (n.cil(0.05, 0.043, 0.05, '#2b2f32', 0, 0, -0.012, k_Rn / 2, 0, 0, 1, 32),
      n.cil(0.043, 0.05, 0.012, '#2b2f32', 0, 0, 0.019, k_Rn / 2, 0, 0, 1, 32),
      n.cil(0.034, 0.034, 0.006, '#08090a', 0, 0, 0.0255, k_Rn / 2, 0, 0, 1, 32),
      n.p(new THREE.TorusGeometry(0.0315, 0.0023, 8, 36), '#c9ced0', 0, 0, 0.029));
    for (let s = 0; s < 3; s++) {
      let c = k_Rn / 2 + (s * 2 * k_Rn) / 3,
        l = new THREE.ConeGeometry(0.0062, 0.031, 4);
      (l.translate(0, 0.0155, 0), l.scale(1, 1, 0.45), n.p(l, '#d5dadc', 0, 0, 0.029, 0, 0, c - k_Rn / 2));
    }
  } else if (i == 'sc93') {
    // quatro raios largos que saem dos cantos do cubo, como na foto
    for (let s of [-0.03, k_Rn + 0.03, k_Rn * 1.255, k_Rn * 1.745]) r(s, 0.1, 0.05, 0.02);
    // gomos do aro na pega
    for (let l of [-1, 1]) for (let q = 0; q < 6; q++) { let s = (l > 0 ? 0 : k_Rn) - l * (0.16 + q * 0.075); n.bola(0.0205, a, Math.cos(s) * t, Math.sin(s) * t, -0.003, [1, 1, 0.9]); }
    let f = new THREE.Shape(),
      w = t * 0.46,
      h = t * 0.27;
    (f.moveTo(-w * 0.86, h), f.lineTo(w * 0.86, h), f.lineTo(w, -h * 0.5), f.lineTo(w * 0.8, -h), f.lineTo(-w * 0.8, -h), f.lineTo(-w, -h * 0.5));
    n.p(new THREE.ExtrudeGeometry(f, { depth: 0.022, bevelEnabled: !0, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 3 }), a, 0, -0.004, 0);
    cubo = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.6, h * 1.7), new THREE.MeshStandardMaterial({ map: cubo93(), roughness: 0.6 }));
    cubo.position.set(0, -0.004, 0.0308);
  } else if (i == 'dois') {
    for (let s of [-0.1, k_Rn + 0.1]) r(s, 0.075, 0.04, 0.018);
    (n.p(rbox(t * 0.66, t * 0.34, 0.03, 0.014), a, 0, -0.016, 0.002),
      n.cil(0.018, 0.02, 0.012, e.miolo || '#2b2f31', 0, -0.014, 0.02, k_Rn / 2),
      n.p(new THREE.TorusGeometry(0.018, 0.002, 6, 24), '#8b9397', 0, -0.014, 0.026));
  } else {
    for (let s of [k_Rn * 0.09, k_Rn * 0.91, k_Rn * 1.28, k_Rn * 1.72]) r(s, 0.06, 0.032, 0.02);
    (n.p(rbox(t * 0.86, t * 0.4, 0.04, 0.02), a, 0, -0.018, 0.004),
      n.p(rbox(t * 0.7, t * 0.26, 0.012, 0.012), '#232527', 0, -0.014, 0.024));
  }
  n.osso([0, -0, -0.02], [0, -0, -0.22], 0.026, '#17191a');
  let vo = n.fim({ roughness: 0.62 });
  cubo && vo.add(cubo);
  return vo;
}
let k_hA = THREE.Vector3;
let k_Ri = Math.PI;
let k_j1 = '#2e3133';
let k_Hv = '#4a4f53';
let k_UE = '#1f2b38';
let k_ys = '#8b9397';
let k_uA = '#1b1d1e';

export { k_j1, k_Hv, k_Ri, k_UE, k_ys, k_uA, k_hA, criaVolante, criaPainelCarro };

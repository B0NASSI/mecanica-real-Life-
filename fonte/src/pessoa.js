import * as THREE from 'three';
import { k_iE, k_Oi, k_Z0, k_aA, k_jv, k_iA, k_d6, k_Tv, k__l, k_Rv, k_f6, k_aE } from './patio.js';
import { criaMalha, criaPessoa, k_gl, mexePessoa } from './gente.js';
import { k_E1, k_Kr } from './conjunto.js';
import { sujaMaterial } from './chao.js';

function criaPessoaEu(t) {
  let { cena: e, tex: n, $: a, ef: i } = t,
    r = new THREE.Group();
  e.add(r);
  let o = { x: 4.6, z: 3.4, yaw: -2.45, pit: -0.12, vx: 0, vz: 0, ph: 0, bob: 0, h: k_iE },
    s = null,
    c = [],
    l = [],
    d = (B, xe, Re, ge) => l.push([B, xe, Re, ge]),
    u = (B, xe = 0.85, Re = {}) => new THREE.MeshStandardMaterial({ color: B, roughness: xe, ...Re }),
    f = (B, xe, Re, ge, Pe, _e, D, Se, ie = {}) => {
      let ce = new THREE.Mesh(
        new THREE.PlaneGeometry(B, xe),
        new THREE.MeshStandardMaterial({ map: n(D, Math.round((D * xe) / B), Se), roughness: 0.8, ...ie }),
      );
      return (ce.position.set(Re, ge, Pe), (ce.rotation.y = _e), (ce.receiveShadow = !0), r.add(ce), ce);
    };
  {
    let B = criaMalha(),
      xe = '#d9cfb6',
      Re = '#23606a';
    for (let [ce, W] of [
      [-7.9, -3.1],
      [3.1, 9],
    ]) {
      let z = W - ce,
        ye = (ce + W) / 2;
      (B.cx(0.2, 2.3, z, xe, 9.1, 3.45, ye), B.cx(0.2, 2.3, z, Re, 9.1, 1.15, ye), B.cx(0.205, 0.11, z, '#c23a1e', 9.1, 2.32, ye));
    }
    for (let [ce, W] of [
      [-7.9, -6.4],
      [-1.2, 9],
    ]) {
      let z = W - ce,
        ye = (ce + W) / 2;
      (B.cx(0.1, 2.3, z, xe, -9.05, 3.45, ye), B.cx(0.1, 2.3, z, Re, -9.05, 1.15, ye), B.cx(0.105, 0.11, z, '#c23a1e', -9.05, 2.32, ye));
    }
    B.cx(0.1, 0.65, 5.2, xe, -9.05, 4.28, -3.8);
    for (let ce of k_E1) B.cx(0.24, 3.95, 0.12, '#3d484b', -9.05, 1.97, ce);
    B.cx(0.2, 0.72, 6.2, xe, 9.1, 4.26, 0);
    for (let ce of [-1, 1]) B.cx(0.26, 3.95, 0.14, '#3d484b', 9.02, 1.97, ce * 3.12);
    B.cil(0.27, 0.27, 6.3, '#7d868a', 8.82, 3.98, 0, k_Oi / 2, 0, 0, 22);
    for (let ce = 0; ce < 7; ce++) B.cil(0.274, 0.274, 0.02, '#5b6468', 8.82, 3.98, -3 + ce, k_Oi / 2, 0, 0, 22);
    (B.cx(0.05, 0.34, 6.1, '#8d969a', 8.8, 3.62, 0), B.cx(0.08, 0.06, 6.1, '#c9a227', 8.8, 3.43, 0));
    for (let ce = 0; ce < 7; ce++) B.cx(0.12, 0.26, 17, '#3a4441', -7.5 + ce * 2.5, 4.46, 0.55);
    for (let ce of [-5, -1.5, 2, 5.5]) B.cx(18, 0.12, 0.1, '#333c3a', 0, 4.36, ce);
    let ge = B.fim();
    (sujaMaterial(ge.material, { tex: 'reboco', tam: 1.9, k: 0.6, kn: 0.6, forca: 0.07, sujo: 0.28, alt: 1.2 }),
      (ge.material.shadowSide = THREE.DoubleSide),
      r.add(ge));
    let Pe = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 26), u('#9c988c', 0.95));
    ((Pe.rotation.x = -k_Oi / 2), Pe.position.set(11.2, -0.02, 0));
    let _e = new THREE.Mesh(new THREE.PlaneGeometry(8, 30), u('#4c4e4d', 0.95));
    ((_e.rotation.x = -k_Oi / 2), _e.position.set(17.4, -0.12, 0));
    for (let ce of [Pe, _e]) ((ce.receiveShadow = !0), (ce.material.fog = !1), r.add(ce), c.push(ce));
    let D = criaMalha();
    D.cx(0.2, 0.16, 26, '#c4bfb0', 13.45, -0.05, 0);
    for (let ce = 0; ce < 9; ce++) D.cx(0.1, 0.012, 1.5, '#e8e2cf', 17.4, -0.105, -12 + ce * 3);
    (D.cil(0.1, 0.13, 6, '#8b877c', 13, 3, -4.6),
      D.cx(0.1, 0.1, 1.6, '#6d5a44', 13, 5.6, -4.6),
      D.cil(0.1, 0.16, 2.2, '#5a432c', 12.6, 1.1, 4.6));
    for (let [ce, W, z, ye] of [
      [12.6, 2.8, 4.6, 1],
      [12.9, 3.3, 5.2, 0.8],
      [12.3, 3.2, 3.9, 0.75],
      [12.6, 3.8, 4.6, 0.7],
    ])
      D.bola(ye, '#3f6b38', ce, W, z);
    let Se = D.fim();
    ((Se.material.fog = !1), (Se.castShadow = !1), r.add(Se), c.push(Se));
    let ie = (s = new THREE.Mesh(
      new THREE.PlaneGeometry(46, 16),
      new THREE.MeshBasicMaterial({
        fog: !1,
        map: n(2048, 712, (ce, W, z) => {
          let ye = ce.createLinearGradient(0, 0, 0, z * 0.8);
          (ye.addColorStop(0, '#7fb4cc'),
            ye.addColorStop(1, '#e6e3cf'),
            (ce.fillStyle = ye),
            ce.fillRect(0, 0, W, z),
            (ce.fillStyle = '#ffffffaa'));
          for (let [We, qe, Ce] of [
            [300, 120, 60],
            [380, 110, 80],
            [470, 125, 56],
            [1400, 90, 70],
            [1500, 84, 90],
            [1600, 100, 60],
          ])
            (ce.beginPath(), ce.ellipse(We, qe, Ce * 1.6, Ce * 0.42, 0, 0, 7), ce.fill());
          ((ce.fillStyle = '#8fa58a'), ce.beginPath(), ce.moveTo(0, 430));
          for (let We = 0; We <= 20; We++) ce.lineTo((We * W) / 20, 390 + Math.sin(We * 1.3) * 34 + Math.sin(We * 0.5) * 30);
          (ce.lineTo(W, z), ce.lineTo(0, z), ce.fill());
          let be = ['#e3c58c', '#c9785a', '#dfe0d2', '#8fb0ac', '#d9a35f', '#e9ddc0', '#b9c39a', '#cf8f7a'],
            Fe = -20,
            Ze = 0;
          for (; Fe < W;) {
            let We = 190 + ((Ze * 67) % 90),
              qe = 210 + ((Ze * 83) % 130),
              Ce = z - 60 - qe,
              tt = be[Ze % 8];
            ((ce.fillStyle = tt),
              ce.fillRect(Fe, Ce, We, qe + 60),
              (ce.fillStyle = '#0001'),
              ce.fillRect(Fe + We - 10, Ce, 10, qe + 60),
              Ze % 3 != 1
                ? ((ce.fillStyle = '#9a4a30'),
                  ce.beginPath(),
                  ce.moveTo(Fe - 10, Ce + 4),
                  ce.lineTo(Fe + 18, Ce - 34),
                  ce.lineTo(Fe + We - 18, Ce - 34),
                  ce.lineTo(Fe + We + 10, Ce + 4),
                  ce.fill())
                : ((ce.fillStyle = '#fff6'), ce.fillRect(Fe, Ce, We, 12)));
            let ft = qe > 270 ? 2 : 1;
            for (let Rt = 0; Rt < ft; Rt++) {
              let St = Ce + 34 + Rt * 110;
              for (let Nt = 0; Nt < 2; Nt++) {
                let rn = Fe + 26 + Nt * (We - 100);
                ((ce.fillStyle = '#f3ecd8'),
                  ce.fillRect(rn - 5, St - 5, 58, 72),
                  (ce.fillStyle = Nt ? '#3b5d63' : '#2c474e'),
                  ce.fillRect(rn, St, 48, 62),
                  (ce.fillStyle = '#f3ecd8'),
                  ce.fillRect(rn + 22, St, 4, 62));
              }
            }
            ((ce.fillStyle = ['#5c3a24', '#23606a', '#7d2a2a'][Ze % 3]),
              ce.fillRect(Fe + We / 2 - 24, z - 60 - 88, 48, 100),
              Ze % 4 == 1 &&
                ((ce.fillStyle = '#c23a1e'),
                ce.fillRect(Fe + 10, z - 60 - 132, We - 20, 28),
                (ce.fillStyle = '#efe6d0'),
                (ce.font = '800 22px Arial'),
                (ce.textAlign = 'center'),
                ce.fillText(['PADARIA', 'ARMAZ\xC9M', 'BAR DO Z\xC9'][Ze % 3], Fe + We / 2, z - 60 - 110)),
              (Fe += We),
              Ze++);
          }
          ((ce.fillStyle = '#a39f92'), ce.fillRect(0, z - 52, W, 60));
        }),
      }),
    ));
    ((ie.rotation.y = -k_Oi / 2), ie.position.set(23, 6.9, 0), r.add(ie));
    for (let ce of [...c, ie]) ce.visible = !1;
  }
  {
    let B = criaMalha(),
      xe = '#7a5230',
      Re = '#5d3d23',
      ge = '#35403d';
    (B.cx(2.5, 0.06, 0.72, xe, 6.9, 1.02, 6.1), B.cx(2.4, 0.98, 0.06, Re, 6.9, 0.5, 5.86));
    for (let _e of [5.72, 8.08]) B.cx(0.06, 0.98, 0.6, Re, _e, 0.5, 6.1);
    (B.cx(2.3, 0.04, 0.5, Re, 6.9, 0.45, 6.14),
      d(5.62, 8.18, 5.74, 6.48),
      B.cx(0.24, 0.09, 0.2, '#b5452c', 7.75, 1.095, 6.12, 0, 0.2),
      B.cil(0.062, 0.068, 0.022, '#efe6d0', 7.74, 1.15, 6.08, 0.25),
      B.cx(0.26, 0.04, 0.05, '#a33a22', 7.75, 1.18, 6.17, 0, 0.2));
    for (let _e of [-1, 1]) B.bola(0.037, '#a33a22', 7.75 + _e * 0.115, 1.165, 6.17 - _e * 0.022);
    (B.cx(0.42, 0.24, 0.36, '#7d868a', 6.05, 1.17, 6.12),
      B.cx(0.36, 0.13, 0.12, '#efe6d0', 6.05, 1.34, 6.2, -0.35),
      B.cil(0.04, 0.036, 0.09, '#efe6d0', 7.2, 1.095, 5.95),
      B.cil(0.034, 0.034, 0.004, '#3a2015', 7.2, 1.137, 5.95),
      B.cx(4.3, 0.07, 0.46, xe, -2.6, 0.46, 8.55),
      B.cx(4.3, 0.07, 0.05, xe, -2.6, 0.86, 8.86),
      B.cx(4.3, 0.07, 0.05, xe, -2.6, 0.7, 8.86));
    for (let _e of [-4.6, -2.6, -0.6]) (B.cx(0.07, 0.46, 0.4, ge, _e, 0.23, 8.55), B.cx(0.05, 0.52, 0.05, ge, _e, 0.68, 8.86));
    (d(-4.8, -0.4, 8.05, 9),
      B.cil(0.2, 0.22, 0.6, '#23606a', 0.35, 0.3, 8.5),
      B.cil(0.215, 0.215, 0.05, '#c9a227', 0.35, 0.62, 8.5),
      d(0.1, 0.6, 8.2, 9),
      B.cil(0.2, 0.15, 0.38, '#9a4a30', -5.4, 0.19, 8.5));
    for (let _e = 0; _e < 9; _e++)
      B.p(
        new THREE.SphereGeometry(0.1, 8, 6),
        '#3f7a3c',
        -5.4 + Math.sin(_e * 2.4) * 0.2,
        0.62 + (_e % 4) * 0.17,
        8.5 + Math.cos(_e * 2.4) * 0.18,
        0,
        _e,
        0.6,
        [0.5, 2.1, 1],
      );
    (d(-5.7, -5.1, 8.2, 9), B.cx(1.12, 0.78, 0.05, Re, 6.9, 1.78, 8.95), B.cx(1.04, 0.7, 0.02, '#d8c49a', 6.9, 1.78, 8.915));
    for (let _e = 0; _e < 8; _e++) {
      let D = 6.52 + (_e % 4) * 0.25,
        Se = 1.98 - ((_e / 4) | 0) * 0.34;
      (B.cil(0.008, 0.008, 0.05, '#c9a227', D, Se, 8.885, k_Oi / 2),
        _e % 3 != 2 &&
          (B.p(new THREE.TorusGeometry(0.024, 0.005, 6, 16), '#c9ccd0', D, Se - 0.032, 8.88),
          B.cx(0.016, 0.085, 0.006, '#c9ccd0', D, Se - 0.095, 8.88),
          B.cx(0.034, 0.05, 0.012, ['#c23a1e', '#2b5b8c', '#c9a227'][_e % 3], D + 0.028, Se - 0.075, 8.875)));
    }
    (B.cx(0.52, 0.72, 0.12, '#8d969a', 4.35, 1.62, 8.93), B.cx(0.46, 0.66, 0.02, '#a8b0b3', 4.35, 1.62, 8.865));
    for (let _e = 0; _e < 4; _e++) B.cx(0.05, 0.1, 0.03, '#1b1d1e', 4.2 + _e * 0.1, 1.7, 8.85);
    (B.cx(0.035, 0.07, 0.02, '#c23a1e', 4.52, 1.45, 8.85),
      B.cil(0.018, 0.018, 2.2, '#7d868a', 4.35, 3.1, 8.95),
      B.cx(0.62, 0.98, 1.1, '#2b5b8c', -8.05, 0.49, 3.5),
      B.cx(0.44, 0.46, 1, '#23303a', -8.12, 1.22, 3.5, 0, 0, 0.25),
      B.cx(0.3, 0.03, 0.9, '#1b1d1e', -7.82, 1, 3.5, 0, 0, 0.12));
    for (let _e = 0; _e < 5; _e++)
      B.cil(0.022, 0.022, 0.03, ['#c23a1e', '#c9a227', '#2f7d4f', '#efe6d0', '#efe6d0'][_e], -7.78, 1.02, 3.2 + _e * 0.15, 0, 0, 0.12);
    (d(-9, -7.7, 2.9, 4.1),
      B.cil(0.28, 0.28, 1.9, '#4a5356', -6.2, -0.2, -0, k_Oi / 2, 0, 0, 28),
      B.cx(0.72, 0.78, 0.48, '#b8261a', -3.1, 0.55, 3.15));
    for (let _e = 0; _e < 4; _e++)
      (B.cx(0.66, 0.15, 0.02, '#d8452f', -3.1, 0.27 + _e * 0.185, 2.9),
        B.cx(0.5, 0.014, 0.022, '#c9ccd0', -3.1, 0.325 + _e * 0.185, 2.888));
    B.cx(0.76, 0.03, 0.52, '#23282a', -3.1, 0.955, 3.15);
    for (let _e of [-3.38, -2.82]) for (let D of [2.97, 3.33]) B.cil(0.055, 0.055, 0.03, '#161616', _e, 0.08, D, k_Oi / 2);
    (B.cx(0.2, 0.02, 0.03, '#b9bfc2', -3.2, 0.98, 3.1, 0, 0.5),
      B.cx(0.24, 0.02, 0.025, '#b9bfc2', -3, 0.98, 3.2, 0, -0.3),
      d(-3.52, -2.68, 2.86, 3.44),
      B.cil(0.24, 0.24, 0.95, '#c9a227', 7.8, 0.42, -6.9, k_Oi / 2, 0, k_Oi / 2, 24));
    for (let _e of [-1, 1]) B.bola(0.24, '#c9a227', 7.8 + _e * 0.47, 0.42, -6.9, [0.4, 1, 1]);
    (B.cx(0.46, 0.24, 0.26, '#3d484b', 7.85, 0.8, -6.9),
      B.cil(0.14, 0.14, 0.07, '#1b1d1e', 7.62, 0.86, -6.72, k_Oi / 2),
      B.cil(0.09, 0.09, 0.05, '#1b1d1e', 7.3, 0.12, -6.7, k_Oi / 2),
      d(7.1, 8.6, -7.3, -6.5));
    let Pe = B.fim();
    (sujaMaterial(Pe.material, { tex: 'reboco', tam: 1.2, k: 0.6, kn: 0.45, forca: 0.1, sujo: 0.22, alt: 0.7 }),
      r.add(Pe),
      d(-6.1, -0.7, -7.9, -7.02),
      d(4.05, 5.15, -7.9, -6.9),
      d(5.55, 6.9, -7.5, -5.55),
      f(
        0.42,
        0.54,
        6.72,
        1.056,
        6.1,
        0,
        512,
        (_e, D, Se) => {
          ((_e.fillStyle = '#e9e3d2'),
            _e.fillRect(0, 0, D, Se),
            (_e.fillStyle = '#1b2420'),
            (_e.font = '900 62px Georgia,serif'),
            (_e.textAlign = 'center'),
            _e.fillText('Classificados', D / 2, 72),
            _e.fillRect(20, 92, D - 40, 4),
            (_e.textAlign = 'left'));
          for (let ie = 0; ie < 3; ie++)
            for (let ce = 0; ce < 9; ce++) {
              let W = 22 + ie * 160,
                z = 112 + ce * 58;
              ((_e.strokeStyle = '#1b242066'),
                _e.strokeRect(W, z, 148, 50),
                (_e.fillStyle = '#1b2420'),
                (_e.font = '800 15px Arial'),
                _e.fillText(['VENDO', 'TROCO', 'FUSCA', 'OPALA', 'KOMBI', 'F-4000', 'PALIO'][(ce * 3 + ie) % 7], W + 8, z + 20),
                (_e.fillStyle = '#1b242088'),
                _e.fillRect(W + 8, z + 28, 120, 4),
                _e.fillRect(W + 8, z + 37, 80 + ce * 4, 4));
            }
        },
        { side: 2 },
      ).rotation.set(-k_Oi / 2, 0, 0.18),
      f(1.15, 1.6, 2.6, 1.85, 8.96, k_Oi, 512, (_e, D, Se) => {
        ((_e.fillStyle = '#c23a1e'),
          _e.fillRect(0, 0, D, Se),
          (_e.fillStyle = '#f0b429'),
          _e.beginPath(),
          _e.arc(D / 2, 300, 190, 0, 7),
          _e.fill());
        for (let ie = 0; ie < 24; ie++)
          (_e.save(),
            _e.translate(D / 2, 300),
            _e.rotate((ie * k_Oi) / 12),
            (_e.fillStyle = '#f0b42955'),
            _e.beginPath(),
            _e.moveTo(-14, -200),
            _e.lineTo(14, -200),
            _e.lineTo(30, -420),
            _e.lineTo(-30, -420),
            _e.fill(),
            _e.restore());
        ((_e.fillStyle = '#14323a'),
          _e.beginPath(),
          _e.moveTo(70, 380),
          _e.quadraticCurveTo(80, 320, 160, 315),
          _e.quadraticCurveTo(200, 240, 290, 245),
          _e.quadraticCurveTo(350, 250, 380, 312),
          _e.quadraticCurveTo(450, 325, 450, 380),
          _e.fill(),
          (_e.fillStyle = '#efe6d0'));
        for (let ie of [150, 372]) (_e.beginPath(), _e.arc(ie, 382, 38, 0, 7), _e.fill());
        _e.fillStyle = '#14323a';
        for (let ie of [150, 372]) (_e.beginPath(), _e.arc(ie, 382, 18, 0, 7), _e.fill());
        ((_e.fillStyle = '#efe6d0'),
          (_e.font = '900 62px "Avenir Next",Arial'),
          (_e.textAlign = 'center'),
          _e.fillText('ENCONTRO', D / 2, 505),
          (_e.font = '800 40px "Avenir Next",Arial'),
          _e.fillText('E ARRANCADA', D / 2, 560),
          (_e.font = '700 30px Arial'),
          _e.fillText('Domingo, na estrada velha', D / 2, 636));
      }),
      f(
        0.72,
        0.36,
        -7.88,
        1.28,
        3.5,
        k_Oi / 2,
        512,
        (_e, D, Se) => {
          ((_e.fillStyle = '#0c1518'), _e.fillRect(0, 0, D, Se), (_e.strokeStyle = '#1f4a54'), (_e.lineWidth = 2));
          for (let ie = 0; ie < 10; ie++)
            (_e.beginPath(), _e.moveTo(ie * 52, 0), _e.lineTo(ie * 52, Se), _e.moveTo(0, ie * 28), _e.lineTo(D, ie * 28), _e.stroke());
          ((_e.lineWidth = 7),
            (_e.strokeStyle = '#f0b429'),
            _e.beginPath(),
            _e.moveTo(20, 220),
            _e.bezierCurveTo(140, 120, 280, 40, 400, 48),
            _e.lineTo(480, 96),
            _e.stroke(),
            (_e.strokeStyle = '#c23a1e'),
            _e.beginPath(),
            _e.moveTo(20, 130),
            _e.bezierCurveTo(140, 70, 280, 64, 480, 180),
            _e.stroke());
        },
        { emissive: '#ffffff', emissiveIntensity: 0 },
      ));
  }
  let m = criaMalha();
  (m.p(new THREE.CylinderGeometry(0.16, 0.12, 0.46, 18), '#9aa1a4', -5.5, 1.15, -7.42, 0, 0, k_Oi / 2),
    m.cx(0.2, 0.24, 0.24, '#8b9296', -5.12, 1.13, -7.42),
    m.cil(0.025, 0.025, 0.28, '#c9ccd0', -4.9, 1.14, -7.42, 0, 0, k_Oi / 2),
    m.cx(0.3, 0.2, 0.18, '#1b1d1e', -1.45, 1.08, -7.42),
    m.cx(0.3, 0.03, 0.18, '#23606a', -1.45, 1.19, -7.42));
  for (let [B, xe] of [
    [-1, '#c23a1e'],
    [1, '#33424a'],
  ])
    (m.cil(0.016, 0.018, 0.04, '#b9bfc2', -1.45 + B * 0.1, 1.22, -7.42),
      m.osso([-1.45 + B * 0.1, 1.24, -7.42], [-1.1 + B * 0.03, 1, -7.2], 0.007, xe));
  m.cx(0.1, 0.17, 0.035, '#c9a227', -1.05, 1.03, -7.2, -1.2);
  let h = m.fim();
  r.add(h);
  let p = criaPessoa({
    macacao: '#23606a',
    pele: '#b87c52',
    cabelo: '#c9c6bf',
    bigode: 1,
    bone: '#c23a1e',
    v: 1,
    mao: 'cintura',
    largo: 1.12,
  });
  (p.position.set(1.15, 0, -6.75), (p.rotation.y = -1.25), r.add(p), d(0.9, 1.4, -7, -6.5));
  let A = [],
    g = null,
    b = '',
    _ = '',
    x = [p],
    M = B => {
      (r.remove(B),
        B.traverse(Re => {
          Re.isMesh && (Re.geometry.dispose(), Re.material.dispose());
        }));
      let xe = x.indexOf(B);
      xe >= 0 && x.splice(xe, 1);
    },
    y = null,
    v = null;
  function T() {
    let B = t.S,
      xe = t.C,
      Re = t.car,
      ge = B ? B.fila.map(_e => _e.id + _e.ped.cli).join() : '';
    if (
      (ge != _ &&
        ((_ = ge),
        A.forEach(M),
        (A = []),
        B &&
          B.fila.slice(0, 3).forEach((_e, D) => {
            let Se = k_gl(_e.ped.cli, 1);
            (Se.position.set(-4 - D * -1.4, 0, 8.58), (Se.rotation.y = k_Oi / 2), r.add(Se), x.push(Se), A.push(Se));
          })),
      (y = null),
      Re && xe)
    ) {
      let _e = new THREE.Box3().setFromObject(Re.userData.body),
        D = Re.userData,
        Se = D.wheels.map(W => W.position.x),
        ie = _e.min.x,
        ce = _e.max.x;
      for (let W of Re.children)
        !W.isMesh ||
          !W.geometry ||
          (W.geometry.boundingBox || W.geometry.computeBoundingBox(),
          (ie = Math.min(ie, W.geometry.boundingBox.min.x)),
          (ce = Math.max(ce, W.geometry.boundingBox.max.x)));
      ((y = [Math.max(ie, -7.4), Math.min(ce, 7.4), -D.width / 2, D.width / 2]),
        (v = { f: Math.max(...Se), t: Math.min(...Se), w: D.width / 2, h: D.height }));
    }
    let Pe = xe && xe.dono == 'cliente' ? xe.ped.cli : '';
    ((Pe != b || (Pe && g && v)) &&
      (Pe != b && g && (M(g), (g = null)),
      (b = Pe),
      Pe &&
        (g || ((g = k_gl(Pe, 0)), r.add(g), x.push(g)),
        g.position.set(k_Z0(v.f + 0.5, 1.6, 4.4), 0, v.w + 2.1),
        (g.rotation.y = k_Oi / 2 + 0.35),
        (g.userData.y0 = null))),
      (h.visible = !!(xe && t.real(xe))),
      O(o.x, o.z) && ne());
  }
  let S = () => {
      let B = [[12.85, 13.15, 5.85, 6.15], ...l, ...t.patio.caixas(), ...t.patio.caixasD()];
      return (y && B.push(y), g && B.push([g.position.x - 0.2, g.position.x + 0.2, g.position.z - 0.2, g.position.z + 0.2]), B);
    },
    E = [],
    R = (B, xe, Re) =>
      (B >= k_aA + Re && B <= k_jv - Re && xe >= k_iA + Re && xe <= k_d6 - Re) ||
      (B > 8 && B < 10 && xe > -2.95 + Re && xe < 2.95 - Re) ||
      (B >= 9.45 + Re && B <= k_Tv - Re && xe >= -13 + Re && xe <= 13 - Re) ||
      (B >= -8.8 + Re && B <= k_Tv - Re && xe >= -41.2 + Re && xe <= -8.4 - Re) ||
      (t.patio.mt &&
        ((B > -10.3 && B < -8.3 && t.patio.passa(xe, Re)) ||
          (B >= k_Kr[0] + Re && B <= k_Kr[1] - Re && xe >= k_Kr[2] + Re && xe <= k_Kr[3] - Re) ||
          (B > -10 && B < -8 && xe > k_E1[0] + Re && xe < k_E1[1] - Re))),
    j = () => [k__l, ...((t.patio.mt && t.patio.valas) || [])],
    C = () => j().find(B => o.x > B.x0 + 2.2 && o.x < B.x1 && Math.abs(o.z - B.z) < 0.5),
    N = (B, xe) => {
      for (let Re of j()) if (Math.abs(xe - Re.z) < 0.5 && B > Re.x0 && B < Re.x1) return 1.45 * Math.min(1, (B - Re.x0) / 2.2);
      return 0;
    },
    O = (B, xe, Re = k_Rv) => {
      let ge = C();
      if (ge) return !(B > ge.x0 + 0.3 && B < ge.x1 - 0.3 && Math.abs(xe - ge.z) < 0.34);
      for (let Pe of j())
        if (B > Pe.x0 + 2.2 - Re && B < Pe.x1 + Re && Math.abs(xe - Pe.z) < 0.5 + Re)
          return !(o.x >= Pe.x0 && o.x <= Pe.x0 + 2.5 && Math.abs(o.z - Pe.z) < 0.5 && Math.abs(xe - Pe.z) < 0.34);
      if (!R(B, xe, Re)) return !0;
      for (let Pe of E) if (B > Pe[0] - Re && B < Pe[1] + Re && xe > Pe[2] - Re && xe < Pe[3] + Re) return !0;
      return !1;
    };
  function ne() {
    for (let B = 0.15; B < 7; B += 0.15)
      for (let xe = 0; xe < 16; xe++) {
        let Re = o.x + Math.cos((xe * k_Oi) / 8) * B,
          ge = o.z + Math.sin((xe * k_Oi) / 8) * B;
        if (!O(Re, ge)) {
          ((o.x = Re), (o.z = ge));
          return;
        }
      }
  }
  let Q = [],
    X = null,
    re = null;
  function Ae() {
    let B = [],
      xe = t.C,
      Re = t.S,
      ge = (Pe, _e, D, Se, ie, ce, W = 1.75, z, ye) => {
        let be = { id: Pe, n: _e, p: new k_f6(D, Se, ie), f: ce, r: W, px: z, pz: ye };
        return (B.push(be), be);
      };
    if (((E = S()), !Re)) return (Q = B);
    if (xe && v) {
      let Pe = t.lugar(),
        _e = xe.t == 'boxer',
        D = /^fnm/.test(xe.mod),
        Se = _e ? 0.85 : Math.min(v.h * 0.62, t.di(xe) ? 1.55 : 0.95);
      _e
        ? ge('motor', 'Abrir a tampa do motor', y[0] + 0.12, 0.8, 0, t.motor, 1.7)
        : ge('motor', D ? 'Abrir o motor' : 'Abrir o cap\xF4', xe.mod == 'valmet' ? 1.3 : y[1] - 0.25, Se, 0, t.motor, 1.7);
      let ie = xe.mod == 'valmet' ? 0.75 : (v.f + v.t) / 2 - 0.35;
      for (let W of [-1, 1]) {
        ge(
          'lata',
          'Cuidar da lataria',
          xe.mod == 'valmet' ? -0.75 : v.t + (v.f - v.t) * (W < 0 ? 0.24 : 0.34) - (y[0] < -5 ? -1.2 : 0),
          Math.min(1.25, v.h * 0.62),
          W * v.w,
          t.lata,
          1.5,
        );
        for (let z of [v.f, v.t]) ge('roda', 'Freio e suspens\xE3o', z, 0.36, W * v.w, t.chassi, 1.45);
      }
      let ce = t.car.userData.vol;
      ge(
        'porta',
        xe.dono == 'cliente' ? 'Entrar e testar' : 'Entrar e dirigir',
        ce ? (xe.mod == 'valmet' ? -0.3 : ce.x - 0.32) : ie,
        Math.min(1.5, v.h * 0.66),
        -v.w,
        t.andar,
        1.55,
      );
    }
    return (
      g && ge('dono', `Falar com ${b}`, g.position.x, 1.52, g.position.z, t.dono, 1.9),
      Re.fila
        .slice(0, 3)
        .forEach((Pe, _e) => A[_e] && ge('fila' + _e, `Falar com ${Pe.ped.cli}`, A[_e].position.x, 1.12, 8.5, () => t.conversa(_e), 2)),
      ge('nelson', 'Falar com o Mestre Nelson', 1.15, 1.5, -6.75, t.nelson, 1.9),
      ge('jornal', 'Ler os classificados', 6.72, 1.08, 6.05, t.classif, 1.6, 6.72, 5.35),
      ge('chaves', 'Meus carros', 6.9, 1.78, 8.9, t.garagem, 2.3, 6.9, 7.3),
      ge('cartaz', 'Eventos', 2.6, 1.85, 8.9, t.eventos, 2.3, 2.6, 7.35),
      ge('quadro', 'Configura\xE7\xF5es', 4.35, 1.62, 8.85, t.config, 2, 4.35, 7.45),
      t.radio && ge('radio', 'R\xE1dio', -3.72, 1.2, -7.3, t.radio, 1.9, -3.72, -6.6),
      xe && (xe.dono == 'meu' || xe.ped.tipo == 'prep') && ge('dino', 'Tuning e dinam\xF4metro', -7.8, 1.25, 3.5, t.tuning, 1.9),
      xe &&
        t.real(xe) &&
        (ge('cambio', 'C\xE2mbio', -5.3, 1.15, -7.35, t.cambio, 1.7),
        ge('eletrica', 'El\xE9trica', -1.4, 1.15, -7.35, t.eletrica, 1.7),
        xe.dono == 'meu' && ge('revis', 'Caderneta de revis\xE3o', 4.6, 1.12, -7, t.revis, 1.7)),
      t.patio.pontos(ge),
      (re = t.dica()),
      (Q = B)
    );
  }
  let Me = document.createElement('div');
  ((Me.id = 'fp'),
    (Me.innerHTML =
      '<div id="fpm"></div><div id="fpr"></div><div id="fpj"><i></i></div><button id="fpA"></button><button id="fpE" aria-label="Andar para a esquerda"></button><button id="fpD" aria-label="Andar para a direita"></button>'),
    document.body.insertBefore(Me, a('ui')));
  let oe = [],
    ve = new k_f6(),
    G = '';
  function $(B, xe) {
    let Re = Q.map(Pe => Pe.id + Pe.n).join('|');
    if (Re != G) {
      ((G = Re), (a('fpm').innerHTML = ''), (oe.length = 0));
      for (let Pe of Q) {
        let _e = document.createElement('div');
        ((_e.className = 'mk'), (_e.innerHTML = `<i></i><b>${Pe.n}</b>`), a('fpm').append(_e), oe.push(_e));
      }
    }
    Q.forEach((Pe, _e) => {
      let D = oe[_e];
      ve.copy(Pe.p).project(t.cam);
      let Se = Math.hypot(Pe.p.x - o.x, Pe.p.z - o.z),
        ie = ve.z < 1 && Math.abs(ve.x) < 1.02 && Math.abs(ve.y) < 1.02,
        ce = ((ve.x + 1) / 2) * B,
        W = ((1 - ve.y) / 2) * xe;
      ((Pe.sx = ie ? ce : -999), (Pe.sy = W), (Pe.d = Se));
      let z = Pe.id == re || (re && re[0] == 'f' && Pe.id.startsWith('fila')),
        ye = ie && (Pe === X || z || (Se < (Pe.lg || (Pe.p.x < -9 ? 7 : 5.5)) && !me(Pe)));
      ((D.style.display = ye ? '' : 'none'),
        ye &&
          ((D.style.transform = `translate(${ce.toFixed(1)}px,${W.toFixed(1)}px)`),
          (D.className =
            'mk' +
            (Pe === X ? ' al' : '') +
            (z ? ' di' : '') +
            (Pe !== X && (z ? Se < 12 && !X : Se < 3.2 && Math.abs(ve.x) < 0.5) ? ' no' : ''))));
    });
    let ge = a('fpr');
    ge.className = X ? 'al' : '';
  }
  let me = B => {
    if (o.x < -9 != B.p.x < -9 && !(B.p.z > k_E1[0] && B.p.z < k_E1[1])) return !0;
    if (B.cx) {
      let [D, Se, ie, ce] = B.cx;
      for (let W = 1; W < 14; W++) {
        let z = W / 14,
          ye = o.x + (B.p.x - o.x) * z,
          be = o.z + (B.p.z - o.z) * z;
        if (ye > D && ye < Se && be > ie && be < ce) return !0;
      }
      return !1;
    }
    if (!y || /motor|lata|roda|porta/.test(B.id)) {
      if (!y) return !1;
      let D = B.p.z;
      return Math.abs(D) > 0.2
        ? D > 0 != o.z > 0 && Math.abs(o.x - (y[0] + y[1]) / 2) < (y[1] - y[0]) / 2 + 1
        : B.p.x > 0
          ? o.x < 0
          : o.x > 0;
    }
    let [xe, Re, ge, Pe] = y;
    if (v.h < 1.7) return !1;
    for (let D = 1; D < 14; D++) {
      let Se = D / 14,
        ie = o.x + (B.p.x - o.x) * Se,
        ce = o.z + (B.p.z - o.z) * Se;
      if (ie > xe && ie < Re && ce > ge && ce < Pe) return !0;
    }
    return !1;
  };
  function Z() {
    let B = null,
      xe = 1e9,
      Re = Math.cos(o.yaw) * Math.cos(o.pit),
      ge = Math.sin(o.pit),
      Pe = Math.sin(o.yaw) * Math.cos(o.pit);
    for (let D of Q) {
      let Se = D.p.x - o.x,
        ie = D.p.y - o.h,
        ce = D.p.z - o.z,
        W = Math.hypot(Se, ce),
        z = Math.hypot(W, ie);
      if (W > D.r || me(D)) continue;
      let ye = Math.acos(k_Z0((Se * Re + ie * ge + ce * Pe) / z, -1, 1)),
        be = ye + W * 0.12;
      ye < 0.62 && be < xe && ((xe = be), (B = D));
    }
    X = B;
    let _e = a('fpA');
    B
      ? (_e.dataset.k != B.id + B.n && ((_e.dataset.k = B.id + B.n), (_e.textContent = B.n)), _e.classList.add('on'))
      : _e.classList.remove('on');
  }
  let F = B => {
    if (!B) return;
    P = null;
    let xe = B.p.x - o.x,
      Re = B.p.z - o.z;
    (i(/motor|lata|porta|roda/.test(B.id) ? 'solta' : 'encaixa'), B.f());
  };
  a('fpA').onclick = () => {
    J && X && t.livre() && F(X);
  };
  let P = null,
    I = 0.3,
    w = k_aA,
    U = k_iA,
    V = 0,
    k = 0,
    q = (B, xe) => [k_Z0(Math.floor((B - w) / I), 0, V - 1), k_Z0(Math.floor((xe - U) / I), 0, k - 1)],
    K = (B, xe) => [w + (B + 0.5) * I, U + (xe + 0.5) * I];
  function Y(B, xe, Re) {
    E = S();
    let ge = t.patio.mt;
    ((w = ge ? k_Kr[0] : k_aA),
      (U = ge ? k_Kr[2] : k_iA),
      (V = Math.ceil((k_Tv + 0.1 - w) / I)),
      (k = Math.ceil(((ge ? k_Kr[3] : k_d6) - U) / I)));
    let Pe = new Uint8Array(V * k);
    for (let We = 0; We < k; We++)
      for (let qe = 0; qe < V; qe++) {
        let [Ce, tt] = K(qe, We);
        Pe[We * V + qe] = O(Ce, tt, k_Rv + 0.03) ? 0 : 1;
      }
    let _e = -1,
      D = 1e9;
    for (let We = 0; We < Pe.length; We++)
      if (Pe[We]) {
        let [qe, Ce] = K(We % V, (We / V) | 0),
          tt = Math.hypot(qe - B, Ce - xe);
        tt < D && ((D = tt), (_e = We));
      }
    let [Se, ie] = q(o.x, o.z),
      ce = ie * V + Se;
    if (!Pe[ce]) {
      let We = 1e9;
      for (let qe = 0; qe < Pe.length; qe++)
        if (Pe[qe]) {
          let [Ce, tt] = K(qe % V, (qe / V) | 0),
            ft = Math.hypot(Ce - o.x, tt - o.z);
          ft < We && ((We = ft), (ce = qe));
        }
    }
    let W = new Int32Array(V * k).fill(-1),
      z = [ce];
    W[ce] = ce;
    for (let We = 0; We < z.length; We++) {
      let qe = z[We];
      if (qe == _e) break;
      let Ce = qe % V,
        tt = (qe / V) | 0;
      for (let [ft, Rt] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
        [1, 1],
        [1, -1],
        [-1, 1],
        [-1, -1],
      ]) {
        let St = Ce + ft,
          Nt = tt + Rt;
        if (St < 0 || Nt < 0 || St >= V || Nt >= k) continue;
        let rn = Nt * V + St;
        W[rn] >= 0 || !Pe[rn] || (ft && Rt && (!Pe[tt * V + St] || !Pe[Nt * V + Ce])) || ((W[rn] = qe), z.push(rn));
      }
    }
    if (W[_e] < 0) {
      P = null;
      return;
    }
    let ye = [];
    for (let We = _e; We != ce; We = W[We]) ye.unshift(K(We % V, (We / V) | 0));
    let be = [],
      Fe = [o.x, o.z],
      Ze = 0;
    for (; Ze < ye.length;) {
      let We = Ze;
      for (let qe = ye.length - 1; qe > Ze; qe--) {
        let Ce = 1,
          tt = Math.ceil(Math.hypot(ye[qe][0] - Fe[0], ye[qe][1] - Fe[1]) / 0.15);
        for (let ft = 1; ft < tt; ft++)
          if (O(Fe[0] + ((ye[qe][0] - Fe[0]) * ft) / tt, Fe[1] + ((ye[qe][1] - Fe[1]) * ft) / tt, k_Rv + 0.02)) {
            Ce = 0;
            break;
          }
        if (Ce) {
          We = qe;
          break;
        }
      }
      (be.push(ye[We]), (Fe = ye[We]), (Ze = We + 1));
    }
    P = { l: be, p: Re, t: 0 };
  }
  function fe(B) {
    let xe = o.x - B.p.x,
      Re = o.z - B.p.z;
    if (B.px != null) return Y(B.px, B.pz, B);
    if (/lata|roda|porta/.test(B.id))
      return Y(B.p.x + (B.id == 'porta' ? 0.1 : 0), B.p.z + Math.sign(B.p.z) * (B.id == 'lata' ? 1.1 : 0.95), B);
    if (B.id == 'motor') return Y(B.p.x + Math.sign(B.p.x) * 1, B.p.z, B);
    let ge = Math.hypot(xe, Re) || 1,
      Pe = Math.min(1.35, B.r * 0.75);
    Y(B.p.x + (xe / ge) * Pe, B.p.z + (Re / ge) * Pe, B);
  }
  let J = 0,
    de = null,
    Te = null,
    ze = new Set(),
    rt = 0,
    Ee = 0,
    pe = 0,
    Ue = 0,
    He = a('fpj');
  function Ve(B) {
    if (!J || !t.livre()) return;
    let xe = innerWidth,
      Re = B.pointerType == 'mouse';
    if (((pe = 0), !Re && !de && B.clientX < xe * 0.45 && B.clientY > innerHeight * 0.35)) {
      de = { id: B.pointerId, x: B.clientX, y: B.clientY, t: performance.now(), m: 0 };
      return;
    }
    Te || (Te = { id: B.pointerId, x: B.clientX, y: B.clientY, t: performance.now(), m: 0 });
  }
  function Ne(B) {
    if (de && B.pointerId == de.id) {
      let xe = B.clientX - de.x,
        Re = B.clientY - de.y,
        ge = Math.hypot(xe, Re);
      if (((de.m = Math.max(de.m, ge)), de.m > 8)) {
        ((He.style.display = 'block'), (He.style.transform = `translate(${de.x}px,${de.y}px)`));
        let Pe = 52;
        (ge > Pe && ((xe *= Pe / ge), (Re *= Pe / ge)),
          (He.firstChild.style.transform = `translate(${xe}px,${Re}px)`),
          (rt = xe / Pe),
          (Ee = Re / Pe),
          (P = null));
      }
      return;
    }
    if (Te && B.pointerId == Te.id) {
      let xe = B.clientX - Te.x,
        Re = B.clientY - Te.y;
      if (((Te.x = B.clientX), (Te.y = B.clientY), (Te.m += Math.abs(xe) + Math.abs(Re)), Te.m > 7)) {
        let ge = B.pointerType == 'mouse' ? 0.0036 : 0.0058;
        ((o.yaw += xe * ge), (o.pit = k_Z0(o.pit - Re * ge * 0.85, -1.15, 0.8)), P && (P.olha = 0));
      }
    }
  }
  function Qe(B) {
    let xe = de && B.pointerId == de.id ? de : Te && B.pointerId == Te.id ? Te : null;
    if (!xe) return;
    let Re = B.type == 'pointerup' && xe.m < 9 && performance.now() - xe.t < 450;
    (xe === de ? ((de = null), (rt = Ee = 0), (He.style.display = 'none')) : (Te = null), Re && J && t.livre() && Oe(B.clientX, B.clientY));
  }
  let et = new THREE.Raycaster(),
    ue = new THREE.Plane(new k_f6(0, 1, 0), 0),
    te = new THREE.Vector2();
  function Oe(B, xe) {
    if (X && Math.hypot(X.sx - B, X.sy - xe) < 90) return F(X);
    let Re = null,
      ge = 70;
    if (
      (Q.forEach((_e, D) => {
        if (_e.sx < -900 || oe[D].style.display == 'none') return;
        let Se = Math.hypot(_e.sx - B, _e.sy - xe);
        Se < ge && ((ge = Se), (Re = _e));
      }),
      Re)
    ) {
      if (Re.d <= Re.r) return F(Re);
      fe(Re);
      return;
    }
    (te.set((B / innerWidth) * 2 - 1, 1 - (xe / innerHeight) * 2), et.setFromCamera(te, t.cam));
    let Pe = new k_f6();
    if (et.ray.intersectPlane(ue, Pe) && Math.hypot(Pe.x - o.x, Pe.z - o.z) < (o.x < -9 ? 26 : 16)) {
      if (y) {
        let _e = et.intersectObject(t.car.userData.body, !1)[0];
        if (_e) {
          Pe.copy(_e.point);
          let D = Q.filter(Se => /motor|lata|roda|porta/.test(Se.id) && !me(Se)).sort(
            (Se, ie) => Se.p.distanceTo(Pe) - ie.p.distanceTo(Pe),
          )[0];
          if (D) {
            (fe(D), P && ((P.p = null), (P.v = D)));
            return;
          }
        }
      }
      Y(Pe.x, Pe.z, null);
    }
  }
  let Ye = { KeyW: 'f', ArrowUp: 'f', KeyS: 't', ArrowDown: 't', KeyA: 'e', KeyD: 'd', ArrowLeft: 'ge', ArrowRight: 'gd' };
  (addEventListener('keydown', B => {
    /INPUT|TEXTAREA/.test(B.target.tagName) ||
      !J ||
      !t.livre() ||
      (Ye[B.code] && (ze.add(Ye[B.code]), (P = null), B.preventDefault()),
      (B.code == 'KeyE' || B.code == 'Enter') && !B.repeat && X && (B.preventDefault(), F(X)));
  }),
    addEventListener('keyup', B => ze.delete(Ye[B.code])),
    addEventListener('blur', () => ze.clear()));
  function H(B) {
    let xe = innerWidth,
      Re = innerHeight,
      ge = 0,
      Pe = 0,
      _e = 2.5,
      D = t.livre();
    (D || ((de = Te = null), (rt = Ee = 0), ze.clear()), ze.has('ge') && (o.yaw -= B * 2), ze.has('gd') && (o.yaw += B * 2));
    let Se = -Ee + (ze.has('f') ? 1 : 0) - (ze.has('t') ? 1 : 0),
      ie = rt + (ze.has('d') ? 1 : 0) - (ze.has('e') ? 1 : 0),
      ce = Math.hypot(Se, ie);
    if ((ce > 1 && ((Se /= ce), (ie /= ce)), Se || ie)) {
      let qe = Math.cos(o.yaw),
        Ce = Math.sin(o.yaw);
      ((ge = (qe * Se - Ce * ie) * _e), (Pe = (Ce * Se + qe * ie) * _e));
    } else if (P && D) {
      P.t += B;
      let qe = P.l[0],
        Ce = P.p || P.v;
      if (!qe || P.t > 22) {
        let tt = Ce;
        if (tt) {
          let ft = Math.atan2(tt.p.z - o.z, tt.p.x - o.x),
            Rt = Math.atan2(tt.p.y - o.h, Math.hypot(tt.p.x - o.x, tt.p.z - o.z)),
            St = k_aE(ft, o.yaw);
          if (((o.yaw += St * Math.min(1, B * 9)), (o.pit += (Rt - o.pit) * Math.min(1, B * 9)), Math.abs(St) < 0.12 || P.t > 23)) {
            let Nt = P.p;
            ((P = null), Nt && F(Nt));
          }
        } else P = null;
      } else {
        let tt = qe[0] - o.x,
          ft = qe[1] - o.z,
          Rt = Math.hypot(tt, ft);
        if (Rt < 0.16) P.l.shift();
        else if (((ge = (tt / Rt) * 3.1), (Pe = (ft / Rt) * 3.1), P.olha !== 0)) {
          let St = P.l.length < 2 && Ce ? Math.atan2(Ce.p.z - o.z, Ce.p.x - o.x) : Math.atan2(ft, tt);
          ((o.yaw += k_aE(St, o.yaw) * Math.min(1, B * 4.5)), (o.pit += (-0.12 - o.pit) * Math.min(1, B * 2)));
        }
      }
    }
    let W = 1 - Math.exp(-B * 11);
    ((o.vx += (ge - o.vx) * W), (o.vz += (Pe - o.vz) * W));
    let z = o.x,
      ye = o.z,
      be = o.x + o.vx * B,
      Fe = o.z + o.vz * B;
    (O(be, o.z) && (be = o.x), (o.x = be), O(o.x, Fe) && (Fe = o.z), (o.z = Fe));
    {
      let qe = C();
      (qe && (o.z += (qe.z - o.z) * Math.min(1, B * 7)), (o.h += (k_iE - N(o.x, o.z) - o.h) * Math.min(1, B * 9)));
    }
    let Ze = Math.hypot(o.x - z, o.z - ye) / Math.max(B, 0.001);
    o.bob += (k_Z0(Ze / 2.4, 0, 1) - o.bob) * Math.min(1, B * 8);
    let We = o.ph;
    ((o.ph += Ze * B * 4.1), o.bob > 0.25 && Math.floor(o.ph / k_Oi) != Math.floor(We / k_Oi) && i('pisa'));
    for (let qe of x) mexePessoa(qe, B, o.x, o.z);
  }
  return {
    cxs: l,
    fora(B) {
      g && (g.visible = !B);
    },
    entra(B) {
      (r.add(B), x.push(B));
    },
    sai: B => M(B),
    get fundo() {
      return s;
    },
    P: o,
    G: r,
    atualiza: T,
    pontos: Ae,
    passo: H,
    marcas: $,
    escolhe: Z,
    baixa: Ve,
    move: Ne,
    sobe: Qe,
    vaiAte: Y,
    irPara: fe,
    age: F,
    get pts() {
      return Q;
    },
    get alvo() {
      return X;
    },
    get rota() {
      return P;
    },
    posa() {
      g && v && (g.position.set(v.t - 0.35, 0, v.w + 0.75), (g.rotation.y = -1), (g.userData.y0 = -1), (g.userData.pe = 0));
    },
    gente(B) {
      for (let xe of x) xe.visible = B;
    },
    vivos(B) {
      for (let xe of x) mexePessoa(xe, B, o.x, o.z);
    },
    liga(B) {
      ((J = B),
        Me.classList.toggle('anda', !!B),
        B || ((de = Te = null), (rt = Ee = 0), (He.style.display = 'none'), (P = null), ze.clear(), (o.vx = o.vz = 0), (o.bob = 0)));
    },
    lados(B) {
      Me.classList.toggle('lado', !!B);
    },
    chega(B, xe, Re, ge) {
      ((E = S()),
        ge ||
          (o.x > k_aA && o.x < k_jv && o.z > k_iA && o.z < k_d6
            ? ((B = k_Z0(B, k_aA + 0.45, k_jv - 0.45)), (xe = k_Z0(xe, k_iA + 0.45, k_d6 - 0.45)))
            : t.patio.mt &&
              o.x > k_Kr[0] &&
              o.x < k_Kr[1] &&
              o.z > k_Kr[2] &&
              o.z < k_Kr[3] &&
              ((B = k_Z0(B, k_Kr[0] + 0.45, k_Kr[1] - 0.45)), (xe = k_Z0(xe, k_Kr[2] + 0.45, k_Kr[3] - 0.45)))));
      {
        let Pe = o.h < 1 && j().find(_e => Math.abs(xe - _e.z) < 0.9 && B > _e.x0 - 1 && B < _e.x1 + 4);
        if (Pe) ((B = k_Z0(B, Pe.x0 + 2.4, Pe.x1 - 0.45)), (xe = Pe.z));
        else {
          let _e = j().find(D => B > D.x0 + 1.9 && B < D.x1 + 0.3 && Math.abs(xe - D.z) < 0.85);
          _e && (xe = _e.z + (o.z < _e.z ? -1 : 1) * 0.95);
        }
      }
      ((o.x = B), (o.z = xe), O(o.x, o.z) && ne(), (o.yaw = Re), (o.pit = -0.16));
    },
    camera(B) {
      let xe = o.bob;
      B.position.set(
        o.x - Math.sin(o.yaw) * Math.cos(o.ph) * 0.016 * xe,
        o.h + Math.abs(Math.sin(o.ph)) * 0.034 * xe - 0.017 * xe,
        o.z + Math.cos(o.yaw) * Math.cos(o.ph) * 0.016 * xe,
      );
      let Re = Math.cos(o.pit);
      B.lookAt(B.position.x + Math.cos(o.yaw) * Re, B.position.y + Math.sin(o.pit), B.position.z + Math.sin(o.yaw) * Re);
    },
  };
}

export { criaPessoaEu };

import { LEVE, MAX } from './leve.js';
import * as THREE from 'three';
import { k_Ar } from './gente.js';

let k_WI = `
float dH(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float dN(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(dH(i),dH(i+vec3(1,0,0)),f.x),mix(dH(i+vec3(0,1,0)),dH(i+vec3(1,1,0)),f.x),f.y),mix(mix(dH(i+vec3(0,0,1)),dH(i+vec3(1,0,1)),f.x),mix(dH(i+vec3(0,1,1)),dH(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
let k_Fa = true; // jogo de celular: sempre no modo leve e com textos de toque
let k_BS = new THREE.TextureLoader();
let k_pv = {};
let k_bv = {};
function k_v0(t, e) {
  if (k_pv[t]) return k_pv[t];
  k_bv[t] = { value: 0 };
  let n = k_BS.load('tx_' + t, () => {
    k_bv[t].value = 1;
  });
  return (
    (n.wrapS = n.wrapT = THREE.RepeatWrapping),
    (n.anisotropy = LEVE ? 2 : 8),
    e && (n.colorSpace = THREE.SRGBColorSpace),
    (k_pv[t] = n)
  );
}
function k_vv(t, e) {
  let n = k_BS.load('tx_' + t, () => e(n));
  return ((n.mapping = THREE.EquirectangularReflectionMapping), (n.colorSpace = THREE.SRGBColorSpace), n);
}
function sujaMaterial(
  t,
  {
    esc: e = 1.3,
    forca: n = 0.16,
    sujo: a = 0.35,
    alt: i = 1.1,
    chao: r = 0,
    rug: o = 0.12,
    tex: s = null,
    tam: c = 1.5,
    k: l = 1,
    kn: d = 1,
    plano: u = 0,
    cor: f = 0,
  } = {},
) {
  let m = { dE: { value: e }, dF: { value: n }, dS: { value: a }, dA: { value: i }, dC: { value: r }, dR: { value: o } };
  return (
    s &&
      ((t.defines = { ...t.defines, DTX: '' }),
      k_Fa && (t.defines.DLV = ''),
      u && (t.defines.DPL = ''),
      f && (t.defines.DCO = ''),
      Object.assign(m, {
        tD: { value: k_v0(s + '.webp') },
        // no celular o relevo nao e lido pela placa: nem baixa
        tN: { value: k_Fa ? null : k_v0(s + '_n.webp') },
        dT: { value: 1 / c },
        dK: { value: l },
        dKn: { value: d },
        dOn: k_bv[s + '.webp'],
      })),
    k_Fa && (t.defines = { ...t.defines, DCE: '', ...(!t.isMeshPhysicalMaterial && !t.normalMap && t.roughness >= 0.7 && t.metalness < 0.3 ? { FOSCO: '' } : {}) }),
    (t.onBeforeCompile = h => {
      (Object.assign(h.uniforms, m),
        (h.vertexShader = h.vertexShader
          .replace(
            '#include <common>',
            `#include <common>
varying vec3 vDw,vDn;`,
          )
          .replace(
            '#include <defaultnormal_vertex>',
            `#include <defaultnormal_vertex>
#ifdef USE_INSTANCING
vDn=mat3(modelMatrix)*(mat3(instanceMatrix)*objectNormal);
#else
vDn=mat3(modelMatrix)*objectNormal;
#endif`,
          )
          .replace(
            '#include <project_vertex>',
            `#include <project_vertex>
{vec4 dw=vec4(transformed,1.);
#ifdef USE_INSTANCING
dw=instanceMatrix*dw;
#endif
vDw=(modelMatrix*dw).xyz;}`,
          )),
        (h.fragmentShader = h.fragmentShader
          .replace(
            '#include <common>',
            `#include <common>
varying vec3 vDw,vDn;uniform float dE,dF,dS,dA,dC,dR;float dMk;
#ifdef DTX
uniform sampler2D tD,tN;uniform float dT,dK,dKn,dOn;
#endif` + k_WI,
          )
          .replace(
            '#include <color_fragment>',
            `#include <color_fragment>
#ifdef DTX
{vec3 p=vDw*dT;
#ifdef DPL
#ifdef DLV
vec3 c=texture2D(tD,p.xz).rgb;
#else
vec3 c=texture2D(tD,p.xz).rgb*.62+texture2D(tD,p.zx*.231+.37).rgb*.38;
#endif
#elif defined(DLV)
vec3 w=abs(vDn);vec3 c=texture2D(tD,w.y>w.x&&w.y>w.z?p.xz:w.x>w.z?p.zy:p.xy).rgb;
#else
vec3 w=abs(normalize(vDn));w=w*w;w=w*w;w/=(w.x+w.y+w.z);vec3 c=texture2D(tD,p.zy).rgb*w.x+texture2D(tD,p.xz).rgb*w.y+texture2D(tD,p.xy).rgb*w.z;
#endif
#ifdef DCO
diffuseColor.rgb=mix(diffuseColor.rgb,pow(c,vec3(2.2)),dK*dOn);
#else
diffuseColor.rgb*=mix(vec3(1.),c*2.,dK*dOn);
#endif
dMk=mix(.5,dot(c,vec3(.3333)),dOn);}
#elif defined(DCE)
{dMk=dN(vDw*dE*1.7);diffuseColor.rgb*=1.-dF+dF*2.*dMk;}
#else
{float a=dN(vDw*dE),b=dN(vDw*dE*4.3+7.),c=dN(vDw*vec3(dE*9.,dE*1.2,dE*9.)+3.);dMk=a*.6+b*.4;diffuseColor.rgb*=1.-dF+dF*2.*(dMk*.75+c*.25);}
#endif
{float h=clamp(1.-(vDw.y-dC)/dA,0.,1.);h=h*h*(.1+1.8*dMk);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.50,.46,.40),clamp(h*dS,0.,.8));}`,
          )
          .replace(
            '#include <roughnessmap_fragment>',
            `#include <roughnessmap_fragment>
roughnessFactor=clamp(roughnessFactor+(dMk-.5)*dR*2.,.04,1.);`,
          )
          .replace(
            '#include <normal_fragment_maps>',
            `#include <normal_fragment_maps>
#if defined(DTX)&&!defined(DLV)
{vec3 p=vDw*dT,o;
#ifdef DPL
vec2 t=(texture2D(tN,p.xz).xy*2.-1.)*.7+(texture2D(tN,p.zx*.231+.37).xy*2.-1.)*.5;o=vec3(t.x,0.,t.y);
#else
vec3 w=abs(normalize(vDn));w=w*w;w=w*w;w/=(w.x+w.y+w.z);vec2 a=texture2D(tN,p.zy).xy*2.-1.,b=texture2D(tN,p.xz).xy*2.-1.,c=texture2D(tN,p.xy).xy*2.-1.;o=vec3(0.,a.y,a.x)*w.x+vec3(b.x,0.,b.y)*w.y+vec3(c.x,c.y,0.)*w.z;
#endif
normal=normalize(normal+mat3(viewMatrix)*o*(dKn*dOn));}
#endif`,
          )));
    }),
    (t.customProgramCacheKey = () => 'det' + (s ? 1 : 0) + (u ? 1 : 0) + (f ? 1 : 0) + (k_Fa ? 1 : 0)),
    (t.needsUpdate = !0),
    t
  );
}
function k_xv(t, e, n = 2) {
  let a = document.createElement('canvas');
  a.width = a.height = t;
  let i = a.getContext('2d', { willReadFrequently: !0 });
  ((i.fillStyle = '#808080'), i.fillRect(0, 0, t, t), e(i, t));
  let r = i.getImageData(0, 0, t, t).data,
    o = i.createImageData(t, t),
    s = o.data,
    c = (d, u) => r[(((u + t) % t) * t + ((d + t) % t)) * 4] / 255;
  for (let d = 0; d < t; d++)
    for (let u = 0; u < t; u++) {
      let f = (c(u + 1, d) - c(u - 1, d)) * n,
        m = (c(u, d + 1) - c(u, d - 1)) * n,
        h = Math.hypot(f, m, 1),
        p = (d * t + u) * 4;
      ((s[p] = ((-f / h) * 0.5 + 0.5) * 255),
        (s[p + 1] = ((m / h) * 0.5 + 0.5) * 255),
        (s[p + 2] = ((1 / h) * 0.5 + 0.5) * 255),
        (s[p + 3] = 255));
    }
  i.putImageData(o, 0, 0);
  let l = new THREE.CanvasTexture(a);
  return ((l.wrapS = l.wrapT = THREE.RepeatWrapping), (l.anisotropy = 4), l);
}
let k_VS = (t, e, n, a = 0.5) => {
  for (let i = 0; i < n; i++) {
    let r = k_Ar() < 0.5 ? 40 : 215;
    ((t.fillStyle = `rgba(${r},${r},${r},${k_Ar() * a})`), t.fillRect(k_Ar() * e, k_Ar() * e, 1 + k_Ar() * 2.5, 1 + k_Ar() * 2.5));
  }
};
let k_Bu = {};
function k_o6(t, e, n = 4) {
  let a =
    k_Bu['p' + n] ||
    (k_Bu['p' + n] = k_xv(
      512,
      (i, r) => {
        (k_VS(i, r, 9e3, 0.55), (i.strokeStyle = '#3a3a3a'), (i.lineWidth = 1.2));
        for (let o = 0; o < 7; o++) {
          let s = k_Ar() * r,
            c = k_Ar() * r;
          (i.beginPath(), i.moveTo(s, c));
          for (let l = 0; l < 9; l++) ((s += (k_Ar() - 0.5) * 60), (c += (k_Ar() - 0.5) * 60), i.lineTo(s, c));
          i.stroke();
        }
        ((i.strokeStyle = '#1c1c1c'), (i.lineWidth = 3));
        for (let o = 0; o < n; o++) {
          let s = (o * r) / n;
          (i.beginPath(), i.moveTo(s, 0), i.lineTo(s, r), i.moveTo(0, s), i.lineTo(r, s), i.stroke());
        }
      },
      2.2,
    )).clone();
  (a.repeat.set(e, e), (a.needsUpdate = !0), (t.normalMap = a), (t.normalScale = new THREE.Vector2(0.7, 0.7)), (t.needsUpdate = !0));
}
function k_HS(t, e = 9, n = 2.3) {
  let a = (
    k_Bu.w ||
    (k_Bu.w = k_xv(
      512,
      (i, r) => {
        (k_VS(i, r, 5e3, 0.35), (i.strokeStyle = '#585858'), (i.lineWidth = 2.5));
        for (let o = 0; o < 16; o++) {
          let s = o * 32;
          (i.beginPath(), i.moveTo(0, s), i.lineTo(r, s), i.stroke());
          for (let c = 0; c < 5; c++) {
            let l = c * 102.4 + (o % 2 ? 51 : 0);
            (i.beginPath(), i.moveTo(l, s), i.lineTo(l, s + 32), i.stroke());
          }
        }
      },
      1.6,
    ))
  ).clone();
  (a.repeat.set(e, n), (a.needsUpdate = !0), (t.normalMap = a), (t.normalScale = new THREE.Vector2(0.55, 0.55)), (t.needsUpdate = !0));
}
function k_GS(t, e = 26, n = 1) {
  let a = (
    k_Bu.t ||
    (k_Bu.t = k_xv(
      256,
      (i, r) => {
        for (let o = 0; o < r; o++) {
          let s = (128 + Math.sin((o / r) * Math.PI * 8) * 110) | 0;
          ((i.fillStyle = `rgb(${s},${s},${s})`), i.fillRect(o, 0, 1, r));
        }
      },
      1.4,
    ))
  ).clone();
  (a.repeat.set(e, n),
    (a.needsUpdate = !0),
    (t.normalMap = a),
    t.color.set('#59605e'),
    (t.roughness = 0.55),
    (t.metalness = 0.55),
    (t.needsUpdate = !0));
}
let k_Av = null;
function k_zI() {
  if (k_Av) return k_Av;
  let t = (l => () => (
      (l = Math.imul(l ^ (l >>> 15), 2246822507) ^ Math.imul(l ^ (l >>> 13), 3266489909)),
      ((l ^= l >>> 16) >>> 0) / 4294967296
    ))(77),
    e = [],
    n = [],
    a = [],
    i = [],
    r = k_Fa ? 10 : 15;
  for (let l = 0; l < r; l++) {
    let d = t() * 6.283,
      u = Math.acos(1 - t() * 1.25),
      f = 0.55 + t() * 0.75,
      m = Math.sin(u) * Math.cos(d) * f * 1.25,
      h = Math.cos(u) * f * 0.95 + 0.1,
      p = Math.sin(u) * Math.sin(d) * f * 1.25,
      A = (k_Fa ? 1.4 : 1.2) + t() * 0.5,
      g = t() * 6.283,
      b = (t() - 0.5) * 1.5,
      _ = new THREE.Vector3(Math.cos(g), 0, Math.sin(g)).multiplyScalar(A),
      x = new THREE.Vector3(-Math.sin(g) * Math.sin(b), Math.cos(b), Math.cos(g) * Math.sin(b)).multiplyScalar(A),
      M = new THREE.Vector3(m, h + 0.7, p).normalize(),
      y = 0.55 + (0.45 * (h + 1)) / 2 + t() * 0.12,
      v = t() < 0.5 ? 1 : 0,
      T = [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([S, E]) => [m + _.x * S + x.x * E, h + _.y * S + x.y * E, p + _.z * S + x.z * E, v ? (1 - S) / 2 : (S + 1) / 2, (E + 1) / 2]);
    for (let S of [
      [0, 1, 2, 0, 2, 3],
      [0, 2, 1, 0, 3, 2],
    ])
      for (let E of S) (e.push(T[E][0], T[E][1], T[E][2]), n.push(M.x, M.y, M.z), a.push(T[E][3], T[E][4]), i.push(y * 0.86, y, y * 0.8));
  }
  let o = new THREE.BufferGeometry();
  (o.setAttribute('position', new THREE.Float32BufferAttribute(e, 3)),
    o.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)),
    o.setAttribute('uv', new THREE.Float32BufferAttribute(a, 2)),
    o.setAttribute('color', new THREE.Float32BufferAttribute(i, 3)));
  let s = k_v0('folhas.webp', 1),
    c = new THREE.CylinderGeometry(0.09, 0.2, 2.6, 6, 2);
  {
    let l = c.attributes.position;
    for (let d = 0; d < l.count; d++) {
      let u = l.getY(d);
      (l.setX(d, l.getX(d) + Math.sin(u * 2.1) * 0.05), l.setZ(d, l.getZ(d) + Math.cos(u * 1.7) * 0.05));
    }
    c.computeVertexNormals();
  }
  return (k_Av = {
    g: o,
    tg: c,
    R2: t,
    mt: new THREE.MeshStandardMaterial({ map: s, alphaTest: 0.42, vertexColors: !0, roughness: 0.9 }),
    dp: new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: s, alphaTest: 0.42 }),
    mtr: new THREE.MeshStandardMaterial({ color: '#4f3f31', roughness: 0.95 }),
  });
}
function k_WS(t, e = 0) {
  let n = k_zI(),
    a = new THREE.InstancedMesh(n.g, n.mt, t.length),
    i = new THREE.InstancedMesh(n.tg, n.mtr, t.length),
    r = new THREE.Object3D();
  ((a.customDepthMaterial = n.dp),
    t.forEach(([s, c, l, d = 0], u) => {
      let f = e;
      ((e = f + d),
        r.position.set(s, e + 1.3 * l, c),
        r.scale.setScalar(l),
        (r.rotation.y = n.R2() * 6.283),
        r.updateMatrix(),
        i.setMatrixAt(u, r.matrix),
        (r.position.y = e + 3.05 * l),
        r.scale.set(l * 1.25, l * 1.2, l * 1.25),
        r.updateMatrix(),
        a.setMatrixAt(u, r.matrix),
        (e = f));
    }),
    (a.castShadow = !0),
    (i.castShadow = !k_Fa),
    (a.receiveShadow = !0),
    a.computeBoundingSphere(),
    i.computeBoundingSphere());
  let o = new THREE.Group();
  return (o.add(a, i), o);
}
function k_zS(t, e) {
  let n = new THREE.Scene(),
    a = e(64, 256, (o, s, c) => {
      let l = o.createLinearGradient(0, 0, 0, c);
      (l.addColorStop(0, '#3f7fb5'),
        l.addColorStop(0.42, '#9cc4dc'),
        l.addColorStop(0.5, '#e6e8dc'),
        l.addColorStop(0.52, '#7d8466'),
        l.addColorStop(1, '#4a4a3c'),
        (o.fillStyle = l),
        o.fillRect(0, 0, s, c));
    });
  n.add(new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), new THREE.MeshBasicMaterial({ map: a, side: THREE.BackSide })));
  let i = new THREE.Mesh(new THREE.SphereGeometry(4, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(30, 27, 22) }));
  (i.position.set(-25, 38, 18), n.add(i));
  let r = t.fromScene(n, 0.03).texture;
  return (a.dispose(), r);
}
let k_DS = (141 * Math.PI) / 180;
let k_mv = (25 * Math.PI) / 180;
let k_gv = new THREE.Vector3(Math.cos(k_mv) * Math.cos(k_DS), Math.sin(k_mv), Math.cos(k_mv) * Math.sin(k_DS));
function luzGalpao(t, e = []) {
  let n = new THREE.DirectionalLight('#ffe9c9', LEVE ? 1.3 : 3);
  ((n.castShadow = !LEVE), n.shadow.mapSize.set(MAX ? 4096 : 1024, MAX ? 4096 : 1024));
  {
    let o = n.shadow.camera;
    ((o.left = o.bottom = MAX ? -62 : -30), (o.right = o.top = MAX ? 62 : 30), (o.near = 1), (o.far = 260));
  }
  ((n.shadow.bias = -6e-4), (n.shadow.normalBias = 0.06), (n.shadow.radius = 2.5), (n.shadow.autoUpdate = !1));
  let a = new THREE.HemisphereLight('#bcd3ea', '#5f6a45', 0.5);
  t.add(n, n.target, a);
  let i = 0,
    r = e.map(o => o.intensity);
  return {
    sun: n,
    hemi: a,
    parado: 0, // na estrada nao desenha sombra
    dentro: e,
    passo(o, s, c, l) {
      let d = Math.min(1, o * 3);
      ((a.intensity += ((c ? 0.6 : 0.5) - a.intensity) * d),
        e.forEach((m, h) => (m.intensity += (r[h] * (c ? 0.12 : 1) - m.intensity) * d)));
      let u = Math.round(s.position.x / 2) * 2,
        f = Math.round(s.position.z / 2) * 2,
        y = MAX ? Math.round(s.position.y / 2) * 2 : 0;
      (n.target.position.set(u, y, f),
        n.position.set(u + k_gv.x * 130, y + k_gv.y * 130, f + k_gv.z * 130),
        n.target.updateMatrixWorld(),
        this.parado || i++ % (l ? (MAX ? 1 : 3) : k_Fa ? 30 : 6) == 0 && (n.shadow.needsUpdate = !0));
    },
  };
}
function criaSombraAmb() {
  let t = null,
    e = {},
    n = 2,
    a = 0;
  function i(o) {
    if (t === o) return;
    t = o;
    let s = t.sampleRate,
      c = t.createBuffer(1, s * 4, s),
      l = c.getChannelData(0),
      d = 0;
    for (let p = 0; p < l.length; p++) ((d = d * 0.985 + (k_Ar() * 2 - 1) * 0.12), (l[p] = d));
    for (let p = 0; p < 2e3; p++) {
      let A = p / 2e3;
      l[l.length - 2e3 + p] = l[l.length - 2e3 + p] * (1 - A) + l[p] * A;
    }
    let u = (p, A, g) => {
      let b = t.createBufferSource();
      ((b.buffer = c), (b.loop = !0), (b.playbackRate.value = 0.8 + k_Ar() * 0.4));
      let _ = t.createBiquadFilter();
      ((_.type = p), (_.frequency.value = A), (_.Q.value = g));
      let x = t.createGain();
      return ((x.gain.value = 0), b.connect(_), _.connect(x), x.connect(t.destination), b.start(), { gn: x, fl: _ });
    };
    ((e.sala = u('lowpass', 170, 0.5)), (e.vento = u('bandpass', 520, 0.5)), (e.rod = u('lowpass', 700, 0.3)));
    let f = t.createOscillator(),
      m = t.createGain(),
      h = t.createBiquadFilter();
    ((f.type = 'sawtooth'),
      (f.frequency.value = 120),
      (h.type = 'bandpass'),
      (h.frequency.value = 240),
      (h.Q.value = 8),
      (m.gain.value = 0),
      f.connect(h),
      h.connect(m),
      m.connect(t.destination),
      f.start(),
      (e.luz = m));
  }
  function r() {
    let o = (2 + k_Ar() * 4) | 0,
      s = 2400 + k_Ar() * 1900,
      c = t.currentTime + 0.02,
      l = t.createGain(),
      d = t.createOscillator();
    ((l.gain.value = 0), d.connect(l), l.connect(t.destination));
    for (let u = 0; u < o; u++) {
      let f = c + u * (0.09 + k_Ar() * 0.05);
      (d.frequency.setValueAtTime(s * (1 + k_Ar() * 0.2), f),
        d.frequency.exponentialRampToValueAtTime(s * (0.7 + k_Ar() * 0.5), f + 0.06),
        l.gain.setValueAtTime(0, f),
        l.gain.linearRampToValueAtTime(0.016 * a, f + 0.012),
        l.gain.linearRampToValueAtTime(0, f + 0.07));
    }
    (d.start(c), d.stop(c + o * 0.15 + 0.1));
  }
  return {
    passo(o, s, c, l, d) {
      if (!(!s || s.state != 'running'))
        try {
          i(s);
          let u = d ? 0 : 1,
            f = t.currentTime;
          ((a += ((c ? 1 : 0) - a) * Math.min(1, o * 2)),
            e.sala.gn.gain.setTargetAtTime((1 - a) * 0.05 * u, f, 0.2),
            e.luz.gain.setTargetAtTime((1 - a) * 0.003 * u, f, 0.2),
            e.vento.gn.gain.setTargetAtTime(a * (0.03 + Math.min(0.09, l * 0.004)) * u, f, 0.2),
            e.vento.fl.frequency.setTargetAtTime(420 + l * 22, f, 0.3),
            e.rod.gn.gain.setTargetAtTime(Math.min(0.14, l * 0.006) * u, f, 0.15),
            c && u && (n -= o) < 0 && ((n = 1.5 + k_Ar() * 5), r()));
        } catch {}
    },
  };
}
let k_Kn = Math.PI;
let k_qo = [-8.75, -10.05, -11.35];
let k_bl = 0.52;
let k_mi = 0.85;
let k_pa = -13.15;
let k_no = {
  fria: { n: 'C\xE2mara fria' },
  gran: { n: 'Graneleira' },
  racao: { n: 'Graneleiro de ra\xE7\xE3o' },
  porc: { n: 'Porcadeiro' },
  frango: { n: 'Frangueiro' },
  side: { n: 'Sider' },
  tanq: { n: 'Tanque' },
  basc: { n: 'Basculante' },
};
let k_Hu = {
  rodo: { n: 'RODOPANORAMA', s: 'TRANSPORTES', c: '#1d4f8f', cab: '#1f5aa0', f: '800 FS "Arial Narrow","Avenir Next Condensed",Arial' },
};

export { k_Kn, k_bl, k_Hu, k_mi, k_pa, k_qo, k_Fa, criaSombraAmb, k_zS, k_vv, k_o6, sujaMaterial, k_HS, k_GS, luzGalpao, k_no, k_v0, k_WS };

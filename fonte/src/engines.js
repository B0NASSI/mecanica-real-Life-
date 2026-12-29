// Motores procedurais desmontáveis. Unidade: metro. Frente (polia) = +Z, Y para cima.
// Peças: group na identidade; geometria e parafusos no mesmo referencial do motor.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices, toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { DIESEL3D, PECAS_D, INFO_D } from './diesel3d.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const v = a => (a && a.isVector3 ? a.clone() : V(a[0], a[1], a[2]));
const UP = V(0, 1, 0), PI = Math.PI, TAU = PI * 2;
const quatDir = d => new THREE.Quaternion().setFromUnitVectors(UP, v(d).normalize());

/* ---------- materiais ---------- */
// ruído no espaço do objeto: textura de fundição, sujeira e variação de brilho, sem imagens
function ruido(m, esc, relevo, sujo) {
  m.userData.ruido = [esc, relevo, sujo];
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOb;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvOb=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vOb;
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
float nb=n3(vOb*28.+3.)*.65+n3(vOb*90.)*.35; float nf=n3(vOb*${esc.toFixed(1)});
diffuseColor.rgb*=1.-${sujo.toFixed(2)}*smoothstep(.35,.8,nb); diffuseColor.rgb*=.86+.24*nf;`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
roughnessFactor=clamp(roughnessFactor+((nb-.4)*.7+(nf-.5)*.9)*${Math.max(0, sujo - .08).toFixed(2)},.08,1.);`);
  };
  m.clone = function () { return ruido(THREE.MeshStandardMaterial.prototype.clone.call(this), esc, relevo, sujo); };
  m.customProgramCacheKey = () => 'r' + esc + '_' + relevo + '_' + sujo;
  return m;
}
export function clonarMat(m) {
  return m.clone();
}
// colmeia do radiador: tubos verticais e aletas finas desenhados no material
function colmeia(m) {
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOb;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOb=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vOb;')
      .replace('#include <color_fragment>', `#include <color_fragment>
float fx=vOb.x/.0105, fy=vOb.y/.0034+abs(fract(fx)-.5)*2.; float ax=clamp(1.5-fwidth(fx)*3.,0.,1.), ay=clamp(1.4-fwidth(fy)*3.5,0.,1.);
float tb=smoothstep(.36,.42,abs(fract(fx)-.5)), al=smoothstep(.2,.34,abs(fract(fy)-.5));
float k=mix(mix(.42,mix(.16,.7,al),ay),1.,tb); k=mix(.5,k,ax); diffuseColor.rgb*=k;`);
  };
  m.clone = function () { return colmeia(THREE.MeshStandardMaterial.prototype.clone.call(this)); };
  m.customProgramCacheKey = () => 'colmeia'; return m;
}
function mats(tipo) {
  const M = (color, metalness, roughness, o = {}) => new THREE.MeshStandardMaterial({ color, metalness, roughness, ...o });
  const DS = { side: THREE.DoubleSide };
  const inj = tipo === 'injet' || tipo === 'quatro' || tipo === 'mpi' || tipo === 'cinco', bloco = tipo === 'ohv' ? 0x39434a : tipo === 'ohc' ? 0x35393b : inj ? 0x2b2e31 : 0x163c6b;
  return {
    core: colmeia(M(inj ? 0xaeb2b4 : 0x6b5638, .75, .45)),
    alu: ruido(M(0x9fa1a0, .72, .5), 520, .0011, .22),
    aluEsc: ruido(M(0x8d8f8c, .68, .56), 520, .0012, .35),
    mag: ruido(M(0x7f807a, .6, .6), 480, .0013, .38),
    usin: M(0xd3d5d6, .95, .24),
    ferro: ruido(M(0x5b5854, .6, .68), 420, .0013, .35),
    pint: ruido(M(bloco, .12, .42), 380, .0011, .28),
    escape: ruido(M(0x6a5444, .5, .78), 420, .0012, .32),
    aco: M(0xa9adb0, .92, .32),
    acoEsc: M(0x55585b, .85, .42),
    zinco: M(0xc6b06a, .85, .36),
    cromo: M(0xf2f4f5, 1, .08),
    preto: ruido(M(0x131416, .25, .3, DS), 60, .0002, .12),
    chapa: ruido(M(0x1b1c1e, .3, .42, DS), 300, .0004, .2),
    borr: M(0x17181a, 0, .82),
    cabo: M(0x15161a, 0, .5),
    baq: M(0x1c1411, .02, .32),
    baqM: M(0x4a2415, .02, .35),
    plast: M(0x202225, 0, .55),
    plastC: M(0x8f9396, 0, .5),
    porc: M(0xf3f1ea, 0, .18),
    latao: M(0xc79a48, .9, .3),
    cobre: M(0xb8683a, .9, .32),
    escuro: M(0x0a0a0b, .1, .9),
    papel: M(0xd9b66a, 0, .9),
    filtroOl: M(inj ? 0xe9e9e4 : 0xd9621e, .1, .35),
    bob: M(tipo === 'boxer' ? 0x17191c : 0x1a1b1d, .4, .3),
    azul: M(0x1c4fa3, .1, .4), verm: M(0xb3231c, .05, .45), verde: M(0x2c8a4b, .05, .5), amar: M(0xe2b21d, .05, .5),
    branco: M(0xf7f7f2, 0, .6, { emissive: 0x555550 }),
  };
}

/* ---------- geometria ---------- */
const cyl = (r1, r2, h, s = 24, open = false) => (s = s < 10 ? s : Math.min(Math.max(r1, r2) < .01 ? 10 : 99, Math.ceil(s * .8)), new THREE.CylinderGeometry(r1, r2, h, s, 1, open));
const box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
// caixa chanfrada de 44 triângulos; normais de face nos cantos dão aparência arredondada
function rbox(x, y, z, r = .006) {
  r = Math.min(r, x / 2.05, y / 2.05, z / 2.05) * .8; const h = [x / 2, y / 2, z / 2], P = [], N = [], I = [], id = {};
  for (let e = 0; e < 3; e++) for (const s of [-1, 1]) for (const a of [-1, 1]) for (const b of [-1, 1]) {
    const q = [0, 0, 0], n = [0, 0, 0], u = (e + 1) % 3, w = (e + 2) % 3; q[e] = s * h[e]; q[u] = a * (h[u] - r); q[w] = b * (h[w] - r); n[e] = s;
    const c = [0, 0, 0]; c[e] = s; c[u] = a; c[w] = b; id[e + c.join()] = P.length / 3; P.push(...q); N.push(...n);
  }
  const tri = (a, b, c) => { const g = k => V(P[k * 3], P[k * 3 + 1], P[k * 3 + 2]), A = g(a), n = g(b).sub(A).cross(g(c).sub(A)); n.dot(A.add(g(b)).add(g(c))) > 0 ? I.push(a, b, c) : I.push(a, c, b); }, quad = (a, b, c, d) => { tri(a, b, c); tri(b, d, c); };
  for (let e = 0; e < 3; e++) { const u = (e + 1) % 3, w = (e + 2) % 3, k = (f, s, a, b) => { const c = [0, 0, 0]; c[e] = s; c[u] = a; c[w] = b; return id[f + c.join()]; };
    for (const s of [-1, 1]) quad(k(e, s, -1, -1), k(e, s, 1, -1), k(e, s, -1, 1), k(e, s, 1, 1));
    for (const a of [-1, 1]) for (const b of [-1, 1]) quad(k(u, -1, a, b), k(u, 1, a, b), k(w, -1, a, b), k(w, 1, a, b)); }
  for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) { const t = [a, b, c].join(); tri(id['0' + t], id['1' + t], id['2' + t]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g;
}
// normais suaves só onde a dobra é pequena; tira triângulos degenerados
function vinco(g, ang = .75) {
  for (const k of Object.keys(g.attributes)) if (k !== 'position') g.deleteAttribute(k);
  const n = g.index ? g.toNonIndexed() : g, p = n.attributes.position.array, o = [];
  for (let i = 0; i < p.length; i += 9) { const A = V(p[i], p[i + 1], p[i + 2]), B = V(p[i + 3], p[i + 4], p[i + 5]).sub(A), C = V(p[i + 6], p[i + 7], p[i + 8]).sub(A); if (B.cross(C).lengthSq() > 1e-20) for (let k = 0; k < 9; k++) o.push(p[i + k]); }
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(o, 3)); return mergeVertices(toCreasedNormals(q, ang), 1e-5);
}
const lathe = (pts, s = 28) => vinco(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), Math.min(Math.max(...pts.map(p => p[0])) < .016 ? 11 : 36, Math.ceil(s * .82))));
const sph = (r, a = 14, b = 8) => (r < .012 ? new THREE.SphereGeometry(r, 8, 5) : new THREE.SphereGeometry(r, a, b));
const tor = (R, r, a = 6, b = 28, arc = TAU) => new THREE.TorusGeometry(R, r, R < .015 ? 3 : Math.min(a, 5), R < .015 ? 10 : Math.ceil(b * .8), arc);
const curva = pts => new THREE.CatmullRomCurve3(pts.map(v), false, 'centripetal');
const tubo = (pts, r, n = 24, s = 10) => new THREE.TubeGeometry(curva(pts), Math.ceil(n * .6), r, Math.max(4, Math.round(s * .74)), false);
function polyR(pts, r) {
  const s = new THREE.Shape(), n = pts.length;
  for (let i = 0; i < n; i++) {
    const p = pts[i], a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
    const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const rr = Math.min(p[2] ?? r, la / 2.02, lb / 2.02);
    const A = [p[0] + (a[0] - p[0]) / la * rr, p[1] + (a[1] - p[1]) / la * rr], B = [p[0] + (b[0] - p[0]) / lb * rr, p[1] + (b[1] - p[1]) / lb * rr];
    i ? s.lineTo(...A) : s.moveTo(...A); s.quadraticCurveTo(p[0], p[1], ...B);
  }
  s.closePath(); return s;
}
const ret = (w, h, r) => polyR([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], r);
function furo(shape, x, y, r) { const n = r > .06 ? 36 : r > .02 ? 28 : 16; shape.holes.push(new THREE.Path(Array.from({ length: n }, (_, i) => new THREE.Vector2(x + Math.cos(-i / n * TAU) * r, y + Math.sin(-i / n * TAU) * r)))); return shape; }
function ext(shape, depth, bevel = 0, cs = 3, bs = 1) { if (Array.isArray(shape)) { const S = new THREE.Shape(); shape.forEach((q, k) => k ? S.lineTo(q[0], q[1]) : S.moveTo(q[0], q[1])); S.closePath(); shape = S; }
  const g = new THREE.ExtrudeGeometry(shape, { depth: Math.max(depth - 2 * bevel, .0001), bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: bs, curveSegments: cs });
  g.translate(0, 0, -Math.max(depth - 2 * bevel, .0001) / 2); return vinco(g, .85);
}
const RX = [-PI / 2, 0, 0]; // plano XY (extrusão Z) -> plano XZ com espessura em Y;  y da forma -> -z
const RY = [0, PI / 2, 0]; // extrusão ao longo de X; x da forma -> -z

// correia: envoltória convexa de polias no plano XY
function correiaGeo(polias, z, larg, esp) {
  const pts = [];
  for (const [x, y, r] of polias) for (let i = 0; i < 40; i++) pts.push([x + Math.cos(i / 40 * TAU) * r, y + Math.sin(i / 40 * TAU) * r]);
  pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = L => { const h = []; for (const p of L) { while (h.length > 1 && cr(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } h.pop(); return h; };
  const H = [...half(pts), ...half([...pts].reverse())];
  const pos = [], idx = [], n = H.length, nor = [];
  const N = H.map((p, i) => { const a = H[(i + n - 1) % n], b = H[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return [dy / l, -dx / l]; });
  const w = larg / 2, perfil = [[0, w], [0, -w], [-esp, -w * .62], [-esp, w * .62]], nf = [[1, 0], [0, -1], [-1, 0], [0, 1]];
  for (let f = 0; f < 4; f++) {
    const a = perfil[f], b = perfil[(f + 1) % 4], o = pos.length / 3;
    for (let i = 0; i <= n; i++) { const p = H[i % n], q = N[i % n]; for (const c of [a, b]) { pos.push(p[0] + q[0] * c[0], p[1] + q[1] * c[0], z + c[1]); nor.push(q[0] * nf[f][0], q[1] * nf[f][0], nf[f][1]); } }
    for (let i = 0; i < n; i++) { const k = o + i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g;
}

/* ---------- montagem de peças ---------- */
class Saco {
  constructor(grupo) { this.g = grupo; this.b = new Map(); this.subs = []; }
  // rd: rotação de Euler [x,y,z]  ou {d:[dir]} para alinhar +Y à direção
  add(mat, geo, p = [0, 0, 0], rd, esc) {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion();
    if (rd) rd.d ? q.copy(quatDir(rd.d)) : rd.isQuaternion ? q.copy(rd) : q.setFromEuler(new THREE.Euler(...rd));
    m.compose(v(p), q, esc ? v(esc) : V(1, 1, 1));
    const g = geo.clone().applyMatrix4(m);
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'peso') g.deleteAttribute(k);
    if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]);
    g.clearGroups(); g.morphAttributes = {};
    if (!this.b.has(mat)) this.b.set(mat, []); this.b.get(mat).push(g); return this;
  }
  sub(p, quat) {
    const g = new THREE.Group(); g.position.copy(v(p)); if (quat) g.quaternion.copy(quat); this.g.add(g);
    const s = new Saco(g); this.subs.push(s); return s;
  }
  fim() {
    for (const [mat, gs] of this.b) {
      const temP = gs.some(g => g.attributes.peso);
      if (temP) for (const g of gs) if (!g.attributes.peso) g.setAttribute('peso', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count), 1));
      const me = new THREE.Mesh(mergeGeometries(gs, false), mat); me.castShadow = me.receiveShadow = true; this.g.add(me);
    }
    this.subs.forEach(s => s.fim());
  }
}
const parafGeo = (() => { const L = (a, n) => { const g = new THREE.LatheGeometry(a.map(p => new THREE.Vector2(...p)), n); return vinco(g, .2); };
  const q = L([[1, .15], [1, 1.02], [.66, 1.2], [0, 1.2]], 6), w = L([[1.5, 0], [1.42, .18], [.9, .18]], 10); return [q, w]; })();

class Motor3D {
  constructor(tipo) {
    this.tipo = tipo; this.m = mats(tipo); this.root = new THREE.Group(); this.root.name = 'motor_' + tipo;
    this.parts = new Map(); this.sacos = []; this.spin = []; this.cil = [];
    const b = new THREE.Group(); b.name = 'base'; this.root.add(b); this.baseG = b; this.base = new Saco(b); this.sacos.push(this.base);
    this.matHit = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false });
  }
  peca(id, out, pai) {
    const g = new THREE.Group(); g.name = id; g.userData.peca = id; (pai || this.root).add(g);
    const s = new Saco(g); this.sacos.push(s); s.id = id; s.bolts = [];
    s.paraf = (p, d, o = {}) => this.paraf(s, p, d, o);
    s.fix = (p, d, tipo) => { s.bolts.push({ pos: v(p), dir: v(d).normalize(), tipo }); return s; };
    this.parts.set(id, { group: g, bolts: s.bolts, out: v(out) }); return s;
  }
  paraf(s, p, d, { r = .0085, mat, lista = true, tipo = 'parafuso' } = {}) {
    const q = quatDir(d);
    (lista && s.bolts ? parafGeo : parafGeo.slice(0, 1)).forEach(g => s.add(mat || this.m.zinco, g, p, q, [r, r, r]));
    if (lista && s.bolts) s.bolts.push({ pos: v(p), dir: v(d).normalize(), tipo, r }); return s;
  }
  hit(id, folga = .012, min = .05, geo) {
    const { group } = this.parts.get(id); let me;
    if (geo) me = new THREE.Mesh(geo, this.matHit);
    else {
      const b = new THREE.Box3().setFromObject(group), t = b.getSize(V()), c = b.getCenter(V());
      me = new THREE.Mesh(box(Math.max(t.x + folga, min), Math.max(t.y + folga, min), Math.max(t.z + folga, min)), this.matHit); me.position.copy(c);
    }
    me.name = 'hit'; me.userData.hit = true; me.userData.peca = id; group.add(me); group.userData.hit = me;
  }
  fim(extra) {
    this.sacos.forEach(s => s.fim()); this.root.updateMatrixWorld(true);
    if (this.hits) this.hits();
    this.root.updateMatrixWorld(true);
    // centraliza na origem
    const c = new THREE.Box3().setFromObject(this.root).getCenter(V()); c.x = 0;
    for (const ch of this.root.children) ch === this.distPivo ? ch.position.sub(c) : ch.children.forEach(k => k.position.sub(c));
    if (this.distInv) for (const pg of this.distInv.children) { // geometria do distribuidor também no referencial centralizado
      pg.children.forEach(k => k.position.sub(c));
    }
    if (this.distInv) this.distInv.position.add(c.clone().applyQuaternion(this.distInv.quaternion));
    for (const p of this.parts.values()) p.bolts.forEach(b => b.pos.sub(c));
    this.cil.forEach(k => k.sub(c));
    const ud = this.root.userData; this.root.updateMatrixWorld(true);
    let tri = 0; this.root.traverse(o => { if (o.isMesh && !o.userData.hit) tri += o.geometry.index.count / 3; });
    for (const p of this.parts.values()) { const b = new THREE.Box3().setFromObject(p.group); p.centro = b.getCenter(V()); p.tam = b.getSize(V()); p.group.userData.centro = p.centro; }
    Object.assign(ud, { tipo: this.tipo, parts: this.parts, base: this.baseG, spin: this.spin, distBody: this.distBody || null, cil: this.cil, triangulos: tri, mats: this.m }, extra);
    const cabos = this.cabos || [], off = c;
    // gira o distribuidor no próprio eixo (radianos, + = anti-horário visto de cima) e leva junto a ponta dos cabos
    ud.girarDist = ang => {
      if (!this.distBody) return; this.distBody.rotation.y = ang;
      const eixo = this.dEixo, o = this.dPos, t = V();
      for (const me of cabos) {
        const a = me.geometry.attributes.position, w = me.geometry.attributes.peso; me.userData.p0 ||= a.array.slice();
        for (let i = 0; i < a.count; i++) { t.fromArray(me.userData.p0, i * 3).sub(o).applyAxisAngle(eixo, ang * w.getX(i)).add(o); a.setXYZ(i, t.x, t.y, t.z); }
        a.needsUpdate = true;
      }
    };
    // realce por peça sem mexer nas peças que dividem o mesmo material
    ud.realce = (id, cor, forca = .5) => {
      const p = this.parts.get(id); if (!p) return;
      p.group.traverse(me => {
        if (!me.isMesh || me.userData.hit) return; me.userData.m0 ||= me.material;
        if (me.material !== me.userData.m0) me.material.dispose();
        me.material = me.userData.m0;
        if (cor != null) { me.material = clonarMat(me.userData.m0); me.material.emissive.set(cor); me.material.emissiveIntensity = forca; }
      });
    };
    return this.root;
  }

  /* ---------- componentes comuns ---------- */
  vela(i, pos, dir) {
    const m = this.m, s = this.peca('vela' + i, v(dir).normalize().multiplyScalar(.16)), q = quatDir(dir), at = (h) => v(pos).addScaledVector(v(dir).normalize(), h);
    s.add(m.aco, cyl(.0068, .0062, .02, 14), at(-.012), q);
    for (let k = 0; k < 4; k++) s.add(m.aco, tor(.0066, .0008, 3, 9).rotateX(PI / 2), at(-.019 + k * .004), q);
    s.add(m.acoEsc, tubo([[.005, -.021, 0], [.005, -.027, 0], [0, -.0275, 0]], .0012, 6, 5), pos, q);
    s.add(m.cobre, cyl(.0095, .0095, .002, 16), at(.001), q);
    s.add(m.aco, cyl(.0115, .0115, .011, 6), at(.0075), q);
    s.add(m.aco, cyl(.008, .0096, .004, 16), at(.015), q);
    s.add(m.porc, lathe([[.0072, .016], [.0066, .022], [.0058, .024], [.0062, .026], [.0054, .028], [.0058, .030], [.005, .032], [.0045, .042], [0, .0425]], 14), pos, q);
    s.add(m.aco, cyl(.003, .003, .006, 10), at(.0455), q);
    s.fix(at(.0075), dir, 'vela'); this.cil[i - 1] = v(pos);
  }
  // cabo com terminais; ini/fim = {p,d}
  cabo(i, ini, meio, fimP, cor) {
    const m = this.m, s = this.peca('cabo' + i, [0, .22, 0]), d0 = v(ini.d).normalize(), d1 = v(fimP.d).normalize();
    const p0 = v(ini.p), p1 = v(fimP.p), A = p0.clone().addScaledVector(d0, .02), B = p1.clone().addScaledVector(d1, .038);
    const path = [A, A.clone().addScaledVector(d0, .016), ...meio.map(v), B.clone().addScaledVector(d1, .016), B];
    const N = 26, RS = 5, g = new THREE.TubeGeometry(curva(path), N, .0038, RS, false), w = new Float32Array(g.attributes.position.count);
    for (let a = 0; a <= N; a++) { const t = Math.min(1, a / N / .55), k = 1 - t * t * (3 - 2 * t); for (let b = 0; b <= RS; b++) w[a * (RS + 1) + b] = k; }
    g.setAttribute('peso', new THREE.Float32BufferAttribute(w, 1)); s.add(cor || m.cabo, g);
    const pino = lathe([[.0072, -.006], [.0075, .004], [.0062, .008], [.0056, .02], [.004, .026], [0, .027]], 12); const pw = new Float32Array(pino.attributes.position.count).fill(1); pino.setAttribute('peso', new THREE.Float32BufferAttribute(pw, 1));
    s.add(m.borr, pino, p0, quatDir(d0));
    s.add(m.borr, lathe([[.0082, .004], [.0085, .01], [.0072, .014], [.0066, .034], [.0046, .041], [0, .042]], 12), p1, quatDir(d1));
    s.fix(p1.clone().addScaledVector(d1, .03), d1, 'encaixe'); s.path = path; (this.cabS ||= []).push(s);
    (this.hitCabo ||= []).push(['cabo' + i, new THREE.TubeGeometry(curva(path), 14, .013, 5)]);
  }
  // distribuidor completo. ordem de ignição horária visto de cima
  distribuidor({ pos, dir, ordem, th0, esc = 1, altura, capMat, condFora, vac }) {
    const m = this.m, q = quatDir(dir), P = v(pos), D = v(dir).normalize(), k = esc;
    const piv = new THREE.Group(); piv.position.copy(P); piv.quaternion.copy(q); this.root.add(piv);
    const db = new THREE.Group(); piv.add(db); const inv = new THREE.Group(); inv.quaternion.copy(q).invert(); inv.position.copy(P).negate().applyQuaternion(inv.quaternion); db.add(inv);
    this.distPivo = piv; this.distBody = db; this.distInv = inv; this.dPos = P; this.dEixo = D;
    const L = (x, y, z) => V(x, y, z).applyQuaternion(q).add(P), h = altura, out = (n, e = 0) => D.clone().multiplyScalar(n).add(V(e, 0, 0));
    const ang = i => th0 - i * TAU / ordem.length, xz = (a, r) => [Math.cos(a) * r, -Math.sin(a) * r];
    const R = .034 * k;
    // corpo
    const s = this.peca('distribuidor', out(.22, -.05), inv);
    s.add(m.aluEsc, lathe([[0, -.03], [.0115, -.03], [.0115, 0], [.017, .001], [.017, .008], [.013, .012], [.013, h - .03], [R * .8, h - .018], [R, h - .012], [R, h + .012], [R - .003, h + .012], [R - .003, h - .008], [0, h - .008]], 32), P, q);
    s.add(m.acoEsc, cyl(R - .004, R - .004, .002, 28), L(0, h - .005, 0), q); // mesa do platinado
    s.add(m.aco, cyl(.0065, .0065, .02, 16), L(0, h + .005, 0), q);
    s.add(m.aco, cyl(.0085, .0085, .009, ordem.length), L(0, h + .003, 0), q); // came
    const va = vac, [vx, vz] = xz(va, R + .028), qv = q.clone().multiply(quatDir([Math.cos(va), 0, -Math.sin(va)]));
    s.add(m.zinco, lathe([[0, -.012], [.012, -.011], [.021, -.003], [.0225, 0], [.021, .003], [.01, .011], [.0035, .013], [.0035, .026], [0, .026]], 20), L(vx, h - .008, vz), qv);
    s.add(m.zinco, box(.012, .05, .002), L(...[xz(va, R + .006)[0], h - .017, xz(va, R + .006)[1]]), qv);
    // garra de fixação com parafuso
    const ga = va + 2.2, [gx, gz] = xz(ga, .026);
    s.add(m.aco, rbox(.052, .005, .02, .002), L(gx * .6, .004, gz * .6), q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(UP, ga)));
    s.paraf(L(gx * 1.25, .006, gz * 1.25), D);
    for (const g of [va + PI / 2, va - PI / 2]) { const [x, z] = xz(g, R + .003); s.add(m.aco, box(.003, .03, .009), L(x, h + .006, z), q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(UP, g))); }
    // platinado
    const pa = va + 2.6, qp = q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(UP, pa)), pl = (x, y, z) => { const a = V(x, y, z).applyAxisAngle(UP, pa); return L(a.x, h + a.y, a.z); };
    const pt = this.peca('platinado', out(.12, -.03), inv);
    pt.add(m.zinco, rbox(.02 * k, .0015, .034 * k, .0007), pl(.018 * k, -.003, 0), qp);
    pt.add(m.aco, box(.0025, .009, .009), pl(.0145 * k, .002, -.0125 * k), qp);
    pt.add(m.baqM, rbox(.006, .008, .026 * k, .002), pl(.0115 * k, .003, .001), qp);
    pt.add(m.acoEsc, cyl(.0028, .0028, .012, 10), pl(.014 * k, .003, .0135 * k), qp);
    pt.add(m.usin, cyl(.0025, .0025, .005, 10), pl(.0135 * k, .004, -.0095 * k), qp.clone().multiply(quatDir([0, 0, 1])));
    pt.add(m.cobre, box(.001, .007, .028 * k), pl(.017 * k, .003, .002), qp);
    this.paraf(pt, pl(.0225 * k, -.002, 0), D, { r: .0034, mat: m.latao });
    // condensador
    const c = this.peca('condensador', out(.1, -.06), inv), ca = condFora ? va + PI : va + .35;
    const cl = condFora ? [xz(ca + .5, R + .0125), h - .008] : [xz(ca, .0215 * k), h + .001];
    const qc = q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(UP, ca + (condFora ? .5 : 0) + PI / 2)).multiply(quatDir([1, 0, 0])), cs = condFora ? 1 : .72;
    c.add(m.aco, cyl(.0085 * cs, .0085 * cs, .03 * cs, 18), L(cl[0][0], cl[1], cl[0][1]), qc);
    c.add(m.baq, cyl(.006 * cs, .006 * cs, .004, 14), L(cl[0][0], cl[1], cl[0][1]).add(V(0, .016 * cs, 0).applyQuaternion(qc)), qc);
    c.add(m.zinco, box(.018 * cs, .008, .002), L(cl[0][0], cl[1] + (condFora ? .009 : -.004), cl[0][1]), qc);
    { const e = V(0, .018 * cs, 0).applyQuaternion(qc).add(L(cl[0][0], cl[1], cl[0][1])); c.add(m.verde, tubo([e, e.clone().addScaledVector(D, .006).lerp(L(0, h + .01, 0), .1), pl(.021 * k, .004, .009 * k)], .0012, 10, 5)); }
    this.paraf(c, L(cl[0][0], cl[1] + (condFora ? .0105 : .0055), cl[0][1]), D, { r: condFora ? .0048 : .0034, mat: m.aco });
    // rotor
    const ro = this.peca('rotor', out(.14, 0), inv), rs = ro.sub(P, q.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-PI / 2, 0, 0)))), rz = rs.sub([0, 0, 0]), r0 = rz.sub([0, 0, 0], new THREE.Quaternion().setFromEuler(new THREE.Euler(PI / 2, 0, 0)));
    r0.add(m.baqM, lathe([[0, .004], [.0095, .004], [.0105, .014], [.013, .017], [.013, .023], [.004, .026], [0, .026]], 20), [0, h, 0]);
    const rot = (g, x, y) => { g.translate(x, y, 0); g.rotateY(th0); r0.add(...[g._m, g]); };
    let g = rbox(R * .66, .006, .013, .002); g._m = m.baqM; rot(g, R * .34, h + .02);
    g = box(R * .74, .0018, .006); g._m = m.latao; rot(g, R * .45, h + .0245);
    ro.fix(L(0, h + .024, 0), D, 'encaixe'); this.spin.push({ obj: rz.g, eixo: 'z', k: .5, peca: 'rotor' });
    // tampa
    const t = this.peca('tampa_dist', out(.2, -.06), inv), cm = capMat || m.baq, y0 = h + .0125, H = .034 * k;
    t.add(cm, lathe([[R - .002, y0], [R + .0015, y0], [R + .0015, y0 + .006], [R - .001, y0 + .008], [R - .002, y0 + H * .7], [R - .008, y0 + H * .95], [0, y0 + H]], 32), P, q);
    t.add(cm, lathe([[R - .0035, y0 + .001], [R - .0045, y0 + H * .66], [0, y0 + H * .9]].reverse(), 24), P, q);
    const torre = (x, z, a) => { t.add(cm, lathe([[.0088, 0], [.0078, a * .5], [.0075, a], [.004, a], [.004, a - .004], [0, a - .004]], 14), L(x, y0 + H * .72, z), q); t.add(m.latao, cyl(.0038, .0038, .001, 10), L(x, y0 + H * .72 + a - .003, z), q); };
    torre(0, 0, .024 * k + .004); const tow = {};
    ordem.forEach((n, i) => {
      const a = ang(i), [x, z] = xz(a, R * .68); torre(x, z, .023 * k);
      const [bx, bz] = xz(a, R - .004); t.add(cm, box(.006, H * .7, .008), L(bx, y0 + H * .35, bz), q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(UP, a)));
      const [cx, cz] = xz(a, R * .78); t.add(m.latao, box(.004, .012, .004), L(cx, y0 + H * .3, cz), q);
      tow[n] = { p: L(x, y0 + H * .72 + .023 * k, z), d: D };
    });
    // algarismo 1 marcado por um ponto de tinta na torre do cilindro 1
    { const [x, z] = xz(ang(0), R * .68 + .0082); t.add(m.branco, sph(.0024, 8, 6), L(x, y0 + H * .72 + .01, z)); }
    for (const e of [va + PI / 2, va - PI / 2]) { const [x, z] = xz(e, R + .004), [x2, z2] = xz(e, R + .001); t.add(m.aco, tubo([L(x, h - .004, z), L(x * 1.06, h + .012, z * 1.06), L(x2, y0 + .012, z2), L(x2 * .86, y0 + H * .62, z2 * .86)], .0016, 10, 5)); t.fix(L(x, y0 + .006, z), V(x, 0, z).applyQuaternion(q), 'grampo'); }
    this.centroTampa = { p: L(0, y0 + H * .72 + .024 * k + .004, 0), d: D }; this.sTampa = t; this.tow = tow; return tow;
  }
  // cabo central bobina -> tampa, faz parte da tampa
  caboBobina(ini, meio) {
    const m = this.m, t = this.sTampa, c = this.centroTampa, A = c.p.clone().addScaledVector(c.d, .02), B = v(ini.p).addScaledVector(v(ini.d).normalize(), .018);
    t.add(m.cabo, tubo([A, A.clone().addScaledVector(c.d, .016), ...meio, B.clone().addScaledVector(v(ini.d).normalize(), .014), B], .0037, 30, 7));
    const b = lathe([[.0075, -.006], [.0075, .004], [.006, .008], [.0056, .02], [.004, .026], [0, .027]], 12);
    t.add(m.borr, b, c.p, quatDir(c.d)); t.add(m.borr, b, ini.p, quatDir(ini.d));
  }
  bobinaCil(pos, dir, out, faixa) {
    const m = this.m, s = this.peca('bobina', out), q = quatDir(dir), D = v(dir).normalize(), at = h => v(pos).addScaledVector(D, h);
    s.add(m.bob, lathe([[0, -.055], [.024, -.055], [.027, -.052], [.027, .044], [.0285, .046], [.0285, .05], [.026, .052], [0, .052]], 28), pos, q);
    s.add(m.baq, lathe([[.0245, .051], [.022, .056], [.011, .058], [.0095, .07], [.009, .078], [.005, .078], [.005, .07], [0, .07]], 24), pos, q);
    s.add(faixa, cyl(.0274, .0274, .05, 28, true), at(-.005), q);
    s.add(m.branco, cyl(.0276, .0276, .004, 28, true), at(.012), q);
    for (const e of [-1, 1]) { const x = V(e * .0165, .061, 0).applyQuaternion(q).add(v(pos)); s.add(m.latao, cyl(.0028, .0028, .012, 8), x, q); s.add(m.zinco, cyl(.005, .005, .004, 6), x, q); }
    s.add(m.zinco, lathe([[.0276, -.014], [.0296, -.013], [.0296, .013], [.0276, .014]], 24), at(.026), q);
    this.torreBob = { p: at(.078), d: D }; s.q = q; return s;
  }
  polia(s, r, esp, gola = true) { // perfil em V ao longo de Y
    return lathe([[0, -esp / 2], [r, -esp / 2], [r + .001, -esp / 2 + .0015], [r - .011, -.0025], [r - .011, .0025], [r + .001, esp / 2 - .0015], [r, esp / 2], [r - .012, esp / 2], [r - .02, esp / 2 - .008], [0, esp / 2 - .008]], 40);
  }
}
const ZD = { d: [0, 0, 1] }, XD = { d: [1, 0, 0] };


/* ================= INTERNOS ================= */
const arco = (r, a0, a1, n = 14) => Array.from({ length: n + 1 }, (_, i) => [Math.cos(a0 + (a1 - a0) * i / n) * r, Math.sin(a0 + (a1 - a0) * i / n) * r]);
// biela em I, do pino (A) ao colo do virabrequim (B), no plano xy
function biela(s, m, A, B, z, rc) {
  const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy), q = [0, 0, Math.atan2(dy, dx) + PI / 2], M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, z];
  s.add(m.aco, rbox(.017, L - rc * 1.4, .011, .003), M, q); s.add(m.acoEsc, box(.009, L - rc * 2.4, .0125), M, q);
  s.add(m.aco, cyl(.0165, .0165, .022, 22), [...A, z], ZD); s.add(m.aco, cyl(rc + .010, rc + .010, .021, 30), [...B, z], ZD);
  const u = [-dy / L, dx / L], d = [dx / L, dy / L];
  for (const e of [-1, 1]) { const P = [B[0] + u[0] * e * (rc + .009), B[1] + u[1] * e * (rc + .009)]; s.add(m.aco, rbox(.013, .036, .019, .003), [...P, z], q); s.paraf([P[0] + d[0] * .018, P[1] + d[1] * .018, z], [d[0], d[1], 0], { r: .0055 }); }
}
const gPistao = (R, h, hs) => lathe([[0, 0], [R - .001, 0], [R, -.001], [R, -.005], [R - .003, -.0052], [R - .003, -.0072], [R, -.0074], [R, -.0108], [R - .003, -.011], [R - .003, -.013], [R, -.0132], [R, -.0166], [R - .003, -.0168], [R - .003, -.020], [R, -.0202], [R - .0004, -hs], [R - .004, -hs], [R - .004, -h * .6], [0, -h * .6]].reverse(), 34);
function pistao3d(s, m, R, top, x, z, d) { const q = d ? { d } : null; s.add(m.aluEsc, gPistao(R, .05, .058), [x, top, z], q); for (const y of [-.0062, -.012, -.0184]) s.add(m.aco, tor(R - .0012, .0011, 4, 40).rotateX(PI / 2), d ? [x + d[0] * y, top, z] : [x, top + y, z], q); s.add(m.escuro, cyl(R * .68, R * .68, .0008, 26), d ? [x + d[0] * .0002, top, z] : [x, top + .0002, z], q); }
function virab(s, m, { zs, pinos, jz, rm, rp, pw, frente, tras, raio }) { // colos fixos, moentes e contrapesos
  for (const z of jz) { s.add(m.usin, cyl(rm, rm, .03, 34), [0, 0, z], ZD); s.add(m.escuro, cyl(.0032, .0032, .001, 8), [0, rm, z]); }
  zs.forEach((z, i) => { const [x, y] = pinos[i], a = Math.atan2(y, x); s.add(m.usin, cyl(rp, rp, .026, 30), [x, y, z], ZD);
    const w = polyR([[raio + rp * .95, -.022], [raio + rp * .95, .022], [.012, .036], [-.02, .062], [-.058, .046], [-.068, 0], [-.058, -.046], [-.02, -.062], [.012, -.036]], .012);
    for (const e of [-1, 1]) s.add(m.ferro, ext(w, pw, .0015), [0, 0, z + e * (.0135 + pw / 2)], [0, 0, a]); });
  s.add(m.usin, cyl(.0175, .0175, .06, 24), [0, 0, frente], ZD); s.add(m.usin, cyl(.044, .044, .014, 34), [0, 0, tras], ZD);
}
function embVol(E, m, { zv, R, zp, rp, nb, porca }) { // volante, disco e platô
  const v = E.peca('volante', [0, 0, -.26]); v.add(m.ferro, cyl(R, R, .021, 52), [0, 0, zv], ZD); v.add(m.acoEsc, cyl(R + .005, R + .005, .0095, 60), [0, 0, zv + .0015], ZD); v.add(m.usin, lathe([[.05, 0], [R * .84, 0], [R * .84, .0008], [.05, .0008]], 44), [0, 0, zv - .0106], { d: [0, 0, -1] });
  if (porca) { v.add(m.aco, cyl(.034, .034, .004, 30), [0, 0, zv - .012], ZD); v.paraf([0, 0, zv - .014], [0, 0, -1], { r: .021 }); }
  else for (let i = 0; i < 6; i++) v.paraf([Math.cos(i * TAU / 6) * .032, Math.sin(i * TAU / 6) * .032, zv - .011], [0, 0, -1], { r: .0065 });
  const e = E.peca('embreagem', [0, 0, -.40]); e.add(m.papel, lathe([[R * .5, -.004], [R * .8, -.004], [R * .8, .004], [R * .5, .004], [R * .5, -.004]], 40), [0, 0, zp + .004], ZD); e.add(m.acoEsc, cyl(R * .5, R * .5, .003, 32), [0, 0, zp + .004], ZD);
  e.add(m.acoEsc, lathe([[0, .002], [R * .2, .002], [R * .36, .018], [R * .62, .025], [R * .74, .007], [R * .86, .004], [R * .86, 0]], 38), [0, 0, zp], { d: [0, 0, -1] });
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12; e.add(m.aco, box(R * .24, .0035, .0018), [Math.cos(a) * R * .32, Math.sin(a) * R * .32, zp - .0165], [0, 0, a]); }
  for (let i = 0; i < nb; i++) { const a = i * TAU / nb + .3; e.paraf([Math.cos(a) * rp, Math.sin(a) * rp, zp - .005], [0, 0, -1], { r: .0065 }); }
}
function internosLinha(E, { n, Z, YD, R, RC, LB, HC, fase, esp, zv, Rv, zp, rp, jr, ry, frente, tras, xb, pk }) {
  const m = E.m, pinos = fase.map(a => [Math.sin(a) * RC, Math.cos(a) * RC]), zs = pinos.map((_, i) => Z(i)), jz = Array.from({ length: n + 1 }, (_, i) => Z(0) + esp / 2 - i * esp);
  for (let i = 0; i < n; i++) { const s = E.peca('pistao' + (i + 1), [0, .36, 0]), [x, y] = pinos[i], py = y + Math.sqrt(LB * LB - x * x); pistao3d(s, m, R, py + HC, 0, zs[i]); biela(s, m, [0, py], [x, y], zs[i], ry); }
  const v = E.peca('virabrequim', [0, -.32, 0]); virab(v, m, { zs, pinos, jz, rm: jr, rp: ry, pw: Math.max(.009, (esp - .026 - .03) / 2 - .001), frente, tras, raio: RC }); for (const z of [jz[0], jz[n]]) v.fix([0, -jr, z], [0, -1, 0], 'encosto');
  const b = E.peca('bronzinas', [0, -.20, 0]), cap = [...arco(jr + .0022, 0, -PI), [-jr - .022, 0], [-jr - .022, -.016], [-jr - .004, -jr - .014], [jr + .004, -jr - .014], [jr + .022, -.016], [jr + .022, 0]];
  const casq = [...arco(jr + .0021, 0, -PI), ...arco(jr + .0003, -PI, 0)];
  jz.forEach((z, i) => { b.add(m.ferro, ext(cap, .021, .001), [0, 0, z]); b.add(m.cobre, ext(casq, .023), [0, 0, z]); for (const e of [-1, 1]) b.paraf([e * (jr + .014), -.0175, z], [0, -1, 0], { r: .0072, lista: i % 2 == 0 }); });
  const o = E.peca('bomba_oleo', [xb, -.26, 0]), zo = (jz[1] + jz[2]) / 2; o.add(m.aluEsc, rbox(.05, .044, .05, .008), [xb, -.081, zo]); o.add(m.ferro, cyl(.024, .024, .01, 24), [xb, -.106, zo]); o.add(m.aco, tubo([[xb, -.104, zo], [xb * .7, -.104, zo + (pk[1] - zo) * .5], [xb * .3, pk[0] + .012, pk[1]]], .0062, 22, 10)); o.add(m.acoEsc, lathe([[0, 0], [.027, 0], [.022, .012], [0, .014]], 24), [xb * .3, pk[0], pk[1]]); for (const e of [-1, 1]) o.paraf([xb + e * .018, -.103, zo + .02], [0, -1, 0], { r: .0065 });
  embVol(E, m, { zv, R: Rv, zp, rp, nb: 6 });
}

/* ================= BOXER VW ================= */
function boxer() {
  const E = new Motor3D('boxer'), m = E.m, B = E.base;
  const ZC = { 1: -.047, 2: .066, 3: -.067, 4: .046 };
  // carcaça de magnésio em duas metades
  const sec = polyR([[-.10, -.05], [-.075, -.115], [-.06, -.15], [.06, -.15], [.075, -.115], [.10, -.05], [.10, .055], [.07, .10], [-.07, .10], [-.10, .055]], .018);
  const K = E.peca('carcaca', [.34, .03, 0]), H = { 1: K, [-1]: B };
  for (const x of [1, -1]) { const T = H[x], f = (a) => { const b = a.map(([p, q, r]) => r ? [p * x, q, r] : [p * x, q]); return x < 0 ? b.reverse() : b; };
    T.add(m.mag, ext(f([[.0012, .10], [.07, .10], [.10, .055], [.10, -.05], [.075, -.115], [.06, -.15], [.0012, -.15], [.0012, -.134], [.05, -.134], [.063, -.108], [.086, -.045], [.086, .049], [.063, .086], [.0012, .086]]), .334, .002), [0, 0, -.02]);
    for (const z of [-.183, .143]) T.add(m.mag, ext(f([[.0012, .10], [.07, .10], [.10, .055], [.10, -.05], [.075, -.115], [.06, -.15], [.0012, -.15], [.0012, -.031], ...arco(.031, -PI / 2, PI / 2, 10), [.0012, .031]]), .014, .002), [0, 0, z]);
    for (const z of [-.105, .0, .10]) T.add(m.mag, ext(f([[.0012, .09], [.066, .09], [.09, .052], [.09, -.05], [.0012, -.075], [.0012, -.0275], ...arco(.0275, -PI / 2, PI / 2, 10), [.0012, .0275]]), .018, .001), [0, 0, z]);
    T.add(m.mag, ext(polyR(f([[.0008, -.155], [.007, -.155], [.007, .108], [.0008, .108]]), .001), .352, .001), [0, 0, -.02]); // emenda
    for (let i = 0; i < 7; i++) T.add(m.mag, box(.063, .012, .005), [x * .0325, -.153, -.15 + i * .042]); // aletas do cárter
    for (let i = 0; i < 4; i++) T.add(m.mag, box(.012, .13, .006), [x * .097, -.03, -.14 + i * .08], [0, 0, x * -.12]);
    for (const n of x > 0 ? [1, 2] : [3, 4]) T.add(m.escuro, cyl(.0445, .0445, .002, 28), [x * .1012, 0, ZC[n]], XD);
  }
  for (let i = 0; i < 5; i++) for (const y of [.1, -.146]) { K.add(m.mag, cyl(.011, .011, .011, 12), [.006, y * .97, -.16 + i * .068], XD); K.paraf([.012, y * .97, -.16 + i * .068], [1, 0, 0], { r: .007 }); }
  B.add(m.aluEsc, cyl(.052, .052, .006, 28), [0, -.16, .0]); for (let i = 0; i < 6; i++) E.paraf(B, [Math.cos(i * TAU / 6) * .043, -.163, Math.sin(i * TAU / 6) * .043], [0, -1, 0], { r: .006 });
  E.paraf(B, [0, -.163, 0], [0, -1, 0], { r: .012 });
  // flange da caixa e volante
  for (const x of [1, -1]) { const w = [[.001, -.16, .001], [.09, -.16], [.15, -.1], [.165, .05], [.1, .15], [.001, .15, .001]].map(([a, b, c]) => c ? [a * x, b, c] : [a * x, b]); H[x].add(m.mag, ext(polyR(x < 0 ? w.reverse() : w, .05), .016, .003), [0, 0, -.192]); }
  embVol(E, m, { zv: -.212, R: .135, zp: -.2225, rp: .104, nb: 6, porca: 1 });
  // bomba de óleo + tampa
  const OB = E.peca('bomba_oleo', [0, -.05, .22]); OB.add(m.aluEsc, rbox(.085, .075, .018, .008), [0, -.062, .159]); OB.add(m.aluEsc, cyl(.03, .03, .04, 26), [0, -.062, .135], ZD); OB.add(m.aco, cyl(.006, .006, .06, 12), [0, -.05, .11], ZD); for (const [x, y] of [[-.032, -.034], [.032, -.034], [-.032, -.09], [.032, -.09]]) OB.paraf([x, y, .168], [0, 0, 1], { r: .007 });
  // cilindros, pistões e prisioneiros
  const aletas = []; aletas.push([.0445, 0], [.049, 0]); for (let i = 0; i < 10; i++) { const y = .008 + i * .0108; aletas.push([.049, y], [.0555, y + .0008], [.0555, y + .0024], [.049, y + .0036]); } aletas.push([.049, .118], [.0475, .118], [.0475, .125], [.0428, .125], [.0428, .06]);
  const gC = lathe(aletas, 26);
  for (const n of [1, 2, 3, 4]) {
    const sx = n < 3 ? 1 : -1, z = ZC[n], P = E.peca('pistao' + n, [sx * .30, 0, 0]); P.add(m.ferro, gC, [sx * .1, 0, z], { d: [sx, 0, 0] });
    pistao3d(P, m, .0422, 0, sx * (n % 3 ? .21 : .219), z, [sx, 0, 0]); P.fix([sx * .1, .045, z], [sx, 0, 0], 'encaixe'); P.fix([sx * .1, -.045, z], [sx, 0, 0], 'encaixe');
    for (const a of [1, -1]) for (const b of [1, -1]) H[sx].add(m.aco, cyl(.004, .004, .2, 8), [sx * .2, a * .052, z + b * .052], { d: [sx, 0, 0] });
  }
  { const v = E.peca('virabrequim', [.24, .06, 0]), rc = .0345, px = n => (n % 3 ? -1 : 1) * rc * (n < 3 ? 1 : -1) , zs = [1, 2, 3, 4].map(n => ZC[n]);
    for (const z of [-.183, -.105, 0, .10, .143]) v.add(m.usin, cyl(.0265, .0265, .026, 30), [0, 0, z], ZD); v.add(m.usin, cyl(.016, .016, .05, 22), [0, 0, .175], ZD); v.add(m.usin, cyl(.036, .036, .012, 30), [0, 0, -.197], ZD); v.add(m.acoEsc, cyl(.034, .034, .012, 28), [0, 0, .124], ZD);
    [1, 2, 3, 4].forEach((n, i) => { const x = px(n); v.add(m.usin, cyl(.0215, .0215, .02, 26), [x, 0, zs[i]], ZD); for (const e of [-1, 1]) v.add(m.ferro, ext(ret(.094, .05, .02), .007, .001), [x * .45, 0, zs[i] + e * .0135]); const sx = n < 3 ? 1 : -1, A = [sx * .172, 0]; biela({ add: (...a) => v.add(...a), paraf: (a, b) => E.paraf(v, a, b, { r: .005, lista: false }) }, m, A, [x, 0], zs[i], .0215); });
    v.fix([0, .027, .1], [1, 0, 0], 'encosto'); v.fix([0, .027, -.105], [1, 0, 0], 'encosto');
    const b = E.peca('bronzinas', [.2, -.02, 0]); for (const z of [-.183, -.105, 0, .10, .143]) b.add(m.cobre, ext([...arco(.0286, PI / 2, PI * 1.5), ...arco(.0268, PI * 1.5, PI / 2)], .017), [0, 0, z]); b.fix([-.02, 0, 0], [1, 0, 0], 'encaixe'); }
  // radiador de óleo em pé (sob a capela, à frente do cilindro 3)
  for (let i = 0; i < 17; i++) B.add(m.aco, box(.105, .002, .04), [-.165, .105 + i * .0095, -.115]);
  for (const x of [-.045, 0, .045]) B.add(m.acoEsc, box(.012, .17, .036), [-.165 + x, .182, -.115]); B.add(m.acoEsc, rbox(.112, .014, .046, .004), [-.165, .268, -.115]); B.add(m.acoEsc, rbox(.112, .012, .046, .004), [-.165, .1, -.115]);
  B.add(m.mag, rbox(.09, .03, .045, .008), [-.13, .088, -.115]);
  // suporte do dínamo com bocal de óleo
  const DX = .022, DY = .262;
  K.add(m.aluEsc, ext(polyR([[-.03, .095], [.095, .095], [.085, .125], [.07, .175], [.078, .235], [.06, .222], [.03, .206], [-.002, .21], [-.03, .235], [-.036, .228], [-.018, .175]], .008), .075, .004), [0, 0, .035]);
  K.add(m.aluEsc, tubo([[.075, .12, .07], [.1, .15, .11], [.112, .19, .125], [.114, .212, .127]], .017, 12, 14)); K.add(m.preto, lathe([[0, .016], [.017, .015], [.022, .01], [.022, -.004], [.018, -.006]], 24), [.115, .222, .128]);
  for (const x of [-.022, .088]) for (const z of [.01, .06]) E.paraf(K, [x * .98, .104, z], [0, 1, 0], { r: .0075, lista: false });
  // marca fixa: emenda da carcaça; ressalto pintado
  const fixa = B.sub([0, .099, .1625]); fixa.add(m.branco, box(.003, .016, .003), [0, 0, 0]);

  // cabeçotes
  for (const [id, sx, ns] of [['cabecote_d', 1, [1, 2]], ['cabecote_e', -1, [3, 4]]]) {
    const s = E.peca(id, [sx * .3, 0, 0]), zc = (ZC[ns[0]] + ZC[ns[1]]) / 2, X = x => sx * x;
    // placas aletadas (planos paralelos ao cilindro), com recorte arredondado
    for (let i = 0; i < 8; i++) s.add(m.alu, ext(polyR([[-.122, -.06], [.122, -.06], [.122, .062], [-.122, .062]], .028), .0032), [X(.231 + i * .0105), .004, zc], RY);
    s.add(m.alu, rbox(.09, .088, .212, .014), [X(.272), .002, zc]);
    for (const n of ns) s.add(m.alu, cyl(.05, .05, .012, 32), [X(.23), 0, ZC[n]], XD);
    for (const n of ns) s.add(m.escuro, lathe([[.047, 0], [.03, .012], [0, .018]], 24), [X(.2235), 0, ZC[n]], { d: [sx, 0, 0] });
    s.add(m.alu, ext(ret(.236, .108, .02), .022, .003), [X(.319), -.012, zc], RY);
    // caixa dos balancins (parede oca)
    const moldura = ret(.232, .1, .018); { const h = ret(.214, .082, .012); moldura.holes.push(new THREE.Path(h.getPoints(5).reverse())); } s.add(m.alu, ext(moldura, .024), [X(.34), -.012, zc], RY);
    // admissão no topo, escape nas pontas
    s.add(m.alu, rbox(.05, .03, .06, .008), [X(.285), .066, zc]); s.add(m.alu, ext(ret(.036, .066, .012), .007, .001), [X(.285), .083, zc], RX); s.add(m.escuro, cyl(.014, .014, .001, 20), [X(.285), .0869, zc]);
    for (const e of [1, -1]) { s.add(m.alu, cyl(.027, .031, .034, 20), [X(.28), -.03, zc + e * .114], { d: [0, -.25, e] }); s.add(m.escuro, cyl(.018, .018, .002, 18), [X(.28), -.034, zc + e * .1315], { d: [0, -.25, e] }); }
    // assentos das velas
    for (const n of ns) s.add(m.alu, cyl(.014, .019, .03, 16), [X(.258), .052, ZC[n] + (n % 2 ? -.012 : .012)], { d: [sx * .38, 1, 0] });
    // tubos das varetas, sanfonados
    for (const n of ns) for (const e of [-.026, .026]) {
      const z = ZC[n] + e; s.add(m.aco, cyl(.0105, .0105, .16, 14), [X(.17), -.064, z], { d: [sx, .05 * 1, 0] });
      for (const [x0, y0] of [[.108, -.067], [.215, -.062]]) s.add(m.aco, lathe([0, 1, 2, 3, 4].map(i => [i % 2 ? .0135 : .0105, i * .005 - .01]), 11), [X(x0), y0, z], { d: [sx, .05, 0] });
      // molas e válvulas
      const zz = ZC[n] + e * .85, y = .012; const mola = []; for (let i = 0; i <= 40; i++) mola.push([Math.cos(i / 40 * TAU * 3) * .0125, i / 40 * .02, Math.sin(i / 40 * TAU * 3) * .0125]);
      s.add(m.aco, tubo(mola, .0019, 32, 5), [X(.33), y, zz], { d: [sx, 0, 0] }); s.add(m.aco, cyl(.0135, .011, .003, 16), [X(.352), y, zz], { d: [sx, 0, 0] }); s.add(m.usin, cyl(.004, .004, .008, 10), [X(.355), y, zz], XD);
    }
    // 8 porcas de cabeçote: 4 por dentro da caixa, 4 por cima
    for (const z of [-.095, -.02, .02, .095]) { s.paraf([X(.331), -.044, zc + z], [sx, 0, 0], { r: .008 }); s.paraf([X(.317), .052, zc + z * 1.0], [sx, .0, 0], { r: .008 }); }
    // balancins
    const b = E.peca(id === 'cabecote_d' ? 'balancim_d' : 'balancim_e', [sx * .18, 0, 0]);
    b.add(m.aco, cyl(.0085, .0085, .196, 18), [X(.352), -.014, zc], ZD);
    for (const n of ns) {
      const z = ZC[n]; b.add(m.ferro, rbox(.026, .036, .014, .004), [X(.35), -.014, z]); b.paraf([X(.363), -.014, z], [sx, 0, 0], { r: .008 });
      for (const e of [-.022, .022]) {
        const zz = z + e; b.add(m.ferro, cyl(.0135, .0135, .016, 18), [X(.352), -.014, zz], ZD);
        b.add(m.ferro, rbox(.013, .054, .0105, .004), [X(.358), -.014, zz], [0, 0, sx * -.06]); b.add(m.ferro, sph(.0075, 12, 8), [X(.36), .012, zz]);
        b.add(m.zinco, cyl(.0042, .0042, .02, 10), [X(.36), -.038, zz], XD); b.add(m.zinco, cyl(.0072, .0072, .005, 6), [X(.366), -.038, zz], XD); b.add(m.aco, cyl(.0035, .0035, .028, 8), [X(.34), -.042, zz], { d: [sx, .1, 0] });
      }
      b.add(m.aco, tor(.0095, .0012, 5, 14), [X(.352), -.014, zc + (n % 2 ? -.097 : .097)]);
    }
    // tampa de válvulas estampada + grampo de arame
    const t = E.peca(id === 'cabecote_d' ? 'tampa_valv_d' : 'tampa_valv_e', [sx * .26, 0, 0]);
    t.add(m.borr, ext(ret(.234, .102, .018), .003), [X(.3535), -.012, zc], RY);
    t.add(m.preto, ext(ret(.24, .108, .02), .005, .0018), [X(.3575), -.012, zc], RY); t.add(m.preto, ext(ret(.222, .09, .022), .026, .01, 6, 3), [X(.366), -.012, zc], RY);
    t.add(m.preto, ext(ret(.17, .05, .016), .006, .0025), [X(.3795), -.012, zc], RY);
    t.add(m.aco, tubo([[X(.33), .046, zc - .07], [X(.34), .06, zc - .069], [X(.372), .05, zc - .062], [X(.386), .02, zc - .045], [X(.3875), -.012, zc - .02], [X(.3875), -.012, zc + .02], [X(.386), .02, zc + .045], [X(.372), .05, zc + .062], [X(.34), .06, zc + .069], [X(.33), .046, zc + .07]], .0026, 44, 7));
    t.add(m.aco, rbox(.004, .018, .03, .0015), [X(.386), -.012, zc]);
    t.fix([X(.389), -.012, zc], [sx, 0, 0], 'grampo');
  }
  for (const n of [1, 2, 3, 4]) { const sx = n < 3 ? 1 : -1; E.vela(n, [sx * .2645, .0685, ZC[n] + (n % 2 ? -.012 : .012)], [sx * .38, 1, 0]); }

  // distribuidor + cabos
  const tow = E.distribuidor({ pos: [-.103, .1, .122], dir: [-.1, 1, .06], ordem: [1, 4, 3, 2], th0: -PI / 3 + .12, esc: 1, altura: .078, capMat: m.baqM, condFora: true, vac: PI * .92 });
  B.add(m.mag, cyl(.02, .026, .05, 20), [-.099, .076, .12]);
  const plug = n => { const sx = n < 3 ? 1 : -1; return { p: [sx * .2645, .0685, ZC[n] + (n % 2 ? -.012 : .012)], d: [sx * .38, 1, 0] }; };
  E.cabo(1, tow[1], [[-.07, .272, .168], [-.045, .205, .162], [.02, .194, .148], [.1, .2, .085], [.2, .185, -.02], [.262, .175, -.05]], plug(1));
  E.cabo(2, tow[2], [[-.085, .29, .178], [-.05, .215, .175], [.03, .186, .161], [.12, .186, .1], [.21, .175, .085], [.27, .165, .08]], plug(2));
  E.cabo(3, tow[3], [[-.135, .278, .095], [-.17, .255, .045], [-.225, .205, -.03], [-.27, .175, -.07]], plug(3));
  E.cabo(4, tow[4], [[-.15, .27, .145], [-.195, .235, .12], [-.255, .19, .075]], plug(4));

  // bomba de combustível mecânica (entre distribuidor e dínamo)
  const f = E.peca('bomba_comb', [-.05, .1, .2]), FX = -.05, FZ = .118;
  f.add(m.baq, rbox(.046, .008, .05, .004), [FX, .107, FZ]); f.add(m.alu, lathe([[0, 0], [.014, 0], [.016, .012], [.027, .022], [.028, .027], [.028, .031], [.026, .034], [.022, .042], [.02, .05], [.008, .054], [0, .054]], 26), [FX, .111, FZ]);
  for (let i = 0; i < 6; i++) E.paraf(f, [FX + Math.cos(i * TAU / 6) * .0245, .1455, FZ + Math.sin(i * TAU / 6) * .0245], [0, 1, 0], { r: .0032, lista: false, mat: m.aco });
  f.paraf([FX - .018, .111, FZ + .018], [0, 1, 0], { r: .0075 }); f.paraf([FX + .018, .111, FZ + .018], [0, 1, 0], { r: .0075 });
  f.add(m.latao, cyl(.004, .004, .03, 10), [FX, .155, FZ + .024], ZD); f.add(m.borr, tubo([[FX, .155, FZ + .03], [FX + .005, .152, FZ + .055], [FX + .05, .14, FZ + .065], [FX + .12, .12, FZ + .05], [FX + .19, .115, FZ + .02]], .0055, 20, 8));
  f.add(m.zinco, tubo([[FX - .02, .152, FZ], [FX - .034, .17, FZ - .015], [FX - .04, .24, FZ - .035], [FX - .045, .33, FZ - .03], [FX - .035, .378, FZ - .035]], .0032, 24, 7));

  // coletor de admissão com pré-aquecimento
  const co = E.peca('coletor', [0, .3, .06]), zc = -.0005, CX = -.052, CZ = .066;
  co.add(m.ferro, tubo([[-.285, .09, -.0105], [-.285, .125, -.009], [-.262, .146, .005], [-.2, .152, .04], [-.12, .152, .064], [0, .152, .068], [.12, .152, .064], [.2, .152, .046], [.262, .146, .02], [.285, .125, .0095], [.285, .09, .0095]], .0155, 60, 14));
  for (const x of [-.285, .285]) { const z = x > 0 ? .0095 : -.0105; co.add(m.ferro, ext(ret(.034, .064, .012), .007, .001), [x, .0905, z], RX); for (const e of [-.024, .024]) co.paraf([x, .094, z + e], [0, 1, 0], { r: .0075 }); }
  co.add(m.ferro, tubo([[-.082, .15, .067], [-.086, .19, .067], [-.084, .25, .067], [-.07, .305, .066], [CX, .334, CZ], [CX, .345, CZ]], .0175, 24, 14)); co.add(m.ferro, sph(.024, 16, 10), [-.082, .155, .067]);
  co.add(m.ferro, ext(ret(.082, .05, .014), .008, .001), [CX, .345, CZ], RX);
  co.add(m.escape, tubo([[-.2, .035, .175], [-.2, .08, .165], [-.185, .118, .11], [-.13, .126, .082], [0, .128, .084], [.12, .126, .082], [.19, .118, .11], [.2, .08, .165], [.2, .035, .175]], .0095, 50, 10));
  for (const x of [-.2, .2]) co.add(m.escape, ext(ret(.05, .026, .008), .005), [x, .034, .176], RX);

  // carburador Solex de corpo simples
  const c = E.peca('carburador', [-.02, .22, .1]), cy = .35;
  c.add(m.baq, ext(ret(.08, .048, .013), .004), [CX, cy + .001, CZ], RX);
  c.add(m.alu, ext(ret(.08, .048, .013), .008, .001), [CX, cy + .007, CZ], RX); c.add(m.alu, lathe([[.0215, 0], [.0235, .01], [.0225, .035], [.026, .045], [.026, .05]], 24), [CX, cy + .008, CZ]);
  c.add(m.alu, rbox(.042, .044, .05, .008), [CX - .036, cy + .036, CZ]); c.add(m.alu, rbox(.1, .007, .056, .003), [CX - .018, cy + .06, CZ]); c.add(m.alu, rbox(.046, .016, .044, .006), [CX - .035, cy + .069, CZ]);
  c.add(m.alu, lathe([[.021, 0], [.021, .034], [.0265, .036], [.0265, .04], [.0225, .04], [.0185, .034], [.0185, 0]], 26), [CX, cy + .06, CZ]); c.add(m.escuro, cyl(.0186, .0186, .002, 20), [CX, cy + .066, CZ]); c.add(m.latao, cyl(.0182, .0182, .0012, 20), [CX, cy + .082, CZ], [.35, 0, 0]);
  c.add(m.aluEsc, cyl(.0235, .0235, .012, 24), [CX + .034, cy + .072, CZ], XD); c.add(m.baq, cyl(.0215, .0195, .012, 24), [CX + .046, cy + .072, CZ], XD); c.add(m.aco, tor(.0215, .0014, 5, 24), [CX + .041, cy + .072, CZ], [0, PI / 2, 0]); c.add(m.zinco, box(.008, .003, .006), [CX + .054, cy + .076, CZ]);
  c.add(m.zinco, cyl(.0035, .0035, .075, 10), [CX, cy + .014, CZ], XD); c.add(m.zinco, rbox(.003, .036, .012, .001), [CX + .037, cy + .022, CZ + .008], [.5, 0, 0]); c.add(m.zinco, rbox(.003, .034, .01, .001), [CX - .037, cy + .02, CZ + .01], [-.6, 0, 0]);
  c.add(m.alu, cyl(.014, .014, .012, 18), [CX - .03, cy + .026, CZ + .03], ZD); c.add(m.zinco, tubo([[CX - .038, cy + .012, CZ + .02], [CX - .036, cy + .02, CZ + .042], [CX - .03, cy + .034, CZ + .04]], .0018, 10, 5));
  c.add(m.latao, cyl(.0045, .0045, .018, 10), [CX + .01, cy + .02, CZ + .03], ZD); c.add(m.latao, cyl(.007, .007, .02, 14), [CX - .03, cy + .045, CZ + .034], ZD); c.add(m.zinco, cyl(.0095, .0095, .03, 16), [CX - .012, cy + .036, CZ + .038], ZD);
  for (const e of [-.031, .031]) c.paraf([CX + e, cy + .011, CZ], [0, 1, 0], { r: .007 }); for (const [x, z] of [[-.058, .022], [-.058, -.022], [-.014, .023], [-.014, -.023]]) E.paraf(c, [CX + x, cy + .063, CZ + z], [0, 1, 0], { r: .0036, lista: false, mat: m.aco });

  // filtro de ar em banho de óleo, redondo
  const fi = E.peca('filtro', [0, .3, .1]), fy = cy + .096, FXc = CX + .008, FZc = CZ + .028;
  fi.add(m.preto, lathe([[.024, -.006], [.029, -.004], [.029, .006], [.05, .006], [.098, .012], [.106, .02], [.108, .05], [.112, .052], [.112, .058]], 44), [FXc, fy, FZc]);
  fi.add(m.preto, lathe([[.112, .056], [.114, .06], [.112, .064], [.109, .066], [.108, .085], [.098, .1], [.07, .106], [.066, .103], [.03, .104], [.02, .108], [0, .108]], 44), [FXc, fy, FZc]);
  fi.add(m.preto, tubo([[FXc + .07, fy + .08, FZc + .02], [FXc + .11, fy + .083, FZc + .035], [FXc + .15, fy + .08, FZc + .05], [FXc + .18, fy + .068, FZc + .058]], .021, 16, 16)); fi.add(m.preto, tor(.022, .002, 5, 20), [FXc + .1795, fy + .068, FZc + .058], quatDir([.9, -.35, .25]).multiply(quatDir([0, 0, 1])));
  fi.add(m.borr, tubo([[FXc + .06, fy + .02, FZc + .06], [FXc + .1, fy - .02, FZc + .085], [FXc + .14, fy - .1, FZc + .08], [.125, .25, .15], [.12, .215, .138]], .0085, 24, 8));
  for (const a of [.6, 2.7, 4.8]) { const x = Math.cos(a), z = Math.sin(a); fi.add(m.aco, box(.004, .034, .012), [FXc + x * .114, fy + .06, FZc + z * .114], [0, -a, 0]); }
  fi.add(m.aco, lathe([[.032, -.009], [.0335, -.008], [.0335, .001], [.032, .002]], 26), [FXc - .008, fy, FZc - .028]); fi.paraf([FXc - .008, fy - .003, FZc + .007], [0, 0, 1], { r: .006 });
  fi.g.position.set(0, 0, 0);

  // capela da ventoinha: chapa preta estampada + chapas dos cilindros
  const k = E.peca('capela', [0, .42, -.04]), S = polyR([[-.335, .098, .02], [-.335, .165, .05], [-.262, .235, .06], [-.205, .39, .085], [-.105, .437, .06], [.105, .437, .06], [.205, .39, .085], [.262, .235, .06], [.335, .165, .05], [.335, .098, .02]], .03);
  const Sf = S.clone(), St = S.clone(); furo(Sf, DX, DY, .098); furo(St, DX, DY, .072);
  k.add(m.preto, ext(St, .034, .0165, 5, 3), [0, 0, -.052]); // face traseira com borda larga
  k.add(m.preto, ext(Sf, .03, .0145, 5, 2), [0, 0, -.153]);
  { const anel = S.clone(), pts = S.getPoints(6), n = pts.length, dentro = pts.map((p, i) => { const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1; return new THREE.Vector2(p.x - dy / l * .004, p.y + dx / l * .004); });
    // orientação independente: encolhe em direção ao centro
    const area = THREE.ShapeUtils.area(pts); const de = area > 0 ? dentro : pts.map((p, i) => new THREE.Vector2(2 * p.x - dentro[i].x, 2 * p.y - dentro[i].y));
    anel.holes.push(new THREE.Path(de.reverse())); k.add(m.preto, ext(anel, .085, 0, 6), [0, 0, -.1025]); }
  k.add(m.preto, tor(.1, .006, 8, 44), [DX, DY, -.167]); k.add(m.preto, tor(.079, .004, 6, 40), [DX, DY, -.0355]); k.add(m.preto, tor(.128, .0035, 6, 48), [DX, DY, -.0355]);
  for (const x of [-1, 1]) { k.add(m.preto, rbox(.11, .012, .008, .004), [x * .25, .155, -.0355], [0, 0, x * -.0]); k.add(m.preto, rbox(.09, .01, .008, .004), [x * .248, .182, -.0355]); k.add(m.preto, cyl(.026, .026, .05, 22, true), [x * .285, .14, -.19], ZD); k.add(m.preto, tor(.026, .002, 5, 22), [x * .285, .14, -.2145]); }
  for (const x of [-1, 1]) { // chapas curvas sobre os cilindros
    const zc2 = x > 0 ? .0095 : -.0105, a = polyR([[-.142, .015], [-.142, .075], [-.1, .1], [.1, .1], [.142, .075], [.142, .015], [.139, .015], [.139, .073], [.099, .097], [-.099, .097], [-.139, .073], [-.139, .015]], .012);
    k.add(m.preto, ext(a, .13, 0, 3), [x * .172, 0, zc2], RY); for (const z of [-.055, .055]) k.add(m.preto, rbox(.1, .006, .02, .003), [x * .17, .1, zc2 + z]);
    k.paraf([x * .322, .125, -.034], [0, 0, 1], { r: .0075 }); k.paraf([x * .125, .101, .06], [0, 1, 0], { r: .0075 });
  }

  // dínamo com ventoinha
  const d = E.peca('dinamo', [.03, .34, .12]);
  d.add(m.chapa, lathe([[0, -.1], [.03, -.1], [.045, -.092], [.05, -.085], [.05, .07], [.046, .085], [.03, .09], [0, .09]], 32), [DX, DY, .085], ZD);
  for (const h of [-.055, .05]) d.add(m.acoEsc, cyl(.0508, .0508, .004, 32), [DX, DY, .085 + h], ZD);
  for (let i = 0; i < 4; i++) { const a = i * PI / 2 + .4; d.add(m.escuro, rbox(.018, .006, .026, .002), [DX + Math.cos(a) * .0485, DY + Math.sin(a) * .0485, .145], [0, 0, a + PI / 2]); }
  d.add(m.zinco, lathe([[.0508, -.013], [.0525, -.013], [.0525, .013], [.0508, .013]], 32), [DX, DY, .04], ZD); d.add(m.zinco, rbox(.022, .02, .024, .003), [DX + .058, DY + .012, .04]); d.paraf([DX + .062, DY + .023, .04], [0, 1, 0], { r: .008 });
  d.add(m.plast, rbox(.034, .022, .05, .004), [DX - .004, DY + .06, .06]); // regulador/bornes
  for (const e of [-1, 1]) d.add(m.latao, cyl(.003, .003, .01, 8), [DX - .004 + e * .01, DY + .073, .072]);
  d.add(m.preto, cyl(.071, .071, .003, 36), [DX, DY, -.034], ZD); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; d.paraf([DX + Math.cos(a) * .061, DY + Math.sin(a) * .061, -.032], [0, 0, 1], { r: .007 }); }
  const ve = d.sub([DX, DY, 0]); // ventoinha + polia do dínamo
  ve.add(m.aco, cyl(.088, .088, .003, 40), [0, 0, -.075], ZD); ve.add(m.aco, lathe([[.05, 0], [.088, 0], [.088, .003], [.05, .003], [.05, 0]], 40), [0, 0, -.142], ZD); ve.add(m.acoEsc, cyl(.02, .02, .05, 20), [0, 0, -.1], ZD); ve.add(m.zinco, cyl(.017, .017, .012, 6), [0, 0, -.131], ZD);
  for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; ve.add(m.aco, box(.026, .0018, .066), [Math.cos(a) * .0745, Math.sin(a) * .0745, -.108], [0, 0, a + .55]); }
  const PZ = .19; ve.add(m.acoEsc, E.polia(d, .05, .02), [0, 0, PZ], ZD); ve.add(m.acoEsc, cyl(.03, .02, .012, 24), [0, 0, PZ + .012], ZD); ve.add(m.zinco, cyl(.0145, .0145, .014, 6), [0, 0, PZ + .02], ZD); ve.add(m.acoEsc, box(.014, .006, .004), [.04, 0, PZ + .0045]);
  d.fix([DX, DY, PZ + .027], [0, 0, 1], 'parafuso'); E.spin.push({ obj: ve.g, eixo: 'z', k: 1.8, peca: 'dinamo' });

  // polia do virabrequim
  const p = E.peca('polia', [0, 0, .26]), ps = p.sub([0, 0, PZ]), RP = .087;
  ps.add(m.acoEsc, E.polia(p, RP, .022), [0, 0, 0], ZD); ps.add(m.acoEsc, cyl(.03, .034, .024, 28), [0, 0, -.012], ZD); ps.add(m.usin, cyl(.027, .027, .004, 28), [0, 0, .004], ZD);
  ps.add(m.zinco, cyl(.017, .017, .014, 6), [0, 0, .012], ZD); ps.add(m.zinco, cyl(.022, .022, .003, 20), [0, 0, .0065], ZD);
  for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; ps.add(m.escuro, cyl(.0085, .0085, .001, 14), [Math.cos(a) * .049, Math.sin(a) * .049, .0032], ZD); }
  p.fix([0, 0, PZ + .019], [0, 0, 1], 'parafuso'); E.spin.push({ obj: ps.g, eixo: 'z', k: 1, peca: 'polia' });
  const mk = ps.sub([0, RP - .004, .0115]); mk.add(m.branco, box(.0032, .013, .0016)); // entalhe pintado
  // correia
  const cr = E.peca('correia', [0, .03, .24]); cr.add(m.borr, correiaGeo([[0, 0, RP - .001], [DX, DY, .049]], PZ, .0125, .008)); cr.fix([DX, DY, PZ + .027], [0, 0, 1], 'porca da polia');

  // bobina na capela, lado esquerdo
  const bo = E.bobinaCil([-.215, .315, .002], [.12, 1, 0], [-.12, .1, .22], m.azul);
  bo.add(m.zinco, rbox(.07, .024, .004, .001), [-.212, .341, -.027]); bo.paraf([-.184, .345, -.025], [0, 0, 1], { r: .007 }); bo.paraf([-.243, .338, -.025], [0, 0, 1], { r: .007 });
  E.caboBobina(E.torreBob, [[-.12, .31, .128], [-.145, .37, .1], [-.18, .425, .045]]);

  // escapamento: trocadores + silencioso transversal + duas ponteiras cromadas
  const x = E.peca('escapamento', [0, -.22, .3]);
  for (const sx of [1, -1]) {
    const z2 = sx > 0 ? .0095 : -.0105;
    x.add(m.escape, tubo([[sx * .28, -.036, z2 - .137], [sx * .28, -.05, z2 - .16], [sx * .268, -.095, z2 - .16], [sx * .245, -.128, z2 - .11], [sx * .235, -.135, -.03], [sx * .232, -.135, .1], [sx * .225, -.13, .19]], .017, 40, 12));
    x.add(m.chapa, rbox(.1, .078, .2, .026, 4), [sx * .235, -.132, .012]); for (let i = 0; i < 4; i++) x.add(m.chapa, rbox(.104, .082, .005, .002), [sx * .235, -.132, -.06 + i * .048]);
    x.add(m.chapa, tubo([[sx * .235, -.125, -.08], [sx * .225, -.1, -.13], [sx * .2, -.085, -.19]], .027, 12, 14));
    x.add(m.escape, tubo([[sx * .28, -.036, z2 + .137], [sx * .28, -.045, .175], [sx * .272, -.075, .215], [sx * .255, -.1, .232]], .018, 20, 12));
    x.add(m.escape, ext(ret(.07, .046, .016), .006, .001), [sx * .28, -.034, z2 + .134]); x.add(m.escape, ext(ret(.07, .046, .016), .006, .001), [sx * .28, -.034, z2 - .134]);
    for (const e of [-1, 1]) { x.paraf([sx * .28 + e * .026, -.034, z2 + .137], [0, 0, 1], { r: .0075, mat: m.latao }); E.paraf(x, [sx * .28 + e * .026, -.034, z2 - .137], [0, 0, -1], { r: .0075, mat: m.latao, lista: false }); }
    x.add(m.aco, cyl(.024, .024, .02, 20), [sx * .226, -.13, .172], ZD); x.paraf([sx * .226 + sx * .02, -.112, .172], [0, 1, 0], { r: .006 });
    x.add(m.escape, tubo([[sx * .2, -.07, .236], [sx * .2, -.02, .222], [sx * .2, .02, .19], [sx * .2, .03, .178]], .01, 14, 10)); x.add(m.escape, ext(ret(.05, .026, .008), .005), [sx * .2, .0285, .177], RX);
    // ponteira cromada
    x.add(m.escape, cyl(.018, .018, .05, 18), [sx * .115, -.145, .31], { d: [0, -.12, 1] }); x.add(m.cromo, lathe([[.0155, 0], [.0185, 0], [.0185, .15], [.0195, .154], [.0175, .156], [.0155, .15], [.0155, .02], [0, .02]], 24), [sx * .115, -.147, .325], { d: [0, -.13, 1] }); x.add(m.escuro, cyl(.0153, .0153, .001, 18), [sx * .115, -.164, .455], { d: [0, -.13, 1] });
    x.add(m.aco, cyl(.0215, .0215, .014, 20), [sx * .115, -.147, .33], { d: [0, -.12, 1] });
  }
  x.add(m.chapa, lathe([[0, -.262], [.04, -.26], [.056, -.254], [.062, -.244], [.062, -.236], [.0605, -.232], [.0605, .232], [.062, .236], [.062, .244], [.056, .254], [.04, .26], [0, .262]], 32), [0, -.13, .25], XD, [1.12, 1, .82]);

  E.hits = () => comuns(E); const mark = { polia: mk.g, fixa: fixa.g };
  return E.fim({ mark });
}
function comuns(E) {
  for (const [id, g] of E.hitCabo || []) E.hit(id, 0, 0, g);
  for (const id of E.parts.keys()) if (/^(vela|bico)\d/.test(id)) E.hit(id, .018, .05);
  for (const id of ['condensador', 'platinado']) if (E.parts.has(id)) E.hit(id, .012, .034);
  for (const id of ['rotor', 'tampa_dist', 'tps', 'atuador_ml', 'sensor_temp', 'sensor_rot', 'sonda', 'bomba_comb', 'correia']) if (E.parts.has(id)) { if (id === 'correia') continue; E.hit(id, .012, .05); }
  E.cabos = (E.cabS || []).map(s => s.g.children.filter(c => c.isMesh && c.geometry.attributes.peso)).flat();
}

/* ================= GM 4.1 SEIS EM LINHA ================= */
// ohv: a mesma arquitetura (comando no bloco, varetas, coletores do mesmo lado) com quatro cilindros
function seisLinha(inj, ohv) {
  const E = new Motor3D(ohv ? 'ohv' : inj ? 'injet' : 'seis'), m = E.m, B = E.base, N = ohv ? 4 : 6, EP = ohv ? .1 : .1118, TR = ohv ? .259 : 0, MZ = TR / 2, RB = ohv ? .0405 : .0484, CB = ohv ? m.alu : m.pint, Z = i => .2795 - i * EP; // cil. 1 na frente; TR: quanto a traseira avança
  const YD = .235, L = .73 - TR;
  // bloco (lado +X = coletores; -X = velas, distribuidor, bomba)
  for (const e of [-1, 1]) { const w = [[.118, -.07], [.118, -.02], [.092, .03], [.086, .0605], [.072, .0605], [.076, .026], [.102, -.024], [.102, -.07]].map(([x, y]) => [x * e, y]); B.add(m.pint, ext(e < 0 ? w.reverse() : w, L, .002), [0, 0, MZ]); }
  const deck = ret(.172, L, .012); for (let i = 0; i < N; i++) furo(deck, 0, MZ - Z(i), RB + .0008); B.add(m.pint, ext(deck, .175), [0, YD - .0875, MZ], RX, null);
  for (let i = 0; i < N; i++) B.add(m.usin, new THREE.CylinderGeometry(RB, RB, .1745, 28, 1, true).scale(-1, 1, 1), [0, YD - .0875, Z(i)]); // camisas
  for (let i = 0; i <= N; i++) B.add(m.pint, ext([[.098, .004], [.076, .034], [.072, .062], [-.072, .062], [-.076, .034], [-.098, .004], ...arco(.034, PI, 0)], .018, .001), [0, 0, Z(0) + EP / 2 - i * EP]); // mancais do bloco
  for (const s of [-1, 1]) for (let i = 0; i <= N; i++) B.add(m.usin, cyl(.006, .006, .001, 10), [s * .071, YD + .0005, Z(0) + EP / 2 - i * EP]);
  for (let i = 0; i < N; i++) { B.add(m.pint, rbox(.012, .19, .03, .005), [.09, .1, Z(i) + EP / 2], [0, 0, .03]); } // nervuras do bloco
  for (const i of ohv ? [0, 1, 3] : [0, 2, 3, 5]) { B.add(m.pint, cyl(.027, .027, .008, 26), [.092, .09, Z(i)], XD); B.add(m.zinco, lathe([[.021, .004], [.02, 0], [0, 0]], 22), [.0968, .09, Z(i)], XD); } // selos d'água
  // tampas laterais dos tuchos
  for (const [z, w] of ohv ? [[MZ, .3]] : [[.2, .25], [-.2, .25]]) { B.add(m.pint, ext(ret(w, .088, .014), .008, .003), [-.09, .138, z], RY); B.add(m.pint, ext(ret(w - .05, .045, .012), .008, .003), [-.0945, .138, z], RY); for (const e of [-1, 1]) E.paraf(B, [-.094, .138, z + e * (w / 2 - .012)], [-1, 0, 0], { r: .007 }); }
  // cárter
  const ct0 = E.peca('carter', [0, -.36, 0]); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) ct0.paraf([s * .121, -.077, -.3 + TR + i * (.15 - TR / 4)], [0, -1, 0], { r: .006 });
  { const f = ret(.262, L + .004, .02); f.holes ||= []; f.holes.push(new THREE.Path([[-.098, -.34 + MZ], [-.098, .34 - MZ], [.098, .34 - MZ], [.098, -.34 + MZ]].map(p => new THREE.Vector2(...p)))); ct0.add(m.chapa, ext(f, .006, .002), [0, -.073, MZ], RX); }
  ct0.add(m.chapa, ext(polyR([[-.36 + TR, -.075, .003], [-.36 + TR, -.175], [-.33 + TR, -.205], [-.12 + TR * .7, -.205], [-.07 + TR * .7, -.135], [.33, -.125], [.36, -.105], [.36, -.075, .003]], .025), .21, .018, 6, 3), [0, 0, 0], [0, -PI / 2, 0]); E.paraf(ct0, [0, -.19, -.362 + TR], [0, 0, -1], { r: .011, lista: false });
  // volante e flange
  B.add(m.pint, ext(polyR([[-.17, -.07], [.17, -.07], [.17, .1], [.09, .19], [-.09, .19], [-.17, .1]], .04), .014, .003), [0, 0, -.37 + TR]);
  internosLinha(E, { n: N, Z, YD, R: RB - .0007, RC: ohv ? .042 : .0448, LB: ohv ? .1475 : .145, HC: .041, fase: (ohv ? [0, 180, 180, 0] : [0, 240, 120, 120, 240, 0]).map(a => a * PI / 180), esp: EP, zv: -.392 + TR, Rv: ohv ? .138 : .158, zp: -.403 + TR, rp: ohv ? .11 : .126, jr: .0318, ry: .0265, frente: .372, tras: -.372 + TR, xb: .03, pk: [-.185, -.2 + TR * .85] });
  // motor de partida (lado do distribuidor)
  B.add(m.chapa, lathe([[0, -.1], [.03, -.1], [.036, -.095], [.037, .05], [.03, .06], [0, .06]], 26), [-.15, -.02, -.27 + TR], ZD); B.add(m.chapa, cyl(.022, .022, .075, 20), [-.158, .036, -.29 + TR], ZD); B.add(m.ferro, rbox(.075, .1, .03, .012), [-.146, 0, -.35 + TR]); B.add(m.cobre, cyl(.004, .004, .014, 8), [-.164, .042, -.25 + TR], ZD);
  // coxins
  for (const s of [-1, 1]) { B.add(m.ferro, ext(polyR([[.1, -.05], [.12, .03], [.15, .01], [.19, -.03], [.19, -.045]], .008), .07, .003), [0, 0, ohv ? .205 : .1], s < 0 ? [0, PI, 0] : null); B.add(m.borr, cyl(.032, .036, .03, 22), [s * .172, -.055, ohv ? .205 : .1], null); }
  // tampa da distribuição e suporte do alternador
  const cx = polyR([[-.095, -.07], [.095, -.07], [.1, .0], [.075, .12], [.03, .15], [-.03, .15], [-.1, .1], [-.105, 0]], .03);
  B.add(m.pint, ext(cx, .022, .006), [0, 0, .374]); for (const [x, y] of [[-.085, -.045], [.085, -.045], [.086, .03], [-.09, .05], [-.07, .11], [.06, .115]]) E.paraf(B, [x, y, .385], [0, 0, 1], { r: .0065 });
  B.add(m.usin, cyl(.03, .034, .02, 28), [0, 0, .39], ZD);
  B.add(m.ferro, rbox(.05, .1, .02, .006), [-.105, .13, .34]); B.add(m.ferro, rbox(.085, .022, .03, .006), [-.145, .108, .34]);
  // vareta de nível
  B.add(m.aco, tubo([[-.12, -.05, .12], [-.135, .02, .14], [-.125, .16, .15], [-.13, .24, .15]], .0035, 18, 6)); B.add(m.amar, tor(.011, .0022, 6, 16), [-.13, .254, .15], RY);
  // agulha/escala fixa do ponto
  const PZ = .425, RP = .088, ma = inj ? 1.15 : 1.15; let fixa;
  { B.add(m.zinco, rbox(.034, .012, .004, .001), [Math.cos(ma) * .1, Math.sin(ma) * .1, .392], [0, 0, ma]); fixa = B.sub([Math.cos(ma) * .107, Math.sin(ma) * .107, .42], new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, ma - PI / 2)));
    fixa.add(m.zinco, box(.036, .012, .002), [0, .006, -.004]); fixa.add(m.zinco, box(.036, .002, .03), [0, .012, -.018]); for (let i = -3; i <= 3; i++) fixa.add(i ? m.escuro : m.branco, box(i ? .0014 : .0028, i ? .007 : .011, .001), [i * .005, .004, -.0028]); }

  // cabeçote
  const h = E.peca('cabecote', [0, .32, 0]);
  h.add(CB, ext(polyR([[-.084, 0], [.084, 0], [.084, .062], [.074, .088], [-.074, .088], [-.092, .062], [-.092, .03]], .008), L - .004, .004), [0, YD + .002, MZ]);
  h.add(m.acoEsc, box(.17, .002, L - .01), [0, YD + .001, MZ]);
  for (let i = 0; i < N; i++) { h.add(CB, cyl(.017, .02, .02, 18), [-.09, YD + .05, Z(i)], { d: [-1, -.18, 0] }); h.add(CB, rbox(.01, .05, .022, .004), [-.087, YD + .032, Z(i) + EP / 2]); h.add(m.escuro, lathe([[.046, 0], [.03, .001], [0, .001]], 24), [0, YD - .0008, Z(i)], { d: [0, -1, 0] }); }
  const YP = YD + .042, PA = ohv ? [Z(0) - EP / 2, Z(2) - EP / 2] : [Z(0) - .056, Z(2) - .056, Z(4) - .056], PE = ohv ? [Z(0) + .022, Z(1) - .032, Z(2) + .032, Z(3) - .022] : [Z(0) + .026, Z(1) - .034, Z(2) + .034, Z(3) - .034, Z(4) + .034, Z(5) - .026];
  if (inj) for (let i = 0; i < 6; i++) { h.add(CB, rbox(.014, .044, .04, .006), [.087, YP + .018, Z(i) - .004]); h.add(m.escuro, cyl(.0145, .0145, .001, 18), [.0945, YP + .018, Z(i) - .004], XD); }
  else for (const z of PA) { h.add(CB, rbox(.014, .046, .066, .008), [.087, YP + .012, z]); h.add(m.escuro, ext(ret(.044, .026, .01), .001), [.0945, YP + .012, z], RY); }
  for (const z of PE) { h.add(CB, rbox(.014, .04, .036, .008), [.087, YP - .012, z]); h.add(m.escuro, ext(ret(.022, .024, .006), .001), [.0945, YP - .012, z], RY); }
  for (let i = 0; i < 2 * N; i++) { // molas e varetas
    const z = Z(i >> 1) + (i % 2 ? -.025 : .025), mo = []; for (let k = 0; k <= 32; k++) mo.push([Math.cos(k / 32 * TAU * 3) * .014, k / 32 * .03, Math.sin(k / 32 * TAU * 3) * .014]);
    h.add(m.aco, tubo(mo, .0021, 32, 5), [.022, YD + .088, z]); h.add(m.aco, cyl(.0125, .015, .004, 16), [.022, YD + .12, z]); h.add(m.usin, cyl(.0042, .0042, .01, 8), [.022, YD + .124, z]); h.add(m.aco, cyl(.004, .004, .038, 8), [-.036, YD + .104, z]);
  }
  for (const [x, z] of (ohv ? [Z(0) + EP / 2, Z(1) + EP / 2, Z(2) + EP / 2, Z(3) + EP / 2, Z(3) - EP / 2 + .008] : [.335, .112, -.112, -.335]).flatMap(z => [[-.055, z], [.055, z]])) h.paraf([x, YD + .09, z], [0, 1, 0], { r: .0088, mat: m.acoEsc });
  // carcaça do termostato (fica no cabeçote)
  h.add(m.aluEsc, rbox(.07, .06, .05, .014), [0, YD + .055, .378]);

  // balancins individuais estampados
  const b = E.peca('balancins', [0, .2, 0]);
  for (let i = 0; i < 2 * N; i++) {
    const z = Z(i >> 1) + (i % 2 ? -.025 : .025), y = YD + .126; b.add(m.aco, rbox(.07, .009, .017, .004), [-.007, y, z], [0, 0, .03]); b.add(m.aco, rbox(.058, .011, .003, .001), [-.007, y + .005, z + .0075]); b.add(m.aco, rbox(.058, .011, .003, .001), [-.007, y + .005, z - .0075]);
    b.add(m.usin, sph(.0085, 12, 6), [-.008, y + .005, z]); b.add(m.aco, cyl(.0045, .0045, .056, 8), [-.008, y - .006, z]); b.add(m.aco, sph(.0065, 10, 6), [-.036, y - .001, z]);
    b.paraf([-.008, y + .01, z], [0, 1, 0], { r: .0078, lista: i % 2 === 0 });
  }
  // tampa de válvulas estampada
  const t = E.peca('tampa_valv', [0, .3, 0]), ct = inj || ohv ? m.preto : m.pint, yt = YD + .092, Lt = L - .018;
  t.add(m.borr, ext(ret(.146, Lt, .02), .004), [0, yt, MZ], RX); t.add(ct, ext(ret(.15, Lt + .004, .02), .004, .0015), [0, yt + .004, MZ], RX);
  { const g = ext(polyR([[-.066, 0, .001], [.066, 0, .001], [.066, .034], [.052, .062], [-.052, .062], [-.066, .034]], .018), Lt - .022, .013, 6, 4); t.add(ct, g, [0, yt + .004, MZ]); }
  t.add(ct, ext(ret(.062, Lt - .13, .018), .008, .003), [0, yt + .067, MZ], RX); // ressalto longitudinal
  for (const s of [-1, 1]) for (let i = 0; i < (ohv ? 1 : 2); i++) t.add(ct, rbox(.005, .012, .26, .0025), [s * .066, yt + .026, ohv ? MZ : -.165 + i * .33]);
  t.add(inj ? m.plast : m.cromo, lathe([[.018, 0], [.018, .012], [.024, .013], [.026, .017], [.026, .024], [.022, .028], [0, .029]], 28), [0, yt + .069, .235]); for (let i = 0; i < 2; i++) t.add(inj ? m.plast : m.cromo, rbox(.044, .008, .008, .003), [0, yt + .099, .235], [0, i * PI / 2, 0]);
  t.add(m.borr, cyl(.012, .013, .01, 18), [0, yt + .072, -.25 + TR * .85]); t.add(m.plast, tubo([[0, yt + .075, -.25 + TR * .85], [0, yt + .1, -.25 + TR * .85], [.02, yt + .108, -.25 + TR * .85], [.045, yt + .106, -.246 + TR * .85]], .0075, 14, 10));
  for (const s of [-1, 1]) for (const z of [-.33 + TR, MZ, .33]) { t.add(m.zinco, rbox(.018, .003, .03, .001), [s * .07, yt + .0075, z]); t.paraf([s * .071, yt + .009, z], [0, 1, 0], { r: .0068 }); }

  // velas (lado -X)
  const vd = [-1, -.18, 0]; for (let i = 0; i < N; i++) E.vela(i + 1, [-.1005, YD + .0482, Z(i)], vd); const plug = i => ({ p: [-.1005, YD + .0482, Z(i - 1)], d: vd });

  // filtro de óleo rosqueado (lado -X)
  { const f = E.peca('filtro_oleo', [-.12, -.2, 0]), fz = ohv ? .122 : -.13; B.add(m.pint, rbox(.07, .034, .08, .01), [-.125, .035, fz]); f.add(m.borr, cyl(.036, .036, .004, 28), [-.142, .016, fz]);
    f.add(m.filtroOl, lathe([[0, -.105], [.02, -.105], [.037, -.099], [.041, -.09], [.041, -.012], [.043, -.008], [.043, 0], [.03, .001], [0, .001]], 32), [-.142, .013, fz]); f.add(m.branco, cyl(.0413, .0413, .02, 32, true), [-.142, -.045, fz]); f.add(m.filtroOl, cyl(.014, .014, .01, 6), [-.142, -.096, fz]); f.fix([-.142, -.092, fz], [0, -1, 0], 'rosca'); }

  // bomba d'água
  const WY = .152; { const w = E.peca('bomba_agua', [0, .06, .26]); w.add(m.aluEsc, ext(polyR([[-.05, -.045], [.05, -.045], [.062, 0], [.045, .05], [-.045, .05], [-.062, 0]], .02), .03, .005), [0, WY, .4 - .005]); w.add(m.aluEsc, lathe([[.05, 0], [.045, .012], [.026, .02], [.02, .034], [0, .034]], 28), [0, WY, .402], ZD);
    w.add(m.aluEsc, tubo([[.02, WY - .01, .4], [.06, WY - .025, .402], [.1, WY - .03, .405]], .021, 10, 16)); w.add(m.aluEsc, tor(.0215, .002, 5, 18), [.097, WY - .03, .405], RY); for (const [x, y] of [[-.046, -.03], [.042, -.034], [-.04, .038], [.04, .038]]) w.paraf([x, WY + y, .411], [0, 0, 1], { r: .0075 });
    const e = w.sub([0, WY, 0]); e.add(m.aco, cyl(.0085, .0085, .05, 14), [0, 0, .44], ZD); e.add(m.aco, cyl(.027, .027, .006, 24), [0, 0, .447], ZD); E.spin.push({ obj: e.g, eixo: 'z', k: 1.1, peca: 'bomba_agua' }); }
  // ventoinha (com a polia da bomba)
  { const f = E.peca('ventoinha', [0, .03, .3]), g = f.sub([0, WY, 0]), n = inj ? 9 : 4, RF = .19;
    g.add(m.acoEsc, E.polia(f, .066, .02), [0, 0, .46 - .0], ZD); 
    if (inj) { // viscosa com hélice plástica
      g.add(m.alu, lathe([[0, 0], [.02, 0], [.022, .012], [.062, .016], [.066, .022], [.066, .034], [.055, .04], [.02, .042], [0, .046]], 34), [0, 0, .466], ZD); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; g.add(m.alu, box(.03, .0025, .008), [Math.cos(a) * .046, Math.sin(a) * .046, .508], [0, 0, a]); }
      g.add(m.plast, lathe([[.064, -.012], [.078, -.012], [.08, .012], [.066, .012]], 36), [0, 0, .497], ZD);
    } else { g.add(m.acoEsc, cyl(.03, .03, .03, 24), [0, 0, .48], ZD); g.add(m.pint, cyl(.055, .055, .005, 28), [0, 0, .497], ZD); }
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU + .4, w0 = inj ? .05 : .05, w1 = inj ? .066 : .095, r0 = inj ? .075 : .04, sh = polyR([[r0, -w0 / 2], [RF * .7, -w1 / 2], [RF, -w1 * .42], [RF, w1 * .36], [RF * .7, w1 / 2], [r0, w0 / 2]], .016), gg = ext(sh, .003, 0, 3);
      gg.rotateX(.5); gg.rotateZ(a); g.add(inj ? m.plast : m.pint, gg, [0, 0, .499]);
      if (!inj) { const br = rbox(.075, .032, .005, .002); br.translate(.06, 0, 0); br.rotateX(.18); br.rotateZ(a); g.add(m.pint, br, [0, 0, .5]); for (const r of [.066, .086]) g.add(m.aco, sph(.0045, 8, 5), [Math.cos(a) * r, Math.sin(a) * r, .504]); }
    }
    for (let i = 0; i < 4; i++) { const a = i * PI / 2, r = inj ? .033 : .021, z = inj ? .4695 : .5; E.paraf(g, [Math.cos(a) * r, Math.sin(a) * r, inj ? .508 : z], [0, 0, 1], { r: .0072 }); f.fix([Math.cos(a) * r, WY + Math.sin(a) * r, inj ? .508 : z], [0, 0, 1], 'parafuso'); }
    E.spin.push({ obj: g.g, eixo: 'z', k: 1.1, peca: 'ventoinha' }); }
  // alternador (lado -X, alto)
  const AX = -.185, AY = .165, AZ = .345; { const a = E.peca('alternador', [-.26, .06, .1]);
    a.add(m.alu, lathe([[0, -.052], [.03, -.052], [.05, -.045], [.06, -.03], [.062, -.012]], 32), [AX, AY, AZ], ZD); a.add(m.acoEsc, cyl(.0635, .0635, .024, 36), [AX, AY, AZ], ZD); a.add(m.alu, lathe([[.062, .012], [.06, .03], [.048, .044], [.02, .05], [0, .05]], 32), [AX, AY, AZ], ZD);
    for (let i = 0; i < 12; i++) for (const s of [1, -1]) { const q = i / 12 * TAU; a.add(m.escuro, box(.021, .0075, .003), [AX + Math.cos(q) * .043, AY + Math.sin(q) * .043, AZ + s * .0465], [0, s * .32, q].map((_, k) => [0, 0, q][k])); }
    for (const s of [[.02, -.066], [-.02, .066]]) { a.add(m.alu, rbox(.028, .026, .03, .006), [AX + s[0], AY + s[1], AZ + .01]); }
    a.add(m.ferro, tubo([[AX - .02, AY + .068, AZ + .03], [AX + .05, AY + .092, AZ + .032], [-.06, AY + .072, AZ + .035]], .0065, 12, 8)); a.paraf([AX - .02, AY + .07, AZ + .034], [0, 0, 1], { r: .0085 }); a.paraf([AX + .02, AY - .066, AZ + .026], [0, 0, 1], { r: .0088 }); a.paraf([-.062, AY + .073, AZ + .041], [0, 0, 1], { r: .008 });
    a.add(m.plast, rbox(.03, .02, .016, .003), [AX - .02, AY - .02, AZ - .056]); a.add(m.verm, tubo([[AX - .02, AY - .02, AZ - .062], [AX - .03, AY - .05, AZ - .085], [AX + .03, AY - .09, AZ - .1]], .0035, 12, 6));
    const g = a.sub([AX, AY, 0]); g.add(m.aco, cyl(.05, .05, .003, 30), [0, 0, .402], ZD); for (let i = 0; i < 12; i++) { const q = i / 12 * TAU; g.add(m.aco, box(.024, .002, .012), [Math.cos(q) * .042, Math.sin(q) * .042, .409], [0, 0, q + .3]); }
    g.add(m.aco, cyl(.0085, .0085, .07, 12), [0, 0, .425], ZD); g.add(m.acoEsc, E.polia(a, .034, .018), [0, 0, .46], ZD); g.add(m.zinco, cyl(.0125, .0125, .012, 6), [0, 0, .472], ZD); E.spin.push({ obj: g.g, eixo: 'z', k: 2.4, peca: 'alternador' }); }
  // polia do virabrequim com amortecedor
  const pz = .46, p = E.peca('polia', [0, -.02, .28]), ps = p.sub([0, 0, 0]); let mk;
  ps.add(m.ferro, cyl(RP, RP, .03, 48), [0, 0, PZ], ZD); ps.add(m.borr, cyl(RP - .014, RP - .014, .0312, 40), [0, 0, PZ], ZD); ps.add(m.ferro, cyl(RP - .018, RP - .018, .033, 40), [0, 0, PZ], ZD); ps.add(m.ferro, cyl(.032, .032, .03, 24), [0, 0, PZ - .02], ZD);
  ps.add(m.acoEsc, E.polia(p, .078, .02), [0, 0, pz], ZD); ps.add(m.zinco, cyl(.022, .022, .004, 22), [0, 0, pz + .004], ZD); ps.add(m.zinco, cyl(.0155, .0155, .014, 6), [0, 0, pz + .012], ZD); p.fix([0, 0, pz + .019], [0, 0, 1], 'parafuso');
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .5; E.paraf(ps, [Math.cos(a) * .042, Math.sin(a) * .042, pz + .002], [0, 0, 1], { r: .0075 }); p.fix([Math.cos(a) * .042, Math.sin(a) * .042, pz + .008], [0, 0, 1], 'parafuso'); }
  E.spin.push({ obj: ps.g, eixo: 'z', k: 1, peca: 'polia' });
  mk = ps.sub([Math.cos(ma) * (RP - .004), Math.sin(ma) * (RP - .004), PZ + .0155], new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, ma - PI / 2))); mk.add(m.branco, box(.003, .012, .0016)); mk.add(m.branco, box(.003, .0016, .03), [0, .0042, -.0155]);
  if (inj) for (let i = 0; i < 58; i++) { const a = ma + .9 - i / 60 * TAU; ps.add(m.acoEsc, box(.007, .0046, .007), [Math.cos(a) * (RP + .003), Math.sin(a) * (RP + .003), PZ - .0105], [0, 0, a]); }
  // correia
  { const c = E.peca('correia', [0, .02, .3]); c.add(m.borr, correiaGeo([[0, 0, .077], [0, WY, .065], [AX, AY, .033]], pz, .0125, .0085)); c.fix([AX - .02, AY + .07, AZ + .034], [0, 0, 1], 'esticador'); }

  // radiador e mangueiras
  { const r = E.peca('radiador', [0, .08, .42]), RZ = .6, W = .52, y0 = -.12, y1 = .33, cm = m.preto, tq = inj ? m.plast : m.preto;
    if (inj) { for (const s of [-1, 1]) { r.add(tq, rbox(.05, y1 - y0 + .06, .058, .014, 3), [s * (W / 2 + .02), (y0 + y1) / 2, RZ]); for (let i = 0; i < 9; i++) r.add(tq, box(.053, .005, .061), [s * (W / 2 + .02), y0 + .02 + i * .052, RZ]); } }
    else for (const [y, hh] of [[y1 + .024, .055], [y0 - .02, .045]]) { r.add(tq, rbox(W + .03, hh, .066, .016, 3), [0, y, RZ]); r.add(tq, rbox(W + .036, .008, .072, .002), [0, y < 0 ? y0 : y1, RZ]); }
    r.add(m.core, box(W - .002, y1 - y0, .036), [0, (y0 + y1) / 2, RZ]);
    for (const s of [-1, 1]) if (!inj) r.add(cm, rbox(.02, y1 - y0 + .1, .064, .003), [s * (W / 2 + .008), (y0 + y1) / 2, RZ]); else r.add(m.aluEsc, rbox(W, .012, .05, .002), [0, s > 0 ? y1 + .008 : y0 - .008, RZ]);
    for (const s of [-1, 1]) for (const y of [y0 + .05, y1 - .05]) { const X = s * (W / 2 + (inj ? .058 : .03)); r.add(m.chapa, rbox(.034, .034, .004, .001), [X, y, RZ - .01]); r.paraf([X + s * .003, y, RZ - .008], [0, 0, -1], { r: .008 }); }
    if (!inj) { r.add(m.latao, cyl(.017, .02, .02, 20), [-.06, y1 + .06, RZ]); r.add(m.cromo, lathe([[0, .012], [.012, .011], [.026, .006], [.0275, 0], [.026, -.004]], 26), [-.06, y1 + .073, RZ]); r.add(m.cromo, rbox(.066, .005, .012, .002), [-.06, y1 + .08, RZ]); }
    const mg = (pts, rr) => { r.add(m.borr, tubo(pts, rr, 30, 14)); for (const [a, bb] of [[pts[0], pts[1]], [pts[pts.length - 1], pts[pts.length - 2]]]) { const d = v(bb).sub(v(a)).normalize(); r.add(m.aco, cyl(rr + .0018, rr + .0018, .009, 20), v(a).addScaledVector(d, .014), { d: d.toArray() }); } };
    const topo = inj ? [W / 2 + .02, y1 - .03, RZ - .035] : [.13, y1 + .024, RZ - .035];
    mg([[0, YD + .078, .435], [.0, YD + .082, .462], [.04, YD + .098, .5], [topo[0] - .03, topo[1] + .008, .53], topo.map((k, i) => i === 2 ? k + 0 : k)], .0185);
    mg([[.104, WY - .03, .405], [.13, WY - .034, .409], [.2, WY - .09, .44], [.23, y0 + .06, .51], [inj ? W / 2 + .02 : .2, inj ? y0 + .02 : y0 - .02, RZ - .03]], .021);
    r.add(m.aluEsc, lathe([[.03, 0], [.03, .008], [.022, .014], [.0165, .03], [.0165, .055]], 24), [0, YD + .067, .4], { d: [0, .12, 1] }); for (const e of [-1, 1]) r.paraf([e * .0245, YD + .073, .41], [0, .12, 1], { r: .0065 }); }

  // ------- coletor de escape
  const x = E.peca('escapamento', [.24, -.12, 0]); const XE = .155, YE = inj ? .205 : .212;
  x.add(m.escape, tubo([[XE, YE, PE[0] + .004], [XE + .003, YE - .002, ohv ? MZ + .08 : .15], [XE + .006, YE - .008, MZ], [XE + .003, YE - .002, ohv ? MZ - .08 : -.15], [XE, YE, PE[N - 1] - .004]], .0265, 40, 16)); for (const z of [PE[0] + .004, PE[N - 1] - .004]) x.add(m.escape, sph(.0265, 16, 10), [XE, YE, z]);
  for (const z of PE) { x.add(m.escape, tubo([[.098, YP - .012, z], [.118, YP - .014, z], [.14, YP - .03, z * .985], [XE, YE, z * .97]], .0195, 12, 12)); x.add(m.escape, ext(ret(.046, .05, .012), .009, .0015), [.0985, YP - .012, z], RY); }
  x.add(m.escape, ext(polyR([[-.05, 0], [.05, 0], [.034, -.09], [-.034, -.09]], .012), .05, .012), [XE + .008, YE, -.06 + MZ], RY); x.add(m.escape, ext(ret(.1, .062, .02), .01, .002), [XE + .008, YE - .098, -.06 + MZ], RY.map((_, i) => [-PI / 2, 0, PI / 2][i]));
  x.add(m.ferro, tubo([[XE + .008, YE - .1, -.06], [XE + .008, YE - .19, -.065], [XE + .002, YE - .27, -.1], [XE - .01, YE - .32, -.2], [XE - .03, YE - .335, -.36], [XE - .035, YE - .335, -.44]].map(a => [a[0], a[1], a[2] + MZ]), .024, 40, 16)); x.add(m.escuro, cyl(.0225, .0225, .002, 18), [XE - .035, YE - .335, -.4395 + MZ], ZD);
  for (const z of ohv ? [PE[0] + .03, PE[1] - .026, PE[2] + .026, PE[3] - .03] : [PE[0] + .032, PE[1] - .02, PE[2] - .002 + .02, PE[3] - .018, PE[4] - .02, PE[5] - .032]) { x.add(m.aco, rbox(.004, .03, .022, .001), [.105, YP - .013, z]); x.paraf([.107, YP - .013, z], [1, 0, 0], { r: .0076, mat: m.latao }); }
  for (const e of [-.037, .037]) x.paraf([XE + .008, YE - .104, -.06 + MZ + e], [0, -1, 0], { r: .008, mat: m.latao });

  let mark = { polia: mk.g, fixa: fixa.g };
  if (!inj) carburado(E, { YD, YP, PA, Z, plug, XE, YE, ohv, MZ }); else injecao(E, { YD, YP, Z, plug, XE, YE, PZ, RP, ma, PE });
  E.hits = () => comuns(E); return E.fim({ mark });
}

// a mesma peça deslocada em z
const desl = (p, dz) => { const f = a => { const b = a ? v(a).clone() : V(0, 0, 0); b.z += dz; return b; }; return { add: (m, g, pos, ...r) => p.add(m, g, f(pos), ...r), paraf: (pos, ...r) => p.paraf(f(pos), ...r), fix: (pos, ...r) => p.fix(f(pos), ...r) }; };
function carburado(E, { YD, YP, PA, Z, plug, XE, YE, ohv, MZ }) {
  const m = E.m, B = E.base, XI = .165, YI = .3;
  // coletor de admissão de 3 bocas
  const co0 = E.peca('coletor', [.26, .1, 0]), co = desl(co0, MZ);
  co.add(m.ferro, ext(ret(.045, ohv ? .17 : .4, .018), .042, .014, 5, 3), [XI, YI, 0], RX);
  for (const z of PA) { co0.add(m.ferro, ext(polyR([[.096, YP - .008], [.096, YP + .032], [.13, YP + .034], [.17, YI + .018], [.17, YI - .018], [.13, YP - .004]], .01), .05, .012), [0, 0, z]); co0.add(m.ferro, ext(ret(.074, .046, .012), .009, .0015), [.0985, YP + .012, z], RY); for (const e of [-1, 1]) co0.paraf([.104, YP + .025, z + e * .029], [1, 0, 0], { r: .0076 }); }
  co.add(m.ferro, rbox(.056, .05, .082, .01), [XI, YE + .05, -.0]); // câmara de aquecimento sobre o escape
  co.add(m.ferro, rbox(.088, .034, .1, .01), [XI + .002, YI + .024, 0]); co.add(m.ferro, ext(ret(.096, .112, .016), .009, .0015), [XI + .002, YI + .043, 0], RX); co.add(m.latao, cyl(.006, .006, .02, 6), [XI + .012, YI + .026, ohv ? -.075 : -.15]); co.add(m.borr, tubo([[XI + .012, YI + .036, -.15], [XI + .015, YI + .07, -.16], [XI - .02, YI + .1, -.2], [XI - .06, YI + .11, -.3]].map(a => ohv ? [a[0], a[1] - .02, a[2] + .075] : a), .0055, 14, 8));
  carbo(E, { cx: XI + .002, y: YI + .0485, dz: MZ, mang: [[.045, YD + .2, ohv ? -.15 : -.2], [.03, YD + .2, ohv ? -.16 : -.246]] });

  // distribuidor inclinado para fora, entre os cilindros 3 e 4
  const DP = [-.107, .075, MZ]; B.add(m.pint, cyl(.021, .026, .05, 22), [-.098, .058, MZ], { d: [-.4, 1, 0] });
  const tow = E.distribuidor({ pos: DP, dir: [-.4, 1, 0], ordem: ohv ? [1, 3, 4, 2] : [1, 5, 3, 6, 2, 4], th0: PI * 1.25, esc: 1.18, altura: .098, vac: PI * .5 + .2 });
  const via = ohv ? { 1: [[-.225, .312, .20], [-.182, .345, .25], [-.172, .33, .262]], 2: [[-.2, .32, .16], [-.178, .335, .175]], 3: [[-.222, .315, .098], [-.18, .34, .086]], 4: [[-.2, .33, .08], [-.178, .352, .03], [-.17, .335, -.005]] } : { 1: [[-.235, .305, .1], [-.178, .345, .18], [-.17, .335, .25]], 2: [[-.225, .312, .07], [-.182, .345, .12], [-.172, .33, .155]], 3: [[-.2, .32, .03], [-.178, .335, .055]], 4: [[-.2, .325, -.03], [-.18, .335, -.05]], 5: [[-.225, .312, -.07], [-.182, .345, -.12], [-.172, .33, -.155]], 6: [[-.23, .32, -.09], [-.178, .356, -.19], [-.17, .335, -.255]] };
  for (let i = 1; i <= (ohv ? 4 : 6); i++) E.cabo(i, tow[i], via[i], plug(i));
  // bobina presa ao bloco, atrás do distribuidor
  const ZB = ohv ? -.045 : -.205; const bo = E.bobinaCil([-.15, .16, ZB], [-.12, 1, .06], [-.24, .05, -.03], m.azul); bo.add(m.zinco, rbox(.05, .03, .004, .001), [-.12, .186, ZB], [0, PI / 2, 0]); bo.add(m.zinco, rbox(.036, .003, .03, .001), [-.115, .186, ZB]); for (const e of [-1, 1]) { bo.add(m.zinco, rbox(.004, .026, .036, .001), [-.105, .19, ZB + e * .034]); bo.paraf([-.107, .19, ZB + e * .042], [-1, 0, 0], { r: .007 }); } bo.add(m.zinco, rbox(.004, .02, .1, .001), [-.105, .19, ZB]);
  E.caboBobina(E.torreBob, ohv ? [[-.215, .33, .085], [-.21, .34, .03], [-.18, .305, -.02]] : [[-.215, .325, -.05], [-.205, .335, -.11], [-.175, .305, -.18]]);
  bombaMec(E, { px: -.096, py: .035, pz: ohv ? .228 : .215, cano: [[-.13, .13, .262], [-.105, .22, .34], [-.03, .235, .39], [.06, .25, .392], [.125, .3, .33], [XI + .002, YI + .1085, MZ + .15], [XI + .002, YI + .1205, MZ + .074]] });
}

function bombaMec(E, { px, py, pz, cano }) {
  // bomba de combustível mecânica, à frente, mesmo lado
  const m = E.m, p = E.peca('bomba_comb', [-.22, 0, .04]); p.add(m.pint, ext(ret(.078, .046, .014), .008, .001), [px - .008, py + .008, pz], RY);
  p.add(m.alu, rbox(.036, .03, .034, .008), [px - .026, py + .006, pz]); p.add(m.alu, lathe([[0, -.02], [.026, -.02], [.034, -.01], [.036, .002], [.036, .007], [.033, .01], [.03, .022], [.02, .03], [0, .032]], 30), [px - .064, py - .002, pz]); for (let i = 0; i < 8; i++) E.paraf(p, [px - .064 + Math.cos(i * TAU / 8) * .0315, py + .006, pz + Math.sin(i * TAU / 8) * .0315], [0, 1, 0], { r: .0033, lista: false, mat: m.aco });
  for (const e of [-1, 1]) p.paraf([px - .012, py + .008, pz + e * .03], [-1, 0, 0], { r: .0082 }); p.add(m.latao, cyl(.005, .005, .03, 10), [px - .094, py + .016, pz + .006], XD); p.add(m.borr, tubo([[px - .1, py + .016, pz + .006], [px - .13, py + .01, pz + .01], [px - .14, py - .04, pz], [px - .11, py - .1, pz - .05]], .0062, 18, 8));
  p.add(m.zinco, tubo([[px - .064, py + .028, pz], [px - .064, py + .05, pz], ...cano], .0035, 50, 7));
}
// carburador de corpo duplo e filtro redondo, usados nos motores a carburador
function carbo(E, { cx, y, dz, mang }) {
  const m = E.m;
  // carburador de corpo duplo descendente
  const c = desl(E.peca('carburador', [cx > 0 ? .12 : -.10, .24, 0]), dz);
  c.add(m.baq, ext(ret(.092, .108, .014), .005), [cx, y + .002, 0], RX); c.add(m.alu, ext(ret(.092, .108, .014), .01, .0015), [cx, y + .009, 0], RX);
  c.add(m.alu, rbox(.062, .05, .074, .008), [cx, y + .036, -.014]); c.add(m.alu, rbox(.066, .046, .036, .008), [cx, y + .039, .04]); // cuba à frente
  c.add(m.alu, rbox(.076, .008, .122, .003), [cx, y + .064, .002]); c.add(m.alu, rbox(.06, .014, .044, .005), [cx, y + .074, .036]);
  const tp = ret(.056, .066, .022); furo(tp, -0, .0155, .0135); furo(tp, 0, -.0155, .0135); c.add(m.alu, ext(tp, .03, .0015), [cx, y + .082, -.022], RX); c.add(m.escuro, rbox(.034, .002, .06, .001), [cx, y + .072, -.022]);
  for (const e of [-1, 1]) { c.add(m.latao, cyl(.0128, .0128, .001, 18), [cx, y + .087, -.022 + e * .0155], [0, 0, .3]); c.add(m.alu, box(.026, .003, .003), [cx, y + .092, -.022 + e * .0155]); }
  c.add(m.aco, cyl(.0022, .0022, .07, 8), [cx, y + .09, -.022], ZD); 
  for (const z of [-.03, .0]) c.add(m.zinco, cyl(.0035, .0035, .1, 10), [cx, y + .012, z], XD); c.add(m.zinco, rbox(.003, .04, .014, .001), [cx + .048, y + .024, -.028], [.5, 0, 0]); c.add(m.zinco, rbox(.003, .026, .034, .001), [cx + .05, y + .014, -.012]); c.add(m.zinco, tubo([[cx + .051, y + .034, -.02], [cx + .054, y + .05, .0], [cx + .046, y + .056, .03]], .0018, 10, 5));
  c.add(m.alu, cyl(.016, .016, .012, 20), [cx + .036, y + .036, .04], XD); c.add(m.baq, cyl(.019, .017, .012, 22), [cx - .041, y + .078, -.022], XD); c.add(m.alu, cyl(.021, .021, .008, 22), [cx - .032, y + .078, -.022], XD);
  c.add(m.latao, cyl(.0075, .0075, .022, 12), [cx, y + .072, .064], ZD); c.add(m.latao, cyl(.0045, .0045, .022, 10), [cx + .02, y + .02, -.056], ZD); c.add(m.latao, cyl(.0045, .0045, .022, 10), [cx - .016, y + .02, -.056], ZD); c.add(m.latao, cyl(.0065, .0065, .01, 6), [cx - .014, y + .034, .058], ZD);
  for (const s of [-1, 1]) for (const e of [-1, 1]) { c.paraf([cx + s * .038, y + .014, e * .045], [0, 1, 0], { r: .0068 }); c.paraf([cx + s * .032, y + .068, .002 + e * .054], [0, 1, 0], { r: .0036, mat: m.aco, lista: false }); }
  // filtro de ar redondo
  const f = desl(E.peca('filtro', [cx > 0 ? .06 : -.06, .3, 0]), dz), fy = y + .098, FX = cx - .012, FZ = -.02;
  const lm = E.m.preto; f.add(lm, lathe([[.032, -.006], [.036, -.004], [.04, .002], [.09, .002], [.145, .006], [.152, .012], [.153, .05]], 52), [FX, fy, FZ]); f.add(lm, lathe([[.153, .049], [.157, .052], [.157, .056], [.152, .06], [.138, .064], [.12, .0645], [.115, .069], [.06, .071], [.05, .066], [.02, .066], [0, .066]], 52), [FX, fy, FZ]);
  f.add(m.papel, lathe([[.12, .008], [.12, .05]], 40), [FX, fy, FZ]);
  f.add(lm, ext(ret(.062, .042, .012), .12, .001), [FX + .06, fy + .028, FZ + .175], [0, .28, 0]); f.add(m.escuro, ext(ret(.055, .035, .01), .001), [FX + .0772, fy + .028, FZ + .2335], [0, .28, 0]);
  f.add(m.zinco, cyl(.004, .004, .02, 10), [FX + .012, fy + .072, FZ]); for (const e of [-1, 1]) f.add(m.zinco, rbox(.018, .013, .004, .002), [FX + .012 + e * .012, fy + .078, FZ], [0, 0, e * .5]); f.add(m.zinco, cyl(.013, .014, .003, 18), [FX + .012, fy + .0675, FZ]); f.fix([FX + .012, fy + .08, FZ], [0, 1, 0], 'borboleta');
  f.add(m.verm, ext(ret(.09, .034, .004), .0008), [FX + .0, fy + .0712, FZ + .088], [-PI / 2, 0, 0]); f.add(m.branco, ext(ret(.08, .006, .002), .001), [FX, fy + .0715, FZ + .088], [-PI / 2, 0, 0]);
  f.add(m.borr, tubo([[FX - .13, fy + .02, FZ - .06], [FX - .158, fy + .014, FZ - .09], ...mang], .0085, 16, 10));
}

function injecao(E, { YD, YP, Z, plug, XE, YE, PZ, RP, ma }) {
  const m = E.m, B = E.base, XP = .285, YPl = .345, ZO = -.004, yb = YP + .018;
  // tampão no furo do antigo distribuidor
  B.add(m.pint, cyl(.021, .026, .05, 22), [-.098, .058, 0], { d: [-.4, 1, 0] }); B.add(m.aluEsc, lathe([[.02, 0], [.02, .012], [.014, .018], [0, .018]], 22), [-.107, .081, 0], { d: [-.4, 1, 0] }); B.add(m.pint, ext(ret(.08, .048, .014), .008, .001), [-.104, .043, .215], RY); for (const e of [-1, 1]) E.paraf(B, [-.108, .043, .215 + e * .03], [-1, 0, 0]);
  // coletor de admissão de alumínio, seis tubos longos em arco
  const co = E.peca('coletor', [.26, .2, 0]);
  co.add(m.alu, rbox(.007, .03, .64, .002), [.0985, yb, 0]);
  for (let i = 0; i < 6; i++) {
    const z = Z(i) + ZO; co.add(m.alu, tubo([[.1, yb, z], [.125, yb + .003, z], [.157, yb + .024, z], [.172, yb + .075, z], [.182, yb + .135, z], [.215, yb + .178, z], [.262, yb + .183, z], [.302, yb + .155, z], [.312, yb + .11, z], [.302, YPl + .02, z]], .0205, 25, 14));
    co.add(m.alu, ext(ret(.07, .05, .012), .009, .0015), [.0995, yb, z], RY); co.add(m.alu, cyl(.0135, .015, .03, 16), [.152, yb + .046, z], { d: [-.55, 1, 0] });
    co.add(m.alu, cyl(.0235, .0235, .006, 18, true), [.311, yb + .1, z]);
    co.paraf([.105, yb + .0, z + (i % 2 ? .029 : -.029)], [1, 0, 0], { r: .0078 });
  }
  co.add(m.alu, lathe([[0, -.335], [.03, -.333], [.046, -.32], [.049, -.3], [.049, .3], [.046, .32], [.034, .333], [0, .335]], 28), [XP + .012, YPl - .01, 0], ZD, [1.1, .001 + 1, .001 + 1].map((q, i) => [1.05, 1, .95][i]));
  for (let i = 0; i < 5; i++) co.add(m.alu, tor(.0495, .0018, 4, 22), [XP + .012, YPl - .01, -.224 + i * .112]);
  co.add(m.alu, rbox(.006, .02, .56, .003), [.219, yb + .172, 0]); for (let i = 0; i < 5; i++) co.add(m.alu, rbox(.05, .012, .075, .004), [.24, yb + .165, Z(i) - .056]); // nervura de união
  co.add(m.preto, rbox(.044, .005, .16, .002), [.24, yb + .1755, 0]);
  for (const z of [-.2, .2]) co.add(m.aluEsc, rbox(.02, .11, .016, .004), [.245, .25, z], [0, 0, -.75]);
  co.add(m.alu, cyl(.034, .036, .03, 26), [XP + .012, YPl - .01, .34], ZD); co.add(m.alu, ext(ret(.078, .078, .014), .008, .001), [XP + .012, YPl - .01, .356]);
  co.add(m.borr, tubo([[XP - .02, YPl + .03, -.29], [XP - .06, YPl + .11, -.29], [.12, YD + .23, -.27], [.045, YD + .198, -.246]], .0075, 20, 9));

  // corpo de borboleta, TPS e atuador
  const TX = XP + .012, TY = YPl - .01, TZ = .36; const cb = E.peca('corpo_borb', [.1, .12, .22]);
  cb.add(m.borr, ext(ret(.078, .078, .014), .002), [TX, TY, TZ + .001]); cb.add(m.alu, ext(furo(ret(.078, .078, .014), 0, 0, .029), .009, .001), [TX, TY, TZ + .0065]); cb.add(m.alu, lathe([[.0285, 0], [.0285, .055], [.034, .055], [.034, .05], [.032, .046], [.036, .03], [.036, 0]], 32), [TX, TY, TZ + .01], ZD);
  cb.add(m.latao, cyl(.0284, .0284, .0014, 26), [TX, TY, TZ + .032], { d: [0, .22, 1] }); cb.add(m.aco, cyl(.004, .004, .094, 10), [TX, TY, TZ + .032]); cb.add(m.alu, cyl(.011, .012, .086, 16), [TX, TY, TZ + .032]);
  cb.add(m.zinco, ext(polyR([[-.02, -.012], [.022, -.012], [.022, .006], [0, .022], [-.02, .014]], .006), .004), [TX, TY + .048, TZ + .032], RX); cb.add(m.aco, tubo([[TX + .015, TY + .049, TZ + .025], [TX + .02, TY + .055, TZ - .05], [TX + .015, TY + .075, TZ - .2], [TX + .005, TY + .08, TZ - .4]], .003, 18, 6));
  cb.add(m.alu, rbox(.03, .03, .036, .006), [TX + .044, TY + .005, TZ + .03]); for (const s of [-1, 1]) for (const e of [-1, 1]) cb.paraf([TX + s * .031, TY + e * .031, TZ + .011], [0, 0, 1], { r: .0068 });
  const tps = E.peca('tps', [.02, -.16, .1]); tps.add(m.plast, ext(ret(.05, .032, .01), .014, .002), [TX, TY - .052, TZ + .032], RX); tps.add(m.plast, cyl(.015, .015, .01, 22), [TX, TY - .062, TZ + .032]); tps.add(m.plast, rbox(.022, .013, .03, .003), [TX, TY - .055, TZ + .058]); for (const e of [-1, 1]) tps.paraf([TX + e * .019, TY - .059, TZ + .032], [0, -1, 0], { r: .0042, mat: m.aco });
  tps.add(m.plast, tubo([[TX, TY - .055, TZ + .07], [TX - .002, TY - .058, TZ + .085], [TX - .03, TY - .09, TZ + .07], [TX - .055, TY - .12, TZ]], .0038, 16, 7));
  const at = E.peca('atuador_ml', [.2, 0, .08]); at.add(m.aco, lathe([[0, 0], [.013, 0], [.015, .003], [.015, .036], [.012, .04], [0, .04]], 22), [TX + .058, TY + .006, TZ + .03], XD); at.add(m.plast, rbox(.018, .02, .024, .004), [TX + .106, TY + .006, TZ + .03]); at.add(m.zinco, rbox(.004, .05, .022, .001), [TX + .061, TY + .006, TZ + .03]); for (const e of [-1, 1]) at.paraf([TX + .063, TY + .006 + e * .019, TZ + .03], [1, 0, 0], { r: .0048, mat: m.aco });
  at.add(m.plast, tubo([[TX + .11, TY + .006, TZ + .016], [TX + .112, TY + .004, TZ - .02], [TX + .08, TY - .03, TZ - .07]], .0038, 12, 7));

  // flauta e bicos
  const FXx = .1255, FYy = yb + .1, fl = E.peca('flauta', [-.02, .22, .02]); fl.add(m.aco, ext(ret(.02, .02, .005), .66, .002), [FXx, FYy, 0]); for (let i = 0; i < 6; i++) { const z = Z(i) + ZO; fl.add(m.aco, cyl(.0105, .0105, .018, 18), [FXx + .004, FYy - .009, z], { d: [-.55, 1, 0] }); }
  for (const z of [.22, 0, -.22]) { const zz = z ; fl.add(m.zinco, rbox(.03, .003, .02, .001), [FXx + .02, FYy + .008, zz + .001]); fl.paraf([FXx + .028, FYy + .01, zz], [0, 1, 0], { r: .0068 }); fl.add(m.aluEsc, cyl(.006, .006, .05, 10), [FXx + .028, FYy - .018, zz]); }
  fl.add(m.zinco, lathe([[0, 0], [.017, 0], [.019, .004], [.019, .02], [.022, .021], [.022, .024], [.016, .034], [.005, .036], [.004, .046], [0, .046]], 24), [FXx, FYy + .008, -.3]); fl.add(m.borr, tubo([[FXx, FYy, .33], [FXx, FYy + .003, .355], [FXx - .012, FYy - .03, .368], [FXx - .016, FYy - .09, .366], [FXx - .012, FYy - .13, .35]], .0065, 18, 8)); fl.add(m.borr, tubo([[FXx + .012, FYy + .02, -.3], [FXx + .03, FYy + .02, -.32], [FXx + .02, FYy, -.37], [FXx + .01, FYy - .08, -.4]], .0055, 14, 8));
  const di = V(-.55, 1, 0).normalize();
  for (let i = 0; i < 6; i++) { const z = Z(i) + ZO, o = V(.1462, yb + .056, z), s = E.peca('bico' + (i + 1), [-.06, .16, 0]), q = quatDir(di), a = h => o.clone().addScaledVector(di, h);
    s.add(m.borr, tor(.0075, .0022, 6, 16).rotateX(PI / 2), a(.002), q); s.add(m.aco, cyl(.0075, .006, .014, 16), a(-.002), q); s.add(m.verde, lathe([[.0075, .004], [.0105, .006], [.0105, .022], [.007, .025], [.007, .032], [0, .032]], 18), o, q); s.add(m.borr, tor(.0072, .0018, 6, 16).rotateX(PI / 2), a(.032), q);
    s.add(m.plast, rbox(.016, .013, .013, .003), a(.018).add(V(-.012, -.006, 0)), q); s.add(m.plast, tubo([a(.018).add(V(-.018, -.008, 0)), a(.018).add(V(-.028, -.01, -.006)), a(.018).add(V(-.026, -.018, -.03))], .0028, 8, 6)); s.fix(a(.024), di, 'encaixe'); }

  // bobina de ignição estática (3 bobinas, 6 saídas) atrás, no lado das velas
  const BX = -.142, BY = .165, BZ = -.225, b = E.peca('bobina', [-.22, .06, -.04]); b.add(m.aluEsc, rbox(.012, .1, .16, .004), [-.106, BY - .01, BZ]); b.add(m.baq, rbox(.054, .062, .152, .008), [BX, BY - .012, BZ]); b.add(m.acoEsc, rbox(.06, .016, .13, .002), [BX, BY - .012, BZ]); const tb = {};
  // pares de centelha perdida: 1-6, 2-5, 3-4
  [[1, 6], [2, 5], [3, 4]].forEach(([p1, p2], i) => { const z = BZ + .048 - i * .048; b.add(m.baq, rbox(.05, .012, .034, .004), [BX, BY + .02, z]); [[p1, .0125], [p2, -.0125]].forEach(([n, e]) => { b.add(m.baq, lathe([[.0095, 0], [.008, .012], [.0075, .026], [.004, .026], [.004, .02], [0, .02]], 16), [BX + (e > 0 ? -.012 : .01), BY + .02, z + e * .8]); tb[n] = { p: [BX + (e > 0 ? -.012 : .01), BY + .046, z + e * .8], d: [0, 1, 0] }; }); });
  for (const y of [-1, 1]) for (const e of [-1, 1]) b.paraf([-.113, BY - .01 + y * .041, BZ + e * .069], [-1, 0, 0], { r: .0068 }); b.add(m.plast, rbox(.03, .018, .036, .004), [BX - .03, BY - .028, BZ + .03]); b.add(m.plast, tubo([[BX - .045, BY - .028, BZ + .03], [BX - .06, BY - .032, BZ + .034], [BX - .055, BY - .07, BZ + .02], [-.13, BY - .11, BZ - .05]], .0045, 14, 7));
  const yc = [0, .347, .352, .336, .342, .326, .33], xc = [0, -.158, -.166, -.157, -.165, -.17, -.175]; // calha dos cabos
  for (let i = 1; i <= 6; i++) { const a = tb[i], z = Z(i - 1), z0 = a.p[2], via = []; const s = Math.sign(z - z0); if (Math.abs(z - z0) > .14) via.push([xc[i], yc[i] - .02, z0 + s * .05], [xc[i], yc[i], z0 + s * .1], [xc[i], yc[i], z - s * .06], [-.165, .325, z - s * .012]); else via.push([-.168, .3, z0 + (z - z0) * .3], [-.172, .325, z0 + (z - z0) * .75]); E.cabo(i, a, via, plug(i)); }
  for (const z of [.17, .055, -.055]) B.add(m.plast, rbox(.012, .046, .006, .002), [-.1, .2, z]);

  // sensores
  const st = E.peca('sensor_temp', [-.1, .16, .06]); st.add(m.latao, cyl(.0105, .0105, .01, 6), [-.041, YD + .062, .385], { d: [-1, .3, 0] }); st.add(m.latao, cyl(.007, .007, .018, 14), [-.034, YD + .06, .385], { d: [-1, .3, 0] }); st.add(m.azul, rbox(.018, .024, .018, .003), [-.058, YD + .067, .385], [0, 0, 1.28]); st.add(m.plast, tubo([[-.068, YD + .07, .385], [-.085, YD + .074, .38], [-.09, YD + .07, .35], [-.09, YD + .066, .32]], .0036, 12, 7)); st.fix([-.044, YD + .063, .385], [-1, .3, 0], 'sensor');
  const sa = ma + 1.1, sr = E.peca('sensor_rot', [.16, .1, .1]); // fica junto à roda fônica, lado +X
  { const a = .25, c = Math.cos(a), s = Math.sin(a), P = r => [c * r, s * r, PZ - .0105]; sr.add(m.plast, cyl(.0085, .0085, .034, 18), P(RP + .026), { d: [c, s, 0] }); sr.add(m.plast, rbox(.024, .026, .022, .004), P(RP + .05), [0, 0, a]); sr.add(m.aco, cyl(.004, .004, .002, 12), P(RP + .0088), { d: [c, s, 0] }); sr.add(m.zinco, rbox(.006, .046, .016, .001), [c * (RP + .034) - s * .012, s * (RP + .034) + c * .012, PZ - .0105], [0, 0, a]); const q = [c * (RP + .037) - s * .026, s * (RP + .037) + c * .026, PZ - .0105]; sr.paraf(q, [c, s, 0], { r: .0062 }); sr.add(m.plast, tubo([P(RP + .06), P(RP + .075), [.17, .02, .38], [.155, .03, .3]], .004, 14, 7));
    B.add(m.ferro, rbox(.012, .02, .06, .003), [c * (RP + .027) - s * .026, s * (RP + .027) + c * .026, .395]); B.add(m.ferro, rbox(.06, .02, .012, .003), [.095, .05, .378]); }
  const so = E.peca('sonda', [.18, -.02, 0]); { const o = V(XE + .032, YE - .175, -.063), d = V(1, .35, 0).normalize(), a = h => o.clone().addScaledVector(d, h), q = quatDir(d); so.add(m.aco, cyl(.009, .009, .014, 16), a(-.004), q); so.add(m.aco, cyl(.0125, .0125, .009, 6), a(.007), q); so.add(m.aco, cyl(.0085, .0085, .03, 16), a(.026), q); so.add(m.aco, cyl(.006, .0085, .014, 14), a(.047), q); so.add(m.borr, tubo([a(.05), a(.075), a(.09).add(V(0, .03, .03)), a(.08).add(V(0, .08, .1))], .0042, 16, 7)); so.fix(a(.008), d, 'sensor'); }

  // tubo de ar, medidor de fluxo e caixa do filtro (à frente, lado da admissão)
  const FC = [.365, .2, .49]; const ta = E.peca('tubo_ar', [.06, .22, .12]);
  const san = []; { const cv = curva([[TX, TY, TZ + .058], [TX, TY + .001, TZ + .085], [TX + .006, TY + .02, TZ + .118], [TX + .03, TY + .042, TZ + .135], [.366, TY + .04, .487], [.375, TY + .03, .455]]); const g = new THREE.TubeGeometry(cv, 48, 1, 14, false), p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i <= 48; i++) { const r = .036 + (i > 6 && i < 42 && i % 3 < 1 ? .005 : 0); const c = cv.getPointAt(i / 48); for (let j = 0; j <= 14; j++) { const k = i * 15 + j; p.setXYZ(k, c.x + n.getX(k) * r, c.y + n.getY(k) * r, c.z + n.getZ(k) * r); } } g.computeVertexNormals(); ta.add(m.borr, g); const d1 = cv.getTangentAt(1), e1 = cv.getPointAt(1); E.fimTubo = { p: e1, d: d1 };
    for (const [t, id] of [[.03, 0], [.97, 1]]) { const c = cv.getPointAt(t), d = cv.getTangentAt(t); ta.add(m.aco, cyl(.0375, .0375, .009, 30), c, { d: d.toArray() }); const s = c.clone().add(V(0, .04, 0)); ta.paraf(s, [id ? -1 : 1, 0, 0].map((_, i) => [0, 1, 0][i]), { r: .006, mat: m.aco }); } }
  const { p: e1, d: d1 } = E.fimTubo, dm = V(d1.x, d1.y * .6, d1.z).normalize(), qm = quatDir(dm), am = h => e1.clone().addScaledVector(dm, h);
  const md = E.peca('medidor_ar', [.16, .16, 0]); md.add(m.aluEsc, lathe([[.032, -.016], [.0352, -.016], [.0352, .008], [.039, .01], [.039, .062], [.034, .064], [.034, .078], [.031, .078]], 32), am(0), qm); md.add(m.plast, rbox(.03, .05, .038, .005), am(.036).add(V(0, .047, 0)), qm); md.add(m.plast, rbox(.02, .022, .022, .004), am(.036).add(V(-.022, .052, 0)), qm); md.add(m.branco, rbox(.018, .02, .001, .0004), am(.036).add(V(.0, .0665, 0)), [PI / 2, 0, 0]);
  md.add(m.plast, tubo([am(.036).add(V(-.032, .052, 0)), am(.036).add(V(-.05, .05, .0)), am(.05).add(V(-.05, .03, -.03))], .0045, 10, 7));
  const e2 = am(.078); md.add(m.aluEsc, ext(furo(ret(.09, .09, .012), 0, 0, .031), .006), e2, qm.clone().multiply(quatDir([0, 0, 1]))); for (const a of [-1, 1]) for (const c of [-1, 1]) { const o = V(a * .036, -.0035, c * .036).applyQuaternion(qm).add(e2); md.paraf(o, dm.clone().negate(), { r: .0058, mat: m.aco }); }
  // caixa com elemento plano de papel
  const f = E.peca('filtro', [.3, .06, 0]), qf = qm, cf = am(.081 + .065), fb = (mt, x, y, z, a, b2, c, r) => f.add(mt, rbox(a, b2, c, r, 2), V(x, y, z).applyQuaternion(qf).add(cf), qf);
  fb(m.plast, 0, -.036, 0, .15, .056, .19, .016); fb(m.plast, 0, .03, 0, .154, .06, .194, .016); fb(m.papel, 0, -.004, 0, .15, .01, .19, .003); fb(m.plast, 0, .004, 0, .166, .006, .206, .003); fb(m.plast, 0, -.01, 0, .166, .005, .206, .002); for (let i = -2; i <= 2; i++) { fb(m.plast, 0, .036, i * .034, .158, .05, .006, .002); }
  for (const a of [-1, 1]) for (const c of [-1, 1]) { const o = V(a * .083, -.003, c * .055).applyQuaternion(qf).add(cf); f.add(m.aco, rbox(.004, .034, .018, .001), o, qf); f.fix(o, V(a, 0, 0).applyQuaternion(qf), 'grampo'); }
  f.add(m.plast, tubo([V(0, .055, .05).applyQuaternion(qf).add(cf), V(0, .085, .055).applyQuaternion(qf).add(cf), V(.0, .1, .1).applyQuaternion(qf).add(cf), V(0, .1, .16).applyQuaternion(qf).add(cf)], .03, 16, 16));
}

/* ================= 2.0 QUATRO EM LINHA, COMANDO NO CABEÇOTE, FLUXO CRUZADO ================= */
// polia em +Z; +X = lado do radiador (escape e velas), -X = lado do painel (admissão e alternador)
// tipo: 'quatro' (injeção), 'ohc' (carburador e platinado) ou 'cinco' (cinco cilindros, dois comandos)
function quatroLinha(tipo) {
  const E = new Motor3D(tipo), m = E.m, B = E.base, cinco = tipo === 'cinco', mpi = tipo === 'mpi', carb = tipo === 'ohc', n5 = cinco ? 5 : 4, TR = cinco ? -.093 : 0, MZ = TR / 2, CX = cinco ? [-.05, .05] : [0], RBO = carb ? .0385 : .0428, Z = i => .1395 - i * .093, YD = .215, L = .43 - TR, CY = YD + .118; // CY: centro do comando
  // bloco de ferro
  for (const e of [-1, 1]) { const w = [[.105, -.06], [.105, -.015], [.084, .03], [.081, .0555], [.068, .0555], [.070, .026], [.091, -.019], [.091, -.06]].map(([x, y]) => [x * e, y]); B.add(m.pint, ext(e < 0 ? w.reverse() : w, L, .002), [0, 0, MZ]); }
  const deck = ret(.162, L, .012); for (let i = 0; i < n5; i++) furo(deck, 0, MZ - Z(i), RBO + .0004); B.add(m.pint, ext(deck, .16), [0, YD - .08, MZ], RX);
  for (let i = 0; i < n5; i++) { B.add(m.usin, new THREE.CylinderGeometry(RBO, RBO, .1595, 28, 1, true).scale(-1, 1, 1), [0, YD - .08, Z(i)]); for (const s of [-1, 1]) B.add(m.pint, ext(arco(.043, -PI / 2 + .3, PI / 2 - .3, 12), .085), [s * .044, .105, Z(i)], [-PI / 2, 0, s < 0 ? PI : 0]); }
  for (let i = 0; i <= n5; i++) B.add(m.pint, ext([[.088, .004], [.070, .030], [.066, .057], [-.066, .057], [-.070, .030], [-.088, .004], ...arco(.0312, PI, 0)], .018, .001), [0, 0, .186 - i * .093]);
  for (const s of [-1, 1]) for (let i = 0; i <= n5; i++) { B.add(m.usin, cyl(.006, .006, .001, 10), [s * .066, YD + .0005, .186 - i * .093]); B.add(m.pint, rbox(.010, .10, .012, .003), [s * .083, .115, .186 - i * .093]); }
  for (const s of [-1, 1]) for (const i of [1, 2]) B.add(m.zinco, lathe([[.0185, .004], [.0175, 0], [0, 0]], 22), [s * .0815, .10, Z(i)], { d: [s, 0, 0] });
  B.add(m.pint, rbox(.03, .05, .12, .008), [.092, .02, -.10]); for (const z of [-.145, -.055]) E.paraf(B, [.107, .025, z], [1, 0, 0], { r: .007 });
  // cárter de chapa, mais fundo do lado do volante
  const ct0 = E.peca('carter', [0, -.34, 0]); for (let i = 0; i < n5; i++) for (const s of [-1, 1]) ct0.paraf([s * .1085, -.066, -.165 + TR + i * (.33 - TR) / (n5 - 1)], [0, -1, 0], { r: .0055 });
  { const f = ret(.232, L + .002, .018); f.holes ||= []; f.holes.push(new THREE.Path([[-.087, -.195 + MZ], [-.087, .195 - MZ], [.087, .195 - MZ], [.087, -.195 + MZ]].map(p => new THREE.Vector2(...p)))); ct0.add(m.chapa, ext(f, .005, .0018), [0, -.0625, MZ], RX); }
  ct0.add(m.chapa, ext(polyR([[-.212 + TR, -.064, .003], [-.212 + TR, -.15], [-.19 + TR, -.172], [-.02, -.172], [.03, -.12], [.19, -.112], [.212, -.095], [.212, -.064, .003]], .022), .19, .016, 6, 3), [0, 0, 0], [0, -PI / 2, 0]); E.paraf(ct0, [.04, -.150, -.214 + TR], [0, 0, -1], { r: .010, lista: false });
  // volante, anel de partida e platô
  B.add(m.pint, ext(polyR([[-.14, -.075], [.14, -.075], [.145, .05], [.09, .165], [-.09, .165], [-.145, .05]], .035), .012, .003), [0, 0, -.220 + TR]);
  internosLinha(E, { n: n5, Z, YD, R: RBO - .0006, RC: carb ? .0365 : .043, LB: carb ? .1405 : .134, HC: .036, fase: cinco ? [0, .8 * PI, 1.2 * PI, 1.6 * PI, .4 * PI] : [0, PI, PI, 0], esp: .093, zv: -.240 + TR, Rv: .128, zp: -.250 + TR, rp: .107, jr: .029, ry: .0245, frente: .225, tras: -.222 + TR, xb: .03, pk: [-.152, -.1 + TR] });
  // motor de partida, embaixo da admissão
  B.add(m.chapa, lathe([[0, -.08], [.026, -.08], [.031, -.075], [.032, .045], [.026, .055], [0, .055]], 24), [-.142, .0, -.128 + TR], ZD); B.add(m.chapa, cyl(.019, .019, .065, 18), [-.150, .048, -.15 + TR], ZD); B.add(m.ferro, rbox(.062, .09, .026, .01), [-.136, .014, -.198 + TR]); B.add(m.cobre, cyl(.0038, .0038, .012, 8), [-.154, .052, -.112 + TR], ZD);
  // coxim do lado da correia
  B.add(m.ferro, ext(polyR([[.085, -.03], [.10, .03], [.13, .015], [.175, -.03], [.175, -.044]], .008), .06, .003), [0, -.005, .02]); B.add(m.borr, cyl(.028, .032, .028, 20), [.158, -.062, .02]);
  // vareta de nível
  B.add(m.aco, tubo([[.098, -.045, -.17 + TR], [.115, .02, -.178 + TR], [.122, .16, -.186 + TR], [.128, .30, -.19 + TR]], .0032, 18, 6)); B.add(m.amar, tor(.010, .0021, 6, 16), [.128, .312, -.19 + TR], RY);

  // caixa da correia dentada: chapa de trás, tampa de baixo, engrenagem e tensor
  const ZB = .243, px = .050, py = .128, tx = -.052, ty = .150;
  B.add(m.chapa, ext(polyR([[-.082, -.05], [.082, -.05], [.086, .08], [.078, .205], [-.078, .205], [-.086, .08]], .02), .004), [0, 0, .2195]);
  B.add(m.acoEsc, cyl(.0295, .0295, .024, 22), [0, 0, ZB], ZD); B.add(m.aco, cyl(.035, .035, .002, 26), [0, 0, ZB - .0125], ZD);
  B.add(m.aco, cyl(.026, .026, .022, 26), [tx, ty, ZB], ZD); B.add(m.acoEsc, cyl(.012, .012, .025, 16), [tx, ty, ZB], ZD); E.paraf(B, [tx, ty, ZB + .0125], [0, 0, 1], { r: .0075 }); B.add(m.aco, rbox(.016, .046, .003, .001), [tx - .012, ty - .026, ZB - .013], [0, 0, -.4]);
  B.add(m.plast, ext(polyR([[-.084, -.054], [.084, -.054], [.086, .072], [-.086, .072]], .022), .036, .004), [0, 0, .240]); for (const s of [-1, 1]) for (const y of [-.036, .056]) E.paraf(B, [s * .070, y, .2585], [0, 0, 1], { r: .0058 });

  // agulha do ponto
  const PZ = .278, pz = .306, RP = .069, ma = 1.15; const q0 = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, ma - PI / 2)), fixa = B.sub([Math.cos(ma) * .084, Math.sin(ma) * .084, PZ - .002], q0);
  fixa.add(m.zinco, box(.032, .012, .002), [0, .004, -.004]); fixa.add(m.zinco, box(.032, .002, .016), [0, .010, -.011]); for (let i = -3; i <= 3; i++) fixa.add(i ? m.escuro : m.branco, box(i ? .0014 : .0028, i ? .007 : .010, .001), [i * .0046, .002, -.0028]);

  // cabeçote de alumínio
  const h = E.peca('cabecote', [0, .26, 0]), PE = cinco ? [0, 1, 2, 3, 4].map(Z) : [Z(0) - .024, Z(1) + .024, Z(2) - .024, Z(3) + .024], yb = YD + .046, ye = YD + .026, vd = cinco ? V(0, 1, 0) : V(1, .42, 0), VP = cinco ? [0, YD + .132] : [.0835, YD + .058];
  h.add(m.alu, ext(polyR([[-.082, 0], [.080, 0], [.080, .046], [.070, .073], [-.072, .073], [-.082, .062]], .007), L - .004, .003), [0, YD + .002, MZ]); h.add(m.acoEsc, box(.162, .002, L - .006), [0, YD + .001, MZ]);
  h.add(m.alu, ext((() => { const s = ret(cinco ? .176 : .150, L - .008, .016); s.holes.push(new THREE.Path(ret(cinco ? .15 : .122, L - .036, .01).getPoints().reverse())); return s; })(), .020, .002), [0, YD + .084, MZ], RX); // berço do comando
  for (let i = 0; i < n5; i++) {
    h.add(m.alu, cyl(.0165, .020, .018, 18), cinco ? [0, YD + .075, Z(i)] : [.0755, YD + .0545, Z(i)], { d: vd.toArray() }); h.add(m.escuro, lathe([[.041, 0], [.03, .001], [0, .001]], 24), [0, YD - .0008, Z(i)], { d: [0, -1, 0] });
    h.add(m.alu, rbox(.014, .042, .044, .007), [-.080, yb, Z(i)]); h.add(m.escuro, cyl(.0165, .0165, .001, 18), [-.0872, yb, Z(i)], XD);
    h.add(m.alu, rbox(.012, .036, .038, .007), [.080, ye, PE[i]]); h.add(m.escuro, cyl(.0145, .0145, .001, 18), [.0862, ye, PE[i]], XD);
    for (const s of [-1, 1]) h.add(m.alu, rbox(.007, .036, .008, .002), [s * .081, YD + .026, Z(i) + s * .046 * (s > 0 ? 1 : -1)]);
  }
  for (const X0 of CX) for (let i = 0; i < 2 * n5; i++) { const z = Z(i >> 1) + (i % 2 ? -.021 : .021), mo = []; for (let k = 0; k <= 30; k++) mo.push([Math.cos(k / 30 * TAU * 3) * .0125, k / 30 * .022, Math.sin(k / 30 * TAU * 3) * .0125]); h.add(m.aco, tubo(mo, .0019, 30, 5), [cinco ? X0 : -.016, YD + .073, z]); h.add(m.aco, cyl(.011, .0135, .004, 16), [cinco ? X0 : -.016, YD + .097, z]); if (!cinco) h.add(m.aco, cyl(.0065, .0065, .024, 10), [.030, YD + .084, z]); }
  for (const s of [-1, 1]) for (let i = 0; i < n5; i++) h.paraf([s * (cinco ? .022 : .050), YD + .075, [.186, .062, -.062, -.186, -.279][i] - (cinco && i > 0 && i < 4 ? .031 : 0)], [0, 1, 0], { r: .0078, mat: m.acoEsc });
  // carcaça do termostato na ponta, virada para o radiador
  h.add(m.aluEsc, rbox(.046, .046, .036, .012), [.074, YD + .040, .228]); h.add(m.aluEsc, lathe([[.021, 0], [.021, .006], [.0165, .012], [.0165, .040], [.018, .042], [.0165, .044]], 22), [.095, YD + .042, .230], XD);

  // comando, balancins e engrenagem do comando
  const b = E.peca('balancins', [0, .30, 0]); for (const X0 of CX) { const cs = b.sub([X0, CY, 0]);
  cs.add(m.aco, cyl(.0125, .0125, L + .012, 18), [0, 0, MZ + .006], ZD);
  for (let i = 0; i < 2 * n5; i++) { const z = Z(i >> 1) + (i % 2 ? -.021 : .021), a = cinco ? [0, 1, 4, 2, 3][i >> 1] * TAU / 5 + (X0 > 0 ? 1.9 : 0) + .6 : [0, 1, 3, 2][i >> 1] * PI / 2 + (i % 2 ? 1.9 : 0) + .6; const s = new THREE.Shape(); for (let k = 0; k <= 22; k++) { const t = k / 22 * TAU, r = .0155 + .0068 * Math.pow(Math.max(0, Math.cos(t)), 3); k ? s.lineTo(Math.cos(t) * r, Math.sin(t) * r) : s.moveTo(r, 0); } cs.add(m.usin, ext(s, .015, .0008, 1), [0, 0, z], [0, 0, a]);
    if (cinco) b.add(m.usin, cyl(.0155, .0155, .016, 20), [X0, CY - .0255, z]); else { b.add(m.aco, rbox(.064, .008, .015, .003), [.006, CY - .0215, z], [0, 0, .06]); b.add(m.usin, sph(.0065, 10, 6), [.030, CY - .021, z]); } }
  for (let i = 0; i <= n5; i++) { const z = .186 - i * .093; cs.add(m.usin, cyl(.0165, .0165, .013, 20), [0, 0, z], ZD); b.add(m.aluEsc, rbox(.074, .017, .017, .004), [X0, CY + .0125, z]); b.add(m.aluEsc, rbox(cinco ? .086 : .120, .014, .016, .003), [X0 * .92, CY - .016, z]); for (const s of [-1, 1]) b.paraf([X0 + s * .027, CY + .021, z], [0, 1, 0], { r: .0062, lista: i % 2 === 0 }); }
  if (cinco) { cs.add(m.acoEsc, cyl(.0455, .0455, .021, 44), [0, 0, ZB], ZD); for (let i = 0; i < 5; i++) cs.add(m.escuro, cyl(.007, .007, .0216, 14), [Math.cos(i * TAU / 5) * .028, Math.sin(i * TAU / 5) * .028, ZB], ZD); cs.add(m.aco, cyl(.016, .016, .025, 20), [0, 0, ZB], ZD); E.paraf(cs, [0, 0, ZB + .0125], [0, 0, 1], { r: .0095 }); }
  else { const RC = .056; cs.add(m.acoEsc, ext(furo(furo(furo(furo(furo(new THREE.Shape(Array.from({ length: 88 }, (_, i) => { const a = i / 88 * TAU, r = RC - (i % 4 < 2 ? .0035 : 0); return new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r); })), .030, 0, .011), .0093, .0285, .011), -.0243, .0176, .011), -.0243, -.0176, .011), .0093, -.0285, .011), .021), [0, 0, ZB]);
    cs.add(m.aco, cyl(.016, .016, .025, 20), [0, 0, ZB], ZD); E.paraf(cs, [0, 0, ZB + .0125], [0, 0, 1], { r: .0095 }); cs.add(m.branco, box(.003, .007, .001), [0, .0475, ZB + .0108]); }
  E.spin.push({ obj: cs.g, eixo: 'z', k: .5, peca: 'balancins' }); }

  // tampa de válvulas de alumínio, nervurada
  const t = E.peca('tampa_valv', [0, .44, 0]), yt = YD + .0955, Lt = L - .012;
  if (cinco) { // tampa larga dos dois comandos, com o canal das velas no meio
    t.add(m.borr, ext(ret(.176, Lt, .018), .004), [0, yt, MZ], RX); t.add(m.alu, ext(ret(.180, Lt + .003, .018), .007, .002), [0, yt + .005, MZ], RX);
    t.add(m.alu, ext(polyR([[-.084, 0, .001], [.084, 0, .001], [.084, .034], [.070, .056], [.030, .056], [.024, .044], [-.024, .044], [-.030, .056], [-.070, .056], [-.084, .034]], .010), Lt - .012, .008, 5, 3), [0, yt + .006, MZ]);
    for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) t.add(m.alu, rbox(.006, .006, Lt - .12, .0025), [s * (.040 + i * .012), yt + .0635, MZ - .03]); for (let i = 0; i < 11; i++) t.add(m.alu, rbox(.006, .024, .006, .002), [s * .0905, yt + .022, .17 - i * .044]); }
    for (let i = 0; i < 5; i++) t.add(m.escuro, cyl(.0165, .0165, .001, 22), [0, yt + .0585, Z(i)]);
    t.add(m.plast, lathe([[.020, 0], [.020, .010], [.025, .011], [.027, .015], [.027, .024], [.023, .028], [0, .029]], 28), [.05, yt + .062, .165]); for (let i = 0; i < 2; i++) t.add(m.plast, rbox(.046, .007, .008, .003), [.05, yt + .0925, .165], [0, i * PI / 2 + .3, 0]);
    t.add(m.alu, cyl(.0095, .011, .03, 16), [-.074, yt + .050, -.165], { d: [-1, .5, 0] });
    for (const s of [-1, 1]) for (const z of [-.268, -.12, .03, .175]) t.paraf([s * .086, yt + .009, z], [0, 1, 0], { r: .0062 });
  } else {
  t.add(m.borr, ext(ret(.150, Lt, .018), .004), [0, yt, 0], RX); t.add(m.alu, ext(ret(.153, Lt + .003, .018), .007, .002), [0, yt + .005, 0], RX);
  t.add(m.alu, ext(polyR([[-.068, 0, .001], [.068, 0, .001], [.066, .036], [.048, .058], [-.048, .058], [-.066, .036]], .014), Lt - .012, .008, 5, 3), [0, yt + .006, 0]);
  for (let i = 0; i < 5; i++) t.add(m.alu, rbox(.007, .006, .235, .0025), [-.032 + i * .016, yt + .0655, -.052]); t.add(m.alu, ext(ret(.094, .262, .010), .004, .0015), [0, yt + .064, -.052], RX);
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) t.add(m.alu, rbox(.006, .026, .006, .002), [s * .0675, yt + .024, .16 - i * .04]);
  t.add(m.plast, lathe([[.020, 0], [.020, .010], [.025, .011], [.027, .015], [.027, .024], [.023, .028], [0, .029]], 28), [0, yt + .063, .135]); for (let i = 0; i < 2; i++) t.add(m.plast, rbox(.046, .007, .008, .003), [0, yt + .0935, .135], [0, i * PI / 2 + .3, 0]);
  t.add(m.alu, cyl(.0095, .011, .03, 16), [-.060, yt + .052, -.165], { d: [-1, .5, 0] });
  for (const s of [-1, 1]) for (const z of [-.175, 0, .175]) t.paraf([s * .0705, yt + .009, z * .99], [0, 1, 0], { r: .0062 });
  }

  // velas inclinadas, do lado do escape
  for (let i = 0; i < n5; i++) E.vela(i + 1, [VP[0], VP[1], Z(i)], vd.toArray()); const plug = i => ({ p: [VP[0], VP[1], Z(i - 1)], d: vd.toArray() });

  // filtro de óleo deitado, virado para o radiador
  { const f = E.peca('filtro_oleo', [.2, -.08, 0]), fz = .150, d = V(1, -.30, 0).normalize(), q = quatDir(d), a = k => V(.106, .012, fz).addScaledVector(d, k); B.add(m.aluEsc, rbox(.05, .062, .078, .01), [.088, .014, fz]);
    f.add(m.borr, cyl(.034, .034, .004, 28), a(.0), q); f.add(m.filtroOl, lathe([[0, .001], [.03, .001], [.0405, .003], [.0405, .010], [.0385, .014], [.0385, .080], [.035, .089], [.019, .094], [0, .094]], 32), a(0), q); f.add(m.azul, cyl(.0388, .0388, .02, 32, true), a(.045), q); f.add(m.filtroOl, cyl(.013, .013, .008, 6), a(.097), q); f.fix(a(.094), d, 'rosca'); }

  // bomba d'água tocada pela correia dentada
  { const w = E.peca('bomba_agua', [.05, .02, .26]), e = w.sub([px, py, 0]); w.add(m.aluEsc, ext(polyR([[-.040, -.030], [.040, -.034], [.046, .012], [.026, .040], [-.026, .040], [-.046, .006]], .016), .010, .002), [px, py, .2270]); w.add(m.aluEsc, tubo([[px + .02, py - .012, .222], [px + .045, py - .022, .226], [px + .075, py - .03, .232]], .0185, 10, 16)); w.add(m.aluEsc, tor(.0185, .0018, 5, 18), [px + .073, py - .0295, .232], RY);
    for (const [x, y] of [[-.033, -.018], [.033, -.024], [0, .032]]) w.paraf([px + x, py + y, .2325], [0, 0, 1], { r: .0062 });
    e.add(m.acoEsc, cyl(.027, .027, .020, 22), [0, 0, ZB], ZD); e.add(m.aco, cyl(.030, .030, .0018, 26), [0, 0, ZB + .0105], ZD); e.add(m.aco, cyl(.009, .009, .024, 14), [0, 0, ZB], ZD); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; e.add(m.acoEsc, box(.004, .005, .019), [Math.cos(a) * .0278, Math.sin(a) * .0278, ZB], [0, 0, a]); } E.spin.push({ obj: e.g, eixo: 'z', k: 1.05, peca: 'bomba_agua' }); }

  // alternador baixo, sob a admissão
  const AX = -.180, AY = .062, AZ = .222; { const a = E.peca('alternador', [-.26, -.03, .1]);
    a.add(m.alu, lathe([[0, -.050], [.03, -.050], [.048, -.043], [.057, -.03], [.059, -.012]], 32), [AX, AY, AZ], ZD); a.add(m.acoEsc, cyl(.0605, .0605, .024, 36), [AX, AY, AZ], ZD); a.add(m.alu, lathe([[.059, .012], [.057, .028], [.046, .041], [.02, .047], [0, .047]], 32), [AX, AY, AZ], ZD);
    for (let i = 0; i < 12; i++) for (const s of [1, -1]) { const q = i / 12 * TAU; a.add(m.escuro, box(.020, .007, .003), [AX + Math.cos(q) * .041, AY + Math.sin(q) * .041, AZ + s * .0437], [0, 0, q]); }
    a.add(m.alu, rbox(.028, .026, .03, .006), [AX + .018, AY - .063, AZ + .01]); a.add(m.alu, rbox(.028, .026, .03, .006), [AX - .006, AY + .064, AZ + .01]);
    a.add(m.ferro, tubo([[AX - .006, AY + .067, AZ + .028], [AX + .05, AY + .072, AZ + .030], [-.094, AY + .050, AZ + .030]], .006, 12, 8)); B.add(m.ferro, rbox(.028, .03, .05, .005), [-.093, AY + .05, AZ + .002]); B.add(m.ferro, rbox(.085, .020, .028, .005), [-.125, AY - .065, AZ + .004]);
    a.paraf([AX - .006, AY + .069, AZ + .032], [0, 0, 1], { r: .008 }); a.paraf([AX + .018, AY - .063, AZ + .026], [0, 0, 1], { r: .0084 }); a.paraf([-.096, AY + .051, AZ + .036], [0, 0, 1], { r: .0075 });
    a.add(m.plast, rbox(.03, .02, .016, .003), [AX - .02, AY - .02, AZ - .054]); a.add(m.verm, tubo([[AX - .02, AY - .02, AZ - .06], [AX - .03, AY - .035, AZ - .085], [AX + .005, AY - .045, AZ - .15], [AX + .025, AY - .012, AZ - .28]], .0035, 14, 6));
    const g = a.sub([AX, AY, 0]); g.add(m.aco, cyl(.047, .047, .003, 30), [0, 0, AZ + .056], ZD); for (let i = 0; i < 12; i++) { const q = i / 12 * TAU; g.add(m.aco, box(.022, .002, .010), [Math.cos(q) * .039, Math.sin(q) * .039, AZ + .062], [0, 0, q + .3]); }
    g.add(m.aco, cyl(.0085, .0085, .055, 12), [0, 0, pz - .02], ZD); g.add(m.acoEsc, E.polia(a, .033, .018), [0, 0, pz], ZD); g.add(m.zinco, cyl(.012, .012, .012, 6), [0, 0, pz + .012], ZD); E.spin.push({ obj: g.g, eixo: 'z', k: 2.1, peca: 'alternador' }); }

  // polia do virabrequim com roda fônica
  const p = E.peca('polia', [0, -.02, .28]), ps = p.sub([0, 0, 0]);
  ps.add(m.ferro, cyl(RP, RP, .022, 44), [0, 0, PZ], ZD); ps.add(m.borr, cyl(RP - .010, RP - .010, .0232, 36), [0, 0, PZ], ZD); ps.add(m.ferro, cyl(RP - .013, RP - .013, .025, 36), [0, 0, PZ], ZD); ps.add(m.acoEsc, E.polia(p, .0685, .020), [0, 0, pz], ZD); ps.add(m.zinco, cyl(.021, .021, .004, 22), [0, 0, pz + .004], ZD); ps.add(m.zinco, cyl(.0145, .0145, .013, 6), [0, 0, pz + .0115], ZD); p.fix([0, 0, pz + .018], [0, 0, 1], 'parafuso');
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .5, P = [Math.cos(a) * .037, Math.sin(a) * .037]; E.paraf(ps, [...P, pz + .002], [0, 0, 1], { r: .0065 }); p.fix([...P, pz + .008], [0, 0, 1], 'parafuso'); }
  E.spin.push({ obj: ps.g, eixo: 'z', k: 1, peca: 'polia' }); const mk = ps.sub([Math.cos(ma) * (RP - .004), Math.sin(ma) * (RP - .004), PZ + .0115], q0); mk.add(m.branco, box(.003, .012, .0016)); mk.add(m.branco, box(.003, .0016, .022), [0, .0042, -.0115]);
  if (!carb) for (let i = 0; i < 58; i++) { const a = ma + .9 - i / 60 * TAU; ps.add(m.acoEsc, box(.0065, .0037, .007), [Math.cos(a) * (RP + .0025), Math.sin(a) * (RP + .0025), PZ - .006], [0, 0, a]); }

  // correias: em V do alternador, dentada e a capa de plástico
  { const c = E.peca('correia', [0, .04, .3]); c.add(m.borr, correiaGeo([[0, 0, .0675], [AX, AY, .032]], pz, .0120, .0085));
    c.add(m.borr, correiaGeo([[0, 0, .0345], [px, py, .0315], ...(cinco ? [[.05, CY, .049], [-.05, CY, .049]] : [[0, CY, .0595]]), [tx, ty, .0275]], ZB, .0190, .0045));
    const o = cinco ? polyR([[-.086, .0735, .004], [.086, .0735, .004], [.092, .16], [.112, CY - .02], [.112, CY + .035], [.075, CY + .06], [-.075, CY + .06], [-.112, CY + .035], [-.112, CY - .02], [-.092, .16]], .03) : polyR([[-.086, .0735, .004], [.086, .0735, .004], [.088, .16], [.074, CY + .035], [.040, CY + .069], [-.040, CY + .069], [-.074, CY + .035], [-.088, .16]], .036);
    c.add(m.plast, ext(o, .036, .006, 6, 3), [0, 0, .2435]); c.add(m.plast, ext(ret(.150, .010, .004), .008, .001), [0, .082, .262]);
    for (const X0 of CX) c.add(m.plast, lathe([[.050, 0], [.050, .003], [.044, .0045], [.044, .002], [0, .002]], 34), [X0, CY, .2615], ZD, cinco ? [.88, 1, .88] : null); c.add(m.plast, ext(polyR([[-.044, .10], [.044, .10], [.034, .245], [-.034, .245]], .014), .005, .002), [0, 0, .2625]); for (const s of [-1, 0, 1]) c.add(m.plast, rbox(.005, .11, .004, .0015), [s * .018, .172, .266]);
    for (const [x, y] of [[-.074, .100], [.074, .100], [-.066, CY + .012], [.066, CY + .012]]) c.paraf([x, y, .262], [0, 0, 1], { r: .0062 }); c.fix([AX - .006, AY + .069, AZ + .032], [0, 0, 1], 'esticador'); }

  // radiador na frente do carro (+X), de comprido, com mangueiras; ventoinha elétrica entre ele e o motor
  const RXx = .50, W = .50, y0 = -.13, y1 = .25; { const r = E.peca('radiador', [.40, .08, 0]), g = r.sub([RXx, 0, 0], new THREE.Quaternion().setFromAxisAngle(UP, PI / 2)), yc = (y0 + y1) / 2;
    for (const s of [-1, 1]) { g.add(m.plast, rbox(.046, y1 - y0 + .05, .054, .014), [s * (W / 2 + .018), yc, 0]); for (let i = 0; i < 8; i++) g.add(m.plast, box(.049, .005, .057), [s * (W / 2 + .018), y0 + .02 + i * .048, 0]); g.add(m.aluEsc, rbox(W, .012, .046, .002), [0, s > 0 ? y1 + .008 : y0 - .008, 0]); }
    g.add(m.core, box(W - .002, y1 - y0, .034), [0, yc, 0]); g.add(m.plast, lathe([[0, .020], [.024, .020], [.026, .016], [.026, .004], [.018, 0], [.018, -.02]], 22), [-(W / 2 + .018), y1 + .035, 0]);
    for (const s of [-1, 1]) for (const y of [y0 + .05, y1 - .05]) { const z = s * (W / 2 + .052); r.add(m.chapa, rbox(.004, .032, .032, .001), [RXx - .006, y, z]); r.paraf([RXx - .009, y, z], [-1, 0, 0], { r: .0075 }); }
    const mg = (pts, rr) => { r.add(m.borr, tubo(pts, rr, 30, 14)); for (const [a, bb] of [[pts[0], pts[1]], [pts[pts.length - 1], pts[pts.length - 2]]]) { const d = v(bb).sub(v(a)).normalize(); r.add(m.aco, cyl(rr + .0018, rr + .0018, .009, 20), v(a).addScaledVector(d, .013), { d: d.toArray() }); } };
    mg([[.118, YD + .042, .230], [.16, YD + .044, .232], [.24, YD + .040, .262], [.36, YD + .015, .278], [RXx - .045, y1 - .03, .272], [RXx - .016, y1 - .034, W / 2 + .018]], .0195);
    mg([[px + .070, py - .029, .232], [px + .11, py - .036, .240], [.24, .05, .285], [.33, -.045, .292], [RXx - .06, y0 + .045, .278], [RXx - .016, y0 + .04, W / 2 + .018]], .0205); }
  { const f = E.peca('ventoinha', [-.02, .36, 0]), qX = new THREE.Quaternion().setFromAxisAngle(UP, -PI / 2), FZ = -.03, FY = .06, X = RXx - .052, g0 = f.sub([X, FY, FZ], qX), RF = .148; // eixo local z aponta para o motor
    const sh = ret(.36, .345, .03); furo(sh, 0, 0, RF + .008); g0.add(m.plast, ext(sh, .005, .001), [0, 0, -.014]); g0.add(m.plast, lathe([[RF + .012, -.016], [RF + .012, .012], [RF + .007, .012], [RF + .007, -.016]], 44), [0, 0, 0], ZD);
    for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + PI / 4; const br = rbox(RF - .03, .010, .006, .002); br.translate((RF + .04) / 2, 0, .013); br.rotateZ(a); g0.add(m.plast, br); }
    g0.add(m.aco, lathe([[0, .050], [.024, .050], [.031, .045], [.0325, .010], [.036, .009], [.036, .005], [0, .005]], 28), [0, 0, 0], ZD); g0.add(m.plast, rbox(.02, .014, .016, .003), [0, -.034, .03]);
    const g = g0.sub([0, 0, 0]); g.add(m.plast, lathe([[0, .006], [.034, .005], [.040, 0], [.041, -.016], [.037, -.016], [.036, -.002]], 30), [0, 0, 0], ZD);
    for (let i = 0; i < 6; i++) { const bl = ext(polyR([[.034, -.020], [RF * .7, -.034], [RF, -.030], [RF, .020], [RF * .7, .026], [.034, .016]], .012), .003, 0, 3); bl.rotateX(.42); bl.rotateZ(i / 6 * TAU + [0, .06, -.04, .05, -.05, .03][i]); g.add(m.plast, bl, [0, 0, -.006]); }
    for (const a of [-1, 1]) for (const c of [-1, 1]) f.paraf([X + .010, FY + c * .160, FZ + a * .168], [-1, 0, 0], { r: .0068 }); f.add(m.plast, tubo([[X - .03, FY - .040, FZ], [X - .034, FY - .075, FZ - .01], [X - .014, FY - .14, FZ - .06], [X - .010, FY - .16, FZ - .13]], .004, 14, 7));
    E.spin.push({ obj: g.g, eixo: 'z', k: .8, peca: 'ventoinha' }); }

  // coletor de escape 4 em 2 em 1, descendo na frente e passando por baixo para trás do carro
  { const x = E.peca('escapamento', [.24, -.12, 0]), CX = .165, tz = [-.012, -.052, -.012, -.052], jy = .085;
    PE.forEach((z, i) => { const o = i === 0 || i === n5 - 1, k = o ? .152 : .138, za = o ? -.004 : -.040; x.add(m.escape, ext(ret(.040, .046, .010), .008, .0015), [.0905, ye, z], RY); x.add(m.escape, tubo([[.092, ye, z], [.118, ye - .004, z], [k, ye - .028, z * .94 + za * .06], [CX - .004 + (o ? .006 : -.010), ye - .075, z * .55 + za * .45], [CX, jy + .02, za], [CX, jy - .03, -.022]], .0178, 26, 13)); x.add(m.aco, rbox(.004, .026, .020, .001), [.0965, ye - .001, z + (i % 2 ? .0275 : -.0275)]); x.paraf([.0985, ye - .001, z + (i % 2 ? .0275 : -.0275)], [1, 0, 0], { r: .007, mat: m.latao }); });
    x.add(m.escape, lathe([[.028, .034], [.034, .012], [.029, -.022], [.026, -.045]], 24), [CX, jy - .02, -.022], null, [1, 1, 1.25]); x.add(m.escape, ext(ret(.094, .060, .02), .010, .002), [CX, jy - .066, -.022], [-PI / 2, 0, PI / 2]); x.add(m.escape, ext(ret(.094, .060, .02), .008, .002), [CX, jy - .077, -.022], [-PI / 2, 0, PI / 2]);
    for (const e of [-.036, .036]) x.paraf([CX, jy - .081, -.022 + e], [0, -1, 0], { r: .0076, mat: m.latao });
    x.add(m.ferro, tubo([[CX, jy - .078, -.022], [CX, jy - .15, -.022], [CX - .012, -.155, -.024], [CX - .06, -.200, -.030], [CX - .16, -.207, -.040], [-.12, -.207, -.05], [-.30, -.205, -.05]], .0225, 44, 16)); x.add(m.escuro, cyl(.021, .021, .002, 18), [-.2995, -.205, -.05], XD);
    x.add(m.aluEsc, tor(.0235, .003, 5, 22), [-.22, -.2065, -.05], RY);
    if (!carb) { const so = E.peca('sonda', [.18, -.02, 0]), o = V(CX + .018, -.052, -.024), d = V(1, .35, 0).normalize(), a = k => o.clone().addScaledVector(d, k), q = quatDir(d); so.add(m.aco, cyl(.009, .009, .014, 16), a(-.002), q); so.add(m.aco, cyl(.0125, .0125, .009, 6), a(.009), q); so.add(m.aco, cyl(.0085, .0085, .030, 16), a(.028), q); so.add(m.aco, cyl(.006, .0085, .014, 14), a(.049), q); so.add(m.borr, tubo([a(.052), a(.072), a(.080).add(V(0, .03, -.03)), a(.06).add(V(0, .08, -.10))], .0042, 16, 7)); so.fix(a(.010), d, 'sensor'); } }

  if (carb) carbOHC(E, { YD, CY, Z, yb, yt, plug });
  else {
  /* ------- injeção multiponto (lado -X) ------- */
  const co = E.peca('coletor', [-.26, .2, 0]), XM = x => .0145 - x, XP = XM(.285), YPl = yb + .052;
  co.add(m.alu, rbox(.008, .034, .345 - TR, .002), [-.0895, yb, MZ]);
  for (let i = 0; i < n5; i++) { const z = Z(i), T = (x, y) => [XM(x), yb + y, z];
    co.add(m.alu, tubo([T(.102, 0), T(.127, .002), T(.158, .022), T(.173, .072), T(.184, .130), T(.216, .172), T(.262, .177), T(.302, .150), T(.313, .108), T(.303, .068)], .0212, 25, 14)); co.add(m.alu, ext(ret(.068, .050, .012), .010, .0015), [-.0915, yb, z], RY); co.add(m.alu, cyl(.0135, .015, .03, 16), [XM(.152), yb + .046, z], { d: [.55, 1, 0] }); co.add(m.alu, cyl(.0242, .0242, .006, 18, true), [XM(.312), yb + .100, z]);
    for (const e of [-1, 1]) co.paraf([-.0975, yb + e * .0, z + e * .0272], [-1, 0, 0], { r: .0068, lista: true }); }
  const PX = XP - .012; co.add(m.alu, lathe([[0, -.195 + TR], [.03, -.193 + TR], [.045, -.18 + TR], [.048, -.162 + TR], [.048, .150], [.045, .168], [.034, .180], [0, .182]], 28), [PX, YPl - .01, 0], ZD, [1.05, 1, .95]);
  for (let i = 0; i < n5 - 1; i++) { co.add(m.alu, tor(.0485, .0018, 4, 22), [PX, YPl - .01, Z(i) - .0465]); co.add(m.alu, rbox(.050, .012, .058, .004), [XM(.24), yb + .160, Z(i) - .0465]); }
  co.add(m.alu, rbox(.006, .018, .30 - TR, .003), [XM(.219), yb + .166, MZ]); for (const z of [-.12 + TR, .12]) co.add(m.aluEsc, rbox(.016, .200, .012, .004), [-.170, yb - .030, z], [0, 0, .87]);
  co.add(m.alu, cyl(.034, .036, .03, 26), [PX, YPl - .01, .178], ZD); co.add(m.alu, ext(ret(.076, .076, .014), .008, .001), [PX, YPl - .01, .194]);
  co.add(m.borr, tubo([[PX + .02, YPl + .032, -.16], [PX + .05, YPl + .10, -.17], [-.13, yt + .075, -.168], [cinco ? -.084 : -.070, yt + .057, -.165]], .0072, 20, 9));
  // corpo de borboleta, TPS e atuador
  const TX = PX, TY = YPl - .01, TZ = .198, cb = E.peca('corpo_borb', [-.1, .12, .22]);
  cb.add(m.borr, ext(ret(.076, .076, .014), .002), [TX, TY, TZ + .001]); cb.add(m.alu, ext(furo(ret(.076, .076, .014), 0, 0, .029), .009, .001), [TX, TY, TZ + .0065]); cb.add(m.alu, lathe([[.0285, 0], [.0285, .055], [.034, .055], [.034, .05], [.032, .046], [.036, .03], [.036, 0]], 32), [TX, TY, TZ + .01], ZD);
  cb.add(m.latao, cyl(.0284, .0284, .0014, 26), [TX, TY, TZ + .032], { d: [0, .22, 1] }); cb.add(m.aco, cyl(.004, .004, .094, 10), [TX, TY, TZ + .032]); cb.add(m.alu, cyl(.011, .012, .086, 16), [TX, TY, TZ + .032]); cb.add(m.zinco, ext(polyR([[-.02, -.012], [.022, -.012], [.022, .006], [0, .022], [-.02, .014]], .006), .004), [TX, TY + .048, TZ + .032], RX);
  cb.add(m.aco, tubo([[TX - .015, TY + .049, TZ + .025], [TX - .030, TY + .056, TZ - .02], [TX - .062, TY + .060, TZ - .12], [TX - .070, TY + .050, TZ - .26]], .003, 18, 6)); cb.add(m.alu, rbox(.03, .03, .036, .006), [TX - .044, TY + .005, TZ + .03]); for (const s of [-1, 1]) for (const e of [-1, 1]) cb.paraf([TX + s * .030, TY + e * .030, TZ + .011], [0, 0, 1], { r: .0066 });
  const tps = E.peca('tps', [-.02, -.16, .1]); tps.add(m.plast, ext(ret(.05, .032, .01), .014, .002), [TX, TY - .052, TZ + .032], RX); tps.add(m.plast, cyl(.015, .015, .01, 22), [TX, TY - .062, TZ + .032]); tps.add(m.plast, rbox(.022, .013, .03, .003), [TX, TY - .055, TZ + .058]); for (const e of [-1, 1]) tps.paraf([TX + e * .019, TY - .059, TZ + .032], [0, -1, 0], { r: .0042, mat: m.aco }); tps.add(m.plast, tubo([[TX, TY - .055, TZ + .07], [TX - .002, TY - .060, TZ + .084], [TX - .035, TY - .085, TZ + .065], [TX - .055, TY - .095, TZ - .02]], .0038, 16, 7));
  const at = E.peca('atuador_ml', [-.2, 0, .08]), MX = { d: [-1, 0, 0] }; at.add(m.aco, lathe([[0, 0], [.013, 0], [.015, .003], [.015, .036], [.012, .04], [0, .04]], 22), [TX - .058, TY + .006, TZ + .03], MX); at.add(m.plast, rbox(.018, .02, .024, .004), [TX - .106, TY + .006, TZ + .03]); at.add(m.zinco, rbox(.004, .05, .022, .001), [TX - .061, TY + .006, TZ + .03]); for (const e of [-1, 1]) at.paraf([TX - .063, TY + .006 + e * .019, TZ + .03], [-1, 0, 0], { r: .0048, mat: m.aco }); at.add(m.plast, tubo([[TX - .11, TY + .006, TZ + .016], [TX - .112, TY + .004, TZ - .02], [TX - .08, TY - .03, TZ - .07]], .0038, 12, 7));
  // flauta e bicos
  const FX = XM(.1255), FY = yb + .1, fl = E.peca('flauta', [.02, .22, .02]); fl.add(m.aco, ext(ret(.02, .02, .005), .365 - TR, .002), [FX, FY, MZ]); for (let i = 0; i < n5; i++) fl.add(m.aco, cyl(.0105, .0105, .018, 18), [FX - .004, FY - .009, Z(i)], { d: [.55, 1, 0] });
  for (const z of [.093, -.093 + TR]) { fl.add(m.zinco, rbox(.03, .003, .02, .001), [FX - .02, FY + .008, z]); fl.paraf([FX - .028, FY + .01, z], [0, 1, 0], { r: .0066 }); fl.add(m.aluEsc, cyl(.006, .006, .05, 10), [FX - .028, FY - .018, z]); }
  fl.add(m.zinco, lathe([[0, 0], [.017, 0], [.019, .004], [.019, .02], [.022, .021], [.022, .024], [.016, .034], [.005, .036], [.004, .046], [0, .046]], 24), [FX, FY + .008, -.166 + TR]); fl.add(m.borr, tubo([[FX, FY, -.182 + TR], [FX, FY + .002, -.205 + TR], [FX - .012, FY - .03, -.222 + TR], [FX - .030, FY - .09, -.225 + TR], [FX - .035, FY - .15, -.215 + TR]], .0062, 18, 8)); fl.add(m.borr, tubo([[FX - .014, FY + .02, -.166 + TR], [FX - .034, FY + .02, -.180 + TR], [FX - .036, FY, -.215 + TR], [FX - .045, FY - .09, -.235 + TR]], .0054, 14, 8));
  const di = V(.55, 1, 0).normalize();
  for (let i = 0; i < n5; i++) { const o = V(XM(.1462), yb + .056, Z(i)), s = E.peca('bico' + (i + 1), [.06, .16, 0]), q = quatDir(di), a = k => o.clone().addScaledVector(di, k);
    s.add(m.borr, tor(.0075, .0022, 6, 16).rotateX(PI / 2), a(.002), q); s.add(m.aco, cyl(.0075, .006, .014, 16), a(-.002), q); s.add(m.verde, lathe([[.0075, .004], [.0105, .006], [.0105, .022], [.007, .025], [.007, .032], [0, .032]], 18), o, q); s.add(m.borr, tor(.0072, .0018, 6, 16).rotateX(PI / 2), a(.032), q); s.add(m.plast, rbox(.016, .013, .013, .003), a(.018).add(V(-.014, .004, 0)), q); s.add(m.plast, tubo([a(.018).add(V(-.020, .006, 0)), a(.018).add(V(-.030, .008, -.006)), a(.018).add(V(-.030, .002, -.030))], .0028, 8, 6)); s.fix(a(.024), di, 'encaixe'); }

  if (cinco) { // uma bobina em cima de cada vela
    const bo = E.peca('bobina', [0, .14, 0]), yB = yt + .083;
    for (let i = 0; i < 5; i++) { const z = Z(i); bo.add(m.borr, cyl(.0115, .0125, .034, 18), [0, yB - .020, z]); bo.add(m.baq, rbox(.040, .030, .052, .006), [0, yB + .010, z]); bo.add(m.acoEsc, rbox(.044, .010, .030, .002), [0, yB + .012, z]); bo.add(m.plast, rbox(.018, .014, .018, .003), [-.028, yB + .012, z]); bo.add(m.plast, tubo([[-.036, yB + .012, z], [-.046, yB + .012, z - .012], [-.050, yB + .008, z - .032]], .003, 8, 6)); bo.paraf([0, yB + .020, z - .036], [0, 1, 0], { r: .0055 }); bo.add(m.baq, rbox(.018, .008, .022, .003), [0, yB + .012, z - .034]); }
    bo.add(m.plast, rbox(.010, .010, .42, .003), [-.051, yB + .006, MZ - .01]);
  } else {
  // bobina dupla na ponta do cabeçote, do lado do volante; centelha perdida: 1-4 e 2-3
  const BZ = -.252, BY = YD + .070, bo = E.peca('bobina', [0, .10, -.22]), tb = {}; bo.add(m.aluEsc, rbox(.128, .062, .008, .003), [.012, BY - .012, -.2185]); bo.add(m.baq, rbox(.128, .052, .046, .007), [.012, BY, BZ]); bo.add(m.acoEsc, rbox(.104, .014, .052, .002), [.012, BY - .006, BZ]);
  [1, 4, 2, 3].forEach((n, i) => { const x = .060 - i * .032; bo.add(m.baq, lathe([[.0105, 0], [.009, .012], [.0082, .026], [.004, .026], [.004, .02], [0, .02]], 16), [x, BY + .024, BZ]); bo.add(m.latao, cyl(.0038, .0038, .001, 10), [x, BY + .0455, BZ]); tb[n] = { p: [x, BY + .050, BZ], d: [0, 1, 0] }; });
  for (const s of [-1, 1]) for (const e of [-1, 1]) bo.paraf([.012 + s * .056, BY - .012 + e * .024 - (e > 0 ? .038 : 0) + .012, BZ - .0225], [0, 0, -1], { r: .0060 }); bo.add(m.plast, rbox(.036, .018, .022, .004), [-.018, BY - .010, BZ - .032]); bo.add(m.plast, tubo([[-.018, BY - .012, BZ - .044], [-.022, BY - .022, BZ - .058], [-.06, BY - .04, BZ - .04], [-.105, BY - .07, BZ + .02]], .0045, 14, 7));
  const yc = [0, .372, .358, .344, .331]; for (let i = 1; i <= 4; i++) { const z = Z(i - 1), x = .098 + (4 - i) * .0015; E.cabo(i, tb[i], [[Math.max(tb[i].p[0], .03) + .03, BY + .098 + (4 - i) * .008, BZ + .012], [x, yc[i], -.196], ...(z > -.1 ? [[x, yc[i], (z - .19) / 2]] : []), [x + .004, yc[i] - .004, z - .034], [.142, .331, z - .004]], plug(i)); }
  for (const z of [-.0465, .0465]) { t.add(m.plast, rbox(.040, .006, .007, .002), [.084, yt + .048, z]); t.add(m.plast, rbox(.007, .052, .007, .002), [.1035, .350, z]); }
  }

  // sensores
  const st = E.peca('sensor_temp', [.03, .14, .12]); { const o = V(.070, YD + .062, .230), d = V(.1, 1, .25).normalize(), q = quatDir(d), a = k => o.clone().addScaledVector(d, k); st.add(m.latao, cyl(.007, .007, .014, 14), a(.002), q); st.add(m.latao, cyl(.0105, .0105, .009, 6), a(.011), q); st.add(m.azul, rbox(.016, .022, .016, .003), a(.026), q); st.add(m.plast, tubo([a(.036), a(.046), a(.050).add(V(.018, 0, -.012)), a(.036).add(V(.030, -.004, -.05))], .0034, 12, 7)); st.fix(a(.012), d, 'sensor'); }
  const sr = E.peca('sensor_rot', [.16, .06, .1]); { const a = .12, c = Math.cos(a), s = Math.sin(a), zz = PZ - .006, P = r => [c * r, s * r, zz]; sr.add(m.plast, cyl(.008, .008, .032, 18), P(RP + .024), { d: [c, s, 0] }); sr.add(m.plast, rbox(.022, .024, .020, .004), P(RP + .046), [0, 0, a]); sr.add(m.aco, cyl(.004, .004, .002, 12), P(RP + .0076), { d: [c, s, 0] }); sr.add(m.zinco, rbox(.006, .044, .015, .001), [c * (RP + .031) - s * .012, s * (RP + .031) + c * .012, zz], [0, 0, a]);
    sr.paraf([c * (RP + .034) - s * .025, s * (RP + .034) + c * .025, zz], [c, s, 0], { r: .0058 }); sr.add(m.plast, tubo([P(RP + .056), P(RP + .070), [.150, .030, .25], [.122, .055, .20]], .0038, 14, 7)); B.add(m.aluEsc, rbox(.012, .02, .046, .003), [c * (RP + .026) - s * .025, s * (RP + .026) + c * .025, .256]); }

  // tubo sanfonado, medidor de ar e caixa do filtro
  const ta = E.peca('tubo_ar', [-.06, .22, .12]), cv = curva([[TX, TY, TZ + .058], [TX, TY + .001, TZ + .085], [TX - .006, TY + .014, TZ + .118], [TX - .030, TY + .026, TZ + .140], [TX - .070, TY + .020, TZ + .128], [TX - .080, TY + .006, TZ + .098]]);
  { const g = new THREE.TubeGeometry(cv, 48, 1, 14, false), p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i <= 48; i++) { const r = .035 + (i > 6 && i < 42 && i % 3 < 1 ? .005 : 0), c = cv.getPointAt(i / 48); for (let j = 0; j <= 14; j++) { const k = i * 15 + j; p.setXYZ(k, c.x + n.getX(k) * r, c.y + n.getY(k) * r, c.z + n.getZ(k) * r); } } g.computeVertexNormals(); ta.add(m.borr, g); for (const t of [.03, .97]) { const c = cv.getPointAt(t), d = cv.getTangentAt(t); ta.add(m.aco, cyl(.0365, .0365, .009, 30), c, { d: d.toArray() }); ta.paraf(c.clone().add(V(0, .039, 0)), [0, 1, 0], { r: .006, mat: m.aco }); } }
  const e1 = cv.getPointAt(1), d1 = cv.getTangentAt(1), dm = V(d1.x, d1.y * .6, d1.z).normalize(), qm = quatDir(dm), am = k => e1.clone().addScaledVector(dm, k), sx = p => V(...p).applyQuaternion(qm);
  if (!mpi) { const md = E.peca('medidor_ar', [-.16, .16, 0]); md.add(m.aluEsc, lathe([[.032, -.016], [.0352, -.016], [.0352, .008], [.039, .01], [.039, .062], [.034, .064], [.034, .078], [.031, .078]], 32), am(0), qm); md.add(m.plast, rbox(.03, .05, .038, .005), am(.036).add(V(0, .047, 0)), qm); md.add(m.plast, rbox(.02, .022, .022, .004), am(.036).add(V(-.022, .052, 0)), qm); md.add(m.plast, tubo([am(.036).add(V(-.032, .052, 0)), am(.036).add(V(-.05, .05, 0)), am(.05).add(V(-.05, .03, -.03))], .0045, 10, 7));
  const e2 = am(.078); md.add(m.aluEsc, ext(furo(ret(.09, .09, .012), 0, 0, .031), .006), e2, qm.clone().multiply(quatDir([0, 0, 1]))); for (const a of [-1, 1]) for (const c of [-1, 1]) md.paraf(sx([a * .036, -.0035, c * .036]).add(e2), dm.clone().negate(), { r: .0058, mat: m.aco }); }
  const f = E.peca('filtro', [-.3, .06, 0]), cf = am(.081 + .065), fb = (mt, x, y, z, a, b2, c, r) => f.add(mt, rbox(a, b2, c, r), sx([x, y, z]).add(cf), qm);
  fb(m.plast, 0, -.036, 0, .15, .056, .19, .016); fb(m.plast, 0, .03, 0, .154, .06, .194, .016); fb(m.papel, 0, -.004, 0, .15, .01, .19, .003); fb(m.plast, 0, .004, 0, .166, .006, .206, .003); fb(m.plast, 0, -.01, 0, .166, .005, .206, .002); for (let i = -2; i <= 2; i++) fb(m.plast, 0, .036, i * .034, .158, .05, .006, .002);
  for (const a of [-1, 1]) for (const c of [-1, 1]) { const o = sx([a * .083, -.003, c * .055]).add(cf); f.add(m.aco, rbox(.004, .034, .018, .001), o, qm); f.fix(o, sx([a, 0, 0]), 'grampo'); }
  if (mpi) { // sem medidor de massa: sensor de pressão no coletor e de temperatura do ar no bocal do filtro
    f.add(m.plast, lathe([[.031, -.016], [.0345, -.016], [.0345, .058], [.040, .066], [.040, .080], [.031, .080]], 30), am(0), qm);
    const ar = E.peca('sensor_ar', [-.06, .16, 0]), ao = am(.036), up = k => ao.clone().add(V(0, k, 0)); f.add(m.plast, cyl(.013, .014, .010, 18), up(.037)); ar.add(m.latao, cyl(.0072, .0072, .012, 14), up(.044)); ar.add(m.latao, cyl(.0105, .0105, .008, 6), up(.050)); ar.add(m.plast, cyl(.0085, .0085, .012, 16), up(.060)); ar.add(m.azul, rbox(.018, .016, .014, .003), up(.073)); ar.add(m.plast, tubo([up(.080), up(.092), up(.096).add(V(.014, 0, -.012)), up(.080).add(V(.030, 0, -.05))], .0036, 14, 7)); ar.fix(up(.052), [0, 1, 0], 'sensor');
    const mp = E.peca('sensor_map', [-.04, .24, 0]), mx = XM(.236), my = yb + .177; mp.add(m.plast, rbox(.052, .020, .032, .005), [mx, my, 0]); mp.add(m.plast, rbox(.030, .010, .024, .004), [mx, my + .013, 0]); mp.add(m.branco, rbox(.018, .001, .014, .0004), [mx, my + .0185, 0]); mp.add(m.plast, rbox(.020, .014, .020, .003), [mx + .034, my, 0]); mp.add(m.plast, tubo([[mx + .044, my, 0], [mx + .056, my + .006, -.004], [mx + .064, my + .010, -.04], [mx + .060, my + .004, -.09]], .0036, 14, 7));
    for (const e of [-1, 1]) mp.paraf([mx + e * .020, my + .011, e * .0125], [0, 1, 0], { r: .0048, mat: m.aco });
    mp.add(m.plast, cyl(.0035, .0035, .012, 10), [mx - .031, my, 0], XD); mp.add(m.borr, tubo([[mx - .028, my, 0], [mx - .060, my + .002, 0], [XM(.336), my - .020, 0], [XM(.356), YPl + .045, 0], [XM(.352), YPl + .010, 0], [XM(.338), YPl - .004, 0]], .0052, 26, 9)); }
  }

  E.hits = () => comuns(E); return E.fim({ mark: { polia: mk.g, fixa: fixa.g } });
}

// lado da admissão do quatro cilindros a carburador: distribuidor na ponta do comando, bobina e bomba mecânica
function carbOHC(E, { YD, CY, Z, yb, yt, plug }) {
  const m = E.m, B = E.base, cx = -.200, y = yb + .062, co = E.peca('coletor', [-.26, .1, 0]);
  for (let i = 0; i < 4; i++) { const z = Z(i); co.add(m.alu, tubo([[-.090, yb, z], [-.115, yb + .002, z * .97], [-.150, yb + .012, z * .72], [cx + .012, yb + .034, z * .30]], .0195, 18, 13)); co.add(m.alu, ext(ret(.068, .050, .012), .010, .0015), [-.0915, yb, z], RY); for (const e of [-1, 1]) co.paraf([-.0975, yb, z + e * .0272], [-1, 0, 0], { r: .0068 }); }
  co.add(m.alu, rbox(.080, .044, .125, .014), [cx, y - .028, 0]); co.add(m.alu, ext(ret(.096, .112, .016), .009, .0015), [cx, y - .0055, 0], RX); co.add(m.aluEsc, rbox(.014, .16, .05, .004), [cx + .03, y - .115, 0], [0, 0, -.55]);
  carbo(E, { cx, y, dz: 0, mang: [[-.10, yt + .095, -.155], [-.068, yt + .058, -.165]] });
  // distribuidor tocado pela ponta do comando
  const tow = E.distribuidor({ pos: [0, CY, -.214], dir: [0, 0, -1], ordem: [1, 3, 4, 2], th0: PI * .75, esc: 1.08, altura: .062, vac: PI });
  const yc = [0, .372, .358, .344, .331];
  for (let i = 1; i <= 4; i++) { const z = Z(i - 1), x = .098 + (4 - i) * .0015; E.cabo(i, tow[i], [[tow[i].p.x * .5 + .055, .345 + (4 - i) * .012, -.372], [x, yc[i], -.285], [x, yc[i], -.196], ...(z > -.1 ? [[x, yc[i], (z - .19) / 2]] : []), [x + .004, yc[i] - .004, z - .034], [.142, .331, z - .004]], plug(i)); }
  const bo = E.bobinaCil([-.132, .115, -.190], [-.06, 1, 0], [-.22, .06, -.05], m.azul); bo.add(m.zinco, rbox(.050, .026, .004, .001), [-.108, .14, -.190]); for (const e of [-1, 1]) bo.paraf([-.098, .14 + e * .008, -.193], [0, 0, -1], { r: .005 });
  E.caboBobina(E.torreBob, [[-.05, .350, -.385], [-.115, .335, -.330], [-.142, .265, -.215]]);
  bombaMec(E, { px: -.086, py: .085, pz: .025, cano: [[-.152, .15, .03], [-.165, .20, .05], [-.225, .26, .07], [cx, y + .062, .11], [cx, y + .072, .074]] });
}

export { Motor3D, Saco, cyl, box, rbox, lathe, sph, tor, tubo, polyR, ret, furo, ext, correiaGeo, arco, ZD, XD, RX, RY, quatDir, ruido };
export function buildEngine(tipo) { return DIESEL3D[tipo] ? DIESEL3D[tipo]() : tipo === 'boxer' ? boxer() : /^(quatro|mpi|cinco|ohc)$/.test(tipo) ? quatroLinha(tipo) : seisLinha(tipo === 'injet', tipo === 'ohv'); }

/* ================= INFORMAÇÕES ================= */
const LISTA = {
  boxer: 'filtro carburador coletor distribuidor tampa_dist rotor bobina vela1 vela2 vela3 vela4 cabo1 cabo2 cabo3 cabo4 correia dinamo polia capela bomba_comb tampa_valv_d tampa_valv_e balancim_d balancim_e cabecote_d cabecote_e escapamento platinado condensador embreagem volante bomba_oleo pistao1 pistao2 pistao3 pistao4 carcaca virabrequim bronzinas'.split(' '),
  seis: 'filtro carburador coletor distribuidor tampa_dist rotor bobina vela1 vela2 vela3 vela4 vela5 vela6 cabo1 cabo2 cabo3 cabo4 cabo5 cabo6 correia alternador ventoinha polia bomba_comb bomba_agua tampa_valv balancins cabecote escapamento platinado condensador radiador filtro_oleo embreagem volante carter bomba_oleo pistao1 pistao2 pistao3 pistao4 pistao5 pistao6 bronzinas virabrequim'.split(' '),
  injet: 'tubo_ar filtro corpo_borb tps atuador_ml coletor flauta bico1 bico2 bico3 bico4 bico5 bico6 bobina vela1 vela2 vela3 vela4 vela5 vela6 cabo1 cabo2 cabo3 cabo4 cabo5 cabo6 correia alternador ventoinha polia sensor_temp sensor_rot sonda bomba_agua tampa_valv balancins cabecote escapamento radiador filtro_oleo medidor_ar'.split(' '),
  quatro: 'tubo_ar filtro corpo_borb tps atuador_ml coletor flauta bico1 bico2 bico3 bico4 bobina vela1 vela2 vela3 vela4 cabo1 cabo2 cabo3 cabo4 correia alternador ventoinha polia sensor_temp sensor_rot sonda bomba_agua tampa_valv balancins cabecote escapamento radiador filtro_oleo medidor_ar'.split(' '),
};
LISTA.mpi = LISTA.quatro.map(k => k === 'medidor_ar' ? 'sensor_map' : k).concat('sensor_ar');
for (const t in PECAS_D) LISTA[t] = PECAS_D[t];
export const PECAS = LISTA;
export const ORDEM = { boxer: [1, 4, 3, 2], seis: [1, 5, 3, 6, 2, 4], injet: [1, 5, 3, 6, 2, 4], quatro: [1, 3, 4, 2], mpi: [1, 3, 4, 2], ohc: [1, 3, 4, 2], ohv: [1, 3, 4, 2], cinco: [1, 2, 4, 5, 3] };
const vs = (p, n) => Array.from({ length: n }, (_, i) => p + (i + 1)), C4 = vs('cabo', 4), C6 = vs('cabo', 6), V6 = vs('vela', 6), V4 = vs('vela', 4);
// '#' = mesmo número da peça
const D = {
  filtro: ['Filtro de ar', 'Segura a poeira antes que ela entre no motor.', { boxer: [], seis: [], injet: ['medidor_ar'], quatro: ['medidor_ar'] }],
  carburador: ['Carburador', 'Mistura ar e combustível na proporção certa.', { boxer: ['filtro'], seis: ['filtro'] }],
  coletor: ['Coletor de admissão', 'Leva a mistura (ou o ar) até cada cilindro.', { boxer: ['carburador', 'dinamo', 'escapamento'], seis: ['carburador'], injet: ['corpo_borb', 'flauta', ...vs('bico', 6)], quatro: ['corpo_borb', 'flauta', ...vs('bico', 4)] }],
  distribuidor: ['Distribuidor', 'Manda a centelha para o cilindro da vez e define o ponto.', { boxer: ['tampa_dist'], seis: ['tampa_dist'] }],
  tampa_dist: ['Tampa do distribuidor', 'Recebe a alta tensão da bobina e reparte entre os cabos.', { boxer: C4, seis: C6 }],
  rotor: ['Rotor do distribuidor', 'Gira dentro da tampa e aponta a centelha para cada borne.', { boxer: ['tampa_dist'], seis: ['tampa_dist'] }],
  platinado: ['Platinado', 'Abre e fecha o primário da bobina; a folga define a centelha.', { boxer: ['rotor'], seis: ['rotor'] }],
  condensador: ['Condensador', 'Evita que o platinado queime e reforça a centelha.', { boxer: [], seis: ['rotor'] }],
  bobina: ['Bobina de ignição', 'Transforma a tensão da bateria em alta tensão para as velas.', { boxer: ['tampa_dist'], seis: ['tampa_dist'], injet: C6, quatro: C4 }],
  vela: ['Vela de ignição', 'Solta a faísca que queima a mistura.', { boxer: ['cabo#'], seis: ['cabo#'], injet: ['cabo#'], quatro: ['cabo#'] }],
  cabo: ['Cabo de vela', 'Leva a alta tensão até a vela.', { boxer: [], seis: [], injet: [], quatro: [] }],
  correia: ['Correia', 'Toca o gerador e a refrigeração a partir do virabrequim.', { boxer: [], seis: [], injet: [], quatro: [] }],
  dinamo: ['Dínamo com ventoinha', 'Gera eletricidade e gira a ventoinha que refrigera o motor.', { boxer: ['correia', 'capela'] }],
  alternador: ['Alternador', 'Carrega a bateria com o motor funcionando.', { seis: ['correia'], injet: ['correia'], quatro: ['correia'] }],
  ventoinha: ['Hélice do radiador', 'Puxa ar pelo radiador em baixa velocidade.', { seis: ['radiador'], injet: ['radiador'], quatro: [] }],
  polia: ['Polia do virabrequim', 'Move a correia e traz a marca do ponto.', { boxer: ['correia'], seis: ['correia', 'radiador'], injet: ['correia', 'radiador'], quatro: ['correia'] }],
  capela: ['Capela da ventoinha', 'Direciona o ar da ventoinha para cilindros e cabeçotes.', { boxer: ['filtro', 'carburador', 'bobina', 'correia', ...C4] }],
  bomba_comb: ['Bomba de combustível', 'Puxa o combustível do tanque, movida pelo próprio motor.', { boxer: ['filtro'], seis: [] }],
  bomba_agua: ["Bomba d'água", "Faz a água circular entre o bloco e o radiador.", { seis: ['correia', 'ventoinha'], injet: ['correia', 'ventoinha'], quatro: ['correia', 'radiador'] }],
  tampa_valv: ['Tampa de válvulas', 'Fecha o cabeçote e não deixa o óleo sair.', { seis: ['filtro'], injet: [], quatro: [] }],
  tampa_valv_d: ['Tampa de válvulas direita', 'Fecha o cabeçote dos cilindros 1 e 2; presa por grampo de arame.', { boxer: [] }],
  tampa_valv_e: ['Tampa de válvulas esquerda', 'Fecha o cabeçote dos cilindros 3 e 4; presa por grampo de arame.', { boxer: [] }],
  balancins: ['Balancins', 'Transmitem o movimento das varetas para as válvulas.', { seis: ['tampa_valv'], injet: ['tampa_valv'], quatro: ['tampa_valv', 'correia'] }],
  balancim_d: ['Eixo de balancins direito', 'Abre as válvulas dos cilindros 1 e 2.', { boxer: ['tampa_valv_d'] }],
  balancim_e: ['Eixo de balancins esquerdo', 'Abre as válvulas dos cilindros 3 e 4.', { boxer: ['tampa_valv_e'] }],
  cabecote: ['Cabeçote', 'Fecha os cilindros e abriga válvulas e velas.', { seis: ['balancins', 'coletor', 'escapamento', 'radiador', ...V6], injet: ['balancins', 'coletor', 'escapamento', 'radiador', 'sensor_temp', ...V6], quatro: ['balancins', 'coletor', 'escapamento', 'radiador', 'bobina', 'sensor_temp', ...V4] }],
  cabecote_d: ['Cabeçote direito', 'Fecha os cilindros 1 e 2; alumínio aletado para refrigerar.', { boxer: ['balancim_d', 'coletor', 'escapamento', 'capela', 'vela1', 'vela2'] }],
  cabecote_e: ['Cabeçote esquerdo', 'Fecha os cilindros 3 e 4; alumínio aletado para refrigerar.', { boxer: ['balancim_e', 'coletor', 'escapamento', 'capela', 'vela3', 'vela4'] }],
  escapamento: ['Escapamento', 'Recolhe os gases queimados e abafa o ronco.', { boxer: [], seis: ['coletor'], injet: ['coletor', 'sonda'], quatro: ['sonda'] }],
  radiador: ['Radiador e mangueiras', 'Esfria a água que passa pelo bloco.', { seis: [], injet: ['tubo_ar'], quatro: ['ventoinha'] }],
  embreagem: ['Embreagem', 'Disco e platô: ligam o motor ao câmbio. Gasta, o giro sobe e o carro não anda.', { boxer: [], seis: [], injet: [], quatro: [] }],
  volante: ['Volante do motor', 'Peso que alisa as pulsações e serve de apoio para a embreagem.', { boxer: ['embreagem'], seis: ['embreagem'], injet: ['embreagem'], quatro: ['embreagem'] }],
  carter: ['Cárter', 'Bandeja que guarda o óleo do motor.', { seis: [], injet: [], quatro: [] }],
  bomba_oleo: ['Bomba de óleo', 'Manda óleo com pressão para as bronzinas e o comando.', { boxer: ['polia'], seis: ['carter'], injet: ['carter'], quatro: ['carter'] }],
  pistao: ['Pistão, anéis e biela', 'Recebe a explosão. Os anéis seguram a compressão e raspam o óleo.', { boxer: ['cabecote_@'], seis: ['cabecote', 'carter', 'bomba_oleo'], injet: ['cabecote', 'carter', 'bomba_oleo'], quatro: ['cabecote', 'carter', 'bomba_oleo'] }],
  bronzinas: ['Bronzinas e mancais', 'Casquilhos onde o virabrequim gira sobre um filme de óleo.', { boxer: ['virabrequim'], seis: ['carter', 'bomba_oleo'], injet: ['carter', 'bomba_oleo'], quatro: ['carter', 'bomba_oleo'] }],
  virabrequim: ['Virabrequim', 'Transforma o sobe e desce dos pistões em giro.', { boxer: ['carcaca'], seis: ['bronzinas', 'volante', 'polia', ...vs('pistao', 6)], injet: ['bronzinas', 'volante', 'polia', 'sensor_rot', ...vs('pistao', 6)], quatro: ['bronzinas', 'volante', 'polia', 'sensor_rot', ...vs('pistao', 4)] }],
  carcaca: ['Metade direita da carcaça', 'O bloco do boxer abre ao meio. Dentro ficam o virabrequim e as bronzinas.', { boxer: ['distribuidor', 'bomba_comb', 'dinamo', 'volante', 'bomba_oleo', ...vs('pistao', 4)] }],
  filtro_oleo: ['Filtro de óleo', 'Retém as impurezas do óleo.', { seis: [], injet: [], quatro: [] }],
  tubo_ar: ['Tubo de ar', 'Mangueira sanfonada que liga o medidor à borboleta.', { injet: [], quatro: [] }],
  medidor_ar: ['Medidor de massa de ar', 'Informa à central quanto ar está entrando.', { injet: ['tubo_ar'], quatro: ['tubo_ar'] }],
  sensor_map: ['Sensor de pressão do coletor (MAP)', 'Mede a pressão dentro do coletor. Com ela, o giro e a temperatura do ar, a central calcula quanto ar entrou.', { mpi: [] }],
  sensor_ar: ['Sensor de temperatura do ar', 'Ar frio é mais denso e pede mais combustível. Este sensor avisa a central.', { mpi: [] }],
  corpo_borb: ['Corpo de borboleta', 'Controla o ar que entra conforme o acelerador.', { injet: ['tubo_ar', 'tps', 'atuador_ml'], quatro: ['tubo_ar', 'tps', 'atuador_ml'] }],
  tps: ['Sensor de posição da borboleta (TPS)', 'Diz à central quanto o acelerador está aberto.', { injet: [], quatro: [] }],
  atuador_ml: ['Atuador de marcha lenta', 'Regula o ar que passa com o pé fora do acelerador.', { injet: [], quatro: [] }],
  flauta: ['Flauta de combustível', 'Distribui combustível com pressão para os bicos.', { injet: [], quatro: [] }],
  bico: ['Bico injetor', 'Pulveriza o combustível no duto de admissão.', { injet: ['flauta'], quatro: ['flauta'] }],
  sensor_temp: ['Sensor de temperatura', 'Avisa a central se o motor está frio ou quente.', { injet: [], quatro: [] }],
  sensor_rot: ['Sensor de rotação', 'Lê os dentes da roda fônica e dá a posição do virabrequim.', { injet: [], quatro: [] }],
  sonda: ['Sonda lambda', 'Mede o oxigênio do escape para corrigir a mistura.', { injet: [], quatro: [] }],
};
// motores derivados: ohv (como o seis a carburador), ohc (parte do quatro, com carburador) e cinco (como o quatro)
{ const ate = (l, n) => l.filter(k => !(+(k.match(/\d+$/) || [0])[0] > n)), sem = (l, r) => l.filter(k => !r.test(k)), INJE = /^(sonda|sensor|corpo|flauta|bico|medidor|tubo_ar|tps|atuador)/;
  for (const id in D) { const a = D[id][2]; if (a.seis) a.ohv = ate(a.seis, 4);
    if (a.quatro) a.mpi = sem(a.quatro, /medidor_ar/);
    if (a.quatro) a.cinco = sem(a.quatro, /^cabo\d/).flatMap(k => /4$/.test(k) ? [k, k.replace('4', '5')] : [k]);
    if (!INJE.test(id) && (a.quatro || a.seis)) a.ohc = ate(sem(a.quatro || a.seis, INJE), 4); }
  Object.assign(D.filtro[2], { ohc: [] }); D.coletor[2].ohc = ['carburador']; D.bobina[2].ohc = ['tampa_dist']; D.tampa_valv[2].ohc = ['filtro']; D.cabecote[2].ohc = sem(D.cabecote[2].ohc, /bobina/).concat('distribuidor');
  delete D.medidor_ar[2].mpi; D.filtro[2].mpi = ['tubo_ar', 'sensor_ar']; D.coletor[2].mpi.push('sensor_map');
  D.vela[2].cinco = ['bobina']; delete D.cabo[2].cinco; D.bobina[2].cinco = []; D.tampa_valv[2].cinco = ['bobina']; }
Object.assign(D, INFO_D.novas); for (const id in INFO_D.antes) Object.assign(D[id][2], INFO_D.antes[id]);
// traz tanto o id base ('vela') quanto os ids numerados ('vela1'), estes já com 'antes' resolvido
export const PECA_INFO = {};
for (const [id, [n, d, antes]] of Object.entries(D)) {
  const lim = o => Object.fromEntries(Object.entries(antes).map(([t, a]) => [t, a.map(k => k.replace('#', o).replace('@', o < 3 ? 'd' : 'e'))]));
  PECA_INFO[id] = { n, d, antes: lim('') };
  if (/^(vela|cabo|bico|pistao|cano)$/.test(id)) for (let i = 1; i <= 6; i++) { const a = lim(i); if (i > 4) { delete a.boxer; delete a.quatro; delete a.mpi; delete a.ohv; delete a.ohc; if (i > 5) delete a.cinco; } PECA_INFO[id + i] = { n, d, antes: a }; }
}
// ids concretos que precisam sair antes de `id` naquele tipo de motor
export const antesDe = (tipo, id) => (PECA_INFO[id]?.antes[tipo] || []).slice();

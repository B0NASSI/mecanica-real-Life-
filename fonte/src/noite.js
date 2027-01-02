// dia e noite, farois, luz alta e buzina na estrada
import { pontosLuz } from './luzes.js';
import * as THREE from 'three';
import { MAX } from './leve.js';
const lim = (x, a, b) => Math.max(a, Math.min(b, x)),
  sv = (a, b, x) => ((x = lim((x - a) / (b - a), 0, 1)), x * x * (3 - 2 * x)),
  mix = (a, b, k) => a + (b - a) * k;
const MAXP = 220;

function criaNoite(X) {
  const { cena, spot, sol, ceu, l3 } = X;
  let modo = '',
    ligada = 0,
    k = 0,
    crep = 0,
    base = null,
    ui = null,
    alta = 0, // dedo segurando
    pisca = 9, // tempo desde o ultimo toque
    conta = 0,
    segB = 0,
    tU = 0,
    t = 0,
    pilha = [],
    postes = null;
  // um dia dura 24 minutos de relogio: 16 de sol e 8 de noite. Pelo relogio real, os amigos da sala veem a mesma hora.
  function hora() {
    if (modo == 'dia') return 11;
    if (modo == 'noite') return 22;
    const m = (Date.now() / 6e4) % 24;
    return m < 16 ? 6 + (m / 16) * 12.5 : (18.5 + ((m - 16) / 8) * 11.5) % 24;
  }
  const escuro = h => (h > 12 ? sv(17.7, 19.6, h) : 1 - sv(4.9, 6.6, h));

  // ---------- ceu: soma estrelas e o clarao do por do sol por cima da foto
  const U = { k: { value: 0 }, c: { value: 0 }, s: { value: new THREE.Vector3() } };
  const domo = new THREE.Mesh(
    new THREE.SphereGeometry(50, 32, 20),
    new THREE.ShaderMaterial({
      uniforms: U,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
      fog: false,
      blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
      fragmentShader: `precision highp float;varying vec3 d;uniform float k,c;uniform vec3 s;
float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
void main(){vec3 n=normalize(d);float y=n.y;vec3 o=mix(vec3(.05,.075,.13),vec3(.008,.014,.045),smoothstep(0.,.55,y))*k*step(-.02,y);
vec3 g=n*95.;vec3 i=floor(g);float r=h(i);if(r>.985&&y>.12){vec3 f=fract(g)-.5;o+=vec3(.9,.95,1.)*smoothstep(.34,.0,length(f))*k*(.35+.65*fract(r*913.))*smoothstep(.12,.3,y);}
vec3 m=normalize(vec3(-.5,.42,-.75));float q=dot(n,m);o+=k*(vec3(.95,.93,.82)*smoothstep(.99915,.9994,q)+vec3(.12,.14,.2)*pow(max(q,0.),160.));
float l=max(dot(normalize(vec2(n.x,n.z)),normalize(s.xz)),0.);o+=c*(vec3(.62,.24,.05)*exp(-abs(y-.03)*7.)*(.35+.65*l*l)+vec3(.16,.05,.10)*exp(-max(y,0.)*3.));
gl_FragColor=vec4(o,1.);}`,
    }),
  );
  domo.frustumCulled = false;
  domo.visible = false;
  cena.add(domo);

  // ---------- pontos de luz (farois, lanternas e postes) num desenho so
  const gp = new THREE.BufferGeometry(),
    aP = new THREE.BufferAttribute(new Float32Array(MAXP * 3), 3).setUsage(THREE.DynamicDrawUsage),
    aC = new THREE.BufferAttribute(new Float32Array(MAXP * 3), 3).setUsage(THREE.DynamicDrawUsage),
    aD = new THREE.BufferAttribute(new Float32Array(MAXP * 3), 3).setUsage(THREE.DynamicDrawUsage);
  gp.setAttribute('position', aP);
  gp.setAttribute('cor', aC);
  gp.setAttribute('dir', aD); // x,z para onde aponta e tamanho
  const uH = { value: 800 },
    pts = new THREE.Points(
      gp,
      new THREE.ShaderMaterial({
        uniforms: { H: uH },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexShader:
          'attribute vec3 cor,dir;varying vec3 c;uniform float H;void main(){vec3 v=cameraPosition-position;float l=length(v);float f=dot(dir.xy,dir.xy)<.1?1.:smoothstep(.05,.75,dot(normalize(v.xz),dir.xy));c=cor*f*clamp(1.2-l/520.,0.,1.);vec4 m=viewMatrix*vec4(position+v/l*.35,1.);gl_Position=projectionMatrix*m;gl_PointSize=f<.01?0.:clamp(dir.z*H/-m.z,2.5,H*.16);}',
        fragmentShader: 'precision mediump float;varying vec3 c;void main(){float r=length(gl_PointCoord-.5)*2.;float a=max(0.,1.-r);gl_FragColor=vec4(c*(a*a*a*.8+smoothstep(.3,.08,r)),1.);}',
      }),
    );
  pts.frustumCulled = false;
  pts.visible = false;
  pts.renderOrder = 5;
  cena.add(pts);
  // mancha escura embaixo de cada veiculo, no lugar da sombra do sol
  const MM = 48,
    man = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ map: X.mancha, transparent: true, depthWrite: false, opacity: 0.8, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }),
      MM,
    ),
    mE = [new THREE.Matrix4(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  let nM = 0;
  man.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  ((man.frustumCulled = false), (man.visible = false), (man.renderOrder = 1), cena.add(man));
  function mancha(R, x, z, hx, hz, hl, hw) {
    if (nM >= MM) return;
    const [M, a, b, c] = mE,
      f = hl * 0.7,
      y1 = R.alto(x + hx * f, z + hz * f),
      y0 = R.alto(x - hx * f, z - hz * f),
      l = hl * 2.24,
      w = hw * 3;
    (a.set(hx, (y1 - y0) / (2 * f), hz).multiplyScalar(l), b.set(-hx * (y1 - y0) / (2 * f), 1, -hz * (y1 - y0) / (2 * f)), c.set(-hz * w, 0, hx * w));
    (M.makeBasis(a, b, c), M.setPosition(x, (y0 + y1) / 2 + 0.025, z), man.setMatrixAt(nM++, M));
  }
  let nP = 0;
  function luz(x, y, z, r, g, b, dx, dz, tam) {
    if (nP >= MAXP) return;
    const i = nP++ * 3;
    ((aP.array[i] = x), (aP.array[i + 1] = y), (aP.array[i + 2] = z), (aC.array[i] = r), (aC.array[i + 1] = g), (aC.array[i + 2] = b), (aD.array[i] = dx), (aD.array[i + 1] = dz), (aD.array[i + 2] = tam));
  }
  // um veiculo: centro, direcao, meio comprimento, meia largura
  // lz: lugar certo dos farois e lanternas naquele modelo; ob: o objeto na cena, para seguir a inclinacao dele
  const vL = new THREE.Vector3();
  function veic(x, y, z, hx, hz, hl, hw, alto, grande, fr = 1, tr = 1, lz = null, ob = null) {
    const w = hw * 0.76,
      f = alto ? 1.5 : 0.8 * k,
      v = 0.75 * k;
    if (lz && ob) {
      ob.updateWorldMatrix(true, false);
      const P = (L, d, ...c) => {
        for (const q of L) (vL.fromArray(q).applyMatrix4(ob.matrixWorld), luz(vL.x, vL.y, vL.z, c[0], c[1], c[2], hx * d, hz * d, c[3]));
      };
      if (fr && lz.f) (f > 0.03 && P(lz.f, 1, f, f * 0.93, f * 0.74, alto ? 1.9 : 0.95), (fr = 0));
      if (tr && lz.r) (v > 0.03 && P(lz.r, -1, v, v * 0.09, v * 0.05, 0.5), (tr = 0));
    }
    for (const s of [-1, 1]) {
      const px = -hz * s * w,
        pz = hx * s * w;
      fr && f > 0.03 && luz(x + hx * hl + px, y + (grande ? 0.95 : 0.7), z + hz * hl + pz, f, f * 0.93, f * 0.74, hx, hz, alto ? 1.9 : 0.95);
      tr && v > 0.03 && luz(x - hx * hl + px, y + (grande ? 0.9 : 0.8), z - hz * hl + pz, v, v * 0.09, v * 0.05, -hx, -hz, 0.5);
    }
  }
  const piscou = q => (q < 0.17 || (q > 0.33 && q < 0.52) ? 1 : 0);

  // ---------- postes nas empresas, vilas e no posto
  function plantaPostes(R) {
    const L = [],
      P = [...R.lugares.map(p => R.ponto(p.n)), ...['posto0', 'posto1', 'frig', 'sadia'].map(R.ponto)].map(p => [p.x, p.z]);
    for (const [x, z] of P) {
      const [bx, bz, a] = R.beira(x, z);
      if (Math.hypot(bx - x, bz - z) > 150) continue;
      // do outro lado da estrada, para nao fechar a entrada
      const c = Math.cos(a),
        s = -Math.sin(a),
        l = Math.sign((x - bx) * -s + (z - bz) * c) || 1;
      for (const d of [-17, 17]) {
        const px = bx + c * d + s * l * 9.5,
          pz = bz + s * d - c * l * 9.5;
        if (L.some(q => Math.hypot(q[0] - px, q[1] - pz) < 20) || P.some(q => q[0] != x && q[1] != z && Math.hypot(q[0] - px, q[1] - pz) < 22)) continue;
        L.push([px, pz, Math.atan2(-s * l, c * l)]);
      }
    }
    const g = new THREE.Group(),
      mast = new THREE.CylinderGeometry(0.07, 0.12, 7.6, 7).translate(0, 3.8, 0),
      braco = new THREE.BoxGeometry(0.09, 0.09, 2.2).translate(0, 7.5, 1),
      cab = new THREE.BoxGeometry(0.3, 0.1, 0.7).translate(0, 7.46, 2.2),
      cinza = new THREE.MeshStandardMaterial({ color: '#8a8f90', roughness: 0.6, metalness: 0.3 }),
      vid = new THREE.MeshStandardMaterial({ color: '#d8dad2', roughness: 0.4, emissive: '#ffd9a0', emissiveIntensity: 0 }),
      poca = new THREE.MeshBasicMaterial({
        transparent: true,
        depthWrite: false,
        fog: false,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
        map: X.tex(128, 128, (x, w, h) => {
          const q = x.createRadialGradient(64, 64, 2, 64, 64, 63);
          (q.addColorStop(0, 'rgba(255,205,130,.5)'), q.addColorStop(0.45, 'rgba(255,190,110,.2)'), q.addColorStop(1, 'rgba(255,180,90,0)'), (x.fillStyle = q), x.fillRect(0, 0, w, h));
        }),
      }),
      chao = new THREE.PlaneGeometry(17, 17).rotateX(-Math.PI / 2).translate(0, 0.05, 3.4),
      M = new THREE.Matrix4(),
      put = (geo, m) => {
        const I = new THREE.InstancedMesh(geo, m, L.length);
        L.forEach(([x, z, a], i) => I.setMatrixAt(i, M.makeRotationY(a).setPosition(x, R.alto(x, z), z)));
        ((I.frustumCulled = false), g.add(I));
        return I;
      };
    // vilas do interior: um poste ao lado do salao
    for (const q of R.LI.sit) {
      const [x, z, a] = [q.ox + q.tx * 19 - q.nx * 6.5, q.oz + q.tz * 19 - q.nz * 6.5, Math.atan2(q.nx, q.nz)];
      L.push([x, z, a]);
    }
    if (L.length) (put(mast, cinza), put(braco, cinza), put(cab, vid));
    // debaixo das coberturas dos postos de combustivel
    const cob = R.bombas.map(q => [q.x, q.z]).filter(q => q.every(Number.isFinite));
    if (L.length) {
      const N = L.length;
      const I = (g.poca = new THREE.InstancedMesh(chao, poca, N + cob.length)),
        S = new THREE.Vector3(1.5, 1, 1.5);
      L.forEach(([x, z, a], i) => I.setMatrixAt(i, M.makeRotationY(a).setPosition(x, R.alto(x, z), z)));
      cob.forEach(([x, z], i) => I.setMatrixAt(N + i, M.makeScale(S.x, 1, S.z).setPosition(x, R.alto(x, z) + 0.03, z - 5.1)));
      ((I.frustumCulled = false), g.add(I));
    }
    cena.add(g);
    postes = { g, vid, poca, L: L.map(([x, z, a]) => [x + Math.sin(a) * 2.2, R.alto(x, z) + 7.35, z + Math.cos(a) * 2.2]).concat(cob.map(([x, z]) => [x, R.alto(x, z) + 4.7, z])) };
  }

  // ---------- botoes
  const relogio = () => {
    const h = hora(),
      H = h | 0;
    return `${String(H).padStart(2, '0')}:${String((((h - H) * 6) | 0) * 10).padStart(2, '0')}`;
  };
  // cada aperta e solta, com a hora certa, para o ritmo chegar igual nos amigos
  const toques = [];
  let nT = 0;
  function toque() {
    nT = (nT + 1) % 1000;
    toques.push(performance.now());
    toques.length > 5 && toques.shift();
  }
  function buzina(on) {
    if (on) {
      if (segB) return;
      (toque(), (segB = 1), X.ef('buzina', { on: 1, tipo: X.motor() }), cumprimenta());
    } else if (segB) (toque(), (segB = 0), X.ef('buzina', { on: 0 }));
  }
  function farol(on) {
    if (on) ((alta = 1), (pisca = 0), (conta = (conta + 1) % 1000), X.ef('tec', { g: 0.5 }), cumprimenta());
    else alta = 0;
  }
  function monta() {
    const b = 'pointer-events:auto;width:54px;height:54px;min-height:0;min-width:0;padding:0;border-radius:50%;border:2px solid #f4ead255;background:#0b1c1ed0;color:#f4ead2;box-shadow:0 4px 12px #0009;display:grid;place-items:center;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none',
      sv = p => `<svg viewBox="0 0 24 24" width="29" height="29" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" style="pointer-events:none">${p}</svg>`;
    ui = document.createElement('div');
    ui.id = 'bzf';
    ui.style.cssText = 'position:fixed;inset:0;z-index:3;pointer-events:none';
    ui.innerHTML = `<div id="bzP" style="position:absolute;display:flex;flex-direction:column;gap:10px"><button id="bzF" aria-label="Luz alta" style="${b}">${sv('<path d="M13 5c5 0 8 3 8 7s-3 7-8 7c-1.6-4.6-1.6-9.4 0-14z"/><path d="M9 6H2.5M8.3 10H2.5M8.3 14H2.5M9 18H2.5"/>')}<i style="display:none;position:absolute;left:44px;margin-top:34px;min-width:20px;height:20px;border-radius:5px;background:#f4ead2;color:#0b1c1e;font:700 13px/20px Barlow,Arial;text-align:center;pointer-events:none">L</i></button><button id="bzB" aria-label="Buzina" style="${b}">${sv('<path d="M3 10v4M3 12h4.5C12 12 16 9.500 18 6v12c-2-3.500-6-6-10.500-6"/><path d="M20.800 9.500c.8 1.500.8 3.500 0 5"/><path d="M7.500 12v5h3.500v-4.400"/>')}<i style="display:none;position:absolute;left:44px;margin-top:34px;min-width:20px;height:20px;border-radius:5px;background:#f4ead2;color:#0b1c1e;font:700 13px/20px Barlow,Arial;text-align:center;pointer-events:none">H</i></button></div><div id="bzH" style="position:absolute;left:calc(16px + env(safe-area-inset-left,0px));top:calc(${innerHeight < 480 ? 204 : 266}px + env(safe-area-inset-top,0px));color:#fff;font:700 17px 'Barlow Condensed','Arial Narrow',Arial;font-variant-numeric:tabular-nums;text-shadow:0 1px 3px #000,0 0 6px #000a"></div>`;
    document.body.append(ui);
    const seg = (id, f) => {
      const e = ui.querySelector(id);
      e.onpointerdown = v => {
        v.preventDefault();
        try {
          e.setPointerCapture(v.pointerId);
        } catch {}
        f(1);
      };
      e.onpointerup = e.onpointercancel = e.onlostpointercapture = () => f(0);
      e.oncontextmenu = v => v.preventDefault();
    };
    (seg('#bzB', buzina), seg('#bzF', farol));
    tU = 0;
  }
  // em pe: na beirada, logo acima do volante. Deitado: ao lado do volante
  function lugar() {
    const v = document.querySelector('#pd #vo'),
      P = ui.querySelector('#bzP'),
      r = v && v.getBoundingClientRect();
    // deitado: o mapa encolhe se for preciso para nao cair em cima do volante
    const G = document.getElementById('gps');
    if (G) {
      const pq = Math.min(innerWidth, innerHeight) < 500 ? 0.84 : 1,
        e = innerHeight < 480 && r && r.width ? lim((r.top - 8 - G.offsetTop) / G.offsetHeight, 0.55, pq) : pq;
      ((G.style.transformOrigin = '0 0'), (G.style.transform = e < 1 ? `scale(${e.toFixed(3)})` : ''));
    }
    // no computador, pelo teclado, nao ha volante na tela: canto de baixo, com a tecla escrita
    const tc = !r || !r.width;
    for (const e of P.querySelectorAll('i')) e.style.display = tc ? '' : 'none';
    if (tc) ((P.style.left = '16px'), (P.style.top = innerHeight - 138 + 'px'));
    else if (innerHeight < 480 || r.top < 464) ((P.style.left = r.right + 14 + 'px'), (P.style.top = r.bottom - 120 + 'px'));
    else ((P.style.left = 'calc(12px + env(safe-area-inset-left,0px))'), (P.style.top = r.top - 134 + 'px'));
  }
  addEventListener('resize', () => ((tU = 0), ui && lugar()));
  addEventListener('keydown', e => {
    if (!ligada || e.repeat || (/INPUT|TEXTAREA/.test(e.target.tagName) && e.target.type != 'range')) return;
    e.code == 'KeyH' ? buzina(1) : e.code == 'KeyL' && farol(1);
  });
  addEventListener('keyup', e => {
    e.code == 'KeyH' ? buzina(0) : e.code == 'KeyL' && farol(0);
  });
  const solta = () => (buzina(0), farol(0));
  addEventListener('blur', solta);
  document.addEventListener('visibilitychange', solta);

  // quem vem de frente responde
  function cumprimenta() {
    const R = X.rua(),
      T = R.transito,
      p = R.pos;
    if (!T) return;
    const hx = Math.cos(p.psi),
      hz = -Math.sin(p.psi);
    let m = null,
      md = 1e9;
    for (const q of T.perto(p.X, p.Z, 130)) {
      const dx = q.x - p.X,
        dz = q.z - p.Z,
        d = dx * hx + dz * hz;
      if (q.reb || d < 12 || q.tx * hx + q.tz * hz > -0.5 || (q.v.cum && t - q.v.cum < 25)) continue;
      d < md && ((md = d), (m = q));
    }
    if (!m) return;
    m.v.cum = t;
    pilha.push({ v: m.v, t: t + 0.35 + Math.random() * 0.3, d: md });
  }

  // ---------- por quadro
  const cF = new THREE.Color(),
    NB = new THREE.Color('#0b121c'),
    CR = new THREE.Color('#b8825c'),
    CEUA = new THREE.Color('#bcd3ea'),
    CEUD = new THREE.Color('#e6d9c4'),
    DIA = new THREE.Color('#9db0b6'),
    SOLD = new THREE.Color('#ffe3b8'),
    SD = new THREE.Color(),
    SN = new THREE.Color('#8ea6d6'),
    SC = new THREE.Color('#ff9a55');
  function entra() {
    ligada = 1;
    document.body.classList.add('rr');
    ((X.SOL.parado = MAX ? 0 : 1), (sol.shadow.intensity = MAX ? 1 : 0), (spot.shadow.intensity = 0), (man.visible = !MAX));
    base = { env: cena.environmentIntensity, bg: cena.backgroundIntensity, fog: cena.fog.color.clone(), sol: sol.intensity, solC: sol.color.clone(), sp: spot.position.clone(), st: spot.target.position.clone(), si: spot.intensity, sa: spot.angle, sd: spot.decay, sdi: spot.distance, spn: spot.penumbra, sc: spot.color.clone() };
    const nv = X.rua().MR.ativo;
    postes || nv || plantaPostes(X.rua());
    postes && (postes.g.visible = !nv);
    monta();
  }
  function sai() {
    if (!ligada) return;
    solta();
    ligada = 0;
    document.body.classList.remove('rr');
    ((X.SOL.parado = 0), (sol.shadow.intensity = 1), (sol.shadow.needsUpdate = spot.shadow.needsUpdate = true), (man.visible = false));
    (cena.environmentIntensity = 1.15), ceu.color.copy(CEUA);
    cena.backgroundIntensity = base.bg;
    cena.fog.color.copy(base.fog);
    (sol.color.copy(base.solC), (sol.intensity = base.sol));
    (spot.position.copy(base.sp), spot.target.position.copy(base.st), spot.color.copy(base.sc), (spot.intensity = base.si), (spot.angle = base.sa), (spot.decay = base.sd), (spot.distance = base.sdi), (spot.penumbra = base.spn), (spot.shadow.intensity = 1), spot.target.updateMatrixWorld());
    (lampadas(0, 0), (carro = null));
    ((domo.visible = pts.visible = false), postes && (postes.g.visible = false));
    (ui && ui.remove(), (ui = null), (pilha = []));
  }
  let carro = null,
    lzM = null;
  function lampadas(f, l) {
    if (!carro) return;
    for (const m of carro.userData.lamps || []) m.emissiveIntensity = f;
    const T = carro.userData.tails || [];
    T[0] && (T[0].emissiveIntensity = 0.06 + l);
  }
  function passo(dt, cam) {
    ligada || entra();
    t += dt;
    pisca += dt;
    const R = X.rua(),
      p = R.pos,
      h = hora(),
      alvo = escuro(h);
    k += (alvo - k) * Math.min(1, dt * (Math.abs(alvo - k) > 0.3 ? 2.5 : 8));
    const cc = Math.max(0, 1 - Math.abs(k - 0.42) / 0.42);
    crep += (cc - crep) * Math.min(1, dt * 3);
    // ceu e luz ambiente
    const amb = mix(1, X.dentro() ? 0.24 : 0.17, k);
    cena.environmentIntensity = (X.dentro() ? 1.1 : 0.92) * amb;
    cena.backgroundIntensity = (base.bg ?? 1) * mix(1, 0.035, Math.min(1, k * 1.1));
    ceu.intensity = mix(MAX ? 1.5 : 0.8, 0.42, k);
    ceu.color.copy(CEUA).lerp(CEUD, 1 - k);
    l3.intensity *= mix(1, 0.35, k);
    cena.fog.color.copy(DIA).lerp(CR, crep * 0.6).lerp(NB, k * k * (3 - 2 * k));
    sol.color.copy(SOLD).lerp(SC, crep * 0.85).lerp(SN, sv(0.55, 1, k));
    sol.intensity = mix(4.1, 0.6, k);
    ((domo.visible = k > 0.01), (U.k.value = k * k), (U.c.value = crep * 0.8), U.s.value.copy(sol.position).sub(sol.target.position));
    // meu farol
    const al = alta || piscou(pisca) ? 1 : 0,
      hx = Math.cos(p.psi),
      hz = -Math.sin(p.psi),
      c = X.carro(),
      u = c ? c.userData : {},
      hl0 = (u.length || 6) / 2;
    if (c != carro) (lampadas(0, 0), (carro = c), (lzM = c ? pontosLuz(c) : null));
    // frente e meio do caminhao de verdade: a origem do modelo nao fica no meio dele
    const fr = lzM && lzM.f ? lzM.f[0][0] : hl0,
      meio = lzM ? (lzM.x0 + lzM.x1) / 2 : 0,
      hl = lzM ? (lzM.x1 - lzM.x0) / 2 : hl0;
    const y = R.alto(p.X, p.Z);
    if (k > 0.02 || al) {
      const px = p.X + hx * (fr + 0.1),
        pz = p.Z + hz * (fr + 0.1),
        lon = al ? 60 : 26,
        ax = px + hx * lon,
        az = pz + hz * lon;
      if (lzM && lzM.f) {
        // sai do meio dos dois farois, ja com a inclinacao do caminhao
        c.updateWorldMatrix(true, false);
        spot.position.set(fr + 0.1, lzM.f[0][1] + 0.1, 0).applyMatrix4(c.matrixWorld);
      } else spot.position.set(px, y + 1, pz);
      spot.target.position.set(ax, R.alto(ax, az) + (al ? 0.9 : 0), az);
      spot.target.updateMatrixWorld();
      // facho aberto e sem borda dura: queda suave, para nao estourar o branco perto do para-choque
      ((spot.angle = al ? 0.74 : 0.86), (spot.penumbra = 1), (spot.decay = 0.62), (spot.distance = al ? 210 : 120), spot.color.set('#ffe6bd'));
      spot.intensity = (al ? 125 : 66) * Math.max(k, al ? 0.25 : 0);
    } else spot.intensity = 0;
    lampadas(al ? 2.2 : 1.1 * k, 0.9 * k);
    // pontos
    ((nP = 0), (nM = 0));
    Math.abs(p.X) < 9 && Math.abs(p.Z) < 9 || mancha(R, p.X + hx * meio, p.Z + hz * meio, hx, hz, hl, (u.width || 1.8) / 2);
    const T = R.transito,
      H = X.altura();
    uH.value = H;
    const gr = (u.height || 1.5) > 1.9;
    veic(p.X, y, p.Z, hx, hz, fr, (u.width || 1.8) / 2, al, gr, 1, !R.reboque, lzM, c);
    if (R.reboque) {
      const q = R.reboque.position,
        a = R.yaw,
        rl = 11.2;
      mancha(R, q.x - Math.cos(a) * 5.3, q.z + Math.sin(a) * 5.3, Math.cos(a), -Math.sin(a), 6.6, 1.25);
      veic(q.x - Math.cos(a) * rl, R.alto(q.x - Math.cos(a) * rl, q.z + Math.sin(a) * rl), q.z + Math.sin(a) * rl, Math.cos(a), -Math.sin(a), 0, 1.25, 0, 1, 0, 1);
    }
    if (T)
      for (const q of T.perto(p.X, p.Z, 420)) {
        Math.abs(q.x - p.X) + Math.abs(q.z - p.Z) < 200 && mancha(R, q.x, q.z, q.tx, q.tz, q.hl, q.hw);
        const fl = q.v.pis != null && piscou(t - q.v.pis);
        (k > 0.03 || fl) && veic(q.x, R.alto(q.x, q.z), q.z, q.tx, q.tz, q.hl, q.hw, fl, q.v.M.tipo > 0, q.reb ? 0 : 1, q.cav ? 0 : 1, q.reb ? null : q.v.M.luz, q.v.g);
      }
    if (T)
      for (const q of T.parados)
        if (q.v && Math.abs(q.x - p.X) + Math.abs(q.z - p.Z) < 200) {
          const c = Math.cos(q.a),
            s = -Math.sin(q.a),
            e = q.M.cx || 0;
          mancha(R, q.x + c * e, q.z + s * e, c, s, q.M.L / 2, q.M.W / 2);
        }
    for (const g of X.outros()) {
      ((c, s, e, l) => mancha(R, g.x + c * e, g.z + s * e, c, s, l, 1.2))(Math.cos(g.a), -Math.sin(g.a), g.lz ? (g.lz.x0 + g.lz.x1) / 2 : 0, g.lz ? (g.lz.x1 - g.lz.x0) / 2 : g.hl);
      g.r && mancha(R, g.x - Math.cos(g.q) * 7, g.z + Math.sin(g.q) * 7, Math.cos(g.q), -Math.sin(g.q), 6.6, 1.25);
    }
    ((man.count = nM), (man.instanceMatrix.needsUpdate = true), (man.material.opacity = 0.8 - 0.4 * k));
    for (const g of X.outros()) (k > 0.03 || g.al) && veic(g.x, R.alto(g.x, g.z), g.z, Math.cos(g.a), -Math.sin(g.a), g.hl, 1.1, g.al, 1, 1, !g.r, g.lz, g.o);
    if (k > 0.05 && postes && !R.MR.ativo)
      for (const [x, py, z] of postes.L) Math.abs(x - cam.position.x) + Math.abs(z - cam.position.z) < 480 && luz(x, py, z, 0.9 * k, 0.68 * k, 0.38 * k, 0, 0, 1.5);
    for (const a of [aP, aC, aD]) a.needsUpdate = true;
    gp.setDrawRange(0, nP);
    pts.visible = nP > 0;
    postes && (postes.g.visible = !R.MR.ativo);
    if (postes) ((postes.vid.emissiveIntensity = 2.2 * k), (postes.poca.opacity = k), postes.g.poca && (postes.g.poca.visible = k > 0.04));
    // respostas
    for (let i = pilha.length - 1; i >= 0; i--) {
      const q = pilha[i];
      if (t < q.t) continue;
      pilha.splice(i, 1);
      q.v.pis = t;
      q.v.M.tipo > 0 && X.ef('buzina', { tipo: 'sc113', dur: 0.35, g: lim(1.1 - q.d / 150, 0.2, 0.8) });
    }
    if ((tU -= dt) < 0 && ui) {
      tU = 0.5;
      ui.querySelector('#bzH').textContent = relogio();
      lugar();
      ui.style.visibility = R.menu ? 'hidden' : '';
      R.menu && (segB || alta) && solta();
    }
    if (ui && ui.al != al) ((ui.al = al), (ui.querySelector('#bzF').style.background = al ? '#2f6fe0' : '#0b1c1ed0'));
  }
  return {
    passo,
    sai,
    piscou,
    hora,
    get k() {
      return k;
    },
    // quantos toques ja foram (impar = apertada) e a hora dos ultimos
    get bz() {
      return nT;
    },
    toques,
    get farol() {
      return conta * 2 + alta;
    },
    set modo(m) {
      ((modo = m), (tU = 0));
    },
    pilha,
    get postes() {
      return postes;
    },
  };
}
export { criaNoite };

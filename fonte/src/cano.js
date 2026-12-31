/* Descarga da ração na granja: silo com boca em cima e o cano do caminhão movido por duas manivelas */
import * as THREE from 'three';
import { criaMalha } from './gente.js';

const BOCA = 4.9, // altura da boca do silo
  FOLGA = 0.85, // quanto pode errar para os lados
  TEMPO = 8,
  ALTO = 4.5, // acima disso a ração espalha
  LADO = 4.6, // do silo até o meio da vaga
  lim = (v, a, b) => (v < a ? a : v > b ? b : v),
  V = () => new THREE.Vector3();

export function criaCano(X) {
  let g = null, // silo, vaga e alvo
    on = 0,
    S = null,
    P = null,
    lg = null,
    veic = null,
    ui = null,
    q = null,
    grao = null,
    fio = null;
  const a = V(),
    b = V(),
    c = V(),
    ponta = V();

  /* o silo fica no fundo do pátio; a vaga corre ao lado dele, no sentido da estrada */
  function monta(d, vei) {
    if (S && S.k == d.n && S.v == vei) return S;
    desmonta();
    const x = d.x + d.nx * d.fs,
      z = d.z + d.nz * d.fs,
      y = X.alto(x, z);
    S = { k: d.n, v: vei, x, z, y, nx: d.nx, nz: d.nz };
    g = new THREE.Group();
    const m = criaMalha(),
      R = 1.25,
      br = '#dfe3e2',
      cz = '#9aa3a6';
    // funil, corpo de chapa ondulada, teto e boca
    m.p(new THREE.ConeGeometry(R, 1.5, 18, 1, true).rotateX(Math.PI), '#c6cccb', 0, 1.45, 0);
    m.cil(R, R, 2.2, br, 0, 3.3, 0, 0, 0, 0, 18);
    for (let i = 0; i < 8; i++) m.cil(R + 0.025, R + 0.025, 0.07, cz, 0, 2.35 + i * 0.28, 0, 0, 0, 0, 18);
    m.cil(0.5, R + 0.05, 0.42, '#c6cccb', 0, 4.6, 0, 0, 0, 0, 18);
    m.cil(0.42, 0.42, 0.12, '#c8281f', 0, 4.85, 0, 0, 0, 0, 16);
    m.cil(0.36, 0.36, 0.02, '#14181a', 0, 4.92, 0, 0, 0, 0, 16);
    // tampa aberta, pernas, escada e rosca que leva para o aviário
    m.p(new THREE.CylinderGeometry(0.45, 0.45, 0.05, 16).rotateZ(1.25), '#c8281f', -0.62, 5.2, 0);
    for (let i = 0; i < 6; i++) {
      const t = (i / 6) * 6.283;
      m.cx(0.1, 2.4, 0.1, cz, Math.cos(t) * 1.16, 1.2, Math.sin(t) * 1.16);
    }
    for (const s of [-0.2, 0.2]) m.cx(0.04, 4.4, 0.04, cz, s, 2.4, R + 0.18);
    for (let i = 0; i < 14; i++) m.cx(0.4, 0.03, 0.03, cz, 0, 0.35 + i * 0.31, R + 0.18);
    m.cil(0.09, 0.09, 4.4, cz, 2.0, 1.5, 0, 0, 0, 1.02, 8);
    m.cx(3, 0.16, 3, '#b8b4a8', 0, 0.02, 0);
    const o = m.fim();
    ((o.castShadow = false), (o.receiveShadow = true), (o.rotation.y = Math.atan2(-d.nz, d.nx) + Math.PI), o.position.set(x, y, z), g.add(o));
    // vaga pintada no chão, seguindo o relevo
    const v = [],
      tx = -d.nz,
      tz = d.nx,
      risco = (u0, w0, u1, w1, e) => {
        const L = Math.hypot(u1 - u0, w1 - w0),
          n = Math.max(1, Math.round(L / 1.5)),
          pu = (-(w1 - w0) / L) * (e / 2),
          pw = ((u1 - u0) / L) * (e / 2),
          f = (u, w) => {
            const X_ = x - d.nx * u + tx * w,
              Z_ = z - d.nz * u + tz * w;
            return [X_, X.alto(X_, Z_) + 0.13, Z_];
          };
        for (let i = 0; i < n; i++) {
          const A = i / n,
            B = (i + 1) / n,
            u = k => u0 + (u1 - u0) * k,
            w = k => w0 + (w1 - w0) * k,
            Q = [f(u(A) - pu, w(A) - pw), f(u(A) + pu, w(A) + pw), f(u(B) + pu, w(B) + pw), f(u(B) - pu, w(B) - pw)];
          for (const k of [0, 1, 2, 0, 2, 3]) v.push(...Q[k]);
        }
      };
    // faixa zebrada: é nela que a traseira tem de ficar, e depende do tamanho do cano
    const al = alcance(vei),
      me = al ? (al.min + al.max) / 2 : LADO,
      wt = Math.sqrt(Math.max(0, me * me - LADO * LADO)),
      l0 = LADO - 1.65,
      l1 = LADO + 1.65,
      cp = wt + 9;
    for (const l of [l0, l1]) risco(l, -cp, l, cp, 0.16);
    for (const l of [-cp, cp]) risco(l0, l, l1, l, 0.16);
    for (const l of wt > 0.6 ? [-wt, wt] : [0]) for (let i = -2; i <= 2; i++) risco(l0 + 0.2, l + i * 0.4 - 0.25, l1 - 0.2, l + i * 0.4 + 0.25, 0.15);
    const G_ = new THREE.BufferGeometry();
    (G_.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)), G_.computeVertexNormals());
    g.add(new THREE.Mesh(G_, new THREE.MeshBasicMaterial({ color: '#f5c518', side: THREE.DoubleSide, transparent: true, opacity: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -8 })));
    // argola sobre a boca
    const ar = new THREE.Mesh(new THREE.TorusGeometry(FOLGA, 0.06, 6, 28).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffb52e' }));
    (ar.position.set(x, y + BOCA + 0.12, z), (ar.visible = false), g.add(ar), (S.ar = ar));
    // centro da vaga: é para lá que o GPS e a seta apontam
    ((S.vx = x - d.nx * LADO), (S.vz = z - d.nz * LADO));
    ((g.userData.din = 1), X.cena.add(g));
    return S;
  }
  function desmonta() {
    on && fecha();
    if (g) (X.cena.remove(g), g.traverse(m => m.isMesh && (m.geometry.dispose(), m.material.dispose())));
    g = S = null;
  }
  // distância na horizontal do pé do cano até o silo, e o que o cano alcança
  function alcance(v) {
    const l = v && v.userData.lg;
    if (!S || !l) return null;
    v.updateMatrixWorld(true);
    l.p.getWorldPosition(a);
    const L = comp(l);
    return { d: Math.hypot(a.x - S.x, a.z - S.z), min: 0.1 + L * Math.cos(Math.min(1, Math.asin(lim((S.y + BOCA + ALTO - a.y) / L, 0.05, 1)))), max: 0.99 * L + 0.4 };
  }
  // a ponta do cano é a boca virada para baixo, no fim do tubo
  function comp(l) {
    if (l.L) return l.L;
    const t = l.p.children[0],
      bx = new THREE.Box3();
    t.children[0] ? t.children[0].geometry.computeBoundingBox() : 0;
    bx.copy(t.children[0].geometry.boundingBox);
    ((l.L = bx.max.x - 0.2), (l.q = t));
    return l.L;
  }
  function manivela(id, nome, lado) {
    const e = document.createElement('div');
    e.id = id;
    e.innerHTML = `<svg viewBox="-60 -60 120 120" aria-hidden="true"><circle r="52" fill="#0b1c1ecc" stroke="#f4ead2" stroke-width="5"/><g class="gi"><path d="M0-50V50M-50 0H50" stroke="#f4ead2" stroke-width="5"/><circle r="10" fill="#f4ead2"/><circle cy="-38" r="13" fill="#f5b91f" stroke="#0b1c1e" stroke-width="3"/></g></svg><b>${nome}</b>`;
    e.style.cssText = `position:fixed;z-index:6;${lado}:calc(14px + env(safe-area-inset-${lado},0px));bottom:calc(14px + env(safe-area-inset-bottom,0px));width:var(--mv);touch-action:none;text-align:center;color:#f4ead2;font:700 16px/1.2 "Barlow Condensed",sans-serif;text-shadow:0 1px 3px #000;user-select:none;-webkit-user-select:none`;
    let u = null;
    const gi = e.querySelector('.gi'),
      an = v => {
        const r = e.firstChild.getBoundingClientRect();
        return Math.atan2(v.clientY - r.top - r.height / 2, v.clientX - r.left - r.width / 2);
      },
      o = { e, v: 0, r: 0, gira(k) { ((o.v += k), (o.r += k), (gi.style.transform = `rotate(${o.r}rad)`)); } };
    e.onpointerdown = v => (v.preventDefault(), e.setPointerCapture(v.pointerId), (u = an(v)));
    e.onpointermove = v => {
      if (u == null) return;
      let n = an(v),
        k = n - u;
      k > Math.PI ? (k -= 2 * Math.PI) : k < -Math.PI && (k += 2 * Math.PI);
      ((u = n), o.gira(lim(k, -0.7, 0.7)));
    };
    e.onpointerup = e.onpointercancel = () => (u = null);
    return o;
  }
  function abre(v, fim) {
    ((veic = v), (lg = v.userData.lg), comp(lg), (P = { a: 0, g: 0, A: 0, G: 0, t: 0, st: 0, fim, der: 0, som: 0, tr: 0 }), (on = 1));
    ui = document.createElement('div');
    ui.id = 'canoui';
    document.body.classList.add('cano');
    ui.style.cssText = `--mv:${Math.round(Math.min(150, innerWidth * 0.36, innerHeight * 0.4))}px`;
    ui.innerHTML = `<p id="cndi" style="position:fixed;z-index:6;left:50%;transform:translateX(-50%);top:calc(12px + env(safe-area-inset-top,0px));width:min(360px,calc(100vw - 32px));margin:0;padding:9px 14px;border-radius:12px;background:#0b1c1ee0;color:#f4ead2;font:600 17px/1.25 'Barlow Condensed',sans-serif;text-align:center"></p><div style="position:fixed;z-index:6;left:50%;transform:translateX(-50%);bottom:calc(${innerHeight > innerWidth ? 'var(--mv) + 48px' : '16px'} + env(safe-area-inset-bottom,0px));display:grid;gap:8px;width:${innerHeight > innerWidth ? 'min(250px,64vw)' : 'min(190px,30vw)'}"><button id="cnab" class="a" disabled style="min-height:52px">Descarregar</button><button id="cnsa" style="min-height:44px">Recolher</button></div>`;
    const m1 = manivela('mvA', 'Altura', 'left'),
      m2 = manivela('mvG', 'Giro', 'right');
    (ui.append(m1.e, m2.e), document.body.append(ui), (ui.m = [m1, m2]));
    ui.querySelector('#cnab').onclick = () => {
      if (P.st == 0 && P.ok) ((P.st = 1), X.ef('solta'));
      else if (P.st == 1) P.st = 0;
    };
    ui.querySelector('#cnsa').onclick = () => (P.st = P.st == 3 ? 3 : 4);
    addEventListener('keydown', tecla);
    S.ar.visible = true;
    if (!grao) {
      grao = new THREE.InstancedMesh(new THREE.BoxGeometry(0.07, 0.16, 0.07), new THREE.MeshBasicMaterial({ color: '#c79a4e' }), 60);
      ((grao.frustumCulled = false), (grao.l = Array.from({ length: 60 }, () => [Math.random(), Math.random() - 0.5, Math.random() - 0.5])));
      fio = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1, 5), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.75 }));
    }
    ((grao.userData.din = fio.userData.din = 1), X.cena.add(grao, fio), (grao.visible = false));
    q = null;
  }
  function tecla(e) {
    const k = { ArrowUp: [0, 0.35], ArrowDown: [0, -0.35], ArrowLeft: [1, -0.35], ArrowRight: [1, 0.35] }[e.key];
    if (k && ui) (e.preventDefault(), ui.m[k[0]].gira(k[1]));
    e.key == 'Enter' && ui && ui.querySelector('#cnab').click();
  }
  function fecha() {
    (removeEventListener('keydown', tecla), document.body.classList.remove('cano'), ui && ui.remove(), (ui = null), (on = 0), grao && X.cena.remove(grao, fio));
    lg && ((lg.p.rotation.z = 0), (lg.y.rotation.y = 0));
    (S && (S.ar.visible = false), (lg = veic = null));
  }
  const diz = t => {
    const e = ui && ui.querySelector('#cndi');
    e && e.textContent != t && (e.textContent = t);
  };
  function passo(dt, cam) {
    if (!on) return;
    dt = Math.min(dt, 0.05);
    const [m1, m2] = ui.m;
    // uma volta inteira sobe um palmo e pouco: dá para acertar com calma
    if (P.st < 3) {
      ((P.A = lim(P.A + m1.v * 0.055, 0, 1.05)), (P.G = lim(P.G - m2.v * 0.085, -2.9, 2.9)));
      P.A < 0.12 && Math.abs(m2.v) > 0 && ((P.G = P.g), (P.der = 1.5));
      Math.abs(m1.v) + Math.abs(m2.v) > 0.02 && (P.som -= dt) < 0 && ((P.som = 0.22), X.ef('catraca'));
    } else {
      // volta para o berço: gira primeiro e só depois desce
      P.G = 0;
      P.A = Math.abs(P.g) > 0.04 ? Math.max(P.a, 0.3) : 0;
    }
    m1.v = m2.v = 0;
    const r = dt * (P.st >= 3 ? 1.1 : 0.55);
    ((P.a += lim(P.A - P.a, -r, r)), (P.g += lim(P.G - P.g, -r, r)));
    ((lg.p.rotation.z = P.a), (lg.y.rotation.y = P.g));
    veic.updateMatrixWorld(true);
    ponta.set(lg.L, -0.4, 0);
    lg.q.localToWorld(ponta);
    lg.y.getWorldPosition(a);
    const dx = ponta.x - S.x,
      dz = ponta.z - S.z,
      hz = Math.hypot(dx, dz),
      dy = ponta.y - (S.y + BOCA);
    P.ok = hz < FOLGA && dy > 0 && dy < ALTO;
    S.ar.material.color.set(P.ok ? '#5fe08a' : '#ffb52e');
    // fio de prumo da ponta até embaixo
    const base = hz < 1.3 ? S.y + BOCA : X.alto(ponta.x, ponta.z),
      hf = Math.max(0.05, ponta.y - base);
    ((fio.visible = P.st == 0), fio.position.set(ponta.x, base + hf / 2, ponta.z), fio.scale.set(1, hf, 1), fio.material.color.set(P.ok ? '#5fe08a' : '#ffffff'));
    const bt = ui.querySelector('#cnab');
    if (P.st == 0) {
      const frente = Math.abs(Math.atan2(Math.sin(P.a), 1)) < 0.12;
      (P.der -= dt) > 0 ? diz('Levante o cano antes de girar.')
        : P.ok ? diz('Bem em cima da boca. Toque em Descarregar.')
        : frente ? diz('Gire a manivela da altura para levantar o cano.')
        : dy <= 0 && hz < 2.2 ? diz('Levante mais: a ponta precisa passar por cima da boca.')
        : dy >= ALTO && hz < FOLGA ? diz('Baixe um pouco para não espalhar ração.')
        : ang() > Math.min(0.1, (0.45 * FOLGA) / Math.hypot(S.x - a.x, S.z - a.z)) ? diz(`Gire para a ${lado()}.`)
        : diz(Math.hypot(ponta.x - a.x, ponta.z - a.z) > Math.hypot(S.x - a.x, S.z - a.z) ? 'Na direção certa. Levante para encurtar o alcance.' : 'Na direção certa. Baixe para alcançar mais longe.');
      bt.disabled = !P.ok;
      bt.textContent = P.t > 0 ? 'Continuar' : 'Descarregar';
    } else if (P.st == 1) {
      if (!P.ok) ((P.st = 0), X.ef('erro'), X.perde(), (P.der = 0), (grao.visible = false));
      else {
        ((P.t += dt), (P.tr -= dt) < 0 && ((P.tr = 0.4), X.ef('spray', { dur: 0.45 })));
        diz(`Descarregando: ${Math.min(100, Math.round((P.t / TEMPO) * 100))}%`);
        bt.disabled = false;
        bt.textContent = 'Parar';
        if (P.t >= TEMPO) ((P.st = 3), (P.fez = 1), X.ef('encaixa'));
      }
    }
    grao.visible = P.st == 1;
    if (grao.visible) {
      const M = new THREE.Matrix4();
      grao.l.forEach((o, i) => {
        ((o[0] = (o[0] + dt * 2.6) % 1), M.makeTranslation(ponta.x + o[1] * 0.2 + (S.x - ponta.x) * o[0] * o[0], ponta.y - (dy + 0.1) * o[0], ponta.z + o[2] * 0.2 + (S.z - ponta.z) * o[0] * o[0]), grao.setMatrixAt(i, M));
      });
      grao.instanceMatrix.needsUpdate = true;
    }
    if (P.st >= 3) {
      (diz('Recolhendo o cano.'), (bt.disabled = true));
      if (P.a < 0.01 && Math.abs(P.g) < 0.01) {
        const f = P.fim,
          ok = P.fez;
        fecha();
        return f(ok);
      }
    }
    // câmera atrás do caminhão, com o silo e o cano na tela
    const psi = X.rumo(),
      px = -Math.cos(psi),
      pz = Math.sin(psi),
      pe = cam.aspect < 1,
      D = pe ? 15 : 10.5;
    b.set((a.x + S.x) / 2 + px * D, a.y + (pe ? 5.5 : 3.6), (a.z + S.z) / 2 + pz * D);
    b.y = Math.max(b.y, X.alto(b.x, b.z) + 2);
    c.set((a.x + S.x) / 2, S.y + (pe ? 3.4 : 4.2), (a.z + S.z) / 2);
    q ? q.lerp(b, Math.min(1, dt * 4)) : (q = b.clone());
    (cam.position.copy(q), cam.lookAt(c));
  }
  // quanto falta girar, e para que lado de quem olha por trás
  const dif = () => {
      const t = Math.atan2(-(S.z - a.z), S.x - a.x) - X.rumo() - P.g;
      return Math.atan2(Math.sin(t), Math.cos(t));
    },
    ang = () => Math.abs(dif()),
    lado = () => (dif() > 0 ? 'esquerda' : 'direita');
  return {
    monta,
    desmonta,
    alcance,
    abre,
    passo,
    fecha,
    get on() {
      return on;
    },
    get S() {
      return S;
    },
    get P() {
      return P;
    },
    ang: () => (S && on ? dif() : 0),
  };
}

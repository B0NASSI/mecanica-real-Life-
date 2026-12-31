/* Enfeites do caminhao: faixa, para-choque, farol de milha, luzes do teto, antena e frase.
   Nada tem lugar fixo: mede a lataria de cada modelo e veste por cima.
   v = { f: faixa, fc: cor da faixa, p: para-choque, m: milha, t: luzes do teto, a: antenas, s: frase } */
import * as THREE from 'three';
export const CORT = [['Azul Scania', '#1f5fa8'], ['Azul claro', '#6fa9c4'], ['Azul escuro', '#16294f'], ['Vermelho', '#a3191a'], ['Vinho', '#571422'], ['Laranja', '#d9641a'], ['Amarelo', '#e6b01e'], ['Verde', '#17663c'], ['Verde água', '#2f9d86'], ['Branco', '#ecece8'], ['Creme', '#e6d6ac'], ['Prata', '#a7adb2'], ['Grafite', '#3b4045'], ['Preto', '#141618'], ['Marrom', '#5b3620']];
export const CORF = [['Branca', '#f2f1ea'], ['Amarela', '#f0b429'], ['Vermelha', '#c3261c'], ['Laranja', '#e8701a'], ['Azul', '#1f4f9a'], ['Verde', '#1c7a49'], ['Preta', '#15181a'], ['Prata', '#b4babf']];
export const FAIXAS = ['Sem faixa', 'Reta', 'Dupla', 'Onda'];
export const PCH = [['Original', ''], ['Cromado', '#dfe3e6'], ['Branco', '#efeee8'], ['Amarelo', '#e9b01c'], ['Preto', '#17191b']];
export const FRASES = ['Deus é fiel', 'Devagar também é pressa', 'Saudade não tem freio', 'Na descida, freio motor', 'Não me siga, também estou perdido', 'Orgulho de Concórdia', 'Se está lendo, está perto demais', 'Pé na estrada, fé na vida'];
export const PRECO = { cor: 2500, f: 700, p: 900, m: 450, t: 380, a: 150, s: 120 };
export const limpaF = t => String(t || '').replace(/[<>~|"\u0000-\u001f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 34);
// para mandar pela sala: numeros e a frase
export const visCod = v => (v ? [v.f || 0, v.fc || 0, v.p || 0, v.m || 0, v.t || 0, v.a || 0, limpaF(v.s)].join('|') : '');
export const visLe = t => {
  const L = String(t || '').split('|');
  if (L.length != 7) return null;
  const n = L.map((q, i) => (i < 6 ? Math.min(9, Math.abs(q | 0)) : q));
  return { f: n[0] % 4, fc: n[1] % 8, p: n[2] % 5, m: n[3] % 2, t: n[4] % 2, a: n[5] % 3, s: limpaF(n[6]) };
};
const MED = new Map(),
  PX_ = 0.04;
// uma passada pelos triangulos: perfil do lado, da frente, do teto e de tras
function mede(car) {
  const id = car.userData.id;
  if (MED.has(id)) return MED.get(id);
  car.updateMatrixWorld(!0);
  const inv = car.matrixWorld.clone().invert(),
    M = new THREE.Matrix4(),
    v = [0, 1, 2].map(() => new THREE.Vector3()),
    B = new THREE.Box3(),
    T = [];
  const anda = o => {
    if (!o.visible || /^(interior|forro|nome|emp|empresa|enf)$/.test(o.name) || o.isInstancedMesh) return;
    if (o.isMesh && o.geometry.attributes.position && ![].concat(o.material).every(m => m.transparent)) {
      const P = o.geometry.attributes.position, ix = o.geometry.index, n = ix ? ix.count : P.count, body = o == car.userData.body;
      M.multiplyMatrices(inv, o.matrixWorld);
      for (let i = 0; i < n; i += 3) {
        const t = [];
        for (let k = 0; k < 3; k++) { v[k].fromBufferAttribute(P, ix ? ix.getX(i + k) : i + k).applyMatrix4(M); t.push(v[k].x, v[k].y, v[k].z); }
        T.push(t, body);
      }
      body && B.expandByObject(o);
    }
    for (const c of o.children) anda(c);
  };
  anda(car);
  const it = car.userData.int || { sx: 0, dx: 0.6, fy: 1.2 };
  // corta o triangulo no plano eixo k = c e devolve os dois pontos
  const corta = (t, k, c) => {
    const o = [];
    for (let i = 0; i < 3; i++) {
      const a = i * 3, b = ((i + 1) % 3) * 3, A = t[a + k] - c, D = t[b + k] - c;
      if (A > 0 != D > 0) { const u = A / (A - D); o.push([0, 1, 2].map(q => t[a + q] + (t[b + q] - t[a + q]) * u)); }
    }
    return o.length == 2 ? o : null;
  };
  const lado = y => {
      // z da lataria ao longo do comprimento, na altura y
      const L = new Map();
      for (let i = 0; i < T.length; i += 2) {
        if (!T[i + 1]) continue;
        const s = corta(T[i], 1, y);
        if (!s || s[0][2] < 0.6) continue;
        const [a, b] = s[0][0] < s[1][0] ? s : [s[1], s[0]];
        for (let k = Math.ceil(a[0] / PX_); k <= b[0] / PX_; k++) { const u = (k * PX_ - a[0]) / (b[0] - a[0] || 1), z = a[2] + (b[2] - a[2]) * u; z > (L.get(k) ?? 0) && L.set(k, z); }
      }
      return L;
    },
    frente = y => {
      const L = new Map();
      for (let i = 0; i < T.length; i += 2) {
        const s = corta(T[i], 1, y);
        if (!s || Math.max(s[0][0], s[1][0]) < it.dx - 0.4) continue;
        const [a, b] = s[0][2] < s[1][2] ? s : [s[1], s[0]];
        for (let k = Math.ceil(a[2] / PX_); k <= b[2] / PX_; k++) { const u = (k * PX_ - a[2]) / (b[2] - a[2] || 1), x = a[0] + (b[0] - a[0]) * u; x > (L.get(k) ?? -99) && L.set(k, x); }
      }
      return L;
    };
  let tz = 0, xr = 99, x1 = -99, yt = 0;
  const teto = new Map();
  for (let i = 0; i < T.length; i += 2) {
    const t = T[i];
    for (let k = 0; k < 9; k += 3) (t[k] < xr && t[k + 1] < 1.5 && (xr = t[k]), t[k] > x1 && (x1 = t[k]));
    if (!T[i + 1]) continue;
    const s = corta(t, 2, 0.02);
    if (s) for (const p of s) { const k = Math.round(p[0] / 0.05); p[1] > (teto.get(k) ?? 0) && teto.set(k, p[1]); }
  }
  // testa do teto: de frente para tras, onde a cabine chega no alto
  const ks = [...teto.keys()].filter(k => k * 0.05 > it.sx - 0.4).sort((a, b) => b - a);
  yt = Math.max(...ks.map(k => teto.get(k)));
  const kt = ks.find(k => teto.get(k) > yt - 0.07) ?? 0;
  tz = ((lado(yt - 0.18).get(Math.round((kt * 0.05 - 0.2) / PX_)) || 0.95));
  // para-choque: a altura em que a frente mais avanca, embaixo
  let yb = 0.6, mx = -99;
  for (let y = 0.42; y < 0.86; y += 0.04) { const x = frente(y).get(Math.round(0.4 / PX_)) ?? -99; x > mx + 0.004 && ((mx = x), (yb = y)); }
  const m = { lado, frente, B, xr, x1, yb, xb: mx, teto: [kt * 0.05, teto.get(kt) || yt, tz], ya: it.fy + 0.26, cache: {} };
  m.p = (k, f) => (m.cache[k] ||= f());
  // o para-choque inteiro: sobe e desce enquanto a frente continua la
  const c = y => frente(y).get(Math.round(0.4 / PX_)) ?? -99;
  let a = yb, b = yb;
  while (a > 0.3 && c(a - 0.02) > mx - 0.05) a -= 0.02;
  while (b < 1.0 && c(b + 0.02) > mx - 0.05) b += 0.02;
  ((m.y0 = Math.max(a, yb - 0.22)), (m.y1 = Math.min(b, yb + 0.22)));
  MED.set(id, m);
  // so guarda o que ja foi medido: a lista de triangulos sai da memoria depois do primeiro uso
  setTimeout(() => ((m.lado = m.frente = null), (T.length = 0)), 0);
  for (let y = m.ya - 0.4; y < m.ya + 0.34; y += 0.02) { const k = 'l' + Math.round(y * 50); m.cache[k] = lado(Math.round(y * 50) / 50); }
  for (let i = 0; i <= 4; i++) m.cache['f' + i] = frente(m.y0 + ((m.y1 - m.y0) * i) / 4);
  return m;
}
const fita = (V, I, A, B) => {
  // liga dois perfis: A e B sao listas de pontos ou nulo onde falta lataria
  let ant = -1;
  for (let i = 0; i < A.length; i++) {
    if (!A[i] || !B[i]) { ant = -1; continue; }
    const n = V.length / 3;
    V.push(...A[i], ...B[i]);
    if (ant >= 0 && Math.abs(A[i][2] - V[ant * 3 + 2]) + Math.abs(A[i][0] - V[ant * 3]) < 0.16) I.push(ant, n, ant + 1, ant + 1, n, n + 1);
    ant = n;
  }
};
const malha = (V, I, m) => {
  const g = new THREE.BufferGeometry();
  (g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)), g.setIndex(I), g.computeVertexNormals());
  return new THREE.Mesh(g, m);
};
function chapa(t, w, h) {
  const c = document.createElement('canvas');
  ((c.width = 768), (c.height = Math.round((768 * h) / w)));
  const x = c.getContext('2d'), H = c.height;
  ((x.fillStyle = '#f1efe6'), x.fillRect(0, 0, 768, H), (x.fillStyle = '#b3261e'), x.fillRect(0, 0, 768, H * 0.09), x.fillRect(0, H * 0.91, 768, H * 0.09));
  let z = H * 0.8;
  const f = () => (x.font = `italic 800 ${z}px "Barlow Condensed","Arial Narrow",Arial`);
  f();
  while (x.measureText(t).width > 720 && z > 14) ((z -= 2), f());
  ((x.fillStyle = '#14294f'), (x.textAlign = 'center'), (x.textBaseline = 'middle'), x.fillText(t, 384, H * 0.53));
  const q = new THREE.CanvasTexture(c);
  ((q.colorSpace = THREE.SRGBColorSpace), (q.anisotropy = 4));
  return q;
}
// placa com a frase, virada para tras, na ponta do que for passado
export function frase(o, t) {
  t = limpaF(t);
  if (!t) return null;
  o.updateMatrixWorld(!0);
  const inv = o.matrixWorld.clone().invert(), P = new THREE.Vector3();
  let x = 99;
  o.traverse(q => {
    if (!q.isMesh || !q.visible || q.isInstancedMesh || !q.geometry.attributes.position) return;
    const p = q.geometry.attributes.position;
    for (let i = 0; i < p.count; i += 2) (P.fromBufferAttribute(p, i).applyMatrix4(q.matrixWorld).applyMatrix4(inv), P.x < x && P.y > 0.35 && P.y < 1.3 && (x = P.x));
  });
  const w = 1.9, h = 0.2,
    m = new THREE.Mesh(new THREE.BoxGeometry(0.02, h, w), [1, 0, 0, 0, 0, 0].map((_, i) => (i == 1 ? new THREE.MeshStandardMaterial({ map: chapa(t, w, h), roughness: 0.6 }) : new THREE.MeshStandardMaterial({ color: '#d9d6ca', roughness: 0.7 }))));
  (m.position.set(x - 0.015, 0.66, 0), (m.name = 'enf'), (m.raycast = () => {}), o.add(m));
  return m;
}
export function enfeita(car, v, semFrase) {
  if (!v) return null;
  const velho = car.getObjectByName('enf');
  velho && velho.removeFromParent();
  const M = mede(car),
    G = new THREE.Group(),
    pad = (c, r = 0.45, m = 0.05) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, side: THREE.DoubleSide, polygonOffset: !0, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }),
    add = (geo, mat, x, y, z) => { const q = new THREE.Mesh(geo, mat); (q.position.set(x, y, z), G.add(q)); return q; };
  G.name = 'enf';
  if (v.f) {
    const V = [], I = [],
      Y = M.ya,
      x0 = M.B.min.x, x1 = M.B.max.x,
      // altura de cada tira conforme a posicao no comprimento
      on = u => 0.1 * Math.sin((u - 0.15) * Math.PI * 1.25),
      TI = [[], [[-0.02, 0.13, 0]], [[0.04, 0.1, 0], [-0.08, 0.04, 0]], [[0.02, 0.13, 1], [-0.1, 0.035, 1]]][v.f];
    for (const [dy, h, o] of TI)
      for (const s of [1, -1]) {
        const lin = [0, 1].map(e => {
          const L = [];
          for (let k = Math.ceil(x0 / PX_); k <= x1 / PX_; k++) {
            const x = k * PX_, y = Y + dy + (o ? on((x - x0) / (x1 - x0)) : 0) + (e ? h / 2 : -h / 2),
              a = Math.floor(y * 50), A = M.cache['l' + a], B = M.cache['l' + (a + 1)],
              za = A && A.get(k), zb = B && B.get(k);
            L.push(za && zb && Math.abs(za - zb) < 0.012 ? [x, y, s * (za + (zb - za) * (y * 50 - a) + 0.004)] : null);
          }
          return L;
        });
        fita(V, I, lin[0], lin[1]);
      }
    I.length && G.add(malha(V, I, pad((CORF[v.fc || 0] || CORF[0])[1])));
  }
  if (v.p && PCH[v.p]) {
    const V = [], I = [], zs = [...M.cache.f2.keys()], a = Math.min(...zs), b = Math.max(...zs),
      L = [0, 1, 2, 3, 4].map(i => { const o = []; for (let k = a; k <= b; k++) { const x = M.cache['f' + i].get(k); o.push(x > M.xb - 0.45 ? [x + 0.006, M.y0 + ((M.y1 - M.y0) * i) / 4, k * PX_] : null); } return o; });
    for (let i = 0; i < 4; i++) fita(V, I, L[i], L[i + 1]);
    I.length && G.add(malha(V, I, v.p == 1 ? pad('#e4e8ea', 0.12, 1) : pad(PCH[v.p][1], 0.4)));
  }
  const pr = () => new THREE.MeshStandardMaterial({ color: '#17191b', roughness: 0.5, metalness: 0.3 }),
    cr = () => new THREE.MeshStandardMaterial({ color: '#dfe3e6', roughness: 0.15, metalness: 1 });
  if (v.m) {
    const c = new THREE.CylinderGeometry(0.085, 0.06, 0.09, 20).rotateZ(-Math.PI / 2), l = new THREE.CylinderGeometry(0.074, 0.074, 0.012, 20).rotateZ(-Math.PI / 2),
      lm = new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#ffd970', emissiveIntensity: 0.55, roughness: 0.2 }), cm = cr();
    for (const z of [-0.62, 0.62]) {
      const x = (M.cache.f4.get(Math.round(z / PX_)) ?? M.xb) + 0.02, y = M.y1 + 0.075;
      (add(c, cm, x, y, z), add(l, lm, x + 0.048, y, z), add(new THREE.CylinderGeometry(0.012, 0.012, 0.09, 8), cm, x - 0.02, y - 0.07, z));
    }
  }
  const [tx, ty, tz] = M.teto;
  if (v.t) {
    const lm = new THREE.MeshStandardMaterial({ color: '#ffb02e', emissive: '#ff8a00', emissiveIntensity: 0.8, roughness: 0.35 }), g = new THREE.CapsuleGeometry(0.026, 0.07, 4, 10).rotateX(Math.PI / 2), b = new THREE.BoxGeometry(0.09, 0.02, 0.16), pm = pr();
    for (const k of [-1, -0.5, 0, 0.5, 1]) {
      const z = k * (tz - 0.2), y = ty - 0.02 - 0.05 * k * k;
      (add(b, pm, tx - 0.1, y + 0.025, z), add(g, lm, tx - 0.09, y + 0.05, z));
    }
  }
  if (v.a) {
    const h = 1.7, g = new THREE.CylinderGeometry(0.0035, 0.009, h, 6).translate(0, h / 2, 0), b = new THREE.CylinderGeometry(0.02, 0.03, 0.09, 10), mo = new THREE.CylinderGeometry(0.014, 0.014, 0.16, 8), m = new THREE.MeshStandardMaterial({ color: '#e9ecee', roughness: 0.3, metalness: 0.5 }), pm = pr();
    for (const s of v.a > 1 ? [-1, 1] : [1]) {
      const x = tx - 0.42, y = ty - 0.05, z = s * (tz - 0.12);
      (add(b, pm, x, y + 0.03, z), add(mo, pm, x - 0.02, y + 0.14, z));
      add(g, m, x, y + 0.06, z).rotation.z = 0.16;
    }
  }
  G.traverse(o => (o.raycast = () => {}));
  (car.add(G), v.s && !semFrase && frase(car, v.s));
  return G;
}
/* ---- tela: ve antes, paga no fim ---- */
export function telaVisual(X, volta) {
  const { folha, topo, ev, diz, din } = X,
    c = X.C,
    de = { cor: c.cor, corNova: c.corNova, vis: { ...(c.vis || {}) } },
    n = { cor: c.corNova || c.cor, ...(c.vis || {}) },
    esc = t => String(t).replace(/[&<>"']/g, q => '&#' + q.charCodeAt(0) + ';'),
    total = () => {
      let t = n.cor != (de.corNova || de.cor) ? PRECO.cor : 0;
      for (const k of ['f', 'p', 'm', 't', 'a', 's']) if ((n[k] || 0) != (de.vis[k] || 0) || (k == 'f' && n.f && (n.fc || 0) != (de.vis.fc || 0))) n[k] && (t += PRECO[k] * (k == 'a' ? n.a : 1));
      return t;
    },
    poeT = q => {
      (q.cor != (c.corNova || c.cor) && ((c.cor = q.cor), delete c.corNova), (c.vis = { f: q.f || 0, fc: q.fc || 0, p: q.p || 0, m: q.m || 0, t: q.t || 0, a: q.a || 0, s: q.s || '' }));
    },
    sai = () => {
      ((c.cor = de.cor), de.corNova ? (c.corNova = de.corNova) : delete c.corNova, (c.vis = de.vis), X.poe(c), volta());
    },
    bola = (id, k, on) => `<button id="${id}" class="cr${on ? ' on' : ''}" aria-label="${k[0]}" style="background:${k[1]}!important"></button>`,
    op = (id, t, on) => `<button class="it${on ? ' on' : ''}" id="${id}"><div><b>${t}</b></div></button>`;
  let sc = 0;
  const mostra = refaz => {
    const el = document.getElementById('sh');
    refaz && (sc = el.scrollTop);
    if (refaz) (poeT(n), X.poe(c));
    const t = total();
    topo('Personalizar', c.nome, sai);
    folha(
      `<div class="sec">Cor<small>${din(PRECO.cor)}</small></div><div class="crs">${CORT.map((k, i) => bola('vk' + i, k, n.cor == k[1])).join('')}</div>
      <div class="sec">Faixa na porta<small>${din(PRECO.f)}</small></div><div class="op">${FAIXAS.map((k, i) => op('vf' + i, k, (n.f || 0) == i)).join('')}</div>${n.f ? `<div class="crs" style="margin-top:12px">${CORF.map((k, i) => bola('vc' + i, k, (n.fc || 0) == i)).join('')}</div>` : ''}
      <div class="sec">Para-choque<small>${din(PRECO.p)}</small></div><div class="op dois">${PCH.map((k, i) => op('vp' + i, k[0], (n.p || 0) == i)).join('')}</div>
      <div class="sec">Luzes</div><button class="it${n.m ? ' on' : ''}" id="vm"><div><b>Farol de milha</b></div><b>${din(PRECO.m)}</b></button><button class="it${n.t ? ' on' : ''}" id="vt"><div><b>Luzes no teto</b></div><b>${din(PRECO.t)}</b></button>
      <div class="sec">Antena do PX<small>${din(PRECO.a)} cada</small></div><div class="op">${['Nenhuma', 'Uma', 'Duas'].map((k, i) => op('va' + i, k, (n.a || 0) == i)).join('')}</div>
      <div class="sec">Frase no para-choque de trás<small>${din(PRECO.s)}</small></div><input id="vsT" class="cod" style="height:52px;font-size:18px;font-weight:600;font-family:inherit;margin:0 0 10px;letter-spacing:0;text-transform:none" maxlength="34" autocomplete="off" placeholder="Escreva a sua frase" value="${esc(n.s || '')}"><button class="it" id="vsO"><div><b>Ver a frase no caminhão</b></div></button>${FRASES.map((k, i) => op('vs' + i, k, n.s == k)).join('')}${n.s ? op('vsN', 'Tirar a frase') : ''}
      <div class="pe g2"><button id="vis0" class="l big">Desistir</button><button id="vis1" class="p big">${t ? `Fazer por ${din(t)}` : 'Pronto'}</button></div>`,
    );
    document.getElementById('sh').scrollTop = sc;
    const muda = o => () => (Object.assign(n, o), mostra(1)),
      h = {
        vis0: sai,
        vm: muda({ m: n.m ? 0 : 1 }),
        vt: muda({ t: n.t ? 0 : 1 }),
        vsN: muda({ s: '' }),
        vsO: () => muda({ s: limpaF(document.getElementById('vsT').value) })(),
        vis1() {
          const s = limpaF(document.getElementById('vsT').value);
          if (s != (n.s || '')) return (muda({ s })(), diz('Confira a frase e toque de novo.', 3));
          const t = total();
          if (X.S.m < t) return diz(`Falta ${din(t - X.S.m)}.`, 4);
          ((X.S.m -= t), poeT(n), X.guarda(), X.grana(), X.ef(t ? 'vitoria' : 'encaixa'), volta());
        },
      };
    CORT.forEach((k, i) => (h['vk' + i] = muda({ cor: k[1] })));
    FAIXAS.forEach((_, i) => (h['vf' + i] = muda({ f: i })));
    CORF.forEach((_, i) => (h['vc' + i] = muda({ fc: i })));
    PCH.forEach((_, i) => (h['vp' + i] = muda({ p: i })));
    [0, 1, 2].forEach(i => (h['va' + i] = muda({ a: i })));
    FRASES.forEach((k, i) => (h['vs' + i] = muda({ s: k })));
    ev(h);
  };
  mostra(0);
}
/* Quem junta o caminhao inteiro numa malha so perde as pecas pequenas e a placa:
   tira os enfeites antes de juntar e devolve depois, no mesmo lugar */
export function destaca(raiz) {
  const L = [];
  (raiz.updateMatrixWorld(!0), raiz.traverse(q => q.name == 'enf' && L.push(q)));
  for (const q of L) (q.matrixWorld.decompose(q.position, q.quaternion, q.scale), q.removeFromParent());
  return L;
}

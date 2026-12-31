/* A transportadora do jogador: nome, desenho, cores e letra. O padrao e a Rodo Panorama.
   As texturas sao "vivas": uma so por lugar, redesenhada quando a pessoa muda alguma coisa. */
import * as THREE from 'three';
const KEY = 'mrlife-emp',
  PI = Math.PI,
  PAD = { n: 'Rodo Panorama', d: 0, c: 0, l: 0, k: 0, i: '' };
// fundo, letra, destaque
export const CORES = [
  ['Azul', '#1f4f8f', '#ffffff', '#f0b429'],
  ['Branco e azul', '#f4f3ee', '#1f4f8f', '#d2372a'],
  ['Vermelho', '#b3261e', '#ffffff', '#f4c542'],
  ['Branco e vermelho', '#f4f3ee', '#b3261e', '#23292c'],
  ['Verde', '#14613a', '#ffffff', '#f4c542'],
  ['Amarelo', '#f0b429', '#1c1f21', '#b3261e'],
  ['Preto', '#1b1e20', '#ffffff', '#f07a24'],
  ['Creme', '#efe3c4', '#5a2f1a', '#14613a'],
  ['Laranja', '#e0671b', '#ffffff', '#1c2f4a'],
  ['Vinho', '#5e1526', '#f1dcae', '#d9a441'],
];
export const LETRAS = [
  ['Reta', z => `800 ${z}px "Barlow Condensed","Arial Narrow",Arial`],
  ['Inclinada', z => `italic 800 ${z}px "Barlow Condensed","Arial Narrow",Arial`],
  ['Antiga', z => `bold ${z}px Rockwell,"Rockwell Extra Bold",Georgia,"Times New Roman",serif`],
];
const limpo = t => String(t || '').replace(/[,<>~\u0000-\u001f]/g, '').replace(/\s+/g, ' ').slice(0, 18),
  num = (v, m) => ((v |= 0), v >= 0 && v < m ? v : 0),
  poli = (c, P) => (c.beginPath(), P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))), c.closePath(), c.fill());
/* desenhos num quadrado de -50 a 50. t: letra, a: destaque, f: fundo */
export const DESENHOS = [
  ['Serra e estrada', (c, t, a, f) => {
    ((c.fillStyle = a), c.beginPath(), c.arc(14, -16, 17, 0, 7), c.fill(), (c.fillStyle = t));
    poli(c, [[-50, 20], [-20, -24], [-4, 0], [10, -14], [50, 20]]);
    ((c.fillStyle = f), poli(c, [[-7, 20], [7, 20], [4, 2], [-2, 2]]));
    ((c.fillStyle = t), poli(c, [[-50, 26], [50, 26], [50, 38], [-50, 38]]), (c.fillStyle = a));
    for (const x of [-38, -12, 14, 38]) c.fillRect(x - 7, 30, 14, 4);
  }],
  ['Iniciais', (c, t, a, f, e) => {
    const p = e.n.trim().split(' ').filter(q => q.length > 1 || e.n.length < 4),
      s = ((p.length > 1 ? p[0][0] + p.at(-1)[0] : (p[0] || 'R').slice(0, 2)) || 'R').toUpperCase();
    ((c.fillStyle = a), c.beginPath(), c.arc(0, 0, 48, 0, 7), c.fill(), (c.fillStyle = f), c.beginPath(), c.arc(0, 0, 41, 0, 7), c.fill());
    ((c.fillStyle = t), (c.font = LETRAS[e.l][1](54)), (c.textAlign = 'center'), (c.textBaseline = 'middle'), c.fillText(s, 0, 4, 66));
  }],
  ['Arauc\u00e1ria', (c, t, a) => {
    ((c.fillStyle = a), c.fillRect(-4, -28, 8, 76), (c.strokeStyle = t), (c.lineCap = 'round'));
    for (const [y, w] of [[-32, 46], [-12, 35], [5, 23]]) {
      ((c.lineWidth = 6), c.beginPath(), c.moveTo(-w, y - 9), c.quadraticCurveTo(-w * 0.5, y + 8, 0, y + 4), c.quadraticCurveTo(w * 0.5, y + 8, w, y - 9), c.stroke(), (c.fillStyle = t));
      for (const s of [-1, 1]) for (const k of [1, 0.62]) (c.beginPath(), c.arc(s * w * k, y - 11 + (1 - k) * 14, k == 1 ? 8.5 : 6.5, 0, 7), c.fill());
    }
  }],
  ['Estrela', (c, t, a) => {
    const P = r => Array.from({ length: 10 }, (_, i) => [Math.sin((i * PI) / 5) * (i % 2 ? r * 0.42 : r), -Math.cos((i * PI) / 5) * (i % 2 ? r * 0.42 : r) + 3]);
    ((c.fillStyle = t), poli(c, P(50)), (c.fillStyle = a), poli(c, P(33)));
  }],
  ['Roda', (c, t, a, f) => {
    for (const [r, k] of [[49, t], [35, f], [31, a], [13, f]]) ((c.fillStyle = k), c.beginPath(), c.arc(0, 0, r, 0, 7), c.fill());
    c.fillStyle = f;
    for (let i = 0; i < 8; i++) (c.beginPath(), c.arc(Math.cos((i * PI) / 4) * 22, Math.sin((i * PI) / 4) * 22, 4, 0, 7), c.fill());
  }],
  ['Seta dupla', (c, t, a) => {
    ((c.fillStyle = t), poli(c, [[-46, -30], [-20, -30], [10, 0], [-20, 30], [-46, 30], [-16, 0]]), (c.fillStyle = a), poli(c, [[-8, -30], [18, -30], [48, 0], [18, 30], [-8, 30], [22, 0]]));
  }],
  ['Raio', (c, t, a) => {
    ((c.fillStyle = t), c.beginPath(), c.arc(0, 0, 48, 0, 7), c.fill(), (c.fillStyle = a), poli(c, [[10, -40], [-24, 8], [-3, 8], [-10, 40], [24, -10], [3, -10]]));
  }],
  ['Ferradura', (c, t, a) => {
    ((c.strokeStyle = t), (c.lineWidth = 19), (c.lineCap = 'butt'), c.beginPath(), c.moveTo(-26, 44), c.bezierCurveTo(-60, -10, -34, -40, 0, -38), c.bezierCurveTo(34, -40, 60, -10, 26, 44), c.stroke(), (c.fillStyle = a));
    for (const [x, y] of [[-33, 22], [-38, -2], [-26, -25], [0, -36], [26, -25], [38, -2], [33, 22]]) (c.beginPath(), c.arc(x, y, 3.6, 0, 7), c.fill());
  }],
];
let foto = null; // logo enviada pela pessoa
const norma = e => ({ n: limpo(e && e.n).trim() || PAD.n, d: num(e && e.d, DESENHOS.length), c: num(e && e.c, CORES.length), l: num(e && e.l, LETRAS.length), k: e && e.k ? 1 : 0, i: (e && /^data:image\/(png|jpeg|webp);base64,/.test(e.i || '') && e.i) || '' });
let tem = 0;
export const EMP = (() => {
  try {
    const e = JSON.parse(localStorage.getItem(KEY));
    tem = e ? 1 : 0;
    return norma(e);
  } catch {
    return norma(PAD);
  }
})();
const VIVA = new Map();
// adesivo do proprio jogador: um material so, que liga e desliga pela opcao
let mV = null;
function redesenha() {
  mV && (mV.visible = !!EMP.k);
  for (const v of VIVA.values()) (v.c.clearRect(0, 0, v.w, v.h), v.f(v.c, v.w, v.h, EMP), (v.t.needsUpdate = !0));
}
const abreFoto = () => {
  if (!EMP.i) return ((foto = null), redesenha());
  const m = new Image();
  ((m.onload = () => ((foto = m), redesenha())), (m.onerror = () => ((EMP.i = ''), (foto = null), redesenha())), (m.src = EMP.i));
};
const cria = (w, h, f, e) => {
  const k = document.createElement('canvas');
  ((k.width = w), (k.height = h));
  const c = k.getContext('2d'),
    t = new THREE.CanvasTexture(k);
  ((t.colorSpace = THREE.SRGBColorSpace), (t.anisotropy = 4), f(c, w, h, e));
  return { c, w, h, f, t };
};
export function viva(nome, w, h, f) {
  VIVA.has(nome) || VIVA.set(nome, cria(w, h, f, EMP));
  return VIVA.get(nome).t;
}
if (typeof document < 'u') {
  EMP.i && abreFoto();
  document.fonts && document.fonts.ready.then(redesenha);
}
export function muda(o) {
  const i = EMP.i;
  (Object.assign(EMP, norma({ ...EMP, ...o })), i != EMP.i ? abreFoto() : redesenha());
  try {
    localStorage.setItem(KEY, JSON.stringify(EMP));
    tem = 1;
    return 1;
  } catch {
    return 0;
  }
}
// jogo carregado de outro aparelho traz a empresa junto, sem a foto
export const leva = () => ({ n: EMP.n, d: EMP.d, c: EMP.c, l: EMP.l, k: EMP.k });
export const traz = e => e && !tem && muda(e);
// pela internet: nome e tres numeros, so quando a pessoa quer a logo no caminhao
export const codigo = fr => !EMP.k ? fr : [fr, EMP.n.slice(0, Math.max(0, 33 - fr.length)), EMP.d, EMP.c, EMP.l].join();
export const doCodigo = L => (L[0] ? norma({ n: L[0], d: +L[1], c: +L[2], l: +L[3] }) : null);

export function desenho(c, x, y, l, e = EMP) {
  const [, f, t, a] = CORES[e.c];
  c.save();
  c.translate(x, y);
  if (e === EMP && foto && EMP.i) {
    const k = l / Math.max(foto.width, foto.height);
    c.drawImage(foto, (-foto.width * k) / 2, (-foto.height * k) / 2, foto.width * k, foto.height * k);
  } else (c.scale(l / 104, l / 104), DESENHOS[e.d][1](c, t, a, f, e));
  c.restore();
}
const escreve = (c, s, x, y, w, z, e) => {
  c.font = LETRAS[e.l][1](z);
  const m = c.measureText(s).width;
  (m > w && (c.font = LETRAS[e.l][1]((z * w) / m)), c.fillText(s, x, y));
  return Math.min(m, w);
};
// faixa: desenho a esquerda e nome, centrados juntos
export function faixa(c, W, H, e = EMP, sub) {
  const [, f, t, a] = CORES[e.c],
    l = H * 0.84,
    s = e.n.toUpperCase();
  ((c.fillStyle = f), c.fillRect(0, 0, W, H), (c.textAlign = 'left'), (c.textBaseline = 'middle'), (c.font = LETRAS[e.l][1](H * 0.7)));
  const z = H * (sub ? 0.52 : 0.72),
    mx = W * 0.95 - l * 1.18;
  c.font = LETRAS[e.l][1](z);
  const w = Math.min(mx, c.measureText(s).width),
    x = (W - w - l * 1.18) / 2;
  (desenho(c, x + l / 2, H / 2, l, e), (c.fillStyle = t), escreve(c, s, x + l * 1.18, H * (sub ? 0.38 : 0.54), mx, z, e));
  sub && ((c.fillStyle = a), escreve(c, sub, x + l * 1.18, H * 0.78, mx, H * 0.24, { ...e, l: 0 }));
}
// placa mais alta: desenho em cima, nome embaixo
export function cartao(c, W, H, e = EMP, sub = 'CONC\u00d3RDIA - SC') {
  const [, f, t, a] = CORES[e.c],
    r = H * 0.09;
  (c.beginPath(), c.moveTo(r, 0), c.arcTo(W, 0, W, H, r), c.arcTo(W, H, 0, H, r), c.arcTo(0, H, 0, 0, r), c.arcTo(0, 0, W, 0, r), c.closePath(), (c.fillStyle = f), c.fill());
  (desenho(c, W / 2, H * 0.32, H * 0.5, e), (c.textAlign = 'center'), (c.textBaseline = 'middle'), (c.fillStyle = t), escreve(c, e.n.toUpperCase(), W / 2, H * 0.72, W * 0.92, H * 0.25, e));
  ((c.fillStyle = a), escreve(c, sub, W / 2, H * 0.905, W * 0.8, H * 0.12, { ...e, l: 0 }));
}
// placa do lado do bau: com a logo ligada usa as cores dela, senao so o nome
export const placaLado = (c, W, H, e) => {
  if (e.k) return faixa(c, W, H, e, 'CONC\u00d3RDIA - SC');
  ((c.fillStyle = '#eceadf'), c.fillRect(0, 0, W, H), (c.fillStyle = '#2b3338'), (c.textAlign = 'center'), (c.textBaseline = 'middle'));
  (escreve(c, e.n.toUpperCase(), W / 2, H * 0.36, W * 0.94, H * 0.4, { l: 0 }), escreve(c, 'CONC\u00d3RDIA - SC', W / 2, H * 0.76, W * 0.7, H * 0.24, { l: 0 }));
};

/* ---- adesivo das portas ---- */
const LUG = new Map(),
  // centro da porta, altura e largura, onde a conta geral nao serve
  PORTA = { m1113: [1.67, 1.37, 0.5], p93t: [2.53, 1.415, 0.54], p93: [3, 1.385, 0.6],
    // estes levam a Sadia na porta: a transportadora vai atras dela
    m1113b: [0.97, 1.32, 0.46], fnm180: [2.58, 1.56, 0.42] },
  AD = 0.4; // altura / largura
export function medePorta(car) {
  const u = car.userData,
    id = u.id,
    i = u.int;
  if (LUG.has(id)) return LUG.get(id);
  let bra = 0;
  car.traverse(o => o.userData.bra && (bra = 1));
  if (!i || (bra && !PORTA[id])) return (LUG.set(id, null), null);
  const P = PORTA[id] || [],
    w = P[2] || 0.62,
    x = P[0] ?? (i.sx + i.dx) / 2 - 0.02,
    y = P[1] ?? i.fy + 0.26,
    B = (u.body && u.body.isMesh && [u.body]) || [];
  B.length || car.traverse(o => o.isMesh && o.name != 'nome' && o.visible && B.push(o));
  car.updateMatrixWorld(!0);
  const inv = car.matrixWorld.clone().invert(),
    R = new THREE.Raycaster(),
    L = {};
  for (const s of [1, -1]) {
    const z = (dx, dy) => {
      const o = car.localToWorld(new THREE.Vector3(x + dx, y + dy, s * 2.2)),
        d = new THREE.Vector3(0, 0, -s).transformDirection(car.matrixWorld);
      R.set(o, d);
      R.far = 1.7;
      const h = R.intersectObjects(B, !1)[0];
      return h ? Math.abs(h.point.applyMatrix4(inv).z) : 0;
    };
    // acompanha a inclinacao da porta nos dois sentidos
    const h = w * AD,
      a = z(-w / 2, 0), b = z(w / 2, 0), c = z(0, -h / 2), d = z(0, h / 2), m = z(0, 0);
    if (!m || !a || !b || !c || !d) return (LUG.set(id, null), null);
    const M = Math.max(m, (a + b) / 2, (c + d) / 2);
    L[s] = { p: [x, y, s * (M + 0.008)], rx: Math.atan2(c - d, h) * 1, ry: Math.atan2(b - a, w) };
  }
  LUG.set(id, { L, w });
  return LUG.get(id);
}
let gP = null;
export function adesivo(id, e) {
  const l = LUG.get(id);
  if (!l) return null;
  const g = new THREE.Group(),
    novo = () => new THREE.MeshStandardMaterial({ map: e ? cria(320, 128, cartaoP, e).t : viva('porta', 512, 205, cartaoP), roughness: 0.42, transparent: !0, depthWrite: !1, polygonOffset: !0, polygonOffsetFactor: -2 }),
    m = e ? novo() : (mV ||= novo());
  e || (mV.visible = !!EMP.k);
  gP ||= new THREE.PlaneGeometry(1, AD);
  for (const s of [1, -1]) {
    const k = new THREE.Mesh(gP, m),
      q = l.L[s];
    (k.position.set(...q.p), k.scale.setScalar(l.w), (k.rotation.order = 'YXZ'), k.rotation.set(-q.rx, s > 0 ? -q.ry : PI + q.ry, 0), (k.name = 'emp'), (k.raycast = () => {}), g.add(k));
  }
  ((g.name = 'empresa'), (g.userData.solta = () => e && (m.map.dispose(), m.dispose())));
  return g;
}
const cartaoP = (c, W, H, e) => {
  const [, f, t, a] = CORES[e.c],
    r = H * 0.12,
    l = H * 0.78;
  (c.beginPath(), c.moveTo(r, 0), c.arcTo(W, 0, W, H, r), c.arcTo(W, H, 0, H, r), c.arcTo(0, H, 0, 0, r), c.arcTo(0, 0, W, 0, r), c.closePath(), (c.fillStyle = f), c.fill());
  (desenho(c, H * 0.5, H / 2, l, e), (c.textAlign = 'left'), (c.textBaseline = 'middle'), (c.fillStyle = t));
  // nome em duas linhas quando tem duas palavras
  const p = e.n.toUpperCase().trim().split(' '),
    k = p.length > 1 ? Math.ceil(p.length / 2) : 1,
    A = p.slice(0, k).join(' '),
    B = p.slice(k).join(' '),
    x = H * 0.98,
    w = W - x - H * 0.1;
  B ? (escreve(c, A, x, H * 0.26, w, H * 0.36, e), escreve(c, B, x, H * 0.57, w, H * 0.36, e)) : escreve(c, A, x, H * 0.42, w, H * 0.46, e);
  ((c.fillStyle = a), escreve(c, 'CONC\u00d3RDIA - SC', x, H * 0.84, w, H * 0.17, { ...e, l: 0 }));
};
export function vesteEmpresa(car) {
  medePorta(car);
  const g = adesivo(car.userData.id);
  g && car.add(g);
}

/* ---- tela de escolha ---- */
export function telaEmpresa(X, volta) {
  const { folha, topo, ev, diz } = X,
    esc = t => t.replace(/[&<>"']/g, q => '&#' + q.charCodeAt(0) + ';');
  topo('Minha transportadora', 'Nome e logo', () => volta());
  const bt = 'padding:0;min-height:0;border-radius:8px;overflow:hidden;';
  folha(
    `<div style="position:sticky;top:-16px;z-index:3;margin:-16px -14px 10px;padding:12px 14px;background:#0f3438;box-shadow:0 4px 10px #0005"><canvas id="emV" width="720" height="288" style="width:min(100%,230px);display:block;margin:0 auto;border-radius:8px"></canvas></div>
    <label class="ln" for="emN"><span>Nome</span></label><input id="emN" class="cod" style="height:52px;font-size:20px;font-weight:600;font-family:inherit;margin:4px 0 14px" maxlength="18" autocomplete="off" spellcheck="false" value="${esc(EMP.n)}">
    <div class="sec">Desenho</div><div id="emD" style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:10px">${DESENHOS.map((d, i) => `<button id="ed${i}" class="it" aria-label="${d[0]}" style="${bt}"><canvas width="160" height="120" style="width:100%;display:block"></canvas></button>`).join('')}</div>
    <label class="l big w" for="emF" style="display:flex;align-items:center;justify-content:center;text-align:center;cursor:pointer;margin-bottom:8px;position:relative" id="emL">Usar uma imagem minha</label><input id="emF" type="file" accept="image/*" style="position:absolute;opacity:0;width:1px;height:1px;pointer-events:none"><button id="emX" class="l w" style="margin-bottom:14px">Tirar a minha imagem</button>
    <div class="sec">Cores</div><div style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin-bottom:14px">${CORES.map((k, i) => `<button id="ec${i}" class="it" aria-label="${k[0]}" style="${bt}height:48px;background:linear-gradient(100deg,${k[1]} 58%,${k[2]} 58% 80%,${k[3]} 80%)!important"></button>`).join('')}</div>
    <div class="sec">Letra</div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px">${LETRAS.map((k, i) => `<button id="el${i}" class="it" style="${bt}height:50px;display:flex;align-items:center;justify-content:center;font:${k[1](20).replace(/"/g, "'")}">${k[0]}</button>`).join('')}</div>
    <div class="sec">Nos caminh\u00f5es</div><button id="emK" class="it" style="padding:12px;margin-bottom:14px"><div><b>Logo na porta dos meus caminh\u00f5es</b><small id="emKs"></small></div><b id="emKb"></b></button>
    <div class="pe g2"><button id="emP" class="l big w">Voltar ao padr\u00e3o</button><button id="emO" class="p big w">Pronto</button></div>`,
  );
  const $ = i => document.getElementById(i),
    mostra = () => {
      const v = $('emV');
      if (!v) return;
      const c = v.getContext('2d');
      (c.clearRect(0, 0, 720, 288), cartaoP(c, 720, 288, EMP));
      const [, f] = CORES[EMP.c];
      DESENHOS.forEach((d, i) => {
        const b = $('ed' + i),
          k = b.firstChild.getContext('2d');
        ((k.fillStyle = f), k.fillRect(0, 0, 160, 120), desenho(k, 80, 60, 100, { ...EMP, d: i }));
        b.style.outline = !EMP.i && EMP.d == i ? '4px solid var(--am)' : 'none';
      });
      CORES.forEach((_, i) => ($('ec' + i).style.outline = EMP.c == i ? '4px solid var(--am)' : 'none'));
      LETRAS.forEach((_, i) => ($('el' + i).style.outline = EMP.l == i ? '4px solid var(--am)' : 'none'));
      ($('emKb').textContent = EMP.k ? 'Sim' : 'N\u00e3o');
      $('emKs').textContent = EMP.k ? 'Os amigos da sala tamb\u00e9m veem. Toque para tirar' : 'Toque para colocar';
      ($('emX').style.display = EMP.i ? '' : 'none');
      $('emL').textContent = EMP.i ? 'Trocar a minha imagem' : 'Usar uma imagem minha';
    },
    poe = o => (muda(o) || diz('O celular est\u00e1 sem espa\u00e7o para guardar.', 5), mostra(), X.guarda && X.guarda());
  $('emN').oninput = e => poe({ n: e.target.value });
  $('emF').onchange = async e => {
    const a = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!a) return;
    const u = URL.createObjectURL(a),
      m = new Image();
    ((m.onerror = () => (URL.revokeObjectURL(u), diz('N\u00e3o consegui abrir essa imagem.', 4))),
      (m.onload = () => {
        // diminui antes de guardar: cabe na memoria do celular
        const k = Math.min(1, 256 / Math.max(m.width, m.height)),
          q = document.createElement('canvas');
        ((q.width = Math.max(1, Math.round(m.width * k))), (q.height = Math.max(1, Math.round(m.height * k))));
        const c = q.getContext('2d', { willReadFrequently: !0 });
        (c.drawImage(m, 0, 0, q.width, q.height), URL.revokeObjectURL(u));
        const p = c.getImageData(0, 0, q.width, q.height).data;
        let tr = 0;
        for (let i = 3; i < p.length; i += 4) if (p[i] < 250) { tr = 1; break; }
        poe({ i: tr ? q.toDataURL('image/png') : q.toDataURL('image/jpeg', 0.86) });
        setTimeout(mostra, 120);
      }),
      (m.src = u));
  };
  const h = { emO: () => volta(), emX: () => poe({ i: '' }), emK: () => poe({ k: EMP.k ? 0 : 1 }), emP: () => (muda(PAD), X.guarda && X.guarda(), telaEmpresa(X, volta)) };
  DESENHOS.forEach((_, i) => (h['ed' + i] = () => poe({ d: i, i: '' })));
  CORES.forEach((_, i) => (h['ec' + i] = () => poe({ c: i })));
  LETRAS.forEach((_, i) => (h['el' + i] = () => poe({ l: i })));
  (ev(h), mostra());
}

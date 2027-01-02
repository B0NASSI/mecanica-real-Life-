import * as THREE from 'three';
import { TURBO, DIESEL, INJ, VARIANTE, CLIENTES, DIANT } from './dados.js';
import { DADOS, Motor } from './motor.js';
import { CAMBIO } from './pista.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const PI = Math.PI;
const R = Math.random;
const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
const pick = a => a[(R() * a.length) | 0];
const sm = (a, b, x) => ((x = cl((x - a) / (b - a), 0, 1)), x * x * (3 - 2 * x));
const PT = {
  escape: { n: 'Escape esportivo', d: 'Abafador menos restrito. Ronco mais cheio e um pouco de for\xE7a em alta.', p: 700, g: 'esc' },
  direto: { n: 'Escape direto', d: 'Cano reto. For\xE7a em alta e barulho de prova.', p: 520, g: 'esc' },
  comando: { n: 'Comando bravo', d: 'Mais for\xE7a em alta, menos em baixa. A lenta fica embaralhada.', p: 950 },
  admissao: {
    n: {
      boxer: 'Dupla carbura\xE7\xE3o',
      seis: 'Carburador quadrijet',
      injet: 'Borboleta de maior di\xE2metro',
      quatro: 'Borboleta de maior di\xE2metro',
      mpi: 'Borboleta de maior di\xE2metro',
      cinco: 'Borboleta de maior di\xE2metro',
      ohc: 'Carburador duplo esportivo',
      ohv: 'Carburador duplo esportivo',
    },
    d: 'Mais ar entrando no motor em m\xE9dia e alta.',
    p: 1500,
  },
  cabecote: { n: 'Cabe\xE7ote trabalhado', d: 'Dutos abertos e polidos. O motor respira melhor em alta.', p: 1300 },
  turbo1: { n: 'Turbo de rua', d: 'Enche cedo. Aceita at\xE9 0,8 bar.', p: 4200, g: 'tur', bar: 0.8 },
  turbo2: { n: 'Turbo grande', d: 'Demora a encher, mas empurra at\xE9 1,4 bar.', p: 6800, g: 'tur', bar: 1.4 },
  forjado: { n: 'Pist\xF5es e bielas forjados', d: 'Aguenta acima de 0,65 bar sem quebrar.', p: 5200 },
  remap: { n: 'Remap da central', d: 'Libera combust\xEDvel e ponto em carga e sobe o corte de giro.', p: 1300, so: 'injet', g: 'inj' },
  fulltech: {
    n: 'Inje\xE7\xE3o FullTech',
    d: 'Central program\xE1vel. Ajuste fino, corte de prote\xE7\xE3o contra detona\xE7\xE3o e controle de largada.',
    p: 4900,
    g: 'inj',
  },
  bomba: {
    n: 'Bomba injetora aberta',
    d: 'Mais d\xE9bito em carga. Muito mais for\xE7a e aquela fuma\xE7a preta na sa\xEDda. O giro m\xE1ximo sobe um pouco.',
    p: 1500,
    so: 'diesel',
  },
  pente: {
    n: 'Pente na turbina',
    d: 'Chapa soldada no escape, logo depois da turbina. Quando tira o p\xE9, ela assobia alto e o som vai descendo. Prende um pouco o escape: perde 2% de for\xE7a em alta.',
    p: 280,
    so: 'diesel',
  },
  filtro: { n: 'Filtro de ar esportivo', d: 'Tubo mais largo e filtro lavável. Ganha 3% e o motor puxa o ar com mais som.', p: 380, so: 'diesel' },
  bicos: { n: 'Bicos injetores maiores', d: 'Jogam mais óleo em cada injetada. Mais força do meio do giro para cima, 7% a mais.', p: 900, so: 'diesel' },
  govern: { n: 'Governador aberto', d: 'O motor passa do limite de fábrica: mais 300 giros antes de cortar. Bom para embalar na subida.', p: 450, so: 'diesel' },
  intercooler: { n: 'Intercooler', d: 'Esfria o ar que sai da turbina. 8% a mais de força, e o motor trabalha mais frio na serra.', p: 1700, so: 'diesel' },
  turbinao: { n: 'Turbina maior', d: 'Demora mais para encher, fraca embaixo e muito forte em cima: 15% a mais de potência.', p: 3200, so: 'diesel' },
  reforco: { n: 'Pistões e bielas reforçados', d: 'O motor aguenta mais pressão sem bater e demora mais para gastar.', p: 2800, so: 'diesel' },
  freiomotor: { n: 'Freio motor de cabeçote', d: 'As válvulas seguram o caminhão na descida, e não só a borboleta do escape. Segura quase o dobro.', p: 2200, so: 'diesel' },
  bloqueio: { n: 'Bloqueio do diferencial', d: 'As duas rodas puxam juntas. Agarra 20% mais na estrada de chão e na subida com barro.', p: 1700, so: 'diesel', cat: 2 },
  reforc_lona: { n: 'Tambor ventilado e lona pesada', d: 'Freia 15% mais e esquenta bem menos.', p: 1900, so: 'diesel', cat: 1 },
  retarder: { n: 'Retarder no cardã', d: 'Ajuda a frear sem usar a lona: em descida longa o freio esquenta menos da metade.', p: 4200, so: 'diesel', cat: 1 },
  feixe: { n: 'Feixe de molas reforçado', d: 'Mais lâminas atrás. O caminhão deita menos na curva quando está carregado.', p: 1700, so: 'diesel', cat: 1 },
  bolsa: { n: 'Suspensão a ar', d: 'Bolsas no lugar das molas de trás. Balança menos, e a carga sofre a metade nas pancadas.', p: 3200, so: 'diesel', cat: 1 },
  tanque: { n: 'Tanque suplementar', d: 'Mais um tanque na lateral: 60% a mais de diesel.', p: 1100, so: 'diesel', cat: 1 },
  pneu: { n: 'Pneu esportivo', d: 'Agarra 15% mais na largada.', p: 1200, g: 'pne' },
  slick: { n: 'Pneu de arrancada', d: 'Agarra 40% mais. S\xF3 para prova.', p: 2600, g: 'pne' },
  cambio: { n: 'Diferencial curto', d: 'Sai mais forte e perde velocidade final.', p: 1400 },
  alivio: { n: 'Al\xEDvio de peso', d: 'Bancos leves e nada sobrando: 8% mais leve.', p: 650 },
};
// valmet: trator nao leva as pecas de caminhao
const cabeD = (k, t) => ['escape', 'direto', 'bomba', 'pente', 'cambio', 'cabecote'].includes(k) || (PT[k].so == 'diesel' && k != 'bomba' && k != 'pente') || (k == 'turbo1' && !TURBO(t));
const cabe = (k, t) => (DIESEL(t) ? cabeD(k, t) : PT[k].so != 'diesel' && (!PT[k].so || INJ(t)));
const nomeT = (k, t) => (DIESEL(t) && k == 'turbo1' ? 'Kit turbo diesel' : typeof PT[k].n == 'string' ? PT[k].n : PT[k].n[t]);
const RODAS = {
  cinco: ['Cinco pontas', 1900],
  estrela: ['Estrela dupla', 2300],
  raiada: ['Raiada', 2900],
  palito: ['Palito', 2100],
  cromo: ['A\xE7o cromada', 1500],
  turbina: ['Turbina', 2e3],
};
const RCOR = {
  prata: ['Prata', '#cfd2d6', 0.8, 0.25],
  grafite: ['Grafite', '#3a3d41', 0.7, 0.35],
  ouro: ['Dourada', '#c79a3a', 0.85, 0.28],
  branca: ['Branca', '#efeeea', 0.1, 0.35],
  cromada: ['Cromada', '#eceff1', 1, 0.07],
  preta: ['Preta', '#111214', 0.3, 0.35],
};
const VIDRO = ['Original', 'Fum\xEA leve', 'Fum\xEA escuro', 'Insulfilm total'];
const FAIXA = ['Sem faixa', 'Dupla no cap\xF4', 'Lateral fina', 'Saia e blusa', 'Chamas'];
const ACAB = ['Lisa', 'Met\xE1lica', 'Fosca'];
const FC = {
  preta: '#101113',
  branca: '#f2f0e8',
  vermelha: '#b3221a',
  amarela: '#efb51f',
  azul: '#1c4f9c',
  prata: '#b9bdc1',
  laranja: '#e2601c',
};
const NEON = { azul: '#2f7bff', verde: '#2bff7a', roxo: '#a33bff', vermelho: '#ff3030', branco: '#e8f1ff' };
const novoTn = () => ({
  o: {},
  i: {},
  roda: '',
  rcor: 'prata',
  baixo: 0,
  vidro: 0,
  faixa: 0,
  fcor: 'preta',
  acab: 0,
  spoiler: 0,
  milha: 0,
  neon: '',
  mist: 0,
  pont: 0,
  bar: 0.5,
  dano: 0,
  cv: 0,
  cv0: 0,
  cur: null,
});
const tn = c => c.tn || (c.tn = novoTn());
const otimo = (c, b) => {
  if (DIESEL(c.t)) {
    const i2 = tn(c).i,
      bar2 = i2.turbo1 ? (b ?? tn(c).bar) : 0;
    return { mist: (i2.bomba ? 0.42 : 0.1) + 0.2 * bar2, pont: 1 - 3 * bar2 };
  }
  const i = tn(c).i,
    bar = i.turbo1 || i.turbo2 ? (b ?? tn(c).bar) : 0;
  return { mist: 0.12 + 0.35 * bar, pont: 1 - 9 * bar + (i.comando ? 2 : 0) };
};
// carro sai com flutter; caminhao e trator, so se a pessoa escolher
const comFlut = c => ((DIESEL(c.t) ? c.tn.flut === 1 : c.tn.flut !== 0) ? 1 : 0),
  semFlut = c => (DIESEL(c.t) ? 'Normal' : 'Espirro (tchiii)'),
  somT = (c, n) => (n ? 'flutter' : DIESEL(c.t) ? 'sopro' : 'alivio');
function prepDe(c) {
  const T = c.tn;
  if (!T) return null;
  const i = T.i,
    B = DADOS[VARIANTE[c.mod]],
    on = k => !!i[k];
  if (!Object.keys(i).some(k => i[k] && !['pneu', 'slick', 'cambio', 'alivio'].includes(k) && !PT[k].cat) && !T.mist && !T.pont) return null;
  const tb = on('turbo1') ? 'turbo1' : on('turbo2') ? 'turbo2' : '',
    bar = tb ? Math.min(T.bar, PT[tb].bar) : 0,
    sopra = !!tb || TURBO(c.t),
    di = DIESEL(c.t),
    lib = di ? on('bomba') : !INJ(c.t) || on('remap') || on('fulltech'),
    mist = lib ? T.mist : 0,
    pont = lib ? T.pont : 0,
    o = otimo(c, bar),
    dm = mist - o.mist,
    dp = pont - o.pont,
    lim = on('forjado') ? 1.45 : 0.65;
  let fp = cl(1 - 0.55 * dm * dm * (di && !lib ? 0.3 : 1) - 35e-4 * dp * dp * (di && !lib ? 0 : 1), 0.45, 1),
    kn = cl(
      di
        ? lib
          ? Math.max(0, dp - 4) / 7 + Math.max(0, bar - (on('reforco') ? 1.3 : 0.95)) * 1.5
          : 0
        : (Math.max(0, dp - 2.5) / 6 + Math.max(0, -dm - 0.18) * 1.6) * (tb ? 1 : 0.6) + Math.max(0, bar - lim) * 2.2,
      0,
      1,
    ),
    prot = 0;
  on('fulltech') && kn > 0.22 && ((kn = 0.15), (fp *= 0.8), (prot = 1));
  const rm0 = B.rpmMax,
    rm = rm0 + (on('comando') ? 700 : 0) + (on('fulltech') ? 200 : 0) + (on('remap') ? 200 : 0) + (di && on('bomba') ? 250 : 0) + (di && on('govern') ? 300 : 0),
    pk = B.torqueMax.rpm,
    tor = [];
  for (let r = 0; r <= rm + 1500; r += 250) {
    const x = r <= pk ? r : pk + ((r - pk) * (rm0 - pk)) / (rm - pk);
    let q = 1;
    const a = B.torque;
    for (let k = 1; k < a.length; k++)
      if (x <= a[k][0] || k == a.length - 1) {
        q = a[k - 1][1] + ((a[k][1] - a[k - 1][1]) * (x - a[k - 1][0])) / (a[k][0] - a[k - 1][0]);
        break;
      }
    const u = r / rm;
    let m = 1 + (on('escape') ? 0.05 : on('direto') ? 0.085 : 0) * sm(0.3, 0.8, u);
    (on('comando') && (m += 0.13 * sm(0.45, 0.85, u) - 0.07 * sm(0.45, 0.2, u) * sm(0.12, 0.2, u)),
      on('pente') && (tb || TURBO(c.t)) && (m -= 0.02 * sm(0.4, 0.8, u)),
      on('admissao') && (m += 0.1 * sm(0.3, 0.75, u)),
      on('bomba') && (m += 0.17 * sm(0.25, 0.55, u)),
      on('cabecote') && (m += 0.09 * sm(0.35, 0.85, u)),
      on('filtro') && (m += 0.03 * sm(0.25, 0.6, u)),
      on('bicos') && (m += 0.07 * sm(0.3, 0.6, u)),
      on('intercooler') && sopra && (m += 0.08 * sm(0.3, 0.6, u)),
      on('turbinao') && sopra && (m += 0.17 * sm(0.45, 0.78, u) - 0.05 * sm(0.5, 0.3, u) * sm(0.1, 0.2, u)),
      on('remap') && (m += 0.05 * sm(0.2, 0.5, u)),
      on('fulltech') && (m += 0.06 * sm(0.2, 0.5, u)),
      tor.push([r, q > 0 ? q * m : q]));
  }
  return {
    fum: on('bomba') ? 0.35 + 0.6 * Math.max(0, dm) : 0,
    torque: tor,
    rpmMax: rm,
    corte: B.corte ? B.corte + rm - rm0 : on('fulltech') ? rm + 150 : null,
    bar,
    ini: di ? rm0 * 0.4 : tb == 'turbo2' ? 2500 : 1500,
    cheio: di ? rm0 * 0.62 : tb == 'turbo2' ? 3900 : 2700,
    kn,
    fp,
    prot,
    brabo: on('comando') ? 1 : 0,
    furo: on('direto') ? 0.75 : on('escape') ? 0.3 : 0,
    flut: comFlut(c),
    pente: on('pente') ? 1 : 0,
    asp: on('admissao') ? 1 : on('filtro') ? 0.6 : on('comando') ? 0.4 : 0,
  };
}
function ganho(c) {
  const P = prepDe(c),
    B = DADOS[VARIANTE[c.mod]],
    pico = (a2, m, L) => {
      let t = 0,
        w = 0;
      for (let j = 1; j < a2.length; j++)
        for (let r = a2[j - 1][0]; r < Math.min(a2[j][0], L); r += 100) {
          const q = (a2[j - 1][1] + ((a2[j][1] - a2[j - 1][1]) * (r - a2[j - 1][0])) / (a2[j][0] - a2[j - 1][0])) * m(r);
          ((t = Math.max(t, q)), (w = Math.max(w, q * r)));
        }
      return [t, w];
    };
  if (!P) return { t: 1, p: 1 };
  const a = pico(B.torque, () => 1, B.rpmMax),
    b = pico(P.torque, r => 1 + 0.72 * P.bar * sm(P.ini, P.cheio, r), P.rpmMax);
  return { t: Math.max(1, b[0] / a[0]), p: Math.max(1, b[1] / a[1]) };
}
const REL = [['Autom\xE1tica'], ['Curta', 1.12], ['Original', 1], ['Longa', 0.86], ['Bem longa', 0.74], ['Personalizada', 1]];
const pers = (c, k) => c.tn.rel == 5 && Array.isArray(c.tn.mg) && c.tn.mg.length == k.g.length && c.tn.mg.every(g => g > 0) && c.tn.mf > 0;
const relacao = (c, g = ganho(c)) => REL[c.tn.rel || 0][1] || cl(Math.pow(g.p, DIESEL(c.t) ? -0.6 : -0.27), 0.7, 1);
const carga = c => {
  const T = c.tn,
    k = CAMBIO[c.mod];
  if (!T) return { k, grip: 1 };
  const i = T.i,
    G = ganho(c),
    rl = relacao(c, G);
  return {
    k: {
      ...k,
      tq: G.t,
      m: k.m * (i.alivio ? 0.92 : 1),
      f: k.f * rl * (i.cambio ? 1.13 : 1),
      cx: k.cx * (1 - 0.05 * T.baixo),
      ...(pers(c, k) ? { g: c.tn.mg, f: c.tn.mf } : {}),
    },
    grip: i.slick ? 1.4 : i.pneu ? 1.15 : 1,
  };
};
const extra = c =>
  c.tn
    ? Object.keys(c.tn.i)
        .filter(k => c.tn.i[k])
        .reduce((a, k) => a + PT[k].p, 0) *
        0.4 +
      (c.tn.roda ? 700 : 0) +
      (c.tn.acab ? 500 : 0)
    : 0;
const g2 = (p, s = 48) =>
  new THREE.LatheGeometry(
    p.map(a => new THREE.Vector2(a[0], a[1])),
    s,
  ).rotateX(PI / 2);
const Mt = (c, m, r, o) => new THREE.MeshStandardMaterial({ color: c, metalness: m, roughness: r, ...o });
function rodaGeo(tipo, rr, w) {
  const L = [],
    zf = w * 0.34,
    barra = (a, r0, r1, lg, gr, dz = 0, tor = 0) => {
      const b = new THREE.BoxGeometry(r1 - r0, lg, gr, 3, 1, 1),
        p = b.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const u = (p.getX(i) + (r1 - r0) / 2) / (r1 - r0);
        (p.setZ(i, p.getZ(i) - dz * u * u), p.setY(i, p.getY(i) * (tor >= 0 ? 1 + tor * u : 1)));
      }
      (b.translate((r0 + r1) / 2, 0, zf), b.rotateZ(a), L.push(b));
    },
    e = rr + 4e-3;
  if (tipo == 'cinco') for (let k = 0; k < 5; k++) barra(k * PI * 0.4, 0.03, e, 0.05, 0.026, -0.012, 0.25);
  else if (tipo == 'estrela')
    for (let k = 0; k < 5; k++) for (const s of [-1, 1]) barra(k * PI * 0.4 + s * 0.17, 0.03, e, 0.021, 0.024, -0.012);
  else if (tipo == 'palito') for (let k = 0; k < 12; k++) barra((k * PI) / 6, 0.03, e, 0.016, 0.022, -0.01);
  else if (tipo == 'raiada')
    for (let k = 0; k < 16; k++)
      for (const s of [-1, 1]) {
        const b = new THREE.BoxGeometry(e - 0.05, 85e-4, 0.012);
        (b.translate((e + 0.05) / 2, 0, 0), b.rotateZ(s * 0.3), b.translate(0, 0, zf - 4e-3 * (s + 1)), b.rotateZ((k * PI) / 8), L.push(b));
      }
  else if (tipo == 'turbina') {
    L.push(
      g2([
        [0, zf + 0.01],
        [e * 0.45, zf + 0.012],
        [e * 0.5, zf - 4e-3],
      ]),
    );
    for (let k = 0; k < 18; k++) barra((k * PI) / 9, e * 0.45, e, 0.024, 0.012, 0.01, 0.5);
  } else
    L.push(
      g2([
        [0, zf - 0.01],
        [e * 0.3, zf - 8e-3],
        [e * 0.42, zf + 0.014],
        [e * 0.62, zf - 0.012],
        [e, zf + 4e-3],
      ]),
    );
  if (
    (L.push(
      g2(
        [
          [0, zf + 0.03],
          [0.02, zf + 0.03],
          [0.032, zf + 0.022],
          [0.036, zf - 0.012],
        ],
        20,
      ),
    ),
    tipo != 'cromo')
  )
    for (let k = 0; k < 5; k++)
      (L.push(
        new THREE.CylinderGeometry(75e-4, 75e-4, 0.02, 6)
          .rotateX(PI / 2)
          .translate(Math.cos(k * PI * 0.4 + 0.6) * 0.05, Math.sin(k * PI * 0.4 + 0.6) * 0.05, zf + 8e-3),
      ),
        k == 0 &&
          L.push(
            g2(
              [
                [0, zf + 0.012],
                [0.062, zf + 0.012],
                [0.07, zf - 0.012],
              ],
              28,
            ),
          ));
  return (
    L.push(
      g2([
        [rr + 6e-3, w * 0.5],
        [rr + 0.012, w * 0.47],
        [rr - 4e-3, w * 0.44],
        [rr - 0.014, w * 0.3],
        [rr - 0.02, -w * 0.46],
      ]),
    ),
    mergeGeometries(
      L.map(g => {
        const q = g.index ? g.toNonIndexed() : g;
        return (q.deleteAttribute('uv'), q);
      }),
    )
  );
}
function macio(x, w, h, mx, my, b, cor) {
  const c = cor.split(',').map(Number),
    d = x.createImageData(w, h);
  for (let j = 0, o = 0; j < h; j++)
    for (let i = 0; i < w; i++, o += 4) {
      const dx = Math.max(mx - i, i - (w - mx), 0),
        dy = Math.max(my - j, j - (h - my), 0),
        a = 1 - sm(0, b, Math.hypot(dx, dy));
      ((d.data[o] = c[0]), (d.data[o + 1] = c[1]), (d.data[o + 2] = c[2]), (d.data[o + 3] = a * 255));
    }
  x.putImageData(d, 0, 0);
}
const ray = new THREE.Raycaster();
function veste(car, mat, c) {
  let U = car.userData,
    T = c.tn;
  if (U.tun)
    for (let o of U.tun)
      (o.parent && o.parent.remove(o),
        o.traverse(m => {
          m.isMesh && (m.geometry.dispose(), m.material.map && m.material.map.dispose(), m.material.dispose());
        }));
  ((U.tun = []), (U.neon = null));
  let u = mat.userData;
  u.fX.value.set(0, U.height, U.length, 0);
  for (let o of car.children) o.position.y = U.wheels.includes(o) ? o.userData.R || U.wheelR : (o.userData.yb ??= o.position.y);
  for (let w of U.wheels)
    w.children[0].children.forEach(m => {
      ((m.userData.oc = 0), (m.visible = !0));
    });
  let vd = car.children.find(m => m.name == 'glass');
  if ((vd && !vd.userData.pr && ((vd.material = vd.material.clone()), (vd.userData.pr = 1)), vd)) {
    let v = T ? T.vidro : 0;
    ((vd.material.opacity = [0.42, 0.62, 0.8, 0.94][v]), vd.material.color.set(v ? '#0b0e0f' : '#1b2624'));
  }
  if (!T) return;
  (u.fX.value.set(T.faixa, U.height, U.length, T.acab), u.cF.value.set(FC[T.fcor] || FC.preta), car.updateMatrixWorld(!0));
  let add = (o, p = car) => (
      o.traverse(m => {
        (m.isMesh && !m.userData.ns && (m.castShadow = !0), (m.raycast = () => {}));
      }),
      p.add(o),
      U.tun.push(o),
      o
    ),
    cai = (x, z) => {
      ray.set(new THREE.Vector3(x, 4, z).applyMatrix4(car.matrixWorld), new THREE.Vector3(0, -1, 0));
      let h = ray.intersectObject(U.body, !1)[0];
      return h ? h.point.y - car.position.y : null;
    };
  if (T.roda && !DIESEL(c.t)) {
    let w0 = U.wheels[0].children[0].children.find(m => /tire/.test(m.name));
    w0.geometry.computeBoundingBox();
    let bz = w0.geometry.boundingBox,
      cz = (bz.max.z + bz.min.z) / 2,
      w = (bz.max.z - bz.min.z) * 0.97,
      Rr = U.wheelR,
      rr = Rr * (T.roda == 'cromo' ? 0.68 : 0.77),
      k = RCOR[T.rcor] || RCOR.prata,
      gr = rodaGeo(T.roda, rr, w),
      gp = g2([
        [rr, w * 0.5],
        [Rr * 0.93, w * 0.5],
        [Rr * 0.985, w * 0.42],
        [Rr, w * 0.3],
        [Rr, -w * 0.3],
        [Rr * 0.985, -w * 0.42],
        [Rr * 0.93, -w * 0.5],
        [rr, -w * 0.5],
      ]),
      gd = g2(
        [
          [0.03, 0],
          [rr * 0.72, 0],
          [rr * 0.72, -0.012],
          [0.03, -0.012],
        ],
        32,
      ),
      gf = g2(
        [
          [0, -w * 0.2],
          [rr * 0.96, -w * 0.2],
        ],
        32,
      ),
      gb =
        T.roda == 'cromo'
          ? mergeGeometries(
              Array.from({ length: 10 }, (_, q) => {
                let a = (q * PI) / 5;
                return new THREE.CylinderGeometry(0.013, 0.013, 0.004, 14)
                  .rotateX(PI / 2)
                  .translate(Math.cos(a) * rr * 0.74, Math.sin(a) * rr * 0.74, w * 0.34 + 0.0015);
              }),
            )
          : null,
      mr = Mt(k[1], k[2], k[3], { side: 2 }),
      mp = Mt('#141415', 0, 0.88, { side: 2 }),
      md = Mt('#8f9396', 0.9, 0.35, { side: 2 }),
      mf = Mt('#0a0a0b', 0, 1, { side: 2 });
    for (let W of U.wheels) {
      let i = W.children[0];
      for (let m of i.children) ((m.userData.oc = 1), (m.visible = !1));
      let g = new THREE.Group();
      ((g.position.z = cz - 0.016),
        g.add(new THREE.Mesh(gr, mr), new THREE.Mesh(gp, mp), new THREE.Mesh(gd, md), new THREE.Mesh(gf, mf)),
        gb && g.add(new THREE.Mesh(gb, mf)),
        add(g, i));
    }
  }
  let L = U.length / 2,
    perua = /kombi|caravan|suprema|mareaw|belina/.test(c.mod);
  if (T.spoiler && !DIESEL(c.t)) {
    let x = -L + 0.05,
      y = null,
      alvo = perua ? U.height * 0.86 : c.mod == 'besouro' ? U.height * 0.62 : U.height * 0.5;
    for (; x < 0; x += 0.03) {
      let h = cai(x, 0);
      if (h != null && h > alvo) {
        y = h;
        break;
      }
    }
    if (y != null) {
      x += perua ? 0.03 : 0.06;
      let lg = U.width * (perua ? 0.62 : c.mod == 'besouro' ? 0.52 : 0.74),
        g = new THREE.Group(),
        alt = perua ? 0.035 : c.mod == 'besouro' ? 0.07 : 0.1,
        asa = new THREE.BoxGeometry(0.2, 0.022, lg, 4, 1, 1),
        p = asa.attributes.position;
      for (let i = 0; i < p.count; i++) p.getX(i) > 0.05 && p.setY(i, p.getY(i) * 0.4);
      asa.rotateZ(-0.16);
      let mb = new THREE.MeshPhysicalMaterial({
          color: c.corNova || c.cor,
          roughness: 0.35,
          clearcoat: T.acab == 2 ? 0 : 1,
          metalness: T.acab == 1 ? 0.5 : 0.05,
        }),
        A = new THREE.Mesh(asa, mb);
      (A.position.set(x - (perua ? 0.08 : 0.02), y + alt, 0), g.add(A));
      for (let s of [-1, 1]) {
        let h = cai(x + 0.02, s * lg * 0.36) ?? y,
          p2 = new THREE.Mesh(new THREE.BoxGeometry(0.09, Math.max(0.03, y + alt - h + 0.02), 0.02), mb);
        (p2.position.set(x + 0.02, (h + y + alt) / 2 - 0.005, s * lg * 0.36), g.add(p2));
      }
      add(g);
    }
  }
  if (T.milha)
    for (let s of [-1, 1]) {
      let y =
          {
            kombi: 0.62,
            omega: 0.36,
            suprema: 0.36,
            kadett: 0.36,
            f147: 0.52,
            corcel: 0.53,
            delrey: 0.53,
            belina: 0.53,
            palio: 0.34,
            marea: 0.35,
            mareaw: 0.35,
            jacare: 0.62,
            s113: 0.62,
            p93: 0.555,
            p93c: 0.555,
            p93t: 0.58,
            fnm: 0.7,
            fnm180: 0.7,
            fnm210: 0.7,
            m1113: 0.7,
            m1113b: 0.7,
            f4000: 0.62,
            valmet: 0.95,
          }[c.mod] || 0.5,
        z = s * U.width * 0.2;
      ray.set(
        new THREE.Vector3(L + 2, y, z).applyMatrix4(car.matrixWorld),
        new THREE.Vector3(-1, 0, 0).transformDirection(car.matrixWorld),
      );
      let h = ray.intersectObjects(
          car.children.filter(o => o.isMesh && !/gap|forro|placas/.test(o.name)),
          !1,
        )[0],
        x = h ? car.worldToLocal(h.point.clone()).x : L,
        g = new THREE.Group(),
        a = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.055, 0.06, 24).rotateZ(-PI / 2), Mt('#d9dcde', 1, 0.12)),
        b = new THREE.Mesh(
          new THREE.SphereGeometry(0.066, 20, 10, 0, PI * 2, 0, PI / 2).scale(1, 0.3, 1).rotateZ(-PI / 2),
          Mt('#ffe9a8', 0.1, 0.15, { emissive: '#ffcf5a', emissiveIntensity: 0.7 }),
        );
      ((b.position.x = 0.03), g.add(a, b), g.position.set(x + 0.035, y, z), add(g));
    }
  if ((T.i.escape || T.i.direto) && !DIESEL(c.t)) {
    let n = T.i.direto ? 1 : 2,
      t = U.tail;
    for (let i = 0; i < n; i++) {
      let m = new THREE.Mesh(
        g2(
          [
            [0.034, -0.09],
            [0.042, -0.09],
            [0.046, 0.09],
            [0.038, 0.09],
            [0.034, -0.09],
          ],
          20,
        ).rotateY(-PI / 2),
        Mt('#e9ecee', 1, 0.09, { side: 2 }),
      );
      (m.position.set(t.x + 0.02, t.y + 0.085, t.z + (i - (n - 1) / 2) * 0.1), add(m));
      const h = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 12).rotateZ(PI / 2), Mt('#6d6f70', 0.8, 0.45));
      (h.position.set(t.x + 0.52, t.y + 0.085, m.position.z), add(h));
    }
  }
  let d =
    (DIESEL(c.t) ? 0 : T.baixo) *
    ({
      besouro: 0.05,
      kombi: 0.08,
      opala: 0.072,
      caravan: 0.058,
      omega: 0.066,
      suprema: 0.056,
      kadett: 0.058,
      f147: 0.052,
      corcel: 0.056,
      delrey: 0.052,
      belina: 0.052,
      palio: 0.055,
      marea: 0.058,
      mareaw: 0.058,
    }[c.mod] || 0.06);
  for (let o of car.children) U.wheels.includes(o) || (o.position.y -= d);
  if (T.neon) {
    let q = document.createElement('canvas');
    ((q.width = 256), (q.height = 128));
    let x = q.getContext('2d');
    macio(x, 256, 128, 44, 32, 34, '255,255,255');
    let m = new THREE.Mesh(
      new THREE.PlaneGeometry(U.length * 1.35, U.width * 2.1).rotateX(-PI / 2),
      new THREE.MeshBasicMaterial({
        map: new THREE.CanvasTexture(q),
        color: NEON[T.neon],
        transparent: !0,
        blending: THREE.AdditiveBlending,
        depthWrite: !1,
        opacity: 0.7,
      }),
    );
    ((m.position.y = 0.012), (m.userData.ns = 1), add(m), (U.neon = m));
  }
  U.desce = d;
}
function caracol(c, mot) {
  const di = DIESEL(c.t),
    g = new THREE.Group(),
    b = c.t == 'boxer',
    s = c.tn.i.turbo2 || di ? 1.25 : 1,
    f = Mt('#7a5a46', 0.5, 0.6),
    a = Mt('#c9cdd0', 0.8, 0.3),
    esp = (r0, r1) => {
      const p = [];
      for (let i = 0; i <= 30; i++) {
        const t = (i / 30) * PI * 1.85;
        p.push(new THREE.Vector3(Math.cos(t) * r0, Math.sin(t) * r0, 0));
      }
      return (p.push(new THREE.Vector3(r0 * 1, -r0 * 1.6, 0)), new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 44, r1, 12));
    },
    q = new THREE.Mesh(esp(0.055, 0.03), f),
    fr = new THREE.Mesh(esp(0.058, 0.03), a),
    ei = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.1, 16).rotateX(PI / 2), Mt('#55595c', 0.8, 0.4)),
    bo = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.045, 0.05, 20, 1, !0).rotateX(PI / 2), a);
  ((q.position.z = -0.045), (fr.position.z = 0.045), (fr.rotation.z = PI), (bo.position.z = 0.09), g.add(q, fr, ei, bo));
  for (const z of [-0.045, 0.045]) {
    const d = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 24).rotateX(PI / 2), z < 0 ? f : a);
    ((d.position.z = z), g.add(d));
  }
  (g.scale.setScalar(s), b ? g.position.set(0.2, -0.12, 0.42) : g.position.set(0.34, 0.02, 0.12));
  const alvo =
    mot && (mot.userData.parts.get('corpo_borb') || mot.userData.parts.get('carburador') || (di && mot.userData.parts.get('coletor')));
  if (!alvo) return g;
  if (di) {
    const e = mot.userData.parts.get('escapamento').centro;
    g.position.set(e.x + Math.sign(e.x || 1) * 0.17, e.y + 0.02, e.z);
  }
  const B3 = new THREE.Box3(),
    ce = new THREE.Vector3(),
    tp = new THREE.Box3().setFromObject(mot);
  mot.updateMatrixWorld(!0);
  const inv = mot.matrixWorld.clone().invert();
  (B3.setFromObject(alvo.group).applyMatrix4(inv).getCenter(ce), tp.applyMatrix4(inv));
  const p0 = g.position.clone().add(new THREE.Vector3(0.03, 0.09, 0.05).multiplyScalar(s)),
    al = Math.min(tp.max.y, B3.max.y + 0.04),
    pts = [
      p0,
      p0.clone().add(new THREE.Vector3(0.02, 0.1, 0.02)),
      new THREE.Vector3(p0.x * 0.8, al, (p0.z * 2 + ce.z) / 3),
      new THREE.Vector3(p0.x * 0.35 + ce.x * 0.65, al + 0.02, (p0.z + ce.z * 2) / 3),
      ce.clone().setY(B3.max.y - 0.01),
    ],
    k = new THREE.Group();
  return (k.add(g, new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.021, 12), a)), k);
}
function pedidoPrep(c, fama, X) {
  const T = tn(c),
    t = c.t,
    op = [],
    di = DIESEL(t);
  (di ? op.push('bomba', 'visual', ...(TURBO(t) ? [] : ['turbo'])) : op.push('turbo', 'visual'),
    di || (INJ(t) ? op.push('remap', 'remap') : op.push('aspirado')),
    fama >= 8 && !di && op.push('fulltech', 'fulltech'));
  const k = X.k && (!di || op.includes(X.k)) ? X.k : pick(op),
    req = [];
  let bar = 0,
    fala,
    mao = 700;
  const P = a => a.forEach(x => req.push({ k: x }));
  k == 'bomba'
    ? (P(['bomba', 'escape']),
      (mao = 900),
      (fala = pick([
        'Abre a bomba dele. Quero subir a serra sem ningu\xE9m me passar.',
        'Quero mais for\xE7a e aquele ronco. Fuma\xE7a s\xF3 na arrancada.',
      ])))
    : k == 'turbo'
      ? ((bar = 0.5),
        P(['turbo1', ...(di ? ['bomba'] : [])]),
        INJ(t) && P(['remap']),
        (mao = 1300),
        (fala = pick(['Quero botar turbo nele. Bem acertado, sem quebrar.', 'Cansei de tomar pau na estrada. P\xF5e um turbo a\xED.'])))
      : k == 'remap'
        ? (P(['remap', 'escape']),
          (mao = 750),
          (fala = pick(['Faz um remap nele e troca o escape. Quero sentir no banco.', 'Ouvi falar que com remap esse motor acorda.'])))
        : k == 'aspirado'
          ? (P(['comando', 'admissao', 'escape']),
            (mao = 1e3),
            (fala = pick(['Quero ele bravo, mas aspirado. Nada de turbo.', 'Quero aquela lenta embaralhada de comando bravo.'])))
          : k == 'fulltech'
            ? ((bar = 0.6),
              P(['fulltech', 'turbo1', 'escape']),
              (mao = 2100),
              (fala = pick([
                'Monta uma FullTech com turbo e acerta no dinam\xF4metro.',
                'Quero inje\xE7\xE3o program\xE1vel e turbo. Capricha no mapa.',
              ])))
            : di
              ? (req.push({ v: 'faixa' }, { v: pick(['vidro', 'milha']) }, ...(R() < 0.4 ? [{ v: 'neon' }] : [])),
                (mao = 650),
                (fala = pick([
                  'Trabalho com ele, mas quero bonito. Capricha na faixa.',
                  'Vai para a festa do caminhoneiro. Deixa com presen\xE7a.',
                ])))
              : (req.push({ v: 'roda' }, { v: 'baixo' }, { v: pick(['vidro', 'faixa', 'neon', 'spoiler']) }),
                (mao = 650),
                (fala = pick([
                  'Quero roda nova e ele no ch\xE3o. Deixa com presen\xE7a.',
                  'Vou no encontro de domingo. D\xE1 um trato no visual.',
                ])));
  let custo = 0;
  for (const q of req) custo += q.k ? PT[q.k].p * X.fator : q.v == 'roda' ? 2950 : q.v == 'baixo' ? 600 : 480;
  let cv = 0;
  if (k != 'visual') {
    const s = JSON.stringify(T);
    for (const q of req) T.i[q.k] = 1;
    T.bar = bar || 0.5;
    const o = otimo(c);
    ((T.mist = o.mist), (T.pont = o.pont));
    const m = new Motor(VARIANTE[c.mod]);
    ((m.est = X.est(c)),
      (m.temp = 88),
      m.setPrep(prepDe(c)),
      (cv = Math.floor(m.dinamometro(200).pot.cv * 0.94)),
      (c.tn = JSON.parse(s)),
      req.push({ cv }));
  }
  const pay = Math.round((custo * 1.13 + mao) / 10) * 10;
  return { tipo: 'prep', sub: k, fala, req, pay, sinalP: Math.round((custo * 1.06) / 10) * 10, cli: pick(CLIENTES) };
}
const confere = c => {
  const T = tn(c);
  return c.ped.req.map(q =>
    q.k
      ? [nomeT(q.k, c.t), !!T.i[q.k]]
      : q.cv
        ? [`${q.cv} cv no dinam\xF4metro, sem bater ${DIESEL(c.t) ? 'duro' : 'pino'}`, Math.round(T.cv) >= q.cv && !T.kn]
        : [
            {
              roda: 'Roda nova',
              baixo: 'Suspens\xE3o rebaixada',
              vidro: 'Vidro fum\xEA',
              faixa: 'Faixa ou pintura especial',
              neon: 'Neon',
              spoiler: 'Aerof\xF3lio',
              milha: 'Far\xF3is de milha',
            }[q.v],
            q.v == 'baixo' ? T.baixo >= 0.4 : q.v == 'faixa' ? T.faixa > 0 || T.acab > 0 : !!T[q.v],
          ],
  );
};
const RIVB = [
  ['Tonho da feira', 'besouro', 23.2, 350],
  ['Dona C\xE9lia', 'kombi', 22.2, 550],
  ['Juninho do escape', 'besouro', 21.2, 900],
  ['Seu Matias', 'kombi', 20.3, 1300],
  ['Claudinho', 'besouro', 19.4, 1900],
  ['Padre Lino', 'kombi', 18.6, 2700],
  ['Neide', 'besouro', 17.9, 3300],
  ['Sandra da Corujinha', 'kombi', 17.2, 4e3],
  ['Z\xE9 do turbo', 'besouro', 16.6, 6e3],
  ['Vav\xE1 da Kombi braba', 'kombi', 16.1, 8500],
  ['Madrugada', 'besouro', 15.7, 14e3],
];
const RIVD = [
  ['Seu Agenor', 'valmet', 58, 350],
  ['Tonho da feira', 'fnm', 31.6, 600],
  ['Dona Lurdes', 'm1113', 30, 900],
  ['Juarez', 'fnm', 28.8, 1300],
  ['Marc\xE3o da boleia', 'm1113', 27.5, 1900],
  ['Neide', 'f4000', 26.6, 2700],
  ['Seu Osvaldo', 'jacare', 25.6, 3600],
  ['Beto carreteiro', 's113', 24.7, 5e3],
  ['Vav\xE1 do guincho', 'f4000', 23.9, 7500],
  ['Madrugada', 's113', 22.9, 12e3],
];
const RIV = [
  ['Tonho da feira', 'besouro', 23.2, 350],
  ['Dona C\xE9lia', 'kombi', 22, 550],
  ['Juninho do escape', 'f147', 20.5, 900],
  ['Marc\xE3o', 'caravan', 19, 1300],
  ['Doutor Renato', 'suprema', 17.8, 1900],
  ['Beto do t\xE1xi', 'marea', 16.8, 2700],
  ['Tiago do Kadet\xE3o', 'kadett', 16.4, 3300],
  ['Alem\xE3o da ret\xEDfica', 'opala', 15.9, 4e3],
  ['Z\xE9 do turbo', 'besouro', 15.2, 6e3],
  ['Vav\xE1 da Caravana', 'caravan', 14.5, 8500],
  ['Madrugada', 'opala', 13.7, 14e3],
];
function criaTuning(X) {
  const { $, folha, ev, topo, diz, ef, din, nb, guarda } = X;
  let pv = null,
    rolo = null,
    cat = 'motor',
    pc = null,
    px = null,
    D = null;
  const T = () => tn(X.C),
    fat = () => X.fator(X.C),
    preco = k => Math.round((PT[k].p * fat()) / 10) * 10,
    muda = vis => {
      const t = T();
      (vis || ((t.cv = 0), (t.kn = 0), (t.cur0 = t.cur || t.cur0), (t.cur = null)),
        X.eng.setPrep(prepDe(X.C)),
        veste(X.car, X.mat, X.C),
        X.sombra(),
        guarda());
    },
    lista = () =>
      X.C.ped && X.C.ped.req
        ? `<div style="background:#f0b42940;border-radius:8px;padding:8px 10px;margin-bottom:9px"><b>${X.C.ped.cli} pediu</b>${confere(X.C)
            .map(q => `<div class="ln"><span>${q[0]}</span><b class="${q[1] ? 'ok' : 'no'}">${q[1] ? 'Feito' : 'Falta'}</b></div>`)
            .join('')}</div>`
        : '',
    ABA = [
      ['motor', 'Motor'],
      ['cambio', 'C\xE2mbio'],
      ['susp', DIESEL_ => (DIESEL_ ? 'Chassi' : 'Pneus e altura')],
      ['vis', 'Visual'],
    ],
    relH = (c, t) => {
      const k = carga(c).k,
        P = prepDe(c),
        L = P ? P.rpmMax : DADOS[VARIANTE[c.mod]].rpmMax;
      return `<h3>Rela\xE7\xE3o de marchas</h3><div class="mg rl">${[0, 5, 1, 2, 3, 4].map(i => `<button id="rl${i}" class="${(t.rel || 0) == i ? 'on' : 'l'}">${REL[i][0]}</button>`).join('')}</div>${t.rel == 5 ? persH(c, k) : `<p>${t.rel ? '' : 'A autom\xE1tica alonga as marchas conforme a pot\xEAncia. '}At\xE9 onde vai cada marcha, em km/h: <b>${k.g.map((g, i) => `${i + 1}\xAA ${Math.round((((L / 60) * 2 * PI * k.r) / (g * k.f)) * 3.6)}`).join(' \xB7 ')}</b></p>`}`;
    },
    kmh = (L, k, g, f) => (((L / 60) * 2 * PI * k.r) / (g * f)) * 3.6,
    cai = (L, g, i) => Math.round((L * g[i]) / g[i - 1] / 50) * 50,
    txG = (L, k, g, f, i) => `${nb(g[i], 2)} : 1 \xB7 at\xE9 ${Math.round(kmh(L, k, g[i], f))} km/h`,
    linha = (id, n, v) =>
      `<div class="ln" style="margin-top:8px"><span id="n_${id}">${n}</span><b id="t_${id}"></b></div><input type="range" id="${id}" min="-60" max="60" step="1" value="${v}" aria-label="${n}">`,
    pos = (b, x) => Math.round(cl((Math.log(b / x) / Math.log(2)) * 60, -60, 60)),
    persH = (c, k) => {
      const b = CAMBIO[c.mod];
      return `<p>Para a direita a marcha fica mais longa: anda mais e puxa menos. Para a esquerda, mais curta: puxa mais e acaba antes.</p>${linha('gf', 'Diferencial', pos(b.f, k.f))}${k.g.map((g, i) => linha('gm' + i, i + 1 + '\xAA', pos(b.g[i], g))).join('')}<p id="gq" style="margin-top:8px"></p><div class="g2" style="margin-bottom:10px"><button id="gz" class="l">Copiar a autom\xE1tica</button><button id="go" class="l">Copiar a original</button></div>`;
    };
  function persL(c) {
    const t = c.tn,
      b = CAMBIO[c.mod],
      P = prepDe(c),
      L = P ? P.rpmMax : DADOS[VARIANTE[c.mod]].rpmMax,
      G = () => t.mg,
      pinta = q => {
        (($('t_gf').textContent = nb(t.mf, 2) + ' : 1'),
          G().forEach((g, i) => {
            (($('t_gm' + i).textContent = txG(L, b, G(), t.mf, i)), q != i && ($('gm' + i).value = pos(b.g[i], g)));
          }));
        let p = 1;
        for (let i = 1; i < G().length; i++) G()[i] / G()[i - 1] < G()[p] / G()[p - 1] && (p = i);
        $('gq').innerHTML =
          `Maior queda de giro: da ${p}\xAA para a ${p + 1}\xAA, de ${Math.round(L / 50) * 50} para <b>${cai(L, G(), p)} rpm</b>.${cai(L, G(), p) < L * 0.45 ? ' Est\xE1 grande: aproxime as duas.' : ''}`;
      };
    (($('gf').oninput = () => {
      ((t.mf = b.f * Math.pow(2, -$('gf').value / 60)), pinta());
    }),
      ($('gf').onchange = () => muda(1)),
      G().forEach((_, i) => {
        const e = $('gm' + i);
        ((e.oninput = () => {
          t.mg = t.mg.slice();
          const g = t.mg;
          ((g[i] = Math.min(
            i ? g[i - 1] * 0.95 : 99,
            Math.max(i < g.length - 1 ? g[i + 1] / 0.95 : 0, b.g[i] * Math.pow(2, -e.value / 60)),
          )),
            pinta(i));
        }),
          (e.onchange = () => {
            (muda(1), pinta());
          }));
      }),
      pinta());
  }
  const copiaG = (c, a) => {
    const t = c.tn,
      b = CAMBIO[c.mod];
    ((t.mg = b.g.slice()), (t.mf = b.f * (a ? relacao({ ...c, tn: { ...t, rel: 0 } }) * (t.i.cambio ? 1.13 : 1) : 1)));
  };
  function limpa() {
    pv && ((pv = null), veste(X.car, X.mat, X.C), X.sombra());
  }
  function tela(man) {
    (man !== 1 && limpa(), X.modo('tuning'), X.vista(0.72));
    const c = X.C,
      t = T();
    topo('Tuning', c.nome, () => {
      (limpa(), X.casa());
    });
    const nv = {},
      nav = `<div class="g4" style="margin-bottom:12px">${ABA.map(([k, n]) => `<button id="tu_${k}" class="${cat == k ? 'on' : ''}">${typeof n == 'string' ? n : n(DIESEL(c.t))}</button>`).join('')}</div>`;
    for (const [k] of ABA)
      nv['tu_' + k] = () => {
        ((cat = k), tela());
      };
    const it = k => {
      const inst = t.i[k],
        own = t.o[k];
      return (
        (nv['p_' + k] = () => peca(k)),
        `<button class="it" id="p_${k}"><div><b>${nomeT(k, c.t)}</b></div><span class="${inst ? 'ok' : ''}">${inst ? 'Instalado' : own ? 'Guardado' : din(preco(k))}</span></button>`
      );
    };
    if (cat == 'motor')
      folha(
        nav +
          lista() +
          Object.keys(PT)
            .filter(k => !['pneu', 'slick', 'cambio'].includes(k) && !PT[k].cat && (k != 'alivio' || !DIESEL(c.t)) && (!/^(pente|intercooler|turbinao)$/.test(k) || TURBO(c.t) || t.i.turbo1) && cabe(k, c.t))
            .map(it)
            .join('') +
          (t.i.turbo1 || t.i.turbo2
            ? `<h3>Turbo ao tirar o p\xE9</h3><div class="g2" style="margin-bottom:10px"><button id="w1" class="${comFlut(c) ? 'on' : 'l'}">Flutter (tu-tu-tu)</button><button id="w0" class="${comFlut(c) ? 'l' : 'on'}">${semFlut(c)}</button></div>`
            : '') +
          '<button id="din" class="p big" style="width:100%">Ir para o dinam\xF4metro</button>',
      );
    else if (cat == 'susp' && DIESEL(c.t)) (folha(nav + lista() + Object.keys(PT).filter(k => PT[k].cat == 1).map(it).join('')), X.vista(1.5));
    else if (cat == 'susp') {
      (folha(
        nav +
          lista() +
          ['pneu', 'slick'].map(it).join('') +
          (t.o.mola
            ? `<h3>Altura da suspens\xE3o</h3><input type="range" id="bx" min="0" max="100" value="${t.baixo * 100}" aria-label="Altura da suspens\xE3o"><div class="ln"><span>Original</span><b>Rebaixado</b></div>`
            : `<button class="it" id="mola"><div><b>Suspens\xE3o rebaixada</b><small>Molas e amortecedores com altura ajust\xE1vel.</small></div><span>${din(600)}</span></button>`),
      ),
        X.vista(1.5));
    } else if (cat == 'cambio') {
      (folha(nav + lista() + relH(c, t) + '<h3 style="margin-top:18px">Diferencial</h3>' + it('cambio') + (DIESEL(c.t) ? it('bloqueio') : '')),
        X.vista(1.5),
        REL.forEach(
          (_, i) =>
            (nv['rl' + i] = () => {
              if (i == 5 && !pers({ ...c, tn: { ...t, rel: 5 } }, CAMBIO[c.mod])) {
                const k = carga(c).k;
                ((t.mg = k.g.slice()), (t.mf = k.f));
              }
              ((t.rel = i), muda(1));
              const s = $('sh').scrollTop,
                q = $('sh').querySelector('.rl'),
                m = q ? q.scrollLeft : 0;
              (tela(), ($('sh').scrollTop = s));
              const z = $('sh').querySelector('.rl');
              (z && (z.scrollLeft = m), ef('encaixa'));
            }),
        ));
      for (const [id, a] of [
        ['gz', 1],
        ['go', 0],
      ])
        nv[id] = () => {
          (copiaG(c, a), muda(1));
          const s = $('sh').scrollTop;
          (tela(), ($('sh').scrollTop = s), ef('encaixa'));
        };
    } else visual(nav, nv);
    for (const n of [0, 1])
      nv['w' + n] = () => {
        ((t.flut = n), X.eng.setPrep(prepDe(c)), guarda());
        const s = $('sh').scrollTop;
        (tela(), ($('sh').scrollTop = s), ef(somT(c, n), { g: 0.8 }));
      };
    ((nv.din = dino),
      (nv.mola = () => {
        paga(600) && ((t.o.mola = 1), (t.baixo = 0.6), muda(1), tela());
      }),
      ev(nv),
      $('gf') && persL(c));
    const b = $('bx');
    b &&
      ((b.oninput = () => {
        ((t.baixo = b.value / 100), veste(X.car, X.mat, c));
      }),
      (b.onchange = () => {
        muda(1);
        const s = $('sh').scrollTop;
        (tela(), ($('sh').scrollTop = s));
      }));
  }
  const paga = v =>
    v
      ? X.S.m < v
        ? (diz(`Faltam ${din(v - X.S.m)}.`), !1)
        : ((X.S.m -= Math.round(v)), (X.C.gasto = (X.C.gasto || 0) + Math.round(v)), ef('moeda'), !0)
      : !0;
  function peca(k) {
    const c = X.C,
      t = T(),
      o = PT[k],
      inst = t.i[k],
      riv = o.g && Object.keys(PT).find(q => q != k && PT[q].g == o.g && t.i[q]);
    topo(nomeT(k, c.t), 'Tuning', tela);
    const av =
      /^turbo/.test(k) && INJ(c.t) && !t.i.remap && !t.i.fulltech
        ? 'Neste motor o turbo s\xF3 fica seguro com Remap ou FullTech.'
        : k == 'turbo2' && !t.i.forjado
          ? 'Acima de 0,65 bar use pist\xF5es e bielas forjados.'
          : '';
    folha(
      `<h2>${nomeT(k, c.t)}</h2><p>${o.d}</p>${av ? `<p class="no"><b>${av}</b></p>` : ''}${/^turbo/.test(k) && inst ? `<h3>Quando tira o p\xE9</h3><div class="g2" style="margin-bottom:8px"><button id="v0" class="${comFlut(c) ? 'l' : 'on'}">${semFlut(c)}</button><button id="v1" class="${comFlut(c) ? 'on' : 'l'}">Flutter (tu-tu-tu)</button></div>` : ''}${riv ? `<p>Entra no lugar de: ${nomeT(riv, c.t).toLowerCase()}.</p>` : ''}<button id="${inst ? 'tir' : 'ins'}" class="${inst ? 'l' : 'p'} big" style="width:100%">${inst ? 'Tirar e guardar' : t.o[k] ? 'Instalar' : `Comprar e instalar, ${din(preco(k))}`}</button>`,
    );
    const vv = n => () => {
      ((t.flut = n), X.eng.setPrep(prepDe(c)), guarda(), peca(k), ef(somT(c, n), { g: 0.8 }));
    };
    ev({
      v0: vv(0),
      v1: vv(1),
      tir() {
        ((t.i[k] = 0), ef('solta'), muda(), tela());
      },
      ins() {
        if (!t.o[k]) {
          if (!paga(preco(k))) return;
          t.o[k] = 1;
        }
        const pos2 = () => {
          if (o.g) for (const q in PT) PT[q].g == o.g && (t.i[q] = 0);
          ((t.i[k] = 1),
            /^turbo/.test(k) && (t.bar = Math.min(t.bar || 0.5, 0.5)),
            ef('encaixa'),
            muda(),
            diz(/turbo|remap|fulltech|comando|admissao/.test(k) ? 'Instalado. Agora acerte no dinam\xF4metro.' : 'Instalado.'),
            tela());
        };
        if (['remap', 'alivio'].includes(k)) return pos2();
        X.aperta(nomeT(k, c.t), /^(cabecote|forjado|reforco|turbinao)$/.test(k) ? 2 : 1, pos2, () => peca(k));
      },
    });
  }
  function visual(nav, nv) {
    const c = X.C,
      t = T(),
      sw = (id, cs, s) =>
        `<div class="mg">${Object.entries(cs)
          .map(
            ([k, v]) =>
              `<button class="sw ${s == k ? 'on' : ''}" id="${id}${k}" aria-label="${k}" style="background:${Array.isArray(v) ? v[1] : v}!important"></button>`,
          )
          .join('')}</div>`,
      bt = (id, ns, s) =>
        `<div class="mg">${ns.map((n, i) => `<button id="${id}${i}" class="${s == i ? 'on' : 'l'}">${n}</button>`).join('')}</div>`,
      compra = (ch, v, f) => e => {
        if (!t.o[ch] && !(pv && pv.ok)) {
          const bk = JSON.parse(JSON.stringify(c.tn)),
            s2 = $('sh').scrollTop,
            m2 = [...$('sh').querySelectorAll('.mg')].map(e2 => e2.scrollLeft);
          (f(),
            veste(X.car, X.mat, c),
            X.sombra(),
            (c.tn = bk),
            (pv = { id: e.id, v, n: e.textContent.replace(/, R\$.*/, '') || 'esta cor' }),
            tela(1),
            ($('sh').scrollTop = s2),
            $('sh')
              .querySelectorAll('.mg')
              .forEach((e2, i) => (e2.scrollLeft = m2[i] || 0)));
          return;
        }
        if (((pv = null), !t.o[ch])) {
          if (!paga(v)) return;
          ((t.o[ch] = 1), diz('Instalado.'));
        }
        (f(), muda(1));
        const s = $('sh').scrollTop,
          m = [...$('sh').querySelectorAll('.mg')].map(e2 => e2.scrollLeft);
        (tela(),
          ($('sh').scrollTop = s),
          $('sh')
            .querySelectorAll('.mg')
            .forEach((e2, i) => (e2.scrollLeft = m[i] || 0)));
      },
      di = DIESEL(c.t);
    (folha(
      nav +
        lista() +
        (di
          ? ''
          : `<h3>Rodas</h3><div class="mg"><button id="ro_" class="${t.roda ? 'l' : 'on'}">Original</button>${Object.entries(RODAS)
              .map(
                ([k, r]) =>
                  `<button id="ro_${k}" class="${t.roda == k ? 'on' : 'l'}">${r[0]}${t.o['r_' + k] ? '' : ', ' + din(r[1])}</button>`,
              )
              .join('')}</div>${t.roda ? sw('rc_', RCOR, t.rcor) : ''}`) +
        `<h3>Faixas${t.o.faixa ? '' : ', ' + din(350)}</h3>${bt('fa_', FAIXA, t.faixa)}${t.faixa ? sw('fc_', FC, t.fcor) : ''}<h3>Pintura${t.o.acab ? '' : ', ' + din(1800)}</h3>${bt('ac_', ACAB, t.acab)}<h3>Vidros${t.o.vidro ? '' : ', ' + din(250)}</h3>${bt('vi_', VIDRO, t.vidro)}<h3>Acess\xF3rios</h3><div class="g2">${di ? '' : `<button id="sp" class="${t.spoiler ? 'on' : 'l'}">Aerof\xF3lio${t.o.sp ? '' : ', ' + din(450)}</button>`}<button id="mi" class="${t.milha ? 'on' : 'l'}">Milha${t.o.mi ? '' : ', ' + din(220)}</button></div><h3>Neon${t.o.neon ? '' : ', ' + din(480)}</h3><div class="mg"><button id="ne_" class="${t.neon ? 'l' : 'on'}">Sem</button>${Object.entries(
          NEON,
        )
          .map(
            ([k, v]) =>
              `<button class="sw ${t.neon == k ? 'on' : ''}" id="ne_${k}" aria-label="${k}" style="background:${v}!important"></button>`,
          )
          .join('')}</div>${pv ? `<button id="cpv" class="p big">Comprar ${pv.n.toLowerCase()}, ${din(pv.v)}</button>` : ''}`,
    ),
      (t.o._ = 1),
      (nv.cpv = () => {
        const e = $(pv.id);
        ((pv.ok = 1), nv[pv.id](e));
      }),
      (nv.ro_ = compra('_', 0, () => (t.roda = ''))));
    for (const k in RODAS) nv['ro_' + k] = compra('r_' + k, RODAS[k][1], () => (t.roda = k));
    for (const k in RCOR) nv['rc_' + k] = compra('_', 0, () => (t.rcor = k));
    FAIXA.forEach((_, i) => (nv['fa_' + i] = compra(i ? 'faixa' : '_', i ? 350 : 0, () => (t.faixa = i))));
    for (const k in FC) nv['fc_' + k] = compra('_', 0, () => (t.fcor = k));
    (ACAB.forEach((_, i) => (nv['ac_' + i] = compra(i ? 'acab' : '_', i ? 1800 : 0, () => (t.acab = i)))),
      VIDRO.forEach((_, i) => (nv['vi_' + i] = compra(i ? 'vidro' : '_', i ? 250 : 0, () => (t.vidro = i)))),
      (nv.sp = compra('sp', 450, () => (t.spoiler = t.spoiler ? 0 : 1))),
      (nv.mi = compra('mi', 220, () => (t.milha = t.milha ? 0 : 1))),
      (nv.ne_ = compra('_', 0, () => (t.neon = ''))));
    for (const k in NEON) nv['ne_' + k] = compra('neon', 480, () => (t.neon = k));
  }
  function dino() {
    if (X.falta(X.C).length) {
      diz('O motor est\xE1 desmontado. Monte antes.');
      return;
    }
    if (X.seco(X.C)) {
      diz(X.seco(X.C), 5);
      return;
    }
    if ((X.modo('dino'), !rolo)) {
      rolo = new THREE.Group();
      const xs = X.car.userData.wheels.map(w2 => w2.position.x),
        xe = DIANT(X.C.t) ? Math.max(...xs) : Math.min(...xs),
        ba = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.03, 2.3), Mt('#2b3032', 0.6, 0.55));
      (ba.position.set(xe, 0.016, 0), rolo.add(ba));
      const fx = new THREE.Mesh(new THREE.BoxGeometry(1.19, 0.012, 2.34), Mt('#e2b21d', 0.1, 0.6));
      (fx.position.set(xe, 7e-3, 0), rolo.add(fx));
      for (const s2 of [-1, 1]) {
        const r = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 2, 24, 1).rotateX(PI / 2), Mt('#8b9194', 0.85, 0.38));
        (r.position.set(xe + s2 * 0.24, -0.055, 0), rolo.add(r), (rolo['r' + s2] = r));
      }
      X.cena.add(rolo);
    }
    X.vista(1.25, innerHeight < 480 ? 0 : 0.75);
    const c = X.C,
      t = T(),
      i = t.i,
      tb = i.turbo1 ? 'turbo1' : i.turbo2 ? 'turbo2' : '',
      di = DIESEL(c.t),
      lib = di ? i.bomba : !INJ(c.t) || i.remap || i.fulltech,
      fino = i.fulltech || i.remap;
    ((D = null),
      topo('Dinam\xF4metro', c.nome, () => {
        (para(), tela());
      }));
    const s = (id, n, mn, mx, st, v) =>
      `<div class="ln" style="margin-top:6px"><span>${n}</span><b id="v_${id}"></b></div><input type="range" id="${id}" min="${mn}" max="${mx}" step="${st}" value="${v}" aria-label="${n}">`;
    folha(
      lista() +
        `${tb ? s('bar', 'Press\xE3o do turbo', 0.2, PT[tb].bar, 0.05, Math.min(t.bar, PT[tb].bar)) : ''}${lib ? s('mist', di ? 'D\xE9bito da bomba' : INJ(c.t) || i.fulltech ? 'Combust\xEDvel em carga' : 'Gicl\xEA de alta', -0.3, 0.9, fino ? 0.02 : 0.05, t.mist) + s('pont', di ? 'Ponto da bomba em carga' : 'Ponto em carga', -16, 8, fino ? 0.5 : 1, t.pont) : `<p style="margin-top:8px">${di ? 'A bomba est\xE1 lacrada na regulagem de f\xE1brica. Instale a bomba aberta para mexer no d\xE9bito.' : 'A central original n\xE3o deixa mexer em combust\xEDvel e ponto. Instale Remap ou FullTech.'}</p>`}<p id="dl" style="margin-top:8px">${t.cur || Math.min(...X.est(c).cil.map(q => q.comp)) < 0.8 ? laudo() : dica0()}</p><button id="pux" class="p big">Puxar no rolo</button>`,
    );
    const cv = document.createElement('canvas'),
      w = Math.min(innerWidth - 20, innerHeight < 480 ? innerWidth - 380 : 420),
      h = innerHeight < 480 ? 170 : 200;
    ((cv.width = w * 2),
      (cv.height = h * 2),
      (cv.style.cssText = `width:${w}px;height:${h}px`),
      $('pn').append(cv),
      (pc = cv),
      (px = cv.getContext('2d')),
      px.scale(2, 2),
      (pc._w = w),
      (pc._h = h));
    const val = () => {
      ($('v_bar') && ($('v_bar').textContent = nb(t.bar, 2) + ' bar'),
        $('v_mist') &&
          (($('v_mist').textContent = (Math.round(t.mist * 40) > 0 ? '+' : '') + Math.round(t.mist * 40) + '%'),
          ($('v_pont').textContent = (t.pont > 0 ? '+' : '') + nb(t.pont, fino ? 1 : 0) + '\xB0')));
    };
    val();
    for (const k of ['bar', 'mist', 'pont'])
      $(k) &&
        (($(k).oninput = () => {
          ((t[k] = +$(k).value), t.vb || (t.vb = 1), val());
        }),
        ($(k).onchange = () => {
          const cu = t.cur || t.cur0;
          ((t.cv = 0), (t.kn = 0), (t.cur0 = cu), (t.cur = null), X.eng.setPrep(prepDe(c)), guarda());
        }));
    ev({
      pux() {
        if (D) {
          para();
          return;
        }
        ((D = { r: 0, t: 0, c: [], kn: 0, f: 0 }),
          ($('pux').textContent = 'Parar'),
          X.eng.setPrep(prepDe(c)),
          (X.eng.est = X.est(c)),
          (X.eng.temp = Math.max(X.eng.temp, X.eng.D.temp.ideal)),
          X.eng.ligado || X.eng.partida(!0));
        for (const k of ['bar', 'mist', 'pont']) $(k) && ($(k).disabled = !0);
      },
    });
  }
  const dica0 = () =>
    DIESEL(X.C.t)
      ? 'Puxe uma vez para ver a curva. Diesel tem o torque l\xE1 embaixo e corta cedo.'
      : T().i.turbo1 || T().i.turbo2
        ? 'Com turbo, o motor pede mais combust\xEDvel e menos ponto. Comece rico e atrasado, e v\xE1 buscando a pot\xEAncia aos poucos.'
        : 'Puxe uma vez para ver a curva. Depois mexa um ajuste de cada vez.';
  function laudo() {
    const c = X.C,
      t = T(),
      P = prepDe(c),
      o = otimo(c);
    return Math.min(...X.est(c).cil.map(q => q.comp)) < 0.8
      ? t.dano == 0 && t.queb
        ? 'A junta do cabe\xE7ote queimou por excesso de press\xE3o. Conserte o cabe\xE7ote em Motor. Depois volte com menos press\xE3o' +
          (DIESEL(X.C.t) ? '' : ', mais combust\xEDvel') +
          ' ou ponto mais atrasado.'
        : 'Falta compress\xE3o. Olhe o cabe\xE7ote em Motor antes de acertar.'
      : t.dano > 0.3
        ? `Desgaste por exagero: ${Math.round(t.dano * 100)}%. Troque ou retifique o cabe\xE7ote. ` + laudo2(P, o, c, t)
        : laudo2(P, o, c, t);
  }
  function laudo2(P, o, c, t) {
    if (!P) return `Motor original: ${Math.round(t.cv)} cv.`;
    const dm = t.mist - o.mist,
      dp = t.pont - o.pont,
      di = DIESEL(c.t),
      lib = di ? t.i.bomba : !INJ(c.t) || t.i.remap || t.i.fulltech;
    if (di)
      return P.kn > 0.12
        ? dp > 4
          ? 'Batendo duro: inje\xE7\xE3o adiantada demais. Atrase o ponto.'
          : 'Press\xE3o demais para as pe\xE7as originais. Baixe o turbo.'
        : lib
          ? Math.abs(dm) < 0.09 && Math.abs(dp) < 1.6
            ? 'Acerto redondo: for\xE7a cheia e fuma\xE7a s\xF3 na arrancada.'
            : Math.abs(dm) * 3 > Math.abs(dp) * 0.24
              ? dm > 0
                ? 'D\xE9bito demais: s\xF3 vira fuma\xE7a preta.'
                : 'Falta d\xE9bito: tem for\xE7a sobrando na bomba.'
              : dp > 0
                ? 'Ponto um pouco adiantado.'
                : 'Ponto atrasado: d\xE1 para adiantar com cuidado.'
          : 'Sem batida. Com a bomba aberta d\xE1 para tirar mais.';
    if (P.prot) return 'A FullTech cortou pot\xEAncia para proteger o motor. Atrase o ponto ou ponha mais combust\xEDvel.';
    if (P.kn > 0.12)
      return P.bar > 0.65 && !t.i.forjado
        ? 'Bateu pino: press\xE3o demais para as pe\xE7as originais. Baixe o turbo ou instale forjados.'
        : dp > 2.5
          ? 'Bateu pino. Atrase o ponto.'
          : 'Bateu pino e est\xE1 pobre. Ponha mais combust\xEDvel.';
    if (!lib) return 'Sem detona\xE7\xE3o.';
    if (Math.abs(dm) < 0.09 && Math.abs(dp) < 1.6) {
      const tb = t.i.turbo1 ? 0.8 : t.i.turbo2 ? 1.4 : 0,
        lm = Math.min(tb, t.i.forjado ? 1.4 : 0.65);
      return tb && t.bar < lm - 0.04
        ? `Redondo para ${nb(t.bar, 2)} bar. D\xE1 para subir a press\xE3o at\xE9 ${nb(lm, 2)}${t.i.forjado ? '' : ' com as pe\xE7as originais'}, e a\xED acertar de novo.`
        : 'Acerto redondo. N\xE3o tem mais pot\xEAncia escondida aqui.';
    }
    return Math.abs(dm) * 3 > Math.abs(dp) * 0.24
      ? dm > 0
        ? 'Est\xE1 rico: a mistura est\xE1 sobrando.'
        : 'Est\xE1 pobre: falta combust\xEDvel.'
      : dp > 0
        ? 'Ponto um pouco adiantado.'
        : 'Ponto atrasado: d\xE1 para adiantar com cuidado.';
  }
  function para() {
    const e = X.eng;
    if ((e && ((e.rpmImposta = null), (e.acel = 0), e.partida(!1), e.desliga()), (D = null), $('pux'))) {
      $('pux').textContent = 'Puxar no rolo';
      for (const k of ['bar', 'mist', 'pont']) $(k) && ($(k).disabled = !1);
    }
  }
  function dano(q, dt) {
    const c = X.C,
      t = c.tn;
    if (!t || q < 0.2) return 0;
    if (((t.dano += (q - 0.12) * dt * (t.i.forjado ? 0.05 : 0.12)), t.dano >= 1)) {
      ((t.dano = 0), (t.cv = 0), (t.cur = null));
      const id = c.t == 'boxer' ? pick(['cabecote_d', 'cabecote_e']) : 'cabecote';
      return ((c.p[id] = 0.24), (c.vi[id] = 1), (c.orig[id] = 0), (X.eng.est = X.est(c)), guarda(), 2);
    }
    return t.dano > 0.5 && !t.av ? ((t.av = 1), 1) : (t.dano < 0.4 && (t.av = 0), 0);
  }
  const r0 = () => (DIESEL(X.C.t) ? 700 : 1300);
  function quadro(dt) {
    if (!px) return;
    const e = X.eng,
      c = X.C,
      t = T();
    if (D) {
      if (((D.t += dt), D.f == 0))
        e.ligado && e.rpm > 450
          ? (e.partida(!1), (D.f = 1), (D.t = 0))
          : D.t > 3 && (para(), diz('O motor n\xE3o pegou. Veja o Diagn\xF3stico.'));
      else if (D.f == 1) D.t > 0.7 && ((D.f = 2), (D.r = r0()));
      else if (D.f == 2) {
        const L = e.D.rpmMax;
        ((D.r += (dt * (L - r0())) / 6), (e.acel = 1), (e.rpmImposta = D.r));
        const q = e.torqueEm(D.r, 1),
          l = e.leitura();
        (D.r > r0() * 1.15 && D.c.push([D.r, Math.max(0, q), Math.max(0, (q * D.r) / 7023.5), e.bo || 0]), (D.kn = Math.max(D.kn, l.pino)));
        const a = dano(l.pino, dt);
        if ((a == 1 && diz(`Est\xE1 batendo ${DIESEL(X.C.t) ? 'duro' : 'pino'} forte. Assim vai quebrar.`), a == 2)) {
          (ef('espana'), para(), (t.queb = 1), diz('Queimou a junta do cabe\xE7ote! V\xE1 em Motor e conserte.', 6), dino());
          return;
        }
        if (D.r >= L) {
          ((t.cur = D.c.filter((_, i) => i % Math.ceil(D.c.length / 45) == 0).map(p => p.map(v => Math.round(v * 100) / 100))),
            (t.cv = Math.max(...D.c.map(p => p[2]))),
            (t.kn = D.kn > 0.12 || (prepDe(c) || {}).prot ? 1 : 0),
            !t.cv0 && !prepDe(c) && (t.cv0 = t.cv),
            para(),
            guarda(),
            ef(t.kn ? 'erro' : 'torque'));
          const s = $('sh').scrollTop;
          (dino(), ($('sh').scrollTop = s));
          return;
        }
      }
      if (D && D.f == 2) for (const w2 of X.car.userData.wheels) w2.rotation.z -= Math.min(40, D.r / 60) * dt;
    }
    const w = pc._w,
      h = pc._h,
      x = px;
    (x.clearRect(0, 0, w, h), (x.fillStyle = '#0f1b1ef2'), x.beginPath(), x.roundRect(0, 0, w, h, 12), x.fill());
    const cu = D && D.c.length ? D.c : t.cur,
      ve = t.cur0,
      rm = e.D.rpmMax,
      mx = Math.max(60, ...(cu || []).map(p => p[2]), ...(ve || []).map(p => p[2])) * 1.12,
      mt = Math.max(12, ...(cu || []).map(p => p[1] / 9.807)) * 1.25,
      X0 = 34,
      W = w - 68,
      H = h - 58,
      Y0 = 34,
      b0 = DIESEL(c.t) ? 600 : 1e3,
      xx = r => X0 + ((r - b0) / (rm - b0)) * W;
    ((x.font = '600 11px "Barlow Condensed","Avenir Next",sans-serif'),
      (x.fillStyle = '#9fb0ab'),
      (x.strokeStyle = '#ffffff1c'),
      (x.textAlign = 'right'),
      (x.lineWidth = 1));
    const st = mx > 260 ? 100 : mx > 120 ? 50 : 20;
    for (let v = 0; v < mx; v += st) {
      const y = Y0 + H - (v / mx) * H;
      (x.beginPath(), x.moveTo(X0, y), x.lineTo(X0 + W, y), x.stroke(), x.fillText(v, X0 - 5, y + 4));
    }
    ((x.textAlign = 'left'), (x.fillStyle = '#7fcadb'));
    const s2 = mt > 70 ? 20 : mt > 30 ? 10 : 5;
    for (let v = 0; v < mt; v += s2) x.fillText(v, X0 + W + 6, Y0 + H - (v / mt) * H + 4);
    ((x.fillStyle = '#9fb0ab'), (x.textAlign = 'center'));
    for (let r = b0 > 600 ? 2e3 : 1e3; r < rm - (b0 > 600 ? 0 : 120); r += b0 > 600 ? 1e3 : 500) x.fillText(r, xx(r), h - 9);
    const lin = (a, k, q, cor, lw) => {
      !a ||
        a.length < 2 ||
        ((x.strokeStyle = cor),
        (x.lineWidth = lw),
        (x.lineJoin = 'round'),
        x.beginPath(),
        a.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](xx(p[0]), Y0 + H - (p[k] / q / mx) * H)),
        x.stroke());
    };
    (lin(ve, 2, 1, '#ffffff90', 2), lin(cu, 1, (9.807 * mt) / mx, '#5fb4c6', 2.5), lin(cu, 2, 1, '#ff6a3d', 3.5));
    const P = cu && cu.length ? cu.reduce((a, p) => (p[2] > a[2] ? p : a)) : null,
      Q = cu && cu.length ? cu.reduce((a, p) => (p[1] > a[1] ? p : a)) : null;
    ((x.textAlign = 'left'),
      (x.font = '800 17px "Barlow Condensed","Avenir Next",sans-serif'),
      (x.fillStyle = '#ff8a62'),
      x.fillText(P ? `${Math.round(P[2])} cv` : 'Pot\xEAncia', X0, 22),
      (x.fillStyle = '#7fcadb'),
      x.fillText(Q ? `${nb(Q[1] / 9.807)} kgfm` : 'Torque', X0 + 82, 22),
      (x.textAlign = 'right'));
    const lam = 0.92 - 0.32 * (!INJ(c.t) || t.i.remap || t.i.fulltech ? t.mist : 0);
    ((x.fillStyle = '#efe6d0'), (x.font = '700 13px "Barlow Condensed","Avenir Next",sans-serif'));
    const kn = D ? e.pn : t.kn ? 1 : 0;
    ((kn > 0.12 && (D || t.kn)) ||
      x.fillText(
        D && D.f == 2
          ? DIESEL(c.t)
            ? e.bo > 0.05
              ? `${nb(e.bo, 2)} bar`
              : ''
            : `\u03BB ${nb(lam, 2)}${e.P && e.P.bar ? `  ${nb(e.bo || 0, 2)} bar` : ''}`
          : ve
            ? 'Cinza: puxada anterior'
            : '',
        w - 12,
        21,
      ),
      kn > 0.12 &&
        (D || t.kn) &&
        ((x.fillStyle = '#ff4326'),
        x.beginPath(),
        x.roundRect(w - 112, 6, 102, 22, 6),
        x.fill(),
        (x.fillStyle = '#fff'),
        (x.textAlign = 'center'),
        x.fillText('Detona\xE7\xE3o', w - 61, 22)));
  }
  const lig = () =>
    DIESEL(X.C.t)
      ? { L: RIVD, k: 'arrD', n: 'Categoria diesel pesado' }
      : X.C.t == 'boxer'
        ? { L: RIVB, k: 'arrB', n: 'Categoria refrigerado a ar' }
        : { L: RIV, k: 'arr', n: 'Categoria livre' };
  let ab = 'arr',
    de = null;
  const meus = () => X.S.carros.filter(c => c.dono == 'meu');
  function entra() {
    const m = meus();
    if (!m.length) {
      diz('Evento \xE9 com carro seu. Compre um nos Classificados.', 4);
      return;
    }
    ((de = X.C && X.C.dono == 'cliente' ? X.C : null), (!X.C || de) && X.troca(m.find(c => c.id == X.S.evc) || m[0]), eventos());
  }
  function embora() {
    (de && X.S.carros.includes(de) && X.troca(de), (de = null), X.casa());
  }
  function eventos() {
    (X.modo('lista'), (X.S.evc = X.C.id));
    const S = X.S,
      c = X.C,
      lg = lig(),
      RIV2 = lg.L,
      AR = (S[lg.k] = S[lg.k] || 0);
    topo('Eventos', de ? `O carro de ${de.ped.cli} ficou na oficina` : c.nome, embora);
    const my = meus(),
      n = Math.min(AR, RIV2.length - 1),
      l = RIV2.slice(Math.max(0, n - 2), n + 1).reverse();
    ((S.enc = S.enc ?? 1),
      folha(
        `<p style="margin:0 0 6px"><b>Com qual carro voc\xEA vai?</b></p><div class="mg">${my.map((k, i) => `<button id="mc${i}" class="${k == c ? 'a' : 'l'}">${k.nome}</button>`).join('')}</div><div class="g2" style="margin-bottom:10px"><button id="tba" class="${ab == 'arr' ? 'a' : ''}">Arrancada</button><button id="tbe" class="${ab == 'arr' ? '' : 'a'}">Encontro de carros</button></div>` +
          (ab == 'arr'
            ? `<h2>Arrancada, 400 metros</h2><p>${lg.n}. Ven\xE7a para chamar o pr\xF3ximo. Revanche paga menos a cada vez, at\xE9 voc\xEA atender outro cliente. Largar antes do verde \xE9 queimar.</p>${l
                .map(r => {
                  const i = RIV2.indexOf(r),
                    v = i < AR;
                  return `<button class="it" id="rv${i}"><div><b>${r[0]}</b><small>${X.nomeMod(r[1])}, costuma fazer ${nb(r[2])} s</small></div><span>${v ? 'Venceu, ' + din((r[3] * 0.25) / (1 + ((S.rv || {})[lg.k + i] || 0) ** 2 * 3)) : din(r[3])}</span></button>`;
                })
                .join('')}`
            : `<h2>Encontro de carros</h2><p>${S.enc > 0 ? 'Tem encontro hoje. Em qual categoria voc\xEA entra?' : 'O pr\xF3ximo encontro abre depois de mais um cliente ou corrida.'}</p>${S.enc > 0 ? '<div class="g3"><button id="e0">Original</button><button id="e1">Estilo</button><button id="e2">Preparado</button></div>' : ''}`),
      ));
    const m = {
      tba() {
        ((ab = 'arr'), eventos());
      },
      tbe() {
        ((ab = 'enc'), eventos());
      },
      e0: () => encontro(0),
      e1: () => encontro(1),
      e2: () => encontro(2),
    };
    (l.forEach(r => {
      const i = RIV2.indexOf(r);
      m['rv' + i] = () => corre(i);
    }),
      my.forEach(
        (k, i) =>
          (m['mc' + i] = () => {
            k != X.C && (X.troca(k), eventos());
          }),
      ),
      ev(m));
    const on = $('sh').querySelector('.mg .a');
    on && (on.parentNode.scrollLeft = on.offsetLeft - 20);
  }
  function corre(i) {
    if (X.falta(X.C).length) {
      diz('O motor est\xE1 desmontado. Monte antes.');
      return;
    }
    const lg = lig(),
      r = lg.L[i];
    X.corrida({
      nome: r[0],
      mod: r[1],
      T: r[2] * (1 + (R() - 0.5) * 0.014),
      re: 0.18 + R() * 0.2,
      fim(v, meu, dele, q, rea) {
        const de2 = rea > 0.02 ? ` Sua rea\xE7\xE3o: ${nb(rea, 2)} s.` : '',
          S = X.S;
        let g = 0;
        if (v) {
          S.rv = S.rv || {};
          const k = S.rv[lg.k + i] || 0;
          ((g = Math.round(i < S[lg.k] ? (r[3] * 0.25) / (1 + k * k * 3) : r[3])),
            (S.rv[lg.k + i] = k + 1),
            (S.m += g),
            i >= S[lg.k] && ((S[lg.k] = i + 1), S.fama++),
            (S.enc = Math.min(3, (S.enc ?? 1) + 1)),
            ef('vitoria'));
        } else ef('erro');
        return (
          guarda(),
          q
            ? 'Queimou a largada! Vit\xF3ria do advers\xE1rio.'
            : v
              ? `Voc\xEA ganhou! ${nb(meu, 2)} s contra ${nb(dele, 2)} s. Pr\xEAmio: ${din(g)}.${de2}`
              : meu
                ? `${r[0]} chegou antes: ${nb(dele, 2)} s. Voc\xEA fez ${nb(meu, 2)} s.${de2}`
                : `${r[0]} cruzou em ${nb(dele, 2)} s, bem na sua frente.`
        );
      },
    });
  }
  function pontos(k) {
    const c = X.C,
      t = T(),
      lt = X.notaLata(c),
      mt = X.notaMotor(c),
      l = [],
      P = prepDe(c);
    if (k == 0) {
      const par = Object.values(c.orig).filter(v => v === 0).length,
        mod =
          (P ? 1 : 0) +
          (t.roda ? 1 : 0) +
          (t.baixo > 0.05 ? 1 : 0) +
          (t.faixa ? 1 : 0) +
          (t.vidro ? 1 : 0) +
          (t.neon ? 1 : 0) +
          (t.spoiler ? 1 : 0) +
          (t.acab ? 1 : 0);
      l.push(['Lataria e pintura', lt * 50, 50], ['Motor', mt * 30, 30], ['Fiel \xE0 f\xE1brica', Math.max(0, 20 - mod * 7 - par * 4), 20]);
    } else if (k == 1 && DIESEL(c.t))
      l.push(
        ['Lataria e pintura', lt * 50, 50],
        ['Pintura especial', (t.acab ? 12 : 0) + (t.faixa ? 13 : 0), 25],
        ['Detalhes', (t.vidro ? 8 : 0) + (t.neon ? 8 : 0) + (t.milha ? 9 : 0), 25],
      );
    else if (k == 1)
      l.push(
        ['Lataria e pintura', lt * 32, 32],
        ['Rodas', t.roda ? 18 : 0, 18],
        ['Altura', 18 * Math.max(0, 1 - Math.abs(t.baixo - 0.75) * 1.5), 18],
        ['Pintura especial', (t.acab ? 7 : 0) + (t.faixa ? 7 : 0), 14],
        ['Detalhes', (t.vidro ? 6 : 0) + (t.neon ? 5 : 0) + (t.spoiler || t.milha ? 7 : 0), 18],
      );
    else {
      const cvt = t.cv / (carga(c).k.m / 1e3);
      l.push(
        ['Pot\xEAncia por tonelada', cl(cvt / (DIESEL(c.t) ? 62 : 260), 0, 1) * 55, 55],
        ['Acerto sem detonar', t.cv && !t.kn ? 20 : 0, 20],
        ['Lataria e pintura', lt * 15, 15],
        ['Sa\xFAde do motor', mt * 10, 10],
      );
    }
    return l;
  }
  function encontro(k) {
    const t = T();
    if (k == 2 && !t.cv) {
      diz('Passe no dinam\xF4metro antes: os ju\xEDzes querem ver a ficha.');
      return;
    }
    const S = X.S,
      l = pontos(k),
      s = l.reduce((a, p) => a + p[1], 0),
      rv = [0, 1, 2, 3].map(() => [pick(CLIENTES), 56 + R() * 27 + Math.min(14, S.fama * 0.4)]).sort((a, b) => b[1] - a[1]),
      pos2 = rv.filter(r => r[1] > s).length + 1,
      pr = pos2 == 1 ? 2600 : pos2 == 2 ? 1200 : pos2 == 3 ? 500 : 0;
    (S.enc--,
      (S.m += pr),
      pos2 == 1 && (S.fama += 2),
      guarda(),
      X.vista(1.1),
      topo('Encontro', X.C.nome, eventos),
      ef(pos2 < 4 ? 'vitoria' : 'erro'),
      folha(
        `<h2>${pos2}\xBA lugar, ${Math.round(s)} pontos</h2>${l.map(p => `<div class="ln"><span>${p[0]}</span><b>${Math.round(p[1])} de ${p[2]}</b></div>`).join('')}<p style="margin-top:8px">${pos2 == 1 ? `Trof\xE9u e ${din(pr)}.` : pr ? `Pr\xEAmio de ${din(pr)}.` : 'Desta vez sem pr\xEAmio.'} O melhor advers\xE1rio fez ${Math.round(rv[0][1])}.</p><button id="ok" class="p big" style="width:100%">Continuar</button>`,
      ),
      ev({ ok: eventos }));
  }
  return {
    tn,
    tela,
    dino,
    eventos,
    entra,
    quadro,
    dano,
    para,
    lista,
    RIVD,
    sai() {
      ((pc = px = null), (D = null), rolo && (X.cena.remove(rolo), (rolo = null)));
    },
    get D() {
      return D;
    },
    RIV,
  };
}

export { extra, pedidoPrep, macio, veste, prepDe, caracol, confere, criaTuning, carga, tn, PT, nomeT, novoTn, otimo, ganho, REL, relacao };

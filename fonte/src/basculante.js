// Despejo da cacamba: levanta, abre a tampa, a carga escorre e faz monte no chao, e baixa
import * as THREE from 'three';
import { escorreCarga, monteChao } from './carga.js';
const lim = (v, a, b) => (v < a ? a : v > b ? b : v),
  sv = t => ((t = lim(t, 0, 1)), t * t * (3 - 2 * t)),
  SOBE = 4.2, // segundos ate o alto
  ABRE = 2, // quando a carga comeca a correr
  CORRE = 5,
  DESCE = 3.4;
export function criaBasculante(X) {
  let on = 0,
    P = null,
    M = null,
    ui = null,
    q = null;
  const a = new THREE.Vector3(),
    b = new THREE.Vector3(),
    c = new THREE.Vector3(),
    FIM = ABRE + CORRE + 0.5 + DESCE;
  function limpa() {
    M && (M.fora(), (M = null));
  }
  function abre(v, key, fim) {
    limpa();
    ((P = { v, fim, t: 0, s: 0, e: 0 }), (on = 1), (q = null));
    M = monteChao(key, X.tex);
    const r = X.rumo(),
      x = v.position.x - Math.cos(r) * 4.75,
      z = v.position.z + Math.sin(r) * 4.75;
    (M.G.position.set(x, X.alto(x, z) + 0.01, z), (M.G.rotation.y = r), M.cresce(0), (M.G.userData.din = M.cai.userData.din = 1), X.cena.add(M.G, M.cai));
    ui = document.createElement('div');
    ui.id = 'canoui';
    ui.innerHTML = '<p id="cndi" style="position:fixed;z-index:6;left:50%;transform:translateX(-50%);top:calc(12px + env(safe-area-inset-top,0px));width:max-content;max-width:calc(100vw - 32px);margin:0;padding:9px 16px;color:#f4ead2;text-align:center"></p>';
    (document.body.classList.add('cano'), document.body.append(ui));
  }
  function fecha() {
    if (!on) return;
    on = 0;
    (P.v.userData.basc(0), (M.cai.visible = !1));
    (document.body.classList.remove('cano'), ui && ui.remove(), (ui = null));
  }
  function passo(dt, cam) {
    if (!on) return;
    dt = Math.min(dt, 0.05);
    const t = (P.t += dt),
      v = P.v,
      up = sv(t / SOBE) * (1 - sv((t - FIM + DESCE) / DESCE)),
      p = sv((t - ABRE) / CORRE) * 0.5 + lim((t - ABRE) / CORRE, 0, 1) * 0.5,
      r = X.rumo();
    (v.userData.basc(up), escorreCarga(v, p), M.cresce(p));
    // bomba hidraulica, tampa batendo e carga correndo
    const et = t < ABRE ? 0 : t < ABRE + CORRE ? 1 : 2;
    if ((P.s -= dt) < 0) ((P.s = 0.36), t < SOBE || et == 2 ? X.ef('catraca') : 0, et == 1 && X.ef('spray', { dur: 0.42 }));
    et != P.e && ((P.e = et), X.ef(et == 1 ? 'porta' : 'encaixa'));
    const d = ui.querySelector('#cndi'),
      tx = et == 0 ? 'Levantando a caçamba' : et == 1 ? `Despejando: ${Math.round(p * 100)}%` : 'Baixando a caçamba';
    d.textContent != tx && (d.textContent = tx);
    // da beirada da caixa ate o alto do monte
    v.updateMatrixWorld(!0);
    v.getObjectByName('basc').localToWorld(a.set(-3.68, 1.5, 0));
    (b.copy(M.G.position), (b.y += 0.85 * p));
    M.chuva(dt, p > 0.02 && p < 0.97, a, b, Math.sin(r), Math.cos(r));
    // camera de lado, por tras, com a caixa inteira na tela
    const pe = cam.aspect < 1,
      D = pe ? 17 : 11.5,
      g = r + Math.PI - 0.95 + t * 0.03;
    (c.set(v.position.x - Math.cos(r) * 1.6, v.position.y + (pe ? 2.2 : 2.5), v.position.z + Math.sin(r) * 1.6), b.set(c.x + Math.cos(g) * D, c.y + (pe ? 3.4 : 2.2), c.z - Math.sin(g) * D));
    b.y = Math.max(b.y, X.alto(b.x, b.z) + 1.6);
    q ? q.lerp(b, Math.min(1, dt * 4)) : (q = b.clone());
    (cam.position.copy(q), cam.lookAt(c));
    if (t >= FIM) {
      const f = P.fim;
      fecha();
      f(!0);
    }
  }
  return {
    abre,
    passo,
    fecha,
    limpa,
    get on() {
      return on;
    },
    get t() {
      return P ? P.t : 0;
    },
  };
}

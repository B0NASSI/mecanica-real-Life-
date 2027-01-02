import { bolso, pode, sem_ } from './banco.js';

/* Pneus: tipos à venda nas borracharias, a encomenda do Paraguai e o que fica guardado na sede. */
// as e te: quanto gasta no asfalto e no chão; fu: chance de furar; ch: quanto segura no chão; p: preço sobre o novo
export const TP = {
  m: { n: 'Radial misto', d: 'Serve para tudo. É o pneu original.', as: 1, te: 1, fu: 1, ch: 1, p: 1, c: 'm' },
  l: { n: 'Liso estradeiro', d: 'Dura bem mais no asfalto. No chão, gasta rápido e patina.', as: 0.68, te: 1.6, fu: 1.25, ch: 0.86, p: 1.12 },
  b: { n: 'Borrachudo', d: 'Feito para o interior: segura na terra e fura pouco. No asfalto, gasta mais.', as: 1.3, te: 0.55, fu: 0.45, ch: 1.16, p: 1.15 },
  s: { n: 'Sem câmara', d: 'O melhor. Dura mais em tudo e quase não fura.', as: 0.72, te: 0.8, fu: 0.4, ch: 1.04, p: 1.55 },
  r: { n: 'Recapado', d: 'Banda nova em carcaça usada. Barato, mas gasta mais.', as: 1.45, te: 1.5, fu: 1.3, ch: 1, p: 0.54 },
  d: { n: 'Remoldado do Adelar', d: 'Receita do Adelar, só tem aqui. Borrachudo por menos.', as: 1.25, te: 0.75, fu: 0.7, ch: 1.12, p: 0.66 },
  p: { n: 'Paraguaio', d: 'Novo, sem nota e sem garantia.', as: 1.1, te: 1.1, fu: 1.15, ch: 1, p: 0.4 },
  z: { n: 'Paraguaio torto', d: 'Este veio com defeito. Gasta rápido.', as: 1.8, te: 1.8, fu: 1.9, ch: 0.95, p: 0.4 },
};
export const pnt = c => TP[c && c.pnt] || TP.m;
const R = Math.random,
  ENC = [[1, 0.2], [2, 0.3], [4, 0.45]];

export function criaPneus(X) {
  const { folha, topo, ev, diz, din, ef } = X,
    V = () => X.S.vida,
    novo = c => X.estrada.tab(c).pneu[0],
    pc = v => Math.round(v * 100) + '%',
    dez = v => Math.round(v / 10) * 10,
    linha = (id, a, b, c, off) => `<button class="it" id="${id}" style="padding:12px"${off ? ' disabled' : ''}><div style="flex:1"><b>${a}</b><small>${b}</small></div><b>${c}</b></button>`,
    poe = (c, k, q) => (X.estrada.trocaPneu(c, q), k == 'm' ? delete c.pnt : (c.pnt = k));
  // balcao da borracharia: l = nome do lugar, ad = a do Adelar
  function loja(l, ad, sai, aviso = '') {
    const c = X.C,
      n = novo(c),
      pr = k => dez(n * TP[k].p * (ad ? 0.9 : 1)),
      L = ad ? ['m', 'b', 'l', 's', 'd', 'r'] : ['m', 'b', 'r'],
      T = X.estrada.tab(c),
      h = {};
    topo(l, bolso(X.S, din), sai);
    folha(
      `${aviso}<p>${ad ? '“Chegue, chegue. Aqui tem pneu para tudo que é estrada.”' : '“Opa, encoste aí. Furou ou vai trocar?”'}</p><div class="bl"><div class="ln"><span>No caminhão: ${pnt(c).n.toLowerCase()}</span><b>${pc(X.estrada.estado(c)[0])}</b></div></div><div class="sec">Jogo de pneus</div>${L.map(k => linha('pn_' + k, TP[k].n, TP[k].d, din(pr(k)))).join('')}<div class="sec">Serviços</div>${linha('pn_cal', 'Rodízio e calibragem', 'Troca os pneus de lugar. Recupera um pouco do que já gastou.', din(dez(n * 0.05)), c.rod && V() && V().n - c.rod < 3)}${linha('pn_est', 'Estepe', c.este === 0 ? 'Você está sem estepe' : 'O seu está bom', din(T.este), c.este !== 0)}${ad ? linha('pn_enc', 'Pneu do Paraguai', 'O Adelar conhece quem traz. Pergunte pelo Seu Muamba.', '') : ''}`,
    );
    const paga = (v, f, t) => () => {
      if (!pode(X.S, v)) return diz(sem_(X.S, din), 5);
      (X.estrada.cobra(v, 'ma'), f(), X.guarda(), ef('torque'), loja(l, ad, sai, `<p><b>${t}</b></p>`));
    };
    for (const k of L) h['pn_' + k] = paga(pr(k), () => poe(c, k, 1), `${TP[k].n} no lugar. Pode rodar.`);
    h.pn_cal = paga(dez(n * 0.05), () => (X.estrada.poePneu(c, Math.min(1, X.estrada.estado(c)[0] + 0.07)), (c.rod = V() ? V().n : 0)), 'Rodízio feito e pneus calibrados.');
    h.pn_est = paga(T.este, () => (c.este = 1), 'Estepe novo no suporte.');
    h.pn_enc = () => encomenda(() => loja(l, ad, sai));
    ev(h);
  }
  function encomenda(sai) {
    const v = V(),
      e = v.enc,
      u = dez(novo(X.C) * TP.p.p),
      h = {};
    topo('Pneu do Paraguai', bolso(X.S, din), sai);
    folha(
      e
        ? `<h2>A encomenda está na estrada</h2><p>${e.q == 1 ? 'Um jogo' : e.q + ' jogos'} de pneu. O Seu Muamba prometeu para ${e.n - v.n <= 1 ? 'o próximo frete' : `daqui a ${e.n - v.n} fretes`}, se a polícia não pegar antes.</p>`
        : `<p>“Trago de Ciudad del Este. Paga adiantado, demora uns fretes e, se a polícia pegar, perdemos os dois.”</p>${ENC.map(([q, r], i) => linha('ec' + i, q == 1 ? 'Um jogo' : q + ' jogos', `${r < 0.25 ? 'Carga pequena, chama pouca atenção' : r < 0.4 ? 'Já dá para desconfiar' : 'Carga grande, risco alto'}`, din(u * q))).join('')}<p>O que chegar fica guardado na sede, na Rua Dr. Maruri.</p>`,
    );
    ENC.forEach(([q, r], i) => {
      h['ec' + i] = () => {
        if (!pode(X.S, u * q)) return diz(sem_(X.S, din), 5);
        (X.estrada.cobra(u * q, 'ma'), (v.enc = { q, r, n: v.n + 2 + ((R() * 3) | 0) }), X.guarda(), ef('moeda'), diz('O Seu Muamba pegou o dinheiro e sumiu. Agora é esperar.', 5), encomenda(sai));
      };
    });
    ev(h);
  }
  // depois de cada entrega: a encomenda chegou ou ficou na barreira?
  function chega() {
    const v = V(),
      e = v && v.enc;
    if (!e || v.n < e.n) return '';
    delete v.enc;
    if (R() < e.r) return `<p><b>A polícia pegou os pneus do Paraguai.</b> ${['Pararam o Seu Muamba na ponte.', 'Estavam debaixo de uma carga de cebola.', 'O cachorro achou o esconderijo.'][(R() * 3) | 0]} O dinheiro já era.</p>`;
    v.pn = v.pn || [];
    for (let i = 0; i < e.q; i++) v.pn.push(R() < 0.15 ? 'z' : 'p');
    return `<p><b>Chegou a encomenda do Seu Muamba.</b> ${e.q == 1 ? 'Um jogo de pneu está guardado' : `${e.q} jogos de pneu estão guardados`} na sede.</p>`;
  }
  function guardados(naSede, sai) {
    const v = V(),
      c = X.C,
      n = (v.pn || []).length;
    topo('Pneus da sede', c.nome, sai);
    folha(
      `<h2>${n ? (n == 1 ? 'Um jogo guardado' : n + ' jogos guardados') : 'Nenhum pneu guardado'}</h2><p>${n ? 'Pneu paraguaio, novo. Só dá para saber se veio bom depois de montar.' : 'O que você encomendar com o Seu Muamba fica aqui.'}</p><div class="bl"><div class="ln"><span>No caminhão: ${pnt(c).n.toLowerCase()}</span><b>${pc(X.estrada.estado(c)[0])}</b></div></div>${n ? `<div class="pe"><button id="pgm" class="p big w"${naSede ? '' : ' disabled'}>${naSede ? 'Montar um jogo no caminhão' : 'Guarde o caminhão na sede para montar'}</button></div>` : ''}<button class="it" id="pge"><div><b>${v.enc ? 'Ver a encomenda' : 'Encomendar mais'}</b></div></button>`,
    );
    ev({
      pgm() {
        const k = v.pn.shift();
        k && (poe(c, k, 1), X.guarda(), ef('torque'), diz(k == 'z' ? 'Um deles veio torto. Vai gastar mais rápido.' : 'Montados. Pneu bom, parece original.', 5), guardados(naSede, sai));
      },
      pge: () => encomenda(() => guardados(naSede, sai)),
    });
  }
  return { loja, encomenda, chega, guardados };
}

/* Limite da conta e banco. A conta pode ficar no vermelho ate LIM para o que faz o caminhao rodar:
   peca, oleo, pneu e diesel. O banco empresta um valor por vez, e o credito sobe a cada emprestimo quitado. */
export const LIM = 2e3;
export const pode = (S, v) => S.m + (S.vida ? LIM : 0) >= v;
export const sem_ = (S, din) => (S.vida ? `Passou do limite: a conta vai at\xE9 ${din(-LIM)}. O banco, na aba Empresa, empresta.` : 'Falta dinheiro.');
export const bolso = (S, din) => (S.m < 0 ? `${din(-S.m)} no vermelho` : `${din(S.m)} no bolso`);
// credito de cada degrau e em quantos fretes se paga
const DEG = [[5e3, 8], [1e4, 8], [2e4, 10], [35e3, 12], [6e4, 15], [1e5, 20], [15e4, 20]],
  JUR = 0.12,
  ar = (v, k = 10) => Math.round(v / k) * k;

export function criaBanco(X) {
  const { folha, topo, ev, diz, din, ef } = X,
    B = () => (X.S.vida.bk ||= { q: 0, e: null }), // q: quantos ja quitou em dia
    deg = () => DEG[Math.min(B().q, DEG.length - 1)],
    conta = (v, n) => { const t = ar(v * (1 + JUR)); return { v, n, sd: t, t, pc: Math.ceil(t / n / 10) * 10, at: 0 }; },
    saldo = () => (X.S.vida.bk && X.S.vida.bk.e ? X.S.vida.bk.e.sd : 0),
    ln = (a, b) => `<div class="ln"><span>${a}</span><b>${b}</b></div>`;
  // quitou: com ate dois atrasos o credito sobe
  function quita() {
    const b = B(),
      bom = b.e.at < 3,
      era = deg()[0];
    b.e = null;
    bom && b.q < DEG.length - 1 && b.q++;
    const ag = deg()[0];
    return !bom ? 'Empr\xE9stimo quitado. Como atrasou tr\xEAs vezes ou mais, o cr\xE9dito n\xE3o subiu.' : ag > era ? `Empr\xE9stimo quitado. Agora o banco empresta at\xE9 ${din(ag)}.` : 'Empr\xE9stimo quitado. Seu cr\xE9dito j\xE1 \xE9 o maior do banco.';
  }
  // uma parcela por frete entregue; devolve a linha do resumo
  function cobra() {
    const S = X.S,
      e = S.vida.bk && S.vida.bk.e;
    if (!e) return '';
    const p = Math.min(e.pc, e.sd);
    if (S.m < p) {
      const j = Math.max(10, ar(p * 0.05));
      ((e.sd += j), e.at++);
      return `<p><b>Faltou dinheiro para a parcela do banco.</b> Ela ficou para o pr\xF3ximo frete, com ${din(j)} de juros.</p>`;
    }
    ((S.m -= p), (e.sd -= p));
    return ln('Parcela do banco', '- ' + din(p)) + (e.sd <= 0 ? `<p><b>${quita()}</b></p>` : '');
  }
  const botao = () => {
    const e = B().e;
    return `<button class="it" id="vbk"><div><b>Banco</b><small>${e ? `Falta pagar ${din(e.sd)}, ${din(Math.min(e.pc, e.sd))} por frete` : `Empresta at\xE9 ${din(deg()[0])}`}</small></div></button>`;
  };
  function tela(volta, aviso = '') {
    const S = X.S,
      b = B(),
      e = b.e,
      [mx, n] = deg(),
      px = DEG[b.q + 1];
    topo('Banco', bolso(S, din), volta);
    if (e) {
      const k = Math.ceil(e.sd / e.pc);
      folha(`${aviso}<div class="bl">${ln('Voc\xEA pegou', din(e.v))}${ln('Falta pagar', din(e.sd))}${ln('Parcela', `${din(Math.min(e.pc, e.sd))} por frete`)}${ln('Faltam', k == 1 ? '1 frete' : k + ' fretes')}</div><div class="br"><i style="width:${Math.max(0, Math.min(100, (1 - e.sd / e.t) * 100))}%;background:var(--vd)"></i></div><p>A parcela sai sozinha a cada entrega.${px ? ` Quitando com menos de tr\xEAs atrasos, o cr\xE9dito sobe para ${din(px[0])}.` : ''}</p><button class="it" id="bq"><div><b>Quitar agora</b></div><b>${din(e.sd)}</b></button>`);
      ev({
        bq() {
          if (S.m < e.sd) return diz(`Faltam ${din(e.sd - S.m)} para quitar.`, 4);
          S.m -= e.sd;
          const t = quita();
          (X.guarda(), X.grana(), ef('vitoria'), tela(volta, `<p><b>${t}</b></p>`));
        },
      });
      return;
    }
    const O = [0.5, 0.75, 1].map(f => conta(ar(mx * f, 50), n));
    let es = -1;
    folha(
      `${aviso}<p>Seu cr\xE9dito \xE9 de <b>${din(mx)}</b>.${px ? ` Quitando este empr\xE9stimo, ele sobe para ${din(px[0])}.` : ''} Os juros s\xE3o de ${JUR * 100}% e a parcela sai a cada entrega.</p>${O.map((o, i) => `<button class="it" id="bp${i}"><div><b>${din(o.v)}</b><small>${o.n} parcelas de ${din(o.pc)}, total de ${din(o.t)}</small></div><b></b></button>`).join('')}`,
    );
    ev(Object.fromEntries(O.map((o, i) => ['bp' + i, () => {
      if (b.e) return;
      const q = j => document.querySelector(`#bp${j} > b`);
      if (es != i) return (es >= 0 && (q(es).textContent = ''), (es = i), (q(i).textContent = 'Toque de novo'));
      ((b.e = o), (S.m += o.v), X.guarda(), X.grana(), ef('moeda'), tela(volta, `<p><b>O dinheiro j\xE1 est\xE1 na conta.</b></p>`));
    }])));
  }
  return { tela, botao, cobra, saldo };
}

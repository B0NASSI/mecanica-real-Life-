import { LIM, pode, sem_ } from './banco.js';
/* Frota da transportadora: outros caminhoes do jogador, com motorista contratado.
   O motorista escolhe carga, anda pela mesma estrada e traz dinheiro enquanto o jogador dirige.
   Tudo fica em S.vida.fr: [{ c: caminhao, m: motorista ou nada, v: viagem, tr: total trazido, ul: ultimas }] */
const R = Math.random,
  hy = Math.hypot,
  cl = (v, a, b) => (v < a ? a : v > b ? b : v),
  pick = a => a[(R() * a.length) | 0],
  MAXF = 4,
  CONTRATO = 600,
  PN = ['Nilo', 'Dirceu', 'Ivete', 'Valdir', 'Marli', 'Gelson', 'Neusa', 'Ademir', 'Lurdes', 'Ivo', 'Salete', 'Claudir', 'Jandira', 'Olavo', 'Rudi', 'Beatriz', 'Celso', 'Tere', 'Arno', 'Delfino'],
  SN = ['Zanella', 'Kunz', 'Tomazi', 'Schmitt', 'Baldissera', 'Hoffmann', 'Lazzari', 'Weber', 'Piovesan', 'Ritter', 'Frigo', 'Stein', 'Cechin', 'Mallmann', 'Dalla Costa', 'Kuhn'],
  // vel: rapidez; ga: gasto de peca; az: chance de dar problema; pc: parte do frete
  TIPO = [
    { n: 'Novato', d: 'Cobra pouco, mas ainda erra. Melhora com o tempo', vel: 0.9, ga: 1.25, az: 0.2, pc: 0.2 },
    { n: 'Pé pesado', d: 'Entrega mais rápido, mas gasta pneu e lona', vel: 1.18, ga: 1.7, az: 0.15, pc: 0.24 },
    { n: 'Cuidadoso', d: 'Anda devagar e poupa o caminhão', vel: 0.92, ga: 0.7, az: 0.05, pc: 0.26 },
    { n: 'Experiente', d: 'Conhece cada linha de Concórdia. Raramente dá problema', vel: 1.06, ga: 0.9, az: 0.04, pc: 0.31 },
  ];
export function criaFrota(X) {
  const { folha, topo, ev, diz, din, nb, ef, rua, pt, CG, T, esc } = X,
    V = () => X.S.vida,
    F = () => (V().fr = V().fr || []),
    rotas = new Map(), // caminho de cada caminhao: nao vai para o arquivo salvo
    nomeC = c => c.nome.replace(/ \(\d+\)/, '');
  let relo = 0;
  /* ---- caminho ---- */
  function trecho(a, b) {
    const L = rua().LU.caminho(a, b),
      s = [0],
      t = [0];
    for (let i = 1; i < L.length; i++) {
      const l = hy(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]);
      (s.push(s[i - 1] + l), t.push(t[i - 1] + l / (L[i][2] ? 8.5 : 14.5)));
    }
    return { L, s, S: s.at(-1) || 1, T: t.at(-1) || 1 };
  }
  // etapas: 0 vai buscar, 1 carregando, 2 vai entregar, 3 descarregando
  function rota(f) {
    const v = f.v;
    if (!v || v.e % 2) return null;
    const k = f.id + ':' + v.k + ':' + v.e;
    let r = rotas.get(f.id);
    if (!r || r.k != k) rotas.set(f.id, (r = { k, ...trecho(v.e ? pt(v.o.a) : { x: v.x, z: v.z }, pt(v.e ? v.o.b : v.o.a)) }));
    return r;
  }
  const onde = f => {
    const v = f.v;
    if (!v) return null;
    if (v.e % 2) { const p = pt(v.e == 1 ? v.o.a : v.o.b); return { x: p.x, z: p.z, a: 0 }; }
    const r = rota(f);
    let i = r.i || 1;
    if (r.s[i - 1] > v.s) i = 1;
    while (i < r.s.length - 1 && r.s[i] < v.s) i++;
    r.i = i;
    const A = r.L[i - 1], B = r.L[i] || A,
      u = cl((v.s - r.s[i - 1]) / ((r.s[i] - r.s[i - 1]) || 1), 0, 1);
    return { x: A[0] + (B[0] - A[0]) * u, z: A[1] + (B[1] - A[1]) * u, a: Math.atan2(-(B[1] - A[1]), B[0] - A[0]) };
  };
  /* ---- trabalho ---- */
  // o que impede de sair
  const parado = f => {
    const [p, l, o] = X.estrada.estado(f.c);
    return p < 0.2 ? 'Pneu careca' : l < 0.2 ? 'Lona no fim' : o < 0.15 ? 'Óleo vencido' : X.saude(f.c) < 0.45 ? 'Motor ruim' : '';
  };
  function novaViagem(f) {
    const p = f.v ? pt(f.v.o.b) : f.px ? { x: f.px[0], z: f.px[1] } : X.sede();
    f.px = [Math.round(p.x), Math.round(p.z)];
    f.v = null;
    if (parado(f)) {
      if (!f.av) ((f.av = 1), diz(`${f.m.n.split(' ')[0]} parou o ${nomeC(f.c)}: ${parado(f).toLowerCase()}. Faça a revisão na aba Empresa.`, 7), X.guarda());
      return;
    }
    f.av = 0;
    const o = X.cargaPara(f.c, p);
    if (!o) return;
    f.v = { o, e: 0, s: 0, x: f.px[0], z: f.px[1], k: (f.kv = (f.kv || 0) + 1) };
  }
  function entregou(f) {
    const o = f.v.o,
      m = f.m,
      t = TIPO[m.t],
      km = o.km + (o.vz || 0),
      az = R() < t.az * (1 - Math.min(0.6, m.n_ * 0.015)) ? pick(['pneu', 'multa', 'carga']) : '',
      bruto = az == 'carga' ? Math.round((o.pay * (0.55 + R() * 0.25)) / 10) * 10 : o.pay,
      sal = Math.round(bruto * t.pc),
      die = Math.round(bruto * 0.08 + km * 6),
      ex = az == 'pneu' ? X.estrada.custoPneu(f.c) : az == 'multa' ? 195 : 0,
      l = bruto - sal - die - ex;
    X.S.m += l;
    // prejuizo da viagem que passa do limite da conta vira divida
    X.S.m < -LIM && ((V().div -= X.S.m + LIM), (X.S.m = -LIM));
    (m.n_++, (f.tr = (f.tr || 0) + l), (f.nv = (f.nv || 0) + 1));
    m.t == 0 && m.n_ >= 20 && ((m.t = 3), diz(`${m.n.split(' ')[0]} pegou experiência: agora entrega mais rápido e erra menos.`, 6));
    X.estrada.roda(f.c, km, t.ga);
    f.c.km = (f.c.km || 0) + km;
    f.ul = [{ c: o.c, b: o.b, l, az }, ...(f.ul || [])].slice(0, 5);
    (X.grana(), X.guarda());
    X.livre() && (ef('moeda'), diz(`${m.n.split(' ')[0]} entregou ${CG[o.c].n.toLowerCase()} em ${pt(o.b).n}: ${l >= 0 ? '+ ' : '- '}${din(Math.abs(l))}.${az == 'pneu' ? ' Furou um pneu no caminho.' : az == 'multa' ? ' Levou uma multa.' : az == 'carga' ? ' Parte da carga estragou.' : ''}`, 5));
  }
  // uma vez por quadro, so na estrada
  function passo(dt) {
    if (!X.S || !V() || !V().fr || !V().fr.length || !rua().MR.ativo) return;
    relo += dt;
    if (relo < 0.2) return;
    const d = Math.min(relo, 1);
    relo = 0;
    let fez = 0;
    for (const f of F()) {
      if (!f.m) continue;
      const v = f.v;
      if (!v) {
        // um por vez: escolher carga mede a estrada
        if (!fez && (f.es = (f.es || 0) - d) < 0) ((fez = 1), (f.es = 4), novaViagem(f));
        continue;
      }
      if (v.e % 2) {
        if ((v.s += d) < 40) continue;
        if (v.e == 3) { entregou(f); if (!fez) ((fez = 1), novaViagem(f)); else { f.px = [pt(v.o.b).x, pt(v.o.b).z]; f.v = null; } }
        else ((v.e = 2), (v.s = 0));
        continue;
      }
      const r = rota(f);
      // perto do jogador quem anda e o caminhao de verdade, no transito
      if (f.vi) f.vi = 0;
      else {
        const i = Math.max(1, r.i || 1), B = r.L[Math.min(i, r.L.length - 1)];
        // longe do jogador rende mais: senao a viagem demoraria demais para valer o caminhao
        v.s += d * (B[2] ? 13 : 22) * TIPO[f.m.t].vel;
        onde(f);
      }
      if (v.s >= r.S - 6) ((v.e += 1), (v.s = 0));
    }
  }
  /* ---- telas ---- */
  const etapa = f => {
    if (!f.m) return 'Sem motorista, parado na sede';
    const v = f.v;
    if (!v) return parado(f) ? `Parado: ${parado(f).toLowerCase()}` : 'Procurando carga';
    const r = v.e % 2 ? null : rota(f);
    return [`Indo carregar em ${pt(v.o.a).n}`, `Carregando em ${pt(v.o.a).n}`, `Levando ${CG[v.o.c].n.toLowerCase()} para ${pt(v.o.b).n}`, `Descarregando em ${pt(v.o.b).n}`][v.e] + (r ? `, faltam ${nb((r.S - v.s) / 1e3)} km` : '');
  };
  // o que aparece na aba Empresa
  const html = na => {
    const L = F();
    return `<div class="sec">Frota<small>${L.length + 1} de ${MAXF + 1} caminhões</small></div>${L.map((f, i) => `<button class="it" id="fo${i}"><div><b>${f.m ? esc(f.m.n) : nomeC(f.c)}</b><small>${f.m ? nomeC(f.c) + '. ' : ''}${etapa(f)}</small></div>${f.m ? `<b>${din(f.tr || 0)}</b>` : ''}</button>`).join('')}${L.length ? '' : '<p>Compre um segundo caminhão e contrate um motorista. Ele trabalha e traz dinheiro enquanto você dirige.</p>'}${!na && L.length < MAXF ? '<button class="it" id="fnv"><div><b>Comprar mais um caminhão</b><small>Vai até a revenda. O seu continua com você</small></div></button>' : ''}`;
  };
  const evs = () => ({ ...Object.fromEntries(F().map((f, i) => ['fo' + i, () => ficha(f)])), fnv: () => X.vaRevenda() });
  function custo(f) {
    return X.estrada.custoRevisao(f.c) + (X.saude(f.c) < 0.75 ? X.conserto(f.c) : 0);
  }
  function ficha(f, aviso = '') {
    const na = X.naRua(),
      e = X.estrada.estado(f.c),
      cr = custo(f),
      t = f.m && TIPO[f.m.t];
    topo(f.m ? f.m.n : nomeC(f.c), f.m ? nomeC(f.c) : 'Sem motorista', () => X.tela());
    folha(
      `${aviso}${f.m ? `<p><b>${etapa(f)}.</b></p><div class="bl"><div class="ln"><span>${t.n}</span><b>fica com ${Math.round(t.pc * 100)}%</b></div><div class="ln"><span>${f.nv || 0} ${f.nv == 1 ? 'entrega' : 'entregas'}</span><b>trouxe ${din(f.tr || 0)}</b></div></div>` : '<p>Contrate um motorista para este caminhão trabalhar enquanto você dirige o seu.</p>'}<div class="cd"><div>${X.barra('Motor', X.saude(f.c))}</div><div>${X.barra('Pneus', e[0])}</div><div>${X.barra('Freio', e[1])}</div><div>${X.barra('Óleo', e[2])}</div></div>${cr > 0 ? `<button class="it" id="frv"><div><b>Fazer a revisão</b><small>Troca pneus, lona e óleo gastos${X.saude(f.c) < 0.75 ? ' e arruma o motor' : ''}</small></div><b>${din(cr)}</b></button>` : ''}${(f.ul || []).length ? `<div class="sec">Últimas entregas</div><div class="bl">${f.ul.map(u => `<div class="ln"><span>${CG[u.c].n}${u.az ? `, ${{ pneu: 'furou pneu', multa: 'levou multa', carga: 'carga estragada' }[u.az]}` : ''}</span><b class="${u.l < 0 ? 'no' : ''}">${u.l < 0 ? '- ' : ''}${din(Math.abs(u.l))}</b></div>`).join('')}</div>` : ''}${na ? '<p>Para trocar de caminhão ou vender este, pare e saia do seu.</p>' : `<button class="it" id="fdi"${V().at ? ' disabled' : ''}><div><b>Dirigir este caminhão</b><small>${V().at ? 'Termine o seu frete antes' : f.m ? `${esc(f.m.n.split(' ')[0])} fica com o que você dirige hoje` : 'O que você dirige hoje fica na sede'}</small></div></button><button class="it" id="fvd"><div><b>Vender</b><small>A revenda busca na sede</small></div><b>${din(X.vale(f.c))}</b></button>`}${f.m ? '<button class="it" id="fds"><div><b>Dispensar motorista</b></div></button>' : ''}<div class="pe"><button id="fok" class="p big w">${f.m ? 'Voltar' : 'Contratar motorista'}</button></div>`,
    );
    const duas = (id, q) => {
      let s = 0;
      return () => {
        if (!s) return ((s = 1), (document.getElementById(id).querySelector('b').textContent = 'Toque de novo para confirmar'));
        q();
      };
    };
    ev({
      fok: () => (f.m ? X.tela() : contrata(f)),
      frv() {
        if (!pode(X.S, cr)) return diz(sem_(X.S, din), 5);
        X.S.m -= cr;
        (X.saude(f.c) < 0.75 && X.arruma(f.c), X.estrada.renova(f.c), (f.av = 0), (f.es = 0), X.grana(), X.guarda(), ef('torque'));
        ficha(f, '<p><b>Caminhão revisado.</b></p>');
      },
      fdi: () => X.assume(f),
      fvd: duas('fvd', () => ((X.S.m += X.vale(f.c)), F().splice(F().indexOf(f), 1), rotas.delete(f.id), X.guarda(), X.grana(), ef('moeda'), X.tela('<p><b>Caminhão vendido.</b></p>'))),
      fds: duas('fds', () => ((f.m = null), (f.v = null), X.guarda(), ficha(f))),
    });
  }
  function contrata(f) {
    const usados = F().map(q => q.m && q.m.n);
    if (!f.cd || f.cn != V().n) {
      const n = () => { for (;;) { const s = pick(PN) + ' ' + pick(SN); if (!usados.includes(s)) return s; } };
      f.cd = [0, 1, 2, 3].sort(() => R() - 0.5).slice(0, 3).sort().map(t => ({ n: n(), t }));
      f.cn = V().n;
    }
    topo('Contratar motorista', nomeC(f.c), () => ficha(f));
    folha(`<p>Contrato de ${din(CONTRATO)}. Depois, a pessoa fica com uma parte de cada frete.</p>${f.cd.map((q, i) => `<button class="it" id="cd${i}"><div><b>${q.n}</b><small>${TIPO[q.t].n}. ${TIPO[q.t].d}</small></div><b>${Math.round(TIPO[q.t].pc * 100)}%</b></button>`).join('')}`);
    ev(Object.fromEntries(f.cd.map((q, i) => ['cd' + i, () => {
      if (X.S.m < CONTRATO) return diz(`Falta ${din(CONTRATO - X.S.m)}.`, 4);
      ((X.S.m -= CONTRATO), (f.m = { n: q.n, t: q.t, n_: 0 }), delete f.cd, (f.es = 0), (f.v = null), X.guarda(), X.grana(), ef('vitoria'));
      ficha(f, `<p><b>${q.n} começa hoje.</b> Sai para carregar assim que você pegar a estrada.</p>`);
    }])));
  }
  return {
    F,
    MAXF,
    passo,
    html,
    ev: evs,
    ficha,
    entra: c => {
      const f = { c, id: 'f' + Date.now().toString(36) + ((R() * 1e3) | 0), m: null };
      F().push(f);
      return f;
    },
    // no mapa
    pontos: () => (X.S && X.S.vida && X.S.vida.fr ? X.S.vida.fr.filter(f => f.m && f.v).map(f => ({ ...onde(f), c: '#d9b8ff', n: f.m.n.split(' ')[0] })) : []),
    // para o transito: quem esta na estrada e o caminho dele
    naEstrada: () => (X.S && X.S.vida && X.S.vida.fr ? X.S.vida.fr.filter(f => f.m && f.v && f.v.e % 2 == 0).map(f => ({ f, r: rota(f), vel: TIPO[f.m.t].vel, cr: CG[f.v.o.c].cr, cg: f.v.e == 2 ? f.v.o.c : '' })) : []),
  };
}

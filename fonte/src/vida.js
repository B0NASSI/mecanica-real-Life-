/* Vida na Estrada: caminhao proprio, frete, peso e divida */
const T = {
    m1113b: { t: 7, p: 42e3, n: 0, d: 'Truck pequeno. Gasta pouco e sobe devagar.' },
    m1113: { t: 8, p: 5e4, n: 2, b: 'm', d: 'Carroceria de madeira. Leva sacaria, madeira, maravalha, adubo e mudan\xE7a.' },
    fnm180: { t: 10, p: 68e3, n: 4, d: 'Leva 3 toneladas a mais. Troca de carroceria igual ao 1113.' },
    fnm210: { t: 22, p: 115e3, n: 12, cav: 1, d: 'Primeiro cavalo. Puxa carreta de qualquer tipo.' },
    jacare: { t: 26, p: 145e3, n: 20, cav: 1, d: 'Scania 111. Sobe carregado sem reclamar.' },
    s113: { t: 28, p: 19e4, n: 28, cav: 1, d: 'O topo da estrada. Carga cheia e turbo.' },
  },
  AV = ['Avi\xE1rio Linha S\xE3o Paulo', 'Avi\xE1rio Boa Vista', 'Avi\xE1rio Rio do Peixe', 'pinhal', 'vitoria', 'outubro'],
  GR = ['Granja Santa Rita', 'Granja Tr\xEAs Pinheiros', 'Granja Bela Vista', 'carav', 'tverm', 'sbras'],
  RA = ['Ra\xE7\xF5es Sadia', 'Cop\xE9rdia'];
// Graneleiro inteiro e caminhao de racao: so grao, farelo e racao. Adubo, maravalha e farinha de osso contaminam.
// b: carroceria do caminhao inteiro (g graneleiro, f bau); cr: carreta do cavalo; fr: fragilidade; m: multiplicador
const CG = {
    racao: { n: 'Ra\xE7\xE3o a granel', b: 'g', cr: 'racao', de: ['Ra\xE7\xF5es Sadia', 'Ra\xE7\xF5es Sadia', 'Cop\xE9rdia'], pa: [...AV, ...GR], m: 1, fr: 0.3 },
    soja: { n: 'Soja em gr\xE3o', b: 'g', cr: 'gran', de: ['catarina'], pa: ['Cop\xE9rdia', 'Coopercarga'], m: 1.12, fr: 0.3 },
    farinha: { n: 'Farinha de carne e osso', cr: 'gran', de: ['frig'], pa: RA, m: 1.15, fr: 0.3 },
    marav: { n: 'Maravalha para avi\xE1rio', b: 'm', cr: 'gran', de: ['suruvi', 'Madeireira Arauc\xE1ria'], pa: AV, m: 1.2, fr: 0.3 },
    cama: { n: 'Adubo de avi\xE1rio', b: 'm', de: AV, pa: ['guarani', 'sluiz', 'catarina'], m: 1.1, fr: 0.3 },
    trigo: { n: 'Trigo em gr\xE3o', b: 'g', cr: 'gran', de: ['guarani'], pa: ['Cop\xE9rdia', 'Coopercarga'], m: 1.14, fr: 0.3 },
    sorgo: { n: 'Sorgo em gr\xE3o', b: 'g', cr: 'gran', de: ['sluiz'], pa: RA, m: 1.1, fr: 0.3 },
    milho: { n: 'Milho a granel', b: 'g', cr: 'gran', de: ['catarina', 'Coopercarga'], pa: RA, m: 1.12, fr: 0.3 },
    farelo: { n: 'Farelo de soja', b: 'g', cr: 'gran', de: ['Cop\xE9rdia', 'Coopercarga'], pa: ['Ra\xE7\xF5es Sadia', 'Ra\xE7\xF5es Sadia', ...GR], m: 1.05, fr: 0.3 },
    cong: { n: 'Frango congelado', b: 'f', cr: 'fria', de: ['frig', 'sadia'], pa: ['Vila Oper\xE1ria', 'Posto Roda Viva', 'Coopercarga'], m: 1.25, fr: 0.5, pz: 1 },
    embut: { n: 'Presunto e salame', b: 'f', cr: 'fria', de: ['sadia'], pa: ['Coopercarga', 'Vila Oper\xE1ria', 'Posto Roda Viva'], m: 1.35, fr: 0.5, pz: 1 },
    geral: { n: 'Carga fechada', b: 'f', cr: 'fria', de: ['Coopercarga'], pa: ['sadia', 'Cop\xE9rdia', 'Metal\xFArgica Oeste'], m: 1.1, fr: 0.5 },
    adubo: { n: 'Adubo e semente', b: 'm', cr: 'gran', de: ['Cop\xE9rdia'], pa: ['carav', 'guarani', 'catarina', 'sluiz', 'tverm', 'sbras'], m: 1.15, fr: 0.3 },
    matriz: { n: 'Matrizes de su\xEDno', cr: 'porc', de: ['Embrapa Su\xEDnos e Aves'], pa: GR, m: 1.7, fr: 1.4, pz: 1 },
    festa: { n: 'Carne para a festa da linha', b: 'f', de: ['sadia'], pa: ['s:pinhal', 's:carav', 's:guarani', 's:catarina', 's:suruvi'], m: 1.45, fr: 0.6, pz: 1, min: 2, max: 7 },
    pinto: { n: 'Pintinhos de um dia', b: 'p', de: ['Incubat\xF3rio Sadia'], pa: ['Avi\xE1rio Linha S\xE3o Paulo', 'pinhal', 'vitoria', 'outubro'], m: 2.4, fr: 1.6, pz: 1, max: 3 },
    ovos: { n: 'Ovos f\xE9rteis', b: 'p', de: ['Avi\xE1rio Boa Vista', 'Avi\xE1rio Rio do Peixe'], pa: ['Incubat\xF3rio Sadia'], m: 1.9, fr: 1.5, pz: 1, max: 4 },
    saco: { n: 'Ra\xE7\xE3o ensacada', b: 'm', de: RA, pa: [...GR, 'guarani', 'sluiz'], m: 1.1, fr: 0.3 },
    mud: { n: 'Mudan\xE7a', b: 'm', de: ['Vila Oper\xE1ria', 'm:pinhal', 'm:suruvi'], pa: ['m:guarani', 'm:carav', 'm:catarina', 'Vila Oper\xE1ria'], m: 2.2, fr: 1.4, min: 0, max: 3.5 },
    frango: { n: 'Frango vivo', b: 'v', cr: 'frango', de: AV, pa: ['frig', 'frig', 'sadia'], m: 1.4, fr: 1.1, pz: 1 },
    suino: { n: 'Su\xEDnos vivos', cr: 'porc', de: GR, pa: ['frig'], m: 1.3, fr: 1.2, pz: 1 },
    leite: { n: 'Leite cru', cr: 'tanq', de: ['guarani', 'sluiz'], pa: ['Latic\xEDnio Serrano'], m: 1.35, fr: 0.8, pz: 1 },
    tora: { n: 'Madeira serrada', b: 'm', cr: 'gran', de: ['suruvi'], pa: ['Madeireira Arauc\xE1ria'], m: 1.1, fr: 0.3 },
  },
  R = Math.random,
  pick = a => a[(R() * a.length) | 0],
  cl = (v, a, b) => (v < a ? a : v > b ? b : v),
  TROCA = 1500,
  // carrocerias do caminhao inteiro, na ordem de c.gr
  CARR = [
    { b: 'f', n: 'ba\xFA', t: 'Ba\xFA frigor\xEDfico', d: 'Frango congelado, carne e embutidos.' },
    { b: 'g', n: 'graneleiro', t: 'Graneleiro', d: 'S\xF3 ra\xE7\xE3o, gr\xE3os e farelo.' },
    { b: 'v', n: 'frangueiro', t: 'Frangueiro', d: 'Frango vivo, do avi\xE1rio ao frigor\xEDfico.' },
    { b: 'p', n: 'climatizado', t: 'Ba\xFA climatizado', d: 'Pintinhos de um dia e ovos f\xE9rteis. Carga delicada.' },
  ],
  tag = c => c.id + CARR[c.gr || 0].b + 4,
  MECA = 5e4;
export const relo = s => ((s = Math.max(0, Math.round(s))), `${(s / 60) | 0}:${String(s % 60).padStart(2, '0')}`);

export function criaVida(X) {
  const { folha, topo, ev, diz, din, nb, ef, cria, rua } = X,
    ton = v => nb(v, v % 1 ? 1 : 0) + ' t',
    pt = id => rua().ponto(id),
    cam = () => {
      const c = X.C;
      return c && c.dono == 'meu' && T[c.mod] ? T[c.mod] : null;
    },
    novo = () => ({ mec: 0, div: 3e4, parc: 3e3, ate: 4, n: 0, est: 0, ganho: 0, of: [], at: null }),
    nome = c => {
      c.mod == 'm1113b' && (c.nome = 'Mercedes 1113 ' + CARR[c.gr || 0].n);
      c.mod == 'fnm180' && (c.nome = 'FNM 180 ' + CARR[c.gr || 0].n);
      return c;
    };
  // caminhao cansado, mas inteiro: nasce bom e depois envelhece por igual
  function caminhao(mod, q, rust) {
    const c = cria(mod, { q: 0.98, rust });
    for (const k in c.p) c.p[k] = cl(c.p[k] * q * (0.94 + R() * 0.12), 0.45, 1);
    c.gr = mod == 'm1113b' || mod == 'fnm180' ? 1 : 0;
    c.comb = 0.7;
    return nome(c);
  }
  function oferta(key, onde) {
    const g = CG[key],
      k = cam();
    let a = pick(g.de),
      b = pick(g.pa);
    for (let i = 0; i < 9 && (a == b || rua().distancia(pt(a), pt(b)) < 700); i++) ((a = pick(g.de)), (b = pick(g.pa)));
    const A = pt(a),
      B = pt(b),
      km = rua().distancia(A, B) / 1e3,
      vz = rua().distancia(onde, A) / 1e3,
      S = X.S.vida,
      t = Math.round(Math.min(k.t, g.max || 99) * (R() < 0.6 ? 1 : 0.75 + R() * 0.25) * 2) / 2,
      nota = S.n ? S.est / S.n : 4,
      pay = Math.round((t * 240 * g.m * (0.55 + km * 0.22 + vz * 0.07) * (0.88 + nota * 0.03) * (0.94 + R() * 0.12)) / 10) * 10;
    return { c: key, a, b, t, km, pay, prazo: g.pz ? Math.round(((km + vz) * 1e3) / 8.2 + 100) : 0 };
  }
  const serve = (key, c, k) => (k.cav ? !!CG[key].cr : CG[key].b == (k.b || CARR[c.gr || 0].b));
  function sorteia(onde) {
    const V = X.S.vida,
      c = X.C,
      k = cam();
    if (!k) return;
    const L = Object.keys(CG).filter(q => serve(q, c, k) && V.n >= (CG[q].min || 0)),
      o = [];
    let r = [];
    for (let i = 0; i < 80 && o.length < 5; i++) {
      r.length || (r = [...L]);
      const q = oferta(r.splice((R() * r.length) | 0, 1)[0], onde);
      // cada frete sai de um lugar diferente, enquanto houver lugar
      o.some(v => (v.a == q.a && i < (L.length < 4 ? 8 : 30)) || (v.c == q.c && v.a == q.a && v.b == q.b)) || o.push(q);
    }
    // de vez em quando oferecem mais do que o caminhao pode levar
    V.n >= 2 &&
      o.forEach(v => {
        if (v.t < k.t * 0.95 || CG[v.c].max || CG[v.c].pz || R() > 0.4) return;
        const e = Math.max(1, Math.round(k.t * (0.15 + R() * 0.13) * 2) / 2);
        v.pay = Math.round((v.pay * ((v.t + e) / v.t) * 1.15) / 10) * 10;
        ((v.t += e), (v.ex = e));
      });
    ((V.of = o), (V.ofc = tag(c)));
  }
  const ponto = () => (X.naRua() ? { x: rua().pos.X, z: rua().pos.Z } : { x: 17, z: -1 });
  const topoV = () => topo('Vida na Estrada', `${din(X.S.m)} no bolso, ${din(X.S.vida.div)} de d\xEDvida`, X.naRua() ? fechaRua : sem() ? null : X.casa),
    // sem oficina propria: vive na estrada e paga mecanico de fora
    sem = () => !!X.S.vida && !X.S.vida.mec,
    gasto = c => Object.values(c.p).reduce((a, v) => a + Math.max(0, 0.95 - v), 0) + Object.values(c.off).filter(Boolean).length * 1.6,
    saude = c => { const v = Object.entries(c.p).map(([q, x]) => (c.off[q] ? 0 : x)); return v.reduce((a, x) => a + x, 0) / v.length; },
    conserto = c => Math.round((350 + gasto(c) * 420 * Math.sqrt(T[c.mod].p / 42e3)) / 10) * 10,
    rodape = na => {
      if (na || !sem()) return '';
      const S = X.S, c = X.C, bl = X.impede(c);
      return `<div class="sec">Caminh\xE3o e mec\xE2nica</div>${bl ? `<p><b>O caminh\xE3o n\xE3o sai do lugar.</b> ${bl}</p>` : ''}<button class="it" id="vr" style="padding:12px"><div><b>Mec\xE2nico da estrada</b><small>Motor em ${Math.round(saude(c) * 100)}%. Motor, c\xE2mbio e mangueiras. Pneu, lona e \xF3leo ficam na revis\xE3o.${S.m < conserto(c) ? ' O que faltar vira d\xEDvida.' : ''}</small></div><b>${din(conserto(c))}</b></button><button class="it" id="vm" style="padding:12px"><div><b>Comprar a mec\xE2nica</b><small>${S.m < MECA ? `Faltam ${din(MECA - S.m)}.` : 'Voc\xEA j\xE1 tem o dinheiro.'} Conserte o seu e atenda clientes.</small></div><b>${din(MECA)}</b></button><div style="padding-top:10px"><button id="vs" class="l big w">Ajustes e salvar</button></div>`;
    },
    evR = {
      vm: () => mecanica(),
      vs: () => X.ajustes(),
      vr() {
        const S = X.S, c = X.C, v = conserto(c), pg = Math.min(S.m, v);
        if (saude(c) > 0.93 && !X.impede(c)) return diz('O motor est\xE1 em ordem. Guarde o dinheiro.', 4);
        const n = cria(c.mod, { q: 0.95, rust: c.rust });
        for (const q in n.p) n.p[q] = Math.max(0.9, n.p[q]);
        for (const q of ['id', 'nome', 'dono', 'cor', 'corNova', 'placa', 'gr', 'comb', 'rust', 'km', 'lata', 'seed', 'gasto', 'gv']) c[q] !== undefined ? (n[q] = c[q]) : delete n[q];
        ((S.m -= pg), (S.vida.div += v - pg));
        ((n.rl = c.rl), (n.fl = c.fl), (n.ch = c.ch), (n.este = c.este), (n.mg = 1));
        n.qp = Object.fromEntries(Object.entries(c.qp || {}).filter(([q]) => !(q in n.p)));
        n.qo = { ...c.qo };
        (S.carros.splice(S.carros.indexOf(c), 1, n), X.poe(n), X.guarda(), ef('torque'), tela(`<p><b>Caminh\xE3o revisado.</b> ${v > pg ? `${din(v - pg)} foram para a d\xEDvida.` : ''}</p>`));
      },
    };

  function tela(aviso = '') {
    const S = X.S,
      V = S.vida,
      k = cam(),
      na = X.naRua();
    (na ? X.pausa(1) : X.modo('lista'), topoV());
    if (!k) {
      folha('<p>Este ve\xEDculo n\xE3o pega frete. Coloque o seu caminh\xE3o no box, em Menu, Ve\xEDculos.</p><div class="pe"><button id="vl" class="l big w">Loja de caminh\xF5es</button></div>');
      ev({ vl: loja });
      return;
    }
    const c = X.C;
    (!V.at && (!V.of.length || V.ofc != tag(c))) && sorteia(ponto());
    const pct = i => Math.round(X.estrada.estado(c)[i] * 100) + '%';
    const nota = V.n ? nb(V.est / V.n) : 'novo',
      cab = `<div class="ln"><span>${V.div > 0 ? `Parcela de ${din(Math.min(V.parc, V.div))}` : 'D\xEDvida'}</span><b>${V.div > 0 ? (V.ate == 1 ? 'no pr\xF3ximo frete' : `em ${V.ate} fretes`) : 'quitada'}</b></div><div class="ln"><span>${V.n} ${V.n == 1 ? 'frete feito' : 'fretes feitos'}</span><b>nota ${nota}</b></div>`;
    if (V.at) {
      const o = V.at,
        erra = !serve(o.c, c, k);
      folha(
        `${aviso}<h2>${CG[o.c].n}, ${ton(o.t)}</h2><div class="ln"><span>Carregar</span><b>${pt(o.a).n}</b></div><div class="ln"><span>Entregar</span><b>${pt(o.b).n}</b></div><div class="ln"><span>Paga</span><b>${din(o.pay)}</b></div>${o.prazo ? `<div class="ln"><span>Prazo</span><b>${relo(o.prazo - o.tempo)}</b></div>` : ''}<p>${erra ? `<b>O ${c.nome} n\xE3o leva essa carga.</b> Volte para o caminh\xE3o do frete ou desista.` : o.st ? 'A carga j\xE1 est\xE1 no caminh\xE3o.' : 'Ainda falta carregar.'}</p>${na ? '' : `<button class="it" id="vmn" style="padding:12px"><div><b>Conc\xF3rdia de verdade</b><small>Passeio no mapa novo, em constru\xE7\xE3o. Os fretes ainda s\xE3o no mapa de sempre.</small></div></button>`}<button class="it" id="vrv" style="padding:12px"><div><b>Revis\xE3o e contas</b><small>Pneu ${pct(0)}, lona ${pct(1)}, \xF3leo ${pct(2)}</small></div></button>${X.sala.botao()}<div class="pe g2"><button id="vd" class="l big">Desistir</button><button id="vi" class="p big"${erra ? ' disabled' : ''}>${na ? 'Continuar' : 'Pegar a estrada'}</button></div>${rodape(na)}`,
      );
      let s = 0;
      ev({
        ...(na || !sem() ? {} : evR),
        vi: () => (na ? fechaRua() : X.dirigir()),
        amg: () => X.sala.tela(() => tela()),
        vrv: () => X.estrada.revisao(() => tela()),
        vmn: () => X.mapaNovo(),
        vd(e) {
          const multa = Math.round(o.pay * (o.st ? 0.3 : 0.1));
          if (!s) return ((s = 1), (e.textContent = `Multa de ${din(multa)}?`));
          ((S.m -= Math.min(S.m, multa)), rua().descarrega(), (V.at = null), (V.of = []), X.guarda(), tela());
        },
      });
      return;
    }
    folha(
      `${aviso}${cab}${na ? '' : `<button class="it" id="vmn" style="padding:12px"><div><b>Conc\xF3rdia de verdade</b><small>Passeio no mapa novo, em constru\xE7\xE3o. Os fretes ainda s\xE3o no mapa de sempre.</small></div></button>`}<button class="it" id="vrv" style="padding:12px"><div><b>Revis\xE3o e contas</b><small>Pneu ${pct(0)}, lona ${pct(1)}, \xF3leo ${pct(2)}</small></div></button><div class="sec">Fretes para ${c.nome} (at\xE9 ${ton(k.t)})</div>${V.of
        .map((o, i) => {
          const g = CG[o.c];
          return `<button class="it" id="f${i}" style="padding:12px"><div><b>${g.n}, ${ton(o.t)}</b><small>${pt(o.a).n} at\xE9 ${pt(o.b).n}, ${nb(o.km)} km${pt(o.a).terra || pt(o.b).terra ? ', estrada de ch\xE3o' : ''}${o.prazo ? `. Prazo ${relo(o.prazo)}` : ''}${g.fr > 1 ? '. Carga delicada' : ''}${o.ex ? `<br><b style="display:inline;font-size:inherit">${ton(o.ex)} acima do peso.</b> A balan\xE7a multa` : ''}</small></div><b>${din(o.pay)}</b></button>`;
        })
        .join('')}${k.cav || k.b || na ? '' : `<div class="sec">Trocar a carroceria</div>${CARR.map((q, i) => (i == (c.gr || 0) ? '' : `<button class="it" id="vc${i}" style="padding:12px"><div><b>${q.t}</b><small>${q.d}</small></div><b>${din(TROCA)}</b></button>`)).join('')}`}${X.sala.botao()}<div class="pe g2">${na ? '<button id="vf" class="l big w">Rodar sem carga</button>' : `<button id="vl" class="l big">Trocar de caminh\xE3o</button><button id="vq" class="l big"${V.div > 0 ? '' : ' disabled'}>Adiantar parcela</button>`}</div>${rodape(na)}`,
    );
    const h = {
      ...(na || !sem() ? {} : evR),
      vf: fechaRua,
      amg: () => X.sala.tela(() => tela()),
      vrv: () => X.estrada.revisao(() => tela()),
        vmn: () => X.mapaNovo(),
      vl: loja,
      vq() {
        const v = Math.min(V.parc, V.div);
        if (S.m < v) return diz(`Falta dinheiro. A parcela \xE9 de ${din(v)}.`, 3);
        ((S.m -= v), (V.div -= v), (V.ate = 4), X.guarda(), ef('moeda'), diz(V.div > 0 ? 'Parcela paga.' : 'D\xEDvida quitada!', 4), tela());
      },
    };
    CARR.forEach((q, i) => {
      h['vc' + i] = () => {
        if (S.m < TROCA) return diz('Falta dinheiro para trocar a carroceria.', 3);
        ((S.m -= TROCA), (c.gr = i), nome(c), (V.of = []), X.poe(c), X.guarda(), ef('torque'), tela());
      };
    });
    V.of.forEach((o, i) => {
      h['f' + i] = () => {
        ((V.at = { ...o, st: 0, tempo: 0, dano: 0 }), (V.of = []), X.guarda(), ef('encaixa'));
        na ? (fechaRua(), diz(`Carregue em ${pt(o.a).n}. Siga a linha amarela.`, 6)) : X.dirigir();
      };
    });
    ev(h);
  }
  function mecanica() {
    const S = X.S,
      ok = S.m >= MECA;
    (X.modo('lista'), topo('Mec\xE2nica \xE0 venda', `${din(S.m)} no bolso`, () => tela()));
    folha(
      `<h2>${din(MECA)}</h2><p>Oficina completa na beira da estrada, com box, p\xE1tio de carretas e guincho.</p><p>Comprando, voc\xEA conserta o pr\xF3prio caminh\xE3o, atende clientes, compra carros e faz prepara\xE7\xE3o.</p><div class="br"><i style="width:${Math.min(100, (S.m / MECA) * 100)}%;background:var(--vd)"></i></div><div class="pe"><button id="vk" class="p big w"${ok ? '' : ' disabled'}>${ok ? 'Comprar a mec\xE2nica' : `Faltam ${din(MECA - S.m)}`}</button></div>`,
    );
    ev({
      vk() {
        if (S.m < MECA || S.vida.mec) return;
        ((S.m -= MECA), (S.vida.mec = 1), X.guarda(), ef('vitoria'), X.comprou());
      },
    });
  }
  function fechaRua() {
    (folha(''), X.pausa(0));
  }
  function loja() {
    const S = X.S,
      V = S.vida,
      c = X.C,
      k = cam(),
      vale = k ? Math.round((k.p * 0.62) / 100) * 100 : 0;
    (X.modo('lista'), topo('Loja de caminh\xF5es', `${din(S.m)} no bolso`, () => tela()));
    folha(
      `<p>${k ? `O seu ${c.nome} entra na troca por <b>${din(vale)}</b>. ` : ''}D\xEA 30% de entrada e o resto vira d\xEDvida.</p>${Object.keys(T)
        .filter(m => !c || m != c.mod)
        .map(m => {
          const q = T[m],
            en = Math.max(0, q.p * 0.3 - vale),
            tr = V.n < q.n;
          return `<button class="it" id="t_${m}" style="padding:12px"${tr ? ' disabled' : ''}><div><b>${X.nomeDe(m)}</b><small>${q.t} t. ${tr ? `Libera com ${q.n} fretes feitos.` : q.d}</small></div><b>${din(q.p)}${tr ? '' : `<small style="display:block">entrada ${din(en)}</small>`}</b></button>`;
        })
        .join('')}`,
    );
    const h = {};
    let s = '';
    for (const m in T)
      h['t_' + m] = e => {
        const q = T[m],
          en = Math.max(0, q.p * 0.3 - vale);
        if (V.at) return diz('Termine o frete antes de trocar de caminh\xE3o.', 4);
        if (S.m < en) return diz(`Falta ${din(en - S.m)} para a entrada.`, 4);
        if (s != m) return ((s = m), (e.querySelector('small').textContent = 'Toque de novo para fechar o neg\xF3cio.'));
        const novoC = caminhao(m, 0.88, 0.3);
        ((S.m -= en), (V.div += Math.max(0, q.p - vale - en)), (V.parc = Math.max(3e3, Math.ceil(V.div / 12 / 500) * 500)), (V.ate = 4), (V.of = []));
        const i = k ? S.carros.indexOf(c) : -1;
        (i >= 0 ? S.carros.splice(i, 1, novoC) : S.carros.unshift(novoC), (S.ativo = S.carros.indexOf(novoC)), X.poe(novoC), X.guarda(), ef('vitoria'));
        tela(`<p><b>Neg\xF3cio fechado.</b> O ${novoC.nome} \xE9 seu.</p>`);
      };
    ev(h);
  }
  function chegou() {
    const S = X.S,
      V = S.vida,
      o = V.at,
      g = CG[o.c],
      atr = o.prazo ? Math.max(0, o.tempo - o.prazo) : 0,
      bom = 1 - cl(o.dano, 0, 1),
      fa = atr ? cl(0.85 - atr / 400, 0.5, 0.85) : 1,
      paga = Math.round((o.pay * (0.4 + 0.6 * bom) * fa) / 10) * 10,
      est = cl(5 - Math.ceil(o.dano * 8 - 0.25) - (atr ? 1 + (atr > 90) : 0), 1, 5);
    ((S.m += paga), V.n++, (V.est += est), (V.ganho += paga), (V.at = null), (V.of = []));
    let div = '';
    if (V.div > 0 && --V.ate <= 0) {
      const p = Math.min(V.parc, V.div);
      V.ate = 4;
      if (S.m >= p) ((S.m -= p), (V.div -= p), (div = `<div class="ln"><span>Parcela do caminh\xE3o</span><b>- ${din(p)}</b></div>`), V.div <= 0 && (div += '<p><b>D\xEDvida quitada. O caminh\xE3o \xE9 todo seu.</b></p>'));
      else {
        const j = Math.round(p * 0.1);
        ((V.div += j), (div = `<p><b>Faltou dinheiro para a parcela.</b> Entrou ${din(j)} de juros na d\xEDvida.</p>`));
      }
    }
    const conta = X.estrada.fechaFrete(o, paga);
    const lib = Object.keys(T).find(m => T[m].n == V.n);
    (X.guarda(), X.grana(), ef('moeda'));
    tela(
      `<h2>Entregue: ${din(paga)}</h2><p>${'\u2605'.repeat(est)}${'\u2606'.repeat(5 - est)} ${o.dano > 0.03 ? `${Math.round(bom * 100)}% da carga chegou bem.` : 'A carga chegou inteira.'} ${atr ? `Atraso de ${relo(atr)}.` : o.prazo ? 'Dentro do prazo.' : ''}</p>${conta}${div}${lib ? `<p><b>Liberou na loja:</b> ${X.nomeDe(lib)}.</p>` : ''}`,
    );
  }
  return {
    novo,
    sem,
    voltarRua: fechaRua,
    pausar: v => X.pausa(v),
    mecanica,
    caminhao,
    tela,
    chegou,
    CG,
    T,
    get cap() {
      return cam();
    },
    // o que a rua precisa saber da viagem
    viagem() {
      const k = cam();
      if (!X.S.vida || !k) return null;
      return {
        cav: k.cav,
        get sem() {
          return sem();
        },
        get fr() {
          const o = X.S.vida.at;
          return o && serve(o.c, X.C, k) ? o : null;
        },
        cg: o => CG[o.c],
        abre: () => tela(),
        chegou,
        carregou(o) {
          (X.guarda(), diz(`${CG[o.c].n} no caminh\xE3o, ${ton(o.t)}. Agora ele freia mais longe e sobe mais devagar.`, 7));
        },
      };
    },
  };
}

/* Ponte online: carregada so quando alguem abre uma sala. Firebase Realtime Database. */
import { initializeApp } from '@firebase/app';
import { getDatabase, ref, set, get, onDisconnect, onChildAdded, onChildRemoved, onValue, remove, goOnline, goOffline } from '@firebase/database';
let db = null;
const espera = (p, ms) => Promise.race([p, new Promise((_, n) => setTimeout(() => n(new Error('tempo')), ms))]);
window.MRrede = {
  async abre(url) {
    db || (db = getDatabase(initializeApp({ databaseURL: url }), url));
    goOnline(db);
  },
  async conta(sala) {
    const s = await espera(get(ref(db, 'salas/' + sala)), 12000);
    // conta so motorista: o transito usa uma linha propria na sala
    return s.exists() ? Object.values(s.val()).filter(q => q && q.i).length : 0;
  },
  // f: {entrou(id), saiu(id), info(id, i), pos(id, p), voz(id, v), enf(id, e), linha(on)}
  // voz e enfeite dependem das regras novas do banco: sem elas, `extra` fica falso e o resto segue igual
  async entra(sala, id, info, f) {
    const raiz = ref(db, 'salas/' + sala),
      eu = ref(db, 'salas/' + sala + '/' + id),
      ei = ref(db, 'salas/' + sala + '/' + id + '/i'),
      ep = ref(db, 'salas/' + sala + '/' + id + '/p'),
      ev = ref(db, 'salas/' + sala + '/' + id + '/v'),
      ee = ref(db, 'salas/' + sala + '/' + id + '/e'),
      kt = (id[0] == 't' ? 'u' : 't') + id.slice(1),
      et = ref(db, 'salas/' + sala + '/' + kt),
      off = [],
      dele = {};
    let viva = 1,
      tl = 0,
      ult = info,
      uP = '',
      uE = '',
      extra = false;
    off.push(
      onValue(ref(db, '.info/connected'), s => {
        if (!viva) return;
        f.linha(!!s.val());
        if (s.val()) onDisconnect(eu).remove().then(() => viva && set(eu, { i: ult, p: uP })).then(() => viva && extra && set(ee, uE)).catch(() => f.linha(false));
      }),
    );
    await espera(set(eu, { i: info, p: '' }), 12000);
    extra = await espera(set(ev, ''), 6000).then(() => true, () => false);
    off.push(
      onChildAdded(raiz, s => {
        const k = s.key;
        if (k == id || k == kt || dele[k]) return;
        f.entrou(k);
        dele[k] = [onValue(ref(db, 'salas/' + sala + '/' + k + '/i'), v => v.exists() && f.info(k, v.val())), onValue(ref(db, 'salas/' + sala + '/' + k + '/p'), v => f.pos(k, v.val() || ''))];
        let velha = 1; // o que ja estava la quando entrei nao toca
        dele[k].push(onValue(ref(db, 'salas/' + sala + '/' + k + '/v'), v => (velha ? (velha = 0) : f.voz(k, v.val() || ''))), onValue(ref(db, 'salas/' + sala + '/' + k + '/e'), v => f.enf(k, v.val() || '')));
      }),
      onChildRemoved(raiz, s => {
        const k = s.key;
        dele[k] && (dele[k].forEach(q => q()), delete dele[k], f.saiu(k));
      }),
    );
    const erro = () => {};
    return {
      info: i => ((ult = i), set(ei, i).catch(erro)),
      pos: p => ((uP = p), set(ep, p).catch(erro)),
      extra,
      voz: v => extra && set(ev, v).catch(erro),
      // onde estao os carros do transito, para o amigo ver os mesmos
      traf: v => {
        if (!extra) return;
        tl || ((tl = 1), onDisconnect(et).remove().catch(erro));
        set(ref(db, 'salas/' + sala + '/' + kt + '/v'), v).catch(erro);
      },
      enf: e => ((uE = e), extra && set(ee, e).catch(erro)),
      async sai() {
        viva = 0;
        off.forEach(q => q());
        for (const k in dele) dele[k].forEach(q => q());
        tl && remove(et).catch(erro);
        await espera(remove(eu), 4000).catch(erro);
        goOffline(db);
      },
    };
  },
};

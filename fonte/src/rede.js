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
    return s.exists() ? Object.keys(s.val()).length : 0;
  },
  // f: {entrou(id), saiu(id), info(id, i), pos(id, p), linha(on)}
  async entra(sala, id, info, f) {
    const raiz = ref(db, 'salas/' + sala),
      eu = ref(db, 'salas/' + sala + '/' + id),
      ei = ref(db, 'salas/' + sala + '/' + id + '/i'),
      ep = ref(db, 'salas/' + sala + '/' + id + '/p'),
      off = [],
      dele = {};
    let viva = 1,
      ult = info,
      uP = '';
    off.push(
      onValue(ref(db, '.info/connected'), s => {
        if (!viva) return;
        f.linha(!!s.val());
        if (s.val()) onDisconnect(eu).remove().then(() => viva && set(eu, { i: ult, p: uP })).catch(() => f.linha(false));
      }),
    );
    await espera(set(eu, { i: info, p: '' }), 12000);
    off.push(
      onChildAdded(raiz, s => {
        const k = s.key;
        if (k == id || dele[k]) return;
        f.entrou(k);
        dele[k] = [onValue(ref(db, 'salas/' + sala + '/' + k + '/i'), v => v.exists() && f.info(k, v.val())), onValue(ref(db, 'salas/' + sala + '/' + k + '/p'), v => f.pos(k, v.val() || ''))];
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
      async sai() {
        viva = 0;
        off.forEach(q => q());
        for (const k in dele) dele[k].forEach(q => q());
        await espera(remove(eu), 4000).catch(erro);
        goOffline(db);
      },
    };
  },
};

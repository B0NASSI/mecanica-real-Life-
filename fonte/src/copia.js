import { CH, NC, GW } from './lata.js';
import { deflateSync, strToU8, strFromU8, inflateSync } from 'three/examples/jsm/libs/fflate.module.js';

const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+$';
const INV = new Map([...AZ].map((c, i) => [c, i]));
const soma = u => {
  let h = 2166136261;
  for (let i = 0; i < u.length; i++) ((h ^= u[i]), (h = Math.imul(h, 16777619)));
  return (h >>> 0).toString(16).padStart(8, '0');
};
const abre = t => {
  const a = new Uint8Array(CH.length * NC);
  return (
    t
      .split('|')
      .slice(0, CH.length)
      .forEach((l, k) => {
        let i = k * NC;
        const f = i + NC;
        for (let q = 0; q < l.length && i < f;) {
          const v = (l.charCodeAt(q++) - 48) & 15;
          let n = 1;
          for (q < l.length && l.charCodeAt(q) >= 200 && (n = l.charCodeAt(q++) - 200); n-- && i < f;) a[i++] = v;
        }
      }),
    a
  );
};
const fecha = a => {
  let s = '';
  for (let k = 0; k < CH.length; k++) {
    let i = k * NC;
    const f = i + NC;
    for (; i < f;) {
      const v = a[i];
      let n = 1;
      for (; i + n < f && n < 200 && a[i + n] == v;) n++;
      ((s += String.fromCharCode(48 + v) + (n > 1 ? String.fromCharCode(200 + n) : '')), (i += n));
    }
    s += '|';
  }
  return s;
};
function lataria(ls, ent, n) {
  const P = new Float64Array(CH.length * 4096).fill(0.5),
    Q = new Uint8Array(P.length),
    sai = [];
  let a = 0,
    b = 4294967295,
    x = 0,
    p = 0;
  if (ent) for (let i = 0; i < 4; i++) x = x * 256 + (ent[p++] || 0);
  const bit = (c, v) => {
      const m = a + Math.floor((b - a) * Math.min(0.9995, Math.max(5e-4, P[c])));
      for (
        ent && (v = x <= m ? 1 : 0), v ? (b = m) : (a = m + 1), P[c] += (v - P[c]) / (Q[c] + 1.6), Q[c] < 60 && Q[c]++;
        Math.floor(a / 16777216) == Math.floor(b / 16777216);
      )
        (ent || sai.push(Math.floor(b / 16777216)),
          (a = (a % 16777216) * 256),
          (b = (b % 16777216) * 256 + 255),
          ent && (x = (x % 16777216) * 256 + (ent[p++] || 0)));
      return v;
    },
    r = [];
  for (let j = 0; j < n; j++) {
    const l = ent ? new Uint8Array(CH.length * NC) : ls[j];
    for (let k = 0; k < CH.length; k++)
      for (let i = 0; i < NC; i++) {
        const o = k * NC + i,
          e = i % GW ? l[o - 1] : 0,
          c = i >= GW ? l[o - GW] : 0,
          z = (k * 256 + e * 16 + c) * 16;
        let g = 1;
        for (let q = 3; q >= 0; q--) g = g * 2 + bit(z + g, (l[o] >> q) & 1);
        ent && (l[o] = g & 15);
      }
    r.push(l);
  }
  return ent ? r : (sai.push((Math.floor(a / 16777216) + 1) & 255, 0, 0, 0), Uint8Array.from(sai));
}
const curto = (k, v) => (typeof v == 'number' && !Number.isInteger(v) ? Math.round(v * 1e4) / 1e4 : v);
function codifica(o) {
  const ls = [],
    j = deflateSync(
      strToU8(
        JSON.stringify(
          { ...o, carros: o.carros.map(c => (typeof c.lata == 'string' ? (ls.push(abre(c.lata)), { ...c, lata: 1 }) : c)) },
          curto,
        ),
      ),
      { level: 9 },
    ),
    l = lataria(ls, null, ls.length),
    u = new Uint8Array(4 + j.length + l.length),
    r = [];
  (new DataView(u.buffer).setUint32(0, j.length), u.set(j, 4), u.set(l, 4 + j.length));
  for (let i = 0; i < u.length; i += 3) {
    const n = (u[i] << 16) | ((u[i + 1] || 0) << 8) | (u[i + 2] || 0),
      k = Math.min(3, u.length - i);
    r.push(AZ[n >> 18], AZ[(n >> 12) & 63], k > 1 ? AZ[(n >> 6) & 63] : '', k > 2 ? AZ[n & 63] : '');
  }
  return `MR1:${r.join('')}:${soma(u)}`;
}
const limpa = (v, k) =>
  typeof v == 'string'
    ? k == 'lata'
      ? v
      : v.replace(/[<>"]/g, '')
    : Array.isArray(v)
      ? v.map(x => limpa(x))
      : v && typeof v == 'object'
        ? Object.fromEntries(
            Object.entries(v)
              .filter(([k2]) => /^[\w#.:\- ]*$/.test(k2) && k2 != '__proto__')
              .map(([k2, x]) => [k2, limpa(x, k2)]),
          )
        : v;
function decodifica(txt, carros) {
  const t = String(txt || '').replace(/\s+/g, ''),
    m = t.match(/MR1:([A-Za-z0-9+$]+)(?::([0-9a-f]{8}))?/);
  if (!t) return { e: 'Cole o c\xF3digo primeiro.' };
  if (!m) return { e: 'Isso n\xE3o \xE9 um c\xF3digo da Mec\xE2nica Real. Ele come\xE7a com MR1:' };
  if (!m[2]) return { e: 'Falta um peda\xE7o no fim do c\xF3digo. Copie de novo at\xE9 a \xFAltima letra.' };
  try {
    const a = m[1],
      u = new Uint8Array(Math.floor((a.length * 3) / 4));
    let q = 0;
    for (let i = 0; i < a.length; i += 4) {
      const g = j => INV.get(a[i + j]) || 0,
        n = (g(0) << 18) | (g(1) << 12) | (g(2) << 6) | g(3);
      for (const s2 of [16, 8, 0]) q < u.length && (u[q++] = (n >> s2) & 255);
    }
    if (soma(u) != m[2]) throw 0;
    const jl = new DataView(u.buffer).getUint32(0),
      s = limpa(JSON.parse(strFromU8(inflateSync(u.subarray(4, 4 + jl)))));
    if (!Number.isFinite(s.m) || ![s.carros, s.fila, s.anun].every(l => Array.isArray(l) && l.every(c => c && carros[c.mod] && c.p)))
      throw 0;
    const cl = s.carros.filter(c => c.lata === 1);
    return (
      cl.length && lataria(null, u.subarray(4 + jl), cl.length).forEach((l, i) => (cl[i].lata = fecha(l))),
      (s.ativo = Math.max(0, Math.min(s.ativo | 0, s.carros.length - 1))),
      { s }
    );
  } catch {
    return { e: 'O c\xF3digo est\xE1 incompleto ou foi alterado. Copie de novo, do come\xE7o ao fim.' };
  }
}
function criaCopia(X) {
  let { folha: folha, topo: topo, ev: ev, diz: diz, din: din, ef: ef } = X,
    $ = i => document.getElementById(i),
    qt = (n, a, b) => `${n} ${n == 1 ? a : b}`,
    resumo = s => `${s.vida ? 'Vida na Estrada' : s.livre ? 'Modo livre' : 'Carreira'}, ${qt(s.carros.length, 'carro', 'carros')}, ${din(s.m)}`,
    nome = () => {
      let d = new Date(),
        z = n => String(n).padStart(2, '0');
      return `mecanica-real-${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}-${z(d.getHours())}h${z(d.getMinutes())}.txt`;
    };
  function manual(t, cod) {
    ((t.hidden = !1), (t.value = cod), t.focus(), t.select());
    try {
      return (t.setSelectionRange(0, cod.length), document.execCommand('copy'));
    } catch {
      return !1;
    }
  }
  function salvar(volta) {
    (X.modo('lista'), X.guarda());
    let S = X.S,
      cod = codifica(X.pacote());
    (topo('Salvar e carregar', resumo(S), volta),
      folha(
        '<h2>Salvar</h2><p>O c\xF3digo guarda tudo: dinheiro, carros, pe\xE7as e clientes. Cole nas Notas do celular. Ele vale para este momento, ent\xE3o copie um novo quando jogar mais.</p><button id="cc" class="p" style="width:100%">Copiar c\xF3digo</button><button id="ca" class="l" style="width:100%;margin-top:8px">Guardar em arquivo</button><textarea id="ct" class="cod" readonly hidden></textarea><hr><h2>Carregar</h2><p>J\xE1 tem um c\xF3digo ou arquivo guardado?</p><button id="cl" class="a" style="width:100%">Carregar jogo</button>',
      ));
    let ok = () => {
        (ef('torque'), diz(`C\xF3digo copiado, ${cod.length.toLocaleString('pt-BR')} letras. Agora cole nas Notas.`, 6));
      },
      ruim = () => {
        manual($('ct'), cod) ? ok() : diz('Segure o texto, toque em Selecionar tudo e em Copiar.', 7);
      };
    ev({
      cc() {
        navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(cod).then(ok, ruim) : ruim();
      },
      async ca() {
        let f = new File([cod], nome(), { type: 'text/plain' });
        try {
          if (navigator.canShare && navigator.canShare({ files: [f] })) {
            (await navigator.share({ files: [f] }), diz('Arquivo pronto.', 3));
            return;
          }
        } catch (e) {
          if (e && e.name == 'AbortError') return;
        }
        (manual($('ct'), cod), diz('Aqui n\xE3o d\xE1 para gerar o arquivo. Copie o texto e guarde nas Notas.', 6));
      },
      cl: () => carregar(() => salvar(volta)),
    });
  }
  function carregar(volta) {
    (X.modo('lista'), topo('Carregar jogo', '', volta));
    let an = X.anterior();
    folha(
      `<p>Cole o c\xF3digo que voc\xEA guardou ou escolha o arquivo.</p><div class="g2"><button id="co">Colar c\xF3digo</button><button id="cq">Escolher arquivo</button></div><textarea id="ct" class="cod" placeholder="MR1:..." autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false"></textarea><input id="ci" type="file" accept=".txt,text/plain" hidden><p id="cr" style="margin:8px 0" aria-live="polite">&nbsp;</p>${an ? `<button id="cd" class="l" style="width:100%">Voltar para o jogo de antes</button><p style="margin-top:6px">${resumo(an)}</p>` : ''}<button id="cg" class="p big" style="width:100%" disabled>Carregar</button>`,
    );
    let s = null,
      sure = 0,
      t = $('ct'),
      r = $('cr'),
      g = $('cg'),
      ve = () => {
        ((sure = 0), (g.textContent = 'Carregar'));
        let d = decodifica(t.value, X.carros);
        ((s = d.s || null),
          (r.className = s ? 'ok' : 'no'),
          (r.textContent = s ? `C\xF3digo certo: ${resumo(s)}` : t.value.trim() ? d.e : ''),
          (g.disabled = !s));
      };
    ((t.oninput = ve),
      ($('ci').onchange = async e => {
        let f = e.target.files[0];
        if (f) {
          if (f.size > 3e6) {
            diz('Esse arquivo n\xE3o \xE9 do jogo.', 4);
            return;
          }
          ((t.value = await f.text()), (e.target.value = ''), ve());
        }
      }),
      ev({
        async co() {
          try {
            ((t.value = await navigator.clipboard.readText()), ve());
          } catch {
            (t.focus(), diz('Segure o dedo na caixa e toque em Colar.', 5));
          }
        },
        cq() {
          $('ci').click();
        },
        cg() {
          if (s) {
            if (!sure && X.tem(s)) {
              ((sure = 1), (g.textContent = 'Toque de novo para trocar o jogo atual'));
              return;
            }
            X.usa(s);
          }
        },
        cd() {
          X.usa(an);
        },
      }));
  }
  return { salvar: salvar, carregar: carregar };
}

export { criaCopia, codifica, decodifica };

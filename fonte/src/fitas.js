import { unzipSync } from 'three/examples/jsm/libs/fflate.module.js';

const k_gE = unzipSync;
let k_yL = /\.(mp3|m4a|aac|wav|ogg|flac|mp4)$/i;
let k_vE = t => t.split(/[\\/]/).pop();
let k_bE = t => k_yL.test(t) && !/^(\._|\.)/.test(k_vE(t)) && !/__MACOSX/.test(t);
// o abridor de .rar pesa bastante e quase ninguem usa: so baixa quando precisar
const abridorRar = () =>
  window.MRRAR
    ? Promise.resolve(window.MRRAR)
    : new Promise((ok, ruim) => {
        const e = document.createElement('script');
        ((e.src = 'rar.js?v=1'), (e.onload = () => ok(window.MRRAR)), (e.onerror = ruim), document.head.append(e));
      });
async function abreCompactado(t) {
  let e = new Uint8Array(t),
    n = e[0] == 82 && e[1] == 97 && e[2] == 114 && e[3] == 33,
    a = e[0] == 80 && e[1] == 75;
  if (!n && !a) return null;
  let i;
  if (n) {
    const { UNRAR_WASM, k_cE } = await abridorRar();
    let r = UNRAR_WASM.buffer.slice(UNRAR_WASM.byteOffset, UNRAR_WASM.byteOffset + UNRAR_WASM.byteLength);
    i = [...(await k_cE({ data: t, wasmBinary: r })).extract({ files: c => !c.flags.directory && k_bE(c.name) }).files]
      .filter(c => c.extraction && c.extraction.length)
      .map(c => [c.fileHeader.name, c.extraction]);
  } else i = Object.entries(k_gE(e, { filter: r => k_bE(r.name) }));
  return i
    .sort((r, o) => r[0].localeCompare(o[0], 'pt', { numeric: !0 }))
    .map(([r, o]) => ({ nome: k_vE(r), dados: o.buffer.slice(o.byteOffset, o.byteOffset + o.byteLength) }));
}
let k_kc = Math.PI;

export { k_kc, abreCompactado };

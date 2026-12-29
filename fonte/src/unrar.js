

let LeitorUnrar = class {
  constructor(e) {
    ((this.buffers = []), (this.pos = 0), (this.size = 0), e && (this.buffers.push(e), (this.size = e.byteLength), (this.pos = 0)));
  }
  read(e) {
    if ((this.flatten(), e + this.pos > this.size)) return null;
    let n = this.pos;
    return ((this.pos += e), this.buffers[0].slice(n, this.pos));
  }
  readAll() {
    return (this.flatten(), this.buffers[0] || new Uint8Array());
  }
  write(e) {
    return (this.buffers.push(e), (this.size += e.byteLength), (this.pos += e.byteLength), !0);
  }
  tell() {
    return this.pos;
  }
  seek(e, n) {
    let a = this.pos;
    return (n === 'SET' ? (a = e) : n === 'CUR' ? (a += e) : (a = this.size - e), a < 0 || a > this.size ? !1 : ((this.pos = a), !0));
  }
  flatten() {
    if (this.buffers.length <= 1) return;
    let e = new Uint8Array(this.size),
      n = 0;
    for (let a of this.buffers) (e.set(a, n), (n += a.byteLength));
    this.buffers = [e];
  }
};
let k_tL = {
  0: 'ERAR_SUCCESS',
  10: 'ERAR_END_ARCHIVE',
  11: 'ERAR_NO_MEMORY',
  12: 'ERAR_BAD_DATA',
  13: 'ERAR_BAD_ARCHIVE',
  14: 'ERAR_UNKNOWN_FORMAT',
  15: 'ERAR_EOPEN',
  16: 'ERAR_ECREATE',
  17: 'ERAR_ECLOSE',
  18: 'ERAR_EREAD',
  19: 'ERAR_EWRITE',
  20: 'ERAR_SMALL_BUF',
  21: 'ERAR_UNKNOWN',
  22: 'ERAR_MISSING_PASSWORD',
  23: 'ERAR_EREFERENCE',
  24: 'ERAR_BAD_PASSWORD',
};
let k_nL = {
  ERAR_NO_MEMORY: 'Not enough memory',
  ERAR_BAD_DATA: 'Archive header or data are damaged',
  ERAR_BAD_ARCHIVE: 'File is not RAR archive',
  ERAR_UNKNOWN_FORMAT: 'Unknown archive format',
  ERAR_EOPEN: 'File open error',
  ERAR_ECREATE: 'File create error',
  ERAR_ECLOSE: 'File close error',
  ERAR_EREAD: 'File read error',
  ERAR_EWRITE: 'File write error',
  ERAR_SMALL_BUF: 'Buffer for archive comment is too small, comment truncated',
  ERAR_UNKNOWN: 'Unknown error',
  ERAR_MISSING_PASSWORD: 'Password for encrypted file or header is not specified',
  ERAR_EREFERENCE: 'Cannot open file source for reference record',
  ERAR_BAD_PASSWORD: 'Wrong password is specified',
};
let k_wv = class extends Error {
  constructor(e, n, a) {
    (super(n), (this.reason = e), (this.file = a));
  }
};
let k_u6 = class {
  constructor(e, n = '') {
    ((this.unrar = e), (this._password = n), (this._archive = null));
  }
  getFileList() {
    let e = this.openArc(!0);
    function* n() {
      for (;;) {
        let a = this.processNextFile(() => !0);
        if (a === 'ERAR_END_ARCHIVE') break;
        yield a.fileHeader;
      }
      this.closeArc();
    }
    return { arcHeader: e, fileHeaders: n.call(this) };
  }
  extract({ files: e, password: n } = {}) {
    let a = this.openArc(!1, n);
    function* i() {
      let r = 0;
      for (;;) {
        let o = () => !1;
        if (Array.isArray(e)) {
          if (r === e.length) break;
          o = ({ name: c }) => !e.includes(c);
        } else e && (o = c => !e(c));
        let s = this.processNextFile(o);
        if (s === 'ERAR_END_ARCHIVE') break;
        s.extraction !== 'skipped' && (r++, yield { fileHeader: s.fileHeader });
      }
      this.closeArc();
    }
    return { arcHeader: a, files: i.call(this) };
  }
  fileCreated(e) {}
  close(e) {
    this.closeFile(e);
  }
  openArc(e, n) {
    this._archive = new this.unrar.RarArchive();
    let a = this._archive.open(this._filePath, n || this._password, e);
    if (a.state.errCode !== 0) throw this.getFailException(a.state.errCode, a.state.errType);
    return {
      comment: a.comment,
      flags: {
        volume: (a.flags & 1) !== 0,
        lock: (a.flags & 4) !== 0,
        solid: (a.flags & 8) !== 0,
        authInfo: (a.flags & 32) !== 0,
        recoveryRecord: (a.flags & 64) !== 0,
        headerEncrypted: (a.flags & 128) !== 0,
      },
    };
  }
  processNextFile(e) {
    function n(c) {
      let l = [5, 6, 5, 5, 4, 7],
        d = [];
      for (let f of l) (d.push(c & ((1 << f) - 1)), (c >>= f));
      d = d.reverse();
      let u = f => (f < 10 ? '0' + f : '' + f);
      return `${1980 + d[0]}-${u(d[1])}-${u(d[2])}T${u(d[3])}:${u(d[4])}:${u(d[5] * 2)}.000`;
    }
    function a(c) {
      return { 48: 'Storing', 49: 'Fastest', 50: 'Fast', 51: 'Normal', 52: 'Good', 53: 'Best' }[c] || 'Unknown';
    }
    let i = this._archive.getFileHeader();
    if (i.state.errCode === 10) return 'ERAR_END_ARCHIVE';
    if (i.state.errCode !== 0) throw this.getFailException(i.state.errCode, i.state.errType);
    let r = {
        name: i.name,
        flags: { encrypted: (i.flags & 4) !== 0, solid: (i.flags & 16) !== 0, directory: (i.flags & 32) !== 0 },
        packSize: i.packSize,
        unpSize: i.unpSize,
        crc: i.crc,
        time: n(i.time),
        unpVer: `${Math.floor(i.unpVer / 10)}.${i.unpVer % 10}`,
        method: a(i.method),
        comment: i.comment,
      },
      o = e(r),
      s = this._archive.readFile(o);
    if (s.errCode !== 0) throw this.getFailException(s.errCode, s.errType, r.name);
    return { fileHeader: r, extraction: o ? 'skipped' : 'extracted' };
  }
  closeArc() {
    (this._archive.delete(), (this._archive = null));
  }
  getFailException(e, n, a) {
    let i = k_tL[e];
    return (this.closeArc(), new k_wv(i, k_nL[i], a));
  }
};
let k_h6 = class extends k_u6 {
  constructor(e, n, a) {
    (super(e, a), (this.dataFiles = {}), (this.dataFileMap = {}), (this.currentFd = 1));
    let i = { file: new LeitorUnrar(new Uint8Array(n)), fd: this.currentFd++ };
    ((this._filePath = '_defaultUnrarJS_.rar'), (this.dataFiles[this._filePath] = i), (this.dataFileMap[i.fd] = this._filePath));
  }
  extract(e = {}) {
    let { arcHeader: n, files: a } = super.extract(e);
    function* i() {
      for (let r of a)
        (r.fileHeader.flags.directory || (r.extraction = this.dataFiles[this.getExtractedFileName(r.fileHeader.name)].file.readAll()),
          yield r);
    }
    return { arcHeader: n, files: i.call(this) };
  }
  getExtractedFileName(e) {
    return `*Extracted*/${e}`;
  }
  open(e) {
    let n = this.dataFiles[e];
    return n ? n.fd : 0;
  }
  create(e) {
    let n = this.currentFd++;
    return (
      (this.dataFiles[this.getExtractedFileName(e)] = { file: new LeitorUnrar(), fd: this.currentFd++ }),
      (this.dataFileMap[n] = this.getExtractedFileName(e)),
      n
    );
  }
  closeFile(e) {
    let n = this.dataFiles[this.dataFileMap[e]];
    n && n.file.seek(0, 'SET');
  }
  read(e, n, a) {
    let i = this.dataFiles[this.dataFileMap[e]];
    if (!i) return -1;
    let r = i.file.read(a);
    return r === null ? -1 : (this.unrar.HEAPU8.set(r, n), r.byteLength);
  }
  write(e, n, a) {
    let i = this.dataFiles[this.dataFileMap[e]];
    return i ? (i.file.write(this.unrar.HEAPU8.slice(n, n + a)), !0) : !1;
  }
  tell(e) {
    let n = this.dataFiles[this.dataFileMap[e]];
    return n ? n.file.tell() : -1;
  }
  seek(e, n, a) {
    let i = this.dataFiles[this.dataFileMap[e]];
    return i ? i.file.seek(n, a) : !1;
  }
};
let moduloUnrar = (() => {
  var t = typeof document < 'u' && document.currentScript ? document.currentScript.src : void 0;
  return function (n) {
    n = n || {};
    var n = typeof n < 'u' ? n : {},
      a,
      i;
    n.ready = new Promise(function (he, le) {
      ((a = he), (i = le));
    });
    var r = Object.assign({}, n),
      o = [],
      s = './this.program',
      c = (he, le) => {
        throw le;
      },
      l = typeof window == 'object',
      d = typeof importScripts == 'function',
      u = typeof process == 'object' && typeof process.versions == 'object' && typeof process.versions.node == 'string',
      f = '';
    function m(he) {
      return n.locateFile ? n.locateFile(he, f) : f + he;
    }
    var h, p, A, g;
    (l || d) &&
      (d ? (f = self.location.href) : typeof document < 'u' && document.currentScript && (f = document.currentScript.src),
      t && (f = t),
      f.indexOf('blob:') !== 0 ? (f = f.substr(0, f.replace(/[?#].*/, '').lastIndexOf('/') + 1)) : (f = ''),
      (h = he => {
        var le = new XMLHttpRequest();
        return (le.open('GET', he, !1), le.send(null), le.responseText);
      }),
      d &&
        (A = he => {
          var le = new XMLHttpRequest();
          return (le.open('GET', he, !1), (le.responseType = 'arraybuffer'), le.send(null), new Uint8Array(le.response));
        }),
      (p = (he, le, Ge) => {
        var nt = new XMLHttpRequest();
        (nt.open('GET', he, !0),
          (nt.responseType = 'arraybuffer'),
          (nt.onload = () => {
            if (nt.status == 200 || (nt.status == 0 && nt.response)) {
              le(nt.response);
              return;
            }
            Ge();
          }),
          (nt.onerror = Ge),
          nt.send(null));
      }),
      (g = he => (document.title = he)));
    var b = n.print || console.log.bind(console),
      _ = n.printErr || console.warn.bind(console);
    (Object.assign(n, r), (r = null), n.arguments && (o = n.arguments), n.thisProgram && (s = n.thisProgram), n.quit && (c = n.quit));
    var x = 0,
      M = he => {
        x = he;
      },
      y = () => x,
      v;
    n.wasmBinary && (v = n.wasmBinary);
    var T = n.noExitRuntime || !0;
    typeof WebAssembly != 'object' && Ye('no native wasm support detected');
    var S,
      E = !1,
      R;
    function j(he, le) {
      he || Ye(le);
    }
    var C = typeof TextDecoder < 'u' ? new TextDecoder('utf8') : void 0;
    function N(he, le, Ge) {
      for (var nt = le + Ge, ht = le; he[ht] && !(ht >= nt);) ++ht;
      if (ht - le > 16 && he.buffer && C) return C.decode(he.subarray(le, ht));
      for (var Tt = ''; le < ht;) {
        var Ct = he[le++];
        if (!(Ct & 128)) {
          Tt += String.fromCharCode(Ct);
          continue;
        }
        var wt = he[le++] & 63;
        if ((Ct & 224) == 192) {
          Tt += String.fromCharCode(((Ct & 31) << 6) | wt);
          continue;
        }
        var Ot = he[le++] & 63;
        if (
          ((Ct & 240) == 224
            ? (Ct = ((Ct & 15) << 12) | (wt << 6) | Ot)
            : (Ct = ((Ct & 7) << 18) | (wt << 12) | (Ot << 6) | (he[le++] & 63)),
          Ct < 65536)
        )
          Tt += String.fromCharCode(Ct);
        else {
          var hn = Ct - 65536;
          Tt += String.fromCharCode(55296 | (hn >> 10), 56320 | (hn & 1023));
        }
      }
      return Tt;
    }
    function O(he, le) {
      return he ? N(I, he, le) : '';
    }
    function ne(he, le, Ge, nt) {
      if (!(nt > 0)) return 0;
      for (var ht = Ge, Tt = Ge + nt - 1, Ct = 0; Ct < he.length; ++Ct) {
        var wt = he.charCodeAt(Ct);
        if (wt >= 55296 && wt <= 57343) {
          var Ot = he.charCodeAt(++Ct);
          wt = (65536 + ((wt & 1023) << 10)) | (Ot & 1023);
        }
        if (wt <= 127) {
          if (Ge >= Tt) break;
          le[Ge++] = wt;
        } else if (wt <= 2047) {
          if (Ge + 1 >= Tt) break;
          ((le[Ge++] = 192 | (wt >> 6)), (le[Ge++] = 128 | (wt & 63)));
        } else if (wt <= 65535) {
          if (Ge + 2 >= Tt) break;
          ((le[Ge++] = 224 | (wt >> 12)), (le[Ge++] = 128 | ((wt >> 6) & 63)), (le[Ge++] = 128 | (wt & 63)));
        } else {
          if (Ge + 3 >= Tt) break;
          ((le[Ge++] = 240 | (wt >> 18)),
            (le[Ge++] = 128 | ((wt >> 12) & 63)),
            (le[Ge++] = 128 | ((wt >> 6) & 63)),
            (le[Ge++] = 128 | (wt & 63)));
        }
      }
      return ((le[Ge] = 0), Ge - ht);
    }
    function Q(he, le, Ge) {
      return ne(he, I, le, Ge);
    }
    function X(he) {
      for (var le = 0, Ge = 0; Ge < he.length; ++Ge) {
        var nt = he.charCodeAt(Ge);
        (nt >= 55296 && nt <= 57343 && (nt = (65536 + ((nt & 1023) << 10)) | (he.charCodeAt(++Ge) & 1023)),
          nt <= 127 ? ++le : nt <= 2047 ? (le += 2) : nt <= 65535 ? (le += 3) : (le += 4));
      }
      return le;
    }
    var re = typeof TextDecoder < 'u' ? new TextDecoder('utf-16le') : void 0;
    function Ae(he, le) {
      for (var Ge = he, nt = Ge >> 1, ht = nt + le / 2; !(nt >= ht) && U[nt];) ++nt;
      if (((Ge = nt << 1), Ge - he > 32 && re)) return re.decode(I.subarray(he, Ge));
      for (var Tt = '', Ct = 0; !(Ct >= le / 2); ++Ct) {
        var wt = w[(he + Ct * 2) >> 1];
        if (wt == 0) break;
        Tt += String.fromCharCode(wt);
      }
      return Tt;
    }
    function Me(he, le, Ge) {
      if ((Ge === void 0 && (Ge = 2147483647), Ge < 2)) return 0;
      Ge -= 2;
      for (var nt = le, ht = Ge < he.length * 2 ? Ge / 2 : he.length, Tt = 0; Tt < ht; ++Tt) {
        var Ct = he.charCodeAt(Tt);
        ((w[le >> 1] = Ct), (le += 2));
      }
      return ((w[le >> 1] = 0), le - nt);
    }
    function oe(he) {
      return he.length * 2;
    }
    function ve(he, le) {
      for (var Ge = 0, nt = ''; !(Ge >= le / 4);) {
        var ht = V[(he + Ge * 4) >> 2];
        if (ht == 0) break;
        if ((++Ge, ht >= 65536)) {
          var Tt = ht - 65536;
          nt += String.fromCharCode(55296 | (Tt >> 10), 56320 | (Tt & 1023));
        } else nt += String.fromCharCode(ht);
      }
      return nt;
    }
    function G(he, le, Ge) {
      if ((Ge === void 0 && (Ge = 2147483647), Ge < 4)) return 0;
      for (var nt = le, ht = nt + Ge - 4, Tt = 0; Tt < he.length; ++Tt) {
        var Ct = he.charCodeAt(Tt);
        if (Ct >= 55296 && Ct <= 57343) {
          var wt = he.charCodeAt(++Tt);
          Ct = (65536 + ((Ct & 1023) << 10)) | (wt & 1023);
        }
        if (((V[le >> 2] = Ct), (le += 4), le + 4 > ht)) break;
      }
      return ((V[le >> 2] = 0), le - nt);
    }
    function $(he) {
      for (var le = 0, Ge = 0; Ge < he.length; ++Ge) {
        var nt = he.charCodeAt(Ge);
        (nt >= 55296 && nt <= 57343 && ++Ge, (le += 4));
      }
      return le;
    }
    function me(he) {
      var le = X(he) + 1,
        Ge = uh(le);
      return (Ge && ne(he, P, Ge, le), Ge);
    }
    function Z(he, le, Ge) {
      for (var nt = 0; nt < he.length; ++nt) P[le++ >> 0] = he.charCodeAt(nt);
      Ge || (P[le >> 0] = 0);
    }
    var F, P, I, w, U, V, k, q, K;
    function Y(he) {
      ((F = he),
        (n.HEAP8 = P = new Int8Array(he)),
        (n.HEAP16 = w = new Int16Array(he)),
        (n.HEAP32 = V = new Int32Array(he)),
        (n.HEAPU8 = I = new Uint8Array(he)),
        (n.HEAPU16 = U = new Uint16Array(he)),
        (n.HEAPU32 = k = new Uint32Array(he)),
        (n.HEAPF32 = q = new Float32Array(he)),
        (n.HEAPF64 = K = new Float64Array(he)));
    }
    var fe = n.INITIAL_MEMORY || 16777216,
      J,
      de = [],
      Te = [],
      ze = [],
      rt = !1;
    function Ee() {
      if (n.preRun) for (typeof n.preRun == 'function' && (n.preRun = [n.preRun]); n.preRun.length;) He(n.preRun.shift());
      D(de);
    }
    function pe() {
      ((rt = !0), D(Te));
    }
    function Ue() {
      if (n.postRun) for (typeof n.postRun == 'function' && (n.postRun = [n.postRun]); n.postRun.length;) Ne(n.postRun.shift());
      D(ze);
    }
    function He(he) {
      de.unshift(he);
    }
    function Ve(he) {
      Te.unshift(he);
    }
    function Ne(he) {
      ze.unshift(he);
    }
    var Qe = 0,
      et = null,
      ue = null;
    function te(he) {
      (Qe++, n.monitorRunDependencies && n.monitorRunDependencies(Qe));
    }
    function Oe(he) {
      if (
        (Qe--, n.monitorRunDependencies && n.monitorRunDependencies(Qe), Qe == 0 && (et !== null && (clearInterval(et), (et = null)), ue))
      ) {
        var le = ue;
        ((ue = null), le());
      }
    }
    function Ye(he) {
      (n.onAbort && n.onAbort(he),
        (he = 'Aborted(' + he + ')'),
        _(he),
        (E = !0),
        (R = 1),
        (he += '. Build with -sASSERTIONS for more info.'));
      var le = new WebAssembly.RuntimeError(he);
      throw (i(le), le);
    }
    var H = 'data:application/octet-stream;base64,';
    function B(he) {
      return he.startsWith(H);
    }
    function xe(he) {
      return he.startsWith('file://');
    }
    var Re;
    ((Re = 'unrar.wasm'), B(Re) || (Re = m(Re)));
    function ge(he) {
      try {
        if (he == Re && v) return new Uint8Array(v);
        if (A) return A(he);
        throw 'both async and sync fetching of the wasm failed';
      } catch (le) {
        Ye(le);
      }
    }
    function Pe() {
      if (!v && (l || d)) {
        if (typeof fetch == 'function' && !xe(Re))
          return fetch(Re, { credentials: 'same-origin' })
            .then(function (he) {
              if (!he.ok) throw "failed to load wasm binary file at '" + Re + "'";
              return he.arrayBuffer();
            })
            .catch(function () {
              return ge(Re);
            });
        if (p)
          return new Promise(function (he, le) {
            p(
              Re,
              function (Ge) {
                he(new Uint8Array(Ge));
              },
              le,
            );
          });
      }
      return Promise.resolve().then(function () {
        return ge(Re);
      });
    }
    function _e() {
      var he = { a: F7 };
      function le(Ct, wt) {
        var Ot = Ct.exports;
        ((n.asm = Ot), (S = n.asm.ka), Y(S.buffer), (J = n.asm.oa), Ve(n.asm.la), Oe('wasm-instantiate'));
      }
      te('wasm-instantiate');
      function Ge(Ct) {
        le(Ct.instance);
      }
      function nt(Ct) {
        return Pe()
          .then(function (wt) {
            return WebAssembly.instantiate(wt, he);
          })
          .then(function (wt) {
            return wt;
          })
          .then(Ct, function (wt) {
            (_('failed to asynchronously prepare wasm: ' + wt), Ye(wt));
          });
      }
      function ht() {
        return !v && typeof WebAssembly.instantiateStreaming == 'function' && !B(Re) && !xe(Re) && typeof fetch == 'function'
          ? fetch(Re, { credentials: 'same-origin' }).then(function (Ct) {
              var wt = WebAssembly.instantiateStreaming(Ct, he);
              return wt.then(Ge, function (Ot) {
                return (_('wasm streaming compile failed: ' + Ot), _('falling back to ArrayBuffer instantiation'), nt(Ge));
              });
            })
          : nt(Ge);
      }
      if (n.instantiateWasm)
        try {
          var Tt = n.instantiateWasm(he, le);
          return Tt;
        } catch (Ct) {
          return (_('Module.instantiateWasm callback failed with error: ' + Ct), !1);
        }
      return (ht().catch(i), {});
    }
    function D(he) {
      for (; he.length > 0;) {
        var le = he.shift();
        if (typeof le == 'function') {
          le(n);
          continue;
        }
        var Ge = le.func;
        typeof Ge == 'number' ? (le.arg === void 0 ? ie(Ge)() : ie(Ge)(le.arg)) : Ge(le.arg === void 0 ? null : le.arg);
      }
    }
    var Se = [];
    function ie(he) {
      var le = Se[he];
      return (le || (he >= Se.length && (Se.length = he + 1), (Se[he] = le = J.get(he))), le);
    }
    function ce(he) {
      return uh(he + 24) + 24;
    }
    var W = [];
    function z(he) {
      he.add_ref();
    }
    var ye = 0;
    function be(he) {
      var le = new Ze(he);
      return (le.get_caught() || (le.set_caught(!0), ye--), le.set_rethrown(!1), W.push(le), z(le), le.get_exception_ptr());
    }
    var Fe = 0;
    function Ze(he) {
      ((this.excPtr = he),
        (this.ptr = he - 24),
        (this.set_type = function (le) {
          k[(this.ptr + 4) >> 2] = le;
        }),
        (this.get_type = function () {
          return k[(this.ptr + 4) >> 2];
        }),
        (this.set_destructor = function (le) {
          k[(this.ptr + 8) >> 2] = le;
        }),
        (this.get_destructor = function () {
          return k[(this.ptr + 8) >> 2];
        }),
        (this.set_refcount = function (le) {
          V[this.ptr >> 2] = le;
        }),
        (this.set_caught = function (le) {
          ((le = le ? 1 : 0), (P[(this.ptr + 12) >> 0] = le));
        }),
        (this.get_caught = function () {
          return P[(this.ptr + 12) >> 0] != 0;
        }),
        (this.set_rethrown = function (le) {
          ((le = le ? 1 : 0), (P[(this.ptr + 13) >> 0] = le));
        }),
        (this.get_rethrown = function () {
          return P[(this.ptr + 13) >> 0] != 0;
        }),
        (this.init = function (le, Ge) {
          (this.set_adjusted_ptr(0),
            this.set_type(le),
            this.set_destructor(Ge),
            this.set_refcount(0),
            this.set_caught(!1),
            this.set_rethrown(!1));
        }),
        (this.add_ref = function () {
          var le = V[this.ptr >> 2];
          V[this.ptr >> 2] = le + 1;
        }),
        (this.release_ref = function () {
          var le = V[this.ptr >> 2];
          return ((V[this.ptr >> 2] = le - 1), le === 1);
        }),
        (this.set_adjusted_ptr = function (le) {
          k[(this.ptr + 16) >> 2] = le;
        }),
        (this.get_adjusted_ptr = function () {
          return k[(this.ptr + 16) >> 2];
        }),
        (this.get_exception_ptr = function () {
          var le = Rx(this.get_type());
          if (le) return k[this.excPtr >> 2];
          var Ge = this.get_adjusted_ptr();
          return Ge !== 0 ? Ge : this.excPtr;
        }));
    }
    function We(he) {
      return ec(new Ze(he).ptr);
    }
    function qe(he) {
      if (he.release_ref() && !he.get_rethrown()) {
        var le = he.get_destructor();
        (le && ie(le)(he.excPtr), We(he.excPtr));
      }
    }
    function Ce() {
      jo(0);
      var he = W.pop();
      (qe(he), (Fe = 0));
    }
    function tt(he) {
      throw (Fe || (Fe = he), he);
    }
    function ft() {
      var he = Fe;
      if (!he) return (M(0), 0);
      var le = new Ze(he);
      le.set_adjusted_ptr(he);
      var Ge = le.get_type();
      if (!Ge) return (M(0), he);
      for (var nt = Array.prototype.slice.call(arguments), ht = 0; ht < nt.length; ht++) {
        var Tt = nt[ht];
        if (Tt === 0 || Tt === Ge) break;
        var Ct = le.ptr + 16;
        if (VA(Tt, Ge, Ct)) return (M(Tt), he);
      }
      return (M(Ge), he);
    }
    function Rt() {
      var he = Fe;
      if (!he) return (M(0), 0);
      var le = new Ze(he);
      le.set_adjusted_ptr(he);
      var Ge = le.get_type();
      if (!Ge) return (M(0), he);
      for (var nt = Array.prototype.slice.call(arguments), ht = 0; ht < nt.length; ht++) {
        var Tt = nt[ht];
        if (Tt === 0 || Tt === Ge) break;
        var Ct = le.ptr + 16;
        if (VA(Tt, Ge, Ct)) return (M(Tt), he);
      }
      return (M(Ge), he);
    }
    function St() {
      var he = Fe;
      if (!he) return (M(0), 0);
      var le = new Ze(he);
      le.set_adjusted_ptr(he);
      var Ge = le.get_type();
      if (!Ge) return (M(0), he);
      for (var nt = Array.prototype.slice.call(arguments), ht = 0; ht < nt.length; ht++) {
        var Tt = nt[ht];
        if (Tt === 0 || Tt === Ge) break;
        var Ct = le.ptr + 16;
        if (VA(Tt, Ge, Ct)) return (M(Tt), he);
      }
      return (M(Ge), he);
    }
    function Nt(he, le, Ge) {
      var nt = new Ze(he);
      throw (nt.init(le, Ge), (Fe = he), ye++, he);
    }
    var rn = {
      varargs: void 0,
      get: function () {
        rn.varargs += 4;
        var he = V[(rn.varargs - 4) >> 2];
        return he;
      },
      getStr: function (he) {
        var le = O(he);
        return le;
      },
    };
    function Lt(he, le, Ge, nt, ht) {}
    function Bn(he, le) {}
    var En = {};
    function Wn(he) {
      for (; he.length;) {
        var le = he.pop(),
          Ge = he.pop();
        Ge(le);
      }
    }
    function ot(he) {
      return this.fromWireType(k[he >> 2]);
    }
    var gt = {},
      qt = {},
      Ht = {},
      dt = 48,
      yn = 57;
    function oa(he) {
      if (he === void 0) return '_unknown';
      he = he.replace(/[^a-zA-Z0-9_]/g, '$');
      var le = he.charCodeAt(0);
      return le >= dt && le <= yn ? '_' + he : he;
    }
    function Dn(he, le) {
      return (
        (he = oa(he)),
        new Function(
          'body',
          'return function ' +
            he +
            `() {
    "use strict";    return body.apply(this, arguments);
};
`,
        )(le)
      );
    }
    function Ua(he, le) {
      var Ge = Dn(le, function (nt) {
        ((this.name = le), (this.message = nt));
        var ht = new Error(nt).stack;
        ht !== void 0 &&
          (this.stack =
            this.toString() +
            `
` +
            ht.replace(/^Error(:[^\n]*)?\n/, ''));
      });
      return (
        (Ge.prototype = Object.create(he.prototype)),
        (Ge.prototype.constructor = Ge),
        (Ge.prototype.toString = function () {
          return this.message === void 0 ? this.name : this.name + ': ' + this.message;
        }),
        Ge
      );
    }
    var Ea = void 0;
    function Gn(he) {
      throw new Ea(he);
    }
    function Ie(he, le, Ge) {
      he.forEach(function (wt) {
        Ht[wt] = le;
      });
      function nt(wt) {
        var Ot = Ge(wt);
        Ot.length !== he.length && Gn('Mismatched type converter count');
        for (var hn = 0; hn < he.length; ++hn) sn(he[hn], Ot[hn]);
      }
      var ht = new Array(le.length),
        Tt = [],
        Ct = 0;
      (le.forEach((wt, Ot) => {
        qt.hasOwnProperty(wt)
          ? (ht[Ot] = qt[wt])
          : (Tt.push(wt),
            gt.hasOwnProperty(wt) || (gt[wt] = []),
            gt[wt].push(() => {
              ((ht[Ot] = qt[wt]), ++Ct, Ct === Tt.length && nt(ht));
            }));
      }),
        Tt.length === 0 && nt(ht));
    }
    function at(he) {
      var le = En[he];
      delete En[he];
      var Ge = le.rawConstructor,
        nt = le.rawDestructor,
        ht = le.fields,
        Tt = ht.map(Ct => Ct.getterReturnType).concat(ht.map(Ct => Ct.setterArgumentType));
      Ie([he], Tt, Ct => {
        var wt = {};
        return (
          ht.forEach((Ot, hn) => {
            var Hn = Ot.fieldName,
              zn = Ct[hn],
              Ta = Ot.getter,
              Ro = Ot.getterContext,
              cr = Ct[hn + ht.length],
              lr = Ot.setter,
              e0 = Ot.setterContext;
            wt[Hn] = {
              read: tc => zn.fromWireType(Ta(Ro, tc)),
              write: (tc, hh) => {
                var Vc = [];
                (lr(e0, tc, cr.toWireType(Vc, hh)), Wn(Vc));
              },
            };
          }),
          [
            {
              name: le.name,
              fromWireType: function (Ot) {
                var hn = {};
                for (var Hn in wt) hn[Hn] = wt[Hn].read(Ot);
                return (nt(Ot), hn);
              },
              toWireType: function (Ot, hn) {
                for (var Hn in wt) if (!(Hn in hn)) throw new TypeError('Missing field:  "' + Hn + '"');
                var zn = Ge();
                for (Hn in wt) wt[Hn].write(zn, hn[Hn]);
                return (Ot !== null && Ot.push(nt, zn), zn);
              },
              argPackAdvance: 8,
              readValueFromPointer: ot,
              destructorFunction: nt,
            },
          ]
        );
      });
    }
    function bt(he, le, Ge, nt, ht) {}
    function ut(he) {
      switch (he) {
        case 1:
          return 0;
        case 2:
          return 1;
        case 4:
          return 2;
        case 8:
          return 3;
        default:
          throw new TypeError('Unknown type size: ' + he);
      }
    }
    function At() {
      for (var he = new Array(256), le = 0; le < 256; ++le) he[le] = String.fromCharCode(le);
      Zt = he;
    }
    var Zt = void 0;
    function Xt(he) {
      for (var le = '', Ge = he; I[Ge];) le += Zt[I[Ge++]];
      return le;
    }
    var kt = void 0;
    function _t(he) {
      throw new kt(he);
    }
    function sn(he, le, Ge = {}) {
      if (!('argPackAdvance' in le)) throw new TypeError('registerType registeredInstance requires argPackAdvance');
      var nt = le.name;
      if ((he || _t('type "' + nt + '" must have a positive integer typeid pointer'), qt.hasOwnProperty(he))) {
        if (Ge.ignoreDuplicateRegistrations) return;
        _t("Cannot register type '" + nt + "' twice");
      }
      if (((qt[he] = le), delete Ht[he], gt.hasOwnProperty(he))) {
        var ht = gt[he];
        (delete gt[he], ht.forEach(Tt => Tt()));
      }
    }
    function Tn(he, le, Ge, nt, ht) {
      var Tt = ut(Ge);
      ((le = Xt(le)),
        sn(he, {
          name: le,
          fromWireType: function (Ct) {
            return !!Ct;
          },
          toWireType: function (Ct, wt) {
            return wt ? nt : ht;
          },
          argPackAdvance: 8,
          readValueFromPointer: function (Ct) {
            var wt;
            if (Ge === 1) wt = P;
            else if (Ge === 2) wt = w;
            else if (Ge === 4) wt = V;
            else throw new TypeError('Unknown boolean type size: ' + le);
            return this.fromWireType(wt[Ct >> Tt]);
          },
          destructorFunction: null,
        }));
    }
    function Vn(he) {
      if (!(this instanceof en) || !(he instanceof en)) return !1;
      for (var le = this.$$.ptrType.registeredClass, Ge = this.$$.ptr, nt = he.$$.ptrType.registeredClass, ht = he.$$.ptr; le.baseClass;)
        ((Ge = le.upcast(Ge)), (le = le.baseClass));
      for (; nt.baseClass;) ((ht = nt.upcast(ht)), (nt = nt.baseClass));
      return le === nt && Ge === ht;
    }
    function xn(he) {
      return {
        count: he.count,
        deleteScheduled: he.deleteScheduled,
        preservePointerOnDelete: he.preservePointerOnDelete,
        ptr: he.ptr,
        ptrType: he.ptrType,
        smartPtr: he.smartPtr,
        smartPtrType: he.smartPtrType,
      };
    }
    function jn(he) {
      function le(Ge) {
        return Ge.$$.ptrType.registeredClass.name;
      }
      _t(le(he) + ' instance already deleted');
    }
    var Oa = !1;
    function Cn(he) {}
    function L(he) {
      he.smartPtr ? he.smartPtrType.rawDestructor(he.smartPtr) : he.ptrType.registeredClass.rawDestructor(he.ptr);
    }
    function se(he) {
      he.count.value -= 1;
      var le = he.count.value === 0;
      le && L(he);
    }
    function ee(he, le, Ge) {
      if (le === Ge) return he;
      if (Ge.baseClass === void 0) return null;
      var nt = ee(he, le, Ge.baseClass);
      return nt === null ? null : Ge.downcast(nt);
    }
    var ke = {};
    function ae() {
      return Object.keys(lt).length;
    }
    function je() {
      var he = [];
      for (var le in lt) lt.hasOwnProperty(le) && he.push(lt[le]);
      return he;
    }
    var we = [];
    function De() {
      for (; we.length;) {
        var he = we.pop();
        ((he.$$.deleteScheduled = !1), he.delete());
      }
    }
    var $e = void 0;
    function Xe(he) {
      (($e = he), we.length && $e && $e(De));
    }
    function Je() {
      ((n.getInheritedInstanceCount = ae), (n.getLiveInheritedInstances = je), (n.flushPendingDeletes = De), (n.setDelayFunction = Xe));
    }
    var lt = {};
    function vt(he, le) {
      for (le === void 0 && _t('ptr should not be undefined'); he.baseClass;) ((le = he.upcast(le)), (he = he.baseClass));
      return le;
    }
    function ct(he, le) {
      return ((le = vt(he, le)), lt[le]);
    }
    function yt(he, le) {
      (!le.ptrType || !le.ptr) && Gn('makeClassHandle requires ptr and ptrType');
      var Ge = !!le.smartPtrType,
        nt = !!le.smartPtr;
      return (
        Ge !== nt && Gn('Both smartPtrType and smartPtr must be specified'),
        (le.count = { value: 1 }),
        xt(Object.create(he, { $$: { value: le } }))
      );
    }
    function Mt(he) {
      var le = this.getPointee(he);
      if (!le) return (this.destructor(he), null);
      var Ge = ct(this.registeredClass, le);
      if (Ge !== void 0) {
        if (Ge.$$.count.value === 0) return ((Ge.$$.ptr = le), (Ge.$$.smartPtr = he), Ge.clone());
        var nt = Ge.clone();
        return (this.destructor(he), nt);
      }
      function ht() {
        return this.isSmartPointer
          ? yt(this.registeredClass.instancePrototype, { ptrType: this.pointeeType, ptr: le, smartPtrType: this, smartPtr: he })
          : yt(this.registeredClass.instancePrototype, { ptrType: this, ptr: he });
      }
      var Tt = this.registeredClass.getActualType(le),
        Ct = ke[Tt];
      if (!Ct) return ht.call(this);
      var wt;
      this.isConst ? (wt = Ct.constPointerType) : (wt = Ct.pointerType);
      var Ot = ee(le, this.registeredClass, wt.registeredClass);
      return Ot === null
        ? ht.call(this)
        : this.isSmartPointer
          ? yt(wt.registeredClass.instancePrototype, { ptrType: wt, ptr: Ot, smartPtrType: this, smartPtr: he })
          : yt(wt.registeredClass.instancePrototype, { ptrType: wt, ptr: Ot });
    }
    function xt(he) {
      return typeof FinalizationRegistry > 'u'
        ? ((xt = le => le), he)
        : ((Oa = new FinalizationRegistry(le => {
            se(le.$$);
          })),
          (xt = le => {
            var Ge = le.$$,
              nt = !!Ge.smartPtr;
            if (nt) {
              var ht = { $$: Ge };
              Oa.register(le, ht, le);
            }
            return le;
          }),
          (Cn = le => Oa.unregister(le)),
          xt(he));
    }
    function gn() {
      if ((this.$$.ptr || jn(this), this.$$.preservePointerOnDelete)) return ((this.$$.count.value += 1), this);
      var he = xt(Object.create(Object.getPrototypeOf(this), { $$: { value: xn(this.$$) } }));
      return ((he.$$.count.value += 1), (he.$$.deleteScheduled = !1), he);
    }
    function ln() {
      (this.$$.ptr || jn(this),
        this.$$.deleteScheduled && !this.$$.preservePointerOnDelete && _t('Object already scheduled for deletion'),
        Cn(this),
        se(this.$$),
        this.$$.preservePointerOnDelete || ((this.$$.smartPtr = void 0), (this.$$.ptr = void 0)));
    }
    function pn() {
      return !this.$$.ptr;
    }
    function ea() {
      return (
        this.$$.ptr || jn(this),
        this.$$.deleteScheduled && !this.$$.preservePointerOnDelete && _t('Object already scheduled for deletion'),
        we.push(this),
        we.length === 1 && $e && $e(De),
        (this.$$.deleteScheduled = !0),
        this
      );
    }
    function Pi() {
      ((en.prototype.isAliasOf = Vn),
        (en.prototype.clone = gn),
        (en.prototype.delete = ln),
        (en.prototype.isDeleted = pn),
        (en.prototype.deleteLater = ea));
    }
    function en() {}
    function ra(he, le, Ge) {
      if (he[le].overloadTable === void 0) {
        var nt = he[le];
        ((he[le] = function () {
          return (
            he[le].overloadTable.hasOwnProperty(arguments.length) ||
              _t(
                "Function '" +
                  Ge +
                  "' called with an invalid number of arguments (" +
                  arguments.length +
                  ') - expects one of (' +
                  he[le].overloadTable +
                  ')!',
              ),
            he[le].overloadTable[arguments.length].apply(this, arguments)
          );
        }),
          (he[le].overloadTable = []),
          (he[le].overloadTable[nt.argCount] = nt));
      }
    }
    function Da(he, le, Ge) {
      n.hasOwnProperty(he)
        ? ((Ge === void 0 || (n[he].overloadTable !== void 0 && n[he].overloadTable[Ge] !== void 0)) &&
            _t("Cannot register public name '" + he + "' twice"),
          ra(n, he, he),
          n.hasOwnProperty(Ge) && _t('Cannot register multiple overloads of a function with the same number of arguments (' + Ge + ')!'),
          (n[he].overloadTable[Ge] = le))
        : ((n[he] = le), Ge !== void 0 && (n[he].numArguments = Ge));
    }
    function un(he, le, Ge, nt, ht, Tt, Ct, wt) {
      ((this.name = he),
        (this.constructor = le),
        (this.instancePrototype = Ge),
        (this.rawDestructor = nt),
        (this.baseClass = ht),
        (this.getActualType = Tt),
        (this.upcast = Ct),
        (this.downcast = wt),
        (this.pureVirtualFunctions = []));
    }
    function Et(he, le, Ge) {
      for (; le !== Ge;)
        (le.upcast || _t('Expected null or instance of ' + Ge.name + ', got an instance of ' + le.name),
          (he = le.upcast(he)),
          (le = le.baseClass));
      return he;
    }
    function Bt(he, le) {
      if (le === null) return (this.isReference && _t('null is not a valid ' + this.name), 0);
      (le.$$ || _t('Cannot pass "' + X6(le) + '" as a ' + this.name),
        le.$$.ptr || _t('Cannot pass deleted object as a pointer of type ' + this.name));
      var Ge = le.$$.ptrType.registeredClass,
        nt = Et(le.$$.ptr, Ge, this.registeredClass);
      return nt;
    }
    function sa(he, le) {
      var Ge;
      if (le === null)
        return (
          this.isReference && _t('null is not a valid ' + this.name),
          this.isSmartPointer ? ((Ge = this.rawConstructor()), he !== null && he.push(this.rawDestructor, Ge), Ge) : 0
        );
      (le.$$ || _t('Cannot pass "' + X6(le) + '" as a ' + this.name),
        le.$$.ptr || _t('Cannot pass deleted object as a pointer of type ' + this.name),
        !this.isConst &&
          le.$$.ptrType.isConst &&
          _t(
            'Cannot convert argument of type ' +
              (le.$$.smartPtrType ? le.$$.smartPtrType.name : le.$$.ptrType.name) +
              ' to parameter type ' +
              this.name,
          ));
      var nt = le.$$.ptrType.registeredClass;
      if (((Ge = Et(le.$$.ptr, nt, this.registeredClass)), this.isSmartPointer))
        switch ((le.$$.smartPtr === void 0 && _t('Passing raw pointer to smart pointer is illegal'), this.sharingPolicy)) {
          case 0:
            le.$$.smartPtrType === this
              ? (Ge = le.$$.smartPtr)
              : _t(
                  'Cannot convert argument of type ' +
                    (le.$$.smartPtrType ? le.$$.smartPtrType.name : le.$$.ptrType.name) +
                    ' to parameter type ' +
                    this.name,
                );
            break;
          case 1:
            Ge = le.$$.smartPtr;
            break;
          case 2:
            if (le.$$.smartPtrType === this) Ge = le.$$.smartPtr;
            else {
              var ht = le.clone();
              ((Ge = this.rawShare(
                Ge,
                Z6.toHandle(function () {
                  ht.delete();
                }),
              )),
                he !== null && he.push(this.rawDestructor, Ge));
            }
            break;
          default:
            _t('Unsupporting sharing policy');
        }
      return Ge;
    }
    function ia(he, le) {
      if (le === null) return (this.isReference && _t('null is not a valid ' + this.name), 0);
      (le.$$ || _t('Cannot pass "' + X6(le) + '" as a ' + this.name),
        le.$$.ptr || _t('Cannot pass deleted object as a pointer of type ' + this.name),
        le.$$.ptrType.isConst && _t('Cannot convert argument of type ' + le.$$.ptrType.name + ' to parameter type ' + this.name));
      var Ge = le.$$.ptrType.registeredClass,
        nt = Et(le.$$.ptr, Ge, this.registeredClass);
      return nt;
    }
    function ta(he) {
      return (this.rawGetPointee && (he = this.rawGetPointee(he)), he);
    }
    function ba(he) {
      this.rawDestructor && this.rawDestructor(he);
    }
    function so(he) {
      he !== null && he.delete();
    }
    function Yi() {
      ((No.prototype.getPointee = ta),
        (No.prototype.destructor = ba),
        (No.prototype.argPackAdvance = 8),
        (No.prototype.readValueFromPointer = ot),
        (No.prototype.deleteObject = so),
        (No.prototype.fromWireType = Mt));
    }
    function No(he, le, Ge, nt, ht, Tt, Ct, wt, Ot, hn, Hn) {
      ((this.name = he),
        (this.registeredClass = le),
        (this.isReference = Ge),
        (this.isConst = nt),
        (this.isSmartPointer = ht),
        (this.pointeeType = Tt),
        (this.sharingPolicy = Ct),
        (this.rawGetPointee = wt),
        (this.rawConstructor = Ot),
        (this.rawShare = hn),
        (this.rawDestructor = Hn),
        !ht && le.baseClass === void 0
          ? nt
            ? ((this.toWireType = Bt), (this.destructorFunction = null))
            : ((this.toWireType = ia), (this.destructorFunction = null))
          : (this.toWireType = sa));
    }
    function In(he, le, Ge) {
      (n.hasOwnProperty(he) || Gn('Replacing nonexistant public symbol'),
        n[he].overloadTable !== void 0 && Ge !== void 0 ? (n[he].overloadTable[Ge] = le) : ((n[he] = le), (n[he].argCount = Ge)));
    }
    function na(he, le, Ge) {
      var nt = n['dynCall_' + he];
      return Ge && Ge.length ? nt.apply(null, [le].concat(Ge)) : nt.call(null, le);
    }
    function ua(he, le, Ge) {
      return he.includes('j') ? na(he, le, Ge) : ie(le).apply(null, Ge);
    }
    function Ba(he, le) {
      var Ge = [];
      return function () {
        return ((Ge.length = 0), Object.assign(Ge, arguments), ua(he, le, Ge));
      };
    }
    function va(he, le) {
      he = Xt(he);
      function Ge() {
        return he.includes('j') ? Ba(he, le) : ie(le);
      }
      var nt = Ge();
      return (typeof nt != 'function' && _t('unknown function pointer with signature ' + he + ': ' + le), nt);
    }
    var za = void 0;
    function co(he) {
      var le = jx(he),
        Ge = Xt(le);
      return (ec(le), Ge);
    }
    function Nr(he, le) {
      var Ge = [],
        nt = {};
      function ht(Tt) {
        if (!nt[Tt] && !qt[Tt]) {
          if (Ht[Tt]) {
            Ht[Tt].forEach(ht);
            return;
          }
          (Ge.push(Tt), (nt[Tt] = !0));
        }
      }
      throw (le.forEach(ht), new za(he + ': ' + Ge.map(co).join([', '])));
    }
    function Ts(he, le, Ge, nt, ht, Tt, Ct, wt, Ot, hn, Hn, zn, Ta) {
      ((Hn = Xt(Hn)), (Tt = va(ht, Tt)), wt && (wt = va(Ct, wt)), hn && (hn = va(Ot, hn)), (Ta = va(zn, Ta)));
      var Ro = oa(Hn);
      (Da(Ro, function () {
        Nr('Cannot construct ' + Hn + ' due to unbound types', [nt]);
      }),
        Ie([he, le, Ge], nt ? [nt] : [], function (cr) {
          cr = cr[0];
          var lr, e0;
          nt ? ((lr = cr.registeredClass), (e0 = lr.instancePrototype)) : (e0 = en.prototype);
          var tc = Dn(Ro, function () {
              if (Object.getPrototypeOf(this) !== hh) throw new kt("Use 'new' to construct " + Hn);
              if (Vc.constructor_body === void 0) throw new kt(Hn + ' has no accessible constructor');
              var Nx = Vc.constructor_body[arguments.length];
              if (Nx === void 0)
                throw new kt(
                  'Tried to invoke ctor of ' +
                    Hn +
                    ' with invalid number of parameters (' +
                    arguments.length +
                    ') - expected (' +
                    Object.keys(Vc.constructor_body).toString() +
                    ') parameters instead!',
                );
              return Nx.apply(this, arguments);
            }),
            hh = Object.create(e0, { constructor: { value: tc } });
          tc.prototype = hh;
          var Vc = new un(Hn, tc, hh, Ta, lr, Tt, wt, hn),
            tj = new No(Hn, Vc, !0, !1, !1),
            Ix = new No(Hn + '*', Vc, !1, !1, !1),
            Lx = new No(Hn + ' const*', Vc, !1, !0, !1);
          return ((ke[he] = { pointerType: Ix, constPointerType: Lx }), In(Ro, tc), [tj, Ix, Lx]);
        }));
    }
    function F1(he, le) {
      for (var Ge = [], nt = 0; nt < he; nt++) Ge.push(V[(le >> 2) + nt]);
      return Ge;
    }
    function qT(he, le, Ge, nt, ht, Tt) {
      j(le > 0);
      var Ct = F1(le, Ge);
      ((ht = va(nt, ht)),
        Ie([], [he], function (wt) {
          wt = wt[0];
          var Ot = 'constructor ' + wt.name;
          if (
            (wt.registeredClass.constructor_body === void 0 && (wt.registeredClass.constructor_body = []),
            wt.registeredClass.constructor_body[le - 1] !== void 0)
          )
            throw new kt(
              'Cannot register multiple constructors with identical number of parameters (' +
                (le - 1) +
                ") for class '" +
                wt.name +
                "'! Overload resolution is currently only performed using the parameter count, not actual type info!",
            );
          return (
            (wt.registeredClass.constructor_body[le - 1] = () => {
              Nr('Cannot construct ' + wt.name + ' due to unbound types', Ct);
            }),
            Ie([], Ct, function (hn) {
              return (hn.splice(1, 0, null), (wt.registeredClass.constructor_body[le - 1] = Tx(Ot, hn, null, ht, Tt)), []);
            }),
            []
          );
        }));
    }
    function ZT(he, le) {
      if (!(he instanceof Function)) throw new TypeError('new_ called with constructor type ' + typeof he + ' which is not a function');
      var Ge = Dn(he.name || 'unknownFunctionName', function () {});
      Ge.prototype = he.prototype;
      var nt = new Ge(),
        ht = he.apply(nt, le);
      return ht instanceof Object ? ht : nt;
    }
    function Tx(he, le, Ge, nt, ht) {
      var Tt = le.length;
      Tt < 2 && _t("argTypes array size mismatch! Must at least get return value and 'this' types!");
      for (var Ct = le[1] !== null && Ge !== null, wt = !1, Ot = 1; Ot < le.length; ++Ot)
        if (le[Ot] !== null && le[Ot].destructorFunction === void 0) {
          wt = !0;
          break;
        }
      for (var hn = le[0].name !== 'void', Hn = '', zn = '', Ot = 0; Ot < Tt - 2; ++Ot)
        ((Hn += (Ot !== 0 ? ', ' : '') + 'arg' + Ot), (zn += (Ot !== 0 ? ', ' : '') + 'arg' + Ot + 'Wired'));
      var Ta =
        'return function ' +
        oa(he) +
        '(' +
        Hn +
        `) {
if (arguments.length !== ` +
        (Tt - 2) +
        `) {
throwBindingError('function ` +
        he +
        " called with ' + arguments.length + ' arguments, expected " +
        (Tt - 2) +
        ` args!');
}
`;
      wt &&
        (Ta += `var destructors = [];
`);
      var Ro = wt ? 'destructors' : 'null',
        cr = ['throwBindingError', 'invoker', 'fn', 'runDestructors', 'retType', 'classParam'],
        lr = [_t, nt, ht, Wn, le[0], le[1]];
      Ct &&
        (Ta +=
          'var thisWired = classParam.toWireType(' +
          Ro +
          `, this);
`);
      for (var Ot = 0; Ot < Tt - 2; ++Ot)
        ((Ta +=
          'var arg' +
          Ot +
          'Wired = argType' +
          Ot +
          '.toWireType(' +
          Ro +
          ', arg' +
          Ot +
          '); // ' +
          le[Ot + 2].name +
          `
`),
          cr.push('argType' + Ot),
          lr.push(le[Ot + 2]));
      if (
        (Ct && (zn = 'thisWired' + (zn.length > 0 ? ', ' : '') + zn),
        (Ta +=
          (hn ? 'var rv = ' : '') +
          'invoker(fn' +
          (zn.length > 0 ? ', ' : '') +
          zn +
          `);
`),
        wt)
      )
        Ta += `runDestructors(destructors);
`;
      else
        for (var Ot = Ct ? 1 : 2; Ot < le.length; ++Ot) {
          var e0 = Ot === 1 ? 'thisWired' : 'arg' + (Ot - 2) + 'Wired';
          le[Ot].destructorFunction !== null &&
            ((Ta +=
              e0 +
              '_dtor(' +
              e0 +
              '); // ' +
              le[Ot].name +
              `
`),
            cr.push(e0 + '_dtor'),
            lr.push(le[Ot].destructorFunction));
        }
      (hn &&
        (Ta += `var ret = retType.fromWireType(rv);
return ret;
`),
        (Ta += `}
`),
        cr.push(Ta));
      var tc = ZT(Function, cr).apply(null, lr);
      return tc;
    }
    function XT(he, le, Ge, nt, ht, Tt, Ct, wt) {
      var Ot = F1(Ge, nt);
      ((le = Xt(le)),
        (Tt = va(ht, Tt)),
        Ie([], [he], function (hn) {
          hn = hn[0];
          var Hn = hn.name + '.' + le;
          (le.startsWith('@@') && (le = Symbol[le.substring(2)]), wt && hn.registeredClass.pureVirtualFunctions.push(le));
          function zn() {
            Nr('Cannot call ' + Hn + ' due to unbound types', Ot);
          }
          var Ta = hn.registeredClass.instancePrototype,
            Ro = Ta[le];
          return (
            Ro === void 0 || (Ro.overloadTable === void 0 && Ro.className !== hn.name && Ro.argCount === Ge - 2)
              ? ((zn.argCount = Ge - 2), (zn.className = hn.name), (Ta[le] = zn))
              : (ra(Ta, le, Hn), (Ta[le].overloadTable[Ge - 2] = zn)),
            Ie([], Ot, function (cr) {
              var lr = Tx(Hn, cr, hn, Tt, Ct);
              return (Ta[le].overloadTable === void 0 ? ((lr.argCount = Ge - 2), (Ta[le] = lr)) : (Ta[le].overloadTable[Ge - 2] = lr), []);
            }),
            []
          );
        }));
    }
    var q6 = [],
      J0 = [{}, { value: void 0 }, { value: null }, { value: !0 }, { value: !1 }];
    function QT(he) {
      he > 4 && --J0[he].refcount === 0 && ((J0[he] = void 0), q6.push(he));
    }
    function KT() {
      for (var he = 0, le = 5; le < J0.length; ++le) J0[le] !== void 0 && ++he;
      return he;
    }
    function $T() {
      for (var he = 5; he < J0.length; ++he) if (J0[he] !== void 0) return J0[he];
      return null;
    }
    function JT() {
      ((n.count_emval_handles = KT), (n.get_first_emval = $T));
    }
    var Z6 = {
      toValue: he => (he || _t('Cannot use deleted val. handle = ' + he), J0[he].value),
      toHandle: he => {
        switch (he) {
          case void 0:
            return 1;
          case null:
            return 2;
          case !0:
            return 3;
          case !1:
            return 4;
          default: {
            var le = q6.length ? q6.pop() : J0.length;
            return ((J0[le] = { refcount: 1, value: he }), le);
          }
        }
      },
    };
    function e7(he, le) {
      ((le = Xt(le)),
        sn(he, {
          name: le,
          fromWireType: function (Ge) {
            var nt = Z6.toValue(Ge);
            return (QT(Ge), nt);
          },
          toWireType: function (Ge, nt) {
            return Z6.toHandle(nt);
          },
          argPackAdvance: 8,
          readValueFromPointer: ot,
          destructorFunction: null,
        }));
    }
    function X6(he) {
      if (he === null) return 'null';
      var le = typeof he;
      return le === 'object' || le === 'array' || le === 'function' ? he.toString() : '' + he;
    }
    function t7(he, le) {
      switch (le) {
        case 2:
          return function (Ge) {
            return this.fromWireType(q[Ge >> 2]);
          };
        case 3:
          return function (Ge) {
            return this.fromWireType(K[Ge >> 3]);
          };
        default:
          throw new TypeError('Unknown float type: ' + he);
      }
    }
    function n7(he, le, Ge) {
      var nt = ut(Ge);
      ((le = Xt(le)),
        sn(he, {
          name: le,
          fromWireType: function (ht) {
            return ht;
          },
          toWireType: function (ht, Tt) {
            return Tt;
          },
          argPackAdvance: 8,
          readValueFromPointer: t7(le, nt),
          destructorFunction: null,
        }));
    }
    function a7(he, le, Ge) {
      switch (le) {
        case 0:
          return Ge
            ? function (ht) {
                return P[ht];
              }
            : function (ht) {
                return I[ht];
              };
        case 1:
          return Ge
            ? function (ht) {
                return w[ht >> 1];
              }
            : function (ht) {
                return U[ht >> 1];
              };
        case 2:
          return Ge
            ? function (ht) {
                return V[ht >> 2];
              }
            : function (ht) {
                return k[ht >> 2];
              };
        default:
          throw new TypeError('Unknown integer type: ' + he);
      }
    }
    function i7(he, le, Ge, nt, ht) {
      ((le = Xt(le)), ht === -1 && (ht = 4294967295));
      var Tt = ut(Ge),
        Ct = zn => zn;
      if (nt === 0) {
        var wt = 32 - 8 * Ge;
        Ct = zn => (zn << wt) >>> wt;
      }
      var Ot = le.includes('unsigned'),
        hn = (zn, Ta) => {},
        Hn;
      (Ot
        ? (Hn = function (zn, Ta) {
            return (hn(Ta, this.name), Ta >>> 0);
          })
        : (Hn = function (zn, Ta) {
            return (hn(Ta, this.name), Ta);
          }),
        sn(he, {
          name: le,
          fromWireType: Ct,
          toWireType: Hn,
          argPackAdvance: 8,
          readValueFromPointer: a7(le, Tt, nt !== 0),
          destructorFunction: null,
        }));
    }
    function o7(he, le, Ge) {
      var nt = [Int8Array, Uint8Array, Int16Array, Uint16Array, Int32Array, Uint32Array, Float32Array, Float64Array],
        ht = nt[le];
      function Tt(Ct) {
        Ct = Ct >> 2;
        var wt = k,
          Ot = wt[Ct],
          hn = wt[Ct + 1];
        return new ht(F, hn, Ot);
      }
      ((Ge = Xt(Ge)),
        sn(he, { name: Ge, fromWireType: Tt, argPackAdvance: 8, readValueFromPointer: Tt }, { ignoreDuplicateRegistrations: !0 }));
    }
    function r7(he, le) {
      le = Xt(le);
      var Ge = le === 'std::string';
      sn(he, {
        name: le,
        fromWireType: function (nt) {
          var ht = k[nt >> 2],
            Tt;
          if (Ge)
            for (var Ct = nt + 4, wt = 0; wt <= ht; ++wt) {
              var Ot = nt + 4 + wt;
              if (wt == ht || I[Ot] == 0) {
                var hn = Ot - Ct,
                  Hn = O(Ct, hn);
                (Tt === void 0 ? (Tt = Hn) : ((Tt += '\0'), (Tt += Hn)), (Ct = Ot + 1));
              }
            }
          else {
            for (var zn = new Array(ht), wt = 0; wt < ht; ++wt) zn[wt] = String.fromCharCode(I[nt + 4 + wt]);
            Tt = zn.join('');
          }
          return (ec(nt), Tt);
        },
        toWireType: function (nt, ht) {
          ht instanceof ArrayBuffer && (ht = new Uint8Array(ht));
          var Tt,
            Ct = typeof ht == 'string';
          (Ct ||
            ht instanceof Uint8Array ||
            ht instanceof Uint8ClampedArray ||
            ht instanceof Int8Array ||
            _t('Cannot pass non-string to std::string'),
            Ge && Ct ? (Tt = () => X(ht)) : (Tt = () => ht.length));
          var wt = Tt(),
            Ot = uh(4 + wt + 1);
          if (((k[Ot >> 2] = wt), Ge && Ct)) Q(ht, Ot + 4, wt + 1);
          else if (Ct)
            for (var hn = 0; hn < wt; ++hn) {
              var Hn = ht.charCodeAt(hn);
              (Hn > 255 && (ec(Ot), _t('String has UTF-16 code units that do not fit in 8 bits')), (I[Ot + 4 + hn] = Hn));
            }
          else for (var hn = 0; hn < wt; ++hn) I[Ot + 4 + hn] = ht[hn];
          return (nt !== null && nt.push(ec, Ot), Ot);
        },
        argPackAdvance: 8,
        readValueFromPointer: ot,
        destructorFunction: function (nt) {
          ec(nt);
        },
      });
    }
    function s7(he, le, Ge) {
      Ge = Xt(Ge);
      var nt, ht, Tt, Ct, wt;
      (le === 2
        ? ((nt = Ae), (ht = Me), (Ct = oe), (Tt = () => U), (wt = 1))
        : le === 4 && ((nt = ve), (ht = G), (Ct = $), (Tt = () => k), (wt = 2)),
        sn(he, {
          name: Ge,
          fromWireType: function (Ot) {
            for (var hn = k[Ot >> 2], Hn = Tt(), zn, Ta = Ot + 4, Ro = 0; Ro <= hn; ++Ro) {
              var cr = Ot + 4 + Ro * le;
              if (Ro == hn || Hn[cr >> wt] == 0) {
                var lr = cr - Ta,
                  e0 = nt(Ta, lr);
                (zn === void 0 ? (zn = e0) : ((zn += '\0'), (zn += e0)), (Ta = cr + le));
              }
            }
            return (ec(Ot), zn);
          },
          toWireType: function (Ot, hn) {
            typeof hn != 'string' && _t('Cannot pass non-string to C++ string type ' + Ge);
            var Hn = Ct(hn),
              zn = uh(4 + Hn + le);
            return ((k[zn >> 2] = Hn >> wt), ht(hn, zn + 4, Hn + le), Ot !== null && Ot.push(ec, zn), zn);
          },
          argPackAdvance: 8,
          readValueFromPointer: ot,
          destructorFunction: function (Ot) {
            ec(Ot);
          },
        }));
    }
    function c7(he, le, Ge, nt, ht, Tt) {
      En[he] = { name: Xt(le), rawConstructor: va(Ge, nt), rawDestructor: va(ht, Tt), fields: [] };
    }
    function l7(he, le, Ge, nt, ht, Tt, Ct, wt, Ot, hn) {
      En[he].fields.push({
        fieldName: Xt(le),
        getterReturnType: Ge,
        getter: va(nt, ht),
        getterContext: Tt,
        setterArgumentType: Ct,
        setter: va(wt, Ot),
        setterContext: hn,
      });
    }
    function f7(he, le) {
      ((le = Xt(le)), sn(he, { isVoid: !0, name: le, argPackAdvance: 0, fromWireType: function () {}, toWireType: function (Ge, nt) {} }));
    }
    function d7() {
      return Date.now();
    }
    function u7(he, le) {
      var Ge = new Date(V[he >> 2] * 1e3);
      ((V[le >> 2] = Ge.getSeconds()),
        (V[(le + 4) >> 2] = Ge.getMinutes()),
        (V[(le + 8) >> 2] = Ge.getHours()),
        (V[(le + 12) >> 2] = Ge.getDate()),
        (V[(le + 16) >> 2] = Ge.getMonth()),
        (V[(le + 20) >> 2] = Ge.getFullYear() - 1900),
        (V[(le + 24) >> 2] = Ge.getDay()));
      var nt = new Date(Ge.getFullYear(), 0, 1),
        ht = ((Ge.getTime() - nt.getTime()) / (1e3 * 60 * 60 * 24)) | 0;
      ((V[(le + 28) >> 2] = ht), (V[(le + 36) >> 2] = -(Ge.getTimezoneOffset() * 60)));
      var Tt = new Date(Ge.getFullYear(), 6, 1).getTimezoneOffset(),
        Ct = nt.getTimezoneOffset(),
        wt = (Tt != Ct && Ge.getTimezoneOffset() == Math.min(Ct, Tt)) | 0;
      V[(le + 32) >> 2] = wt;
    }
    function h7(he) {
      var le = new Date(V[(he + 20) >> 2] + 1900, V[(he + 16) >> 2], V[(he + 12) >> 2], V[(he + 8) >> 2], V[(he + 4) >> 2], V[he >> 2], 0),
        Ge = V[(he + 32) >> 2],
        nt = le.getTimezoneOffset(),
        ht = new Date(le.getFullYear(), 0, 1),
        Tt = new Date(le.getFullYear(), 6, 1).getTimezoneOffset(),
        Ct = ht.getTimezoneOffset(),
        wt = Math.min(Ct, Tt);
      if (Ge < 0) V[(he + 32) >> 2] = +(Tt != Ct && wt == nt);
      else if (Ge > 0 != (wt == nt)) {
        var Ot = Math.max(Ct, Tt),
          hn = Ge > 0 ? wt : Ot;
        le.setTime(le.getTime() + (hn - nt) * 6e4);
      }
      V[(he + 24) >> 2] = le.getDay();
      var Hn = ((le.getTime() - ht.getTime()) / (1e3 * 60 * 60 * 24)) | 0;
      return (
        (V[(he + 28) >> 2] = Hn),
        (V[he >> 2] = le.getSeconds()),
        (V[(he + 4) >> 2] = le.getMinutes()),
        (V[(he + 8) >> 2] = le.getHours()),
        (V[(he + 12) >> 2] = le.getDate()),
        (V[(he + 16) >> 2] = le.getMonth()),
        (le.getTime() / 1e3) | 0
      );
    }
    function p7(he, le, Ge) {
      var nt = new Date().getFullYear(),
        ht = new Date(nt, 0, 1),
        Tt = new Date(nt, 6, 1),
        Ct = ht.getTimezoneOffset(),
        wt = Tt.getTimezoneOffset(),
        Ot = Math.max(Ct, wt);
      ((V[he >> 2] = Ot * 60), (V[le >> 2] = +(Ct != wt)));
      function hn(cr) {
        var lr = cr.toTimeString().match(/\(([A-Za-z ]+)\)$/);
        return lr ? lr[1] : 'GMT';
      }
      var Hn = hn(ht),
        zn = hn(Tt),
        Ta = me(Hn),
        Ro = me(zn);
      wt < Ct ? ((k[Ge >> 2] = Ta), (k[(Ge + 4) >> 2] = Ro)) : ((k[Ge >> 2] = Ro), (k[(Ge + 4) >> 2] = Ta));
    }
    function Y6(he, le, Ge) {
      Y6.called || ((Y6.called = !0), p7(he, le, Ge));
    }
    function A7() {
      Ye('');
    }
    function m7(he, le, Ge) {
      I.copyWithin(he, le, le + Ge);
    }
    function g7() {
      return 2147483648;
    }
    function b7(he) {
      try {
        return (S.grow((he - F.byteLength + 65535) >>> 16), Y(S.buffer), 1);
      } catch {}
    }
    function v7(he) {
      var le = I.length;
      he = he >>> 0;
      var Ge = g7();
      if (he > Ge) return !1;
      let nt = (Ot, hn) => Ot + ((hn - (Ot % hn)) % hn);
      for (var ht = 1; ht <= 4; ht *= 2) {
        var Tt = le * (1 + 0.2 / ht);
        Tt = Math.min(Tt, he + 100663296);
        var Ct = Math.min(Ge, nt(Math.max(he, Tt), 65536)),
          wt = b7(Ct);
        if (wt) return !0;
      }
      return !1;
    }
    var Q6 = {};
    function x7() {
      return s || './this.program';
    }
    function dh() {
      if (!dh.strings) {
        var he = ((typeof navigator == 'object' && navigator.languages && navigator.languages[0]) || 'C').replace('-', '_') + '.UTF-8',
          le = { USER: 'web_user', LOGNAME: 'web_user', PATH: '/', PWD: '/', HOME: '/home/web_user', LANG: he, _: x7() };
        for (var Ge in Q6) Q6[Ge] === void 0 ? delete le[Ge] : (le[Ge] = Q6[Ge]);
        var nt = [];
        for (var Ge in le) nt.push(Ge + '=' + le[Ge]);
        dh.strings = nt;
      }
      return dh.strings;
    }
    function _7(he, le) {
      var Ge = 0;
      return (
        dh().forEach(function (nt, ht) {
          var Tt = le + Ge;
          ((k[(he + ht * 4) >> 2] = Tt), Z(nt, Tt), (Ge += nt.length + 1));
        }),
        0
      );
    }
    function M7(he, le) {
      var Ge = dh();
      k[he >> 2] = Ge.length;
      var nt = 0;
      return (
        Ge.forEach(function (ht) {
          nt += ht.length + 1;
        }),
        (k[le >> 2] = nt),
        0
      );
    }
    function y7() {
      return y();
    }
    function S7(he, le) {
      return n.extractor.close((he >>> 0) + le * 4294967296);
    }
    function E7(he) {
      let le = n.extractor.create(ve(he));
      return (n.setTempRet0((le / 4294967296) | 0), le % 4294967296);
    }
    function T7(he) {
      let le = n.extractor.open(ve(he));
      return (n.setTempRet0((le / 4294967296) | 0), le % 4294967296);
    }
    function j7(he, le, Ge, nt) {
      return n.extractor.read((he >>> 0) + le * 4294967296, Ge, nt);
    }
    function R7(he, le, Ge, nt, ht) {
      return n.extractor.seek((he >>> 0) + le * 4294967296, (Ge >>> 0) + nt * 4294967296, O(ht));
    }
    function w7(he, le) {
      let Ge = n.extractor.tell((he >>> 0) + le * 4294967296);
      return (n.setTempRet0((Ge / 4294967296) | 0), Ge % 4294967296);
    }
    function P7(he, le, Ge, nt) {
      return n.extractor.write((he >>> 0) + le * 4294967296, Ge, nt);
    }
    function C7(he) {
      return he;
    }
    function k7(he) {
      M(he);
    }
    ((Ea = n.InternalError = Ua(Error, 'InternalError')),
      At(),
      (kt = n.BindingError = Ua(Error, 'BindingError')),
      Pi(),
      Je(),
      Yi(),
      (za = n.UnboundTypeError = Ua(Error, 'UnboundTypeError')),
      JT());
    var F7 = {
        p: ce,
        r: be,
        t: Ce,
        c: ft,
        d: Rt,
        l: St,
        ea: We,
        o: Nt,
        e: tt,
        V: Lt,
        U: Bn,
        fa: at,
        F: bt,
        ca: Tn,
        ia: Ts,
        ha: qT,
        w: XT,
        ba: e7,
        z: n7,
        q: i7,
        j: o7,
        y: r7,
        u: s7,
        v: c7,
        ga: l7,
        da: f7,
        Y: d7,
        Z: u7,
        _: h7,
        $: Y6,
        x: A7,
        aa: m7,
        T: v7,
        W: _7,
        X: M7,
        a: y7,
        b: U7,
        h: O7,
        g: H7,
        n: V7,
        E: G7,
        D: W7,
        O: J7,
        Q: K7,
        A: Z7,
        m: N7,
        f: D7,
        i: B7,
        C: z7,
        ja: X7,
        B: q7,
        k: Y7,
        P: $7,
        R: Q7,
        M: ej,
        N: S7,
        K: E7,
        L: T7,
        I: j7,
        H: R7,
        G: w7,
        J: P7,
        s: C7,
        S: k7,
      },
      UN = _e(),
      I7 = (n.___wasm_call_ctors = function () {
        return (I7 = n.___wasm_call_ctors = n.asm.la).apply(null, arguments);
      }),
      ec = (n._free = function () {
        return (ec = n._free = n.asm.ma).apply(null, arguments);
      }),
      uh = (n._malloc = function () {
        return (uh = n._malloc = n.asm.na).apply(null, arguments);
      }),
      jx = (n.___getTypeName = function () {
        return (jx = n.___getTypeName = n.asm.pa).apply(null, arguments);
      }),
      L7 = (n.___embind_register_native_and_builtin_types = function () {
        return (L7 = n.___embind_register_native_and_builtin_types = n.asm.qa).apply(null, arguments);
      }),
      jo = (n._setThrew = function () {
        return (jo = n._setThrew = n.asm.ra).apply(null, arguments);
      }),
      Uo = (n.stackSave = function () {
        return (Uo = n.stackSave = n.asm.sa).apply(null, arguments);
      }),
      Oo = (n.stackRestore = function () {
        return (Oo = n.stackRestore = n.asm.ta).apply(null, arguments);
      }),
      VA = (n.___cxa_can_catch = function () {
        return (VA = n.___cxa_can_catch = n.asm.ua).apply(null, arguments);
      }),
      Rx = (n.___cxa_is_pointer_type = function () {
        return (Rx = n.___cxa_is_pointer_type = n.asm.va).apply(null, arguments);
      }),
      wx = (n.dynCall_viji = function () {
        return (wx = n.dynCall_viji = n.asm.wa).apply(null, arguments);
      }),
      Px = (n.dynCall_ji = function () {
        return (Px = n.dynCall_ji = n.asm.xa).apply(null, arguments);
      }),
      Cx = (n.dynCall_vij = function () {
        return (Cx = n.dynCall_vij = n.asm.ya).apply(null, arguments);
      }),
      kx = (n.dynCall_iiiiiijii = function () {
        return (kx = n.dynCall_iiiiiijii = n.asm.za).apply(null, arguments);
      }),
      Fx = (n.dynCall_vj = function () {
        return (Fx = n.dynCall_vj = n.asm.Aa).apply(null, arguments);
      });
    function N7(he, le) {
      var Ge = Uo();
      try {
        ie(he)(le);
      } catch (nt) {
        if ((Oo(Ge), nt !== nt + 0)) throw nt;
        jo(1, 0);
      }
    }
    function U7(he, le) {
      var Ge = Uo();
      try {
        return ie(he)(le);
      } catch (nt) {
        if ((Oo(Ge), nt !== nt + 0)) throw nt;
        jo(1, 0);
      }
    }
    function O7(he, le, Ge) {
      var nt = Uo();
      try {
        return ie(he)(le, Ge);
      } catch (ht) {
        if ((Oo(nt), ht !== ht + 0)) throw ht;
        jo(1, 0);
      }
    }
    function D7(he, le, Ge) {
      var nt = Uo();
      try {
        ie(he)(le, Ge);
      } catch (ht) {
        if ((Oo(nt), ht !== ht + 0)) throw ht;
        jo(1, 0);
      }
    }
    function B7(he, le, Ge, nt) {
      var ht = Uo();
      try {
        ie(he)(le, Ge, nt);
      } catch (Tt) {
        if ((Oo(ht), Tt !== Tt + 0)) throw Tt;
        jo(1, 0);
      }
    }
    function V7(he, le, Ge, nt, ht) {
      var Tt = Uo();
      try {
        return ie(he)(le, Ge, nt, ht);
      } catch (Ct) {
        if ((Oo(Tt), Ct !== Ct + 0)) throw Ct;
        jo(1, 0);
      }
    }
    function H7(he, le, Ge, nt) {
      var ht = Uo();
      try {
        return ie(he)(le, Ge, nt);
      } catch (Tt) {
        if ((Oo(ht), Tt !== Tt + 0)) throw Tt;
        jo(1, 0);
      }
    }
    function G7(he, le, Ge, nt, ht, Tt, Ct) {
      var wt = Uo();
      try {
        return ie(he)(le, Ge, nt, ht, Tt, Ct);
      } catch (Ot) {
        if ((Oo(wt), Ot !== Ot + 0)) throw Ot;
        jo(1, 0);
      }
    }
    function W7(he, le, Ge, nt, ht, Tt, Ct, wt, Ot, hn) {
      var Hn = Uo();
      try {
        return ie(he)(le, Ge, nt, ht, Tt, Ct, wt, Ot, hn);
      } catch (zn) {
        if ((Oo(Hn), zn !== zn + 0)) throw zn;
        jo(1, 0);
      }
    }
    function z7(he, le, Ge, nt, ht) {
      var Tt = Uo();
      try {
        ie(he)(le, Ge, nt, ht);
      } catch (Ct) {
        if ((Oo(Tt), Ct !== Ct + 0)) throw Ct;
        jo(1, 0);
      }
    }
    function q7(he, le, Ge, nt, ht, Tt, Ct, wt, Ot, hn) {
      var Hn = Uo();
      try {
        ie(he)(le, Ge, nt, ht, Tt, Ct, wt, Ot, hn);
      } catch (zn) {
        if ((Oo(Hn), zn !== zn + 0)) throw zn;
        jo(1, 0);
      }
    }
    function Z7(he) {
      var le = Uo();
      try {
        ie(he)();
      } catch (Ge) {
        if ((Oo(le), Ge !== Ge + 0)) throw Ge;
        jo(1, 0);
      }
    }
    function X7(he, le, Ge, nt, ht, Tt) {
      var Ct = Uo();
      try {
        ie(he)(le, Ge, nt, ht, Tt);
      } catch (wt) {
        if ((Oo(Ct), wt !== wt + 0)) throw wt;
        jo(1, 0);
      }
    }
    function Y7(he, le, Ge, nt, ht, Tt, Ct, wt, Ot, hn, Hn) {
      var zn = Uo();
      try {
        ie(he)(le, Ge, nt, ht, Tt, Ct, wt, Ot, hn, Hn);
      } catch (Ta) {
        if ((Oo(zn), Ta !== Ta + 0)) throw Ta;
        jo(1, 0);
      }
    }
    function Q7(he, le, Ge, nt, ht) {
      var Tt = Uo();
      try {
        wx(he, le, Ge, nt, ht);
      } catch (Ct) {
        if ((Oo(Tt), Ct !== Ct + 0)) throw Ct;
        jo(1, 0);
      }
    }
    function K7(he, le) {
      var Ge = Uo();
      try {
        return Px(he, le);
      } catch (nt) {
        if ((Oo(Ge), nt !== nt + 0)) throw nt;
        jo(1, 0);
      }
    }
    function $7(he, le, Ge, nt) {
      var ht = Uo();
      try {
        Cx(he, le, Ge, nt);
      } catch (Tt) {
        if ((Oo(ht), Tt !== Tt + 0)) throw Tt;
        jo(1, 0);
      }
    }
    function J7(he, le, Ge, nt, ht, Tt, Ct, wt, Ot, hn) {
      var Hn = Uo();
      try {
        return kx(he, le, Ge, nt, ht, Tt, Ct, wt, Ot, hn);
      } catch (zn) {
        if ((Oo(Hn), zn !== zn + 0)) throw zn;
        jo(1, 0);
      }
    }
    function ej(he, le, Ge) {
      var nt = Uo();
      try {
        Fx(he, le, Ge);
      } catch (ht) {
        if ((Oo(nt), ht !== ht + 0)) throw ht;
        jo(1, 0);
      }
    }
    n.setTempRet0 = M;
    var HA;
    ue = function he() {
      (HA || K6(), HA || (ue = he));
    };
    function K6(he) {
      if (((he = he || o), Qe > 0 || (Ee(), Qe > 0))) return;
      function le() {
        HA || ((HA = !0), (n.calledRun = !0), !E && (pe(), a(n), n.onRuntimeInitialized && n.onRuntimeInitialized(), Ue()));
      }
      n.setStatus
        ? (n.setStatus('Running...'),
          setTimeout(function () {
            (setTimeout(function () {
              n.setStatus('');
            }, 1),
              le());
          }, 1))
        : le();
    }
    if (((n.run = K6), n.preInit))
      for (typeof n.preInit == 'function' && (n.preInit = [n.preInit]); n.preInit.length > 0;) n.preInit.pop()();
    return (K6(), n.ready);
  };
})();
let k_rE = moduloUnrar;
let k_Pv;
async function k_sE(t) {
  return (k_Pv || (k_Pv = await k_rE(t)), k_Pv);
}
async function k_cE({ wasmBinary: t, data: e, password: n = '' }) {
  let a = await k_sE(t && { wasmBinary: t }),
    i = new k_h6(a, e, n);
  return ((a.extractor = i), i);
}
import UNRAR_WASM from './unrar.wasm.bin';
let k_Ws = Uint8Array;

export { UNRAR_WASM, k_cE };

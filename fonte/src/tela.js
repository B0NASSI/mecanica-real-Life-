

let k_ph = Object.getOwnPropertyDescriptor(window, 'innerHeight');
let k_S6 = () => (k_ph && k_ph.get ? k_ph.get.call(window) : document.documentElement.clientHeight);
let k_Ox = () => {
  let t = k_S6(),
    e = screen.height - t;
  return navigator.standalone && innerWidth < t && e > 20 && e <= 70 ? e : 0;
};
if (navigator.standalone && k_ph && k_ph.get) {
  try {
    Object.defineProperty(window, 'innerHeight', { configurable: !0, get: () => k_S6() + k_Ox() });
  } catch {}
  let t = document.createElement('style');
  document.head.append(t);
  let e = () => {
    let n = k_Ox();
    t.textContent = n
      ? `html,body{height:${k_S6() + n}px!important;bottom:auto!important}#ui{bottom:${n}px!important}#sh{box-shadow:0 ${n}px 0 var(--pp)}#capa{padding-bottom:calc(22px + var(--sb) + ${n}px)!important}#fpA{margin-bottom:${n}px}`
      : '';
  };
  (e(), addEventListener('resize', e));
}

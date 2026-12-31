import { criaMalha } from './gente.js';
/* Torres da igreja da Itá antiga, que ficaram para fora quando o lago da usina subiu */
export function torres() {
  const m = criaMalha(),
    pa = '#c9a27c',
    cl = '#e4d6bd',
    es = '#20282c';
  for (const s of [-1, 1]) {
    const x = s * 5.2;
    m.cx(4.6, 17, 4.6, pa, x, 5.5, 0);
    for (const [y, a] of [[1.2, 0.5], [6.2, 0.35], [11, 0.35], [13.9, 0.6]]) m.cx(5.1, a, 5.1, cl, x, y, 0);
    for (const a of [-1, 1]) for (const b of [-1, 1]) m.cx(0.7, 15, 0.7, cl, x + a * 2.2, 6.3, b * 2.2);
    // vãos do sino e das janelas, com o arco em cima
    for (const [y, w, h] of [[12.2, 1.5, 1.9], [8.4, 1.1, 2.6], [3.4, 1.3, 2.8]])
      for (const k of [-1, 1]) {
        (m.cx(w, h, 0.1, es, x, y, k * 2.31), m.cx(0.1, h, w, es, x + k * 2.31, y, 0));
        (m.cil(w / 2, w / 2, 0.1, es, x, y + h / 2, k * 2.31, Math.PI / 2, 0, 0, 12), m.cil(w / 2, w / 2, 0.1, es, x + k * 2.31, y + h / 2, 0, 0, 0, Math.PI / 2, 12));
      }
    (m.cil(0.1, 3.3, 7, '#5d6f6a', x, 17.6, 0, 0, Math.PI / 4, 0, 4), m.cil(0.05, 0.05, 1.8, es, x, 21.8, 0, 0, 0, 0, 6), m.cx(0.9, 0.1, 0.1, es, x, 22.1, 0));
  }
  // resto da fachada entre as duas
  (m.cx(6, 4.2, 1.2, pa, 0, -0.4, 1.4), m.cx(6.2, 0.4, 1.5, cl, 0, 1.8, 1.4));
  return m.fim();
}

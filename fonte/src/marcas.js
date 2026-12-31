/* Marcas das empresas, desenhadas pelas imagens que o dono do jogo mandou. */
// marca da Sadia pela imagem do dono do jogo: S e pingo pretos, adia vermelho. x, y do canto, w largura
export function marcaSadia(c, x, y, w, cor = '#dc4131', corS = '#231f20') {
  (c.save(), c.translate(x, y), c.scale(w / 533, w / 533), c.translate(-353, -345));
  ((c.fillStyle = cor), c.beginPath());
  for (const o of [0, 276]) {
    (c.moveTo(523 + o, 422), c.lineTo(573 + o, 422), c.quadraticCurveTo(609 + o, 422, 609 + o, 457), c.lineTo(609 + o, 592), c.lineTo(549 + o, 592), c.quadraticCurveTo(514 + o, 592, 514 + o, 557));
    (c.lineTo(514 + o, 508), c.quadraticCurveTo(514 + o, 475, 549 + o, 475), c.lineTo(574 + o, 475), c.lineTo(574 + o, 455), c.lineTo(523 + o, 455), c.closePath(), c.rect(548 + o, 508, 26, 51));
  }
  (c.moveTo(687, 369), c.lineTo(721, 369), c.lineTo(721, 592), c.lineTo(661, 592), c.quadraticCurveTo(627, 592, 627, 557), c.lineTo(627, 457), c.quadraticCurveTo(627, 422, 661, 422), c.lineTo(687, 422), c.closePath(), c.rect(661, 455, 26, 104));
  (c.rect(739, 422, 35, 170), c.fill('evenodd'));
  ((c.strokeStyle = c.fillStyle = corS), (c.lineWidth = 34), (c.lineCap = 'butt'), c.beginPath());
  (c.moveTo(518, 365), c.bezierCurveTo(440, 356, 371, 380, 371, 427), c.bezierCurveTo(371, 490, 506, 478, 506, 541), c.bezierCurveTo(506, 592, 440, 592, 376, 553), c.stroke());
  (c.beginPath(), c.arc(756, 386, 19, 0, 7), c.fill(), c.restore());
}
// marca da Coperdia pela imagem do dono do jogo: arcos verde e amarelo, nome preto
export function marcaCop(c, x, y, w) {
  const G = (a, b, d, e, k, q) => { const g = c.createLinearGradient(a, b, d, e); (g.addColorStop(0, k), g.addColorStop(1, q)); return g; },
    P = (...p) => p.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b)));
  (c.save(), c.translate(x, y), c.scale(w / 408, w / 408), c.translate(-414, -218));
  c.fillStyle = G(565, 300, 690, 225, '#62a83d', '#2e733c');
  (c.beginPath(), c.moveTo(557.5, 305), c.bezierCurveTo(572, 262, 600, 218, 668, 218), c.bezierCurveTo(712, 218, 736, 236, 748, 265), c.lineTo(698, 265), c.lineTo(673, 234), c.lineTo(667, 229), c.bezierCurveTo(637, 246, 620, 275, 611, 305), c.closePath(), c.fill());
  ((c.fillStyle = G(630, 300, 740, 222, '#f6cb46', '#e5942f')), c.beginPath(), c.moveTo(625.5, 305), c.bezierCurveTo(640, 262, 665, 226, 703, 221), c.bezierCurveTo(725, 217, 750, 217, 773, 222), c.bezierCurveTo(725, 222, 695, 250, 680, 305), c.closePath(), c.fill());
  ((c.fillStyle = c.strokeStyle = '#0c0c0c'), (c.lineWidth = 15));
  (c.beginPath(), c.ellipse(451.5, 368, 30.5, 31.7, 0, 0.92, 5.36), c.stroke());
  (c.beginPath(), c.ellipse(508.5, 368, 30, 31.7, 0, 0, 6.2832), c.stroke());
  const q = Math.PI / 2;
  c.beginPath();
  (P([550.5, 329], [569, 329]), c.arc(569, 356.7, 27.7, -q, q), c.lineTo(566, 384.4), c.lineTo(566, 407), c.lineTo(550.5, 407), c.closePath());
  (P([566, 344]), c.arc(568, 357, 13, -q, q), c.lineTo(566, 370), c.closePath());
  (P([635.5, 329], [618, 329]), c.quadraticCurveTo(601.5, 329, 601.5, 345), c.lineTo(601.5, 391), c.quadraticCurveTo(601.5, 407, 618, 407), c.lineTo(635.5, 407), c.lineTo(635.5, 392), c.lineTo(616, 392), c.lineTo(616, 375), c.lineTo(633, 375), c.lineTo(633, 361), c.lineTo(616, 361), c.lineTo(616, 344), c.lineTo(635.5, 344), c.closePath());
  (P([622.5, 320], [633.5, 320], [630, 326], [620, 326]), c.closePath());
  (P([640, 329], [657, 329]), c.arc(657, 357.2, 28.2, -q, 0.95), c.lineTo(691.5, 407), c.lineTo(673.5, 407), c.lineTo(657.5, 384.5), c.lineTo(655, 384.5), c.lineTo(655, 407), c.lineTo(640, 407), c.closePath());
  (P([655, 344]), c.arc(657.5, 357, 13.2, -q, q), c.lineTo(655, 370), c.closePath());
  (P([696, 329], [705, 329]), c.ellipse(705, 368, 39.5, 39, 0, -q, q), c.lineTo(696, 407), c.closePath());
  (P([710.5, 344]), c.bezierCurveTo(736, 352, 736, 383, 710.5, 391), c.closePath());
  c.rect(750, 329, 15, 78);
  (P([770, 329], [786, 329]), c.bezierCurveTo(801, 329, 805, 338, 808, 351), c.lineTo(822.5, 407), c.lineTo(808, 407), c.lineTo(802, 384), c.lineTo(785, 384), c.lineTo(785, 407), c.lineTo(770, 407), c.closePath());
  (P([785, 344]), c.bezierCurveTo(792, 345, 793, 353, 795, 359), c.lineTo(799.5, 374), c.lineTo(785, 374), c.closePath());
  (c.fill('evenodd'), c.restore());
}
// a marca centrada em (cx, cy), do maior tamanho que cabe em w x h
export const cabeSadia = (c, cx, cy, w, h, cor, corS) => {
  const k = Math.min(w, h / 0.475);
  marcaSadia(c, cx - k / 2, cy - k * 0.238, k, cor, corS);
};
export const cabeCop = (c, cx, cy, w, h) => {
  const k = Math.min(w, h / 0.463);
  marcaCop(c, cx - k / 2, cy - k * 0.2315, k);
};

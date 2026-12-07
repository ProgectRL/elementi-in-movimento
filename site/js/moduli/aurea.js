// Elementi II.11: dividere un segmento in media ed estrema ragione (sezione aurea).
import { el, clear, pt, dist, poly, fmt } from '../lib/geo.js';
import { Player } from '../lib/player.js';

const svg = document.getElementById('fig');
const readout = document.getElementById('readout');

const S = 200;
const A = pt(200, 200), B = pt(A.x + S, A.y), C = pt(A.x, A.y + S), D = pt(B.x, C.y);
const E = pt(A.x, (A.y + C.y) / 2);
const EB = dist(E, B);
const F = pt(A.x, E.y - EB);
const AF = A.y - F.y;
const H = pt(A.x + AF, A.y), G = pt(H.x, F.y), K = pt(H.x, C.y);

const steps = [
  'Il segmento AB da dividere. Cerchiamo un punto H tale che il quadrato su AH sia uguale al rettangolo formato da AB e HB.',
  'Costruiamo il quadrato ABDC sul segmento AB.',
  'Prendiamo il punto medio E del lato AC e tracciamo il segmento EB.',
  'Prolunghiamo CA oltre A fino a F, in modo che EF sia lungo quanto EB (con il compasso centrato in E).',
  'Costruiamo il quadrato AFGH sul segmento AF: il suo vertice H cade proprio sul segmento AB.',
  'Prolunghiamo GH fino a K sul lato CD. Il rettangolo HBDK ha i lati HB e BD = AB, e ha la stessa area del quadrato AFGH.',
  'Il punto H divide AB in media ed estrema ragione: AB sta ad AH come AH sta ad HB. Il rapporto è il numero d\'oro, circa 1,618.',
];

const label = (P, t, dx = 0, dy = 0) => el('text', { x: P.x + dx, y: P.y + dy, class: 's-label', text: t }, svg);
const dot = (P) => el('circle', { cx: P.x, cy: P.y, r: 4.5, style: 'fill:var(--ink)' }, svg);

function draw(i) {
  clear(svg);
  const gold = 'var(--accent-4)';
  if (i >= 5) {
    el('rect', { x: H.x, y: H.y, width: B.x - H.x, height: S, class: 'fade-in', style: `fill:${gold}; fill-opacity:.45` }, svg);
    el('line', { x1: H.x, y1: H.y, x2: K.x, y2: K.y, class: 's-line' }, svg);
    label(K, 'K', -5, 22);
  }
  if (i >= 4) {
    el('polygon', { points: poly([A, F, G, H]), class: 'fade-in', style: `fill:${gold}; fill-opacity:.45; stroke:var(--ink); stroke-width:2` }, svg);
    label(G, 'G', 6, -4);
  }
  if (i >= 1) {
    el('polygon', { points: poly([A, B, D, C]), class: 's-line', style: 'fill:none' }, svg);
    label(C, 'C', -22, 6); label(D, 'D', 8, 6);
  }
  if (i >= 2) {
    el('line', { x1: E.x, y1: E.y, x2: B.x, y2: B.y, style: 'stroke:var(--accent-2); stroke-width:2.5' }, svg);
    dot(E); label(E, 'E', -22, 6);
  }
  if (i >= 3) {
    // arco del compasso da B a F, centro E
    el('path', { d: `M ${B.x} ${B.y} A ${EB} ${EB} 0 0 0 ${F.x} ${F.y}`, class: 's-guide', style: 'stroke:var(--accent-2)' }, svg);
    el('line', { x1: A.x, y1: A.y, x2: F.x, y2: F.y, class: 's-line' }, svg);
    el('line', { x1: E.x, y1: E.y, x2: F.x, y2: F.y, style: 'stroke:var(--accent-2); stroke-width:2.5; stroke-dasharray:6 4' }, svg);
    dot(F); label(F, 'F', -22, 6);
  }
  el('line', { x1: A.x, y1: A.y, x2: B.x, y2: B.y, style: 'stroke:var(--ink); stroke-width:4' }, svg);
  dot(A); dot(B); label(A, 'A', -22, -6); label(B, 'B', 8, -6);
  if (i >= 4) { el('circle', { cx: H.x, cy: H.y, r: 7, class: 's-point' }, svg); label(H, 'H', 6, -10); }

  const ab = 1, ah = AF / S, hb = 1 - ah;
  let html = '';
  if (i >= 4) html += `<span>AB = <b>1</b></span><span>AH = <b>${fmt(ah, 3)}</b></span><span>HB = <b>${fmt(hb, 3)}</b></span>`;
  if (i >= 5) html += `<span>AH² = ${fmt(ah * ah, 3)} &nbsp; AB × HB = ${fmt(ab * hb, 3)}</span>`;
  if (i >= 6) html += `<span class="ok">AB / AH = ${fmt(ab / ah, 3)} = AH / HB = ${fmt(ah / hb, 3)}</span>`;
  readout.innerHTML = html;
}

new Player(document.getElementById('lab'), { steps, render: draw });

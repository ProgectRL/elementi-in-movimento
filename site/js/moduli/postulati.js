// Elementi I.1: costruire un triangolo equilatero su un segmento dato.
import { el, set, clear, pt, dist, circleCircle, clamp, draggable } from '../lib/geo.js';
import { Player } from '../lib/player.js';

const svg = document.getElementById('fig');
const W = 640, H = 400;

const A = pt(240, 220);
const B = pt(400, 220);

const layer = el('g', {}, svg);
const handles = el('g', {}, svg);

const steps = [
  'Partiamo da un segmento AB. Il compito: costruire su di esso un triangolo con tre lati uguali.',
  'Postulato 3: tracciamo il cerchio con centro A e raggio AB.',
  'Ancora il postulato 3: tracciamo il cerchio con centro B e lo stesso raggio BA.',
  'I due cerchi si incontrano in un punto: chiamiamolo C.',
  'Postulato 1: tracciamo i segmenti CA e CB.',
  'CA = AB perché sono raggi del primo cerchio; CB = AB perché sono raggi del secondo. Quindi CA = CB = AB: il triangolo ABC è equilatero.',
];

function draw(i) {
  clear(layer);
  const r = dist(A, B);
  const [c1, c2] = circleCircle(A, r, B, r);
  // Scegliamo l'intersezione "sopra" il segmento (y minore).
  const C = c1 && c2 ? (c1.y < c2.y ? c1 : c2) : null;

  if (i >= 1) el('circle', { cx: A.x, cy: A.y, r, class: i === 1 ? 's-line fade-in' : 's-thin', style: 'stroke: var(--accent-2)' }, layer);
  if (i >= 2) el('circle', { cx: B.x, cy: B.y, r, class: i === 2 ? 's-line fade-in' : 's-thin', style: 'stroke: var(--accent-3)' }, layer);

  if (i >= 4 && C) {
    el('polygon', { points: `${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y}`, class: 'fade-in',
      style: `fill: var(--accent); fill-opacity: ${i >= 5 ? 0.18 : 0.08}; stroke: none` }, layer);
    el('line', { x1: C.x, y1: C.y, x2: A.x, y2: A.y, class: 's-line fade-in', style: 'stroke: var(--accent-2); stroke-width: 3' }, layer);
    el('line', { x1: C.x, y1: C.y, x2: B.x, y2: B.y, class: 's-line fade-in', style: 'stroke: var(--accent-3); stroke-width: 3' }, layer);
  }
  el('line', { x1: A.x, y1: A.y, x2: B.x, y2: B.y, class: 's-line', style: 'stroke-width: 3' }, layer);

  if (i >= 5 && C) {
    // Tacche di uguaglianza sui tre lati.
    for (const [P, Q] of [[A, B], [B, C], [C, A]]) {
      const m = pt((P.x + Q.x) / 2, (P.y + Q.y) / 2);
      const d = dist(P, Q);
      const n = pt(-(Q.y - P.y) / d, (Q.x - P.x) / d);
      el('line', { x1: m.x - n.x * 8, y1: m.y - n.y * 8, x2: m.x + n.x * 8, y2: m.y + n.y * 8, class: 's-line' }, layer);
    }
    el('text', { x: 20, y: 30, class: 's-label', text: `AB = BC = CA = ${Math.round(r)}` }, layer);
  }

  if (i >= 3 && C) {
    el('circle', { cx: C.x, cy: C.y, r: 6, class: 's-point fade-in' }, layer);
    el('text', { x: C.x, y: C.y - 14, 'text-anchor': 'middle', class: 's-label', text: 'C' }, layer);
  }
  el('text', { x: A.x - 16, y: A.y + 24, class: 's-label', text: 'A' }, layer);
  el('text', { x: B.x + 8, y: B.y + 24, class: 's-label', text: 'B' }, layer);

  set(hA, { cx: A.x, cy: A.y });
  set(hB, { cx: B.x, cy: B.y });
}

const hA = el('circle', { r: 9 }, handles);
const hB = el('circle', { r: 9 }, handles);

function moveTo(P, q) {
  const old = pt(P.x, P.y);
  P.x = clamp(q.x, 30, W - 30);
  P.y = clamp(q.y, 40, H - 20);
  if (dist(A, B) < 40) { P.x = old.x; P.y = old.y; return; } // evita segmenti troppo corti
  player.refresh();
}
draggable(svg, hA, { onMove: (q) => moveTo(A, q), getPos: () => A, label: 'Punto A' });
draggable(svg, hB, { onMove: (q) => moveTo(B, q), getPos: () => B, label: 'Punto B' });

const player = new Player(document.getElementById('lab'), { steps, render: draw });

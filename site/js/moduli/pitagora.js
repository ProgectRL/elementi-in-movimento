// Elementi I.47: il teorema di Pitagora con la dimostrazione di Euclide.
import { el, set, clear, pt, dist, squareOn, foot, poly, svgPoint, fmt } from '../lib/geo.js';
import { Player } from '../lib/player.js';

const svg = document.getElementById('fig');
const readout = document.getElementById('readout');

const A = pt(220, 300);
const B = pt(420, 300);
const M = pt(320, 300);
const R = 100;
let theta = (62 * Math.PI) / 180; // posizione di C sul semicerchio
const C = () => pt(M.x + R * Math.cos(theta), M.y - R * Math.sin(theta));

const layer = el('g', {}, svg);
const handleLayer = el('g', {}, svg);

const steps = [
  'Un triangolo rettangolo ABC: l\'angolo retto è in C, l\'ipotenusa è AB. C sta sul semicerchio di diametro AB, quindi l\'angolo in C resta retto mentre lo sposti.',
  'Costruiamo un quadrato su ciascun lato. Confrontiamo le loro aree.',
  'Da C abbassiamo la perpendicolare all\'ipotenusa e la prolunghiamo: taglia il quadrato grande in due rettangoli.',
  'Il quadrato sul cateto AC ha la stessa area del rettangolo vicino ad A (Euclide lo dimostra con due triangoli uguali).',
  'Allo stesso modo, il quadrato sul cateto BC ha la stessa area del rettangolo vicino a B.',
  'I due rettangoli formano il quadrato sull\'ipotenusa. Quindi: quadrato su AC + quadrato su BC = quadrato su AB.',
];

// Unità: l'ipotenusa misura 10, così il suo quadrato vale 100.
const unit = dist(A, B) / 10;
const area = (P, Q) => (dist(P, Q) / unit) ** 2;

function draw(i) {
  clear(layer);
  const c = C();
  const sqC = squareOn(A, B, c);   // sull'ipotenusa
  const sqB = squareOn(A, c, B);   // sul cateto AC (b)
  const sqA = squareOn(c, B, A);   // sul cateto BC (a)
  const H = foot(c, A, B);
  const H2 = pt(H.x, sqC[2].y);

  const blue = 'var(--accent-2)';
  const green = 'var(--accent-3)';

  if (i >= 1) {
    const fillB = i >= 3 ? blue : 'var(--ink-soft)';
    const fillA = i >= 4 ? green : 'var(--ink-soft)';
    el('polygon', { points: poly(sqB), class: 'fade-in', style: `fill:${fillB}; fill-opacity:${i >= 3 ? 0.3 : 0.08}; stroke:var(--ink); stroke-width:1.5` }, layer);
    el('polygon', { points: poly(sqA), class: 'fade-in', style: `fill:${fillA}; fill-opacity:${i >= 4 ? 0.3 : 0.08}; stroke:var(--ink); stroke-width:1.5` }, layer);
    el('polygon', { points: poly(sqC), class: 'fade-in', style: 'fill:var(--ink-soft); fill-opacity:0.06; stroke:var(--ink); stroke-width:1.5' }, layer);

    if (i >= 3) el('polygon', { points: poly([A, H, H2, sqC[3]]), class: 'fade-in', style: `fill:${blue}; fill-opacity:0.3; stroke:none` }, layer);
    if (i >= 4) el('polygon', { points: poly([H, B, sqC[2], H2]), class: 'fade-in', style: `fill:${green}; fill-opacity:0.3; stroke:none` }, layer);

    const cen = (q) => pt((q[0].x + q[2].x) / 2, (q[0].y + q[2].y) / 2);
    const lab = (q, t) => { const p = cen(q); el('text', { x: p.x, y: p.y + 5, 'text-anchor': 'middle', class: 's-label', text: t }, layer); };
    lab(sqB, `b² = ${fmt(area(A, c), 1)}`);
    lab(sqA, `a² = ${fmt(area(c, B), 1)}`);
    if (i < 3) lab(sqC, 'c² = 100');
  }

  if (i >= 2) {
    el('line', { x1: c.x, y1: c.y, x2: H2.x, y2: H2.y, class: 's-guide fade-in' }, layer);
    el('circle', { cx: H.x, cy: H.y, r: 3.5, style: 'fill: var(--ink)' }, layer);
  }
  if (i >= 3) {
    const y = (A.y + sqC[3].y) / 2 + 5;
    el('text', { x: (A.x + H.x) / 2, y, 'text-anchor': 'middle', class: 's-label', text: fmt(area(A, c), 1) }, layer);
  }
  if (i >= 4) {
    const y = (A.y + sqC[3].y) / 2 + 5;
    el('text', { x: (H.x + B.x) / 2, y, 'text-anchor': 'middle', class: 's-label', text: fmt(area(c, B), 1) }, layer);
  }

  // Semicerchio guida e triangolo
  el('path', { d: `M ${A.x} ${A.y} A ${R} ${R} 0 0 1 ${B.x} ${B.y}`, class: 's-guide' }, layer);
  el('polygon', { points: poly([A, B, c]), style: 'fill: var(--accent-4); fill-opacity: .35; stroke: var(--ink); stroke-width: 2.5' }, layer);
  // segno dell'angolo retto in C
  const u1 = pt((A.x - c.x) / dist(A, c), (A.y - c.y) / dist(A, c));
  const u2 = pt((B.x - c.x) / dist(B, c), (B.y - c.y) / dist(B, c));
  const s = 14;
  el('path', { d: `M ${c.x + u1.x * s} ${c.y + u1.y * s} L ${c.x + (u1.x + u2.x) * s} ${c.y + (u1.y + u2.y) * s} L ${c.x + u2.x * s} ${c.y + u2.y * s}`, class: 's-thin' }, layer);

  el('text', { x: A.x - 20, y: A.y + 5, class: 's-label', text: 'A' }, layer);
  el('text', { x: B.x + 8, y: B.y + 5, class: 's-label', text: 'B' }, layer);
  el('text', { x: c.x - 5, y: c.y - 14, class: 's-label', text: 'C' }, layer);

  set(hC, { cx: c.x, cy: c.y });

  const a2 = area(c, B), b2 = area(A, c);
  readout.innerHTML = `<span>a² = <b>${fmt(a2, 1)}</b></span><span>b² = <b>${fmt(b2, 1)}</b></span>` +
    `<span>a² + b² = <b>${fmt(a2 + b2, 1)}</b></span><span>c² = <b>100,0</b></span>` +
    (i >= 5 ? '<span class="ok">✓ a² + b² = c²</span>' : '');
}

const hC = el('circle', { r: 10 }, handleLayer);
const minT = (30 * Math.PI) / 180, maxT = (150 * Math.PI) / 180;
const setTheta = (t) => { theta = Math.min(maxT, Math.max(minT, t)); player.refresh(); };

let dragging = false;
hC.setAttribute('tabindex', '0');
hC.setAttribute('role', 'slider');
hC.setAttribute('aria-label', 'Vertice C: trascina lungo il semicerchio, oppure usa le frecce');
hC.classList.add('s-handle');
hC.addEventListener('pointerdown', (e) => { dragging = true; hC.setPointerCapture(e.pointerId); e.preventDefault(); });
hC.addEventListener('pointermove', (e) => {
  if (!dragging) return;
  const p = svgPoint(svg, e);
  setTheta(Math.atan2(M.y - p.y, p.x - M.x));
});
hC.addEventListener('pointerup', () => { dragging = false; });
hC.addEventListener('keydown', (e) => {
  const d = { ArrowLeft: 0.05, ArrowUp: 0.05, ArrowRight: -0.05, ArrowDown: -0.05 }[e.key];
  if (d) { e.preventDefault(); setTheta(theta + d); }
});

const player = new Player(document.getElementById('lab'), { steps, render: draw });

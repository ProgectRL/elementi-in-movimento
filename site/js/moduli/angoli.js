// Elementi I.32: gli angoli di un triangolo sommano due angoli retti.
import { el, clear, pt, sub, add, mul, dist, clamp, draggable } from '../lib/geo.js';
import { Player } from '../lib/player.js';

const svg = document.getElementById('fig');
const readout = document.getElementById('readout');
const A = pt(250, 90), B = pt(120, 320), C = pt(390, 320);
const COL = { a: 'var(--accent-2)', b: 'var(--accent-3)', c: 'var(--accent-4)' };

const layer = el('g', {}, svg);
const handles = el('g', {}, svg);

const unit = (v) => { const l = Math.hypot(v.x, v.y) || 1; return pt(v.x / l, v.y / l); };
const deg = (u, v) => (Math.acos(clamp((u.x * v.x + u.y * v.y), -1, 1)) * 180) / Math.PI;

/** Spicchio colorato nel vertice P, tra le direzioni verso U e verso V. */
function wedge(P, U, V, r, color, label) {
  const u = unit(sub(U, P)), v = unit(sub(V, P));
  let a1 = Math.atan2(u.y, u.x), a2 = Math.atan2(v.y, v.x);
  let d = a2 - a1;
  while (d <= -Math.PI) d += 2 * Math.PI;
  while (d > Math.PI) d -= 2 * Math.PI;
  const p1 = add(P, mul(u, r)), p2 = add(P, mul(v, r));
  el('path', { d: `M ${P.x} ${P.y} L ${p1.x} ${p1.y} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${p2.x} ${p2.y} Z`,
    class: 'fade-in', style: `fill:${color}; fill-opacity:.55; stroke:${color}; stroke-width:1.5` }, layer);
  if (label) {
    const m = unit(add(u, v));
    const q = add(P, mul(m, r + 14));
    el('text', { x: q.x, y: q.y + 5, 'text-anchor': 'middle', class: 's-label', style: 'font-weight:bold', text: label }, layer);
  }
}

const steps = [
  'Un triangolo qualsiasi ABC con i suoi tre angoli: α in A, β in B, γ in C.',
  'Prolunghiamo il lato BC oltre C, fino a un punto D.',
  'Da C tracciamo la retta CE parallela al lato BA (è possibile grazie al quinto postulato).',
  'La retta AC taglia le due parallele: l\'angolo ACE è alterno interno ad α, quindi è uguale ad α.',
  'La retta BD taglia le due parallele: l\'angolo ECD è corrispondente a β, quindi è uguale a β.',
  'In C ora ci sono γ, α e β uno accanto all\'altro, e insieme formano l\'angolo piatto BCD: due angoli retti, 180°.',
];

function draw(i) {
  clear(layer);
  const dirBC = unit(sub(C, B));
  const D = add(C, mul(dirBC, 150));
  const dirBA = unit(sub(A, B));
  const E = add(C, mul(dirBA, 150));
  const E2 = sub(C, mul(dirBA, 60));

  el('polygon', { points: `${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y}`, style: 'fill:var(--ink-soft); fill-opacity:.06' }, layer);
  wedge(A, B, C, 34, COL.a, 'α');
  wedge(B, C, A, 34, COL.b, 'β');
  wedge(C, A, B, 30, COL.c, 'γ');

  if (i >= 1) {
    el('line', { x1: C.x, y1: C.y, x2: D.x, y2: D.y, class: 's-guide' }, layer);
    el('text', { x: D.x + 6, y: D.y + 18, class: 's-label', text: 'D' }, layer);
  }
  if (i >= 2) {
    el('line', { x1: E2.x, y1: E2.y, x2: E.x, y2: E.y, class: 's-line fade-in', style: 'stroke:var(--accent); stroke-width:2.5' }, layer);
    el('text', { x: E.x + 6, y: E.y, class: 's-label', text: 'E' }, layer);
  }
  if (i >= 3) wedge(C, A, E, 52, COL.a, 'α');
  if (i >= 4) wedge(C, E, D, 52, COL.b, 'β');
  if (i >= 5) {
    el('path', { d: `M ${C.x - dirBC.x * 70} ${C.y - dirBC.y * 70} L ${D.x} ${D.y}`, style: 'stroke:var(--ink); stroke-width:4; stroke-opacity:.35' }, layer);
  }

  el('polygon', { points: `${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y}`, class: 's-line', style: 'stroke-width:2.5; fill:none' }, layer);
  el('text', { x: A.x, y: A.y - 16, 'text-anchor': 'middle', class: 's-label', text: 'A' }, layer);
  el('text', { x: B.x - 18, y: B.y + 18, class: 's-label', text: 'B' }, layer);
  el('text', { x: C.x - 4, y: C.y + 26, class: 's-label', text: 'C' }, layer);

  const a = deg(unit(sub(B, A)), unit(sub(C, A)));
  const b = deg(unit(sub(C, B)), unit(sub(A, B)));
  const c = deg(unit(sub(A, C)), unit(sub(B, C)));
  const r = (x) => Math.round(x);
  readout.innerHTML = `<span>α = <b>${r(a)}°</b></span><span>β = <b>${r(b)}°</b></span><span>γ = <b>${r(c)}°</b></span>` +
    `<span>α + β + γ = <b>${r(a + b + c)}°</b></span>`;
  for (const [h, P] of [[hA, A], [hB, B], [hC, C]]) { h.setAttribute('cx', P.x); h.setAttribute('cy', P.y); }
}

const hA = el('circle', { r: 9 }, handles);
const hB = el('circle', { r: 9 }, handles);
const hC = el('circle', { r: 9 }, handles);

function move(P, q) {
  const old = pt(P.x, P.y);
  P.x = clamp(q.x, 30, 470); P.y = clamp(q.y, 40, 370);
  // evita triangoli troppo schiacciati
  const area = Math.abs((B.x - A.x) * (C.y - A.y) - (C.x - A.x) * (B.y - A.y)) / 2;
  if (area < 2500 || dist(A, B) < 50 || dist(B, C) < 50 || dist(C, A) < 50) { P.x = old.x; P.y = old.y; return; }
  player.refresh();
}
draggable(svg, hA, { onMove: (q) => move(A, q), getPos: () => A, label: 'Vertice A' });
draggable(svg, hB, { onMove: (q) => move(B, q), getPos: () => B, label: 'Vertice B' });
draggable(svg, hC, { onMove: (q) => move(C, q), getPos: () => C, label: 'Vertice C' });

const player = new Player(document.getElementById('lab'), { steps, render: draw });

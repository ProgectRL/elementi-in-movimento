// Sull'equilibrio dei piani I.6-7: la legge della leva.
import { el, clear } from '../lib/geo.js';

const svg = document.getElementById('fig');
const readout = document.getElementById('readout');
const ids = ['m1', 'd1', 'm2', 'd2'];
const inputs = Object.fromEntries(ids.map((id) => [id, document.getElementById(id)]));
const outs = Object.fromEntries(ids.map((id) => [id, document.getElementById(id + 'o')]));

const F = { x: 320, y: 170 };   // fulcro
const U = 27;                    // pixel per unità di distanza
const HALF = 10.6 * U;
let angle = 0;                   // gradi, attuale
let target = 0;                  // gradi, verso cui tende
let raf = 0;

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const val = (id) => Number(inputs[id].value);

function rot(dx) {
  const a = (angle * Math.PI) / 180;
  return { x: F.x + dx * Math.cos(a), y: F.y + dx * Math.sin(a) };
}

function draw() {
  clear(svg);
  // base e fulcro
  el('rect', { x: 40, y: 300, width: 560, height: 8, rx: 3, style: 'fill: var(--line)' }, svg);
  el('polygon', { points: `${F.x},${F.y + 4} ${F.x - 34},300 ${F.x + 34},300`, style: 'fill: var(--ink-soft)' }, svg);

  // asta
  const L = rot(-HALF), R = rot(HALF);
  el('line', { x1: L.x, y1: L.y, x2: R.x, y2: R.y, style: 'stroke: var(--accent-4); stroke-width: 10; stroke-linecap: round' }, svg);
  for (let k = -10; k <= 10; k++) {
    if (k === 0) continue;
    const p = rot(k * U);
    el('circle', { cx: p.x, cy: p.y, r: 2, style: 'fill: var(--ink)' }, svg);
  }
  el('circle', { cx: F.x, cy: F.y, r: 6, style: 'fill: var(--ink)' }, svg);

  // pesi
  const weight = (d, m, color, side) => {
    const p = rot(side * d * U);
    const s = 16 + Math.sqrt(m) * 13;
    const len = 46;
    el('line', { x1: p.x, y1: p.y, x2: p.x, y2: p.y + len, class: 's-thin' }, svg);
    el('rect', { x: p.x - s / 2, y: p.y + len, width: s, height: s, rx: 4, style: `fill:${color}; fill-opacity:.85` }, svg);
    el('text', { x: p.x, y: p.y + len + s / 2 + 5, 'text-anchor': 'middle', class: 's-label', style: 'fill:#fff; font-weight:bold', text: m }, svg);
  };
  weight(val('d1'), val('m1'), 'var(--accent-2)', -1);
  weight(val('d2'), val('m2'), 'var(--accent)', 1);
}

function update() {
  ids.forEach((id) => { outs[id].textContent = inputs[id].value; });
  const t1 = val('m1') * val('d1');
  const t2 = val('m2') * val('d2');
  target = Math.max(-14, Math.min(14, (t2 - t1) * 0.9));
  const verdict = t1 === t2 ? '<span class="ok">✓ In equilibrio</span>'
    : t1 > t2 ? '<span>Scende il lato <b>sinistro</b></span>' : '<span>Scende il lato <b>destro</b></span>';
  readout.innerHTML = `<span>Sinistra: ${val('m1')} × ${val('d1')} = <b>${t1}</b></span>` +
    `<span>Destra: ${val('m2')} × ${val('d2')} = <b>${t2}</b></span>${verdict}`;
  if (reduce) { angle = target; draw(); return; }
  if (!raf) raf = requestAnimationFrame(step);
}

function step() {
  angle += (target - angle) * 0.12;
  if (Math.abs(target - angle) < 0.02) angle = target;
  draw();
  raf = angle === target ? 0 : requestAnimationFrame(step);
}

ids.forEach((id) => inputs[id].addEventListener('input', update));
update();
draw();

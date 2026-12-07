// Elementi III.20, 21, 31: angolo al centro e angolo alla circonferenza.
import { el, clear, pt, svgPoint, fmt } from '../lib/geo.js';

const svg = document.getElementById('fig');
const readout = document.getElementById('readout');
const O = pt(250, 210), R = 165;
const TAU = 2 * Math.PI;
const ang = { A: (205 * Math.PI) / 180, B: (335 * Math.PI) / 180, P: (100 * Math.PI) / 180 };

const at = (t) => pt(O.x + R * Math.cos(t), O.y - R * Math.sin(t));
const norm = (t) => ((t % TAU) + TAU) % TAU;
const ccw = (from, to) => norm(to - from);   // ampiezza antioraria da `from` a `to`

const layer = el('g', {}, svg);
const handles = el('g', {}, svg);

function arcPath(t1, span, r) {
  // arco antiorario (sullo schermo) da t1 per `span` radianti, raggio r, centro O
  const p1 = pt(O.x + r * Math.cos(t1), O.y - r * Math.sin(t1));
  const p2 = pt(O.x + r * Math.cos(t1 + span), O.y - r * Math.sin(t1 + span));
  return { p1, p2, large: span > Math.PI ? 1 : 0 };
}

function draw() {
  clear(layer);
  const A = at(ang.A), B = at(ang.B), P = at(ang.P);
  // arco AB che NON contiene P
  let start, span;
  if (ccw(ang.A, ang.P) < ccw(ang.A, ang.B)) { start = ang.B; span = ccw(ang.B, ang.A); }
  else { start = ang.A; span = ccw(ang.A, ang.B); }
  const central = (span * 180) / Math.PI;

  el('circle', { cx: O.x, cy: O.y, r: R, class: 's-line', style: 'stroke-width:2' }, layer);
  // arco evidenziato
  const big = arcPath(start, span, R);
  el('path', { d: `M ${big.p1.x} ${big.p1.y} A ${R} ${R} 0 ${big.large} 0 ${big.p2.x} ${big.p2.y}`, style: 'fill:none; stroke:var(--accent-3); stroke-width:7; stroke-opacity:.6' }, layer);

  // angolo al centro
  const w = arcPath(start, span, 46);
  el('path', { d: `M ${O.x} ${O.y} L ${w.p1.x} ${w.p1.y} A 46 46 0 ${w.large} 0 ${w.p2.x} ${w.p2.y} Z`, style: 'fill:var(--accent-2); fill-opacity:.45; stroke:var(--accent-2)' }, layer);
  // angolo alla circonferenza in P
  const tA = Math.atan2(-(A.y - P.y), A.x - P.x), tB = Math.atan2(-(B.y - P.y), B.x - P.x);
  let s0 = tA, sp = norm(tB - tA);
  if (sp > Math.PI) { s0 = tB; sp = TAU - sp; }
  const q1 = pt(P.x + 40 * Math.cos(s0), P.y - 40 * Math.sin(s0)), q2 = pt(P.x + 40 * Math.cos(s0 + sp), P.y - 40 * Math.sin(s0 + sp));
  el('path', { d: `M ${P.x} ${P.y} L ${q1.x} ${q1.y} A 40 40 0 0 0 ${q2.x} ${q2.y} Z`, style: 'fill:var(--accent); fill-opacity:.45; stroke:var(--accent)' }, layer);
  const inscribed = (sp * 180) / Math.PI;

  for (const Q of [A, B]) {
    el('line', { x1: O.x, y1: O.y, x2: Q.x, y2: Q.y, style: 'stroke:var(--accent-2); stroke-width:2.5' }, layer);
    el('line', { x1: P.x, y1: P.y, x2: Q.x, y2: Q.y, style: 'stroke:var(--accent); stroke-width:2.5' }, layer);
  }
  el('circle', { cx: O.x, cy: O.y, r: 4.5, style: 'fill:var(--ink)' }, layer);
  const lab = (Q, t) => { const d = pt((Q.x - O.x) / R, (Q.y - O.y) / R); el('text', { x: Q.x + d.x * 22 - 5, y: Q.y + d.y * 22 + 5, class: 's-label', text: t }, layer); };
  lab(A, 'A'); lab(B, 'B'); lab(P, 'P');
  el('text', { x: O.x + 8, y: O.y + 22, class: 's-label', text: 'O' }, layer);

  for (const k of ['A', 'B', 'P']) { const Q = at(ang[k]); hs[k].setAttribute('cx', Q.x); hs[k].setAttribute('cy', Q.y); }

  const retto = Math.abs(central - 180) < 0.5;
  readout.innerHTML = `<span>Angolo in P: <b>${fmt(inscribed, 1)}°</b></span>` +
    `<span>Angolo al centro AOB: <b>${fmt(central, 1)}°</b></span>` +
    `<span>Rapporto: <b>${fmt(central / inscribed, 2)}</b></span>` +
    (retto ? '<span class="ok">AB è un diametro: l\'angolo in P è retto (III.31)</span>' : '');
}

const hs = {};
for (const k of ['A', 'B', 'P']) {
  const h = el('circle', { r: 10 }, handles);
  hs[k] = h;
  h.setAttribute('tabindex', '0');
  h.setAttribute('role', 'slider');
  h.setAttribute('aria-label', `Punto ${k} sulla circonferenza: trascina, oppure usa le frecce`);
  h.classList.add('s-handle');
  let drag = false;
  const setAng = (t) => {
    const others = ['A', 'B', 'P'].filter((x) => x !== k);
    if (others.some((o) => Math.min(ccw(t, ang[o]), ccw(ang[o], t)) < 0.12)) return; // niente punti sovrapposti
    ang[k] = norm(t);
    draw();
  };
  h.addEventListener('pointerdown', (e) => { drag = true; h.setPointerCapture(e.pointerId); e.preventDefault(); });
  h.addEventListener('pointermove', (e) => { if (!drag) return; const p = svgPoint(svg, e); setAng(Math.atan2(O.y - p.y, p.x - O.x)); });
  h.addEventListener('pointerup', () => { drag = false; });
  h.addEventListener('keydown', (e) => {
    const d = { ArrowLeft: 0.04, ArrowUp: 0.04, ArrowRight: -0.04, ArrowDown: -0.04 }[e.key];
    if (d) { e.preventDefault(); setAng(ang[k] + d); }
  });
}

document.getElementById('diam').addEventListener('click', () => {
  ang.B = norm(ang.A + Math.PI);
  // P su uno dei due semicerchi, lontano da A e B
  if (Math.min(ccw(ang.P, ang.A), ccw(ang.A, ang.P), ccw(ang.P, ang.B), ccw(ang.B, ang.P)) < 0.3) ang.P = norm(ang.A + Math.PI / 2);
  draw();
});
draw();

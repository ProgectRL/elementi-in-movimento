// geo.js: piccole funzioni di geometria e disegno SVG condivise dai moduli.

export const NS = 'http://www.w3.org/2000/svg';

/** Crea un elemento SVG con attributi e, se dato, lo aggiunge a `parent`. */
export function el(tag, attrs = {}, parent = null) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null) continue;
    if (k === 'text') node.textContent = v;
    else node.setAttribute(k, v);
  }
  if (parent) parent.appendChild(node);
  return node;
}

/** Aggiorna gli attributi di un elemento esistente. */
export function set(node, attrs) {
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'text') node.textContent = v;
    else node.setAttribute(k, v);
  }
  return node;
}

/** Svuota un gruppo SVG. */
export function clear(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
}

export const pt = (x, y) => ({ x, y });
export const add = (a, b) => pt(a.x + b.x, a.y + b.y);
export const sub = (a, b) => pt(a.x - b.x, a.y - b.y);
export const mul = (a, k) => pt(a.x * k, a.y * k);
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const lerp = (a, b, t) => pt(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t);
export const mid = (a, b) => lerp(a, b, 0.5);
export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/** Normale unitaria al segmento ab, orientata dalla parte opposta al punto `away`. */
export function outwardNormal(a, b, away) {
  const d = sub(b, a);
  const len = Math.hypot(d.x, d.y) || 1;
  let n = pt(-d.y / len, d.x / len);
  const toAway = sub(away, a);
  if (n.x * toAway.x + n.y * toAway.y > 0) n = mul(n, -1);
  return n;
}

/** I quattro vertici del quadrato costruito esternamente sul lato ab. */
export function squareOn(a, b, away) {
  const n = mul(outwardNormal(a, b, away), dist(a, b));
  return [a, b, add(b, n), add(a, n)];
}

/** Intersezioni di due cerchi (centro c, raggio r). Restituisce 0, 1 o 2 punti. */
export function circleCircle(c1, r1, c2, r2) {
  const d = dist(c1, c2);
  if (d === 0 || d > r1 + r2 || d < Math.abs(r1 - r2)) return [];
  const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, r1 * r1 - a * a));
  const p = lerp(c1, c2, a / d);
  const off = pt(-(c2.y - c1.y) * (h / d), (c2.x - c1.x) * (h / d));
  return [add(p, off), sub(p, off)];
}

/** Piede della perpendicolare da p alla retta ab. */
export function foot(p, a, b) {
  const d = sub(b, a);
  const t = ((p.x - a.x) * d.x + (p.y - a.y) * d.y) / (d.x * d.x + d.y * d.y);
  return add(a, mul(d, t));
}

/** Stringa "x,y x,y ..." per <polygon>. */
export const poly = (pts) => pts.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ');

/** Coordinate del puntatore nel sistema dell'SVG. */
export function svgPoint(svg, evt) {
  const p = svg.createSVGPoint();
  p.x = evt.clientX;
  p.y = evt.clientY;
  const m = svg.getScreenCTM();
  return m ? p.matrixTransform(m.inverse()) : p;
}

/**
 * Rende trascinabile un elemento (mouse, dito, tastiera).
 * onMove riceve il punto proposto e deve applicarlo (eventualmente vincolato).
 * getPos restituisce la posizione attuale, usata per i tasti freccia.
 */
export function draggable(svg, node, { onMove, getPos, step = 8, label = 'punto trascinabile' }) {
  let dragging = false;
  node.setAttribute('tabindex', '0');
  node.setAttribute('role', 'slider');
  node.setAttribute('aria-label', `${label}: trascina, oppure usa le frecce`);
  node.classList.add('s-handle');

  node.addEventListener('pointerdown', (e) => {
    dragging = true;
    node.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  node.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    onMove(svgPoint(svg, e));
  });
  const stop = () => { dragging = false; };
  node.addEventListener('pointerup', stop);
  node.addEventListener('pointercancel', stop);
  node.addEventListener('keydown', (e) => {
    const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    const m = moves[e.key];
    if (!m) return;
    e.preventDefault();
    const p = getPos();
    onMove(pt(p.x + m[0], p.y + m[1]));
  });
}

/** Animazione con easing: chiama frame(t) con t da 0 a 1. Restituisce una funzione per fermarla. */
export function animate(duration, frame, done) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || duration <= 0) {
    frame(1);
    if (done) done();
    return () => {};
  }
  let start = null;
  let id = 0;
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const tick = (now) => {
    if (start === null) start = now;
    const t = Math.min(1, (now - start) / duration);
    frame(ease(t));
    if (t < 1) id = requestAnimationFrame(tick);
    else if (done) done();
  };
  id = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(id);
}

/** Formatta un numero con la virgola decimale italiana. */
export function fmt(n, digits = 2) {
  return n.toLocaleString('it-IT', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

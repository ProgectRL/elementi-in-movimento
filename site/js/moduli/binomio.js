// Elementi II.4: il quadrato sulla somma di due segmenti.
import { el, clear } from '../lib/geo.js';
import { Player } from '../lib/player.js';

const svg = document.getElementById('fig');
const readout = document.getElementById('readout');
const aIn = document.getElementById('a'), bIn = document.getElementById('b');
const aO = document.getElementById('ao'), bO = document.getElementById('bo');

const steps = [
  'Un segmento lungo a + b e il quadrato costruito su di esso.',
  'Tagliamo il segmento nel punto che separa a da b, e tracciamo le due linee che attraversano il quadrato.',
  'In un angolo compare il quadrato sul segmento a: a².',
  'Nell\'angolo opposto c\'è il quadrato sul segmento b: b².',
  'Restano due rettangoli, entrambi con i lati a e b: due volte ab.',
  'Quindi il quadrato su a + b è uguale ad a² + b² + 2ab. È la Proposizione II.4.',
];

function draw(i) {
  const a = Number(aIn.value), b = Number(bIn.value), s = a + b;
  aO.textContent = a; bO.textContent = b;
  clear(svg);
  const L = 340, k = L / s, x0 = 150, y0 = 40;
  const A = a * k;
  const box = (x, y, w, h, color, show, text) => {
    el('rect', { x, y, width: w, height: h, class: show ? 'fade-in' : '', style: `fill:${show ? color : 'none'}; fill-opacity:.4; stroke:none` }, svg);
    if (show) el('text', { x: x + w / 2, y: y + h / 2 + 6, 'text-anchor': 'middle', class: 's-label', style: `font-size:${Math.max(11, Math.min(18, Math.min(w, h) / 3.4))}px; font-weight:bold`, text }, svg);
  };
  box(x0, y0, A, A, 'var(--accent-2)', i >= 2, `a² = ${a * a}`);
  box(x0 + A, y0 + A, L - A, L - A, 'var(--accent-3)', i >= 3, `b² = ${b * b}`);
  box(x0 + A, y0, L - A, A, 'var(--accent-4)', i >= 4, `ab = ${a * b}`);
  box(x0, y0 + A, A, L - A, 'var(--accent-4)', i >= 4, `ab = ${a * b}`);

  el('rect', { x: x0, y: y0, width: L, height: L, class: 's-line', style: 'stroke-width:2.5' }, svg);
  if (i >= 1) {
    el('line', { x1: x0 + A, y1: y0, x2: x0 + A, y2: y0 + L, class: 's-line' }, svg);
    el('line', { x1: x0, y1: y0 + A, x2: x0 + L, y2: y0 + A, class: 's-line' }, svg);
  }
  // misure sul lato in basso
  const yb = y0 + L + 26;
  if (i >= 1) {
    el('text', { x: x0 + A / 2, y: yb, 'text-anchor': 'middle', class: 's-label', text: `a = ${a}` }, svg);
    el('text', { x: x0 + A + (L - A) / 2, y: yb, 'text-anchor': 'middle', class: 's-label', text: `b = ${b}` }, svg);
    el('circle', { cx: x0 + A, cy: y0 + L, r: 5, class: 's-point' }, svg);
  } else {
    el('text', { x: x0 + L / 2, y: yb, 'text-anchor': 'middle', class: 's-label', text: `a + b = ${s}` }, svg);
  }

  readout.innerHTML = `<span>(a + b)² = ${s}² = <b>${s * s}</b></span>` +
    (i >= 5 ? `<span>a² + b² + 2ab = ${a * a} + ${b * b} + ${2 * a * b} = <b>${a * a + b * b + 2 * a * b}</b></span><span class="ok">✓ Uguali</span>` : '');
}

const player = new Player(document.getElementById('lab'), { steps, render: draw });
[aIn, bIn].forEach((inp) => inp.addEventListener('input', () => player.refresh()));

// Misura del cerchio, Prop. 3: pi greco tra due poligoni.
import { el, clear, poly, pt, fmt } from '../lib/geo.js';

const svg = document.getElementById('fig');
const readout = document.getElementById('readout');
const nIn = document.getElementById('n');
const nOut = document.getElementById('no');
const C = pt(320, 220), R = 175;

function vertices(n, r) {
  return Array.from({ length: n }, (_, k) => {
    const a = (2 * Math.PI * k) / n - Math.PI / 2;
    return pt(C.x + r * Math.cos(a), C.y + r * Math.sin(a));
  });
}

function draw() {
  const n = Number(nIn.value);
  nOut.textContent = n;
  clear(svg);
  const outer = vertices(n, R / Math.cos(Math.PI / n));
  const inner = vertices(n, R);
  el('polygon', { points: poly(outer), style: 'fill: var(--accent); fill-opacity: .12; stroke: var(--accent); stroke-width: 2' }, svg);
  el('circle', { cx: C.x, cy: C.y, r: R, style: 'fill: var(--surface); stroke: var(--ink); stroke-width: 2.5' }, svg);
  el('polygon', { points: poly(inner), style: 'fill: var(--accent-2); fill-opacity: .15; stroke: var(--accent-2); stroke-width: 2' }, svg);
  el('line', { x1: C.x - R, y1: C.y, x2: C.x + R, y2: C.y, class: 's-guide' }, svg);
  el('text', { x: C.x, y: C.y - 8, 'text-anchor': 'middle', class: 's-small', text: 'diametro = 1' }, svg);

  const lo = n * Math.sin(Math.PI / n);
  const hi = n * Math.tan(Math.PI / n);
  let html = `<span>Poligono inscritto: <b>${fmt(lo, 5)}</b></span>` +
    `<span>Poligono circoscritto: <b>${fmt(hi, 5)}</b></span>` +
    `<span>Distanza tra i due: ${fmt(hi - lo, 5)}</span>`;
  if (n === 96) {
    html += '<span class="ok">✓ Con 96 lati Archimede ottiene 3 + 10/71 &lt; π &lt; 3 + 1/7, cioè 3,1408 &lt; π &lt; 3,1429</span>';
  }
  readout.innerHTML = html;
  svg.setAttribute('aria-label', `Cerchio di diametro 1 tra due poligoni di ${n} lati: π è compreso tra ${fmt(lo, 4)} e ${fmt(hi, 4)}`);
}

document.getElementById('dbl').addEventListener('click', () => {
  const n = Number(nIn.value);
  nIn.value = n < 6 ? 6 : Math.min(96, n * 2);
  draw();
});
document.getElementById('hex').addEventListener('click', () => { nIn.value = 6; draw(); });
nIn.addEventListener('input', draw);
draw();

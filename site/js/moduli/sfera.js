// Sulla sfera e il cilindro / Il metodo: fetta di sfera + fetta di cono = fetta di cilindro.
import { el, clear, fmt } from '../lib/geo.js';

const svg = document.getElementById('fig');
const out = document.getElementById('slices');
const hIn = document.getElementById('h');
const hO = document.getElementById('ho');

const R = 110, CX = 170, CY = 200;
const SPH = 'var(--accent-2)', CONE = 'var(--accent)', CYL = 'var(--accent-3)';

function draw() {
  const h = Number(hIn.value) / 100;          // da -1 a 1 (in raggi)
  hO.textContent = fmt(h, 2) + ' r';
  clear(svg);
  const y = CY - h * R;

  // sezione verticale: cilindro, sfera, doppio cono
  el('rect', { x: CX - R, y: CY - R, width: 2 * R, height: 2 * R, style: `fill:${CYL}; fill-opacity:.12; stroke:${CYL}; stroke-width:2.5` }, svg);
  el('circle', { cx: CX, cy: CY, r: R, style: `fill:${SPH}; fill-opacity:.18; stroke:${SPH}; stroke-width:2.5` }, svg);
  el('path', { d: `M ${CX - R} ${CY - R} L ${CX + R} ${CY - R} L ${CX} ${CY} Z M ${CX - R} ${CY + R} L ${CX + R} ${CY + R} L ${CX} ${CY} Z`,
    style: `fill:${CONE}; fill-opacity:.2; stroke:${CONE}; stroke-width:2.5; stroke-linejoin:round` }, svg);

  // piano di taglio e le tre corde
  el('line', { x1: CX - R - 30, y1: y, x2: CX + R + 30, y2: y, class: 's-guide' }, svg);
  const rs = Math.sqrt(Math.max(0, 1 - h * h)) * R, rc = Math.abs(h) * R;
  el('line', { x1: CX - R, y1: y, x2: CX + R, y2: y, style: `stroke:${CYL}; stroke-width:5; stroke-opacity:.5` }, svg);
  el('line', { x1: CX - rs, y1: y, x2: CX + rs, y2: y, style: `stroke:${SPH}; stroke-width:5` }, svg);
  el('line', { x1: CX - rc, y1: y - 0.5, x2: CX + rc, y2: y - 0.5, style: `stroke:${CONE}; stroke-width:3` }, svg);
  el('text', { x: CX, y: CY + R + 34, 'text-anchor': 'middle', class: 's-small', text: 'sezione verticale dei tre solidi' }, svg);

  // le tre fette viste dall'alto
  const sx = 400, sc = 0.5;
  const fetta = (cy, rad, color, nome, area) => {
    el('circle', { cx: sx, cy, r: Math.max(rad * sc, 0.5), style: `fill:${color}; fill-opacity:.35; stroke:${color}; stroke-width:2` }, svg);
    el('text', { x: sx + 70, y: cy - 4, class: 's-label', text: nome }, svg);
    el('text', { x: sx + 70, y: cy + 16, class: 's-small', text: area }, svg);
  };
  fetta(75, rs, SPH, 'fetta di sfera', `π(r² − h²) = ${fmt(1 - h * h, 2)} πr²`);
  fetta(190, rc, CONE, 'fetta di cono', `πh² = ${fmt(h * h, 2)} πr²`);
  fetta(305, R, CYL, 'fetta di cilindro', 'πr² = 1,00 πr²');
  el('text', { x: sx - 60, y: 138, class: 's-label', style: 'font-size:22px', text: '+' }, svg);
  el('text', { x: sx - 60, y: 254, class: 's-label', style: 'font-size:22px', text: '=' }, svg);

  out.innerHTML = `<span>${fmt(1 - h * h, 2)} + ${fmt(h * h, 2)} = <b>1,00</b></span>` +
    '<span class="ok">Sfera + cono = cilindro, a ogni altezza</span>' +
    '<span>Volumi: cono : sfera : cilindro = <b>1 : 2 : 3</b></span>';
}

hIn.addEventListener('input', draw);
draw();

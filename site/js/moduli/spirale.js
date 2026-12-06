// Sulle spirali: r = a·θ, spire equidistanti e area del primo giro = 1/3 del cerchio.
import { el, clear, poly, pt, fmt } from '../lib/geo.js';

const svg = document.getElementById('fig');
const readout = document.getElementById('readout');
const giri = document.getElementById('giri');
const giriO = document.getElementById('girio');
const areaBox = document.getElementById('area');
const playBtn = document.getElementById('play');

const C = pt(320, 220), RMAX = 195;
let theta = 0;          // angolo percorso
let raf = 0;
let last = 0;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const N = () => Number(giri.value);
const a = () => RMAX / (2 * Math.PI * N());
const P = (th) => pt(C.x + a() * th * Math.cos(th), C.y - a() * th * Math.sin(th));

function draw() {
  giriO.textContent = N();
  clear(svg);
  const step = 2 * Math.PI;
  const passo = a() * step; // distanza tra due spire

  if (areaBox.checked && theta >= step) {
    el('circle', { cx: C.x, cy: C.y, r: passo, style: 'fill:var(--accent-2); fill-opacity:.12; stroke:var(--accent-2); stroke-width:1.5; stroke-dasharray:6 5' }, svg);
    const pts = [C];
    for (let k = 0; k <= 200; k++) pts.push(P((k / 200) * step));
    el('polygon', { points: poly(pts), style: 'fill:var(--accent); fill-opacity:.35; stroke:none' }, svg);
  }

  // semiretta orizzontale con le tacche: spire equidistanti
  el('line', { x1: C.x, y1: C.y, x2: C.x + RMAX + 20, y2: C.y, class: 's-guide' }, svg);
  const fatti = Math.floor(theta / step + 1e-9);
  for (let k = 1; k <= fatti; k++) {
    const x = C.x + passo * k;
    el('circle', { cx: x, cy: C.y, r: 4, style: 'fill:var(--accent-3)' }, svg);
    if (k > 1 || fatti >= 1) {
      const x0 = C.x + passo * (k - 1);
      el('path', { d: `M ${x0 + 3} ${C.y + 14} Q ${(x0 + x) / 2} ${C.y + 30} ${x - 3} ${C.y + 14}`, style: 'fill:none; stroke:var(--accent-3); stroke-width:1.5' }, svg);
      el('text', { x: (x0 + x) / 2, y: C.y + 44, 'text-anchor': 'middle', class: 's-small', text: `${k}° giro` }, svg);
    }
  }

  // traccia della spirale
  const n = Math.max(2, Math.ceil(theta * 30));
  const trace = Array.from({ length: n + 1 }, (_, k) => P((k / n) * theta));
  el('polyline', { points: poly(trace), class: 's-line', style: 'stroke-width:2.5' }, svg);

  // semiretta che ruota e punto mobile
  const dir = pt(Math.cos(theta), -Math.sin(theta));
  el('line', { x1: C.x, y1: C.y, x2: C.x + dir.x * (RMAX + 15), y2: C.y + dir.y * (RMAX + 15), style: 'stroke:var(--accent-4); stroke-width:2' }, svg);
  const p = P(theta);
  el('circle', { cx: p.x, cy: p.y, r: 7, class: 's-point' }, svg);
  el('circle', { cx: C.x, cy: C.y, r: 4, style: 'fill:var(--ink)' }, svg);

  let html = `<span>Giri fatti: <b>${fmt(theta / step, 2)}</b></span><span>Distanza dal centro: <b>${fmt((a() * theta) / passo, 2)}</b> passi</span>`;
  if (fatti >= 1) html += '<span>Ogni giro il punto si allontana di <b>1 passo</b>: le spire sono equidistanti</span>';
  if (areaBox.checked) {
    html += theta >= step
      ? '<span class="ok">Area del primo giro = 1/3 del cerchio tratteggiato</span>'
      : '<span>Completa il primo giro per vedere l\'area</span>';
  }
  readout.innerHTML = html;
}

function tick(now) {
  const dt = last ? (now - last) / 1000 : 0;
  last = now;
  theta = Math.min(2 * Math.PI * N(), theta + dt * 2.6);
  draw();
  if (theta < 2 * Math.PI * N()) raf = requestAnimationFrame(tick);
  else pause();
}

function pause() { cancelAnimationFrame(raf); raf = 0; last = 0; playBtn.textContent = '▶ Disegna'; }

playBtn.addEventListener('click', () => {
  if (raf) { pause(); return; }
  if (theta >= 2 * Math.PI * N()) theta = 0;
  if (reduce) { theta = 2 * Math.PI * N(); draw(); return; }
  playBtn.textContent = '❚❚ Pausa';
  raf = requestAnimationFrame(tick);
});
document.getElementById('reset').addEventListener('click', () => { pause(); theta = 0; draw(); });
giri.addEventListener('input', () => { theta = Math.min(theta, 2 * Math.PI * N()); draw(); });
areaBox.addEventListener('change', draw);
draw();

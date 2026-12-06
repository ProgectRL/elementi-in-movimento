// La vite di Archimede: le "conche" dell'elica trasportano l'acqua verso l'alto.
import { el, clear } from '../lib/geo.js';

const svg = document.getElementById('fig');
const readout = document.getElementById('readout');
const playBtn = document.getElementById('play');
const vel = document.getElementById('vel');
const inc = document.getElementById('inc');
const velO = document.getElementById('velo');
const incO = document.getElementById('inco');

const A = { x: 90, y: 330 };   // estremità bassa dell'asse
const R = 30, PASSO = 64;     // raggio del tubo e passo dell'elica (pixel)
const LIMITE = 45;            // oltre questa inclinazione l'acqua scivola indietro
let fase = 0;                 // giri compiuti dalla manovella
let raf = 0, last = 0;
let sollevata = 0;            // conche arrivate in cima

const alpha = () => Number(inc.value);
const lunghezza = () => Math.min(420, 290 / Math.sin((alpha() * Math.PI) / 180));
const funziona = () => alpha() <= LIMITE;

function draw() {
  velO.textContent = vel.value;
  incO.textContent = `${inc.value}°`;
  clear(svg);
  const a = (alpha() * Math.PI) / 180, L = lunghezza();
  const B = { x: A.x + L * Math.cos(a), y: A.y - L * Math.sin(a) };

  // vasca bassa e vasca alta
  el('rect', { x: 20, y: 300, width: 200, height: 80, style: 'fill:var(--water); fill-opacity:.45' }, svg);
  el('path', { d: 'M 20 280 V 380 H 220 V 280', class: 's-line', style: 'stroke-width:3' }, svg);
  const livello = Math.min(50, sollevata * 3);
  el('rect', { x: B.x - 10, y: B.y + 120 - livello, width: 130, height: livello, style: 'fill:var(--water); fill-opacity:.45' }, svg);
  el('path', { d: `M ${B.x - 10} ${B.y + 60} V ${B.y + 120} H ${B.x + 120} V ${B.y + 60}`, class: 's-line', style: 'stroke-width:3' }, svg);
  el('line', { x1: B.x + 55, y1: B.y + 120, x2: B.x + 55, y2: 390, class: 's-thin' }, svg);

  // la vite, disegnata nel sistema di riferimento del tubo
  const g = el('g', { transform: `translate(${A.x} ${A.y}) rotate(${-alpha()})` }, svg);
  el('rect', { x: 0, y: -R, width: L, height: 2 * R, rx: 6, style: 'fill:var(--accent-4); fill-opacity:.12; stroke:var(--ink-soft); stroke-width:2' }, g);
  el('line', { x1: -10, y1: 0, x2: L + 12, y2: 0, style: 'stroke:var(--ink); stroke-width:4' }, g);

  // acqua nelle conche (punto più basso di ogni spira, verso il fondo del tubo)
  if (funziona()) {
    const off = (fase % 1) * PASSO;
    for (let x = off; x < L - 4; x += PASSO) {
      el('ellipse', { cx: x, cy: R - 9, rx: PASSO * 0.3, ry: 8, style: 'fill:var(--water); fill-opacity:.9' }, g);
    }
  } else {
    el('ellipse', { cx: 24, cy: R - 9, rx: 22, ry: 8, style: 'fill:var(--water); fill-opacity:.9' }, g);
  }

  // elica: davanti tratto pieno, dietro tratteggiato
  const pts = [];
  for (let x = 0; x <= L; x += 2) {
    const th = (2 * Math.PI * x) / PASSO - 2 * Math.PI * fase;
    pts.push({ x, y: R * Math.cos(th), front: Math.sin(th) > 0 });
  }
  let seg = [pts[0]];
  const flush = () => {
    if (seg.length < 2) return;
    el('polyline', { points: seg.map((p) => `${p.x},${p.y.toFixed(1)}`).join(' '),
      style: seg[1].front ? 'fill:none; stroke:var(--accent); stroke-width:3' : 'fill:none; stroke:var(--accent); stroke-width:1.5; stroke-dasharray:4 4; stroke-opacity:.6' }, g);
  };
  for (let k = 1; k < pts.length; k++) {
    seg.push(pts[k]);
    if (pts[k].front !== pts[k - 1].front) { flush(); seg = [pts[k]]; }
  }
  flush();

  // manovella in cima
  const mx = B.x, my = B.y;
  const ang = 2 * Math.PI * fase;
  el('line', { x1: mx, y1: my, x2: mx + 22 * Math.cos(ang), y2: my + 22 * Math.sin(ang), style: 'stroke:var(--ink); stroke-width:4; stroke-linecap:round' }, svg);
  el('circle', { cx: mx + 22 * Math.cos(ang), cy: my + 22 * Math.sin(ang), r: 5, class: 's-point' }, svg);

  // getto d'acqua in cima
  if (raf && funziona()) {
    el('path', { d: `M ${B.x + 6} ${B.y + 18} q 18 8 22 ${100 - livello}`, style: 'fill:none; stroke:var(--water); stroke-width:4; stroke-linecap:round' }, svg);
  }

  readout.innerHTML = funziona()
    ? `<span>Giri della manovella: <b>${Math.floor(fase)}</b></span><span>Conche svuotate in alto: <b>${sollevata}</b></span><span>Ogni giro ogni conca sale di un passo</span>`
    : `<span><b>Troppo inclinata (${alpha()}°)</b>: le conche spariscono e l'acqua scivola indietro. Prova sotto i ${LIMITE}°.</span>`;
  svg.setAttribute('aria-label', `Vite di Archimede inclinata di ${alpha()} gradi; ${funziona() ? 'l\'acqua sale' : 'l\'acqua non sale'}`);
}

function tick(now) {
  const dt = last ? (now - last) / 1000 : 0;
  last = now;
  const prima = Math.floor(fase);
  fase += dt * Number(vel.value) * 0.35;
  if (funziona() && Math.floor(fase) > prima) sollevata += 1;
  draw();
  raf = requestAnimationFrame(tick);
}

playBtn.addEventListener('click', () => {
  if (raf) {
    cancelAnimationFrame(raf); raf = 0; last = 0;
    playBtn.textContent = '▶ Gira la manovella';
    draw();
  } else {
    playBtn.textContent = '❚❚ Ferma';
    raf = requestAnimationFrame(tick);
  }
});
vel.addEventListener('input', draw);
inc.addEventListener('input', draw);
draw();

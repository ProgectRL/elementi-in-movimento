// Sui galleggianti I.5-7: il principio di Archimede.
import { el, clear, animate, fmt } from '../lib/geo.js';

const svg = document.getElementById('fig');
const readout = document.getElementById('readout');
const rb = document.getElementById('rb');
const rbo = document.getElementById('rbo');
const liq = document.getElementById('liq');
const dropBtn = document.getElementById('drop');

// Geometria della vasca (pixel)
const TX = 170, TW = 300, FLOOR = 380, LEVEL0 = 230, SIDE = 90;
const START = 120;            // fondo del blocco quando è fuori dall'acqua
const K = 1 - SIDE / TW;      // quanto sale l'acqua per ogni pixel immerso
let bottom = START;           // posizione attuale del fondo del blocco
let immersed = false;
let stop = () => {};

const rhoB = () => Number(rb.value);
const rhoL = () => Number(liq.value);

const subOf = (b) => Math.max(0, Math.min(SIDE, (b - LEVEL0) / K));

function targetBottom() {
  if (rhoB() < rhoL()) return LEVEL0 + (rhoB() / rhoL()) * SIDE * K; // galleggia
  return FLOOR;                                                        // affonda
}

function arrow(x, y1, y2, color, label) {
  if (Math.abs(y2 - y1) < 4) return;
  const dir = Math.sign(y2 - y1);
  el('line', { x1: x, y1, x2: x, y2: y2 - dir * 10, style: `stroke:${color}; stroke-width:4` }, svg);
  el('polygon', { points: `${x - 8},${y2 - dir * 12} ${x + 8},${y2 - dir * 12} ${x},${y2}`, style: `fill:${color}` }, svg);
  el('text', { x: x + 14, y: (y1 + y2) / 2 + 5, class: 's-label', style: `fill:${color}; font-weight:bold`, text: label }, svg);
}

function draw() {
  clear(svg);
  const sub = subOf(bottom);
  const level = LEVEL0 - (SIDE * sub) / TW;
  const top = bottom - SIDE;
  const cx = TX + TW / 2;

  // blocco
  const shade = Math.min(0.95, 0.25 + rhoB() / 4);
  el('rect', { x: cx - SIDE / 2, y: top, width: SIDE, height: SIDE, rx: 4,
    style: `fill: var(--accent-4); fill-opacity:${shade}; stroke: var(--ink); stroke-width:2` }, svg);

  // liquido (disegnato sopra, trasparente)
  const mercury = rhoL() > 5;
  el('rect', { x: TX, y: level, width: TW, height: FLOOR - level,
    style: `fill:${mercury ? '#9aa3ad' : 'var(--water)'}; fill-opacity:${mercury ? 0.75 : 0.45}` }, svg);
  el('line', { x1: TX, y1: level, x2: TX + TW, y2: level, style: `stroke:${mercury ? '#6b737c' : 'var(--water)'}; stroke-width:2` }, svg);
  // livello iniziale tratteggiato
  if (sub > 0) {
    el('line', { x1: TX + TW + 6, y1: LEVEL0, x2: TX + TW + 40, y2: LEVEL0, class: 's-guide' }, svg);
    el('text', { x: TX + TW + 46, y: LEVEL0 + 5, class: 's-small', text: 'livello iniziale' }, svg);
  }
  // vasca
  el('path', { d: `M ${TX} 140 V ${FLOOR} H ${TX + TW} V 140`, class: 's-line', style: 'stroke-width:4' }, svg);

  // frecce: peso (giù) e spinta (su)
  const unit = 60;
  const wLen = Math.min(160, rhoB() * unit);
  const bLen = Math.min(160, rhoL() * (sub / SIDE) * unit);
  const cy = top + SIDE / 2;
  arrow(cx - 22, cy, cy + wLen, 'var(--accent)', 'P');
  arrow(cx + 22, cy, cy - bLen, 'var(--accent-2)', 'S');

  // lettura
  const V = 1; // dm³ (1 litro)
  const weight = rhoB() * V * 9.81;
  const push = rhoL() * (sub / SIDE) * V * 9.81;
  const floats = rhoB() < rhoL();
  let state = '';
  if (immersed && bottom === targetBottom()) {
    state = floats
      ? `<span class="ok">Galleggia: immerso per il ${Math.round((rhoB() / rhoL()) * 100)}%</span>`
      : '<span><b>Affonda</b>: la spinta non basta a reggere il peso</span>';
  }
  readout.innerHTML = `<span>Corpo di 1 litro</span><span>Peso P = <b>${fmt(weight, 1)} N</b></span>` +
    `<span>Spinta S = <b>${fmt(push, 1)} N</b></span>${state}`;
}

function moveTo(b, duration = 1400) {
  stop();
  const from = bottom;
  stop = animate(duration, (t) => { bottom = from + (b - from) * t; draw(); }, () => { bottom = b; draw(); });
}

dropBtn.addEventListener('click', () => {
  if (immersed) {
    immersed = false;
    dropBtn.textContent = 'Immergi';
    moveTo(START, 900);
  } else {
    immersed = true;
    dropBtn.textContent = 'Tira fuori';
    moveTo(targetBottom());
  }
});

function onChange() {
  rbo.textContent = `${fmt(rhoB(), 2)} g/cm³`;
  if (immersed) moveTo(targetBottom(), 700);
  else draw();
}
rb.addEventListener('input', onChange);
liq.addEventListener('change', onChange);
onChange();

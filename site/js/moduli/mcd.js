// Elementi VII.2: il massimo comune divisore con le sottrazioni ripetute.
import { el, clear } from '../lib/geo.js';
import { Player } from '../lib/player.js';

const svg = document.getElementById('fig');
const readout = document.getElementById('readout');
const inA = document.getElementById('a');
const inB = document.getElementById('b');
const colors = ['var(--accent)', 'var(--accent-2)', 'var(--accent-3)', 'var(--accent-4)'];

let plan = null;

/** Prepara le fasi dell'algoritmo: ogni fase toglie q quadrati di lato s. */
function makePlan(a, b) {
  const stages = [];
  let x = 0, y = 0, w = a, h = b;
  while (w > 0 && h > 0) {
    const s = Math.min(w, h);
    const big = Math.max(w, h);
    const q = Math.floor(big / s);
    const squares = [];
    for (let k = 0; k < q; k++) {
      if (w >= h) { squares.push({ x, y, s }); x += s; w -= s; }
      else { squares.push({ x, y, s }); y += s; h -= s; }
    }
    stages.push({ s, big, q, r: big - q * s, squares });
  }
  return { a, b, stages, g: stages[stages.length - 1].s };
}

function captions(p) {
  const list = [`Un rettangolo di lati ${p.a} e ${p.b}. Cerchiamo il quadrato più grande che lo riempie esattamente.`];
  p.stages.forEach((st, k) => {
    const sq = st.q === 1 ? 'un quadrato' : `${st.q} quadrati`;
    list.push(st.r === 0
      ? `Il lato ${st.s} sta esattamente ${st.q} ${st.q === 1 ? 'volta' : 'volte'} in ${st.big}: ${sq} di lato ${st.s} chiudono il rettangolo, senza resto.`
      : `Fase ${k + 1}: da ${st.big} togliamo ${st.s} per ${st.q} ${st.q === 1 ? 'volta' : 'volte'} (${sq}). Resta una striscia larga ${st.r}.`);
  });
  list.push(p.g === 1
    ? `L'ultimo quadrato ha lato 1: MCD(${p.a}, ${p.b}) = 1, quindi ${p.a} e ${p.b} sono primi tra loro.`
    : `L'ultimo quadrato ha lato ${p.g}: è la misura più grande contenuta esattamente sia in ${p.a} sia in ${p.b}. MCD(${p.a}, ${p.b}) = ${p.g}.`);
  return list;
}

function draw(i) {
  clear(svg);
  const { a, b, stages } = plan;
  const k = Math.min(600 / a, 380 / b);
  const ox = (640 - a * k) / 2, oy = (420 - b * k) / 2;
  el('rect', { x: ox, y: oy, width: a * k, height: b * k, class: 's-line', style: 'fill: var(--bg)' }, svg);

  const shown = Math.min(i, stages.length);
  for (let n = 0; n < shown; n++) {
    const color = colors[n % colors.length];
    for (const q of stages[n].squares) {
      el('rect', {
        x: ox + q.x * k, y: oy + q.y * k, width: q.s * k, height: q.s * k,
        class: n === shown - 1 ? 'fade-in' : '',
        style: `fill:${color}; fill-opacity:.28; stroke:${color}; stroke-width:1.5`,
      }, svg);
      if (q.s * k > 26) {
        el('text', { x: ox + (q.x + q.s / 2) * k, y: oy + (q.y + q.s / 2) * k + 5, 'text-anchor': 'middle', class: 's-small', text: q.s }, svg);
      }
    }
  }
  if (i === stages.length + 1) {
    const last = stages[stages.length - 1].squares.at(-1);
    el('rect', { x: ox + last.x * k, y: oy + last.y * k, width: last.s * k, height: last.s * k,
      class: 'fade-in', style: 'fill:none; stroke:var(--ink); stroke-width:4' }, svg);
  }
  el('text', { x: ox + (a * k) / 2, y: oy - 6, 'text-anchor': 'middle', class: 's-small', text: a }, svg);
  el('text', { x: ox - 8, y: oy + (b * k) / 2, 'text-anchor': 'end', class: 's-small', text: b }, svg);

  const done = stages.slice(0, shown).map((st) => `${st.big} = ${st.q} × ${st.s}${st.r ? ` + ${st.r}` : ''}`);
  readout.innerHTML = done.map((d) => `<span>${d}</span>`).join('') +
    (i === stages.length + 1 ? `<span class="ok">MCD = ${plan.g}</span>` : '');
}

function read(input) {
  const v = Math.round(Number(input.value));
  const ok = Number.isFinite(v) && v >= 1 && v <= 500;
  const clamped = ok ? v : Math.min(500, Math.max(1, v || 1));
  input.value = clamped;
  return clamped;
}

function prepare() {
  plan = makePlan(read(inA), read(inB));
  if (player) player.setSteps(captions(plan));
  if (player) player.reset();
}

let player = null;
prepare();
player = new Player(document.getElementById('lab'), { steps: captions(plan), render: draw });

document.getElementById('calc').addEventListener('click', prepare);
[inA, inB].forEach((inp) => inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') prepare(); }));

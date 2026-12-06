// Quadratura della parabola: triangoli sempre più piccoli e la somma 4/3.
import { el, clear, poly, pt, fmt } from '../lib/geo.js';
import { Player } from '../lib/player.js';

const svg = document.getElementById('fig');
const readout = document.getElementById('readout');
const f = (x) => 1 - x * x;
const X = (x) => 320 + x * 270;
const Y = (y) => 350 - y * 300;
const P = (x) => pt(X(x), Y(f(x)));
const LEVELS = 6;
const colors = ['var(--accent)', 'var(--accent-2)', 'var(--accent-3)', 'var(--accent-4)', 'var(--accent)', 'var(--accent-2)'];

const steps = [
  'Il segmento di parabola: la regione tra la curva e la corda. Quanto vale la sua area?',
  'Il primo triangolo: ha per base la corda e il vertice nel punto più alto, dove la tangente è parallela alla corda. Chiamiamo 1 la sua area.',
  'Sui due lati obliqui costruiamo due triangoli dello stesso tipo. Insieme hanno 1/4 dell\'area del primo.',
  'Ripetiamo: quattro triangoli nuovi, che insieme valgono 1/4 dei due precedenti, cioè 1/16.',
  'Otto triangoli: 1/64. I triangoli diventano sottilissimi, ma la regola non cambia.',
  'Sedici triangoli: 1/256. Lo spazio rimasto si "esaurisce", da cui il nome metodo di esaustione.',
  'Trentadue triangoli: 1/1024. Ormai il segmento è quasi tutto pieno.',
  'La somma 1 + 1/4 + 1/16 + … si avvicina sempre di più a 4/3 senza superarlo. Archimede dimostra che l\'area del segmento è esattamente 4/3 del primo triangolo.',
];

function draw(i) {
  clear(svg);
  // regione del segmento
  const curve = Array.from({ length: 121 }, (_, k) => P(-1 + (2 * k) / 120));
  el('polygon', { points: poly(curve), style: 'fill: var(--ink-soft); fill-opacity: .1; stroke: none' }, svg);

  const levels = Math.min(i, LEVELS);
  let sum = 0;
  for (let L = 0; L < levels; L++) {
    const parts = 2 ** L;
    for (let k = 0; k < parts; k++) {
      const a = -1 + (2 * k) / parts;
      const b = -1 + (2 * (k + 1)) / parts;
      el('polygon', {
        points: poly([P(a), P((a + b) / 2), P(b)]),
        class: L === levels - 1 ? 'fade-in' : '',
        style: `fill:${colors[L]}; fill-opacity:.45; stroke:${colors[L]}; stroke-width:${L < 3 ? 1.5 : 0.8}`,
      }, svg);
    }
    sum += 0.25 ** L;
  }
  el('polyline', { points: poly(curve), class: 's-line', style: 'stroke-width:2.5' }, svg);
  el('line', { x1: X(-1), y1: Y(0), x2: X(1), y2: Y(0), class: 's-line', style: 'stroke-width:2.5' }, svg);
  el('text', { x: X(0), y: Y(0) + 26, 'text-anchor': 'middle', class: 's-small', text: 'corda' }, svg);

  const terms = ['1', '1/4', '1/16', '1/64', '1/256', '1/1024'].slice(0, levels).join(' + ');
  readout.innerHTML = levels === 0
    ? '<span>Area dei triangoli: <b>0</b></span><span>Area del segmento: ?</span>'
    : `<span>${terms} = <b>${fmt(sum, 5)}</b></span><span>4/3 = ${fmt(4 / 3, 5)}</span>` +
      `<span>Manca: ${fmt(4 / 3 - sum, 5)}</span>` +
      (i === steps.length - 1 ? '<span class="ok">✓ Area del segmento = 4/3 del primo triangolo</span>' : '');
}

new Player(document.getElementById('lab'), { steps, render: draw });

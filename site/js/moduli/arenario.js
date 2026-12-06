// Arenario: la catena di Archimede dal seme di papavero all'universo, e i suoi "ordini" di numeri.
import { el, clear } from '../lib/geo.js';
import { Player } from '../lib/player.js';

const svg = document.getElementById('fig');
const expIn = document.getElementById('exp');
const expO = document.getElementById('expo');
const nome = document.getElementById('nome');

const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const pow = (n) => '10' + String(n).split('').map((c) => SUP[c]).join('');

const catena = [
  { nome: 'Un granello', exp: 0 },
  { nome: 'Seme di papavero', exp: 4 },
  { nome: 'Sfera di un dito', exp: 9 },
  { nome: 'Sfera di uno stadio', exp: 21 },
  { nome: 'Il cosmo', exp: 51 },
  { nome: 'Sfera di Aristarco', exp: 63 },
];

const steps = [
  'Partiamo da un granello di sabbia. Archimede vuole contare quanti ne servono per riempire l\'universo.',
  'Un seme di papavero contiene al massimo 10 000 granelli: una miriade, il numero più grande con un nome in greco.',
  'Quaranta semi in fila fanno la larghezza di un dito. Il volume cresce con il cubo: 40³ = 64 000 semi, meno di 10⁹ granelli.',
  'Uno stadio è meno di 10 000 dita. Il diametro cresce di 10⁴ volte, il volume di 10¹² volte: meno di 10²¹ granelli.',
  'Il cosmo degli astronomi ha un diametro minore di 10¹⁰ stadi: ancora 10³⁰ volte di più, meno di 10⁵¹ granelli.',
  'Se l\'universo è grande come diceva Aristarco, 10 000 volte più largo: meno di 10⁶³ granelli. Un numero enorme, ma finito, e Archimede lo sa scrivere.',
];

function draw(i) {
  clear(svg);
  const x0 = 190, W = 370, top = 40, gap = 56;
  const X = (e) => x0 + (e / 64) * W;
  // assi e griglia
  for (let e = 0; e <= 64; e += 8) {
    el('line', { x1: X(e), y1: top - 16, x2: X(e), y2: top + gap * catena.length - 10, class: 's-thin', style: 'stroke-opacity:.35' }, svg);
    el('text', { x: X(e), y: top - 22, 'text-anchor': 'middle', class: 's-small', text: pow(e) }, svg);
  }
  catena.slice(0, i + 1).forEach((c, k) => {
    const y = top + k * gap + 10;
    el('text', { x: x0 - 12, y: y + 18, 'text-anchor': 'end', class: 's-label', text: c.nome }, svg);
    el('rect', { x: x0, y, width: Math.max(4, X(c.exp) - x0), height: 26, rx: 4,
      class: k === i ? 'fade-in' : '', style: `fill:var(--accent-4); fill-opacity:${k === i ? 0.9 : 0.5}` }, svg);
    el('text', { x: X(c.exp) + 8, y: y + 19, class: 's-label', style: 'font-weight:bold', text: c.exp === 0 ? '1' : `< ${pow(c.exp)}` }, svg);
  });
  el('text', { x: 24, y: 392, class: 's-small', text: 'Scala logaritmica: tra due tacche c\'è un fattore 10⁸, un nuovo "ordine" di Archimede' }, svg);
}

const ORD = ['primo', 'secondo', 'terzo', 'quarto', 'quinto', 'sesto', 'settimo', 'ottavo'];
const QUANTI = ['un\'unità', 'dieci unità', 'cento unità', 'mille unità', 'una miriade di unità', 'dieci miriadi di unità', 'cento miriadi di unità', 'mille miriadi di unità'];

function nomina() {
  const n = Number(expIn.value);
  expO.textContent = pow(n);
  const k = Math.floor(n / 8);
  const m = n % 8;
  const unita = k === 0 ? 'l\'unità' : `${pow(8 * k)}`;
  nome.innerHTML = `<span>${pow(n)} = <b>${QUANTI[m]} del ${ORD[k]} ordine</b></span>` +
    `<span>Nel ${ORD[k]} ordine l'unità è ${unita}</span>`;
}

expIn.addEventListener('input', nomina);
nomina();
new Player(document.getElementById('lab'), { steps, render: draw, interval: 2400 });

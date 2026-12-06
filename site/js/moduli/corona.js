// La corona di Gerone: a parità di peso, più argento vuol dire più volume e più acqua che trabocca.
import { el, clear, animate, fmt } from '../lib/geo.js';

const svg = document.getElementById('fig');
const readout = document.getElementById('readout');
const ag = document.getElementById('ag');
const ago = document.getElementById('ago');
const go = document.getElementById('go');

const MASSA = 1000;              // grammi
const D_ORO = 19.3, D_AG = 10.5; // g/cm³
const K = 1.9;                   // pixel per cm³ nel cilindro graduato
let t = 0;                       // 0 = fuori dall'acqua, 1 = immerso del tutto
let stop = () => {};

const vOro = () => MASSA / D_ORO;
const vCorona = () => { const s = Number(ag.value) / 100; return (MASSA * (1 - s)) / D_ORO + (MASSA * s) / D_AG; };

function vaso(x, titolo, volume, oggetto) {
  const top = 150, bot = 290, w = 170;
  // oggetto che scende
  const y = 40 + t * 150;
  if (oggetto === 'blocco') {
    el('rect', { x: x + w / 2 - 22, y, width: 44, height: 30, rx: 3, style: 'fill:#d9a92b; stroke:#8a6a12; stroke-width:2' }, svg);
  } else {
    const cx = x + w / 2, s = Number(ag.value) / 100;
    const col = `hsl(${45 - s * 60}, ${75 - s * 70}%, ${52 + s * 18}%)`;
    el('path', { d: `M ${cx - 32} ${y + 34} L ${cx - 32} ${y + 6} L ${cx - 18} ${y + 18} L ${cx} ${y} L ${cx + 18} ${y + 18} L ${cx + 32} ${y + 6} L ${cx + 32} ${y + 34} Z`,
      style: `fill:${col}; stroke:#6b5a2a; stroke-width:2; stroke-linejoin:round` }, svg);
  }
  // acqua (sempre piena fino all'orlo) e vaso
  el('rect', { x, y: top, width: w, height: bot - top, style: 'fill:var(--water); fill-opacity:.45' }, svg);
  el('path', { d: `M ${x} ${top - 20} V ${bot} H ${x + w} V ${top}`, class: 's-line', style: 'stroke-width:3' }, svg);
  // beccuccio e cilindro graduato
  const cx2 = x + w + 38;
  el('path', { d: `M ${x + w} ${top} L ${cx2} ${top + 20}`, class: 's-line', style: 'stroke-width:3' }, svg);
  const frac = Math.min(1, Math.max(0, (150 * t - 76) / 34));
  const v = volume * frac;
  if (frac > 0 && t < 1) el('line', { x1: cx2, y1: top + 20, x2: cx2, y2: 380 - v * K, style: 'stroke:var(--water); stroke-width:3' }, svg);
  el('rect', { x: cx2 - 18, y: 380 - v * K, width: 36, height: v * K, style: 'fill:var(--water); fill-opacity:.7' }, svg);
  el('path', { d: `M ${cx2 - 18} 220 V 380 H ${cx2 + 18} V 220`, class: 's-thin', style: 'stroke-width:2' }, svg);
  for (let c = 20; c <= 80; c += 20) {
    el('line', { x1: cx2 + 10, y1: 380 - c * K, x2: cx2 + 18, y2: 380 - c * K, class: 's-thin' }, svg);
    el('text', { x: cx2 + 24, y: 384 - c * K, class: 's-small', text: c }, svg);
  }
  el('text', { x: x + w / 2, y: 316, 'text-anchor': 'middle', class: 's-label', text: titolo }, svg);
  if (t === 1) el('text', { x: cx2, y: 206, 'text-anchor': 'middle', class: 's-label', style: 'font-weight:bold', text: `${fmt(volume, 1)} cm³` }, svg);
}

function draw() {
  ago.textContent = `${ag.value}%`;
  clear(svg);
  vaso(30, 'Oro puro, 1 kg', vOro(), 'blocco');
  vaso(340, 'Corona, 1 kg', vCorona(), 'corona');
  const diff = vCorona() - vOro();
  let html = `<span>Volume dell'oro: <b>${fmt(vOro(), 1)} cm³</b></span><span>Volume della corona: <b>${fmt(vCorona(), 1)} cm³</b></span>`;
  if (t === 1) {
    html += diff < 0.05
      ? '<span class="ok">✓ Stessa acqua: la corona è d\'oro puro</span>'
      : `<span>La corona fa traboccare <b>${fmt(diff, 1)} cm³</b> in più: contiene argento!</span>`;
  }
  readout.innerHTML = html;
}

go.addEventListener('click', () => {
  stop();
  const from = t, to = t === 1 ? 0 : 1;
  go.textContent = to === 1 ? 'Tira fuori' : 'Immergi';
  stop = animate(to === 1 ? 2200 : 800, (k) => { t = from + (to - from) * k; draw(); }, () => { t = to; draw(); });
});
ag.addEventListener('input', draw);
draw();

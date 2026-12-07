// Elementi XIII.13-18: i cinque solidi regolari, in rotazione.
import { el, clear, svgPoint } from '../lib/geo.js';

const svg = document.getElementById('fig');
const readout = document.getElementById('readout');
const scelta = document.getElementById('scelta');
const PHI = (1 + Math.sqrt(5)) / 2;

const cyc = (list) => list.flatMap(([x, y, z]) => [[x, y, z], [z, x, y], [y, z, x]]);
const segni = (pts) => pts.flatMap(([x, y, z]) => {
  const out = [];
  for (const sx of x ? [1, -1] : [1]) for (const sy of y ? [1, -1] : [1]) for (const sz of z ? [1, -1] : [1]) out.push([sx * x, sy * y, sz * z]);
  return out;
});

const SOLIDI = [
  { nome: 'Tetraedro', facce: '4 triangoli', F: 4, prop: 'XIII.13', platone: 'il fuoco',
    v: [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]] },
  { nome: 'Ottaedro', facce: '8 triangoli', F: 8, prop: 'XIII.14', platone: 'l\'aria',
    v: segni(cyc([[1, 0, 0]])).filter((p, i, a) => a.findIndex((q) => q.join() === p.join()) === i) },
  { nome: 'Cubo', facce: '6 quadrati', F: 6, prop: 'XIII.15', platone: 'la terra',
    v: segni([[1, 1, 1]]) },
  { nome: 'Icosaedro', facce: '20 triangoli', F: 20, prop: 'XIII.16', platone: 'l\'acqua',
    v: segni(cyc([[0, 1, PHI]])) },
  { nome: 'Dodecaedro', facce: '12 pentagoni', F: 12, prop: 'XIII.17', platone: 'il cosmo intero',
    v: [...segni([[1, 1, 1]]), ...segni(cyc([[0, 1 / PHI, PHI]]))] },
];

// normalizza sulla sfera unitaria e trova gli spigoli (coppie di vertici alla distanza minima)
for (const s of SOLIDI) {
  s.v = s.v.map(([x, y, z]) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; });
  const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  let min = Infinity;
  for (let i = 0; i < s.v.length; i++) for (let j = i + 1; j < s.v.length; j++) min = Math.min(min, d(s.v[i], s.v[j]));
  s.e = [];
  for (let i = 0; i < s.v.length; i++) for (let j = i + 1; j < s.v.length; j++) if (d(s.v[i], s.v[j]) < min * 1.01) s.e.push([i, j]);
}

let cur = 2;
let yaw = 0.6, pitch = -0.45;
let drag = null;
let raf = 0, last = 0;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function project([x, y, z]) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  const x1 = cy * x + sy * z, z1 = -sy * x + cy * z;
  const y2 = cp * y - sp * z1, z2 = sp * y + cp * z1;
  return { x: 320 + x1 * 160, y: 200 - y2 * 160, z: z2 };
}

function draw() {
  clear(svg);
  const s = SOLIDI[cur];
  const P = s.v.map(project);
  el('circle', { cx: 320, cy: 200, r: 160, class: 's-guide', style: 'stroke-opacity:.35' }, svg);
  const edges = s.e.map(([i, j]) => ({ i, j, z: (P[i].z + P[j].z) / 2 })).sort((a, b) => a.z - b.z);
  for (const e of edges) {
    const front = e.z > -0.05;
    el('line', { x1: P[e.i].x, y1: P[e.i].y, x2: P[e.j].x, y2: P[e.j].y,
      style: `stroke:var(--accent); stroke-width:${front ? 3 : 1.5}; stroke-opacity:${front ? 0.95 : 0.35}; ${front ? '' : 'stroke-dasharray:5 5'}` }, svg);
  }
  for (const p of P) el('circle', { cx: p.x, cy: p.y, r: p.z > 0 ? 4.5 : 3, style: `fill:var(--ink); fill-opacity:${p.z > 0 ? 1 : 0.35}` }, svg);
  const V = s.v.length, S = s.e.length;
  readout.innerHTML = `<span><b>${s.nome}</b>: ${s.facce}</span><span>Vertici <b>${V}</b> · Spigoli <b>${S}</b> · Facce <b>${s.F}</b></span>` +
    `<span>V − S + F = <b>${V - S + s.F}</b></span><span>Elementi ${s.prop} · per Platone: ${s.platone}</span>`;
  svg.setAttribute('aria-label', `${s.nome} in rotazione: ${s.facce}, ${V} vertici, ${S} spigoli`);
}

function tick(now) {
  const dt = last ? (now - last) / 1000 : 0;
  last = now;
  if (!drag) yaw += dt * 0.5;
  draw();
  raf = requestAnimationFrame(tick);
}

SOLIDI.forEach((s, k) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'chip';
  b.textContent = s.nome;
  b.setAttribute('aria-pressed', k === cur);
  b.addEventListener('click', () => {
    cur = k;
    scelta.querySelectorAll('button').forEach((x, n) => x.setAttribute('aria-pressed', n === cur));
    draw();
  });
  scelta.appendChild(b);
});

svg.style.cursor = 'grab';
svg.addEventListener('pointerdown', (e) => { drag = svgPoint(svg, e); svg.setPointerCapture(e.pointerId); });
svg.addEventListener('pointermove', (e) => {
  if (!drag) return;
  const p = svgPoint(svg, e);
  yaw += (p.x - drag.x) * 0.01;
  pitch = Math.max(-1.4, Math.min(1.4, pitch + (p.y - drag.y) * 0.01));
  drag = p;
  if (reduce) draw();
});
svg.addEventListener('pointerup', () => { drag = null; });

draw();
if (!reduce) raf = requestAnimationFrame(tick);

// Elementi IX.20: i numeri primi sono più di qualsiasi quantità proposta.
import { Player } from '../lib/player.js';

const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23];
const chosen = new Set([2, 3, 5]);
const chips = document.getElementById('chips');
const board = document.getElementById('board');
const n = (x) => x.toLocaleString('it-IT');

function factor(m) {
  const out = [];
  let d = 2;
  while (d * d <= m) {
    while (m % d === 0) { out.push(d); m /= d; }
    d += d === 2 ? 1 : 2;
  }
  if (m > 1) out.push(m);
  return out;
}

function data() {
  const list = [...chosen].sort((a, b) => a - b);
  const P = list.reduce((a, b) => a * b, 1);
  const N = P + 1;
  const f = factor(N);
  return { list, P, N, f, newOnes: [...new Set(f)] };
}

function captions() {
  const d = data();
  return [
    `Supponiamo che questi siano tutti i numeri primi: ${d.list.join(', ')}.`,
    'Moltiplichiamoli tutti tra loro: otteniamo un numero P che è divisibile per ognuno di essi.',
    'Aggiungiamo 1. Il nuovo numero N = P + 1 è il protagonista della dimostrazione.',
    'Dividiamo N per ciascun primo della lista: il resto è sempre 1. Nessuno di loro divide N.',
    d.f.length === 1
      ? `Ma ogni numero maggiore di 1 è primo oppure ha un divisore primo. ${n(d.N)} è esso stesso primo, e non è nella lista!`
      : `Ma ogni numero maggiore di 1 ha un divisore primo. Scomponendo ${n(d.N)} troviamo ${d.newOnes.map(n).join(' e ')}: primi che non sono nella lista!`,
    'Quindi la lista non conteneva tutti i primi. E questo vale per qualunque lista finita: i numeri primi sono infiniti.',
  ];
}

function draw(i) {
  const d = data();
  const parts = [];
  parts.push(`<p class="formula">Lista: { ${d.list.join(', ')} }</p>`);
  if (i >= 1) parts.push(`<p class="formula fade-in">P = ${d.list.join(' × ')} = <b>${n(d.P)}</b></p>`);
  if (i >= 2) parts.push(`<p class="formula fade-in">N = P + 1 = <b>${n(d.N)}</b></p>`);
  if (i >= 3) {
    const rows = d.list.map((p) => `<tr><td>${n(d.N)} : ${p}</td><td>= ${n(Math.floor(d.N / p))}</td><td>resto <b>1</b></td></tr>`).join('');
    parts.push(`<table class="divisioni fade-in"><caption>Divisioni</caption>${rows}</table>`);
  }
  if (i >= 4) {
    const fact = d.f.length === 1 ? `${n(d.N)} è primo` : `${n(d.N)} = ${d.f.map(n).join(' × ')}`;
    parts.push(`<p class="formula fade-in">${fact} &nbsp; <span class="ok">✓ nuovo: ${d.newOnes.map(n).join(', ')}</span></p>`);
  }
  board.innerHTML = parts.join('');
}

PRIMES.forEach((p) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'chip';
  b.textContent = p;
  b.setAttribute('aria-pressed', chosen.has(p));
  b.addEventListener('click', () => {
    if (chosen.has(p) && chosen.size === 1) return; // almeno un primo
    chosen.has(p) ? chosen.delete(p) : chosen.add(p);
    b.setAttribute('aria-pressed', chosen.has(p));
    player.setSteps(captions());
    player.reset();
  });
  chips.appendChild(b);
});

const player = new Player(document.getElementById('lab'), { steps: captions(), render: draw });

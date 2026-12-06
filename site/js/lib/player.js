// player.js: controlli passo per passo uguali per tutti i moduli.
//
// const player = new Player(document.querySelector('#lab'), {
//   steps: ['Didascalia passo 0', 'Didascalia passo 1', ...],
//   render: (i) => { ...disegna lo stato del passo i... },
// });

export class Player {
  constructor(container, { steps, render, interval = 1800 }) {
    this.steps = steps;
    this.render = render;
    this.interval = interval;
    this.i = 0;
    this.timer = null;

    const bar = document.createElement('div');
    bar.className = 'controls';
    bar.innerHTML = `
      <button type="button" data-act="reset" aria-label="Ricomincia">⟲ Ricomincia</button>
      <button type="button" data-act="prev" aria-label="Passo precedente">◀ Indietro</button>
      <button type="button" data-act="next" class="primary" aria-label="Passo successivo">Avanti ▶</button>
      <button type="button" data-act="play" aria-label="Riproduci tutti i passi">▶▶ Riproduci</button>
      <span class="step-count" aria-hidden="true"></span>`;
    this.caption = document.createElement('p');
    this.caption.className = 'caption';
    this.caption.setAttribute('aria-live', 'polite');
    container.append(bar, this.caption);

    this.btn = {};
    bar.querySelectorAll('button').forEach((b) => {
      this.btn[b.dataset.act] = b;
      b.addEventListener('click', () => this[b.dataset.act]());
    });
    this.counter = bar.querySelector('.step-count');

    container.addEventListener('keydown', (e) => {
      if (e.target.closest('input, select, [role="slider"]')) return;
      if (e.key === 'ArrowRight') { this.next(); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { this.prev(); e.preventDefault(); }
    });

    this.go(0);
  }

  setSteps(steps) {
    this.stop();
    this.steps = steps;
    this.go(Math.min(this.i, steps.length - 1));
  }

  go(i) {
    this.i = Math.max(0, Math.min(this.steps.length - 1, i));
    this.render(this.i);
    this.caption.textContent = this.steps[this.i];
    this.counter.textContent = `Passo ${this.i + 1} di ${this.steps.length}`;
    this.btn.prev.disabled = this.i === 0;
    this.btn.next.disabled = this.i === this.steps.length - 1;
  }

  /** Ridisegna il passo corrente (ad es. dopo che l'utente ha trascinato un punto). */
  refresh() { this.render(this.i); this.caption.textContent = this.steps[this.i]; }

  next() { this.go(this.i + 1); }
  prev() { this.stop(); this.go(this.i - 1); }
  reset() { this.stop(); this.go(0); }

  play() {
    if (this.timer) { this.stop(); return; }
    if (this.i === this.steps.length - 1) this.go(0);
    this.btn.play.textContent = '❚❚ Pausa';
    this.timer = setInterval(() => {
      if (this.i >= this.steps.length - 1) this.stop();
      else this.next();
    }, this.interval);
  }

  stop() {
    clearInterval(this.timer);
    this.timer = null;
    if (this.btn.play) this.btn.play.textContent = '▶▶ Riproduci';
  }
}

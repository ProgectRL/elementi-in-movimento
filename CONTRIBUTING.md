# Come aggiungere un modulo

1. Copia una pagina esistente (per esempio `site/euclide/mcd.html`) nella cartella del percorso giusto e cambia titolo, testi e fonte.
2. Crea il file dell'animazione in `site/js/moduli/`. Usa `../lib/geo.js` per disegnare in SVG e `../lib/player.js` se l'animazione procede per passi.
3. Aggiungi il collegamento nella home (`site/index.html`) e nei link "precedente / successivo" delle pagine vicine.
4. Aggiungi il percorso della pagina all'elenco in `tests/smoke.spec.js` e lancia `npm test`.
5. Lavora su un ramo e apri una pull request: i test partono da soli.

Regole per i testi: italiano semplice, frasi brevi, sempre opera e proposizione di riferimento, nessuna immagine coperta da diritti d'autore.

## App installabile e uso offline

Il sito è installabile sul telefono (manifest in `site/manifest.webmanifest`, icone in `site/img/icone/`) e funziona offline grazie a `site/sw.js`. Dopo aver aggiunto o cambiato file in `site/`, aggiorna l'elenco della cache e la versione:

```bash
python3 tools/aggiorna_cache.py --nuova-versione
```

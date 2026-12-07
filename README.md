# Elementi in movimento

Le scoperte di **Euclide** e **Archimede** spiegate con animazioni semplici, da guardare passo per passo e da modificare con le proprie mani.

Sito pubblicato: https://progectrl.github.io/elementi-in-movimento/

## Moduli

| Percorso | Modulo | Fonte |
| --- | --- | --- |
| Euclide | I postulati e il triangolo equilatero | *Elementi* I.1 |
| Euclide | La somma degli angoli di un triangolo | *Elementi* I.32 |
| Euclide | Il teorema di Pitagora | *Elementi* I.47 |
| Euclide | Il quadrato di una somma | *Elementi* II.4 |
| Euclide | La sezione aurea | *Elementi* II.11, VI.30 |
| Euclide | Angolo al centro e alla circonferenza | *Elementi* III.20, III.31 |
| Euclide | L'algoritmo di Euclide (MCD) | *Elementi* VII.2 |
| Euclide | I numeri primi sono infiniti | *Elementi* IX.20 |
| Euclide | I cinque solidi regolari | *Elementi* XIII.13-18 |
| Archimede | La legge della leva | *Sull'equilibrio dei piani* I.6-7 |
| Archimede | Il principio di Archimede | *Sui galleggianti* I.5-7 |
| Archimede | La corona di Gerone | Vitruvio, *De architectura* IX |
| Archimede | Pi greco con i poligoni | *Misura del cerchio*, Prop. 3 |
| Archimede | La quadratura della parabola | *Quadratura della parabola* |
| Archimede | La spirale di Archimede | *Sulle spirali* |
| Archimede | La sfera e il cilindro | *Sulla sfera e il cilindro* I.33-34, *Il metodo* |
| Archimede | L'Arenario | *Arenario* |
| Archimede | La vite di Archimede | Diodoro Siculo, Vitruvio X |

## Come provarlo sul tuo computer

Il sito è fatto solo di HTML, CSS e JavaScript, senza passaggi di build. Serve un piccolo server locale perché i file JavaScript sono moduli:

```bash
python3 -m http.server 8000 --directory site
```

Poi apri http://localhost:8000.

## Test

```bash
npm install
npx playwright install chromium
npm test
```

I test controllano che ogni pagina si apra senza errori e che alcuni risultati (MCD, pi greco, leva) siano corretti.

## Struttura

```
site/                 tutto ciò che viene pubblicato su GitHub Pages
  index.html          home con i due percorsi
  euclide/            un file HTML per modulo
  archimede/
  css/style.css       stile comune, tema chiaro e scuro
  js/lib/geo.js       geometria, disegno SVG, punti trascinabili
  js/lib/player.js    controlli Avanti / Indietro / Riproduci
  js/moduli/          un file JavaScript per animazione
tests/                test di fumo e di installabilità con Playwright
tools/aggiorna_cache.py  aggiorna i file salvati per l'uso offline
.github/workflows/    pubblicazione su Pages e test automatici
```

## Pubblicazione

Ogni push sul ramo `main` pubblica la cartella `site/` su GitHub Pages tramite `.github/workflows/deploy.yml`. In **Settings → Pages** la sorgente deve essere **GitHub Actions**.

## Licenze

Codice: [MIT](LICENSE). Testi: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.it).

## Installarla sul telefono

- **Android (Chrome)**: apri il sito, menu ⋮ → *Installa app* (o *Aggiungi a schermata Home*).
- **iPhone/iPad (Safari)**: apri il sito, tasto Condividi → *Aggiungi alla schermata Home*.

Una volta installata si apre a schermo intero e funziona anche senza connessione.

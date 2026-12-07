// Service worker: salva il sito nella cache, così funziona anche senza connessione.
// Quando cambi un file del sito, aumenta VERSIONE: i telefoni scaricheranno la nuova copia.
const VERSIONE = 'v3';
const CACHE = 'elementi-' + VERSIONE;
const FILE = [
  './',
  'archimede/arenario.html',
  'archimede/corona.html',
  'archimede/galleggiamento.html',
  'archimede/leva.html',
  'archimede/parabola.html',
  'archimede/pi-greco.html',
  'archimede/sfera-cilindro.html',
  'archimede/spirale.html',
  'archimede/vite.html',
  'css/style.css',
  'euclide/angoli-triangolo.html',
  'euclide/angolo-al-centro.html',
  'euclide/binomio.html',
  'euclide/mcd.html',
  'euclide/pitagora.html',
  'euclide/postulati.html',
  'euclide/primi.html',
  'euclide/sezione-aurea.html',
  'euclide/solidi.html',
  'fonti.html',
  'img/favicon.svg',
  'img/icona.svg',
  'img/icone/apple-touch-icon.png',
  'img/icone/favicon-32.png',
  'img/icone/icona-192-maskable.png',
  'img/icone/icona-192.png',
  'img/icone/icona-512-maskable.png',
  'img/icone/icona-512.png',
  'index.html',
  'js/lib/geo.js',
  'js/lib/player.js',
  'js/moduli/angoli.js',
  'js/moduli/arenario.js',
  'js/moduli/aurea.js',
  'js/moduli/binomio.js',
  'js/moduli/centro.js',
  'js/moduli/corona.js',
  'js/moduli/galleggiamento.js',
  'js/moduli/leva.js',
  'js/moduli/mcd.js',
  'js/moduli/parabola.js',
  'js/moduli/pigreco.js',
  'js/moduli/pitagora.js',
  'js/moduli/postulati.js',
  'js/moduli/primi.js',
  'js/moduli/sfera.js',
  'js/moduli/solidi.js',
  'js/moduli/spirale.js',
  'js/moduli/vite.js',
  'js/pwa.js',
  'manifest.webmanifest',
  'timeline.html',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Prima la rete (contenuti sempre aggiornati), poi la cache se si è offline.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const copy = res.clone();
        if (res.ok) caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('./index.html')))
  );
});

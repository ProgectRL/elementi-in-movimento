// Registra il service worker (funzionamento offline e installazione sul telefono).
if ('serviceWorker' in navigator) {
  const url = new URL('../sw.js', import.meta.url);
  window.addEventListener('load', () => navigator.serviceWorker.register(url, { scope: new URL('../', import.meta.url).pathname }));
}

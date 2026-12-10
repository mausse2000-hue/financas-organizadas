// Service worker do Finanças Organizadas — versão 2b9764cf65
// Guarda o aplicativo (página, bibliotecas, letra, ícones) para abrir sem internet. Os dados financeiros ficam no IndexedDB, não aqui.
const CACHE = 'financas-2b9764cf65';
const FICHEIROS = ["./", "./apple-touch-icon.png", "./fonts/hanken-grotesk-400.woff2", "./fonts/hanken-grotesk-500.woff2", "./fonts/hanken-grotesk-600.woff2", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png", "./index.html", "./lib/dexie.min.js", "./lib/jspdf.plugin.autotable.min.js", "./lib/jspdf.umd.min.js", "./lib/xlsx.mini.min.js", "./manifest.webmanifest"];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHEIROS))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => (k.startsWith('financas-') || k.startsWith('fo-')) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('message', e => { if (e.data && e.data.tipo === 'actualizar') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') { e.respondWith(caches.match('./index.html').then(r => r || fetch(req))); return; }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(r => r || fetch(req)));
});

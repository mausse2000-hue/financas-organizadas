// Service worker: guarda o aplicativo no aparelho para funcionar sem internet.
// Ao publicar uma nova versão, aumente VERSAO para que os aparelhos a recebam.
const VERSAO = 'fo-v1';
const ARQUIVOS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './lib/jspdf.umd.min.js',
  './lib/jspdf.plugin.autotable.min.js',
  './lib/xlsx.mini.min.js'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSAO).then((c) => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((nomes) => Promise.all(nomes.filter((n) => n !== VERSAO).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Página principal: tenta a rede primeiro (para receber atualizações), senão usa a cópia guardada.
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => { const copia = res.clone(); caches.open(VERSAO).then((c) => c.put('./index.html', copia)); return res; })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Restantes ficheiros do app e a fonte do Google: usa a cópia guardada e atualiza em segundo plano.
  const mesmoSite = url.origin === self.location.origin;
  const fonte = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (!mesmoSite && !fonte) return;

  e.respondWith(
    caches.match(req).then((guardado) => {
      const daRede = fetch(req)
        .then((res) => {
          if (res && (res.ok || res.type === 'opaque')) { const copia = res.clone(); caches.open(VERSAO).then((c) => c.put(req, copia)); }
          return res;
        })
        .catch(() => guardado);
      return guardado || daRede;
    })
  );
});

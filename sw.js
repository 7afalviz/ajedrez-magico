// Guarda el juego en la tablet para usarlo sin internet
const CAJA = 'ajedrez-v1';
const ARCHIVOS = ['./', 'index.html', 'manifest.json', 'icono-192.png', 'icono-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CAJA).then(c => c.addAll(ARCHIVOS))); });
self.addEventListener('activate', e => e.waitUntil(clients.claim()));
// Responde con la copia guardada y, si hay internet, la actualiza para la próxima vez
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(CAJA).then(async c => {
    const copia = await c.match(e.request, { ignoreSearch: true });
    const red = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (copia) { e.waitUntil(red.catch(() => {})); return copia; }
    return red;
  }));
});

// Guarda el juego en la tablet para usarlo sin internet
const CAJA = 'ajedrez-v2';
const ARCHIVOS = ['./', 'index.html', 'manifest.json', 'icono-192.png', 'icono-512.png'];
const PERMITIDAS = new Set(ARCHIVOS.map(a => new URL(a, self.location).href));
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CAJA).then(c => c.addAll(ARCHIVOS.map(a => new Request(a, { cache: 'reload' })))));
});
// Borra solo las copias antiguas de este juego
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(n => Promise.all(n.filter(x => x.startsWith('ajedrez-') && x !== CAJA).map(x => caches.delete(x))))
    .then(() => clients.claim())));
// Solo atiende los archivos del juego: responde con la copia y la actualiza si hay internet
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  url.search = ''; url.hash = '';
  if (e.request.method !== 'GET' || !PERMITIDAS.has(url.href)) return;
  e.respondWith(caches.open(CAJA).then(async c => {
    const copia = await c.match(url.href);
    const red = fetch(url.href, { cache: 'no-cache' }).then(async r => { if (r.ok) await c.put(url.href, r.clone()); return r; });
    if (copia) { e.waitUntil(red.catch(() => {})); return copia; }
    return red;
  }));
});

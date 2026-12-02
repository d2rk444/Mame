// Service worker: deixa o site e o emulador funcionarem offline
const CACHE = 'neogeo-player-v2';
const SHELL = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css',
  'js/config.js', 'js/storage.js', 'js/library.js', 'js/app.js',
  'icons/icon.svg', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
  'roms/roms.json', 'roms/neogeo.zip',
  'emulatorjs/data/loader.js', 'emulatorjs/data/emulator.min.js', 'emulatorjs/data/emulator.min.css'
];
const HEAVY = /\.(zip|7z|wasm|data|bin)(\?.*)?$/i;

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || req.headers.has('range') || !req.url.startsWith('http')) return;
  if (new URL(req.url).hostname === 'api.github.com') return;

  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req, { ignoreSearch: true });
    const net = () => fetch(req).then(res => {
      if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
      return res;
    });
    if (/roms\.json/.test(req.url)) {
      try { return await net(); } catch (err) { return hit || Response.error(); }
    }
    if (hit) {
      if (!HEAVY.test(req.url)) net().catch(() => {}); // atualiza em segundo plano
      return hit;
    }
    try { return await net(); }
    catch (err) {
      if (req.mode === 'navigate') return (await cache.match('index.html')) || Response.error();
      return Response.error();
    }
  })());
});

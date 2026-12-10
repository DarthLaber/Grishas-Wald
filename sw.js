/* SERVICE WORKER: speichert alle Spieldateien auf dem Gerät, damit das Spiel offline läuft.
   Bei jeder Veröffentlichung GAME_VERSION in js/version.js erhöhen – dann laden Handys die neue Version.
   Neue Dateien unbedingt in FILES eintragen (Prüfung: python3 tools/check_files.py). */
importScripts('./js/version.js', './js/data/images.js'); /* images.js: eigene PNGs (IMAGE_FILES) */
const CACHE = 'grishaswald-' + GAME_VERSION;
const FONT_CACHE = 'grishaswald-fonts';
const FILES = [
  './', './index.html', './manifest.webmanifest', './css/style.css',
  './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png',
  './js/version.js', './js/core/util.js', './js/gfx/sprites.js', './js/gfx/background.js',
  './js/data/images.js', './js/data/effects.js', './js/data/cards.js', './js/data/heroes.js', './js/data/relics.js', './js/data/enemies.js',
  './js/game/cards.js', './js/game/save.js', './js/game/map.js', './js/game/combat.js',
  './js/ui/common.js', './js/ui/combat-view.js', './js/ui/screens.js', './js/main.js'
].concat(IMAGE_FILES);

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => (k.startsWith('grishaswald-') || k.startsWith('dornenpfad-')) && k !== CACHE && k !== FONT_CACHE) /* dornenpfad-: alter Name */.map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  /* Schrift von Google Fonts: einmal laden, danach aus dem Speicher */
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(FONT_CACHE).then(async c => {
      const hit = await c.match(req);
      const net = fetch(req).then(r => { if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    }));
    return;
  }
  if (url.origin !== location.origin) return;
  /* Eigene Dateien: zuerst aus dem Speicher (offline), sonst aus dem Netz */
  if (req.mode === 'navigate') { e.respondWith(caches.match('./index.html').then(r => r || fetch(req))); return; }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(r => r || fetch(req)));
});

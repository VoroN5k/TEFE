// Offline support: precache everything, serve cache-first.
// Bump CACHE when any file changes so phones pick up the new version.
const CACHE = 'tarot-v3';

const PRECACHE = [
  './',
  'index.html',
  'styles.css',
  'manifest.webmanifest',
  'src/app.js',
  'src/cards.js',
  'src/fx.js',
  'src/history.js',
  'src/random.js',
  'src/reading.js',
  'src/spreads.js',
  'img/back.svg',
  'img/icon-192.png',
  'img/icon-512.png',
  'img/cards/major-00.jpg',
  'img/cards/major-01.jpg',
  'img/cards/major-02.jpg',
  'img/cards/major-03.jpg',
  'img/cards/major-04.jpg',
  'img/cards/major-05.jpg',
  'img/cards/major-06.jpg',
  'img/cards/major-07.jpg',
  'img/cards/major-08.jpg',
  'img/cards/major-09.jpg',
  'img/cards/major-10.jpg',
  'img/cards/major-11.jpg',
  'img/cards/major-12.jpg',
  'img/cards/major-13.jpg',
  'img/cards/major-14.jpg',
  'img/cards/major-15.jpg',
  'img/cards/major-16.jpg',
  'img/cards/major-17.jpg',
  'img/cards/major-18.jpg',
  'img/cards/major-19.jpg',
  'img/cards/major-20.jpg',
  'img/cards/major-21.jpg',
  'img/cards/wands-01.jpg',
  'img/cards/wands-02.jpg',
  'img/cards/wands-03.jpg',
  'img/cards/wands-04.jpg',
  'img/cards/wands-05.jpg',
  'img/cards/wands-06.jpg',
  'img/cards/wands-07.jpg',
  'img/cards/wands-08.jpg',
  'img/cards/wands-09.jpg',
  'img/cards/wands-10.jpg',
  'img/cards/wands-11.jpg',
  'img/cards/wands-12.jpg',
  'img/cards/wands-13.jpg',
  'img/cards/wands-14.jpg',
  'img/cards/cups-01.jpg',
  'img/cards/cups-02.jpg',
  'img/cards/cups-03.jpg',
  'img/cards/cups-04.jpg',
  'img/cards/cups-05.jpg',
  'img/cards/cups-06.jpg',
  'img/cards/cups-07.jpg',
  'img/cards/cups-08.jpg',
  'img/cards/cups-09.jpg',
  'img/cards/cups-10.jpg',
  'img/cards/cups-11.jpg',
  'img/cards/cups-12.jpg',
  'img/cards/cups-13.jpg',
  'img/cards/cups-14.jpg',
  'img/cards/swords-01.jpg',
  'img/cards/swords-02.jpg',
  'img/cards/swords-03.jpg',
  'img/cards/swords-04.jpg',
  'img/cards/swords-05.jpg',
  'img/cards/swords-06.jpg',
  'img/cards/swords-07.jpg',
  'img/cards/swords-08.jpg',
  'img/cards/swords-09.jpg',
  'img/cards/swords-10.jpg',
  'img/cards/swords-11.jpg',
  'img/cards/swords-12.jpg',
  'img/cards/swords-13.jpg',
  'img/cards/swords-14.jpg',
  'img/cards/pentacles-01.jpg',
  'img/cards/pentacles-02.jpg',
  'img/cards/pentacles-03.jpg',
  'img/cards/pentacles-04.jpg',
  'img/cards/pentacles-05.jpg',
  'img/cards/pentacles-06.jpg',
  'img/cards/pentacles-07.jpg',
  'img/cards/pentacles-08.jpg',
  'img/cards/pentacles-09.jpg',
  'img/cards/pentacles-10.jpg',
  'img/cards/pentacles-11.jpg',
  'img/cards/pentacles-12.jpg',
  'img/cards/pentacles-13.jpg',
  'img/cards/pentacles-14.jpg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(PRECACHE.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then((hit) => hit || fetch(event.request)),
  );
});

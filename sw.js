/*! © 2026 Mansour Health Clinic. Alle Rechte vorbehalten. All rights reserved. Siehe LICENSE. */
/* Mansour Health Clinic – Service Worker
   Texte und Programmdateien: Netz zuerst, Cache nur als Ersatz. Korrekturen an
   Medikamenten-Angaben kommen so beim naechsten Online-Aufruf an, auch wenn
   VERSION vergessen wurde. Bilder: Cache zuerst. */
var VERSION = 'v16';
var PREFIX = 'mhc:' + self.registration.scope + ':';
var CACHE = PREFIX + VERSION;
var LEGACY = ['mhc-v1', 'mhc-v2', 'mhc-v3', 'mhc-v4', 'mhc-v5'];
var TIMEOUT_MS = 4000;
var ASSETS = [
  './', './index.html',
  './assets/splash.css', './assets/styles.css',
  './assets/boot.js', './assets/app.js', './assets/data.js',
  './assets/logo-full.png', './assets/visitenkarte-mansour.jpg', './assets/logo-symbol.png',
  './favicon.png', './apple-touch-icon.png',
  './icon-192.png', './icon-512.png',
  './icon-maskable-192.png', './icon-maskable-512.png',
  './manifest.webmanifest',
  './data/auto.json', './data/news.json', './data/status.json', './data/highlights.json',
  './assets/categories/schmerz.webp', './assets/categories/magen.webp', './assets/categories/allergie.webp',
  './assets/categories/herz.webp', './assets/categories/atemwege.webp', './assets/categories/antibiotika.webp',
  './assets/categories/diabetes.webp', './assets/categories/vitamine.webp', './assets/categories/tee.webp',
  './assets/categories/haut.webp', './assets/categories/schlaf.webp',
  './assets/highlights/migraene-1-foto.webp', './assets/highlights/migraene-2-foto.webp', './assets/highlights/migraene-3-foto.webp',
  './assets/highlights/migraene-4-foto.webp', './assets/highlights/migraene-5-foto.webp', './assets/highlights/migraene-6-foto.webp'
];
var DATA = ['./data/auto.json', './data/news.json', './data/status.json', './data/highlights.json'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return c.addAll(ASSETS.map(function (u) { return new Request(u, { cache: 'reload' }); }));
  }).then(function () { return caches.match('./data/auto.json', { cacheName: CACHE }); }).then(cacheImages).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  // Nur eigene Caches loeschen: Der Cache-Speicher gehoert der ganzen Domain,
  // also auch anderen Projekten unter mansour-ahmari.github.io.
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.map(function (k) {
      if ((k.indexOf(PREFIX) === 0 && k !== CACHE) || LEGACY.indexOf(k) !== -1) return caches.delete(k);
    }));
  }).then(function () { return self.clients.claim(); }));
});

// Bilder automatischer Eintraege gleich mitspeichern, damit sie offline da sind
function cacheImages(res) {
  if (!res) return;
  return res.clone().json().then(function (d) {
    return caches.open(CACHE).then(function (c) {
      return Promise.all(d.entries.filter(function (e) { return e.img && /^assets\/auto\/[\w.-]+$/.test(e.img.src); }).map(function (e) {
        return c.match('./' + e.img.src).then(function (hit) { return hit || c.add('./' + e.img.src).catch(function () {}); });
      }));
    });
  }).catch(function () {});
}
self.addEventListener('periodicsync', function (e) {
  if (e.tag !== 'mhc-daten') return;
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(DATA.map(function (u) { return fetch(u, { cache: 'no-cache' }).then(function (r) { if (r.ok) return c.put(u, r); }); }))
      .then(function () { return c.match('./data/auto.json'); }).then(cacheImages);
  }));
});

function store(req, res) {
  // Keine Fehlerseiten, Umleitungen oder Adressen mit ?parameter speichern
  if (!res || !res.ok || res.type !== 'basic' || res.redirected || new URL(req.url).search) return;
  var copy = res.clone();
  return caches.open(CACHE).then(function (c) { return c.put(req, copy); }).catch(function () {});
}
function fromCache(req) {
  return caches.open(CACHE).then(function (c) {
    return c.match(req).then(function (hit) {
      return hit || (req.mode === 'navigate' ? c.match('./index.html') : undefined);
    });
  });
}
function networkFirst(e, req) {
  return new Promise(function (resolve) {
    var done = false;
    function finish(r) { if (!done && r) { done = true; resolve(r); } }
    var timer = setTimeout(function () { fromCache(req).then(finish); }, TIMEOUT_MS);
    var opts = req.mode === 'navigate' ? undefined : { cache: 'no-cache' };
    var net = fetch(req, opts).then(function (res) {
      clearTimeout(timer);
      if (res.ok) {
        var imgs = /\/data\/auto\.json$/.test(req.url) ? cacheImages(res) : null, s = store(req, res);
        finish(res);
        return Promise.all([s, imgs]);
      }
      return fromCache(req).then(function (hit) { finish(res.status >= 500 && hit ? hit : res); });
    }).catch(function () {
      clearTimeout(timer);
      return fromCache(req).then(function (hit) { finish(hit || Response.error()); });
    });
    e.waitUntil(net);
  });
}
function cacheFirst(e, req) {
  return fromCache(req).then(function (hit) {
    return hit || fetch(req).then(function (res) {
      var s = store(req, res);
      if (s) e.waitUntil(s);
      return res;
    });
  });
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin || req.url.indexOf(self.registration.scope) !== 0) return;
  e.respondWith(req.destination === 'image' ? cacheFirst(e, req) : networkFirst(e, req));
});

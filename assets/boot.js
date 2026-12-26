/* Startanzeige, Laden der App und Service Worker.
   Eigene Datei statt Inline-Skript, damit die CSP ohne 'unsafe-inline' auskommt. */
(function () {
  'use strict';
  var fill = document.getElementById('splashFill'),
      pct = document.getElementById('splashPct'),
      p = 0, booted = false, ready = false, failed = false;

  function tick() {
    if (failed) return;
    // Erst ueber 90 %, wenn data.js und app.js wirklich geladen sind
    var cap = ready ? 100 : 90;
    var step = p < 60 ? 9 : p < 85 ? 5 : 3;
    p = Math.min(cap, p + step);
    fill.style.width = p + '%';
    pct.textContent = p + ' %';
    if (p >= 100) { setTimeout(boot, 120); return; }
    setTimeout(tick, p < 80 ? 38 : 60);
  }
  function boot() {
    if (booted) return;
    booted = true;
    window.__BOOT_APP__();
  }
  function fail() {
    if (failed) return;
    failed = true;
    pct.textContent = 'Laden fehlgeschlagen \u00b7 Loading failed \u00b7 \u0628\u0627\u0631\u06af\u0630\u0627\u0631\u06cc \u0646\u0627\u0645\u0648\u0641\u0642';
    var b = document.createElement('button');
    b.className = 'splash-retry';
    b.type = 'button';
    b.textContent = '\u21bb';
    b.setAttribute('aria-label', 'Neu laden / Reload');
    b.addEventListener('click', function () { window.location.reload(); });
    pct.parentNode.appendChild(b);
  }
  function load(src, check, next) {
    var s = document.createElement('script');
    s.src = src;
    s.onload = function () { if (check()) next(); else fail(); };
    s.onerror = fail;
    document.body.appendChild(s);
  }
  load('assets/data.js', function () { return !!window.__DATA__; }, function () {
    load('assets/app.js', function () { return typeof window.__BOOT_APP__ === 'function'; }, function () { ready = true; });
  });
  tick();

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      var wasControlled = !!navigator.serviceWorker.controller, reloading = false;
      navigator.serviceWorker.addEventListener('controllerchange', function () {
        if (wasControlled && !reloading) { reloading = true; window.location.reload(); }
      });
      navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' })
        .then(function (r) { r.update().catch(function () {}); })
        .catch(function () {});
    });
  }
})();

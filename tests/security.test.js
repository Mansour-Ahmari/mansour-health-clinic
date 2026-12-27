// Sicherheits-Regressionstests ohne Abhaengigkeiten: node --test tests/security.test.js
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

const html = read('index.html'), app = read('assets/app.js'), sw = read('sw.js');
const box = { window: {} };
vm.runInNewContext(read('assets/data.js'), box);
const D = box.window.__DATA__;

test('CSP ist streng', () => {
  const csp = html.match(/Content-Security-Policy" content="([^"]+)"/)[1];
  assert.ok(!/unsafe-inline|unsafe-eval|\*|http:/.test(csp), csp);
  for (const d of ["default-src 'none'", "script-src 'self'", "style-src 'self'", "object-src 'none'", "base-uri 'none'"]) assert.ok(csp.includes(d), d);
});
test('kein Inline-Code und keine fremden Dateien in index.html', () => {
  assert.ok(!/<script(?![^>]*\ssrc=)[^>]*>/i.test(html));
  assert.ok(!/<style|\son\w+=|\sstyle=/i.test(html));
  assert.ok(!/(src|href)="(https?:)?\/\//i.test(html));
});
test('kein HTML in den Medikamenten-Daten', () => {
  (function walk(o, p) {
    if (typeof o === 'string') assert.ok(!/<[a-z!/]|javascript:/i.test(o), p + ': ' + o);
    else if (o && typeof o === 'object') for (const k of Object.keys(o)) walk(o[k], p + '.' + k);
  })(D, 'data');
});
test('Quellen-Links: https, erlaubte Domain, keine Doppelten', () => {
  const urls = D.meds.map((m) => m.url);
  for (const u of urls) {
    const x = new URL(u);
    assert.equal(x.protocol, 'https:');
    assert.ok(['www.gelbe-liste.de', 'www.ema.europa.eu', 'medlineplus.gov'].includes(x.hostname), u);
  }
  assert.equal(new Set(urls).size, urls.length);
});
test('Eintraege sind in allen drei Sprachen vollstaendig', () => {
  for (const m of D.meds) for (const f of ['name', 'dose', 'warn', 'contra', 'interact', 'kids', 'preg'])
    for (const l of ['de', 'en', 'fa']) assert.ok(m[f] && m[f][l] && m[f][l].length, `${m.id}.${f}.${l}`);
});
test('app.js: kein eval, html nur mit festen SVGs', () => {
  assert.ok(!/\beval\(|new Function|document\.write|insertAdjacentHTML/.test(app));
  for (const m of app.matchAll(/html: *([^\n]{0,12})/g)) assert.ok(/^('<svg|pillSvg)/.test(m[1]), m[0]);
});
test('Service Worker: alle Dateien vorhanden, loescht nur eigene Caches', () => {
  for (const m of sw.match(/ASSETS = \[([\s\S]*?)\]/)[1].matchAll(/'\.\/([^']+)'/g)) assert.ok(fs.existsSync(path.join(root, m[1])), m[1]);
  assert.ok(sw.includes('k.indexOf(PREFIX) === 0'));
  assert.ok(sw.includes('!res.ok'));
});
test('Neuigkeiten laufen auch bei reduzierter Bewegung, Karten ohne langen Text', () => {
  const css = read('assets/styles.css');
  assert.ok(!/\.nb-fill\.run\{animation:none/.test(css));
  assert.ok(/\.nb-fill\.run\{animation-duration:6s!important\}/.test(css));
  assert.ok(!/L\(m\.short\)/.test(app.match(/function AutoCard[\s\S]*?\n  }/)[0]));
});
test('Highlights: drei Sprachen, Bild vorhanden und offline gespeichert, nur https, kein HTML', () => {
  const items = JSON.parse(read('data/highlights.json')).items;
  assert.equal(new Set(items.map((p) => p.id)).size, items.length);
  for (const p of items) {
    assert.ok(/^#[0-9a-f]{6}$/i.test(p.color) && p.credit, p.id);
    assert.ok(/^assets\/highlights\/[\w.-]+$/.test(p.img) && fs.existsSync(path.join(root, p.img)), p.img);
    assert.ok(sw.includes("'./" + p.img + "'"), p.img + ' fehlt in sw.js');
    for (const f of ['title', 'text', 'note', 'alert']) if (p[f] || f !== 'alert') for (const l of ['de', 'en', 'fa']) assert.ok(p[f][l] && !/<[a-z!/]/i.test(p[f][l]), `${p.id}.${f}.${l}`);
    assert.ok(p.sources.length);
    for (const s of p.sources) assert.equal(new URL(s.url).protocol, 'https:');
  }
});
test('keine Zugangsdaten im Projekt', () => {
  const re = /ghp_\w{20}|github_pat_\w{20}|AKIA[0-9A-Z]{16}|AIza[\w-]{35}|-----BEGIN [A-Z ]*PRIVATE KEY|sk-[A-Za-z0-9]{24}|xox[bp]-\w{10}/;
  (function walk(d) {
    for (const f of fs.readdirSync(d, { withFileTypes: true })) {
      if (f.name === '.git' || f.name === 'node_modules') continue;
      const p = path.join(d, f.name);
      if (f.isDirectory()) walk(p);
      else if (/\.(js|html|css|md|json|webmanifest|yml)$/.test(f.name)) assert.ok(!re.test(fs.readFileSync(p, 'utf8')), p);
    }
  })(root);
});
test('Rechtliches: Impressum und Datenschutz erreichbar, keine fremden Social-Media-Inhalte', () => {
  for (const w of ["imprint: 'Impressum'", "privacy: 'Datenschutz'", "imprint: 'Legal notice'", "privacy: 'حریم خصوصی'", "'foot-legal'"]) assert.ok(app.includes(w), w);
  assert.ok(JSON.parse(read('data/highlights.json')).items.every((p) => p.credit === 'Mansour Health Clinic'));
});

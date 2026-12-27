// Prueft Agent-Logik und die Daten, bevor sie veroeffentlicht werden: node --test tests/
import test from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import { categoryFor, compareDose, parseOverview, clean, CATS } from '../agent/lib.mjs';
const read = (f) => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
const auto = read('data/auto.json').entries, news = read('data/news.json').items, status = read('data/status.json');
const LINKS = ['medlineplus.gov', 'www.ema.europa.eu', 'www.accessdata.fda.gov', 'commons.wikimedia.org'];
const link = (u) => { const x = new URL(u); assert.equal(x.protocol, 'https:'); assert.ok(LINKS.includes(x.hostname), u); };
const strings = (o, f) => { if (typeof o === 'string') f(o); else if (o && typeof o === 'object') Object.values(o).forEach((v) => strings(v, f)); };

test('Dosis-Kontrolle erkennt Abweichungen zwischen Deutsch und Englisch', () => {
  assert.equal(compareDose(['tablets to be taken by mouth once a day.'], ['Tabletten, die zweimal täglich eingenommen werden.']), false);
  assert.equal(compareDose(['taken once a day'], ['einmal täglich einzunehmen']), true);
  assert.equal(compareDose(['a dose of 10 mg'], ['eine Dosis von 100 mg']), false);
  assert.equal(compareDose(['given every four weeks'], ['alle 4 Wochen']), true);
  assert.equal(compareDose(['adults from 12 years'], ['Erwachsene ab zwölf Jahren']), true);
});
test('Kategorien nach ATC-Code', () => {
  const c = (a, m) => categoryFor({ atc_code_human: a, therapeutic_area_mesh: m });
  assert.equal(c('C09AA05'), 'herz'); assert.equal(c('J01CA04'), 'antibiotika'); assert.equal(c('A10BA02'), 'diabetes'); assert.equal(c('A10BJ06', 'Fatty Liver'), 'magen');
  assert.equal(c('N05CM09'), 'schlaf'); assert.equal(c('C01CA24', 'Anaphylaxis'), 'allergie'); assert.equal(c('N02BA11', 'Amyloidosis'), null); assert.equal(c('L01XX01'), null);
});
test('Textzerlegung: Risiken landen nie im Anwendungsgebiet, unbekannte Fragen fallen weg', () => {
  const t = parseOverview('X\n\nWhat is X and what is it used for?\nX is a medicine used to treat pain in adults who have severe pain.\n\nWhat is the moon made of?\nCheese.\n\nWhat are the risks associated with X?\nX must not be used during pregnancy or in people with liver disease.\n', 'en');
  assert.match(t.uses.join(' '), /treat pain/); assert.match(t.risk.join(' '), /pregnancy/); assert.ok(!/Cheese|pregnancy/.test(t.uses.join(' ')));
});
test('clean entfernt HTML und Steuerzeichen', () => assert.equal(clean('<img src=x>a&nbsp;\u202eb'), 'img src=x a b'));

test('Automatische Eintraege sind vollstaendig und sicher', () => {
  assert.ok(auto.length >= 30, 'zu wenige Eintraege');
  assert.equal(new Set(auto.map((e) => e.id)).size, auto.length);
  for (const e of auto) {
    assert.match(e.id, /^(ema|hmpc)-[a-z0-9-]+$/); assert.ok(CATS.includes(e.cat), e.id); assert.ok(e.name && e.inn.en, e.id);
    assert.match(e.approved, /^\d{4}-\d\d-\d\d$/); assert.match(e.updated, /^\d{4}-\d\d-\d\d$/);
    assert.ok(e.t.en.uses?.length && e.t.en.risk?.length, 'Risiken fehlen: ' + e.id);
    for (const u of [e.url, e.docs.en, e.docs.de].filter(Boolean)) link(u);
    if (e.t.de) for (const k of ['uses', 'how', 'risk']) if (e.t.de[k] && e.t.en[k]) assert.ok(compareDose(e.t.en[k], e.t.de[k]), `Zahlen weichen ab: ${e.id} ${k}`);
    if (e.img) { assert.match(e.img.src, /^assets\/auto\/[a-z0-9.-]+\.(png|jpg|webp)$/); assert.ok(fs.existsSync(new URL('../' + e.img.src, import.meta.url)), e.img.src); assert.ok(e.img.license); link(e.img.page); }
  }
  for (const c of CATS) assert.ok(auto.some((e) => e.cat === c), 'Kategorie leer: ' + c);
});
test('Neuigkeiten sind gueltig', () => {
  assert.equal(new Set(news.map((n) => n.id)).size, news.length);
  for (const n of news) { assert.ok(['new', 'update', 'safety', 'recall', 'shortage', 'available', 'review', 'fda', 'withdrawn'].includes(n.type)); assert.match(n.date, /^\d{4}-\d\d-\d\d$/); assert.ok(n.name); assert.ok(CATS.includes(n.cat)); link(n.url); }
  assert.ok(!Number.isNaN(Date.parse(status.checked)));
});
test('kein HTML in den Daten', () => strings([auto, news], (s) => assert.ok(!/[<>]|javascript:/i.test(s), s.slice(0, 80))));

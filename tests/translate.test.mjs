// Prueft die Uebersetzungsregeln und alle gespeicherten Uebersetzungen: node --test tests/
import test from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import { check, checkBack, keyOf, segments, polish, PARTS } from '../agent/tr.mjs';
import { compareDose } from '../agent/lib.mjs';
const read = (f) => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
const auto = read('data/auto.json').entries, tm = read('agent/memory.json');

test('Falsche Dosis, fehlendes Verbot und falscher Begriff werden abgelehnt', () => {
  const en = '§ is available as tablets to be taken by mouth twice a day.';
  assert.equal(check(en, '§ به شکل قرص عرضه می‌شود که دو بار در روز از راه دهان مصرف می‌شود.', 'fa'), null);
  assert.equal(check(en, '§ به شکل قرص عرضه می‌شود که یک بار در روز از راه دهان مصرف می‌شود.', 'fa'), 'Zahlen');
  assert.ok(check(en, '§ به شکل کپسول عرضه می‌شود که دو بار در روز از راه دهان مصرف می‌شود.', 'fa'));
  assert.ok(check('§ must not be used during pregnancy.', '§ در دوران بارداری مصرف می‌شود.', 'fa'));
  assert.ok(check('§ must not be used during pregnancy.', '§ wird während der Schwangerschaft angewendet.', 'de'));
  assert.ok(check('The dose is 100 mg.', 'دوز ۱۰۰۰ میلی‌گرم است.', 'fa'));
  assert.ok(check('Take one tablet at least 4 hours apart.', 'یک قرص با فاصله حداقل ۴ hours مصرف شود.', 'fa'));
  assert.ok(checkBack('§ must not be used in children.', '§ is used in children.'));
});
test('Haeufigkeiten in Farsi', () => {
  assert.equal(compareDose(['given once every 3 weeks'], ['هر ۳ هفته یک بار داده می‌شود']), true);
  assert.equal(compareDose(['given once every 3 weeks'], ['هر ۳ روز یک بار داده می‌شود']), false);
  assert.equal(compareDose(['once or twice a day'], ['einmal oder zweimal täglich']), true);
  assert.equal(polish('دوز 2.5 mg و IL-5', 'fa'), 'دوز ۲٫۵ mg و IL-5');
});
test('Gespeicherte Uebersetzungen gehoeren zum Original, Zahlen stimmen, kein HTML', () => {
  for (const [k, m] of Object.entries(tm)) {
    assert.equal(keyOf(m.en), k);
    for (const l of ['fa', 'de']) if (m[l]) { assert.ok(!/[<>]|javascript:/i.test(m[l].t), k); assert.ok(['r', 'm'].includes(m[l].by), k); assert.ok(compareDose([m.en], [m[l].t]), `Zahlen: ${l} ${m.en.slice(0, 80)}`); if (m[l].by === 'm') assert.equal(check(m.en, m[l].t, l, !m.en.includes('§') || !m[l].t.includes('§')), null, m.en); }
  }
});
test('Mindestens 90 Prozent aller Absaetze sind in Farsi und Deutsch vorhanden', () => {
  const s = segments(auto), done = s.filter((x) => tm[x.key]?.[x.lang]);
  assert.ok(done.length / s.length > 0.9, `${done.length}/${s.length}`);
  for (const e of auto) for (const l of ['fa', 'de']) for (const p of PARTS) if (e.tr?.[l]?.[p]) { assert.equal(e.tr[l][p].length, e.t.en[p].length); assert.ok(!e.tr[l][p].join('').includes('§')); }
});

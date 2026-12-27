/*! © 2026 Mansour Health Clinic. Alle Rechte vorbehalten. All rights reserved. Siehe LICENSE. */
/* Mansour Health Clinic – Uebersetzungsstufe des Recherche-Agenten
   1. Fertige Uebersetzungen aus agent/memory.json einsetzen (gilt je Absatz, solange das Original unveraendert ist).
   2. Neue Absaetze mit einem frei verfuegbaren Uebersetzungsmodell uebersetzen, das nur auf diesem Rechner laeuft
      (keine Anmeldung, keine Schluessel). Jede Uebersetzung wird geprueft (Zahlen, Dosis, Verbote, Fachbegriffe) und
      ins Englische zurueckuebersetzt. Was die Pruefung nicht besteht, erscheint in der App als englisches Original.
   Aufruf: node agent/translate.mjs --count | --apply | (ohne) mit laufendem Server auf 127.0.0.1:8099 */
import fs from 'node:fs';
import { segments, applyMemory, check, checkBack, polish, examples } from './tr.mjs';
import { JUNK } from './lib.mjs';
const P = (f) => new URL('../' + f, import.meta.url);
const read = (f, d) => { try { return JSON.parse(fs.readFileSync(P(f), 'utf8')); } catch (e) { if (e.code === 'ENOENT') return d; throw e; } };
const write = (f, o) => fs.writeFileSync(P(f), JSON.stringify(o, null, 1) + '\n');
const auto = read('data/auto.json'), news = read('data/news.json'), tm = read('agent/memory.json', {}), names = read('agent/names.json', {});
const MAX_TRIES = 3, BUDGET = (+process.env.BUDGET_MIN || 100) * 60000, START = Date.now();

for (const e of auto.entries) for (const l of ['en', 'de']) for (const k of Object.keys(e.t[l] || {})) if (Array.isArray(e.t[l][k])) e.t[l][k] = e.t[l][k].filter((p) => !JUNK.test(p));
const seen = new Set();
const open = segments(auto.entries).filter((s) => {
  const id = s.key + s.lang, m = tm[s.key];
  if (seen.has(id) || m?.[s.lang] || (m?.fail?.[s.lang] || 0) >= MAX_TRIES) return false;
  return seen.add(id);
});
if (process.argv.includes('--count')) { console.log(open.length); process.exit(0); }

const LANG = { en: ['English', 'en'], fa: ['Persian', 'fa-IR'], de: ['German', 'de'] };
const NAME = 'MEDX'; // Platzhalter fuer den Handelsnamen, damit er nie umgeschrieben wird
const show = (t) => t.split('§').join(NAME).replace(/^• /, '');
async function ask(text, from, to, temperature, shots = []) {
  const [a, ac] = LANG[from], [b, bc] = LANG[to];
  const turn = (t) => `<start_of_turn>user\nYou are a professional ${a} (${ac}) to ${b} (${bc}) translator. Your goal is to accurately convey the meaning and nuances of the original ${a} text while adhering to ${b} grammar, vocabulary, and cultural sensitivities.\nProduce only the ${b} translation, without any additional explanations or commentary. Please translate the following ${a} text into ${b}:\n\n\n${show(t)}<end_of_turn>\n<start_of_turn>model\n`;
  const prompt = shots.map(([x, y]) => turn(x) + show(y) + '<end_of_turn>\n').join('') + turn(text);
  const r = await fetch('http://127.0.0.1:8099/completion', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ prompt, temperature, seed: 7, n_predict: 1400, stop: ['<end_of_turn>'] }), signal: AbortSignal.timeout(900000) });
  if (!r.ok) throw new Error('Uebersetzer antwortet nicht: ' + r.status);
  return (await r.json()).content;
}

let good = 0, bad = 0;
if (!process.argv.includes('--apply')) for (const s of open) {
  if (Date.now() - START > BUDGET) { console.log('Zeitlimit, Rest folgt beim naechsten Lauf'); break; }
  const herbal = s.e.src !== 'EMA', bullet = s.en.startsWith('• '), src = herbal ? s.en.split('§').join(s.e.name) : s.en;
  const shots = examples(s.en, s.lang, tm);
  let done = null, why = '';
  for (const temp of [0, 0.4, 0.8]) {
    const raw = polish(await ask(src, 'en', s.lang, temp, shots), s.lang).split(NAME).join('§');
    const out = (bullet ? '• ' : '') + raw;
    if (process.env.TRACE) console.log('  ', out);
    why = check(s.en, out, s.lang, herbal); if (why) continue;
    const back = await ask(raw, s.lang, 'en', 0);
    why = checkBack(show(src), back); if (why) continue;
    done = out; break;
  }
  const m = tm[s.key] || (tm[s.key] = { en: s.en });
  if (done) { m[s.lang] = { t: done, by: 'm' }; if (m.fail) delete m.fail[s.lang]; good++; }
  else { m.fail = { ...m.fail, [s.lang]: (m.fail?.[s.lang] || 0) + 1 }; bad++; }
  console.log(done ? 'OK ' : 'NEIN', s.lang, s.e.name, s.k, done ? '' : why, '|', s.en.slice(0, 60));
  write('agent/memory.json', tm);
}
applyMemory(auto.entries, news.items, tm, names);
write('data/auto.json', auto); write('data/news.json', news);
console.log(`UEBERSETZUNG: ${good} neu, ${bad} abgelehnt, ${open.length - good} offen`);

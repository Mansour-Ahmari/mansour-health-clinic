/*! © 2026 Mansour Health Clinic. Alle Rechte vorbehalten. All rights reserved. Siehe LICENSE. */
/* Reine Hilfsfunktionen des Agenten, getestet in tests/agent.test.mjs */
import crypto from 'node:crypto';
export const HOSTS = ['www.ema.europa.eu', 'api.fda.gov', 'query.wikidata.org', 'commons.wikimedia.org', 'upload.wikimedia.org', 'thumb.wikimedia.org'];
export const CATS = ['schmerz', 'magen', 'allergie', 'herz', 'atemwege', 'antibiotika', 'diabetes', 'vitamine', 'tee', 'haut', 'schlaf'];

export function clean(s) {
  return String(s ?? '').replace(/&nbsp;|\u00a0/g, ' ').replace(/&amp;/g, '&').replace(/&(lt|gt|quot|#\d+);/g, ' ').replace(/[<>]/g, ' ')
    .replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim();
}
export const iso = (d) => { const m = /^(\d\d)\/(\d\d)\/(\d{4})$/.exec(d || ''); return m ? `${m[3]}-${m[2]}-${m[1]}` : ''; };

/* ATC-Code der WHO -> Kategorie der App */
export function categoryFor(m) {
  const a = m.atc_code_human || '', mesh = m.therapeutic_area_mesh || '';
  if (/anaphyla|rhinitis, allergic|urticaria|hypersensitivity/i.test(mesh) && !/^L/.test(a)) return 'allergie';
  if (/^(N02|M01A|M02|M04)/.test(a)) return !mesh || /pain|migraine|headache|arthritis|osteoarthritis|spondyl|gout|fever|hyperuric|rheum/i.test(mesh) ? 'schmerz' : null;
  if (/^A0[2-79]/.test(a)) return 'magen';
  if (/^(R06|R01A|V01)/.test(a)) return 'allergie';
  if (/^(C|B01A[ACEF])/.test(a)) return 'herz';
  if (/^R0[2357]/.test(a)) return 'atemwege';
  if (/^J01/.test(a)) return 'antibiotika';
  if (/^A10/.test(a)) return /liver|steatohepatitis/i.test(mesh) && !/diabetes/i.test(mesh) ? 'magen' : 'diabetes';
  if (/^(A11|A12|B03[AB])/.test(a)) return 'vitamine';
  if (/^D/.test(a)) return 'haut';
  if (/^N05[BC]/.test(a)) return 'schlaf';
  return null;
}

/* Behoerden-Floskeln entfernen, damit der Text mit der eigentlichen Anwendung beginnt */
const BOILER = /^(This (is a summary|summary|document is a summary)|Dies ist eine Zusammenfassung|Das vorliegende Dokument|Im Folgenden wird|Hierbei handelt es sich|Diese Zusammenfassung|Hierin wird erläutert|If you need more information|Wenn Sie weitere Informationen|For practical information|Für praktische Informationen|Wenn Sie als Patient|Der Zweck des vorliegenden)/;
/* Kopf- und Fusszeilen, die im PDF mitten im Text stehen (Adresse der Behoerde, "Name (wirkstoff)") */
export const JUNK = /Canary Wharf|Churchill Place|Westferry Circus|^\S.{0,60} \([a-z]{3,}(?: ?\/ ?[a-z]+)*\)(?: EMADOC-[\d-]+)?$/;
export function tidy(p) {
  const i = p.findIndex((x) => /is the common name for/.test(x));
  const r = (i > 0 ? p.slice(i) : p).filter((x) => !BOILER.test(x));
  return r.length ? r : p;
}

const HEAD = {
  en: [['risk', /^(What (are the risks|is the risk|are the side effects) .+|When is it not recommended .+|What you need to know before .+)\?$/], ['uses', /^(What is .+ used for\?|What are the (HMPC conclusions|medicinal uses).*\?|What is .+ contain\?)$/], ['what', /^What (is|are) (?!the )[^?]{2,80}\?$/], ['how', /^How (is|are) .+ used\?$/], ['mech', /^How (does|do) .+ work\?$/],
    ['skip', /^(What benefits? .+|What evidence .+|Why (is|was|are|were|has) .+|What measures .+|What information .+|How are .+ approved.*)\?$/], ['skip', /^(Other information about .+|Further information)$/]],
  de: [['risk', /^(Welche[s]? Risik(o|en) .+|Welche sind die Risiken .+|Welche Nebenwirkungen .+)\?$/], ['uses', /^(Was (ist|sind) .+ (und wofür|und wozu) .+\?|Wofür wird .+\?|Welche Schlussfolgerungen .+\?|Zu welche[mnr] (Schluss|Schlussfolgerung).*\?|Was sind die Schlussfolgerungen.*\?|Wie lauten die Schlussfolgerungen.*\?)$/], ['what', /^Was (ist|sind) [^?]{2,80}\?$/],
    ['skip', /^(Welche[nr]? (Nutzen|Vorteile?|Belege|Nachweise|Evidenz|Maßnahmen|Informationen) .+|Warum .+|Wie (wird|werden) .+ zugelassen.*)\?$/], ['how', /^Wie (wird|werden|ist|sind) .+ (angewendet|eingenommen|verabreicht|anzuwenden|anwendet)\?$/], ['mech', /^Wie (wirkt|wirken) .+\?$/],
    ['skip', /^(Weitere|Sonstige|Andere) Informationen (über|zu) .+$/]]
};
const FOOT = /^(Official address|Address for visits|Send us a question|Go to www|Refer to www|Telephone|An agency of the European|© European Medicines|Page \d|Seite \d|EMA\/|EMEA\/|Domenico Scarlatti|\+31|\d+\/\d+$|Übersicht über .+|An overview of .+|Medicine overview|Assessment Report Summary for the Public|Herbal medicine: summary|Pflanzliche[sr]? Arzneimittel: .+|\d{1,2} \w+ \d{4}$)/;

export function parseOverview(raw, lang) {
  const lines = raw.replace(/\r/g, '').replace(/\f/g, '\n\n').split('\n').map((l) => clean(l)).map((l) => (FOOT.test(l) ? null : l));
  const out = {}; let key = null, seen = false, brk = true;
  const stamp = /(?:last updated in|zuletzt (?:im )?(?:aktualisiert )?(?:im )?)\s*(\d\d)-(\d{4})/i.exec(clean(raw));
  if (stamp) out.stamp = `${stamp[2]}-${stamp[1]}`;
  const nd = /DE \(Deutsch\): ?([^\n]{3,60})/.exec(raw); if (nd) out.nameDe = clean(nd[1]);
  const heading = (i) => {
    if (!/^(What|How|Why|When|Other|Further|Was|Wie|Wof|Welche|Warum|Weitere|Sonstige|Andere|Zu )/.test(lines[i] || '')) return null;
    let t = '';
    for (let n = 1; n <= 4 && lines[i + n - 1]; n++) { // Ueberschriften koennen ueber mehrere Zeilen umbrechen
      t = (t + ' ' + lines[i + n - 1]).trim();
      const h = HEAD[lang].find(([, re]) => re.test(t));
      if (h) return [h[0], n];
      if (/\?$/.test(t)) return ['skip', n];  // unbekannte Frage: lieber weglassen als falsch einordnen
      if (/[.]$/.test(t)) return null;
    }
    return null;
  };
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (l === null) continue;                 // Fusszeile: Absatz laeuft auf der naechsten Seite weiter
    if (!l) { brk = true; continue; }
    const h = heading(i);
    if (h) { key = h[0]; seen = true; i += h[1] - 1; brk = true; continue; }
    if (!seen) {                              // manche Dokumente beginnen ohne erste Ueberschrift
      if (/^\S.+ (is a |is used|ist ein |wird )/.test(l)) { key = 'uses'; seen = true; } else continue;
    }
    if (!key || key === 'skip') continue;
    const a = out[key] || (out[key] = []), last = a[a.length - 1] || '';
    const bullet = /^([•·●▪\uf0b7]|-\s?(?=[a-zA-ZÄÖÜäöü]))/.test(l), t = l.replace(/^([•·●▪\uf0b7]|-(?=\s?[a-zA-ZÄÖÜäöü]))\s*/, '• ').trim();
    const open = last && !/[.:!?;)”“"]$/.test(last);
    if (!last || bullet || (!open && (brk || /[.:!?]$/.test(last)))) a.push(t);
    else a[a.length - 1] = /\w-$/.test(last) && /^[a-zäöü]/.test(t) ? last + t : (last + ' ' + t).trim();
    brk = false;
  }
  if (out.what) out.uses = [...out.what, ...(out.uses || [])];
  if (out.uses) out.uses = tidy(out.uses);
  delete out.what; delete out.skip;
  for (const k of ['uses', 'how', 'mech', 'risk']) if (out[k]) { const n = (out[k] = out[k].filter((p) => p.length > 2 && !JUNK.test(p))).join('').length; if (n < 40 || n > 9000) delete out[k]; }
  return out;
}

/* Dosis-Kontrolle: Haeufigkeiten und Zahlen der deutschen Fassung muessen zur englischen passen */
const W = { one: 1, once: 1, two: 2, twice: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
  ein: 1, eine: 1, einen: 1, einem: 1, einer: 1, eines: 1, einmal: 1, zwei: 2, zweimal: 2, drei: 3, dreimal: 3, vier: 4, viermal: 4, 'fünf': 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, 'zwölf': 12,
  'یک': 1, 'دو': 2, 'سه': 3, 'چهار': 4, 'پنج': 5, 'شش': 6, 'هفت': 7, 'هشت': 8, 'نه': 9, 'ده': 10, 'یازده': 11, 'دوازده': 12 };
const num = (x) => W[x] ?? (/^\d+$/.test(x) ? +x : null);
export const normDigits = (s) => s.replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[⁰¹²³⁴-⁹]/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(d)).replace(/٫/g, '.').replace(/٬/g, ',');
const FN = 'یک|دو|سه|چهار|پنج|شش|هشت|ده|دوازده|\\d+', FU = { 'روز': 'd', 'هفته': 'w', 'ماه': 'm', 'سال': 'y', 'ساعت': 'h' };
export function frequencies(text) {
  const s = ' ' + normDigits(text.join(' ').toLowerCase()) + ' ', f = new Set();
  for (const m of s.matchAll(new RegExp(`(${FN}) (?:یا (${FN}) )?(?:بار|مرتبه|نوبت) در (روز|هفته|ماه|سال)`, 'g'))) { f.add(num(m[1]) + FU[m[3]]); if (m[2]) f.add(num(m[2]) + FU[m[3]]); }
  for (const m of s.matchAll(new RegExp(`(روزی|روزانه|هفته‌ای|ماهی|سالی) (${FN}) (?:بار|مرتبه|نوبت)`, 'g'))) f.add(num(m[2]) + { 'روزی': 'd', 'روزانه': 'd', 'هفته‌ای': 'w', 'ماهی': 'm', 'سالی': 'y' }[m[1]]);
  for (const m of s.matchAll(new RegExp(`هر (${FN}) (روز|هفته|ماه|ساعت)`, 'g'))) f.add('/' + num(m[1]) + FU[m[2]]);
  if (/یک روز در میان/.test(s)) f.add('/2d');
  const unit = (u) => /^(day|daily|tag|tägl)/.test(u) ? 'd' : /^(week|woch|wöch)/.test(u) ? 'w' : /^(month|monat)/.test(u) ? 'm' : 'y';
  for (const m of s.matchAll(/\b(once|twice|(?:one|two|three|four|five|six|\d+) times?)(?: or (once|twice|two|three|four|\d+)(?: times)?)? (?:a |per |each |every )?(daily|day|weekly|week|monthly|month|yearly|year)\b/g)) { f.add(num(m[1].split(' ')[0]) + unit(m[3])); if (m[2]) f.add(num(m[2]) + unit(m[3])); }
  for (const m of s.matchAll(/(?:(ein(?:mal)?|zweimal) (?:oder|bis) )?(einmal|zweimal|dreimal|viermal|(?:\d+|zwei|drei|vier|fünf|sechs)[ -]?mal)(?: (?:am|pro|im|in der|jede|jeden|jährlich|alle))? ?(täglich|tag|wöchentlich|woche|monatlich|monat|jährlich|jahr)/g)) { f.add(num(m[2].replace(/[ -]?mal$/, '')) + unit(m[3])); if (m[1]) f.add(num(m[1].replace(/mal$/, '')) + unit(m[3])); }
  for (const m of s.matchAll(/\bevery (other|\d+|two|three|four|five|six|eight|twelve) ?(day|week|month|hour)s?\b/g)) f.add('/' + (m[1] === 'other' ? 2 : num(m[1])) + (m[2] === 'hour' ? 'h' : unit(m[2])));
  for (const m of s.matchAll(/\balle (\d+|zwei|drei|vier|fünf|sechs|acht|zwölf) (tag|woche|monat|stunde)/g)) f.add('/' + num(m[1]) + (m[2] === 'stunde' ? 'h' : unit(m[2])));
  return f;
}
const digits = (t) => new Set((normDigits(t.join(' ')).replace(/(\d)[ .,](?=\d{3}\b)/g, '$1').match(/\d+/g) || []).map(Number));
const words = (t) => new Set((t.join(' ').toLowerCase().match(/[a-zäöüß]+|[\u0620-\u06ef]+/g) || []).map(num).filter((n) => n));
export function compareDose(en, de) {
  const a = frequencies(en), b = frequencies(de);
  for (const x of b) if (!a.has(x)) return false;
  for (const x of a) if (!b.has(x) && b.size) return false;
  const de1 = digits(de), en1 = digits(en), wEn = words(en), wDe = words(de);
  for (const n of de1) if (!en1.has(n) && !wEn.has(n)) return false;
  for (const n of en1) if (!de1.has(n) && !wDe.has(n)) return false;
  return true;
}

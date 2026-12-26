/* Reine Hilfsfunktionen des Agenten, getestet in tests/agent.test.mjs */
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
  if (/^A10/.test(a)) return 'diabetes';
  if (/^(A11|A12|B03[AB])/.test(a)) return 'vitamine';
  if (/^D/.test(a)) return 'haut';
  if (/^N05[BC]/.test(a)) return 'schlaf';
  return null;
}

const HEAD = {
  en: [['uses', /^(What is .+ used for\?|What are the HMPC conclusions.*\?)$/], ['what', /^What (is|are) [^?]{2,80}\?$/], ['how', /^How (is|are) .+ used\?$/], ['mech', /^How (does|do) .+ work\?$/],
    ['skip', /^(What benefits? .+|What evidence .+|Why (is|was|are|were|has) .+|What measures .+|What information .+|How are .+ approved.*)\?$/], ['risk', /^What (are the risks|is the risk) .+\?$/], ['skip', /^Other information about .+$/]],
  de: [['uses', /^(Was (ist|sind) .+ (und wofür|und wozu) .+\?|Wofür wird .+\?|Welche Schlussfolgerungen .+\?|Zu welche[mnr] (Schluss|Schlussfolgerung).*\?|Was sind die Schlussfolgerungen.*\?|Wie lauten die Schlussfolgerungen.*\?)$/], ['what', /^Was (ist|sind) [^?]{2,80}\?$/],
    ['skip', /^(Welche[nr]? (Nutzen|Vorteile?|Belege|Nachweise|Evidenz|Maßnahmen|Informationen) .+|Warum .+|Wie (wird|werden) .+ zugelassen.*)\?$/], ['how', /^Wie (wird|werden|ist|sind) .+ (angewendet|eingenommen|verabreicht|anzuwenden|anwendet)\?$/], ['mech', /^Wie (wirkt|wirken) .+\?$/],
    ['risk', /^(Welche[s]? Risik(o|en) .+|Welche sind die Risiken .+)\?$/], ['skip', /^(Weitere|Sonstige|Andere) Informationen (über|zu) .+$/]]
};
const FOOT = /^(Official address|Address for visits|Send us a question|Go to www|Refer to www|Telephone|An agency of the European|© European Medicines|Page \d|Seite \d|EMA\/|EMEA\/|Domenico Scarlatti|\+31|\d+\/\d+$|Übersicht über .+|An overview of .+|Medicine overview|Herbal medicine: summary|Pflanzliche[sr]? Arzneimittel: .+|\d{1,2} \w+ \d{4}$)/;

export function parseOverview(raw, lang) {
  const paras = [];
  for (const b of raw.replace(/\r/g, '').replace(/\f/g, '\n\n').split(/\n\s*\n/)) {
    const lines = b.split('\n').map((l) => l.trim()).filter((l) => l && !FOOT.test(l));
    if (!lines.length) continue;
    const t = clean(lines.join(' ')).replace(/(\w)- (?=[a-zäöü])(?!und |oder |and |or |bzw)/g, '$1-');
    if (t && !FOOT.test(t)) paras.push(t);
  }
  const out = {}; let key = null, seen = false;
  const stamp = /(?:last updated in|zuletzt (?:im )?(?:aktualisiert )?(?:im )?)\s*(\d\d)-(\d{4})/i.exec(clean(raw));
  if (stamp) out.stamp = `${stamp[2]}-${stamp[1]}`;
  for (let i = 0; i < paras.length; i++) {
    let p = paras[i];
    // Ueberschriften koennen ueber zwei Absaetze umbrechen
    let h = HEAD[lang].find(([, re]) => re.test(p));
    if (!h && paras[i + 1] && !/[.:;]$/.test(p) && (p + ' ' + paras[i + 1]).length < 170) { h = HEAD[lang].find(([, re]) => re.test(p + ' ' + paras[i + 1])); if (h) i++; }
    if (h) { key = h[0]; seen = true; continue; }
    if (!seen) { // manche Dokumente beginnen ohne erste Ueberschrift
      if (/^\S.+ (is a medicine|is used|ist ein Arzneimittel|wird )/.test(p)) { key = 'uses'; seen = true; } else continue;
    }
    if (!key || key === 'skip') continue;
    const a = out[key] || (out[key] = []);
    p = p.replace(/^[•·●▪]\s*/, '• ');
    if (a.length && !/[.:!?)”“"]$/.test(a[a.length - 1]) && !/^•/.test(p)) a[a.length - 1] += ' ' + p;
    else a.push(p);
  }
  if (out.what && out.uses) out.uses = [...out.what, ...out.uses]; else if (out.what) out.uses = out.what;
  delete out.what; delete out.skip;
  for (const k of ['uses', 'how', 'mech', 'risk']) if (out[k]) { out[k] = out[k].filter((p) => p.length > 1); if (out[k].join('').length < 40 || out[k].join('').length > 9000) delete out[k]; }
  return out;
}

/* Dosis-Kontrolle: Haeufigkeiten und Zahlen der deutschen Fassung muessen zur englischen passen */
const W = { one: 1, once: 1, two: 2, twice: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
  ein: 1, eine: 1, einen: 1, einem: 1, einer: 1, eines: 1, einmal: 1, zwei: 2, zweimal: 2, drei: 3, dreimal: 3, vier: 4, viermal: 4, 'fünf': 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, 'zwölf': 12 };
const num = (x) => W[x] ?? (/^\d+$/.test(x) ? +x : null);
export function frequencies(text) {
  const s = ' ' + text.join(' ').toLowerCase() + ' ', f = new Set();
  const unit = (u) => /^(day|daily|tag|tägl)/.test(u) ? 'd' : /^(week|woch|wöch)/.test(u) ? 'w' : /^(month|monat)/.test(u) ? 'm' : 'y';
  for (const m of s.matchAll(/\b(once|twice|(?:one|two|three|four|five|six|\d+) times?)(?: or (?:once|twice|two|three|four|\d+)(?: times)?)? (?:a |per |each |every )?(daily|day|weekly|week|monthly|month|yearly|year)\b/g)) f.add(num(m[1].split(' ')[0]) + unit(m[2]));
  for (const m of s.matchAll(/(einmal|zweimal|dreimal|viermal|(?:\d+|zwei|drei|vier|fünf|sechs)[ -]?mal)(?: (?:am|pro|im|in der|jede|jeden|jährlich|alle))? ?(täglich|tag|wöchentlich|woche|monatlich|monat|jährlich|jahr)/g)) f.add(num(m[1].replace(/[ -]?mal$/, '')) + unit(m[2]));
  for (const m of s.matchAll(/\bevery (other|\d+|two|three|four|five|six|eight|twelve) ?(day|week|month|hour)s?\b/g)) f.add('/' + (m[1] === 'other' ? 2 : num(m[1])) + (m[2] === 'hour' ? 'h' : unit(m[2])));
  for (const m of s.matchAll(/\balle (\d+|zwei|drei|vier|fünf|sechs|acht|zwölf) (tag|woche|monat|stunde)/g)) f.add('/' + num(m[1]) + (m[2] === 'stunde' ? 'h' : unit(m[2])));
  return f;
}
const digits = (t) => new Set((t.join(' ').replace(/(\d)[ .,](?=\d{3}\b)/g, '$1').match(/\d+/g) || []).map(Number));
const words = (t) => new Set((t.join(' ').toLowerCase().match(/[a-zäöüß]+/g) || []).map(num).filter((n) => n));
export function compareDose(en, de) {
  const a = frequencies(en), b = frequencies(de);
  for (const x of b) if (!a.has(x)) return false;
  for (const x of a) if (!b.has(x) && b.size) return false;
  const de1 = digits(de), en1 = digits(en), wEn = words(en), wDe = words(de);
  for (const n of de1) if (!en1.has(n) && !wEn.has(n)) return false;
  for (const n of en1) if (!de1.has(n) && !wDe.has(n)) return false;
  return true;
}

/*! © 2026 Mansour Health Clinic. Alle Rechte vorbehalten. All rights reserved. Siehe LICENSE. */
/* Uebersetzungsgedaechtnis und Pruefregeln (reine Funktionen, getestet in tests/translate.test.mjs) */
import crypto from 'node:crypto';
import { compareDose, normDigits } from './lib.mjs';
export const PARTS = ['uses', 'how', 'mech', 'risk'];
export const mask = (s, name) => s.split(name).join('§');
export const keyOf = (masked) => crypto.createHash('sha256').update(masked).digest('hex').slice(0, 16);

/* Welche Absaetze brauchen eine Uebersetzung? Deutsch nur dort, wo die amtliche deutsche Fassung fehlt oder abweicht */
export function segments(entries) {
  const out = [];
  for (const e of entries) for (const lang of ['fa', 'de']) for (const k of PARTS) {
    if (lang === 'de' && e.t.de && e.t.de[k]) continue;
    for (const p of e.t.en[k] || []) { const en = mask(p, e.name); out.push({ e, lang, k, en, key: keyOf(en) }); }
  }
  return out;
}

const SALT = /\s+(dihydrochloride|hydrochloride|sodium|hemicalcium|calcium|monohydrated?|dihydrate|sesquihydrate|lysine|sulfate|fumarate|maleate|tartrate|mesilate|acetate|phosphate|besilate|potassium|tosilate|tosylate|succinate|citrate)\b/g;
export function localName(inn, lang, names) {
  if (!inn) return null;
  const parts = inn.split(/[,;](?!\s*semen)\s*/).map((p) => { const l = p.toLowerCase().trim(), n = names[l] || names[l.replace(SALT, '')]; return n && n[lang]; });
  return parts.every(Boolean) ? parts.join(lang === 'fa' ? '، ' : ', ') : null;
}

/* Fertige Uebersetzungen in die Eintraege schreiben: ein Abschnitt erscheint nur, wenn er vollstaendig uebersetzt ist */
export function applyMemory(entries, news, tm, names) {
  for (const e of entries) {
    const tr = { de: {}, fa: {} }, auto = [];
    e.inn.fa = localName(e.inn.en, 'fa', names) || e.inn.fa; e.inn.de = localName(e.inn.en, 'de', names) || e.inn.de;
    for (const lang of ['de', 'fa']) for (const k of PARTS) {
      if (!e.t.en[k] || (lang === 'de' && e.t.de && e.t.de[k])) continue;
      const hit = e.t.en[k].map((p) => tm[keyOf(mask(p, e.name))]?.[lang]);
      if (!hit.every(Boolean)) continue;
      const nm = e.src === 'EMA' ? e.name : e.inn[lang] || e.name;
      tr[lang][k] = hit.map((h) => h.t.split('§').join(nm));
      if (hit.some((h) => h.by === 'm')) auto.push(lang + '.' + k);
    }
    if (!e.inn.fa && tr.fa.uses && !/[,;]/.test(e.inn.en)) { const m = /حاوی ماده مؤثره ([\u0600-\u06ff\u200c -]{3,40}) است/.exec(tr.fa.uses.join(' ')); if (m) e.inn.fa = m[1]; }
    if (!e.inn.de && e.t.de?.uses && !/[,;]/.test(e.inn.en)) { const m = /enthält den Wirkstoff ([A-ZÄÖÜ][\wäöüß-]+(?: [a-z]+)?)\.?(?: |$)/.exec(e.t.de.uses.join(' ')); if (m) e.inn.de = m[1]; }
    const some = (o) => (Object.keys(o).length ? o : null);
    if (some(tr.de) || some(tr.fa)) e.tr = { de: some(tr.de), fa: some(tr.fa), ...(auto.length ? { auto } : {}) }; else delete e.tr;
  }
  const byId = Object.fromEntries(entries.map((e) => [e.id, e]));
  for (const n of news) {
    const loc = {}, e = byId[n.ref];
    for (const lang of ['de', 'fa']) { const v = localName(n.inn, lang, names) || (e && e.inn.en === n.inn && e.inn[lang]); if (v) loc[lang] = v; }
    if (Object.keys(loc).length) n.loc = loc; else delete n.loc;
  }
}

/* Pflichtbegriffe: Steht links im Original, muss rechts in der Uebersetzung stehen */
const TERMS = [
  [/able to have children|could (become|be) pregnant|childbearing/i, /امکان|توان|سن باروری|ممکن/, /gebärfähig|schwanger werden|schwanger sein könn/i], [/mast cell/i, /ماست/, /mastzell/i], [/platelet/i, /پلاکت/, /plättchen|thrombo/i],
  [/\bbile\b|biliary|bile duct/i, /صفرا/, /galle|biliär/i], [/stroke\b/i, /سکته/, /schlaganfall/i], [/heart attack/i, /سکته|انفارکتوس/, /herzinfarkt/i], [/\bvein\b/i, /ورید|رگ/, /vene/i], [/under the skin/i, /زیر پوست|زیرجلدی/, /unter (die|der) haut|subkutan/i],
  [/by mouth/i, /دهان|خوراکی/, /mund|einnehm|eingenommen|oral/i], [/empty stomach|without food/i, /خالی|بدون غذا/, /nüchtern|ohne (nahrung|mahlzeit|essen)|unabhängig/i], [/\bsevere(ly)?\b/i, /شدید|شدت|جدی/, /schwer|stark/i], [/\bcancer\b/i, /سرطان/, /krebs/i],
  [/pregnan/i, /باردار|حامل/, /schwanger/i], [/breast-?\s?feed/i, /شیر/, /still/i], [/\bliver|hepat(?!ic(?:a|um))/i, /کبد|هپات/, /leber|hepat/i], [/kidney|\brenal/i, /کلی/, /nier|renal/i],
  [/\bheart\b/i, /قلب/, /herz|kardi/i], [/blood pressure/i, /فشار/, /blutdruck|hypertonie|hypotonie/i], [/\bchild/i, /کودک|فرزند|باردار/, /kind|schwanger/i], [/\badults?\b/i, /بزرگسال/, /erwachsen/i],
  [/allerg/i, /حساسیت|آلرژ/, /allerg|überempfindlich/i], [/asthma/i, /آسم/, /asthma/i], [/diabetes/i, /دیابت/, /diabet/i], [/insulin/i, /انسولین/, /insulin/i], [/infection/i, /عفونت/, /infekt/i],
  [/headache/i, /سردرد/, /kopfschmerz/i], [/nausea/i, /تهوع/, /übelkeit/i], [/vomiting/i, /استفراغ/, /erbrech/i], [/diarrhoea/i, /اسهال/, /durchfall|diarrh/i], [/constipation/i, /یبوست/, /verstopf|obstip/i],
  [/prescription/i, /نسخه/, /verschreib|rezept/i], [/\binject/i, /تزریق/, /inj[ei]|spritz/i], [/\btablet/i, /قرص/, /tablett/i], [/capsule/i, /کپسول/, /kapsel/i], [/side effect/i, /عوارض|عارضه/, /nebenwirk/i],
  [/\blungs?\b/i, /ری[هوۀ]|ریوی/, /lunge|pulmon/i], [/\bpain\b/i, /درد/, /schmerz/i], [/migraine/i, /میگرن/, /migräne/i], [/bleeding/i, /خون/, /blut/i], [/hypoglyc/i, /هیپوگلیسمی|افت قند|پایین/, /hypoglyk|unterzuck|senken/i],
  [/hyperglyc/i, /هیپرگلیسمی|قند خون بالا|افزایش قند/, /hyperglyk/i], [/must (also )?not|do not|should (also )?not/i, /ن(باید|کنید|یست|می)/, /nicht|kein|darf|meiden/i], [/at least/i, /حداقل|دست‌کم/, /mindestens|wenigstens/i],
  [/more than \d/i, /بیش|بالا|حداکثر/, /mehr als|über/i], [/less than \d|under \d/i, /کمتر|زیر/, /weniger|unter/i], [/\bup to \d/i, /تا|حداکثر/, /bis zu|höchstens/i], [/\b(once|twice) (a |daily|every|per |week|or )/i, /بار|مرتبه/, /mal|alle/i],
  [/\bbefore\b/i, /پیش|قبل/, /vor/i], [/\bstop(ped)?\b/i, /قطع|توقف|متوقف/, /beend|abbrech|abgebrochen|abgesetzt|eingestellt|absetz/i], [/\bincreased?\b/i, /افزایش|بالا|زیاد|بیشتر/, /erhöh|steig|gestiegen|verstärk|mehr|zunahme/i],
  [/\breduced?\b(?! into)|\bdecreased?\b/i, /کاهش|کم|پایین/, /senk|verringer|vermind|reduz|niedrig|weniger|abnahme|sink|linder/i]
];
const NEG = { en: /\b(not|no|never|cannot|without|unable|non)\b/i, fa: /ن(باید|باش|شو|می|یست|دار|شد|کن|کر|بود|توان|دا[دن])|بدون|هیچ|عدم|ناتوان|غیر|قطع|نامشخص|بعید|و نه /, de: /nicht|kein|ohne|unbekannt|nie\b|un[a-zäöü]+/i };
const NUM = { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12 };
const NUMW = { fa: { 2: 'دو', 3: 'سه', 4: 'چهار', 5: 'پنج', 6: 'شش', 7: 'هفت', 8: 'هشت', 9: 'نه', 10: 'ده', 12: 'دوازده' }, de: { 2: 'zwei|beide', 3: 'drei', 4: 'vier', 5: 'fünf', 6: 'sechs', 7: 'sieben', 8: 'acht', 9: 'neun', 10: 'zehn', 12: 'zwölf' } };

/* Liefert null, wenn alles passt, sonst den Grund */
export function check(en, out, lang, herbal) {
  if (!out || /[<>{}\n]/.test(out)) return 'Format';
  const r = out.length / en.length;
  if (en.length > 60 && (r < 0.45 || r > 1.9)) return 'Laenge';
  if (!herbal && en.includes('§') && !out.includes('§')) return 'Name fehlt';
  if (!en.includes('§') && out.includes('§')) return 'Name erfunden';
  if (lang === 'fa') {
    if (/[^\u0020-\u007e\u00a0-\u00ff\u0370-\u03ff\u0600-\u06ff\u200c\u2010-\u2026\u2070-\u209f\u2190-\u21ff\u00d7•§]/.test(out)) return 'Fremde Schrift';
    if (!/[\u0600-\u06ff]/.test(out)) return 'Nicht uebersetzt';
    for (const m of out.matchAll(/(\S+ )?(?<![A-Za-z-])([a-z]{4,})\b/g)) if (!/^[A-Z]/.test(m[1] || '')) return 'Englischer Rest: ' + m[2];
    for (const w of out.match(/[A-Za-z][A-Za-z0-9-]{2,}/g) || []) if (!en.toLowerCase().includes(w.toLowerCase())) return 'Fremdes Wort: ' + w;
  } else if (/\b(the|which|with|patients who|should|medicine)\b/.test(out)) return 'Englischer Rest';
  if (!compareDose([en], [out])) return 'Zahlen';
  const low = normDigits(out).toLowerCase();
  for (const w of en.toLowerCase().match(/\b(two|three|four|five|six|seven|eight|nine|ten|twelve)\b/g) || []) {
    const n = NUM[w]; if (!new RegExp(`(^|\\D)${n}(\\D|$)|${NUMW[lang][n]}`).test(low) && !(n === 2 && /هر دو|zweimal|andere|دیگر/.test(low))) return 'Zahlwort: ' + w;
  }
  for (const [a, fa, de] of TERMS) if (a.test(en) && !(lang === 'fa' ? fa : de).test(out)) return 'Begriff: ' + a.source.slice(0, 30);
  if (/\b(not|never|cannot|without)\b/i.test(en) && !NEG[lang].test(out)) return 'Verneinung';
  return null;
}
/* Aehnliche, bereits gepruefte Absaetze als Vorlage fuer das Modell: haelt Fachbegriffe und Stil einheitlich */
export function examples(en, lang, tm, n = 3) {
  const words = (s) => new Set(s.toLowerCase().match(/[a-z]{4,}/g) || []), a = words(en);
  return Object.values(tm).filter((m) => m[lang]?.by === 'r' && m.en !== en && m.en.length < 700)
    .map((m) => { const b = words(m.en); let c = 0; for (const w of a) if (b.has(w)) c++; return { m, s: c / Math.sqrt(a.size * b.size || 1) }; })
    .sort((x, y) => y.s - x.s).slice(0, n).reverse().map(({ m }) => [m.en, m[lang].t]);
}
/* Rueckuebersetzung ins Englische gegen das Original pruefen */
export function checkBack(en, back) {
  if (!compareDose([en], [back])) return 'Rueck: Zahlen';
  if (/\b(must|should) (also )?not\b/i.test(en) !== /\b(must|should|do|may|can) ?(also )?not\b|n't\b|contraindicated|\bcannot\b|\bavoid/i.test(back) && /\b(must|should) (also )?not\b/i.test(en)) return 'Rueck: Verbot fehlt';
  const words = (s) => new Set(s.toLowerCase().match(/[a-z]{5,}/g) || []), a = words(en), b = words(back);
  if (a.size >= 6) { let n = 0; for (const w of a) if (b.has(w) || [...b].some((v) => v.slice(0, 5) === w.slice(0, 5))) n++; if (n / a.size < 0.45) return 'Rueck: Inhalt'; }
  return null;
}
export function polish(out, lang) {
  let s = out.trim().replace(/\s+/g, ' ');
  if (lang === 'fa') {
    s = s.replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[\u200b\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, '');
    s = s.replace(/(^|[^A-Za-z0-9-])(\d+(?:[.,]\d+)?)(?![A-Za-z0-9]|-[A-Za-z])/g, (_, p, n) => p + n.replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]).replace(/[.,]/, '٫'));
  }
  return s;
}

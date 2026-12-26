/* Mansour Health Clinic – Recherche-Agent
   Holt neue und geaenderte Medikamente aus amtlichen Quellen, prueft sie und
   schreibt data/*.json. Keine KI, keine erfundenen Texte: Es werden nur
   Originaltexte der Behoerden uebernommen. Laeuft per .github/workflows/agent.yml */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { categoryFor, parseOverview, compareDose, clean, iso, textHash, HOSTS } from './lib.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const P = (f) => path.join(ROOT, f);
const NOW = new Date(), TODAY = NOW.toISOString().slice(0, 10);
const daysAgo = (n) => new Date(NOW - n * 864e5).toISOString().slice(0, 10);
const RECENT_FROM = '2024-07-01';  // ab diesem Zulassungsdatum wird alles aufgenommen
const MIN_PER_CAT = 4;             // aeltere Mittel, damit jede Kategorie gefuellt ist
const MAX_NEW_PER_RUN = 25;        // Bremse gegen fehlerhafte Quelldaten
const NEWS_MAX = 80;
const EMA = 'https://www.ema.europa.eu/en/documents/report/';
const UA = { 'user-agent': 'Mozilla/5.0 (compatible; MansourHealthClinicBot/1.0; +https://mansour-ahmari.github.io/mansour-health-clinic/)' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const read = (f, d) => { try { return JSON.parse(fs.readFileSync(P(f), 'utf8')); } catch { return d; } };
const hash = (o) => crypto.createHash('sha256').update(JSON.stringify(o)).digest('hex').slice(0, 16);
const slug = (s) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
const warnings = [];
const warn = (m) => { warnings.push(m); console.log('WARN', m); };

async function get(url, accept) {
  if (!HOSTS.includes(new URL(url).hostname)) throw new Error('Host nicht erlaubt: ' + url);
  for (let i = 0; i < 5; i++) {
    let r;
    try { r = await fetch(url, { headers: accept ? { ...UA, accept } : UA, signal: AbortSignal.timeout(90000) }); }
    catch (e) { await sleep(5000 * (i + 1)); continue; }
    if (r.status === 429 || r.status >= 500) { await sleep(12000 * (i + 1)); continue; }
    if (!HOSTS.includes(new URL(r.url).hostname)) throw new Error('Umleitung nicht erlaubt: ' + r.url);
    return r;
  }
  return { ok: false, status: 0 };
}
async function json(url, accept) {
  const r = await get(url, accept);
  if (!r.ok) throw new Error(`Quelle antwortet nicht (${r.status}): ${url}`);
  return r.json();
}
async function optional(name, fn, fallback) { try { return await fn(); } catch (e) { warn(`${name}: ${e.message}`); return fallback; } }

async function pdfText(url) {
  const r = await get(url);
  if (!r.ok) return null;
  const buf = Buffer.from(await r.arrayBuffer());
  if (buf.subarray(0, 4).toString() !== '%PDF' || buf.length > 5e6) return null;
  const tmp = path.join(process.env.RUNNER_TEMP || '/tmp', 'agent-' + process.pid + '.pdf');
  fs.writeFileSync(tmp, buf);
  try { return execFileSync('pdftotext', ['-nopgbrk', '-enc', 'UTF-8', tmp, '-'], { timeout: 30000, maxBuffer: 1e7 }).toString(); }
  finally { fs.rmSync(tmp, { force: true }); }
}

/* ---------- Texte: Englisch ist Referenz, Deutsch wird dagegen geprueft ---------- */
async function texts(docUrl) {
  const enRaw = await pdfText(docUrl);
  if (!enRaw) return null;
  const en = parseOverview(enRaw, 'en');
  if (!en.uses || !en.risk) return null;
  const deUrl = docUrl.replace('/en/', '/de/').replace(/_en(\.pdf.*)$/, '_de$1');
  await sleep(2500);
  let de = null;
  if (deUrl !== docUrl) {
    const deRaw = await optional('Deutsch ' + deUrl, () => pdfText(deUrl), null);
    if (deRaw) de = parseOverview(deRaw, 'de');
    if (de && (!de.uses || !de.risk)) de = null;
  }
  const checks = [];
  if (de) {
    if (en.stamp && de.stamp && de.stamp < en.stamp) checks.push('old');
    for (const k of ['uses', 'how', 'risk']) {
      if (en[k] && de[k] && !compareDose(en[k], de[k])) { checks.push(k); de[k] = null; } // dann zeigt die App den englischen Originaltext
    }
  }
  return { en, de, checks, nameDe: en.nameDe, enUrl: docUrl, deUrl: de ? deUrl : null };
}

/* ---------- Wikidata: Namen in DE/FA, Foto mit freier Lizenz ---------- */
async function wikidata(names) {
  const vals = [...new Set(names.map((n) => n.toLowerCase()))].filter((n) => /^[a-z0-9 ,()'-]+$/.test(n));
  const out = {};
  for (let i = 0; i < vals.length; i += 60) {
    const v = vals.slice(i, i + 60).flatMap((n) => [`"${n}"@en`, `"${n[0].toUpperCase() + n.slice(1)}"@en`]).join(' ');
    const q = `SELECT ?l ?atc ?img ?st ?de ?fa WHERE { VALUES ?l { ${v} } ?i rdfs:label ?l; wdt:P267 ?atc. OPTIONAL{?i wdt:P18 ?img} OPTIONAL{?i wdt:P117 ?st} OPTIONAL{?i rdfs:label ?de FILTER(lang(?de)="de")} OPTIONAL{?i rdfs:label ?fa FILTER(lang(?fa)="fa")} }`;
    const j = await json('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(q), 'application/sparql-results+json');
    for (const b of j.results.bindings) {
      const k = b.l.value.toLowerCase(), o = out[k] || (out[k] = { atc: [] });
      o.atc.push(b.atc.value);
      for (const f of ['img', 'st', 'de', 'fa']) if (b[f] && !o[f]) o[f] = clean(b[f].value);
    }
  }
  return out;
}
async function picture(id, wd) {
  for (const [kind, u] of [['photo', wd?.img], ['formula', wd?.st]]) {
    if (!u) continue;
    const file = decodeURIComponent(u.split('/').pop()).replace(/_/g, ' ');
    const j = await json('https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|extmetadata|mime&iiurlwidth=480&titles=' + encodeURIComponent('File:' + file));
    const info = Object.values(j.query?.pages || {})[0]?.imageinfo?.[0];
    if (!info) continue;
    const md = info.extmetadata || {}, lic = clean(md.LicenseShortName?.value || '');
    if (!/^(CC|Public domain|PD|No restrictions)/i.test(lic) || /NC|ND/.test(lic)) continue;
    const r = await get(info.thumburl || info.url);
    const type = r.ok && r.headers.get('content-type');
    const ext = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' }[type];
    if (!ext) continue;
    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.length > 600000) continue;
    const src = `assets/auto/${id}.${ext}`;
    fs.mkdirSync(P('assets/auto'), { recursive: true });
    fs.writeFileSync(P(src), buf);
    return { src, kind, license: lic, author: clean((md.Artist?.value || '').replace(/<[^>]*>/g, '')).slice(0, 90), page: info.descriptionurl };
  }
  return null;
}

/* ---------- Hauptlauf ---------- */
const old = read('data/auto.json', { entries: [] });
const news = read('data/news.json', { items: [] });
const state = read('agent/state.json', { seen: {}, failed: {} });
const first = !old.entries.length;
const byId = Object.fromEntries(old.entries.map((e) => [e.id, e]));
const added = [];
function addNews(n) {
  if (state.seen[n.id]) return;
  state.seen[n.id] = TODAY;
  added.push({ found: TODAY, ...n });
}

const meds = (await json(EMA + 'medicines-output-medicines_json-report_en.json')).data;
if (!Array.isArray(meds) || meds.length < 2000) throw new Error('EMA-Liste unvollstaendig, Abbruch ohne Aenderung');
await sleep(2000);
const docs = (await json(EMA + 'documents-output-epar_documents_json-report_en.json')).data;
const overview = {};
for (const d of docs) if (d.type === 'overview' && d.status !== 'withdrawn') {
  const o = overview[d.ema_product_number];
  if (!o || d.last_updated_date > o.last_updated_date) overview[d.ema_product_number] = d;
}
await sleep(2000);

const human = meds.filter((m) => m.category === 'Human');
const allNames = human.map((m) => ({ inn: clean(m.international_non_proprietary_name_common_name || m.active_substance).toLowerCase(), name: clean(m.name_of_medicine), atc: m.atc_code_human, m }));
const scope = human.map((m) => ({ m, id: 'ema-' + slug(m.ema_product_number.split('/').pop() + '-' + m.name_of_medicine.replace(/\(.*/, '')), num: m.ema_product_number, cat: categoryFor(m), date: iso(m.marketing_authorisation_date) }))
  .filter((x) => x.cat && x.date);
const ok = scope.filter((x) => x.m.medicine_status === 'Authorised' && x.m.generic !== 'Yes' && x.m.biosimilar !== 'Yes' && overview[x.num])
  .sort((a, b) => b.date.localeCompare(a.date));
const want = new Map();
const perCat = {}, substances = new Set();
for (const x of ok) {
  const s = x.cat + '|' + clean(x.m.active_substance).toLowerCase();
  const n = perCat[x.cat] || 0;
  if (byId[x.id] || (!substances.has(s) && (x.date >= RECENT_FROM || n < MIN_PER_CAT))) { want.set(x.id, x); perCat[x.cat] = n + 1; substances.add(s); }
}

/* Pflanzliche Mittel: EMA-Ausschuss HMPC, Kategorie Tee */
await optional('Pflanzliche Mittel', async () => {
  const h = (await json(EMA + 'documents-output-non_epar_documents_json-report_en.json')).data
    .filter((d) => d.type === 'herbal-summary' && /summary-public(-arsp)?_en\.pdf$/.test(d.document_url))
    .sort((a, b) => b.last_updated_date.localeCompare(a.last_updated_date));
  console.log('Pflanzen-Zusammenfassungen', h.length);
  const names = new Set(); let n = 0;
  for (const d of h) {
    const name = clean(d.name).replace(/\s*[-–:]\s*(assessment report )?summary.*$/i, '');
    const id = 'hmpc-' + slug(name), day = (d.first_published_date || '').slice(0, 10);
    if (names.has(name) || /cannabis|oil\b/i.test(name)) continue;
    names.add(name);
    if (byId[id] || day >= RECENT_FROM || n < 6) { want.set(id, { id, herbal: true, cat: 'tee', name, date: day, doc: d }); n++; }
  }
}, null);

/* Entzogene oder ruhende Zulassungen entfernen und melden */
const entries = [];
for (const e of old.entries) {
  if (want.has(e.id)) continue;
  const x = scope.find((s) => s.id === e.id);
  if (x && x.m.medicine_status !== 'Authorised') { addNews({ id: 'off-' + e.id + '-' + x.m.medicine_status, type: 'withdrawn', date: TODAY, name: e.name, inn: e.inn.en, cat: e.cat, url: e.url }); if (e.img) fs.rmSync(P(e.img.src), { force: true }); }
  else entries.push(e); // Quelle liefert gerade nichts: letzten guten Stand behalten
}

const innOf = (x) => clean(x.m.international_non_proprietary_name_common_name || x.m.active_substance).split(/\s*[;,]\s*/)[0];
const base = (s) => s.toLowerCase().replace(/\s+(hydrochloride|sodium|hemicalcium|calcium|monohydrate|dihydrate|sesquihydrate|lysine|sulfate|fumarate|maleate|tartrate|mesilate|acetate|phosphate|besilate|potassium|tosylate|succinate|citrate)\b/g, '').trim();
const wd = await optional('Wikidata', () => wikidata([...want.values()].filter((x) => !x.herbal).map((x) => base(innOf(x)))), {});

let fresh = 0, checkedDocs = 0;
for (const x of want.values()) {
  const prev = byId[x.id];
  const doc = x.herbal ? x.doc : overview[x.num];
  const sig = hash([doc.document_url, doc.last_updated_date, x.herbal ? '' : [x.m.revision_number, x.m.therapeutic_indication, x.m.medicine_status]]);
  const waitingDe = prev && !prev.t.de && (NOW.getDate() % 7 === 0);
  if (prev && prev.sig === sig && !waitingDe) { entries.push(prev); continue; }
  if (!prev && ++fresh > (first ? 90 : MAX_NEW_PER_RUN)) { warn('Limit fuer neue Eintraege erreicht, Rest folgt beim naechsten Lauf'); break; }
  checkedDocs++;
  await sleep(2500);
  const t = await optional('Text ' + x.id, () => texts(doc.document_url), null);
  if (!t) { warn('Kein pruefbarer Text: ' + x.id); if (prev) entries.push(prev); continue; }
  const inn = x.herbal ? x.name : innOf(x), w = x.herbal ? null : wd[base(inn)];
  const wOk = w && !/[;,]/.test(x.m.active_substance) && (!x.m.atc_code_human || w.atc.some((a) => a.slice(0, 3) === x.m.atc_code_human.slice(0, 3))) ? w : null;
  const e = {
    id: x.id, sig, src: x.herbal ? 'EMA/HMPC' : 'EMA', cat: x.cat,
    name: x.herbal ? x.name : clean(x.m.name_of_medicine).replace(/\s*\(previously.*\)/i, ''),
    inn: { en: x.herbal ? x.name : clean(x.m.active_substance).replace(/;/g, ', ') || inn, de: t.nameDe || wOk?.de || null, fa: wOk?.fa || null },
    atc: x.herbal ? null : x.m.atc_code_human, holder: x.herbal ? null : clean(x.m.marketing_authorisation_developer_applicant_holder),
    monitored: !x.herbal && x.m.additional_monitoring === 'Yes', rx: x.herbal ? null : /prescription/i.test([...t.en.uses, ...(t.en.how || [])].join(' ')) ? true : null,
    approved: x.date, updated: (x.herbal ? doc.last_updated_date.slice(0, 10) : iso(x.m.last_updated_date)) || x.date,
    url: x.herbal ? doc.document_url : x.m.medicine_url, docs: { en: t.enUrl, de: t.deUrl }, checks: t.checks,
    t: { en: pick(t.en), de: t.de && pick(t.de) }, img: prev?.img || null
  };
  if (!e.img && wOk) e.img = await optional('Foto ' + x.id, () => picture(x.id, wOk), null);
  if (!prev) addNews({ id: 'new-' + e.id, type: 'new', date: first ? e.approved : TODAY, name: e.name, inn: e.inn.en, cat: e.cat, ref: e.id, url: e.url });
  else {
    const parts = ['uses', 'how', 'mech', 'risk'].filter((k) => hash(prev.t.en[k]) !== hash(e.t.en[k]));
    if (!prev.t.de && e.t.de) parts.push('de');
    if (parts.length) addNews({ id: 'upd-' + e.id + '-' + hash(e.t), type: 'update', date: TODAY, name: e.name, inn: e.inn.en, cat: e.cat, ref: e.id, parts, url: e.url });
  }
  entries.push(e);
  console.log(prev ? 'UPD' : 'NEU', e.cat, e.name, '| de', !!t.de, '| checks', t.checks.join(',') || '-', '| foto', e.img?.kind || '-');
}
function pick(t) { return { uses: t.uses || null, how: t.how || null, mech: t.mech || null, risk: t.risk || null, stamp: t.stamp || null }; }

/* ---------- Sicherheitsmeldungen ---------- */
const CORE = read('agent/substances.json', {});           // die 31 Grund-Eintraege der App
const watch = [];                                          // [Suchwort, ref, cat]
for (const [id, v] of Object.entries(CORE)) for (const n of v.names) watch.push([n, id, v.cat]);
for (const e of entries) if (e.src === 'EMA') for (const n of e.inn.en.split(', ')) if (base(n).length > 4) watch.push([base(n), e.id, e.cat]);
const findRef = (s) => { s = ' ' + (s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ') + ' '; return watch.find(([n]) => s.includes(' ' + n.replace(/[^a-z0-9]+/g, ' ') + ' ')); };
const since = daysAgo(first ? 180 : 45);

await optional('EMA Sicherheitsbriefe', async () => {
  for (const d of (await json(EMA + 'dhpc-output-json-report_en.json')).data) {
    const date = iso(d.dissemination_date) || iso(d.first_published_date);
    if (d.category !== 'Human' || date < since) continue;
    const hit = findRef(d.active_substances), cat = hit?.[2] || categoryFor({ atc_code_human: d.atc_code_human, therapeutic_area_mesh: d.therapeutic_area_mesh });
    if (cat) addNews({ id: 'dhpc-' + slug(d.dhpc_url.split('/').pop()) + '-' + date, type: 'safety', date, name: clean(d.name_of_medicine), inn: clean(d.active_substances), cat, ref: hit?.[1], reason: clean(d.dhpc_type), url: d.dhpc_url });
  }
});
await sleep(2000);
await optional('EMA Lieferengpaesse', async () => {
  for (const d of (await json(EMA + 'shortages-output-json-report_en.json')).data) {
    const date = iso(d.last_updated_date) || iso(d.first_published_date), inn = clean(d.international_non_proprietary_name_inn_or_common_name);
    if (d.category !== 'Human' || date < since) continue;
    const hit = findRef(inn), cat = hit?.[2] || categoryFor({ atc_code_human: allNames.find((a) => a.name === clean(d.medicine_affected) || a.inn === inn.toLowerCase())?.atc || '', therapeutic_area_mesh: d.therapeutic_area_mesh });
    const over = /resolved/i.test(d.supply_shortage_status);
    if (cat) addNews({ id: 'short-' + slug(d.shortage_url.split('/').pop()) + (over ? '-ok' : ''), type: over ? 'available' : 'shortage', date, name: clean(d.medicine_affected), inn, cat, ref: entries.find((e) => e.name === clean(d.medicine_affected))?.id, url: d.shortage_url });
  }
});
await sleep(2000);
await optional('EMA Pruefverfahren', async () => {
  for (const d of (await json(EMA + 'referrals-output-json-report_en.json')).data) {
    const date = iso(d.last_updated_date) || iso(d.first_published_date), hit = findRef(d.international_non_proprietary_name_inn_common_name);
    if (d.category !== 'Human' || date < since || !hit) continue;
    addNews({ id: 'ref-' + slug(d.referral_url.split('/').pop()) + '-' + slug(d.current_status), type: 'review', date, name: clean(d.referral_name), inn: clean(d.international_non_proprietary_name_inn_common_name), cat: hit[2], ref: hit[1], url: d.referral_url });
  }
});
await optional('FDA Rueckrufe', async () => {
  const f = since.replace(/-/g, ''), j = await json(`https://api.fda.gov/drug/enforcement.json?search=classification:"Class+I"+AND+report_date:[${f}+TO+${TODAY.replace(/-/g, '')}]&limit=200`);
  for (const d of j.results) {
    const hit = findRef((d.openfda?.generic_name || []).join(' ')), date = d.report_date.replace(/(\d{4})(\d\d)(\d\d)/, '$1-$2-$3');
    if (hit) addNews({ id: 'fda-' + slug(d.event_id) + '-' + hit[1], type: 'recall', date, name: clean(d.openfda.generic_name[0]).toLowerCase().replace(/^./, (c) => c.toUpperCase()), firm: clean(d.recalling_firm).slice(0, 80), inn: hit[0], cat: hit[2], ref: hit[1], url: 'https://www.accessdata.fda.gov/scripts/ires/index.cfm?Event=' + encodeURIComponent(d.event_id) });
  }
});
await optional('FDA Neuzulassungen', async () => {
  const f = since.replace(/-/g, ''), t = TODAY.replace(/-/g, '');
  const j = await json(`https://api.fda.gov/drug/drugsfda.json?search=submissions.submission_class_code:"TYPE+1"+AND+submissions.submission_status_date:[${f}+TO+${t}]&limit=200`);
  const hits = [];
  for (const d of j.results) {
    const s = d.submissions.find((q) => q.submission_type === 'ORIG' && q.submission_class_code === 'TYPE 1' && q.submission_status === 'AP' && q.submission_status_date >= f), p = d.products?.[0];
    if (s && p?.active_ingredients?.[0]) hits.push({ d, date: s.submission_status_date.replace(/(\d{4})(\d\d)(\d\d)/, '$1-$2-$3'), brand: clean(p.brand_name), inn: clean(p.active_ingredients[0].name).toLowerCase() });
  }
  const w = await wikidata(hits.map((h) => base(h.inn)));
  for (const h of hits) {
    const cat = (w[base(h.inn)]?.atc || []).map((a) => categoryFor({ atc_code_human: a })).find(Boolean);
    if (cat && !/^D11AX/.test((w[base(h.inn)]?.atc || [])[0])) addNews({ id: 'fdanew-' + slug(h.d.application_number), type: 'fda', date: h.date, name: h.brand.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase()), inn: h.inn, cat, url: 'https://www.accessdata.fda.gov/scripts/cder/daf/index.cfm?event=overview.process&ApplNo=' + h.d.application_number.replace(/\D/g, '') });
  }
});

/* ---------- Pruefen und schreiben ---------- */
if (!first && entries.length < old.entries.length * 0.8) throw new Error('Zu viele Eintraege verschwunden, Abbruch ohne Aenderung');
/* Uebersetzungen von Hand (Persisch, bei Pflanzen auch Deutsch): gelten nur, solange der amtliche Text unveraendert ist */
const TR = read('agent/translations.json', {});
for (const e of entries) { const x = TR[e.id]; if (x && x.h === textHash(e)) e.tr = { de: x.de || null, fa: x.fa || null }; else delete e.tr; }
entries.sort((a, b) => b.approved.localeCompare(a.approved) || a.id.localeCompare(b.id));
const items = [...added, ...news.items].filter((n) => n.date >= daysAgo(400)).sort((a, b) => b.date.localeCompare(a.date) || (b.found || '').localeCompare(a.found || '')).slice(0, NEWS_MAX);
const write = (f, o) => { fs.mkdirSync(path.dirname(P(f)), { recursive: true }); fs.writeFileSync(P(f), JSON.stringify(o, null, 1) + '\n'); };
write('data/auto.json', { entries });
write('data/news.json', { items });
write('data/status.json', { checked: NOW.toISOString(), entries: entries.length, news: added.length, warnings: warnings.length });
write('agent/state.json', state);
console.log(`FERTIG: ${entries.length} Eintraege, ${added.length} Neuigkeiten, ${checkedDocs} Dokumente, ${warnings.length} Warnungen`);

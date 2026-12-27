/*! © 2026 Mansour Health Clinic. Alle Rechte vorbehalten. All rights reserved. Siehe LICENSE. */
/* Mansour Health Clinic – Medikamenten-Ratgeber
   Vanilla JS app (no framework) for speed + small footprint. */
(function () {
  'use strict';
  var D = window.__DATA__;
  var CATS = D.cats, MEDS = D.meds, TR = D.tr, LANGS = [
    { code: 'de', label: 'Deutsch', flag: '🇩🇪', dir: 'ltr' },
    { code: 'en', label: 'English', flag: '🇬🇧', dir: 'ltr' },
    { code: 'fa', label: 'فارسی', flag: '🇮🇷', dir: 'rtl' }
  ];
  var CONTACT = { whatsapp: '989189555398', whatsappDisplay: '+98 918 955 5398', email: 'dopdarman@gmail.com', telegram: 'Saboore47' };
  var CEO = 'Mansour Ahmari';
  var FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  function toFaDigits(s) { return String(s).replace(/[0-9]/g, function (d) { return FA_DIGITS[+d]; }); }
  var WHATSAPP_DISPLAY_FA = '\u06F0\u06F9\u06F1\u06F8\u06F9\u06F5\u06F5\u06F5\u06F3\u06F9\u06F8'; // ۰۹۱۸۹۵۵۵۳۹۸
  function digits(s) { return state.lang === 'fa' ? toFaDigits(s) : String(s); }

  /* ---------- Texte fuer Neuigkeiten und automatische Eintraege ---------- */
  var X = {
    de: {
      news: 'Aktuelle Neuigkeiten', all: 'Alle anzeigen', next: 'Nächste Meldung', prev: 'Vorherige Meldung', pause: 'Automatischen Wechsel anhalten', none: 'Noch keine Neuigkeiten geladen.', checked: 'Quellen zuletzt geprüft: ', offline: 'Offline · letzter Stand: ',
      updated: 'App wurde aktualisiert', source: 'Quelle öffnen ↗', newBadge: 'Neu', auto: 'Automatisch aus amtlicher Quelle übernommen',
      types: { new: 'Neues Medikament', update: 'Aktualisiert', safety: 'Sicherheitsinfo', recall: 'Rückruf (USA)', shortage: 'Lieferengpass (EU)', available: 'Wieder lieferbar (EU)', review: 'EU-Prüfung', fda: 'Neu zugelassen (USA)', withdrawn: 'Zulassung beendet (EU)' },
      parts: { uses: 'Anwendungsgebiet', how: 'Anwendung', mech: 'Wirkungsweise', risk: 'Risiken und Nebenwirkungen', de: 'Deutsche Fassung' },
      reason: { 'Quality defect': 'Qualitätsmangel', 'Safety signal': 'Neues Sicherheitssignal', 'Medicine shortage': 'Lieferengpass', 'Referral - Article 31': 'EU-Prüfverfahren' },
      rows: { inn: 'Wirkstoff', approved: 'Zugelassen am', stand: 'Stand der Quelle', holder: 'Hersteller', atc: 'ATC-Code' },
      uses: 'Wofür wird es angewendet?', how: 'Wie wird es angewendet?', mech: 'Wie wirkt es?', risk: 'Risiken, Nebenwirkungen, Gegenanzeigen',
      dose: 'Keine Dosierungsempfehlung. Maßgeblich sind Arzt, Apotheke und Packungsbeilage.',
      enOnly: 'Übersetzung wird gerade geprüft und folgt automatisch. Bis dahin der amtliche englische Text:',
      old: 'Die deutsche Fassung ist älter als die englische. Bitte auch den englischen Originaltext prüfen.', own: 'Aus dem amtlichen englischen Text ins Deutsche übersetzt, nicht amtlich. Maßgeblich ist das Original (Link unten).', ownAuto: 'Teile dieses Textes wurden automatisch übersetzt und auf Zahlen, Dosierung und Verbote geprüft. Nicht amtlich, maßgeblich ist das Original (Link unten).',
      monitored: '▼ Dieses Arzneimittel unterliegt einer zusätzlichen Überwachung.', formula: 'Strukturformel des Wirkstoffs', photo: 'Bild zum Wirkstoff', credit: 'Text: © Europäische Arzneimittel-Agentur (EMA), Wiedergabe mit Quellenangabe.',
      official: 'Amtliche Seite', docDe: 'Amtlicher Text (Deutsch)', docEn: 'Amtlicher Text (Englisch)', herbal: 'Pflanzliches Mittel', phone: 'Telefon', orig: 'Englisches Original anzeigen'
    },
    en: {
      news: 'Latest news', all: 'Show all', next: 'Next item', prev: 'Previous item', pause: 'Pause automatic rotation', none: 'No news loaded yet.', checked: 'Sources last checked: ', offline: 'Offline · last update: ',
      updated: 'App has been updated', source: 'Open source ↗', newBadge: 'New', auto: 'Added automatically from an official source',
      types: { new: 'New medicine', update: 'Updated', safety: 'Safety notice', recall: 'Recall (USA)', shortage: 'Supply shortage (EU)', available: 'Available again (EU)', review: 'EU review', fda: 'Newly approved (USA)', withdrawn: 'Authorisation ended (EU)' },
      parts: { uses: 'Uses', how: 'How to use', mech: 'How it works', risk: 'Risks and side effects', de: 'German version' }, reason: {},
      rows: { inn: 'Active substance', approved: 'Authorised on', stand: 'Source updated', holder: 'Company', atc: 'ATC code' },
      uses: 'What is it used for?', how: 'How is it used?', mech: 'How does it work?', risk: 'Risks, side effects, restrictions',
      dose: 'Not dosing advice. Follow your doctor, pharmacist and the package leaflet.', enOnly: '', old: '', own: '', ownAuto: '',
      monitored: '▼ This medicine is subject to additional monitoring.', formula: 'Chemical structure of the active substance', photo: 'Image of the active substance', credit: 'Text: © European Medicines Agency (EMA), reproduced with acknowledgement.',
      official: 'Official page', docDe: 'Official text (German)', docEn: 'Official text (English)', herbal: 'Herbal medicine', phone: 'Phone', orig: ''
    },
    fa: {
      news: 'تازه‌ترین خبرها', all: 'نمایش همه', next: 'خبر بعدی', prev: 'خبر قبلی', pause: 'توقف نمایش خودکار', none: 'هنوز خبری بارگذاری نشده است.', checked: 'آخرین بررسی منابع: ', offline: 'آفلاین · آخرین به‌روزرسانی: ',
      updated: 'برنامه به‌روزرسانی شد', source: 'باز کردن منبع ↗', newBadge: 'جدید', auto: 'به‌طور خودکار از منبع رسمی دریافت شده است',
      types: { new: 'داروی جدید', update: 'به‌روزرسانی شد', safety: 'هشدار ایمنی', recall: 'فراخوان (آمریکا)', shortage: 'کمبود دارو (اروپا)', available: 'دوباره موجود (اروپا)', review: 'بررسی در اتحادیه اروپا', fda: 'تأیید جدید (آمریکا)', withdrawn: 'پایان مجوز (اروپا)' },
      parts: { uses: 'موارد مصرف', how: 'نحوه مصرف', mech: 'نحوه اثر', risk: 'خطرات و عوارض جانبی', de: 'نسخه آلمانی' },
      reason: { 'Quality defect': 'نقص کیفیت', 'Safety signal': 'علامت ایمنی جدید', 'Medicine shortage': 'کمبود دارو', 'Referral - Article 31': 'بررسی در اتحادیه اروپا' },
      rows: { inn: 'ماده مؤثره', approved: 'تاریخ تأیید', stand: 'به‌روزرسانی منبع', holder: 'شرکت', atc: 'کد ATC' },
      uses: 'برای چه چیزی استفاده می‌شود؟', how: 'چگونه مصرف می‌شود؟', mech: 'چگونه اثر می‌کند؟', risk: 'خطرات، عوارض جانبی و موارد منع مصرف',
      dose: 'این متن توصیه مقدار مصرف نیست. به پزشک، داروساز و بروشور دارو مراجعه کنید.',
      enOnly: 'ترجمه در حال بررسی است و به‌طور خودکار اضافه می‌شود. تا آن زمان متن رسمی انگلیسی:', old: '', own: 'ترجمه‌شده از متن رسمی انگلیسی؛ این ترجمه رسمی نیست و متن اصلی (پیوند پایین) معتبر است.', ownAuto: 'بخش‌هایی از این متن به‌طور خودکار ترجمه و از نظر اعداد، مقدار مصرف و موارد منع بررسی شده است. این ترجمه رسمی نیست و متن اصلی (پیوند پایین) معتبر است.',
      monitored: '▼ این دارو تحت نظارت تکمیلی قرار دارد.', formula: 'ساختار شیمیایی ماده مؤثره', photo: 'تصویر ماده مؤثره', credit: 'متن: © آژانس دارویی اروپا (EMA)، با ذکر منبع.',
      official: 'صفحه رسمی', docDe: 'متن رسمی (آلمانی)', docEn: 'متن رسمی (انگلیسی)', herbal: 'داروی گیاهی', phone: 'تلفن', orig: 'نمایش متن اصلی انگلیسی'
    }
  };
  function x(k) { return X[state.lang][k] != null ? X[state.lang][k] : X.en[k]; }
  function fmtDate(iso, time) {
    try {
      var o = { day: 'numeric', month: 'long', year: 'numeric' };
      if (time) { o.hour = '2-digit'; o.minute = '2-digit'; }
      return new Date(time ? iso : iso + 'T12:00:00').toLocaleString({ de: 'de-DE', en: 'en-GB', fa: 'fa-IR' }[state.lang], o);
    } catch (e) { return iso; }
  }
  function whatsappDisplayFor(lang) { return lang === 'fa' ? WHATSAPP_DISPLAY_FA : CONTACT.whatsappDisplay; }

  /* ---------- Sicherer Speicher und Eingabepruefung ---------- */
  function loadLang() {
    var v = null;
    try { v = localStorage.getItem('mhc_lang'); } catch (e) { /* Speicher gesperrt */ }
    return LANGS.some(function (l) { return l.code === v; }) ? v : 'de';
  }
  function saveLang(code) { try { localStorage.setItem('mhc_lang', code); } catch (e) { /* Speicher gesperrt */ } }
  function safeUrl(u) {
    try { var x = new URL(u); return x.protocol === 'https:' || x.protocol === 'mailto:' ? x.href : null; } catch (e) { return null; }
  }

  /* ---------- State ---------- */
  var state = {
    lang: loadLang(),
    cat: 'all',
    q: '',
    view: 'home',      // home | detail | info | about | sources | news | imprint | privacy
    medId: null
  };

  /* ---------- Helpers ---------- */
  function t(k) { return (TR[state.lang] && TR[state.lang][k]) || (TR.de[k]) || k; }
  function L(o) { if (o == null) return ''; if (typeof o === 'string') return o; return o[state.lang] != null ? o[state.lang] : o.de; }
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (k === 'class') n.className = attrs[k];
      else if (k === 'html') n.innerHTML = attrs[k]; // nur feste SVGs aus dieser Datei, nie Daten aus data.js
      else if (k === 'style') n.style.cssText = attrs[k]; // statt style-Attribut: funktioniert ohne CSP 'unsafe-inline'
      else if (k === 'href') { var u = safeUrl(attrs[k]); if (u) n.setAttribute('href', u); }
      else if (k === 'text') n.textContent = attrs[k];
      else if (k.slice(0, 2) === 'on' && typeof attrs[k] === 'function') n.addEventListener(k.slice(2).toLowerCase(), attrs[k]);
      else if (attrs[k] != null && attrs[k] !== false) n.setAttribute(k, attrs[k]);
    }
    if (kids != null) {
      if (!Array.isArray(kids)) kids = [kids];
      kids.forEach(function (c) { if (c == null || c === false) return; n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    }
    return n;
  }
  // sanitize: we only ever insert text via textContent or our own trusted markup. No user HTML is injected.
  function catById(id) { for (var i = 0; i < CATS.length; i++) if (CATS[i].id === id) return CATS[i]; return CATS[0]; }
  function medById(id) { for (var i = 0; i < MEDS.length; i++) if (MEDS[i].id === id) return MEDS[i]; return null; }

  function pillSvg(color) {
    var c = /^#[0-9a-f]{6}$/i.test(color) ? color : '#2a7d8c', soft = c + '22';
    return '<svg viewBox="0 0 100 100" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<rect x="18" y="42" width="64" height="22" rx="11" fill="' + soft + '"/>' +
      '<rect x="18" y="42" width="32" height="22" rx="11" fill="' + c + '"/>' +
      '<line x1="50" y1="44" x2="50" y2="62" stroke="#fff" stroke-width="2.5"/></svg>';
  }

  function norm(s) {
    return (s || '').toString().toLowerCase()
      .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
      .replace(/[\u200c\u064a]/g, '');
  }
  function matchMed(m, q) {
    if (!q) return true;
    if (m.auto && norm(m.auto.name + ' ' + m.auto.inn.en + ' ' + (m.auto.inn.de || '') + ' ' + (m.auto.inn.fa || '')).indexOf(norm(q)) !== -1) return true;
    var n = norm(q);
    var hay = [L(m.name), L(m.cls), L(m.short), Object.values(m.wirkstoff).join(' '), L(m.form)].map(norm).join(' ');
    // also category label
    hay += ' ' + norm(L(catById(m.cat)));
    return hay.indexOf(n) !== -1;
  }
  function filtered() {
    return MEDS.filter(function (m) {
      if (state.cat !== 'all' && m.cat !== state.cat) return false;
      return matchMed(m, state.q);
    });
  }

  /* ---------- Persistent shells ---------- */
  var root = document.getElementById('app');

  function setLang(code) {
    state.lang = code; saveLang(code);
    var dir = (LANGS.filter(function (l) { return l.code === code; })[0] || {}).dir || 'ltr';
    document.documentElement.lang = code;
    document.documentElement.dir = dir;
    render();
  }

  /* ---------- Header ---------- */
  function Header() {
    var burger = el('button', { class: 'icon-btn', 'aria-label': 'Menu', onclick: openMenu }, [
      el('span', { class: 'burger', html: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>' })
    ]);
    var logo = el('button', { class: 'logo-btn', 'aria-label': 'Mansour Health Clinic', onclick: function () { go('home'); } }, [
      el('img', { class: 'logo-img', src: 'assets/logo-full.png', alt: 'Mansour Health Clinic', width: '180', height: '52' })
    ]);
    var right = el('div', { class: 'hdr-right' }, [
      el('button', { class: 'icon-btn', 'aria-label': t('admin'), title: t('admin'), onclick: openAdmin },
        [el('span', { html: '<svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"/><path d="M4 20c0-3.3 3.6-6 8-6s8 2.7 8 6"/></svg>' })]),
      el('button', { class: 'icon-btn', 'aria-label': t('search'), title: t('search'), onclick: openSearch },
        [el('span', { html: '<svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/></svg>' })]),
      el('button', { class: 'icon-btn lang-btn', 'aria-label': 'Language', title: 'Language', onclick: openLangMenu },
        [el('span', { html: '<svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 2.5 15.5 0 18M12 3C9.5 5.5 9.5 18.5 12 21"/></svg>' })])
    ]);
    return el('header', { class: 'hdr' }, [el('div', { class: 'hdr-inner' }, [burger, logo, right])]);
  }

  /* ---------- Hero + Search bar ---------- */
  function Hero() {
    return el('section', { class: 'hero' }, [
      el('h1', { class: 'hero-title', text: t('appTitle') }),
      el('p', { class: 'hero-sub', text: t('heroSub') })
    ]);
  }

  function SearchBar() {
    var input = el('input', {
      class: 'search-input', id: 'searchInput', type: 'search',
      placeholder: t('searchMed'), value: state.q,
      'aria-label': t('searchMed'), autocomplete: 'off',
      oninput: function (e) { state.q = e.target.value; renderList(); }
    });
    var clear = el('button', {
      class: 'search-clear' + (state.q ? ' on' : ''), 'aria-label': t('closeBtn'),
      onclick: function () { state.q = ''; var i = document.getElementById('searchInput'); if (i) { i.value = ''; i.focus(); } renderList(); refreshClear(); }
    }, [el('span', { html: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>' })]);
    input.addEventListener('input', refreshClear);
    function refreshClear() { clear.classList.toggle('on', !!state.q); }
    var wrap = el('div', { class: 'search-wrap' }, [
      el('span', { class: 'search-ico', html: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/></svg>' }),
      input, clear
    ]);
    return el('div', { class: 'searchbar', id: 'searchbar' }, [wrap]);
  }

  /* ---------- Category slider (with arrows) ---------- */
  function CatSlider() {
    var track = el('div', { class: 'cat-track', id: 'catTrack' },
      CATS.map(function (c) {
        var active = state.cat === c.id;
        return el('button', {
          class: 'cat-chip' + (active ? ' active' : ''),
          style: active ? ('background:' + c.color + ';border-color:' + c.color) : '',
          onclick: function () { state.cat = c.id; render(); }
        }, [
          el('span', { class: 'cat-emoji', text: c.icon || '💊' }),
          el('span', { class: 'cat-label', text: L(c) })
        ]);
      })
    );
    var left = el('button', { class: 'cat-arrow left', 'aria-label': 'prev', onclick: function () { scrollTrack(-1); } },
      [el('span', { html: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>' })]);
    var right = el('button', { class: 'cat-arrow right', 'aria-label': 'next', onclick: function () { scrollTrack(1); } },
      [el('span', { html: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>' })]);

    function scrollTrack(dir) {
      var amt = Math.max(track.clientWidth * 0.7, 180);
      track.scrollBy({ left: dir * amt, behavior: 'smooth' });
    }
    var wrap = el('div', { class: 'cat-slider' }, [left, track, right]);
    // arrow visibility + drag
    setTimeout(function () { enableDrag(track); updateArrows(track, left, right); }, 0);
    track.addEventListener('scroll', function () { updateArrows(track, left, right); }, { passive: true });
    window.addEventListener('resize', function () { updateArrows(track, left, right); });
    return wrap;
  }
  function updateArrows(track, left, right) {
    var max = track.scrollWidth - track.clientWidth - 2;
    var x = Math.abs(track.scrollLeft);
    left.classList.toggle('hide', x <= 2);
    right.classList.toggle('hide', x >= max);
  }
  function enableDrag(track) {
    var down = false, startX = 0, startScroll = 0, moved = false;
    track.addEventListener('pointerdown', function (e) {
      down = true; moved = false; startX = e.clientX; startScroll = track.scrollLeft; track.classList.add('drag');
    });
    track.addEventListener('pointermove', function (e) {
      if (!down) return; var dx = e.clientX - startX; if (Math.abs(dx) > 4) moved = true; track.scrollLeft = startScroll - dx;
    });
    function up() { down = false; track.classList.remove('drag'); }
    track.addEventListener('pointerup', up); track.addEventListener('pointerleave', up); track.addEventListener('pointercancel', up);
    track.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
  }

  /* ---------- Responsive photo category gallery ---------- */
  function CategoryGallery() {
    var categories = CATS.filter(function (c) { return c.id !== 'all'; });
    var grid = el('div', { class: 'category-grid', role: 'list', 'aria-label': t('appTitle') });
    categories.forEach(function (c) {
      var selected = state.cat === c.id;
      var button = el('button', {
        class: 'category-tile' + (selected ? ' selected' : ''),
        role: 'listitem',
        type: 'button',
        'aria-pressed': selected ? 'true' : 'false',
        'aria-label': L(c),
        onclick: function () {
          state.cat = c.id;
          render();
          setTimeout(function () {
            var activeTile = document.querySelector('.category-tile.selected');
            if (activeTile) activeTile.focus({ preventScroll: true });
            var panel = document.getElementById('listHost');
            if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 60);
        }
      }, [
        el('span', { class: 'category-photo-wrap' }, [
          el('img', { class: 'category-photo', src: 'assets/categories/' + c.id + '.webp', alt: L(c), loading: 'lazy', decoding: 'async', width: '640', height: '640' }),
          el('span', { class: 'category-photo-shade', 'aria-hidden': 'true' })
        ]),
        el('span', { class: 'category-title', text: L(c) })
      ]);
      grid.appendChild(button);
    });
    return el('section', { class: 'category-section', 'aria-label': t('appTitle') }, [grid]);
  }

  /* ---------- Medication list ---------- */
  function MedCard(m) {
    if (m.auto) return AutoCard(m);
    var badge = el('span', { class: 'badge ' + (m.rx ? 'rx' : 'otc'), text: m.rx ? t('rx') : t('otc') });
    var clsTag = el('span', { class: 'tag', text: L(m.cls) });
    var thumb = el('div', { class: 'med-thumb', style: 'background:' + m.color + '14', html: pillSvg(m.color) });
    return el('button', { class: 'med-card', onclick: function () { openMed(m.id); } }, [
      thumb,
      el('div', { class: 'med-body' }, [
        el('div', { class: 'med-name', text: L(m.name) }),
        el('div', { class: 'med-short', text: L(m.short) }),
        el('div', { class: 'med-tags' }, [clsTag, badge])
      ]),
      el('span', { class: 'chev', html: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>' })
    ]);
  }

  function renderList() {
    var host = document.getElementById('listHost');
    if (!host) return;
    var list = filtered();
    var count = el('div', { class: 'result-count', text: list.length + ' ' + (list.length === 1 ? t('result1') : t('results')) });
    host.innerHTML = '';
    host.className = 'category-panel' + (state.cat !== 'all' ? ' is-selected' : '');
    var cat = catById(state.cat);
    if (state.cat !== 'all' && cat) {
      host.appendChild(el('div', { class: 'category-panel-head' }, [
        el('span', { class: 'category-panel-kicker', text: 'Mansour Health Clinic' }),
        el('h2', { class: 'category-panel-title', text: L(cat) }),
        el('p', { class: 'category-panel-desc', text: L(cat.desc) })
      ]));
    } else if (cat && cat.desc) {
      host.appendChild(el('p', { class: 'cat-desc', text: L(cat.desc) }));
    }
    host.appendChild(count);
    if (!list.length) {
      host.appendChild(el('div', { class: 'empty', text: t('noResults') }));
      return;
    }
    var grid = el('div', { class: 'med-list' });
    list.forEach(function (m) { grid.appendChild(MedCard(m)); });
    host.appendChild(grid);
  }

  /* ---------- Detail view ---------- */
  function section(title, node) {
    return el('section', { class: 'd-sec' }, [el('h3', { class: 'd-h', text: title }), node]);
  }
  function ul(items) { return el('ul', { class: 'd-ul' }, (items || []).map(function (x) { return el('li', { text: x }); })); }
  function para(txt) { return el('p', { class: 'd-p', text: txt }); }

  function MedDetail(m) {
    if (m.auto) return AutoDetail(m);
    var head = el('div', { class: 'd-head' }, [
      el('div', { class: 'd-thumb', style: 'background:' + m.color + '18', html: pillSvg(m.color) }),
      el('div', {}, [
        el('h2', { class: 'd-title', text: L(m.name) }),
        el('div', { class: 'd-sub', text: L(m.cls) }),
        el('div', { class: 'med-tags' }, [
          el('span', { class: 'tag', text: L(catById(m.cat)) }),
          el('span', { class: 'badge ' + (m.rx ? 'rx' : 'otc'), text: m.rx ? t('rx') : t('otc') })
        ])
      ])
    ]);
    var body = el('div', { class: 'd-card' }, [
      section(t('description'), para(L(m.short))),
      section(t('activeIngredient'), para(L(m.wirkstoff))),
      section(t('form'), para(L(m.form))),
      section(t('mechanism'), para(L(m.mech))),
      section(t('goodFor'), ul(m.uses[state.lang] || m.uses.de)),
      section(t('dosage'), para(L(m.dose))),
      section(t('contraindications'), ul((m.contra && (m.contra[state.lang] || m.contra.de)) || [])),
      section(t('sideEffects'), ul(m.se[state.lang] || m.se.de)),
      section(t('interactions'), ul((m.interact && (m.interact[state.lang] || m.interact.de)) || [])),
      warnBox(t('warnings'), m.warn[state.lang] || m.warn.de),
      section(t('storage'), para(L(m.storage))),
      noteBox('👶', t('kidsNote'), L(m.kids)),
      noteBox('🧓', t('seniorsNote'), L(m.seniors)),
      noteBox('🤰', t('pregNote'), L(m.preg)),
      faqBlock(m),
      sourceRow(m)
    ]);
    var disc = el('div', { class: 'd-disc', text: t('detailDisclaimer') });
    return el('div', { class: 'detail' }, [BackBar(L(m.name)), head, AlertBox(m.id), body, disc]);
  }
  function warnBox(title, items) {
    return el('section', { class: 'd-sec warn-sec' }, [
      el('h3', { class: 'd-h warn-h', text: '⚠️ ' + title }),
      ul(items)
    ]);
  }
  function noteBox(icon, title, txt) {
    return el('section', { class: 'note-box' }, [
      el('div', { class: 'note-h' }, [el('span', { class: 'note-ico', text: icon }), el('span', { text: title })]),
      el('p', { class: 'd-p', text: txt })
    ]);
  }
  function faqBlock(m) {
    var items = (m.faq && (m.faq[state.lang] || m.faq.de)) || [];
    var box = el('div', { class: 'faq' }, items.map(function (f) {
      var ans = el('div', { class: 'faq-a', text: f.a });
      var btn = el('button', { class: 'faq-q', onclick: function () { box2.classList.toggle('open'); } }, [
        el('span', { text: f.q }),
        el('span', { class: 'faq-chev', html: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg>' })
      ]);
      var box2 = el('div', { class: 'faq-item' }, [btn, ans]);
      return box2;
    }));
    return section(t('faqTitle'), box);
  }
  function sourceRow(m) {
    return el('a', { class: 'source-row', href: m.url, target: '_blank', rel: 'noopener noreferrer' }, [
      el('span', { class: 'src-label', text: t('source') + ': ' + m.source }),
      el('span', { class: 'src-open', text: t('openSource') })
    ]);
  }
  function BackBar(title) {
    return el('div', { class: 'backbar' }, [
      el('button', { class: 'back-btn', onclick: function () { go('home'); } }, [
        el('span', { html: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>' }),
        el('span', { text: t('back') })
      ]),
      el('span', { class: 'backbar-title', text: title })
    ]);
  }

  /* ---------- Automatische Eintraege (data/auto.json) ---------- */
  var LIVE = { entries: [], news: [], status: null, online: navigator.onLine !== false };
  function autoMed(e) {
    var tr = e.tr || {}, de = (e.t.de && e.t.de.uses) || (tr.de && tr.de.uses), fa = tr.fa && tr.fa.uses;
    function first(p) {
      if (e.src !== 'EMA' && p) p = p.filter(function (s) { return /tradition|سنتی/i.test(s) && s.length > 60; }).slice(0, 1).concat(p); // Pflanzen: Anwendung statt Botanik
      return p ? ((p[0].length < 45 && p[1]) || (p[1] && p[1].slice(0, 2) === '• ') ? p[0] + ' ' + p[1].replace(/^• /, '') : p[0]).replace(/[:;]$/, '') : null;
    }
    var en = first(e.t.en.uses), herb = e.src !== 'EMA', nm = { de: herb ? e.inn.de || e.name : e.name, en: e.name, fa: e.inn.fa && herb ? e.inn.fa : e.name };
    var inn = { de: e.inn.de || e.inn.en, en: e.inn.en, fa: e.inn.fa || e.inn.en };
    return { id: e.id, auto: e, cat: e.cat, color: catById(e.cat).color, rx: e.rx, name: nm, cls: herb ? { de: X.de.herbal, en: X.en.herbal, fa: X.fa.herbal } : inn, inn: inn, short: { de: first(de) || en, en: en, fa: first(fa) || en }, wirkstoff: inn, form: '' };
  }
  function isNew(e) { return Date.now() - new Date(e.approved).getTime() < 365 * 864e5; }
  function pic(m, cls) {
    var img = m.auto.img, n = el('img', { class: cls + (img && img.kind === 'formula' ? ' formula' : ''), src: img ? img.src : 'assets/categories/' + m.cat + '.webp', alt: '', loading: 'lazy', decoding: 'async' });
    n.addEventListener('error', function () { n.src = 'assets/categories/' + m.cat + '.webp'; n.classList.remove('formula'); }, { once: true });
    return n;
  }
  function autoTags(m) {
    return el('div', { class: 'med-tags' }, [
      el('span', { class: 'tag', text: L(m.cls) }),
      m.rx ? el('span', { class: 'badge rx', text: t('rx') }) : null,
      isNew(m.auto) ? el('span', { class: 'badge new', text: x('newBadge') }) : null
    ]);
  }
  // Karte nur mit Name, Bereich und Kennzeichen; der ganze Text steht auf der Detailseite
  function AutoCard(m) {
    return el('button', { class: 'med-card', onclick: function () { openMed(m.id); } }, [
      el('div', { class: 'med-thumb auto-thumb' }, [pic(m, 'auto-img')]),
      el('div', { class: 'med-body' }, [el('div', { class: 'med-name', text: L(m.name) }), el('div', { class: 'med-short', text: L(catById(m.cat)) }), autoTags(m)]),
      el('span', { class: 'chev', html: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>' })
    ]);
  }
  function textBlock(paras, foreign) {
    var box = el('div', foreign ? { class: 'off-text', lang: 'en', dir: 'ltr' } : { class: 'off-text' }), list = null;
    paras.forEach(function (p) {
      if (p.slice(0, 2) === '• ') { if (!list) { list = el('ul', { class: 'd-ul' }); box.appendChild(list); } list.appendChild(el('li', { text: p.slice(2) })); }
      else { list = null; box.appendChild(para(p)); }
    });
    return box;
  }
  function officialSection(e, k) {
    var lang = state.lang, own = e.tr && e.tr[lang] && e.tr[lang][k], off = lang === 'de' && e.t.de && e.t.de[k], en = e.t.en[k], kids = [];
    if (lang === 'en') { if (!en) return null; kids.push(textBlock(en)); }
    else if (off) kids.push(textBlock(off));
    else {
      if (own) {
        kids.push(textBlock(own));
        if (en && (e.tr.auto || []).indexOf(lang + '.' + k) !== -1) kids.push(el('details', { class: 'orig' }, [el('summary', { text: x('orig') }), textBlock(en, true)]));
      }
      else if (!en) return null;
      else { kids.push(el('p', { class: 'off-note', text: x('enOnly') })); kids.push(textBlock(en, true)); }
    }
    return el('section', { class: 'd-sec' + (k === 'risk' ? ' warn-sec' : '') }, [el('h3', { class: 'd-h' + (k === 'risk' ? ' warn-h' : ''), text: (k === 'risk' ? '⚠️ ' : '') + x(k) })].concat(kids));
  }
  function linkRow(label, url) {
    return el('a', { class: 'source-row', href: url, target: '_blank', rel: 'noopener noreferrer' }, [el('span', { class: 'src-label', text: label }), el('span', { class: 'src-open', text: t('openSource') })]);
  }
  function AlertBox(id) {
    var a = LIVE.news.filter(function (n) { return n.ref === id && ['safety', 'recall', 'shortage', 'review'].indexOf(n.type) !== -1; });
    return a.length ? el('div', { class: 'alert-box' }, a.map(function (n) { return NewsItem(n, true); })) : null;
  }
  function AutoDetail(m) {
    var e = m.auto, R = x('rows');
    function row(k, v) { return v ? el('div', { class: 'fact' }, [el('span', { class: 'fact-k', text: R[k] }), el('span', { class: 'fact-v', text: v })]) : null; }
    var mine = state.lang !== 'en' && e.tr && e.tr[state.lang], byMachine = mine && (e.tr.auto || []).some(function (a) { return a.slice(0, 2) === state.lang; });
    var body = el('div', { class: 'd-card' }, [
      officialSection(e, 'uses'), officialSection(e, 'how'), el('p', { class: 'dose-note', text: x('dose') }), officialSection(e, 'mech'), officialSection(e, 'risk'),
      mine ? el('p', { class: 'off-note', text: x(byMachine ? 'ownAuto' : 'own') }) : null,
      el('div', { class: 'facts' }, [row('inn', L(m.inn)), row('approved', e.src === 'EMA' ? fmtDate(e.approved) : null), row('stand', fmtDate(e.updated)), row('holder', e.holder), row('atc', e.atc)]),
      e.monitored ? el('p', { class: 'off-note', text: x('monitored') }) : null,
      state.lang === 'de' && e.checks.indexOf('old') !== -1 ? el('p', { class: 'off-note', text: x('old') }) : null,
      linkRow(x('official') + ' · ' + e.src, e.url), e.docs.de ? linkRow(x('docDe'), e.docs.de) : null, linkRow(x('docEn'), e.docs.en),
      el('p', { class: 'off-note', text: x('auto') + '. ' + x('credit') })
    ]);
    var fig = e.img ? el('figure', { class: 'auto-fig' }, [pic(m, 'auto-big'), el('figcaption', {}, [el('a', { href: e.img.page, target: '_blank', rel: 'noopener noreferrer', text: x(e.img.kind) + ' · ' + (e.img.author ? e.img.author + ' · ' : '') + e.img.license + ' · Wikimedia Commons' })])]) : null;
    return el('div', { class: 'detail' }, [BackBar(L(m.name)),
      el('div', { class: 'd-head' }, [el('div', { class: 'd-thumb auto-thumb' }, [pic(m, 'auto-img')]), el('div', {}, [el('h2', { class: 'd-title', text: L(m.name) }), el('div', { class: 'd-sub', text: L(catById(m.cat)) }), autoTags(m)])]),
      AlertBox(m.id), fig, body, el('div', { class: 'd-disc', text: t('detailDisclaimer') })]);
  }

  /* ---------- Aktuelle Neuigkeiten ---------- */
  var ICON = { new: '💊', update: '🔄', safety: '⚠️', recall: '⛔', shortage: '📦', available: '✅', review: '🔎', fda: '🆕', withdrawn: '🚫' }, newsPos = null;
  function newsDetail(n) {
    if (n.type === 'update') return (n.parts || []).map(function (p) { return x('parts')[p] || p; }).join(', ');
    if (n.reason) return x('reason')[n.reason] || n.reason;
    var c = catById(n.cat); return c.id === n.cat ? L(c) : '';
  }
  function newsInn(n) { return (n.loc && n.loc[state.lang]) || n.inn; }
  // Handelsnamen bleiben, Wirkstoff- und Pflanzennamen erscheinen in der gewaehlten Sprache
  function newsName(n) { return n.inn && n.name.toLowerCase().indexOf(n.inn.toLowerCase()) === 0 ? newsInn(n) : n.name; }
  function openNews(n) { if (n.ref && medById(n.ref)) openMed(n.ref); else go('news'); }
  function NewsItem(n, compact) {
    var known = n.ref && medById(n.ref);
    return el('article', { class: 'news-item t-' + n.type }, [
      el('span', { class: 'news-ico', 'aria-hidden': 'true', text: ICON[n.type] || '•' }),
      el('div', { class: 'news-main' }, [
        el('div', { class: 'news-meta', text: (x('types')[n.type] || '') + ' · ' + fmtDate(n.date) }),
        known && !compact ? el('button', { class: 'news-name', onclick: function () { openMed(n.ref); }, text: newsName(n) }) : el('div', { class: 'news-name', text: newsName(n) }),
        el('div', { class: 'news-sub', text: [n.inn && n.inn.toLowerCase() !== n.name.toLowerCase() ? newsInn(n) : null, newsDetail(n), n.firm].filter(Boolean).join(' · ') }),
        el('a', { class: 'news-link', href: n.url, target: '_blank', rel: 'noopener noreferrer', text: x('source') })
      ])
    ]);
  }
  function unread() {
    var seen = ''; try { seen = localStorage.getItem('mhc_news_seen') || ''; } catch (e) { /* Speicher gesperrt */ }
    if (!seen) return LIVE.news.length ? 1 : 0;
    var i = LIVE.news.findIndex(function (n) { return n.id === seen; }); return i < 0 ? LIVE.news.length : i;
  }
  /* Karte mit Slider: Pfeile, Wischen und Zeitlinie (6 Sekunden, Dauer steht in styles.css) */
  function renderNewsBar() {
    var host = document.getElementById('newsHost');
    if (!host) return;
    host.textContent = '';
    var list = LIVE.news.slice(0, 8), u = unread(), rtl = LANGS.some(function (l) { return l.code === state.lang && l.dir === 'rtl'; });
    if (!list.length) return;
    var i = Math.max(0, list.findIndex(function (n) { return n.id === newsPos; })), swiped = false;
    function slide(n) {
      return el('button', { class: 'nb-line t-' + n.type, onclick: function () { if (!swiped) openNews(n); } }, [
        el('span', { class: 'nb-type', text: (ICON[n.type] || '') + ' ' + x('types')[n.type] }), el('span', { class: 'nb-name', text: newsName(n) }), el('span', { class: 'nb-date', text: fmtDate(n.date) })
      ]);
    }
    var current = slide(list[i]), stage = el('div', { class: 'nb-stage' }, [current]);
    host.appendChild(el('section', { class: 'news-bar', 'aria-label': x('news') }, [
      el('div', { class: 'nb-head' }, [
        el('span', { class: 'nb-dot' + (LIVE.online ? '' : ' off'), 'aria-hidden': 'true' }), el('h2', { class: 'nb-title', text: x('news') }),
        u ? el('span', { class: 'nb-count', text: digits(u > 9 ? '9+' : u) }) : null,
        el('button', { class: 'nb-all', onclick: function () { go('news'); }, text: x('all') })
      ]), stage, el('div', { class: 'nb-stand', text: standText() })
    ]));
    if (list.length < 2) return;

    var fill = el('span', { class: 'nb-fill' });
    var track = el('button', { class: 'nb-track', 'aria-label': x('pause'), 'aria-pressed': 'false', onclick: function () {
      track.setAttribute('aria-pressed', String(track.classList.toggle('paused')));
    } }, [el('span', { class: 'nb-rail' }, [fill])]);
    function restart() { fill.classList.remove('run'); void fill.offsetWidth; fill.classList.add('run'); }
    // side: von welcher Bildschirmseite die neue Meldung hereinkommt
    function move(step, side) {
      i = (i + step + list.length) % list.length; newsPos = list[i].id;
      stage.querySelectorAll('.out').forEach(function (o) { o.remove(); });
      var old = current; current = slide(list[i]);
      old.className += ' out to-' + (side === 'right' ? 'left' : 'right');
      old.setAttribute('aria-hidden', 'true'); old.tabIndex = -1;
      current.className += ' in from-' + side;
      stage.appendChild(current);
      setTimeout(function () { old.remove(); }, 480);
      restart();
    }
    function toRight() { move(rtl ? -1 : 1, 'right'); }
    function toLeft() { move(rtl ? 1 : -1, 'left'); }
    fill.addEventListener('animationend', function () { if (rtl) toLeft(); else toRight(); });
    function arrow(side, fn) {
      return el('button', { class: 'nb-arrow', 'aria-label': x((side === 'right') !== rtl ? 'next' : 'prev'), onclick: fn,
        html: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (side === 'left' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7') + '"/></svg>' });
    }
    // Wischen mit Finger, Stift oder Maus
    stage.addEventListener('pointerdown', function (e) {
      if (!e.isPrimary || e.button) return;
      var startX = e.clientX, id = e.pointerId; swiped = false; track.classList.add('hold');
      function end(ev) {
        if (ev.pointerId !== id) return;
        ['pointerup', 'pointercancel'].forEach(function (n) { window.removeEventListener(n, end); });
        track.classList.remove('hold');
        var d = ev.type === 'pointerup' ? ev.clientX - startX : 0;
        if (Math.abs(d) < 40) return;
        swiped = true; setTimeout(function () { swiped = false; }, 350);
        if (d < 0) toRight(); else toLeft();
      }
      ['pointerup', 'pointercancel'].forEach(function (n) { window.addEventListener(n, end); });
    });
    host.appendChild(el('div', { class: 'nb-nav' }, [arrow('left', toLeft), track, arrow('right', toRight)]));
    restart();
  }
  function standText() { return LIVE.status ? (LIVE.online ? x('checked') : x('offline')) + fmtDate(LIVE.status.checked, true) : ''; }
  function NewsView() {
    if (LIVE.news[0]) try { localStorage.setItem('mhc_news_seen', LIVE.news[0].id); } catch (e) { /* Speicher gesperrt */ }
    return el('div', { class: 'page news-page' }, [BackBar(x('news')), el('p', { class: 'nb-stand', text: standText() }),
      LIVE.news.length ? el('div', { class: 'news-list' }, LIVE.news.map(function (n) { return NewsItem(n); })) : el('div', { class: 'empty', text: x('none') }), Footer()]);
  }

  /* Daten holen: online immer frisch, offline der zuletzt geladene Stand (Service Worker) */
  var baseMeds = MEDS.slice(), lastSig = '';
  function loadLive() {
    loadHighlights();
    function get(f) { return fetch('data/' + f, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }); }
    var wasOnline = LIVE.online;
    LIVE.online = navigator.onLine !== false;
    return Promise.all([get('auto.json'), get('news.json'), get('status.json')]).then(function (d) {
      var sig = JSON.stringify(d), had = !!lastSig, newsBefore = LIVE.news[0] && LIVE.news[0].id;
      LIVE.status = d[2];
      if (sig === lastSig) { if (LIVE.online !== wasOnline) renderNewsBar(); return; }
      lastSig = sig;
      LIVE.entries = d[0].entries; LIVE.news = d[1].items;
      MEDS = baseMeds.concat(LIVE.entries.map(autoMed));
      if (state.view === 'home') { renderNewsBar(); renderList(); } else if (state.view === 'news') render();
      if (had && LIVE.news[0] && LIVE.news[0].id !== newsBefore) toast('🔔 ' + x('types')[LIVE.news[0].type] + ': ' + LIVE.news[0].name);
    }).catch(function () { LIVE.online = false; renderNewsBar(); });
  }
  function watchLive() {
    loadLive();
    document.addEventListener('visibilitychange', function () { if (!document.hidden) loadLive(); });
    window.addEventListener('online', loadLive);
    window.addEventListener('offline', function () { LIVE.online = false; renderNewsBar(); });
    setInterval(function () { if (!document.hidden) loadLive(); }, 15 * 60 * 1000);
  }

  /* ---------- Highlights (data/highlights.json) ----------
     Kartenstapel: wischen, Pfeile, Zeitlinie (6 Sekunden, Dauer steht in styles.css), Tippen oeffnet den Beitrag */
  var HL = [], hlPos = null, hlWatch = null;
  var HX = {
    de: { h: 'Highlights', sub: 'Gesundheitswissen kompakt', next: 'Nächster Beitrag', prev: 'Vorheriger Beitrag', more: 'Weiterlesen', check: 'Gut zu wissen', warn: 'Wichtig für deine Sicherheit', src: 'Quellen', img: 'Symbolbild mit KI erstellt · Text: ' },
    en: { h: 'Highlights', sub: 'Health facts in brief', next: 'Next post', prev: 'Previous post', more: 'Read more', check: 'Good to know', warn: 'Important for your safety', src: 'Sources', img: 'Illustrative image made with AI · Text: ' },
    fa: { h: 'هایلایت‌ها', sub: 'دانستنی‌های کوتاه سلامت', next: 'پست بعدی', prev: 'پست قبلی', more: 'ادامه مطلب', check: 'خوب است بدانید', warn: 'مهم برای ایمنی شما', src: 'منابع', img: 'تصویر نمادین ساخته‌شده با هوش مصنوعی · متن: ' }
  };
  function hx(k) { return HX[state.lang][k]; }
  function hlColor(p) { return 'background-color:' + (/^#[0-9a-f]{6}$/i.test(p.color) ? p.color : '#1f5f6b'); }
  function loadHighlights() {
    return fetch('data/highlights.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
      if (JSON.stringify(d.items) === JSON.stringify(HL)) return;
      HL = d.items; renderHighlights();
    }).catch(function () { /* offline ohne gespeicherten Stand: Bereich bleibt leer */ });
  }
  function renderHighlights() {
    var host = document.getElementById('hlHost');
    if (hlWatch) { hlWatch.disconnect(); hlWatch = null; }
    if (!host) return;
    host.textContent = '';
    if (!HL.length) return;
    var n = HL.length, rtl = document.documentElement.dir === 'rtl', busy = false, dragged = false;
    var i = Math.max(0, HL.findIndex(function (p) { return p.id === hlPos; }));
    var cards = HL.map(function (p, k) {
      return el('button', { class: 'hl-card', type: 'button', style: hlColor(p), onclick: function () { if (!dragged && !busy && k === i) openHighlight(p, cards[k], track); } }, [
        el('img', { class: 'hl-img', src: p.img, alt: '', width: '1000', height: '500', loading: 'lazy', decoding: 'async', draggable: 'false' }),
        el('span', { class: 'hl-body' }, [
          el('span', { class: 'hl-name', text: L(p.title) }),
          el('span', { class: 'hl-foot' }, [
            el('bdi', { class: 'hl-credit', text: p.credit }),
            el('span', { class: 'hl-more' }, [hx('more'), el('span', { class: 'hl-go', html: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>' })])
          ])
        ])
      ]);
    });
    var deck = el('div', { class: 'hl-deck' }, cards);
    var fills = HL.map(function () { return el('span', { class: 'hl-fill' }); });
    var track = el('button', { class: 'hl-track', type: 'button', 'aria-label': x('pause'), 'aria-pressed': 'false', onclick: function () {
      track.setAttribute('aria-pressed', String(track.classList.toggle('paused')));
    } }, fills.map(function (f) { return el('span', { class: 'hl-seg' }, [f]); }));
    // Karte 0 liegt vorn, 1 und 2 schauen dahinter heraus, der Rest wartet unsichtbar
    function place() {
      hlPos = HL[i].id;
      cards.forEach(function (c, k) {
        var d = (k - i + n) % n;
        c.setAttribute('data-pos', String(Math.min(d, 3)));
        c.tabIndex = d ? -1 : 0; c.setAttribute('aria-hidden', String(d > 0));
      });
      fills.forEach(function (f, k) { f.classList.remove('run'); f.classList.toggle('full', k < i); });
      void fills[i].offsetWidth; fills[i].classList.add('run');
    }
    function throwOut(sign) { return 'translateX(' + (sign * 118) + '%) rotate(' + (sign * 9) + 'deg)'; }
    // Weiter: vordere Karte fliegt hinaus. Zurueck: vorige Karte kommt von dort wieder herein.
    function move(step) {
      if (busy || n < 2) return;
      busy = true;
      var side = rtl ? 1 : -1, c;
      if (step > 0) {
        c = cards[i]; i = (i + 1) % n; place();
        c.classList.add('fly'); c.style.transform = throwOut(side);
        setTimeout(function () { c.classList.add('still'); c.classList.remove('fly'); c.style.transform = ''; void c.offsetWidth; c.classList.remove('still'); busy = false; }, 430);
      } else {
        i = (i - 1 + n) % n; c = cards[i];
        c.classList.add('still', 'fly'); c.style.transform = throwOut(side); void c.offsetWidth;
        c.classList.remove('still'); place(); c.style.transform = '';
        setTimeout(function () { c.classList.remove('fly'); busy = false; }, 430);
      }
    }
    fills.forEach(function (f) { f.addEventListener('animationend', function () { move(1); }); });
    deck.addEventListener('pointerdown', function (e) {
      if (!e.isPrimary || e.button || busy) return;
      var x0 = e.clientX, id = e.pointerId, c = cards[i], dx = 0; dragged = false;
      track.classList.add('drag');
      function onMove(ev) {
        if (ev.pointerId !== id) return;
        dx = ev.clientX - x0;
        if (Math.abs(dx) > 6) { dragged = true; c.classList.add('still'); c.style.transform = 'translateX(' + dx + 'px) rotate(' + (dx / 45) + 'deg)'; }
      }
      function end(ev) {
        if (ev.pointerId !== id) return;
        window.removeEventListener('pointermove', onMove);
        ['pointerup', 'pointercancel'].forEach(function (t) { window.removeEventListener(t, end); });
        track.classList.remove('drag'); void c.offsetWidth; c.classList.remove('still');
        setTimeout(function () { dragged = false; }, 60);
        if (ev.type === 'pointerup' && Math.abs(dx) > 55) {
          if ((dx < 0) !== rtl) { move(1); return; }
          c.style.transform = ''; move(-1); return;
        }
        c.style.transform = '';
      }
      window.addEventListener('pointermove', onMove);
      ['pointerup', 'pointercancel'].forEach(function (t) { window.addEventListener(t, end); });
    });
    function arrow(side, step) {
      return el('button', { class: 'hl-arrow', type: 'button', 'aria-label': hx(step > 0 ? 'next' : 'prev'), onclick: function () { move(step); },
        html: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (side === 'left' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7') + '"/></svg>' });
    }
    host.appendChild(el('section', { class: 'hl', 'aria-label': hx('h') }, [
      el('div', { class: 'hl-head' }, [el('h2', { class: 'hl-title', text: hx('h') }), el('p', { class: 'hl-sub', text: hx('sub') })]),
      deck,
      n > 1 ? el('div', { class: 'hl-nav' }, [arrow('left', rtl ? 1 : -1), track, arrow('right', rtl ? -1 : 1)]) : null
    ]));
    place();
    // Die Zeit laeuft nur, wenn der Stapel zu sehen ist
    if ('IntersectionObserver' in window) {
      track.classList.add('away');
      hlWatch = new IntersectionObserver(function (es) { track.classList.toggle('away', !es[es.length - 1].isIntersecting); }, { threshold: 0.35 });
      hlWatch.observe(deck);
    }
  }
  // Der Beitrag waechst aus der Karte auf den ganzen Bildschirm und schrumpft beim Schliessen zurueck
  function openHighlight(p, card, track) {
    track.classList.add('open');
    var xBtn = el('button', { class: 'hl-x', type: 'button', 'aria-label': t('closeBtn'), onclick: close,
      html: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>' });
    var view = el('div', { class: 'overlay hl-view', role: 'dialog', 'aria-modal': 'true', 'aria-label': L(p.title), style: hlColor(p) }, [
      xBtn,
      el('div', { class: 'hl-scroll', tabindex: '0' }, [el('article', { class: 'hl-post' }, [
        el('img', { class: 'hl-photo', src: p.img, alt: '', width: '1000', height: '500' }),
        el('p', { class: 'hl-by' }, [hx('img'), el('bdi', { text: p.credit })]),
        el('h2', { class: 'hl-h', text: L(p.title) }),
        el('p', { class: 'hl-text', text: L(p.text) }),
        p.note ? el('section', { class: 'hl-check' }, [el('h3', { text: hx('check') }), el('p', { text: L(p.note) })]) : null,
        p.alert ? el('section', { class: 'hl-check hl-alert' }, [el('h3', { text: hx('warn') }), el('p', { text: L(p.alert) })]) : null,
        (p.sources || []).length ? el('section', { class: 'hl-src' }, [el('h3', { text: hx('src') })].concat(p.sources.map(function (s) {
          return el('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer' }, [el('bdi', { text: s.label })]);
        }))) : null,
        el('p', { class: 'hl-disc', text: t('miniDisclaimer') })
      ])])
    ]);
    function fromCard() {
      var r = card.getBoundingClientRect(), w = window.innerWidth, h = window.innerHeight;
      return 'inset(' + [r.top, w - r.right, h - r.bottom, r.left].map(function (v) { return Math.max(0, v) + 'px'; }).join(' ') + ' round 24px)';
    }
    function grow(back) {
      if (!view.animate || !card.isConnected || (window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches)) return null;
      var k = [{ clipPath: fromCard() }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }];
      return view.animate(back ? k.reverse() : k, { duration: back ? 300 : 420, easing: 'cubic-bezier(.22,.8,.3,1)', fill: 'both' });
    }
    var closing = false;
    function close() {
      if (closing) return;
      closing = true; view.classList.add('closing');
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      function done() { view.remove(); track.classList.remove('open'); if (card.isConnected) card.focus({ preventScroll: true }); }
      var a = grow(true); if (a) a.onfinish = done; else done();
    }
    function onKey(e) {
      if (e.key === 'Escape') { close(); return; }
      if (e.key !== 'Tab') return;
      var f = view.querySelectorAll('button,a[href],.hl-scroll'), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
    document.body.appendChild(view);
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    grow(false); xBtn.focus({ preventScroll: true });
  }

  /* ---------- Footer ---------- */
  function Footer() {
    var wa = el('a', { class: 'foot-btn wa', href: 'https://wa.me/' + CONTACT.whatsapp, target: '_blank', rel: 'noopener noreferrer' }, [
      el('span', { class: 'fb-ico', html: '<svg viewBox="0 0 24 24" width="20" height="20" fill="#25D366"><path d="M12 2a10 10 0 0 0-8.5 15.2L2 22l4.9-1.4A10 10 0 1 0 12 2Zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-1.7-.1-.4-.1-.9-.3-1.6-.6-2.8-1.2-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8s.7-2 .9-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 1.9c.1.2.1.4 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.4 1.5.3.1.5.1.6-.1l.7-.9c.2-.2.4-.2.6-.1l1.8.9c.2.1.4.2.4.3.1.2.1.7-.1 1.2Z"/></svg>' }),
      el('span', { text: t('whatsapp') })
    ]);
    var tg = el('a', { class: 'foot-btn tg', href: 'https://t.me/' + CONTACT.telegram, target: '_blank', rel: 'noopener noreferrer' }, [
      el('span', { class: 'fb-ico', html: '<svg viewBox="0 0 24 24" width="20" height="20" fill="#229ED9"><path d="M21.9 4.3 18.7 19.4c-.2 1.1-.9 1.3-1.8.8l-4.9-3.6-2.4 2.3c-.3.3-.5.5-1 .5l.3-5 9.1-8.2c.4-.4-.1-.6-.6-.2L6.200 13.100 1.400 11.600c-1-.3-1-1 .2-1.500L20.500 2.900c.9-.3 1.700.2 1.400 1.400Z"/></svg>' }),
      el('span', { text: 'Telegram' })
    ]);
    var mail = el('a', { class: 'foot-btn', href: 'mailto:' + CONTACT.email }, [
      el('span', { class: 'fb-ico', html: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#2a7d8c" stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>' }),
      el('span', { text: t('email') })
    ]);
    var share = el('button', { class: 'foot-btn', onclick: doShare }, [
      el('span', { class: 'fb-ico', html: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#3aa03a" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg>' }),
      el('span', { text: t('share') })
    ]);
    return el('footer', { class: 'foot' }, [
      el('div', { class: 'foot-btns' }, [wa, tg, mail, share]),
      el('div', { class: 'foot-mini', text: t('miniDisclaimer') }),
      el('nav', { class: 'foot-legal', 'aria-label': lg('imprint') + ', ' + lg('privacy') }, ['imprint', 'privacy'].map(function (k) {
        return el('button', { type: 'button', text: lg(k), onclick: function () { go(k); } });
      })),
      el('div', { class: 'foot-copy', text: '© 2026 Mansour Health Clinic. ' + t('rights') })
    ]);
  }
  function doShare() {
    var data = { title: 'Mansour Health Clinic', text: t('shareText'), url: location.href };
    if (navigator.share) navigator.share(data).catch(function () { });
    else { try { navigator.clipboard.writeText(location.href); toast(state.lang === 'de' ? 'Link kopiert' : state.lang === 'fa' ? 'لینک کپی شد' : 'Link copied'); } catch (e) { } }
  }

  /* ---------- Modals ---------- */
  function modalShell(title, contentNode, opts) {
    opts = opts || {};
    var overlay = el('div', { class: 'overlay', onclick: function (e) { if (e.target === overlay) close(); } });
    var head = el('div', { class: 'modal-head' }, [
      el('h2', { class: 'modal-title', text: title }),
      el('button', { class: 'modal-x', 'aria-label': t('closeBtn'), onclick: close },
        [el('span', { html: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>' })])
    ]);
    var body = el('div', { class: 'modal-body' }, [contentNode]);
    var modal = el('div', { class: 'modal' + (opts.wide ? ' wide' : '') + (opts.drawer ? ' drawer' : '') }, [head, body]);
    if (opts.drawer) overlay.classList.add('overlay-drawer');
    overlay.appendChild(modal);
    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(function () { overlay.classList.add('show'); });
    function close() {
      overlay.classList.remove('show');
      document.body.style.overflow = '';
      setTimeout(function () { if (overlay.parentNode) overlay.parentNode.removeChild(overlay); }, 220);
      window.removeEventListener('keydown', onKey);
    }
    function onKey(e) { if (e.key === 'Escape') close(); }
    window.addEventListener('keydown', onKey);
    overlay._close = close;
    return overlay;
  }

  function ContactBlock() {
    return el('div', { class: 'contact-block' }, [
      el('p', { class: 'contact-sub', text: t('contactSub') }),
      el('div', { class: 'contact-rows' }, [
        contactRow('💬', t('whatsapp'), whatsappDisplayFor(state.lang), 'https://wa.me/' + CONTACT.whatsapp),
        contactRow('✈️', 'Telegram', '@' + CONTACT.telegram + ' · ' + whatsappDisplayFor(state.lang), 'https://t.me/' + CONTACT.telegram),
        contactRow('✉️', t('email'), CONTACT.email, 'mailto:' + CONTACT.email)
      ]),
      el('div', { class: 'contact-disc' }, [el('span', { text: t('miniDisclaimer') })])
    ]);
  }
  function contactRow(icon, label, value, href) {
    return el('a', { class: 'contact-row', href: href, target: href.slice(0, 4) === 'http' ? '_blank' : null, rel: 'noopener noreferrer' }, [
      el('span', { class: 'cr-ico', text: icon }),
      el('span', { class: 'cr-text' }, [el('span', { class: 'cr-label', text: label }), el('span', { class: 'cr-value', text: value })]),
      el('span', { class: 'cr-go', html: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>' })
    ]);
  }

  function openAdmin() {
    var content = el('div', { class: 'admin' }, [
      el('div', { class: 'admin-top' }, [
        el('img', { class: 'admin-photo', src: 'assets/logo-symbol.png', alt: CEO, width: '96', height: '96' }),
        el('div', { class: 'admin-id' }, [
          el('div', { class: 'admin-ceo-label', text: t('ceoLabel') }),
          el('div', { class: 'admin-ceo-name', text: CEO }),
          el('div', { class: 'admin-clinic', text: 'Mansour Health Clinic' })
        ])
      ]),
      el('img', { class: 'admin-logo', src: 'assets/logo-full.png', alt: 'Mansour Health Clinic', width: '220', height: '64' }),
      el('div', { class: 'admin-qr-card' }, [
        el('img', { class: 'admin-qr-img', src: 'assets/visitenkarte-mansour.jpg', alt: t('adminCardAlt'), width: '100%' })
      ]),
      ContactBlock()
    ]);
    modalShell(t('adminTitle'), content);
  }

  function openMenu() {
    var pages = [
      { ico: '🏠', label: t('home'), fn: function () { go('home'); } },
      { ico: '🔔', label: x('news'), fn: function () { go('news'); } },
      { ico: 'ℹ️', label: t('about'), fn: function () { go('about'); } },
      { ico: '⚖️', label: t('importantNote'), fn: function () { go('info'); } },
      { ico: '📞', label: t('contact'), fn: function () { openAdmin(); } },
      { ico: '📚', label: t('trustedSources'), fn: function () { go('sources'); } },
      { ico: '🏛️', label: lg('imprint'), fn: function () { go('imprint'); } },
      { ico: '🔒', label: lg('privacy'), fn: function () { go('privacy'); } }
    ];
    function menuBtn(it, active) {
      return el('button', { class: 'menu-item' + (active ? ' on' : ''), onclick: function () { overlay._close(); it.fn(); } }, [
        el('span', { class: 'menu-ico', text: it.ico }), el('span', { text: it.label })
      ]);
    }
    var pageList = el('div', { class: 'menu-list' }, pages.map(function (it) { return menuBtn(it); }));

    // All 12 categories, each with its own icon + localized title
    var catList = el('div', { class: 'menu-list' }, CATS.map(function (c) {
      return menuBtn({
        ico: c.icon,
        label: L(c),
        fn: function () {
          go('home'); state.cat = c.id; render();
          setTimeout(function () {
            var sl = document.querySelector('.cat-slider');
            if (sl) sl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }, 60);
        }
      }, state.view === 'home' && state.cat === c.id);
    }));

    var langs = el('div', { class: 'menu-langs' }, LANGS.map(function (l) {
      return el('button', { class: 'menu-lang' + (state.lang === l.code ? ' on' : ''), onclick: function () { overlay._close(); setLang(l.code); } },
        [el('span', { text: l.flag + ' ' + l.label })]);
    }));

    var content = el('div', {}, [
      pageList,
      el('div', { class: 'menu-div' }),
      el('div', { class: 'menu-section-label', text: t('categories') }),
      catList,
      el('div', { class: 'menu-div' }),
      langs
    ]);
    var overlay = modalShell(t('categories'), content, { drawer: true });
  }

  function openLangMenu() {
    var list = el('div', { class: 'menu-list' }, LANGS.map(function (l) {
      return el('button', { class: 'menu-item' + (state.lang === l.code ? ' on' : ''), onclick: function () { overlay._close(); setLang(l.code); } },
        [el('span', { class: 'menu-ico', text: l.flag }), el('span', { text: l.label })]);
    }));
    var overlay = modalShell('Language', list);
  }

  function openSearch() {
    go('home');
    setTimeout(function () {
      var sb = document.getElementById('searchbar');
      var inp = document.getElementById('searchInput');
      if (sb) sb.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (inp) setTimeout(function () { inp.focus(); }, 350);
    }, 60);
  }

  /* ---------- Info / About / Sources pages ---------- */
  function InfoView() {
    var items = [t('discL1'), t('discL2'), t('discL3')]; // discL4 (Notruf) removed
    return el('div', { class: 'page' }, [
      BackBar(t('importantNote')),
      el('div', { class: 'notice' }, [
        el('h2', { class: 'notice-h', text: t('disclaimerH') }),
        para(t('disc1')),
        ul(items)
      ]),
      Footer()
    ]);
  }
  function AboutView() {
    return el('div', { class: 'page' }, [
      BackBar(t('about')),
      el('div', { class: 'd-card' }, [
        el('h2', { class: 'd-title', text: t('aboutTitle') }),
        para(t('aboutP1')), para(t('aboutP2')), para(t('aboutP3')), para(lg('i')[0][1])
      ]),
      Footer()
    ]);
  }
  function SourcesView() {
    var groups = (D.sources[state.lang] || D.sources.de).map(function (g) {
      return el('div', { class: 'src-group' }, [
        el('h3', { class: 'src-c', text: g.c }),
        ul(g.items)
      ]);
    });
    return el('div', { class: 'page' }, [
      BackBar(t('trustedSources')),
      el('div', { class: 'd-card' }, [
        el('h2', { class: 'd-title', text: t('trustedSources') }),
        para(t('sourcesIntro'))
      ].concat(groups)),
      Footer()
    ]);
  }

  /* ---------- Impressum und Datenschutz ----------
     Anschrift, Rechtsform und Register hier eintragen: Leere Felder werden nicht angezeigt. */
  var OPERATOR = { legalForm: '', address: '', register: '', authority: '' };
  var LG = {
    de: {
      imprint: 'Impressum', privacy: 'Datenschutz', stand: 'Stand: 27. Dezember 2026',
      rows: { op: 'Betreiber', legalForm: 'Rechtsform', resp: 'Verantwortlich für den Inhalt', address: 'Anschrift', register: 'Register', authority: 'Aufsichtsbehörde' },
      i: [
        ['Nicht kommerziell', 'Diese App ist ein nicht kommerzielles Informationsangebot. Sie ist kostenlos, enthält keine Werbung und erzielt keine Einnahmen. Auch die Beratung über WhatsApp und Telegram ist kostenlos.'],
        ['Zweck der App', 'Die App hilft, mehr über Medikamente zu erfahren: allgemeine, verständliche Informationen über Medikamente, Vitamine und pflanzliche Mittel, mit Angabe der Quellen. Die App verkauft und vermittelt keine Arzneimittel und ersetzt keine ärztliche oder apothekerliche Beratung.'],
        ['Haftung', 'Die Inhalte werden sorgfältig zusammengestellt, können aber Fehler enthalten oder veraltet sein. Maßgeblich sind immer Arzt, Apotheke und Packungsbeilage. Für Inhalte verlinkter Seiten sind deren Betreiber verantwortlich. Gesetzliche Haftung bleibt unberührt.'],
        ['Urheberrecht', '© 2026 Mansour Health Clinic. Code, Gestaltung, Logo und eigene Texte sind geschützt. Texte der Europäischen Arzneimittel-Agentur (EMA) werden mit Quellenangabe wiedergegeben, © EMA. Strukturformeln stammen von Wikimedia Commons, Urheber und Lizenz stehen direkt beim Bild.'],
        ['Bilder', 'Die Bilder der Highlights sind mit künstlicher Intelligenz erstellt, die Bilder der Kategorien zum Teil. Es sind Symbolbilder, sie zeigen keine echten Patienten.'],
        ['Marken', 'Genannte Arzneimittelnamen und Marken gehören ihren Inhabern und dienen nur der Information. Es besteht keine geschäftliche Verbindung zu den Herstellern oder Behörden.'],
        ['Rechte verletzt?', 'Falls ein Inhalt Rechte verletzt, genügt eine kurze Nachricht. Wir prüfen den Hinweis und entfernen den Inhalt, wenn er berechtigt ist.']
      ],
      p: [
        ['Kurz gesagt', 'Kein Konto, keine Werbung, keine Analyse, keine Cookies. Suchbegriffe und angesehene Medikamente bleiben auf deinem Gerät.'],
        ['Hosting bei GitHub', 'Die App liegt auf GitHub Pages (GitHub, Inc., USA). Beim Aufruf speichert GitHub die IP-Adresse aus Sicherheitsgründen. Wir haben keinen Zugriff auf diese Protokolle. Daten können dabei in die USA gelangen. Rechtsgrundlage ist unser berechtigtes Interesse an einem sicheren Betrieb (Art. 6 Abs. 1 lit. f DSGVO).', ['Datenschutz bei GitHub', 'https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement']],
        ['Speicher auf deinem Gerät', 'Gespeichert werden nur die gewählte Sprache (mhc_lang), die zuletzt gelesene Neuigkeit (mhc_news_seen) und die App-Dateien für die Offline-Nutzung. Das ist für die Funktion nötig und wird nicht an uns gesendet. Du kannst es jederzeit in den Browser-Einstellungen löschen.'],
        ['WhatsApp, Telegram und E-Mail', 'Erst wenn du einen Kontakt-Knopf antippst, verlässt du die App. Dann verarbeiten WhatsApp (Meta), Telegram oder die E-Mail-Anbieter (bei uns Gmail von Google) deine Daten nach eigenen Regeln, auch außerhalb der EU. Wir nutzen deine Nachricht und Kontaktdaten nur für die Antwort (Art. 6 Abs. 1 lit. b oder f DSGVO) und löschen sie, wenn sie nicht mehr nötig sind und keine gesetzliche Pflicht entgegensteht.'],
        ['Gesundheitsdaten', 'Bitte sende keine Befunde, Diagnosen oder Ausweise über Messenger oder E-Mail. Schickst du uns trotzdem Angaben zu deiner Gesundheit, nutzen wir sie nur mit deiner ausdrücklichen Einwilligung (Art. 9 Abs. 2 lit. a DSGVO). Du kannst sie jederzeit widerrufen.'],
        ['Empfänger außerhalb der EU', 'Unsere Telefonnummer ist eine iranische Nummer. Nachrichten können deshalb außerhalb der EU gelesen werden, auch in Ländern ohne gleichwertiges Datenschutzniveau.'],
        ['Links zu anderen Seiten', 'Quellen wie EMA, FDA oder Gelbe Liste öffnen sich erst nach dem Antippen. Dort gelten die Datenschutzregeln der jeweiligen Seite.'],
        ['Deine Rechte', 'Du hast nach der DSGVO das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung, Datenübertragbarkeit und Widerspruch. Schreib uns dafür eine E-Mail. Du kannst dich auch bei einer Datenschutzbehörde beschweren, in Österreich unter dsb.gv.at. Es gibt keine automatisierten Entscheidungen und kein Profiling.']
      ]
    },
    en: {
      imprint: 'Legal notice', privacy: 'Privacy', stand: 'Last updated: 27 December 2026',
      rows: { op: 'Operator', legalForm: 'Legal form', resp: 'Responsible for content', address: 'Address', register: 'Register', authority: 'Supervisory authority' },
      i: [
        ['Non-commercial', 'This app is a non-commercial information service. It is free of charge, contains no advertising and generates no income. Advice via WhatsApp and Telegram is also free of charge.'],
        ['Purpose of the app', 'The app helps you learn more about medicines: general, easy-to-read information about medicines, vitamins and herbal products, with sources stated. The app does not sell or broker medicines and does not replace advice from a doctor or pharmacist.'],
        ['Liability', 'The contents are compiled with care but may contain errors or be out of date. Always follow your doctor, pharmacist and the package leaflet. Operators of linked sites are responsible for their own content. Statutory liability remains unaffected.'],
        ['Copyright', '© 2026 Mansour Health Clinic. Code, design, logo and original texts are protected. Texts of the European Medicines Agency (EMA) are reproduced with acknowledgement, © EMA. Structural formulas come from Wikimedia Commons, with author and licence shown next to each image.'],
        ['Images', 'The highlight images are created with artificial intelligence, and so are some of the category images. They are illustrative and do not show real patients.'],
        ['Trademarks', 'Names of medicines and trademarks belong to their owners and are used for information only. There is no business relationship with the manufacturers or authorities.'],
        ['Rights infringed?', 'If any content infringes your rights, a short message is enough. We will check it and remove the content if the claim is justified.']
      ],
      p: [
        ['In short', 'No account, no advertising, no analytics, no cookies. Search terms and the medicines you view stay on your device.'],
        ['Hosting by GitHub', 'The app is hosted on GitHub Pages (GitHub, Inc., USA). When you open it, GitHub stores your IP address for security purposes. We have no access to these logs. Data may be transferred to the USA. The legal basis is our legitimate interest in secure operation (Art. 6(1)(f) GDPR).', ['Privacy at GitHub', 'https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement']],
        ['Storage on your device', 'Only the chosen language (mhc_lang), the last news item read (mhc_news_seen) and the app files for offline use are stored. This is needed for the app to work and is not sent to us. You can delete it at any time in your browser settings.'],
        ['WhatsApp, Telegram and email', 'You leave the app only when you tap a contact button. WhatsApp (Meta), Telegram or the email providers (Google Gmail on our side) then process your data under their own rules, also outside the EU. We use your message and contact details only to reply (Art. 6(1)(b) or (f) GDPR) and delete them once they are no longer needed and no legal duty prevents it.'],
        ['Health data', 'Please do not send test results, diagnoses or identity documents by messenger or email. If you still send us details about your health, we use them only with your explicit consent (Art. 9(2)(a) GDPR). You can withdraw it at any time.'],
        ['Recipients outside the EU', 'Our phone number is an Iranian number. Messages may therefore be read outside the EU, including in countries without an equivalent level of data protection.'],
        ['Links to other sites', 'Sources such as EMA, FDA or Gelbe Liste open only when you tap them. The privacy rules of the respective site apply there.'],
        ['Your rights', 'Under the GDPR you have the right to access, rectification, erasure, restriction, data portability and objection. Send us an email to use them. You can also complain to a data protection authority, in Austria at dsb.gv.at. There is no automated decision-making and no profiling.']
      ]
    },
    fa: {
      imprint: 'مشخصات حقوقی', privacy: 'حریم خصوصی', stand: 'آخرین به‌روزرسانی: ۲۷ دسامبر ۲۰۲۶',
      rows: { op: 'ارائه‌دهنده', legalForm: 'نوع حقوقی', resp: 'مسئول محتوا', address: 'نشانی', register: 'شماره ثبت', authority: 'نهاد ناظر' },
      i: [
        ['غیرتجاری', 'این برنامه یک خدمت اطلاع‌رسانی غیرتجاری است. رایگان است، تبلیغات ندارد و درآمدی ایجاد نمی‌کند. مشاوره از طریق واتساپ و تلگرام نیز رایگان است.'],
        ['هدف برنامه', 'این برنامه کمک می‌کند درباره داروها بیشتر بدانید: اطلاعات عمومی و قابل‌فهم درباره داروها، ویتامین‌ها و فرآورده‌های گیاهی با ذکر منبع. این برنامه دارو نمی‌فروشد و واسطه فروش نیست و جای مشاوره پزشک یا داروساز را نمی‌گیرد.'],
        ['مسئولیت', 'محتوا با دقت تهیه می‌شود، اما ممکن است خطا داشته باشد یا قدیمی شده باشد. نظر پزشک، داروساز و بروشور دارو همیشه معتبر است. مسئولیت محتوای سایت‌های پیوندشده با گردانندگان آن‌هاست. مسئولیت‌های قانونی به قوت خود باقی است.'],
        ['حق نشر', '© ۲۰۲۶ Mansour Health Clinic. کد، طراحی، لوگو و متن‌های اختصاصی محفوظ است. متن‌های آژانس دارویی اروپا (EMA) با ذکر منبع نقل می‌شود، © EMA. ساختارهای شیمیایی از Wikimedia Commons است و نام پدیدآورنده و مجوز کنار هر تصویر آمده است.'],
        ['تصاویر', 'تصاویر هایلایت‌ها و بخشی از تصاویر دسته‌ها با هوش مصنوعی ساخته شده است. این تصاویر نمادین هستند و بیماران واقعی را نشان نمی‌دهند.'],
        ['نشان‌های تجاری', 'نام داروها و نشان‌های تجاری متعلق به صاحبان آن‌هاست و فقط برای اطلاع‌رسانی آمده است. هیچ رابطه تجاری با شرکت‌های سازنده یا نهادهای رسمی وجود ندارد.'],
        ['نقض حقوق؟', 'اگر محتوایی حقوق شما را نقض می‌کند، یک پیام کوتاه کافی است. موضوع را بررسی می‌کنیم و در صورت درستی، محتوا را حذف می‌کنیم.']
      ],
      p: [
        ['به‌طور خلاصه', 'بدون حساب کاربری، بدون تبلیغات، بدون آمارگیری و بدون کوکی. عبارت‌های جستجو و داروهایی که می‌بینید در دستگاه شما می‌ماند.'],
        ['میزبانی در GitHub', 'این برنامه روی GitHub Pages (شرکت GitHub در آمریکا) قرار دارد. هنگام باز کردن برنامه، GitHub نشانی IP را به دلایل امنیتی ذخیره می‌کند. ما به این اطلاعات دسترسی نداریم. ممکن است داده‌ها به آمریکا منتقل شود. مبنای قانونی، منفعت مشروع ما در ارائه امن برنامه است (ماده ۶ بند ۱ حرف f مقررات GDPR).', ['حریم خصوصی در GitHub', 'https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement']],
        ['ذخیره‌سازی در دستگاه شما', 'فقط زبان انتخابی (mhc_lang)، آخرین خبر خوانده‌شده (mhc_news_seen) و فایل‌های برنامه برای استفاده آفلاین ذخیره می‌شود. این موارد برای کارکرد برنامه لازم است و برای ما فرستاده نمی‌شود. هر زمان می‌توانید آن‌ها را در تنظیمات مرورگر پاک کنید.'],
        ['واتساپ، تلگرام و ایمیل', 'فقط وقتی دکمه تماس را لمس کنید از برنامه خارج می‌شوید. سپس واتساپ (Meta)، تلگرام یا سرویس‌های ایمیل (در سمت ما Gmail گوگل) داده‌های شما را طبق قوانین خود، حتی خارج از اتحادیه اروپا، پردازش می‌کنند. ما پیام و اطلاعات تماس شما را فقط برای پاسخ استفاده می‌کنیم (ماده ۶ بند ۱ حرف b یا f مقررات GDPR) و وقتی دیگر لازم نباشد و الزام قانونی وجود نداشته باشد، پاک می‌کنیم.'],
        ['اطلاعات سلامت', 'لطفاً نتیجه آزمایش، تشخیص پزشکی یا مدارک هویتی را با پیام‌رسان یا ایمیل نفرستید. اگر با این حال اطلاعاتی درباره سلامت خود بفرستید، فقط با رضایت صریح شما از آن استفاده می‌کنیم (ماده ۹ بند ۲ حرف a مقررات GDPR). هر زمان می‌توانید رضایت خود را پس بگیرید.'],
        ['گیرندگان خارج از اتحادیه اروپا', 'شماره تلفن ما شماره ایران است. بنابراین ممکن است پیام‌ها خارج از اتحادیه اروپا خوانده شود، از جمله در کشورهایی که سطح حفاظت داده مشابهی ندارند.'],
        ['پیوند به سایت‌های دیگر', 'منابعی مانند EMA، FDA یا Gelbe Liste فقط پس از لمس کردن باز می‌شوند. در آنجا قوانین حریم خصوصی همان سایت اعمال می‌شود.'],
        ['حقوق شما', 'طبق GDPR حق دسترسی، اصلاح، حذف، محدودسازی، انتقال داده و اعتراض دارید. برای این کار به ما ایمیل بزنید. همچنین می‌توانید به نهاد حفاظت از داده شکایت کنید، در اتریش از طریق dsb.gv.at. هیچ تصمیم‌گیری خودکار یا پروفایل‌سازی انجام نمی‌شود.']
      ]
    }
  };
  function lg(k) { return LG[state.lang][k]; }
  function LegalView(kind) {
    var r = lg('rows'), rows = [[r.op, 'Mansour Health Clinic'], [r.legalForm, OPERATOR.legalForm], [r.resp, CEO + ' (CEO)'], [r.address, OPERATOR.address],
      [r.register, OPERATOR.register], [r.authority, OPERATOR.authority], [t('whatsapp'), whatsappDisplayFor(state.lang), 'https://wa.me/' + CONTACT.whatsapp],
      ['Telegram', '@' + CONTACT.telegram, 'https://t.me/' + CONTACT.telegram], ['E-Mail', CONTACT.email, 'mailto:' + CONTACT.email]];
    return el('div', { class: 'page legal' }, [
      BackBar(lg(kind)),
      el('div', { class: 'd-card' }, [
        el('h2', { class: 'd-title', text: lg(kind) }),
        el('dl', { class: 'lg-rows' }, rows.filter(function (a) { return a[1]; }).map(function (a) {
          return el('div', {}, [el('dt', { text: a[0] }), el('dd', {}, [a[2] ? el('a', { href: a[2], target: a[2].slice(0, 4) === 'http' ? '_blank' : null, rel: 'noopener noreferrer' }, [el('bdi', { dir: 'ltr', text: a[1] })]) : el('bdi', { text: a[1] })])]);
        }))
      ].concat(lg(kind === 'privacy' ? 'p' : 'i').map(function (s) {
        return el('section', { class: 'lg-sec' }, [el('h3', { class: 'src-c', text: s[0] }), para(s[1]),
          s[2] ? el('a', { class: 'lg-link', href: s[2][1], target: '_blank', rel: 'noopener noreferrer', text: s[2][0] + ' ↗' }) : null]);
      }), [el('p', { class: 'lg-stand', text: lg('stand') })])),
      Footer()
    ]);
  }

  /* ---------- Navigation ---------- */
  function go(view) { if (view === 'home' && window.__MHC_RELOAD__) { window.location.reload(); return; } state.view = view; state.medId = null; render(); scrollTop(); }
  function openMed(id) { state.view = 'detail'; state.medId = id; render(); scrollTop(); }
  function scrollTop() { window.scrollTo({ top: 0, behavior: 'auto' }); }

  /* ---------- Toast ---------- */
  function toast(msg) {
    var tEl = el('div', { class: 'toast', text: msg });
    document.body.appendChild(tEl);
    requestAnimationFrame(function () { tEl.classList.add('show'); });
    setTimeout(function () { tEl.classList.remove('show'); setTimeout(function () { tEl.remove(); }, 300); }, 1800);
  }

  /* ---------- Render ---------- */
  function HomeView() {
    var listHost = el('div', { id: 'listHost' });
    var wrap = el('div', { class: 'home' }, [
      el('div', { id: 'newsHost' }),
      Hero(),
      SearchBar(),
      CategoryGallery(),
      el('div', { id: 'hlHost' }),
      listHost,
      Footer()
    ]);
    setTimeout(function () { renderNewsBar(); renderHighlights(); renderList(); }, 0);
    return wrap;
  }

  function render() {
    var dir = (LANGS.filter(function (l) { return l.code === state.lang; })[0] || {}).dir || 'ltr';
    document.documentElement.lang = state.lang;
    document.documentElement.dir = dir;
    root.innerHTML = '';
    root.appendChild(Header());
    var main = el('main', { class: 'main' });
    if (state.view === 'detail' && state.medId) {
      var m = medById(state.medId);
      main.appendChild(m ? MedDetail(m) : HomeView());
    } else if (state.view === 'info') main.appendChild(InfoView());
    else if (state.view === 'about') main.appendChild(AboutView());
    else if (state.view === 'news') main.appendChild(NewsView());
    else if (state.view === 'imprint' || state.view === 'privacy') main.appendChild(LegalView(state.view));
    else if (state.view === 'sources') main.appendChild(SourcesView());
    else main.appendChild(HomeView());
    root.appendChild(main);
  }

  /* ---------- Boot ---------- */
  window.__MHC_IDLE__ = function () { return document.hidden || (state.view === 'home' && !state.q && !document.querySelector('.overlay')); };
  function boot() {
    render();
    watchLive();
    // hide splash
    var sp = document.getElementById('splash');
    if (sp) { sp.classList.add('done'); setTimeout(function () { if (sp.parentNode) sp.parentNode.removeChild(sp); }, 480); }
  }

  // expose for splash to call when progress completes
  window.__BOOT_APP__ = boot;
})();

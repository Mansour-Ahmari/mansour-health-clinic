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
  var CONTACT = { whatsapp: '989189555398', whatsappDisplay: '+98 918 955 5398', email: 'dopdarman@gmail.com' };
  var CEO = 'Mansour Ahmari';
  var FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  function toFaDigits(s) { return String(s).replace(/[0-9]/g, function (d) { return FA_DIGITS[+d]; }); }
  var WHATSAPP_DISPLAY_FA = '\u06F0\u06F9\u06F1\u06F8\u06F9\u06F5\u06F5\u06F5\u06F3\u06F9\u06F8'; // ۰۹۱۸۹۵۵۵۳۹۸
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
    view: 'home',      // home | detail | info | about | contact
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
    var n = norm(q);
    var hay = [L(m.name), L(m.cls), L(m.short), m.wirkstoff, L(m.form)].map(norm).join(' ');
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
          el('img', { class: 'category-photo', src: 'assets/categories/' + c.id + '.png', alt: L(c), loading: 'lazy', decoding: 'async', width: '640', height: '640' }),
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
      section(t('activeIngredient'), para(m.wirkstoff)),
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
    return el('div', { class: 'detail' }, [BackBar(L(m.name)), head, body, disc]);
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

  /* ---------- Footer ---------- */
  function Footer() {
    var wa = el('a', { class: 'foot-btn wa', href: 'https://wa.me/' + CONTACT.whatsapp, target: '_blank', rel: 'noopener noreferrer' }, [
      el('span', { class: 'fb-ico', html: '<svg viewBox="0 0 24 24" width="20" height="20" fill="#25D366"><path d="M12 2a10 10 0 0 0-8.5 15.2L2 22l4.9-1.4A10 10 0 1 0 12 2Zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-1.7-.1-.4-.1-.9-.3-1.6-.6-2.8-1.2-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8s.7-2 .9-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 1.9c.1.2.1.4 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.4 1.5.3.1.5.1.6-.1l.7-.9c.2-.2.4-.2.6-.1l1.8.9c.2.1.4.2.4.3.1.2.1.7-.1 1.2Z"/></svg>' }),
      el('span', { text: t('whatsapp') })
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
      el('div', { class: 'foot-btns' }, [wa, mail, share]),
      el('div', { class: 'foot-mini', text: t('miniDisclaimer') }),
      el('div', { class: 'foot-copy', text: '© 2026 Mansour Health Clinic' })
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
      { ico: 'ℹ️', label: t('about'), fn: function () { go('about'); } },
      { ico: '⚖️', label: t('importantNote'), fn: function () { go('info'); } },
      { ico: '📞', label: t('contact'), fn: function () { openAdmin(); } },
      { ico: '📚', label: t('trustedSources'), fn: function () { go('sources'); } }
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
        para(t('aboutP1')), para(t('aboutP2')), para(t('aboutP3'))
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

  /* ---------- Navigation ---------- */
  function go(view) { state.view = view; state.medId = null; render(); scrollTop(); }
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
      Hero(),
      SearchBar(),
      CategoryGallery(),
      listHost,
      Footer()
    ]);
    setTimeout(renderList, 0);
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
    else if (state.view === 'sources') main.appendChild(SourcesView());
    else main.appendChild(HomeView());
    root.appendChild(main);
  }

  /* ---------- Boot ---------- */
  function boot() {
    render();
    // hide splash
    var sp = document.getElementById('splash');
    if (sp) { sp.classList.add('done'); setTimeout(function () { if (sp.parentNode) sp.parentNode.removeChild(sp); }, 480); }
  }

  // expose for splash to call when progress completes
  window.__BOOT_APP__ = boot;
})();

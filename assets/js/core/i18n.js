/* ===== FitMove — English / O'zbekcha / Русский ================================
 * The views build their markup as template literals in 30-odd modules, so the
 * translation happens at the DOM instead of at every call site: after anything
 * renders, the visible text and the human-readable attributes are swapped for
 * the active language. A MutationObserver catches every later re-render,
 * including modals and toasts, so no module has to know this file exists.
 *
 * Dictionaries: assets/js/i18n/uz.js, ru.js  (English source text is the key).
 * A key that is missing simply stays in English rather than showing a code.
 * ============================================================================ */

const I18n = (() => {

  const LANGS = [
    { code: 'en', name: 'English',    locale: 'en-GB' },
    { code: 'uz', name: "O'zbekcha",  locale: 'uz-UZ' },
    { code: 'ru', name: 'Русский',    locale: 'ru-RU' },
  ];
  const KEY = 'fitmove_lang';
  const ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
  const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA', 'SVG', 'PATH']);
  const NUM = /\d+(?:[.,]\d+)?/g;

  let lang = 'en';
  let dict = null;
  let applying = false;
  let observer = null;

  // Per node we remember the English source AND the exact string we last wrote.
  // Translating always starts from the source, never from an already-translated
  // string; and if the value no longer matches what we wrote, the app has put new
  // text there, so we re-baseline instead of restoring something stale.
  const srcText = new WeakMap();   // node -> { src, out }
  const srcAttr = new WeakMap();   // element -> { [attr]: { src, out } }

  const meta = (code) => LANGS.find(l => l.code === code) || LANGS[0];
  const locale = () => meta(lang).locale;
  const norm = (s) => s.replace(/\s+/g, ' ').trim();

  /* ---------- lookup ---------- */
  function lookup(text) {
    if (!dict || !text) return null;
    const exact = dict[text];
    if (exact) return exact;
    // "37 clients" -> "%n clients" -> "37 mijoz": numbers are the usual thing
    // interpolated into a sentence, so template them out and put them back.
    const nums = text.match(NUM);
    if (!nums) return null;
    const hit = dict[text.replace(NUM, '%n')];
    if (!hit) return null;
    let i = 0;
    return hit.replace(/%n/g, () => (i < nums.length ? nums[i++] : ''));
  }

  /** Public helper for code that wants to translate a string directly. */
  const t = (s) => (lang === 'en' ? s : (lookup(norm(String(s))) || s));

  /* ---------- applying to the DOM ---------- */
  function applyText(node) {
    const now = node.nodeValue;
    let st = srcText.get(node);
    if (!st || st.out !== now) { st = { src: now, out: now }; srcText.set(node, st); }
    let next = st.src;
    if (lang !== 'en') {
      const hit = lookup(norm(st.src));
      // Put the translation back between whatever whitespace the node already had,
      // so inline layout (spaces between elements) is preserved exactly.
      if (hit) next = st.src.match(/^\s*/)[0] + hit + st.src.match(/\s*$/)[0];
    }
    if (node.nodeValue !== next) node.nodeValue = next;
    st.out = next;
  }

  function applyAttrs(el) {
    for (const a of ATTRS) {
      if (!el.hasAttribute(a)) continue;
      const now = el.getAttribute(a);
      let store = srcAttr.get(el);
      if (!store) { store = {}; srcAttr.set(el, store); }
      let st = store[a];
      if (!st || st.out !== now) { st = { src: now, out: now }; store[a] = st; }
      const next = lang === 'en' ? st.src : (lookup(norm(st.src)) || st.src);
      if (now !== next) el.setAttribute(a, next);
      st.out = next;
    }
  }

  function walk(root) {
    if (!root) return;
    if (root.nodeType === Node.TEXT_NODE) { applyText(root); return; }
    if (root.nodeType !== Node.ELEMENT_NODE) return;
    if (root.closest && root.closest('[data-no-i18n]')) return;

    if (root.matches && root.matches('*')) applyAttrs(root);
    root.querySelectorAll && root.querySelectorAll('*').forEach(el => {
      if (!el.closest('[data-no-i18n]')) applyAttrs(el);
    });

    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        const p = n.parentElement;
        if (!p || SKIP_TAGS.has(p.tagName)) return NodeFilter.FILTER_REJECT;
        if (p.closest('[data-no-i18n]')) return NodeFilter.FILTER_REJECT;
        return n.nodeValue && n.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      },
    });
    const nodes = [];
    while (w.nextNode()) nodes.push(w.currentNode);
    nodes.forEach(applyText);
  }

  /** Translate a subtree with the observer muted, so our own writes don't recurse. */
  function apply(root) {
    if (applying) return;
    applying = true;
    try { walk(root || document.body); }
    finally {
      if (observer) observer.takeRecords();   // discard the mutations we just made
      applying = false;
    }
  }

  /* ---------- observing re-renders ---------- */
  let queued = null;
  function schedule(roots) {
    if (!queued) queued = new Set();
    roots.forEach(r => queued.add(r));
    requestAnimationFrame(() => {
      const batch = queued; queued = null;
      if (!batch) return;
      applying = true;
      try { batch.forEach(r => { if (r.isConnected) walk(r); }); }
      finally { if (observer) observer.takeRecords(); applying = false; }
    });
  }

  function observe() {
    observer = new MutationObserver(records => {
      if (applying) return;
      const roots = new Set();
      for (const r of records) {
        if (r.type === 'childList') r.addedNodes.forEach(n => {
          if (n.nodeType === Node.ELEMENT_NODE || n.nodeType === Node.TEXT_NODE) roots.add(n);
        });
        else if (r.target) roots.add(r.target);   // attributes + characterData
      }
      if (roots.size) schedule(roots);
    });
    observer.observe(document.body, {
      childList: true, subtree: true, characterData: true,
      attributes: true, attributeFilter: ATTRS,
    });
  }

  /* ---------- the picker ----------
   * A segmented pill: one button per language plus the light/dark toggle,
   * separated by a hairline. Theme (core/theme.js) owns the toggle's state
   * and icon; we only give it a home here so both controls share the pill. */
  function mount() {
    const host = document.getElementById('langPick');
    if (!host || host.querySelector('.nav-ctl')) return;
    host.setAttribute('data-no-i18n', '');   // language names stay in their own language
    const wrap = document.createElement('div');
    wrap.className = 'nav-ctl';
    for (const l of LANGS) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'lang-btn' + (l.code === lang ? ' on' : '');
      b.dataset.lang = l.code;
      b.textContent = l.code.toUpperCase();
      b.setAttribute('aria-label', l.name);
      b.addEventListener('click', () => set(l.code));
      wrap.appendChild(b);
    }
    if (window.Theme) {
      const sep = document.createElement('span');
      sep.className = 'nav-ctl-sep';
      wrap.appendChild(sep);
      const tb = document.createElement('button');
      tb.type = 'button';
      tb.className = 'theme-btn';
      tb.addEventListener('click', () => Theme.toggle());
      wrap.appendChild(tb);
    }
    host.appendChild(wrap);
    if (window.Theme) Theme.sync();
  }

  /* ---------- switching ---------- */
  function set(code) {
    if (!LANGS.some(l => l.code === code)) code = 'en';
    lang = code;
    dict = code === 'en' ? null : ((window.I18N_DICT || {})[code] || null);
    try { localStorage.setItem(KEY, code); } catch { /* private mode */ }
    if (typeof Store !== 'undefined' && Store.data && Store.data.profile) {
      Store.data.profile.language = code;
      try { Store.save(); } catch { /* not loaded yet */ }
    }
    document.documentElement.lang = code;
    if (docTitle) document.title = code === 'en' ? docTitle : (lookup(norm(docTitle)) || docTitle);
    apply(document.body);
    document.querySelectorAll('.nav-ctl .lang-btn').forEach(b =>
      b.classList.toggle('on', b.dataset.lang === code));
  }

  let docTitle = '';

  function saved() {
    try {
      const v = localStorage.getItem(KEY);
      if (v) return v;
    } catch { /* ignore */ }
    if (typeof Store !== 'undefined' && Store.data && Store.data.profile && Store.data.profile.language) {
      return Store.data.profile.language;
    }
    // First visit: follow the browser, since most users here read uz or ru.
    const nav = (navigator.language || 'en').slice(0, 2).toLowerCase();
    return LANGS.some(l => l.code === nav) ? nav : 'en';
  }

  function init() {
    docTitle = document.title;
    mount();
    set(saved());
    observe();
  }

  return { init, set, t, get lang() { return lang; }, locale, langs: () => LANGS.slice() };
})();

/* Runs before App.boot (this file is loaded first), so the static markup is
 * already translated by the time the first view renders. */
document.addEventListener('DOMContentLoaded', I18n.init);
window.I18n = I18n;   // a top-level const is not a window property on its own
window.t = I18n.t;

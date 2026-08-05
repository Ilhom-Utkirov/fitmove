/* ===== FitMove — the database layer ==========================================
 * Reads the app's content out of CSV tables instead of hard-coding it in JS,
 * so a nutritionist can fix a portion size without a developer.
 *
 * Three sources, tried in this order:
 *
 *   1. a published Google Sheet   localStorage.setItem('fitmove_sheet_id', '…')
 *   2. the CSV files in  data/    <- the normal case
 *   3. the built-in arrays        <- fallback, so the app never shows a blank page
 *
 * Merge rule, in one sentence: the CSV decides which rows exist and in what order,
 * and every column it defines wins — but a row keeps any rich fields from the
 * built-in copy that a flat CSV cannot express (a gym's timetable, a lesson's quiz).
 *
 * Editing guide for non-developers: docs/guides/data-guide.md
 * ============================================================================ */

const Db = (() => {

  /** CSV file  ->  the global array it fills. */
  const TABLES = ['recipes', 'exercises', 'programmes', 'programme_blocks',
    'foods', 'venues', 'tracks', 'lessons', 'challenges'];

  let source = 'built-in';
  const loaded = {};
  const problems = [];

  /* ---------- CSV parsing ---------------------------------------------------
   * Hand-rolled rather than pulling in a library: it is ~30 lines, it has no
   * supply chain, and it handles the two things that actually break CSV —
   * commas inside quoted text, and doubled "" quotes.
   * ------------------------------------------------------------------------ */
  function parseCsv(text) {
    const rows = [];
    let row = [], field = '', quoted = false;
    text = String(text).replace(/^﻿/, '');          // strip Excel's byte-order mark

    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (quoted) {
        if (ch !== '"') { field += ch; continue; }
        if (text[i + 1] === '"') { field += '"'; i++; }   // "" is one literal quote
        else quoted = false;
      } else if (ch === '"') { quoted = true; }
      else if (ch === ',') { row.push(field); field = ''; }
      else if (ch === '\n') { row.push(field); rows.push(row); row = []; field = ''; }
      else if (ch !== '\r') { field += ch; }
    }
    if (field.length || row.length) { row.push(field); rows.push(row); }
    return rows;
  }

  /** Rows of cells -> rows of objects keyed by the header. Blank lines are skipped. */
  function toObjects(rows) {
    if (!rows.length) return [];
    const header = rows[0].map(h => h.trim());
    return rows.slice(1)
      .filter(r => r.some(c => c && c.trim()))
      .map(r => {
        const o = {};
        header.forEach((h, i) => { if (h) o[h] = (r[i] || '').trim(); });
        return o;
      });
  }

  /* ---------- cell readers ---------- */
  const list = (v) => String(v || '').split('|').map(s => s.trim()).filter(Boolean);
  const num = (v, d = 0) => { const n = parseFloat(String(v).replace(',', '.')); return isNaN(n) ? d : n; };
  const bool = (v) => /^(true|yes|1|y)$/i.test(String(v || '').trim());
  const text = (v, d = '') => (v === undefined || v === null || v === '' ? d : String(v));

  /** "Small serving:250 | Standard serving:350:d"  ->  [{n,g,d}] */
  const portions = (v) => list(v).map(part => {
    const bits = part.split(':').map(s => s.trim());
    const p = { n: bits[0], g: num(bits[1], 100) };
    if (bits[2] && bits[2].toLowerCase().startsWith('d')) p.d = true;
    return p;
  }).filter(p => p.n);

  /** "Homemade:1 | Restaurant:1.2"  ->  [{n,f}] */
  const variants = (v) => {
    const out = list(v).map(part => {
      const bits = part.split(':').map(s => s.trim());
      return { n: bits[0], f: num(bits[1], 1) };
    }).filter(x => x.n);
    return out.length ? out : null;
  };

  /* ---------- row -> the shape the screens already expect ------------------- */
  const MAP = {
    recipes: (r) => ({
      id: r.id, name: r.name, cat: r.cat, emoji: text(r.emoji, '🍽️'), image: r.image || '',
      kcal: num(r.kcal), p: num(r.protein), c: num(r.carbs), f: num(r.fat), time: num(r.minutes, 10),
      desc: r.desc, ingredients: list(r.ingredients), steps: list(r.steps), tags: list(r.tags),
    }),
    exercises: (r) => ({
      id: r.id, name: r.name, emoji: text(r.emoji, '🏋️'), image: r.image || '',
      image_m: r.image_m || '', image_f: r.image_f || '',
      muscles: list(r.muscles), equip: text(r.equip, 'None'), level: text(r.level, 'Beginner'),
      how: list(r.how), mistakes: list(r.mistakes),
      easier: r.easier, harder: r.harder, home: r.home, avoid: text(r.avoid, '—'),
      adapt: list(r.adapt),                  // "50+: step instead of jump | higher-weight: …"
      photos: list(r.photos),                // demonstration sequence, ≥3 photos per task

    }),
    programmes: (r) => ({
      id: r.id, name: r.name, emoji: text(r.emoji, '🏋️'), image: r.image || '',
      image_m: r.image_m || '', image_f: r.image_f || '',
      level: text(r.level, 'Beginner'), place: text(r.place, 'Home'),
      days: num(r.days, 3), weeks: num(r.weeks, 4), goal: r.goal, equip: text(r.equip, 'None'),
      desc: r.desc, tips: list(r.tips), blocks: [],
      member_id: r.member_id || '',          // set = personalized copy for one member
    }),
    foods: (r) => ({
      id: r.id, name: r.name, alt: r.alt || '', emoji: text(r.emoji, '🍽️'), cat: text(r.cat, 'intl'),
      per100: { kcal: num(r.kcal), p: num(r.protein), c: num(r.carbs), f: num(r.fat), fibre: num(r.fibre) },
      portions: portions(r.portions), variants: variants(r.variants),
    }),
    venues: (r) => ({
      id: r.id, name: r.name, emoji: text(r.emoji, '🏋️'), image: r.image || '',
      district: r.district, rating: num(r.rating), reviews: num(r.reviews), priceFrom: num(r.price_from),
      verified: bool(r.verified), sponsored: bool(r.sponsored), trial: r.trial || '',
      activities: list(r.activities), facilities: list(r.facilities), hours: r.hours || '',
      open24: String(r.hours || '').includes('24'),
      equipment: list(r.equipment), trainers: list(r.trainers), cancel: r.cancel || '',
      address: r.address || '', phone: r.phone || '', site: r.site || '',
      lat: r.lat ? Number(r.lat) : null, lng: r.long ? Number(r.long) : null,
    }),
    tracks: (r) => ({ id: r.id, title: r.title, emoji: text(r.emoji, '📚'), desc: r.desc }),
    lessons: (r) => ({
      id: r.id, track: r.track, title: r.title, min: num(r.minutes, 3),
      body: r.body || '', why: r.why || '', myth: r.myth || '', fact: r.fact || '',
      action: r.action || '', habit: r.habit || '', sources: list(r.sources),
      review: r.review || '', reviewed: r.reviewed || '', warning: bool(r.warning),
    }),
    challenges: (r) => ({
      id: r.id, title: r.title, emoji: text(r.emoji, '🏆'), metric: r.metric,
      team: bool(r.team), days: num(r.days, 30), joined: num(r.joined),
      reward: r.reward || '', sponsor: r.sponsor || '', rules: r.rules || '',
    }),
  };

  /* ---------- fetching ---------- */
  function urlFor(table) {
    const sheetId = (typeof localStorage !== 'undefined' && localStorage.getItem('fitmove_sheet_id')) || '';
    return sheetId
      // gviz serves any published sheet tab as CSV — no API key, no backend
      ? `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(table)}`
      : `data/${table}.csv`;
  }

  async function fetchTable(table) {
    const res = await fetch(urlFor(table), { cache: 'no-cache' });
    if (!res.ok) throw new Error(`${res.status}`);
    const body = await res.text();
    if (/^\s*</.test(body)) throw new Error('not CSV');      // a 404 HTML page
    return toObjects(parseCsv(body));
  }

  /** Read any table as plain rows — used by the sign-in screens for `users`. */
  async function table(name) {
    try { return await fetchTable(name); } catch { return []; }
  }

  /* ---------- applying ------------------------------------------------------
   * The CSV owns membership and order; a matching built-in row supplies any
   * field the CSV has no column for.
   * ------------------------------------------------------------------------ */
  function apply(target, rows, map) {
    if (!Array.isArray(target) || !rows.length) return 0;
    const builtin = new Map(target.map(x => [x.id, x]));
    const next = rows.filter(r => r.id).map(r => Object.assign({}, builtin.get(r.id) || {}, map(r)));
    if (!next.length) return 0;
    target.length = 0;
    next.forEach(x => target.push(x));
    return next.length;
  }

  /** Attach programme_blocks rows to their programme. */
  function attachBlocks(rows) {
    if (typeof WORKOUTS === 'undefined' || !rows.length) return;
    const byId = new Map(WORKOUTS.map(w => [w.id, w]));
    WORKOUTS.forEach(w => { w.blocks = []; });
    rows.slice()
      .sort((a, b) => num(a.block_order) - num(b.block_order))
      .forEach(r => {
        const w = byId.get(r.programme_id);
        if (w) w.blocks.push({ title: r.title, items: list(r.items) });
      });
    // a programme with no block rows keeps whatever it shipped with
    WORKOUTS.forEach(w => { if (!w.blocks.length) w.blocks = [{ title: 'Session', items: [] }]; });
  }

  /* ---------- boot ---------- */
  async function load() {
    if (typeof fetch !== 'function') { problems.push('fetch unavailable'); return status(); }
    // file:// blocks reading local files — keep the built-in content and say so
    if (!localStorage.getItem('fitmove_sheet_id') && !String(location.protocol).startsWith('http')) {
      problems.push('opened with file:// — serve the folder over http to read data/*.csv');
      return status();
    }

    const results = await Promise.all(TABLES.map(async (t) => {
      try { return [t, await fetchTable(t)]; }
      catch (e) { problems.push(`${t}.csv: ${e.message}`); return [t, []]; }
    }));
    const rows = Object.fromEntries(results);

    const targets = {
      recipes: typeof RECIPES !== 'undefined' ? RECIPES : null,
      exercises: typeof EXERCISES !== 'undefined' ? EXERCISES : null,
      programmes: typeof WORKOUTS !== 'undefined' ? WORKOUTS : null,
      foods: typeof FOODS !== 'undefined' ? FOODS : null,
      venues: typeof VENUES !== 'undefined' ? VENUES : null,
      tracks: typeof TRACKS !== 'undefined' ? TRACKS : null,
      lessons: typeof LESSONS !== 'undefined' ? LESSONS : null,
      challenges: typeof CHALLENGES !== 'undefined' ? CHALLENGES : null,
    };
    Object.entries(targets).forEach(([name, arr]) => {
      if (arr) loaded[name] = apply(arr, rows[name] || [], MAP[name]);
    });
    attachBlocks(rows.programme_blocks || []);
    loaded.programme_blocks = (rows.programme_blocks || []).length;

    const any = Object.values(loaded).some(n => n > 0);
    source = !any ? 'built-in'
      : localStorage.getItem('fitmove_sheet_id') ? 'google-sheet' : 'data/*.csv';
    return status();
  }

  const status = () => ({ source, rows: Object.assign({}, loaded), problems: problems.slice() });

  return { load, table, status, parseCsv, toObjects, MAP };
})();

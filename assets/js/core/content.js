/* ===== FitMove — content CRUD layer ==========================================
 * Lets instructors and admins create / edit / delete content (programmes,
 * recipes, foods, exercises), assign tasks to members, and manage staff
 * accounts — all without a backend.
 *
 * How it works: the CSV files in data/ stay the source of truth for the seeded
 * content. Every edit made in the browser is stored as an OVERLAY in
 * localStorage and re-applied on top of the CSV data at every boot
 * (Content.overlay(), called from App.boot after Db.load()).
 *
 *   data/*.csv  ──►  RECIPES / WORKOUTS / FOODS / EXERCISES  ◄──  overlay (localStorage)
 *
 * "Download CSV" merges the overlay back into a full CSV file so an editor can
 * commit it to data/ and make the change permanent for everyone.
 *
 * Images: a record's `image` field is either a path (assets/images/…) or an
 * uploaded data-URL that lives only in this browser. Full guide: docs/guides/images-guide.md
 * ========================================================================== */

const Content = (() => {
  const KEY = 'fitmove_content_v1';
  const TASKS_KEY = 'fitmove_tasks_v1';
  const ACCOUNTS_KEY = 'fitmove_accounts';   // shared with Auth — same shape as users.csv rows

  /* ---------- table registry ---------- */
  const TABLES = {
    programmes: {
      label: 'Programmes', icon: '🏋️', file: 'programmes.csv',
      target: () => (typeof WORKOUTS !== 'undefined' ? WORKOUTS : null),
      cols: ['id', 'name', 'emoji', 'image', 'image_m', 'image_f', 'level', 'place', 'days', 'weeks', 'goal', 'equip', 'desc', 'tips', 'member_id'],
      imgDir: 'assets/images/programmes/', prefix: 'w',
    },
    recipes: {
      label: 'Recipes', icon: '🥗', file: 'recipes.csv',
      target: () => (typeof RECIPES !== 'undefined' ? RECIPES : null),
      cols: ['id', 'name', 'cat', 'emoji', 'image', 'kcal', 'protein', 'carbs', 'fat', 'minutes', 'desc', 'ingredients', 'steps', 'tags'],
      imgDir: 'assets/images/recipes/', prefix: 'r',
    },
    foods: {
      label: 'Foods', icon: '🍽️', file: 'foods.csv',
      target: () => (typeof FOODS !== 'undefined' ? FOODS : null),
      cols: ['id', 'name', 'alt', 'emoji', 'cat', 'kcal', 'protein', 'carbs', 'fat', 'fibre', 'portions', 'variants'],
      imgDir: '', prefix: 'food_',
    },
    exercises: {
      label: 'Exercises', icon: '🤸', file: 'exercises.csv',
      target: () => (typeof EXERCISES !== 'undefined' ? EXERCISES : null),
      cols: ['id', 'name', 'emoji', 'image', 'image_m', 'image_f', 'muscles', 'equip', 'level', 'how', 'mistakes', 'easier', 'harder', 'home', 'avoid', 'adapt', 'photos'],
      imgDir: 'assets/images/exercises/', prefix: 'ex_',
    },
    venues: {
      label: 'Venues', icon: '📍', file: 'venues.csv',
      target: () => (typeof VENUES !== 'undefined' ? VENUES : null),
      cols: ['id', 'name', 'emoji', 'image', 'district', 'rating', 'reviews', 'price_from', 'verified', 'sponsored', 'trial', 'activities', 'facilities', 'hours', 'equipment', 'trainers', 'cancel'],
      imgDir: 'assets/images/venues/', prefix: 'g',
    },
    tracks: {
      label: 'Learning tracks', icon: '📚', file: 'tracks.csv',
      target: () => (typeof TRACKS !== 'undefined' ? TRACKS : null),
      cols: ['id', 'title', 'emoji', 'desc'],
      imgDir: '', prefix: 't',
    },
    lessons: {
      label: 'Lessons', icon: '🎓', file: 'lessons.csv',
      target: () => (typeof LESSONS !== 'undefined' ? LESSONS : null),
      cols: ['id', 'track', 'title', 'minutes', 'body', 'why', 'myth', 'fact', 'action', 'habit', 'sources', 'review', 'reviewed', 'warning'],
      imgDir: '', prefix: 'l',
    },
    challenges: {
      label: 'Challenges', icon: '🏆', file: 'challenges.csv',
      target: () => (typeof CHALLENGES !== 'undefined' ? CHALLENGES : null),
      cols: ['id', 'title', 'emoji', 'metric', 'team', 'days', 'joined', 'reward', 'sponsor', 'rules'],
      imgDir: '', prefix: 'ch',
    },
  };

  /* ---------- overlay storage ---------- */
  function read() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
  }
  function write(data) {
    try { localStorage.setItem(KEY, JSON.stringify(data)); return true; }
    catch { window.toast && window.toast('⚠️', 'Storage is full', 'Uploaded images take space. Use file paths instead — see docs/guides/images-guide.md.'); return false; }
  }
  const bucket = (data, table) => (data[table] ||= { up: {}, del: [] });

  /* ---------- applying the overlay to the live arrays ---------- */
  function parseBlocks(rawText) {
    return String(rawText || '').split(/\n+/).map(s => s.trim()).filter(Boolean).map(line => {
      const i = line.indexOf('::');
      const title = (i >= 0 ? line.slice(0, i) : line).trim();
      const items = (i >= 0 ? line.slice(i + 2) : '').split('|').map(s => s.trim()).filter(Boolean);
      return { title, items };
    }).filter(b => b.title);
  }

  function applyOne(table) {
    const t = TABLES[table]; if (!t) return;
    const arr = t.target(); if (!arr) return;
    const o = read()[table]; if (!o) return;

    (o.del || []).forEach(id => {
      const i = arr.findIndex(x => x.id === id);
      if (i >= 0) arr.splice(i, 1);
    });
    Object.values(o.up || {}).forEach(raw => {
      const mapped = (typeof Db !== 'undefined' && Db.MAP && Db.MAP[table]) ? Db.MAP[table](raw) : raw;
      const i = arr.findIndex(x => x.id === raw.id);
      const merged = Object.assign({}, i >= 0 ? arr[i] : {}, mapped);
      if (table === 'programmes') {
        if (raw.blocks_raw) merged.blocks = parseBlocks(raw.blocks_raw);
        if (!merged.blocks || !merged.blocks.length) merged.blocks = [{ title: 'Session', items: [] }];
      }
      if (i >= 0) arr[i] = merged; else arr.push(merged);
    });
  }

  /** Re-apply every stored edit on top of whatever Db.load() produced. */
  function overlay() { Object.keys(TABLES).forEach(applyOne); }

  /** Repaint the static grids + whatever view is on screen. */
  function repaint() {
    try { if (typeof Recipes !== 'undefined' && Recipes.render) Recipes.render(); } catch { }
    try { if (typeof Workouts !== 'undefined' && Workouts.render) Workouts.render(); } catch { }
    try { if (typeof App !== 'undefined') App.refreshAll(); } catch { }
  }

  /* ---------- CRUD ---------- */
  function upsert(table, raw) {
    if (!raw.id) return false;
    const data = read();
    const b = bucket(data, table);
    b.up[raw.id] = raw;
    b.del = (b.del || []).filter(id => id !== raw.id);
    if (!write(data)) return false;
    applyOne(table);
    repaint();
    return true;
  }

  function remove(table, id) {
    const data = read();
    const b = bucket(data, table);
    delete b.up[id];
    if (!b.del.includes(id)) b.del.push(id);
    write(data);
    const arr = TABLES[table].target();
    if (arr) { const i = arr.findIndex(x => x.id === id); if (i >= 0) arr.splice(i, 1); }
    repaint();
  }

  /** Discard a local edit; the CSV / built-in row returns on the next reload. */
  function discard(table, id) {
    const data = read();
    const b = bucket(data, table);
    delete b.up[id];
    b.del = (b.del || []).filter(x => x !== id);
    write(data);
  }

  const isLocal = (table, id) => {
    const o = read()[table];
    return !!(o && o.up && o.up[id]);
  };

  /** The next free id for a table: r27, w9, … Slug tables get a slug from the name. */
  function nextId(table, name) {
    const t = TABLES[table];
    const arr = t.target() || [];
    if (table === 'foods' || table === 'exercises') {
      let slug = String(name || 'item').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 24) || 'item';
      let id = slug, n = 2;
      while (arr.some(x => x.id === id)) id = slug + '_' + n++;
      return id;
    }
    let max = 0;
    arr.forEach(x => { const m = String(x.id).match(new RegExp('^' + t.prefix + '(\\d+)$')); if (m) max = Math.max(max, +m[1]); });
    return t.prefix + (max + 1);
  }

  /* ---------- live object -> raw (form/CSV shaped) row ---------- */
  const join = (a) => (a || []).join(' | ');
  function toRaw(table, x) {
    if (table === 'programmes') return {
      id: x.id, name: x.name, emoji: x.emoji, image: x.image || '',
      image_m: x.image_m || '', image_f: x.image_f || '', level: x.level, place: x.place,
      days: x.days, weeks: x.weeks, goal: x.goal, equip: x.equip, desc: x.desc, tips: join(x.tips),
      member_id: x.member_id || '',
      blocks_raw: (x.blocks || []).map(b => `${b.title} :: ${(b.items || []).join(' | ')}`).join('\n'),
    };
    if (table === 'recipes') return {
      id: x.id, name: x.name, cat: x.cat, emoji: x.emoji, image: x.image || '', kcal: x.kcal,
      protein: x.p, carbs: x.c, fat: x.f, minutes: x.time, desc: x.desc,
      ingredients: join(x.ingredients), steps: join(x.steps), tags: join(x.tags),
    };
    if (table === 'foods') return {
      id: x.id, name: x.name, alt: x.alt || '', emoji: x.emoji, cat: x.cat || 'intl',
      kcal: x.per100.kcal, protein: x.per100.p, carbs: x.per100.c, fat: x.per100.f, fibre: x.per100.fibre || '',
      portions: (x.portions || []).map(p => `${p.n}:${p.g}${p.d ? ':d' : ''}`).join(' | '),
      variants: (x.variants || []).map(v => `${v.n}:${v.f}`).join(' | '),
    };
    if (table === 'venues') return {
      id: x.id, name: x.name, emoji: x.emoji, image: x.image || '', district: x.district || '',
      rating: x.rating, reviews: x.reviews, price_from: x.priceFrom,
      verified: x.verified ? 'TRUE' : 'FALSE', sponsored: x.sponsored ? 'TRUE' : 'FALSE',
      trial: x.trial || '', activities: join(x.activities), facilities: join(x.facilities),
      hours: x.hours || '', equipment: join(x.equipment), trainers: join(x.trainers), cancel: x.cancel || '',
    };
    if (table === 'tracks') return { id: x.id, title: x.title, emoji: x.emoji, desc: x.desc || '' };
    if (table === 'lessons') return {
      id: x.id, track: x.track, title: x.title, minutes: x.min, body: x.body || '', why: x.why || '',
      myth: x.myth || '', fact: x.fact || '', action: x.action || '', habit: x.habit || '',
      sources: join(x.sources), review: x.review || '', reviewed: x.reviewed || '',
      warning: x.warning ? 'TRUE' : '',
    };
    if (table === 'challenges') return {
      id: x.id, title: x.title, emoji: x.emoji, metric: x.metric || '', team: x.team ? 'TRUE' : 'FALSE',
      days: x.days, joined: x.joined, reward: x.reward || '', sponsor: x.sponsor || '', rules: x.rules || '',
    };
    return {   // exercises
      id: x.id, name: x.name, emoji: x.emoji, image: x.image || '',
      image_m: x.image_m || '', image_f: x.image_f || '', muscles: join(x.muscles),
      equip: x.equip, level: x.level, how: join(x.how), mistakes: join(x.mistakes),
      easier: x.easier || '', harder: x.harder || '', home: x.home || '', avoid: x.avoid || '—',
      adapt: join(x.adapt), photos: join(x.photos),
    };
  }

  /* ---------- CSV export ---------- */
  const cell = (v) => {
    const s = String(v == null ? '' : v);
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  const toCsv = (cols, rows) => cols.join(',') + '\n' + rows.map(r => cols.map(c => cell(r[c])).join(',')).join('\n') + '\n';

  function download(filename, text) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['﻿' + text], { type: 'text/csv;charset=utf-8' }));
    a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  /** Full table = CSV rows (or the live array when the CSV is unreachable) + the overlay. */
  async function exportCsv(table) {
    const t = TABLES[table];
    let base = typeof Db !== 'undefined' ? await Db.table(table) : [];
    if (!base.length) base = (t.target() || []).map(x => toRaw(table, x));
    const o = read()[table] || { up: {}, del: [] };
    const out = [];
    const seen = new Set();
    base.forEach(r => {
      if ((o.del || []).includes(r.id)) return;
      seen.add(r.id);
      out.push(o.up[r.id] || r);
    });
    Object.values(o.up || {}).forEach(r => { if (!seen.has(r.id)) out.push(r); });
    download(t.file, toCsv(t.cols, out));
  }

  /** programme_blocks.csv straight from the live programmes. */
  function exportBlocksCsv() {
    const rows = [];
    (TABLES.programmes.target() || []).forEach(w => (w.blocks || []).forEach((b, i) =>
      rows.push({ programme_id: w.id, block_order: i + 1, title: b.title, items: (b.items || []).join(' | ') })));
    download('programme_blocks.csv', toCsv(['programme_id', 'block_order', 'title', 'items'], rows));
  }

  /* =========================================================================
   * PROGRAMME TASKS — every line inside a programme block is a task.
   * A task that names an exercise from the library ("Jumping jacks – 40s")
   * inherits its photos, coaching notes and audience adaptations.
   * ======================================================================= */
  const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();

  /** Find the library task an item line refers to. "Reverse lunges – 3 x 20"
   *  matches "Reverse lunge". Longest matching name wins; null when free text. */
  function findTask(itemText) {
    if (typeof EXERCISES === 'undefined') return null;
    const item = norm(String(itemText).split(/[–—-]/)[0]);   // the part before any dash
    const full = norm(itemText);
    let best = null, bestLen = 0;
    EXERCISES.forEach(ex => {
      const n = norm(ex.name);
      if (!n) return;
      // also match each alias inside a compound name: "Glute bridge / hip thrust"
      const names = [n, ...String(ex.name).split('/').map(norm)];
      names.forEach(nm => {
        if (!nm || nm.length < 4) return;
        if ((item.startsWith(nm) || nm.startsWith(item) && item.length >= 4 || full.startsWith(nm)) && nm.length > bestLen) {
          best = ex; bestLen = nm.length;
        }
      });
    });
    return best;
  }

  /** The audience tags this member's profile matches. */
  function profileTags() {
    const p = (typeof Store !== 'undefined' && Store.data.profile) || {};
    const tags = [];
    if (p.age >= 50) tags.push('50+'); else if (p.age && p.age < 30) tags.push('under-30');
    if (p.height && Store.data.logs) {
      const kg = typeof Calc !== 'undefined' ? Calc.trendWeight() : p.startWeight;
      const bmi = kg / Math.pow(p.height / 100, 2);
      if (bmi >= 30) tags.push('higher-weight');
      else if (bmi < 18.5) tags.push('lower-weight');
    }
    if (p.sex === 'female') tags.push('women');
    if (p.sex === 'male') tags.push('men');
    return tags;
  }

  /** The adaptation lines of a task that apply to THIS member.
   *  Each line is "tag: advice" — tags: 50+, under-30, higher-weight, lower-weight, women, men, everyone. */
  function taskAdvice(task) {
    if (!task || !task.adapt || !task.adapt.length) return [];
    const mine = profileTags();
    return task.adapt.map(line => {
      const i = line.indexOf(':');
      if (i < 0) return { tag: 'everyone', text: line.trim() };
      return { tag: norm(line.slice(0, i)).replace(/\s+/g, '-'), text: line.slice(i + 1).trim() };
    }).filter(a => a.text && (a.tag === 'everyone' || mine.includes(a.tag)));
  }

  /* =========================================================================
   * TASKS — an instructor (or admin) assigns a task to one member or to all.
   * Members see their open tasks on Today and tick them off.
   * ======================================================================= */
  const readTasks = () => { try { return JSON.parse(localStorage.getItem(TASKS_KEY)) || []; } catch { return []; } };
  const writeTasks = (list) => localStorage.setItem(TASKS_KEY, JSON.stringify(list));

  const tasks = () => readTasks();
  const taskById = (id) => readTasks().find(t => t.id === id);

  function taskUpsert(task) {
    if (task.id == null) delete task.id;   // an explicit undefined must not clobber the generated id
    const list = readTasks();
    const i = task.id ? list.findIndex(t => t.id === task.id) : -1;
    if (i >= 0) list[i] = Object.assign({}, list[i], task);
    else list.push(Object.assign({ id: 't' + Date.now().toString(36), created: D.today(), done: {} }, task));
    writeTasks(list);
  }
  function taskRemove(id) { writeTasks(readTasks().filter(t => t.id !== id)); }

  const tasksFor = (memberId) => readTasks().filter(t => t.member === 'all' || t.member === memberId);

  function taskToggle(id, memberId) {
    const list = readTasks();
    const t = list.find(x => x.id === id); if (!t) return;
    t.done ||= {};
    if (t.done[memberId]) delete t.done[memberId];
    else t.done[memberId] = D.today();
    writeTasks(list);
  }

  /* =========================================================================
   * PEOPLE — real accounts (users.csv + browser sign-ups).
   * Admin can add instructors, edit details, disable accounts. Edits are kept
   * in the same localStorage list Auth reads first, so they win over the CSV.
   * ======================================================================= */
  const readAccounts = () => { try { return JSON.parse(localStorage.getItem(ACCOUNTS_KEY)) || []; } catch { return []; } };
  const writeAccounts = (list) => localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(list));

  /** All accounts, local edits winning over users.csv rows (matched by user_id). */
  async function people() {
    const seeded = typeof Db !== 'undefined' ? await Db.table('users') : [];
    const local = readAccounts();
    const byId = new Map();
    seeded.forEach(u => byId.set(u.user_id, Object.assign({}, u, { from: 'users.csv' })));
    local.forEach(u => byId.set(u.user_id, Object.assign({}, byId.get(u.user_id) || {}, u, { from: byId.has(u.user_id) ? 'edited' : 'local' })));
    return Array.from(byId.values());
  }

  /** Members an instructor can assign tasks to. */
  async function members() {
    return (await people())
      .filter(u => (u.role || 'member') === 'member')
      .map(u => ({ memberId: u.member_id || u.user_id, name: u.name, email: u.email }));
  }

  /** Create or update an account. `password` (plain) is hashed if provided. */
  async function savePerson(p, password) {
    if (p.user_id == null) delete p.user_id;   // never clobber the generated id with undefined
    const list = readAccounts();
    let u = p.user_id ? list.find(x => x.user_id === p.user_id) : null;
    if (!u) {
      // editing a seeded user copies the row locally; the local copy wins on sign-in
      const seeded = (typeof Db !== 'undefined' ? await Db.table('users') : []).find(x => x.user_id === p.user_id);
      u = Object.assign({
        user_id: p.user_id || 'u_' + Math.random().toString(36).slice(2, 10),
        created_at: D.today(), status: 'active', role: 'instructor', member_id: '',
      }, seeded || {});
      list.push(u);
    }
    Object.assign(u, p);
    if (u.role === 'member' && !u.member_id) u.member_id = 'FM-' + Math.random().toString(36).slice(2, 8).toUpperCase();
    if (u.role !== 'member') u.member_id = u.member_id || '';
    if (password) u.password_hash = await Auth.hash(u.user_id, password);
    writeAccounts(list);
    return u;
  }

  /** Local accounts can be removed outright; seeded rows can only be disabled. */
  async function removePerson(userId) {
    const seeded = (typeof Db !== 'undefined' ? await Db.table('users') : []).some(x => x.user_id === userId);
    if (seeded) { await savePerson({ user_id: userId, status: 'disabled' }); return 'disabled'; }
    writeAccounts(readAccounts().filter(x => x.user_id !== userId));
    return 'deleted';
  }

  async function exportUsersCsv() {
    const cols = ['user_id', 'email', 'name', 'password_hash', 'role', 'member_id', 'status', 'created_at'];
    download('users.csv', toCsv(cols, await people()));
  }

  return {
    TABLES, overlay, repaint, upsert, remove, discard, isLocal, nextId, toRaw,
    exportCsv, exportBlocksCsv,
    findTask, profileTags, taskAdvice,
    tasks, taskById, taskUpsert, taskRemove, tasksFor, taskToggle,
    people, members, savePerson, removePerson, exportUsersCsv,
  };
})();

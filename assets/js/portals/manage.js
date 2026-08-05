/* ===== FitMove — Studio: content + task + team management ====================
 * One shared module rendered inside BOTH portals:
 *   Instructor  →  tasks, programmes, recipes, foods, exercises (+ images)
 *   Admin       →  everything the instructor has, plus the Team tab
 *                  (add instructors, change details, disable accounts)
 * Data layer: assets/js/core/content.js. Image guide: docs/guides/images-guide.md
 * ========================================================================== */

const Manage = (() => {
  let sub = 'tasks';
  let imgData = {};                   // slot key -> data-URL of an uploaded photo (per open form)

  /* ================= shell ================= */
  function html(role) {
    const tabs = [
      ['tasks', '📋 Member tasks'], ['programmes', '🏋️ Programmes'], ['recipes', '🥗 Recipes'],
      ['foods', '🍽️ Foods'], ['exercises', '🤸 Exercises'], ['venues', '📍 Venues'],
      ['lessons', '🎓 Lessons'], ['tracks', '📚 Tracks'], ['challenges', '🏆 Challenges'],
    ];
    if (role === 'admin') tabs.push(['team', '👥 Team']);
    if (!tabs.some(([k]) => k === sub)) sub = 'tasks';
    return `
      <div class="seg holo-seg" id="mgTabs" style="margin-bottom:16px">
        ${tabs.map(([k, l]) => `<button data-mg-tab="${k}" class="${sub === k ? 'on' : ''}">${l}</button>`).join('')}
      </div>
      <div id="mgBody">${body(role)}</div>`;
  }

  function body(role) {
    if (sub === 'tasks') return tasksList();
    if (sub === 'team') return '<div class="c"><p class="small">Loading accounts…</p></div>';
    return contentList(sub);
  }

  function wire(el, role) {
    UI.click(el, '[data-mg-tab]', (b) => { sub = b.dataset.mgTab; App.refreshAll(); if (sub === 'team') teamRefresh(el); });
    UI.click(el, '[data-mg-add]', (b) => openForm(b.dataset.mgAdd, null, role));
    // the whole row opens the editor — unless the click was on an action button inside it
    UI.click(el, '[data-mg-open]', (b, e) => {
      if (e.target.closest('[data-mg-del],[data-mg-task-del],[data-mg-person-del]')) return;
      const [t, id] = b.dataset.mgOpen.split('~'); openForm(t, id, role);
    });
    UI.click(el, '[data-mg-del]', (b) => { const [t, id] = b.dataset.mgDel.split('~'); confirmDelete(t, id); });
    UI.click(el, '[data-mg-csv]', (b) => {
      Content.exportCsv(b.dataset.mgCsv);
      if (b.dataset.mgCsv === 'programmes') Content.exportBlocksCsv();
      window.toast('📥', 'CSV downloaded', 'Save it into data/ and commit to make the change permanent.');
    });
    UI.click(el, '[data-mg-task-add]', () => taskForm(null, role));
    UI.click(el, '[data-mg-task-open]', (b, e) => {
      if (e.target.closest('[data-mg-task-del]')) return;
      taskForm(b.dataset.mgTaskOpen, role);
    });
    UI.click(el, '[data-mg-task-del]', (b) => { Content.taskRemove(b.dataset.mgTaskDel); App.refreshAll(); window.toast('🗑️', 'Task removed', ''); });
    UI.click(el, '[data-mg-person-add]', () => personForm(null));
    UI.click(el, '[data-mg-person-open]', (b, e) => {
      if (e.target.closest('[data-mg-person-del]')) return;
      personForm(b.dataset.mgPersonOpen);
    });
    UI.click(el, '[data-mg-person-del]', async (b) => {
      const result = await Content.removePerson(b.dataset.mgPersonDel);
      window.toast(result === 'deleted' ? '🗑️' : '🔒', result === 'deleted' ? 'Account deleted' : 'Account disabled',
        result === 'deleted' ? '' : 'Seeded accounts live in users.csv — the login is blocked; edit the CSV to remove the row.');
      teamRefresh(document.getElementById('mgBody'));
    });
    UI.click(el, '[data-mg-users-csv]', () => { Content.exportUsersCsv(); window.toast('📥', 'users.csv downloaded', 'Commit it to data/ to make account changes permanent.'); });
    if (sub === 'team') teamRefresh(el);
  }

  /* ================= content cards =================
   * Every piece of content is a CARD: photo (or emoji), the facts, and one
   * click to open and replace anything about it. */
  const dName = (x) => x.name || x.title || x.id;

  function facts(table, x) {
    if (table === 'programmes') {
      const tasks = (x.blocks || []).reduce((a, b) => a + (b.items || []).length, 0);
      return `${UI.esc(x.level)} · ${UI.esc(x.place)} · ${x.days}×/wk · ${x.weeks} weeks · ${tasks} tasks${x.member_id ? ` · 👤 for ${UI.esc(x.member_id)}` : ''}`;
    }
    if (table === 'recipes') return `${UI.esc(x.cat)} · ${x.kcal} kcal · ${x.p}g protein · ${x.time} min`;
    if (table === 'foods') return `${x.per100.kcal} kcal /100g · P${x.per100.p} C${x.per100.c} F${x.per100.f} · ${(x.portions || []).length} portions`;
    if (table === 'venues') return `${UI.esc(x.district)} · ⭐ ${x.rating} (${x.reviews}) · from ${UI.n0(x.priceFrom)} so'm${x.verified ? ' · ✔ verified' : ''}`;
    if (table === 'tracks') return `${(Content.TABLES.lessons.target() || []).filter(l => l.track === x.id).length} lessons · ${UI.esc(x.desc || '')}`;
    if (table === 'lessons') {
      const tr = (Content.TABLES.tracks.target() || []).find(t => t.id === x.track);
      return `${tr ? UI.esc(tr.title) : UI.esc(x.track)} · ${x.min} min read${x.warning ? ' · ⚠️' : ''}`;
    }
    if (table === 'challenges') return `${UI.esc(x.metric)} · ${x.days} days · ${UI.n0(x.joined)} joined${x.team ? ' · 👥 team' : ''}`;
    return `${UI.esc((x.muscles || []).join(', '))} · ${UI.esc(x.level)} · ${UI.esc(x.equip)}`;
  }

  function contentList(table) {
    const t = Content.TABLES[table];
    const arr = t.target() || [];
    return `
      <div class="between mg-bar">
        <div class="inline">
          <button class="btn btn-sm btn-primary" data-mg-add="${table}">＋ New ${t.label.replace(/s$/, '').toLowerCase()} card</button>
          <button class="btn btn-sm btn-ghost" data-mg-csv="${table}">📥 Download ${t.file}</button>
        </div>
        <span class="tiny">${arr.length} cards · <b>click a card to open & replace anything</b>${t.imgDir ? ` · images: ${t.imgDir}` : ''}</span>
      </div>
      <div class="card-grid mg-cards">
        ${arr.map(x => `
          <div class="card has-img mg-card" data-mg-open="${table}~${UI.esc(x.id)}" title="Open & edit">
            ${UI.media(x, { tag: UI.esc(x.id), tagClass: '' })}
            <div class="card-body">
              <h3>${UI.esc(dName(x))}</h3>
              <div class="meta">
                ${x.image_m ? '<span class="b info" title="has a men photo">♂</span>' : ''}
                ${x.image_f ? '<span class="b" style="color:var(--accent-3);border-color:rgba(255,94,219,.35)" title="has a women photo">♀</span>' : ''}
                ${x.photos && x.photos.length ? `<span class="b">📸 ${x.photos.length}</span>` : ''}
                ${Content.isLocal(table, x.id) ? '<span class="b lime">local edit</span>' : ''}
              </div>
              <p class="desc">${facts(table, x)}</p>
              <span class="more">✏️ Open & replace →</span>
            </div>
            <button class="mg-card-del" data-mg-del="${table}~${UI.esc(x.id)}" title="Delete this card">🗑️</button>
          </div>`).join('') || UI.empty(t.icon, 'No cards yet', 'Create the first one.')}
      </div>
      <div class="note mt"><b>How saving works.</b> Changes apply instantly in this browser and survive reloads.
      To make them permanent for everyone, download the CSV and save it into <b>data/</b>. Uploaded photos are stored
      in the browser — for a permanent photo put the file in <b>${t.imgDir || 'assets/images/'}</b> and use its path (docs/guides/images-guide.md).</div>`;
  }

  function confirmDelete(table, id) {
    const x = (Content.TABLES[table].target() || []).find(r => r.id === id);
    window.openModal(`<h2 style="font-size:21px">Delete “${UI.esc(x ? dName(x) : id)}”?</h2>
      <p class="small mt">It disappears from the app immediately. If the row also exists in ${Content.TABLES[table].file},
      download the CSV afterwards and commit it — otherwise the row returns when this browser's data is cleared.</p>
      <div class="row"><button class="btn btn-ghost" style="flex:1" onclick="window.closeModal()">Cancel</button>
      <button class="btn btn-primary" style="flex:1" id="mgDelGo">Delete</button></div>`, {
      onMount: (r) => r.querySelector('#mgDelGo').addEventListener('click', () => {
        Content.remove(table, id);
        window.closeModal(); window.toast('🗑️', 'Deleted', `${id} removed.`);
      })
    });
  }

  /* ================= shared form helpers ================= */
  const F = {
    text: (id, label, val, ph = '') => `<label class="field"><span>${label}</span><input class="inp" id="${id}" value="${UI.esc(val ?? '')}" placeholder="${UI.esc(ph)}"></label>`,
    num: (id, label, val) => `<label class="field"><span>${label}</span><input class="inp" id="${id}" type="number" step="any" value="${UI.esc(val ?? '')}"></label>`,
    area: (id, label, val, rows = 3, ph = '') => `<label class="field"><span>${label}</span><textarea class="inp" id="${id}" rows="${rows}" placeholder="${UI.esc(ph)}">${UI.esc(val ?? '')}</textarea></label>`,
    sel: (id, label, val, opts) => `<label class="field"><span>${label}</span><select class="inp" id="${id}">
      ${opts.map(o => `<option value="${UI.esc(o)}"${String(o) === String(val) ? ' selected' : ''}>${UI.esc(o)}</option>`).join('')}</select></label>`,
  };
  const v = (r, id) => r.querySelector('#' + id) ? r.querySelector('#' + id).value.trim() : '';
  /** textarea: one item per line -> "a | b | c" for the CSV cell */
  const pipe = (s) => String(s || '').split('\n').map(x => x.trim()).filter(Boolean).join(' | ');
  const unpipe = (s) => String(s || '').split('|').map(x => x.trim()).filter(Boolean).join('\n');

  /* ---------- image slots: path OR upload, any number per form ------------
   * One slot = one photo. Programmes and exercises get three slots
   * (default / men / women); the default is enough — variants are optional
   * and the app falls back to the default automatically.
   * ---------------------------------------------------------------------- */
  function imgField(key, label, cur, dir, hint) {
    const isData = (cur || '').startsWith('data:');
    imgData[key] = isData ? cur : null;
    return `<div class="field">
      <div class="imgdrop">
        <div class="imgprev" id="mgPrev_${key}">${cur ? `<img src="${UI.esc(cur)}" onerror="this.remove()">` : '<span>🖼️</span>'}</div>
        <div style="flex:1">
          <span style="display:block;color:var(--muted);font-size:13px;font-weight:500;margin-bottom:6px">${label}</span>
          <input class="inp" id="mgPath_${key}" placeholder="${dir}${hint}" value="${isData ? '' : UI.esc(cur || '')}">
          <div class="inline mt">
            <label class="btn btn-sm btn-ghost">📤 Upload<input type="file" data-imgfile="${key}" accept="image/*" style="display:none"></label>
            <span class="tiny" id="mgNote_${key}">${isData ? 'uploaded photo (stored in this browser)' : ''}</span>
          </div>
        </div>
      </div></div>`;
  }

  /** Default + men + women, one folder, suffix naming — see docs/guides/images-guide.md. */
  function imgTrio(raw, dir, idHint) {
    return `
      ${imgField('main', 'Photo — everyone (the default)', raw.image, dir, `${idHint}.jpg`)}
      ${imgField('m', 'Photo — men (optional, falls back to the default)', raw.image_m, dir, `${idHint}_m.jpg`)}
      ${imgField('f', 'Photo — women (optional, falls back to the default)', raw.image_f, dir, `${idHint}_f.jpg`)}
      <p class="tiny" style="margin:-6px 0 12px">All three live in the same folder — <b>${dir}</b> — just with
      <b>_m</b> / <b>_f</b> at the end of the name. Members see the variant matching their profile; everyone else sees the default.</p>`;
  }

  function wireImgFields(r) {
    r.querySelectorAll('[data-imgfile]').forEach((file) => {
      const key = file.dataset.imgfile;
      file.addEventListener('change', () => {
        const f = file.files[0]; if (!f) return;
        const reader = new FileReader();
        reader.onload = () => {
          const img = new Image();
          img.onload = () => {
            const scale = Math.min(1, 900 / img.width);
            const cv = document.createElement('canvas');
            cv.width = Math.round(img.width * scale); cv.height = Math.round(img.height * scale);
            cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
            imgData[key] = cv.toDataURL('image/jpeg', 0.82);
            r.querySelector('#mgPrev_' + key).innerHTML = `<img src="${imgData[key]}">`;
            r.querySelector('#mgPath_' + key).value = '';
            r.querySelector('#mgNote_' + key).textContent = 'uploaded photo (stored in this browser)';
          };
          img.src = reader.result;
        };
        reader.readAsDataURL(f);
      });
      const path = r.querySelector('#mgPath_' + key);
      path.addEventListener('input', () => {
        imgData[key] = null;
        r.querySelector('#mgPrev_' + key).innerHTML = path.value.trim()
          ? `<img src="${UI.esc(path.value.trim())}" onerror="this.remove()">` : '<span>🖼️</span>';
        r.querySelector('#mgNote_' + key).textContent = '';
      });
    });
  }
  const imgValue = (r, key = 'main') => imgData[key] || v(r, 'mgPath_' + key);

  /* ---------- demonstration sequence (exercises): ≥3 photos per task ---------- */
  let seqState = [];

  function paintSeq(r) {
    const host = r.querySelector('#seqEditor'); if (!host) return;
    host.innerHTML = `
      <div class="seq-list">
        ${seqState.map((s, i) => `
          <div class="seq-item">
            <span class="seq-n">${i + 1}</span>
            <img src="${UI.esc(s)}" onerror="this.style.opacity=.25">
            <button class="x-btn" data-seq-del="${i}" title="Remove">✕</button>
          </div>`).join('') || '<p class="tiny">No photos yet — aim for at least 3: start, movement, finish.</p>'}
      </div>
      <div class="inline mt" style="gap:8px">
        <input class="inp" id="seqPath" placeholder="assets/images/exercises/name_2.jpg" style="flex:1">
        <button class="btn btn-sm btn-ghost" id="seqAddPath">＋ Add path</button>
        <label class="btn btn-sm btn-ghost">📤 Upload<input type="file" id="seqFile" accept="image/*" style="display:none"></label>
      </div>
      <p class="tiny mt">${seqState.length < 3 ? `⚠️ ${seqState.length} of 3 — a task should have at least three photos so the demonstration can play.` : `✅ ${seqState.length} photos — the demonstration will loop through them.`}
      Files use the <b>_2 / _3</b> suffix in the same folder; <code>node scripts/get-images.js</code> fetches them automatically.</p>`;
    host.querySelectorAll('[data-seq-del]').forEach(b =>
      b.addEventListener('click', () => { seqState.splice(+b.dataset.seqDel, 1); paintSeq(r); }));
    host.querySelector('#seqAddPath').addEventListener('click', () => {
      const p = host.querySelector('#seqPath').value.trim();
      if (p) { seqState.push(p); paintSeq(r); }
    });
    host.querySelector('#seqFile').addEventListener('change', () => {
      const f = host.querySelector('#seqFile').files[0]; if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const scale = Math.min(1, 900 / img.width);
          const cv = document.createElement('canvas');
          cv.width = Math.round(img.width * scale); cv.height = Math.round(img.height * scale);
          cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
          seqState.push(cv.toDataURL('image/jpeg', 0.82));
          paintSeq(r);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(f);
    });
  }

  /* ---------- list-row editors (recipe ingredients & method steps) ----------
   * Each ingredient and each cooking step is its own object/row — not a blob
   * of text. Stored pipe-joined, so the CSV format is unchanged. */
  let listState = { ing: [], steps: [] };

  function paintRows(r, key, hostSel, addLabel, ph) {
    const host = r.querySelector(hostSel); if (!host) return;
    host.innerHTML = listState[key].map((s, i) => `
      <div class="bk-item">
        <span class="bk-ic">${key === 'steps' ? (i + 1) + '.' : '🛒'}</span>
        <input class="inp" data-lr="${key}~${i}" value="${UI.esc(s)}" placeholder="${ph}">
        <button class="x-btn" data-lr-del="${key}~${i}" title="Remove">✕</button>
      </div>`).join('') +
      `<button class="btn btn-sm btn-ghost mt" data-lr-add="${key}">＋ ${addLabel}</button>`;
    host.querySelectorAll('[data-lr]').forEach(inp => inp.addEventListener('input', () => {
      const [k, i] = inp.dataset.lr.split('~'); listState[k][+i] = inp.value;
    }));
    host.querySelectorAll('[data-lr-del]').forEach(b => b.addEventListener('click', () => {
      const [k, i] = b.dataset.lrDel.split('~'); listState[k].splice(+i, 1); paintRows(r, key, hostSel, addLabel, ph);
    }));
    host.querySelector('[data-lr-add]').addEventListener('click', () => {
      listState[key].push(''); paintRows(r, key, hostSel, addLabel, ph);
    });
  }

  /* ================= block / task editor (programmes) ======================
   * A programme is blocks of TASKS. Each task is a row: pick one from the
   * exercise library (photo + coaching notes come along) or write free text
   * ("40 seconds work / 20 seconds rest"). Stored as the same
   * "Title :: a | b" lines the CSV uses, so nothing else changes.
   * ======================================================================= */
  let blocksState = [];

  const parseBlocksRaw = (raw) => String(raw || '').split(/\n+/).map(s => s.trim()).filter(Boolean).map(line => {
    const i = line.indexOf('::');
    return {
      title: (i >= 0 ? line.slice(0, i) : line).trim(),
      items: (i >= 0 ? line.slice(i + 2) : '').split('|').map(s => s.trim()).filter(Boolean),
    };
  }).filter(b => b.title);

  const serializeBlocks = () => blocksState
    .filter(b => b.title.trim())
    .map(b => `${b.title.trim()} :: ${b.items.map(s => s.trim()).filter(Boolean).join(' | ')}`)
    .join('\n');

  function paintBlocks(r) {
    const host = r.querySelector('#bkEditor'); if (!host) return;
    const lib = (Content.TABLES.exercises.target() || []).slice().sort((a, b) => a.name.localeCompare(b.name));
    host.innerHTML = blocksState.map((b, bi) => `
      <div class="bk" data-bi="${bi}">
        <div class="bk-head">
          <input class="inp" data-bk-title="${bi}" value="${UI.esc(b.title)}" placeholder="Block title — e.g. Warm-up (5 min)">
          <button class="btn btn-sm btn-ghost danger" data-bk-del="${bi}" title="Remove block">🗑️</button>
        </div>
        ${b.items.map((it, ii) => {
          const t = Content.findTask(it);
          return `
          <div class="bk-item">
            <span class="bk-ic">${t ? t.emoji : '📌'}</span>
            <input class="inp" data-bk-item="${bi}~${ii}" value="${UI.esc(it)}">
            ${t ? `<span class="b lime" title="linked to the task library">library</span>` : '<span class="b" title="free text — no photo or coaching notes">text</span>'}
            <button class="x-btn" data-bk-item-del="${bi}~${ii}" title="Remove task">✕</button>
          </div>`;
        }).join('')}
        <div class="inline mt" style="gap:8px">
          <select class="inp" data-bk-pick="${bi}" style="width:auto;flex:1">
            <option value="">＋ Add a task from the library…</option>
            ${lib.map(e => `<option value="${UI.esc(e.name)}">${e.emoji} ${UI.esc(e.name)}</option>`).join('')}
          </select>
          <button class="btn btn-sm btn-ghost" data-bk-line="${bi}">＋ Text line</button>
        </div>
      </div>`).join('') + `
      <button class="btn btn-sm btn-ghost mt" id="bkAdd" style="width:100%">＋ Add a block</button>`;

    // inputs write straight back into state, so a structural repaint never loses typing
    host.querySelectorAll('[data-bk-title]').forEach(inp =>
      inp.addEventListener('input', () => { blocksState[+inp.dataset.bkTitle].title = inp.value; }));
    host.querySelectorAll('[data-bk-item]').forEach(inp =>
      inp.addEventListener('input', () => {
        const [bi, ii] = inp.dataset.bkItem.split('~').map(Number);
        blocksState[bi].items[ii] = inp.value;
      }));
    host.querySelectorAll('[data-bk-del]').forEach(btn =>
      btn.addEventListener('click', () => { blocksState.splice(+btn.dataset.bkDel, 1); paintBlocks(r); }));
    host.querySelectorAll('[data-bk-item-del]').forEach(btn =>
      btn.addEventListener('click', () => {
        const [bi, ii] = btn.dataset.bkItemDel.split('~').map(Number);
        blocksState[bi].items.splice(ii, 1); paintBlocks(r);
      }));
    host.querySelectorAll('[data-bk-pick]').forEach(sel =>
      sel.addEventListener('change', () => {
        if (!sel.value) return;
        blocksState[+sel.dataset.bkPick].items.push(sel.value + ' – 3 x 10');
        paintBlocks(r);
      }));
    host.querySelectorAll('[data-bk-line]').forEach(btn =>
      btn.addEventListener('click', () => { blocksState[+btn.dataset.bkLine].items.push(''); paintBlocks(r); }));
    const add = host.querySelector('#bkAdd');
    if (add) add.addEventListener('click', () => { blocksState.push({ title: '', items: [] }); paintBlocks(r); });
  }

  /* ================= content forms ================= */
  function openForm(table, id, role) {
    imgData = {};                              // fresh slots for this form
    const t = Content.TABLES[table];
    const item = id ? (t.target() || []).find(x => x.id === id) : null;
    const raw = item ? Content.toRaw(table, item) : {};
    const isNew = !item;
    const title = `${isNew ? 'New' : 'Edit'} ${t.label.replace(/s$/, '').toLowerCase()}`;

    const forms = {
      programmes: () => `
        <div class="f2">${F.text('fName', 'Name', raw.name)}${F.text('fEmoji', 'Emoji', raw.emoji, '🏋️')}</div>
        ${imgTrio(raw, t.imgDir, id || 'w9')}
        <div class="f2">
          ${F.sel('fLevel', 'Level', raw.level || 'Beginner', ['Beginner', 'Intermediate', 'Advanced', 'All levels'])}
          ${F.sel('fPlace', 'Place', raw.place || 'Home', ['Home', 'Gym', 'Outdoor'])}
        </div>
        <div class="f2">${F.num('fDays', 'Sessions / week', raw.days ?? 3)}${F.num('fWeeks', 'Weeks', raw.weeks ?? 4)}</div>
        <div class="f2">${F.text('fGoal', 'Goal', raw.goal, 'Build muscle')}${F.text('fEquip', 'Equipment', raw.equip, 'None')}</div>
        ${F.area('fDesc', 'Description', raw.desc, 2)}
        <div class="field"><span>The tasks — every line a member ticks off. Pick from the library (photos + coaching notes come along) or write free text.</span>
          <div id="bkEditor"></div>
        </div>
        ${F.area('fTips', 'Coach tips — one per line', unpipe(raw.tips), 3)}`,
      recipes: () => `
        <div class="f2">${F.text('fName', 'Name', raw.name)}${F.text('fEmoji', 'Emoji', raw.emoji, '🍽️')}</div>
        ${imgField('main', 'Photo', raw.image, t.imgDir, (id || 'r27') + '.jpg')}
        <div class="f2">
          ${F.sel('fCat', 'Category', raw.cat || 'Lunch', ['Breakfast', 'Lunch', 'Dinner', 'Snack', 'Smoothie'])}
          ${F.num('fMin', 'Minutes to cook', raw.minutes ?? 15)}
        </div>
        <div class="f2">${F.num('fKcal', 'Calories (whole recipe)', raw.kcal)}${F.num('fP', 'Protein (g)', raw.protein)}</div>
        <div class="f2">${F.num('fC', 'Carbs (g)', raw.carbs)}${F.num('fF', 'Fat (g)', raw.fat)}</div>
        ${F.area('fDesc', 'One-line description', raw.desc, 2)}
        <div class="field"><span>Ingredients — one object per row (amount + item together, e.g. “150g chicken breast”)</span>
          <div id="ingEditor"></div>
        </div>
        <div class="field"><span>How to cook — one step per row, in order</span>
          <div id="stepEditor"></div>
        </div>
        ${F.text('fTags', 'Tags (separate with |)', raw.tags, 'high-protein | quick')}`,
      foods: () => `
        <div class="f2">${F.text('fName', 'Name', raw.name)}${F.text('fEmoji', 'Emoji', raw.emoji, '🍽️')}</div>
        <div class="f2">${F.text('fAlt', 'Other spellings', raw.alt, 'plov, палов')}${F.sel('fCat', 'Category', raw.cat || 'intl', ['uz', 'intl'])}</div>
        <p class="tiny" style="margin:-4px 0 10px">All numbers are <b>per 100 g</b>.</p>
        <div class="f2">${F.num('fKcal', 'kcal /100g', raw.kcal)}${F.num('fP', 'Protein /100g', raw.protein)}</div>
        <div class="f2">${F.num('fC', 'Carbs /100g', raw.carbs)}${F.num('fF', 'Fat /100g', raw.fat)}</div>
        ${F.num('fFib', 'Fibre /100g', raw.fibre)}
        ${F.area('fPort', 'Portions — one per line:  name:grams  (add :d for the default)', unpipe(raw.portions), 3, 'Standard serving:350:d')}
        ${F.area('fVar', 'Variants — one per line:  name:multiplier', unpipe(raw.variants), 2, 'Homemade:1\nRestaurant:1.2')}`,
      venues: () => `
        <div class="f2">${F.text('fName', 'Name', raw.name)}${F.text('fEmoji', 'Emoji', raw.emoji, '🏋️')}</div>
        ${imgField('main', 'Photo', raw.image, t.imgDir, (id || 'g7') + '.jpg')}
        <div class="f2">${F.text('fDistrict', 'District', raw.district, 'Yunusobod')}${F.text('fHours', 'Opening hours', raw.hours, '06:00 – 24:00')}</div>
        <div class="f2">${F.num('fRating', 'Rating (0–5)', raw.rating)}${F.num('fReviews', 'Number of reviews', raw.reviews)}</div>
        <div class="f2">${F.num('fPrice', 'Price from (so‘m / month)', raw.price_from)}${F.text('fTrial', 'Trial offer', raw.trial, 'Free 1-day pass')}</div>
        <div class="f2">${F.sel('fVerified', 'Verified', raw.verified || 'FALSE', ['TRUE', 'FALSE'])}${F.sel('fSponsored', 'Sponsored listing', raw.sponsored || 'FALSE', ['TRUE', 'FALSE'])}</div>
        ${F.area('fActivities', 'Activities — one per line', unpipe(raw.activities), 2, 'Gym\nCross-training\nSauna')}
        ${F.area('fFacilities', 'Facilities — one per line', unpipe(raw.facilities), 2)}
        ${F.area('fEquip2', 'Equipment — one per line', unpipe(raw.equipment), 2)}
        ${F.area('fTrainers', 'Trainers — one per line:  Name (languages)', unpipe(raw.trainers), 2)}
        ${F.text('fCancel', 'Cancellation policy', raw.cancel)}`,
      tracks: () => `
        <div class="f2">${F.text('fName', 'Title', raw.title)}${F.text('fEmoji', 'Emoji', raw.emoji, '📚')}</div>
        ${F.area('fDesc', 'What this track covers', raw.desc, 2)}`,
      lessons: () => `
        <div class="f2">${F.text('fName', 'Title', raw.title)}
          <label class="field"><span>Learning track</span><select class="inp" id="fTrack">
            ${(Content.TABLES.tracks.target() || []).map(tr => `<option value="${UI.esc(tr.id)}"${raw.track === tr.id ? ' selected' : ''}>${tr.emoji} ${UI.esc(tr.title)}</option>`).join('')}
          </select></label></div>
        ${F.num('fMin', 'Minutes to read', raw.minutes ?? 3)}
        ${F.area('fBody', 'The lesson — plain language, 3 minutes of reading', raw.body, 6)}
        ${F.area('fWhy', 'Why it matters (one sentence)', raw.why, 2)}
        <div class="f2">${F.area('fMyth', 'Myth', raw.myth, 3)}${F.area('fFact', 'Fact', raw.fact, 3)}</div>
        <div class="f2">${F.text('fAction', 'One action to take today', raw.action)}${F.text('fHabit', 'Habit to build', raw.habit)}</div>
        ${F.area('fSources', 'Sources — one per line', unpipe(raw.sources), 2)}
        <div class="f2">${F.text('fReview', 'Review label', raw.review, 'Reviewed by a dietitian')}${F.text('fReviewed', 'Reviewed on', raw.reviewed, '2026-05')}</div>
        ${F.sel('fWarning', 'Safety-sensitive topic (shows a caution banner)', raw.warning ? 'TRUE' : 'FALSE', ['FALSE', 'TRUE'])}`,
      challenges: () => `
        <div class="f2">${F.text('fName', 'Title', raw.title)}${F.text('fEmoji', 'Emoji', raw.emoji, '🏆')}</div>
        <div class="f2">${F.sel('fMetric', 'Metric (what is counted)', raw.metric || 'steps', ['steps', 'workouts', 'logging', 'water', 'minutes', 'checkins'])}${F.sel('fTeam', 'Team challenge', raw.team || 'FALSE', ['FALSE', 'TRUE'])}</div>
        <div class="f2">${F.num('fDays', 'Length (days)', raw.days ?? 30)}${F.num('fJoined', 'Members joined', raw.joined ?? 0)}</div>
        ${F.text('fReward', 'Reward', raw.reward, 'FitMove badge + a partner-studio class')}
        ${F.text('fSponsor', 'Sponsor (optional)', raw.sponsor)}
        ${F.area('fRules', 'Rules — keep them fair and anti-cheat', raw.rules, 3)}`,
      exercises: () => `
        <div class="f2">${F.text('fName', 'Name', raw.name)}${F.text('fEmoji', 'Emoji', raw.emoji, '🏋️')}</div>
        ${imgTrio(raw, t.imgDir, id || 'my_exercise')}
        <div class="field"><span>Demonstration sequence — at least 3 photos (start → movement → finish); the exercise page loops through them</span>
          <div id="seqEditor"></div>
        </div>
        <div class="f2">${F.text('fMuscles', 'Muscles (separate with |)', raw.muscles, 'Quads | Glutes | Core')}${F.sel('fLevel', 'Level', raw.level || 'Beginner', ['Beginner', 'Intermediate', 'Advanced'])}</div>
        ${F.text('fEquip', 'Equipment', raw.equip, 'None')}
        ${F.area('fHow', 'How to do it — one step per line', unpipe(raw.how), 4)}
        ${F.area('fMist', 'Common mistakes — one per line', unpipe(raw.mistakes), 3)}
        <div class="f2">${F.text('fEasier', 'Easier version', raw.easier)}${F.text('fHarder', 'Harder version', raw.harder)}</div>
        <div class="f2">${F.text('fHome', 'No-gym version', raw.home)}${F.text('fAvoid', 'Avoid if (safety!)', raw.avoid, '—')}</div>
        ${F.area('fAdapt', 'Audience guidance — one per line:  tag: advice.  Tags: 50+, under-30, higher-weight, lower-weight, women, men, everyone', unpipe(raw.adapt), 4,
          '50+: Step side to side instead of jumping\nhigher-weight: Hold a chair for balance, halve the reps\nlower-weight: Focus on form, add reps before weight')}
        <p class="tiny" style="margin:-8px 0 12px">Members see only the lines matching their own profile (age, weight, gender) as a 💡 hint on the task.</p>`,
    };

    const canPersonalize = table === 'programmes' && !isNew && !raw.member_id;
    window.openModal(`<h2 style="font-size:22px">${t.icon} ${title}</h2>
      ${isNew ? '' : `<p class="tiny mt">id: <span class="mono">${UI.esc(id)}</span>${raw.member_id ? ` · 👤 personalized for <span class="mono">${UI.esc(raw.member_id)}</span>` : ''}</p>`}
      <div class="mt">${forms[table]()}</div>
      <div class="row">
        ${canPersonalize ? '<button class="btn btn-ghost" id="fPersonalize" style="flex:1" title="Copy this programme for one member, then remove the tasks they must not do">👤 Personalize for a member…</button>' : ''}
        <button class="btn btn-primary" id="fSave" style="flex:2">${isNew ? 'Create' : 'Save changes'}</button>
      </div>`, {
      wide: true,
      onMount: (r) => {
        wireImgFields(r);
        if (table === 'programmes') { blocksState = parseBlocksRaw(raw.blocks_raw); paintBlocks(r); }
        if (table === 'exercises') {
          seqState = String(raw.photos || '').split('|').map(s => s.trim()).filter(Boolean);
          paintSeq(r);
        }
        if (table === 'recipes') {
          listState = {
            ing: String(raw.ingredients || '').split('|').map(s => s.trim()).filter(Boolean),
            steps: String(raw.steps || '').split('|').map(s => s.trim()).filter(Boolean),
          };
          paintRows(r, 'ing', '#ingEditor', 'Add an ingredient', '150g chicken breast');
          paintRows(r, 'steps', '#stepEditor', 'Add a step', 'Grill the chicken until cooked through.');
        }

        const buildRow = (rowId, extra = {}) => {
          const name = v(r, 'fName');
          const rows = {
            programmes: () => ({
              id: rowId, name, emoji: v(r, 'fEmoji') || '🏋️', image: imgValue(r),
              image_m: imgValue(r, 'm'), image_f: imgValue(r, 'f'),
              level: v(r, 'fLevel'), place: v(r, 'fPlace'), days: v(r, 'fDays') || 3, weeks: v(r, 'fWeeks') || 4,
              goal: v(r, 'fGoal'), equip: v(r, 'fEquip') || 'None', desc: v(r, 'fDesc'),
              tips: pipe(v(r, 'fTips')), blocks_raw: serializeBlocks(),
              member_id: raw.member_id || '',
            }),
            recipes: () => ({
              id: rowId, name, cat: v(r, 'fCat'), emoji: v(r, 'fEmoji') || '🍽️', image: imgValue(r),
              kcal: v(r, 'fKcal') || 0, protein: v(r, 'fP') || 0, carbs: v(r, 'fC') || 0, fat: v(r, 'fF') || 0,
              minutes: v(r, 'fMin') || 10, desc: v(r, 'fDesc'),
              ingredients: listState.ing.map(s => s.trim()).filter(Boolean).join(' | '),
              steps: listState.steps.map(s => s.trim()).filter(Boolean).join(' | '),
              tags: v(r, 'fTags'),
            }),
            foods: () => ({
              id: rowId, name, alt: v(r, 'fAlt'), emoji: v(r, 'fEmoji') || '🍽️', cat: v(r, 'fCat'),
              kcal: v(r, 'fKcal') || 0, protein: v(r, 'fP') || 0, carbs: v(r, 'fC') || 0, fat: v(r, 'fF') || 0,
              fibre: v(r, 'fFib') || 0, portions: pipe(v(r, 'fPort')), variants: pipe(v(r, 'fVar')),
            }),
            exercises: () => ({
              id: rowId, name, emoji: v(r, 'fEmoji') || '🏋️', image: imgValue(r),
              image_m: imgValue(r, 'm'), image_f: imgValue(r, 'f'),
              muscles: v(r, 'fMuscles'), equip: v(r, 'fEquip') || 'None', level: v(r, 'fLevel'),
              how: pipe(v(r, 'fHow')), mistakes: pipe(v(r, 'fMist')),
              easier: v(r, 'fEasier'), harder: v(r, 'fHarder'), home: v(r, 'fHome'), avoid: v(r, 'fAvoid') || '—',
              adapt: pipe(v(r, 'fAdapt')), photos: seqState.join(' | '),
            }),
            venues: () => ({
              id: rowId, name, emoji: v(r, 'fEmoji') || '🏋️', image: imgValue(r),
              district: v(r, 'fDistrict'), rating: v(r, 'fRating') || 0, reviews: v(r, 'fReviews') || 0,
              price_from: v(r, 'fPrice') || 0, verified: v(r, 'fVerified'), sponsored: v(r, 'fSponsored'),
              trial: v(r, 'fTrial'), activities: pipe(v(r, 'fActivities')), facilities: pipe(v(r, 'fFacilities')),
              hours: v(r, 'fHours'), equipment: pipe(v(r, 'fEquip2')), trainers: pipe(v(r, 'fTrainers')),
              cancel: v(r, 'fCancel'),
            }),
            tracks: () => ({ id: rowId, title: name, emoji: v(r, 'fEmoji') || '📚', desc: v(r, 'fDesc') }),
            lessons: () => ({
              id: rowId, track: v(r, 'fTrack'), title: name, minutes: v(r, 'fMin') || 3,
              body: v(r, 'fBody'), why: v(r, 'fWhy'), myth: v(r, 'fMyth'), fact: v(r, 'fFact'),
              action: v(r, 'fAction'), habit: v(r, 'fHabit'), sources: pipe(v(r, 'fSources')),
              review: v(r, 'fReview'), reviewed: v(r, 'fReviewed'),
              warning: v(r, 'fWarning') === 'TRUE' ? 'TRUE' : '',
            }),
            challenges: () => ({
              id: rowId, title: name, emoji: v(r, 'fEmoji') || '🏆', metric: v(r, 'fMetric'),
              team: v(r, 'fTeam'), days: v(r, 'fDays') || 30, joined: v(r, 'fJoined') || 0,
              reward: v(r, 'fReward'), sponsor: v(r, 'fSponsor'), rules: v(r, 'fRules'),
            }),
          };
          return Object.assign(rows[table](), extra);
        };

        r.querySelector('#fSave').addEventListener('click', () => {
          const name = v(r, 'fName');
          if (!name) return window.toast('⚠️', 'Name required', '');
          if (!Content.upsert(table, buildRow(id || Content.nextId(table, name)))) return;
          window.closeModal();
          window.toast('✅', isNew ? 'Created' : 'Saved', `${name} is live in the app now.`);
        });

        const pers = r.querySelector('#fPersonalize');
        if (pers) pers.addEventListener('click', async () => {
          const membersList = await Content.members();
          if (!membersList.length) return window.toast('⚠️', 'No members found', '');
          window.openModal(`<h2 style="font-size:22px">👤 Personalize “${UI.esc(raw.name)}”</h2>
            <p class="small mt">This makes a <b>copy of the programme for one member</b>. Then simply
            remove the tasks they must not do (back pain, knees, …) and adjust the rest — the general
            programme stays untouched, and only that member sees the copy.</p>
            <label class="field mt"><span>Member</span><select class="inp" id="pzMember">
              ${membersList.map(m => `<option value="${UI.esc(m.memberId)}~${UI.esc(m.name)}">${UI.esc(m.name)} — ${UI.esc(m.email)}</option>`).join('')}
            </select></label>
            <button class="btn btn-primary" id="pzGo" style="width:100%">Create the personal copy</button>`, {
            onMount: (r2) => r2.querySelector('#pzGo').addEventListener('click', () => {
              const [memberId, memberName] = r2.querySelector('#pzMember').value.split('~');
              const base = Content.toRaw('programmes', (Content.TABLES.programmes.target() || []).find(x => x.id === id));
              const copy = Object.assign({}, base, {
                id: Content.nextId('programmes', ''),
                name: `${base.name} · ${memberName}`,
                member_id: memberId,
              });
              if (!Content.upsert('programmes', copy)) return;
              window.toast('👤', 'Personal copy created', `Now remove the tasks ${memberName} should skip.`);
              openForm('programmes', copy.id, role);
            })
          });
        });
      }
    });
  }

  /* ================= member tasks ================= */
  function tasksList() {
    const list = Content.tasks().slice().reverse();
    const TYPE_IC = { workout: '🏋️', nutrition: '🥗', habit: '🌱', other: '📌' };
    return `
      <div class="between mg-bar">
        <button class="btn btn-sm btn-primary" data-mg-task-add>＋ Assign a task</button>
        <span class="tiny">${list.length} task${list.length === 1 ? '' : 's'} · <b>click a task to open & edit</b> · members tick them off on Today</span>
      </div>
      <div class="mg-list">
        ${list.map(t => {
          const doneN = Object.keys(t.done || {}).length;
          return `
          <div class="mg-row click" data-mg-task-open="${t.id}" title="Open & edit">
            <span class="mg-thumb emo">${TYPE_IC[t.type] || '📌'}</span>
            <div class="tx">
              <b>${UI.esc(t.title)}</b>
              <span>for <b>${t.member === 'all' ? 'all members' : UI.esc(t.memberName || t.member)}</b>
                ${t.due ? ` · due ${D.short(t.due)}` : ''} ${t.note ? ` · ${UI.esc(t.note)}` : ''}</span>
            </div>
            <span class="b ${doneN ? 'ok' : ''}">${doneN} done</span>
            <span class="mg-go">✏️ open</span>
            <div class="acts">
              <button class="btn btn-sm btn-ghost danger" data-mg-task-del="${t.id}" title="Delete">🗑️</button>
            </div>
          </div>`;
        }).join('') || UI.empty('📋', 'No tasks yet', 'Assign a training, a meal to try, or a habit to a member.')}
      </div>`;
  }

  async function taskForm(id, role) {
    const t = id ? Content.taskById(id) : null;
    const membersList = await Content.members();
    const progs = (Content.TABLES.programmes.target() || []);
    const recs = (Content.TABLES.recipes.target() || []);
    const who = Auth.current() || {};

    window.openModal(`<h2 style="font-size:22px">📋 ${t ? 'Edit task' : 'Assign a task'}</h2>
      <div class="mt">
        <label class="field"><span>Member</span><select class="inp" id="tMember">
          <option value="all"${t && t.member === 'all' ? ' selected' : ''}>🌍 All members</option>
          ${membersList.map(m => `<option value="${UI.esc(m.memberId)}"${t && t.member === m.memberId ? ' selected' : ''}>${UI.esc(m.name)} — ${UI.esc(m.email)}</option>`).join('')}
        </select></label>
        ${F.text('tTitle', 'Task', t ? t.title : '', 'e.g. Complete 3 sessions of Foundation this week')}
        ${F.sel('tType', 'Type', t ? t.type : 'workout', ['workout', 'nutrition', 'habit', 'other'])}
        <label class="field"><span>Attach (optional)</span><select class="inp" id="tLink">
          <option value="">— nothing —</option>
          <optgroup label="Programmes">${progs.map(p => `<option value="${p.id}"${t && t.link === p.id ? ' selected' : ''}>🏋️ ${UI.esc(p.name)}</option>`).join('')}</optgroup>
          <optgroup label="Recipes">${recs.map(p => `<option value="${p.id}"${t && t.link === p.id ? ' selected' : ''}>🥗 ${UI.esc(p.name)}</option>`).join('')}</optgroup>
        </select></label>
        <label class="field"><span>Due date (optional)</span><input class="inp" id="tDue" type="date" value="${t && t.due ? t.due : ''}"></label>
        ${F.area('tNote', 'Note to the member (optional)', t ? t.note : '', 2, 'Why this task, and what good looks like')}
      </div>
      <button class="btn btn-primary" id="tSave" style="width:100%">${t ? 'Save' : 'Assign task'}</button>`, {
      onMount: (r) => r.querySelector('#tSave').addEventListener('click', () => {
        const title = v(r, 'tTitle');
        if (!title) return window.toast('⚠️', 'Task text required', '');
        const memberId = v(r, 'tMember');
        const m = membersList.find(x => x.memberId === memberId);
        Content.taskUpsert({
          id: t ? t.id : undefined,
          member: memberId, memberName: m ? m.name : '',
          title, type: v(r, 'tType'), link: v(r, 'tLink'), due: v(r, 'tDue'), note: v(r, 'tNote'),
          createdBy: who.name || role,
        });
        window.closeModal(); App.refreshAll();
        window.toast('📨', t ? 'Task updated' : 'Task assigned', memberId === 'all' ? 'Every member sees it on Today.' : `${m ? m.name : memberId} sees it on Today.`);
      })
    });
  }

  /* ================= team (admin) ================= */
  async function teamRefresh(root) {
    const host = (root && root.querySelector ? root.querySelector('#mgBody') : null) || document.getElementById('mgBody');
    if (!host || sub !== 'team') return;
    const list = await Content.people();
    const ROLE_B = { admin: 'warn', instructor: 'info', ops: '', member: 'ok' };
    host.innerHTML = `
      <div class="between mg-bar">
        <div class="inline">
          <button class="btn btn-sm btn-primary" data-mg-person-add>＋ Add instructor / staff</button>
          <button class="btn btn-sm btn-ghost" data-mg-users-csv>📥 Download users.csv</button>
        </div>
        <span class="tiny">${list.length} accounts · <b>click a row to open & edit</b> · seeded rows live in data/users.csv</span>
      </div>
      <div class="tw"><table class="t">
        <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Member ID</th><th>Status</th><th>Source</th><th></th></tr></thead>
        <tbody>${list.map(u => `<tr class="click" data-mg-person-open="${UI.esc(u.user_id)}" title="Open & edit">
          <td><b>${UI.esc(u.name || '—')}</b></td>
          <td class="small">${UI.esc(u.email)}</td>
          <td>${UI.badge(u.role || 'member', ROLE_B[u.role] ?? '')}</td>
          <td class="mono">${UI.esc(u.member_id || '—')}</td>
          <td>${String(u.status || 'active') === 'active' ? UI.badge('active', 'ok') : UI.badge('disabled', 'bad')}</td>
          <td class="small">${UI.esc(u.from)}</td>
          <td class="nowrap">
            <button class="btn btn-sm btn-ghost danger" data-mg-person-del="${UI.esc(u.user_id)}" title="${u.from === 'local' ? 'Delete' : 'Disable'}">${u.from === 'local' ? '🗑️' : '🔒'}</button>
          </td>
        </tr>`).join('')}</tbody>
      </table></div>
      <div class="note mt"><b>How accounts work here.</b> New and edited accounts are stored in this browser and win over
      users.csv at sign-in. To make a change permanent (or to truly delete a seeded row), download users.csv and commit it
      to <b>data/</b>. Passwords are stored only as SHA-256 hashes — prototype-grade, see docs/guides/data-guide.md §6.</div>`;
  }

  async function personForm(userId) {
    const u = userId ? (await Content.people()).find(x => x.user_id === userId) : null;
    window.openModal(`<h2 style="font-size:22px">👥 ${u ? 'Edit account' : 'Add instructor / staff'}</h2>
      ${u ? `<p class="tiny mt">id: <span class="mono">${UI.esc(u.user_id)}</span> · source: ${UI.esc(u.from)}</p>` : ''}
      <div class="mt">
        ${F.text('pName', 'Full name', u ? u.name : '')}
        ${F.text('pEmail', 'Email (used to sign in)', u ? u.email : '', 'name@fitmove.uz')}
        ${F.sel('pRole', 'Role', u ? u.role : 'instructor', ['instructor', 'admin', 'ops', 'member'])}
        ${F.sel('pStatus', 'Status', u ? (u.status || 'active') : 'active', ['active', 'disabled'])}
        ${F.text('pPass', u ? 'New password (leave empty to keep current)' : 'Password (min 8, letters + numbers)', '')}
      </div>
      <button class="btn btn-primary" id="pSave" style="width:100%">${u ? 'Save changes' : 'Create account'}</button>`, {
      onMount: (r) => r.querySelector('#pSave').addEventListener('click', async () => {
        const name = v(r, 'pName'), email = v(r, 'pEmail').toLowerCase(), pass = v(r, 'pPass');
        if (name.length < 2) return window.toast('⚠️', 'Name required', '');
        if (!Auth.EMAIL_RE.test(email)) return window.toast('⚠️', 'Valid email required', '');
        if (!u && !pass) return window.toast('⚠️', 'Password required', 'New accounts need one to sign in.');
        if (pass) { const err = Auth.checkPassword(pass); if (err) return window.toast('⚠️', 'Weak password', err); }
        const existing = await Auth.findByEmail(email);
        if (existing && (!u || existing.user_id !== u.user_id))
          return window.toast('⚠️', 'Email already in use', 'Another account signs in with it.');
        await Content.savePerson({ user_id: u ? u.user_id : undefined, name, email, role: v(r, 'pRole'), status: v(r, 'pStatus') }, pass || null);
        window.closeModal();
        window.toast('✅', u ? 'Account updated' : 'Account created', u ? '' : `${name} can now sign in at login.html with ${email}.`);
        teamRefresh(document.getElementById('mgBody'));
      })
    });
  }

  return { html, wire, go: (s) => { sub = s; } };
})();

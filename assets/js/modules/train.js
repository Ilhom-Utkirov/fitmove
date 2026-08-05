/* ===== FitMove — Train: programme, workout logger, library, analytics =========
 * Spec: docs/spec/04-training.md
 * ============================================================================ */

const Train = (() => {
  let tab = 'today';
  let session = null, restTimer = null, restLeft = 0;

  function render() {
    const el = document.getElementById('view-train');
    if (!Store.data.profile.onboarded) { el.innerHTML = Plan.notReady(); Plan.wireNotReady(el); return; }

    el.innerHTML = `
      <div class="page-head">
        <div><h2>Train</h2><div class="sub">${WORKOUTS.find(w => w.id === Store.data.plan.programmeId)?.name || 'Your programme'} · ${Store.data.plan.trainingDays.map(i => D.DAYS[i]).join(', ')}</div></div>
        <div class="acts"><div class="seg" id="trTabs">
          <button data-t="today" class="${tab === 'today' ? 'on' : ''}">Today</button>
          <button data-t="history" class="${tab === 'history' ? 'on' : ''}">History</button>
          <button data-t="library" class="${tab === 'library' ? 'on' : ''}">Exercise library</button>
          <button data-t="stats" class="${tab === 'stats' ? 'on' : ''}">Progress</button>
          <button data-t="programmes" class="${tab === 'programmes' ? 'on' : ''}">Programmes</button>
        </div></div>
      </div>
      <div id="trBody">${tab === 'today' ? todayTab() : tab === 'history' ? historyTab() : tab === 'library' ? libraryTab() : tab === 'stats' ? statsTab() : programmesTab()}</div>`;

    UI.click(el, '#trTabs button', (b) => { tab = b.dataset.t; render(); });
    wireBody(el);
  }

  /* ---------------- today ---------------- */
  function todayTab() {
    const done = Calc.workoutOn(D.today());
    const isDay = Calc.isTrainingDay();
    const s = ExDB.sessionFor(Store.data.plan.programmeId, D.today());

    if (done) return `
      <div class="c hi">
        <span class="b ok">Completed</span>
        <h3 style="font-size:22px;margin-top:10px">${UI.esc(done.title)}</h3>
        <p class="small">${done.duration} minutes · RPE ${done.rpe || '—'} · ${done.exercises.length} exercises${done.pain ? ' · pain flagged' : ''}</p>
        <div class="rows mt">${done.exercises.map(e => `
          <div class="row-i"><span class="ic">🏋️</span>
            <div class="tx"><b>${UI.esc(e.name)}</b><span>${e.sets.filter(x => x.done).map(x => (x.w ? x.w + ' kg × ' : '') + x.r).join(' · ')}</span></div>
            <span class="rt">${e.sets.filter(x => x.done).length} sets</span></div>`).join('')}</div>
        <div class="inline mt2">
          <button class="btn btn-sm btn-ghost" id="trAgain">Log another session</button>
          <button class="btn btn-sm btn-ghost" data-nav="progress">See progress</button>
        </div>
      </div>
      ${weekStrip()}`;

    return `
      <div class="action">
        <span class="ic">${isDay ? '🏋️' : '🌿'}</span>
        <div class="tx">
          <span class="k">${isDay ? 'Today\'s session' : 'Rest day'}</span>
          <h3>${isDay ? UI.esc(s.title) : 'No session scheduled'}</h3>
          <p>${isDay ? `${s.items.length} exercises · about ${20 + s.items.length * 5} minutes · rest ${s.items[0].rest}s between sets`
                     : 'Recovery is part of the programme. A walk or 10 minutes of mobility is ideal.'}</p>
        </div>
        <button class="btn btn-primary" id="trStart">${isDay ? 'Start workout' : 'Train anyway'} →</button>
      </div>
      <div class="c mt2">
        <h4>Planned exercises</h4>
        <div class="rows">${s.items.map(it => {
          const ex = ExDB.byId(it.ex);
          return `<div class="row-i click" data-ex="${ex.id}">
            ${exPhoto(ex)}
            <div class="tx"><b>${UI.esc(ex.name)}</b><span>${ex.muscles.join(' · ')} · ${UI.esc(ex.equip)}</span></div>
            <span class="rt">${it.sets} × ${UI.esc(it.reps)}<br><span class="tiny">${prevText(ex.id)}</span></span>
          </div>`;
        }).join('')}</div>
      </div>
      ${weekStrip()}`;
  }

  /** A proper photo in list rows — not a small icon. Falls back to the emoji. */
  function exPhoto(ex, cls = '') {
    const img = UI.pickImg(ex);
    return img
      ? `<img class="ex-photo ${cls}" src="${UI.esc(img)}" alt="" loading="lazy"
           onerror="this.outerHTML='<span class=&quot;ex-photo emo ${cls}&quot;>${ex.emoji || '🏋️'}</span>'">`
      : `<span class="ex-photo emo ${cls}">${ex.emoji || '🏋️'}</span>`;
  }

  function weekStrip() {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = D.add(D.today(), -i);
      days.push({ d, w: Calc.workoutOn(d), planned: Store.data.plan.trainingDays.includes(D.dow(d)) });
    }
    return `<div class="c mt2"><h4>This week</h4><div class="grid g6" style="grid-template-columns:repeat(7,1fr)">
      ${days.map(x => `<div class="tile" style="min-height:82px;text-align:center;align-items:center">
        <span class="k">${D.DAYS[D.dow(x.d)]}</span>
        <span style="font-size:22px">${x.w ? '✅' : x.planned ? (x.d < D.today() ? '❌' : '⏳') : '·'}</span>
        <span class="tiny">${x.w ? x.w.duration + ' min' : x.planned ? 'planned' : 'rest'}</span>
      </div>`).join('')}
    </div></div>`;
  }

  const prevText = (exId) => {
    const p = lastPerformance(exId);
    return p ? `last: ${p.w ? p.w + ' kg × ' : ''}${p.r}` : 'first time';
  };
  function lastPerformance(exId) {
    const name = ExDB.byId(exId)?.name;
    for (let i = Store.data.logs.workouts.length - 1; i >= 0; i--) {
      const e = Store.data.logs.workouts[i].exercises.find(x => x.name === name);
      if (e) { const best = e.sets.filter(s => s.done).sort((a, b) => (b.w * b.r) - (a.w * a.r))[0]; if (best) return best; }
    }
    return null;
  }
  const est1RM = (w, r) => w > 0 ? Math.round(w * (1 + r / 30)) : 0;
  function bestE1RM(name) {
    let best = 0;
    Store.data.logs.workouts.forEach(wk => wk.exercises.filter(e => e.name === name)
      .forEach(e => e.sets.filter(s => s.done).forEach(s => { best = Math.max(best, est1RM(s.w, s.r)); })));
    return best;
  }

  /* ---------------- logger ---------------- */
  function startSession() {
    const s = ExDB.sessionFor(Store.data.plan.programmeId, D.today());
    session = {
      title: s.title, startedAt: Date.now(), pain: false, rpe: 7, note: '',
      items: s.items.map(it => {
        const ex = ExDB.byId(it.ex), prev = lastPerformance(it.ex);
        return {
          exId: it.ex, name: ex.name, rest: it.rest, target: it.reps,
          sets: Array.from({ length: it.sets }, () => ({ w: prev ? prev.w : 0, r: prev ? prev.r : parseInt(it.reps) || 10, done: false })),
        };
      }),
    };
    drawLogger();
  }

  function drawLogger() {
    window.openModal(`
      <div class="mhead"><div><h2 style="font-size:23px">${UI.esc(session.title)}</h2>
        <p class="tiny">Tap ✓ when a set is done. Previous performance is pre-filled.</p></div></div>

      <div id="lgBody">${session.items.map((it, i) => {
        const prev = lastPerformance(it.exId);
        return `<div class="exbox">
          <header>
            <span class="inline" style="gap:10px">${exPhoto(ExDB.byId(it.exId) || {}, 'sm')}<b>${UI.esc(it.name)}</b></span>
            <span class="inline" style="gap:6px">
              <span class="tiny">target ${UI.esc(it.target)}</span>
              <button class="btn btn-sm btn-ghost" data-info="${it.exId}">?</button>
            </span></header>
          <div class="sethead"><span>Set</span><span>kg</span><span>reps</span><span>✓</span></div>
          ${it.sets.map((st, j) => `
            <div class="setrow" data-i="${i}" data-j="${j}">
              <span class="n">${j + 1}</span>
              <input type="number" step="0.5" value="${st.w || ''}" data-k="w" inputmode="decimal" placeholder="0">
              <input type="number" value="${st.r || ''}" data-k="r" inputmode="numeric">
              <button class="ok${st.done ? ' on' : ''}" data-done>✓</button>
            </div>`).join('')}
          ${prev ? `<div class="setrow"><span></span><span class="prev">Last time: ${prev.w ? prev.w + ' kg × ' : ''}${prev.r} reps${bestE1RM(it.name) ? ` · best e1RM ${bestE1RM(it.name)} kg` : ''}</span></div>` : ''}
          <div style="padding:6px 15px 10px"><button class="btn btn-sm btn-ghost" data-addset="${i}">+ Add set</button></div>
        </div>`;
      }).join('')}</div>

      <div class="c">
        <h4>Session notes</h4>
        <label class="field"><span>Effort (RPE 1–10)</span><input class="inp" id="lgRpe" type="number" min="1" max="10" value="${session.rpe}"></label>
        <label class="field"><span>Notes</span><input class="inp" id="lgNote" placeholder="How did it feel?" value="${UI.esc(session.note)}"></label>
        ${UI.toggle('lgPain', 'I felt pain or discomfort', 'Flags this session for your coach — this is not a complaint, it is early warning', session.pain)}
      </div>

      <div class="rest" id="lgRest" style="display:none">
        <div><div class="tiny">Rest</div><div class="t" id="lgRestT">00:00</div></div>
        <div class="inline"><button class="btn btn-sm btn-ghost" id="lgRest30">+30s</button><button class="btn btn-sm" id="lgRestSkip">Skip</button></div>
      </div>

      <div class="row">
        <button class="btn btn-ghost" id="lgCancel">Discard</button>
        <button class="btn btn-primary" id="lgFinish" style="flex:1">Finish workout</button>
      </div>`,
      { wide: true, onMount: wireLogger });
  }

  function wireLogger(r) {
    UI.click(r, '[data-info]', (b) => openExercise(b.dataset.info));
    r.querySelectorAll('.setrow input').forEach(inp => inp.addEventListener('input', () => {
      const row = inp.closest('.setrow');
      session.items[+row.dataset.i].sets[+row.dataset.j][inp.dataset.k] = +inp.value || 0;
    }));
    UI.click(r, '[data-done]', (b) => {
      const row = b.closest('.setrow'), it = session.items[+row.dataset.i], st = it.sets[+row.dataset.j];
      st.done = !st.done; b.classList.toggle('on', st.done);
      if (st.done) {
        const prevBest = bestE1RM(it.name);
        if (st.w > 0 && est1RM(st.w, st.r) > prevBest && prevBest > 0) window.toast('🏆', 'Personal record', `${it.name} — estimated 1RM ${est1RM(st.w, st.r)} kg`);
        if (it.rest) startRest(r, it.rest);
      }
    });
    UI.click(r, '[data-addset]', (b) => {
      const it = session.items[+b.dataset.addset], last = it.sets[it.sets.length - 1];
      it.sets.push({ w: last ? last.w : 0, r: last ? last.r : 10, done: false });
      drawLogger();
    });
    r.querySelector('#lgRest30').addEventListener('click', () => { restLeft += 30; paintRest(r); });
    r.querySelector('#lgRestSkip').addEventListener('click', () => stopRest(r));
    r.querySelector('#lgCancel').addEventListener('click', () => { stopRest(r); session = null; window.closeModal(); });
    r.querySelector('#lgFinish').addEventListener('click', () => finish(r));
  }

  function startRest(r, sec) {
    stopRest(r); restLeft = sec;
    r.querySelector('#lgRest').style.display = 'flex';
    paintRest(r);
    restTimer = setInterval(() => {
      restLeft--; paintRest(r);
      if (restLeft <= 0) { stopRest(r); window.toast('⏱️', 'Rest over', 'Next set.'); beep(); }
    }, 1000);
  }
  function paintRest(r) {
    const t = r.querySelector('#lgRestT');
    if (t) t.textContent = String(Math.floor(Math.max(0, restLeft) / 60)).padStart(2, '0') + ':' + String(Math.max(0, restLeft) % 60).padStart(2, '0');
  }
  function stopRest(r) {
    if (restTimer) clearInterval(restTimer);
    restTimer = null;
    const box = r && r.querySelector('#lgRest');
    if (box) box.style.display = 'none';
  }
  function beep() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.connect(g); g.connect(ctx.destination); o.frequency.value = 720; g.gain.value = .05;
      o.start(); o.stop(ctx.currentTime + .15);
    } catch { }
  }

  function finish(r) {
    stopRest(r);
    const doneSets = session.items.reduce((a, i) => a + i.sets.filter(s => s.done).length, 0);
    if (!doneSets) { window.toast('🤔', 'No sets completed', 'Tick at least one set, or discard the session.'); return; }
    session.rpe = +r.querySelector('#lgRpe').value || 7;
    session.note = r.querySelector('#lgNote').value.trim();
    session.pain = r.querySelector('#lgPain').checked;
    Store.addWorkout({
      programmeId: Store.data.plan.programmeId, title: session.title,
      duration: Math.max(5, Math.round((Date.now() - session.startedAt) / 60000)) || 35,
      rpe: session.rpe, note: session.note, pain: session.pain,
      exercises: session.items.map(i => ({ name: i.name, sets: i.sets })),
    });
    if (session.pain) window.toast('⚠️', 'Pain flagged for your coach', 'Kamila will see this before your next session.');
    session = null;
    window.closeModal(); render(); App.refreshAll();
    window.toast('💪', 'Workout logged', `${doneSets} sets · +20 FitPoints`);
  }

  /* ---------------- history ---------------- */
  function historyTab() {
    const list = Store.data.logs.workouts.slice().reverse();
    if (!list.length) return UI.empty('🏋️', 'No workouts logged yet', 'Your first session shows up here.');
    return `<div class="c"><h4>${list.length} sessions logged</h4><div class="rows">${list.slice(0, 30).map(w => `
      <div class="row-i click" data-w="${w.id}">
        <span class="ic">${w.pain ? '⚠️' : '🏋️'}</span>
        <div class="tx"><b>${UI.esc(w.title)}</b><span>${D.long(w.date)} · ${w.exercises.length} exercises · RPE ${w.rpe || '—'}</span></div>
        <span class="rt">${w.duration} min<br><span class="tiny">${w.exercises.reduce((a, e) => a + e.sets.filter(s => s.done).length, 0)} sets</span></span>
      </div>`).join('')}</div></div>`;
  }

  /* ---------------- library: exercise intelligence ----------------
   * Search + filters + a clickable muscle explorer coloured by this week's
   * training load. Every count comes from logged sets — never invented. */
  let libQ = '', libRegion = 'All', libEquip = 'All', libLevel = 'All';

  const REGIONS = {
    Shoulders: ['Shoulders'], Chest: ['Chest'], Arms: ['Biceps', 'Triceps'],
    Back: ['Back'], Core: ['Core'], Glutes: ['Glutes'],
    Legs: ['Quads', 'Hamstrings', 'Legs', 'Calves'], Cardio: ['Heart', 'Full body'],
  };
  const regionOf = (muscle) => Object.keys(REGIONS).find(k => REGIONS[k].includes(muscle)) || null;

  /** Sets completed per region over the last 7 days, from the workout log. */
  function weeklyLoad() {
    const from = D.add(D.today(), -6);
    const load = {};
    Store.data.logs.workouts.filter(w => w.date >= from).forEach(w => w.exercises.forEach(e => {
      const ex = EXERCISES.find(x => x.name === e.name);
      const sets = e.sets.filter(s => s.done).length;
      (ex ? ex.muscles : []).forEach(m => { const rg = regionOf(m); if (rg) load[rg] = (load[rg] || 0) + sets; });
    }));
    return load;
  }
  const loadColor = (n) => !n ? 'rgba(255,255,255,.07)'
    : n <= 3 ? 'rgba(64,232,255,.4)' : n <= 9 ? 'rgba(52,227,155,.55)'
    : n <= 15 ? 'rgba(255,170,60,.6)' : 'rgba(255,110,110,.65)';

  /* The explorer draws over the FitMove model photo when it exists
   * (assets/images/models/model_front.jpg + model_back.jpg, 2:3 portrait —
   * see docs/guides/images-guide.md) and falls back to the abstract holo
   * figure when it does not. Regions glow by this week's logged sets. */
  function bodyMap() {
    const load = weeklyLoad();
    const R = (region, x, y, w, h, rx = 5) =>
      `<rect data-region="${region}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"
        class="bm${libRegion === region ? ' on' : ''}" style="fill:${libRegion === region ? 'rgba(255,170,60,.55)' : loadColor(load[region])}">
        <title>${region} — ${load[region] || 0} sets this week</title></rect>`;
    const fig = (side, inner) => `
      <div class="bm-fig">
        <img src="assets/images/models/model_${side}.jpg" alt=""
             onerror="this.closest('.bm-fig').classList.add('no-photo')">
        <svg viewBox="0 0 100 150" class="bm-svg" role="img" aria-label="${side} body — click a region to filter" preserveAspectRatio="none">
          <circle cx="50" cy="13" r="8" class="bm-head"/>
          ${inner}
        </svg>
        <span class="bm-side">${side}</span>
      </div>`;
    return `
      <div class="inline" style="gap:14px;justify-content:center;align-items:flex-start">
        ${fig('front', `
          ${R('Shoulders', 23, 25, 15, 10)}${R('Shoulders', 62, 25, 15, 10)}
          ${R('Chest', 36, 27, 28, 16)}
          ${R('Cardio', 41, 30, 7, 7, 3.5)}
          ${R('Arms', 15, 38, 11, 34)}${R('Arms', 74, 38, 11, 34)}
          ${R('Core', 37, 46, 26, 22)}
          ${R('Legs', 34, 72, 14, 52)}${R('Legs', 52, 72, 14, 52)}`)}
        ${fig('back', `
          ${R('Back', 36, 26, 28, 26)}
          ${R('Arms', 15, 38, 11, 34)}${R('Arms', 74, 38, 11, 34)}
          ${R('Glutes', 36, 55, 28, 15)}
          ${R('Legs', 34, 73, 14, 34)}${R('Legs', 52, 73, 14, 34)}
          ${R('Legs', 36, 110, 12, 26)}${R('Legs', 52, 110, 12, 26)}`)}
      </div>`;
  }

  function libMatch(e) {
    const q = libQ.trim().toLowerCase();
    if (q && !(e.name.toLowerCase().includes(q) || e.muscles.join(' ').toLowerCase().includes(q))) return false;
    if (libRegion !== 'All' && !e.muscles.some(m => (REGIONS[libRegion] || []).includes(m))) return false;
    const eq = e.equip.toLowerCase();
    if (libEquip === 'Bodyweight' && !eq.startsWith('none') && !/shoes|trainers|mat/.test(eq)) return false;
    if (libEquip !== 'All' && libEquip !== 'Bodyweight' && !eq.includes(libEquip.toLowerCase())) return false;
    if (libLevel !== 'All' && e.level !== libLevel) return false;
    return true;
  }

  function libGrid() {
    const list = EXERCISES.filter(libMatch);
    if (!list.length) return UI.empty('🔍', 'No exercise matches', 'Loosen a filter or clear the search.');
    return list.map(e => `
      <div class="card has-img" data-ex="${e.id}">
        ${UI.media(e, { tag: (e.photos && e.photos.length ? '📸 ' + e.photos.length + ' · ' : '') + e.level })}
        <div class="card-body">
          <h3>${UI.esc(e.name)}</h3>
          <div class="meta"><span class="pill">${UI.esc(e.equip)}</span></div>
          <p class="desc">${e.muscles.map(m => UI.esc(m)).join(' · ')}</p>
          <span class="more">How to do it →</span>
        </div>
      </div>`).join('');
  }

  function libraryTab() {
    const load = weeklyLoad();
    const sel = libRegion !== 'All' ? libRegion : null;
    return `
      <div class="lib-wrap">
        <div class="c">
          <h4>Muscle explorer</h4>
          ${bodyMap()}
          <div class="tiny mt" style="text-align:center">
            ${sel ? `<b style="color:var(--accent)">${sel}</b> · ${load[sel] || 0} sets this week ·
              ${EXERCISES.filter(e => e.muscles.some(m => REGIONS[sel].includes(m))).length} exercises
              · <a href="#" data-region="All">clear ✕</a>`
            : 'Click a body region to filter · colour = this week\'s logged sets'}
          </div>
          <div class="inline mt" style="justify-content:center;gap:10px">
            <span class="tiny"><i class="bm-dot" style="background:rgba(255,255,255,.15)"></i> none</span>
            <span class="tiny"><i class="bm-dot" style="background:rgba(64,232,255,.6)"></i> light</span>
            <span class="tiny"><i class="bm-dot" style="background:rgba(52,227,155,.7)"></i> balanced</span>
            <span class="tiny"><i class="bm-dot" style="background:rgba(255,170,60,.75)"></i> high</span>
            <span class="tiny"><i class="bm-dot" style="background:rgba(255,110,110,.8)"></i> very high</span>
          </div>
          <p class="tiny mt" style="text-align:center">A training-planning indicator from your logged sets — not a recovery diagnosis.</p>
        </div>
        <div>
          <div class="inline" style="margin-bottom:12px;gap:8px">
            <input class="inp" id="libSearch" placeholder="🔍 Search exercises or muscles…" value="${UI.esc(libQ)}" style="flex:2;min-width:180px">
            <select class="inp" id="libEquip" style="width:auto">${['All', 'Bodyweight', 'Dumbbell', 'Barbell', 'Machine', 'Band'].map(o =>
              `<option${libEquip === o ? ' selected' : ''}>${o}</option>`).join('')}</select>
            <select class="inp" id="libLevel" style="width:auto">${['All', 'Beginner', 'Intermediate', 'Advanced'].map(o =>
              `<option${libLevel === o ? ' selected' : ''}>${o}</option>`).join('')}</select>
          </div>
          <div class="chipset" style="margin-bottom:12px">
            ${['All', ...Object.keys(REGIONS)].map(k => `<button class="chip${libRegion === k ? ' on' : ''}" data-region="${k}">${k}</button>`).join('')}
          </div>
          <div class="card-grid" id="libGrid" style="grid-template-columns:repeat(2,1fr)">${libGrid()}</div>
        </div>
      </div>`;
  }

  /** The demonstration: the task's photo sequence as a phase player.
   *  ≥3 photos = Start / Movement / Finish; falls back to the single photo. */
  function player(e) {
    const seq = (e.photos && e.photos.length ? e.photos : [UI.pickImg(e)]).filter(Boolean);
    if (!seq.length) return '';
    // a photo named …mistake… becomes the red "what NOT to do" phase
    const isBad = (src) => /mistake|_x\./i.test(src);
    const moves = seq.filter(s => !isBad(s)).length;
    let k = -1;
    const labels = seq.map((s) => {
      if (isBad(s)) return '✗ Mistake';
      k++;
      return moves < 2 ? 'Demo' : k === 0 ? 'Start' : k === moves - 1 ? 'Finish' : moves === 3 ? 'Movement' : 'Phase ' + (k + 1);
    });
    return `
      <div class="exp" id="expPlayer" data-n="${seq.length}">
        <div class="exp-stage">
          ${seq.map((s, i) => `<img src="${UI.esc(s)}" alt="${UI.esc(e.name)} — ${labels[i]}" class="${i === 0 ? 'on' : ''}" data-exp-img="${i}" onerror="this.remove()">`).join('')}
          <span class="exp-phase" id="expPhase">${labels[0]}</span>
        </div>
        ${seq.length > 1 ? `<div class="exp-timeline" id="expTimeline">
          ${seq.map((s, i) => `<button data-exp-go="${i}" class="${i === 0 ? 'on' : ''}${isBad(s) ? ' bad' : ''}"><i></i>${labels[i]}</button>`).join('')}
        </div>` : ''}
      </div>`;
  }

  function wirePlayer(r, e) {
    const box = r.querySelector('#expPlayer'); if (!box) return;
    const seq = box.querySelectorAll('[data-exp-img]');
    if (seq.length < 2) return;
    const label = (i) => box.querySelector(`[data-exp-go="${i}"]`).textContent;
    let at = 0;
    const show = (i) => {
      at = (i + seq.length) % seq.length;
      seq.forEach((img, k) => img.classList.toggle('on', k === at));
      box.querySelectorAll('[data-exp-go]').forEach((b, k) => b.classList.toggle('on', k === at));
      const btn = box.querySelector(`[data-exp-go="${at}"]`);
      const phase = r.querySelector('#expPhase');
      phase.textContent = label(at);
      phase.classList.toggle('bad', !!(btn && btn.classList.contains('bad')));
    };
    UI.click(r, '[data-exp-go]', (b) => { show(+b.dataset.expGo); manual = true; });
    // loop the demonstration, unless the user prefers reduced motion or scrubs by hand
    let manual = false;
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const timer = setInterval(() => {
        if (!box.isConnected) return clearInterval(timer);   // modal closed
        if (!manual) show(at + 1);
      }, 1300);
      box.addEventListener('mouseenter', () => { manual = true; });
      box.addEventListener('mouseleave', () => { manual = false; });
    }
  }

  function openExercise(id) {
    const e = ExDB.byId(id); if (!e) return;
    const advice = typeof Content !== 'undefined' ? Content.taskAdvice(e) : [];
    window.openModal(`
      ${player(e)}
      <h2>${e.emoji} ${UI.esc(e.name)}</h2>
      <div class="meta"><span class="pill lvl">${e.level}</span><span class="pill">${UI.esc(e.equip)}</span>${e.muscles.map(m => `<span class="pill">${m}</span>`).join('')}</div>
      ${advice.length ? advice.map(a => `<div class="pt-adv mt">💡 ${a.tag !== 'everyone' ? `<b>${UI.esc(a.tag)}:</b> ` : ''}${UI.esc(a.text)}</div>`).join('') : ''}
      <h4>How to do it</h4><ol>${e.how.map(s => `<li>${UI.esc(s)}</li>`).join('')}</ol>
      <h4>Common mistakes</h4><ul>${e.mistakes.map(s => `<li>${UI.esc(s)}</li>`).join('')}</ul>
      <div class="grid g3 mt">
        <div class="c"><h4>Easier</h4><p class="small">${UI.esc(e.easier)}</p></div>
        <div class="c"><h4>Harder</h4><p class="small">${UI.esc(e.harder)}</p></div>
        <div class="c"><h4>At home</h4><p class="small">${UI.esc(e.home)}</p></div>
      </div>
      <div class="note warn mt"><b>When not to do it:</b> ${UI.esc(e.avoid)}</div>
      <p class="tiny mt">The demonstration is a photo sequence — scrub the phases below it or let it loop. Photos: docs/guides/images-guide.md.</p>`,
      { onMount: (r) => wirePlayer(r, e) });
  }

  /* ---------------- stats ---------------- */
  function statsTab() {
    const ws = Store.data.logs.workouts;
    if (!ws.length) return UI.empty('📈', 'No training data yet', 'Log a few sessions to see volume, frequency and records.');

    const vol = ws.map((w, i) => ({ x: i, y: w.exercises.reduce((a, e) => a + e.sets.filter(s => s.done).reduce((b, s) => b + (s.w || 1) * s.r, 0), 0) }));
    const names = [...new Set(ws.flatMap(w => w.exercises.map(e => e.name)))];
    const muscles = {};
    ws.forEach(w => w.exercises.forEach(e => {
      const ex = EXERCISES.find(x => x.name === e.name);
      (ex ? ex.muscles : ['Other']).forEach(m => muscles[m] = (muscles[m] || 0) + e.sets.filter(s => s.done).length);
    }));
    const weeks = {};
    ws.forEach(w => { const k = w.date.slice(0, 7) + '-w' + Math.ceil(new Date(w.date).getDate() / 7); weeks[k] = (weeks[k] || 0) + 1; });

    return `
      <div class="grid g4">
        ${UI.tile({ k: 'Sessions', v: ws.length, sub: 'all time', accent: true })}
        ${UI.tile({ k: 'This week', v: Calc.workoutsIn(7), unit: '/ ' + Store.data.plan.trainingDays.length })}
        ${UI.tile({ k: 'Avg duration', v: Math.round(ws.reduce((a, w) => a + w.duration, 0) / ws.length), unit: 'min' })}
        ${UI.tile({ k: 'Completion', v: Math.round(Calc.workoutsIn(28) / (Store.data.plan.trainingDays.length * 4) * 100), unit: '%', sub: 'last 4 weeks' })}
      </div>
      <div class="grid g-side mt2">
        <div class="c"><h4>Training volume per session</h4>
          ${UI.chart({ series: [{ values: vol, color: 'var(--accent-3)', fill: 'rgba(110,168,255,.1)' }], h: 200, yFmt: (v) => UI.n0(v) })}
          <p class="tiny mt">Volume = weight × reps across completed sets. Rising volume is the clearest sign the programme is working.</p>
        </div>
        <div class="c"><h4>Sets by muscle group</h4>
          ${Object.entries(muscles).sort((a, b) => b[1] - a[1]).slice(0, 7).map(([m, v]) =>
            UI.barrow(m, v, Math.max(...Object.values(muscles)), v)).join('')}
        </div>
      </div>
      <div class="c mt2"><h4>Personal records (estimated 1RM)</h4>
        <div class="rows">${names.map(n => ({ n, e: bestE1RM(n) })).filter(x => x.e > 0).sort((a, b) => b.e - a.e).map(x => `
          <div class="row-i"><span class="ic">🏆</span><div class="tx"><b>${UI.esc(x.n)}</b><span>Epley estimate from your logged sets</span></div>
          <span class="rt">${x.e} kg</span></div>`).join('') || '<p class="small">Bodyweight work only so far — records appear once you log weighted sets.</p>'}
        </div>
      </div>
      <div class="note mt2"><b>Camera-based form analysis</b> is deliberately not in this build. Wrong form feedback is a safety problem — see docs/spec/04-training.md.</div>`;
  }

  /* ---------------- programmes ---------------- */
  function programmesTab() {
    return `<div class="card-grid">${WORKOUTS.map(w => `
      <div class="card has-img" data-prog="${w.id}">
        ${UI.media(w, {
          tag: Store.data.plan.programmeId === w.id ? 'Current' : `${w.weeks} weeks`,
          tagClass: Store.data.plan.programmeId === w.id ? 'cal' : '',
        })}
        <div class="card-body">
          <h3>${UI.esc(w.name)}</h3>
          <div class="meta"><span class="pill lvl">${UI.esc(w.level)}</span><span class="pill">📍 ${UI.esc(w.place)}</span><span class="pill">${w.days}× / week</span></div>
          <p class="desc">${UI.esc(w.desc)}</p>
          <span class="more">${Store.data.plan.programmeId === w.id ? 'Your programme' : 'Choose this →'}</span>
        </div>
      </div>`).join('')}</div>`;
  }

  function wireBody(el) {
    const start = el.querySelector('#trStart');
    if (start) start.addEventListener('click', startSession);
    const again = el.querySelector('#trAgain');
    if (again) again.addEventListener('click', startSession);
    UI.click(el, '[data-ex]', (b) => openExercise(b.dataset.ex));
    UI.click(el, '[data-region]', (b, e) => { e.preventDefault(); libRegion = b.dataset.region; render(); });
    const search = el.querySelector('#libSearch');
    if (search) search.addEventListener('input', () => {
      libQ = search.value;
      const grid = el.querySelector('#libGrid');
      if (grid) grid.innerHTML = libGrid();     // repaint just the grid so typing keeps focus
    });
    const eqSel = el.querySelector('#libEquip');
    if (eqSel) eqSel.addEventListener('change', () => { libEquip = eqSel.value; render(); });
    const lvSel = el.querySelector('#libLevel');
    if (lvSel) lvSel.addEventListener('change', () => { libLevel = lvSel.value; render(); });
    UI.click(el, '[data-w]', (b) => {
      const w = Store.data.logs.workouts.find(x => x.id === b.dataset.w);
      window.openModal(`<h2>${UI.esc(w.title)}</h2><div class="meta"><span class="pill">${D.long(w.date)}</span><span class="pill">${w.duration} min</span><span class="pill lvl">RPE ${w.rpe || '—'}</span>${w.pain ? '<span class="pill" style="color:var(--danger)">pain flagged</span>' : ''}</div>
        ${w.exercises.map(e => `<h4>${UI.esc(e.name)}</h4><ul>${e.sets.filter(s => s.done).map((s, i) => `<li>Set ${i + 1}: ${s.w ? s.w + ' kg × ' : ''}${s.r} reps</li>`).join('')}</ul>`).join('')}
        ${w.note ? `<h4>Notes</h4><p class="small">${UI.esc(w.note)}</p>` : ''}`);
    });
    UI.click(el, '[data-prog]', (b) => {
      Store.data.plan.programmeId = b.dataset.prog; Store.save(); render();
      window.toast('✅', 'Programme set', WORKOUTS.find(w => w.id === b.dataset.prog).name);
    });
  }

  return { render, startSession, openExercise };
})();

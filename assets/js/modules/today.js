/* ===== FitMove — Today dashboard (member module 2) ============================
 * The home screen answers one question: "what should I do today?"
 * Education supports the action; it does not replace it.  Spec: docs/spec/01-member-app.md
 * ============================================================================ */

const Today = (() => {

  /* ---------- the single next action (first match wins) ---------- */
  function nextAction() {
    const t = Calc.targets(), tot = Calc.dayTotals(), h = Calc.habits();
    const hour = new Date().getHours();
    const trainToday = Calc.isTrainingDay();
    const doneToday = Calc.workoutOn(D.today());
    const meals = (Store.data.logs.food[D.today()] || []);
    const has = (m) => meals.some(e => e.meal === m);

    if (Calc.checkinDue() && Store.data.logs.weights.length > 3)
      return { k: 'Check-in due', ic: '📝', h: 'Complete your weekly check-in', p: 'Five quick questions. It is how your plan gets adjusted — or deliberately left alone.', b: 'Start check-in', go: () => Checkin.open() };

    if (Store.data.ui.demo && !sessionStorage.getItem('fm_coach_read'))
      return { k: 'Coach', ic: '💬', h: 'Kamila replied to your check-in', p: '"Your logging dipped at the weekend. That is normal — no need to compensate."', b: 'Open chat', go: () => { sessionStorage.setItem('fm_coach_read', '1'); window.go('coach'); } };

    if (trainToday && !doneToday && hour >= 15) {
      const s = ExDB.sessionFor(Store.data.plan.programmeId, D.today());
      return { k: 'Today\'s workout', ic: '🏋️', h: s.title, p: `${s.items.length} exercises · about ${20 + s.items.length * 5} minutes · ${Store.data.profile.experience === 'beginner' ? 'Home or gym' : 'Gym'}`, b: 'Start workout', go: () => Train.startSession() };
    }

    const window_ = hour < 11 ? 'breakfast' : hour < 16 ? 'lunch' : hour < 22 ? 'dinner' : 'snack';
    if (!has(window_))
      return { k: 'Your next action', ic: '🍽️', h: `Log ${window_}`, p: `Approximately ${UI.n0(Math.max(0, t.kcal - tot.kcal))} kcal remaining today.`, b: 'Log food', go: () => { window.go('food'); Food.openAdd(window_); } };

    if (trainToday && !doneToday) {
      const s = ExDB.sessionFor(Store.data.plan.programmeId, D.today());
      return { k: 'Today\'s workout', ic: '🏋️', h: s.title, p: `${s.items.length} exercises · about ${20 + s.items.length * 5} minutes`, b: 'Start workout', go: () => Train.startSession() };
    }
    if (h.water < t.water)
      return { k: 'Small win', ic: '💧', h: 'Drink a glass of water', p: `${h.water} of ${t.water} today. Thirst is often mistaken for hunger.`, b: '+1 glass', go: () => { Store.habitOn(D.today()).water++; Store.save(); } };

    const lesson = LessonDB.daily();
    return { k: 'All done', ic: '✅', h: 'Nothing is due today', p: 'Logging, training and water are covered. A three-minute lesson is a good way to spend the rest.', b: 'Read the lesson', go: () => Learn.openLesson(lesson.id) };
  }

  function render() {
    const el = document.getElementById('view-today');
    if (!Store.data.profile.onboarded) { el.innerHTML = welcome(); wireWelcome(el); return; }

    const p = Store.data.profile, t = Calc.targets(), tot = Calc.dayTotals(), h = Calc.habits();
    const a = nextAction(), day = Calc.dayOfPlan(), len = Calc.planLength();
    const adh = Calc.adherence(), streak = Calc.streak();
    const series = Calc.trendSeries().slice(-30);
    const lesson = LessonDB.daily();
    const ch = CHALLENGES.find(c => Store.data.challenges.includes(c.id));
    const waist = Store.data.logs.measures;
    const waistDelta = waist.length > 1 ? +(waist[waist.length - 1].waist - waist[0].waist).toFixed(1) : null;

    el.innerHTML = `
      <div class="hello">
        <h2>${greeting()}${p.name ? ', ' + UI.esc(p.name) : ''} 👋</h2>
        <div class="meta">
          <span class="b lime">Day ${day} of ${len}</span>
          <span class="b">${Calc.GOALS[p.goal].emoji} ${Calc.GOALS[p.goal].label}</span>
          <span class="b${streak >= 3 ? ' ok' : ''}">🔥 ${streak}-day streak</span>
          <span class="b${adh >= 70 ? ' ok' : adh >= 45 ? ' warn' : ' bad'}">${adh}% weekly adherence</span>
        </div>
        <p class="say">${encouragement(adh, streak)}</p>
      </div>

      <div class="action">
        <span class="ic">${a.ic}</span>
        <div class="tx"><span class="k">${UI.esc(a.k)}</span><h3>${UI.esc(a.h)}</h3><p>${UI.esc(a.p)}</p></div>
        <button class="btn btn-primary" id="tdAction">${UI.esc(a.b)} →</button>
      </div>

      ${tasksCard()}

      <div class="grid g4 mt2">
        ${UI.tile({ k: 'Calories', icon: '🔥', v: UI.n0(tot.kcal), unit: '/ ' + UI.n0(t.kcal), sub: `${UI.n0(Math.max(0, t.kcal - tot.kcal))} left · ${Math.round(tot.p)}g protein of ${t.protein}g`, bar: UI.pct(tot.kcal, t.kcal), accent: true })}
        ${UI.tile({ k: 'Steps', icon: '👟', v: UI.n0(h.steps), unit: '/ ' + UI.n0(t.steps), sub: h.steps >= t.steps ? 'Target reached' : 'Keep moving', bar: UI.pct(h.steps, t.steps) })}
        ${UI.tile({ k: 'Water', icon: '💧', v: h.water, unit: '/ ' + t.water + ' glasses', sub: 'Tap + below to add', bar: UI.pct(h.water, t.water) })}
        ${UI.tile({ k: 'Sleep', icon: '😴', v: h.sleep ? UI.n1(h.sleep) : '—', unit: h.sleep ? 'h' : '', sub: h.sleep >= 7 ? 'Good night' : h.sleep ? 'Below 7h' : 'Not logged', bar: UI.pct(h.sleep, 8) })}
        ${UI.tile({ k: 'Workouts', icon: '🏋️', v: Calc.workoutsIn(7), unit: '/ ' + Store.data.plan.trainingDays.length + ' this week', sub: Calc.isTrainingDay() ? (Calc.workoutOn(D.today()) ? 'Today: done ✅' : 'Today is a training day') : 'Rest day today', bar: UI.pct(Calc.workoutsIn(7), Store.data.plan.trainingDays.length) })}
        ${ch ? UI.tile({ k: 'Challenge', icon: ch.emoji, v: ch.progress + '%', sub: ch.title, bar: ch.progress, barClass: 'ok' })
             : UI.tile({ k: 'Challenge', icon: '🏆', v: '—', sub: 'Join one in Community' })}
        ${UI.tile({ k: 'Logging', icon: '📓', v: Calc.loggedDays(7), unit: '/ 7 days', sub: 'Consistency beats precision', bar: UI.pct(Calc.loggedDays(7), 7) })}
        ${UI.tile({ k: 'FitPoints', icon: '⭐', v: UI.n0(Store.data.points), sub: 'Redeem with partners' })}
      </div>

      <div class="grid g-side mt2">
        <div class="c">
          <div class="between"><h3>Progress preview</h3><button class="btn btn-sm btn-ghost" data-nav="progress">Open Progress</button></div>
          <div class="grid g2 mt" style="align-items:center">
            <div>
              ${UI.chart({
                series: [
                  { values: series.map((s, i) => ({ x: i, y: s.kg })), color: 'rgba(255,255,255,.22)', width: 1.6, dots: true },
                  { values: series.map((s, i) => ({ x: i, y: s.trend })), color: 'var(--accent)', width: 2.6 },
                ], h: 150,
                band: Calc.targetRange() ? { from: Calc.targetRange().low, to: Calc.targetRange().high } : null,
              })}
              <div class="inline mt" style="gap:14px">
                <span class="tiny"><b style="color:var(--accent)">━</b> trend ${UI.n1(Calc.trendWeight())} kg</span>
                <span class="tiny">● scale readings</span>
              </div>
            </div>
            <div class="stack">
              <div class="kv">
                <dt>Trend weight</dt><dd>${UI.n1(Calc.trendWeight())} kg</dd>
                <dt>Weekly rate</dt><dd>${Calc.weeklyRate() > 0 ? '+' : ''}${UI.n1(Calc.weeklyRate())} kg</dd>
                <dt>Waist change</dt><dd>${waistDelta == null ? '—' : (waistDelta > 0 ? '+' : '') + UI.n1(waistDelta) + ' cm'}</dd>
                <dt>Next body check</dt><dd>${nextScan()}</dd>
              </div>
              <div class="bodywrap">${UI.bodySVG({ waist: currentM('waist', 95), chest: currentM('chest', 100), hip: currentM('hip', 100), markers: false, h: 130 })}</div>
              <p class="tiny right">Silhouette from your measurements · not a scan</p>
            </div>
          </div>
        </div>

        <div class="stack">
          <div class="c">
            <h4>Your coach</h4>
            <div class="row-i" style="padding-top:0">
              <span class="ic">👩‍🏫</span>
              <div class="tx"><b>Kamila Saidova</b><span>Fat loss · Beginners · UZ/RU/EN</span></div>
            </div>
            <p class="small" style="margin-top:10px">“${UI.esc(COACH_THREAD[COACH_THREAD.length - 1].text)}”</p>
            <div class="inline mt">
              <button class="btn btn-sm btn-primary" data-nav="coach">Reply</button>
              <button class="btn btn-sm btn-ghost" id="tdCheckin">${Calc.checkinDue() ? 'Check-in due' : 'Check-in done'}</button>
            </div>
            <p class="tiny mt">Next appointment: Thursday 18:30 · online</p>
          </div>

          <div class="c">
            <h4>Community</h4>
            <div class="rows">
              <div class="row-i"><span class="ic">🏙️</span><div class="tx"><b>Team Yunusobod</b><span>2nd place · 4.1M steps</span></div><span class="rt">${'▲'} 48%</span></div>
              <div class="row-i"><span class="ic">🏃</span><div class="tx"><b>Jasur ran 20 minutes</b><span>Couch to 5K · yesterday</span></div><span class="rt">88 ❤</span></div>
              <div class="row-i"><span class="ic">👨‍👩‍👧</span><div class="tx"><b>Family Walk in Ecopark</b><span>Sunday 09:00 · free</span></div><span class="rt">141 going</span></div>
            </div>
            <button class="btn btn-sm btn-ghost mt" data-nav="community">Open community</button>
          </div>
        </div>
      </div>

      <div class="grid g-side mt2">
        <div class="c hi">
          <h4>Today's 3-minute lesson</h4>
          <h3 style="font-size:19px;letter-spacing:-.02em">${UI.esc(lesson.title)}</h3>
          <p class="small mt">${UI.esc(lesson.why)}</p>
          <div class="inline mt">
            <button class="btn btn-sm btn-primary" data-lesson="${lesson.id}">Read lesson</button>
            <button class="btn btn-sm btn-ghost" data-nav="learn">All lessons</button>
            <span class="b">${UI.esc(lesson.review)}</span>
          </div>
        </div>
        <div class="c">
          <h4>Quick log</h4>
          <div class="inline">
            <button class="btn btn-sm" id="qWater">💧 +1 glass</button>
            <button class="btn btn-sm" id="qSteps">👟 Steps</button>
            <button class="btn btn-sm" id="qSleep">😴 Sleep</button>
            <button class="btn btn-sm" id="qWeight">⚖️ Weight</button>
          </div>
          <div class="mt">
            ${UI.barrow('Mood', h.mood, 5, h.mood ? h.mood + '/5' : '—')}
            ${UI.barrow('Stress', h.stress, 5, h.stress ? h.stress + '/5' : '—', 'warn')}
            ${UI.barrow('Stretch', h.stretch ? 1 : 0, 1, h.stretch ? 'done' : '—', 'ok')}
          </div>
          <button class="btn btn-sm btn-ghost mt" id="qHabits">Log how I feel</button>
        </div>
      </div>`;

    wire(el, a);
  }

  /* ---------- tasks assigned by the coach / admin (Studio → Member tasks) ---------- */
  const myMemberId = () => {
    const s = typeof Auth !== 'undefined' ? Auth.current() : null;
    return (s && s.memberId) || localStorage.getItem('fitmove_member_id') || 'me';
  };

  function tasksCard() {
    if (typeof Content === 'undefined') return '';
    const me = myMemberId();
    const list = Content.tasksFor(me);
    if (!list.length) return '';
    const TYPE_IC = { workout: '🏋️', nutrition: '🥗', habit: '🌱', other: '📌' };
    const open = list.filter(t => !(t.done || {})[me]).length;
    return `
      <div class="c mt2" id="tdTasks">
        <div class="between"><h4 style="margin-bottom:0">📋 From your coach</h4>
          <span class="b ${open ? 'lime' : 'ok'}">${open ? open + ' open' : 'all done ✅'}</span></div>
        <div class="rows mt">
          ${list.map(t => {
            const done = !!(t.done || {})[me];
            const overdue = t.due && !done && t.due < D.today();
            return `
            <div class="row-i">
              <button class="task-tick${done ? ' on' : ''}" data-task-done="${t.id}" title="${done ? 'Mark as not done' : 'Mark as done'}">${done ? '✓' : ''}</button>
              <span class="ic">${TYPE_IC[t.type] || '📌'}</span>
              <div class="tx${done ? ' done' : ''}"><b>${UI.esc(t.title)}</b>
                <span>${t.note ? UI.esc(t.note) + ' · ' : ''}${t.createdBy ? 'from ' + UI.esc(t.createdBy) : ''}${t.due ? ' · due ' + D.short(t.due) : ''}</span></div>
              <span class="rt">
                ${overdue ? UI.badge('overdue', 'warn') : done ? UI.badge('done', 'ok') : ''}
                ${t.link ? `<button class="btn btn-sm btn-ghost" data-task-open="${UI.esc(t.link)}">Open</button>` : ''}
              </span>
            </div>`;
          }).join('')}
        </div>
      </div>`;
  }

  const currentM = (k, dflt) => {
    const m = Store.data.logs.measures;
    return (m.length && m[m.length - 1][k]) || dflt;
  };
  function nextScan() {
    const m = Store.data.logs.measures;
    if (!m.length) return 'Today';
    const next = D.add(m[m.length - 1].date, 14);
    const d = D.diff(D.today(), next);
    return d <= 0 ? 'Due now' : `in ${d} day${d === 1 ? '' : 's'}`;
  }
  function greeting() {
    const hr = new Date().getHours();
    return hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening';
  }
  function encouragement(adh, streak) {
    if (streak === 0) return 'Fresh start today. One logged meal is enough to begin.';
    if (adh >= 80) return 'You are running this properly — consistent logging, consistent training. Keep the pace.';
    if (adh >= 55) return 'Solid week. The gap is usually the weekend — that is where most plans are won or lost.';
    return 'This week has been patchy, and that is information, not failure. Pick one thing: log today\'s meals.';
  }

  function wire(el, a) {
    el.querySelector('#tdAction').addEventListener('click', () => { a.go(); if (a.k === 'Small win') render(); });
    UI.click(el, '[data-task-done]', (b) => {
      Content.taskToggle(b.dataset.taskDone, myMemberId());
      render();
      const t = Content.taskById(b.dataset.taskDone);
      if (t && (t.done || {})[myMemberId()]) window.toast('🎉', 'Task complete', 'Your coach can see it is done.');
    });
    UI.click(el, '[data-task-open]', (b) => {
      const id = b.dataset.taskOpen;
      const isProgramme = typeof WORKOUTS !== 'undefined' && WORKOUTS.some(w => w.id === id);
      window.go(isProgramme ? 'workouts' : 'recipes');
      if (isProgramme) Workouts.open(id);
    });
    el.querySelector('#tdCheckin').addEventListener('click', () => Checkin.open());
    UI.click(el, '[data-lesson]', (t) => Learn.openLesson(t.dataset.lesson));
    el.querySelector('#qWater').addEventListener('click', () => {
      const h = Store.habitOn(D.today()); h.water++; Store.save(); render();
      if (h.water === Calc.targets().water) window.toast('🎉', 'Hydration goal reached', 'Eight glasses today.');
    });
    el.querySelector('#qSteps').addEventListener('click', () => quickNumber('Steps today', 'steps', 0, 40000));
    el.querySelector('#qSleep').addEventListener('click', () => quickNumber('Hours of sleep last night', 'sleep', 0, 14));
    el.querySelector('#qWeight').addEventListener('click', () => Progress.logWeight());
    el.querySelector('#qHabits').addEventListener('click', () => feelings());
  }

  function quickNumber(label, key, min, max) {
    const h = Calc.habits();
    window.openModal(`<h2 style="font-size:22px">${UI.esc(label)}</h2>
      <label class="field mt"><span>Value</span><input class="inp" id="qnVal" type="number" step="${key === 'sleep' ? '0.5' : '100'}" value="${h[key] || ''}" autofocus></label>
      <button class="btn btn-primary" id="qnSave" style="width:100%">Save</button>`, {
      onMount: (r) => r.querySelector('#qnSave').addEventListener('click', () => {
        const v = UI.clamp(+r.querySelector('#qnVal').value || 0, min, max);
        Store.habitOn(D.today())[key] = v; Store.save(); window.closeModal(); render();
      })
    });
  }

  function feelings() {
    const h = Calc.habits();
    const scale = (id, label, val) => `<label class="field"><span>${label}</span>
      <div class="chipset" data-scale="${id}">${[1, 2, 3, 4, 5].map(n => `<button type="button" class="chip${val === n ? ' on' : ''}" data-v="${n}">${n}</button>`).join('')}</div></label>`;
    window.openModal(`<h2 style="font-size:22px">How are you feeling?</h2>
      <p class="small mt">This feeds your weekly check-in. There are no wrong answers.</p>
      <div class="mt">
        ${scale('mood', 'Mood — 1 low, 5 great', h.mood)}
        ${scale('stress', 'Stress — 1 calm, 5 very stressed', h.stress)}
        ${UI.toggle('fStretch', 'I stretched or did mobility today', '', h.stretch)}
      </div>
      <button class="btn btn-primary mt2" id="fSave" style="width:100%">Save</button>`, {
      onMount: (r) => {
        const picked = { mood: h.mood, stress: h.stress };
        UI.click(r, '[data-scale] .chip', (el) => {
          const key = el.closest('[data-scale]').dataset.scale;
          picked[key] = +el.dataset.v;
          el.parentElement.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === el));
        });
        r.querySelector('#fSave').addEventListener('click', () => {
          const hh = Store.habitOn(D.today());
          hh.mood = picked.mood; hh.stress = picked.stress; hh.stretch = r.querySelector('#fStretch').checked;
          Store.save(); window.closeModal(); render();
        });
      }
    });
  }

  /* ---------- first-run welcome (landing hero lives on the About view) ---------- */
  function welcome() {
    return `
      <div class="hero">
        <div class="hero-text">
          <span class="tag"><span class="dot"></span> A youth fitness movement</span>
          <h1>Move young.<br><span class="grad">Live strong.</span></h1>
          <p class="lead">FitMove is a platform, not a calorie counter: a daily plan, a coach, a community,
            and the gyms, classes and events around you — in one place.</p>
          <div class="hero-actions">
            <button class="btn btn-primary" id="wStart">Create my plan →</button>
            <button class="btn btn-ghost" id="wDemo">Explore with demo data</button>
          </div>
          <p class="tiny mt">Demo data fills the app with 8 weeks of a realistic member so you can see every screen alive.</p>
        </div>
        <div class="hero-card">
          <div class="coach-bubble">
            <div class="avatar">🤖</div>
            <div><strong>Coach Vita</strong><p>"Tell me your goal and I'll build the plan — food, training, habits, and a weekly check-in that adapts."</p></div>
          </div>
          <div class="mini-stats">
            <div><span class="big">5</span><small>daily modules</small></div>
            <div><span class="big">4</span><small>portals</small></div>
            <div><span class="big">24/7</span><small>AI coach</small></div>
          </div>
        </div>
      </div>
      <div class="grid g3 mt2">
        ${[['🍽️', 'Food that knows osh', 'A local food database with real portions — small, standard or large, homemade or restaurant.'],
           ['🏋️', 'Training you log', 'Programmes, a set-by-set logger, rest timer, personal records and a pain flag your coach sees.'],
           ['📈', 'Progress you can trust', 'Trend weight, waist, measurements and a private body view. Never a diagnosis.'],
           ['👥', 'A community that ranks consistency', 'Leaderboards for attendance and habits — never for kilograms lost.'],
           ['📍', 'Discover', 'Gyms, coaches, nutritionists, classes and events near you, with verified information.'],
           ['🔒', 'Privacy by default', 'Photos private, coach access separate, export and delete whenever you want.'],
          ].map(([i, t, d]) => `<div class="c"><span style="font-size:26px">${i}</span><h3 style="margin-top:10px">${t}</h3><p>${d}</p></div>`).join('')}
      </div>`;
  }

  function wireWelcome(el) {
    el.querySelector('#wStart').addEventListener('click', () => Onboarding.start());
    el.querySelector('#wDemo').addEventListener('click', () => {
      Store.seedDemo(); window.toast('✨', 'Demo data loaded', '8 weeks of a realistic member. Clear it in Profile.');
      App.refreshAll(); window.go('today');
    });
  }

  return { render, nextAction };
})();

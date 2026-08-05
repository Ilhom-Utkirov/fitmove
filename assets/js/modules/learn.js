/* ===== FitMove — Learn: education hub (member module 12) ======================
 * A learning system, not a blog. Every lesson carries a medical-review status.
 * Spec: docs/spec/07-education.md
 * ============================================================================ */

const Learn = (() => {
  let track = null;

  function render() {
    const el = document.getElementById('view-learn');
    const done = Store.data.logs.lessons;

    el.innerHTML = `
      ${UI.banner('assets/images/pages/learn.jpg', 'Learn',
        'Three minutes at a time. Every lesson is medically reviewed, dated and sourced.')}
      <div class="page-head">
        <div><div class="sub">${done.length} of ${LESSONS.length} lessons completed · every lesson is reviewed and dated</div></div>
        ${track ? '<div class="acts"><button class="btn btn-sm btn-ghost" id="lnBack">← All tracks</button></div>' : ''}
      </div>
      ${track ? trackView(track) : tracksView()}`;

    const back = el.querySelector('#lnBack');
    if (back) back.addEventListener('click', () => { track = null; render(); });
    UI.click(el, '[data-track]', (b) => { track = b.dataset.track; render(); });
    UI.click(el, '[data-lesson]', (b) => openLesson(b.dataset.lesson));
  }

  function tracksView() {
    const done = Store.data.logs.lessons;
    const daily = LessonDB.daily();
    return `
      <div class="action" style="margin-bottom:22px">
        <span class="ic">💡</span>
        <div class="tx"><span class="k">Today's 3-minute lesson</span><h3>${UI.esc(daily.title)}</h3><p>${UI.esc(daily.why)}</p></div>
        <button class="btn btn-primary" data-lesson="${daily.id}">Read now →</button>
      </div>
      <div class="card-grid">${TRACKS.map(t => {
        const ls = LessonDB.byTrack(t.id), d = ls.filter(l => done.includes(l.id)).length;
        return `<div class="card" data-track="${t.id}">
          <span class="emoji">${t.emoji}</span>
          <h3>${UI.esc(t.title)}</h3>
          <div class="meta"><span class="pill">${ls.length} lessons</span>${d ? `<span class="pill cal">${d} done</span>` : ''}</div>
          <p class="desc">${UI.esc(t.desc)}</p>
          <div class="bar" style="margin:10px 0"><i style="width:${UI.pct(d, ls.length)}%"></i></div>
          <span class="more">Open track →</span>
        </div>`;
      }).join('')}</div>`;
  }

  function trackView(id) {
    const t = TRACKS.find(x => x.id === id), ls = LessonDB.byTrack(id), done = Store.data.logs.lessons;
    return `
      <div class="c hi"><h3 style="font-size:21px">${t.emoji} ${UI.esc(t.title)}</h3><p class="small mt">${UI.esc(t.desc)}</p></div>
      <div class="c mt2"><div class="rows">${ls.map((l, i) => `
        <div class="row-i click" data-lesson="${l.id}">
          <span class="ic">${done.includes(l.id) ? '✅' : i + 1}</span>
          <div class="tx"><b>${UI.esc(l.title)}</b><span>${l.min} min · ${UI.esc(l.review)} · reviewed ${D.short(l.reviewed)}</span></div>
          <span class="rt">${l.warning ? UI.badge('safety', 'warn') : ''}</span>
        </div>`).join('')}</div></div>`;
  }

  function openLesson(id) {
    const l = LessonDB.byId(id); if (!l) return;
    const t = TRACKS.find(x => x.id === l.track);
    let answered = false;

    window.openModal(`
      <h2 style="font-size:24px;letter-spacing:-.03em">${UI.esc(l.title)}</h2>
      <div class="meta"><span class="pill">${t.emoji} ${UI.esc(t.title)}</span><span class="pill">${l.min} min</span>
        <span class="pill cal">${UI.esc(l.review)}</span><span class="pill">reviewed ${D.short(l.reviewed)}</span></div>

      ${l.warning ? `<div class="note danger mt"><b>What this lesson will not do:</b> it will not tell you your cortisol is high.
        Nobody can know that from a photo, a waistline or an app. Cortisol problems are diagnosed with blood, urine or saliva
        tests ordered by a doctor. If you have unexplained rapid weight gain, purple stretch marks, muscle weakness or very
        high blood pressure — see a doctor, not an app.</div>` : ''}

      <div class="mt" style="font-size:15px;line-height:1.7">${l.body.split('\n\n').map(p => `<p style="margin-bottom:12px">${p}</p>`).join('')}</div>

      <h4>Why this matters</h4><p class="small">${UI.esc(l.why)}</p>

      <div class="grid g2 mt">
        <div class="c"><h4>Myth</h4><p class="small">${UI.esc(l.myth)}</p></div>
        <div class="c" style="border-color:rgba(52,227,155,.3)"><h4 style="color:var(--ok)">Fact</h4><p class="small">${UI.esc(l.fact)}</p></div>
      </div>

      <div class="note lime mt"><b>Do this today:</b> ${UI.esc(l.action)}</div>

      ${l.quiz && l.quiz.q ? `
      <h4>Quick check</h4>
      <div class="c">
        <p style="font-size:14.5px;font-weight:600">${UI.esc(l.quiz.q)}</p>
        <div class="stack mt" id="lsQuiz">
          ${(l.quiz.o || []).map((o, i) => `<button class="btn btn-ghost" data-a="${i}" style="justify-content:flex-start;text-align:left">${UI.esc(o)}</button>`).join('')}
        </div>
        <div id="lsFb"></div>
      </div>` : ''}

      <div class="grid g2 mt">
        <div class="c"><h4>Related habit</h4><p class="small">${UI.esc(l.habit)}</p></div>
        <div class="c"><h4>Sources</h4><ul class="dot-list">${l.sources.map(s => `<li>${UI.esc(s)}</li>`).join('')}</ul></div>
      </div>

      <button class="btn btn-primary mt2" id="lsDone" style="width:100%">
        ${Store.data.logs.lessons.includes(l.id) ? 'Completed ✓' : 'Mark as complete (+10 FitPoints)'}</button>`,
      {
        wide: true,
        onMount: (r) => {
          UI.click(r, '#lsQuiz button', (b) => {
            if (answered) return;
            answered = true;
            const ok = +b.dataset.a === l.quiz.a;
            b.style.borderColor = ok ? 'var(--ok)' : 'var(--danger)';
            r.querySelector('#lsFb').innerHTML = `<div class="note ${ok ? 'safe' : 'warn'} mt"><b>${ok ? 'Correct.' : 'Not quite.'}</b> ${UI.esc(l.quiz.why)}</div>`;
          });
          r.querySelector('#lsDone').addEventListener('click', () => {
            if (!Store.data.logs.lessons.includes(l.id)) {
              Store.data.logs.lessons.push(l.id); Store.award(10, 'lesson_completed'); Store.save();
              window.toast('📚', 'Lesson complete', '+10 FitPoints');
            }
            window.closeModal(); render(); App.refreshAll();
          });
        }
      });
  }

  return { render, openLesson };
})();

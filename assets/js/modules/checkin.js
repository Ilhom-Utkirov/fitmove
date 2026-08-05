/* ===== FitMove — weekly check-in (member module 7) ===========================
 * Hunger, energy, sleep, stress, adherence → weight trend → a decision.
 * The engine never punishes a missed target; it reviews the inputs first.
 * Spec: docs/spec/03-nutrition.md  (decision table)
 * ============================================================================ */

const Checkin = (() => {
  const Q = [
    { k: 'hunger', label: 'Hunger this week', lo: 'Comfortable', hi: 'Hungry all the time', icon: '🍽️' },
    { k: 'energy', label: 'Energy in training', lo: 'Flat', hi: 'Strong', icon: '⚡' },
    { k: 'sleep', label: 'Sleep quality', lo: 'Poor', hi: 'Great', icon: '😴' },
    { k: 'stress', label: 'Stress outside the gym', lo: 'Calm', hi: 'Very stressed', icon: '🧠' },
  ];

  function open() {
    if (!Store.data.profile.onboarded) { Onboarding.start(); return; }
    const answers = { hunger: 3, energy: 3, sleep: 3, stress: 3 };
    const auto = Calc.adherence();

    window.openModal(`
      <h2 style="font-size:24px;letter-spacing:-.03em">Weekly check-in</h2>
      <p class="small mt">Four questions about how the week actually felt. Your logs supply the rest.</p>
      <div class="mt2">
        ${Q.map(q => `
          <div class="field">
            <span>${q.icon} ${q.label}</span>
            <div class="chipset" data-q="${q.k}">
              ${[1, 2, 3, 4, 5].map(n => `<button type="button" class="chip${n === 3 ? ' on' : ''}" data-v="${n}">${n}</button>`).join('')}
            </div>
            <div class="between tiny" style="margin-top:4px"><span>${q.lo}</span><span>${q.hi}</span></div>
          </div>`).join('')}
      </div>
      <div class="c mt">
        <h4>From your logs</h4>
        <div class="kv">
          <dt>Days logged</dt><dd>${Calc.loggedDays(7)} / 7</dd>
          <dt>Workouts completed</dt><dd>${Calc.workoutsIn(7)} / ${Store.data.plan.trainingDays.length}</dd>
          <dt>Trend weight</dt><dd>${UI.n1(Calc.trendWeight())} kg</dd>
          <dt>Two-week rate</dt><dd>${Calc.weeklyRate(14) > 0 ? '+' : ''}${UI.n1(Calc.weeklyRate(14))} kg/week</dd>
          <dt>Adherence</dt><dd>${auto}%</dd>
        </div>
      </div>
      <button class="btn btn-primary mt2" id="ciSubmit" style="width:100%">See my plan decision →</button>`,
      {
        onMount: (r) => {
          UI.click(r, '[data-q] .chip', (el) => {
            const k = el.closest('[data-q]').dataset.q;
            answers[k] = +el.dataset.v;
            el.parentElement.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === el));
          });
          r.querySelector('#ciSubmit').addEventListener('click', () => result(answers, auto));
        }
      });
  }

  function result(answers, adherence) {
    const dec = Calc.checkinDecision(answers);
    const t = Calc.targets();
    const newKcal = Math.max(t.floor, t.kcal + dec.delta);

    window.openModal(`
      <h2 style="font-size:24px;letter-spacing:-.03em">${UI.esc(dec.title)}</h2>
      <div class="note ${dec.key === 'hold' ? 'safe' : dec.key === 'review' || dec.key === 'break' ? 'warn' : 'lime'} mt">${UI.esc(dec.msg)}</div>

      <div class="grid g3 mt2">
        ${UI.tile({ k: 'Calories', v: UI.n0(newKcal), unit: 'kcal', sub: dec.delta ? `${dec.delta > 0 ? '+' : ''}${dec.delta} from last week` : 'unchanged', accent: !!dec.delta })}
        ${UI.tile({ k: 'Trend', v: UI.n1(Calc.trendWeight()), unit: 'kg', sub: `${Calc.weeklyRate(14) > 0 ? '+' : ''}${UI.n1(Calc.weeklyRate(14))} kg/week` })}
        ${UI.tile({ k: 'Adherence', v: adherence, unit: '%', sub: adherence >= 70 ? 'strong' : adherence >= 45 ? 'patchy' : 'needs a reset' })}
      </div>

      <h4>What to focus on this week</h4>
      <ul class="dot-list">${focus(answers, dec).map(f => `<li>${UI.esc(f)}</li>`).join('')}</ul>

      <div class="note mt">
        <b>Your coach reviews this.</b> The app suggests; Kamila approves or changes it before anything is locked in.
        Nothing here is a medical assessment.
      </div>
      <button class="btn btn-primary mt2" id="ciSave" style="width:100%">Save check-in</button>`,
      {
        onMount: (r) => r.querySelector('#ciSave').addEventListener('click', () => {
          Store.data.logs.checkins.push({
            date: D.today(), hunger: answers.hunger, energy: answers.energy, sleep: answers.sleep,
            stress: answers.stress, adherence, decision: dec.key, message: dec.msg,
          });
          if (dec.delta) Store.data.plan.overrideKcal = newKcal;
          Store.award(30, 'checkin_completed');
          Store.save(); window.closeModal();
          window.toast('✅', 'Check-in saved', dec.delta ? 'Target updated to ' + UI.n0(newKcal) + ' kcal.' : 'No change to your target.');
          App.refreshAll();
        })
      });
  }

  function focus(a, dec) {
    const out = [];
    if (Calc.loggedDays(7) < 5) out.push('Log five days — including one weekend day. Without it we are adjusting on guesswork.');
    if (a.sleep <= 2) out.push('Sleep is the limiter. Fix the wake-up time first; bedtime follows it.');
    if (a.hunger >= 4) out.push('Add protein and fibre to the meal where you struggle most, before cutting anything.');
    if (a.stress >= 4) out.push('High stress week — keep the sessions, lower the volume by about a third.');
    if (Calc.workoutsIn(7) < Store.data.plan.trainingDays.length) out.push('One missed session is normal. Two in a row is the pattern to break — put next week\'s times in your calendar now.');
    if (dec.key === 'hold' && out.length === 0) out.push('Nothing to change. Repeat the week you just had.');
    if (!out.length) out.push('Keep logging and training as planned — we will look again in seven days.');
    return out;
  }

  return { open };
})();

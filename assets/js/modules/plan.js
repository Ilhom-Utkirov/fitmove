/* ===== FitMove — My Plan / Transformation (member module 3) ===================
 * "Fat Loss" is a goal, not a page. This module supports fat loss, muscle gain,
 * maintenance, fitness and habit goals.  Spec: docs/spec/02-transformation-body.md
 * ============================================================================ */

const Plan = (() => {

  function render() {
    const el = document.getElementById('view-plan');
    if (!Store.data.profile.onboarded) { el.innerHTML = notReady('plan'); wireNotReady(el); return; }

    const p = Store.data.profile, pl = Store.data.plan, t = Calc.targets();
    const range = Calc.targetRange(), ms = Calc.milestone();
    const trend = Calc.trendWeight(), rate = Calc.weeklyRate();
    const start = p.startWeight, lost = +(start - trend).toFixed(1);
    const phase = phaseOf(Calc.dayOfPlan());
    const checkins = Store.data.logs.checkins.slice().reverse();

    el.innerHTML = `
      <div class="page-head">
        <div><h2>My Plan</h2><div class="sub">Your transformation, the numbers behind it, and how it adapts each week.</div></div>
        <div class="acts">
          <button class="btn btn-ghost btn-sm" id="plGoal">Change goal</button>
          <button class="btn btn-primary btn-sm" id="plCheckin">${Calc.checkinDue() ? 'Weekly check-in due' : 'Weekly check-in'}</button>
        </div>
      </div>

      <div class="c hi">
        <div class="between" style="align-items:flex-start">
          <div>
            <span class="b lime">${Calc.GOALS[p.goal].emoji} ${Calc.GOALS[p.goal].label}</span>
            <h3 style="font-size:22px;margin-top:10px">${phase.name}</h3>
            <p class="small">${phase.note}</p>
          </div>
          <div class="right">
            <div class="tiny">Day</div>
            <div style="font-size:34px;font-weight:800;letter-spacing:-.03em">${Calc.dayOfPlan()}<span style="font-size:16px;color:var(--faint)"> / ${Calc.planLength()}</span></div>
          </div>
        </div>
        <div class="bar mt" style="height:9px"><i style="width:${UI.pct(Calc.dayOfPlan(), Calc.planLength())}%"></i></div>
        <div class="grid g4 mt2">
          ${UI.tile({ k: 'Started', v: D.short(pl.startDate), sub: `at ${UI.n1(start)} kg` })}
          ${UI.tile({ k: 'Trend weight', v: UI.n1(trend), unit: 'kg', sub: `${lost > 0 ? '−' : '+'}${Math.abs(lost)} kg since start`, accent: true })}
          ${UI.tile({ k: 'Target range', v: range ? `${UI.n1(range.low)}–${UI.n1(range.high)}` : '—', unit: 'kg', sub: 'A range, never a single number' })}
          ${UI.tile({ k: 'Weekly rate', v: (rate > 0 ? '+' : '') + UI.n1(rate), unit: 'kg/wk', sub: `target ${p.goal === 'fatloss' ? '−' + pl.pace : p.goal === 'muscle' ? '+0.2' : '0'} kg/wk` })}
        </div>
        <div class="note mt2">
          <b>Milestone estimate:</b>
          ${!range ? 'Set a target weight to see an estimate.'
            : ms.reached ? 'You are inside your target range. The plan now shifts to maintaining it.'
            : ms.unknown ? 'Your trend has been flat recently, so an honest estimate is not possible yet. Log another week and we will re-calculate.'
            : `about <b>${ms.min}–${ms.max} weeks</b> to reach ${UI.n1(range.mid)} kg at your current rate (${UI.n1(ms.togo)} kg to go). This is an estimate from your own data, not a promise.`}
        </div>
      </div>

      <div class="grid g-side mt2">
        <div class="c">
          <div class="between"><h3>Your daily targets</h3><button class="btn btn-sm btn-ghost" id="plHow">How is this calculated?</button></div>
          <div class="grid g4 mt">
            ${UI.tile({ k: 'Calories', v: UI.n0(t.kcal), unit: 'kcal', accent: true })}
            ${UI.tile({ k: 'Protein', v: t.protein, unit: 'g' })}
            ${UI.tile({ k: 'Carbs', v: t.carbs, unit: 'g' })}
            ${UI.tile({ k: 'Fat', v: t.fat, unit: 'g' })}
          </div>
          <div class="grid g3 mt">
            ${UI.tile({ k: 'Fibre', v: t.fibre, unit: 'g' })}
            ${UI.tile({ k: 'Water', v: t.water, unit: 'glasses' })}
            ${UI.tile({ k: 'Steps', v: UI.n0(t.steps) })}
          </div>
          ${t.floored ? `<div class="note warn mt">Your target was raised to the safety floor of <b>${UI.n0(t.floor)} kcal</b> (BMR × 1.1). FitMove will not set a lower target — under-eating costs muscle, sleep and adherence.</div>` : ''}
          <div class="inline mt2">
            <button class="btn btn-sm btn-ghost" id="plOverride">Override calorie target</button>
            ${pl.overrideKcal ? `<span class="b warn">Manual override active</span>` : ''}
          </div>
        </div>

        <div class="stack">
          <div class="c">
            <h4>Training week</h4>
            <div class="days">${D.DAYS.map((d, i) => `<button type="button" data-day="${i}" class="${pl.trainingDays.includes(i) ? 'on' : ''}">${d[0]}</button>`).join('')}</div>
            <label class="field mt2"><span>Programme</span>
              <select class="inp" id="plProg">${WORKOUTS.map(w => `<option value="${w.id}"${pl.programmeId === w.id ? ' selected' : ''}>${w.emoji} ${w.name}</option>`).join('')}</select></label>
            <button class="btn btn-sm btn-ghost" data-nav="train">Open training</button>
          </div>
          <div class="c">
            <h4>Adherence this week</h4>
            ${UI.barrow('Logging', Calc.loggedDays(7), 7, Calc.loggedDays(7) + '/7')}
            ${UI.barrow('Training', Calc.workoutsIn(7), pl.trainingDays.length || 3, Calc.workoutsIn(7) + '/' + (pl.trainingDays.length || 3), 'ok')}
            ${UI.barrow('Overall', Calc.adherence(), 100, Calc.adherence() + '%', 'ok')}
            <p class="tiny mt">Adherence is what your coach acts on — not the scale.</p>
          </div>
        </div>
      </div>

      <div class="c mt2">
        <div class="between"><h3>Milestone timeline</h3><span class="tiny">Estimates recalculate from your own trend</span></div>
        <div class="mt">${timeline(start, range, rate)}</div>
      </div>

      <div class="c mt2">
        <div class="between"><h3>Check-in history</h3><span class="b">${checkins.length} completed</span></div>
        ${checkins.length ? `<div class="rows mt">${checkins.slice(0, 8).map(c => `
          <div class="row-i">
            <span class="ic">${c.decision === 'hold' ? '✅' : c.decision === 'review' ? '🔍' : c.decision === 'up' ? '⬆️' : c.decision === 'down' ? '⬇️' : '📝'}</span>
            <div class="tx"><b>${D.short(c.date)} — ${decisionLabel(c.decision)}</b><span>${UI.esc(c.message)}</span></div>
            <span class="rt">${c.adherence}%</span>
          </div>`).join('')}</div>`
          : UI.empty('📝', 'No check-ins yet', 'The weekly check-in is how your plan adapts.')}
      </div>`;

    wire(el);
  }

  const decisionLabel = (k) => ({ hold: 'No change needed', review: 'Review the inputs first', down: 'Small reduction', up: 'Calories increased', break: 'Held the target', nodata: 'Not enough data' })[k] || 'Reviewed';

  function phaseOf(day) {
    if (day <= 14) return { name: 'Phase 1 · Build the habit', note: 'Consistency first. Log, train, sleep. We are not chasing the fastest possible result.' };
    if (day <= 42) return { name: 'Phase 2 · Steady progress', note: 'The plan is working if the trend moves and you can still train hard. Adjustments happen at check-ins.' };
    if (day <= 70) return { name: 'Phase 3 · Push and protect', note: 'Protein and training volume matter most here — this is where people lose muscle if they rush.' };
    return { name: 'Phase 4 · Consolidate', note: 'Bring the pace down, keep the habits, and lock in the result before setting a new goal.' };
  }

  function timeline(start, range, rate) {
    if (!range) return '<p class="small">Set a target weight to build a timeline.</p>';
    const total = start - range.mid;
    const steps = [0.25, 0.5, 0.75, 1].map(f => {
      const kg = +(start - total * f).toFixed(1);
      const done = Calc.trendWeight() <= kg;
      const weeksAway = rate < -0.05 ? Math.ceil((Calc.trendWeight() - kg) / Math.abs(rate)) : null;
      return { kg, f, done, weeksAway };
    });
    return `<div class="rows">${steps.map((s, i) => `
      <div class="row-i">
        <span class="ic" style="${s.done ? 'background:rgba(64,232,255,.15);border-color:var(--accent)' : ''}">${s.done ? '✓' : i + 1}</span>
        <div class="tx"><b>${Math.round(s.f * 100)}% of the way — ${UI.n1(s.kg)} kg</b>
          <span>${s.done ? 'Reached' : s.weeksAway != null && s.weeksAway > 0 ? `about ${s.weeksAway} week${s.weeksAway === 1 ? '' : 's'} away at your current rate` : 'Estimate available once the trend moves'}</span></div>
        <span class="rt">${s.done ? UI.badge('done', 'ok') : ''}</span>
      </div>`).join('')}</div>`;
  }

  function wire(el) {
    el.querySelector('#plCheckin').addEventListener('click', () => Checkin.open());
    el.querySelector('#plGoal').addEventListener('click', goalPicker);
    el.querySelector('#plHow').addEventListener('click', howCalculated);
    el.querySelector('#plOverride').addEventListener('click', override);
    el.querySelector('#plProg').addEventListener('change', (e) => { Store.data.plan.programmeId = e.target.value; Store.save(); });
    UI.click(el, '[data-day]', (b) => {
      const i = +b.dataset.day, days = Store.data.plan.trainingDays;
      Store.data.plan.trainingDays = days.includes(i) ? days.filter(x => x !== i) : [...days, i].sort((a, b) => a - b);
      Store.save(); render();
    });
  }

  function goalPicker() {
    window.openModal(`<h2 style="font-size:23px">Change your goal</h2>
      <p class="small mt">Your targets recalculate immediately. Your history is kept.</p>
      <div class="stack mt">${Object.entries(Calc.GOALS).map(([k, g]) => `
        <button class="c click" data-g="${k}" style="text-align:left;border-color:${Store.data.profile.goal === k ? 'var(--accent)' : 'var(--line)'}">
          <b>${g.emoji} ${g.label}</b></button>`).join('')}</div>
      <label class="field mt2"><span>Target weight (kg)</span>
        <input class="inp" id="gTarget" type="number" step="0.1" value="${Store.data.plan.targetWeight || ''}"></label>
      <label class="field"><span>Weekly pace (kg per week)</span>
        <select class="inp" id="gPace">${[0.25, 0.5, 0.75, 1].map(v => `<option value="${v}"${Store.data.plan.pace === v ? ' selected' : ''}>${v} kg — ${v <= 0.5 ? 'sustainable' : v <= 0.75 ? 'faster, harder to hold' : 'aggressive, only short term'}</option>`).join('')}</select></label>
      <button class="btn btn-primary" id="gSave" style="width:100%">Save</button>`, {
      onMount: (r) => {
        UI.click(r, '[data-g]', (b) => {
          Store.data.profile.goal = b.dataset.g; Store.save();
          r.querySelectorAll('[data-g]').forEach(x => x.style.borderColor = x === b ? 'var(--accent)' : 'var(--line)');
        });
        r.querySelector('#gSave').addEventListener('click', () => {
          Store.data.plan.targetWeight = +r.querySelector('#gTarget').value || null;
          Store.data.plan.pace = +r.querySelector('#gPace').value;
          Store.save(); window.closeModal(); render();
        });
      }
    });
  }

  function howCalculated() {
    const p = Store.data.profile, t = Calc.targets();
    window.openModal(`<h2 style="font-size:23px">How your targets are calculated</h2>
      <p class="small mt">No black box. These are the same formulas your coach would use on paper.</p>
      <h4>1 · Resting energy (Mifflin-St Jeor)</h4>
      <p class="small mono">10 × ${UI.n1(Calc.trendWeight())} kg + 6.25 × ${p.height} cm − 5 × ${p.age} ${p.sex === 'female' ? '− 161' : '+ 5'} = <b>${UI.n0(Calc.bmr())} kcal</b></p>
      <h4>2 · Daily burn</h4>
      <p class="small mono">${UI.n0(Calc.bmr())} × ${p.activity} (activity) = <b>${UI.n0(Calc.tdee())} kcal</b></p>
      <h4>3 · Goal adjustment</h4>
      <p class="small mono">${UI.n0(Calc.tdee())} ${Calc.GOALS[p.goal].delta === 0 ? '± 0%' : (Calc.GOALS[p.goal].delta > 0 ? '+' : '−') + Math.abs(Calc.GOALS[p.goal].delta * 100) + '%'} = <b>${UI.n0(t.kcal)} kcal</b> (floor ${UI.n0(t.floor)})</p>
      <h4>4 · Macros</h4>
      <ul><li>Protein ${Calc.GOALS[p.goal].protein} g per kg → <b>${t.protein} g</b></li>
        <li>Fat 25% of calories → <b>${t.fat} g</b></li>
        <li>Carbs — whatever is left → <b>${t.carbs} g</b></li></ul>
      <div class="note mt"><b>These are a starting point, not the truth.</b> The formula estimates; your weight trend measures. That is why the weekly check-in adjusts the number from what actually happened rather than recalculating the formula.</div>`);
  }

  function override() {
    window.openModal(`<h2 style="font-size:22px">Override calorie target</h2>
      <p class="small mt">Use this when you or your coach have a reason to differ from the formula. The safety floor (${UI.n0(Calc.targets().floor)} kcal) still applies.</p>
      <label class="field mt"><span>Daily calories (leave empty to use the formula)</span>
        <input class="inp" id="ovVal" type="number" value="${Store.data.plan.overrideKcal || ''}"></label>
      <button class="btn btn-primary" id="ovSave" style="width:100%">Save</button>`, {
      onMount: (r) => r.querySelector('#ovSave').addEventListener('click', () => {
        const v = +r.querySelector('#ovVal').value;
        Store.data.plan.overrideKcal = v > 0 ? Math.max(v, Calc.targets().floor) : null;
        Store.save(); window.closeModal(); render();
      })
    });
  }

  /* shared "please onboard first" panel */
  function notReady(where) {
    return `<div class="c" style="text-align:center;padding:50px 24px">
      <span style="font-size:40px">🚀</span>
      <h3 style="font-size:22px;margin-top:12px">Create your plan first</h3>
      <p class="small" style="max-width:460px;margin:8px auto 0">This screen works from your goal, your numbers and your logs. Set them up once — it takes about a minute.</p>
      <div class="inline mt2" style="justify-content:center">
        <button class="btn btn-primary" data-start-onboarding>Create my plan</button>
        <button class="btn btn-ghost" data-load-demo>Load demo data</button>
      </div></div>`;
  }
  function wireNotReady(el) {
    UI.click(el, '[data-start-onboarding]', () => Onboarding.start());
    UI.click(el, '[data-load-demo]', () => { Store.seedDemo(); App.refreshAll(); window.toast('✨', 'Demo data loaded', '8 weeks of a realistic member.'); });
  }

  return { render, notReady, wireNotReady };
})();

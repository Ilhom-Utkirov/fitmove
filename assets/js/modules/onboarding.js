/* ===== FitMove — registration & onboarding (member module 1) ==================
 * Collects: goal, age, sex, height, weight, waist, activity, experience,
 * training days, food preferences, injuries, consent.  Spec: docs/spec/01-member-app.md
 * ============================================================================ */

const Onboarding = (() => {
  let step = 0, draft = null;

  const STEPS = ['Goal', 'About you', 'Activity', 'Training', 'Consent'];

  function start() {
    step = 0;
    draft = JSON.parse(JSON.stringify(Store.data.profile));
    draft.targetWeight = null;
    draft.trainingDays = Store.data.plan.trainingDays.slice();
    draft.consents = Object.assign({}, Store.data.consents);
    render();
  }

  function render() {
    window.openModal(`
      <div class="steps">${STEPS.map((_, i) => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</div>
      <p class="tiny" style="margin-bottom:6px">Step ${step + 1} of ${STEPS.length} · ${UI.esc(STEPS[step])}</p>
      <div id="obBody">${body()}</div>
      <div class="row" style="margin-top:22px">
        ${step > 0 ? '<button class="btn btn-ghost" id="obBack">Back</button>' : ''}
        <button class="btn btn-primary" id="obNext" style="flex:1">${step === STEPS.length - 1 ? 'Create my plan →' : 'Continue →'}</button>
      </div>`,
      { onMount: wire, closable: Store.data.profile.onboarded });
  }

  function body() {
    const p = draft;
    if (step === 0) return `
      <h2 style="letter-spacing:-.03em">What are you here for?</h2>
      <p class="small mt">Pick the one that matters most right now. You can change it any time — the plan adapts.</p>
      <div class="stack mt">
        ${Object.entries(Calc.GOALS).map(([k, g]) => `
          <button class="c click" data-goal="${k}" style="text-align:left;border-color:${p.goal === k ? 'var(--accent)' : 'var(--line)'};background:${p.goal === k ? 'rgba(64,232,255,.07)' : ''}">
            <div class="inline"><span style="font-size:24px">${g.emoji}</span>
              <div><b style="font-size:15px">${g.label}</b>
              <div class="tiny">${goalHint(k)}</div></div></div>
          </button>`).join('')}
      </div>`;

    if (step === 1) return `
      <h2 style="letter-spacing:-.03em">A few numbers</h2>
      <p class="small mt">Used only to calculate your targets. Stored on this device in the prototype.</p>
      <div class="mt">
        <label class="field"><span>Name (optional)</span><input class="inp" id="obName" value="${UI.esc(p.name)}" placeholder="What should Coach Vita call you?"></label>
        <div class="f2">
          <label class="field"><span>Age</span><input class="inp" id="obAge" type="number" min="14" max="90" value="${p.age}"></label>
          <label class="field"><span>Sex (for the calorie formula)</span>
            <select class="inp" id="obSex"><option value="male"${p.sex === 'male' ? ' selected' : ''}>Male</option><option value="female"${p.sex === 'female' ? ' selected' : ''}>Female</option></select></label>
        </div>
        <div class="f2">
          <label class="field"><span>Height (cm)</span><input class="inp" id="obH" type="number" min="120" max="230" value="${p.height}"></label>
          <label class="field"><span>Weight (kg)</span><input class="inp" id="obW" type="number" step="0.1" min="35" max="300" value="${p.startWeight}"></label>
        </div>
        <div class="f2">
          <label class="field"><span>Waist (cm) — optional but useful</span><input class="inp" id="obWa" type="number" step="0.5" value="${p.waist || ''}" placeholder="Measure at the navel"></label>
          <label class="field"><span>District</span>
            <select class="inp" id="obD">${DISTRICTS.filter(d => d !== 'All').map(d => `<option${p.district === d ? ' selected' : ''}>${d}</option>`).join('')}</select></label>
        </div>
        <div class="note"><b>Why waist?</b> Waist often moves before the scale does. When both are logged, we can tell you whether the change is mostly fat — the scale alone cannot.</div>
      </div>`;

    if (step === 2) return `
      <h2 style="letter-spacing:-.03em">How active are you now?</h2>
      <p class="small mt">Be honest rather than optimistic — an inflated number gives you a target you cannot hit.</p>
      <div class="stack mt">
        ${[[1.2, 'Sedentary', 'Desk job, little deliberate exercise'],
           [1.375, 'Lightly active', 'Some walking, 1–3 sessions a week'],
           [1.55, 'Moderately active', 'On your feet often, 3–5 sessions a week'],
           [1.725, 'Very active', 'Physical job or 6–7 sessions a week']].map(([v, t, s]) => `
          <button class="c click" data-act="${v}" style="text-align:left;border-color:${+p.activity === v ? 'var(--accent)' : 'var(--line)'};background:${+p.activity === v ? 'rgba(64,232,255,.07)' : ''}">
            <b style="font-size:15px">${t}</b><div class="tiny">${s}</div></button>`).join('')}
      </div>
      <label class="field mt2"><span>Training experience</span>
        <select class="inp" id="obExp">
          <option value="beginner"${p.experience === 'beginner' ? ' selected' : ''}>Complete beginner — never trained regularly</option>
          <option value="returning"${p.experience === 'returning' ? ' selected' : ''}>Returning after a break</option>
          <option value="intermediate"${p.experience === 'intermediate' ? ' selected' : ''}>Intermediate — 6+ months consistent</option>
          <option value="advanced"${p.experience === 'advanced' ? ' selected' : ''}>Advanced — years of structured training</option>
        </select></label>`;

    if (step === 3) return `
      <h2 style="letter-spacing:-.03em">Your week</h2>
      <p class="small mt">Which days can you realistically train? Three is enough to start.</p>
      <div class="days mt" id="obDays">
        ${D.DAYS.map((d, i) => `<button type="button" data-d="${i}" class="${p.trainingDays.includes(i) ? 'on' : ''}">${d[0]}</button>`).join('')}
      </div>
      <label class="field mt2"><span>Food preferences</span>
        <div class="chipset" id="obPrefs">
          ${['halal', 'vegetarian', 'no dairy', 'no gluten', 'budget-friendly', 'quick meals'].map(t =>
            `<button type="button" class="chip${p.prefs.includes(t) ? ' on' : ''}" data-p="${t}">${t}</button>`).join('')}
        </div></label>
      <label class="field mt2"><span>Injuries, pain or conditions we should know about</span>
        <textarea class="inp" id="obInj" rows="2" placeholder="e.g. lower-back stiffness, knee pain, pregnancy, diabetes">${UI.esc(p.injuries)}</textarea></label>
      <div class="note warn"><b>Not medical advice.</b> FitMove gives general fitness and nutrition guidance. For injuries, pregnancy, diabetes, medication or a chronic condition, talk to a doctor before starting — and tell your coach.</div>`;

    // consent
    const c = p.consents;
    return `
      <h2 style="letter-spacing:-.03em">Your data, your choices</h2>
      <p class="small mt">Each of these is separate and you can change any of them later in Profile → Privacy.</p>
      <div class="mt">
        ${UI.toggle('cs_terms', 'Terms & privacy policy', 'Required to use FitMove', c.terms)}
        ${UI.toggle('cs_health', 'Process my health data', 'Weight, measurements and logs — required for plan features', c.health)}
        ${UI.toggle('cs_photos', 'Progress photos', 'Stored privately on this device. Never public.', c.photos)}
        ${UI.toggle('cs_coachData', 'Let my coach see my numbers', 'Weight, measurements, logs and adherence', c.coachData)}
        ${UI.toggle('cs_coachMedia', 'Let my coach see my photos', 'Separate from the above. Off by default.', c.coachMedia)}
        ${UI.toggle('cs_community', 'Join the community', 'Feed, groups and challenges', c.community)}
        ${UI.toggle('cs_marketing', 'Product news and offers', 'Optional', c.marketing)}
      </div>
      <div class="note safe mt"><b>What we never do:</b> show your body photos to anyone without your permission, rank you against other members by weight, or tell you that you have a medical condition.</div>`;
  }

  const goalHint = (k) => ({
    fatloss: 'A moderate deficit, high protein, and a pace you can actually hold.',
    muscle: 'A small surplus, progressive training, and enough sleep.',
    maintain: 'Hold your weight while training and eating consistently.',
    fitness: 'Build cardio and strength — the scale is not the goal.',
    habits: 'Steps, sleep, water and consistency first. No calorie target.',
  })[k];

  function collect() {
    const g = (id) => document.getElementById(id);
    if (step === 1) {
      draft.name = g('obName').value.trim();
      draft.age = UI.clamp(+g('obAge').value || 26, 14, 90);
      draft.sex = g('obSex').value;
      draft.height = UI.clamp(+g('obH').value || 175, 120, 230);
      draft.startWeight = UI.clamp(+g('obW').value || 80, 35, 300);
      draft.waist = +g('obWa').value || null;
      draft.district = g('obD').value;
    }
    if (step === 2) draft.experience = g('obExp').value;
    if (step === 3) draft.injuries = g('obInj').value.trim();
    if (step === 4) {
      ['terms', 'health', 'photos', 'coachData', 'coachMedia', 'community', 'marketing']
        .forEach(k => draft.consents[k] = g('cs_' + k).checked);
    }
  }

  function wire(root) {
    UI.click(root, '[data-goal]', (el) => { draft.goal = el.dataset.goal; render(); });
    UI.click(root, '[data-act]', (el) => { draft.activity = +el.dataset.act; render(); });
    UI.click(root, '#obDays button', (el) => {
      const i = +el.dataset.d;
      draft.trainingDays = draft.trainingDays.includes(i) ? draft.trainingDays.filter(x => x !== i) : [...draft.trainingDays, i];
      el.classList.toggle('on');
    });
    UI.click(root, '#obPrefs .chip', (el) => {
      const t = el.dataset.p;
      draft.prefs = draft.prefs.includes(t) ? draft.prefs.filter(x => x !== t) : [...draft.prefs, t];
      el.classList.toggle('on');
    });
    const back = root.querySelector('#obBack');
    if (back) back.addEventListener('click', () => { collect(); step--; render(); });
    root.querySelector('#obNext').addEventListener('click', () => {
      collect();
      if (step === 3 && !draft.trainingDays.length) { window.toast('📅', 'Pick at least one day', 'Even one training day is a start.'); return; }
      if (step === 4) {
        if (!draft.consents.terms || !draft.consents.health) {
          window.toast('⚠️', 'Consent required', 'Terms and health-data processing are needed for the plan.');
          return;
        }
        return finish();
      }
      step++; render();
    });
  }

  function finish() {
    const d = Store.data;
    Object.assign(d.profile, {
      onboarded: true, name: draft.name, age: draft.age, sex: draft.sex, height: draft.height,
      startWeight: draft.startWeight, waist: draft.waist, activity: draft.activity, goal: draft.goal,
      experience: draft.experience, prefs: draft.prefs, injuries: draft.injuries,
      district: draft.district, createdAt: d.profile.createdAt || D.today(),
    });
    Object.assign(d.consents, draft.consents);
    const suggested = draft.goal === 'fatloss' ? +(draft.startWeight * 0.9).toFixed(1)
      : draft.goal === 'muscle' ? +(draft.startWeight * 1.05).toFixed(1) : draft.startWeight;
    Object.assign(d.plan, {
      startDate: D.today(), targetWeight: suggested, trainingDays: draft.trainingDays.sort((a, b) => a - b),
      programmeId: draft.experience === 'beginner' ? 'w1' : draft.experience === 'advanced' ? 'w4' : 'w3',
    });
    Store.addWeight(draft.startWeight, 'manual');
    if (draft.waist) Store.addMeasure({ waist: draft.waist });
    Store.save();
    window.closeModal();
    window.go('today');
    window.toast('🎉', 'Your plan is ready', 'Open My Plan to see how we calculated it.');
  }

  return { start, isDone: () => Store.data.profile.onboarded };
})();

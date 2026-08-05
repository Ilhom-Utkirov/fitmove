/* ===== FitMove — client state, plan maths and demo seeding =====================
 * Everything the member app knows lives here, in localStorage.
 * A real deployment replaces this module with API calls; the shape stays the same.
 * Spec: docs/spec/15-data-model-permissions.md
 * ============================================================================ */

/* ---------- date helpers (exposed as D) ---------- */
const D = {
  key(d) { const x = d instanceof Date ? d : new Date(d); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); },
  today() { return D.key(new Date()); },
  add(dateKey, days) { const d = new Date(dateKey + 'T00:00:00'); d.setDate(d.getDate() + days); return D.key(d); },
  diff(a, b) { return Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 86400000); },
  dow(dateKey) { return (new Date(dateKey + 'T00:00:00').getDay() + 6) % 7; },   // Mon = 0
  // Dates come from the browser in the active language rather than the dictionary,
  // so month and weekday names decline correctly in Uzbek and Russian.
  loc() { return typeof I18n !== 'undefined' ? I18n.locale() : undefined; },
  short(dateKey) { return new Date(dateKey + 'T00:00:00').toLocaleDateString(D.loc(), { day: 'numeric', month: 'short' }); },
  long(dateKey) { return new Date(dateKey + 'T00:00:00').toLocaleDateString(D.loc(), { weekday: 'long', day: 'numeric', month: 'long' }); },
  DAYS: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
};

const Store = (() => {
  const KEY = 'fitmove_v2';

  const blank = () => ({
    v: 2,
    profile: {
      onboarded: false, name: '', age: 26, sex: 'male', height: 175,
      startWeight: 85, waist: 95, activity: 1.375, goal: 'fatloss',
      experience: 'beginner', prefs: [], injuries: '', language: 'en',
      district: 'Yunusobod', createdAt: D.today(),
    },
    consents: {
      terms: true, health: true, photos: false, coachData: false, coachMedia: false,
      publicShare: false, community: true, marketing: false, corporate: false, research: false,
    },
    plan: {
      startDate: D.today(), targetWeight: null, pace: 0.5, lengthDays: 84,
      programmeId: 'w1', trainingDays: [0, 2, 4], overrideKcal: null, coachId: 'i1',
    },
    logs: { food: {}, workouts: [], weights: [], measures: [], habits: {}, checkins: [], photos: [], lessons: [], leads: [] },
    favourites: [], recent: [],
    points: 0, challenges: [], reactions: {},
    membership: { plan: 'free', since: D.today(), renews: null, history: [] },
    support: [],
    ui: { role: 'member', demo: false },
  });

  let data = blank();
  const subs = [];

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.v === 2) data = Object.assign(blank(), parsed);
      }
    } catch { /* corrupt storage — start clean */ }
    return data;
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* quota / private mode */ }
    subs.forEach(f => { try { f(); } catch { } });
  }

  const on = (fn) => subs.push(fn);
  const reset = () => { data = blank(); save(); };

  /* ---------- convenience accessors ---------- */
  const foodOn = (date) => (data.logs.food[date] ||= []);
  const habitOn = (date) => (data.logs.habits[date] ||= { water: 0, steps: 0, sleep: 0, mood: 0, stress: 0, stretch: false });

  function addFood(date, entry) {
    foodOn(date).push(Object.assign({ id: 'f' + Date.now() + Math.floor(Math.random() * 999) }, entry));
    data.recent = [entry.foodId, ...data.recent.filter(x => x !== entry.foodId)].slice(0, 20);
    award(2, 'food_logged');
    save();
  }
  function removeFood(date, id) {
    data.logs.food[date] = foodOn(date).filter(e => e.id !== id);
    save();
  }
  function addWeight(kg, source = 'scale', date = D.today()) {
    data.logs.weights = data.logs.weights.filter(w => w.date !== date);
    data.logs.weights.push({ date, kg: +kg, source });
    data.logs.weights.sort((a, b) => a.date < b.date ? -1 : 1);
    save();
  }
  function addMeasure(m, date = D.today()) {
    data.logs.measures = data.logs.measures.filter(x => x.date !== date);
    data.logs.measures.push(Object.assign({ date }, m));
    data.logs.measures.sort((a, b) => a.date < b.date ? -1 : 1);
    save();
  }
  function addWorkout(w) {
    data.logs.workouts.push(Object.assign({ id: 'w' + Date.now(), date: D.today() }, w));
    award(20, 'workout_completed');
    save();
  }
  function award(points, action) {
    data.points += points;
    (data.membership.history ||= []);
    return data.points;
  }
  function toggleFavourite(foodId) {
    data.favourites = data.favourites.includes(foodId)
      ? data.favourites.filter(x => x !== foodId) : [...data.favourites, foodId];
    save();
  }

  /* ---------- demo seeding (deterministic) ---------- */
  function rng(seed) { return () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296; }

  function seedDemo() {
    const r = rng(20260729);
    data = blank();
    const days = 56;
    const start = D.add(D.today(), -days + 1);

    Object.assign(data.profile, {
      onboarded: true, name: 'Aziz', age: 27, sex: 'male', height: 178,
      startWeight: 92.4, waist: 101, activity: 1.375, goal: 'fatloss',
      experience: 'beginner', prefs: ['halal'], injuries: 'Mild lower-back stiffness',
      district: 'Yunusobod', createdAt: start,
    });
    Object.assign(data.plan, { startDate: start, targetWeight: 82, pace: 0.5, programmeId: 'w1', trainingDays: [0, 2, 4] });
    Object.assign(data.consents, { photos: true, coachData: true, community: true });
    data.ui.demo = true;
    data.membership = { plan: 'plus', since: start, renews: D.add(D.today(), 12), history: [] };
    data.challenges = ['ch1', 'ch3'];

    let w = 92.4;
    for (let i = 0; i < days; i++) {
      const date = D.add(start, i);
      const dow = D.dow(date);

      // weight: steady trend down with realistic daily noise, a stall in weeks 5–6
      const rate = (i > 28 && i < 43) ? 0.02 : 0.075;
      w -= rate + (r() - 0.5) * 0.12;
      if (r() > 0.25) data.logs.weights.push({ date, kg: +(w + (r() - 0.5) * 1.1).toFixed(1), source: 'scale' });

      // measurements every 14 days
      if (i % 14 === 0) {
        data.logs.measures.push({
          date, waist: +(101 - i * 0.105).toFixed(1), chest: +(106 - i * 0.03).toFixed(1),
          hip: +(104 - i * 0.05).toFixed(1), thigh: +(62 - i * 0.02).toFixed(1), arm: +(33 + i * 0.008).toFixed(1),
        });
        data.logs.photos.push({ date, note: i === 0 ? 'Start' : 'Week ' + (i / 7), private: true });
      }

      // habits
      data.logs.habits[date] = {
        water: Math.min(8, Math.round(4 + r() * 4)),
        steps: Math.round(5200 + r() * 5200 + (dow < 5 ? 0 : 1400)),
        sleep: +(6.2 + r() * 1.9).toFixed(1),
        mood: Math.round(3 + r() * 2), stress: Math.round(1 + r() * 3), stretch: r() > 0.55,
      };

      // food: 4–5 days a week logged fully, one weekend day skipped
      const logs = r() > (dow >= 5 ? 0.45 : 0.12);
      if (logs) {
        const meals = [['breakfast', 0.25], ['lunch', 0.35], ['dinner', 0.3], ['snack', 0.1]];
        const target = 2050 + (r() - 0.5) * 260;
        data.logs.food[date] = meals.map(([meal, share], k) => {
          const kcal = Math.round(target * share);
          return {
            id: `s${i}_${k}`, foodId: 'demo', name: DEMO_MEALS[meal][Math.floor(r() * DEMO_MEALS[meal].length)],
            meal, grams: 0, portion: 'Standard serving', kcal,
            p: Math.round(kcal * 0.3 / 4), c: Math.round(kcal * 0.42 / 4), f: Math.round(kcal * 0.28 / 9), fibre: Math.round(3 + r() * 4),
          };
        });
      }

      // workouts on training days, ~85% adherence
      if ([0, 2, 4].includes(dow) && r() > 0.15) {
        data.logs.workouts.push({
          id: 'sw' + i, date, programmeId: 'w1', title: dow === 0 ? 'Full Body A' : dow === 2 ? 'Full Body B' : 'Fat Burner HIIT',
          duration: Math.round(32 + r() * 18), rpe: Math.round(6 + r() * 2.5), pain: false, note: '',
          exercises: [
            { name: 'Goblet squat', sets: [{ w: 16 + Math.floor(i / 14) * 2, r: 12, done: true }, { w: 16 + Math.floor(i / 14) * 2, r: 11, done: true }, { w: 16 + Math.floor(i / 14) * 2, r: 10, done: true }] },
            { name: 'Push-up', sets: [{ w: 0, r: 10 + Math.floor(i / 10), done: true }, { w: 0, r: 9 + Math.floor(i / 10), done: true }, { w: 0, r: 8 + Math.floor(i / 12), done: true }] },
            { name: 'Seated row', sets: [{ w: 30 + Math.floor(i / 10) * 2.5, r: 12, done: true }, { w: 30 + Math.floor(i / 10) * 2.5, r: 11, done: true }] },
          ],
        });
      }

      // weekly check-in on Sundays
      if (dow === 6 && i > 4) {
        const stalled = i > 30 && i < 45;
        data.logs.checkins.push({
          date, hunger: Math.round(2 + r() * 2), energy: Math.round(3 + r() * 2),
          sleep: Math.round(3 + r() * 2), stress: Math.round(2 + r() * 2),
          adherence: Math.round(65 + r() * 30),
          decision: stalled ? 'review' : 'hold',
          message: stalled
            ? 'Progress has slowed for two weeks. Before reducing calories, let us review logging consistency, activity, sleep and hunger.'
            : 'Your weight trend is moving at the expected rate. No calorie change is needed.',
        });
      }
    }

    data.logs.lessons = ['l1', 'l2', 'l7'];
    data.points = 1240;
    data.logs.leads = [{ date: D.add(D.today(), -6), venueId: 'g2', status: 'contacted' }];
    save();
  }

  const DEMO_MEALS = {
    breakfast: ['Non + qatiq + tuxum', 'Oatmeal with berries', 'Suzma, non, ko\'k choy'],
    lunch: ['Osh (standard serving)', 'Grilled chicken & salad', 'Mastava + non'],
    dinner: ['Baked fish & vegetables', 'Lag\'mon (bowl)', 'Chicken shashlik + achichuk'],
    snack: ['Qatiq + walnuts', 'Apple + peanut butter', 'Cottage cheese'],
  };

  function exportJson() {
    return JSON.stringify({ exportedAt: new Date().toISOString(), app: 'FitMove', data }, null, 2);
  }

  load();
  return {
    get data() { return data; },
    save, on, reset, seedDemo, exportJson,
    foodOn, habitOn, addFood, removeFood, addWeight, addMeasure, addWorkout, award, toggleFavourite,
  };
})();

/* ===== plan maths & derived metrics ========================================
 * Spec: docs/spec/02-transformation-body.md, docs/spec/11-analytics-churn.md
 * ========================================================================= */
const Calc = (() => {
  const GOALS = {
    fatloss: { label: 'Fat loss', delta: -0.20, protein: 1.8, emoji: '🔥' },
    muscle: { label: 'Muscle gain', delta: +0.12, protein: 2.0, emoji: '💪' },
    maintain: { label: 'Maintain weight', delta: 0, protein: 1.6, emoji: '⚖️' },
    fitness: { label: 'Improve fitness', delta: 0, protein: 1.6, emoji: '🏃' },
    habits: { label: 'Better health habits', delta: 0, protein: 1.4, emoji: '🌱' },
  };

  const p = () => Store.data.profile;

  /** Latest raw scale reading, else the onboarding weight. */
  function latestWeight() {
    const w = Store.data.logs.weights;
    return w.length ? w[w.length - 1].kg : p().startWeight;
  }

  /** Exponentially-weighted trend weight — never show a single day's reading as "your weight". */
  function trendWeight() {
    const w = Store.data.logs.weights;
    if (!w.length) return p().startWeight;
    let t = w[0].kg;
    for (let i = 1; i < w.length; i++) t = t + 0.25 * (w[i].kg - t);
    return +t.toFixed(1);
  }

  /** Trend series for charting: [{date, kg, trend}] */
  function trendSeries() {
    const w = Store.data.logs.weights;
    if (!w.length) return [];
    let t = w[0].kg;
    return w.map((x, i) => { t = i === 0 ? x.kg : t + 0.25 * (x.kg - t); return { date: x.date, kg: x.kg, trend: +t.toFixed(2) }; });
  }

  /** kg per week over the last `days` of trend. Negative = losing. */
  function weeklyRate(days = 21) {
    const s = trendSeries();
    if (s.length < 4) return 0;
    const last = s[s.length - 1];
    const from = s.find(x => D.diff(x.date, last.date) <= days) || s[0];
    const span = Math.max(1, D.diff(from.date, last.date));
    return +(((last.trend - from.trend) / span) * 7).toFixed(2);
  }

  function bmr() {
    const kg = trendWeight(), { height, age, sex } = p();
    return Math.round(10 * kg + 6.25 * height - 5 * age + (sex === 'female' ? -161 : 5));
  }
  const tdee = () => Math.round(bmr() * p().activity);

  /** Daily targets. Floor at BMR × 1.1 — the app must never go below it (docs/16). */
  function targets() {
    const g = GOALS[p().goal] || GOALS.fatloss;
    const floor = Math.round(bmr() * 1.1);
    let kcal = Store.data.plan.overrideKcal || Math.round(tdee() * (1 + g.delta));
    const floored = kcal < floor;
    kcal = Math.max(kcal, floor);
    const kg = trendWeight();
    const protein = Math.round(g.protein * kg);
    const fat = Math.round(kcal * 0.25 / 9);
    const carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));
    return { kcal, protein, carbs, fat, fibre: 30, water: 8, steps: 8000, floor, floored, goal: g };
  }

  function targetRange() {
    const t = Store.data.plan.targetWeight;
    if (!t) return null;
    return { low: +(t - 1.5).toFixed(1), high: +(t + 1.5).toFixed(1), mid: t };
  }

  /** Weeks to target as a range, from the actual trend rate. */
  function milestone() {
    const range = targetRange(); if (!range) return null;
    const rate = weeklyRate();
    const togo = trendWeight() - range.mid;
    if (togo <= 0) return { reached: true };
    if (rate >= -0.05) return { reached: false, unknown: true };
    const weeks = togo / Math.abs(rate);
    return { reached: false, min: Math.max(1, Math.floor(weeks * 0.85)), max: Math.ceil(weeks * 1.25), togo: +togo.toFixed(1) };
  }

  /* ---------- daily rollups ---------- */
  function dayTotals(date = D.today()) {
    const list = Store.data.logs.food[date] || [];
    return list.reduce((a, e) => ({
      kcal: a.kcal + (e.kcal || 0), p: a.p + (e.p || 0), c: a.c + (e.c || 0),
      f: a.f + (e.f || 0), fibre: a.fibre + (e.fibre || 0),
    }), { kcal: 0, p: 0, c: 0, f: 0, fibre: 0 });
  }

  const habits = (date = D.today()) => Store.data.logs.habits[date] || { water: 0, steps: 0, sleep: 0, mood: 0, stress: 0, stretch: false };
  const workoutOn = (date) => Store.data.logs.workouts.find(w => w.date === date);
  const isTrainingDay = (date = D.today()) => Store.data.plan.trainingDays.includes(D.dow(date));

  function loggedDays(days = 7) {
    let n = 0;
    for (let i = 0; i < days; i++) { const d = D.add(D.today(), -i); if ((Store.data.logs.food[d] || []).length) n++; }
    return n;
  }
  function workoutsIn(days = 7) {
    const from = D.add(D.today(), -days + 1);
    return Store.data.logs.workouts.filter(w => w.date >= from).length;
  }

  /** Adherence = logging + training + habits over the last 7 days. */
  function adherence() {
    const logging = loggedDays(7) / 7;
    const planned = Store.data.plan.trainingDays.length || 3;
    const training = Math.min(1, workoutsIn(7) / planned);
    let hab = 0;
    for (let i = 0; i < 7; i++) { const h = habits(D.add(D.today(), -i)); hab += ((h.water >= 6 ? 1 : 0) + (h.steps >= 8000 ? 1 : 0)) / 2; }
    return Math.round(((logging * 0.4 + training * 0.4 + (hab / 7) * 0.2)) * 100);
  }

  function streak() {
    let n = 0;
    for (let i = 0; i < 400; i++) {
      const d = D.add(D.today(), -i);
      const active = (Store.data.logs.food[d] || []).length || workoutOn(d) || (Store.data.logs.habits[d]?.water > 0);
      if (active) n++; else if (i > 0) break;
    }
    return n;
  }

  const dayOfPlan = () => Math.max(1, D.diff(Store.data.plan.startDate, D.today()) + 1);
  const planLength = () => Store.data.plan.lengthDays || 84;

  function lastCheckin() { const c = Store.data.logs.checkins; return c.length ? c[c.length - 1] : null; }
  function checkinDue() {
    const last = lastCheckin();
    return !last || D.diff(last.date, D.today()) >= 7;
  }

  /* ---------- weekly check-in decision engine (docs/spec/03-nutrition.md) ---------- */
  function checkinDecision(answers) {
    const rate = weeklyRate(14);
    const logging = loggedDays(7);
    const goal = p().goal;
    const target = goal === 'fatloss' ? -Store.data.plan.pace : goal === 'muscle' ? +0.2 : 0;
    const t = targets();

    if (logging < 3) return {
      key: 'nodata', title: 'Not enough data to adjust', delta: 0,
      msg: `There isn't enough data to adjust safely — you logged ${logging} day${logging === 1 ? '' : 's'} this week. Aim for 5 logged days and we'll review again next week.`,
    };
    if (goal !== 'fatloss' && goal !== 'muscle') return {
      key: 'hold', title: 'Keep going', delta: 0,
      msg: 'Your goal is habit-based, so there is nothing to adjust. Keep the streak alive.',
    };
    if (rate < target - 0.35) return {
      key: 'up', title: 'We\'ll add calories', delta: +150,
      msg: `You're losing faster than planned (${rate.toFixed(2)} kg/week vs a ${Math.abs(target)} kg target). We'll add 150 kcal to protect muscle and energy.`,
    };
    if (rate <= target + 0.15) return {
      key: 'hold', title: 'No change needed', delta: 0,
      msg: 'Your weight trend is moving at the expected rate. No calorie change is needed.',
    };
    if (answers && (answers.hunger >= 4 || answers.sleep <= 2)) return {
      key: 'break', title: 'Hold the target this week', delta: 0,
      msg: 'Hunger and sleep are the limiter right now, not calories. We\'ll hold your target and focus on sleep and protein this week.',
    };
    if (logging < 5) return {
      key: 'review', title: 'Review the inputs first', delta: 0,
      msg: 'Progress has slowed. Before reducing calories, let us review logging consistency, activity, sleep and hunger — you logged ' + logging + ' of 7 days.',
    };
    const next = Math.max(t.floor, t.kcal - 100);
    return {
      key: 'down', title: 'Small adjustment', delta: next - t.kcal,
      msg: `Logging looks solid and hunger is manageable — we'll reduce by ${t.kcal - next} kcal and re-check next week.`,
    };
  }

  /* ---------- rule-based churn risk (docs/spec/11-analytics-churn.md) ---------- */
  function churn() {
    let pts = 0; const why = [];
    const daysSinceFood = (() => { for (let i = 0; i < 30; i++) if ((Store.data.logs.food[D.add(D.today(), -i)] || []).length) return i; return 30; })();
    const lastW = Store.data.logs.workouts.slice(-1)[0];
    if (daysSinceFood >= 4) { pts += 15; why.push('No food log for ' + daysSinceFood + ' days'); }
    if (workoutsIn(7) < Store.data.plan.trainingDays.length - 1) { pts += 15; why.push('Two or more workouts missed'); }
    if (checkinDue() && Store.data.logs.checkins.length) { pts += 10; why.push('Weekly check-in missed'); }
    if (!lastW || D.diff(lastW.date, D.today()) > 7) { pts += 30; why.push('No training activity for 7+ days'); }
    const level = pts >= 60 ? 'Critical' : pts >= 40 ? 'High' : pts >= 20 ? 'Medium' : 'Low';
    return { pts, level, why };
  }

  return {
    GOALS, latestWeight, trendWeight, trendSeries, weeklyRate, bmr, tdee, targets, targetRange,
    milestone, dayTotals, habits, workoutOn, isTrainingDay, loggedDays, workoutsIn, adherence,
    streak, dayOfPlan, planLength, lastCheckin, checkinDue, checkinDecision, churn,
  };
})();

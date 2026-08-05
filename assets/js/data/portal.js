/* ===== FitMove — deterministic demo data for the portals =======================
 * Stands in for the API the Instructor / Admin / Operations portals would call.
 * Everything is generated from a fixed seed so the screens are stable between reloads.
 * ============================================================================ */

const PortalData = (() => {
  function rng(seed) { return () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296; }

  const FIRST = ['Aziz', 'Dilnoza', 'Sardor', 'Malika', 'Jasur', 'Nodira', 'Bekzod', 'Kamola', 'Otabek', 'Zilola', 'Rustam', 'Feruza', 'Shahzod', 'Gulnora', 'Ilhom', 'Sevara', 'Doniyor', 'Nigora', 'Akmal', 'Lola', 'Timur', 'Madina', 'Ulugbek', 'Aziza'];
  const LAST = ['Karimov', 'Rasulova', 'Yusupov', 'Toshpulatova', 'Bekmurodov', 'Alieva', 'Umarov', 'Saidova', 'Nazarov', 'Ergasheva'];
  const GOALS = ['fatloss', 'fatloss', 'fatloss', 'muscle', 'maintain', 'fitness', 'habits'];
  const REGIONS = ['Yunusobod', 'Mirzo Ulug\'bek', 'Chilonzor', 'Shayxontohur', 'Yashnobod', 'Mirobod'];
  const SOURCES = ['Instagram', 'Friend referral', 'Gym poster', 'Telegram', 'Search', 'Corporate'];
  const COACHES = [{ id: 'i1', name: 'Kamila Saidova' }, { id: 'i2', name: 'Rustam Aliyev' }, { id: 'i3', name: 'Nilufar Toshpulatova' }];

  let clients = null;

  function build() {
    const r = rng(77002026);
    const out = [];
    for (let i = 0; i < 96; i++) {
      const first = FIRST[Math.floor(r() * FIRST.length)], last = LAST[Math.floor(r() * LAST.length)];
      const days = Math.floor(r() * 120) + 3;
      const registered = D.add(D.today(), -days);
      const goal = GOALS[Math.floor(r() * GOALS.length)];
      const engaged = r();
      const lastActiveDays = engaged > 0.75 ? 0 : engaged > 0.5 ? Math.floor(r() * 3) : engaged > 0.28 ? Math.floor(r() * 9) + 2 : Math.floor(r() * 26) + 7;
      const adherence = Math.max(4, Math.min(98, Math.round(engaged * 100 + (r() - 0.5) * 18)));
      const logging = Math.max(0, Math.min(7, Math.round(engaged * 7 + (r() - 0.5) * 2)));
      const startW = +(62 + r() * 46).toFixed(1);
      const rate = goal === 'muscle' ? +(r() * 0.2).toFixed(2) : -+(r() * 0.75).toFixed(2);
      const weeks = Math.min(16, days / 7);
      const trendW = +(startW + rate * weeks).toFixed(1);
      const sub = r() > 0.82 ? 'trial' : r() > 0.9 ? 'paused' : r() > 0.06 ? 'active' : 'past_due';
      const pain = r() > 0.9;
      const coach = COACHES[Math.floor(r() * COACHES.length)];
      const checkinDaysAgo = Math.floor(r() * 16);

      // rule-based churn score (docs/spec/11-analytics-churn.md)
      let pts = 0; const why = [];
      if (lastActiveDays >= 7) { pts += 30; why.push(`No app open for ${lastActiveDays} days`); }
      if (logging <= 2) { pts += 15; why.push('No food log for 4+ days'); }
      if (adherence < 50) { pts += 15; why.push('Two or more workouts missed'); }
      if (checkinDaysAgo > 7) { pts += 10; why.push('Weekly check-in missed'); }
      if (sub === 'past_due') { pts += 25; why.push('Subscription payment failed'); }
      if (r() > 0.9) { pts += 15; why.push('Negative satisfaction response'); }
      const level = pts >= 60 ? 'Critical' : pts >= 40 ? 'High' : pts >= 20 ? 'Medium' : 'Low';

      out.push({
        id: 'FM-' + String(1000 + i), name: `${first} ${last}`, avatar: '🙂',
        age: 19 + Math.floor(r() * 30), sex: r() > 0.5 ? 'male' : 'female',
        goal, region: REGIONS[Math.floor(r() * REGIONS.length)], source: SOURCES[Math.floor(r() * SOURCES.length)],
        registered, days, onboarded: r() > 0.08, coachId: coach.id, coachName: coach.name,
        programme: ['Foundation', 'Fat Burner HIIT', 'Gym Starter Full-Body', 'Push / Pull / Legs'][Math.floor(r() * 4)],
        phase: ['Phase 1 · Build the habit', 'Phase 2 · Steady progress', 'Phase 3 · Push and protect'][Math.min(2, Math.floor(days / 30))],
        lastActive: D.add(D.today(), -lastActiveDays), lastActiveDays,
        lastCheckin: D.add(D.today(), -checkinDaysAgo), checkinDaysAgo,
        adherence, logging, workouts28: Math.round(adherence / 100 * 12),
        startWeight: startW, trendWeight: trendW, rate,
        waistDelta: +(rate * weeks * 1.15).toFixed(1),
        protein: Math.round(70 + r() * 70), steps: Math.round(4000 + r() * 7000), sleep: +(5.6 + r() * 2.4).toFixed(1),
        sub, payment: sub === 'past_due' ? 'failed' : sub === 'trial' ? 'trial' : 'ok',
        pain, unread: r() > 0.7 ? Math.ceil(r() * 3) : 0,
        churn: pts, churnLevel: level, churnWhy: why,
        satisfaction: Math.round(3 + r() * 2),
        bodyGrant: r() > 0.35, mediaGrant: r() > 0.7,
      });
    }
    return out;
  }

  const all = () => (clients ||= build());
  const byId = (id) => all().find(c => c.id === id);
  const forCoach = (coachId) => all().filter(c => c.coachId === coachId && c.onboarded);

  /* ---------- aggregate business metrics ---------- */
  function metrics() {
    const cs = all();
    const active7 = cs.filter(c => c.lastActiveDays <= 7).length;
    const active30 = cs.filter(c => c.lastActiveDays <= 30).length;
    return {
      total: cs.length,
      onboarded: cs.filter(c => c.onboarded).length,
      dau: cs.filter(c => c.lastActiveDays === 0).length,
      wau: active7, mau: active30,
      paying: cs.filter(c => c.sub === 'active').length,
      trials: cs.filter(c => c.sub === 'trial').length,
      pastDue: cs.filter(c => c.sub === 'past_due').length,
      atRisk: cs.filter(c => c.churn >= 40).length,
      mrr: cs.filter(c => c.sub === 'active').length * 79000 + cs.filter(c => c.sub === 'active' && c.churn < 20).length * 120000,
      medianRate: median(cs.filter(c => c.goal === 'fatloss').map(c => c.rate)),
      medianWaist: median(cs.filter(c => c.goal === 'fatloss').map(c => c.waistDelta)),
      adherence: Math.round(cs.reduce((a, c) => a + c.adherence, 0) / cs.length),
    };
  }
  const median = (arr) => { if (!arr.length) return 0; const s = arr.slice().sort((a, b) => a - b); return +s[Math.floor(s.length / 2)].toFixed(2); };

  /** Weekly retention cohorts — rows = signup week, cols = weeks since. */
  function cohorts() {
    const r = rng(4242);
    const rows = [];
    for (let w = 0; w < 8; w++) {
      const size = 8 + Math.floor(r() * 16);
      const cells = [100];
      for (let k = 1; k < 8 - w; k++) {
        const prev = cells[k - 1];
        cells.push(Math.max(8, Math.round(prev * (k === 1 ? 0.62 + r() * 0.16 : 0.86 + r() * 0.1))));
      }
      rows.push({ week: `Week ${w + 1}`, size, cells });
    }
    return rows.reverse();
  }

  /** Coach scorecard — never ranked by kilograms lost (docs/11). */
  function coachScores() {
    return COACHES.map(c => {
      const cs = forCoach(c.id);
      return {
        id: c.id, name: c.name, clients: cs.length,
        retention: Math.round(cs.filter(x => x.lastActiveDays <= 14).length / Math.max(1, cs.length) * 100),
        adherence: Math.round(cs.reduce((a, x) => a + x.adherence, 0) / Math.max(1, cs.length)),
        satisfaction: +(cs.reduce((a, x) => a + x.satisfaction, 0) / Math.max(1, cs.length)).toFixed(1),
        responseH: +(2 + (c.id.charCodeAt(1) % 5)).toFixed(1),
        completion: Math.round(55 + (c.id.charCodeAt(1) % 4) * 9),
        incidents: c.id === 'i2' ? 1 : 0,
      };
    });
  }

  const MODERATION = [
    { id: 'r1', type: 'Post', reason: 'Extreme diet advice', reporter: 'FM-1043', excerpt: '"Eat 800 calories and you will lose 10kg in two weeks"', status: 'open', age: '2 h' },
    { id: 'r2', type: 'Comment', reason: 'Body shaming', reporter: 'FM-1012', excerpt: '"You are not trying hard enough, look at yourself"', status: 'open', age: '6 h' },
    { id: 'r3', type: 'Photo', reason: 'First-time poster hold', reporter: 'system', excerpt: 'Before/after photo awaiting review', status: 'open', age: '1 d' },
    { id: 'r4', type: 'Post', reason: 'Selling supplements', reporter: 'FM-1077', excerpt: '"DM me for fat burner, guaranteed results"', status: 'actioned', age: '2 d' },
  ];

  const AUDIT = [
    { when: '09:41', actor: 'kamila@fitmove.uz', role: 'instructor', action: 'body_media:read', subject: 'FM-1004', reason: 'Check-in review' },
    { when: '09:12', actor: 'system', role: 'system', action: 'consent_changed', subject: 'FM-1031', reason: 'Member withdrew photo consent' },
    { when: '08:55', actor: 'admin@fitmove.uz', role: 'admin', action: 'refund_issued', subject: 'FM-1019', reason: 'Duplicate charge' },
    { when: 'Yesterday', actor: 'support@fitmove.uz', role: 'support', action: 'account_read', subject: 'FM-1066', reason: 'Ticket #218' },
    { when: 'Yesterday', actor: 'malika@fitmove.uz', role: 'nutritionist', action: 'lab_document:read', subject: 'FM-1002', reason: 'Consultation prep' },
    { when: '2 days ago', actor: 'admin@fitmove.uz', role: 'admin', action: 'role_granted', subject: 'i3', reason: 'Credentials verified' },
  ];

  return { all, byId, forCoach, metrics, cohorts, coachScores, MODERATION, AUDIT, COACHES };
})();

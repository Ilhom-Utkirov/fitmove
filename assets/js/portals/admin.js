/* ===== FitMove — Admin portal ================================================
 * Business administration. Sensitive body data is masked and permission-gated,
 * and every privileged read is audited.  Spec: docs/10 & docs/11
 * ============================================================================ */

const Admin = (() => {
  let tab = 'overview', userFilter = 'all', bodyPermission = false;

  function render() {
    const el = document.getElementById('view-admin');
    const m = PortalData.metrics();

    el.innerHTML = `
      <div class="page-head">
        <div><h2>Admin portal</h2><div class="sub">${m.total} users · ${m.paying} paying · demo data</div></div>
        <div class="acts">
          <span class="b ${bodyPermission ? 'warn' : ''}">${bodyPermission ? '🔓 body_data:read active' : '🔒 body data locked'}</span>
          <button class="btn btn-sm btn-ghost" id="adPerm">${bodyPermission ? 'Release permission' : 'Request body-data permission'}</button>
        </div>
      </div>
      <div class="seg" id="adTabs" style="margin-bottom:18px">
        <button data-t="overview" class="${tab === 'overview' ? 'on' : ''}">Overview</button>
        <button data-t="users" class="${tab === 'users' ? 'on' : ''}">Users</button>
        <button data-t="studio" class="${tab === 'studio' ? 'on' : ''}">✨ Studio</button>
        <button data-t="retention" class="${tab === 'retention' ? 'on' : ''}">Retention & churn</button>
        <button data-t="outcomes" class="${tab === 'outcomes' ? 'on' : ''}">Programme outcomes</button>
        <button data-t="coaches" class="${tab === 'coaches' ? 'on' : ''}">Instructors</button>
        <button data-t="moderation" class="${tab === 'moderation' ? 'on' : ''}">Moderation</button>
        <button data-t="audit" class="${tab === 'audit' ? 'on' : ''}">Audit log</button>
      </div>
      <div id="adBody">${
        tab === 'overview' ? overview(m) : tab === 'users' ? users() : tab === 'retention' ? retention(m) :
        tab === 'studio' ? Manage.html('admin') :
        tab === 'outcomes' ? outcomes(m) : tab === 'coaches' ? coaches() : tab === 'moderation' ? moderation() : audit()}</div>`;

    UI.click(el, '#adTabs button', (b) => { tab = b.dataset.t; render(); });
    UI.click(el, '#adToTeam', () => { Manage.go('team'); tab = 'studio'; render(); });
    Manage.wire(el, 'admin');
    el.querySelector('#adPerm').addEventListener('click', togglePermission);
    UI.click(el, '[data-user]', (b) => openUser(b.dataset.user));
    UI.click(el, '[data-uf]', (b) => { userFilter = b.dataset.uf; render(); });
    UI.click(el, '[data-mod]', (b) => window.toast('✅', 'Decision recorded', `Report ${b.dataset.mod} → ${b.dataset.act}. The reporter is notified and it can be appealed.`));
  }

  /* ---------------- overview ---------------- */
  function overview(m) {
    const funnel = [
      ['Registered', m.total, 100],
      ['Completed onboarding', m.onboarded, Math.round(m.onboarded / m.total * 100)],
      ['Logged first meal', Math.round(m.onboarded * 0.83), Math.round(m.onboarded * 0.83 / m.total * 100)],
      ['Completed first workout', Math.round(m.onboarded * 0.66), Math.round(m.onboarded * 0.66 / m.total * 100)],
      ['Completed first check-in', Math.round(m.onboarded * 0.42), Math.round(m.onboarded * 0.42 / m.total * 100)],
      ['Connected with a coach', Math.round(m.onboarded * 0.31), Math.round(m.onboarded * 0.31 / m.total * 100)],
      ['Converted to paid', m.paying, Math.round(m.paying / m.total * 100)],
    ];
    return `
      <div class="grid g4">
        ${UI.tile({ k: 'Total users', v: UI.n0(m.total), sub: `${m.onboarded} onboarded`, accent: true })}
        ${UI.tile({ k: 'DAU / WAU / MAU', v: `${m.dau}/${m.wau}/${m.mau}` })}
        ${UI.tile({ k: 'Paying', v: m.paying, sub: `${m.trials} trials · ${m.pastDue} past due` })}
        ${UI.tile({ k: 'MRR', v: UI.n0(m.mrr / 1000) + 'k', unit: 'so\'m' })}
        ${UI.tile({ k: 'At risk', v: m.atRisk, sub: 'high or critical', barClass: 'warn', bar: UI.pct(m.atRisk, m.total) })}
        ${UI.tile({ k: 'Avg adherence', v: m.adherence, unit: '%', bar: m.adherence, barClass: 'ok' })}
        ${UI.tile({ k: 'Median rate', v: UI.n1(m.medianRate), unit: 'kg/wk', sub: 'fat-loss members' })}
        ${UI.tile({ k: 'Median waist', v: UI.n1(m.medianWaist), unit: 'cm', sub: 'fat-loss members' })}
      </div>

      <div class="grid g-side mt2">
        <div class="c">
          <h4>Activation funnel</h4>
          ${funnel.map(([l, v, p]) => UI.barrow(l, p, 100, `${v} · ${p}%`, p > 60 ? 'ok' : p > 30 ? '' : 'warn')).join('')}
          <p class="tiny mt">Activation is defined as <b>onboarded + 3 logged days in week one</b>. One event, defensible, comparable across cohorts.</p>
        </div>
        <div class="stack">
          <div class="c"><h4>Acquisition source</h4>
            ${['Instagram', 'Friend referral', 'Gym poster', 'Telegram', 'Search', 'Corporate'].map(s => {
              const n = PortalData.all().filter(c => c.source === s).length;
              return UI.barrow(s, n, PortalData.all().length, n);
            }).join('')}
          </div>
          <div class="note"><b>No ML churn model yet — and that is correct.</b> At this scale a model would learn noise.
          Rules are explainable to a coach: "did not log for four days and missed the check-in" is actionable; "0.71 probability" is not.</div>
        </div>
      </div>`;
  }

  /* ---------------- users ---------------- */
  function users() {
    const F = { all: () => true, risk: (c) => c.churn >= 40, new: (c) => c.days <= 14, inactive: (c) => c.lastActiveDays >= 7, paying: (c) => c.sub === 'active', trial: (c) => c.sub === 'trial', failed: (c) => c.payment === 'failed', noonboard: (c) => !c.onboarded };
    const labels = { all: 'All', risk: 'Churn risk', new: 'New (14d)', inactive: 'Inactive 7d+', paying: 'Paying', trial: 'Trial', failed: 'Payment failed', noonboard: 'Onboarding incomplete' };
    const list = PortalData.all().filter(F[userFilter] || F.all);

    return `
      <div class="chipset" style="margin-bottom:14px">${Object.entries(labels).map(([k, l]) =>
        `<button class="chip${userFilter === k ? ' on' : ''}" data-uf="${k}">${l}</button>`).join('')}</div>
      <div class="tw"><table class="t">
        <thead><tr><th>User ID</th><th>Name</th><th>Region</th><th>Goal</th><th>Registered</th><th>Onboarding</th><th>Subscription</th><th>Instructor</th><th>Last active</th><th>7d</th><th>30d</th><th>Churn risk</th><th>Payment</th><th>Body data</th></tr></thead>
        <tbody>${list.slice(0, 40).map(c => `<tr class="click" data-user="${c.id}">
          <td class="mono">${c.id}</td>
          <td><b>${UI.esc(c.name)}</b></td>
          <td>${UI.esc(c.region)}</td>
          <td>${Calc.GOALS[c.goal].label}</td>
          <td>${D.short(c.registered)}</td>
          <td>${c.onboarded ? UI.badge('complete', 'ok') : UI.badge('incomplete', 'warn')}</td>
          <td>${UI.badge(c.sub, c.sub === 'active' ? 'ok' : c.sub === 'past_due' ? 'bad' : '')}</td>
          <td class="small">${UI.esc(c.coachName.split(' ')[0])}</td>
          <td>${c.lastActiveDays === 0 ? 'today' : c.lastActiveDays + 'd'}</td>
          <td>${Math.min(7, Math.max(0, 7 - c.lastActiveDays))}</td>
          <td>${Math.min(30, Math.max(0, 30 - c.lastActiveDays))}</td>
          <td>${UI.badge(c.churnLevel, c.churnLevel === 'Critical' ? 'bad' : c.churnLevel === 'High' ? 'warn' : c.churnLevel === 'Medium' ? 'info' : 'ok')}</td>
          <td>${c.payment === 'failed' ? UI.badge('failed', 'bad') : c.payment}</td>
          <td>${bodyPermission ? `${UI.n1(c.trendWeight)} kg` : '<span class="masked">permission required</span>'}</td>
        </tr>`).join('')}</tbody>
      </table></div>
      <p class="tiny mt">Showing ${Math.min(40, list.length)} of ${list.length}. Body-data columns are masked until <code class="mono">body_data:read</code> is granted, and every unmasked read is audited.</p>`;
  }

  function togglePermission() {
    if (bodyPermission) { bodyPermission = false; render(); window.toast('🔒', 'Permission released', 'Body-data columns are masked again.'); return; }
    window.openModal(`<h2 style="font-size:22px">Request body-data access</h2>
      <div class="note warn">Sensitive body data must not be visible to every administrator by default. This request is
      time-limited, requires a reason, and writes an audit row that the member can see in their own privacy screen.</div>
      <label class="field mt"><span>Reason (required)</span><input class="inp" id="apReason" placeholder="e.g. investigating a support ticket about an incorrect target"></label>
      <label class="field"><span>Duration</span><select class="inp"><option>15 minutes</option><option>1 hour</option><option>Until end of shift</option></select></label>
      <button class="btn btn-primary" id="apGo" style="width:100%">Request access</button>`, {
      onMount: (r) => r.querySelector('#apGo').addEventListener('click', () => {
        if (!r.querySelector('#apReason').value.trim()) return window.toast('⚠️', 'Reason required', 'Privileged reads always carry a stated reason.');
        bodyPermission = true; window.closeModal(); render();
        window.toast('🔓', 'Access granted for 15 minutes', 'Audit row written. Affected members can see it.');
      })
    });
  }

  /* ---------------- retention & churn ---------------- */
  function retention(m) {
    const rows = PortalData.cohorts();
    const buckets = ['Low', 'Medium', 'High', 'Critical'].map(l => ({ l, n: PortalData.all().filter(c => c.churnLevel === l).length }));
    const risky = PortalData.all().filter(c => c.churn >= 40).sort((a, b) => b.churn - a.churn);

    return `
      <div class="grid g4">
        ${buckets.map(b => UI.tile({ k: b.l + ' risk', v: b.n, bar: UI.pct(b.n, PortalData.all().length), barClass: b.l === 'Critical' ? 'warn' : b.l === 'Low' ? 'ok' : '' })).join('')}
      </div>

      <div class="c mt2">
        <h4>Weekly retention cohorts</h4>
        <div class="scroll-x"><table class="t" style="min-width:640px">
          <thead><tr><th>Cohort</th><th>Size</th>${Array.from({ length: 8 }, (_, i) => `<th>W${i}</th>`).join('')}</tr></thead>
          <tbody>${rows.map(r => `<tr><td><b>${r.week}</b></td><td>${r.size}</td>
            ${Array.from({ length: 8 }, (_, i) => r.cells[i] != null
              ? `<td style="background:${UI.heatColor(r.cells[i])};text-align:center;font-weight:600">${r.cells[i]}%</td>`
              : '<td></td>').join('')}</tr>`).join('')}</tbody>
        </table></div>
        <p class="tiny mt">Week 1 is where the product is won or lost. Below 45% at W1, adding modules will not help — interview the people who left.</p>
      </div>

      <div class="grid g-side mt2">
        <div class="c">
          <h4>Highest-risk members</h4>
          <div class="rows">${risky.slice(0, 8).map(c => `
            <div class="row-i click" data-user="${c.id}">
              <span class="ic">${c.churnLevel === 'Critical' ? '🚨' : '🔔'}</span>
              <div class="tx"><b>${UI.esc(c.name)}</b><span>${UI.esc(c.churnWhy.join(' · '))}</span></div>
              <span class="rt">${c.churn} pts</span></div>`).join('')}
          </div>
        </div>
        <div class="c">
          <h4>Rule-based scoring</h4>
          <div class="kv">
            <dt>No app open for 7 days</dt><dd>30</dd>
            <dt>Payment failed</dt><dd>25</dd>
            <dt>No food log for 4 days</dt><dd>15</dd>
            <dt>Two workouts missed</dt><dd>15</dd>
            <dt>Negative satisfaction</dt><dd>15</dd>
            <dt>Check-in missed</dt><dd>10</dd>
            <dt>Coach message ignored</dt><dd>10</dd>
            <dt>Repeated pauses</dt><dd>10</dd>
            <dt>Community activity stopped</dt><dd>5</dd>
          </div>
          <p class="tiny mt">0–19 low · 20–39 medium · 40–59 high · 60+ critical (human contact within 48 h).</p>
        </div>
      </div>`;
  }

  /* ---------------- outcomes ---------------- */
  function outcomes(m) {
    const progs = ['Foundation', 'Fat Burner HIIT', 'Gym Starter Full-Body', 'Push / Pull / Legs'];
    return `
      <div class="note"><b>Aggregate only.</b> This dashboard answers "does the programme work?" — not "what does this person weigh?".
      Individual body data lives in Client 360, for the assigned professional.</div>
      <div class="tw mt2"><table class="t">
        <thead><tr><th>Programme</th><th>Participants</th><th>Completion</th><th>Median weight trend</th><th>Median waist</th><th>Workout adherence</th><th>Nutrition adherence</th><th>Dropout</th><th>Satisfaction</th></tr></thead>
        <tbody>${progs.map((p, i) => {
          const cs = PortalData.all().filter(c => c.programme === p);
          const md = (arr) => arr.length ? +arr.slice().sort((a, b) => a - b)[Math.floor(arr.length / 2)].toFixed(2) : 0;
          return `<tr>
            <td><b>${p}</b></td>
            <td>${cs.length}</td>
            <td>${Math.round(cs.filter(c => c.days > 56).length / Math.max(1, cs.length) * 100)}%</td>
            <td>${md(cs.map(c => c.rate))} kg/wk</td>
            <td>${md(cs.map(c => c.waistDelta))} cm</td>
            <td>${Math.round(cs.reduce((a, c) => a + c.adherence, 0) / Math.max(1, cs.length))}%</td>
            <td>${Math.round(cs.reduce((a, c) => a + c.logging, 0) / Math.max(1, cs.length) / 7 * 100)}%</td>
            <td>${Math.round(cs.filter(c => c.lastActiveDays > 14).length / Math.max(1, cs.length) * 100)}%</td>
            <td>${(cs.reduce((a, c) => a + c.satisfaction, 0) / Math.max(1, cs.length)).toFixed(1)} / 5</td>
          </tr>`;
        }).join('')}</tbody>
      </table></div>
      <div class="grid g3 mt2">
        ${UI.tile({ k: 'Median 8-week waist', v: UI.n1(m.medianWaist), unit: 'cm', sub: 'fat-loss members', accent: true })}
        ${UI.tile({ k: 'Median weekly rate', v: UI.n1(m.medianRate), unit: 'kg', sub: 'fat-loss members' })}
        ${UI.tile({ k: 'Safety incidents', v: 0, sub: 'the number that must stay zero' })}
      </div>
      <p class="tiny mt">Report outcomes as medians with ranges. Best-case testimonials are marketing, not evidence — and corporate buyers check.</p>`;
  }

  /* ---------------- coaches ---------------- */
  function coaches() {
    const rows = PortalData.coachScores();
    return `
      <div class="between mg-bar">
        <span class="small">Performance scorecard (demo data). Real accounts are managed in the Studio.</span>
        <button class="btn btn-sm btn-primary" id="adToTeam">👥 Add / edit instructors →</button>
      </div>
      <div class="note danger"><b>Coaches are never ranked by kilograms lost.</b> That metric rewards aggressive deficits,
      discourages honest food logging, and pushes clients who should be resting. Weight change is context, never the ranking.</div>
      <div class="tw mt2"><table class="t">
        <thead><tr><th>Instructor</th><th>Clients</th><th>Retention (14d)</th><th>Client adherence</th><th>Satisfaction</th><th>Response time</th><th>Programme completion</th><th>Safety incidents</th></tr></thead>
        <tbody>${rows.map(r => `<tr>
          <td><b>${UI.esc(r.name)}</b></td><td>${r.clients}</td>
          <td>${r.retention}%</td><td>${r.adherence}%</td><td>${r.satisfaction} / 5</td>
          <td>${r.responseH} h</td><td>${r.completion}%</td>
          <td>${r.incidents ? UI.badge(r.incidents + ' — review', 'bad') : UI.badge('0', 'ok')}</td>
        </tr>`).join('')}</tbody>
      </table></div>
      <div class="grid g3 mt2">
        ${rows.map(r => `<div class="c"><h3>${UI.esc(r.name)}</h3>
          ${UI.barrow('Retention', r.retention, 100, r.retention + '%', 'ok')}
          ${UI.barrow('Adherence', r.adherence, 100, r.adherence + '%')}
          ${UI.barrow('Completion', r.completion, 100, r.completion + '%')}
        </div>`).join('')}
      </div>`;
  }

  /* ---------------- moderation ---------------- */
  function moderation() {
    return `
      <div class="c"><h4>Report queue</h4>
        <div class="rows">${PortalData.MODERATION.map(r => `
          <div class="row-i">
            <span class="ic">${r.status === 'open' ? '⚑' : '✅'}</span>
            <div class="tx"><b>${r.type} · ${UI.esc(r.reason)}</b><span>${UI.esc(r.excerpt)} — reported by ${r.reporter}, ${r.age} ago</span></div>
            <span class="rt">
              ${r.status === 'open' ? `<button class="btn btn-sm btn-ghost" data-mod="${r.id}" data-act="removed">Remove</button>
                <button class="btn btn-sm btn-ghost" data-mod="${r.id}" data-act="kept">Keep</button>` : UI.badge('actioned', 'ok')}
            </span>
          </div>`).join('')}
        </div>
      </div>
      <div class="grid g2 mt2">
        <div class="c"><h4>Prohibited content</h4>
          <ul class="dot-list">
            <li>Extreme diets and very-low-calorie promotion</li>
            <li>Unverified supplement claims</li>
            <li>Medication advice</li>
            <li>Body shaming</li>
            <li>Contact harvesting and off-platform selling</li>
            <li>Before/after content used to sell an unverified product</li>
          </ul>
        </div>
        <div class="c"><h4>Automatic holds</h4>
          <ul class="dot-list">
            <li>First-time posters' body photos</li>
            <li>Posts containing calorie numbers below the safety floor</li>
            <li>Any post reported twice within an hour</li>
            <li>Accounts under 18 posting body photos — blocked, not held</li>
          </ul>
          <p class="tiny mt">Every decision is recorded, the reporter is told the outcome, and it can be appealed.</p>
        </div>
      </div>`;
  }

  /* ---------------- audit ---------------- */
  function audit() {
    return `
      <div class="note"><b>Append-only and hash-chained.</b> Rows cannot be edited or deleted; a broken chain is an alert in the
      operations portal ("audit-log integrity"). Members can see every read of their own body data.</div>
      <div class="tw mt2"><table class="t">
        <thead><tr><th>When</th><th>Actor</th><th>Role</th><th>Action</th><th>Subject</th><th>Reason</th><th>Hash</th></tr></thead>
        <tbody>${PortalData.AUDIT.map((a, i) => `<tr>
          <td>${a.when}</td><td class="mono">${UI.esc(a.actor)}</td><td>${UI.badge(a.role, a.role === 'admin' ? 'warn' : '')}</td>
          <td><b>${UI.esc(a.action)}</b></td><td class="mono">${a.subject}</td><td class="small">${UI.esc(a.reason)}</td>
          <td class="mono">${(0x8f3a21 + i * 7919).toString(16)}…</td>
        </tr>`).join('')}</tbody>
      </table></div>`;
  }

  /* ---------------- user detail ---------------- */
  function openUser(id) {
    const c = PortalData.byId(id); if (!c) return;
    window.openModal(`
      <h2 style="font-size:23px">${UI.esc(c.name)}</h2>
      <div class="meta"><span class="pill mono">${c.id}</span><span class="pill">${UI.esc(c.region)}</span>
        <span class="pill">${Calc.GOALS[c.goal].label}</span><span class="pill">${UI.esc(c.sub)}</span>
        <span class="pill">source: ${UI.esc(c.source)}</span></div>

      <div class="grid g4 mt">
        ${UI.tile({ k: 'Registered', v: D.short(c.registered), sub: c.days + ' days ago' })}
        ${UI.tile({ k: 'Last active', v: c.lastActiveDays === 0 ? 'today' : c.lastActiveDays + 'd ago' })}
        ${UI.tile({ k: 'Churn risk', v: c.churn, unit: 'pts', sub: c.churnLevel, barClass: 'warn', bar: UI.clamp(c.churn, 0, 100) })}
        ${UI.tile({ k: 'Adherence', v: c.adherence, unit: '%' })}
      </div>

      <div class="grid g2 mt">
        <div class="c"><h4>Account & subscription</h4>
          <div class="kv"><dt>Instructor</dt><dd>${UI.esc(c.coachName)}</dd><dt>Programme</dt><dd>${UI.esc(c.programme)}</dd>
            <dt>Subscription</dt><dd>${c.sub}</dd><dt>Payment</dt><dd>${c.payment}</dd>
            <dt>Onboarding</dt><dd>${c.onboarded ? 'complete' : 'incomplete'}</dd></div>
        </div>
        <div class="c"><h4>Body data</h4>
          ${bodyPermission
            ? `<div class="kv"><dt>Trend weight</dt><dd>${UI.n1(c.trendWeight)} kg</dd><dt>Start</dt><dd>${UI.n1(c.startWeight)} kg</dd>
                 <dt>Waist change</dt><dd>${(c.waistDelta > 0 ? '+' : '') + UI.n1(c.waistDelta)} cm</dd></div>
               <div class="note warn mt">This read has been written to the audit log and is visible to the member.</div>`
            : `<div class="note"><b>Masked.</b> Body data requires <code class="mono">body_data:read</code>. Photos and scans require
               <code class="mono">body_media:read</code> plus an active member grant — an admin account alone is never enough.</div>`}
        </div>
      </div>

      <div class="c mt"><h4>Churn signals</h4>
        ${c.churnWhy.length ? `<ul class="dot-list">${c.churnWhy.map(w => `<li>${UI.esc(w)}</li>`).join('')}</ul>` : '<p class="small">None — healthy engagement.</p>'}
      </div>

      <div class="row">
        <button class="btn btn-ghost" style="flex:1" onclick="window.closeModal();window.toast('📨','Retention email queued','Sent with a one-tap resume link.')">Send retention offer</button>
        <button class="btn btn-ghost" style="flex:1" onclick="window.closeModal();window.toast('🎫','Ticket opened','Assigned to support.')">Open support ticket</button>
      </div>`, { wide: true });
  }

  return { render };
})();

/* ===== FitMove — Instructor portal + Client 360 ================================
 * The system flags; the coach decides. It never draws a medical conclusion.
 * Spec: docs/spec/08-coaching-portals.md
 * ============================================================================ */

const Instructor = (() => {
  let tab = 'dashboard', filter = 'all', coachId = 'i1', c360 = 'overview';

  function render() {
    const el = document.getElementById('view-instructor');
    const clients = PortalData.forCoach(coachId);

    el.innerHTML = `
      <div class="page-head">
        <div><h2>Instructor portal</h2><div class="sub">${UI.esc(PortalData.COACHES.find(c => c.id === coachId).name)} · ${clients.length} clients · demo data</div></div>
        <div class="acts">
          <select class="inp" id="inCoach" style="width:auto">${PortalData.COACHES.map(c => `<option value="${c.id}"${c.id === coachId ? ' selected' : ''}>${c.name}</option>`).join('')}</select>
        </div>
      </div>
      <div class="seg" id="inTabs" style="margin-bottom:18px">
        <button data-t="dashboard" class="${tab === 'dashboard' ? 'on' : ''}">Dashboard</button>
        <button data-t="clients" class="${tab === 'clients' ? 'on' : ''}">Clients</button>
        <button data-t="studio" class="${tab === 'studio' ? 'on' : ''}">✨ Studio</button>
        <button data-t="checkins" class="${tab === 'checkins' ? 'on' : ''}">Check-ins</button>
        <button data-t="calendar" class="${tab === 'calendar' ? 'on' : ''}">Calendar</button>
        <button data-t="earnings" class="${tab === 'earnings' ? 'on' : ''}">Earnings</button>
      </div>
      <div id="inBody">${
        tab === 'dashboard' ? dashboard(clients) : tab === 'clients' ? clientList(clients) :
        tab === 'studio' ? Manage.html('instructor') :
        tab === 'checkins' ? checkins(clients) : tab === 'calendar' ? calendar(clients) : earnings(clients)}</div>`;

    UI.click(el, '#inTabs button', (b) => { tab = b.dataset.t; render(); });
    Manage.wire(el, 'instructor');
    el.querySelector('#inCoach').addEventListener('change', (e) => { coachId = e.target.value; render(); });
    UI.click(el, '[data-client]', (b) => open360(b.dataset.client));
    UI.click(el, '[data-filter]', (b) => { filter = b.dataset.filter; tab = 'clients'; render(); });
  }

  /* ---------------- dashboard ---------------- */
  function dashboard(cs) {
    const attention = cs.filter(c => c.churn >= 40 || c.pain);
    const dueCheckins = cs.filter(c => c.checkinDaysAgo > 7);
    const unread = cs.reduce((a, c) => a + c.unread, 0);
    const expiring = cs.filter(c => c.sub === 'past_due' || c.sub === 'trial');

    return `
      <div class="grid g4">
        ${UI.tile({ k: 'Active clients', v: cs.filter(c => c.sub !== 'paused').length, sub: `${cs.filter(c => c.sub === 'trial').length} on trial`, accent: true })}
        ${UI.tile({ k: 'Check-ins awaiting', v: dueCheckins.length, sub: 'review and respond' })}
        ${UI.tile({ k: 'Need attention', v: attention.length, sub: 'risk or pain flags', barClass: 'warn', bar: UI.pct(attention.length, cs.length) })}
        ${UI.tile({ k: 'Unread messages', v: unread })}
        ${UI.tile({ k: 'Today\'s sessions', v: 4, sub: '1 online · 3 in person' })}
        ${UI.tile({ k: 'Missed sessions', v: cs.filter(c => c.adherence < 40).length, sub: 'last 7 days' })}
        ${UI.tile({ k: 'Expiring / failed', v: expiring.length, sub: 'billing follow-up' })}
        ${UI.tile({ k: 'Avg adherence', v: Math.round(cs.reduce((a, c) => a + c.adherence, 0) / Math.max(1, cs.length)), unit: '%', bar: Math.round(cs.reduce((a, c) => a + c.adherence, 0) / Math.max(1, cs.length)), barClass: 'ok' })}
      </div>

      <div class="grid g-side mt2">
        <div class="c">
          <div class="between"><h3>Clients requiring attention</h3><button class="btn btn-sm btn-ghost" data-filter="risk">See all</button></div>
          <div class="rows mt">${attention.slice(0, 7).map(c => `
            <div class="row-i click" data-client="${c.id}">
              <span class="ic">${c.pain ? '⚠️' : c.churnLevel === 'Critical' ? '🚨' : '🔔'}</span>
              <div class="tx"><b>${UI.esc(c.name)}</b><span>${c.pain ? 'Pain reported · ' : ''}${UI.esc(c.churnWhy[0] || 'Adherence dropping')}</span></div>
              <span class="rt">${UI.badge(c.churnLevel, c.churnLevel === 'Critical' ? 'bad' : c.churnLevel === 'High' ? 'warn' : '')}</span>
            </div>`).join('') || '<p class="small">Nobody needs chasing today.</p>'}
          </div>
          <div class="note mt"><b>The system flags, you decide.</b> These are behavioural signals — missed sessions, no logs, a pain report. None of them is a medical conclusion.</div>
        </div>
        <div class="stack">
          <div class="c">
            <h4>Today</h4>
            <div class="rows">
              ${[['09:00', 'Dilnoza R.', 'Session · gym'], ['12:30', 'Jasur B.', 'Check-in call'], ['18:00', 'Malika T.', 'Session · online'], ['19:30', 'Group', 'Beginners class']].map(([t, n, d]) =>
                `<div class="row-i"><span class="ic">🕐</span><div class="tx"><b>${n}</b><span>${d}</span></div><span class="rt">${t}</span></div>`).join('')}
            </div>
          </div>
          <div class="c">
            <h4>This month</h4>
            <div class="kv">
              <dt>Revenue</dt><dd>${UI.n0(cs.filter(c => c.sub === 'active').length * 690000)} so'm</dd>
              <dt>New clients</dt><dd>${cs.filter(c => c.days < 30).length}</dd>
              <dt>Retention (14-day)</dt><dd>${Math.round(cs.filter(c => c.lastActiveDays <= 14).length / Math.max(1, cs.length) * 100)}%</dd>
            </div>
          </div>
        </div>
      </div>`;
  }

  /* ---------------- client list ---------------- */
  function clientList(cs) {
    const F = { all: () => true, risk: (c) => c.churn >= 40, trial: (c) => c.sub === 'trial', paused: (c) => c.sub === 'paused', noactivity: (c) => c.lastActiveDays >= 7, checkin: (c) => c.checkinDaysAgo > 7, fatloss: (c) => c.goal === 'fatloss', muscle: (c) => c.goal === 'muscle', payment: (c) => c.payment === 'failed', injury: (c) => c.pain };
    const list = cs.filter(F[filter] || F.all);
    const labels = { all: 'Active', risk: 'Churn risk', trial: 'Trial', paused: 'Paused', noactivity: 'No activity', checkin: 'Check-in overdue', fatloss: 'Fat-loss goal', muscle: 'Muscle-gain goal', payment: 'Payment overdue', injury: 'Injury reported' };

    return `
      <div class="chipset" style="margin-bottom:14px">
        ${Object.entries(labels).map(([k, l]) => `<button class="chip${filter === k ? ' on' : ''}" data-filter="${k}">${l}</button>`).join('')}
      </div>
      <div class="tw"><table class="t">
        <thead><tr><th>Client</th><th>Goal</th><th>Phase</th><th>Programme</th><th>Last active</th><th>Check-in</th><th>Adherence</th><th>Logging</th><th>Trend</th><th>Subscription</th><th>Flag</th></tr></thead>
        <tbody>${list.map(c => `<tr class="click" data-client="${c.id}">
          <td><b>${UI.esc(c.name)}</b><br><span class="mono">${c.id}</span></td>
          <td>${Calc.GOALS[c.goal].label}</td>
          <td class="small">${UI.esc(c.phase.split('·')[0])}</td>
          <td class="small">${UI.esc(c.programme)}</td>
          <td>${c.lastActiveDays === 0 ? 'today' : c.lastActiveDays + 'd ago'}</td>
          <td>${c.checkinDaysAgo > 7 ? UI.badge('overdue', 'warn') : c.checkinDaysAgo + 'd ago'}</td>
          <td><b>${c.adherence}%</b></td>
          <td>${c.logging}/7</td>
          <td>${c.rate > 0 ? '+' : ''}${c.rate} kg/wk</td>
          <td>${UI.badge(c.sub, c.sub === 'active' ? 'ok' : c.sub === 'past_due' ? 'bad' : 'warn')}</td>
          <td>${c.pain ? UI.badge('pain', 'bad') : c.churn >= 40 ? UI.badge(c.churnLevel, 'warn') : ''}</td>
        </tr>`).join('')}</tbody>
      </table></div>
      <p class="tiny mt">${list.length} of ${cs.length} clients. Body data columns appear only for clients who granted access.</p>`;
  }

  function checkins(cs) {
    const due = cs.filter(c => c.checkinDaysAgo > 5).sort((a, b) => b.checkinDaysAgo - a.checkinDaysAgo);
    return `<div class="c"><h4>Check-ins to review</h4><div class="rows">
      ${due.map(c => `<div class="row-i click" data-client="${c.id}">
        <span class="ic">📝</span>
        <div class="tx"><b>${UI.esc(c.name)}</b><span>Last check-in ${c.checkinDaysAgo} days ago · adherence ${c.adherence}% · trend ${c.rate > 0 ? '+' : ''}${c.rate} kg/wk</span></div>
        <span class="rt">${UI.badge(c.checkinDaysAgo > 10 ? 'overdue' : 'due', c.checkinDaysAgo > 10 ? 'bad' : 'warn')}</span>
      </div>`).join('') || '<p class="small">Everything is reviewed. Good.</p>'}
    </div></div>`;
  }

  function calendar(cs) {
    const slots = ['07:00', '09:00', '12:30', '16:00', '18:00', '19:30'];
    return `<div class="c"><h4>This week</h4><div class="grid" style="grid-template-columns:70px repeat(7,1fr);gap:6px">
      <div></div>${D.DAYS.map(d => `<div class="tiny" style="text-align:center;font-weight:700">${d}</div>`).join('')}
      ${slots.map((s, si) => `<div class="tiny" style="align-self:center">${s}</div>` +
        D.DAYS.map((_, di) => {
          const busy = (si * 3 + di * 5) % 7 < 3;
          const c = cs[(si * 7 + di) % cs.length];
          return `<div class="tile" style="min-height:44px;padding:7px 8px;${busy ? 'border-color:rgba(64,232,255,.35);background:rgba(64,232,255,.06)' : 'opacity:.45'}">
            <span class="tiny">${busy ? UI.esc(c.name.split(' ')[0]) : '—'}</span></div>`;
        }).join('')).join('')}
    </div>
    <p class="tiny mt">A full booking calendar with client-side rescheduling is specified in docs/spec/08-coaching-portals.md.</p></div>`;
  }

  function earnings(cs) {
    const active = cs.filter(c => c.sub === 'active').length;
    const months = ['Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'].map((m, i) => ({ label: m, v: Math.round(active * 690000 * (0.6 + i * 0.09)), hi: i === 5 }));
    return `<div class="grid g-side">
      <div class="c"><h4>Revenue by month</h4>${UI.vbars(months.map(m => ({ label: m.label, v: m.v / 1000, hi: m.hi })), { h: 170 })}
        <p class="tiny mt">Thousands of so'm. Payouts run monthly after the platform commission.</p></div>
      <div class="stack">
        ${UI.tile({ k: 'This month', v: UI.n0(active * 690000), unit: 'so\'m', accent: true })}
        ${UI.tile({ k: 'Platform commission', v: UI.n0(active * 690000 * 0.2), unit: 'so\'m', sub: '20%' })}
        ${UI.tile({ k: 'Net payout', v: UI.n0(active * 690000 * 0.8), unit: 'so\'m', sub: 'paid on the 5th' })}
      </div>
    </div>`;
  }

  /* ---------------- Client 360 ---------------- */
  function open360(id) {
    const c = PortalData.byId(id); if (!c) return;
    c360 = 'overview';
    draw360(c);
  }

  function draw360(c) {
    const TABS = ['overview', 'body', 'nutrition', 'training', 'habits', 'checkins', 'messages', 'notes', 'payments'];
    window.openModal(`
      <div class="mhead">
        <div class="inline" style="align-items:flex-start">
          <span style="font-size:34px">${c.avatar}</span>
          <div>
            <h2 style="font-size:24px">${UI.esc(c.name)}</h2>
            <div class="meta" style="margin-top:8px">
              <span class="pill mono">${c.id}</span>
              <span class="pill">${c.age} · ${c.sex}</span>
              <span class="pill">${Calc.GOALS[c.goal].emoji} ${Calc.GOALS[c.goal].label}</span>
              <span class="pill">${UI.esc(c.programme)}</span>
              <span class="pill">${UI.esc(c.sub)}</span>
              <span class="pill">since ${D.short(c.registered)}</span>
              ${c.pain ? '<span class="pill" style="color:var(--danger)">⚠️ pain reported</span>' : ''}
              ${c.churn >= 40 ? `<span class="pill" style="color:var(--warn)">${c.churnLevel} churn risk</span>` : ''}
            </div>
          </div>
        </div>
      </div>

      <div class="grid g4 mt">
        ${UI.tile({ k: 'Trend weight', v: UI.n1(c.trendWeight), unit: 'kg', sub: `${(c.trendWeight - c.startWeight) > 0 ? '+' : ''}${UI.n1(c.trendWeight - c.startWeight)} kg total`, accent: true })}
        ${UI.tile({ k: 'Waist change', v: (c.waistDelta > 0 ? '+' : '') + UI.n1(c.waistDelta), unit: 'cm' })}
        ${UI.tile({ k: 'Adherence', v: c.adherence, unit: '%', bar: c.adherence, barClass: c.adherence >= 65 ? 'ok' : 'warn' })}
        ${UI.tile({ k: 'Logging', v: c.logging, unit: '/ 7 days' })}
        ${UI.tile({ k: 'Workouts', v: c.workouts28, unit: '/ 12', sub: 'last 4 weeks' })}
        ${UI.tile({ k: 'Avg protein', v: c.protein, unit: 'g' })}
        ${UI.tile({ k: 'Steps', v: UI.n0(c.steps), sub: 'daily average' })}
        ${UI.tile({ k: 'Sleep', v: UI.n1(c.sleep), unit: 'h' })}
      </div>

      <div class="mtabs" id="c3Tabs">${TABS.map(t => `<button data-t="${t}" class="${c360 === t ? 'on' : ''}">${t[0].toUpperCase() + t.slice(1)}</button>`).join('')}</div>
      <div id="c3Body">${tab360(c)}</div>`,
      {
        wide: true,
        onMount: (r) => {
          UI.click(r, '#c3Tabs button', (b) => { c360 = b.dataset.t; draw360(c); });
          const cp = r.querySelector('#c3Copilot');
          if (cp) cp.addEventListener('click', () => copilot(c));
          const msg = r.querySelector('#c3Send');
          if (msg) msg.addEventListener('click', () => window.toast('💬', 'Message sent', `To ${c.name}.`));
        }
      });
  }

  function tab360(c) {
    if (c360 === 'overview') return `
      <div class="grid g2">
        <div class="c"><h4>Alerts</h4>
          ${c.churnWhy.length || c.pain ? `<div class="rows">
            ${c.pain ? `<div class="row-i"><span class="ic">⚠️</span><div class="tx"><b>Pain reported in a session</b><span>Review before the next session — safety flag</span></div></div>` : ''}
            ${c.churnWhy.map(w => `<div class="row-i"><span class="ic">🔔</span><div class="tx"><b>${UI.esc(w)}</b><span>behavioural signal</span></div></div>`).join('')}
          </div>` : '<p class="small">No alerts.</p>'}
          <div class="note mt">The system flags. You decide. Nothing here is a medical conclusion.</div>
        </div>
        <div class="c"><h4>Next actions</h4>
          <ul class="dot-list">
            ${c.checkinDaysAgo > 7 ? '<li>Send the check-in reminder and review last week\'s logs</li>' : '<li>Check-in is current — review at the weekend</li>'}
            ${c.logging <= 3 ? '<li>Logging is the bottleneck, not calories. Ask what makes logging hard.</li>' : ''}
            ${c.adherence < 50 ? '<li>Reduce planned volume by a third rather than pushing for more sessions</li>' : ''}
            ${c.pain ? '<li>Swap the loaded movement for the regression in the library and re-assess</li>' : ''}
            <li>Confirm the next appointment</li>
          </ul>
          <button class="btn btn-sm btn-primary mt" id="c3Copilot">🤖 Coach copilot — draft a 7-day summary</button>
          <p class="tiny mt">The copilot drafts. It never sends a message or changes a programme on its own.</p>
        </div>
      </div>
      <div class="c mt"><h4>Recent activity</h4>
        <div class="rows">
          <div class="row-i"><span class="ic">🏋️</span><div class="tx"><b>Workout completed — ${UI.esc(c.programme)}</b><span>${c.lastActiveDays === 0 ? 'today' : c.lastActiveDays + ' days ago'} · RPE 7</span></div></div>
          <div class="row-i"><span class="ic">🍽️</span><div class="tx"><b>${c.logging} days logged this week</b><span>avg protein ${c.protein} g</span></div></div>
          <div class="row-i"><span class="ic">⚖️</span><div class="tx"><b>Trend weight ${UI.n1(c.trendWeight)} kg</b><span>${c.rate > 0 ? '+' : ''}${c.rate} kg/week</span></div></div>
        </div>
      </div>`;

    if (c360 === 'body') return c.bodyGrant ? `
      <div class="grid g2">
        <div class="c"><h4>Weight trend</h4>
          ${UI.chart({ series: [{ values: Array.from({ length: 14 }, (_, i) => ({ x: i, y: c.startWeight + c.rate * (i / 2) })), color: 'var(--accent)', width: 2.6 }], h: 170 })}
          <div class="kv mt"><dt>Start</dt><dd>${UI.n1(c.startWeight)} kg</dd><dt>Trend now</dt><dd>${UI.n1(c.trendWeight)} kg</dd><dt>Waist</dt><dd>${(c.waistDelta > 0 ? '+' : '') + UI.n1(c.waistDelta)} cm</dd></div>
        </div>
        <div class="c"><h4>Photos & scans</h4>
          ${c.mediaGrant ? `<div class="rows">
            <div class="row-i"><span class="ic">📸</span><div class="tx"><b>Photo session — week 8</b><span>front + side · manual tape</span></div><span class="rt">${UI.badge('granted', 'ok')}</span></div>
            <div class="row-i"><span class="ic">📸</span><div class="tx"><b>Photo session — week 4</b><span>front + side</span></div><span class="rt">${UI.badge('granted', 'ok')}</span></div>
          </div><div class="note mt">Opening a photo writes a row to the member's access log, visible to them.</div>`
          : `<div class="note warn"><b>No photo access.</b> ${UI.esc(c.name.split(' ')[0])} has not granted photo access. Assigning you as coach does not grant it — it is a separate consent, and only they can give it.</div>`}
        </div>
      </div>` : `<div class="note warn"><b>Body data not shared.</b> This client has not granted access to weight, measurements or photos.
        You can still coach from adherence, training and habit data. Ask them in the chat rather than requesting an admin override.</div>`;

    if (c360 === 'nutrition') return `
      <div class="grid g2">
        <div class="c"><h4>Intake vs target</h4>
          ${UI.barrow('Calories', 1850, 2000, '1 850 / 2 000')}
          ${UI.barrow('Protein', c.protein, 140, c.protein + ' / 140 g', 'ok')}
          ${UI.barrow('Fibre', 19, 30, '19 / 30 g', 'warn')}
          ${UI.barrow('Logging', c.logging, 7, c.logging + ' / 7 days')}
        </div>
        <div class="c"><h4>Coach note</h4>
          <p class="small">${c.logging <= 3 ? 'Logging is too sparse to judge intake. Focus the conversation on making logging easier, not on calories.'
            : c.protein < 100 ? 'Protein is the clear gap. Qatiq, tvorog, eggs and chicken are the cheapest fixes locally.'
            : 'Intake and protein look consistent with the plan. No change needed this week.'}</p>
          <div class="note mt">Detailed meal-by-meal review and micronutrients belong to the nutritionist role — see docs/08.</div>
        </div>
      </div>`;

    if (c360 === 'training') return `
      <div class="c"><h4>Recent sessions</h4>
        <div class="rows">${Array.from({ length: 5 }, (_, i) => `
          <div class="row-i"><span class="ic">${i === 0 && c.pain ? '⚠️' : '🏋️'}</span>
            <div class="tx"><b>${UI.esc(c.programme)} — session ${12 - i}</b><span>${D.short(D.add(D.today(), -i * 2 - 1))} · ${30 + i * 3} min · RPE ${6 + (i % 3)}${i === 0 && c.pain ? ' · pain flagged: lower back' : ''}</span></div>
            <span class="rt">${9 - i} sets</span></div>`).join('')}
        </div>
        ${c.pain ? '<div class="note danger mt"><b>Pain flag.</b> Review before the next session. A repeated pain report is the earliest signal of an injury that ends a membership.</div>' : ''}
      </div>
      <div class="c mt"><h4>Strength trend (estimated 1RM)</h4>
        ${UI.chart({ series: [{ values: Array.from({ length: 10 }, (_, i) => ({ x: i, y: 60 + i * 2 + (i % 3) })), color: 'var(--accent-3)', fill: 'rgba(110,168,255,.1)' }], h: 160, yFmt: (v) => Math.round(v) + ' kg' })}
      </div>`;

    if (c360 === 'habits') return `
      <div class="grid g4">
        ${UI.tile({ k: 'Sleep', v: UI.n1(c.sleep), unit: 'h', bar: UI.pct(c.sleep, 8) })}
        ${UI.tile({ k: 'Steps', v: UI.n0(c.steps), bar: UI.pct(c.steps, 10000) })}
        ${UI.tile({ k: 'Water', v: 6, unit: '/ 8', bar: 75 })}
        ${UI.tile({ k: 'Stress', v: 3, unit: '/ 5', bar: 60, barClass: 'warn' })}
      </div>
      <div class="c mt"><h4>Weekly pattern</h4>
        ${UI.vbars(D.DAYS.map((d, i) => ({ label: d, v: Math.round(c.steps * (0.7 + ((i * 37) % 60) / 100)), hi: i === 6 })), { h: 140 })}
        <p class="tiny mt">Weekend drop-off is the most common pattern — plan for it rather than reacting to it.</p></div>`;

    if (c360 === 'checkins') return `
      <div class="c"><h4>Check-in history</h4>
        <div class="rows">${Array.from({ length: 4 }, (_, i) => `
          <div class="row-i"><span class="ic">${i === 0 && c.checkinDaysAgo > 7 ? '⏳' : '✅'}</span>
            <div class="tx"><b>${D.short(D.add(D.today(), -c.checkinDaysAgo - i * 7))} — ${i === 1 ? 'Review the inputs first' : 'No change needed'}</b>
              <span>hunger ${2 + (i % 3)}/5 · energy ${3 + (i % 2)}/5 · sleep ${3 + (i % 2)}/5 · adherence ${Math.max(20, c.adherence - i * 6)}%</span></div>
          </div>`).join('')}
        </div>
        ${c.checkinDaysAgo > 7 ? `<div class="note warn mt">Check-in is ${c.checkinDaysAgo} days overdue. Send a reminder before adjusting anything.</div>` : ''}
      </div>`;

    if (c360 === 'messages') return `
      <div class="c"><h4>Conversation</h4>
        <div class="stack">
          ${COACH_THREAD.map(m => `<div class="c" style="${m.from === 'coach' ? 'border-color:rgba(64,232,255,.25)' : ''}">
            <b class="tiny">${m.from === 'coach' ? 'You' : c.name}</b> <span class="tiny">· ${m.when}</span>
            <p class="small mt">${UI.esc(m.text)}</p></div>`).join('')}
        </div>
        <div class="inline mt"><input class="inp" placeholder="Write a message…" style="flex:1"><button class="btn btn-primary" id="c3Send">Send</button></div>
        <p class="tiny mt">File sharing, voice notes and video-consultation history are specified in docs/spec/08-coaching-portals.md.</p>
      </div>`;

    if (c360 === 'notes') return `
      <div class="grid g2">
        <div class="c"><h4>Private notes</h4>
          <textarea class="inp" rows="6" placeholder="Only you can see these.">${c.pain ? 'Reported lower-back tightness after squats. Swapped to goblet squat, slowed tempo. Re-assess in two weeks.' : 'Consistent, responds well to short check-ins. Weekend logging is the gap.'}</textarea>
          <button class="btn btn-sm btn-primary mt">Save note</button></div>
        <div class="c"><h4>Follow-up tasks</h4>
          <div class="rows">
            <div class="row-i"><span class="ic">☑️</span><div class="tx"><b>Send week 9 programme</b><span>due tomorrow</span></div></div>
            <div class="row-i"><span class="ic">☐</span><div class="tx"><b>Ask about weekend logging</b><span>before the next check-in</span></div></div>
            ${c.pain ? '<div class="row-i"><span class="ic">☐</span><div class="tx"><b>Consider referral to a physiotherapist</b><span>if pain repeats</span></div></div>' : ''}
          </div></div>
      </div>`;

    return `
      <div class="grid g2">
        <div class="c"><h4>Membership</h4>
          <div class="kv"><dt>Package</dt><dd>Coach — monthly</dd><dt>Status</dt><dd>${c.sub}</dd>
            <dt>Payment</dt><dd>${c.payment}</dd><dt>Renews</dt><dd>${D.short(D.add(D.today(), 12))}</dd></div>
          ${c.payment === 'failed' ? '<div class="note danger mt"><b>Payment failed.</b> Offer a pause before this becomes a cancellation — see docs/spec/12-payments.md.</div>' : ''}
        </div>
        <div class="c"><h4>Invoices</h4>
          <div class="rows">${['Jul', 'Jun', 'May'].map((m, i) => `<div class="row-i"><span class="ic">🧾</span>
            <div class="tx"><b>${m} 2026</b><span>Coach package</span></div><span class="rt">690 000 so'm ${i === 0 && c.payment === 'failed' ? UI.badge('failed', 'bad') : UI.badge('paid', 'ok')}</span></div>`).join('')}
          </div></div>
      </div>`;
  }

  function copilot(c) {
    window.openModal(`
      <h2 style="font-size:22px">🤖 Coach copilot — draft</h2>
      <div class="note warn">This is a <b>draft for you to approve</b>. It is not sent, and it cannot change ${UI.esc(c.name.split(' ')[0])}'s programme.</div>
      <h4>Last 7 days</h4>
      <ul class="dot-list">
        <li>Logged ${c.logging} of 7 days (${c.logging >= 5 ? 'consistent' : 'below the level needed to adjust calories'})</li>
        <li>${c.workouts28 >= 9 ? 'Training on schedule' : 'Missed sessions — volume is the first thing to reduce, not increase'}</li>
        <li>Trend ${c.rate > 0 ? '+' : ''}${c.rate} kg/week, waist ${(c.waistDelta > 0 ? '+' : '') + UI.n1(c.waistDelta)} cm overall</li>
        <li>Sleep averaging ${UI.n1(c.sleep)} h${c.sleep < 6.8 ? ' — likely the limiter this week' : ''}</li>
        ${c.pain ? '<li><b>Pain reported</b> — review the movement before the next session</li>' : ''}
      </ul>
      <h4>Suggested message</h4>
      <div class="c"><p class="small">"${draftMsg(c)}"</p></div>
      <h4>Missing information</h4>
      <ul class="dot-list">
        ${c.logging < 5 ? '<li>Weekend food logs — without them the intake picture is incomplete</li>' : ''}
        ${!c.bodyGrant ? '<li>No body-data grant, so weight and waist cannot inform the decision</li>' : ''}
        <li>Hunger and stress ratings from the check-in</li>
      </ul>
      <div class="row"><button class="btn btn-ghost" style="flex:1" onclick="window.closeModal()">Discard</button>
        <button class="btn btn-primary" style="flex:1" id="cpSend">Approve & send</button></div>`, {
      wide: true,
      onMount: (r) => r.querySelector('#cpSend').addEventListener('click', () => {
        window.closeModal(); window.toast('✅', 'Message sent', 'Logged as coach-approved in the audit trail.');
      })
    });
  }

  const draftMsg = (c) => c.logging < 4
    ? `Hey ${c.name.split(' ')[0]} — I noticed logging dropped this week. No problem at all, and definitely no need to eat less to make up for it. Could you tell me what makes logging hard on those days? We will fix that first, before we touch anything else.`
    : c.pain
    ? `Hey ${c.name.split(' ')[0]} — I saw you flagged discomfort in the last session. Let us swap that movement for the easier version this week and see how it feels. Training through pain is never the plan. How is it today?`
    : `Nice work this week, ${c.name.split(' ')[0]} — ${c.logging} logged days and the trend is moving as expected. Nothing to change. Same plan next week, and let us keep the weekend sessions where they are.`;

  return { render };
})();

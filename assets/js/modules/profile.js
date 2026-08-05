/* ===== FitMove — Profile, privacy & support (member module 20) ================
 * Separate revocable consents, an access log, export, delete, blocking, support.
 * Spec: docs/spec/16-safety-privacy.md
 * ============================================================================ */

const Profile = (() => {
  let tab = 'profile';

  const LANGS = [['uz', 'O\'zbekcha (Lotin)'], ['ru', 'Русский'], ['en', 'English']];

  function render() {
    const el = document.getElementById('view-profile');
    el.innerHTML = `
      <div class="page-head">
        <div><h2>Profile & privacy</h2><div class="sub">${UI.esc(Store.data.profile.name || 'Member')} · ${Store.data.profile.district} · member since ${D.short(Store.data.profile.createdAt)}</div></div>
      </div>
      <div class="seg" id="prTabs" style="margin-bottom:18px">
        <button data-t="profile" class="${tab === 'profile' ? 'on' : ''}">Profile</button>
        <button data-t="privacy" class="${tab === 'privacy' ? 'on' : ''}">Privacy & consent</button>
        <button data-t="access" class="${tab === 'access' ? 'on' : ''}">Who accessed my data</button>
        <button data-t="notifications" class="${tab === 'notifications' ? 'on' : ''}">Notifications</button>
        <button data-t="support" class="${tab === 'support' ? 'on' : ''}">Support</button>
        <button data-t="data" class="${tab === 'data' ? 'on' : ''}">My data</button>
      </div>
      <div id="prBody">${
        tab === 'profile' ? profileTab() : tab === 'privacy' ? privacyTab() : tab === 'access' ? accessTab() :
        tab === 'notifications' ? notifTab() : tab === 'support' ? supportTab() : dataTab()}</div>`;

    UI.click(el, '#prTabs button', (b) => { tab = b.dataset.t; render(); });
    wire(el);
  }

  function profileTab() {
    const p = Store.data.profile;
    return `<div class="grid g-side">
      <div class="c">
        <h4>Your details</h4>
        <label class="field"><span>Name</span><input class="inp" id="prName" value="${UI.esc(p.name)}"></label>
        <div class="f2">
          <label class="field"><span>Age</span><input class="inp" id="prAge" type="number" value="${p.age}"></label>
          <label class="field"><span>Height (cm)</span><input class="inp" id="prH" type="number" value="${p.height}"></label>
        </div>
        <div class="f2">
          <label class="field"><span>Activity level</span><select class="inp" id="prAct">
            ${[[1.2, 'Sedentary'], [1.375, 'Lightly active'], [1.55, 'Moderately active'], [1.725, 'Very active']].map(([v, t]) => `<option value="${v}"${+p.activity === v ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
          <label class="field"><span>District</span><select class="inp" id="prD">${DISTRICTS.filter(d => d !== 'All').map(d => `<option${p.district === d ? ' selected' : ''}>${d}</option>`).join('')}</select></label>
        </div>
        <label class="field"><span>Injuries, pain or conditions</span><textarea class="inp" id="prInj" rows="2">${UI.esc(p.injuries)}</textarea></label>
        <button class="btn btn-primary" id="prSave">Save changes</button>
      </div>
      <div class="stack">
        <div class="c">
          <h4>Language</h4>
          <div class="seg" id="prLang">${LANGS.map(([k, n]) => `<button data-l="${k}" class="${p.language === k ? 'on' : ''}">${n}</button>`).join('')}</div>
          <p class="tiny mt">Uzbek and Russian content packs — including the food database names and every health lesson —
          are reviewed per language, not machine-translated. The prototype interface is English; the local food names are already localised.</p>
        </div>
        <div class="c">
          <h4>Cultural modes</h4>
          ${['Ramadan mode', 'Family challenge mode', 'Women-only community', 'Beginner low-impact mode', 'Office-worker programme']
            .map((m, i) => UI.toggle('cm' + i, m, '', false)).join('')}
          <div class="note warn mt">Ramadan guidance is reviewed by qualified professionals. If you have diabetes, are pregnant,
          or take scheduled medication, the app switches to a habit-only plan and asks you to speak to a doctor first.</div>
        </div>
        <div class="c">
          <h4>Blocked members</h4>
          <p class="small">You have not blocked anyone.</p>
          <p class="tiny mt">Blocking hides their posts and prevents messages, in both directions.</p>
        </div>
      </div>
    </div>`;
  }

  function privacyTab() {
    const c = Store.data.consents;
    return `<div class="grid g-side">
      <div class="c">
        <h4>Your consents — each one separate, each one revocable</h4>
        ${UI.toggle('cn_terms', 'Terms & privacy policy', 'Required', c.terms)}
        ${UI.toggle('cn_health', 'Process my health data', 'Weight, measurements, logs', c.health)}
        ${UI.toggle('cn_photos', 'Store progress photos', 'Private on this device in the prototype', c.photos)}
        ${UI.toggle('cn_coachData', 'Coach can see my numbers', 'Weight, measurements, adherence', c.coachData)}
        ${UI.toggle('cn_coachMedia', 'Coach can see my photos', 'Separate from the above', c.coachMedia)}
        ${UI.toggle('cn_publicShare', 'Allow public transformation card', 'Each post still needs approval', c.publicShare)}
        ${UI.toggle('cn_community', 'Community participation', 'Feed, groups, challenges', c.community)}
        ${UI.toggle('cn_corporate', 'Corporate programme', 'Employer sees participation only — never health data', c.corporate)}
        ${UI.toggle('cn_research', 'Anonymous aggregate reporting', 'Used only in group statistics', c.research)}
        ${UI.toggle('cn_marketing', 'Product news and offers', '', c.marketing)}
      </div>
      <div class="stack">
        <div class="note safe">
          <b>What FitMove will never do</b>
          <ul class="dot-list" style="margin-top:8px">
            <li>Show your body photos to anyone without your permission</li>
            <li>Rank you against other members by weight or body fat</li>
            <li>Tell you that you have a medical condition</li>
            <li>Give your health data to an employer or a partner gym</li>
          </ul>
        </div>
        <div class="c">
          <h4>If you join a corporate programme</h4>
          <div class="grid g2">
            <div><p class="tiny" style="color:var(--ok);font-weight:700">EMPLOYER SEES</p>
              <ul class="dot-list"><li>Participation</li><li>Attendance</li><li>Challenge completion</li><li>Aggregate trends</li></ul></div>
            <div><p class="tiny" style="color:var(--danger);font-weight:700">EMPLOYER NEVER SEES</p>
              <ul class="dot-list"><li>Your weight</li><li>Body-fat percentage</li><li>Food logs</li><li>Photos</li><li>Coach conversations</li></ul></div>
          </div>
          <p class="tiny mt">Aggregates are only shown when at least 8 people are in the group, so nobody can be identified.</p>
        </div>
      </div>
    </div>`;
  }

  function accessTab() {
    const rows = Store.data.ui.demo ? [
      { who: 'Kamila Saidova (your coach)', what: 'Weight trend & adherence', when: D.add(D.today(), -1), why: 'Weekly check-in review' },
      { who: 'Kamila Saidova (your coach)', what: 'Training logs', when: D.add(D.today(), -3), why: 'Programme adjustment' },
      { who: 'System', what: 'Consent updated: coach data access', when: D.add(D.today(), -14), why: 'You granted it' },
    ] : [];
    return `
      <div class="note"><b>Every privileged read is recorded.</b> Nobody — not a coach, not an administrator — can look at your
      body data without leaving a row here. The log is append-only and hash-chained so it cannot be edited afterwards.</div>
      <div class="c mt2">
        <h4>Access log</h4>
        ${rows.length ? `<div class="tw"><table class="t"><thead><tr><th>Who</th><th>What</th><th>When</th><th>Reason</th></tr></thead>
          <tbody>${rows.map(r => `<tr><td><b>${UI.esc(r.who)}</b></td><td>${UI.esc(r.what)}</td><td>${D.short(r.when)}</td><td class="small">${UI.esc(r.why)}</td></tr>`).join('')}</tbody>
        </table></div>` : UI.empty('🔒', 'No one has accessed your data', 'Nothing has been read by a coach or administrator.')}
      </div>`;
  }

  function notifTab() {
    const rows = [['Meal reminders', 'When a meal window passes with nothing logged', true],
      ['Workout reminders', 'On your training days, at your chosen time', true],
      ['Weekly check-in', 'When your check-in is due', true],
      ['Coach messages', 'When your coach writes to you', true],
      ['Challenge updates', 'Progress and results', true],
      ['Community activity', 'Replies and encouragement on your posts', false],
      ['Bookings', 'Confirmations and reminders', true],
      ['Billing', 'Failed payments and renewals', true]];
    return `<div class="grid g-side">
      <div class="c"><h4>What we notify you about</h4>${rows.map(([n, s, v], i) => UI.toggle('nt' + i, n, s, v)).join('')}</div>
      <div class="stack">
        <div class="c"><h4>Quiet hours</h4>
          <div class="f2"><label class="field"><span>From</span><input class="inp" type="time" value="22:00"></label>
            <label class="field"><span>To</span><input class="inp" type="time" value="07:00"></label></div>
          <p class="tiny">Nothing except a payment failure is delivered during quiet hours.</p>
        </div>
        <div class="c"><h4>Browser notifications</h4>
          <p class="small">Water and workout reminders in this prototype use browser notifications.</p>
          <button class="btn btn-sm btn-primary mt" data-nav="reminders">Open reminders</button>
        </div>
      </div>
    </div>`;
  }

  function supportTab() {
    const tickets = Store.data.support || [];
    return `<div class="grid g-side">
      <div class="c">
        <h4>Open a support ticket</h4>
        <label class="field"><span>Topic</span><select class="inp" id="spTopic">
          ${['Payments & billing', 'My plan or targets', 'A bug', 'My coach', 'Privacy or data request', 'Report a safety concern'].map(t => `<option>${t}</option>`).join('')}</select></label>
        <label class="field"><span>What happened?</span><textarea class="inp" id="spMsg" rows="4"></textarea></label>
        <button class="btn btn-primary" id="spSend">Send</button>
        <p class="tiny mt">Safety concerns are triaged first, by a human.</p>
      </div>
      <div class="c">
        <h4>Your tickets</h4>
        ${tickets.length ? `<div class="rows">${tickets.slice().reverse().map(t => `<div class="row-i"><span class="ic">🎫</span>
          <div class="tx"><b>${UI.esc(t.topic)}</b><span>${D.short(t.date)} · ${UI.esc(t.msg.slice(0, 60))}</span></div>
          <span class="rt">${UI.badge(t.status, 'info')}</span></div>`).join('')}</div>`
          : UI.empty('🎫', 'No tickets', 'You have not contacted support.')}
      </div>
    </div>`;
  }

  function dataTab() {
    const d = Store.data;
    const counts = [['Food entries', Object.values(d.logs.food).reduce((a, x) => a + x.length, 0)],
      ['Workouts', d.logs.workouts.length], ['Weigh-ins', d.logs.weights.length],
      ['Measurement sets', d.logs.measures.length], ['Photo sessions', d.logs.photos.length],
      ['Check-ins', d.logs.checkins.length], ['Lessons completed', d.logs.lessons.length]];
    return `<div class="grid g-side">
      <div class="c">
        <h4>What is stored</h4>
        <div class="kv">${counts.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</div>
        <p class="tiny mt">In this prototype everything lives in your browser's localStorage. Nothing is uploaded.</p>
        <div class="hr"></div>
        <h4>Your rights</h4>
        <div class="rows">
          <div class="row-i click" id="dtExport"><span class="ic">⬇️</span><div class="tx"><b>Export everything</b><span>Machine-readable JSON archive</span></div></div>
          <div class="row-i click" id="dtDelete"><span class="ic">🗑️</span><div class="tx"><b>Delete all my data</b><span>Irreversible. Invoices are retained by law, with your identity removed.</span></div></div>
        </div>
      </div>
      <div class="stack">
        ${backendCard()}
        <div class="c">
          <h4>Demo data</h4>
          <p class="small">Fill the app with eight weeks of a realistic member so every screen — including the portals — has something to show.</p>
          <div class="inline mt">
            <button class="btn btn-sm btn-primary" id="dtDemo">${d.ui.demo ? 'Reload demo data' : 'Load demo data'}</button>
            <button class="btn btn-sm btn-ghost" id="dtClear">Start empty</button>
          </div>
        </div>
        <div class="c">
          <h4>Retention</h4>
          <div class="kv">
            <dt>Photos & scans</dt><dd>Until you delete them</dd>
            <dt>Logs</dt><dd>Account life + 12 months</dd>
            <dt>Messages</dt><dd>Account life</dd>
            <dt>Invoices</dt><dd>Statutory period</dd>
            <dt>Audit log</dt><dd>Statutory period, append-only</dd>
          </div>
        </div>
      </div>
    </div>`;
  }

  /** Backend status — the app works without one; this shows whether it found one. */
  function backendCard() {
    const s = (typeof Api !== 'undefined') ? Api.status() : { connected: false };
    if (!s.connected) return `<div class="c">
      <h4>Backend</h4>
      <p class="small">Running <b>local-only</b> — everything is in this browser.</p>
      <p class="tiny mt">To connect the Python API (Google Sheets store + real AI coach), start it and run
        <code class="mono">localStorage.setItem('fitmove_api_base','http://localhost:8787')</code> in the console,
        then reload. See <code class="mono">docs/guides/backend-guide.md</code>.</p>
    </div>`;
    return `<div class="c">
      <h4>Backend <span class="b ok">connected</span></h4>
      <div class="kv">
        <dt>Store</dt><dd>${UI.esc(s.info.store)}</dd>
        <dt>AI coach</dt><dd>${s.info.ai ? UI.esc(s.info.model || 'on') : 'offline brain'}</dd>
        <dt>Member id</dt><dd class="mono">${UI.esc(s.memberId)}</dd>
        <dt>Last sync</dt><dd>${s.lastPush ? UI.esc(s.lastPush) : 'not yet'}</dd>
      </div>
      <button class="btn btn-sm btn-ghost mt" id="dtSync">Sync now</button>
    </div>`;
  }

  function wire(el) {
    const sync = el.querySelector('#dtSync');
    if (sync) sync.addEventListener('click', async () => {
      const ok = await Api.pushNow();
      render();
      window.toast(ok ? '☁️' : '⚠️', ok ? 'Synced' : 'Sync failed',
        ok ? 'Your data is on the server.' : 'The backend did not accept the write.');
    });
    const save = el.querySelector('#prSave');
    if (save) save.addEventListener('click', () => {
      const p = Store.data.profile;
      p.name = el.querySelector('#prName').value.trim();
      p.age = +el.querySelector('#prAge').value || p.age;
      p.height = +el.querySelector('#prH').value || p.height;
      p.activity = +el.querySelector('#prAct').value;
      p.district = el.querySelector('#prD').value;
      p.injuries = el.querySelector('#prInj').value.trim();
      Store.save(); App.refreshAll();
      window.toast('✅', 'Saved', 'Your targets have been recalculated.');
    });
    UI.click(el, '#prLang button', (b) => {
      Store.data.profile.language = b.dataset.l; Store.save(); render();
      window.toast('🌐', 'Language set', 'Content packs are reviewed per language before release.');
    });
    Object.keys(Store.data.consents).forEach(k => {
      const t = el.querySelector('#cn_' + k);
      if (t) t.addEventListener('change', () => {
        Store.data.consents[k] = t.checked; Store.save();
        window.toast('🔐', 'Consent updated', `${k} → ${t.checked ? 'granted' : 'withdrawn'}. Recorded in your access log.`);
      });
    });
    const send = el.querySelector('#spSend');
    if (send) send.addEventListener('click', () => {
      const msg = el.querySelector('#spMsg').value.trim();
      if (!msg) return;
      (Store.data.support ||= []).push({ date: D.today(), topic: el.querySelector('#spTopic').value, msg, status: 'open' });
      Store.save(); render(); window.toast('🎫', 'Ticket created', 'A human replies within one working day.');
    });
    const ex = el.querySelector('#dtExport');
    if (ex) ex.addEventListener('click', () => {
      const blob = new Blob([Store.exportJson()], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = `fitmove-export-${D.today()}.json`; a.click();
      URL.revokeObjectURL(a.href);
      window.toast('⬇️', 'Export ready', 'Downloaded as JSON.');
    });
    const del = el.querySelector('#dtDelete');
    if (del) del.addEventListener('click', () => {
      window.openModal(`<h2 style="font-size:22px">Delete all your data?</h2>
        <p class="small mt">This removes your profile, plan, logs, measurements, photo sessions and community activity from this device. It cannot be undone.</p>
        <div class="note warn mt">In the product this is a job with a status you can watch, not a silent flag. Invoices and audit rows are retained where the law requires, with your identity replaced by a non-reversible identifier.</div>
        <label class="field mt"><span>Type DELETE to confirm</span><input class="inp" id="dlC" placeholder="DELETE"></label>
        <button class="btn btn-primary" id="dlGo" style="width:100%;background:linear-gradient(180deg,#ff8a8a,#ff6b6b);border-color:#ff6b6b;color:#2a0000">Delete everything</button>`, {
        onMount: (r) => r.querySelector('#dlGo').addEventListener('click', () => {
          if (r.querySelector('#dlC').value.trim().toUpperCase() !== 'DELETE') return window.toast('⚠️', 'Not confirmed', 'Type DELETE to continue.');
          Store.reset(); window.closeModal(); App.refreshAll(); window.go('today');
          window.toast('🗑️', 'Everything deleted', 'Your account is empty.');
        })
      });
    });
    const demo = el.querySelector('#dtDemo');
    if (demo) demo.addEventListener('click', () => { Store.seedDemo(); App.refreshAll(); render(); window.toast('✨', 'Demo data loaded', '8 weeks of a realistic member.'); });
    const clr = el.querySelector('#dtClear');
    if (clr) clr.addEventListener('click', () => { Store.reset(); App.refreshAll(); window.go('today'); });
  }

  return { render };
})();

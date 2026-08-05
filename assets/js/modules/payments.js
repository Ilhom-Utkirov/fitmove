/* ===== FitMove — Payments & membership (member module 17) =====================
 * More than one "Pay" button: plans, packages, promo codes, pause, cancel, dunning.
 * Spec: docs/spec/12-payments.md
 * ============================================================================ */

const Payments = (() => {
  let cycle = 'monthly';

  const PLANS = [
    { id: 'free', name: 'Free', m: 0, y: 0, tag: '', features: ['Today dashboard', 'Food & training logging', 'Progress tracking', 'Community & challenges', 'Education library'] },
    { id: 'plus', name: 'Plus', m: 79000, y: 790000, tag: 'Most popular', features: ['Everything in Free', 'Adaptive weekly check-ins', 'Full body view & comparisons', 'Advanced analytics', 'Priority support'] },
    { id: 'coach', name: 'Coach', m: 690000, y: 6900000, tag: '', features: ['Everything in Plus', 'A real assigned coach', 'Programme built for you', 'Weekly check-in review', 'Direct messaging'] },
    { id: 'transform', name: '12-week Transformation', m: 1900000, y: 1900000, tag: 'Fixed term', features: ['Coach + nutritionist', 'Body scan sessions', 'Weekly video consultation', 'Meal plan for your household', 'Guaranteed response in 24h'] },
  ];

  function render() {
    const el = document.getElementById('view-payments');
    const mem = Store.data.membership;

    el.innerHTML = `
      <div class="page-head">
        <div><h2>Payments & membership</h2><div class="sub">Current plan: <b>${UI.esc(PLANS.find(p => p.id === mem.plan)?.name || 'Free')}</b>${mem.renews ? ` · renews ${D.short(mem.renews)}` : ''}</div></div>
        <div class="acts"><div class="seg lime" id="pyCycle">
          <button data-c="monthly" class="${cycle === 'monthly' ? 'on' : ''}">Monthly</button>
          <button data-c="annual" class="${cycle === 'annual' ? 'on' : ''}">Annual · 2 months free</button>
        </div></div>
      </div>

      <div class="grid g4">${PLANS.map(p => {
        const price = cycle === 'annual' ? p.y : p.m;
        const current = mem.plan === p.id;
        return `<div class="c${p.tag ? ' hi' : ''}" style="${current ? 'border-color:var(--accent)' : ''}">
          ${p.tag ? `<span class="b lime">${p.tag}</span>` : ''}
          <h3 style="font-size:18px;margin-top:${p.tag ? '10px' : '0'}">${UI.esc(p.name)}</h3>
          <div style="font-size:26px;font-weight:800;letter-spacing:-.03em;margin:6px 0">
            ${price === 0 ? 'Free' : UI.n0(price) + `<small style="font-size:12px;color:var(--faint);font-weight:600"> so'm${p.id === 'transform' ? ' total' : cycle === 'annual' ? '/yr' : '/mo'}</small>`}</div>
          <ul class="dot-list">${p.features.map(f => `<li>${UI.esc(f)}</li>`).join('')}</ul>
          <button class="btn ${current ? 'btn-ghost' : 'btn-primary'} mt" style="width:100%" data-plan="${p.id}" ${current ? 'disabled' : ''}>
            ${current ? 'Current plan' : price === 0 ? 'Downgrade' : 'Choose ' + p.name}</button>
        </div>`;
      }).join('')}</div>

      <div class="grid g-side mt2">
        <div class="stack">
          <div class="c">
            <h4>Add-ons & packages</h4>
            <div class="rows">
              ${[['🎟️', 'Gym pass — 8 visits', '520 000 so\'m', 'Use across partner venues'],
                 ['🥗', 'Nutritionist consultation', '480 000 so\'m', 'Single 60-minute session'],
                 ['👨‍👩‍👧', 'Family plan — up to 5 people', '199 000 so\'m/mo', 'Shared challenges, separate privacy'],
                 ['🎁', 'Gift membership — 3 months', '237 000 so\'m', 'Delivered as a code'],
                 ['🏢', 'Corporate access code', 'Paid by employer', 'Your employer never sees your health data'],
                ].map(([e, n, p, s]) => `<div class="row-i click" data-addon="${UI.esc(n)}"><span class="ic">${e}</span>
                  <div class="tx"><b>${UI.esc(n)}</b><span>${UI.esc(s)}</span></div><span class="rt">${UI.esc(p)}</span></div>`).join('')}
            </div>
          </div>

          <div class="c">
            <h4>Payment history</h4>
            ${mem.history && mem.history.length ? `<div class="tw"><table class="t">
              <thead><tr><th>Date</th><th>Description</th><th>Amount</th><th>Status</th><th></th></tr></thead>
              <tbody>${mem.history.slice().reverse().map(h => `<tr>
                <td>${D.short(h.date)}</td><td>${UI.esc(h.desc)}</td><td>${UI.n0(h.amount)} so'm</td>
                <td>${UI.badge(h.status, h.status === 'paid' ? 'ok' : h.status === 'failed' ? 'bad' : 'warn')}</td>
                <td><button class="btn btn-sm btn-ghost" data-invoice="${h.id}">Invoice</button></td>
              </tr>`).join('')}</tbody></table></div>`
              : UI.empty('🧾', 'No payments yet', 'Invoices and receipts appear here.')}
          </div>
        </div>

        <div class="stack">
          <div class="c">
            <h4>Promo code</h4>
            <div class="inline"><input class="inp" id="pyPromo" placeholder="FITMOVE10" style="flex:1"><button class="btn btn-sm btn-primary" id="pyApply">Apply</button></div>
            <div class="hr"></div>
            <h4>Refer a friend</h4>
            <p class="small">Both of you get one month of Plus when they become an active member.</p>
            <div class="inline mt"><code class="mono" style="background:rgba(255,255,255,.06);padding:8px 12px;border-radius:8px">FITMOVE-${(Store.data.profile.name || 'YOU').toUpperCase().slice(0, 4)}${String(Store.data.points).slice(-3) || '001'}</code>
              <button class="btn btn-sm btn-ghost" id="pyCopy">Copy</button></div>
          </div>

          <div class="c">
            <h4>Manage membership</h4>
            <div class="rows">
              <div class="row-i click" id="pyPause"><span class="ic">⏸️</span><div class="tx"><b>Pause my subscription</b><span>Up to 3 months. Data kept, billing stopped.</span></div></div>
              <div class="row-i click" id="pyCancel"><span class="ic">✕</span><div class="tx"><b>Cancel</b><span>Export available for 30 days afterwards.</span></div></div>
              <div class="row-i click" id="pyRefund"><span class="ic">↩️</span><div class="tx"><b>Request a refund</b><span>Reviewed within 3 working days.</span></div></div>
            </div>
            <div class="note mt"><b>Pause is a retention feature, not a courtesy.</b> A member who pauses for Ramadan, exams or travel comes back. One who must cancel usually does not.</div>
          </div>

          <div class="c">
            <h4>Payment methods</h4>
            <div class="inline"><span class="b">Click</span><span class="b">Payme</span><span class="b">Uzum</span><span class="b">Card</span></div>
            <p class="tiny mt">The architecture is provider-agnostic: one internal payment interface, providers as plug-ins,
            idempotency keys on every charge, and invoice/QR flows treated as first-class states — not just card retries.
            See docs/spec/12-payments.md.</p>
          </div>
        </div>
      </div>`;

    wire(el);
  }

  function wire(el) {
    UI.click(el, '#pyCycle button', (b) => { cycle = b.dataset.c; render(); });
    UI.click(el, '[data-plan]', (b) => choose(b.dataset.plan));
    UI.click(el, '[data-addon]', (b) => window.toast('🛒', 'Added to checkout', b.dataset.addon + ' — payment gateway is not connected in the prototype.'));
    UI.click(el, '[data-invoice]', () => window.toast('🧾', 'Invoice', 'PDF generation runs server-side in the product.'));
    el.querySelector('#pyApply').addEventListener('click', () => {
      const v = el.querySelector('#pyPromo').value.trim().toUpperCase();
      window.toast(v ? '🎟️' : '⚠️', v ? 'Code applied' : 'Enter a code', v ? `${v} — 10% off your next invoice.` : '');
    });
    el.querySelector('#pyCopy').addEventListener('click', () => window.toast('📋', 'Referral code copied', 'Share it — both of you get a free month.'));
    el.querySelector('#pyPause').addEventListener('click', () => confirmAction('Pause your subscription?',
      'Billing stops and your data is kept. You can resume any time within three months.', () => {
        Store.data.membership.plan = Store.data.membership.plan; Store.save();
        window.toast('⏸️', 'Subscription paused', 'Come back when you are ready — nothing is lost.');
      }));
    el.querySelector('#pyCancel').addEventListener('click', () => confirmAction('Cancel your membership?',
      'You keep access until the end of the paid period. Your export stays available for 30 days. Would pausing work instead?', () => {
        Store.data.membership.plan = 'free'; Store.data.membership.renews = null; Store.save(); render();
        window.toast('👋', 'Membership cancelled', 'You are on the Free plan. Your data is still yours.');
      }));
    el.querySelector('#pyRefund').addEventListener('click', () => window.toast('↩️', 'Refund requested', 'A human reviews this within 3 working days.'));
  }

  function choose(id) {
    const p = PLANS.find(x => x.id === id);
    const price = cycle === 'annual' ? p.y : p.m;
    if (id === 'free') return confirmAction('Move to the Free plan?', 'You keep logging, progress and community. Adaptive check-ins and coaching stop.', () => {
      Store.data.membership.plan = 'free'; Store.data.membership.renews = null; Store.save(); render();
    });
    window.openModal(`
      <h2 style="font-size:23px">${UI.esc(p.name)}</h2>
      <p class="small mt">${UI.n0(price)} so'm ${p.id === 'transform' ? 'one-off' : cycle === 'annual' ? 'per year' : 'per month'}</p>
      <h4>What you get</h4><ul class="dot-list">${p.features.map(f => `<li>${UI.esc(f)}</li>`).join('')}</ul>
      <h4>Pay with</h4>
      <div class="chipset">${['Click', 'Payme', 'Uzum', 'Bank card'].map(m => `<button class="chip${m === 'Click' ? ' on' : ''}" data-pm="${m}">${m}</button>`).join('')}</div>
      <div class="note mt">No real payment is taken in this prototype. In production this creates an invoice, sends it to the provider, and only activates the plan when the webhook confirms payment.</div>
      <button class="btn btn-primary mt2" id="pyPay" style="width:100%">Confirm — ${UI.n0(price)} so'm</button>`, {
      onMount: (r) => {
        UI.click(r, '[data-pm]', (b) => r.querySelectorAll('[data-pm]').forEach(x => x.classList.toggle('on', x === b)));
        r.querySelector('#pyPay').addEventListener('click', () => {
          const m = Store.data.membership;
          m.plan = id; m.since = D.today(); m.renews = D.add(D.today(), cycle === 'annual' ? 365 : 30);
          (m.history ||= []).push({ id: 'inv' + Date.now(), date: D.today(), desc: `${p.name} · ${cycle}`, amount: price, status: 'paid' });
          Store.save(); window.closeModal(); render();
          window.toast('✅', 'Plan activated', `${p.name} — renews ${D.short(m.renews)}.`);
        });
      }
    });
  }

  function confirmAction(title, body, fn) {
    window.openModal(`<h2 style="font-size:22px">${UI.esc(title)}</h2><p class="small mt">${UI.esc(body)}</p>
      <div class="row"><button class="btn btn-ghost" style="flex:1" onclick="window.closeModal()">Keep it</button>
      <button class="btn btn-primary" style="flex:1" id="cfYes">Confirm</button></div>`, {
      onMount: (r) => r.querySelector('#cfYes').addEventListener('click', () => { fn(); window.closeModal(); })
    });
  }

  return { render };
})();

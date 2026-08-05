/* ===== FitMove — Operations portal ===========================================
 * Deliberately separate from the business admin console: infrastructure state only,
 * no member data.  Spec: docs/spec/10-admin-operations.md
 * ============================================================================ */

const Ops = (() => {
  function seedSeries(seed, n, base, spread) {
    let s = seed; const out = [];
    for (let i = 0; i < n; i++) { s = (s * 1664525 + 1013904223) % 4294967296; out.push(+(base + (s / 4294967296 - 0.5) * spread).toFixed(2)); }
    return out;
  }

  function render() {
    const el = document.getElementById('view-ops');
    const p95 = seedSeries(9001, 24, 240, 120);
    const err = seedSeries(4402, 24, 0.4, 0.5).map(v => Math.max(0, v));
    const req = seedSeries(3301, 24, 18000, 9000);

    el.innerHTML = `
      <div class="page-head">
        <div><h2>Operations</h2><div class="sub">Infrastructure only · no member data lives on this screen · demo metrics</div></div>
        <div class="acts"><span class="b ok">● all services operational</span><span class="b">release v0.9.4</span></div>
      </div>

      <div class="grid g4">
        ${UI.tile({ k: 'Uptime 30d', v: '99.96', unit: '%', accent: true })}
        ${UI.tile({ k: 'API requests 24h', v: UI.n0(req.reduce((a, b) => a + b, 0)) })}
        ${UI.tile({ k: 'p95 latency', v: Math.round(p95[p95.length - 1]), unit: 'ms', sub: `p50 ${Math.round(p95[p95.length - 1] * 0.34)} ms · p99 ${Math.round(p95[p95.length - 1] * 2.1)} ms` })}
        ${UI.tile({ k: 'Error rate', v: UI.n1(err[err.length - 1]), unit: '%', barClass: err[err.length - 1] > 1 ? 'warn' : 'ok', bar: err[err.length - 1] * 20 })}
      </div>

      <div class="grid g-side mt2">
        <div class="c"><h4>Response time (24 h)</h4>
          ${UI.chart({ series: [{ values: p95.map((v, i) => ({ x: i, y: v })), color: 'var(--accent-3)', fill: 'rgba(110,168,255,.1)' }], h: 180, yFmt: (v) => Math.round(v) + 'ms' })}
        </div>
        <div class="c"><h4>Error rate (24 h)</h4>
          ${UI.chart({ series: [{ values: err.map((v, i) => ({ x: i, y: v })), color: 'var(--danger)' }], h: 180, yFmt: (v) => v.toFixed(1) + '%' })}
        </div>
      </div>

      <div class="grid g3 mt2">
        ${panel('Database', [['Active connections', '38 / 100'], ['Slow queries (1h)', '4'], ['Database size', '11.2 GB'],
          ['Replication lag', '0.4 s'], ['Last backup', '02:00 today'], ['Last restore test', '14 days ago']],
          'A backup that has never been restored is not a backup.')}

        ${panel('Background jobs', [['Queue depth', '12'], ['Failed jobs (24h)', '3'], ['Retries', '9'],
          ['Delayed notifications', '0'], ['Image-processing jobs', '41'], ['Body-scan jobs', '6']])}

        ${panel('Payments', [['Click', 'operational'], ['Payme', 'operational'], ['Uzum', 'degraded'],
          ['Successful (24h)', '218'], ['Failed (24h)', '11'], ['Webhook failures', '2'], ['Duplicate blocks', '4'], ['Refund errors', '0']],
          'Uzum degraded → 6 members currently cannot renew. Business impact is shown, not just the provider status.')}

        ${panel('Notifications', [['Push delivery', '97.2%'], ['SMS delivery', '99.1%'], ['Email delivery', '98.4%'],
          ['Telegram delivery', '99.6%'], ['Top failure', 'expired push token']])}

        ${panel('AI & 3D services', [['Coach model', 'available'], ['Avg latency', '1.9 s'], ['GPU utilisation', '41%'],
          ['Failed scans (24h)', '2'], ['Low-confidence results', '7%'], ['AI requests (24h)', '1 402'],
          ['Cost per feature — coach', '$0.004 / msg'], ['Cost per feature — scan', '$0.031 / scan']],
          'Cost per feature decides whether an AI feature survives contact with the business. Track it from day one.')}

        ${panel('Storage', [['Progress photos', '2.1 TB'], ['3D models', '0.4 TB'], ['Available', '68%'],
          ['Upload failures (24h)', '5'], ['Integrity checks', 'passing'], ['Retention jobs', 'ran 03:00']])}
      </div>

      <div class="grid g-side mt2">
        <div class="c"><h4>Security</h4>
          <div class="tw"><table class="t" style="min-width:0">
            <tbody>
              <tr><td>Failed logins (24h)</td><td><b>23</b></td><td>${UI.badge('normal', 'ok')}</td></tr>
              <tr><td>Suspicious access attempts</td><td><b>2</b></td><td>${UI.badge('blocked', 'ok')}</td></tr>
              <tr><td>Privileged admin actions</td><td><b>6</b></td><td>${UI.badge('audited', 'info')}</td></tr>
              <tr><td>Data exports</td><td><b>3</b></td><td>${UI.badge('member-initiated', 'ok')}</td></tr>
              <tr><td>Account deletions</td><td><b>1</b></td><td>${UI.badge('completed', 'ok')}</td></tr>
              <tr><td>Consent changes</td><td><b>14</b></td><td>${UI.badge('logged', 'ok')}</td></tr>
              <tr><td>Audit-log integrity</td><td><b>chain valid</b></td><td>${UI.badge('verified', 'ok')}</td></tr>
            </tbody>
          </table></div>
        </div>
        <div class="c">
          <h4>Releases</h4>
          <div class="rows">
            ${[['v0.9.4', 'today 08:12', 'Weekly check-in decision engine'], ['v0.9.3', '4 days ago', 'Uzbek food database v2'],
               ['v0.9.2', '9 days ago', 'Body view comparison'], ['v0.9.1', '15 days ago', 'Discover lead flow']].map(([v, w, d]) =>
              `<div class="row-i"><span class="ic">🚀</span><div class="tx"><b>${v}</b><span>${d}</span></div><span class="rt">${w}</span></div>`).join('')}
          </div>
        </div>
      </div>

      <div class="note mt2"><b>Build the mixed views, buy the rest.</b> Use managed observability, error tracking and log search
      underneath. Build in-house only the panels that combine system state with business state — like the payments panel above.</div>`;
  }

  const panel = (title, rows, note) => `
    <div class="c"><h4>${title}</h4>
      <div class="kv">${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</div>
      ${note ? `<div class="note ${title === 'Payments' ? 'warn' : ''} mt" style="font-size:12.5px">${note}</div>` : ''}
    </div>`;

  return { render };
})();

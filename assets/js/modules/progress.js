/* ===== FitMove — Progress & body (member module 4) ============================
 * Weight trend · measurements · progress photos · body view.
 * Hard rules from docs/spec/02-transformation-body.md:
 *  - never present a body-fat estimate as medical truth
 *  - always show the measurement source and a confidence level
 *  - photos private by default; coach access and public sharing are separate consents
 * ============================================================================ */

const Progress = (() => {
  let tab = 'overview', view = 'front', cmpFrom = null, cmpTo = null;

  function render() {
    const el = document.getElementById('view-progress');
    if (!Store.data.profile.onboarded) { el.innerHTML = Plan.notReady(); Plan.wireNotReady(el); return; }

    el.innerHTML = `
      <div class="page-head">
        <div><h2>Progress</h2><div class="sub">Trend weight ${UI.n1(Calc.trendWeight())} kg · ${Store.data.logs.measures.length} measurement sets · ${Store.data.logs.photos.length} photo sessions</div></div>
        <div class="acts">
          <button class="btn btn-sm btn-primary" id="pgWeight">Log weight</button>
          <button class="btn btn-sm btn-ghost" id="pgMeasure">Log measurements</button>
        </div>
      </div>
      <div class="seg" id="pgTabs" style="margin-bottom:18px">
        <button data-t="overview" class="${tab === 'overview' ? 'on' : ''}">Overview</button>
        <button data-t="weight" class="${tab === 'weight' ? 'on' : ''}">Weight trend</button>
        <button data-t="measures" class="${tab === 'measures' ? 'on' : ''}">Measurements</button>
        <button data-t="photos" class="${tab === 'photos' ? 'on' : ''}">Progress photos</button>
        <button data-t="body" class="${tab === 'body' ? 'on' : ''}">Body view</button>
      </div>
      <div id="pgBody">${
        tab === 'overview' ? overview() : tab === 'weight' ? weightTab() :
        tab === 'measures' ? measuresTab() : tab === 'photos' ? photosTab() : bodyTab()}</div>`;

    UI.click(el, '#pgTabs button', (b) => { tab = b.dataset.t; render(); });
    el.querySelector('#pgWeight').addEventListener('click', logWeight);
    el.querySelector('#pgMeasure').addEventListener('click', logMeasure);
    wireBody(el);
  }

  /* ---------- shared bits ---------- */
  const measures = () => Store.data.logs.measures;
  const firstM = () => measures()[0] || null;
  const lastM = () => measures()[measures().length - 1] || null;
  const mv = (k, dflt) => (lastM() && lastM()[k]) || dflt;

  /** Relative Fat Mass — a published estimate from height and waist. NOT a medical measurement. */
  function bodyFat() {
    const m = lastM(); const h = Store.data.profile.height;
    if (!m || !m.waist) return null;
    const v = Store.data.profile.sex === 'female' ? 76 - (20 * h / m.waist) : 64 - (20 * h / m.waist);
    return { value: +v.toFixed(1), method: 'Estimated from height and waist (RFM)', confidence: 'medium' };
  }

  function overview() {
    const s = Calc.trendSeries();
    const bf = bodyFat();
    const f = firstM(), l = lastM();
    return `
      <div class="grid g4">
        ${UI.tile({ k: 'Trend weight', v: UI.n1(Calc.trendWeight()), unit: 'kg', sub: `${UI.n1(Store.data.profile.startWeight - Calc.trendWeight())} kg since start`, accent: true })}
        ${UI.tile({ k: 'Weekly rate', v: (Calc.weeklyRate() > 0 ? '+' : '') + UI.n1(Calc.weeklyRate()), unit: 'kg/wk' })}
        ${UI.tile({ k: 'Waist', v: l && l.waist ? UI.n1(l.waist) : '—', unit: 'cm', sub: f && l && f.waist ? `${(l.waist - f.waist) > 0 ? '+' : ''}${UI.n1(l.waist - f.waist)} cm since start` : 'log a measurement' })}
        ${UI.tile({ k: 'Body fat (estimate)', v: bf ? UI.n1(bf.value) : '—', unit: '%', sub: bf ? bf.confidence + ' confidence' : 'needs waist + height' })}
      </div>

      <div class="grid g-side mt2">
        <div class="c">
          <h4>Weight trend</h4>
          ${UI.chart({
            series: [
              { values: s.map((x, i) => ({ x: i, y: x.kg })), color: 'rgba(255,255,255,.22)', width: 1.5, dots: true },
              { values: s.map((x, i) => ({ x: i, y: x.trend })), color: 'var(--accent)', width: 2.8 },
            ], h: 220,
            band: Calc.targetRange() ? { from: Calc.targetRange().low, to: Calc.targetRange().high } : null,
            xLabels: s.length > 3 ? [{ x: 0, text: D.short(s[0].date) }, { x: s.length - 1, text: D.short(s[s.length - 1].date) }] : [],
          })}
          <p class="tiny mt">The lime line is your trend; the faint dots are raw scale readings. Day-to-day swings are water and food weight, not fat.</p>
        </div>
        <div class="c">
          <h4>What changed</h4>
          <p class="small">${whatChanged()}</p>
          <div class="hr"></div>
          <h4>Measurement source</h4>
          <div class="kv">
            <dt>Weight</dt><dd>${Store.data.logs.weights.slice(-1)[0]?.source || '—'}</dd>
            <dt>Measurements</dt><dd>manual tape</dd>
            <dt>Body-fat estimate</dt><dd>${bf ? 'RFM formula' : '—'}</dd>
            <dt>Confidence</dt><dd>${bf ? bf.confidence : '—'}</dd>
          </div>
          <div class="note warn mt">A body-fat percentage from any app, scale or photo is an <b>estimate</b>, not a measurement. Use the direction it moves, not the number.</div>
        </div>
      </div>`;
  }

  function whatChanged() {
    const f = firstM(), l = lastM();
    const dw = +(Store.data.profile.startWeight - Calc.trendWeight()).toFixed(1);
    if (!f || !l || f === l) return `Trend weight has moved ${dw > 0 ? 'down' : 'up'} ${Math.abs(dw)} kg since you started. Log a second set of measurements to see what is changing beyond the scale.`;
    const dwaist = +(l.waist - f.waist).toFixed(1), dchest = l.chest && f.chest ? +(l.chest - f.chest).toFixed(1) : null;
    let s = `Since ${D.short(f.date)}: trend weight ${dw > 0 ? '−' : '+'}${Math.abs(dw)} kg, waist ${dwaist > 0 ? '+' : ''}${dwaist} cm`;
    if (dchest != null) s += `, chest ${dchest > 0 ? '+' : ''}${dchest} cm`;
    s += '. ';
    if (dwaist < 0 && dw > 0 && Math.abs(dwaist) / Math.max(dw, 0.1) > 0.8) s += 'Waist is falling faster than weight — that usually means the change is mostly fat. ';
    else if (dw > 0 && dwaist >= 0) s += 'Weight is down but waist has not moved yet. Give it two more weeks before drawing conclusions. ';
    s += 'Measurements: manual tape (medium confidence).';
    return s;
  }

  function weightTab() {
    const s = Calc.trendSeries();
    if (!s.length) return UI.empty('⚖️', 'No weigh-ins yet', 'Log your weight to start the trend.');
    const list = Store.data.logs.weights.slice().reverse();
    return `
      <div class="c">
        ${UI.chart({
          series: [
            { values: s.map((x, i) => ({ x: i, y: x.kg })), color: 'rgba(255,255,255,.22)', width: 1.5, dots: true, dotR: 2.4 },
            { values: s.map((x, i) => ({ x: i, y: x.trend })), color: 'var(--accent)', width: 3 },
          ], h: 260,
          band: Calc.targetRange() ? { from: Calc.targetRange().low, to: Calc.targetRange().high } : null,
          xLabels: s.length > 3 ? [{ x: 0, text: D.short(s[0].date) }, { x: Math.floor(s.length / 2), text: D.short(s[Math.floor(s.length / 2)].date) }, { x: s.length - 1, text: D.short(s[s.length - 1].date) }] : [],
        })}
        <div class="inline mt" style="gap:16px">
          <span class="b lime">trend ${UI.n1(Calc.trendWeight())} kg</span>
          <span class="b">latest reading ${UI.n1(Calc.latestWeight())} kg</span>
          ${Calc.targetRange() ? `<span class="b info">target band ${UI.n1(Calc.targetRange().low)}–${UI.n1(Calc.targetRange().high)} kg</span>` : ''}
        </div>
      </div>
      <div class="c mt2"><h4>All weigh-ins</h4><div class="rows">
        ${list.slice(0, 25).map(w => `<div class="row-i"><span class="ic">⚖️</span>
          <div class="tx"><b>${UI.n1(w.kg)} kg</b><span>${D.long(w.date)} · source: ${UI.esc(w.source)}</span></div></div>`).join('')}
      </div></div>`;
  }

  function measuresTab() {
    const ms = measures();
    if (!ms.length) return UI.empty('📏', 'No measurements yet', 'Waist is the single most useful one — measure at the navel, first thing in the morning.');
    const keys = [['waist', 'Waist'], ['chest', 'Chest'], ['hip', 'Hip'], ['thigh', 'Thigh'], ['arm', 'Arm']];
    const f = ms[0], l = ms[ms.length - 1];
    return `
      <div class="grid g4">
        ${keys.filter(([k]) => l[k]).map(([k, label]) => {
          const d = f[k] ? +(l[k] - f[k]).toFixed(1) : null;
          return UI.tile({ k: label, v: UI.n1(l[k]), unit: 'cm', sub: d == null ? '' : `${d > 0 ? '+' : ''}${d} cm since start` });
        }).join('')}
      </div>
      <div class="c mt2"><h4>Waist over time</h4>
        ${UI.chart({ series: [{ values: ms.filter(m => m.waist).map((m, i) => ({ x: i, y: m.waist })), color: 'var(--accent-3)', width: 2.6, dots: true }], h: 190,
          xLabels: ms.length > 1 ? [{ x: 0, text: D.short(ms[0].date) }, { x: ms.length - 1, text: D.short(ms[ms.length - 1].date) }] : [] })}
      </div>
      <div class="tw mt2"><table class="t"><thead><tr><th>Date</th>${keys.map(([, l2]) => `<th>${l2}</th>`).join('')}</tr></thead>
        <tbody>${ms.slice().reverse().map(m => `<tr><td><b>${D.short(m.date)}</b></td>${keys.map(([k]) => `<td>${m[k] ? UI.n1(m[k]) + ' cm' : '—'}</td>`).join('')}</tr>`).join('')}</tbody>
      </table></div>`;
  }

  function photosTab() {
    const ps = Store.data.logs.photos;
    return `
      <div class="note"><b>Private by default.</b> In this prototype no image ever leaves your device — photo sessions are recorded as dates and notes only.
      In the product, originals are stored encrypted, are deletable independently of the derived data, and your coach sees them only if you grant
      <i>coach access to photos</i> in Profile → Privacy (currently <b>${Store.data.consents.coachMedia ? 'granted' : 'off'}</b>).</div>

      <div class="c mt2">
        <div class="between"><h3>Standardised capture</h3><button class="btn btn-sm btn-primary" id="pgAddPhoto">Record a photo session</button></div>
        <div class="grid g4 mt">
          ${[['📏', 'Same distance', 'Mark a spot on the floor — 2 metres from the camera.'],
             ['💡', 'Same light', 'Same room, same time of day. Light changes look like fat changes.'],
             ['👕', 'Same clothing', 'Fitted clothing, same items each time.'],
             ['🧍', 'Same pose', 'Front and side. Arms relaxed, feet together, normal breath out.']].map(([i, t, d]) =>
            `<div class="tile"><span class="k">${i} ${t}</span><span class="s">${d}</span></div>`).join('')}
        </div>
      </div>

      <div class="c mt2"><h4>Sessions</h4>
        ${ps.length ? `<div class="rows">${ps.slice().reverse().map(p => `
          <div class="row-i"><span class="ic">📸</span>
            <div class="tx"><b>${D.long(p.date)}</b><span>${UI.esc(p.note || 'Front + side')} · private</span></div>
            <span class="rt">${UI.badge('private', 'ok')}</span>
            <button class="x-btn" data-delphoto="${p.date}" title="Delete originals">✕</button>
          </div>`).join('')}</div>` : UI.empty('📸', 'No sessions yet', 'Two photos every two weeks is enough.')}
      </div>`;
  }

  /* ---------- body view ---------- */
  function bodyTab() {
    const ms = measures();
    if (ms.length < 1) return UI.empty('🧍', 'No measurements yet', 'The body view is built from your measurements — log waist, chest and hip to see it.');
    if (cmpFrom == null) { cmpFrom = 0; cmpTo = ms.length - 1; }
    const A = ms[UI.clamp(cmpFrom, 0, ms.length - 1)], B = ms[UI.clamp(cmpTo, 0, ms.length - 1)];
    const bf = bodyFat();

    return `
      <div class="grid g-side">
        <div class="c">
          <div class="between">
            <h3>Body view</h3>
            <div class="seg" id="pgView">
              <button data-v="front" class="${view === 'front' ? 'on' : ''}">Front</button>
              <button data-v="side" class="${view === 'side' ? 'on' : ''}">Side</button>
              <button data-v="back" class="${view === 'back' ? 'on' : ''}">Back</button>
            </div>
          </div>
          <div class="grid g2 mt" style="align-items:center">
            <div class="bodywrap holo">
              <div class="tiny" style="margin-bottom:6px">${D.short(A.date)} → ${D.short(B.date)}</div>
              ${UI.bodySVG({ waist: B.waist || 95, chest: B.chest || 100, hip: B.hip || 100, view, ghost: A !== B ? { waist: A.waist || 95, chest: A.chest || 100, hip: A.hip || 100 } : null, h: 320 })}
              <div class="inline mt" style="gap:14px">
                <span class="tiny"><b style="color:var(--accent)">▬</b> ${D.short(B.date)}</span>
                ${A !== B ? `<span class="tiny">┄ ${D.short(A.date)} (overlay)</span>` : ''}
              </div>
            </div>
            <div>
              <label class="field"><span>Compare from</span>
                <select class="inp" id="pgFrom">${ms.map((m, i) => `<option value="${i}"${i === cmpFrom ? ' selected' : ''}>${D.short(m.date)}</option>`).join('')}</select></label>
              <label class="field"><span>Compare to</span>
                <select class="inp" id="pgTo">${ms.map((m, i) => `<option value="${i}"${i === cmpTo ? ' selected' : ''}>${D.short(m.date)}</option>`).join('')}</select></label>
              <label class="field"><span>Timeline</span>
                <input class="inp" id="pgSlider" type="range" min="0" max="${ms.length - 1}" value="${cmpTo}"></label>
              <div class="kv mt">
                ${[['waist', 'Waist'], ['chest', 'Chest'], ['hip', 'Hip'], ['thigh', 'Thigh'], ['arm', 'Arm']].filter(([k]) => A[k] || B[k]).map(([k, l]) => {
                  const d = (A[k] && B[k]) ? +(B[k] - A[k]).toFixed(1) : null;
                  return `<dt>${l}</dt><dd>${B[k] ? UI.n1(B[k]) + ' cm' : '—'} ${d != null ? `<span class="tiny" style="color:${d < 0 ? 'var(--ok)' : 'var(--muted)'}">(${d > 0 ? '+' : ''}${d})</span>` : ''}</dd>`;
                }).join('')}
              </div>
            </div>
          </div>
        </div>

        <div class="stack">
          ${sizeEffects(A, B)}
          <div class="c">
            <h4>What changed</h4>
            <p class="small">${whatChanged()}</p>
          </div>
          <div class="c">
            <h4>Body-fat estimate</h4>
            ${bf ? `<div class="inline"><span style="font-size:30px;font-weight:800;letter-spacing:-.03em">${UI.n1(bf.value)}%</span>
              <span class="b warn">${bf.confidence} confidence</span></div>
              <p class="tiny mt">${UI.esc(bf.method)}</p>` : '<p class="small">Log a waist measurement to see an estimate.</p>'}
            <div class="note warn mt">This is an <b>estimate from a formula</b>, not a medical measurement. It is useful as a direction over months, not as a number to defend.</div>
          </div>
          <div class="c">
            <h4>Sharing</h4>
            ${UI.toggle('shCoachData', 'Coach can see my numbers', 'Weight, measurements, adherence', Store.data.consents.coachData)}
            ${UI.toggle('shCoachMedia', 'Coach can see my photos', 'Separate consent, revocable in one tap', Store.data.consents.coachMedia)}
            ${UI.toggle('shPublic', 'Allow public transformation card', 'Off by default; each post still needs approval', Store.data.consents.publicShare)}
            <p class="tiny mt">Every professional access to body data is recorded in your access log (Profile → Privacy).</p>
          </div>
          <div class="note">
            <b>3D scanning is a later phase.</b> This silhouette is generated from your tape measurements so the whole
            progress workflow works today. The scan module is isolated behind an interface so the capture technology can be
            swapped without touching the rest of the app — see docs/spec/02-transformation-body.md.
          </div>
        </div>
      </div>`;
  }

  /* ---------- size effects — what the tape change means in real life ---------- */
  function sizeEffects(A, B) {
    if (!A || !B || A === B) return '';
    const rows = [];
    const d = (k) => (A[k] && B[k]) ? +(B[k] - A[k]).toFixed(1) : null;

    const waist = d('waist');
    if (waist != null && waist !== 0) {
      const notches = Math.abs(waist) / 3.5;
      rows.push(['📏', 'Waist', waist, `${notches >= 0.8 ? '≈ ' + Math.max(1, Math.round(notches)) + ' belt notch' + (Math.round(notches) > 1 ? 'es' : '') : 'under one belt notch'} ${waist < 0 ? 'in' : 'out'}`]);
      if (Math.abs(waist) >= 5) rows.push(['👖', 'Clothing', waist, `≈ ${Math.round(Math.abs(waist) / 5.5) || 1} trouser size${Math.abs(waist) >= 11 ? 's' : ''} ${waist < 0 ? 'down' : 'up'}`]);
    }
    const chest = d('chest');
    if (chest != null && Math.abs(chest) >= 3) rows.push(['👕', 'Chest', chest, `shirts fit ${chest < 0 ? 'looser' : 'tighter'} — ≈ ${Math.round(Math.abs(chest) / 6) || 1} size ${chest < 0 ? 'down' : 'up'}`]);
    const hip = d('hip');
    if (hip != null && hip !== 0) rows.push(['🩳', 'Hip', hip, `${Math.abs(hip)} cm ${hip < 0 ? 'trimmer' : 'wider'}`]);
    const arm = d('arm');
    if (arm != null && arm !== 0) rows.push(['💪', 'Arm', arm, arm > 0 ? 'sleeves are filling out' : `${Math.abs(arm)} cm slimmer`]);

    const dw = +(Calc.trendWeight() - Store.data.profile.startWeight).toFixed(1);
    if (Math.abs(dw) >= 1) {
      const litres = Math.abs(dw) * 1.1;
      rows.push(['⚖️', 'Weight', dw, `≈ ${Math.round(litres * 2)} half-litre bottles of volume ${dw < 0 ? 'gone' : 'gained'}`]);
    }
    if (!rows.length) return '';

    return `
      <div class="c holo-card">
        <h4>Size effects</h4>
        <div class="fx-rows">
          ${rows.map(([ic, label, delta, note]) => `
            <div class="fx-row">
              <span class="ic">${ic}</span>
              <div class="tx"><b>${label} ${delta > 0 ? '+' : ''}${UI.n1(delta)} ${label === 'Weight' ? 'kg' : 'cm'}</b><span>${note}</span></div>
              <span class="fx-dir ${delta < 0 ? 'down' : 'up'}">${delta < 0 ? '▼' : '▲'}</span>
            </div>`).join('')}
        </div>
        <p class="tiny mt">Real-world equivalents are approximations from your tape measurements — the direction is the signal.</p>
      </div>`;
  }

  /* ---------- actions ---------- */
  function logWeight() {
    window.openModal(`<h2 style="font-size:22px">Log your weight</h2>
      <p class="small mt">Best first thing in the morning, after the toilet, before eating. One reading is noise — the trend is the signal.</p>
      <label class="field mt"><span>Weight (kg)</span><input class="inp" id="lwVal" type="number" step="0.1" value="${UI.n1(Calc.latestWeight())}" autofocus></label>
      <label class="field"><span>Source</span><select class="inp" id="lwSrc">
        <option value="scale">Bathroom scale</option><option value="smart scale">Smart scale</option><option value="manual">Manual / estimate</option><option value="clinic">Clinic</option></select></label>
      <button class="btn btn-primary" id="lwSave" style="width:100%">Save</button>`, {
      onMount: (r) => r.querySelector('#lwSave').addEventListener('click', () => {
        const v = +r.querySelector('#lwVal').value;
        if (!v) return;
        Store.addWeight(v, r.querySelector('#lwSrc').value);
        window.closeModal(); render(); App.refreshAll();
        window.toast('⚖️', 'Weight logged', `Trend is now ${UI.n1(Calc.trendWeight())} kg.`);
      })
    });
  }

  function logMeasure() {
    const l = lastM() || {};
    const f = (id, label, val) => `<label class="field"><span>${label} (cm)</span><input class="inp" id="${id}" type="number" step="0.5" value="${val || ''}"></label>`;
    window.openModal(`<h2 style="font-size:22px">Log measurements</h2>
      <p class="small mt">Same time of day, same tape tension, relaxed breath out. Waist at the navel.</p>
      <div class="f2 mt">${f('mWaist', 'Waist', l.waist)}${f('mChest', 'Chest', l.chest)}</div>
      <div class="f2">${f('mHip', 'Hip', l.hip)}${f('mThigh', 'Thigh', l.thigh)}</div>
      ${f('mArm', 'Arm', l.arm)}
      <button class="btn btn-primary" id="mSave" style="width:100%">Save</button>`, {
      onMount: (r) => r.querySelector('#mSave').addEventListener('click', () => {
        const g = (id) => +r.querySelector('#' + id).value || null;
        const m = { waist: g('mWaist'), chest: g('mChest'), hip: g('mHip'), thigh: g('mThigh'), arm: g('mArm') };
        if (!Object.values(m).some(Boolean)) return;
        Store.addMeasure(m); cmpFrom = null;
        window.closeModal(); render(); window.toast('📏', 'Measurements saved', 'Waist is the one that matters most.');
      })
    });
  }

  function wireBody(el) {
    const add = el.querySelector('#pgAddPhoto');
    if (add) add.addEventListener('click', () => {
      window.openModal(`<h2 style="font-size:22px">Record a photo session</h2>
        <div class="note">This prototype stores <b>no images</b> — only the date and your note, on this device.
        The production capture flow adds front/side guides, a countdown timer, and encrypted private storage.</div>
        <label class="field mt"><span>Note (optional)</span><input class="inp" id="phNote" placeholder="Week 8 · morning"></label>
        <button class="btn btn-primary" id="phSave" style="width:100%">Record session</button>`, {
        onMount: (r) => r.querySelector('#phSave').addEventListener('click', () => {
          Store.data.logs.photos.push({ date: D.today(), note: r.querySelector('#phNote').value.trim(), private: true });
          Store.save(); window.closeModal(); render();
        })
      });
    });
    UI.click(el, '[data-delphoto]', (b) => {
      Store.data.logs.photos = Store.data.logs.photos.filter(p => p.date !== b.dataset.delphoto);
      Store.save(); render(); window.toast('🗑️', 'Session deleted', 'Originals and derived files are removed together.');
    });
    UI.click(el, '#pgView button', (b) => { view = b.dataset.v; render(); });
    const from = el.querySelector('#pgFrom'), to = el.querySelector('#pgTo'), sl = el.querySelector('#pgSlider');
    if (from) from.addEventListener('change', () => { cmpFrom = +from.value; render(); });
    if (to) to.addEventListener('change', () => { cmpTo = +to.value; render(); });
    if (sl) sl.addEventListener('input', () => { cmpTo = +sl.value; render(); });
    ['shCoachData:coachData', 'shCoachMedia:coachMedia', 'shPublic:publicShare'].forEach(pair => {
      const [id, key] = pair.split(':');
      const t = el.querySelector('#' + id);
      if (t) t.addEventListener('change', () => { Store.data.consents[key] = t.checked; Store.save(); });
    });
  }

  return { render, logWeight, logMeasure };
})();

/* ===== FitMove — shared UI helpers: formatting, SVG charts, small components ===== */

const UI = (() => {
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const n0 = (v) => Math.round(v || 0).toLocaleString();
  const n1 = (v) => (Math.round((v || 0) * 10) / 10).toFixed(1);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const pct = (v, of) => of > 0 ? clamp(Math.round((v / of) * 100), 0, 100) : 0;

  /* ---------- KPI tile ---------- */
  function tile({ k, v, sub, unit, bar, barClass = '', accent = false, icon = '' }) {
    return `<div class="tile${accent ? ' accent' : ''}">
      <span class="k">${icon ? icon + ' ' : ''}${esc(k)}</span>
      <span class="v">${v}${unit ? `<small> ${esc(unit)}</small>` : ''}</span>
      ${sub ? `<span class="s">${sub}</span>` : ''}
      ${bar != null ? `<div class="bar ${barClass}"><i style="width:${clamp(bar, 0, 100)}%"></i></div>` : ''}
    </div>`;
  }

  /* ---------- progress bar row ---------- */
  const barrow = (lab, value, max, right, cls = '') =>
    `<div class="barrow"><span class="lab">${esc(lab)}</span>
      <span class="bar ${cls}"><i style="width:${pct(value, max)}%"></i></span>
      <span class="val">${right}</span></div>`;

  /* ---------- donut ring ---------- */
  function ring(percent, { size = 120, stroke = 11, color = 'var(--accent)', value = '', sub = '' } = {}) {
    const r = (size - stroke) / 2, c = 2 * Math.PI * r, off = c * (1 - clamp(percent, 0, 100) / 100);
    return `<div class="ringwrap" style="width:${size}px;height:${size}px">
      <svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true">
        <circle class="trk" cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke-width="${stroke}"/>
        <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}"
                stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}"
                transform="rotate(-90 ${size / 2} ${size / 2})"/>
      </svg>
      <span class="mid"><b>${value}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span>
    </div>`;
  }

  /* ---------- line chart -----------------------------------------------------
   * series: [{ values:[{x,y}], color, width, dots, dashed, fill }]
   * ------------------------------------------------------------------------ */
  function chart({ series = [], w = 640, h = 190, yMin, yMax, band, xLabels = [], yFmt = n1, pad = { l: 38, r: 10, t: 12, b: 22 } }) {
    const all = series.flatMap(s => s.values);
    if (!all.length) return `<div class="empty"><span class="e">📈</span><b>No data yet</b>Log a few days and the chart appears here.</div>`;
    const xs = all.map(p => p.x), ys = all.map(p => p.y);
    const x0 = Math.min(...xs), x1 = Math.max(...xs) || 1;
    let lo = yMin != null ? yMin : Math.min(...ys), hi = yMax != null ? yMax : Math.max(...ys);
    if (hi - lo < 0.6) { hi += 0.4; lo -= 0.4; }
    const padY = (hi - lo) * 0.12; lo -= padY; hi += padY;
    const iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    const X = (x) => pad.l + (x1 === x0 ? iw / 2 : ((x - x0) / (x1 - x0)) * iw);
    const Y = (y) => pad.t + ih - ((y - lo) / (hi - lo)) * ih;

    let svg = `<svg class="chart" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" role="img">`;
    for (let i = 0; i <= 3; i++) {
      const y = pad.t + (ih / 3) * i, val = hi - ((hi - lo) / 3) * i;
      svg += `<line class="gl" x1="${pad.l}" y1="${y.toFixed(1)}" x2="${w - pad.r}" y2="${y.toFixed(1)}"/>`;
      svg += `<text class="lbl" x="4" y="${(y + 3).toFixed(1)}">${yFmt(val)}</text>`;
    }
    if (band && band.from != null) {
      const yA = Y(band.to), yB = Y(band.from);
      svg += `<rect class="band" x="${pad.l}" y="${Math.min(yA, yB).toFixed(1)}" width="${iw}" height="${Math.abs(yB - yA).toFixed(1)}"/>`;
    }
    series.forEach(s => {
      const pts = s.values.map(p => `${X(p.x).toFixed(1)},${Y(p.y).toFixed(1)}`).join(' ');
      if (s.fill) {
        svg += `<polygon points="${pts} ${X(x1).toFixed(1)},${(pad.t + ih).toFixed(1)} ${X(x0).toFixed(1)},${(pad.t + ih).toFixed(1)}"
                 fill="${s.fill}" stroke="none"/>`;
      }
      svg += `<polyline class="ln" points="${pts}" stroke="${s.color || 'var(--accent)'}"
               stroke-width="${s.width || 2.4}"${s.dashed ? ' stroke-dasharray="4 4"' : ''}/>`;
      if (s.dots) s.values.forEach(p => { svg += `<circle class="dot" cx="${X(p.x).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="${s.dotR || 2}"/>`; });
    });
    xLabels.forEach(l => { svg += `<text class="lbl" x="${X(l.x).toFixed(1)}" y="${h - 5}" text-anchor="middle">${esc(l.text)}</text>`; });
    return svg + '</svg>';
  }

  /* ---------- sparkline ---------- */
  function spark(values, color = 'var(--accent)', w = 120, h = 34) {
    if (!values.length) return '';
    const lo = Math.min(...values), hi = Math.max(...values), sp = (hi - lo) || 1;
    const pts = values.map((v, i) => `${(i / (values.length - 1 || 1) * w).toFixed(1)},${(h - ((v - lo) / sp) * (h - 4) - 2).toFixed(1)}`).join(' ');
    return `<svg class="chart" viewBox="0 0 ${w} ${h}" style="width:${w}px;height:${h}px"><polyline class="ln" points="${pts}" stroke="${color}" stroke-width="2"/></svg>`;
  }

  /* ---------- vertical bar chart ---------- */
  function vbars(items, { h = 120, color = 'var(--accent-3)' } = {}) {
    const max = Math.max(...items.map(i => i.v), 1);
    return `<div class="inline" style="align-items:flex-end;gap:6px;height:${h}px">
      ${items.map(i => `<div style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:6px;height:100%" title="${esc(i.label)}: ${i.v}">
        <div style="width:100%;border-radius:6px 6px 3px 3px;background:${i.hi ? 'var(--accent)' : color};opacity:${i.hi ? 1 : .55};height:${Math.max(3, (i.v / max) * (h - 22))}px"></div>
        <span class="tiny">${esc(i.label)}</span>
      </div>`).join('')}
    </div>`;
  }

  /* ---------- body silhouette (measurement-driven, not a scan) ------------- */
  function bodySVG({ waist = 95, chest = 100, hip = 100, view = 'front', ghost = null, markers = true, h = 300 }) {
    const s = (v, base) => clamp(v / base, 0.72, 1.35);
    const shape = (wst, cst, hp, cls) => {
      const cw = 26 * s(cst, 100), ww = 20 * s(wst, 95), hw = 24 * s(hp, 100);
      return `<path class="${cls}" d="
        M50,18 a9,10 0 1,0 0.1,0 Z
        M50,29
        C${50 - cw},32 ${50 - cw - 2},44 ${50 - cw + 1},52
        C${50 - ww - 1},62 ${50 - ww},70 ${50 - hw},78
        C${50 - hw + 2},92 ${50 - 9},108 ${50 - 10},140
        L${50 - 3},140 L${50 - 2},96 L${50 + 2},96 L${50 + 3},140
        L${50 + 10},140 C${50 + 9},108 ${50 + hw - 2},92 ${50 + hw},78
        C${50 + ww},70 ${50 + ww + 1},62 ${50 + cw - 1},52
        C${50 + cw + 2},44 ${50 + cw},32 50,29 Z"/>`;
    };
    const sideAdj = view === 'side' ? 0.68 : 1;
    let svg = `<svg class="body-svg" viewBox="0 0 100 150" height="${h}" role="img" aria-label="Body silhouette from measurements">`;
    if (ghost) svg += shape(ghost.waist * sideAdj, ghost.chest * sideAdj, ghost.hip * sideAdj, 'ghost');
    svg += shape(waist * sideAdj, chest * sideAdj, hip * sideAdj, 'fill');
    if (markers) {
      svg += `<line class="mk" x1="12" y1="46" x2="88" y2="46"/><text class="mkt" x="2" y="44">chest</text>`;
      svg += `<line class="mk" x1="12" y1="64" x2="88" y2="64"/><text class="mkt" x="2" y="62">waist</text>`;
      svg += `<line class="mk" x1="12" y1="79" x2="88" y2="79"/><text class="mkt" x="2" y="77">hip</text>`;
    }
    return svg + '</svg>';
  }

  /* ---------- cohort heat cell colour ---------- */
  const heatColor = (v) => v == null ? 'rgba(255,255,255,.04)'
    : `rgba(64,232,255,${(0.12 + (v / 100) * 0.75).toFixed(2)})`;

  /* ---------- photography ----------------------------------------------------
   * A recipe or an exercise is a visual thing, so cards lead with a photograph.
   * The emoji stays on top of it as a badge and takes over completely when the
   * file is missing — a row with no picture still looks deliberate rather than
   * broken. Photos live in assets/images/ (see docs/guides/image-credits.md); the path comes from
   * the `image` column of the CSV.
   * ------------------------------------------------------------------------ */
  const IMG_FAIL = "this.closest('.card-media,.modal-hero').classList.add('no-img')";

  /** The photo to show THIS viewer: the men/women variant when the signed-in
   *  member's profile matches and the item has one, else the default image.
   *  Anyone unspecified (or staff in a portal) sees the default. */
  function pickImg(item) {
    if (!item) return '';
    const sex = (typeof Store !== 'undefined' && Store.data.profile && Store.data.profile.sex) || '';
    if (sex === 'male' && item.image_m) return item.image_m;
    if (sex === 'female' && item.image_f) return item.image_f;
    return item.image || '';
  }

  function media(item, { tag = '', tagClass = '' } = {}) {
    const emoji = item.emoji || '🏋️';
    const label = tag ? `<span class="card-tag ${tagClass}">${esc(tag)}</span>` : '';
    const src = pickImg(item);
    // The emoji is always in the markup but CSS only reveals it in the .no-img
    // state, so a photo that fails to load still leaves a deliberate-looking card.
    if (!src) return `<div class="card-media no-img"><span class="card-emoji">${emoji}</span>${label}</div>`;
    return `<div class="card-media">
      <img src="${esc(src)}" alt="${esc(item.name || item.title || '')}" loading="lazy" onerror="${IMG_FAIL}" />
      <span class="card-emoji">${emoji}</span>${label}
    </div>`;
  }

  /** Wide image across the top of a modal. Nothing at all when there is no photo. */
  const hero = (item) => item && pickImg(item)
    ? `<div class="modal-hero"><img src="${esc(pickImg(item))}" alt="${esc(item.name || '')}" onerror="${IMG_FAIL}" /></div>`
    : '';

  /** Banner at the head of a page. */
  const banner = (src, title, sub) => `<div class="page-banner">
      <img src="${esc(src)}" alt="" onerror="this.style.display='none'" />
      <div class="pb-text"><h2>${esc(title)}</h2><p>${esc(sub)}</p></div>
    </div>`;

  /* ---------- misc ---------- */
  const badge = (text, kind = '') => `<span class="b ${kind}">${esc(text)}</span>`;
  const empty = (icon, title, body) => `<div class="empty"><span class="e">${icon}</span><b>${esc(title)}</b>${esc(body || '')}</div>`;

  function toggle(id, label, sub, checked) {
    return `<label class="sw"><span class="tx"><b>${esc(label)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</span>
      <input type="checkbox" id="${id}"${checked ? ' checked' : ''}><span class="track"></span></label>`;
  }

  /** Delegated click helper — scoped to a root element.
   *  Views re-render into the same <section>, so the same (root, selector) pair must not
   *  register twice; the handlers below all close over module-level state, never render-local state. */
  function click(root, selector, fn) {
    const seen = (root.__uiClick ||= new Set());
    if (seen.has(selector)) return;
    seen.add(selector);
    root.addEventListener('click', (e) => {
      const t = e.target.closest(selector);
      if (t && root.contains(t)) fn(t, e);
    });
  }

  return { esc, n0, n1, clamp, pct, tile, barrow, ring, chart, spark, vbars, bodySVG, heatColor,
           pickImg, media, hero, banner, badge, empty, toggle, click };
})();

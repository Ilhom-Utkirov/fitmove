/* ===== FitMove — Discover: gyms, coaches, nutritionists, classes, events =======
 * Pilot model: curated verified listings + "Request trial" leads sent manually.
 * Booking and QR check-in come after gyms pay or share commission (docs/05).
 * ============================================================================ */

const Discover = (() => {
  let tab = 'gyms', district = 'All', filters = new Set(), sort = 'rating';
  let map = null;   // the Leaflet instance for the current render

  const FILTERS = ['Open now', '24/7', 'Women-only', 'Child-friendly', 'Accessibility', 'Gym', 'Swimming', 'Boxing', 'MMA', 'Yoga', 'Pilates', 'Dance', 'Football', 'Hiking', 'Cross-training', 'Parking', 'Shower', 'Sauna', 'Trial available'];

  /** Districts follow the data, so imported venues extend the filter on their own. */
  const districtList = () =>
    ['All', ...[...new Set([...VENUES.map(v => v.district), ...EVENTS.map(e => e.district)])].filter(Boolean).sort()];

  function render() {
    const el = document.getElementById('view-discover');
    el.innerHTML = `
      ${UI.banner('assets/images/pages/discover.jpg', 'Discover',
        'Verified gyms, studios, coaches and events near you — with a free trial worth asking for.')}
      <div class="page-head">
        <div><div class="sub">${Store.data.logs.leads.length} trial request${Store.data.logs.leads.length === 1 ? '' : 's'} sent.</div></div>
        <div class="acts">
          <select class="inp" id="dvDistrict" style="width:auto">${districtList().map(d => `<option${d === district ? ' selected' : ''}>${d}</option>`).join('')}</select>
          <select class="inp" id="dvSort" style="width:auto">
            <option value="rating"${sort === 'rating' ? ' selected' : ''}>Sort: rating</option>
            <option value="price"${sort === 'price' ? ' selected' : ''}>Sort: price</option>
            <option value="reviews"${sort === 'reviews' ? ' selected' : ''}>Sort: most reviewed</option>
          </select>
        </div>
      </div>
      <div class="seg" id="dvTabs" style="margin-bottom:16px">
        <button data-t="gyms" class="${tab === 'gyms' ? 'on' : ''}">Gyms & studios</button>
        <button data-t="coaches" class="${tab === 'coaches' ? 'on' : ''}">Coaches</button>
        <button data-t="nutritionists" class="${tab === 'nutritionists' ? 'on' : ''}">Nutritionists</button>
        <button data-t="classes" class="${tab === 'classes' ? 'on' : ''}">Classes</button>
        <button data-t="events" class="${tab === 'events' ? 'on' : ''}">Events</button>
      </div>
      <div id="dvBody">${
        tab === 'gyms' ? gyms() : tab === 'coaches' ? people('coach') :
        tab === 'nutritionists' ? people('nutritionist') : tab === 'classes' ? classes() : events()}</div>`;

    UI.click(el, '#dvTabs button', (b) => { tab = b.dataset.t; render(); });
    el.querySelector('#dvDistrict').addEventListener('change', (e) => { district = e.target.value; render(); });
    el.querySelector('#dvSort').addEventListener('change', (e) => { sort = e.target.value; render(); });
    wire(el);
    if (tab === 'gyms') initMap();
  }

  /* ---------- the live map — Yandex Maps first (best Tashkent coverage),
   * Leaflet + OpenStreetMap as the fallback when Yandex cannot load. -------- */
  let ymap = null, ymapsLoading = null;

  const mapPts = () => VENUES.filter(matches).filter(v => v.lat && v.lng);
  // Fit the city venues; a far-out venue (Chimgan) stays reachable by panning.
  const fitPts = (pts) => {
    const city = pts.filter(v => Math.abs(v.lat - 41.31) < 0.15 && Math.abs(v.lng - 69.27) < 0.30);
    return (city.length ? city : pts).map(v => [v.lat, v.lng]);
  };
  const popupHtml = (v) => `
    <b>${UI.esc(v.name)}</b>
    <span class="gp-sub">📍 ${UI.esc(v.district)}${v.rating ? ` · ★ ${v.rating}` : ''}${v.open24 ? ' · 24/7' : v.hours ? ` · ${UI.esc(v.hours)}` : ''}</span>
    ${v.address ? `<span class="gp-sub">${UI.esc(v.address)}</span>` : ''}
    <button class="btn btn-sm btn-primary gp-open" data-open="${v.id}">Open profile</button>`;

  function loadYandex() {
    if (window.ymaps && ymaps.Map) return Promise.resolve(true);
    if (ymapsLoading) return ymapsLoading;
    ymapsLoading = new Promise((res) => {
      const key = (window.FITMOVE_CONFIG || {}).ymapsKey || '';
      // Yandex has no uz locale; Russian labels are the local convention, and
      // place names inside Uzbekistan render bilingually on the tiles anyway.
      const lang = (window.I18n && I18n.lang === 'en') ? 'en_US' : 'ru_RU';
      const s = document.createElement('script');
      s.src = `https://api-maps.yandex.ru/2.1/?lang=${lang}` + (key ? '&apikey=' + encodeURIComponent(key) : '');
      const bail = setTimeout(() => res(false), 8000);
      s.onload = () => ymaps.ready(() => { clearTimeout(bail); res(true); });
      s.onerror = () => { clearTimeout(bail); res(false); };
      document.head.appendChild(s);
    });
    return ymapsLoading;
  }

  function initMap() {
    const host = document.getElementById('dvMap');
    if (!host) return;
    loadYandex().then((ok) => {
      if (!document.body.contains(host)) return;      // view re-rendered meanwhile
      if (ok) yandexMap(host);
      else if (typeof L !== 'undefined') leafletMap(host);
      else host.innerHTML = '<span class="map-note">Map unavailable offline.</span>';
    });
  }

  function yandexMap(host) {
    if (ymap) { try { ymap.destroy(); } catch { /* container gone */ } ymap = null; }
    if (map) { map.remove(); map = null; }
    host.classList.add('ymap');
    const pts = mapPts();
    ymap = new ymaps.Map(host, {
      center: [41.311, 69.28], zoom: 11, controls: ['zoomControl'],
    }, { suppressMapOpenBlock: true });
    ymap.behaviors.disable('scrollZoom');

    const fit = fitPts(pts);
    if (fit.length > 1) ymap.setBounds(ymaps.util.bounds.fromPoints(fit), { zoomMargin: 40, checkZoomRange: true });
    else if (fit.length === 1) ymap.setCenter(fit[0], 14);

    const pinLayout = ymaps.templateLayoutFactory.createClass(
      '<div class="geo-pin{% if properties.vf %} vf{% endif %}">{{ properties.emoji }}</div>');
    for (const v of pts) {
      ymap.geoObjects.add(new ymaps.Placemark([v.lat, v.lng], {
        emoji: v.emoji, vf: v.verified, hintContent: v.name, balloonContent: popupHtml(v),
      }, {
        iconLayout: pinLayout,
        iconShape: { type: 'Rectangle', coordinates: [[-17, -17], [17, 17]] },
        balloonOffset: [0, -14], hideIconOnBalloonOpen: false,
      }));
    }
    // balloons render plain HTML — the profile button works via delegation
    host.addEventListener('click', (e) => {
      const b = e.target.closest('[data-open]');
      if (b) openVenue(b.dataset.open);
    });
  }

  function leafletMap(host) {
    if (map) { map.remove(); map = null; }
    const pts = mapPts();
    map = L.map(host, { scrollWheelZoom: false });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>',
    }).addTo(map);

    const fit = fitPts(pts);
    if (fit.length) map.fitBounds(fit, { padding: [34, 34], maxZoom: 13 });
    else map.setView([41.311, 69.28], 12);

    for (const v of pts) {
      const icon = L.divIcon({
        className: 'geo-pin-wrap',
        html: `<span class="geo-pin${v.verified ? ' vf' : ''}">${v.emoji}</span>`,
        iconSize: [34, 34], iconAnchor: [17, 17], popupAnchor: [0, -20],
      });
      L.marker([v.lat, v.lng], { icon, title: v.name }).addTo(map).bindPopup(popupHtml(v));
    }
    map.on('popupopen', (e) => {
      const b = e.popup.getElement().querySelector('[data-open]');
      if (b) b.addEventListener('click', () => openVenue(b.dataset.open));
    });
    // the container's final size can land a tick after render
    setTimeout(() => { if (map) map.invalidateSize(); }, 200);
  }

  function matches(v) {
    if (district !== 'All' && v.district !== district) return false;
    for (const f of filters) {
      const inArrays = [...(v.activities || []), ...(v.facilities || []), ...(v.audience || [])].includes(f);
      if (f === '24/7' && v.open24) continue;
      if (f === 'Open now' && !v.open24) continue;      // demo: treat listed hours as open
      if (f === 'Trial available' && v.trial) continue;
      if (!inArrays) return false;
    }
    return true;
  }

  function gyms() {
    let list = VENUES.filter(matches);
    list.sort((a, b) => sort === 'price' ? a.priceFrom - b.priceFrom : sort === 'reviews' ? b.reviews - a.reviews : b.rating - a.rating);
    list = [...list.filter(v => v.sponsored), ...list.filter(v => !v.sponsored)];

    return `
      <div class="chipset" style="margin-bottom:14px">
        ${FILTERS.map(f => `<button class="chip${filters.has(f) ? ' on' : ''}" data-f="${f}">${f}</button>`).join('')}
        ${filters.size ? '<button class="chip" data-clear>Clear filters ✕</button>' : ''}
      </div>
      <div class="mapbox" id="dvMap"></div>
      <div class="card-grid mt2">${list.length ? list.map(v => `
        <div class="card has-img" data-v="${v.id}">
          ${UI.media(v, { tag: v.rating ? `★ ${v.rating}` : '', tagClass: 'cal' })}
          <div class="card-body">
            ${v.sponsored ? '<span class="sponsor">Sponsored</span>' : ''}
            <h3>${UI.esc(v.name)} ${v.verified ? '<span class="b ok" style="vertical-align:middle">verified</span>' : ''}</h3>
            <div class="meta">
              <span class="pill">📍 ${UI.esc(v.district)}</span>
              ${v.priceFrom ? `<span class="pill">${VenueDB.money(v.priceFrom)}/mo</span>` : ''}
              ${v.open24 ? '<span class="pill lvl">24/7</span>' : ''}
            </div>
            <p class="desc">${v.activities.map(a => UI.esc(a)).join(' · ')}</p>
            <span class="more">${v.trial ? '🎟️ ' + UI.esc(v.trial) : 'View profile'} →</span>
          </div>
        </div>`).join('') : UI.empty('🔍', 'Nothing matches those filters', 'Try clearing a filter or changing district.')}
      </div>
      <div class="note mt2"><b>Why there is no "Book now" yet.</b> The pilot measures demand first: profile views → trial requests → gyms that respond.
      Online booking, QR check-in and commission come once partners are paying — see docs/spec/05-discover-marketplace.md.</div>`;
  }

  function people(role) {
    const list = COACHES.filter(c => c.role === role && (district === 'All' || c.district === district));
    return `<div class="card-grid">${list.map(c => `
      <div class="card" data-c="${c.id}">
        <span class="emoji">${c.emoji}</span>
        <h3>${UI.esc(c.name)} ${c.verified ? '<span class="b ok" style="vertical-align:middle">verified</span>' : ''}</h3>
        <div class="meta"><span class="pill cal">★ ${c.rating}</span><span class="pill">${c.years} yrs</span><span class="pill">${UI.esc(c.district)}</span>${c.online ? '<span class="pill lvl">online</span>' : ''}</div>
        <p class="desc">${UI.esc(c.speciality)} · ${c.langs.join(', ')}</p>
        <span class="more">${VenueDB.money(c.price)}/month →</span>
      </div>`).join('')}</div>
      ${role === 'nutritionist' ? '<div class="note mt2"><b>Separate role, separate permissions.</b> A trainer can watch adherence. Restriction plans, lab review and medical conditions require the nutritionist role — see docs/spec/08-coaching-portals.md.</div>' : ''}`;
  }

  function classes() {
    const rows = VENUES.filter(matches).flatMap(v => v.timetable.map(t => ({ v, t })));
    return `<div class="c"><h4>This week's timetable</h4><div class="rows">
      ${rows.map(({ v, t }) => `<div class="row-i click" data-v="${v.id}">
        <span class="ic">${v.emoji}</span>
        <div class="tx"><b>${UI.esc(t.c)}</b><span>${UI.esc(v.name)} · ${UI.esc(v.district)}</span></div>
        <span class="rt">${UI.esc(t.t)}</span>
      </div>`).join('')}
    </div></div>`;
  }

  function events() {
    const list = EVENTS.filter(e => district === 'All' || e.district === district);
    return `<div class="card-grid">${list.map(e => `
      <div class="card" data-e="${e.id}">
        <span class="emoji">${e.emoji}</span>
        <h3>${UI.esc(e.title)}</h3>
        <div class="meta"><span class="pill">${UI.esc(e.date)}</span><span class="pill">📍 ${UI.esc(e.district)}</span><span class="pill cal">${VenueDB.money(e.price)}</span>${e.family ? '<span class="pill lvl">family</span>' : ''}</div>
        <p class="desc">${e.joined} of ${e.spots} places taken</p>
        <div class="bar" style="margin:8px 0"><i style="width:${UI.pct(e.joined, e.spots)}%"></i></div>
        <span class="more">${e.joined >= e.spots ? 'Join the waiting list →' : 'Join event →'}</span>
      </div>`).join('')}</div>`;
  }

  function wire(el) {
    UI.click(el, '[data-f]', (b) => { const f = b.dataset.f; filters.has(f) ? filters.delete(f) : filters.add(f); render(); });
    UI.click(el, '[data-clear]', () => { filters.clear(); render(); });
    UI.click(el, '[data-v]', (b) => openVenue(b.dataset.v));
    UI.click(el, '[data-c]', (b) => openCoach(b.dataset.c));
    UI.click(el, '[data-e]', (b) => {
      const e = EVENTS.find(x => x.id === b.dataset.e);
      Store.award(50, 'event_joined'); Store.save();
      window.toast('🎉', 'You are going', `${e.title} · ${e.date}. +50 FitPoints when you check in.`);
    });
  }

  function openVenue(id) {
    const v = VenueDB.byId(id); if (!v) return;
    // Imported listings carry only factual fields — every section renders
    // conditionally so a lean record still makes a clean profile.
    const busy = Array.isArray(v.busy) && v.busy.length
      ? v.busy.map((b, i) => ({ label: (6 + i * 2) + 'h', v: b, hi: b >= 8 })) : null;
    const facts = [
      v.facilities.length ? `<h4>Facilities</h4><p class="small">${v.facilities.join(' · ')}</p>` : '',
      v.activities.length ? `<h4 style="margin-top:14px">Activities</h4><p class="small">${v.activities.join(' · ')}</p>` : '',
      (v.audience || []).length ? `<h4 style="margin-top:14px">Audience</h4><p class="small">${v.audience.join(' · ')}</p>` : '',
    ].join('');
    const contact = [
      v.address ? `<div class="row-i"><span class="ic">📍</span><div class="tx"><b>${UI.esc(v.address)}</b></div></div>` : '',
      v.phone ? `<div class="row-i"><span class="ic">📞</span><div class="tx"><b>${UI.esc(v.phone)}</b></div></div>` : '',
      v.site ? `<div class="row-i"><span class="ic">🌐</span><div class="tx"><b><a href="https://${UI.esc(v.site)}" target="_blank" rel="noopener">${UI.esc(v.site)}</a></b></div></div>` : '',
    ].join('');
    window.openModal(`
      <h2>${v.emoji} ${UI.esc(v.name)}</h2>
      <div class="meta">
        ${v.verified ? '<span class="pill cal">✓ verified</span>' : '<span class="pill">unverified listing</span>'}
        <span class="pill">📍 ${UI.esc(v.district)}</span>
        ${v.rating ? `<span class="pill">★ ${v.rating} (${v.reviews})</span>` : ''}
        ${v.hours ? `<span class="pill">${UI.esc(v.hours)}</span>` : ''}
        ${v.sponsored ? '<span class="pill" style="color:var(--warn)">Sponsored</span>' : ''}
      </div>

      ${contact ? `<div class="rows mt">${contact}</div>` : ''}

      ${facts || v.equipment.length ? `<div class="grid g2 mt">
        ${facts ? `<div class="c">${facts}</div>` : ''}
        ${v.equipment.length ? `<div class="c"><h4>Equipment</h4><ul class="dot-list">${v.equipment.map(e => `<li>${UI.esc(e)}</li>`).join('')}</ul></div>` : ''}
      </div>` : ''}

      ${v.timetable.length ? `<h4>Timetable</h4>
      <div class="rows">${v.timetable.map(t => `<div class="row-i"><span class="ic">🕐</span><div class="tx"><b>${UI.esc(t.c)}</b></div><span class="rt">${UI.esc(t.t)}</span></div>`).join('')}</div>` : ''}

      ${(v.packages || []).length ? `<h4>Prices</h4>
      <div class="rows">${v.packages.map(p => `<div class="row-i"><span class="ic">💳</span><div class="tx"><b>${UI.esc(p.n)}</b></div><span class="rt">${UI.n0(p.p)} so'm</span></div>`).join('')}</div>` : ''}

      ${v.trainers.length ? `<h4>Trainers</h4><p class="small">${v.trainers.join(' · ')}</p>` : ''}

      ${busy ? `<h4>Busy hours</h4>${UI.vbars(busy, { h: 110 })}` : ''}

      ${v.cancel ? `<div class="note mt"><b>Cancellation:</b> ${UI.esc(v.cancel)}</div>` : ''}
      ${v.trial ? `<div class="note lime mt">🎟️ <b>Trial offer:</b> ${UI.esc(v.trial)}</div>` : ''}

      <div class="row">
        <button class="btn btn-ghost" id="dvRoute">Get directions</button>
        <button class="btn btn-primary" id="dvLead" style="flex:1">Request trial</button>
      </div>
      <p class="tiny mt">Your request sends your name and phone to this venue only. It does not share your health data.</p>`,
      {
        wide: true,
        onMount: (r) => {
          r.querySelector('#dvRoute').addEventListener('click', () => {
            if (v.lat && v.lng) window.open(`https://www.google.com/maps/dir/?api=1&destination=${v.lat},${v.lng}`, '_blank', 'noopener');
            else window.toast('🗺️', 'Directions', 'No coordinates for this venue yet.');
          });
          r.querySelector('#dvLead').addEventListener('click', () => {
            Store.data.logs.leads.push({ date: D.today(), venueId: v.id, status: 'sent' });
            Store.save(); window.closeModal();
            window.toast('📨', 'Trial requested', `${v.name} will contact you. We measure whether they actually reply.`);
          });
        }
      });
  }

  function openCoach(id) {
    const c = VenueDB.coach(id); if (!c) return;
    window.openModal(`
      <h2>${c.emoji} ${UI.esc(c.name)}</h2>
      <div class="meta"><span class="pill cal">★ ${c.rating}</span><span class="pill">${c.years} years</span><span class="pill">${c.clients} clients</span>
        <span class="pill">${UI.esc(c.district)}</span>${c.verified ? '<span class="pill lvl">credentials verified</span>' : ''}</div>
      <p class="small mt">${UI.esc(c.bio)}</p>
      <div class="grid g3 mt">
        ${UI.tile({ k: 'Speciality', v: '<span style="font-size:15px">' + UI.esc(c.speciality) + '</span>' })}
        ${UI.tile({ k: 'Languages', v: '<span style="font-size:15px">' + c.langs.join(', ') + '</span>' })}
        ${UI.tile({ k: 'From', v: VenueDB.money(c.price), sub: 'per month' })}
      </div>
      <div class="note mt">Coaches are ranked by retention, adherence, satisfaction, response time and safety — never by kilograms their clients lost.</div>
      <div class="row"><button class="btn btn-ghost" style="flex:1" id="cMsg">Message</button>
        <button class="btn btn-primary" style="flex:1" id="cBook">Request a consultation</button></div>`, {
      onMount: (r) => {
        r.querySelector('#cMsg').addEventListener('click', () => { window.closeModal(); window.go('coach'); });
        r.querySelector('#cBook').addEventListener('click', () => { window.closeModal(); window.toast('📅', 'Request sent', `${c.name} will confirm a time.`); });
      }
    });
  }

  return { render };
})();

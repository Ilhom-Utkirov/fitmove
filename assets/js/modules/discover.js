/* ===== FitMove — Discover: gyms, coaches, nutritionists, classes, events =======
 * Pilot model: curated verified listings + "Request trial" leads sent manually.
 * Booking and QR check-in come after gyms pay or share commission (docs/05).
 * ============================================================================ */

const Discover = (() => {
  let tab = 'gyms', district = 'All', filters = new Set(), sort = 'rating';

  const FILTERS = ['Open now', '24/7', 'Women-only', 'Child-friendly', 'Accessibility', 'Gym', 'Swimming', 'Boxing', 'MMA', 'Yoga', 'Pilates', 'Dance', 'Football', 'Hiking', 'Cross-training', 'Parking', 'Shower', 'Sauna', 'Trial available'];

  function render() {
    const el = document.getElementById('view-discover');
    el.innerHTML = `
      ${UI.banner('assets/images/pages/discover.jpg', 'Discover',
        'Verified gyms, studios, coaches and events near you — with a free trial worth asking for.')}
      <div class="page-head">
        <div><div class="sub">${Store.data.logs.leads.length} trial request${Store.data.logs.leads.length === 1 ? '' : 's'} sent.</div></div>
        <div class="acts">
          <select class="inp" id="dvDistrict" style="width:auto">${DISTRICTS.map(d => `<option${d === district ? ' selected' : ''}>${d}</option>`).join('')}</select>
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
      <div class="mapbox">
        ${VENUES.filter(matches).map(v => `<button class="pin" data-v="${v.id}" style="left:${v.x}%;top:${v.y}%"><i>${v.emoji}</i>${UI.esc(v.name.split(' ')[0])}</button>`).join('')}
        <span class="map-note">Map is illustrative in the prototype · real tiles + geolocation in Phase 2</span>
      </div>
      <div class="card-grid mt2">${list.length ? list.map(v => `
        <div class="card has-img" data-v="${v.id}">
          ${UI.media(v, { tag: `★ ${v.rating}`, tagClass: 'cal' })}
          <div class="card-body">
            ${v.sponsored ? '<span class="sponsor">Sponsored</span>' : ''}
            <h3>${UI.esc(v.name)} ${v.verified ? '<span class="b ok" style="vertical-align:middle">verified</span>' : ''}</h3>
            <div class="meta">
              <span class="pill">📍 ${UI.esc(v.district)}</span>
              <span class="pill">${VenueDB.money(v.priceFrom)}${v.priceFrom ? '/mo' : ''}</span>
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
    const busy = v.busy.map((b, i) => ({ label: (6 + i * 2) + 'h', v: b, hi: b >= 8 }));
    window.openModal(`
      <h2>${v.emoji} ${UI.esc(v.name)}</h2>
      <div class="meta">
        ${v.verified ? '<span class="pill cal">✓ verified</span>' : '<span class="pill">unverified listing</span>'}
        <span class="pill">📍 ${UI.esc(v.district)}</span><span class="pill">★ ${v.rating} (${v.reviews})</span>
        <span class="pill">${UI.esc(v.hours)}</span>${v.sponsored ? '<span class="pill" style="color:var(--warn)">Sponsored</span>' : ''}
      </div>

      <div class="grid g2 mt">
        <div class="c"><h4>Facilities</h4><p class="small">${v.facilities.join(' · ')}</p>
          <h4 style="margin-top:14px">Activities</h4><p class="small">${v.activities.join(' · ')}</p>
          <h4 style="margin-top:14px">Audience</h4><p class="small">${v.audience.join(' · ')}</p></div>
        <div class="c"><h4>Equipment</h4><ul class="dot-list">${v.equipment.map(e => `<li>${UI.esc(e)}</li>`).join('')}</ul></div>
      </div>

      <h4>Timetable</h4>
      <div class="rows">${v.timetable.map(t => `<div class="row-i"><span class="ic">🕐</span><div class="tx"><b>${UI.esc(t.c)}</b></div><span class="rt">${UI.esc(t.t)}</span></div>`).join('')}</div>

      <h4>Prices</h4>
      <div class="rows">${v.packages.map(p => `<div class="row-i"><span class="ic">💳</span><div class="tx"><b>${UI.esc(p.n)}</b></div><span class="rt">${UI.n0(p.p)} so'm</span></div>`).join('')}</div>

      <h4>Trainers</h4><p class="small">${v.trainers.join(' · ')}</p>

      <h4>Busy hours</h4>${UI.vbars(busy, { h: 110 })}

      <div class="note mt"><b>Cancellation:</b> ${UI.esc(v.cancel)}</div>
      <div class="note lime mt">🎟️ <b>Trial offer:</b> ${UI.esc(v.trial)}</div>

      <div class="row">
        <button class="btn btn-ghost" id="dvRoute">Get directions</button>
        <button class="btn btn-primary" id="dvLead" style="flex:1">Request trial</button>
      </div>
      <p class="tiny mt">Your request sends your name and phone to this venue only. It does not share your health data.</p>`,
      {
        wide: true,
        onMount: (r) => {
          r.querySelector('#dvRoute').addEventListener('click', () => window.toast('🗺️', 'Directions', 'Maps deep-link ships with the mobile app.'));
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

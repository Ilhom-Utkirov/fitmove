/* ===== FitMove — optional backend bridge ======================================
 * The app is fully usable with no backend: everything lives in localStorage.
 * When a FitMove API is reachable, this module upgrades it in three ways:
 *
 *   1. content   — foods / exercises / lessons / venues / challenges are replaced
 *                  with whatever the team has in the Google Sheet
 *   2. pull      — member state is restored from the server on boot
 *   3. push      — every change is synced back, debounced
 *
 * Everything here fails silently and leaves the app working offline. That is the
 * point: a broken backend must never break the member's day.
 *
 * Point it at a backend:  localStorage.setItem('fitmove_api_base', 'http://localhost:8787')
 * Same-origin deployments are detected automatically.
 * ============================================================================ */

const Api = (() => {
  const PUSH_DELAY = 4000;
  let base = null, info = null, timer = null, connected = false, lastPush = null;

  const url = (path) => (base || '') + path;

  function memberId() {
    let id = localStorage.getItem('fitmove_member_id');
    if (!id) {
      id = 'FM-' + Math.random().toString(36).slice(2, 8).toUpperCase();
      localStorage.setItem('fitmove_member_id', id);
    }
    return id;
  }

  /* ---------- connect ---------- */
  async function init() {
    if (typeof fetch !== 'function') return;                 // no fetch (file://, test env)
    const override = localStorage.getItem('fitmove_api_base');
    if (!override && !location.protocol.startsWith('http')) return;
    base = override || '';

    try {
      const res = await fetch(url('/api/health'));
      if (!res.ok) return;
      info = await res.json();
    } catch { return; }                                      // no backend — stay local

    connected = true;
    await loadContent();
    const restored = await pull();
    Store.on(schedulePush);
    App.refreshAll();
    window.toast('🗄️', 'Backend connected',
      `${info.store} store${restored ? ' · state restored' : ''}${info.ai ? ' · real AI coach' : ''}`);
  }

  /* ---------- content ---------- */
  const replace = (arr, items) => {
    if (!Array.isArray(items) || !items.length) return 0;
    arr.length = 0;
    items.forEach(i => arr.push(i));
    return items.length;
  };

  async function loadContent() {
    // Db already read data/*.csv on boot; when a backend is up it wins, because
    // pointing at one is an explicit choice (it may be serving a live Sheet).
    const targets = [['foods', FOODS], ['exercises', EXERCISES], ['recipes', RECIPES],
      ['programmes', WORKOUTS], ['tracks', TRACKS],
      ['lessons', LESSONS], ['venues', VENUES], ['challenges', CHALLENGES]];
    for (const [kind, arr] of targets) {
      try {
        const res = await fetch(url('/api/content/' + kind));
        if (!res.ok) continue;
        const data = await res.json();
        replace(arr, data.items);
      } catch { /* keep the built-in content for this kind */ }
    }
  }

  /* ---------- pull ---------- */
  async function pull() {
    try {
      const res = await fetch(url('/api/members/' + memberId()));
      if (res.status === 404) return false;                  // nothing stored yet
      if (!res.ok) return false;
      const { state } = await res.json();
      if (!state || !state.profile) return false;
      Object.assign(Store.data.profile, state.profile);
      Object.assign(Store.data.consents, state.consents || {});
      Object.assign(Store.data.plan, state.plan || {});
      Object.assign(Store.data.membership, state.membership || {});
      Object.assign(Store.data.logs, state.logs || {});
      Store.data.points = state.points || 0;
      Store.data.favourites = state.favourites || [];
      Store.data.challenges = state.challenges || [];
      Store.save();
      return true;
    } catch { return false; }
  }

  /* ---------- push ---------- */
  function schedulePush() {
    if (!connected) return;
    clearTimeout(timer);
    timer = setTimeout(pushNow, PUSH_DELAY);                 // one write per burst of edits
  }

  async function pushNow() {
    if (!connected || !Store.data.profile.onboarded) return false;
    try {
      const res = await fetch(url('/api/members/' + memberId()), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ state: Store.data }),
      });
      lastPush = res.ok ? new Date().toLocaleTimeString() : 'failed';
      return res.ok;
    } catch { lastPush = 'failed'; return false; }
  }

  const status = () => ({
    connected, base: base || (connected ? location.origin : null),
    memberId: memberId(), lastPush, info,
  });

  return { init, status, pushNow, pull, memberId };
})();

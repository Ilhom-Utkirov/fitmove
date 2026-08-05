/* ===== FitMove — accounts and sessions ========================================
 * Sign-up, sign-in, sign-out and the guard that keeps signed-out visitors out of
 * the app. Accounts come from two places:
 *
 *   data/users.csv   the seeded team + demo accounts (read-only)
 *   localStorage     anybody who signs up in the browser
 *
 * We store a SHA-256 hash of "<user_id>:<password>", never the password itself.
 * How to add an account by hand: docs/guides/data-guide.md, section 6.
 *
 * ---------------------------------------------------------------------------
 * BE CLEAR ABOUT WHAT THIS IS. This is prototype authentication for a demo:
 * the check runs in the browser, the hash is plain SHA-256 rather than bcrypt
 * or argon2, and anyone who can read the repository can read users.csv. It
 * keeps honest people on their own account — it is not a security boundary.
 * Before real members use this, move the check server-side with real sessions
 * (docs/spec/16-safety-privacy.md).
 * ========================================================================== */

const Auth = (() => {
  const SESSION_KEY = 'fitmove_session';
  const ACCOUNTS_KEY = 'fitmove_accounts';

  /* ---------- password hashing ---------------------------------------------
   * crypto.subtle only exists in a secure context (https, or localhost). The
   * fallback keeps sign-in working when the site is opened over plain http on
   * a LAN address or straight off disk. Both paths produce the same hash.
   * ------------------------------------------------------------------------ */
  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];

  function sha256Fallback(message) {
    const rotr = (x, n) => (x >>> n) | (x << (32 - n));
    const utf8 = unescape(encodeURIComponent(String(message)));
    const bytes = [];
    for (let i = 0; i < utf8.length; i++) bytes.push(utf8.charCodeAt(i) & 0xff);

    const bitLen = bytes.length * 8;
    bytes.push(0x80);
    while (bytes.length % 64 !== 56) bytes.push(0);
    bytes.push(0, 0, 0, 0, (bitLen >>> 24) & 0xff, (bitLen >>> 16) & 0xff, (bitLen >>> 8) & 0xff, bitLen & 0xff);

    const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
               0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    const w = new Array(64);

    for (let off = 0; off < bytes.length; off += 64) {
      for (let i = 0; i < 16; i++) {
        w[i] = (bytes[off + i * 4] << 24) | (bytes[off + i * 4 + 1] << 16)
             | (bytes[off + i * 4 + 2] << 8) | bytes[off + i * 4 + 3];
      }
      for (let i = 16; i < 64; i++) {
        const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
        const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
      }
      let [a, b, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        const ch = (e & f) ^ (~e & g);
        const t1 = (h + S1 + ch + K[i] + w[i]) | 0;
        const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const t2 = (S0 + maj) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0;
        d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      const add = [a, b, c, d, e, f, g, h];
      for (let i = 0; i < 8; i++) H[i] = (H[i] + add[i]) | 0;
    }
    return H.map(x => (x >>> 0).toString(16).padStart(8, '0')).join('');
  }

  /** The stored value: sha256("<user_id>:<password>"). */
  async function hash(userId, password) {
    const message = `${userId}:${password}`;
    try {
      if (window.crypto && window.crypto.subtle) {
        const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(message));
        return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
      }
    } catch { /* not a secure context — use the fallback */ }
    return sha256Fallback(message);
  }

  /* ---------- account storage ---------- */
  const readLocal = () => {
    try { return JSON.parse(localStorage.getItem(ACCOUNTS_KEY)) || []; } catch { return []; }
  };
  const writeLocal = (list) => localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(list));

  const normalise = (email) => String(email || '').trim().toLowerCase();

  /** Look in the browser's own accounts first, then the seeded users table. */
  async function findByEmail(email) {
    const wanted = normalise(email);
    const local = readLocal().find(u => normalise(u.email) === wanted);
    if (local) return { ...local, from: 'local' };
    const rows = typeof Db !== 'undefined' ? await Db.table('users') : [];
    const seeded = rows.find(u => normalise(u.email) === wanted);
    return seeded ? { ...seeded, from: 'users.csv' } : null;
  }

  /* ---------- validation ---------- */
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function checkPassword(pw) {
    if (!pw || pw.length < 8) return 'Password must be at least 8 characters.';
    if (!/[a-zA-Z]/.test(pw) || !/[0-9]/.test(pw)) return 'Use both letters and numbers.';
    return null;
  }

  /* ---------- sign up ---------- */
  async function signup({ name, email, password, confirm, goal, terms }) {
    name = String(name || '').trim();
    email = normalise(email);

    if (name.length < 2) return { ok: false, field: 'name', error: 'Please enter your name.' };
    if (!EMAIL_RE.test(email)) return { ok: false, field: 'email', error: 'That does not look like an email address.' };
    const pwError = checkPassword(password);
    if (pwError) return { ok: false, field: 'password', error: pwError };
    if (password !== confirm) return { ok: false, field: 'confirm', error: 'The two passwords do not match.' };
    if (!terms) return { ok: false, field: 'terms', error: 'Please accept the terms to continue.' };
    if (await findByEmail(email)) {
      return { ok: false, field: 'email', error: 'That email already has an account. Sign in instead.' };
    }

    const userId = 'u_' + Math.random().toString(36).slice(2, 10);
    const account = {
      user_id: userId,
      email,
      name,
      password_hash: await hash(userId, password),
      role: 'member',
      member_id: 'FM-' + Math.random().toString(36).slice(2, 8).toUpperCase(),
      status: 'active',
      created_at: new Date().toISOString().slice(0, 10),
    };
    writeLocal([...readLocal(), account]);
    startSession(account, { fresh: true, goal });
    return { ok: true, user: account };
  }

  /* ---------- sign in ---------- */
  async function login(email, password) {
    const user = await findByEmail(email);
    // Same message either way — never reveal which emails exist.
    const wrong = { ok: false, field: 'password', error: 'Email or password is incorrect.' };
    if (!user) return wrong;
    if (String(user.status || 'active').toLowerCase() !== 'active') {
      return { ok: false, field: 'email', error: 'This account is disabled. Contact support.' };
    }
    const attempt = await hash(user.user_id, password);
    if (attempt !== String(user.password_hash || '').trim().toLowerCase()) return wrong;
    startSession(user, {});
    return { ok: true, user };
  }

  /* ---------- session ---------- */
  function startSession(user, { fresh, goal }) {
    const session = {
      userId: user.user_id, email: user.email, name: user.name,
      role: user.role || 'member', memberId: user.member_id || '',
      at: new Date().toISOString(),
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));

    // One browser, one pile of localStorage — so when a *different* person signs
    // in, the previous account's plan and logs have to go. adopt() does the
    // clearing, because Store only exists on the app page.
    const previous = localStorage.getItem('fitmove_last_user');
    if (previous && previous !== user.user_id) localStorage.setItem('fitmove_switch', '1');
    localStorage.setItem('fitmove_last_user', user.user_id);

    // Tie backend sync to this account rather than a random browser id.
    if (session.memberId) localStorage.setItem('fitmove_member_id', session.memberId);
    else localStorage.removeItem('fitmove_member_id');
    if (fresh) localStorage.setItem('fitmove_signup', JSON.stringify({ name: user.name, goal: goal || '' }));
  }

  function current() {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch { return null; }
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
    location.href = 'login.html';
  }

  /* ---------- the guard ----------
   * Called first thing in App.boot. Returns false when it has redirected, so
   * the caller stops booting.
   *
   * `index.html?about=1` is the one public route: it lets a visitor read the
   * pitch without an account. Everything else needs a session. */
  let guest = false;

  function require() {
    if (current()) { adopt(); return true; }
    if (new URLSearchParams(location.search).has('about')) { guest = true; return true; }
    const here = location.pathname.split('/').pop() || 'index.html';
    location.replace('login.html?next=' + encodeURIComponent(here));
    return false;
  }

  const isGuest = () => guest;

  /** Send a signed-out visitor to sign in — used when they click into the app. */
  function gate() {
    location.href = 'login.html';
    return false;
  }

  /** Copy the signed-in identity into the app's own state. */
  function adopt() {
    const s = current();
    if (!s || typeof Store === 'undefined') return;
    let dirty = false;

    // A different person signed in — start them on a clean account.
    if (localStorage.getItem('fitmove_switch')) {
      localStorage.removeItem('fitmove_switch');
      Store.reset();
      dirty = true;
    }

    if (s.name && !Store.data.profile.name) { Store.data.profile.name = s.name; dirty = true; }
    if (s.role && Store.data.ui.role !== s.role && ['member', 'instructor', 'admin', 'ops'].includes(s.role)) {
      Store.data.ui.role = s.role; dirty = true;
    }
    // A brand-new account starts on the goal it picked at sign-up.
    try {
      const fresh = JSON.parse(localStorage.getItem('fitmove_signup'));
      if (fresh) {
        if (fresh.goal && Calc.GOALS[fresh.goal]) { Store.data.profile.goal = fresh.goal; dirty = true; }
        localStorage.removeItem('fitmove_signup');
      }
    } catch { /* nothing pending */ }
    if (dirty) Store.save();
  }

  /* ---------- the nav chip ---------- */
  function paint() {
    const s = current();
    const host = document.querySelector('.nav-right');
    if (!host || document.getElementById('userChip')) return;

    if (!s) {   // guest reading the pitch — offer the two ways in
      const cta = document.createElement('div');
      cta.className = 'guest-cta';
      cta.id = 'userChip';
      cta.innerHTML = `<a class="btn btn-ghost btn-sm" href="login.html">Sign in</a>
                       <a class="btn btn-primary btn-sm" href="signup.html">Get started</a>`;
      host.appendChild(cta);
      return;
    }

    const initials = String(s.name || s.email).trim().slice(0, 1).toUpperCase();
    const wrap = document.createElement('div');
    wrap.className = 'user-chip';
    wrap.id = 'userChip';
    wrap.innerHTML = `
      <button class="user-btn" id="userBtn" aria-haspopup="true" title="${s.email}">
        <span class="user-av">${initials}</span>
        <span class="user-name">${s.name || s.email}</span>
      </button>
      <div class="user-menu" id="userMenu">
        <div class="lbl">${s.email}</div>
        <a href="#" data-nav="profile">🔒 Profile &amp; privacy</a>
        <a href="#" data-nav="plan">🎯 My plan</a>
        <div class="sep"></div>
        <a href="#" id="signOut">↩ Sign out</a>
      </div>`;
    host.appendChild(wrap);
    const menu = wrap.querySelector('#userMenu');
    wrap.querySelector('#userBtn').addEventListener('click', (e) => {
      e.stopPropagation(); menu.classList.toggle('open');
    });
    document.addEventListener('click', (e) => { if (!e.target.closest('.user-chip')) menu.classList.remove('open'); });
    wrap.querySelector('#signOut').addEventListener('click', (e) => { e.preventDefault(); logout(); });
  }

  return { hash, signup, login, logout, current, require, paint, isGuest, gate,
           findByEmail, checkPassword, EMAIL_RE };
})();

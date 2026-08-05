/* ===== FitMove — app shell: routing, roles, modal, toasts, boot ===============
 * Six products share one shell (docs/spec/00-platform-overview.md). The role switcher
 * exists so the whole platform can be demonstrated from one build.
 * ============================================================================ */

const App = (() => {

  /* view id -> render function (static views have none) */
  const RENDER = {
    today: () => Today.render(),
    plan: () => Plan.render(),
    food: () => Food.render(),
    train: () => Train.render(),
    progress: () => Progress.render(),
    community: () => Community.render(),
    discover: () => Discover.render(),
    learn: () => Learn.render(),
    payments: () => Payments.render(),
    profile: () => Profile.render(),
    instructor: () => Instructor.render(),
    admin: () => Admin.render(),
    ops: () => Ops.render(),
  };

  const NAV = {
    member: [['today', 'Today'], ['food', 'Food'], ['train', 'Train'], ['progress', 'Progress'], ['community', 'Community']],
    instructor: [['instructor', 'Dashboard']],
    admin: [['admin', 'Admin']],
    ops: [['ops', 'Operations']],
  };

  const TABS = [['today', '🏠', 'Today'], ['food', '🍽️', 'Food'], ['train', '🏋️', 'Train'], ['progress', '📈', 'Progress'], ['community', '👥', 'Community']];

  let current = 'today';

  /* ---------- routing ---------- */
  function go(view) {
    // A signed-out visitor may read About; anything else means signing in first.
    if (typeof Auth !== 'undefined' && Auth.isGuest() && view !== 'about') return Auth.gate();
    if (!document.getElementById('view-' + view)) view = 'today';
    current = view;
    document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + view));
    if (RENDER[view]) RENDER[view]();
    if (view === 'coach' && typeof Coach !== 'undefined') Coach.init();
    paintNav();
    closeMenu();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function paintNav() {
    const role = Store.data.ui.role;
    const links = document.getElementById('navLinks');
    // Portals draw their own tab bar, so a one-link centre nav is just noise — hide it.
    const solo = NAV[role].length < 2;
    links.innerHTML = solo ? '' : NAV[role].map(([v, l]) => `<a href="#" data-nav="${v}" class="${current === v ? 'active' : ''}">${l}</a>`).join('');
    links.style.display = solo ? 'none' : '';
    document.getElementById('navToggle').style.display = solo ? 'none' : '';
    document.querySelectorAll('.role-switch button').forEach(b => b.classList.toggle('on', b.dataset.role === role));
    document.querySelectorAll('.tabbar button').forEach(b => b.classList.toggle('on', b.dataset.nav === current));
    document.querySelector('.tabbar').style.display = role === 'member' ? '' : 'none';
  }

  function setRole(role) {
    Store.data.ui.role = role; Store.save();
    go(NAV[role][0][0]);
  }

  /** Re-render whatever is on screen (used after any state change). */
  function refreshAll() { if (RENDER[current]) RENDER[current](); }

  /* ---------- more menu ---------- */
  const MENU = [
    { label: 'Member', items: [['plan', '🎯 My Plan'], ['discover', '📍 Discover'], ['learn', '📚 Learn'], ['coach', '🤖 Coach chat'], ['recipes', '🥗 Recipes'], ['workouts', '📋 Programmes'], ['reminders', '🔔 Reminders'], ['tools', '🧮 Tools'], ['payments', '💳 Payments'], ['profile', '🔒 Profile & privacy']] },
    { label: 'Portals', items: [['instructor', '👩‍🏫 Instructor portal'], ['admin', '🛠️ Admin portal'], ['ops', '📡 Operations']] },
    { label: 'About', items: [['about', 'ℹ️ About FitMove']] },
  ];

  function buildMenu() {
    document.getElementById('moreMenu').innerHTML = MENU.map(g =>
      `<div class="lbl">${g.label}</div>` + g.items.map(([v, l]) => `<a href="#" data-nav="${v}">${l}</a>`).join('')
    ).join('<div class="sep"></div>');
  }
  const closeMenu = () => document.getElementById('moreMenu').classList.remove('open');

  /* ---------- modal ---------- */
  function ensureModal() {
    let back = document.getElementById('modalBack');
    if (!back) {
      back = document.createElement('div');
      back.id = 'modalBack';
      back.className = 'modal-back';
      back.innerHTML = `<div class="modal" role="dialog" aria-modal="true"><button class="close" id="modalClose" aria-label="Close">✕</button><div id="modalBody"></div></div>`;
      document.body.appendChild(back);
      back.addEventListener('click', (e) => { if (e.target === back && back.dataset.closable !== '0') closeModal(); });
      document.getElementById('modalClose').addEventListener('click', closeModal);
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && back.dataset.closable !== '0') closeModal(); });
    }
    return back;
  }

  function openModal(html, opts = {}) {
    const back = ensureModal();
    back.classList.toggle('wide', !!opts.wide);
    back.dataset.closable = opts.closable === false ? '0' : '1';
    document.getElementById('modalClose').style.display = opts.closable === false ? 'none' : '';
    // replace the body node so listeners from a previous draw() cannot pile up
    const body = document.createElement('div');
    body.id = 'modalBody';
    body.innerHTML = html;
    document.getElementById('modalBody').replaceWith(body);
    back.classList.add('open');
    back.querySelector('.modal').scrollTop = 0;
    document.body.style.overflow = 'hidden';
    // let in-modal [data-nav] links work
    body.querySelectorAll('[data-nav]').forEach(a => a.addEventListener('click', (e) => { e.preventDefault(); closeModal(); go(a.dataset.nav); }));
    if (opts.onMount) opts.onMount(body);
  }

  function closeModal() {
    const b = document.getElementById('modalBack');
    if (b) { b.classList.remove('open'); b.classList.remove('wide'); }
    document.body.style.overflow = '';
  }

  /* ---------- toasts ---------- */
  function toast(icon, title, body) {
    const box = document.getElementById('toasts');
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `<span class="ti">${icon}</span><div><strong>${title}</strong><small>${body || ''}</small></div>`;
    box.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; el.style.transform = 'translateX(120%)'; el.style.transition = '.3s'; }, 5000);
    setTimeout(() => el.remove(), 5400);
  }

  /* ---------- boot ---------- */
  async function boot() {
    // Signed-out visitors go to the login screen before anything renders.
    if (typeof Auth !== 'undefined' && !Auth.require()) return;

    buildMenu();

    document.body.addEventListener('click', (e) => {
      const t = e.target.closest('[data-nav]');
      if (t && !t.closest('#modalBody')) { e.preventDefault(); go(t.dataset.nav); }
    });

    document.getElementById('navToggle').addEventListener('click', () => {
      document.getElementById('navLinks').classList.toggle('open');
    });
    document.getElementById('moreBtn').addEventListener('click', (e) => {
      e.stopPropagation();
      document.getElementById('moreMenu').classList.toggle('open');
    });
    document.addEventListener('click', (e) => { if (!e.target.closest('.more-wrap')) closeMenu(); });
    document.querySelectorAll('.role-switch button').forEach(b => b.addEventListener('click', () => setRole(b.dataset.role)));

    // The CSV database owns the content — read it before anything renders.
    // Falls back to the built-in arrays on its own if the files are unreachable.
    if (typeof Db !== 'undefined') await Db.load();
    // Re-apply content created or edited in the browser (instructor/admin studio).
    if (typeof Content !== 'undefined') Content.overlay();
    if (typeof Auth !== 'undefined') Auth.paint();

    // legacy modules that own static markup
    Recipes.init(); Workouts.init(); Coach.init(); Reminders.init(); Tools.init();

    // Signed-out visitor: the pitch only, with nothing to switch into.
    if (typeof Auth !== 'undefined' && Auth.isGuest()) {
      document.querySelector('.role-switch').style.display = 'none';
      document.querySelector('.tabbar').style.display = 'none';
      current = 'about';
      document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === 'view-about'));
      return;
    }

    // Land on the home screen of whatever this account actually is: a coach
    // signs in to the coach dashboard, not to somebody's Today screen.
    const role = Store.data.ui.role;
    go((NAV[role] && NAV[role][0][0]) || 'today');

    // Optional backend: content overrides + state sync. No-ops when unreachable.
    if (typeof Api !== 'undefined') Api.init();

    if (role === 'member' && !Store.data.profile.onboarded) {
      setTimeout(() => toast('👋', `Welcome to FitMove${Store.data.profile.name ? ', ' + Store.data.profile.name : ''}`,
        'Create a plan, or load demo data to explore every screen.'), 900);
    }
  }

  return { go, boot, refreshAll, openModal, closeModal, toast, setRole };
})();

/* globals used across modules */
window.go = App.go;
window.openModal = App.openModal;
window.closeModal = App.closeModal;
window.toast = App.toast;

document.addEventListener('DOMContentLoaded', App.boot);

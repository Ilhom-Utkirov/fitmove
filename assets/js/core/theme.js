/* ===== FitMove — light / dark theme ==========================================
 * Dark is the default look; light mode is opt-in via the sun/moon button in
 * the nav (mounted by i18n.js next to the language switcher). The choice is
 * kept in localStorage; first visit follows the OS preference. A tiny inline
 * script in each page's <head> applies the saved theme before first paint so
 * light-mode users never see a dark flash.
 * ========================================================================== */

const Theme = (() => {

  const KEY = 'fitmove_theme';

  const ICONS = {
    // shown while dark: the sun you would switch to
    sun: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>',
    // shown while light: the moon you would switch to
    moon: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
  };

  function current() {
    return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  }

  function saved() {
    try {
      const v = localStorage.getItem(KEY);
      if (v === 'light' || v === 'dark') return v;
    } catch { /* private mode */ }
    return matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }

  function set(mode) {
    if (mode === 'light') document.documentElement.setAttribute('data-theme', 'light');
    else document.documentElement.removeAttribute('data-theme');
    try { localStorage.setItem(KEY, mode); } catch { /* private mode */ }
    sync();
  }

  const toggle = () => set(current() === 'light' ? 'dark' : 'light');

  /** Paint every mounted toggle button to match the active theme. */
  function sync() {
    const dark = current() === 'dark';
    document.querySelectorAll('.theme-btn').forEach(b => {
      b.innerHTML = dark ? ICONS.sun : ICONS.moon;
      b.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    });
  }

  function init() { set(saved()); }

  return { init, set, toggle, sync, get mode() { return current(); } };
})();

/* Loaded before i18n.js: this runs first and settles the attribute, then the
 * i18n mount builds the buttons and calls Theme.sync() to paint the icon. */
document.addEventListener('DOMContentLoaded', Theme.init);
window.Theme = Theme;

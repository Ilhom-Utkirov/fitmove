/* ===== FitMove — app shell: routing, modal, toasts, boot ===== */

// ---- navigation ----
function go(view) {
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + view));
  document.querySelectorAll('.nav-links a').forEach(a => a.classList.toggle('active', a.dataset.nav === view));
  document.getElementById('navLinks').classList.remove('open');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
window.go = go;

// ---- modal ----
function ensureModal() {
  let back = document.getElementById('modalBack');
  if (!back) {
    back = document.createElement('div');
    back.id = 'modalBack';
    back.className = 'modal-back';
    back.innerHTML = `<div class="modal"><button class="close" id="modalClose">✕</button><div id="modalBody"></div></div>`;
    document.body.appendChild(back);
    back.addEventListener('click', (e) => { if (e.target === back) closeModal(); });
    document.getElementById('modalClose').addEventListener('click', closeModal);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
  }
  return back;
}
function openModal(html) {
  const back = ensureModal();
  document.getElementById('modalBody').innerHTML = html;
  back.classList.add('open');
  back.querySelector('.modal').scrollTop = 0;
}
function closeModal() { const b = document.getElementById('modalBack'); if (b) b.classList.remove('open'); }
window.openModal = openModal;

// ---- toasts ----
window.toast = function (icon, title, body) {
  const box = document.getElementById('toasts');
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `<span class="ti">${icon}</span><div><strong>${title}</strong><small>${body || ''}</small></div>`;
  box.appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transform = 'translateX(120%)'; el.style.transition = '.3s'; }, 6000);
  setTimeout(() => el.remove(), 6400);
};

// ---- boot ----
document.addEventListener('DOMContentLoaded', () => {
  // nav clicks (anywhere with data-nav)
  document.body.addEventListener('click', (e) => {
    const t = e.target.closest('[data-nav]');
    if (t) { e.preventDefault(); go(t.dataset.nav); if (t.dataset.nav === 'coach') Coach.init(); }
  });

  // mobile menu
  document.getElementById('navToggle').addEventListener('click', () =>
    document.getElementById('navLinks').classList.toggle('open'));

  // init modules
  Recipes.init();
  Workouts.init();
  Coach.init();
  Reminders.init();
  Tools.init();
});

/* ===== FitMove — water & workout reminders ===== */
const Reminders = (() => {
  const DAYS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  let waterTimer = null;
  let workoutTicker = null;
  let lastWorkoutFire = '';

  // ---------- storage ----------
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem('fm_' + k)) ?? d; } catch { return d; } };
  const save = (k, v) => localStorage.setItem('fm_' + k, JSON.stringify(v));

  let state = {
    waterInterval: load('waterInterval', 60),
    waterCount: load('waterCount', 0),
    waterDate: load('waterDate', ''),
    workoutDays: load('workoutDays', []),
    workoutTime: load('workoutTime', '18:00'),
  };

  // ---------- notifications ----------
  function notify(title, body, icon = '💪') {
    // in-app toast (always)
    window.toast(icon, title, body);
    // browser notification (if allowed)
    if ('Notification' in window && Notification.permission === 'granted') {
      try { new Notification(title, { body, silent: false }); } catch {}
    }
    beep();
  }

  function beep() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.connect(g); g.connect(ctx.destination);
      o.frequency.value = 660; g.gain.value = 0.05;
      o.start(); o.stop(ctx.currentTime + 0.15);
    } catch {}
  }

  function updateNotifStatus() {
    const el = document.getElementById('notifStatus');
    const btn = document.getElementById('notifEnable');
    if (!('Notification' in window)) { el.textContent = 'Not supported in this browser (toasts still work).'; btn.style.display = 'none'; return; }
    const p = Notification.permission;
    el.textContent = p === 'granted' ? '✅ Enabled — I can notify you.' :
                     p === 'denied' ? '❌ Blocked in browser settings (toasts still work).' :
                     'Not enabled yet.';
    btn.style.display = p === 'granted' ? 'none' : 'inline-block';
  }

  // ---------- water ----------
  function checkDate() {
    const today = new Date().toDateString();
    if (state.waterDate !== today) { state.waterCount = 0; state.waterDate = today; save('waterCount', 0); save('waterDate', today); }
  }

  function renderWater() {
    checkDate();
    document.getElementById('waterCount').textContent = state.waterCount;
    document.getElementById('waterBar').style.width = Math.min(100, (state.waterCount / 8) * 100) + '%';
    document.getElementById('waterInterval').value = state.waterInterval;
  }

  function startWater() {
    stopWater();
    const mins = parseInt(document.getElementById('waterInterval').value, 10);
    state.waterInterval = mins; save('waterInterval', mins);
    waterTimer = setInterval(() => notify('💧 Time to hydrate!', 'Grab a glass of water. Your body will thank you.', '💧'), mins * 60 * 1000);
    save('waterRunning', true);
    document.getElementById('waterStart').disabled = true;
    document.getElementById('waterStop').disabled = false;
    const s = document.getElementById('waterStatus');
    s.textContent = `✅ Running — I'll remind you every ${mins} minutes.`; s.classList.add('on');
    notify('💧 Water reminders on', `First nudge in ${mins} minutes. Stay hydrated!`, '💧');
  }

  function stopWater() {
    if (waterTimer) clearInterval(waterTimer);
    waterTimer = null; save('waterRunning', false);
    const startBtn = document.getElementById('waterStart');
    const stopBtn = document.getElementById('waterStop');
    if (startBtn) startBtn.disabled = false;
    if (stopBtn) stopBtn.disabled = true;
    const s = document.getElementById('waterStatus');
    if (s) { s.textContent = 'Not running.'; s.classList.remove('on'); }
  }

  // ---------- workouts ----------
  function renderDays() {
    const box = document.getElementById('dayPicker');
    box.innerHTML = DAYS.map((d, i) => `<button data-d="${i}" class="${state.workoutDays.includes(i) ? 'on' : ''}">${d[0]}</button>`).join('');
    box.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
      const i = +b.dataset.d;
      if (state.workoutDays.includes(i)) state.workoutDays = state.workoutDays.filter(x => x !== i);
      else state.workoutDays.push(i);
      b.classList.toggle('on');
    }));
    document.getElementById('workoutTime').value = state.workoutTime;
  }

  function saveWorkout() {
    state.workoutTime = document.getElementById('workoutTime').value || '18:00';
    save('workoutDays', state.workoutDays);
    save('workoutTime', state.workoutTime);
    const s = document.getElementById('workoutStatus');
    if (state.workoutDays.length === 0) { s.textContent = 'Pick at least one day first.'; s.classList.remove('on'); return; }
    const names = state.workoutDays.sort((a, b) => a - b).map(i => DAYS[i]).join(', ');
    s.textContent = `✅ Reminder set for ${names} at ${state.workoutTime}.`; s.classList.add('on');
    startTicker();
    window.toast('🏋️', 'Workout schedule saved', `${names} at ${state.workoutTime}`);
  }

  function clearWorkout() {
    state.workoutDays = []; save('workoutDays', []);
    renderDays();
    const s = document.getElementById('workoutStatus');
    s.textContent = 'No schedule set.'; s.classList.remove('on');
  }

  function startTicker() {
    if (workoutTicker) return;
    workoutTicker = setInterval(() => {
      if (!state.workoutDays.length) return;
      const now = new Date();
      const jsDay = (now.getDay() + 6) % 7; // convert Sun=0 → Mon=0
      const hhmm = now.toTimeString().slice(0, 5);
      const stamp = now.toDateString() + hhmm;
      if (state.workoutDays.includes(jsDay) && hhmm === state.workoutTime && lastWorkoutFire !== stamp) {
        lastWorkoutFire = stamp;
        notify('🏋️ Time to train!', "It's your workout time. Let's move — 30 minutes of you-time.", '🏋️');
      }
    }, 30 * 1000);
  }

  // ---------- init ----------
  function init() {
    updateNotifStatus();
    renderWater();
    renderDays();

    document.getElementById('waterStart').addEventListener('click', startWater);
    document.getElementById('waterStop').addEventListener('click', stopWater);
    document.getElementById('waterPlus').addEventListener('click', () => {
      checkDate();
      state.waterCount++; save('waterCount', state.waterCount); save('waterDate', new Date().toDateString());
      renderWater();
      if (state.waterCount === 8) window.toast('🎉', 'Goal reached!', "8 glasses today — you're a hydration hero!");
    });
    document.getElementById('workoutSave').addEventListener('click', saveWorkout);
    document.getElementById('workoutClear').addEventListener('click', clearWorkout);
    document.getElementById('notifEnable').addEventListener('click', async () => {
      if ('Notification' in window) { await Notification.requestPermission(); updateNotifStatus(); }
    });

    // resume state
    if (load('waterRunning', false)) startWater();
    if (state.workoutDays.length) {
      const names = state.workoutDays.sort((a, b) => a - b).map(i => DAYS[i]).join(', ');
      const s = document.getElementById('workoutStatus');
      s.textContent = `✅ Reminder set for ${names} at ${state.workoutTime}.`; s.classList.add('on');
      startTicker();
    }
  }

  return { init };
})();

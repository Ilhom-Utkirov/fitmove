/* ===== FitMove — workout programs data + UI ===== */
const WORKOUTS = [
  { id:'w1', emoji:'🌱', name:'Foundation (Total Beginner)', level:'Beginner', place:'Home', days:3, weeks:4,
    goal:'Build the habit & basic strength', equip:'None',
    desc:'Never trained before? Start here. Three short full-body sessions a week using just your bodyweight. The goal is consistency, not exhaustion.',
    blocks:[
      { title:'Warm-up (5 min)', items:['March on the spot – 1 min','Arm circles – 30s','Bodyweight squats – 10 slow reps'] },
      { title:'Main circuit (x3 rounds)', items:['Chair squats – 10 reps','Wall or knee push-ups – 8 reps','Glute bridges – 12 reps','Standing knee raises – 10 each side','Plank – 20 seconds'] },
      { title:'Cool-down', items:['Gentle full-body stretch – 5 min'] },
    ],
    tips:['Rest 60–90s between rounds.','Add 1 rep each week.','If sore, take an extra rest day — that\'s fine.'] },

  { id:'w2', emoji:'🔥', name:'Fat Burner HIIT', level:'Beginner', place:'Home', days:4, weeks:6,
    goal:'Burn fat & boost fitness', equip:'None',
    desc:'Short, intense bursts that torch calories and improve your heart health. Only 20 minutes but you\'ll feel it. Great for weight loss.',
    blocks:[
      { title:'Format', items:['40 seconds work / 20 seconds rest','Complete all 6 moves = 1 round','Do 3–4 rounds'] },
      { title:'The 6 moves', items:['Jumping jacks','High knees','Squat to press (or squats)','Mountain climbers','Reverse lunges','Plank shoulder taps'] },
    ],
    tips:['Go at YOUR pace — modify jumps to steps if needed.','Keep water nearby and sip between rounds.','3–4 sessions per week is plenty.'] },

  { id:'w3', emoji:'🏋️', name:'Gym Starter Full-Body', level:'Beginner', place:'Gym', days:3, weeks:8,
    goal:'Learn the machines & build strength', equip:'Gym',
    desc:'Your first 8 weeks in the gym. Three full-body sessions teaching the main movement patterns safely with machines and light weights.',
    blocks:[
      { title:'Every session (3x per week)', items:['Leg press – 3 x 12','Lat pulldown – 3 x 12','Chest press machine – 3 x 12','Seated row – 3 x 12','Leg curl – 3 x 12','Plank – 3 x 30s'] },
    ],
    tips:['Rest 60–90s between sets.','Pick a weight where the last 2 reps are hard but doable.','Add a little weight when 12 reps feels easy.'] },

  { id:'w4', emoji:'💪', name:'Push / Pull / Legs', level:'Intermediate', place:'Gym', days:6, weeks:12,
    goal:'Build muscle', equip:'Gym',
    desc:'The classic muscle-building split. Train each muscle group twice a week across 6 focused sessions. For those who\'ve trained a few months.',
    blocks:[
      { title:'Push (chest / shoulders / triceps)', items:['Bench press – 4 x 8','Shoulder press – 3 x 10','Incline dumbbell press – 3 x 10','Lateral raises – 3 x 15','Tricep pushdown – 3 x 12'] },
      { title:'Pull (back / biceps)', items:['Deadlift or rack pull – 4 x 6','Pull-ups / lat pulldown – 4 x 10','Barbell row – 3 x 10','Face pulls – 3 x 15','Bicep curls – 3 x 12'] },
      { title:'Legs', items:['Squat – 4 x 8','Romanian deadlift – 3 x 10','Leg press – 3 x 12','Leg curl – 3 x 12','Calf raises – 4 x 15'] },
    ],
    tips:['Run as Push/Pull/Legs, rest, repeat.','Progressive overload: add weight or reps weekly.','Sleep 7–9h — muscle grows when you rest.'] },

  { id:'w5', emoji:'🤸', name:'Home Bodyweight Strength', level:'Intermediate', place:'Home', days:4, weeks:8,
    goal:'Get strong with no equipment', equip:'None',
    desc:'Prove you don\'t need a gym. A 4-day upper/lower split using only your bodyweight — harder than it looks.',
    blocks:[
      { title:'Upper day (x2 week)', items:['Push-ups – 4 x max','Pike push-ups – 3 x 10','Chair dips – 3 x 12','Superman holds – 3 x 20s','Doorway rows (if possible) – 3 x 10'] },
      { title:'Lower day (x2 week)', items:['Bulgarian split squats – 4 x 10 each','Single-leg glute bridge – 3 x 12','Walking lunges – 3 x 20','Wall sit – 3 x 45s','Calf raises – 4 x 20'] },
    ],
    tips:['Slow the tempo to make moves harder.','Elevate feet for tougher push-ups.','Aim to beat last week\'s reps.'] },

  { id:'w6', emoji:'🏃', name:'Couch to 5K', level:'Beginner', place:'Outdoor', days:3, weeks:9,
    goal:'Run 5km without stopping', equip:'Trainers',
    desc:'A gentle 9-week plan that takes a complete non-runner to running 5km. Run/walk intervals that build up gradually.',
    blocks:[
      { title:'Weeks 1–2', items:['Brisk 5-min walk to warm up','Alternate: 60s jog / 90s walk','Repeat for 20 min'] },
      { title:'Weeks 3–5', items:['Warm up walk','Alternate: 3-min jog / 90s walk','Build to 5-min jogs'] },
      { title:'Weeks 6–9', items:['Warm up walk','Reduce walk breaks each week','Week 9: jog 30 min / 5km non-stop'] },
    ],
    tips:['3 runs per week with a rest day between.','Slow is fine — finishing beats speed.','Good shoes prevent injury.'] },

  { id:'w7', emoji:'🧘', name:'Core & Mobility', level:'All levels', place:'Home', days:5, weeks:4,
    goal:'Stronger core & less stiffness', equip:'Mat',
    desc:'A 15-minute daily routine to build a strong core and loosen tight hips and back. Perfect as an add-on or an active recovery day.',
    blocks:[
      { title:'Core (3 rounds)', items:['Plank – 30s','Dead bug – 10 each side','Bird dog – 10 each side','Bicycle crunches – 20','Side plank – 20s each'] },
      { title:'Mobility flow', items:['Cat-cow – 10','Hip flexor stretch – 30s each','World\'s greatest stretch – 5 each','Child\'s pose – 1 min'] },
    ],
    tips:['Breathe — don\'t hold your breath in planks.','Quality over speed.','Do daily or on rest days.'] },

  { id:'w8', emoji:'🏆', name:'Upper / Lower Builder', level:'Advanced', place:'Gym', days:4, weeks:12,
    goal:'Strength & size', equip:'Gym',
    desc:'A 4-day upper/lower split balancing heavy strength work and volume. For experienced lifters chasing both size and strength.',
    blocks:[
      { title:'Upper A (strength)', items:['Bench press – 5 x 5','Weighted pull-ups – 4 x 6','Overhead press – 4 x 6','Barbell row – 4 x 8','Curls + skullcrushers – 3 x 10'] },
      { title:'Lower A (strength)', items:['Back squat – 5 x 5','Romanian deadlift – 4 x 8','Leg press – 3 x 12','Hanging leg raises – 3 x 12','Calf raises – 4 x 15'] },
      { title:'Upper B / Lower B (volume)', items:['Same patterns, lighter weight','Higher reps: 3–4 x 10–12','Add isolation & accessory work'] },
    ],
    tips:['Deload every 6–8 weeks.','Track your lifts in a notebook or app.','Eat in a slight surplus to grow.'] },
];

const Workouts = (() => {
  let activeFilter = 'All';
  const filters = ['All','Beginner','Intermediate','Advanced','Home','Gym'];

  function match(w) {
    if (activeFilter === 'All') return true;
    return w.level === activeFilter || w.place === activeFilter || w.level === 'All levels';
  }

  function render() {
    const grid = document.getElementById('workoutGrid');
    const list = WORKOUTS.filter(match);
    grid.innerHTML = list.map(w => `
      <div class="card has-img" data-workout="${w.id}">
        ${UI.media(w, { tag: `${w.weeks} weeks` })}
        <div class="card-body">
          <h3>${UI.esc(w.name)}</h3>
          <div class="meta">
            <span class="pill lvl">${UI.esc(w.level)}</span>
            <span class="pill">📍 ${UI.esc(w.place)}</span>
            <span class="pill">${w.days}x / week</span>
          </div>
          <p class="desc">${UI.esc(w.desc)}</p>
          <span class="more">See program →</span>
        </div>
      </div>`).join('');
    grid.querySelectorAll('[data-workout]').forEach(el =>
      el.addEventListener('click', () => openWorkout(el.dataset.workout)));
  }

  function openWorkout(id) {
    const w = WORKOUTS.find(x => x.id === id);
    if (!w) return;
    window.openModal(`
      ${UI.hero(w)}
      <h2>${w.emoji} ${UI.esc(w.name)}</h2>
      <div class="meta">
        <span class="pill lvl">${w.level}</span>
        <span class="pill">📍 ${w.place}</span>
        <span class="pill">${w.days}x / week</span>
        <span class="pill">${w.weeks} weeks</span>
        <span class="pill">🎯 ${w.goal}</span>
      </div>
      <p class="desc" style="margin:14px 0;color:var(--muted)">${w.desc}</p>
      ${w.blocks.map(b => `
        <h4>${b.title}</h4>
        <ul>${b.items.map(i => `<li>${i}</li>`).join('')}</ul>`).join('')}
      <h4>Coach tips</h4>
      <ul>${w.tips.map(t => `<li>${t}</li>`).join('')}</ul>
    `);
  }

  function init() {
    const f = document.getElementById('workoutFilters');
    f.innerHTML = filters.map(c => `<button data-f="${c}" class="${c==='All'?'active':''}">${c}</button>`).join('');
    f.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
      activeFilter = b.dataset.f;
      f.querySelectorAll('button').forEach(x => x.classList.toggle('active', x === b));
      render();
    }));
    render();
    const s = document.getElementById('stat-workouts');
    if (s) s.textContent = WORKOUTS.length;
  }

  return { init, all: () => WORKOUTS };
})();

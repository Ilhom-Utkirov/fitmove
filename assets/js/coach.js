/* ===== FitMove — Coach Vita (chatbot) ===== */
/*
 * Two modes:
 *  1) OFFLINE (default): a smart rule-based coach — zero setup, works anywhere.
 *  2) REAL AI: if a backend URL is saved, messages are sent to it (see /server + README).
 *     Enable in the browser console:  localStorage.setItem('fitmove_api','http://localhost:8787/api/chat')
 */
const Coach = (() => {
  const rand = (a) => a[Math.floor(Math.random() * a.length)];

  // Where to reach a real AI backend, if one is available.
  //  - explicit override:   localStorage.setItem('fitmove_api', 'https://.../api/chat')
  //  - auto (deployed):     same-origin /api/chat  (Cloudflare Pages Function or the Node server)
  //  - opened as a file://: no backend -> the offline coach handles everything
  let endpoint = null;
  const override = () => localStorage.getItem('fitmove_api');

  async function detectEndpoint() {
    if (override()) { endpoint = override(); setNote('⚡ Connected to your AI coach.'); return; }
    if (!location.protocol.startsWith('http')) return; // file:// — offline demo coach only
    try {
      const res = await fetch('/api/chat', { method: 'GET' });
      if (res.ok) { endpoint = '/api/chat'; setNote('⚡ Powered by a real AI model.'); }
    } catch { /* no backend deployed — stay on the offline coach */ }
  }

  function setNote(html) {
    const n = document.getElementById('chatNote');
    if (n) n.innerHTML = html;
  }

  // ---- knowledge / intents (offline brain) ----
  const rules = [
    { k:['hi','hello','hey','yo','start','begin'], r: () => rand([
        `Hey, I'm <strong>Coach Vita</strong> 💪 I'm here to help you get fit and stay on track. What's your goal — <em>lose weight, build muscle, eat healthier</em>, or just start moving?`,
        `Hi there! 👋 Ready to feel stronger? Tell me your goal and I'll point you to the right food, workout and habits.`]) },

    { k:['lose weight','weight loss','fat loss','get slimmer','lose fat','obese','obesity','overweight'], r: () => `
        Great decision — small steps win here. 🔥 The formula for fat loss:
        <ul>
          <li><strong>Eat slightly less</strong> than you burn. Use the <a href="#" data-nav="tools">calorie calculator</a> to find your number, then eat ~300–500 kcal under it.</li>
          <li><strong>Protein at every meal</strong> — it keeps you full. Try the <a href="#" data-nav="recipes">high-protein recipes</a>.</li>
          <li><strong>Move daily.</strong> Start with <em>Fat Burner HIIT</em> or <em>Couch to 5K</em> in <a href="#" data-nav="workouts">Workouts</a>.</li>
          <li><strong>Drink water</strong> — thirst often feels like hunger. Set a reminder!</li>
        </ul>
        Losing 0.5kg per week is healthy and lasting. Want a meal or workout to start with?` },

    { k:['build muscle','gain muscle','get big','bulk','muscle gain','stronger','strength','gains'], r: () => `
        Let's build 💪 Muscle needs three things:
        <ul>
          <li><strong>Progressive training</strong> — lift a little heavier over time. Try <em>Push/Pull/Legs</em> or <em>Gym Starter</em> in <a href="#" data-nav="workouts">Workouts</a>.</li>
          <li><strong>Enough protein</strong> — aim for ~1.6–2g per kg of bodyweight. The <em>Peanut Banana Smoothie</em> helps.</li>
          <li><strong>Eat a little more</strong> than you burn, and <strong>sleep 7–9h</strong> — muscle grows during rest.</li>
        </ul>
        Consistency beats intensity. Want a beginner or intermediate program?` },

    { k:['water','hydrate','hydration','drink','thirsty'], r: () => `
        💧 Hydration is a superpower — it boosts energy, focus and even helps fat loss.
        <ul>
          <li>Aim for around <strong>2–2.5 litres a day</strong> (more if you train or it's hot).</li>
          <li>A glass when you wake up, one before each meal, and sips during workouts.</li>
        </ul>
        Want me to remind you? Go to <a href="#" data-nav="reminders">Reminders</a> and hit <strong>Start</strong> on water — I'll nudge you all day.` },

    { k:['motivat','lazy','give up','quit','hard','can\'t','cant','tired of','no energy','unmotivated'], r: () => rand([
        `I hear you — motivation comes and goes, but <strong>habits stay</strong>. 🌟 Don't aim for perfect. Aim for a 10-minute workout today. Just start, and future-you will thank you. Shall I give you a quick 20-min session?`,
        `Every strong person started exactly where you are. 💪 The secret isn't willpower — it's showing up small and often. One glass of water, one short walk. Progress, not perfection. Want an easy win for today?`,
        `Tough days are part of it. Remember <em>why</em> you started. You don't have to feel motivated to act — action creates motivation. Let's do one small thing right now. Water break? A 5-min stretch?`]) },

    { k:['recipe','meal','eat','food','cook','breakfast','lunch','dinner','snack','hungry','what should i eat'], r: (msg) => {
        let cat = null;
        if (/breakfast/.test(msg)) cat = 'Breakfast';
        else if (/lunch/.test(msg)) cat = 'Lunch';
        else if (/dinner/.test(msg)) cat = 'Dinner';
        else if (/snack/.test(msg)) cat = 'Snack';
        else if (/smoothie|shake|drink/.test(msg)) cat = 'Smoothie';
        const pool = (typeof Recipes !== 'undefined') ? Recipes.suggest(cat) : [];
        const picks = pool.sort(() => 0.5 - Math.random()).slice(0, 3);
        const list = picks.map(r => `<li><strong>${r.emoji} ${r.name}</strong> — ${r.kcal} kcal, ${r.p}g protein</li>`).join('');
        return `Here are a few${cat ? ' ' + cat.toLowerCase() : ' healthy'} ideas 🥗:
          <ul>${list}</ul>
          Open <a href="#" data-nav="recipes">Recipes</a> to see the full method and macros.`; } },

    { k:['workout','exercise','train','program','routine','gym','plan','how to start training'], r: () => {
        const w = (typeof Workouts !== 'undefined') ? Workouts.all() : [];
        const picks = w.slice(0, 3).map(x => `<li><strong>${x.emoji} ${x.name}</strong> — ${x.level}, ${x.place}, ${x.days}x/week</li>`).join('');
        return `Let's get you moving 🏋️ A few programs to try:
          <ul>${picks}</ul>
          Total beginner? Start with <strong>Foundation</strong>. Want fat loss? <strong>Fat Burner HIIT</strong>. Browse them all in <a href="#" data-nav="workouts">Workouts</a>.`; } },

    { k:['beginner','never','new to','where do i start','just starting','out of shape'], r: () => `
        Perfect place to begin 🌱 Here's your first week:
        <ul>
          <li><strong>Day 1, 3, 5:</strong> The <em>Foundation</em> program (15 min, no equipment).</li>
          <li><strong>Every day:</strong> Drink water (set a reminder) + a 15-min walk.</li>
          <li><strong>Food:</strong> Add protein and veg to each meal — check <a href="#" data-nav="recipes">Recipes</a>.</li>
        </ul>
        Don't change everything at once. Master week one, then we build. You've got this. 💪` },

    { k:['protein','how much protein'], r: () => `
        Protein keeps you full and builds/repairs muscle. 🍗
        <ul>
          <li><strong>Fat loss:</strong> ~1.6g per kg of bodyweight.</li>
          <li><strong>Muscle gain:</strong> ~1.8–2.2g per kg.</li>
        </ul>
        Easy sources: eggs, chicken, fish, Greek yoghurt, tofu, lentils, cottage cheese. The <em>Greek Yoghurt & Nuts</em> snack is a great hit.` },

    { k:['bmi','calorie','how many calories','tdee','maintenance'], r: () => `
        Let's get your numbers 📊 Head to <a href="#" data-nav="tools">Tools</a> — enter your height, weight, age and activity, and I'll calculate your <strong>BMI</strong> and <strong>daily calories</strong>. That gives us a real target to plan around.` },

    { k:['sore','doms','ache','pain','recover','rest day'], r: () => `
        Muscle soreness (DOMS) is normal 1–2 days after training — it means you challenged your body. 🙂
        <ul>
          <li>Light movement, walking and stretching help more than sitting still.</li>
          <li>Hydrate, eat protein, and <strong>sleep</strong> to recover.</li>
          <li>Sharp or joint pain is different — rest and don't push through that.</li>
        </ul>
        A gentle <em>Core & Mobility</em> session is perfect for recovery days.` },

    { k:['sleep','tired','rest'], r: () => `
        😴 Sleep is where the magic happens — it's when you recover, build muscle and control hunger hormones. Aim for <strong>7–9 hours</strong>. Tips: consistent bedtime, no screens 30 min before, and a cottage-cheese or Greek-yoghurt snack keeps you full overnight.` },

    { k:['cardio','run','running','fat burn cardio','steps'], r: () => `
        🏃 Cardio is great for your heart and burns extra calories. You don't need hours — even a brisk daily walk (8–10k steps) works wonders. If you want structure, the <em>Couch to 5K</em> plan in <a href="#" data-nav="workouts">Workouts</a> takes you from zero to running 5km in 9 weeks.` },

    { k:['reminder','remind','notify','notification','alarm'], r: () => `
        I've got you 🔔 Go to <a href="#" data-nav="reminders">Reminders</a>:
        <ul>
          <li><strong>Water:</strong> pick an interval and hit Start — I'll nudge you to drink.</li>
          <li><strong>Workouts:</strong> choose your training days and time.</li>
        </ul>
        Allow browser notifications so I can reach you even in another tab.` },

    { k:['sugar','junk','fast food','soda','sweet','craving'], r: () => `
        Cravings are normal — you don't need to be perfect. 🍫 A few swaps that work:
        <ul>
          <li>Soda → sparkling water with lemon.</li>
          <li>Chips → <em>Roasted Chickpeas</em>.</li>
          <li>Chocolate bar → <em>Protein Energy Balls</em> or fruit + peanut butter.</li>
        </ul>
        The 80/20 rule: eat well 80% of the time, enjoy life the other 20%.` },

    { k:['thank','thanks','cheers','appreciate'], r: () => rand([
        `Anytime! 💪 Proud of you for showing up. Come back whenever you need a nudge.`,
        `You're welcome! Keep stacking those small wins. 🌟`]) },

    { k:['who are you','what are you','your name','what can you do'], r: () => `
        I'm <strong>Coach Vita</strong> 🤖 — FitMove's AI fitness coach. I can help you with:
        <ul>
          <li>🥗 Healthy recipes & nutrition</li>
          <li>🏋️ Workout programs for any level</li>
          <li>💧 Water & training reminders</li>
          <li>📊 BMI & calorie targets</li>
          <li>🔥 Motivation when it's tough</li>
        </ul>
        Just ask me anything!` },
  ];

  function offlineReply(msg) {
    const m = msg.toLowerCase();
    for (const rule of rules) {
      if (rule.k.some(k => m.includes(k))) return rule.r(m);
    }
    return `Good question! 🤔 I can help with <strong>weight loss</strong>, <strong>building muscle</strong>, <strong>recipes</strong>, <strong>workouts</strong>, <strong>hydration</strong>, and <strong>motivation</strong>. Try asking something like <em>"I want to lose weight"</em> or <em>"suggest a workout for beginners"</em>. What would you like to focus on?`;
  }

  // ---- UI ----
  const chips = ['I want to lose weight','Suggest a beginner workout','What should I eat for breakfast?','How much water should I drink?','I feel unmotivated 😔'];

  function addMsg(who, html) {
    const chat = document.getElementById('chat');
    const el = document.createElement('div');
    el.className = `msg ${who}`;
    el.innerHTML = `<span class="av">${who === 'bot' ? '🤖' : '🙂'}</span><div class="b">${html}</div>`;
    chat.appendChild(el);
    chat.scrollTop = chat.scrollHeight;
    // wire nav links inside bot messages
    el.querySelectorAll('[data-nav]').forEach(a =>
      a.addEventListener('click', (e) => { e.preventDefault(); window.go(a.dataset.nav); }));
    return el;
  }

  function typing() {
    const chat = document.getElementById('chat');
    const el = document.createElement('div');
    el.className = 'msg bot';
    el.innerHTML = `<span class="av">🤖</span><div class="b typing"><span></span><span></span><span></span></div>`;
    chat.appendChild(el);
    chat.scrollTop = chat.scrollHeight;
    return el;
  }

  async function respond(text) {
    const t = typing();
    let html;
    if (endpoint) {
      try {
        const res = await fetch(endpoint, {
          method:'POST', headers:{'Content-Type':'application/json'},
          body: JSON.stringify({ message: text })
        });
        const data = await res.json();
        html = (data.reply || offlineReply(text)).replace(/\n/g,'<br>');
      } catch (e) {
        html = offlineReply(text) + `<br><small class="muted">(couldn't reach AI backend — using offline coach)</small>`;
      }
    } else {
      await new Promise(r => setTimeout(r, 500 + Math.random() * 500)); // human-like pause
      html = offlineReply(text);
    }
    t.remove();
    addMsg('bot', html);
  }

  function send(text) {
    if (!text.trim()) return;
    addMsg('user', text.replace(/</g,'&lt;'));
    respond(text);
  }

  function init() {
    const chat = document.getElementById('chat');
    if (chat.dataset.init) return;
    chat.dataset.init = '1';
    addMsg('bot', `Hey, I'm <strong>Coach Vita</strong> 🤖💪 Your personal fitness coach. Ask me about food, workouts, or just tell me your goal. Try a quick question below 👇`);

    const chipBox = document.getElementById('chatChips');
    chipBox.innerHTML = chips.map(c => `<button>${c}</button>`).join('');
    chipBox.querySelectorAll('button').forEach(b =>
      b.addEventListener('click', () => send(b.textContent)));

    document.getElementById('chatForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('chatText');
      send(input.value);
      input.value = '';
    });

    detectEndpoint();
  }

  return { init };
})();

/* ===== FitMove — Community, challenges & rewards (member modules 10 & 11) =====
 * Leaderboards rank consistency — never kilograms lost, calories eaten or body fat.
 * Spec: docs/spec/06-community-challenges.md
 * ============================================================================ */

const Community = (() => {
  let tab = 'feed';

  function render() {
    const el = document.getElementById('view-community');
    el.innerHTML = `
      ${UI.banner('assets/images/pages/community.jpg', 'Community',
        'Challenges, groups and a leaderboard that ranks consistency — never kilograms lost.')}
      <div class="page-head">
        <div><div class="sub">${Store.data.profile.district || 'Tashkent'} · ${UI.n0(Store.data.points)} FitPoints · ${Store.data.challenges.length} challenge${Store.data.challenges.length === 1 ? '' : 's'} joined</div></div>
        <div class="acts"><button class="btn btn-sm btn-primary" id="cmPost">Share an update</button></div>
      </div>
      <div class="seg" id="cmTabs" style="margin-bottom:18px">
        <button data-t="feed" class="${tab === 'feed' ? 'on' : ''}">Feed</button>
        <button data-t="groups" class="${tab === 'groups' ? 'on' : ''}">Groups</button>
        <button data-t="challenges" class="${tab === 'challenges' ? 'on' : ''}">Challenges</button>
        <button data-t="board" class="${tab === 'board' ? 'on' : ''}">Leaderboard</button>
        <button data-t="buddies" class="${tab === 'buddies' ? 'on' : ''}">Workout buddies</button>
        <button data-t="rewards" class="${tab === 'rewards' ? 'on' : ''}">Rewards</button>
      </div>
      <div id="cmBody">${
        tab === 'feed' ? feed() : tab === 'groups' ? groups() : tab === 'challenges' ? challenges() :
        tab === 'board' ? board() : tab === 'buddies' ? buddies() : rewards()}</div>`;

    UI.click(el, '#cmTabs button', (b) => { tab = b.dataset.t; render(); });
    wire(el);
  }

  function feed() {
    const mine = Store.data.myPosts || [];
    return `<div class="grid g-side">
      <div class="stack">
        ${mine.map(p => post({ id: p.id, author: (Store.data.profile.name || 'You'), av: '⭐', group: 'Your update', when: 'just now', type: 'Accountability', body: p.body, likes: p.likes || 0, comments: 0 })).join('')}
        ${POSTS.map(post).join('')}
      </div>
      <div class="stack">
        <div class="c"><h4>Community rules</h4>
          <ul class="dot-list">
            <li>Encourage, do not diagnose.</li>
            <li>No extreme diets, no unverified supplements, no medication advice.</li>
            <li>Before/after photos are moderated, and never required.</li>
            <li>Report anything harmful — it goes to a human reviewer.</li>
          </ul>
          <p class="tiny mt">First-time posters' body photos are held for review automatically.</p>
        </div>
        <div class="c"><h4>Your groups</h4>
          <div class="rows">${GROUPS.slice(0, 3).map(g => `<div class="row-i"><span class="ic">${g.emoji}</span>
            <div class="tx"><b>${UI.esc(g.name)}</b><span>${UI.n0(g.members)} members</span></div></div>`).join('')}</div>
        </div>
      </div>
    </div>`;
  }

  const post = (p) => `
    <div class="post" data-post="${p.id}">
      <header>
        <span class="av">${p.av}</span>
        <div class="who"><b>${UI.esc(p.author)}</b><span>${UI.esc(p.group)} · ${UI.esc(p.when)} · ${UI.esc(p.type)}</span></div>
      </header>
      <div class="body">${UI.esc(p.body)}</div>
      ${p.photos ? `<div class="note mt" style="border-left-color:var(--accent)">📸 Photos attached · visible to this group only</div>` : ''}
      <footer>
        <button class="react${Store.data.reactions[p.id] ? ' on' : ''}" data-like="${p.id}">👏 ${p.likes + (Store.data.reactions[p.id] ? 1 : 0)}</button>
        <button class="react" data-comment="${p.id}">💬 ${p.comments}</button>
        <button class="react" data-report="${p.id}">⚑ Report</button>
      </footer>
    </div>`;

  function groups() {
    return `<div class="card-grid">${GROUPS.map(g => `
      <div class="card" data-group="${g.id}">
        <span class="emoji">${g.emoji}</span>
        <h3>${UI.esc(g.name)}</h3>
        <div class="meta"><span class="pill">${g.kind}</span><span class="pill">${UI.n0(g.members)} members</span>${g.women ? '<span class="pill cal">private</span>' : ''}</div>
        <p class="desc">${UI.esc(g.desc)}</p>
        <span class="more">Open group →</span>
      </div>`).join('')}</div>`;
  }

  function challenges() {
    return `
      <div class="note lime">Challenges are how free products become <b>earned</b> rewards. Points, prizes and partner offers are unlocked by showing up — not given away.</div>
      <div class="card-grid mt2">${CHALLENGES.map(c => {
        const joined = Store.data.challenges.includes(c.id);
        return `<div class="card" data-ch="${c.id}">
          <span class="emoji">${c.emoji}</span>
          <h3>${UI.esc(c.title)}</h3>
          <div class="meta"><span class="pill">${c.days} days</span><span class="pill">${c.team ? 'Team' : 'Individual'}</span><span class="pill">${UI.n0(c.joined)} joined</span></div>
          <p class="desc">🎁 ${UI.esc(c.reward)}</p>
          ${joined ? `<div class="bar ok mt" style="margin-bottom:8px"><i style="width:${c.progress}%"></i></div><span class="tiny">${c.progress}% complete</span>` : ''}
          <span class="more">${joined ? 'Joined — view details' : 'Join challenge →'}</span>
        </div>`;
      }).join('')}</div>`;
  }

  function board() {
    const me = { name: 'YOU', av: '⭐', pts: Store.data.points, streak: Calc.streak(), workouts: Calc.workoutsIn(28), me: true };
    const list = LEADERBOARD.filter(x => !x.me).concat([me]).sort((a, b) => b.pts - a.pts);
    return `
      <div class="grid g-side">
        <div class="c">
          <h4>Consistency leaderboard — Yunusobod, this month</h4>
          ${list.map((x, i) => `<div class="rank${x.me ? ' me' : ''}">
            <span class="no${i < 3 ? ' top' : ''}">${i + 1}</span>
            <span class="av" style="font-size:18px">${x.av}</span>
            <span class="nm"><b>${UI.esc(x.name)}</b><br><span class="tiny">${x.streak}-day streak · ${x.workouts} workouts</span></span>
            <span class="pt">${UI.n0(x.pts)}</span>
          </div>`).join('')}
        </div>
        <div class="c">
          <h4>What we rank — and what we refuse to</h4>
          <p class="small">Points come from attendance, completed habits, workouts logged, encouragement given, steps and streaks.</p>
          <div class="note danger mt">
            <b>We never rank by:</b> most kilograms lost, lowest calories eaten, or lowest body-fat percentage.
            Those three leaderboards reward disordered behaviour, and in a product used by young people they are dangerous.
          </div>
          <div class="hr"></div>
          <h4>How you earn</h4>
          <div class="kv">
            <dt>Daily log</dt><dd>5 pts</dd>
            <dt>Workout completed</dt><dd>20 pts</dd>
            <dt>Lesson completed</dt><dd>10 pts</dd>
            <dt>Weekly check-in</dt><dd>30 pts</dd>
            <dt>Event attended</dt><dd>50 pts</dd>
            <dt>Referral (active member)</dt><dd>100 pts</dd>
          </div>
        </div>
      </div>`;
  }

  function buddies() {
    return `
      <p class="small" style="margin-bottom:16px">Matched on district, goal, level and the times you actually train. You approve every connection.</p>
      <div class="card-grid">${BUDDIES.map(b => `
        <div class="card" data-buddy="${UI.esc(b.name)}">
          <span class="emoji">${b.av}</span>
          <h3>${UI.esc(b.name)}</h3>
          <div class="meta"><span class="pill cal">${b.match}% match</span><span class="pill">${b.district}</span><span class="pill">${b.level}</span></div>
          <p class="desc">Goal: ${b.goal} · trains ${b.times.toLowerCase()}</p>
          <span class="more">Send a request →</span>
        </div>`).join('')}</div>`;
  }

  function rewards() {
    const items = [
      { e: '🎟️', n: 'Free class at Aura Studio', p: 300, s: 'Aura Studio' },
      { e: '🏋️', n: 'One-day gym pass', p: 250, s: 'Olympus Fitness' },
      { e: '🥗', n: 'Healthy meal voucher', p: 400, s: 'Partner café' },
      { e: '👟', n: '20% off running shoes', p: 800, s: 'Sports partner' },
      { e: '👩‍🏫', n: '30-minute coach consultation', p: 1000, s: 'FitMove' },
      { e: '⛰️', n: 'Guided Chimgan hike', p: 1500, s: 'Chimgan Trail Club' },
    ];
    return `
      <div class="c hi"><div class="between">
        <div><h3>${UI.n0(Store.data.points)} FitPoints</h3><p class="small">Earned by showing up. Points expire after 12 months.</p></div>
        <span class="b lime">Redeem with partners</span>
      </div></div>
      <div class="card-grid mt2">${items.map(i => `
        <div class="card" data-reward="${i.p}|${UI.esc(i.n)}">
          <span class="emoji">${i.e}</span>
          <h3>${UI.esc(i.n)}</h3>
          <div class="meta"><span class="pill cal">${i.p} pts</span><span class="pill">${UI.esc(i.s)}</span></div>
          <span class="more">${Store.data.points >= i.p ? 'Redeem →' : `${i.p - Store.data.points} points to go`}</span>
        </div>`).join('')}</div>`;
  }

  function wire(el) {
    el.querySelector('#cmPost').addEventListener('click', share);
    UI.click(el, '[data-like]', (b) => {
      const id = b.dataset.like;
      Store.data.reactions[id] = !Store.data.reactions[id];
      if (Store.data.reactions[id]) Store.award(5, 'encouragement');
      Store.save(); render();
    });
    UI.click(el, '[data-comment]', () => window.toast('💬', 'Comments', 'Threaded comments ship with the moderation queue — see docs/06.'));
    UI.click(el, '[data-report]', (b) => {
      window.openModal(`<h2 style="font-size:22px">Report this post</h2>
        <p class="small mt">Reports go to a human reviewer. You will be told the outcome, and you can appeal it.</p>
        <div class="chipset mt">${['Harmful advice', 'Extreme diet', 'Body shaming', 'Spam or selling', 'Medical claims', 'Other'].map(r => `<button class="chip" data-reason="${r}">${r}</button>`).join('')}</div>`, {
        onMount: (r) => UI.click(r, '[data-reason]', (c) => {
          window.closeModal(); window.toast('⚑', 'Reported', `"${c.dataset.reason}" — queued for review.`);
        })
      });
    });
    UI.click(el, '[data-group]', (b) => {
      const g = GROUPS.find(x => x.id === b.dataset.group);
      window.openModal(`<h2>${g.emoji} ${UI.esc(g.name)}</h2>
        <div class="meta"><span class="pill">${g.kind}</span><span class="pill">${UI.n0(g.members)} members</span>${g.women ? '<span class="pill cal">private group</span>' : ''}</div>
        <p class="small mt">${UI.esc(g.desc)}</p>
        ${g.women ? '<div class="note mt">Posts in this group are not visible outside it, and it is not listed to non-members in search.</div>' : ''}
        <h4>Recent posts</h4>
        <div class="stack">${POSTS.filter(p => p.group === g.name).slice(0, 3).map(p => `<div class="c"><b>${UI.esc(p.author)}</b><p class="small mt">${UI.esc(p.body)}</p></div>`).join('') || '<p class="small">No posts loaded in the demo for this group.</p>'}</div>
        <button class="btn btn-primary mt2" style="width:100%" onclick="window.closeModal();window.toast('👥','Joined','You are in — say hello in the feed.')">Join group</button>`);
    });
    UI.click(el, '[data-ch]', (b) => openChallenge(b.dataset.ch));
    UI.click(el, '[data-buddy]', (b) => window.toast('🤝', 'Request sent', `${b.dataset.buddy} will see your request. They approve before you can message.`));
    UI.click(el, '[data-reward]', (b) => {
      const [p, n] = b.dataset.reward.split('|');
      if (Store.data.points < +p) return window.toast('⭐', 'Not enough points', `${+p - Store.data.points} more to unlock "${n}".`);
      Store.data.points -= +p; Store.save(); render();
      window.toast('🎁', 'Reward unlocked', `${n} — the code is in Payments → Rewards.`);
    });
  }

  function openChallenge(id) {
    const c = CHALLENGES.find(x => x.id === id);
    const joined = Store.data.challenges.includes(id);
    window.openModal(`
      <h2>${c.emoji} ${UI.esc(c.title)}</h2>
      <div class="meta"><span class="pill">${c.days} days</span><span class="pill">${c.team ? 'Team challenge' : 'Individual'}</span><span class="pill">${UI.n0(c.joined)} joined</span><span class="pill cal">${UI.esc(c.sponsor)}</span></div>
      ${joined ? `<div class="c mt"><h4>Your progress</h4><div class="bar ok"><i style="width:${c.progress}%"></i></div><p class="tiny mt">${c.progress}% complete</p></div>` : ''}
      <h4>Reward</h4><p class="small">🎁 ${UI.esc(c.reward)}</p>
      <h4>Rules</h4><p class="small">${UI.esc(c.rules)}</p>
      <div class="note mt">Team totals are averaged per active member, so a small district is not automatically beaten by a big one.</div>
      <button class="btn ${joined ? 'btn-ghost' : 'btn-primary'} mt2" id="chJoin" style="width:100%">${joined ? 'Leave challenge' : 'Join challenge'}</button>`, {
      onMount: (r) => r.querySelector('#chJoin').addEventListener('click', () => {
        const list = Store.data.challenges;
        Store.data.challenges = joined ? list.filter(x => x !== id) : [...list, id];
        Store.save(); window.closeModal(); render();
        window.toast(joined ? '👋' : '🏆', joined ? 'Left the challenge' : 'You are in', joined ? '' : c.title);
      })
    });
  }

  function share() {
    window.openModal(`<h2 style="font-size:22px">Share an update</h2>
      <p class="small mt">Progress posts do not need numbers or photos. "I did not miss a Monday" is a better post than a weight.</p>
      <label class="field mt"><span>Your update</span><textarea class="inp" id="spBody" rows="4" placeholder="Week 6. Three sessions, five logged days, and I slept properly."></textarea></label>
      <label class="field"><span>Post to</span><select class="inp" id="spGroup">${GROUPS.map(g => `<option>${UI.esc(g.name)}</option>`).join('')}</select></label>
      <div class="note warn">Body photos are held for review the first time you post them, and are never shared outside the group you choose.</div>
      <button class="btn btn-primary mt2" id="spSave" style="width:100%">Post</button>`, {
      onMount: (r) => r.querySelector('#spSave').addEventListener('click', () => {
        const body = r.querySelector('#spBody').value.trim();
        if (!body) return;
        (Store.data.myPosts ||= []).unshift({ id: 'my' + Date.now(), body, likes: 0 });
        Store.award(5, 'post_created'); Store.save();
        window.closeModal(); tab = 'feed'; render();
        window.toast('✅', 'Posted', 'Nice one. Encouragement earns points too.');
      })
    });
  }

  return { render };
})();

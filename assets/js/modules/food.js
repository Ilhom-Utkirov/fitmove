/* ===== FitMove — Food / nutrition tracking (member module 5) ==================
 * Fast logging + real portions. "One plate of osh" is not a fixed number.
 * Spec: docs/spec/03-nutrition.md
 * ============================================================================ */

const Food = (() => {
  let date = D.today();
  const MEALS = [['breakfast', 'Breakfast', '🌅'], ['lunch', 'Lunch', '☀️'], ['dinner', 'Dinner', '🌙'], ['snack', 'Snacks', '🍎']];

  function render() {
    const el = document.getElementById('view-food');
    if (!Store.data.profile.onboarded) { el.innerHTML = Plan.notReady(); Plan.wireNotReady(el); return; }

    const t = Calc.targets(), tot = Calc.dayTotals(date), entries = Store.data.logs.food[date] || [];
    const left = t.kcal - tot.kcal;
    const isToday = date === D.today();

    el.innerHTML = `
      <div class="page-head">
        <div><h2>Food</h2><div class="sub">${isToday ? 'Today' : D.long(date)} · ${entries.length} item${entries.length === 1 ? '' : 's'} logged</div></div>
        <div class="acts">
          <button class="btn btn-sm btn-ghost" id="fdPrev">←</button>
          <button class="btn btn-sm btn-ghost" id="fdToday">Today</button>
          <button class="btn btn-sm btn-ghost" id="fdNext" ${isToday ? 'disabled' : ''}>→</button>
          <button class="btn btn-sm btn-ghost" id="fdCopy">Copy yesterday</button>
          <button class="btn btn-sm btn-ghost" data-nav="recipes">Recipes</button>
        </div>
      </div>

      <div class="grid g-side">
        <div class="stack">
          <div class="c hi">
            <div class="grid g2" style="align-items:center">
              <div class="inline" style="justify-content:center">
                ${UI.ring(UI.pct(tot.kcal, t.kcal), { size: 148, value: UI.n0(Math.abs(left)), sub: left >= 0 ? 'kcal left' : 'kcal over' })}
              </div>
              <div>
                ${UI.barrow('Protein', tot.p, t.protein, Math.round(tot.p) + ' / ' + t.protein + 'g', 'ok')}
                ${UI.barrow('Carbs', tot.c, t.carbs, Math.round(tot.c) + ' / ' + t.carbs + 'g')}
                ${UI.barrow('Fat', tot.f, t.fat, Math.round(tot.f) + ' / ' + t.fat + 'g', 'warn')}
                ${UI.barrow('Fibre', tot.fibre, t.fibre, Math.round(tot.fibre) + ' / ' + t.fibre + 'g', 'ok')}
                ${UI.barrow('Water', Calc.habits(date).water, t.water, Calc.habits(date).water + ' / ' + t.water)}
                <div class="inline mt"><button class="btn btn-sm" id="fdWater">💧 +1 glass</button>
                  <span class="tiny">${UI.n0(tot.kcal)} of ${UI.n0(t.kcal)} kcal</span></div>
              </div>
            </div>
          </div>

          ${MEALS.map(([k, label, icon]) => {
            const items = entries.filter(e => e.meal === k);
            const kc = items.reduce((a, e) => a + e.kcal, 0);
            return `<div class="meal">
              <header><b>${icon} ${label}</b><span class="kc">${UI.n0(kc)} kcal</span></header>
              <div class="items">${items.length ? items.map(e => `
                <div class="row-i">
                  <span class="ic">${e.emoji || '🍽️'}</span>
                  <div class="tx"><b>${UI.esc(e.name)}</b><span>${UI.esc(e.portion)}${e.grams ? ' · ' + e.grams + ' g' : ''} · P ${Math.round(e.p)} C ${Math.round(e.c)} F ${Math.round(e.f)}</span></div>
                  <span class="rt">${UI.n0(e.kcal)}</span>
                  <button class="x-btn" data-del="${e.id}" aria-label="Remove">✕</button>
                </div>`).join('') : `<p class="tiny" style="padding:12px 0">Nothing logged yet.</p>`}
              </div>
              <button class="add" data-add="${k}">+ Add to ${label.toLowerCase()}</button>
            </div>`;
          }).join('')}
        </div>

        <div class="stack">
          <div class="c">
            <h4>Last 7 days</h4>
            ${weekChart()}
            <div class="kv mt">
              <dt>Average intake</dt><dd>${UI.n0(avg7().kcal)} kcal</dd>
              <dt>Average protein</dt><dd>${Math.round(avg7().p)} g</dd>
              <dt>Days logged</dt><dd>${Calc.loggedDays(7)} / 7</dd>
            </div>
            <p class="tiny mt">Weekly averages decide plan changes — not any single day.</p>
          </div>

          <div class="c">
            <h4>Meal distribution</h4>
            ${MEALS.map(([k, label]) => {
              const kc = entries.filter(e => e.meal === k).reduce((a, e) => a + e.kcal, 0);
              return UI.barrow(label, kc, Math.max(tot.kcal, 1), tot.kcal ? Math.round(kc / tot.kcal * 100) + '%' : '0%');
            }).join('')}
          </div>

          <div class="c">
            <h4>Coach comment</h4>
            <p class="small">${coachComment(tot, t)}</p>
            <p class="tiny mt">Kamila reviews your logs at the weekly check-in.</p>
          </div>

          <div class="note">
            <b>Uzbek food, real portions.</b> Search <i>osh</i>, <i>somsa</i>, <i>non</i>, <i>manti</i>, <i>lag'mon</i>,
            <i>mastava</i>, <i>qatiq</i> — then pick small, standard or large, and homemade or restaurant.
          </div>
        </div>
      </div>`;

    wire(el);
  }

  function avg7() {
    let k = 0, p = 0, n = 0;
    for (let i = 0; i < 7; i++) {
      const d = D.add(D.today(), -i), t = Calc.dayTotals(d);
      if (t.kcal > 0) { k += t.kcal; p += t.p; n++; }
    }
    return { kcal: n ? k / n : 0, p: n ? p / n : 0 };
  }

  function weekChart() {
    const days = [];
    for (let i = 6; i >= 0; i--) { const d = D.add(D.today(), -i); days.push({ label: D.DAYS[D.dow(d)][0], v: Math.round(Calc.dayTotals(d).kcal), hi: d === date }); }
    return UI.vbars(days, { h: 130 });
  }

  function coachComment(tot, t) {
    if (!tot.kcal) return 'Nothing logged for this day yet. Even a rough entry is better than a blank day — it is the pattern we read, not the decimal places.';
    if (tot.p < t.protein * 0.7) return `Protein is the gap today (${Math.round(tot.p)}g of ${t.protein}g). A glass of qatiq, tvorog or two eggs closes most of it.`;
    if (tot.kcal > t.kcal * 1.25) return 'Well over target today. No compensation tomorrow — just return to the normal plan. One day does not decide the week.';
    if (tot.fibre < 15) return 'Fibre is low. Achichuk salad, lentils or an apple will help with fullness more than cutting calories will.';
    return 'This looks like a well-built day: protein covered, calories in range. Repeat it.';
  }

  /* ---------- add-food sheet ---------- */
  function openAdd(meal) {
    let q = '', tab = 'search';
    const draw = () => {
      const list = tab === 'recent' ? Store.data.recent.map(FoodDB.byId).filter(Boolean)
        : tab === 'fav' ? Store.data.favourites.map(FoodDB.byId).filter(Boolean)
        : FoodDB.search(q);
      window.openModal(`
        <h2 style="font-size:22px">Add to ${UI.esc(meal)}</h2>
        <div class="seg mt" id="fdTabs">
          <button data-t="search" class="${tab === 'search' ? 'on' : ''}">Search</button>
          <button data-t="recent" class="${tab === 'recent' ? 'on' : ''}">Recent</button>
          <button data-t="fav" class="${tab === 'fav' ? 'on' : ''}">Favourites</button>
          <button data-t="recipe" class="${tab === 'recipe' ? 'on' : ''}">Recipes</button>
          <button data-t="quick" class="${tab === 'quick' ? 'on' : ''}">Quick add</button>
        </div>
        ${tab === 'quick' ? quickAddForm() : tab === 'recipe' ? recipeList() : `
          ${tab === 'search' ? `<input class="inp mt" id="fdQ" placeholder="Search osh, somsa, chicken, qatiq…" value="${UI.esc(q)}" autocomplete="off">` : ''}
          <div class="rows mt" id="fdList">
            ${list.length ? list.slice(0, 40).map(f => `
              <div class="row-i click" data-f="${f.id}">
                <span class="ic">${f.emoji}</span>
                <div class="tx"><b>${UI.esc(f.name)}</b><span>${f.per100.kcal} kcal / 100 g · ${FoodDB.CATS[f.cat]}</span></div>
                <span class="rt">${UI.n0(f.per100.kcal * (f.portions.find(p => p.d) || f.portions[0]).g / 100)} kcal<br><span class="tiny">${UI.esc((f.portions.find(p => p.d) || f.portions[0]).n)}</span></span>
              </div>`).join('') : UI.empty('🔍', 'Nothing found', 'Try a shorter word, or use Quick add.')}
          </div>`}
        <p class="tiny mt">Barcode, photo and voice logging are specified for later phases — see docs/spec/03-nutrition.md.</p>`,
        {
          wide: true,
          onMount: (r) => {
            UI.click(r, '#fdTabs button', (b) => { tab = b.dataset.t; draw(); });
            const inp = r.querySelector('#fdQ');
            if (inp) {
              inp.focus();
              inp.addEventListener('input', () => {
                q = inp.value;
                const results = FoodDB.search(q);
                r.querySelector('#fdList').innerHTML = results.length ? results.slice(0, 40).map(f => `
                  <div class="row-i click" data-f="${f.id}">
                    <span class="ic">${f.emoji}</span>
                    <div class="tx"><b>${UI.esc(f.name)}</b><span>${f.per100.kcal} kcal / 100 g · ${FoodDB.CATS[f.cat]}</span></div>
                    <span class="rt">${UI.n0(f.per100.kcal * (f.portions.find(p => p.d) || f.portions[0]).g / 100)} kcal</span>
                  </div>`).join('') : UI.empty('🔍', 'Nothing found', 'Try a shorter word, or use Quick add.');
              });
            }
            UI.click(r, '[data-f]', (b) => portionSheet(FoodDB.byId(b.dataset.f), meal));
            UI.click(r, '[data-recipe-add]', (b) => {
              const rec = RECIPES.find(x => x.id === b.dataset.recipeAdd);
              Store.addFood(date, { foodId: 'recipe_' + rec.id, name: rec.name, emoji: rec.emoji, meal, grams: 0, portion: '1 serving', kcal: rec.kcal, p: rec.p, c: rec.c, f: rec.f, fibre: 3 });
              window.closeModal(); render(); window.toast('✅', 'Logged', rec.name);
            });
            const qa = r.querySelector('#qaSave');
            if (qa) qa.addEventListener('click', () => {
              const name = r.querySelector('#qaName').value.trim() || 'Quick entry';
              const kcal = +r.querySelector('#qaKcal').value || 0;
              if (!kcal) return window.toast('⚠️', 'Add the calories', 'A rough number is fine.');
              Store.addFood(date, { foodId: 'quick', name, emoji: '⚡', meal, grams: 0, portion: 'Quick add', kcal, p: +r.querySelector('#qaP').value || 0, c: +r.querySelector('#qaC').value || 0, f: +r.querySelector('#qaF').value || 0, fibre: 0 });
              window.closeModal(); render();
            });
          }
        });
    };
    draw();
  }

  const quickAddForm = () => `
    <p class="small mt">When you cannot find the food, log a rough estimate. A rough entry beats a blank day.</p>
    <label class="field mt"><span>What was it?</span><input class="inp" id="qaName" placeholder="Grandmother's osh"></label>
    <div class="f2">
      <label class="field"><span>Calories</span><input class="inp" id="qaKcal" type="number" placeholder="650"></label>
      <label class="field"><span>Protein (g)</span><input class="inp" id="qaP" type="number" placeholder="25"></label>
    </div>
    <div class="f2">
      <label class="field"><span>Carbs (g)</span><input class="inp" id="qaC" type="number"></label>
      <label class="field"><span>Fat (g)</span><input class="inp" id="qaF" type="number"></label>
    </div>
    <button class="btn btn-primary" id="qaSave" style="width:100%">Log it</button>`;

  const recipeList = () => `<div class="rows mt">${RECIPES.slice(0, 28).map(r => `
      <div class="row-i click" data-recipe-add="${r.id}">
        <span class="ic">${r.emoji}</span>
        <div class="tx"><b>${UI.esc(r.name)}</b><span>${r.cat} · P ${r.p} C ${r.c} F ${r.f}</span></div>
        <span class="rt">${r.kcal} kcal</span>
      </div>`).join('')}</div>`;

  function portionSheet(food, meal) {
    let pi = Math.max(0, food.portions.findIndex(p => p.d)), vi = 0, custom = null;
    const draw = () => {
      const e = FoodDB.entry(food, { portionIndex: pi, variantIndex: vi, grams: custom, meal });
      window.openModal(`
        <h2 style="font-size:22px">${food.emoji} ${UI.esc(food.name)}</h2>
        <p class="small mt">${food.per100.kcal} kcal per 100 g · P ${food.per100.p} · C ${food.per100.c} · F ${food.per100.f}</p>

        <h4>Portion</h4>
        <div class="chipset" id="psP">
          ${food.portions.map((p, i) => `<button type="button" class="chip${custom == null && i === pi ? ' on' : ''}" data-i="${i}">${UI.esc(p.n)} · ${p.g} g</button>`).join('')}
          <button type="button" class="chip${custom != null ? ' on' : ''}" data-i="custom">Custom grams</button>
        </div>
        ${custom != null ? `<label class="field mt"><span>Grams</span><input class="inp" id="psG" type="number" value="${custom}"></label>` : ''}

        ${food.variants ? `<h4>Version</h4><div class="chipset" id="psV">
          ${food.variants.map((v, i) => `<button type="button" class="chip${i === vi ? ' on' : ''}" data-i="${i}">${UI.esc(v.n)}${v.f !== 1 ? ` · ×${v.f}` : ''}</button>`).join('')}
        </div>` : ''}

        <div class="grid g4 mt2">
          ${UI.tile({ k: 'Calories', v: UI.n0(e.kcal), accent: true })}
          ${UI.tile({ k: 'Protein', v: Math.round(e.p), unit: 'g' })}
          ${UI.tile({ k: 'Carbs', v: Math.round(e.c), unit: 'g' })}
          ${UI.tile({ k: 'Fat', v: Math.round(e.f), unit: 'g' })}
        </div>

        <div class="row">
          <button class="btn btn-ghost" id="psFav">${Store.data.favourites.includes(food.id) ? '★ Favourited' : '☆ Favourite'}</button>
          <button class="btn btn-primary" id="psAdd" style="flex:1">Add to ${UI.esc(meal)}</button>
        </div>`,
        {
          onMount: (r) => {
            UI.click(r, '#psP .chip', (b) => {
              if (b.dataset.i === 'custom') { custom = custom == null ? (food.portions[pi] || food.portions[0]).g : custom; }
              else { custom = null; pi = +b.dataset.i; }
              draw();
            });
            UI.click(r, '#psV .chip', (b) => { vi = +b.dataset.i; draw(); });
            const g = r.querySelector('#psG');
            if (g) g.addEventListener('input', () => { custom = +g.value || 0; const p = r.querySelectorAll('.tile .v'); const ee = FoodDB.entry(food, { portionIndex: pi, variantIndex: vi, grams: custom, meal }); p[0].innerHTML = UI.n0(ee.kcal); p[1].innerHTML = Math.round(ee.p) + '<small> g</small>'; p[2].innerHTML = Math.round(ee.c) + '<small> g</small>'; p[3].innerHTML = Math.round(ee.f) + '<small> g</small>'; });
            r.querySelector('#psFav').addEventListener('click', () => { Store.toggleFavourite(food.id); draw(); });
            r.querySelector('#psAdd').addEventListener('click', () => {
              Store.addFood(date, FoodDB.entry(food, { portionIndex: pi, variantIndex: vi, grams: custom, meal }));
              window.closeModal(); render();
              window.toast('✅', 'Logged', `${food.name} — ${UI.n0(FoodDB.entry(food, { portionIndex: pi, variantIndex: vi, grams: custom, meal }).kcal)} kcal`);
            });
          }
        });
    };
    draw();
  }

  function wire(el) {
    el.querySelector('#fdPrev').addEventListener('click', () => { date = D.add(date, -1); render(); });
    el.querySelector('#fdNext').addEventListener('click', () => { if (date < D.today()) { date = D.add(date, 1); render(); } });
    el.querySelector('#fdToday').addEventListener('click', () => { date = D.today(); render(); });
    el.querySelector('#fdWater').addEventListener('click', () => { Store.habitOn(date).water++; Store.save(); render(); });
    el.querySelector('#fdCopy').addEventListener('click', () => {
      const y = Store.data.logs.food[D.add(date, -1)] || [];
      if (!y.length) return window.toast('🤷', 'Nothing to copy', 'Yesterday has no entries.');
      y.forEach(e => Store.addFood(date, Object.assign({}, e, { id: undefined })));
      render(); window.toast('📋', 'Copied', `${y.length} items from yesterday.`);
    });
    UI.click(el, '[data-add]', (b) => openAdd(b.dataset.add));
    UI.click(el, '[data-del]', (b) => { Store.removeFood(date, b.dataset.del); render(); });
  }

  return { render, openAdd, setDate: (d) => { date = d; } };
})();

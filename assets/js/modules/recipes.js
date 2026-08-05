/* ===== FitMove — recipes data + UI ===== */
const RECIPES = [
  // ---------- BREAKFAST ----------
  { id:'r1', emoji:'🥣', name:'Overnight Protein Oats', cat:'Breakfast', kcal:340, p:22, c:45, f:8, time:5,
    desc:'Prep at night, grab in the morning. Slow-release energy to start the day.',
    ingredients:['50g rolled oats','200ml milk (or soy)','1 scoop whey/plant protein','1 tbsp chia seeds','Handful of berries','1 tsp honey'],
    steps:['Mix oats, milk, protein and chia in a jar.','Stir well, close the lid.','Refrigerate overnight.','Top with berries and honey before eating.'],
    tags:['high-protein','meal-prep','vegetarian'] },
  { id:'r2', emoji:'🍳', name:'Veggie Egg-White Scramble', cat:'Breakfast', kcal:250, p:26, c:10, f:11, time:10,
    desc:'Lean, filling and packed with protein for very few calories.',
    ingredients:['4 egg whites + 1 whole egg','Handful spinach','1/2 bell pepper','1/4 onion','Salt, pepper, paprika'],
    steps:['Chop the veggies.','Sauté onion and pepper in a non-stick pan.','Add spinach until wilted.','Pour eggs in, scramble until set. Season.'],
    tags:['high-protein','low-carb','quick'] },
  { id:'r3', emoji:'🥑', name:'Avocado Toast + Egg', cat:'Breakfast', kcal:320, p:15, c:30, f:16, time:8,
    desc:'Healthy fats and fibre on wholegrain bread. A classic for a reason.',
    ingredients:['2 slices wholegrain bread','1/2 ripe avocado','1 poached egg','Chili flakes','Lemon juice, salt'],
    steps:['Toast the bread.','Mash avocado with lemon, salt and chili.','Spread on toast.','Top with a poached egg.'],
    tags:['vegetarian','healthy-fats','quick'] },
  { id:'r4', emoji:'🥞', name:'Banana Oat Pancakes', cat:'Breakfast', kcal:300, p:18, c:40, f:7, time:15,
    desc:'Flourless, naturally sweet pancakes. Kids and adults both love them.',
    ingredients:['1 ripe banana','2 eggs','40g oats','1 scoop protein (optional)','Pinch cinnamon'],
    steps:['Blend all ingredients into a batter.','Heat a non-stick pan on medium.','Pour small pancakes, flip when bubbles form.','Serve with yoghurt or berries.'],
    tags:['high-protein','vegetarian','kid-friendly'] },

  // ---------- LUNCH ----------
  { id:'r5', emoji:'🍗', name:'Grilled Chicken & Quinoa Bowl', cat:'Lunch', kcal:480, p:42, c:45, f:12, time:25,
    desc:'The perfect balanced meal: lean protein, complex carbs, and greens.',
    ingredients:['150g chicken breast','60g quinoa (dry)','Cucumber, tomato, red onion','Handful rocket','1 tbsp olive oil, lemon'],
    steps:['Cook quinoa per pack.','Season and grill the chicken, then slice.','Chop the salad veg.','Combine in a bowl, dress with oil and lemon.'],
    tags:['high-protein','meal-prep','balanced'] },
  { id:'r6', emoji:'🥗', name:'Tuna & Chickpea Salad', cat:'Lunch', kcal:390, p:34, c:32, f:12, time:10,
    desc:'No cooking required. Protein and fibre that keep you full for hours.',
    ingredients:['1 can tuna in water','1/2 can chickpeas','Cherry tomatoes','Red onion, parsley','Olive oil, lemon, salt'],
    steps:['Drain tuna and chickpeas.','Halve the tomatoes, slice onion.','Toss everything together.','Dress with oil, lemon and season.'],
    tags:['high-protein','no-cook','quick'] },
  { id:'r7', emoji:'🌯', name:'Turkey & Hummus Wrap', cat:'Lunch', kcal:410, p:30, c:38, f:14, time:8,
    desc:'A fast, portable lunch you can build in minutes.',
    ingredients:['1 wholegrain tortilla','80g turkey breast slices','2 tbsp hummus','Lettuce, tomato, cucumber'],
    steps:['Spread hummus on the tortilla.','Layer turkey and veg.','Roll tightly and cut in half.'],
    tags:['high-protein','quick','portable'] },
  { id:'r8', emoji:'🍲', name:'Lentil & Vegetable Soup', cat:'Lunch', kcal:300, p:18, c:44, f:5, time:35,
    desc:'Cheap, hearty and full of plant protein and fibre. Batch-cook it.',
    ingredients:['200g red lentils','1 carrot, 1 onion, 2 garlic','1 can chopped tomatoes','1L vegetable stock','Cumin, salt, pepper'],
    steps:['Sauté onion, garlic and carrot.','Add lentils, tomatoes and stock.','Simmer 25–30 min until soft.','Season and blend if you like it smooth.'],
    tags:['vegan','high-fibre','meal-prep','budget'] },
  { id:'r9', emoji:'🍣', name:'Salmon Poke Bowl', cat:'Lunch', kcal:520, p:36, c:50, f:18, time:20,
    desc:'Omega-3 rich salmon over rice with crunchy veg. Restaurant-quality at home.',
    ingredients:['120g salmon fillet','70g brown rice (dry)','Edamame, cucumber, carrot','Avocado','Soy sauce, sesame seeds'],
    steps:['Cook the rice and cool slightly.','Cube salmon (fresh sushi-grade or lightly seared).','Arrange rice, salmon and veg in a bowl.','Drizzle soy, sprinkle sesame.'],
    tags:['omega-3','balanced','high-protein'] },

  // ---------- DINNER ----------
  { id:'r10', emoji:'🐟', name:'Baked Salmon & Roasted Veg', cat:'Dinner', kcal:450, p:38, c:24, f:22, time:30,
    desc:'A clean, anti-inflammatory dinner that feels like a treat.',
    ingredients:['150g salmon fillet','Broccoli, courgette, peppers','1 tbsp olive oil','Garlic, lemon, herbs'],
    steps:['Heat oven to 200°C.','Toss veg in oil, garlic and herbs on a tray.','Add salmon, squeeze lemon over.','Bake 18–22 min until salmon flakes.'],
    tags:['omega-3','low-carb','high-protein'] },
  { id:'r11', emoji:'🍝', name:'Wholewheat Chicken Pasta', cat:'Dinner', kcal:540, p:40, c:60, f:12, time:25,
    desc:'Carbs done right — wholewheat pasta with lean chicken and tomato.',
    ingredients:['80g wholewheat pasta (dry)','150g chicken breast','1 can chopped tomatoes','Garlic, basil, onion','Parmesan (optional)'],
    steps:['Boil pasta until al dente.','Cook diced chicken with onion and garlic.','Add tomatoes, simmer 10 min.','Toss with pasta and basil.'],
    tags:['high-protein','post-workout','family'] },
  { id:'r12', emoji:'🌮', name:'Lean Beef Tacos', cat:'Dinner', kcal:480, p:34, c:42, f:18, time:20,
    desc:'Fun, family-friendly and lean when you use 5% mince and load the veg.',
    ingredients:['150g 5% lean beef mince','2 wholegrain tortillas','Lettuce, tomato, corn','Greek yoghurt (instead of sour cream)','Paprika, cumin, garlic'],
    steps:['Brown the mince with spices.','Warm the tortillas.','Fill with mince and veg.','Top with a spoon of Greek yoghurt.'],
    tags:['high-protein','family','balanced'] },
  { id:'r13', emoji:'🍚', name:'Tofu Veggie Stir-Fry', cat:'Dinner', kcal:420, p:24, c:48, f:14, time:20,
    desc:'A quick plant-based dinner full of colour and crunch.',
    ingredients:['200g firm tofu','Mixed stir-fry veg','70g brown rice (dry)','Soy sauce, ginger, garlic','1 tsp sesame oil'],
    steps:['Press and cube tofu, pan-fry until golden.','Cook the rice.','Stir-fry veg with ginger and garlic.','Add tofu and soy sauce, serve over rice.'],
    tags:['vegan','high-protein','quick'] },
  { id:'r14', emoji:'🫑', name:'Stuffed Bell Peppers', cat:'Dinner', kcal:380, p:28, c:36, f:12, time:40,
    desc:'Peppers stuffed with lean turkey and rice — comforting and lean.',
    ingredients:['3 bell peppers','150g turkey mince','60g rice','Onion, garlic, tomato','Herbs, light cheese'],
    steps:['Halve and de-seed peppers.','Cook mince with onion, garlic and rice.','Stuff the peppers, top with a little cheese.','Bake at 190°C for 25 min.'],
    tags:['high-protein','meal-prep','balanced'] },
  { id:'r15', emoji:'🍛', name:'Chickpea Curry', cat:'Dinner', kcal:410, p:16, c:58, f:12, time:30,
    desc:'Warming, budget-friendly and totally plant-based.',
    ingredients:['2 cans chickpeas','1 can coconut milk (light)','1 onion, garlic, ginger','Curry powder, tomato paste','Spinach, rice to serve'],
    steps:['Sauté onion, garlic, ginger.','Add spices and tomato paste.','Add chickpeas and coconut milk, simmer 15 min.','Stir in spinach, serve with rice.'],
    tags:['vegan','high-fibre','budget'] },

  // ---------- SNACKS ----------
  { id:'r16', emoji:'🥜', name:'Greek Yoghurt & Nuts', cat:'Snack', kcal:220, p:20, c:14, f:9, time:2,
    desc:'The perfect protein snack between meals or before bed.',
    ingredients:['200g Greek yoghurt (0–2%)','Handful mixed nuts','1 tsp honey','Cinnamon'],
    steps:['Spoon yoghurt into a bowl.','Top with nuts, honey and cinnamon.'],
    tags:['high-protein','quick','vegetarian'] },
  { id:'r17', emoji:'🍎', name:'Apple & Peanut Butter', cat:'Snack', kcal:200, p:7, c:26, f:9, time:2,
    desc:'Sweet, crunchy and satisfying — real food, no wrappers.',
    ingredients:['1 apple','1 tbsp natural peanut butter'],
    steps:['Slice the apple.','Serve with peanut butter to dip.'],
    tags:['quick','vegan','kid-friendly'] },
  { id:'r18', emoji:'🥚', name:'Boiled Eggs & Veg Sticks', cat:'Snack', kcal:180, p:16, c:6, f:11, time:12,
    desc:'Portable protein for busy days. Prep a batch on Sunday.',
    ingredients:['2 eggs','Carrot and cucumber sticks','Pinch of salt'],
    steps:['Boil eggs 8–9 min, then cool.','Cut veg into sticks.','Peel, season and enjoy.'],
    tags:['high-protein','no-cook','portable'] },
  { id:'r19', emoji:'🍿', name:'Roasted Chickpeas', cat:'Snack', kcal:190, p:10, c:28, f:5, time:35,
    desc:'A crunchy, savoury swap for crisps — high in fibre.',
    ingredients:['1 can chickpeas','1 tsp olive oil','Paprika, garlic powder, salt'],
    steps:['Dry chickpeas well.','Toss in oil and spices.','Roast at 200°C for 25–30 min until crisp.'],
    tags:['vegan','high-fibre','budget'] },
  { id:'r20', emoji:'🍫', name:'Protein Energy Balls', cat:'Snack', kcal:150, p:8, c:16, f:6, time:15,
    desc:'No-bake bites for a pre-workout boost or a sweet-tooth fix.',
    ingredients:['80g oats','2 tbsp peanut butter','1 scoop protein','1 tbsp honey','1 tbsp cocoa'],
    steps:['Mix everything into a sticky dough.','Roll into small balls.','Chill 30 min. Keeps a week in the fridge.'],
    tags:['high-protein','meal-prep','pre-workout'] },

  // ---------- SMOOTHIES ----------
  { id:'r21', emoji:'🥤', name:'Green Power Smoothie', cat:'Smoothie', kcal:230, p:20, c:28, f:5, time:5,
    desc:'Spinach you can\'t taste, plus protein and fruit. A nutrient bomb.',
    ingredients:['Handful spinach','1 banana','1 scoop protein','200ml water/milk','1 tbsp chia'],
    steps:['Add everything to a blender.','Blend until smooth.','Add ice if you like it cold.'],
    tags:['high-protein','post-workout','vegetarian'] },
  { id:'r22', emoji:'🫐', name:'Berry Recovery Shake', cat:'Smoothie', kcal:260, p:24, c:30, f:4, time:5,
    desc:'Antioxidants and protein to recover after a hard session.',
    ingredients:['Handful mixed berries','1 scoop protein','200ml milk','1/2 banana'],
    steps:['Blend all ingredients until smooth.','Drink within 30 min of training.'],
    tags:['post-workout','high-protein','antioxidant'] },
  { id:'r23', emoji:'🥭', name:'Mango Turmeric Smoothie', cat:'Smoothie', kcal:240, p:12, c:44, f:3, time:5,
    desc:'Bright, tropical and anti-inflammatory thanks to turmeric.',
    ingredients:['1 cup mango','200ml coconut water','1/2 tsp turmeric','Squeeze lime','Greek yoghurt'],
    steps:['Blend everything until smooth.','Serve chilled.'],
    tags:['vegetarian','anti-inflammatory','quick'] },
  { id:'r24', emoji:'🍓', name:'Peanut Banana Smoothie', cat:'Smoothie', kcal:320, p:22, c:36, f:10, time:5,
    desc:'A filling mass-gainer-lite for those trying to build muscle.',
    ingredients:['1 banana','1 tbsp peanut butter','1 scoop protein','250ml milk','Oats (optional)'],
    steps:['Blend everything until creamy.','Add oats to make it a meal.'],
    tags:['muscle-gain','high-protein','post-workout'] },
  { id:'r25', emoji:'🥛', name:'Cottage Cheese Bowl', cat:'Snack', kcal:210, p:24, c:14, f:6, time:3,
    desc:'One of the highest protein-per-calorie snacks you can make.',
    ingredients:['150g low-fat cottage cheese','Sliced peach or pineapple','1 tbsp seeds','Drizzle of honey'],
    steps:['Spoon cottage cheese into a bowl.','Top with fruit, seeds and honey.'],
    tags:['high-protein','quick','vegetarian'] },
  { id:'r26', emoji:'🍠', name:'Sweet Potato & Egg Hash', cat:'Breakfast', kcal:360, p:20, c:38, f:14, time:20,
    desc:'A hearty weekend breakfast with slow carbs and protein.',
    ingredients:['1 sweet potato','2 eggs','1/2 onion, peppers','Paprika, salt, pepper','Fresh herbs'],
    steps:['Dice and pan-fry sweet potato until soft.','Add onion and peppers.','Make two wells, crack eggs in.','Cover until eggs set. Season and serve.'],
    tags:['vegetarian','balanced','weekend'] },
];

const Recipes = (() => {
  let activeFilter = 'All';
  const cats = ['All','Breakfast','Lunch','Dinner','Snack','Smoothie'];

  function render() {
    const grid = document.getElementById('recipeGrid');
    const list = activeFilter === 'All' ? RECIPES : RECIPES.filter(r => r.cat === activeFilter);
    grid.innerHTML = list.map(r => `
      <div class="card has-img" data-recipe="${r.id}">
        ${UI.media(r, { tag: `${r.kcal} kcal`, tagClass: 'cal' })}
        <div class="card-body">
          <h3>${UI.esc(r.name)}</h3>
          <div class="meta">
            <span class="pill">${UI.esc(r.cat)}</span>
            <span class="pill">🍗 ${r.p}g protein</span>
            <span class="pill">⏱ ${r.time} min</span>
          </div>
          <p class="desc">${UI.esc(r.desc)}</p>
          <span class="more">View recipe →</span>
        </div>
      </div>`).join('');
    grid.querySelectorAll('[data-recipe]').forEach(el =>
      el.addEventListener('click', () => openRecipe(el.dataset.recipe)));
  }

  function openRecipe(id) {
    const r = RECIPES.find(x => x.id === id);
    if (!r) return;
    window.openModal(`
      ${UI.hero(r)}
      <h2>${r.emoji} ${UI.esc(r.name)}</h2>
      <div class="meta">
        <span class="pill">${UI.esc(r.cat)}</span>
        <span class="pill cal">${r.kcal} kcal</span>
        <span class="pill">⏱ ${r.time} min</span>
      </div>
      <div class="macros">
        <div><strong>${r.p}g</strong><small>protein</small></div>
        <div><strong>${r.c}g</strong><small>carbs</small></div>
        <div><strong>${r.f}g</strong><small>fat</small></div>
      </div>

      <div class="between mt2"><h4 style="margin:0">🛒 Ingredients</h4><span class="tiny">tap to tick off while you shop or prep</span></div>
      <div class="ck-list">
        ${r.ingredients.map((it, i) => `
          <button class="ck-row" data-ck-ing="${i}">
            <span class="ck-box"></span><span class="ck-tx">${UI.esc(it)}</span>
          </button>`).join('')}
      </div>

      <div class="between mt2"><h4 style="margin:0">👨‍🍳 How to cook</h4><b class="tiny" id="ckProgress">step 0 of ${r.steps.length}</b></div>
      <div class="ck-list">
        ${r.steps.map((s, i) => `
          <button class="ck-row step" data-ck-step="${i}">
            <span class="ck-no">${i + 1}</span><span class="ck-tx">${UI.esc(s)}</span><span class="ck-box"></span>
          </button>`).join('')}
      </div>

      <h4>Tags</h4>
      <div class="meta">${r.tags.map(t => `<span class="pill">#${UI.esc(t)}</span>`).join('')}</div>
    `, {
      onMount: (m) => {
        const paint = () => {
          const done = m.querySelectorAll('[data-ck-step].on').length;
          m.querySelector('#ckProgress').textContent = `step ${done} of ${r.steps.length}`;
          if (done === r.steps.length && r.steps.length) window.toast('🍽️', 'Cooked!', `${r.name} — enjoy. Log it under Food.`);
        };
        UI.click(m, '[data-ck-ing]', (b) => b.classList.toggle('on'));
        UI.click(m, '[data-ck-step]', (b) => { b.classList.toggle('on'); paint(); });
      }
    });
  }

  function init() {
    const f = document.getElementById('recipeFilters');
    f.innerHTML = cats.map(c => `<button data-f="${c}" class="${c==='All'?'active':''}">${c}</button>`).join('');
    f.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
      activeFilter = b.dataset.f;
      f.querySelectorAll('button').forEach(x => x.classList.toggle('active', x === b));
      render();
    }));
    render();
    const s = document.getElementById('stat-recipes');
    if (s) s.textContent = RECIPES.length;
  }

  return { init, render, suggest: (cat) => cat ? RECIPES.filter(r => r.cat === cat) : RECIPES };
})();

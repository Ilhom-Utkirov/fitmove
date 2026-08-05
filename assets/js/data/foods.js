/* ===== FitMove — food database ================================================
 * Uzbekistan-first. Every food carries per-100g macros plus NAMED PORTIONS, because
 * "one plate of osh" is not a fixed number of calories.  Spec: docs/spec/03-nutrition.md
 *
 *  p = protein, c = carbs, f = fat (grams per 100 g / 100 ml)
 *  portions: [{ n: name, g: grams, d: isDefault }]
 *  variants: [{ n: name, f: multiplier }]  — e.g. restaurant osh has more oil
 * ============================================================================ */

const FOODS = [
  /* ---------------- Uzbek kitchen ---------------- */
  { id: 'osh', name: 'Osh (plov)', alt: 'plov, палов, плов', emoji: '🍚', cat: 'uz', per100: { kcal: 200, p: 7, c: 22, f: 9, fibre: 1.2 },
    portions: [{ n: 'Small serving', g: 250 }, { n: 'Standard serving', g: 350, d: true }, { n: 'Large serving', g: 450 }],
    variants: [{ n: 'Homemade', f: 1 }, { n: 'Restaurant / to\'y osh', f: 1.2 }] },
  { id: 'somsa', name: 'Somsa (meat)', alt: 'самса', emoji: '🥟', cat: 'uz', per100: { kcal: 290, p: 10, c: 26, f: 16, fibre: 1.4 },
    portions: [{ n: '1 piece', g: 150, d: true }, { n: '2 pieces', g: 300 }, { n: 'Small (tandir)', g: 110 }],
    variants: [{ n: 'Meat', f: 1 }, { n: 'Potato', f: 0.85 }, { n: 'Pumpkin', f: 0.8 }] },
  { id: 'non', name: 'Non (lepyoshka)', alt: 'нон, лепёшка, bread', emoji: '🫓', cat: 'uz', per100: { kcal: 270, p: 9, c: 53, f: 2.5, fibre: 2.4 },
    portions: [{ n: '1 slice', g: 60, d: true }, { n: 'Quarter', g: 75 }, { n: 'Half', g: 150 }, { n: 'Whole non', g: 300 }] },
  { id: 'manti', name: 'Manti', alt: 'манты', emoji: '🥟', cat: 'uz', per100: { kcal: 220, p: 10, c: 22, f: 10, fibre: 1.1 },
    portions: [{ n: '1 piece', g: 90 }, { n: '3 pieces', g: 270, d: true }, { n: '5 pieces', g: 450 }] },
  { id: 'lagmon', name: 'Lag\'mon', alt: 'лагман, lagman', emoji: '🍜', cat: 'uz', per100: { kcal: 130, p: 6, c: 15, f: 5, fibre: 1.5 },
    portions: [{ n: 'Small bowl', g: 350 }, { n: 'Standard bowl', g: 450, d: true }, { n: 'Large bowl', g: 600 }],
    variants: [{ n: 'Soup (suyuq)', f: 1 }, { n: 'Fried (qovurma)', f: 1.45 }] },
  { id: 'shashlik_l', name: 'Shashlik (lamb)', alt: 'шашлык, kabob', emoji: '🍢', cat: 'uz', per100: { kcal: 250, p: 20, c: 1, f: 19, fibre: 0 },
    portions: [{ n: '1 skewer', g: 120, d: true }, { n: '2 skewers', g: 240 }, { n: '3 skewers', g: 360 }] },
  { id: 'shashlik_c', name: 'Shashlik (chicken)', alt: 'шашлык курица', emoji: '🍗', cat: 'uz', per100: { kcal: 170, p: 24, c: 1, f: 8, fibre: 0 },
    portions: [{ n: '1 skewer', g: 110, d: true }, { n: '2 skewers', g: 220 }] },
  { id: 'mastava', name: 'Mastava', alt: 'мастава', emoji: '🍲', cat: 'uz', per100: { kcal: 90, p: 4, c: 11, f: 3, fibre: 1.2 },
    portions: [{ n: 'Small bowl', g: 300 }, { n: 'Standard bowl', g: 400, d: true }] },
  { id: 'shorva', name: 'Sho\'rva', alt: 'шурпа, shurpa', emoji: '🍲', cat: 'uz', per100: { kcal: 85, p: 5, c: 7, f: 4, fibre: 1.1 },
    portions: [{ n: 'Standard bowl', g: 400, d: true }, { n: 'Large bowl', g: 550 }] },
  { id: 'chuchvara', name: 'Chuchvara', alt: 'чучвара, пельмени', emoji: '🥟', cat: 'uz', per100: { kcal: 180, p: 8, c: 20, f: 7, fibre: 1 },
    portions: [{ n: 'Small bowl', g: 250 }, { n: 'Standard bowl', g: 350, d: true }] },
  { id: 'norin', name: 'Norin', alt: 'нарын', emoji: '🍽️', cat: 'uz', per100: { kcal: 230, p: 13, c: 25, f: 9, fibre: 1 },
    portions: [{ n: 'Standard plate', g: 300, d: true }, { n: 'Large plate', g: 400 }] },
  { id: 'dimlama', name: 'Dimlama', alt: 'димлама', emoji: '🥘', cat: 'uz', per100: { kcal: 110, p: 6, c: 10, f: 5, fibre: 2 },
    portions: [{ n: 'Standard plate', g: 350, d: true }, { n: 'Large plate', g: 480 }] },
  { id: 'moshkichiri', name: 'Moshkichiri', alt: 'мошкичири', emoji: '🍲', cat: 'uz', per100: { kcal: 120, p: 6, c: 18, f: 3, fibre: 3.4 },
    portions: [{ n: 'Standard bowl', g: 350, d: true }] },
  { id: 'qatiq', name: 'Qatiq', alt: 'катык, айран', emoji: '🥛', cat: 'uz', per100: { kcal: 60, p: 3.3, c: 4.5, f: 3.2, fibre: 0 },
    portions: [{ n: '1 glass (piyola)', g: 250, d: true }, { n: '1 bowl', g: 350 }, { n: '1 spoon', g: 25 }] },
  { id: 'suzma', name: 'Suzma', alt: 'сузьма', emoji: '🥣', cat: 'uz', per100: { kcal: 110, p: 9, c: 4, f: 6, fibre: 0 },
    portions: [{ n: 'Small portion', g: 80 }, { n: 'Standard portion', g: 120, d: true }] },
  { id: 'kaymak', name: 'Kaymak', alt: 'каймак', emoji: '🧈', cat: 'uz', per100: { kcal: 330, p: 2.5, c: 3, f: 35, fibre: 0 },
    portions: [{ n: '1 spoon', g: 20, d: true }, { n: 'Small bowl', g: 60 }] },
  { id: 'achichuk', name: 'Achichuk salad', alt: 'ачичук, помидор салат', emoji: '🥗', cat: 'uz', per100: { kcal: 25, p: 1, c: 4, f: 0.3, fibre: 1.2 },
    portions: [{ n: 'Standard portion', g: 150, d: true }, { n: 'Large portion', g: 250 }] },
  { id: 'chalop', name: 'Chalop', alt: 'чалоп', emoji: '🥣', cat: 'uz', per100: { kcal: 45, p: 2.5, c: 4, f: 2, fibre: 0.6 },
    portions: [{ n: 'Standard bowl', g: 350, d: true }] },
  { id: 'halva', name: 'Halva', alt: 'халва', emoji: '🍬', cat: 'uz', per100: { kcal: 500, p: 12, c: 50, f: 30, fibre: 3 },
    portions: [{ n: 'Small piece', g: 30, d: true }, { n: 'Standard piece', g: 60 }] },
  { id: 'kokchoy', name: 'Ko\'k choy (green tea)', alt: 'чай', emoji: '🍵', cat: 'uz', per100: { kcal: 1, p: 0, c: 0.2, f: 0, fibre: 0 },
    portions: [{ n: '1 piyola', g: 150, d: true }, { n: 'Teapot', g: 700 }] },
  { id: 'patir', name: 'Patir non', alt: 'патыр', emoji: '🫓', cat: 'uz', per100: { kcal: 300, p: 8, c: 50, f: 8, fibre: 2 },
    portions: [{ n: '1 slice', g: 60, d: true }, { n: 'Quarter', g: 90 }] },
  { id: 'tandir', name: 'Tandir go\'sht', alt: 'тандыр гушт', emoji: '🍖', cat: 'uz', per100: { kcal: 280, p: 22, c: 0, f: 21, fibre: 0 },
    portions: [{ n: 'Small portion', g: 120 }, { n: 'Standard portion', g: 200, d: true }] },

  /* ---------------- everyday basics ---------------- */
  { id: 'chicken', name: 'Chicken breast (cooked)', emoji: '🍗', cat: 'protein', per100: { kcal: 165, p: 31, c: 0, f: 3.6, fibre: 0 },
    portions: [{ n: 'Small (100 g)', g: 100 }, { n: 'Standard (150 g)', g: 150, d: true }, { n: 'Large (200 g)', g: 200 }] },
  { id: 'beef', name: 'Lean beef (cooked)', emoji: '🥩', cat: 'protein', per100: { kcal: 187, p: 28, c: 0, f: 8, fibre: 0 },
    portions: [{ n: 'Standard (150 g)', g: 150, d: true }] },
  { id: 'egg', name: 'Egg', alt: 'tuxum, яйцо', emoji: '🥚', cat: 'protein', per100: { kcal: 143, p: 13, c: 1, f: 10, fibre: 0 },
    portions: [{ n: '1 piece', g: 55 }, { n: '2 pieces', g: 110, d: true }, { n: '3 pieces', g: 165 }] },
  { id: 'fish', name: 'Salmon / trout', emoji: '🐟', cat: 'protein', per100: { kcal: 208, p: 20, c: 0, f: 13, fibre: 0 },
    portions: [{ n: 'Fillet (150 g)', g: 150, d: true }] },
  { id: 'tuna', name: 'Tuna (canned, water)', emoji: '🐟', cat: 'protein', per100: { kcal: 116, p: 26, c: 0, f: 1, fibre: 0 },
    portions: [{ n: '1 can', g: 160, d: true }] },
  { id: 'tvorog', name: 'Tvorog / cottage cheese 5%', alt: 'творог', emoji: '🥣', cat: 'dairy', per100: { kcal: 121, p: 17, c: 3, f: 5, fibre: 0 },
    portions: [{ n: 'Standard (150 g)', g: 150, d: true }, { n: 'Pack (200 g)', g: 200 }] },
  { id: 'kefir', name: 'Kefir 2.5%', alt: 'кефир', emoji: '🥛', cat: 'dairy', per100: { kcal: 53, p: 3, c: 4, f: 2.5, fibre: 0 },
    portions: [{ n: '1 glass', g: 250, d: true }, { n: 'Bottle', g: 500 }] },
  { id: 'milk', name: 'Milk 2.5%', emoji: '🥛', cat: 'dairy', per100: { kcal: 52, p: 3, c: 4.7, f: 2.5, fibre: 0 },
    portions: [{ n: '1 glass', g: 250, d: true }] },
  { id: 'cheese', name: 'Cheese', emoji: '🧀', cat: 'dairy', per100: { kcal: 350, p: 25, c: 2, f: 27, fibre: 0 },
    portions: [{ n: '1 slice', g: 25, d: true }, { n: 'Portion (50 g)', g: 50 }] },
  { id: 'rice', name: 'Rice (cooked)', emoji: '🍚', cat: 'carb', per100: { kcal: 130, p: 2.7, c: 28, f: 0.3, fibre: 0.4 },
    portions: [{ n: 'Small bowl', g: 150 }, { n: 'Standard bowl', g: 250, d: true }] },
  { id: 'pasta', name: 'Pasta (cooked)', emoji: '🍝', cat: 'carb', per100: { kcal: 131, p: 5, c: 25, f: 1.1, fibre: 1.8 },
    portions: [{ n: 'Standard plate', g: 250, d: true }] },
  { id: 'oats', name: 'Oats (dry)', emoji: '🥣', cat: 'carb', per100: { kcal: 380, p: 13, c: 60, f: 7, fibre: 10 },
    portions: [{ n: 'Standard (50 g)', g: 50, d: true }, { n: 'Large (80 g)', g: 80 }] },
  { id: 'buckwheat', name: 'Buckwheat (cooked)', alt: 'grechka, гречка', emoji: '🌾', cat: 'carb', per100: { kcal: 110, p: 4, c: 20, f: 1.1, fibre: 2.7 },
    portions: [{ n: 'Standard bowl', g: 220, d: true }] },
  { id: 'potato', name: 'Potato (boiled)', emoji: '🥔', cat: 'carb', per100: { kcal: 87, p: 2, c: 20, f: 0.1, fibre: 1.8 },
    portions: [{ n: 'Standard portion', g: 200, d: true }] },
  { id: 'bread', name: 'White bread', emoji: '🍞', cat: 'carb', per100: { kcal: 265, p: 9, c: 49, f: 3.2, fibre: 2.7 },
    portions: [{ n: '1 slice', g: 30, d: true }] },
  { id: 'lentils', name: 'Lentils (cooked)', emoji: '🫘', cat: 'carb', per100: { kcal: 116, p: 9, c: 20, f: 0.4, fibre: 8 },
    portions: [{ n: 'Standard bowl', g: 220, d: true }] },
  { id: 'banana', name: 'Banana', emoji: '🍌', cat: 'fruit', per100: { kcal: 89, p: 1.1, c: 23, f: 0.3, fibre: 2.6 },
    portions: [{ n: '1 piece', g: 120, d: true }] },
  { id: 'apple', name: 'Apple', emoji: '🍎', cat: 'fruit', per100: { kcal: 52, p: 0.3, c: 14, f: 0.2, fibre: 2.4 },
    portions: [{ n: '1 piece', g: 180, d: true }] },
  { id: 'grapes', name: 'Grapes', alt: 'uzum, виноград', emoji: '🍇', cat: 'fruit', per100: { kcal: 69, p: 0.7, c: 18, f: 0.2, fibre: 0.9 },
    portions: [{ n: 'Small bunch', g: 150, d: true }] },
  { id: 'melon', name: 'Melon (qovun)', alt: 'дыня', emoji: '🍈', cat: 'fruit', per100: { kcal: 34, p: 0.8, c: 8, f: 0.2, fibre: 0.9 },
    portions: [{ n: '1 slice', g: 200, d: true }] },
  { id: 'tomato', name: 'Tomato', emoji: '🍅', cat: 'veg', per100: { kcal: 18, p: 0.9, c: 3.9, f: 0.2, fibre: 1.2 },
    portions: [{ n: '1 piece', g: 120, d: true }] },
  { id: 'cucumber', name: 'Cucumber', emoji: '🥒', cat: 'veg', per100: { kcal: 15, p: 0.7, c: 3.6, f: 0.1, fibre: 0.5 },
    portions: [{ n: '1 piece', g: 130, d: true }] },
  { id: 'carrot', name: 'Carrot', emoji: '🥕', cat: 'veg', per100: { kcal: 41, p: 0.9, c: 10, f: 0.2, fibre: 2.8 },
    portions: [{ n: '1 piece', g: 90, d: true }] },
  { id: 'greens', name: 'Mixed salad greens', emoji: '🥬', cat: 'veg', per100: { kcal: 20, p: 1.8, c: 3, f: 0.3, fibre: 2 },
    portions: [{ n: 'Bowl', g: 120, d: true }] },
  { id: 'walnut', name: 'Walnuts', emoji: '🌰', cat: 'fat', per100: { kcal: 654, p: 15, c: 14, f: 65, fibre: 6.7 },
    portions: [{ n: 'Handful', g: 30, d: true }, { n: '1 spoon', g: 12 }] },
  { id: 'oil', name: 'Cooking oil', emoji: '🫒', cat: 'fat', per100: { kcal: 884, p: 0, c: 0, f: 100, fibre: 0 },
    portions: [{ n: '1 spoon', g: 10, d: true }, { n: '2 spoons', g: 20 }] },
  { id: 'butter', name: 'Butter', emoji: '🧈', cat: 'fat', per100: { kcal: 717, p: 0.9, c: 0.1, f: 81, fibre: 0 },
    portions: [{ n: '1 spoon', g: 10, d: true }] },
  { id: 'pnut', name: 'Peanut butter', emoji: '🥜', cat: 'fat', per100: { kcal: 588, p: 25, c: 20, f: 50, fibre: 6 },
    portions: [{ n: '1 spoon', g: 16, d: true }] },
  { id: 'honey', name: 'Honey', emoji: '🍯', cat: 'sweet', per100: { kcal: 304, p: 0.3, c: 82, f: 0, fibre: 0.2 },
    portions: [{ n: '1 spoon', g: 21, d: true }] },
  { id: 'sugar', name: 'Sugar', emoji: '🍚', cat: 'sweet', per100: { kcal: 400, p: 0, c: 100, f: 0, fibre: 0 },
    portions: [{ n: '1 spoon', g: 8, d: true }, { n: '2 spoons', g: 16 }] },
  { id: 'chocolate', name: 'Chocolate bar', emoji: '🍫', cat: 'sweet', per100: { kcal: 546, p: 5, c: 61, f: 31, fibre: 3 },
    portions: [{ n: 'Small bar', g: 40, d: true }, { n: 'Large bar', g: 90 }] },
  { id: 'cola', name: 'Cola / sweet drink', emoji: '🥤', cat: 'drink', per100: { kcal: 42, p: 0, c: 10.6, f: 0, fibre: 0 },
    portions: [{ n: '1 glass', g: 250 }, { n: 'Half-litre bottle', g: 500, d: true }, { n: '1.5 L bottle', g: 1500 }] },
  { id: 'juice', name: 'Fruit juice', emoji: '🧃', cat: 'drink', per100: { kcal: 45, p: 0.3, c: 11, f: 0.1, fibre: 0.2 },
    portions: [{ n: '1 glass', g: 250, d: true }] },
  { id: 'protein', name: 'Protein powder', emoji: '🥤', cat: 'protein', per100: { kcal: 380, p: 78, c: 8, f: 4, fibre: 1 },
    portions: [{ n: '1 scoop', g: 30, d: true }, { n: '2 scoops', g: 60 }] },
  { id: 'doner', name: 'Doner / shaurma', alt: 'шаурма', emoji: '🌯', cat: 'fast', per100: { kcal: 215, p: 12, c: 20, f: 10, fibre: 1.5 },
    portions: [{ n: 'Standard', g: 300, d: true }, { n: 'Large', g: 420 }] },
  { id: 'pizza', name: 'Pizza', emoji: '🍕', cat: 'fast', per100: { kcal: 266, p: 11, c: 33, f: 10, fibre: 2.3 },
    portions: [{ n: '1 slice', g: 100 }, { n: '2 slices', g: 200, d: true }] },
  { id: 'burger', name: 'Burger', emoji: '🍔', cat: 'fast', per100: { kcal: 250, p: 13, c: 26, f: 11, fibre: 1.5 },
    portions: [{ n: '1 burger', g: 220, d: true }] },
  { id: 'fries', name: 'Fries', emoji: '🍟', cat: 'fast', per100: { kcal: 312, p: 3.4, c: 41, f: 15, fibre: 3.8 },
    portions: [{ n: 'Small', g: 100 }, { n: 'Standard', g: 150, d: true }] },
];

const FoodDB = (() => {
  const byId = (id) => FOODS.find(f => f.id === id);
  const CATS = { uz: 'Uzbek kitchen', protein: 'Protein', dairy: 'Dairy', carb: 'Grains & carbs', fruit: 'Fruit', veg: 'Vegetables', fat: 'Fats & nuts', sweet: 'Sweets', drink: 'Drinks', fast: 'Fast food' };

  function search(q) {
    const s = (q || '').trim().toLowerCase();
    if (!s) return FOODS.filter(f => f.cat === 'uz');
    return FOODS.filter(f => (f.name + ' ' + (f.alt || '') + ' ' + CATS[f.cat]).toLowerCase().includes(s));
  }

  /** Compute a log entry from food + portion index + variant index (+ custom grams). */
  function entry(food, { portionIndex = -1, variantIndex = 0, grams = null, meal = 'breakfast' } = {}) {
    const pi = portionIndex >= 0 ? portionIndex : Math.max(0, food.portions.findIndex(p => p.d));
    const portion = food.portions[pi] || food.portions[0];
    const g = grams != null ? +grams : portion.g;
    const vf = food.variants ? (food.variants[variantIndex] || food.variants[0]).f : 1;
    const k = (v) => Math.round(((v || 0) * g / 100) * vf * 10) / 10;
    return {
      foodId: food.id, meal, grams: g, portion: grams != null ? `${g} g` : portion.n,
      variant: food.variants ? (food.variants[variantIndex] || food.variants[0]).n : null,
      name: food.name + (food.variants && variantIndex > 0 ? ` (${food.variants[variantIndex].n})` : ''),
      emoji: food.emoji,
      kcal: Math.round(k(food.per100.kcal)), p: k(food.per100.p), c: k(food.per100.c), f: k(food.per100.f), fibre: k(food.per100.fibre),
    };
  }

  return { byId, search, entry, CATS, all: () => FOODS };
})();

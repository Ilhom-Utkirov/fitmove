/* ===========================================================================
 * Fetch the photography for FitMove.
 *
 *     node scripts/get-images.js            # fill in whatever is missing
 *     node scripts/get-images.js --force    # re-pick everything from scratch
 *
 * Source: the Openverse API (https://api.openverse.org), filtered to licences
 * that allow commercial use — mostly Flickr and Wikimedia Commons. No API key.
 *
 * Two rules keep the result from looking cheap, and they are the whole point of
 * this file:
 *
 *   1. RELEVANCE — a candidate is only accepted if its title or tags actually
 *      mention the thing we searched for. Without this the API happily returns
 *      a photo of sail makers for "group fitness class".
 *   2. NO REPEATS — every image is used once. Without this, the fallback query
 *      hands the same gym photo to eleven different exercises.
 *
 * If nothing relevant is found, the file is left missing on purpose. The card
 * then falls back to its emoji, which looks deliberate. A wrong photograph does
 * not.
 *
 * Attribution is written to docs/guides/image-credits.md — CC-BY requires it.
 * ======================================================================== */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const IMG = path.join(ROOT, 'assets/images');
const CACHE = path.join(__dirname, '.openverse-cache.json');
const FORCE = process.argv.includes('--force');

const cache = fs.existsSync(CACHE) ? JSON.parse(fs.readFileSync(CACHE, 'utf8')) : {};
const saveCache = () => fs.writeFileSync(CACHE, JSON.stringify(cache, null, 1));
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

/* ---------------------------------------------------------------------------
 * What each picture should show.
 *   q    — queries to try, in order
 *   must — the picture is only accepted if one of these words appears in its
 *          title or tags
 * ------------------------------------------------------------------------- */
const FOOD = ['food', 'meal', 'dish', 'plate', 'bowl', 'cooking', 'recipe'];
const GYM = ['gym', 'fitness', 'exercise', 'workout', 'training', 'weight'];

const JOBS = {
  recipes: {
    r1: { q: ['overnight oats', 'porridge oats bowl', 'oatmeal'], must: ['oat', 'porridge', 'muesli'] },
    r2: { q: ['scrambled eggs', 'egg white omelette'], must: ['egg', 'scrambl', 'omelet'] },
    r3: { q: ['avocado toast', 'avocado on bread'], must: ['avocado'] },
    r4: { q: ['banana pancakes', 'pancake stack'], must: ['pancake'] },
    r5: { q: ['grilled chicken quinoa', 'chicken rice bowl', 'roast chicken salad'],
          must: ['chicken', 'quinoa'], not: ['shrimp', 'prawn', 'taco'] },
    r6: { q: ['chickpea salad', 'tuna salad'], must: ['chickpea', 'tuna', 'salad'] },
    r7: { q: ['turkey wrap sandwich', 'tortilla wrap'], must: ['wrap', 'tortilla', 'burrito'] },
    r8: { q: ['lentil soup', 'vegetable soup'], must: ['lentil', 'soup'] },
    r9: { q: ['poke bowl', 'salmon rice bowl'], must: ['poke', 'salmon'] },
    r10: { q: ['baked salmon', 'salmon fillet vegetables'], must: ['salmon'] },
    r11: { q: ['pasta with tomato sauce', 'spaghetti bolognese'], must: ['pasta', 'spaghetti', 'noodle'] },
    r12: { q: ['beef tacos', 'tacos'], must: ['taco'] },
    r13: { q: ['tofu stir fry', 'stir fried vegetables'], must: ['tofu', 'stir'] },
    r14: { q: ['stuffed bell peppers', 'stuffed peppers'], must: ['pepper'] },
    r15: { q: ['chickpea curry', 'chana masala'], must: ['curry', 'chickpea', 'chana', 'masala'] },
    r16: { q: ['greek yogurt bowl', 'yogurt granola berries', 'yoghurt breakfast bowl'],
           must: ['yogurt', 'yoghurt'], not: ['chobani', 'store', 'shop', 'soho', 'cafe', 'factory'] },
    r17: { q: ['apple slices peanut butter', 'peanut butter apple'], must: ['apple'] },
    r18: { q: ['boiled eggs', 'hard boiled egg'], must: ['egg'] },
    r19: { q: ['roasted chickpeas', 'chickpeas snack'], must: ['chickpea'] },
    r20: { q: ['energy balls', 'protein balls snack'], must: ['ball', 'energy', 'bliss'] },
    r21: { q: ['green smoothie', 'spinach smoothie'], must: ['smoothie', 'green juice'] },
    r22: { q: ['berry smoothie', 'strawberry smoothie'], must: ['smoothie', 'berry'] },
    r23: { q: ['mango smoothie', 'mango lassi'], must: ['mango'] },
    r24: { q: ['banana smoothie', 'milkshake banana'], must: ['banana', 'milkshake'] },
    r25: { q: ['cottage cheese bowl', 'cottage cheese fruit', 'quark with fruit'],
           must: ['cottage cheese', 'quark', 'ricotta'], not: ['paneer', 'palak', 'curry', 'pizza', 'lasagna'] },
    r26: { q: ['sweet potato hash', 'roasted sweet potato'], must: ['sweet potato'] },
  },
  exercises: {
    squat_gob: { q: ['goblet squat exercise', 'kettlebell squat', 'barbell squat gym'],
                 must: ['squat'], not: ['vase', 'pottery', 'goblet cell', 'toilet'] },
    pushup: { q: ['push up exercise', 'pushup', 'press up exercise'], must: ['push', 'press-up'] },
    // "row" alone matches brown, crowd, arrow and a street of row houses
    row_seat: { q: ['seated cable row', 'rowing machine gym', 'indoor rowing machine'],
                must: ['cable row', 'seated row', 'rowing machine', 'rowing exercise', 'rower'],
                not: ['boat', 'regatta', 'river', 'row house', 'haxxored', 'ipod',
                      'hack', 'monitor', 'display', 'computer'] },
    latpull: { q: ['lat pulldown', 'pulldown exercise'], must: ['pulldown', 'pull down', 'lat'] },
    // "Bench Press" is also a pun people title photos of park benches with
    bench: { q: ['barbell bench press gym', 'bench press weightlifting', 'weight bench gym'],
             must: ['bench press', 'weight bench'],
             not: ['park', 'street', 'bus stop', 'sitting', 'garden'] },
    dl_rom: { q: ['romanian deadlift', 'deadlift'], must: ['deadlift'] },
    lunge: { q: ['lunge exercise', 'walking lunges', 'split squat exercise', 'lunge workout fitness'],
             must: ['lunge', 'split squat'], not: ['money', 'newspaper'] },
    plank: { q: ['plank exercise', 'plank position fitness', 'forearm plank workout', 'plank pose yoga'],
             must: ['plank'], not: ['wood', 'timber', 'board walk'] },
    press_sh: { q: ['shoulder press dumbbell', 'overhead press'], must: ['shoulder', 'press'] },
    hipthrust: { q: ['hip thrust', 'glute bridge exercise', 'barbell hip thrust gym', 'bridge pose yoga'],
                 must: ['hip thrust', 'glute', 'bridge pose'], not: ['river', 'suspension bridge', 'london'] },
    row_db: { q: ['dumbbell row exercise', 'bent over row', 'dumbbell back exercise', 'dumbbell workout'],
              must: ['dumbbell'], not: ['rack only', 'shop'] },
    walk: { q: ['brisk walking', 'people walking park'], must: ['walk'] },
    jj: { q: ['jumping jacks exercise', 'star jump exercise', 'jumping jacks fitness class'], must: ['jumping jack', 'star jump'], not: ['playground', 'slide', 'child', 'kid', 'boy', 'girl'] },
    // never bare "mountain" — that is a landscape, not an exercise
    mtn: { q: ['mountain climbers exercise', 'burpee exercise', 'core workout floor', 'high plank fitness class', 'bootcamp workout exercise'],
           must: ['mountain climber', 'burpee', 'core exercise', 'core workout', 'floor exercise', 'high plank', 'bootcamp', 'boot camp'],
           not: ['range', 'peak', 'summit', 'landscape', 'hiking'] },
  },
  /* placeholder — filled in below: every exercise also gets _2 and _3 photos
   * so a task can show a 3-photo demonstration sequence (docs/22). */
  programmes: {
    w1: { q: ['bodyweight training', 'home workout beginner'], must: GYM },
    w2: { q: ['hiit workout', 'interval training class'], must: GYM.concat('hiit') },
    w3: { q: ['gym machines row', 'weight machine gym', 'fitness centre machines'], must: GYM },
    w4: { q: ['bodybuilding barbell', 'weight lifting gym'], must: GYM.concat('barbell', 'lifting') },
    w5: { q: ['calisthenics park', 'pull up bar outdoor', 'bodyweight exercise outdoor'],
          must: GYM.concat('calisthenic', 'pull up'), not: ['manzanar', '1943', 'internment', 'war', 'army'] },
    w6: { q: ['runners marathon', 'jogging park runner', 'people running race'],
          must: ['runner', 'running', 'jog', 'marathon'],
          not: ['sign', 'caution', 'banner', 'medal', 'bib only'] },
    w7: { q: ['yoga class', 'stretching mat yoga'], must: ['yoga', 'stretch', 'pilates'] },
    w8: { q: ['squat rack barbell', 'powerlifting'], must: GYM.concat('barbell', 'powerlift', 'squat') },
  },
  venues: {
    g1: { q: ['gym interior', 'fitness centre interior'], must: GYM },
    g2: { q: ['pilates studio', 'yoga studio interior'], must: ['yoga', 'pilates', 'studio'] },
    g3: { q: ['free weights gym', 'dumbbell rack'], must: GYM.concat('dumbbell') },
    g4: { q: ['indoor swimming pool', 'swimming pool'], must: ['pool', 'swim'] },
    g5: { q: ['boxing gym interior', 'punching bag training', 'boxing ring gym'],
          must: ['boxing', 'punching bag', 'boxer'], not: ['box office', 'boxing day', 'cardboard'] },
    g6: { q: ['crossfit gym', 'functional fitness gym'], must: GYM.concat('crossfit') },
  },
  pages: {
    'auth-login': { q: ['athlete training gym', 'weight training gym', 'strength training athlete'], must: GYM },
    'auth-signup': { q: ['fitness training group', 'exercise class'], must: GYM },
    recipes: { q: ['fresh vegetables market', 'healthy food ingredients'], must: FOOD.concat('vegetable', 'fruit') },
    workouts: { q: ['dumbbells', 'gym equipment'], must: GYM.concat('dumbbell') },
    discover: { q: ['fitness centre interior', 'gym building'], must: GYM },
    community: { q: ['group exercise class', 'aerobics class'], must: GYM.concat('aerobic', 'class', 'group') },
    learn: { q: ['healthy vegetables', 'nutrition food'], must: FOOD.concat('vegetable', 'fruit', 'nutrition') },
    today: { q: ['morning stretching exercise', 'warm up exercise'], must: GYM.concat('stretch') },
  },
};

/* Every exercise is a task the member performs, and a task shows a 3-photo
 * demonstration sequence: <id>.jpg, <id>_2.jpg, <id>_3.jpg. The no-repeat rule
 * guarantees the three photos are different pictures of the same movement. */
for (const [id, spec] of Object.entries({ ...JOBS.exercises })) {
  if (/_\d$/.test(id)) continue;
  JOBS.exercises[id + '_2'] = spec;
  JOBS.exercises[id + '_3'] = spec;
}

/* ---------------- Openverse ---------------- */
async function search(query, attempt = 0) {
  if (cache[query]) return cache[query];
  const url = 'https://api.openverse.org/v1/images/?' + new URLSearchParams({
    q: query, license_type: 'commercial', extension: 'jpg', page_size: '20',
  });
  const res = await fetch(url, { headers: { 'User-Agent': 'FitMove/1.0 (student project)' } });
  if ((res.status === 429 || res.status === 403) && attempt < 4) {
    await sleep(6000 * (attempt + 1));
    return search(query, attempt + 1);
  }
  if (!res.ok) { console.log(`   ! search ${res.status} "${query}"`); return []; }
  const json = await res.json();
  cache[query] = (json.results || []).map(r => ({
    title: r.title || '', tags: (r.tags || []).map(t => t.name).join(' '),
    url: r.url, creator: r.creator, creator_url: r.creator_url,
    license: r.license, license_version: r.license_version, license_url: r.license_url,
    landing: r.foreign_landing_url, width: r.width, height: r.height, provider: r.provider,
  }));
  saveCache();
  await sleep(900);
  return cache[query];
}

/* Words that mean "this is not a usable photograph of the subject". Keyword
 * matching alone happily returns a *vase* for "goblet squat" and a mountain
 * range for "mountain climbers". */
const NEVER = ['vase', 'logo', 'diagram', 'chart', 'graph', 'poster', 'map', 'statue',
  'painting', 'drawing', 'cartoon', 'illustration', 'sculpture', 'coat of arms',
  'postage stamp', 'screenshot', 'book cover', 'dwelling', 'mountain range'];

const MIN_WIDTH = 620;

/** Is this picture actually of the thing we asked for, and big enough to use? */
function relevant(c, spec) {
  const hay = `${c.title} ${c.tags}`.toLowerCase();
  if (!spec.must.some(w => hay.includes(w.toLowerCase()))) return false;
  if (NEVER.some(w => hay.includes(w))) return false;
  if ((spec.not || []).some(w => hay.includes(w.toLowerCase()))) return false;
  // a tiny source image looks terrible stretched across a card or a hero
  if (c.width && c.width < MIN_WIDTH) return false;
  return true;
}

const TARGET_W = 1100;

function urlsFor(c) {
  const out = [];
  const parts = c.url.split('/');
  const name = parts.pop();
  if (c.width > TARGET_W && c.url.includes('/commons/')) {
    out.push(`${parts.join('/').replace('/commons/', '/commons/thumb/')}/${name}/${TARGET_W}px-${name}`);
  }
  out.push(c.url);
  return out;
}

async function fetchBytes(url, attempt = 0) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'FitMove/1.0 (student project; contact via repo)' },
    redirect: 'follow',
  });
  if (res.status === 429 && attempt < 3) { await sleep(3000 * (attempt + 1)); return fetchBytes(url, attempt + 1); }
  if (!res.ok) throw new Error('http ' + res.status);
  return Buffer.from(await res.arrayBuffer());
}

async function download(dest, c) {
  let last = 'no url';
  for (const url of urlsFor(c)) {
    try {
      const buf = await fetchBytes(url);
      if (buf.length < 8000 || buf[0] !== 0xff || buf[1] !== 0xd8) throw new Error('not a jpeg');
      if (buf.length > 2_500_000) throw new Error('too big');
      fs.writeFileSync(dest, buf);
      return { bytes: buf.length, hash: crypto.createHash('md5').update(buf).digest('hex') };
    } catch (e) { last = e.message; await sleep(250); }
  }
  throw new Error(last);
}

/* Which picture each card ended up with, so a partial re-run (--only) can still
 * write a complete docs/guides/image-credits.md. */
const PICKS = path.join(__dirname, '.image-picks.json');
const picks = fs.existsSync(PICKS) ? JSON.parse(fs.readFileSync(PICKS, 'utf8')) : {};

const hashOf = (file) => crypto.createHash('md5').update(fs.readFileSync(file)).digest('hex');

/* --only=exercises/squat_gob,recipes/r5 re-picks just those */
const onlyArg = process.argv.find(a => a.startsWith('--only='));
const ONLY = onlyArg ? onlyArg.slice(7).split(',').map(s => s.trim()).filter(Boolean) : [];

/* ---------------- run ---------------- */
(async () => {
  const usedUrls = new Set();       // never the same source photo twice
  const usedHashes = new Set();     // ...nor the same bytes under another name
  const missing = [];
  let ok = 0;

  if (FORCE) {
    for (const g of Object.keys(JOBS)) fs.rmSync(path.join(IMG, g), { recursive: true, force: true });
  }
  // a photo kept from an earlier run must not be handed out again
  for (const [key, p] of Object.entries(picks)) {
    if (ONLY.includes(key)) continue;
    const file = path.join(IMG, key + '.jpg');
    if (fs.existsSync(file)) { usedUrls.add(p.url); usedHashes.add(hashOf(file)); }
  }

  for (const [group, items] of Object.entries(JOBS)) {
    fs.mkdirSync(path.join(IMG, group), { recursive: true });
    console.log(`\n=== ${group} ===`);

    for (const [id, spec] of Object.entries(items)) {
      const key = `${group}/${id}`;
      const dest = path.join(IMG, group, `${id}.jpg`);
      if (ONLY.length && !ONLY.includes(key)) {
        if (fs.existsSync(dest)) ok++; else missing.push(key);
        continue;                                   // keep the file we already have
      }
      let picked = null;

      for (const query of spec.q) {
        for (const c of await search(query)) {
          if (usedUrls.has(c.url)) continue;
          if (!relevant(c, spec)) continue;
          try {
            const { bytes, hash } = await download(dest, c);
            if (usedHashes.has(hash)) { fs.rmSync(dest, { force: true }); continue; }
            if (bytes < 40_000) { fs.rmSync(dest, { force: true }); continue; }   // too low-res to look good
            usedUrls.add(c.url); usedHashes.add(hash);
            picked = { ...c, bytes };
            break;
          } catch { /* next candidate */ }
        }
        if (picked) break;
      }

      if (picked) {
        picks[key] = picked;
        console.log(`  + ${id.padEnd(12)} ${(picked.bytes / 1024).toFixed(0)}kb  ${picked.title.slice(0, 52)}`);
        ok++;
      } else {
        delete picks[key];
        fs.rmSync(dest, { force: true });
        missing.push(key);
        console.log(`  · ${id.padEnd(12)} no relevant photo — the card will use its emoji`);
      }
      await sleep(120);
    }
  }
  fs.writeFileSync(PICKS, JSON.stringify(picks, null, 1));

  const credits = Object.entries(picks)
    .filter(([key]) => fs.existsSync(path.join(IMG, key + '.jpg')))
    .map(([key, p]) => ({ group: key.split('/')[0], id: key.split('/')[1], ...p }));

  const lines = [
    '# Image credits', '',
    'Every photograph here was found through the [Openverse](https://openverse.org) API',
    '(mostly [Flickr](https://flickr.com) and [Wikimedia Commons](https://commons.wikimedia.org)),',
    'filtered to licences that permit commercial use, and fetched by `scripts/get-images.js`.',
    '',
    '**CC-BY and CC-BY-SA require the photographer to be credited — this file is that credit.**',
    'If you swap an image out, update its row here too.', '',
    `${credits.length} images.`, '',
    '| File | Photograph | Photographer | Licence |', '|---|---|---|---|',
  ];
  for (const c of credits) {
    const lic = c.license_url ? `[CC ${String(c.license).toUpperCase()}](${c.license_url})` : String(c.license).toUpperCase();
    const who = c.creator_url ? `[${c.creator}](${c.creator_url})` : (c.creator || 'Unknown');
    const title = String(c.title).replace(/[|\n]/g, ' ').slice(0, 60);
    lines.push(`| \`${c.group}/${c.id}.jpg\` | [${title}](${c.landing}) | ${who} | ${lic} |`);
  }
  fs.writeFileSync(path.join(ROOT, 'docs/guides/image-credits.md'), lines.join('\n') + '\n', 'utf8');

  console.log(`\n${ok} images, ${missing.length} left to the emoji fallback`);
  if (missing.length) console.log('  ' + missing.join(', '));
})();

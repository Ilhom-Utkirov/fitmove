/* ===== FitMove — exercise library + session templates =========================
 * Every exercise carries what a beginner actually needs: what it works, how to do it,
 * what goes wrong, an easier option, a harder option, a home option, and when NOT to do it.
 * Spec: docs/spec/04-training.md
 * ============================================================================ */

const EXERCISES = [
  { id: 'squat_gob', name: 'Goblet squat', emoji: '🏋️', muscles: ['Quads', 'Glutes', 'Core'], equip: 'Dumbbell or kettlebell', level: 'Beginner',
    how: ['Hold the weight at chest height, elbows down.', 'Feet shoulder-width, toes slightly out.', 'Sit down between your hips, chest tall.', 'Push the floor away to stand.'],
    mistakes: ['Heels lifting off the floor', 'Knees collapsing inward', 'Rounding the lower back at the bottom'],
    easier: 'Chair squat (sit and stand)', harder: 'Front squat with a barbell', home: 'Bodyweight squat holding a water bottle',
    avoid: 'Sharp knee pain, or acute lower-back injury without clearance.' },
  { id: 'pushup', name: 'Push-up', emoji: '💪', muscles: ['Chest', 'Triceps', 'Core'], equip: 'None', level: 'Beginner',
    how: ['Hands slightly wider than shoulders.', 'Body in one straight line from head to heels.', 'Lower until elbows are ~90°.', 'Press back without letting the hips sag.'],
    mistakes: ['Hips sagging or piking', 'Elbows flaring to 90° from the body', 'Half range of motion'],
    easier: 'Incline push-up against a table', harder: 'Feet-elevated or archer push-up', home: 'Already a home exercise',
    avoid: 'Wrist pain — use push-up handles or fists; shoulder impingement without clearance.' },
  { id: 'row_seat', name: 'Seated row', emoji: '🚣', muscles: ['Back', 'Biceps'], equip: 'Cable machine or band', level: 'Beginner',
    how: ['Sit tall, slight knee bend.', 'Pull the handle to your stomach, elbows close.', 'Squeeze the shoulder blades together.', 'Control the return — do not let it snap back.'],
    mistakes: ['Leaning far back to move the weight', 'Shrugging the shoulders up', 'Jerking with the lower back'],
    easier: 'Band row seated on the floor', harder: 'Single-arm dumbbell row', home: 'Towel row around a door handle',
    avoid: 'Acute lower-back pain.' },
  { id: 'latpull', name: 'Lat pulldown', emoji: '🧗', muscles: ['Back', 'Biceps'], equip: 'Machine', level: 'Beginner',
    how: ['Grip slightly wider than shoulders.', 'Chest up, small lean back.', 'Pull the bar to your collarbone.', 'Control the bar all the way up.'],
    mistakes: ['Pulling behind the neck', 'Using body swing', 'Not letting the arms fully extend'],
    easier: 'Band pulldown kneeling', harder: 'Assisted then full pull-up', home: 'Band pulldown anchored in a door',
    avoid: 'Shoulder pain overhead.' },
  { id: 'bench', name: 'Bench press', emoji: '🏋️', muscles: ['Chest', 'Triceps', 'Shoulders'], equip: 'Barbell + bench', level: 'Intermediate',
    how: ['Eyes under the bar, feet flat.', 'Shoulder blades pulled back and down.', 'Lower to mid-chest with control.', 'Press up and slightly back.'],
    mistakes: ['Bouncing the bar off the chest', 'Flaring elbows to 90°', 'Lifting the hips off the bench'],
    easier: 'Dumbbell press or machine press', harder: 'Pause bench or incline barbell', home: 'Floor press with dumbbells',
    avoid: 'Train with a spotter or in a rack. Stop on sharp shoulder pain.' },
  { id: 'dl_rom', name: 'Romanian deadlift', emoji: '🏋️', muscles: ['Hamstrings', 'Glutes', 'Back'], equip: 'Barbell or dumbbells', level: 'Intermediate',
    how: ['Soft knees, bar close to the legs.', 'Push the hips back, chest over the bar.', 'Lower until you feel the hamstrings stretch.', 'Drive the hips forward to stand.'],
    mistakes: ['Rounding the back', 'Squatting instead of hinging', 'Letting the bar drift away from the legs'],
    easier: 'Hip hinge with a dowel on the back', harder: 'Single-leg RDL', home: 'Backpack RDL',
    avoid: 'Disc injury or acute back pain without clearance.' },
  { id: 'lunge', name: 'Reverse lunge', emoji: '🦵', muscles: ['Quads', 'Glutes'], equip: 'None or dumbbells', level: 'Beginner',
    how: ['Step back and lower the back knee toward the floor.', 'Front shin roughly vertical.', 'Push through the front heel to return.'],
    mistakes: ['Front knee travelling far past the toes', 'Torso collapsing forward', 'Losing balance from a too-narrow step'],
    easier: 'Split squat holding a wall', harder: 'Walking lunge with dumbbells', home: 'Already a home exercise',
    avoid: 'Knee pain that increases rep to rep.' },
  { id: 'plank', name: 'Plank', emoji: '🧘', muscles: ['Core'], equip: 'None', level: 'Beginner',
    how: ['Elbows under shoulders.', 'Squeeze glutes and brace the stomach.', 'One straight line from head to heels.', 'Breathe — do not hold your breath.'],
    mistakes: ['Hips too high or sagging', 'Holding the breath', 'Chasing time with bad position'],
    easier: 'Plank on knees or hands on a bench', harder: 'Long-lever plank or plank with shoulder taps', home: 'Already a home exercise',
    avoid: 'Lower-back pain during the hold — regress it.' },
  { id: 'press_sh', name: 'Shoulder press', emoji: '💪', muscles: ['Shoulders', 'Triceps'], equip: 'Dumbbells or machine', level: 'Beginner',
    how: ['Start at shoulder height, elbows slightly in front.', 'Press overhead without arching the lower back.', 'Lower under control.'],
    mistakes: ['Arching the lower back', 'Pressing behind the head', 'Shrugging at the top'],
    easier: 'Seated machine press', harder: 'Standing barbell overhead press', home: 'Backpack or bottle press',
    avoid: 'Shoulder impingement — use a neutral grip or landmine press.' },
  { id: 'hipthrust', name: 'Glute bridge / hip thrust', emoji: '🍑', muscles: ['Glutes', 'Hamstrings'], equip: 'None or barbell', level: 'Beginner',
    how: ['Heels close to the hips.', 'Drive through the heels, squeeze the glutes.', 'Ribs down — do not arch the back.', 'Pause at the top.'],
    mistakes: ['Overextending the lower back', 'Pushing through the toes', 'Rushing the reps'],
    easier: 'Bodyweight glute bridge', harder: 'Barbell hip thrust or single-leg bridge', home: 'Already a home exercise', avoid: '—' },
  { id: 'row_db', name: 'Single-arm dumbbell row', emoji: '🏋️', muscles: ['Back', 'Biceps'], equip: 'Dumbbell + bench', level: 'Beginner',
    how: ['Hand and knee on the bench, back flat.', 'Pull the dumbbell to your hip.', 'Lower fully to stretch the lat.'],
    mistakes: ['Twisting the torso to lift heavier', 'Pulling with the arm only', 'Rounded back'],
    easier: 'Band row', harder: 'Chest-supported row', home: 'Backpack row on a chair', avoid: 'Acute back pain.' },
  { id: 'walk', name: 'Brisk walk', emoji: '🚶', muscles: ['Heart', 'Legs'], equip: 'Shoes', level: 'Beginner',
    how: ['Pace where you can talk but not sing.', 'Start with 15–20 minutes.', 'Add 5 minutes per week.'],
    mistakes: ['Going too hard on day one', 'Only walking at the weekend'],
    easier: '10-minute walk after each meal', harder: 'Add an incline or a weighted vest', home: 'Steps at home or in the yard', avoid: '—' },
  { id: 'jj', name: 'Jumping jacks', emoji: '⭐', muscles: ['Heart', 'Full body'], equip: 'None', level: 'Beginner',
    how: ['Jump the feet out while the arms go overhead.', 'Land softly, knees soft.', 'Keep a steady rhythm.'],
    mistakes: ['Landing stiff-legged', 'Going so fast the form breaks'],
    easier: 'Step-out jacks (no jump)', harder: 'Star jumps', home: 'Already a home exercise',
    avoid: 'Knee or ankle pain, pregnancy without clearance — use the step version.' },
  { id: 'mtn', name: 'Mountain climbers', emoji: '⛰️', muscles: ['Core', 'Heart'], equip: 'None', level: 'Beginner',
    how: ['Strong plank position.', 'Drive one knee toward the chest.', 'Alternate at a controlled speed.'],
    mistakes: ['Hips bouncing up and down', 'Hands drifting forward'],
    easier: 'Slow knee drives from a table', harder: 'Cross-body climbers', home: 'Already a home exercise', avoid: 'Wrist pain.' },
];

/* Session templates for the workout logger — a programme day resolves to one of these. */
const SESSIONS = {
  w1: [
    { title: 'Full Body A', items: [{ ex: 'squat_gob', sets: 3, reps: '10–12', rest: 75 }, { ex: 'pushup', sets: 3, reps: '6–10', rest: 60 }, { ex: 'row_db', sets: 3, reps: '10–12', rest: 60 }, { ex: 'hipthrust', sets: 3, reps: '12–15', rest: 45 }, { ex: 'plank', sets: 3, reps: '20–40 s', rest: 45 }] },
    { title: 'Full Body B', items: [{ ex: 'lunge', sets: 3, reps: '8–10 each', rest: 75 }, { ex: 'press_sh', sets: 3, reps: '8–12', rest: 60 }, { ex: 'latpull', sets: 3, reps: '10–12', rest: 60 }, { ex: 'plank', sets: 3, reps: '20–40 s', rest: 45 }] },
    { title: 'Full Body C', items: [{ ex: 'squat_gob', sets: 3, reps: '10–12', rest: 75 }, { ex: 'row_seat', sets: 3, reps: '10–12', rest: 60 }, { ex: 'pushup', sets: 3, reps: '6–10', rest: 60 }, { ex: 'walk', sets: 1, reps: '15 min', rest: 0 }] },
  ],
  w2: [
    { title: 'HIIT circuit', items: [{ ex: 'jj', sets: 4, reps: '40 s', rest: 20 }, { ex: 'squat_gob', sets: 4, reps: '40 s', rest: 20 }, { ex: 'mtn', sets: 4, reps: '40 s', rest: 20 }, { ex: 'lunge', sets: 4, reps: '40 s', rest: 20 }] },
  ],
  w3: [
    { title: 'Gym full body', items: [{ ex: 'squat_gob', sets: 3, reps: '12', rest: 90 }, { ex: 'latpull', sets: 3, reps: '12', rest: 75 }, { ex: 'bench', sets: 3, reps: '10', rest: 90 }, { ex: 'row_seat', sets: 3, reps: '12', rest: 75 }, { ex: 'plank', sets: 3, reps: '30 s', rest: 45 }] },
  ],
  w4: [
    { title: 'Push', items: [{ ex: 'bench', sets: 4, reps: '8', rest: 120 }, { ex: 'press_sh', sets: 3, reps: '10', rest: 90 }, { ex: 'pushup', sets: 3, reps: 'max', rest: 60 }] },
    { title: 'Pull', items: [{ ex: 'dl_rom', sets: 4, reps: '8', rest: 120 }, { ex: 'latpull', sets: 4, reps: '10', rest: 90 }, { ex: 'row_db', sets: 3, reps: '10', rest: 75 }] },
    { title: 'Legs', items: [{ ex: 'squat_gob', sets: 4, reps: '8', rest: 120 }, { ex: 'dl_rom', sets: 3, reps: '10', rest: 90 }, { ex: 'lunge', sets: 3, reps: '10 each', rest: 75 }] },
  ],
};

const ExDB = {
  byId: (id) => EXERCISES.find(e => e.id === id),
  all: () => EXERCISES,
  /** Sessions for a programme; falls back to the beginner full-body rotation. */
  sessions: (programmeId) => SESSIONS[programmeId] || SESSIONS.w1,
  sessionFor(programmeId, dateKey) {
    const list = ExDB.sessions(programmeId);
    const days = Store.data.plan.trainingDays;
    const idx = Math.max(0, days.indexOf(D.dow(dateKey)));
    return list[idx % list.length];
  },
};

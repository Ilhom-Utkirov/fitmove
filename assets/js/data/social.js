/* ===== FitMove — community seed data: feed, groups, challenges, leaderboard =====
 * Leaderboards rank CONSISTENCY, never kilograms lost or lowest calories.
 * Spec: docs/spec/06-community-challenges.md
 * ============================================================================ */

const GROUPS = [
  { id: 'gr1', name: 'Yunusobod beginners', emoji: '🌱', kind: 'District', members: 412, women: false, desc: 'Local group for anyone in their first three months. No judgement, no jargon.' },
  { id: 'gr2', name: 'Women only — Tashkent', emoji: '👩', kind: 'Women-only', members: 856, women: true, desc: 'Private group. Posts are not visible outside the group.' },
  { id: 'gr3', name: 'Morning walkers', emoji: '🚶', kind: 'Walking', members: 623, women: false, desc: '8,000 steps before work. Post your route, find someone near you.' },
  { id: 'gr4', name: 'Couch to 5K — spring cohort', emoji: '🏃', kind: 'Running', members: 188, women: false, desc: 'Nine weeks, three runs a week, one finish line.' },
  { id: 'gr5', name: 'Chilonzor gym crew', emoji: '🏋️', kind: 'Gym', members: 274, women: false, desc: 'Lifters around Chilonzor. Spotters, technique feedback, training partners.' },
  { id: 'gr6', name: 'Office desk squad', emoji: '💼', kind: 'Workplace', members: 331, women: false, desc: 'Mobility, walking breaks and 20-minute sessions for desk workers.' },
];

const POSTS = [
  { id: 'p1', author: 'Dilnoza R.', av: '🙂', group: 'Yunusobod beginners', when: '2 h ago', type: 'Accountability',
    body: 'Day 40. I have not missed a Monday since I started. Weight is down but honestly the bigger thing is that stairs at work stopped being a problem.', likes: 47, comments: 12 },
  { id: 'p2', author: 'Sardor K.', av: '💪', group: 'Chilonzor gym crew', when: '5 h ago', type: 'Question',
    body: 'My lower back gets tight after squats. Coach told me to slow down the descent and reduce the weight for two weeks. Anyone else fixed this?', likes: 18, comments: 21 },
  { id: 'p3', author: 'Malika T.', av: '🌸', group: 'Women only — Tashkent', when: 'Yesterday', type: 'Transformation',
    body: 'Twelve weeks of walking and three sessions a week. I am not posting numbers — I am posting that I slept properly for the first time in a year.', likes: 132, comments: 34, photos: true },
  { id: 'p4', author: 'Jasur B.', av: '🏃', group: 'Couch to 5K — spring cohort', when: 'Yesterday', type: 'Milestone',
    body: 'Week 6 done. Ran 20 minutes without stopping. In March I could not do four.', likes: 88, comments: 15 },
  { id: 'p5', author: 'Nodira A.', av: '🥗', group: 'Yunusobod beginners', when: '2 days ago', type: 'Tip',
    body: 'Logging osh honestly changed everything for me. I was guessing "one portion" and it was closer to a large one. No guilt — just better information.', likes: 64, comments: 9 },
  { id: 'p6', author: 'Team Yunusobod', av: '🏆', group: 'Morning walkers', when: '2 days ago', type: 'Challenge',
    body: 'District challenge update: we are 2nd with 4.1 million steps. Chilonzor is 180k ahead. Two weeks left.', likes: 96, comments: 27 },
];

const CHALLENGES = [
  { id: 'ch1', title: '10,000 steps for 30 days', emoji: '👟', metric: 'steps', team: false, days: 30, joined: 1284,
    reward: 'FitMove badge + free class at a partner studio', sponsor: 'Olympus Fitness', progress: 62,
    rules: 'Steps count from the app or a connected health app. Manual entries above 25,000 are reviewed.' },
  { id: 'ch2', title: 'Three workouts a week', emoji: '🏋️', metric: 'workouts', team: false, days: 28, joined: 903,
    reward: 'Coach consultation (30 min)', sponsor: 'FitMove', progress: 0,
    rules: 'A workout counts when at least 60% of the planned sets are logged.' },
  { id: 'ch3', title: 'Tashkent district challenge', emoji: '🏙️', metric: 'team steps', team: true, days: 21, joined: 3160,
    reward: 'Winning district gets a community event + sponsor prizes', sponsor: 'AquaLife', progress: 48,
    rules: 'Team totals are averaged per active member so small districts are not penalised.' },
  { id: 'ch4', title: 'No sugary drinks', emoji: '🥤', metric: 'habit', team: false, days: 21, joined: 741,
    reward: 'Healthy meal voucher', sponsor: 'Partner café', progress: 0,
    rules: 'Self-reported daily. Honesty over perfection — one slip does not remove you.' },
  { id: 'ch5', title: 'Family walking month', emoji: '👨‍👩‍👧', metric: 'team steps', team: true, days: 30, joined: 512,
    reward: 'Family event tickets', sponsor: 'Ecopark', progress: 0,
    rules: 'Up to 5 household members per team.' },
  { id: 'ch6', title: 'Sleep consistency', emoji: '😴', metric: 'habit', team: false, days: 14, joined: 388,
    reward: '150 FitPoints', sponsor: 'FitMove', progress: 0,
    rules: 'Log a sleep time within a 60-minute window for 14 nights.' },
];

/* Leaderboard: consistency points only. Never kilograms, never calories. */
const LEADERBOARD = [
  { name: 'Dilnoza R.', av: '🙂', pts: 1860, streak: 41, workouts: 22 },
  { name: 'Jasur B.', av: '🏃', pts: 1720, streak: 38, workouts: 24 },
  { name: 'Malika T.', av: '🌸', pts: 1590, streak: 35, workouts: 19 },
  { name: 'YOU', av: '⭐', pts: 0, streak: 0, workouts: 0, me: true },
  { name: 'Sardor K.', av: '💪', pts: 1180, streak: 21, workouts: 20 },
  { name: 'Nodira A.', av: '🥗', pts: 1050, streak: 26, workouts: 14 },
  { name: 'Bekzod U.', av: '⚽', pts: 980, streak: 18, workouts: 17 },
];

const BUDDIES = [
  { name: 'Otabek Y.', av: '🧗', district: 'Yunusobod', goal: 'Fat loss', level: 'Beginner', times: 'Mornings', match: 92 },
  { name: 'Kamola S.', av: '🚶', district: 'Yunusobod', goal: 'Habits', level: 'Beginner', times: 'Evenings', match: 88 },
  { name: 'Ilhom N.', av: '🏋️', district: 'Chilonzor', goal: 'Muscle gain', level: 'Intermediate', times: 'Evenings', match: 74 },
];

/* Coach messages shown in the member app (demo thread). */
const COACH_THREAD = [
  { from: 'coach', when: '3 days ago', text: 'Nice work on the Monday session — your goblet squat went up 2 kg and reps held. Keep the tempo slow on the way down.' },
  { from: 'me', when: '3 days ago', text: 'Thanks! Back felt fine this time.' },
  { from: 'coach', when: 'Yesterday', text: 'Your logging dipped at the weekend. That is normal — no need to compensate. Just log Saturday as accurately as you can next week so we can see the real picture before we change anything.' },
];

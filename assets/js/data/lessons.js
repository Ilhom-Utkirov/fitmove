/* ===== FitMove — education: tracks & lessons =================================
 * Every lesson has the same nine parts (docs/spec/07-education.md):
 * explanation · why it matters · myth vs fact · action · quiz · related habit ·
 * sources · medical-review status · last-reviewed date.
 * A lesson without a review status does not publish.
 * ============================================================================ */

const TRACKS = [
  { id: 't1', title: 'Fat-loss foundations', emoji: '🔥', desc: 'Energy balance, pace, protein, portions and the things that actually stall progress.' },
  { id: 't2', title: 'Exercise foundations', emoji: '🏋️', desc: 'Strength, cardio, progressive overload, recovery and beginner mistakes.' },
  { id: 't3', title: 'Sleep & recovery', emoji: '😴', desc: 'Why sleep is a training variable, and how stress shows up in your results.' },
  { id: 't4', title: 'Hormones & health', emoji: '🧬', desc: 'What hormones do, what they do not do, and when to see a doctor instead of an app.' },
  { id: 't5', title: 'Behaviour', emoji: '🧠', desc: 'Systems beat motivation. Emotional eating, environment, relapse and habits.' },
];

const LESSONS = [
  { id: 'l1', track: 't1', title: 'Energy balance without the maths', min: 3,
    body: 'Your body uses energy every day — to breathe, to think, to move, to digest. If you eat less energy than you use, your body covers the gap from its stores, and over weeks that shows up as weight loss. If you eat more, you store the surplus. That is the whole mechanism.\n\nWhat makes it feel complicated is that the numbers move. Your daily burn changes with activity, food changes with portions, and the scale moves with water, salt and sleep. That is why FitMove looks at your <b>trend</b> over weeks, not any single day.',
    why: 'If you understand this, you stop chasing miracle foods and start looking at the two things that actually move: how much you eat, and how much you move.',
    myth: 'Some foods burn more calories than they contain.', fact: 'No food has a meaningful negative calorie balance. Some foods are more filling per calorie — that is the real advantage.',
    action: 'Log everything you eat today, including drinks and the oil in cooking. Just observe — do not change anything yet.',
    habit: 'Log 5 days this week', quiz: { q: 'Your weight jumped 1.2 kg overnight. What is the most likely explanation?', o: ['You gained 1.2 kg of fat', 'Water, food weight and salt', 'Your metabolism broke'], a: 1, why: 'A kilogram of fat is roughly 7,700 kcal — you cannot gain it overnight. Day-to-day swings are water and gut content.' },
    sources: ['Hall KD et al., energy balance reviews', 'NIH Body Weight Planner'], review: 'Reviewed by a registered dietitian', reviewed: '2026-04-18' },

  { id: 'l2', track: 't1', title: 'A healthy pace of weight loss', min: 3,
    body: 'A sustainable rate is roughly <b>0.5–1% of bodyweight per week</b>. For most people that is 0.4–0.8 kg. Faster is possible, but the faster you go the more of the loss comes from muscle and the harder it is to hold.\n\nA slower plan also survives real life: a wedding, a to\'y, Ramadan, exam week. A plan you can pause and restart beats a plan that collapses.',
    why: 'Most people who regain weight did not fail at losing it — they failed at a pace nobody could maintain.',
    myth: 'Losing faster means you are more disciplined.', fact: 'Losing faster mostly means a bigger deficit, more hunger, and more muscle lost. Discipline is showing up for month three.',
    action: 'Check your plan\'s weekly target. If it is above 1% of your bodyweight, lower it.',
    habit: 'Weigh in 3+ mornings a week', quiz: { q: 'You weigh 90 kg. What weekly loss is sustainable?', o: ['0.4–0.9 kg', '2–3 kg', 'As much as possible'], a: 0, why: '0.5–1% of 90 kg is 0.45–0.9 kg per week.' },
    sources: ['Academy of Nutrition and Dietetics position papers'], review: 'Reviewed by a registered dietitian', reviewed: '2026-04-18' },

  { id: 'l3', track: 't1', title: 'Protein: the one macro to get right', min: 4,
    body: 'Protein does three useful things at once: it keeps you full, it protects muscle while you lose fat, and it costs your body more energy to digest than carbs or fat.\n\nAim for roughly <b>1.6–2.0 g per kg of bodyweight</b>. Spread it across the day rather than eating it all at dinner. In the local kitchen the easy wins are qatiq, suzma, tvorog, eggs, chicken, fish and lentils.',
    why: 'Two people eating the same calories will have very different hunger and very different body composition if one eats half the protein.',
    myth: 'High protein damages healthy kidneys.', fact: 'In people with healthy kidneys, higher protein intakes have not been shown to cause damage. Existing kidney disease is a different situation — that needs a doctor.',
    action: 'Add one protein source to breakfast today. A glass of qatiq or two eggs is enough.',
    habit: 'Hit your protein target 5 days this week', quiz: { q: 'You weigh 80 kg and want to lose fat. Roughly how much protein per day?', o: ['40–50 g', '130–160 g', '300 g'], a: 1, why: '1.6–2.0 g/kg × 80 kg ≈ 130–160 g.' },
    sources: ['Morton RW et al., 2018 meta-analysis', 'ISSN position stand on protein'], review: 'Reviewed by a registered dietitian', reviewed: '2026-04-18' },

  { id: 'l4', track: 't1', title: 'Portions: osh, non and the real problem', min: 3,
    body: 'Most people do not overeat because of one bad food. They overeat because portions drift. A plate of osh can be 500 kcal or 900 kcal depending on the oil, the rice and the size of the plate — and both are called "one portion".\n\nYou do not have to stop eating osh. You have to know which osh you ate. That is why FitMove asks you for a small, standard or large serving, and whether it was homemade or from a restaurant.',
    why: 'Precision on the foods you eat weekly is worth more than accuracy on the foods you eat twice a year.',
    myth: 'Traditional food makes you fat.', fact: 'Amount and oil make the difference. Osh with a salad and a smaller portion fits most plans.',
    action: 'Next time you eat osh, log the portion size honestly — and add achichuk salad to the plate.',
    habit: 'Log one traditional meal accurately', quiz: { q: 'Which change lowers the calories of a plate of osh the most?', o: ['Eating it slowly', 'A smaller portion and less oil', 'Drinking tea after'], a: 1, why: 'Portion and cooking fat dominate. Everything else is noise.' },
    sources: ['FitMove local food database methodology'], review: 'Reviewed by a registered dietitian', reviewed: '2026-05-02' },

  { id: 'l5', track: 't2', title: 'Progressive overload in plain language', min: 3,
    body: 'Muscles adapt to what you ask of them. If you ask the same thing every week, there is no reason to change. Progressive overload just means asking for slightly more over time: one more rep, a little more weight, better control, or less rest.\n\nYou do not need to add weight every session. Over a month is enough.',
    why: 'This is the difference between training for a year and getting stronger, and training for a year and staying the same.',
    myth: 'You must feel sore to have trained well.', fact: 'Soreness mostly tracks novelty, not quality. Progress tracks the numbers in your log.',
    action: 'Look at your last session. Add one rep to your first exercise today.',
    habit: 'Log every set you train', quiz: { q: 'Which is NOT progressive overload?', o: ['Adding a rep', 'Adding weight', 'Training while more tired'], a: 2, why: 'Fatigue is not a training variable you progress. Load, reps and quality are.' },
    sources: ['ACSM resistance training guidelines'], review: 'Reviewed by a certified strength coach', reviewed: '2026-03-30' },

  { id: 'l6', track: 't2', title: 'Beginner mistakes that cost months', min: 4,
    body: 'The five that matter: training six days in week one and quitting in week three; changing the programme every week; skipping the warm-up; chasing soreness; and never writing anything down.\n\nA boring programme done for twelve weeks beats a perfect programme done for two.',
    why: 'Nearly everyone who quits in the first two months quits for one of these five reasons — all of them are avoidable.',
    myth: 'More sessions always means faster results.', fact: 'Recovery is where adaptation happens. Three good sessions beat six exhausted ones.',
    action: 'Commit to your current programme for four more weeks before changing anything.',
    habit: 'Three sessions this week', quiz: { q: 'Your programme feels too easy in week 2. What should you do?', o: ['Switch programmes', 'Add load or reps and keep the programme', 'Train every day'], a: 1, why: 'Progress the load, not the plan.' },
    sources: ['ACSM guidelines', 'FitMove coach panel'], review: 'Reviewed by a certified strength coach', reviewed: '2026-03-30' },

  { id: 'l7', track: 't3', title: 'Why poor sleep makes you hungrier tomorrow', min: 3,
    body: 'After a short night, appetite signalling shifts: hunger tends to go up, fullness tends to arrive later, and cravings skew toward quick energy. On top of that you move less during the day without noticing.\n\nThe practical result: the same plan feels much harder after four nights of five hours\' sleep. Nothing is wrong with you.',
    why: 'If you keep "failing" on Thursdays, look at Monday to Wednesday\'s sleep before you look at your willpower.',
    myth: 'You can train hard enough to out-run bad sleep.', fact: 'Sleep debt reduces performance, recovery and appetite control. Training harder makes it worse, not better.',
    action: 'Pick a fixed wake-up time for the next 7 days — it is easier to control than bedtime.',
    habit: 'Sleep 7+ hours, 5 nights this week', quiz: { q: 'You slept 5 hours and feel very hungry. What is the best response?', o: ['Cut calories to compensate', 'Keep protein high, prioritise sleep tonight', 'Skip the meal'], a: 1, why: 'Cutting further increases the pressure. Fix the input that caused it.' },
    sources: ['Spiegel K et al., sleep and appetite regulation', 'Sleep Foundation reviews'], review: 'Reviewed by a physician', reviewed: '2026-05-11' },

  { id: 'l8', track: 't3', title: 'Stress, recovery and the deload week', min: 3,
    body: 'Training is a stress you apply on purpose. Work, exams, family and poor sleep are stresses you do not choose. Your body does not keep separate accounts.\n\nWhen life stress is high, reduce training volume rather than skipping training entirely. Two easy sessions keep the habit alive; zero sessions break it.',
    why: 'Most people stop training in their hardest month — exactly when the habit is worth the most.',
    myth: 'Rest days slow your progress.', fact: 'Adaptation happens during recovery. Planned rest is part of the programme.',
    action: 'If this week is heavy, cut your sets by a third instead of cancelling.',
    habit: 'One planned recovery day', quiz: { q: 'It is exam week and you are exhausted. Best option?', o: ['Skip the whole week', 'Two shorter, lighter sessions', 'Train harder to relieve stress'], a: 1, why: 'Keep the habit, lower the dose.' },
    sources: ['ACSM recovery guidance'], review: 'Reviewed by a certified strength coach', reviewed: '2026-03-30' },

  { id: 'l9', track: 't4', title: 'Cortisol: what an app can and cannot tell you', min: 4,
    warning: true,
    body: 'Cortisol is a hormone that follows a daily rhythm — higher in the morning, lower at night. It rises with stress, exercise and illness, and that is normal, not a disease.\n\nStress, poor sleep and very aggressive dieting can make training and appetite harder to manage. Managing sleep, training load and food consistency is genuinely useful. But that is stress management — it is not a cortisol diagnosis.',
    why: 'There is a lot of content online selling "cortisol belly" and detox programmes. Knowing what is actually measurable protects your money and your health.',
    myth: '"Cortisol face" or belly fat proves your cortisol is high.', fact: 'Body shape cannot diagnose a hormone. Cortisol disorders are diagnosed with blood, urine or saliva tests ordered by a doctor.',
    action: 'If you are worried about a hormonal problem, write down your symptoms and book a doctor — not a supplement.',
    habit: 'A consistent wind-down routine', quiz: { q: 'Can FitMove tell you your cortisol is high?', o: ['Yes, from your waist measurement', 'Yes, from your photos', 'No — that requires clinical testing'], a: 2, why: 'Correct. No app can diagnose this, and any that claims to is wrong.' },
    sources: ['Endocrine Society clinical practice guidelines on Cushing\'s syndrome'], review: 'Reviewed by a physician', reviewed: '2026-05-11' },

  { id: 'l10', track: 't4', title: 'Appetite hormones and why "just eat less" fails', min: 3,
    body: 'Hunger is regulated, not chosen. Signals from the stomach, gut and fat tissue tell the brain how much energy is available. When you lose weight, those signals push back — hunger rises, and that is a normal biological response, not weakness.\n\nWhat helps: enough protein, enough fibre, enough sleep, and a deficit that is moderate rather than extreme.',
    why: 'Understanding this removes shame, and shame is what makes people quit.',
    myth: 'Hunger during dieting means it is working.', fact: 'Some hunger is expected; constant, distracting hunger usually means the deficit is too large.',
    action: 'Add a high-fibre food and 25 g of protein to the meal where you struggle most.',
    habit: 'Fibre target 5 days this week', quiz: { q: 'You are constantly hungry on your plan. Best first step?', o: ['Push through', 'Check protein, fibre, sleep and deficit size', 'Cut carbs to zero'], a: 1, why: 'Fix the inputs before adding restriction.' },
    sources: ['Sumithran P et al., long-term hormonal adaptation'], review: 'Reviewed by a physician', reviewed: '2026-05-11' },

  { id: 'l11', track: 't5', title: 'Systems beat motivation', min: 3,
    body: 'Motivation is a feeling; it arrives and it leaves. A system is what you do when it has left. "Train Monday, Wednesday, Friday at 19:00" is a system. "Train more" is a wish.\n\nMake the good option the easy option: bag packed the night before, gym on the route home, protein already cooked.',
    why: 'Every long-term result you have seen came from a system, not from a burst of enthusiasm.',
    myth: 'You need to feel ready.', fact: 'Action usually comes before motivation, not after it.',
    action: 'Choose your three training times for next week and put them in your calendar now.',
    habit: 'Same training times every week', quiz: { q: 'Which is a system?', o: ['"I will eat healthier"', '"I cook chicken and rice on Sunday for 3 lunches"', '"I want to lose 10 kg"'], a: 1, why: 'A system specifies the behaviour, the time and the trigger.' },
    sources: ['Behaviour-change literature: implementation intentions (Gollwitzer)'], review: 'Reviewed by a behavioural-health specialist', reviewed: '2026-02-20' },

  { id: 'l12', track: 't5', title: 'Getting back after you slip', min: 3,
    body: 'Everyone slips. The difference between people who succeed and people who restart every January is not the slip — it is the time between the slip and the next normal meal.\n\nOne heavy meal is a rounding error across a week. A week of "I already ruined it" is what actually changes the outcome.',
    why: 'Relapse recovery is the single most trainable skill in weight management.',
    myth: 'You must compensate the next day by eating much less.', fact: 'Compensating usually triggers the next binge. Return to normal, not to punishment.',
    action: 'Write your own two-line comeback plan now, before you need it.',
    habit: 'Never miss twice in a row', quiz: { q: 'You ate far over target at a to\'y. Best next step?', o: ['Fast the next day', 'Eat your normal planned breakfast', 'Do two hours of cardio'], a: 1, why: 'Return to the plan. Do not punish.' },
    sources: ['Relapse prevention models (Marlatt & Gordon)'], review: 'Reviewed by a behavioural-health specialist', reviewed: '2026-02-20' },
];

const LessonDB = {
  byTrack: (t) => LESSONS.filter(l => l.track === t),
  byId: (id) => LESSONS.find(l => l.id === id),
  /** One contextual lesson for the Today card — picks the first unfinished one. */
  daily() {
    const done = Store.data.logs.lessons;
    const h = Calc.habits();
    if (h.sleep && h.sleep < 6.5 && !done.includes('l7')) return LessonDB.byId('l7');
    if (Calc.weeklyRate() > -0.05 && Store.data.profile.goal === 'fatloss' && !done.includes('l2')) return LessonDB.byId('l2');
    return LESSONS.find(l => !done.includes(l.id)) || LESSONS[0];
  },
};

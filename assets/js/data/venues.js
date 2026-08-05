/* ===== FitMove — Discover data: gyms, coaches, nutritionists, classes, events ====
 * Curated-listing model for the pilot: verified information + "Request trial" leads.
 * No live booking until gyms pay or share commission.  Spec: docs/spec/05-discover-marketplace.md
 * Demo listings for Tashkent — replace with real partner records.
 * ============================================================================ */

const VENUES = [
  { id: 'g1', name: 'Olympus Fitness', emoji: '🏋️', district: 'Yunusobod', rating: 4.7, reviews: 214, priceFrom: 390000,
    x: 34, y: 28, verified: true, sponsored: false, trial: 'Free 1-day pass',
    activities: ['Gym', 'Cross-training', 'Sauna'], audience: ['Mixed'],
    facilities: ['Parking', 'Shower', 'Locker', 'Sauna'], hours: '06:00 – 24:00', open24: false,
    equipment: ['Free weights to 60 kg', 'Squat racks ×4', 'Cardio zone', 'Cable machines'],
    trainers: ['Rustam A. (UZ/RU)', 'Kamila S. (UZ/RU/EN)'],
    timetable: [{ t: '07:00', c: 'Cross-training' }, { t: '18:00', c: 'Full-body group' }, { t: '20:00', c: 'Cross-training' }],
    packages: [{ n: 'Day pass', p: 45000 }, { n: 'Monthly', p: 390000 }, { n: '6 months', p: 1900000 }],
    busy: [2, 3, 5, 6, 4, 7, 9, 8, 5, 3], cancel: 'Free cancellation up to 4 h before a booked class.' },

  { id: 'g2', name: 'Aura Studio (women only)', emoji: '🧘', district: 'Mirzo Ulug\'bek', rating: 4.9, reviews: 168, priceFrom: 340000,
    x: 62, y: 44, verified: true, sponsored: true, trial: 'First class free',
    activities: ['Yoga', 'Pilates', 'Dance', 'Gym'], audience: ['Women-only'],
    facilities: ['Shower', 'Locker', 'Child-friendly'], hours: '08:00 – 22:00', open24: false,
    equipment: ['Reformer ×6', 'Mats', 'Light dumbbells', 'Cardio'],
    trainers: ['Nilufar T. (UZ/RU)', 'Dilnoza M. (UZ)'],
    timetable: [{ t: '09:00', c: 'Pilates' }, { t: '11:00', c: 'Prenatal yoga' }, { t: '19:00', c: 'Dance fit' }],
    packages: [{ n: 'Single class', p: 60000 }, { n: '8 classes', p: 400000 }, { n: 'Monthly unlimited', p: 690000 }],
    busy: [1, 4, 6, 5, 3, 4, 8, 9, 6, 2], cancel: 'Cancel up to 12 h before for a full credit.' },

  { id: 'g3', name: 'Iron House 24/7', emoji: '💪', district: 'Chilonzor', rating: 4.4, reviews: 302, priceFrom: 290000,
    x: 20, y: 66, verified: true, sponsored: false, trial: '3-day trial — 30 000 so\'m',
    activities: ['Gym', 'Boxing', 'MMA'], audience: ['Mixed', 'Men-only hours'],
    facilities: ['Parking', 'Shower', 'Locker'], hours: 'Open 24 hours', open24: true,
    equipment: ['Powerlifting platform', 'Dumbbells to 70 kg', 'Boxing ring', 'Bags'],
    trainers: ['Sardor K. (UZ/RU)', 'Javlon B. (UZ)'],
    timetable: [{ t: '07:00', c: 'Boxing basics' }, { t: '19:00', c: 'MMA' }, { t: '21:00', c: 'Strength club' }],
    packages: [{ n: 'Day pass', p: 35000 }, { n: 'Monthly', p: 290000 }, { n: 'Year', p: 2600000 }],
    busy: [3, 2, 4, 5, 6, 7, 9, 9, 7, 5], cancel: 'No booking required for open gym.' },

  { id: 'g4', name: 'AquaLife Pool & Fitness', emoji: '🏊', district: 'Shayxontohur', rating: 4.6, reviews: 121, priceFrom: 520000,
    x: 46, y: 72, verified: true, sponsored: false, trial: 'Trial swim 50 000 so\'m',
    activities: ['Swimming', 'Gym', 'Aqua aerobics'], audience: ['Mixed', 'Women-only sessions'],
    facilities: ['Parking', 'Shower', 'Locker', 'Sauna', 'Child-friendly', 'Accessibility'], hours: '07:00 – 23:00', open24: false,
    equipment: ['25 m pool ×6 lanes', 'Kids pool', 'Cardio zone'],
    trainers: ['Aziza R. (UZ/RU)', 'Timur N. (RU/EN)'],
    timetable: [{ t: '08:00', c: 'Adult swim school' }, { t: '17:00', c: 'Kids swimming' }, { t: '19:30', c: 'Aqua aerobics' }],
    packages: [{ n: 'Single swim', p: 70000 }, { n: 'Monthly 12 visits', p: 520000 }],
    busy: [2, 3, 4, 4, 5, 6, 8, 7, 5, 3], cancel: 'Cancel a lesson up to 24 h before.' },

  { id: 'g5', name: 'Yashnobod Sport Complex', emoji: '⚽', district: 'Yashnobod', rating: 4.2, reviews: 87, priceFrom: 180000,
    x: 76, y: 24, verified: false, sponsored: false, trial: 'Free tour',
    activities: ['Football', 'Gym', 'Cross-training'], audience: ['Mixed', 'Child-friendly'],
    facilities: ['Parking', 'Shower', 'Locker'], hours: '08:00 – 22:00', open24: false,
    equipment: ['Artificial pitch ×2', 'Basic gym', 'Running track'],
    trainers: ['Bekzod U. (UZ)'],
    timetable: [{ t: '18:00', c: 'Amateur football' }, { t: '20:00', c: 'Football (women)' }],
    packages: [{ n: 'Pitch hour', p: 180000 }, { n: 'Gym monthly', p: 210000 }],
    busy: [1, 1, 2, 3, 4, 6, 9, 8, 6, 4], cancel: 'Pitch bookings cancel free 24 h before.' },

  { id: 'g6', name: 'Chimgan Trail Club', emoji: '⛰️', district: 'Outdoor', rating: 4.8, reviews: 64, priceFrom: 0,
    x: 88, y: 58, verified: true, sponsored: false, trial: 'First group hike free',
    activities: ['Hiking', 'Cross-training'], audience: ['Mixed', 'Family'],
    facilities: ['Meeting point', 'Guide'], hours: 'Weekends', open24: false,
    equipment: ['Guided routes', 'Beginner and advanced groups'],
    trainers: ['Otabek Y. (UZ/RU/EN)'],
    timetable: [{ t: 'Sat 07:00', c: 'Beldersay beginner hike' }, { t: 'Sun 06:30', c: 'Chimgan summit' }],
    packages: [{ n: 'Group hike', p: 120000 }, { n: 'Season pass', p: 900000 }],
    busy: [0, 0, 0, 0, 1, 2, 3, 6, 9, 7], cancel: 'Weather cancellations refunded in full.' },
];

const COACHES = [
  { id: 'i1', name: 'Kamila Saidova', emoji: '👩‍🏫', role: 'coach', speciality: 'Fat loss · Beginners', langs: ['Uzbek', 'Russian', 'English'],
    years: 6, rating: 4.9, clients: 34, price: 690000, online: true, verified: true, district: 'Yunusobod',
    bio: 'Works with complete beginners and desk-job clients. Habit-first, no extreme diets.' },
  { id: 'i2', name: 'Rustam Aliyev', emoji: '🧑‍🏫', role: 'coach', speciality: 'Strength · Muscle gain', langs: ['Uzbek', 'Russian'],
    years: 9, rating: 4.8, clients: 28, price: 850000, online: true, verified: true, district: 'Chilonzor',
    bio: 'Powerlifting background. Technique-obsessed, works well with intermediate lifters.' },
  { id: 'i3', name: 'Nilufar Toshpulatova', emoji: '👩‍🏫', role: 'coach', speciality: 'Pre/post-natal · Women-only', langs: ['Uzbek', 'Russian'],
    years: 7, rating: 5.0, clients: 22, price: 720000, online: false, verified: true, district: 'Mirzo Ulug\'bek',
    bio: 'Women-only groups and one-to-one. Certified pre- and post-natal exercise specialist.' },
  { id: 'n1', name: 'Dr. Malika Yusupova', emoji: '🥗', role: 'nutritionist', speciality: 'Clinical nutrition · Diabetes', langs: ['Uzbek', 'Russian'],
    years: 11, rating: 4.9, clients: 41, price: 480000, online: true, verified: true, district: 'Mirobod',
    bio: 'Registered dietitian. Handles medical restrictions, lab review and referrals.' },
  { id: 'n2', name: 'Shahzod Karimov', emoji: '🥗', role: 'nutritionist', speciality: 'Sports nutrition', langs: ['Uzbek', 'Russian', 'English'],
    years: 5, rating: 4.7, clients: 19, price: 420000, online: true, verified: true, district: 'Yunusobod',
    bio: 'Performance nutrition for amateur athletes and busy professionals.' },
];

const EVENTS = [
  { id: 'e1', title: 'Tashkent Morning 5K', emoji: '🏃', type: 'Run', date: 'Saturday 07:00', district: 'Mirzo Ulug\'bek', price: 0, spots: 120, joined: 78, family: false },
  { id: 'e2', title: 'Family Walk in Ecopark', emoji: '👨‍👩‍👧', type: 'Walk', date: 'Sunday 09:00', district: 'Yunusobod', price: 0, spots: 200, joined: 141, family: true },
  { id: 'e3', title: 'Beldersay Beginner Hike', emoji: '⛰️', type: 'Hike', date: 'Saturday 06:30', district: 'Outdoor', price: 120000, spots: 30, joined: 27, family: false },
  { id: 'e4', title: 'Amateur Football — open teams', emoji: '⚽', type: 'Football', date: 'Friday 19:00', district: 'Yashnobod', price: 30000, spots: 22, joined: 16, family: false },
  { id: 'e5', title: 'Women\'s Dance Fit Night', emoji: '💃', type: 'Dance', date: 'Thursday 19:30', district: 'Mirzo Ulug\'bek', price: 50000, spots: 40, joined: 33, family: false },
  { id: 'e6', title: 'Beginners\' Strength Workshop', emoji: '🏋️', type: 'Class', date: 'Wednesday 18:00', district: 'Chilonzor', price: 0, spots: 25, joined: 25, family: false },
];

const DISTRICTS = ['All', 'Yunusobod', 'Mirzo Ulug\'bek', 'Chilonzor', 'Shayxontohur', 'Yashnobod', 'Mirobod', 'Outdoor'];

const VenueDB = {
  byId: (id) => VENUES.find(v => v.id === id),
  coach: (id) => COACHES.find(c => c.id === id),
  money: (n) => n === 0 ? 'Free' : (n / 1000).toFixed(0) + 'k so\'m',
};

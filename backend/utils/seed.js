const dotenv = require('dotenv');
dotenv.config();
const connectDB = require('../config/db');
const User = require('../models/User');
const Caretaker = require('../models/Caretaker');
const Institute = require('../models/Institute');
const Booking = require('../models/Booking');
const Notification = require('../models/Notification');
const PlatformSettings = require('../models/PlatformSettings');

const runSeed = async () => {
  await connectDB();

  await PlatformSettings.deleteMany({});
  await Institute.deleteMany({});
  await Caretaker.deleteMany({});
  try {
    await Institute.collection.dropIndex('user_1');
  } catch (err) {
    // Index already removed or doesn't exist — safe to continue
  }
  await PlatformSettings.create({ globalCommissionPercent: 15, paymentMode: 'sandbox' });

  const ensureUser = async (data) => {
    let u = await User.findOne({ email: data.email });
    if (!u) u = await User.create(data);
    return u;
  };

  await ensureUser({
    fullName: 'CareScout Admin',
    email: 'admin@carescout.pk',
    phone: '0300-0000000',
    password: 'Admin@123',
    address: 'Gulberg III, Lahore',
    role: 'admin',
    profilePicture: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80',
  });

  const parentUser = await ensureUser({
    fullName: 'Sawera Nadeem',
    email: 'parent@carescout.pk',
    phone: '0300-1112233',
    password: 'Parent@123',
    address: 'DHA Phase 5, Lahore',
    role: 'customer',
    profilePicture: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
  });

  // 20 Verified Caretakers across Lahore
  const ctList = [
    { name: 'Ayesha Khan', email: 'ayesha@carescout.pk', area: 'Model Town', exp: 5, rating: 4.9, reviews: 42, img: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80', bio: 'Dedicated and affectionate childcare professional with over 5 years of experience in Lahore. Specializes in toddler supervision, early developmental routines, meal prep, and light household help.' },
    { name: 'Zainab Bibi', email: 'zainab@carescout.pk', area: 'DHA Phase 5', exp: 7, rating: 4.8, reviews: 29, img: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80', bio: 'Reliable household helper and nanny with 7 years of experience in DHA and Cantt households.' },
    { name: 'Sana Malik', email: 'sana@carescout.pk', area: 'Gulberg III', exp: 4, rating: 4.9, reviews: 18, img: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80', bio: 'Infant and early-childhood specialist trained in Montessori activities and feeding routines.' },
    { name: 'Nadia Farooq', email: 'nadia@carescout.pk', area: 'Johar Town', exp: 6, rating: 4.7, reviews: 24, img: 'https://images.unsplash.com/photo-1554151228-14d9def656e4?auto=format&fit=crop&w=400&q=80', bio: 'Warm babysitter and home cook experienced with school-going children and evening homework.' },
    { name: 'Rukhsana Parveen', email: 'rukhsana@carescout.pk', area: 'Allama Iqbal Town', exp: 8, rating: 4.8, reviews: 31, img: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&w=400&q=80', bio: 'Experienced household manager offering deep cleaning, laundry, ironing, and family cooking.' },
    { name: 'Mehwish Tariq', email: 'mehwish@carescout.pk', area: 'Cantt', exp: 3, rating: 4.6, reviews: 12, img: 'https://images.unsplash.com/photo-1558898479-33c0057a5d12?auto=format&fit=crop&w=400&q=80', bio: 'Part-time afternoon caretaker for infants and toddlers with first-aid awareness.' },
    { name: 'Shazia Noreen', email: 'shazia@carescout.pk', area: 'Bahria Town', exp: 6, rating: 4.8, reviews: 21, img: 'https://images.unsplash.com/photo-1548142813-c348350df52b?auto=format&fit=crop&w=400&q=80', bio: 'Full-day nanny skilled in child bathing, dressing, feeding, and light housekeeping.' },
    { name: 'Fozia Akram', email: 'fozia@carescout.pk', area: 'Wapda Town', exp: 5, rating: 4.7, reviews: 15, img: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80', bio: 'Dependable cooking and kitchen cleaning helper for busy working parents.' },
    { name: 'Huma Sajid', email: 'huma@carescout.pk', area: 'DHA Phase 6', exp: 4, rating: 4.9, reviews: 19, img: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=400&q=80', bio: 'Creative early-years babysitter focusing on screen-free play, storytelling, and routines.' },
    { name: 'Kausar Bibi', email: 'kausar@carescout.pk', area: 'Sabzazar', exp: 9, rating: 4.8, reviews: 34, img: 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=400&q=80', bio: 'Senior household and childcare caretaker known for punctuality and gentle care.' },
    { name: 'Amna Rasheed', email: 'amna@carescout.pk', area: 'Garden Town', exp: 5, rating: 4.7, reviews: 16, img: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=400&q=80', bio: 'Patient toddler nanny skilled in bedtime routines, storybooks, and healthy snacks.' },
    { name: 'Samina Kausar', email: 'samina@carescout.pk', area: 'Faisal Town', exp: 6, rating: 4.8, reviews: 22, img: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80', bio: 'Trusted home caretaker handling cleaning, dishwashing, and after-school child supervision.' },
    { name: 'Rubina Naz', email: 'rubina@carescout.pk', area: 'Gulberg II', exp: 7, rating: 4.9, reviews: 27, img: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80', bio: 'Newborn and infant care specialist experienced with sleep training and sterilization.' },
    { name: 'Farzana Bibi', email: 'farzana@carescout.pk', area: 'Model Town', exp: 10, rating: 4.8, reviews: 45, img: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80', bio: 'Senior family cook and house helper with a decade of experience in Model Town homes.' },
    { name: 'Lubna Saleem', email: 'lubna@carescout.pk', area: 'Johar Town', exp: 4, rating: 4.6, reviews: 11, img: 'https://images.unsplash.com/photo-1554151228-14d9def656e4?auto=format&fit=crop&w=400&q=80', bio: 'Friendly babysitter offering homework help, art activities, and safe indoor play.' },
    { name: 'Nasreen Akhtar', email: 'nasreen@carescout.pk', area: 'DHA Phase 4', exp: 8, rating: 4.9, reviews: 33, img: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&w=400&q=80', bio: 'All-round household caretaker specializing in deep cleaning, laundry, and kid meals.' },
    { name: 'Tahira Jabeen', email: 'tahira@carescout.pk', area: 'Cantt', exp: 5, rating: 4.7, reviews: 14, img: 'https://images.unsplash.com/photo-1558898479-33c0057a5d12?auto=format&fit=crop&w=400&q=80', bio: 'Dedicated childcare aide with experience assisting families with twins and toddlers.' },
    { name: 'Sadia Usman', email: 'sadia@carescout.pk', area: 'Bahria Town', exp: 3, rating: 4.8, reviews: 17, img: 'https://images.unsplash.com/photo-1548142813-c348350df52b?auto=format&fit=crop&w=400&q=80', bio: 'Educated preschool helper offering early phonics, craft play, and afternoon care.' },
    { name: 'Riffat Ara', email: 'riffat@carescout.pk', area: 'Allama Iqbal Town', exp: 7, rating: 4.7, reviews: 20, img: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80', bio: 'Calm, punctual cook and housekeeper suitable for daily or monthly arrangements.' },
    { name: 'Yasmeen Bano', email: 'yasmeen@carescout.pk', area: 'Sabzazar', exp: 6, rating: 4.8, reviews: 23, img: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=400&q=80', bio: 'Experienced nanny and kitchen helper trusted by working mothers in Sabzazar and Gulshan-e-Ravi.' },
  ];

  let firstCaretaker = null;
  let secondCaretaker = null;
  for (let idx = 0; idx < ctList.length; idx++) {
    const item = ctList[idx];
    const u = await ensureUser({
      fullName: item.name,
      email: item.email,
      phone: `0300-55512${String(idx).padStart(2, '0')}`,
      password: 'Care@123',
      address: `${item.area}, Lahore`,
      city: 'Lahore',
      area: item.area,
      role: 'caretaker',
      profilePicture: item.img,
    });
    const ct = await Caretaker.create({
      user: u._id,
      bio: item.bio,
      gender: 'female',
      city: 'Lahore',
      area: item.area,
      photoUrl: item.img,
      categories: ['childcare', 'household'],
      totalExperienceYears: item.exp,
      skills: ['Child Supervision', 'Child Feeding', 'Meal Prep', 'House Cleaning'],
      verificationStatus: 'Approved',
      averageRating: item.rating,
      totalReviews: item.reviews,
      consentGiven: true,
      services: [
        {
          name: 'Child Supervision & Play',
          category: 'childcare',
          description: 'Active supervision, storytelling, basic routines.',
          experienceYears: item.exp,
          pricing: {
            hourly: { enabled: true, price: 400 },
            daily: { enabled: true, price: 1800 },
            weekly: { enabled: true, price: 9500 },
            monthly: { enabled: true, price: 28000 },
          },
        },
        {
          name: 'Child Feeding & Meal Prep',
          category: 'childcare',
          description: 'Nutritious kids meals and feeding assistance.',
          experienceYears: item.exp,
          pricing: {
            hourly: { enabled: true, price: 350 },
            daily: { enabled: true, price: 1500 },
            weekly: { enabled: true, price: 7500 },
            monthly: { enabled: true, price: 22000 },
          },
        },
        {
          name: 'General House Cleaning',
          category: 'household',
          description: 'Dusting, mopping, tidying up living areas.',
          experienceYears: item.exp,
          pricing: {
            hourly: { enabled: true, price: 300 },
            daily: { enabled: true, price: 1200 },
            weekly: { enabled: true, price: 6500 },
            monthly: { enabled: true, price: 19500 },
          },
        },
      ],
      packages: [
        {
          name: 'Full-Day Complete Childcare Package',
          description: 'Includes Supervision, Feeding, Bathing, Dressing, and Play.',
          includedServices: ['Child Supervision & Play', 'Child Feeding & Meal Prep'],
          pricing: {
            hourly: { enabled: false, price: 0 },
            daily: { enabled: true, price: 3500 },
            weekly: { enabled: true, price: 18000 },
            monthly: { enabled: true, price: 54000 },
          },
        },
      ],
    });
    if (idx === 0) firstCaretaker = ct;
    if (idx === 1) secondCaretaker = ct;
  }

  // 30 Lahore Schools & Daycares
  const instOwner = await ensureUser({
    fullName: 'Peekaboo Nursery & Daycare',
    email: 'peekaboo@carescout.pk',
    phone: '042-35741000',
    password: 'School@123',
    address: 'Sector C, DHA Phase 5, Lahore',
    role: 'institute',
  });

  const schoolImgs = [
    'https://images.unsplash.com/photo-1588072432836-e10032774350?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1596464716127-f2a82984de30?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1566004100631-35d015d6a491?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1522661067900-ab829854a57f?auto=format&fit=crop&w=700&q=80',
  ];

  const schools = [
    { name: 'Peekaboo Nursery & Daycare — DHA Phase 5', type: 'daycare', area: 'DHA', min: 18000, max: 28000, r: 4.9, rev: 124, fac: ['CCTV Surveillance', 'Indoor Play Area', 'Meals Included', 'Montessori Curriculum'] },
    { name: 'KIMS Preschool & Daycare — Gulberg III', type: 'both', area: 'Gulberg', min: 22000, max: 31700, r: 4.8, rev: 82, fac: ['CCTV Surveillance', 'Montessori Curriculum', 'First Aid', 'Air Conditioned'] },
    { name: 'Beaconhouse Early Years — Johar Town', type: 'both', area: 'Johar Town', min: 25000, max: 30000, r: 4.7, rev: 156, fac: ['CCTV Surveillance', 'Indoor Play Area', 'Transport Service', 'Air Conditioned'] },
    { name: 'Bloomfield Hall Nursery — Model Town', type: 'school', area: 'Model Town', min: 20000, max: 32000, r: 4.8, rev: 91, fac: ['Indoor Play Area', 'CCTV Surveillance', 'Meals Included', 'Montessori Curriculum'] },
    { name: 'National Grammar School (NGS) — Gulberg', type: 'school', area: 'Gulberg', min: 28999, max: 34000, r: 4.7, rev: 98, fac: ['Science Lab', 'Indoor Play Area', 'Air Conditioned', 'CCTV Surveillance'] },
    { name: 'TNS Beaconhouse — Gulberg III', type: 'school', area: 'Gulberg', min: 35000, max: 38000, r: 4.9, rev: 74, fac: ['IB Curriculum', 'Indoor Play Area', 'CCTV Surveillance', 'Air Conditioned'] },
    { name: 'SICAS (Liberty Complex) — Gulberg', type: 'school', area: 'Gulberg', min: 36900, max: 54500, r: 4.8, rev: 63, fac: ['Science Lab', 'CCTV Surveillance', 'Air Conditioned', 'Indoor Play Area'] },
    { name: 'Leads School System — EME DHA', type: 'school', area: 'DHA', min: 10000, max: 14000, r: 4.5, rev: 47, fac: ['Science Lab', 'Indoor Play Area', 'First Aid'] },
    { name: 'Ladybird School — Allama Iqbal Town', type: 'school', area: 'Allama Iqbal Town', min: 9000, max: 12000, r: 4.6, rev: 38, fac: ['Science Lab', 'Indoor Play Area', 'First Aid'] },
    { name: 'United School & Day Care — Near DHA', type: 'daycare', area: 'DHA', min: 14000, max: 20000, r: 4.8, rev: 55, fac: ['CCTV Surveillance', 'Infant Care', 'First Aid', 'Meals Included'] },
    { name: 'The City School Early Years — Model Town', type: 'both', area: 'Model Town', min: 22000, max: 28000, r: 4.7, rev: 88, fac: ['CCTV Surveillance', 'Indoor Play Area', 'Air Conditioned', 'Transport Service'] },
    { name: 'LGS Preschool — Johar Town', type: 'school', area: 'Johar Town', min: 24000, max: 32000, r: 4.8, rev: 92, fac: ['Montessori Curriculum', 'Indoor Play Area', 'CCTV Surveillance', 'First Aid'] },
    { name: 'Little Scholars Daycare & Nursery — Johar Town', type: 'daycare', area: 'Johar Town', min: 12000, max: 18000, r: 4.6, rev: 41, fac: ['Infant Care', 'Meals Included', 'CCTV Surveillance', 'First Aid'] },
    { name: 'Allied School — Sabzazar Campus', type: 'school', area: 'Sabzazar', min: 8500, max: 12000, r: 4.5, rev: 36, fac: ['Science Lab', 'Indoor Play Area', 'First Aid'] },
    { name: 'Roots Millennium Early Years — DHA Phase 6', type: 'both', area: 'DHA', min: 29000, max: 38000, r: 4.8, rev: 79, fac: ['CCTV Surveillance', 'Indoor Play Area', 'Air Conditioned', 'Transport Service'] },
    { name: 'Kiddie Kampus Daycare — DHA Phase 3', type: 'daycare', area: 'DHA', min: 16000, max: 24000, r: 4.7, rev: 48, fac: ['CCTV Surveillance', 'Meals Included', 'Infant Care', 'Air Conditioned'] },
    { name: 'Aitchison Junior Prep — Cantt', type: 'school', area: 'Cantt', min: 32000, max: 42000, r: 4.9, rev: 112, fac: ['Indoor Play Area', 'First Aid', 'Transport Service', 'Montessori Curriculum'] },
    { name: 'Army Public School (APS) Kids — Cantt', type: 'school', area: 'Cantt', min: 11000, max: 15000, r: 4.6, rev: 67, fac: ['First Aid', 'Transport Service', 'Indoor Play Area'] },
    { name: 'First Steps Montessori — Gulberg II', type: 'daycare', area: 'Gulberg', min: 17000, max: 23000, r: 4.8, rev: 53, fac: ['Montessori Curriculum', 'CCTV Surveillance', 'Meals Included', 'Air Conditioned'] },
    { name: 'Bright Start Daycare — Johar Town', type: 'daycare', area: 'Johar Town', min: 13000, max: 19000, r: 4.6, rev: 39, fac: ['Infant Care', 'CCTV Surveillance', 'Meals Included', 'First Aid'] },
    { name: 'Sacred Heart Nursery — Cantt', type: 'school', area: 'Cantt', min: 15000, max: 21000, r: 4.8, rev: 85, fac: ['Montessori Curriculum', 'Indoor Play Area', 'First Aid'] },
    { name: 'Laurelbank Public School — Gulberg', type: 'school', area: 'Gulberg', min: 18000, max: 25000, r: 4.6, rev: 44, fac: ['Indoor Play Area', 'Air Conditioned', 'First Aid'] },
    { name: 'Tiny Tots Daycare — Model Town', type: 'daycare', area: 'Model Town', min: 14000, max: 20000, r: 4.7, rev: 49, fac: ['Infant Care', 'CCTV Surveillance', 'Meals Included', 'Indoor Play Area'] },
    { name: 'Scarsdale Early Learning — DHA Phase 4', type: 'both', area: 'DHA', min: 26000, max: 35000, r: 4.8, rev: 61, fac: ['Montessori Curriculum', 'CCTV Surveillance', 'Air Conditioned', 'Transport Service'] },
    { name: 'Dar-e-Arqam School — Allama Iqbal Town', type: 'school', area: 'Allama Iqbal Town', min: 9500, max: 13500, r: 4.5, rev: 52, fac: ['Islamic Education', 'Indoor Play Area', 'First Aid'] },
    { name: 'The Educators Early Years — Sabzazar', type: 'both', area: 'Sabzazar', min: 10000, max: 15000, r: 4.6, rev: 43, fac: ['Indoor Play Area', 'Air Conditioned', 'First Aid', 'Transport Service'] },
    { name: 'Beaconhouse Kindergarten — Bahria Town', type: 'both', area: 'Bahria Town', min: 23000, max: 29000, r: 4.8, rev: 77, fac: ['CCTV Surveillance', 'Indoor Play Area', 'Air Conditioned', 'Transport Service'] },
    { name: 'Future World Montessori — DHA Phase 6', type: 'both', area: 'DHA', min: 27000, max: 36000, r: 4.9, rev: 68, fac: ['Montessori Curriculum', 'CCTV Surveillance', 'Meals Included', 'Air Conditioned'] },
    { name: 'Rainbow Kids Daycare — Wapda Town', type: 'daycare', area: 'Wapda Town', min: 11500, max: 16500, r: 4.6, rev: 34, fac: ['Infant Care', 'CCTV Surveillance', 'Meals Included', 'First Aid'] },
    { name: 'Smart Kids Preschool — Garden Town', type: 'both', area: 'Garden Town', min: 15000, max: 22000, r: 4.7, rev: 58, fac: ['Montessori Curriculum', 'Indoor Play Area', 'CCTV Surveillance', 'Air Conditioned'] },
  ];

  for (let i = 0; i < schools.length; i++) {
    const s = schools[i];
    await Institute.create({
      user: instOwner._id,
      instituteName: s.name,
      instituteType: s.type,
      registrationNumber: `EDU-LHR-${1000 + i}`,
      city: 'Lahore',
      area: s.area,
      address: `${s.area}, Lahore`,
      phone: `042-3575${String(1000 + i)}`,
      email: 'admissions@carescout.pk',
      description: `Verified ${s.type} in ${s.area}, Lahore offering safe early-years education, structured routines, and nurturing supervision.`,
      ageGroups: i % 3 === 0 ? ['Infant (6m - 1.5y)', 'Toddler (1.5 - 3y)', 'Preschool (3 - 5y)'] : ['Toddler (1.5 - 3y)', 'Preschool (3 - 5y)'],
      minFee: s.min,
      maxFee: s.max,
      facilities: s.fac,
      admissionOpen: true,
      verificationStatus: 'Approved',
      averageRating: s.r,
      totalReviews: s.rev,
      imageUrl: schoolImgs[i % schoolImgs.length],
    });
  }

  // Seed 2 realistic bookings so Sawera's dashboard immediately matches the preview
  const existingBookings = await Booking.countDocuments({ customer: parentUser._id });
  if (existingBookings === 0 && firstCaretaker && secondCaretaker) {
    await Booking.create([
      {
        customer: parentUser._id,
        caretaker: firstCaretaker._id,
        bookingType: 'multiple',
        selectedServices: [
          { serviceId: firstCaretaker.services[0]._id, name: 'Child Supervision & Play', basePrice: 1800 },
        ],
        duration: 'daily',
        bookingDate: '2026-12-30',
        startTime: '09:00',
        endTime: '13:00',
        baseAmount: 2200,
        commissionPercentUsed: 15,
        commissionAmount: 330,
        finalAmount: 2530,
        caretakerEarnings: 2200,
        paymentMethod: 'cash',
        paymentStatus: 'Pending',
        status: 'Confirmed',
      },
      {
        customer: parentUser._id,
        caretaker: secondCaretaker._id,
        bookingType: 'individual',
        selectedServices: [
          { serviceId: secondCaretaker.services[2]._id, name: 'General House Cleaning', basePrice: 4500 },
        ],
        duration: 'weekly',
        bookingDate: '2026-12-28',
        startTime: '10:00',
        endTime: '14:00',
        baseAmount: 4500,
        commissionPercentUsed: 15,
        commissionAmount: 675,
        finalAmount: 5175,
        caretakerEarnings: 4500,
        paymentMethod: 'jazzcash_sandbox',
        paymentStatus: 'Paid',
        status: 'In Progress',
      },
    ]);

    await Notification.create([
      { user: parentUser._id, title: 'Booking accepted by Ayesha Khan', description: 'Daily Child Supervision & Meal Prep confirmed for Dec 30, 2026.', type: 'booking' },
      { user: parentUser._id, title: 'Review approved by admin for Zainab Bibi', description: 'Thank you for sharing your verified feedback.', type: 'review' },
    ]);
  }

  console.log('Seed complete! 30 Lahore schools/daycares + 20 verified caretakers = 50 providers ready.');
  process.exit(0);
};

runSeed().catch((err) => {
  console.error(err);
  process.exit(1);
});
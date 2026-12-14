import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const student = await prisma.profile.upsert({
    where: { email: 'student@iiita.ac.in' },
    update: {
      username: 'iiita_student',
      displayName: 'Aarav Sharma',
      role: 'student',
      batch: '2026',
      bio: '1st year CS explorer mapping late-night chai spots around Jhalwa.',
    },
    create: {
      email: 'student@iiita.ac.in',
      username: 'iiita_student',
      displayName: 'Aarav Sharma',
      role: 'student',
      xp: 120,
      batch: '2026',
      bio: '1st year CS explorer mapping late-night chai spots around Jhalwa.',
    },
  });

  const moderator = await prisma.profile.upsert({
    where: { email: 'mod@iiita.ac.in' },
    update: {
      username: 'iiita_mod',
      displayName: 'Campus Guide Mod',
      role: 'moderator',
      batch: '2023',
      bio: 'Verifying IIITA & Jhalwa place submissions and trivia.',
    },
    create: {
      email: 'mod@iiita.ac.in',
      username: 'iiita_mod',
      displayName: 'Campus Guide Mod',
      role: 'moderator',
      xp: 500,
      batch: '2023',
      bio: 'Verifying IIITA & Jhalwa place submissions and trivia.',
    },
  });

  const placesData = [
    {
      slug: 'iiita-central-library-night-room',
      name: 'IIITA Central Library (Night Reading Room)',
      description:
        'Quiet air-conditioned study hall with power outlets open past midnight during exams.',
      category: 'study',
      zone: 'IIITA Campus',
      latitude: 25.4294,
      longitude: 81.7706,
      address: 'Central Library Block, IIIT Allahabad, Devghat, Jhalwa',
      avgCostForTwo: 0,
      isLateNight: true,
      hours: [
        { dayOfWeek: 1, openTime: '08:00', closeTime: '02:00', crossesMidnight: true },
        { dayOfWeek: 2, openTime: '08:00', closeTime: '02:00', crossesMidnight: true },
        { dayOfWeek: 3, openTime: '08:00', closeTime: '02:00', crossesMidnight: true },
        { dayOfWeek: 4, openTime: '08:00', closeTime: '02:00', crossesMidnight: true },
        { dayOfWeek: 5, openTime: '08:00', closeTime: '02:00', crossesMidnight: true },
      ],
      items: [],
    },
    {
      slug: 'bh1-nescafe-night-canteen',
      name: 'BH-1 Nescafe & Night Canteen',
      description:
        'Go-to late-night hostel canteen for hot Maggi, cold coffee, and post-lab snacks.',
      category: 'food',
      zone: 'Boys Hostel Zone',
      latitude: 25.4312,
      longitude: 81.7689,
      address: 'Near Boys Hostel 1, IIIT Allahabad',
      avgCostForTwo: 140,
      isLateNight: true,
      hours: [
        { dayOfWeek: 0, openTime: '18:00', closeTime: '03:30', crossesMidnight: true },
        { dayOfWeek: 1, openTime: '18:00', closeTime: '03:30', crossesMidnight: true },
        { dayOfWeek: 2, openTime: '18:00', closeTime: '03:30', crossesMidnight: true },
        { dayOfWeek: 3, openTime: '18:00', closeTime: '03:30', crossesMidnight: true },
        { dayOfWeek: 4, openTime: '18:00', closeTime: '03:30', crossesMidnight: true },
        { dayOfWeek: 5, openTime: '18:00', closeTime: '03:30', crossesMidnight: true },
        { dayOfWeek: 6, openTime: '18:00', closeTime: '03:30', crossesMidnight: true },
      ],
      items: [
        {
          id: 'seed-item-bh1-maggi',
          name: 'Cheese Masala Maggi',
          priceInr: 45,
          category: 'snacks',
          isVeg: true,
          isPopular: true,
        },
        {
          id: 'seed-item-bh1-coffee',
          name: 'Iced Cold Coffee',
          priceInr: 50,
          category: 'beverages',
          isVeg: true,
          isPopular: true,
        },
        {
          id: 'seed-item-bh1-bunmaska',
          name: 'Toasted Bun Maska',
          priceInr: 30,
          category: 'snacks',
          isVeg: true,
          isPopular: false,
        },
      ],
    },
    {
      slug: 'jhalwa-chauraha-chai-corner',
      name: 'Jhalwa Chauraha Chai & Samosa Corner',
      description:
        'Classic roadside tea stall outside the main gate for evening chai and hot samosas.',
      category: 'food',
      zone: 'Jhalwa',
      latitude: 25.4328,
      longitude: 81.7731,
      address: 'Jhalwa Chauraha, Prayagraj',
      avgCostForTwo: 60,
      isLateNight: false,
      hours: [
        { dayOfWeek: 1, openTime: '06:30', closeTime: '22:00', crossesMidnight: false },
        { dayOfWeek: 6, openTime: '06:30', closeTime: '22:00', crossesMidnight: false },
      ],
      items: [
        {
          id: 'seed-item-jhalwa-chai',
          name: 'Adrak Cutting Chai',
          priceInr: 15,
          category: 'beverages',
          isVeg: true,
          isPopular: true,
        },
        {
          id: 'seed-item-jhalwa-samosa',
          name: 'Aloo Samosa (2 pcs)',
          priceInr: 24,
          category: 'snacks',
          isVeg: true,
          isPopular: true,
        },
      ],
    },
    {
      slug: 'saraswati-gate-medical-store',
      name: 'Saraswati Gate Medical & Essentials',
      description: 'Late-evening pharmacy and daily essentials shop near the campus gate.',
      category: 'essentials',
      zone: 'Jhalwa',
      latitude: 25.4318,
      longitude: 81.7722,
      address: 'Saraswati Gate Road, Jhalwa',
      avgCostForTwo: 100,
      isLateNight: true,
      hours: [
        { dayOfWeek: 0, openTime: '08:00', closeTime: '01:00', crossesMidnight: true },
        { dayOfWeek: 1, openTime: '08:00', closeTime: '01:00', crossesMidnight: true },
        { dayOfWeek: 3, openTime: '08:00', closeTime: '01:00', crossesMidnight: true },
        { dayOfWeek: 5, openTime: '08:00', closeTime: '01:00', crossesMidnight: true },
      ],
      items: [
        {
          id: 'seed-item-med-ors',
          name: 'Electral ORS Pack',
          priceInr: 22,
          category: 'pharmacy',
          isVeg: true,
          isPopular: true,
        },
        {
          id: 'seed-item-med-aid',
          name: 'Bandage & Antiseptic Kit',
          priceInr: 65,
          category: 'pharmacy',
          isVeg: true,
          isPopular: false,
        },
      ],
    },
    {
      slug: 'muktaangan-open-air-theatre',
      name: 'Muktaangan Open Air Theatre',
      description:
        'Heart of IIITA cultural nights, Effervescence events, and late-evening jam sessions.',
      category: 'hangout',
      zone: 'IIITA Campus',
      latitude: 25.4299,
      longitude: 81.7701,
      address: 'Central Plaza, IIIT Allahabad',
      avgCostForTwo: 0,
      isLateNight: true,
      hours: [{ dayOfWeek: 6, openTime: '00:00', closeTime: '23:59', crossesMidnight: false }],
      items: [],
    },
    {
      slug: 'admin-lecture-hall-complex',
      name: 'Lecture Hall Complex (CC-1 / CC-2)',
      description: 'Main academic labs, coding contest venues, and daytime classrooms.',
      category: 'campus',
      zone: 'IIITA Campus',
      latitude: 25.4288,
      longitude: 81.7712,
      address: 'Academic Block, IIIT Allahabad',
      avgCostForTwo: 0,
      isLateNight: false,
      hours: [{ dayOfWeek: 1, openTime: '08:00', closeTime: '21:00', crossesMidnight: false }],
      items: [],
    },
    {
      slug: 'iiita-health-centre',
      name: 'IIITA Health Centre & Ambulance Bay',
      description: '24/7 campus medical clinic and emergency ambulance dispatch point.',
      category: 'essentials',
      zone: 'IIITA Campus',
      latitude: 25.4304,
      longitude: 81.7695,
      address: 'Health Centre Building, IIIT Allahabad',
      avgCostForTwo: 0,
      isLateNight: true,
      hours: [{ dayOfWeek: 0, openTime: '00:00', closeTime: '23:59', crossesMidnight: false }],
      items: [],
    },
  ];

  const placeMap = new Map<string, string>();

  for (const p of placesData) {
    const place = await prisma.place.upsert({
      where: { slug: p.slug },
      update: {
        name: p.name,
        description: p.description,
        category: p.category,
        zone: p.zone,
        latitude: p.latitude,
        longitude: p.longitude,
        address: p.address,
        avgCostForTwo: p.avgCostForTwo,
        isLateNight: p.isLateNight,
        status: 'approved',
        reviewedById: moderator.id,
        reviewedAt: new Date(),
      },
      create: {
        slug: p.slug,
        name: p.name,
        description: p.description,
        category: p.category,
        zone: p.zone,
        latitude: p.latitude,
        longitude: p.longitude,
        address: p.address,
        avgCostForTwo: p.avgCostForTwo,
        isLateNight: p.isLateNight,
        status: 'approved',
        submittedById: student.id,
        reviewedById: moderator.id,
        reviewedAt: new Date(),
      },
    });
    placeMap.set(p.slug, place.id);

    for (const h of p.hours) {
      await prisma.placeHour.upsert({
        where: { placeId_dayOfWeek: { placeId: place.id, dayOfWeek: h.dayOfWeek } },
        update: {
          openTime: h.openTime,
          closeTime: h.closeTime,
          crossesMidnight: h.crossesMidnight,
          isClosed: false,
        },
        create: {
          placeId: place.id,
          dayOfWeek: h.dayOfWeek,
          openTime: h.openTime,
          closeTime: h.closeTime,
          crossesMidnight: h.crossesMidnight,
          isClosed: false,
        },
      });
    }

    for (const item of p.items) {
      await prisma.placeItem.upsert({
        where: { id: item.id },
        update: {
          placeId: place.id,
          name: item.name,
          priceInr: item.priceInr,
          category: item.category,
          isVeg: item.isVeg,
          isPopular: item.isPopular,
          isAvailable: true,
        },
        create: {
          id: item.id,
          placeId: place.id,
          name: item.name,
          priceInr: item.priceInr,
          category: item.category,
          isVeg: item.isVeg,
          isPopular: item.isPopular,
          isAvailable: true,
        },
      });
    }
  }

  await prisma.quest.upsert({
    where: { slug: 'first-footsteps-jhalwa' },
    update: {
      title: 'First Footsteps in Jhalwa',
      description: 'Visit and review your first 3 approved campus or Jhalwa spots.',
      category: 'exploration',
      xpReward: 50,
      requirement: { action: 'visit_places', count: 3 },
      targetCount: 3,
      sortOrder: 1,
    },
    create: {
      slug: 'first-footsteps-jhalwa',
      title: 'First Footsteps in Jhalwa',
      description: 'Visit and review your first 3 approved campus or Jhalwa spots.',
      category: 'exploration',
      xpReward: 50,
      requirement: { action: 'visit_places', count: 3 },
      targetCount: 3,
      sortOrder: 1,
    },
  });

  await prisma.quest.upsert({
    where: { slug: 'midnight-owl-canteen' },
    update: {
      title: 'Midnight Owl Survival',
      description: 'Check in at a late-night spot open past midnight.',
      category: 'nightlife',
      xpReward: 75,
      requirement: { action: 'late_night_checkin', count: 1 },
      targetCount: 1,
      sortOrder: 2,
    },
    create: {
      slug: 'midnight-owl-canteen',
      title: 'Midnight Owl Survival',
      description: 'Check in at a late-night spot open past midnight.',
      category: 'nightlife',
      xpReward: 75,
      requirement: { action: 'late_night_checkin', count: 1 },
      targetCount: 1,
      sortOrder: 2,
    },
  });

  await prisma.badge.upsert({
    where: { slug: 'campus-pioneer' },
    update: {
      name: 'Campus Pioneer',
      description: 'Completed the starter exploration quest in IIITA & Jhalwa.',
      icon: 'compass',
      tier: 'bronze',
      criteria: { questSlug: 'first-footsteps-jhalwa' },
    },
    create: {
      slug: 'campus-pioneer',
      name: 'Campus Pioneer',
      description: 'Completed the starter exploration quest in IIITA & Jhalwa.',
      icon: 'compass',
      tier: 'bronze',
      criteria: { questSlug: 'first-footsteps-jhalwa' },
    },
  });

  await prisma.badge.upsert({
    where: { slug: 'night-owl-survivor' },
    update: {
      name: 'Night Owl Survivor',
      description: 'Navigated late-night study rooms and hostel canteens.',
      icon: 'moon',
      tier: 'silver',
      criteria: { questSlug: 'midnight-owl-canteen' },
    },
    create: {
      slug: 'night-owl-survivor',
      name: 'Night Owl Survivor',
      description: 'Navigated late-night study rooms and hostel canteens.',
      icon: 'moon',
      tier: 'silver',
      criteria: { questSlug: 'midnight-owl-canteen' },
    },
  });

  const bh1Id = placeMap.get('bh1-nescafe-night-canteen');
  const libId = placeMap.get('iiita-central-library-night-room');

  if (bh1Id) {
    await prisma.npc.upsert({
      where: { placeId: bh1Id },
      update: {
        name: 'Rohan "Maggi" Verma',
        role: 'Night Canteen Quartermaster',
        spriteKey: 'npc_chef',
        mapZone: 'Boys Hostel Zone',
        tileX: 14,
        tileY: 22,
        facing: 'down',
        dialogue: {
          greeting: 'Coding till 3 AM again? Grab a Cheese Maggi before the kettle cools!',
          tip: 'BH-1 Nescafe stays open until 03:30 on most lab nights.',
        },
        isActive: true,
      },
      create: {
        placeId: bh1Id,
        name: 'Rohan "Maggi" Verma',
        role: 'Night Canteen Quartermaster',
        spriteKey: 'npc_chef',
        mapZone: 'Boys Hostel Zone',
        tileX: 14,
        tileY: 22,
        facing: 'down',
        dialogue: {
          greeting: 'Coding till 3 AM again? Grab a Cheese Maggi before the kettle cools!',
          tip: 'BH-1 Nescafe stays open until 03:30 on most lab nights.',
        },
        isActive: true,
      },
    });
  }

  if (libId) {
    await prisma.npc.upsert({
      where: { placeId: libId },
      update: {
        name: 'Ananya Sen',
        role: 'Night Reading Room Mentor',
        spriteKey: 'npc_scholar',
        mapZone: 'IIITA Campus',
        tileX: 8,
        tileY: 11,
        facing: 'right',
        dialogue: {
          greeting: 'Keep voices low — mid-sem prep is in full swing.',
          tip: 'Power sockets line the east wall of the Night Reading Room.',
        },
        isActive: true,
      },
      create: {
        placeId: libId,
        name: 'Ananya Sen',
        role: 'Night Reading Room Mentor',
        spriteKey: 'npc_scholar',
        mapZone: 'IIITA Campus',
        tileX: 8,
        tileY: 11,
        facing: 'right',
        dialogue: {
          greeting: 'Keep voices low — mid-sem prep is in full swing.',
          tip: 'Power sockets line the east wall of the Night Reading Room.',
        },
        isActive: true,
      },
    });
  }

  const triviaList = [
    {
      id: 'seed-trivia-01',
      placeId: placeMap.get('muktaangan-open-air-theatre') ?? null,
      question: 'What is the name of IIIT Allahabad’s annual cultural festival?',
      options: ['Effervescence', 'Aparoksha', 'Asmita', 'Antaragni'],
      correctIndex: 0,
      explanation: 'Effervescence is IIITA’s flagship annual cultural fest.',
      category: 'campus',
      difficulty: 'easy',
    },
    {
      id: 'seed-trivia-02',
      placeId: placeMap.get('admin-lecture-hall-complex') ?? null,
      question: 'Which annual festival at IIITA is dedicated to technology and coding?',
      options: ['Effervescence', 'Aparoksha', 'Asmita', 'Confluence'],
      correctIndex: 1,
      explanation: 'Aparoksha is IIITA’s annual technical festival.',
      category: 'campus',
      difficulty: 'easy',
    },
    {
      id: 'seed-trivia-03',
      placeId: placeMap.get('jhalwa-chauraha-chai-corner') ?? null,
      question: 'In which locality of Prayagraj is the IIIT Allahabad main campus situated?',
      options: ['Civil Lines', 'Jhalwa', 'Katra', 'Naini'],
      correctIndex: 1,
      explanation: 'IIIT Allahabad is located in Devghat, Jhalwa, Prayagraj.',
      category: 'geography',
      difficulty: 'easy',
    },
    {
      id: 'seed-trivia-04',
      placeId: placeMap.get('muktaangan-open-air-theatre') ?? null,
      question: 'What is the open-air amphitheatre at the centre of IIITA campus called?',
      options: ['Muktaangan', 'Rangmanch', 'Kala Kendra', 'Sabha'],
      correctIndex: 0,
      explanation: 'Muktaangan hosts cultural nights and student gatherings.',
      category: 'campus',
      difficulty: 'easy',
    },
    {
      id: 'seed-trivia-05',
      placeId: placeMap.get('iiita-central-library-night-room') ?? null,
      question: 'Which campus facility stays open late into the night during exam weeks?',
      options: ['Admin Reception', 'Night Reading Room', 'Sports Store', 'Post Office'],
      correctIndex: 1,
      explanation: 'The Central Library Night Reading Room stays open till 02:00 AM.',
      category: 'survival',
      difficulty: 'easy',
    },
    {
      id: 'seed-trivia-06',
      placeId: placeMap.get('bh1-nescafe-night-canteen') ?? null,
      question: 'Which hostel zone hosts the popular late-night Nescafe canteen?',
      options: ['BH-1', 'Faculty Quarters', 'Visitor Hostel', 'CC-3'],
      correctIndex: 0,
      explanation: 'BH-1 Nescafe is a staple late-night hangout for students.',
      category: 'food',
      difficulty: 'easy',
    },
    {
      id: 'seed-trivia-07',
      placeId: null,
      question: 'What is the name of IIITA’s annual inter-college sports fest?',
      options: ['Aparoksha', 'Effervescence', 'Asmita', 'Spardha'],
      correctIndex: 2,
      explanation: 'Asmita is IIITA’s annual sports festival.',
      category: 'campus',
      difficulty: 'medium',
    },
    {
      id: 'seed-trivia-08',
      placeId: placeMap.get('saraswati-gate-medical-store') ?? null,
      question: 'Which gate road connects IIITA campus directly toward Jhalwa pharmacies?',
      options: ['Saraswati Gate', 'Sangam Gate', 'Triveni Gate', 'Yamuna Gate'],
      correctIndex: 0,
      explanation: 'Saraswati Gate opens toward the Jhalwa market road.',
      category: 'geography',
      difficulty: 'medium',
    },
    {
      id: 'seed-trivia-09',
      placeId: placeMap.get('iiita-health-centre') ?? null,
      question: 'Where should a student head first for 24/7 on-campus medical assistance?',
      options: ['Lecture Hall 1', 'IIITA Health Centre', 'Central Library', 'OAT'],
      correctIndex: 1,
      explanation:
        'The IIITA Health Centre provides round-the-clock first-aid and ambulance support.',
      category: 'survival',
      difficulty: 'easy',
    },
    {
      id: 'seed-trivia-10',
      placeId: null,
      question: 'Which open-source club at IIIT Allahabad organizes OpenCode?',
      options: ['GeekHaven', 'Virtuosi', 'Nirmiti', 'Rangtarangini'],
      correctIndex: 0,
      explanation: 'GeekHaven is the technical society of IIITA organizing OpenCode.',
      category: 'campus',
      difficulty: 'easy',
    },
  ];

  for (const t of triviaList) {
    await prisma.triviaQuestion.upsert({
      where: { id: t.id },
      update: {
        placeId: t.placeId,
        authorId: moderator.id,
        question: t.question,
        options: t.options,
        correctIndex: t.correctIndex,
        explanation: t.explanation,
        category: t.category,
        difficulty: t.difficulty,
        status: 'approved',
        reviewedById: moderator.id,
        reviewedAt: new Date(),
      },
      create: {
        id: t.id,
        placeId: t.placeId,
        authorId: moderator.id,
        question: t.question,
        options: t.options,
        correctIndex: t.correctIndex,
        explanation: t.explanation,
        category: t.category,
        difficulty: t.difficulty,
        status: 'approved',
        reviewedById: moderator.id,
        reviewedAt: new Date(),
      },
    });
  }

  const [profiles, places, hours, items, quests, badges, npcs, trivia] = await Promise.all([
    prisma.profile.count(),
    prisma.place.count(),
    prisma.placeHour.count(),
    prisma.placeItem.count(),
    prisma.quest.count(),
    prisma.badge.count(),
    prisma.npc.count(),
    prisma.triviaQuestion.count(),
  ]);

  console.log(
    JSON.stringify(
      {
        seeded: { profiles, places, hours, items, quests, badges, npcs, trivia },
      },
      null,
      2,
    ),
  );
}

main()
  .catch((error: unknown) => {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

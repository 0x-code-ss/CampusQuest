import { describe, expect, it } from 'vitest';
import { type ZodTypeAny } from 'zod';
import {
  createBadgeSchema,
  createLoreSchema,
  createNpcSchema,
  createQuestSchema,
  createReportSchema,
  createTriviaQuestionSchema,
} from './content.js';

function issuesOf(schema: ZodTypeAny, input: unknown) {
  const result = schema.safeParse(input);
  if (result.success) throw new Error('Expected the payload to be rejected');
  return result.error.issues.map(({ path, message }) => ({ path: path.join('.'), message }));
}

const placeId = 'cm4x8k2p00001qz7v3n9t5w2e';

describe('createLoreSchema', () => {
  const lore = {
    title: 'The night reading room',
    content: 'During exam weeks the Night Reading Room stays open until 2 AM.',
    era: '2020s',
  };

  it('accepts a lore entry', () => {
    expect(createLoreSchema.parse(lore)).toEqual(lore);
  });

  it('rejects content that is too short', () => {
    expect(issuesOf(createLoreSchema, { ...lore, content: 'Too short' })).toEqual([
      { path: 'content', message: 'Content must be at least 20 characters' },
    ]);
  });
});

// Trivia, quests, badges and NPCs below come from apps/api/prisma/seed.ts.
describe('createTriviaQuestionSchema', () => {
  const festQuestion = {
    placeId,
    question: 'What is the name of IIIT Allahabad’s annual cultural festival?',
    options: ['Effervescence', 'Aparoksha', 'Asmita', 'Antaragni'],
    correctIndex: 0,
    explanation: 'Effervescence is IIITA’s flagship annual cultural fest.',
    category: 'campus',
    difficulty: 'easy',
  };

  it.each([
    ['a question linked to a place', festQuestion],
    [
      'a question with no place',
      {
        placeId: null,
        question: 'What is the name of IIITA’s annual inter-college sports fest?',
        options: ['Aparoksha', 'Effervescence', 'Asmita', 'Spardha'],
        correctIndex: 2,
        explanation: 'Asmita is IIITA’s annual sports festival.',
        category: 'campus',
        difficulty: 'medium',
      },
    ],
  ])('accepts %s', (_label, trivia) => {
    expect(createTriviaQuestionSchema.parse(trivia)).toEqual(trivia);
  });

  it('rejects a correct answer index past the last option', () => {
    expect(issuesOf(createTriviaQuestionSchema, { ...festQuestion, correctIndex: 4 })).toEqual([
      { path: 'correctIndex', message: 'Correct answer index must point to one of the options' },
    ]);
  });

  it('rejects options that differ only in case or spacing', () => {
    const options = ['Civil Lines', 'Jhalwa', ' jhalwa ', 'Naini'];
    expect(issuesOf(createTriviaQuestionSchema, { ...festQuestion, options })).toEqual([
      { path: 'options.2', message: 'Options must all be different' },
    ]);
  });

  it.each([
    [['Effervescence'], 'Give at least 2 options'],
    [['A', 'B', 'C', 'D', 'E', 'F', 'G'], 'Give at most 6 options'],
  ])('rejects %j as the options', (options, message) => {
    expect(issuesOf(createTriviaQuestionSchema, { ...festQuestion, options })).toEqual([
      { path: 'options', message },
    ]);
  });

  it('rejects an unknown difficulty', () => {
    expect(issuesOf(createTriviaQuestionSchema, { ...festQuestion, difficulty: 'expert' })).toEqual(
      [{ path: 'difficulty', message: 'Difficulty must be one of: easy, medium, hard' }],
    );
  });
});

describe('createQuestSchema', () => {
  const firstFootsteps = {
    slug: 'first-footsteps-jhalwa',
    title: 'First Footsteps in Jhalwa',
    description: 'Visit and review your first 3 approved campus or Jhalwa spots.',
    category: 'exploration',
    xpReward: 50,
    requirement: { action: 'visit_places', count: 3 },
    targetCount: 3,
    sortOrder: 1,
  };

  it.each([
    ['First Footsteps in Jhalwa', firstFootsteps],
    [
      'Midnight Owl Survival',
      {
        slug: 'midnight-owl-canteen',
        title: 'Midnight Owl Survival',
        description: 'Check in at a late-night spot open past midnight.',
        category: 'nightlife',
        xpReward: 75,
        requirement: { action: 'late_night_checkin', count: 1 },
        targetCount: 1,
        sortOrder: 2,
      },
    ],
  ])('accepts %s', (_label, quest) => {
    expect(createQuestSchema.parse(quest)).toEqual(quest);
  });

  it('rejects a slug with spaces or capitals', () => {
    expect(issuesOf(createQuestSchema, { ...firstFootsteps, slug: 'First Footsteps' })).toEqual([
      { path: 'slug', message: 'Slug can only use lowercase letters, numbers and single hyphens' },
    ]);
  });

  it('rejects a quest worth no XP', () => {
    expect(issuesOf(createQuestSchema, { ...firstFootsteps, xpReward: 0 })).toEqual([
      { path: 'xpReward', message: 'XP reward must be a whole number from 1 to 1000' },
    ]);
  });

  it('rejects a requirement count of zero', () => {
    const requirement = { action: 'visit_places', count: 0 };
    expect(issuesOf(createQuestSchema, { ...firstFootsteps, requirement })).toEqual([
      {
        path: 'requirement.count',
        message: 'Requirement count must be a whole number from 1 to 1000',
      },
    ]);
  });
});

describe('createBadgeSchema', () => {
  const campusPioneer = {
    slug: 'campus-pioneer',
    name: 'Campus Pioneer',
    description: 'Completed the starter exploration quest in IIITA & Jhalwa.',
    icon: 'compass',
    tier: 'bronze',
    criteria: { questSlug: 'first-footsteps-jhalwa' },
  };

  it.each([
    ['Campus Pioneer', campusPioneer],
    [
      'Night Owl Survivor',
      {
        slug: 'night-owl-survivor',
        name: 'Night Owl Survivor',
        description: 'Navigated late-night study rooms and hostel canteens.',
        icon: 'moon',
        tier: 'silver',
        criteria: { questSlug: 'midnight-owl-canteen' },
      },
    ],
  ])('accepts %s', (_label, badge) => {
    expect(createBadgeSchema.parse(badge)).toEqual(badge);
  });

  it('rejects an unknown tier', () => {
    expect(issuesOf(createBadgeSchema, { ...campusPioneer, tier: 'diamond' })).toEqual([
      { path: 'tier', message: 'Tier must be one of: bronze, silver, gold' },
    ]);
  });

  it('rejects nested values in the criteria', () => {
    const criteria = { questSlug: { slug: 'first-footsteps-jhalwa' } };
    expect(issuesOf(createBadgeSchema, { ...campusPioneer, criteria })).toEqual([
      {
        path: 'criteria.questSlug',
        message: 'Criteria values must be text, numbers or true/false',
      },
    ]);
  });
});

describe('createNpcSchema', () => {
  const canteenNpc = {
    placeId,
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
  };

  it.each([
    ['the canteen NPC', canteenNpc],
    [
      'the library NPC',
      {
        placeId,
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
    ],
  ])('accepts %s', (_label, npc) => {
    expect(createNpcSchema.parse(npc)).toEqual(npc);
  });

  it('rejects an unknown facing direction', () => {
    expect(issuesOf(createNpcSchema, { ...canteenNpc, facing: 'north' })).toEqual([
      { path: 'facing', message: 'Facing must be one of: up, down, left, right' },
    ]);
  });

  it('rejects a negative tile position', () => {
    expect(issuesOf(createNpcSchema, { ...canteenNpc, tileX: -1 })).toEqual([
      { path: 'tileX', message: 'Tile X must be a whole number from 0 to 1000' },
    ]);
  });

  it('rejects a sprite key that is not lowercase with underscores', () => {
    expect(issuesOf(createNpcSchema, { ...canteenNpc, spriteKey: 'NPC Chef' })).toEqual([
      {
        path: 'spriteKey',
        message: 'Sprite key can only use lowercase letters, numbers and single underscores',
      },
    ]);
  });

  it('needs a greeting', () => {
    const dialogue = { tip: 'BH-1 Nescafe stays open until 03:30 on most lab nights.' };
    expect(issuesOf(createNpcSchema, { ...canteenNpc, dialogue })).toEqual([
      { path: 'dialogue.greeting', message: 'Greeting is required' },
    ]);
  });
});

describe('createReportSchema', () => {
  const report = {
    targetType: 'review',
    targetId: 'cm4x9a1b20003qz7vabcd1234',
    placeId,
    reason: 'spam',
  };

  it('accepts a report', () => {
    expect(createReportSchema.parse(report)).toEqual(report);
  });

  it('rejects a target type that cannot be reported', () => {
    expect(issuesOf(createReportSchema, { ...report, targetType: 'profile' })).toEqual([
      {
        path: 'targetType',
        message: 'Target type must be one of: place, photo, review, lore, trivia',
      },
    ]);
  });

  it('needs details when the reason is "other"', () => {
    expect(issuesOf(createReportSchema, { ...report, reason: 'other', details: '   ' })).toEqual([
      { path: 'details', message: 'Add some details when the reason is "other"' },
    ]);
    const withDetails = { ...report, reason: 'other', details: 'Copied from another review.' };
    expect(createReportSchema.parse(withDetails)).toEqual(withDetails);
  });
});

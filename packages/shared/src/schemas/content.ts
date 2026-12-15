import { z } from 'zod';
import { id, key, oneOf, optionalText, slugSchema, text, wholeNumber } from './common.js';

export const TRIVIA_DIFFICULTIES = ['easy', 'medium', 'hard'] as const;
export const BADGE_TIERS = ['bronze', 'silver', 'gold'] as const;
export const NPC_FACINGS = ['up', 'down', 'left', 'right'] as const;
export const REPORT_TARGET_TYPES = ['place', 'photo', 'review', 'lore', 'trivia'] as const;
export const REPORT_REASONS = ['spam', 'inaccurate', 'offensive', 'duplicate', 'other'] as const;

export const triviaDifficultySchema = oneOf('Difficulty', TRIVIA_DIFFICULTIES);
export const badgeTierSchema = oneOf('Tier', BADGE_TIERS);
export const npcFacingSchema = oneOf('Facing', NPC_FACINGS);
export const reportTargetTypeSchema = oneOf('Target type', REPORT_TARGET_TYPES);
export const reportReasonSchema = oneOf('Reason', REPORT_REASONS);

// null means "not linked to a place", as in the seed data.
const optionalPlaceId = id('Place ID').nullish();

// The place comes from the route and the author from the session.
export const createLoreSchema = z.object({
  title: text('Title', 3, 100),
  content: text('Content', 20, 2000),
  era: optionalText('Era', 40),
});

export const createTriviaQuestionSchema = z
  .object({
    placeId: optionalPlaceId,
    question: text('Question', 10, 300),
    options: z
      .array(text('Option', 1, 100), { required_error: 'Options are required' })
      .min(2, 'Give at least 2 options')
      .max(6, 'Give at most 6 options'),
    correctIndex: wholeNumber('Correct answer index', 0, 5),
    explanation: optionalText('Explanation', 500),
    category: text('Category', 1, 40).optional(),
    difficulty: triviaDifficultySchema.optional(),
  })
  .superRefine((trivia, ctx) => {
    const seen = new Set<string>();
    trivia.options.forEach((option, index) => {
      const normalized = option.toLowerCase();
      if (seen.has(normalized)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['options', index],
          message: 'Options must all be different',
        });
      }
      seen.add(normalized);
    });

    if (Number.isInteger(trivia.correctIndex) && trivia.correctIndex >= trivia.options.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['correctIndex'],
        message: 'Correct answer index must point to one of the options',
      });
    }
  });

export const createQuestSchema = z.object({
  slug: slugSchema,
  title: text('Title', 3, 80),
  description: text('Description', 10, 500),
  category: text('Category', 2, 40),
  xpReward: wholeNumber('XP reward', 1, 1000),
  requirement: z.object(
    {
      action: key('Requirement action'),
      count: wholeNumber('Requirement count', 1, 1000),
    },
    { required_error: 'Requirement is required' },
  ),
  targetCount: wholeNumber('Target count', 1, 1000).optional(),
  isActive: z.boolean().optional(),
  sortOrder: wholeNumber('Sort order', 0, 1000).optional(),
});

export const createBadgeSchema = z.object({
  slug: slugSchema,
  name: text('Name', 3, 60),
  description: text('Description', 10, 300),
  icon: key('Icon'),
  tier: badgeTierSchema.optional(),
  // Flat values only, such as { questSlug: 'first-footsteps-jhalwa' }.
  criteria: z
    .record(
      z.string(),
      z.union([z.string(), z.number(), z.boolean()], {
        errorMap: () => ({ message: 'Criteria values must be text, numbers or true/false' }),
      }),
    )
    .optional(),
});

export const createNpcSchema = z.object({
  placeId: optionalPlaceId,
  name: text('Name', 2, 60),
  role: text('Role', 2, 60),
  spriteKey: key('Sprite key'),
  mapZone: text('Map zone', 2, 60),
  tileX: wholeNumber('Tile X', 0, 1000),
  tileY: wholeNumber('Tile Y', 0, 1000),
  facing: npcFacingSchema.optional(),
  dialogue: z.object(
    {
      greeting: text('Greeting', 1, 280),
      tip: optionalText('Tip', 280),
    },
    { required_error: 'Dialogue is required' },
  ),
  isActive: z.boolean().optional(),
});

// The reporter comes from the session.
export const createReportSchema = z
  .object({
    targetType: reportTargetTypeSchema,
    targetId: id('Target ID'),
    placeId: optionalPlaceId,
    reason: reportReasonSchema,
    details: optionalText('Details', 1000),
  })
  .superRefine((report, ctx) => {
    if (report.reason === 'other' && !report.details) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['details'],
        message: 'Add some details when the reason is "other"',
      });
    }
  });

export type TriviaDifficulty = z.infer<typeof triviaDifficultySchema>;
export type BadgeTier = z.infer<typeof badgeTierSchema>;
export type NpcFacing = z.infer<typeof npcFacingSchema>;
export type ReportTargetType = z.infer<typeof reportTargetTypeSchema>;
export type ReportReason = z.infer<typeof reportReasonSchema>;
export type CreateLoreInput = z.infer<typeof createLoreSchema>;
export type CreateTriviaQuestionInput = z.infer<typeof createTriviaQuestionSchema>;
export type CreateQuestInput = z.infer<typeof createQuestSchema>;
export type CreateBadgeInput = z.infer<typeof createBadgeSchema>;
export type CreateNpcInput = z.infer<typeof createNpcSchema>;
export type CreateReportInput = z.infer<typeof createReportSchema>;

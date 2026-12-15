import { describe, expect, it } from 'vitest';
import {
  APP_NAME,
  createBadgeSchema,
  createLoreSchema,
  createNpcSchema,
  createPlaceSchema,
  createQuestSchema,
  createReportSchema,
  createReviewSchema,
  createTriviaQuestionSchema,
  placeHourSchema,
  placeItemSchema,
} from './index';

describe('@campusquest/shared', () => {
  it('exports APP_NAME', () => {
    expect(APP_NAME).toBe('CampusQuest: Jhalwa Edition');
  });

  it('exports the validation schemas', () => {
    const schemas = [
      createPlaceSchema,
      placeHourSchema,
      placeItemSchema,
      createReviewSchema,
      createLoreSchema,
      createTriviaQuestionSchema,
      createQuestSchema,
      createBadgeSchema,
      createNpcSchema,
      createReportSchema,
    ];
    for (const schema of schemas) {
      expect(schema.safeParse).toBeTypeOf('function');
    }
  });
});

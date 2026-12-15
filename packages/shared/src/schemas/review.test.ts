import { describe, expect, it } from 'vitest';
import { type ZodTypeAny } from 'zod';
import { createReviewSchema } from './review.js';

function issuesOf(schema: ZodTypeAny, input: unknown) {
  const result = schema.safeParse(input);
  if (result.success) throw new Error('Expected the payload to be rejected');
  return result.error.issues.map(({ path, message }) => ({ path: path.join('.'), message }));
}

describe('createReviewSchema', () => {
  it('accepts a full review', () => {
    const review = { rating: 5, comment: 'Best cutting chai near the gate.', visitCostInr: 30 };
    expect(createReviewSchema.parse(review)).toEqual(review);
  });

  it('accepts a rating on its own', () => {
    expect(createReviewSchema.parse({ rating: 3 })).toEqual({ rating: 3 });
  });

  it('drops fields that come from the route or the session', () => {
    const parsed = createReviewSchema.parse({
      rating: 4,
      placeId: 'abc',
      authorId: 'someone-else',
    });
    expect(parsed).toEqual({ rating: 4 });
  });

  it.each([0, 6, 3.5, '5'])('rejects a rating of %j', (rating) => {
    expect(issuesOf(createReviewSchema, { rating })).toEqual([
      { path: 'rating', message: 'Rating must be a whole number from 1 to 5' },
    ]);
  });

  it('needs a rating', () => {
    expect(issuesOf(createReviewSchema, { comment: 'Nice' })).toEqual([
      { path: 'rating', message: 'Rating is required' },
    ]);
  });

  it('rejects a negative visit cost', () => {
    expect(issuesOf(createReviewSchema, { rating: 4, visitCostInr: -10 })).toEqual([
      { path: 'visitCostInr', message: "Visit cost can't be negative" },
    ]);
  });

  it('rejects a comment over 1000 characters', () => {
    expect(issuesOf(createReviewSchema, { rating: 4, comment: 'a'.repeat(1001) })).toEqual([
      { path: 'comment', message: 'Comment must be at most 1000 characters' },
    ]);
  });
});

import { z } from 'zod';
import { optionalText, rupees, wholeNumber } from './common.js';

// The place comes from the route and the author from the session, so neither is in the body.
export const createReviewSchema = z.object({
  rating: wholeNumber('Rating', 1, 5),
  comment: optionalText('Comment', 1000),
  visitCostInr: rupees('Visit cost').optional(),
});

export type CreateReviewInput = z.infer<typeof createReviewSchema>;

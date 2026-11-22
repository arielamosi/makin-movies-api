import { z } from 'zod';

export const createReviewSchema = z.object({
  rating: z.number().int().min(1, 'Rating must be at least 1').max(10, 'Rating must be at most 10'),
  text: z.string().min(1, 'Review text is required')
});

export const updateReviewSchema = createReviewSchema.partial().refine(
  (data) => data.rating !== undefined || data.text !== undefined,
  { message: 'At least one of rating or text must be provided' }
);

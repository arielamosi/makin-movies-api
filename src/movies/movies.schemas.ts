import { z } from 'zod';

export const createMovieSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  releaseYear: z.number().int().min(1888, 'Release year must be 1888 or later').max(new Date().getFullYear() + 5),
  genre: z.array(z.string()).min(1, 'At least one genre is required'),
  director: z.string().min(1, 'Director is required'),
  cast: z.array(z.string()).min(1, 'At least one cast member is required'),
  description: z.string().min(1, 'Description is required')
});

export const updateMovieSchema = createMovieSchema.partial();

import * as reviewsDal from './reviews.dal';
import * as moviesDal from '../movies/movies.dal';
import { updateMovieById } from '../movies/movies.dal';
import { createError } from '../common/errors';
import { Review } from './reviews.dal';

export const getMovieReviews = async (movieId: string, page: number = 1, limit: number = 10) => {
  const skip = (page - 1) * limit;
  const reviews = await reviewsDal.findReviewsByMovie(movieId, skip, limit);
  return reviews;
};

export const addReview = async (movieId: string, userId: string, reviewData: Partial<Review>) => {
  // Check movie exists
  const movie = await moviesDal.findMovieById(movieId);
  if (!movie) throw createError('Movie not found', 404);

  // Create review (unique index enforces 1 review per user per movie)
  const review = await reviewsDal.insertReview({
    ...reviewData,
    movie: movie._id,
    user: userId as any
  });

  // Recalculate movie stats
  const stats = await reviewsDal.calculateMovieStats(movieId);
  await updateMovieById(movieId, stats);

  return review;
};

export const updateReview = async (id: string, userId: string, updateData: Partial<Review>) => {
  const review = await reviewsDal.findReviewById(id);
  if (!review) throw createError('Review not found', 404);

  // Only the owner can update
  const reviewUserId = (review.user as any)?._id?.toString() || review.user.toString();
  if (reviewUserId !== userId) {
    throw createError('Not authorized to update this review', 403);
  }

  const updated = await reviewsDal.updateReviewById(id, {
    rating: updateData.rating,
    text: updateData.text
  });

  // Recalculate movie stats
  const stats = await reviewsDal.calculateMovieStats(review.movie.toString());
  await updateMovieById(review.movie.toString(), stats);

  return updated;
};

export const deleteReview = async (id: string, userId: string, userRole: string) => {
  const review = await reviewsDal.findReviewById(id);
  if (!review) throw createError('Review not found', 404);

  // Owner or admin can delete
  const reviewUserId = (review.user as any)?._id?.toString() || review.user.toString();
  if (reviewUserId !== userId && userRole !== 'admin') {
    throw createError('Not authorized to delete this review', 403);
  }

  await reviewsDal.deleteReviewById(id);

  // Recalculate movie stats
  const stats = await reviewsDal.calculateMovieStats(review.movie.toString());
  await updateMovieById(review.movie.toString(), stats);

  return { message: 'Review deleted' };
};

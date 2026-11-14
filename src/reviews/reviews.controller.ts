import { Request, Response } from 'express';
import { catchAsync } from '../common/catchAsync';
import * as reviewsService from './reviews.service';

export const getMovieReviews = catchAsync(async (req: Request, res: Response) => {
  const { movieId } = req.params;
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;
  const reviews = await reviewsService.getMovieReviews(movieId, page, limit);
  res.status(200).json(reviews);
});

export const addReview = catchAsync(async (req: Request, res: Response) => {
  const { movieId } = req.params;
  const userId = req.user!._id!.toString();
  const review = await reviewsService.addReview(movieId, userId, req.body);
  res.status(201).json(review);
});

export const updateReview = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user!._id!.toString();
  const review = await reviewsService.updateReview(req.params.id, userId, req.body);
  res.status(200).json(review);
});

export const deleteReview = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user!._id!.toString();
  const userRole = req.user!.role;
  const result = await reviewsService.deleteReview(req.params.id, userId, userRole);
  res.status(200).json(result);
});

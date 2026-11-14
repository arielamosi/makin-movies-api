import { Request, Response } from 'express';
import { catchAsync } from '../common/catchAsync';
import * as moviesService from './movies.service';

export const getMovies = catchAsync(async (req: Request, res: Response) => {
  const result = await moviesService.getAll(req.query as any);
  res.status(200).json(result);
});

export const getMovieById = catchAsync(async (req: Request, res: Response) => {
  const movie = await moviesService.getById(req.params.id);
  res.status(200).json(movie);
});

export const createMovie = catchAsync(async (req: Request, res: Response) => {
  const movie = await moviesService.create(req.body, req.user!._id!.toString());
  res.status(201).json(movie);
});

export const updateMovie = catchAsync(async (req: Request, res: Response) => {
  const movie = await moviesService.update(req.params.id, req.body);
  res.status(200).json(movie);
});

export const deleteMovie = catchAsync(async (req: Request, res: Response) => {
  const result = await moviesService.remove(req.params.id);
  res.status(200).json(result);
});

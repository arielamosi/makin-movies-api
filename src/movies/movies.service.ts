import * as moviesDal from './movies.dal';
import * as reviewsDal from '../reviews/reviews.dal';
import { createError } from '../common/errors';
import { Movie, MovieFilter } from './movies.dal';

export const getAll = async (filters: MovieFilter) => {
  const page = Number(filters.page) || 1;
  const limit = Number(filters.limit) || 10;
  const skip = (page - 1) * limit;

  const mongoFilter: any = {};
  if (filters.genre) mongoFilter.genre = filters.genre;
  if (filters.year) mongoFilter.releaseYear = Number(filters.year);
  if (filters.director) mongoFilter.director = { $regex: filters.director, $options: 'i' };
  if (filters.q) {
    mongoFilter.$or = [
      { title: { $regex: filters.q, $options: 'i' } },
      { description: { $regex: filters.q, $options: 'i' } },
      { director: { $regex: filters.q, $options: 'i' } }
    ];
  }

  const [movies, total] = await Promise.all([
    moviesDal.findMovies(mongoFilter, skip, limit),
    moviesDal.countMovies(mongoFilter)
  ]);

  return { movies, total, page, totalPages: Math.ceil(total / limit) };
};

export const getById = async (id: string) => {
  const movie = await moviesDal.findMovieById(id);
  if (!movie) throw createError('Movie not found', 404);
  return movie;
};

export const create = async (movieData: Partial<Movie>, adminId: string) => {
  return moviesDal.insertMovie({ ...movieData, createdBy: adminId as any });
};

export const update = async (id: string, updateData: Partial<Movie>) => {
  const movie = await moviesDal.updateMovieById(id, updateData);
  if (!movie) throw createError('Movie not found', 404);
  return movie;
};

export const remove = async (id: string) => {
  const movie = await moviesDal.deleteMovieById(id);
  if (!movie) throw createError('Movie not found', 404);
  await reviewsDal.deleteReviewsByMovieId(id);
  return { message: 'Movie and associated reviews deleted' };
};

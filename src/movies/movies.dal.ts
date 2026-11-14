import { Schema, model, Types } from 'mongoose';

export type Movie = {
  _id?: Types.ObjectId;
  title: string;
  releaseYear: number;
  genre: string[];
  director: string;
  cast: string[];
  description: string;
  averageRating: number;
  reviewCount: number;
  createdBy: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
};

export type MovieFilter = {
  q?: string;
  genre?: string;
  year?: number;
  director?: string;
  page?: number;
  limit?: number;
};

const movieSchema = new Schema<Movie>(
  {
    title: { type: String, required: true, trim: true, index: true },
    releaseYear: { type: Number, required: true },
    genre: { type: [String], required: true },
    director: { type: String, required: true, trim: true },
    cast: { type: [String], required: true },
    description: { type: String, required: true, trim: true },
    averageRating: { type: Number, default: 0, min: 0, max: 10 },
    reviewCount: { type: Number, default: 0, min: 0 },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true }
  },
  { timestamps: true }
);

movieSchema.index({ title: 'text', director: 'text', description: 'text' });

export const MovieModel = model<Movie>('Movie', movieSchema);

export const findMovies = (filter: any, skip: number, limit: number) =>
  MovieModel.find(filter).skip(skip).limit(limit).sort({ createdAt: -1 });
export const countMovies = (filter: any) => MovieModel.countDocuments(filter);
export const findMovieById = (id: string) => MovieModel.findById(id);
export const insertMovie = (data: Partial<Movie>) => MovieModel.create(data);
export const updateMovieById = (id: string, data: Partial<Movie>) =>
  MovieModel.findByIdAndUpdate(id, data, { new: true });
export const deleteMovieById = (id: string) => MovieModel.findByIdAndDelete(id);

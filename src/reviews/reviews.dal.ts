import { Schema, model, Types } from 'mongoose';

export type Review = {
  _id?: Types.ObjectId;
  movie: Types.ObjectId;
  user: Types.ObjectId;
  rating: number;
  text: string;
  createdAt?: Date;
  updatedAt?: Date;
};

const reviewSchema = new Schema<Review>(
  {
    movie: { type: Schema.Types.ObjectId, ref: 'Movie', required: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    rating: { type: Number, required: true, min: 1, max: 10 },
    text: { type: String, required: true, trim: true }
  },
  { timestamps: true }
);

reviewSchema.index({ movie: 1, user: 1 }, { unique: true });

export const ReviewModel = model<Review>('Review', reviewSchema);

export const findReviewsByMovie = (movieId: string, skip: number, limit: number) =>
  ReviewModel.find({ movie: movieId }).populate('user', 'name').skip(skip).limit(limit).sort({ createdAt: -1 });
export const findReviewById = (id: string) => ReviewModel.findById(id).populate('user', 'name');
export const insertReview = (data: Partial<Review>) => ReviewModel.create(data);
export const updateReviewById = (id: string, data: Partial<Review>) =>
  ReviewModel.findByIdAndUpdate(id, data, { new: true });
export const deleteReviewById = (id: string) => ReviewModel.findByIdAndDelete(id);
export const deleteReviewsByMovieId = (movieId: string) => ReviewModel.deleteMany({ movie: movieId });

export const calculateMovieStats = async (movieId: Types.ObjectId | string) => {
  const stats = await ReviewModel.aggregate([
    { $match: { movie: new Types.ObjectId(movieId) } },
    {
      $group: {
        _id: '$movie',
        reviewCount: { $sum: 1 },
        averageRating: { $avg: '$rating' }
      }
    }
  ]);

  return {
    reviewCount: stats[0]?.reviewCount || 0,
    averageRating: stats[0] ? Math.round(stats[0].averageRating * 10) / 10 : 0
  };
};

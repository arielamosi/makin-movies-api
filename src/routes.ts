import { Router } from 'express';
import * as usersController from './users/users.controller';
import * as moviesController from './movies/movies.controller';
import * as reviewsController from './reviews/reviews.controller';
import { protect, restrictToAdmin } from './common/auth.middleware';
import { validate } from './common/validate.middleware';
import { registerSchema, loginSchema } from './users/users.schemas';
import { createMovieSchema, updateMovieSchema } from './movies/movies.schemas';
import { createReviewSchema, updateReviewSchema } from './reviews/reviews.schemas';

const router = Router();

// Auth & Users
router.post('/auth/register', validate(registerSchema), usersController.register);
router.post('/auth/login', validate(loginSchema), usersController.login);
router.get('/auth/me', protect, usersController.getMe);

// Movies
router.get('/movies', moviesController.getMovies);
router.get('/movies/:id', moviesController.getMovieById);
router.post('/movies', protect, restrictToAdmin, validate(createMovieSchema), moviesController.createMovie);
router.put('/movies/:id', protect, restrictToAdmin, validate(updateMovieSchema), moviesController.updateMovie);
router.delete('/movies/:id', protect, restrictToAdmin, moviesController.deleteMovie);

// Reviews
router.get('/movies/:movieId/reviews', reviewsController.getMovieReviews);
router.post('/movies/:movieId/reviews', protect, validate(createReviewSchema), reviewsController.addReview);
router.put('/reviews/:id', protect, validate(updateReviewSchema), reviewsController.updateReview);
router.delete('/reviews/:id', protect, reviewsController.deleteReview);

export default router;

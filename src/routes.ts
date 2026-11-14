import { Router } from 'express';
import * as usersController from './users/users.controller';
import * as moviesController from './movies/movies.controller';
import * as reviewsController from './reviews/reviews.controller';
import { protect, restrictToAdmin } from './common/auth.middleware';

const router = Router();

// Auth & Users
router.post('/auth/register', usersController.register);
router.post('/auth/login', usersController.login);
router.get('/auth/me', protect, usersController.getMe);

// Movies
router.get('/movies', moviesController.getMovies);
router.get('/movies/:id', moviesController.getMovieById);
router.post('/movies', protect, restrictToAdmin, moviesController.createMovie);
router.put('/movies/:id', protect, restrictToAdmin, moviesController.updateMovie);
router.delete('/movies/:id', protect, restrictToAdmin, moviesController.deleteMovie);

// Reviews
router.get('/movies/:movieId/reviews', reviewsController.getMovieReviews);
router.post('/movies/:movieId/reviews', protect, reviewsController.addReview);
router.put('/reviews/:id', protect, reviewsController.updateReview);
router.delete('/reviews/:id', protect, reviewsController.deleteReview);

export default router;

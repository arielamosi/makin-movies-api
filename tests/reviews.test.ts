import request from 'supertest';
import app from '../src/app';

describe('Reviews Module', () => {
  let adminToken: string;
  let user1Token: string;
  let user2Token: string;
  let movieId: string;
  let reviewId: string;

  const adminUser = { name: 'Admin', email: 'admin@example.com', password: 'password123', role: 'admin' as const };
  const user1 = { name: 'User One', email: 'user1@example.com', password: 'password123', role: 'user' as const };
  const user2 = { name: 'User Two', email: 'user2@example.com', password: 'password123', role: 'user' as const };

  const movieData = {
    title: 'Inception',
    releaseYear: 2010,
    genre: ['Sci-Fi', 'Thriller'],
    director: 'Christopher Nolan',
    cast: ['Leonardo DiCaprio'],
    description: 'A thief who steals corporate secrets through dream-sharing technology.',
  };

  beforeEach(async () => {
    const adminRes = await request(app).post('/auth/register').send(adminUser);
    adminToken = adminRes.body.token;

    const user1Res = await request(app).post('/auth/register').send(user1);
    user1Token = user1Res.body.token;

    const user2Res = await request(app).post('/auth/register').send(user2);
    user2Token = user2Res.body.token;

    const movieRes = await request(app)
      .post('/movies')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(movieData);
    movieId = movieRes.body._id;

    const reviewRes = await request(app)
      .post(`/movies/${movieId}/reviews`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ rating: 8, text: 'Great movie!' });
    reviewId = reviewRes.body._id;
  });

  describe('GET /movies/:movieId/reviews', () => {
    it('should return reviews for a movie', async () => {
      const res = await request(app).get(`/movies/${movieId}/reviews`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThan(0);
    });
  });

  describe('POST /movies/:movieId/reviews', () => {
    it('should create a review for authenticated user', async () => {
      const res = await request(app)
        .post(`/movies/${movieId}/reviews`)
        .set('Authorization', `Bearer ${user2Token}`)
        .send({ rating: 9, text: 'Amazing film!' });
      expect(res.status).toBe(201);
      expect(res.body.rating).toBe(9);
    });

    it('should return 409 when user submits duplicate review', async () => {
      const res = await request(app)
        .post(`/movies/${movieId}/reviews`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ rating: 5, text: 'Trying to submit again' });
      expect(res.status).toBe(409);
    });

    it('should return 401 when unauthenticated', async () => {
      const res = await request(app)
        .post(`/movies/${movieId}/reviews`)
        .send({ rating: 7, text: 'No auth' });
      expect(res.status).toBe(401);
    });

    it('should update movie averageRating after review is added', async () => {
      await request(app)
        .post(`/movies/${movieId}/reviews`)
        .set('Authorization', `Bearer ${user2Token}`)
        .send({ rating: 10, text: 'Perfect!' });

      const movieRes = await request(app).get(`/movies/${movieId}`);
      expect(movieRes.body.averageRating).toBeGreaterThan(0);
      expect(movieRes.body.reviewCount).toBe(2);
    });
  });

  describe('PUT /reviews/:id', () => {
    it('should update a review by its owner', async () => {
      const res = await request(app)
        .put(`/reviews/${reviewId}`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ rating: 7, text: 'Updated review' });
      expect(res.status).toBe(200);
      expect(res.body.rating).toBe(7);
    });

    it('should return 403 when another user tries to update', async () => {
      const res = await request(app)
        .put(`/reviews/${reviewId}`)
        .set('Authorization', `Bearer ${user2Token}`)
        .send({ rating: 1, text: 'Hacked' });
      expect(res.status).toBe(403);
    });
  });

  describe('DELETE /reviews/:id', () => {
    it('should allow owner to delete their review', async () => {
      const res = await request(app)
        .delete(`/reviews/${reviewId}`)
        .set('Authorization', `Bearer ${user1Token}`);
      expect(res.status).toBe(200);
    });

    it('should allow admin to delete any review', async () => {
      const res = await request(app)
        .delete(`/reviews/${reviewId}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
    });

    it('should return 403 when another user tries to delete', async () => {
      const res = await request(app)
        .delete(`/reviews/${reviewId}`)
        .set('Authorization', `Bearer ${user2Token}`);
      expect(res.status).toBe(403);
    });
  });
});

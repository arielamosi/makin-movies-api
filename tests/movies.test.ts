import request from 'supertest';
import app from '../src/app';

describe('Movies Module', () => {
  let adminToken: string;
  let userToken: string;
  let movieId: string;

  const adminUser = { name: 'Admin User', email: 'admin@example.com', password: 'password123', role: 'admin' as const };
  const regularUser = { name: 'Regular User', email: 'user@example.com', password: 'password123', role: 'user' as const };

  const movieData = {
    title: 'The Matrix',
    releaseYear: 1999,
    genre: ['Action', 'Sci-Fi'],
    director: 'The Wachowskis',
    cast: ['Keanu Reeves', 'Laurence Fishburne'],
    description: 'A computer hacker learns about the true nature of reality.',
  };

  beforeEach(async () => {
    const adminRes = await request(app).post('/auth/register').send(adminUser);
    adminToken = adminRes.body.token;

    const userRes = await request(app).post('/auth/register').send(regularUser);
    userToken = userRes.body.token;

    const movieRes = await request(app)
      .post('/movies')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(movieData);
    movieId = movieRes.body._id;
  });

  describe('GET /movies', () => {
    it('should return paginated movies list', async () => {
      const res = await request(app).get('/movies');
      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('movies');
      expect(res.body).toHaveProperty('total');
      expect(res.body).toHaveProperty('page');
      expect(res.body).toHaveProperty('totalPages');
      expect(Array.isArray(res.body.movies)).toBe(true);
    });

    it('should filter movies by genre', async () => {
      const res = await request(app).get('/movies?genre=Action');
      expect(res.status).toBe(200);
      expect(res.body.movies.length).toBeGreaterThan(0);
    });

    it('should filter movies by year', async () => {
      const res = await request(app).get('/movies?year=1999');
      expect(res.status).toBe(200);
      expect(res.body.movies.length).toBeGreaterThan(0);
    });

    it('should search movies by query', async () => {
      const res = await request(app).get('/movies?q=Matrix');
      expect(res.status).toBe(200);
      expect(res.body.movies.length).toBeGreaterThan(0);
    });

    it('should return empty when no movies match filter', async () => {
      const res = await request(app).get('/movies?genre=NonExistentGenre');
      expect(res.status).toBe(200);
      expect(res.body.movies.length).toBe(0);
    });
  });

  describe('GET /movies/:id', () => {
    it('should return a movie by id', async () => {
      const res = await request(app).get(`/movies/${movieId}`);
      expect(res.status).toBe(200);
      expect(res.body.title).toBe(movieData.title);
    });

    it('should return 404 for non-existent movie', async () => {
      const res = await request(app).get('/movies/000000000000000000000000');
      expect(res.status).toBe(404);
    });
  });

  describe('POST /movies', () => {
    it('should create a movie when admin is authenticated', async () => {
      const res = await request(app)
        .post('/movies')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ...movieData, title: 'New Movie' });
      expect(res.status).toBe(201);
      expect(res.body.title).toBe('New Movie');
    });

    it('should return 403 when regular user tries to create a movie', async () => {
      const res = await request(app)
        .post('/movies')
        .set('Authorization', `Bearer ${userToken}`)
        .send(movieData);
      expect(res.status).toBe(403);
    });

    it('should return 401 when unauthenticated', async () => {
      const res = await request(app).post('/movies').send(movieData);
      expect(res.status).toBe(401);
    });
  });

  describe('PUT /movies/:id', () => {
    it('should update a movie when admin is authenticated', async () => {
      const res = await request(app)
        .put(`/movies/${movieId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ title: 'The Matrix Updated' });
      expect(res.status).toBe(200);
      expect(res.body.title).toBe('The Matrix Updated');
    });

    it('should return 403 when regular user tries to update', async () => {
      const res = await request(app)
        .put(`/movies/${movieId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ title: 'Hacked' });
      expect(res.status).toBe(403);
    });
  });

  describe('DELETE /movies/:id', () => {
    it('should delete a movie when admin is authenticated', async () => {
      const res = await request(app)
        .delete(`/movies/${movieId}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
    });

    it('should return 403 when regular user tries to delete', async () => {
      const res = await request(app)
        .delete(`/movies/${movieId}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(403);
    });
  });
});

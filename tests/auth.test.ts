import request from 'supertest';
import app from '../src/app';

describe('Auth & Users Module', () => {
  const testUser = {
    name: 'John Doe',
    email: 'john@example.com',
    password: 'password123',
    role: 'user' as const
  };

  // ─────────────────────────────────────────────────────────────
  // POST /auth/register
  // ─────────────────────────────────────────────────────────────
  describe('POST /auth/register', () => {
    it('should register a new user successfully with 201 status and return user & token', async () => {
      const res = await request(app).post('/auth/register').send(testUser);

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('token');
      expect(typeof res.body.token).toBe('string');
      expect(res.body.token.length).toBeGreaterThan(10);
      expect(res.body).toHaveProperty('user');
      expect(res.body.user).toMatchObject({
        name: testUser.name,
        email: testUser.email,
        role: 'user'
      });
      // password must never be exposed
      expect(res.body.user.password).toBeUndefined();
      expect(res.body.user.id ?? res.body.user._id).toBeDefined();
    });

    it('should default role to "user" when role is not provided', async () => {
      const res = await request(app).post('/auth/register').send({
        name: testUser.name,
        email: testUser.email,
        password: testUser.password
      });

      expect(res.status).toBe(201);
      expect(res.body.user.role).toBe('user');
    });

    it('should return 409 Conflict when registering with a duplicate email', async () => {
      await request(app).post('/auth/register').send(testUser);

      const res = await request(app).post('/auth/register').send({
        name: 'Another Name',
        email: testUser.email,
        password: 'anotherpassword'
      });

      expect(res.status).toBe(409);
      expect(res.body).toHaveProperty('message');
    });

    it('should be case-insensitive for email (treat JOHN@EXAMPLE.COM as duplicate of john@example.com)', async () => {
      await request(app).post('/auth/register').send(testUser);

      const res = await request(app).post('/auth/register').send({
        name: 'John Upper',
        email: 'JOHN@EXAMPLE.COM',
        password: 'password123'
      });

      // email is stored lowercase; duplicate index should fire
      expect(res.status).toBe(409);
    });

    it('should return 400 Bad Request when password is missing', async () => {
      const res = await request(app).post('/auth/register').send({
        name: testUser.name,
        email: testUser.email
      });

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('message');
    });

    it('should return 400 Bad Request when email is missing', async () => {
      const res = await request(app).post('/auth/register').send({
        name: testUser.name,
        password: testUser.password
      });

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('message');
    });

    it('should return 400 Bad Request when name is missing', async () => {
      const res = await request(app).post('/auth/register').send({
        email: testUser.email,
        password: testUser.password
      });

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('message');
    });

    it('should return 400 Bad Request when body is completely empty', async () => {
      const res = await request(app).post('/auth/register').send({});

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('message');
    });
  });

  // ─────────────────────────────────────────────────────────────
  // POST /auth/login
  // ─────────────────────────────────────────────────────────────
  describe('POST /auth/login', () => {
    beforeEach(async () => {
      await request(app).post('/auth/register').send(testUser);
    });

    it('should login successfully with valid credentials and return user & token', async () => {
      const res = await request(app).post('/auth/login').send({
        email: testUser.email,
        password: testUser.password
      });

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('token');
      expect(typeof res.body.token).toBe('string');
      expect(res.body).toHaveProperty('user');
      expect(res.body.user).toMatchObject({
        name: testUser.name,
        email: testUser.email,
        role: testUser.role
      });
      expect(res.body.user.password).toBeUndefined();
      expect(res.body.user.id ?? res.body.user._id).toBeDefined();
    });

    it('should return 401 Unauthorized with incorrect password', async () => {
      const res = await request(app).post('/auth/login').send({
        email: testUser.email,
        password: 'wrongpassword'
      });

      expect(res.status).toBe(401);
      expect(res.body).toHaveProperty('message');
    });

    it('should return 401 Unauthorized with non-existent email', async () => {
      const res = await request(app).post('/auth/login').send({
        email: 'nonexistent@example.com',
        password: testUser.password
      });

      expect(res.status).toBe(401);
      expect(res.body).toHaveProperty('message');
    });

    it('should return 400 Bad Request when password is missing', async () => {
      const res = await request(app).post('/auth/login').send({
        email: testUser.email
      });

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('message');
    });

    it('should return 400 Bad Request when email is missing', async () => {
      const res = await request(app).post('/auth/login').send({
        password: testUser.password
      });

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('message');
    });

    it('should return 400 Bad Request when body is completely empty', async () => {
      const res = await request(app).post('/auth/login').send({});

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('message');
    });
  });

  // ─────────────────────────────────────────────────────────────
  // GET /auth/me
  // ─────────────────────────────────────────────────────────────
  describe('GET /auth/me', () => {
    let token: string;

    beforeEach(async () => {
      const regRes = await request(app).post('/auth/register').send(testUser);
      token = regRes.body.token;
    });

    it('should return current user profile without password when valid Bearer token is provided', async () => {
      const res = await request(app)
        .get('/auth/me')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.email).toBe(testUser.email);
      expect(res.body.name).toBe(testUser.name);
      expect(res.body.role).toBe(testUser.role);
      expect(res.body.password).toBeUndefined();
      expect(res.body.id ?? res.body._id).toBeDefined();
    });

    it('should return 401 Unauthorized when Authorization header is absent', async () => {
      const res = await request(app).get('/auth/me');

      expect(res.status).toBe(401);
      expect(res.body).toHaveProperty('message');
    });

    it('should return 401 Unauthorized when token is malformed / invalid', async () => {
      const res = await request(app)
        .get('/auth/me')
        .set('Authorization', 'Bearer invalidtoken123');

      expect(res.status).toBe(401);
      expect(res.body).toHaveProperty('message');
    });

    it('should return 401 when "Bearer" prefix is missing (raw token sent)', async () => {
      const res = await request(app)
        .get('/auth/me')
        .set('Authorization', token);

      expect(res.status).toBe(401);
      expect(res.body).toHaveProperty('message');
    });
  });
});

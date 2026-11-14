# Movie Reviews REST API - Simplified System Specification

## 1. Overview & Architecture Philosophy
The project is built with **Node.js, Express, TypeScript, and MongoDB (Mongoose)** using a **Modular (Feature-based) Architecture**.

### Key Code Style Directives:
1. **Types Only (`type`)**: Strictly use TypeScript `type` aliases for all data models, schemas, and DTOs. Do **not** use `interface`.
2. **Functional Modules (No Classes)**: Services, controllers, and DAL functions are exported as plain functions. No classes (no `class MovieService`, no `new Controller()`).
3. **No `try / catch` Boilerplate**: Replaced with a lightweight `catchAsync` wrapper and a functional error creator `createError(message, statusCode)`. Exception: `auth.middleware.ts` uses `try/catch` internally for JWT verification — acceptable for middleware.
4. **Single Central Routes File**: All endpoints and their middleware chains are registered in `src/routes.ts`.

---

## 2. Eliminating `try / catch` & Classes for Errors

### 2.1 The `catchAsync` Utility
```typescript
// src/common/catchAsync.ts
import { Request, Response, NextFunction } from 'express';

export type AsyncRequestHandler = (req: Request, res: Response, next: NextFunction) => Promise<any>;

export const catchAsync = (fn: AsyncRequestHandler) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
```

### 2.2 Functional Error Handling (No Custom Error Class)
```typescript
// src/common/errors.ts
import { Request, Response, NextFunction } from 'express';

export type AppError = Error & {
  statusCode: number;
};

export const createError = (message: string, statusCode: number): AppError => {
  const err = new Error(message) as AppError;
  err.statusCode = statusCode;
  return err;
};

export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  // Handle Mongoose duplicate key error (code 11000)
  if (err.code === 11000) {
    return res.status(409).json({ message: 'Duplicate field value entered' });
  }

  res.status(statusCode).json({ message });
};
```

---

## 3. Data Models & TypeScript Types (in `*.dal.ts`)

Every module defines its data types using `type` and exports the Mongoose model and query functions directly in its `*.dal.ts` file.

### 3.1 Users DAL (`src/users/users.dal.ts`)
```typescript
import { Schema, model, Types } from 'mongoose';

export type UserRole = 'user' | 'admin';

export type User = {
  _id?: Types.ObjectId;
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  createdAt?: Date;
  updatedAt?: Date;
};

const userSchema = new Schema<User>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ['user', 'admin'], default: 'user' }
  },
  { timestamps: true }
);

export const UserModel = model<User>('User', userSchema);

// Exported DAL query functions
export const findUserByEmail = (email: string) => UserModel.findOne({ email }).select('+password');
export const findUserById = (id: string) => UserModel.findById(id);
export const createUser = (userData: Partial<User>) => UserModel.create(userData);
```

### 3.2 Movies DAL (`src/movies/movies.dal.ts`)
```typescript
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

// Search indexes
movieSchema.index({ title: 'text', director: 'text', description: 'text' });

export const MovieModel = model<Movie>('Movie', movieSchema);

// Exported DAL query functions
export const findMovies = (filter: any, skip: number, limit: number) => 
  MovieModel.find(filter).skip(skip).limit(limit).sort({ createdAt: -1 });
export const countMovies = (filter: any) => MovieModel.countDocuments(filter);
export const findMovieById = (id: string) => MovieModel.findById(id);
export const insertMovie = (data: Partial<Movie>) => MovieModel.create(data);
export const updateMovieById = (id: string, data: Partial<Movie>) => 
  MovieModel.findByIdAndUpdate(id, data, { new: true });
export const deleteMovieById = (id: string) => MovieModel.findByIdAndDelete(id);
```

### 3.3 Reviews DAL (`src/reviews/reviews.dal.ts`)
```typescript
import { Schema, model, Types } from 'mongoose';

export type Review = {
  _id?: Types.ObjectId;
  movie: Types.ObjectId;
  user: Types.ObjectId;
  rating: number; // 1 - 10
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

// Strictly 1 review per user per movie
reviewSchema.index({ movie: 1, user: 1 }, { unique: true });

export const ReviewModel = model<Review>('Review', reviewSchema);

// Exported DAL query functions
export const findReviewsByMovie = (movieId: string, skip: number, limit: number) =>
  ReviewModel.find({ movie: movieId }).populate('user', 'name').skip(skip).limit(limit).sort({ createdAt: -1 });
export const findReviewById = (id: string) => ReviewModel.findById(id).populate('user', 'name');
export const insertReview = (data: Partial<Review>) => ReviewModel.create(data);
export const updateReviewById = (id: string, data: Partial<Review>) =>
  ReviewModel.findByIdAndUpdate(id, data, { new: true });
export const deleteReviewById = (id: string) => ReviewModel.findByIdAndDelete(id);
export const deleteReviewsByMovieId = (movieId: string) => ReviewModel.deleteMany({ movie: movieId });

// Recalculate average rating & count aggregation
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
```

> **Note:** `findReviewById` populates the `user` field. When comparing ownership in the service layer, use:
> `const reviewUserId = (review.user as any)?._id?.toString() || review.user.toString();`

---

## 4. Simplified Project Structure

```
makin-movies-api/
├── src/
│   ├── users/
│   │   ├── users.controller.ts     # Functional HTTP handlers (zero try/catch)
│   │   ├── users.service.ts        # Pure exported business functions & JWT logic
│   │   └── users.dal.ts            # User type, Mongoose Schema, Model & DB queries
│   │
│   ├── movies/
│   │   ├── movies.controller.ts    # Functional HTTP handlers
│   │   ├── movies.service.ts       # Query building, search logic, admin guards
│   │   └── movies.dal.ts           # Movie type, Mongoose Schema, Model & DB queries
│   │
│   ├── reviews/
│   │   ├── reviews.controller.ts   # Functional HTTP handlers
│   │   ├── reviews.service.ts      # Review rules, 1-review limit, rating sync
│   │   └── reviews.dal.ts          # Review type, Schema, Model, Aggregation
│   │
│   ├── common/
│   │   ├── db.ts                   # MongoDB connection function
│   │   ├── catchAsync.ts           # Async wrapper (eliminates try/catch)
│   │   ├── errors.ts               # createError factory & global error middleware
│   │   ├── auth.middleware.ts      # JWT protection & admin check middlewares
│   │   └── validate.middleware.ts  # Zod validation middleware
│   │
│   ├── routes.ts                   # Centralized routing registry for the entire API
│   ├── app.ts                      # Express app setup (cors, json, router, errorHandler)
│   └── server.ts                   # Entry point: connectDB() then app.listen()
│
├── scripts/
│   └── seed.ts                     # Database seeder (10 movies, 40 reviews, 6 users)
│
├── tests/
│   ├── setup.ts                    # In-memory MongoDB lifecycle (mongodb-memory-server)
│   ├── auth.test.ts                # User registration, login, JWT
│   ├── movies.test.ts              # Movies CRUD, filtering, search, permissions
│   └── reviews.test.ts             # Review limits, rating recalculation
│
├── package.json
├── tsconfig.json
├── jest.config.ts
├── .env.example
└── README.md
```

---

## 5. Centralized Routing (`src/routes.ts`)

```typescript
import { Router } from 'express';
import * as usersController from './users/users.controller';
import * as moviesController from './movies/movies.controller';
import * as reviewsController from './reviews/reviews.controller';
import { protect, restrictToAdmin } from './common/auth.middleware';

const router = Router();

// --- Auth & Users ---
router.post('/auth/register', usersController.register);
router.post('/auth/login', usersController.login);
router.get('/auth/me', protect, usersController.getMe);

// --- Movies (Rotten Tomatoes Model: Admin manages catalog) ---
router.get('/movies', moviesController.getMovies);
router.get('/movies/:id', moviesController.getMovieById);
router.post('/movies', protect, restrictToAdmin, moviesController.createMovie);
router.put('/movies/:id', protect, restrictToAdmin, moviesController.updateMovie);
router.delete('/movies/:id', protect, restrictToAdmin, moviesController.deleteMovie);

// --- Reviews ---
router.get('/movies/:movieId/reviews', reviewsController.getMovieReviews);
router.post('/movies/:movieId/reviews', protect, reviewsController.addReview);
router.put('/reviews/:id', protect, reviewsController.updateReview);
router.delete('/reviews/:id', protect, reviewsController.deleteReview);

export default router;
```

---

## 6. Functional Service Examples (No Classes)

### Movies Service (`src/movies/movies.service.ts`)
```typescript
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
  // Cascade delete reviews
  await reviewsDal.deleteReviewsByMovieId(id);
  return { message: 'Movie and associated reviews deleted' };
};
```

### Reviews Service (`src/reviews/reviews.service.ts`)

Key responsibilities: enforce movie existence before inserting a review, recalculate `averageRating`/`reviewCount` on the parent movie after every mutation, and guard update/delete to owner only (admin may delete any review).

The **1-review-per-user-per-movie** rule is enforced by the MongoDB unique index `{ movie, user }`. A duplicate insert throws `err.code 11000`, which the global `errorHandler` converts to **409 Conflict** — no extra service-level check needed.

---

## 7. Auth Middleware (`src/common/auth.middleware.ts`)

- **`protect`** — extracts the `Bearer` token, verifies it with `jwt.verify`, loads the user from DB via `findUserById`, and attaches it to `req.user`. Uses `try/catch` internally (acceptable for middleware; not business logic).
- **`restrictToAdmin`** — checks `req.user.role === 'admin'`; throws 403 otherwise.

---

## 8. Testing Setup (`tests/setup.ts`)

Uses `mongodb-memory-server` for a fully isolated in-memory MongoDB instance per test run.

```typescript
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongod: MongoMemoryServer;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  await mongod.stop();
});
```

Registered via `setupFilesAfterEnv: ['./tests/setup.ts']` in `jest.config.ts`.

---

## 9. Seed Script (`scripts/seed.ts`)

Creates 1 admin + 5 regular users, 10 movies, and 40 reviews (4 per movie). Recalculates `averageRating` and `reviewCount` on each movie after inserting its reviews.

Run with: `npm run seed`

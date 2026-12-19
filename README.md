# Movie Reviews REST API 🎬🍿

A robust RESTful API for managing movies and user reviews, built with **Node.js**, **Express**, **TypeScript**, and **MongoDB (Mongoose)**. The project strictly adheres to clean layered architecture, functional design principles, automated testing (TDD), and comprehensive OpenAPI/Swagger documentation.

---

## 📑 Table of Contents
- [Overview](#-overview)
- [Architecture & Design Principles](#-architecture--design-principles)
- [Tech Stack](#-tech-stack)
- [Features](#-features)
- [API Endpoints](#-api-endpoints)
- [Prerequisites](#-prerequisites)
- [Installation & Setup](#-installation--setup)
- [Database Seeding](#-database-seeding)
- [Running the Application](#-running-the-application)
- [Running Automated Tests](#-running-automated-tests)
- [Swagger API Documentation](#-swagger-api-documentation)
- [Video Demonstration](#-video-demonstration)
- [Role & Permissions Matrix](#-role--permissions-matrix)

---

## 🌟 Overview
This system serves as a backend service for movie catalogs and user ratings. It supports:
- Full movie catalog management (CRUD, text search, filtering, pagination).
- User reviews and ratings (1–10) with automatic average rating and review count calculations.
- JWT-based authentication with role-based access control (`user` vs `admin`).
- Interactive Swagger UI for exploring and testing API endpoints.
- Extensive automated test suite (Unit, Integration, and API tests).

---

## 🏛 Architecture & Design Principles

The application adopts a **Modular (Feature-based) Layered Architecture** emphasizing the Single Responsibility Principle:

```
src/
├── app.ts                  # Express application setup, middlewares, swagger mounting
├── server.ts               # HTTP server entry point & DB connection
├── routes.ts               # Centralized API routes definition
├── common/                 # Shared cross-cutting concerns
│   ├── auth.middleware.ts  # JWT verification & role authorization (protect, restrictToAdmin)
│   ├── catchAsync.ts       # Functional async error wrapper (eliminates try/catch boilerplate)
│   ├── db.ts               # Mongoose connection management
│   ├── errors.ts           # Central error handler & functional error creation
│   └── validate.middleware.ts # Zod schema validation middleware
├── movies/                 # Movies feature module
│   ├── movies.controller.ts# HTTP request & response handlers
│   ├── movies.service.ts   # Business logic (filtering, search, stats)
│   ├── movies.dal.ts       # Mongoose schema, model, and database query operations
│   └── movies.schemas.ts   # Zod validation schemas
├── reviews/                # Reviews feature module
│   ├── reviews.controller.ts
│   ├── reviews.service.ts  # Business logic & aggregation stats recalculation
│   ├── reviews.dal.ts      # Mongoose schema & aggregation pipeline
│   └── reviews.schemas.ts  # Zod validation schemas
└── users/                  # Users & Auth feature module
    ├── users.controller.ts
    ├── users.service.ts    # Authentication logic (registration, bcrypt, JWT)
    ├── users.dal.ts        # Mongoose User model & DAL
    └── users.schemas.ts    # Zod validation schemas
```

### Key Engineering Practices:
1. **Clear Separation of Concerns**:
   - **Routes**: Expose API contracts, map HTTP methods, and bind middleware pipelines.
   - **Controllers**: Parse HTTP requests, delegate to services, and send HTTP responses.
   - **Services**: Contain pure business rules and data transformations.
   - **DAL (Data Access Layer)**: Encapsulate database models and Mongoose queries.
2. **Functional Error Handling**: Using `catchAsync` and a centralized `errorHandler` to eliminate repetitive `try-catch` blocks.
3. **Strict Validation**: All incoming request payloads (`body`) are validated via **Zod** schemas before reaching controllers.
4. **Data Aggregation**: Movie `averageRating` and `reviewCount` are computed automatically upon review addition, update, or deletion using MongoDB's `$avg` and `$sum` aggregation pipelines.

---

## 🛠 Tech Stack
- **Runtime & Framework**: [Node.js](https://nodejs.org/), [Express.js](https://expressjs.com/)
- **Language**: [TypeScript](https://www.typescriptlang.org/) (strict mode, custom type definitions)
- **Database & ODM**: [MongoDB](https://www.mongodb.com/), [Mongoose](https://mongoosejs.com/)
- **Authentication**: [JWT (jsonwebtoken)](https://github.com/auth0/node-jsonwebtoken), [bcryptjs](https://github.com/dcodeIO/bcrypt.js)
- **Validation**: [Zod](https://zod.dev/)
- **Documentation**: [Swagger UI Express](https://github.com/scottie1984/swagger-ui-express), [OpenAPI 3.0](https://swagger.io/specification/)
- **Testing**: [Jest](https://jestjs.io/), [Supertest](https://github.com/ladjs/supertest), [mongodb-memory-server](https://github.com/nodkz/mongodb-memory-server)

---

## 🔌 API Endpoints

### 🔐 Authentication (`/auth`)
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Register a new user | Public |
| `POST` | `/auth/login` | Authenticate user & get JWT token | Public |
| `GET` | `/auth/me` | Fetch authenticated user profile | Authenticated |

### 🎬 Movies (`/movies`)
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `GET` | `/movies` | Search/filter movies (`q`, `genre`, `year`, `director`, `page`, `limit`) | Public |
| `GET` | `/movies/:id` | Get movie details by ID (includes `averageRating` and `reviewCount`) | Public |
| `POST` | `/movies` | Create a new movie | **Admin only** |
| `PUT` | `/movies/:id` | Update movie details | **Admin only** |
| `DELETE`| `/movies/:id` | Delete movie and its associated reviews | **Admin only** |

### ✍️ Reviews (`/reviews`)
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `GET` | `/movies/:movieId/reviews` | Get paginated reviews for a movie | Public |
| `POST` | `/movies/:movieId/reviews` | Submit a review for a movie (Rating: 1–10, Text) | Authenticated |
| `PUT` | `/reviews/:id` | Update an existing review | **Owner only** |
| `DELETE`| `/reviews/:id` | Delete a review | **Owner or Admin** |

---

## ⚙️ Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher
- **MongoDB**: Local MongoDB instance running on port 27017 or a MongoDB Atlas URI (Note: automated tests use an in-memory database and do not require a running MongoDB instance).

---

## 🚀 Installation & Setup

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd makin-movies-api
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   Default `.env` configuration:
   ```env
   PORT=3000
   MONGODB_URI=mongodb://localhost:27017/makin-movies
   JWT_SECRET=supersecretjwtkey_makin_movies_2026_dev
   JWT_EXPIRES_IN=7d
   ```

---

## 🗄 Database Seeding
To populate the database with initial sample data (exceeding the required minimum of 10 movies and 30 reviews):

```bash
npm run seed
```
This script seeds:
- 1 Admin user (`admin@example.com` / `password123`)
- 5 Regular users (`user1@example.com` – `user5@example.com` / `password123`)
- **10 classic movies** across multiple genres (Action, Sci-Fi, Crime, Drama)
- **40 detailed reviews** with ratings and auto-calculated averages

---

## 💻 Running the Application

### Development Mode (with hot-reload):
```bash
npm run dev
```

### Production Build & Run:
```bash
npm run build
npm start
```
The server will start listening at: `http://localhost:3000`

---

## 🧪 Running Automated Tests
The project features a comprehensive suite of unit and integration tests executing against an isolated `mongodb-memory-server` database:

```bash
npm test
```

### Test Coverage Highlights:
- **Authentication**: Registration validation, duplicate checks, login, password hashing, JWT generation, and protected profile access.
- **Movies**: Full CRUD flow, role enforcement (admin only for write operations), search filters (`q`, `director`, `genre`), and cascade deletion of reviews.
- **Reviews**: Single review per user constraint, 1–10 rating validation, owner-only editing, cascade updates of movie `averageRating` and `reviewCount`.

---

## 📖 Swagger API Documentation
Interactive OpenAPI 3.0 documentation with full request/response schemas and authorization support:

1. Start the server (`npm run dev` or `npm start`).
2. Open your browser and navigate to:
   ```
   http://localhost:3000/api-docs
   ```
3. To test protected endpoints in Swagger UI:
   - Execute `POST /auth/login` with `{"email": "admin@example.com", "password": "password123"}`.
   - Copy the returned `token`.
   - Click the **Authorize 🔓** button at the top of Swagger UI and enter `Bearer <YOUR_TOKEN>`.

---

## 🎥 Video Demonstration
A genuine walkthrough video (~1m 10s) meeting submission requirement #2 demonstrating live automated test execution and the running Swagger UI:
- **Direct Video Link**: [Download / Watch Demo Video (`demo.mp4`)](https://github.com/arielamosi/makin-movies-api/releases/download/demo-video/demo.mp4) ([GitHub Release page](https://github.com/arielamosi/makin-movies-api/releases/tag/demo-video))
- **Contents**:
  1. Live terminal recording of `npm test` (all 3 test suites / 42 tests running and passing against `mongodb-memory-server`).
  2. Live browser recording of the running Swagger UI (`/api-docs`), including executing `POST /auth/login` and `GET /movies` against the running server, browsing Reviews endpoints, and inspecting OpenAPI schemas.

---

## 🛡 Role & Permissions Matrix

| Feature / Action | Guest (Unauthenticated) | User (`role: user`) | Admin (`role: admin`) |
| :--- | :---: | :---: | :---: |
| Browse & Search Movies | ✅ | ✅ | ✅ |
| View Movie Details & Stats | ✅ | ✅ | ✅ |
| Read Reviews | ✅ | ✅ | ✅ |
| Create / Edit / Delete Movies | ❌ | ❌ | ✅ |
| Post Review | ❌ | ✅ (1 per movie) | ✅ (1 per movie) |
| Edit Review | ❌ | ✅ (Own reviews only) | ❌ (Cannot edit others) |
| Delete Review | ❌ | ✅ (Own reviews only) | ✅ (Can delete any) |

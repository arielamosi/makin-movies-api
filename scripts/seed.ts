import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { UserModel } from '../src/users/users.dal';
import { MovieModel } from '../src/movies/movies.dal';
import { ReviewModel } from '../src/reviews/reviews.dal';
import { calculateMovieStats } from '../src/reviews/reviews.dal';

const seed = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/makin-movies';
  await mongoose.connect(uri);
  console.log('Connected to MongoDB');

  // Clear existing data
  await UserModel.deleteMany({});
  await MovieModel.deleteMany({});
  await ReviewModel.deleteMany({});

  // Create admin and users
  const hashedPassword = await bcrypt.hash('password123', 10);

  const admin = await UserModel.create({
    name: 'Admin User',
    email: 'admin@example.com',
    password: hashedPassword,
    role: 'admin'
  });

  const users = await UserModel.insertMany(
    Array.from({ length: 5 }, (_, i) => ({
      name: `User ${i + 1}`,
      email: `user${i + 1}@example.com`,
      password: hashedPassword,
      role: 'user'
    }))
  );

  // Create 10 movies
  const moviesData = [
    { title: 'The Matrix', releaseYear: 1999, genre: ['Action', 'Sci-Fi'], director: 'The Wachowskis', cast: ['Keanu Reeves'], description: 'A hacker discovers reality is a simulation.' },
    { title: 'Inception', releaseYear: 2010, genre: ['Sci-Fi', 'Thriller'], director: 'Christopher Nolan', cast: ['Leonardo DiCaprio'], description: 'A thief steals secrets through dream-sharing.' },
    { title: 'The Dark Knight', releaseYear: 2008, genre: ['Action', 'Crime'], director: 'Christopher Nolan', cast: ['Christian Bale', 'Heath Ledger'], description: 'Batman faces the Joker in Gotham City.' },
    { title: 'Pulp Fiction', releaseYear: 1994, genre: ['Crime', 'Drama'], director: 'Quentin Tarantino', cast: ['John Travolta', 'Samuel L. Jackson'], description: 'Interconnected crime stories in LA.' },
    { title: 'Forrest Gump', releaseYear: 1994, genre: ['Drama', 'Romance'], director: 'Robert Zemeckis', cast: ['Tom Hanks'], description: 'Life story of a simple man who witnesses history.' },
    { title: 'The Shawshank Redemption', releaseYear: 1994, genre: ['Drama'], director: 'Frank Darabont', cast: ['Tim Robbins', 'Morgan Freeman'], description: 'Two imprisoned men bond over years.' },
    { title: 'Interstellar', releaseYear: 2014, genre: ['Sci-Fi', 'Drama'], director: 'Christopher Nolan', cast: ['Matthew McConaughey'], description: 'Astronauts travel through a wormhole.' },
    { title: 'The Godfather', releaseYear: 1972, genre: ['Crime', 'Drama'], director: 'Francis Ford Coppola', cast: ['Marlon Brando', 'Al Pacino'], description: 'The patriarch of a mafia dynasty.' },
    { title: 'Goodfellas', releaseYear: 1990, genre: ['Crime', 'Drama'], director: 'Martin Scorsese', cast: ['Ray Liotta', 'Robert De Niro'], description: 'The rise and fall of a mobster.' },
    { title: 'Fight Club', releaseYear: 1999, genre: ['Drama', 'Thriller'], director: 'David Fincher', cast: ['Brad Pitt', 'Edward Norton'], description: 'An insomniac and a soap salesman form a fight club.' },
  ];

  const movies = await MovieModel.insertMany(
    moviesData.map(m => ({ ...m, createdBy: admin._id }))
  );

  // Create 3-4 reviews per movie (>=30 total)
  for (const movie of movies) {
    const shuffledUsers = [...users].sort(() => Math.random() - 0.5).slice(0, 4);
    for (const user of shuffledUsers) {
      await ReviewModel.create({
        movie: movie._id,
        user: user._id,
        rating: Math.floor(Math.random() * 5) + 6,
        text: `Review for ${movie.title} by ${user.name}`
      });
    }

    // Update movie stats
    const stats = await calculateMovieStats(movie._id!);
    await MovieModel.findByIdAndUpdate(movie._id, stats);
  }

  console.log('Seeded successfully!');
  await mongoose.connection.close();
};

seed().catch(console.error);

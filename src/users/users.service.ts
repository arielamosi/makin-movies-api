import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import * as usersDal from './users.dal';
import { createError } from '../common/errors';
import { UserRole } from './users.dal';

export type RegisterDto = {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
};

export type LoginDto = {
  email: string;
  password: string;
};

export type SafeUser = {
  id: string;
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt?: Date;
  updatedAt?: Date;
};

export type AuthResponse = {
  user: SafeUser;
  token: string;
};

const toSafeUser = (user: any): SafeUser => {
  const obj = user.toObject ? user.toObject() : { ...user };
  delete obj.password;
  const idStr = (obj._id || user._id || user.id).toString();

  return {
    ...obj,
    id: idStr,
    _id: idStr,
    name: user.name,
    email: user.email,
    role: user.role
  };
};

const signToken = (user: SafeUser): string => {
  const secret = process.env.JWT_SECRET || 'supersecretjwtkey_makin_movies_2026_dev';
  const expiresIn = (process.env.JWT_EXPIRES_IN || '7d') as jwt.SignOptions['expiresIn'];
  return jwt.sign({ id: user.id, role: user.role }, secret, { expiresIn });
};

export const register = async (userData: RegisterDto): Promise<AuthResponse> => {
  if (!userData.name || !userData.email || !userData.password) {
    throw createError('Name, email, and password are required', 400);
  }

  const existing = await usersDal.findUserByEmail(userData.email);
  if (existing) {
    throw createError('User already exists with this email', 409);
  }

  const hashedPassword = await bcrypt.hash(userData.password, 10);
  const createdUser = await usersDal.createUser({
    name: userData.name,
    email: userData.email,
    password: hashedPassword,
    role: userData.role || 'user'
  });

  const safeUser = toSafeUser(createdUser);
  const token = signToken(safeUser);

  return { user: safeUser, token };
};

export const login = async (loginData: LoginDto): Promise<AuthResponse> => {
  if (!loginData.email || !loginData.password) {
    throw createError('Email and password are required', 400);
  }

  const user = await usersDal.findUserByEmail(loginData.email);
  if (!user || !user.password) {
    throw createError('Invalid email or password', 401);
  }

  const isMatch = await bcrypt.compare(loginData.password, user.password);
  if (!isMatch) {
    throw createError('Invalid email or password', 401);
  }

  const safeUser = toSafeUser(user);
  const token = signToken(safeUser);

  return { user: safeUser, token };
};

export const getMe = async (userId: string): Promise<SafeUser> => {
  if (!userId) {
    throw createError('User id is required', 400);
  }

  const user = await usersDal.findUserById(userId);
  if (!user) {
    throw createError('User not found', 404);
  }

  return toSafeUser(user);
};

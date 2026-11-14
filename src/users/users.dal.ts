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

export const findUserByEmail = (email: string) => UserModel.findOne({ email }).select('+password');
export const findUserById = (id: string) => UserModel.findById(id);
export const createUser = (userData: Partial<User>) => UserModel.create(userData);

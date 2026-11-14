import { Request, Response } from 'express';
import { catchAsync } from '../common/catchAsync';
import * as usersService from './users.service';

export const register = catchAsync(async (req: Request, res: Response) => {
  const result = await usersService.register(req.body);
  res.status(201).json(result);
});

export const login = catchAsync(async (req: Request, res: Response) => {
  const result = await usersService.login(req.body);
  res.status(200).json(result);
});

export const getMe = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user!._id!.toString();
  const user = await usersService.getMe(userId);
  res.status(200).json(user);
});

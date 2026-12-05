import type { CookieOptions, RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import {
  authenticateUser,
  findPublicUserById,
  registerUser,
} from '../services/authService.js';
import { updateUserProfile } from '../services/profileService.js';
import { profileSchema } from '../validators/profileValidator.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const COOKIE_NAME = 'projectflow_token';

const cookieOptions: CookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
};

const createToken = (userId: string) => {
  return jwt.sign(
    { userId },
    env.JWT_SECRET,
    { expiresIn: '15m' },
  );
};

const sendAuthenticatedResponse = (
  res: Parameters<RequestHandler>[1],
  user: {
    id: string;
    name: string;
    email: string;
    avatarUrl: string | null;
    createdAt: Date;
  },
) => {
  const token = createToken(user.id);

  res.cookie(COOKIE_NAME, token, {
    ...cookieOptions,
    maxAge: 15 * 60 * 1000,
  });

  res.status(200).json({
    success: true,
    message: 'Authentication successful.',
    user,
  });
};

export const register: RequestHandler = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const user = await registerUser(name, email, password);

  sendAuthenticatedResponse(res, user);
});

export const login: RequestHandler = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await authenticateUser(email, password);

  sendAuthenticatedResponse(res, user);
});

export const logout: RequestHandler = (_req, res) => {
  res.clearCookie(COOKIE_NAME, cookieOptions);

  res.status(200).json({
    success: true,
    message: 'You have been logged out.',
  });
};

export const getCurrentUser: RequestHandler = asyncHandler(
  async (req, res) => {
    if (!req.userId) {
      throw new AppError(401, 'Authentication required.');
    }

    const user = await findPublicUserById(req.userId);

    if (!user) {
      throw new AppError(401, 'User account no longer exists.');
    }

    res.status(200).json({
      success: true,
      user,
    });
  },
);


export const updateProfile: RequestHandler = asyncHandler(async (req, res) => {
  if (!req.userId) throw new AppError(401, 'Authentication required.');
  const input = profileSchema.parse(req.body);
  const user = await updateUserProfile(req.userId, input);
  res.status(200).json({ success: true, message: 'Profile updated.', user });
});

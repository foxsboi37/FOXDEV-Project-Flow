import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const COOKIE_NAME = 'projectflow_token';

export const requireAuth: RequestHandler = asyncHandler(
  async (req, _res, next) => {
    const token = req.cookies?.[COOKIE_NAME];

    if (!token) {
      throw new AppError(401, 'Authentication required.');
    }

    try {
      const payload = jwt.verify(token, env.JWT_SECRET);

      if (
        typeof payload === 'string' ||
        typeof payload.userId !== 'string'
      ) {
        throw new AppError(401, 'Invalid authentication token.');
      }

      req.userId = payload.userId;
      next();
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }

      throw new AppError(401, 'Invalid or expired authentication token.');
    }
  },
);

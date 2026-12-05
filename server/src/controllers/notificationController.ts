import type { RequestHandler } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../utils/AppError.js';

const routeParam = (value: string | string[] | undefined): string => {
  const normalized = Array.isArray(value) ? value[0] : value;
  if (!normalized) throw new AppError(400, 'A required route parameter is missing.');
  return normalized;
};
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../services/notificationService.js';

export const listNotifications: RequestHandler = asyncHandler(async (req, res) => {
  if (!req.userId) throw new AppError(401, 'Authentication required.');
  const result = await getNotifications(req.userId);
  res.status(200).json({ success: true, ...result });
});

export const readNotification: RequestHandler = asyncHandler(async (req, res) => {
  if (!req.userId) throw new AppError(401, 'Authentication required.');
  const notification = await markNotificationRead(req.userId, routeParam(req.params.notificationId));
  res.status(200).json({ success: true, notification });
});

export const readAllNotifications: RequestHandler = asyncHandler(async (req, res) => {
  if (!req.userId) throw new AppError(401, 'Authentication required.');
  await markAllNotificationsRead(req.userId);
  res.status(200).json({ success: true, message: 'All notifications marked as read.' });
});

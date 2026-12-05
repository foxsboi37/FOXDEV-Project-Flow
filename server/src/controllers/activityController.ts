import type { RequestHandler } from 'express';
import { getProjectActivity } from '../services/activityService.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getActivity: RequestHandler = asyncHandler(async (req, res) => {
  const projectId = req.params.projectId;
  const userId = req.userId;

  if (typeof projectId !== 'string' || !projectId.trim()) {
    throw new AppError(400, 'A valid project ID is required.');
  }

  if (!userId) {
    throw new AppError(401, 'Authentication required.');
  }

  const activity = await getProjectActivity(projectId, userId);

  res.status(200).json({
    success: true,
    data: activity,
  });
});

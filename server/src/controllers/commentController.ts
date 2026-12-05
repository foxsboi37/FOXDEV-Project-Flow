import type { RequestHandler } from 'express';
import * as commentService from '../services/commentService.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function requireParam(value: string | string[] | undefined, name: string): string {
  if (typeof value !== 'string' || !value.trim()) {
    throw new AppError(400, `Missing or invalid ${name}.`);
  }

  return value;
}

function requireUserId(userId: string | undefined): string {
  if (!userId) {
    throw new AppError(401, 'Authentication required.');
  }

  return userId;
}

export const getComments: RequestHandler = asyncHandler(async (req, res) => {
  const comments = await commentService.getTaskComments(
    requireParam(req.params.projectId, 'project ID'),
    requireParam(req.params.taskId, 'task ID'),
    requireUserId(req.userId),
  );

  res.status(200).json({
    success: true,
    data: comments,
  });
});

export const createComment: RequestHandler = asyncHandler(async (req, res) => {
  const comment = await commentService.createComment(
    requireParam(req.params.projectId, 'project ID'),
    requireParam(req.params.taskId, 'task ID'),
    requireUserId(req.userId),
    req.body.content,
  );

  res.status(201).json({
    success: true,
    message: 'Comment created successfully.',
    data: comment,
  });
});

export const deleteComment: RequestHandler = asyncHandler(async (req, res) => {
  await commentService.deleteComment(
    requireParam(req.params.projectId, 'project ID'),
    requireParam(req.params.taskId, 'task ID'),
    requireParam(req.params.commentId, 'comment ID'),
    requireUserId(req.userId),
  );

  res.status(200).json({
    success: true,
    message: 'Comment deleted successfully.',
  });
});

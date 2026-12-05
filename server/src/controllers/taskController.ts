import type { RequestHandler } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../utils/AppError.js';
import * as taskService from '../services/taskService.js';

function requireParam(
  value: string | string[] | undefined,
  name: string,
): string {
  if (typeof value !== 'string' || value.length === 0) {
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

export const getTasks: RequestHandler = asyncHandler(async (req, res) => {
  const projectId = requireParam(req.params.projectId, 'project ID');
  const userId = requireUserId(req.userId);

  const tasks = await taskService.getTasks(projectId, userId);

  res.status(200).json({
    success: true,
    data: tasks,
  });
});

export const getTask: RequestHandler = asyncHandler(async (req, res) => {
  const projectId = requireParam(req.params.projectId, 'project ID');
  const taskId = requireParam(req.params.id, 'task ID');
  const userId = requireUserId(req.userId);

  const task = await taskService.getTaskById(projectId, taskId, userId);

  res.status(200).json({
    success: true,
    data: task,
  });
});

export const createTask: RequestHandler = asyncHandler(async (req, res) => {
  const projectId = requireParam(req.params.projectId, 'project ID');
  const userId = requireUserId(req.userId);

  const task = await taskService.createTask(projectId, userId, req.body);

  res.status(201).json({
    success: true,
    message: 'Task created successfully.',
    data: task,
  });
});

export const updateTask: RequestHandler = asyncHandler(async (req, res) => {
  const projectId = requireParam(req.params.projectId, 'project ID');
  const taskId = requireParam(req.params.id, 'task ID');
  const userId = requireUserId(req.userId);

  const task = await taskService.updateTask(
    projectId,
    taskId,
    userId,
    req.body,
  );

  res.status(200).json({
    success: true,
    message: 'Task updated successfully.',
    data: task,
  });
});

export const deleteTask: RequestHandler = asyncHandler(async (req, res) => {
  const projectId = requireParam(req.params.projectId, 'project ID');
  const taskId = requireParam(req.params.id, 'task ID');
  const userId = requireUserId(req.userId);

  await taskService.deleteTask(projectId, taskId, userId);

  res.status(200).json({
    success: true,
    message: 'Task deleted successfully.',
  });
});

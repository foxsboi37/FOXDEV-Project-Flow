import type { RequestHandler } from 'express';
import {
  createProject as createProjectRecord,
  deleteProject as deleteProjectRecord,
  getProjectById,
  getProjects as getProjectRecords,
  updateProject as updateProjectRecord,
} from '../services/projectService.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const getUserId = (userId: string | undefined): string => {
  if (!userId) {
    throw new AppError(401, 'Authentication required.');
  }

  return userId;
};

const getProjectId = (id: string | string[] | undefined): string => {
  if (typeof id !== 'string' || !id.trim()) {
    throw new AppError(400, 'A valid project ID is required.');
  }

  return id;
};

export const getProjects: RequestHandler = asyncHandler(
  async (req, res) => {
    const projects = await getProjectRecords(getUserId(req.userId));

    res.status(200).json({
      success: true,
      projects,
    });
  },
);

export const getProject: RequestHandler = asyncHandler(
  async (req, res) => {
    const project = await getProjectById(
      getProjectId(req.params.id),
      getUserId(req.userId),
    );

    res.status(200).json({
      success: true,
      project,
    });
  },
);

export const createProject: RequestHandler = asyncHandler(
  async (req, res) => {
    const project = await createProjectRecord(
      getUserId(req.userId),
      req.body,
    );

    res.status(201).json({
      success: true,
      message: 'Project created successfully.',
      project,
    });
  },
);

export const updateProject: RequestHandler = asyncHandler(
  async (req, res) => {
    const project = await updateProjectRecord(
      getProjectId(req.params.id),
      getUserId(req.userId),
      req.body,
    );

    res.status(200).json({
      success: true,
      message: 'Project updated successfully.',
      project,
    });
  },
);

export const deleteProject: RequestHandler = asyncHandler(
  async (req, res) => {
    await deleteProjectRecord(
      getProjectId(req.params.id),
      getUserId(req.userId),
    );

    res.status(200).json({
      success: true,
      message: 'Project deleted successfully.',
    });
  },
);

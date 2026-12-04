import { ProjectRole } from '@prisma/client';
import { prisma } from '../config/database.js';
import { AppError } from '../utils/AppError.js';

const projectInclude = {
  owner: {
    select: {
      id: true,
      name: true,
      avatarUrl: true,
    },
  },
  members: {
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          avatarUrl: true,
        },
      },
    },
  },
  _count: {
    select: {
      tasks: true,
      members: true,
    },
  },
};

export const getProjects = async (userId: string) => {
  return prisma.project.findMany({
    where: {
      members: {
        some: { userId },
      },
    },
    include: projectInclude,
    orderBy: {
      updatedAt: 'desc',
    },
  });
};

export const getProjectById = async (
  projectId: string,
  userId: string,
) => {
  const project = await prisma.project.findFirst({
    where: {
      id: projectId,
      members: {
        some: { userId },
      },
    },
    include: projectInclude,
  });

  if (!project) {
    throw new AppError(404, 'Project not found.');
  }

  return project;
};

type CreateProjectInput = {
  name: string;
  description?: string | null;
  color?: string;
  status?: 'PLANNING' | 'ACTIVE' | 'ON_HOLD' | 'COMPLETED' | 'ARCHIVED';
  startDate?: Date | null;
  dueDate?: Date | null;
};

export const createProject = async (
  userId: string,
  data: CreateProjectInput,
) => {
  return prisma.project.create({
    data: {
      ...data,
      ownerId: userId,
      members: {
        create: {
          userId,
          role: ProjectRole.OWNER,
        },
      },
    },
    include: projectInclude,
  });
};

type UpdateProjectInput = Partial<CreateProjectInput>;

export const updateProject = async (
  projectId: string,
  userId: string,
  data: UpdateProjectInput,
) => {
  const project = await prisma.project.findFirst({
    where: {
      id: projectId,
      members: {
        some: {
          userId,
          role: {
            in: [ProjectRole.OWNER, ProjectRole.ADMIN],
          },
        },
      },
    },
  });

  if (!project) {
    throw new AppError(
      404,
      'Project not found or you do not have permission to update it.',
    );
  }

  return prisma.project.update({
    where: { id: projectId },
    data,
    include: projectInclude,
  });
};

export const deleteProject = async (
  projectId: string,
  userId: string,
) => {
  const project = await prisma.project.findFirst({
    where: {
      id: projectId,
      ownerId: userId,
    },
  });

  if (!project) {
    throw new AppError(
      404,
      'Project not found or you do not have permission to delete it.',
    );
  }

  await prisma.project.delete({
    where: { id: projectId },
  });
};

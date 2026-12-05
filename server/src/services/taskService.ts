import { TaskPriority, TaskStatus } from '@prisma/client';
import { prisma } from '../config/database.js';
import { AppError } from '../utils/AppError.js';
import { createNotification } from './notificationService.js';

const taskInclude = {
  assignee: {
    select: {
      id: true,
      name: true,
      email: true,
      avatarUrl: true,
    },
  },
  project: {
    select: {
      id: true,
      name: true,
      color: true,
    },
  },
  _count: {
    select: {
      comments: true,
    },
  },
};

export interface CreateTaskInput {
  title: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  position?: number;
  dueDate?: Date | null;
  assigneeId?: string | null;
}

export type UpdateTaskInput = Partial<CreateTaskInput>;

async function ensureProjectMember(projectId: string, userId: string) {
  const membership = await prisma.projectMember.findUnique({
    where: {
      projectId_userId: {
        projectId,
        userId,
      },
    },
  });

  if (!membership) {
    throw new AppError(404, 'Project not found or access denied.');
  }

  return membership;
}

async function ensureAssigneeIsMember(projectId: string, assigneeId: string | null | undefined) {
  if (!assigneeId) return;

  const membership = await prisma.projectMember.findUnique({
    where: {
      projectId_userId: {
        projectId,
        userId: assigneeId,
      },
    },
  });

  if (!membership) {
    throw new AppError(400, 'The assignee must be a member of this project.');
  }
}

export async function getTasks(projectId: string, userId: string) {
  await ensureProjectMember(projectId, userId);

  return prisma.task.findMany({
    where: { projectId },
    include: taskInclude,
    orderBy: [{ status: 'asc' }, { position: 'asc' }, { createdAt: 'desc' }],
  });
}

export async function getTaskById(projectId: string, taskId: string, userId: string) {
  await ensureProjectMember(projectId, userId);

  const task = await prisma.task.findFirst({
    where: {
      id: taskId,
      projectId,
    },
    include: taskInclude,
  });

  if (!task) {
    throw new AppError(404, 'Task not found.');
  }

  return task;
}

export async function createTask(projectId: string, userId: string, data: CreateTaskInput) {
  await ensureProjectMember(projectId, userId);
  await ensureAssigneeIsMember(projectId, data.assigneeId);

  const task = await prisma.$transaction(async (tx) => {
    const task = await tx.task.create({
      data: {
        title: data.title,
        description: data.description,
        status: data.status,
        priority: data.priority,
        position: data.position,
        dueDate: data.dueDate,
        assigneeId: data.assigneeId,
        projectId,
      },
      include: taskInclude,
    });

    await tx.activity.create({
      data: {
        action: 'task.created',
        details: `Created task: ${task.title}`,
        actorId: userId,
        projectId,
      },
    });

    return task;
  });

  if (task.assigneeId && task.assigneeId !== userId) {
    await createNotification({
      userId: task.assigneeId,
      type: 'TASK_ASSIGNED',
      title: 'Task assigned to you',
      message: `${task.project.name}: ${task.title}`,
      link: `/projects/${projectId}`,
    });
  }

  return task;
}

export async function updateTask(
  projectId: string,
  taskId: string,
  userId: string,
  data: UpdateTaskInput,
) {
  const previousTask = await getTaskById(projectId, taskId, userId);

  if (data.assigneeId !== undefined) {
    await ensureAssigneeIsMember(projectId, data.assigneeId);
  }

  const task = await prisma.$transaction(async (tx) => {
    const task = await tx.task.update({
      where: { id: taskId },
      data,
      include: taskInclude,
    });

    await tx.activity.create({
      data: {
        action: 'task.updated',
        details: `Updated task: ${task.title}`,
        actorId: userId,
        projectId,
      },
    });

    return task;
  });

  if (
    task.assigneeId &&
    task.assigneeId !== previousTask.assigneeId &&
    task.assigneeId !== userId
  ) {
    await createNotification({
      userId: task.assigneeId,
      type: 'TASK_ASSIGNED',
      title: 'Task assigned to you',
      message: `${task.project.name}: ${task.title}`,
      link: `/projects/${projectId}`,
    });
  }

  return task;
}

export async function deleteTask(projectId: string, taskId: string, userId: string) {
  const task = await getTaskById(projectId, taskId, userId);

  await prisma.$transaction([
    prisma.activity.create({
      data: {
        action: 'task.deleted',
        details: `Deleted task: ${task.title}`,
        actorId: userId,
        projectId,
      },
    }),
    prisma.task.delete({
      where: { id: taskId },
    }),
  ]);

  return { id: taskId };
}

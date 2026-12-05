import { prisma } from '../config/database.js';
import { AppError } from '../utils/AppError.js';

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

export async function getTaskComments(projectId: string, taskId: string, userId: string) {
  await ensureProjectMember(projectId, userId);

  const task = await prisma.task.findFirst({
    where: { id: taskId, projectId },
    select: { id: true },
  });

  if (!task) {
    throw new AppError(404, 'Task not found.');
  }

  return prisma.comment.findMany({
    where: { taskId },
    include: {
      author: {
        select: {
          id: true,
          name: true,
          email: true,
          avatarUrl: true,
        },
      },
    },
    orderBy: { createdAt: 'asc' },
  });
}

export async function createComment(
  projectId: string,
  taskId: string,
  userId: string,
  content: string,
) {
  await ensureProjectMember(projectId, userId);

  const task = await prisma.task.findFirst({
    where: { id: taskId, projectId },
    select: { id: true, title: true },
  });

  if (!task) {
    throw new AppError(404, 'Task not found.');
  }

  return prisma.$transaction(async (tx) => {
    const comment = await tx.comment.create({
      data: {
        content,
        taskId,
        authorId: userId,
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true,
            avatarUrl: true,
          },
        },
      },
    });

    await tx.activity.create({
      data: {
        action: 'comment.created',
        details: `Commented on task: ${task.title}`,
        actorId: userId,
        projectId,
      },
    });

    return comment;
  });
}

export async function deleteComment(
  projectId: string,
  taskId: string,
  commentId: string,
  userId: string,
) {
  const membership = await ensureProjectMember(projectId, userId);

  const comment = await prisma.comment.findFirst({
    where: {
      id: commentId,
      taskId,
      task: { projectId },
    },
    include: {
      task: {
        select: { title: true },
      },
    },
  });

  if (!comment) {
    throw new AppError(404, 'Comment not found.');
  }

  const isModerator = membership.role === 'OWNER' || membership.role === 'ADMIN';

  if (comment.authorId !== userId && !isModerator) {
    throw new AppError(403, 'You cannot delete another member’s comment.');
  }

  await prisma.$transaction([
    prisma.activity.create({
      data: {
        action: 'comment.deleted',
        details: `Deleted a comment on task: ${comment.task.title}`,
        actorId: userId,
        projectId,
      },
    }),
    prisma.comment.delete({
      where: { id: commentId },
    }),
  ]);

  return { id: commentId };
}

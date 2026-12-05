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
}

export async function getProjectActivity(projectId: string, userId: string) {
  await ensureProjectMember(projectId, userId);

  return prisma.activity.findMany({
    where: { projectId },
    include: {
      actor: {
        select: {
          id: true,
          name: true,
          email: true,
          avatarUrl: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
}

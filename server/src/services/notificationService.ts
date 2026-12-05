import { prisma } from '../config/database.js';
import { AppError } from '../utils/AppError.js';

export const createNotification = async (data: {
  userId: string;
  type: 'PROJECT_INVITATION' | 'PROJECT_ROLE_CHANGED' | 'PROJECT_MEMBER_REMOVED' | 'TASK_ASSIGNED' | 'SYSTEM';
  title: string;
  message: string;
  link?: string | null;
}) => prisma.notification.create({ data });

export const getNotifications = async (userId: string) => {
  const [notifications, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 100,
    }),
    prisma.notification.count({ where: { userId, readAt: null } }),
  ]);
  return { notifications, unreadCount };
};

export const markNotificationRead = async (userId: string, id: string) => {
  const result = await prisma.notification.updateMany({
    where: { id, userId, readAt: null },
    data: { readAt: new Date() },
  });
  if (!result.count) {
    const existing = await prisma.notification.findFirst({ where: { id, userId } });
    if (!existing) throw new AppError(404, 'Notification not found.');
  }
  return prisma.notification.findFirst({ where: { id, userId } });
};

export const markAllNotificationsRead = async (userId: string) => {
  await prisma.notification.updateMany({
    where: { userId, readAt: null },
    data: { readAt: new Date() },
  });
};

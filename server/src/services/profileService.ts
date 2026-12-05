import bcrypt from 'bcryptjs';
import { Prisma } from '@prisma/client';
import { prisma } from '../config/database.js';
import { AppError } from '../utils/AppError.js';

const publicUserSelect = {
  id: true, name: true, email: true, avatarUrl: true, createdAt: true,
} as const;

export const updateUserProfile = async (
  userId: string,
  input: { name: string; email: string; currentPassword?: string; newPassword?: string },
) => {
  const current = await prisma.user.findUnique({ where: { id: userId } });
  if (!current) throw new AppError(404, 'User account not found.');

  if (input.newPassword) {
    if (!input.currentPassword) throw new AppError(400, 'Current password is required.');
    const valid = await bcrypt.compare(input.currentPassword, current.passwordHash);
    if (!valid) throw new AppError(400, 'Current password is incorrect.');
  }

  const data: { name: string; email: string; passwordHash?: string } = {
    name: input.name,
    email: input.email,
  };
  if (input.newPassword) data.passwordHash = await bcrypt.hash(input.newPassword, 12);

  try {
    return await prisma.user.update({
      where: { id: userId },
      data,
      select: publicUserSelect,
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw new AppError(409, 'An account with this email already exists.');
    }
    throw error;
  }
};

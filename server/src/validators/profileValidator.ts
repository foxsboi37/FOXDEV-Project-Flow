import { z } from 'zod';

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  currentPassword: z.string().min(1).max(72).optional(),
  newPassword: z.string().min(8).max(72).optional(),
}).refine((value) => !value.newPassword || Boolean(value.currentPassword), {
  message: 'Current password is required to set a new password.',
  path: ['currentPassword'],
});

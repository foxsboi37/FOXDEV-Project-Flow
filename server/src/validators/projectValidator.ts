import { z } from 'zod';

const projectFields = {
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().max(2000).nullable().optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  status: z.enum([
    'PLANNING',
    'ACTIVE',
    'ON_HOLD',
    'COMPLETED',
    'ARCHIVED',
  ]).optional(),
  startDate: z.coerce.date().nullable().optional(),
  dueDate: z.coerce.date().nullable().optional(),
};

export const createProjectSchema = z.object({
  ...projectFields,
});

export const updateProjectSchema = z.object({
  ...projectFields,
}).partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'At least one project field must be provided.' },
);

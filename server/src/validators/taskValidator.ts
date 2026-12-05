import { z } from 'zod';

const taskFields = {
  title: z.string().trim().min(2).max(150),
  description: z.string().trim().max(5000).nullable().optional(),
  status: z.enum(['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE']).optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).optional(),
  position: z.number().finite().optional(),
  dueDate: z.coerce.date().nullable().optional(),
  assigneeId: z.string().cuid().nullable().optional(),
};

export const createTaskSchema = z.object({
  ...taskFields,
});

export const updateTaskSchema = z.object({
  ...taskFields,
}).partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'At least one task field must be provided.' },
);

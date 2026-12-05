import { Router } from 'express';
import {
  createTask,
  deleteTask,
  getTask,
  getTasks,
  updateTask,
} from '../controllers/taskController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validateRequest.js';
import {
  createTaskSchema,
  updateTaskSchema,
} from '../validators/taskValidator.js';

const router = Router({ mergeParams: true });

router.use(requireAuth);

router.get('/', getTasks);
router.get('/:id', getTask);
router.post('/', validateBody(createTaskSchema), createTask);
router.patch('/:id', validateBody(updateTaskSchema), updateTask);
router.delete('/:id', deleteTask);

export default router;

import { Router } from 'express';
import {
  createProject,
  deleteProject,
  getProject,
  getProjects,
  updateProject,
} from '../controllers/projectController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validateRequest.js';
import {
  createProjectSchema,
  updateProjectSchema,
} from '../validators/projectValidator.js';

const router = Router();

router.use(requireAuth);

router.get('/', getProjects);
router.get('/:id', getProject);
router.post('/', validateBody(createProjectSchema), createProject);
router.patch('/:id', validateBody(updateProjectSchema), updateProject);
router.delete('/:id', deleteProject);

export default router;

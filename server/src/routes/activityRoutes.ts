import { Router } from 'express';
import { getActivity } from '../controllers/activityController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router({ mergeParams: true });

router.use(requireAuth);

router.get('/', getActivity);

export default router;

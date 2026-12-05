import { Router } from 'express';
import { createComment, deleteComment, getComments } from '../controllers/commentController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validateRequest.js';
import { createCommentSchema } from '../validators/commentValidator.js';

const router = Router({ mergeParams: true });

router.use(requireAuth);

router.get('/', getComments);
router.post('/', validateBody(createCommentSchema), createComment);
router.delete('/:commentId', deleteComment);

export default router;

import { Router } from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import {
  listNotifications,
  readAllNotifications,
  readNotification,
} from '../controllers/notificationController.js';

const router = Router();
router.use(requireAuth);
router.get('/', listNotifications);
router.patch('/read-all', readAllNotifications);
router.patch('/:notificationId/read', readNotification);
export default router;

import { Router } from 'express';
import authRoutes from './authRoutes.js';
import projectRoutes from './projectRoutes.js';
import taskRoutes from './taskRoutes.js';
import commentRoutes from './commentRoutes.js';
import activityRoutes from './activityRoutes.js';
import teamRoutes from './teamRoutes.js';
import notificationRoutes from './notificationRoutes.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'FOXDEV ProjectFlow API is running.',
    service: 'FOXDEV ProjectFlow API',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

router.use('/auth', authRoutes);
router.use('/team', teamRoutes);
router.use('/notifications', notificationRoutes);
router.use('/projects', projectRoutes);
router.use('/projects/:projectId/tasks', taskRoutes);
router.use('/projects/:projectId/tasks/:taskId/comments', commentRoutes);
router.use('/projects/:projectId/activity', activityRoutes);

export default router;

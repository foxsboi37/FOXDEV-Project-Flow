import { Router } from 'express';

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

export default router;

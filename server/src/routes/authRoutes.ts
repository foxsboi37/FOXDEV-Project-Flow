import { Router } from 'express';
import {
  getCurrentUser,
  login,
  logout,
  register,
  updateProfile,
} from '../controllers/authController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validateRequest.js';
import { profileSchema } from '../validators/profileValidator.js';
import {
  loginSchema,
  registerSchema,
} from '../validators/authValidator.js';

const router = Router();

router.post('/register', validateBody(registerSchema), register);
router.post('/login', validateBody(loginSchema), login);
router.post('/logout', logout);
router.get('/me', requireAuth, getCurrentUser);
router.patch('/profile', requireAuth, validateBody(profileSchema), updateProfile);

export default router;

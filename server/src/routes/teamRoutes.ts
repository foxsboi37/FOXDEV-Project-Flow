import { Router } from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validateRequest.js';
import {
  acceptInvitation,
  changeMemberRole,
  createProjectInvitation,
  declineInvitation,
  deleteProjectMember,
  listMyInvitations,
  listProjectInvitations,
  listProjectTeam,
} from '../controllers/teamController.js';
import { invitationSchema, memberRoleSchema } from '../validators/teamValidator.js';

const router = Router();
router.use(requireAuth);

router.get('/invitations', listMyInvitations);
router.post('/invitations/:invitationId/accept', acceptInvitation);
router.post('/invitations/:invitationId/decline', declineInvitation);

router.get('/projects/:projectId/members', listProjectTeam);
router.get('/projects/:projectId/invitations', listProjectInvitations);
router.post('/projects/:projectId/invitations', validateBody(invitationSchema), createProjectInvitation);
router.patch('/projects/:projectId/members/:memberId', validateBody(memberRoleSchema), changeMemberRole);
router.delete('/projects/:projectId/members/:memberId', deleteProjectMember);

export default router;

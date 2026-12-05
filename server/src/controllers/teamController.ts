import type { RequestHandler } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../utils/AppError.js';
import {
  getMyInvitations,
  getProjectInvitations,
  getProjectTeam,
  inviteProjectMember,
  removeProjectMember,
  respondToInvitation,
  updateProjectMemberRole,
} from '../services/teamService.js';

const userId = (req: Parameters<RequestHandler>[0]) => {
  if (!req.userId) throw new AppError(401, 'Authentication required.');
  return req.userId;
};

const param = (value: string | string[] | undefined): string => {
  const normalized = Array.isArray(value) ? value[0] : value;
  if (!normalized) throw new AppError(400, 'A required route parameter is missing.');
  return normalized;
};

export const listProjectTeam: RequestHandler = asyncHandler(async (req, res) => {
  const members = await getProjectTeam(param(req.params.projectId), userId(req));
  res.status(200).json({ success: true, members });
});

export const listProjectInvitations: RequestHandler = asyncHandler(async (req, res) => {
  const invitations = await getProjectInvitations(param(req.params.projectId), userId(req));
  res.status(200).json({ success: true, invitations });
});

export const createProjectInvitation: RequestHandler = asyncHandler(async (req, res) => {
  const invitation = await inviteProjectMember(param(req.params.projectId), userId(req), req.body.email, req.body.role);
  res.status(201).json({ success: true, message: 'Invitation created.', invitation });
});

export const listMyInvitations: RequestHandler = asyncHandler(async (req, res) => {
  const invitations = await getMyInvitations(userId(req));
  res.status(200).json({ success: true, invitations });
});

export const acceptInvitation: RequestHandler = asyncHandler(async (req, res) => {
  const result = await respondToInvitation(param(req.params.invitationId), userId(req), true);
  res.status(200).json({ success: true, ...result });
});

export const declineInvitation: RequestHandler = asyncHandler(async (req, res) => {
  const result = await respondToInvitation(param(req.params.invitationId), userId(req), false);
  res.status(200).json({ success: true, ...result });
});

export const changeMemberRole: RequestHandler = asyncHandler(async (req, res) => {
  const member = await updateProjectMemberRole(param(req.params.projectId), param(req.params.memberId), userId(req), req.body.role);
  res.status(200).json({ success: true, member });
});

export const deleteProjectMember: RequestHandler = asyncHandler(async (req, res) => {
  await removeProjectMember(param(req.params.projectId), param(req.params.memberId), userId(req));
  res.status(200).json({ success: true, message: 'Project member removed.' });
});

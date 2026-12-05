import { InvitationStatus, ProjectRole } from '@prisma/client';
import { prisma } from '../config/database.js';
import { AppError } from '../utils/AppError.js';
import { createNotification } from './notificationService.js';

const managerRoles: ProjectRole[] = [ProjectRole.OWNER, ProjectRole.ADMIN];

const requireProjectRole = async (
  projectId: string,
  userId: string,
  allowed: ProjectRole[] = managerRoles,
) => {
  const membership = await prisma.projectMember.findFirst({
    where: { projectId, userId },
    include: { project: { select: { id: true, name: true, ownerId: true } } },
  });
  if (!membership) throw new AppError(404, 'Project not found.');
  if (!allowed.includes(membership.role)) throw new AppError(403, 'You do not have permission to manage this project team.');
  return membership;
};

export const getProjectTeam = async (projectId: string, userId: string) => {
  await requireProjectRole(projectId, userId, [ProjectRole.OWNER, ProjectRole.ADMIN, ProjectRole.MEMBER, ProjectRole.VIEWER]);
  return prisma.projectMember.findMany({
    where: { projectId },
    include: { user: { select: { id: true, name: true, email: true, avatarUrl: true } } },
    orderBy: { joinedAt: 'asc' },
  });
};

export const getProjectInvitations = async (projectId: string, userId: string) => {
  await requireProjectRole(projectId, userId);
  return prisma.projectInvitation.findMany({
    where: { projectId, status: InvitationStatus.PENDING },
    include: { invitedBy: { select: { id: true, name: true, email: true } } },
    orderBy: { createdAt: 'desc' },
  });
};

export const inviteProjectMember = async (
  projectId: string,
  actorId: string,
  emailInput: string,
  roleInput: 'ADMIN' | 'MEMBER' | 'VIEWER',
) => {
  const actor = await requireProjectRole(projectId, actorId);
  if (roleInput === 'ADMIN' && actor.role !== ProjectRole.OWNER) throw new AppError(403, 'Only the project owner can invite an administrator.');
  const email = emailInput.trim().toLowerCase();
  if (email === (await prisma.user.findUnique({ where: { id: actorId }, select: { email: true } }))?.email) {
    throw new AppError(400, 'You are already a member of this project.');
  }
  const existingUser = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (existingUser) {
    const member = await prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId, userId: existingUser.id } },
    });
    if (member) throw new AppError(409, 'This user is already a project member.');
  }
  const existing = await prisma.projectInvitation.findFirst({
    where: { projectId, email, status: InvitationStatus.PENDING },
  });
  if (existing && existing.expiresAt > new Date()) throw new AppError(409, 'A pending invitation already exists for this email.');
  if (existing) {
    await prisma.projectInvitation.update({
      where: { id: existing.id },
      data: { status: InvitationStatus.EXPIRED },
    });
  }
  const invitation = await prisma.projectInvitation.create({
    data: {
      projectId,
      email,
      role: roleInput as ProjectRole,
      invitedById: actorId,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
    include: {
      project: { select: { id: true, name: true } },
      invitedBy: { select: { id: true, name: true, email: true } },
    },
  });
  if (existingUser) {
    await createNotification({
      userId: existingUser.id,
      type: 'PROJECT_INVITATION',
      title: 'Project invitation',
      message: `${actor.project.name} invited you to join ${actor.project.name}.`,
      link: '/team',
    });
  }
  return invitation;
};

export const getMyInvitations = async (userId: string) => {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { email: true } });
  if (!user) throw new AppError(404, 'User not found.');
  return prisma.projectInvitation.findMany({
    where: { email: user.email, status: InvitationStatus.PENDING, expiresAt: { gt: new Date() } },
    include: {
      project: { select: { id: true, name: true, description: true, color: true } },
      invitedBy: { select: { id: true, name: true, email: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
};

export const respondToInvitation = async (invitationId: string, userId: string, accept: boolean) => {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { email: true, name: true } });
  if (!user) throw new AppError(404, 'User not found.');
  const invitation = await prisma.projectInvitation.findUnique({
    where: { id: invitationId },
    include: { project: { select: { id: true, name: true } } },
  });
  if (!invitation || invitation.email !== user.email) throw new AppError(404, 'Invitation not found.');
  if (invitation.status !== InvitationStatus.PENDING) throw new AppError(409, 'This invitation is no longer pending.');
  if (invitation.expiresAt <= new Date()) {
    await prisma.projectInvitation.update({ where: { id: invitationId }, data: { status: InvitationStatus.EXPIRED } });
    throw new AppError(410, 'This invitation has expired.');
  }
  if (accept) {
    await prisma.$transaction([
      prisma.projectMember.upsert({
        where: { projectId_userId: { projectId: invitation.projectId, userId } },
        create: { projectId: invitation.projectId, userId, role: invitation.role },
        update: { role: invitation.role },
      }),
      prisma.projectInvitation.update({ where: { id: invitationId }, data: { status: InvitationStatus.ACCEPTED } }),
    ]);
    await createNotification({
      userId: invitation.invitedById,
      type: 'SYSTEM',
      title: 'Invitation accepted',
      message: `${user.name} accepted the invitation to ${invitation.project.name}.`,
      link: `/projects/${invitation.projectId}`,
    });
  } else {
    await prisma.projectInvitation.update({ where: { id: invitationId }, data: { status: InvitationStatus.DECLINED } });
  }
  return { accepted: accept, projectId: invitation.projectId };
};

export const updateProjectMemberRole = async (
  projectId: string,
  memberId: string,
  actorId: string,
  role: 'ADMIN' | 'MEMBER' | 'VIEWER',
) => {
  const actor = await requireProjectRole(projectId, actorId);
  if (role === 'ADMIN' && actor.role !== ProjectRole.OWNER) throw new AppError(403, 'Only the project owner can assign the administrator role.');
  const target = await prisma.projectMember.findFirst({
    where: { id: memberId, projectId },
    include: { user: { select: { id: true, name: true } } },
  });
  if (!target) throw new AppError(404, 'Project member not found.');
  if (target.role === ProjectRole.OWNER) throw new AppError(403, 'The project owner role cannot be changed.');
  if (actor.role !== ProjectRole.OWNER && target.role === ProjectRole.ADMIN) {
    throw new AppError(403, 'Only the project owner can change an administrator role.');
  }
  const updated = await prisma.projectMember.update({
    where: { id: memberId },
    data: { role: role as ProjectRole },
    include: { user: { select: { id: true, name: true, email: true, avatarUrl: true } } },
  });
  await createNotification({
    userId: target.userId,
    type: 'PROJECT_ROLE_CHANGED',
    title: 'Project role updated',
    message: `Your role in ${actor.project.name} is now ${role.toLowerCase()}.`,
    link: `/projects/${projectId}`,
  });
  return updated;
};

export const removeProjectMember = async (projectId: string, memberId: string, actorId: string) => {
  const actor = await requireProjectRole(projectId, actorId);
  const target = await prisma.projectMember.findFirst({
    where: { id: memberId, projectId },
    include: { user: { select: { id: true, name: true } } },
  });
  if (!target) throw new AppError(404, 'Project member not found.');
  if (target.role === ProjectRole.OWNER) throw new AppError(403, 'The project owner cannot be removed.');
  if (target.userId === actorId) throw new AppError(400, 'Use project ownership controls before removing yourself.');
  if (actor.role !== ProjectRole.OWNER && target.role === ProjectRole.ADMIN) {
    throw new AppError(403, 'Only the project owner can remove an administrator.');
  }
  await prisma.projectMember.delete({ where: { id: memberId } });
  await createNotification({
    userId: target.userId,
    type: 'PROJECT_MEMBER_REMOVED',
    title: 'Project access removed',
    message: `Your membership in ${actor.project.name} was removed.`,
  });
};

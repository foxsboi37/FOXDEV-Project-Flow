import api from './api';

export interface TeamMember {
  id: string; projectId: string; userId: string;
  role: 'OWNER' | 'ADMIN' | 'MEMBER' | 'VIEWER';
  joinedAt: string;
  user: { id: string; name: string; email: string; avatarUrl: string | null };
}
export interface TeamInvitation {
  id: string; projectId: string; email: string;
  role: 'ADMIN' | 'MEMBER' | 'VIEWER'; status: string;
  expiresAt: string; createdAt: string;
  project: { id: string; name: string; description?: string | null; color?: string };
  invitedBy: { id: string; name: string; email: string };
}
const teamService = {
  async getMembers(projectId: string): Promise<TeamMember[]> {
    const { data } = await api.get<{ members: TeamMember[] }>(`/team/projects/${projectId}/members`);
    return data.members;
  },
  async getProjectInvitations(projectId: string): Promise<TeamInvitation[]> {
    const { data } = await api.get<{ invitations: TeamInvitation[] }>(`/team/projects/${projectId}/invitations`);
    return data.invitations;
  },
  async invite(projectId: string, email: string, role: TeamInvitation['role']): Promise<TeamInvitation> {
    const { data } = await api.post<{ invitation: TeamInvitation }>(`/team/projects/${projectId}/invitations`, { email, role });
    return data.invitation;
  },
  async updateRole(projectId: string, memberId: string, role: TeamMember['role']): Promise<TeamMember> {
    const { data } = await api.patch<{ member: TeamMember }>(`/team/projects/${projectId}/members/${memberId}`, { role });
    return data.member;
  },
  async remove(projectId: string, memberId: string): Promise<void> {
    await api.delete(`/team/projects/${projectId}/members/${memberId}`);
  },
  async getMyInvitations(): Promise<TeamInvitation[]> {
    const { data } = await api.get<{ invitations: TeamInvitation[] }>('/team/invitations');
    return data.invitations;
  },
  async respond(invitationId: string, accept: boolean): Promise<void> {
    await api.post(`/team/invitations/${invitationId}/${accept ? 'accept' : 'decline'}`);
  },
};
export default teamService;

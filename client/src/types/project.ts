export type ProjectStatus = 'PLANNING' | 'ACTIVE' | 'ON_HOLD' | 'COMPLETED' | 'ARCHIVED';
export type ProjectRole = 'OWNER' | 'ADMIN' | 'MEMBER' | 'VIEWER';

export interface ProjectUser {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
}

export interface ProjectMember {
  id: string;
  projectId: string;
  userId: string;
  role: ProjectRole;
  joinedAt: string;
  user: ProjectUser;
}

export interface Project {
  id: string;
  name: string;
  description: string | null;
  status: ProjectStatus;
  color: string;
  startDate: string | null;
  dueDate: string | null;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
  owner: Pick<ProjectUser, 'id' | 'name' | 'avatarUrl'>;
  members: ProjectMember[];
  _count: { tasks: number; members: number };
}

export interface ProjectInput {
  name: string;
  description?: string | null;
  color?: string;
  status?: ProjectStatus;
  startDate?: string | null;
  dueDate?: string | null;
}

export interface ProjectsResponse { success: boolean; projects: Project[]; }
export interface ProjectResponse { success: boolean; project: Project; }

import api from './api';

export interface ActivityActor {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
}
export interface ProjectActivity {
  id: string;
  action: string;
  details: string | null;
  actorId: string;
  projectId: string | null;
  createdAt: string;
  actor: ActivityActor;
}
interface ActivityResponse { success: boolean; data: ProjectActivity[]; }

const activityService = {
  async getProjectActivity(projectId: string): Promise<ProjectActivity[]> {
    const response = await api.get<ActivityResponse>(`/projects/${projectId}/activity`);
    return response.data.data;
  },
};
export default activityService;

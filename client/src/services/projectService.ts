import api from './api';
import type { Project, ProjectInput, ProjectResponse, ProjectsResponse } from '../types/project';

const projectService = {
  async getProjects(): Promise<Project[]> {
    const response = await api.get<ProjectsResponse>('/projects');
    return response.data.projects;
  },
  async getProject(id: string): Promise<Project> {
    const response = await api.get<ProjectResponse>(`/projects/${id}`);
    return response.data.project;
  },
  async createProject(input: ProjectInput): Promise<Project> {
    const response = await api.post<ProjectResponse>('/projects', input);
    return response.data.project;
  },
  async updateProject(id: string, input: Partial<ProjectInput>): Promise<Project> {
    const response = await api.patch<ProjectResponse>(`/projects/${id}`, input);
    return response.data.project;
  },
  async deleteProject(id: string): Promise<void> {
    await api.delete(`/projects/${id}`);
  },
};

export default projectService;

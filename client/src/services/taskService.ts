import api from './api';
import type { Task, TaskInput, TaskResponse, TasksResponse } from '../types/task';

const taskService = {
  async getTasks(projectId: string): Promise<Task[]> {
    const response = await api.get<TasksResponse>(`/projects/${projectId}/tasks`);
    return response.data.data;
  },
  async getTask(projectId: string, taskId: string): Promise<Task> {
    const response = await api.get<TaskResponse>(`/projects/${projectId}/tasks/${taskId}`);
    return response.data.data;
  },
  async createTask(projectId: string, input: TaskInput): Promise<Task> {
    const response = await api.post<TaskResponse>(`/projects/${projectId}/tasks`, input);
    return response.data.data;
  },
  async updateTask(projectId: string, taskId: string, input: Partial<TaskInput>): Promise<Task> {
    const response = await api.patch<TaskResponse>(`/projects/${projectId}/tasks/${taskId}`, input);
    return response.data.data;
  },
  async deleteTask(projectId: string, taskId: string): Promise<void> {
    await api.delete(`/projects/${projectId}/tasks/${taskId}`);
  },
};

export default taskService;

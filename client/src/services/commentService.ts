import api from './api';

export interface CommentUser {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
}
export interface TaskComment {
  id: string;
  content: string;
  taskId: string;
  authorId: string;
  createdAt: string;
  updatedAt: string;
  author: CommentUser;
}
interface CommentsResponse { success: boolean; data: TaskComment[]; }
interface CommentResponse { success: boolean; data: TaskComment; }

const commentService = {
  async getComments(projectId: string, taskId: string): Promise<TaskComment[]> {
    const response = await api.get<CommentsResponse>(`/projects/${projectId}/tasks/${taskId}/comments`);
    return response.data.data;
  },
  async createComment(projectId: string, taskId: string, content: string): Promise<TaskComment> {
    const response = await api.post<CommentResponse>(`/projects/${projectId}/tasks/${taskId}/comments`, { content });
    return response.data.data;
  },
  async deleteComment(projectId: string, taskId: string, commentId: string): Promise<void> {
    await api.delete(`/projects/${projectId}/tasks/${taskId}/comments/${commentId}`);
  },
};
export default commentService;

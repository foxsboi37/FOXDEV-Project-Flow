import api from './api';

export interface AppNotification {
  id: string;
  type: 'PROJECT_INVITATION' | 'PROJECT_ROLE_CHANGED' | 'PROJECT_MEMBER_REMOVED' | 'TASK_ASSIGNED' | 'SYSTEM';
  title: string;
  message: string;
  link: string | null;
  readAt: string | null;
  createdAt: string;
}
const notificationService = {
  async list(): Promise<{ notifications: AppNotification[]; unreadCount: number }> {
    const { data } = await api.get<{ notifications: AppNotification[]; unreadCount: number }>('/notifications');
    return data;
  },
  async markRead(id: string): Promise<void> {
    await api.patch(`/notifications/${id}/read`);
  },
  async markAllRead(): Promise<void> {
    await api.patch('/notifications/read-all');
  },
};
export default notificationService;

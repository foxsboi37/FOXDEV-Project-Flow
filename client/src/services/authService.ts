import api from './api';
import type {
  ApiMessageResponse,
  AuthResponse,
  LoginCredentials,
  RegisterCredentials,
  User,
  ProfileUpdate,
} from '../types/auth';

const authService = {
  async register(credentials: RegisterCredentials): Promise<User> {
    const response = await api.post<AuthResponse>(
      '/auth/register',
      credentials,
    );

    return response.data.user;
  },

  async login(credentials: LoginCredentials): Promise<User> {
    const response = await api.post<AuthResponse>(
      '/auth/login',
      credentials,
    );

    return response.data.user;
  },

  async getCurrentUser(): Promise<User> {
    const response = await api.get<AuthResponse>('/auth/me');

    return response.data.user;
  },

  async updateProfile(input: ProfileUpdate): Promise<User> {
    const response = await api.patch<AuthResponse>('/auth/profile', input);
    return response.data.user;
  },

  async logout(): Promise<void> {
    await api.post<ApiMessageResponse>('/auth/logout');
  },
};

export default authService;

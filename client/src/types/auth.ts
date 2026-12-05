export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
}

export interface AuthResponse {
  success: boolean;
  user: User;
}

export interface ApiMessageResponse {
  success: boolean;
  message: string;
}

export interface RegisterCredentials {
  name: string;
  email: string;
  password: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}


export interface ProfileUpdate {
  name: string;
  email: string;
  currentPassword?: string;
  newPassword?: string;
}

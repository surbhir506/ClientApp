export interface User {
  id: string;
  username: string;
  email: string;
  avatar?: string;
  reputation: number;
  joinDate: Date;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  username: string;
  password: string;
}

export interface UpdateProfileRequest {
  userId: string;
  username?: string;
  email?: string;
  avatar?: string;
}

export interface UpdatePasswordRequest {
  userId: string;
  currentPassword: string;
  newPassword: string;
}

export interface ProfileUpdateResponse {
  success: boolean;
  message: string;
  user?: User;
}

export interface ExternalLoginRequest {
  provider: string;
  idToken: string;
}

export interface ExternalLoginResponse {
  success: boolean;
  message: string;
  authResponse?: AuthResponse;
}
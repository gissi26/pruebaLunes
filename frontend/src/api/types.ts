export interface LoginCredentials {
  username: string;
  password: string;
}

export interface User {
  id: string;
  username: string;
  email?: string;
  role?: string;
}

export interface LoginResponse {
  token: string;
  user?: User;
  message?: string;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
}
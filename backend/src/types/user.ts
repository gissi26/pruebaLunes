export interface User {
  id: string;
  email: string;
  password: string;
  name: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface UsersDatabase {
  users: User[];
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  message?: string;
  token?: string;
  user?: {
    id: string;
    email: string;
    name: string;
  };
  error?: string;
}

export interface TokenPayload {
  userId: string;
  email: string;
  iat?: number;
  exp?: number;
}
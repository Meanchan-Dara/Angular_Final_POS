export type Role = 'Admin' | 'Manager' | 'Cashier';
export type Gender = 'Male' | 'Female' | 'Other';

export interface User {
  id: number;
  userName: string;
  email: string | null;
  gender: Gender | null;
  roles: Role[];
}

export interface ManagedUser extends User {
  isActive: boolean;
  createdAt: string;
  updatedAt: string | null;
}

export interface LoginResponse {
  accessToken: string;
  expiresAt: string;
  user: User;
}

export interface RegisterRequest {
  userName: string;
  password: string;
  email: string | null;
  gender: Gender | null;
  role: Role;
}

export interface UpdateUserRequest {
  userName: string;
  email: string | null;
  gender: Gender | null;
  roles: Role[];
  isActive: boolean;
}

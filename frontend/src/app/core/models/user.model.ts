export type UserRole = string;

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  departmentId?: string;
  departmentName?: string;
}

export interface CreateUserRequest {
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  departmentId?: string;
}

export interface UpdateUserRequest extends CreateUserRequest {
  isActive: boolean;
}

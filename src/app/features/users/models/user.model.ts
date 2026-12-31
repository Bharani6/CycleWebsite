import { UserRole } from '../../../core/models/auth.model';

export type UserStatus = 'Active' | 'Pending' | 'Inactive';

export const USER_ROLES: readonly UserRole[] = ['Admin', 'Manager', 'Analyst', 'Viewer'];
export const USER_STATUSES: readonly UserStatus[] = ['Active', 'Pending', 'Inactive'];
export const AVAILABLE_PERMISSIONS: readonly string[] = [
  'users:write',
  'reports:export',
  'billing:manage',
  'analytics:read',
  'projects:approve',
  'audit:read',
  'security:configure',
  'clients:read',
  'tickets:assign',
  'documents:read',
  'campaigns:read',
];

export interface User {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly role: UserRole;
  readonly status: UserStatus;
  readonly department: string;
  readonly phone: string;
  readonly permissions: readonly string[];
  readonly lastActive: string;
  readonly createdAt: string;
}

export interface UserQueryParams {
  readonly search: string;
  readonly role: UserRole | 'All';
  readonly status: UserStatus | 'All';
  readonly page: number;
  readonly pageSize: number;
}

export interface CreateUserPayload {
  readonly name: string;
  readonly email: string;
  readonly role: UserRole;
  readonly status: UserStatus;
  readonly department: string;
  readonly phone: string;
  readonly permissions: readonly string[];
}

export type UpdateUserPayload = CreateUserPayload;

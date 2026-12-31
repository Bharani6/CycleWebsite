export type UserRole = 'Admin' | 'Manager' | 'Analyst' | 'Viewer';

export interface AuthUser {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly role: UserRole;
  readonly department: string;
}

export interface AuthSession {
  readonly accessToken: string;
  readonly user: AuthUser;
}

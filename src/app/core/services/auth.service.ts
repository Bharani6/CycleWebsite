import { Injectable, computed, signal } from '@angular/core';
import { AuthSession, AuthUser, UserRole } from '../models/auth.model';

const DEFAULT_DEMO_SESSION: AuthSession = {
  accessToken: 'demo-scm-token',
  user: {
    id: 'usr-admin-01',
    name: 'D. Sathya',
    email: 'admin@sathyacyclemart.in',
    role: 'Admin',
    department: 'Proprietor — Dharmapuri',
  },
};

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  // Replace initial state with login flow once connected to your identity provider.
  private readonly sessionSignal = signal<AuthSession | null>(DEFAULT_DEMO_SESSION);

  readonly session = this.sessionSignal.asReadonly();
  readonly currentUser = computed<AuthUser | null>(() => this.sessionSignal()?.user ?? null);
  readonly isAuthenticated = computed<boolean>(() => this.sessionSignal() !== null);
  readonly accessToken = computed<string | null>(() => this.sessionSignal()?.accessToken ?? null);

  hasRole(roles: readonly UserRole[]): boolean {
    const user = this.currentUser();
    if (!user) {
      return false;
    }
    return roles.includes(user.role);
  }

  setSession(session: AuthSession): void {
    this.sessionSignal.set(session);
  }

  clearSession(): void {
    this.sessionSignal.set(null);
  }
}

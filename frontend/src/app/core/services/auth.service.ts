import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';

export type AppRole = 'Admin' | 'Analyst' | 'IT';

export interface AuthUser {
  username: string;
  role: AppRole;
  displayName: string;
}

const CREDENTIALS = [
  { username: 'admin',   password: 'pass123', role: 'Admin'   as AppRole, displayName: 'Administrator' },
  { username: 'analyst', password: 'pass123', role: 'Analyst' as AppRole, displayName: 'Analyst' },
  { username: 'it',      password: 'pass123', role: 'IT'      as AppRole, displayName: 'IT Staff' },
];

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly _user = signal<AuthUser | null>(null);
  readonly user = this._user.asReadonly();

  constructor(private router: Router) {
    const saved = sessionStorage.getItem('auth_user');
    if (saved) {
      try { this._user.set(JSON.parse(saved)); } catch { /* ignore */ }
    }
  }

  get isLoggedIn(): boolean {
    return this._user() !== null;
  }

  get isAdmin(): boolean {
    return this._user()?.role === 'Admin';
  }

  get currentRole(): AppRole | null {
    return this._user()?.role ?? null;
  }

  login(username: string, password: string): boolean {
    const found = CREDENTIALS.find(
      c => c.username === username.trim().toLowerCase() && c.password === password
    );
    if (!found) return false;
    const user: AuthUser = { username: found.username, role: found.role, displayName: found.displayName };
    this._user.set(user);
    sessionStorage.setItem('auth_user', JSON.stringify(user));
    return true;
  }

  logout(): void {
    this._user.set(null);
    sessionStorage.removeItem('auth_user');
    this.router.navigate(['/login']);
  }
}

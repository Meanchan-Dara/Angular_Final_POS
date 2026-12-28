import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { LoginResponse, Role, User } from '@app/models';

const STORAGE_KEY = 'pos.session';

/** Who is logged in, and what they may see. The backend checks the same roles again. */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly session = signal<LoginResponse | null>(readSession());

  readonly user = computed(() => this.session()?.user ?? null);
  readonly token = computed(() => this.session()?.accessToken ?? null);
  readonly isAdmin = computed(() => this.hasRole('Admin'));
  /** Admin or Manager: can change data and see reports. */
  readonly canManage = computed(() => this.hasRole('Admin', 'Manager'));
  readonly homeUrl = computed(() => (this.canManage() ? '/dashboard' : '/pos'));

  hasRole(...roles: Role[]): boolean {
    return this.user()?.roles.some((role) => roles.includes(role)) ?? false;
  }

  login(userName: string, password: string): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>('/api/auth/login', { userName, password })
      .pipe(tap((session) => this.save(session)));
  }

  /** Reads the account again, because an Admin may have changed the name or the roles. */
  refreshUser(): Observable<User> {
    return this.http.get<User>('/api/auth/me').pipe(
      tap((user) => {
        const session = this.session();
        if (session) this.save({ ...session, user });
      }),
    );
  }

  changePassword(currentPassword: string, newPassword: string): Observable<void> {
    return this.http.put<void>('/api/auth/change-password', { currentPassword, newPassword });
  }

  logout(returnUrl?: string): void {
    this.session.set(null);
    localStorage.removeItem(STORAGE_KEY);
    this.router.navigate(['/login'], { queryParams: returnUrl ? { returnUrl } : {} });
  }

  private save(session: LoginResponse): void {
    this.session.set(session);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  }
}

/** The session of the last visit, or null when it is missing, broken or expired. */
function readSession(): LoginResponse | null {
  try {
    const session = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as LoginResponse | null;
    return session && new Date(session.expiresAt) > new Date() ? session : null;
  } catch {
    return null;
  }
}

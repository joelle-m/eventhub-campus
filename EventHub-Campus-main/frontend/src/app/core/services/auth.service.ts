import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Router } from '@angular/router';

const ACCESS_TOKEN_KEY = 'eventhub_access_token';
const ROLE_KEY = 'eventhub_role';

export type UserRole = 'STUDENT' | 'ADMIN';

export interface AuthUser {
  id: string;
  email: string;
  name?: string;
  role?: UserRole;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  constructor(private http: HttpClient, private router: Router) { }

  login(credentials: { email: string, password: string }): Observable<{ accessToken: string }> {
    return this.http.post<{ accessToken: string }>('/api/users/login', credentials)
      .pipe(tap(res => {
        this.setAccessToken(res.accessToken);
        const user = this.currentUser();
        if (user && user.role) {
          this.setRole(user.role);
        }
      }));
  }

  register(data: { email: string, password: string, name: string, bio?: string, role?: string }): Observable<any> {
    return this.http.post('/api/users/register', data);
  }

  getAccessToken(): string | null {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  }

  setAccessToken(token: string): void {
    localStorage.setItem(ACCESS_TOKEN_KEY, token);
  }

  clearAccessToken(): void {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(ROLE_KEY);
  }

  isLoggedIn(): boolean {
    return !!this.getAccessToken();
  }

  logout(): void {
    this.clearAccessToken();
    this.router.navigate(['/home']);
  }

  // Role management could be improved by decoding JWT, 
  // but for now we'll stick to simple storage or default to student
  setRole(role: UserRole): void {
    localStorage.setItem(ROLE_KEY, role);
  }

  getRole(): UserRole {
    return (localStorage.getItem(ROLE_KEY) as UserRole) || 'STUDENT';
  }

  isStudent(): boolean {
    return this.getRole() === 'STUDENT';
  }

  isAdmin(): boolean {
    const r = this.getRole();
    return r === 'ADMIN' || (r as string) === 'admin';
  }

  canCreateEvents(): boolean {
    return this.isAdmin();
  }

  // ---- compat ----
  getToken(): string | null {
    return this.getAccessToken();
  }

  isAuthenticated(): boolean {
    return this.isLoggedIn();
  }

  // Deprecated: components should use UserService.getCurrentUser()
  currentUser(): AuthUser | null {
    const token = this.getAccessToken();
    if (!token) {
      console.warn('[AuthService] No token found in localStorage');
      return null;
    }

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      console.log('[AuthService] Decoded token payload:', payload); // DEBUG
      return {
        id: payload.id,
        email: payload.email || 'placeholder@email.com',  // Fallback if missing
        name: payload.name,
        role: payload.role as UserRole
      };
    } catch (e) {
      console.error('[AuthService] Failed to decode token', e);
      return null;
    }
  }
}

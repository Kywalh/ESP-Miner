import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface AuthStatus {
  initialized: boolean;
  authenticated: boolean;
}

export interface AuthCredentials {
  username: string;
  password: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  constructor(private http: HttpClient) {}

  getStatus(): Observable<AuthStatus> {
    return this.http.get<AuthStatus>('/api/auth/status');
  }

  bootstrap(credentials: AuthCredentials): Observable<AuthStatus> {
    return this.http.post<AuthStatus>('/api/auth/bootstrap', credentials);
  }

  login(credentials: AuthCredentials): Observable<AuthStatus> {
    return this.http.post<AuthStatus>('/api/auth/login', credentials);
  }

  logout(): Observable<AuthStatus> {
    return this.http.post<AuthStatus>('/api/auth/logout', {});
  }
}

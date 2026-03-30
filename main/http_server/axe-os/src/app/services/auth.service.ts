import { Injectable } from '@angular/core';

export interface AuthStatus {
  initialized: boolean;
  requiresSetup: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  async getStatus(): Promise<AuthStatus> {
    try {
      const response = await fetch('/api/auth/status', {
        cache: 'no-store'
      });

      if (!response.ok) {
        return { initialized: true, requiresSetup: false };
      }

      const json = await response.json();
      return {
        initialized: !!json.initialized,
        requiresSetup: !!json.requiresSetup
      };
    } catch {
      return { initialized: true, requiresSetup: false };
    }
  }

  async setBootstrapPassword(password: string): Promise<void> {
    const response = await fetch('/api/auth/bootstrap_password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password })
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(text || 'Unable to save password');
    }
  }

  async resetBootstrap(): Promise<void> {
    const response = await fetch('/api/auth/reset', {
      method: 'POST'
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(text || 'Unable to reset bootstrap state');
    }
  }
}

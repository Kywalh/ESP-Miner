import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-auth-login',
  template: `
    <div class="flex align-items-center justify-content-center min-h-screen px-3 surface-ground">
      <div class="card w-full" style="max-width: 28rem;">
        <h1 class="mt-0 mb-2">Bitaxe Login</h1>
        <p class="text-color-secondary mt-0 mb-4">
          Enter your credentials to access AxeOS.
        </p>

        <form [formGroup]="form" (ngSubmit)="submit()" novalidate class="flex flex-column gap-3">

          <div class="flex flex-column gap-2">
            <label for="username" class="font-medium">Login</label>
            <input
              id="username"
              type="text"
              pInputText
              class="w-full"
              formControlName="username"
              autocomplete="username"
            />
          </div>

          <div class="flex flex-column gap-2">
            <label for="password" class="font-medium">Password</label>
            <input
              id="password"
              type="password"
              pInputText
              class="w-full"
              formControlName="password"
              autocomplete="current-password"
            />
          </div>

          <small class="p-error" *ngIf="errorMessage">{{ errorMessage }}</small>

          <button
            pButton
            type="submit"
            class="w-full mt-2"
            [disabled]="loading || form.invalid"
            [label]="loading ? 'Signing in…' : 'Login'">
          </button>

        </form>
      </div>
    </div>
  `
})
export class AuthLoginComponent implements OnInit {

  loading = false;
  errorMessage = '';

  form = this.fb.group({
    username: ['', [Validators.required]],
    password: ['', [Validators.required]]
  });

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.authService.getStatus().subscribe({
      next: status => {
        if (!status.initialized) {
          void this.router.navigate(['/auth/setup']);
          return;
        }

        if (status.authenticated) {
          void this.router.navigate(['/']);
        }
      }
    });
  }

  submit(): void {
    if (this.form.invalid || this.loading) {
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.authService.login({
      username: this.form.controls.username.value ?? '',
      password: this.form.controls.password.value ?? ''
    }).subscribe({
      next: () => {
        this.loading = false;
        void this.router.navigate(['/']);
      },
      error: (error) => {
        this.loading = false;
        this.errorMessage = error?.error || 'Invalid login or password.';
      }
    });
  }
}
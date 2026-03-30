import { Component, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, ValidationErrors, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { AuthService } from '../../services/auth.service';

function passwordStrengthValidator(control: AbstractControl): ValidationErrors | null {
  const value = `${control.value ?? ''}`;
  const isValid = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z\d\s]).{8,}$/.test(value);
  return isValid ? null : { weakPassword: true };
}

function passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
  const password = control.get('password')?.value;
  const confirmPassword = control.get('confirmPassword')?.value;

  if (!password || !confirmPassword) {
    return null;
  }

  return password === confirmPassword ? null : { passwordMismatch: true };
}

@Component({
  selector: 'app-auth-setup',
  template: `
    <div class="flex align-items-center justify-content-center min-h-screen px-3 surface-ground">
      <div class="card w-full" style="max-width: 32rem;">
        <h1 class="mt-0 mb-2">Create administrator account</h1>
        <p class="text-color-secondary mt-0 mb-4">
          First connection detected. Create the login required for all future Bitaxe access.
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
            <small class="text-color-secondary">
              3 to 32 characters. Letters, digits, dot, underscore or hyphen.
            </small>
          </div>

          <div class="flex flex-column gap-2">
            <label for="password" class="font-medium">Password</label>
            <input
              id="password"
              type="password"
              pInputText
              class="w-full"
              formControlName="password"
              autocomplete="new-password"
            />
          </div>

          <div class="flex flex-column gap-2">
            <label for="confirmPassword" class="font-medium">Confirm password</label>
            <input
              id="confirmPassword"
              type="password"
              pInputText
              class="w-full"
              formControlName="confirmPassword"
              autocomplete="new-password"
            />
            <small class="text-color-secondary">
              At least 8 characters with 1 letter, 1 digit and 1 special character.
            </small>
          </div>

          <small class="p-error"
                 *ngIf="form.controls.password.errors?.['weakPassword'] && form.controls.password.touched">
            Password does not meet the required complexity.
          </small>

          <small class="p-error"
                 *ngIf="form.errors?.['passwordMismatch'] && form.controls.confirmPassword.touched">
            Password and confirmation do not match.
          </small>

          <small class="p-error" *ngIf="errorMessage">{{ errorMessage }}</small>

          <button
            pButton
            type="submit"
            class="w-full mt-2"
            [disabled]="loading || form.invalid"
            [label]="loading ? 'Saving…' : 'Create'">
          </button>

        </form>
      </div>
    </div>
  `
})
export class AuthSetupComponent implements OnInit {

  loading = false;
  errorMessage = '';

  form = this.fb.group({
    username: [
      '',
      [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(32),
        Validators.pattern(/^[A-Za-z0-9._-]+$/)
      ]
    ],
    password: ['', [Validators.required, passwordStrengthValidator]],
    confirmPassword: ['', [Validators.required]]
  }, { validators: passwordMatchValidator });

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.authService.getStatus().subscribe({
      next: status => {
        if (status.initialized) {
          if (status.authenticated) {
            void this.router.navigate(['/']);
            return;
          }
          void this.router.navigate(['/auth/login']);
        }
      }
    });
  }

  submit(): void {
    if (this.form.invalid || this.loading) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.authService.bootstrap({
      username: this.form.controls.username.value ?? '',
      password: this.form.controls.password.value ?? ''
    }).subscribe({
      next: () => {
        this.loading = false;
        void this.router.navigate(['/']);
      },
      error: (error) => {
        this.loading = false;
        this.errorMessage = error?.error || 'Unable to create the account.';
      }
    });
  }
}
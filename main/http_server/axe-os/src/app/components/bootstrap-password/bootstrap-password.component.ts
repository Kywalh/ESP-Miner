import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-bootstrap-password',
  templateUrl: './bootstrap-password.component.html',
  styleUrls: ['./bootstrap-password.component.scss']
})
export class BootstrapPasswordComponent {
  password = '';
  confirmPassword = '';
  saving = false;
  error = '';
  success = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  async save(): Promise<void> {
    this.error = '';
    this.success = '';

    if (!this.password || this.password.length < 4) {
      this.error = 'Password must be at least 4 characters.';
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.error = 'Passwords do not match.';
      return;
    }

    this.saving = true;

    try {
      await this.authService.setBootstrapPassword(this.password);
      this.success = 'Password saved. Redirecting...';
      setTimeout(() => {
        this.router.navigate(['/ap']);
      }, 600);
    } catch (err: any) {
      this.error = err?.message || 'Unable to save password.';
    } finally {
      this.saving = false;
    }
  }

  async reset(): Promise<void> {
    this.error = '';
    this.success = '';

    try {
      await this.authService.resetBootstrap();
      this.password = '';
      this.confirmPassword = '';
      this.success = 'Bootstrap state reset.';
    } catch (err: any) {
      this.error = err?.message || 'Unable to reset bootstrap state.';
    }
  }
}

import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { from, map, catchError, of } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const BootstrapGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  return from(authService.getStatus()).pipe(
    map(status => {
      if (status.requiresSetup) {
        router.navigate(['/bootstrap']);
        return false;
      }
      return true;
    }),
    catchError(() => of(true))
  );
};

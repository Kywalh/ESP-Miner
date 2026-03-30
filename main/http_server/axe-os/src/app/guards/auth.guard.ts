import { inject } from '@angular/core';
import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { Observable, catchError, map, of } from 'rxjs';

import { AuthService } from '../services/auth.service';

export const AuthGuard: CanActivateFn = (): Observable<boolean | UrlTree> => {
  const authService = inject(AuthService);
  const router = inject(Router);

  return authService.getStatus().pipe(
    map(status => {
      if (!status.initialized) {
        return router.createUrlTree(['/auth/setup']);
      }
      if (!status.authenticated) {
        return router.createUrlTree(['/auth/login']);
      }
      return true;
    }),
    catchError(() => of(router.createUrlTree(['/auth/login'])))
  );
};

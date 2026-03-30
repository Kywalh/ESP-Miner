import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { inject } from '@angular/core';
import { Observable, map, catchError, of } from 'rxjs';
import { SystemApiService } from '../services/system.service';

export const ApModeGuard: CanActivateFn = (): Observable<boolean | UrlTree> => {
  const systemService = inject(SystemApiService);
  const router = inject(Router);

  return systemService.getInfo().pipe(
    map(info => info.apEnabled ? router.createUrlTree(['/ap']) : true),
    catchError(() => of(router.createUrlTree(['/ap'])))
  );
};

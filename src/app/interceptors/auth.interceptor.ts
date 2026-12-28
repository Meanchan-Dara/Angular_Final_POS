import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '@app/services/auth.service';

/** Adds the token to every API request, and goes back to login when the token is no longer accepted. */
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const token = auth.token();

  if (!token || !request.url.startsWith('/api/')) return next(request);

  return next(request.clone({ setHeaders: { Authorization: `Bearer ${token}` } })).pipe(
    catchError((error: HttpErrorResponse) => {
      // Compare tokens, so a slow old request cannot log out a new session
      if (error.status === 401 && auth.token() === token) auth.logout(router.url);
      return throwError(() => error);
    }),
  );
};

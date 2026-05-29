import { Injectable } from '@angular/core';
import {
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpErrorResponse,
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  constructor(
    private router: Router,
    private auth: AuthService
  ) { }

  intercept(
    req: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    return next.handle(req).pipe(
      catchError((error: HttpErrorResponse) => {
        console.error('[HTTP ERROR]', error);

        // 401 = Unauthorized → token invalide / absent
        if (error.status === 401) {
          this.auth.clearAccessToken();
          this.router.navigate(['/']);
        }

        // 404 on /api/users/me -> just warn, don't logout automatically yet to avoid loops while debugging
        if (error.status === 404 && req.url.includes('/api/users/me')) {
          console.error('[ErrorInterceptor] /api/users/me returned 404. User ID might be missing in DB.');
          // Do NOT logout automatically for now.
        }

        // 403 = Forbidden → rôle pas suffisant
        if (error.status === 403) {
          // Option: alert simple pour l’instant
          alert('Du hast keine Berechtigung für diese Aktion.');
        }

        // 500+ = erreurs serveur
        if (error.status >= 500) {
          alert('Es ist ein Fehler auf dem Server aufgetreten. Bitte versuche es später erneut.');
        }

        // On relance l'erreur pour que les services puissent aussi réagir si besoin
        return throwError(() => error);
      })
    );
  }
}

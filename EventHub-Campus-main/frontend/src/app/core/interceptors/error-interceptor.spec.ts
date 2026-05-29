import { TestBed } from '@angular/core/testing';
import { HttpClient, HTTP_INTERCEPTORS } from '@angular/common/http';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';
import { Router } from '@angular/router';

import { ErrorInterceptor } from './error-interceptor';
import { AuthService } from '../services/auth.service';

describe('ErrorInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;

  let routerSpy: jasmine.SpyObj<Router>;
  let authSpy: jasmine.SpyObj<AuthService>;
  let alertSpy: jasmine.Spy;

  beforeEach(() => {
    routerSpy = jasmine.createSpyObj<Router>('Router', ['navigate']);
    authSpy = jasmine.createSpyObj<AuthService>('AuthService', [
      'clearAccessToken',
    ]);
    alertSpy = spyOn(window, 'alert');

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        { provide: Router, useValue: routerSpy },
        { provide: AuthService, useValue: authSpy },
        {
          provide: HTTP_INTERCEPTORS,
          useClass: ErrorInterceptor,
          multi: true,
        },
      ],
    });

    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should clear token and redirect to /login on 401', () => {
    http.get('/api/test-401').subscribe({
      next: () => fail('should error'),
      error: (err) => {
        expect(err.status).toBe(401);
      },
    });

    const req = httpMock.expectOne('/api/test-401');
    req.flush({ message: 'Unauthorized' }, { status: 401, statusText: 'Unauthorized' });

    expect(authSpy.clearAccessToken).toHaveBeenCalled();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/']);
    expect(alertSpy).not.toHaveBeenCalled();
  });

  it('should show alert on 403', () => {
    http.get('/api/test-403').subscribe({
      next: () => fail('should error'),
      error: (err) => {
        expect(err.status).toBe(403);
      },
    });

    const req = httpMock.expectOne('/api/test-403');
    req.flush({ message: 'Forbidden' }, { status: 403, statusText: 'Forbidden' });

    expect(alertSpy).toHaveBeenCalledWith('Du hast keine Berechtigung für diese Aktion.');
    expect(routerSpy.navigate).not.toHaveBeenCalled();
    expect(authSpy.clearAccessToken).not.toHaveBeenCalled();
  });

  it('should show alert on 500+', () => {
    http.get('/api/test-500').subscribe({
      next: () => fail('should error'),
      error: (err) => {
        expect(err.status).toBe(500);
      },
    });

    const req = httpMock.expectOne('/api/test-500');
    req.flush({ message: 'Server Error' }, { status: 500, statusText: 'Server Error' });

    expect(alertSpy).toHaveBeenCalledWith(
      'Es ist ein Fehler auf dem Server aufgetreten. Bitte versuche es später erneut.'
    );
    expect(routerSpy.navigate).not.toHaveBeenCalled();
    expect(authSpy.clearAccessToken).not.toHaveBeenCalled();
  });
});

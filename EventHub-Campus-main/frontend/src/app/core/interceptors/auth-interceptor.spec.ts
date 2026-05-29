import { TestBed } from '@angular/core/testing';
import {
  HttpClient,
  HTTP_INTERCEPTORS,
  HttpHeaders,
} from '@angular/common/http';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';

import { AuthInterceptor } from './auth-interceptor';
import { AuthService } from '../services/auth.service';

describe('AuthInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;

  function setupWithToken(token: string | null) {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        {
          provide: AuthService,
          useValue: {
            getAccessToken: () => token,
          },
        },
        {
          provide: HTTP_INTERCEPTORS,
          useClass: AuthInterceptor,
          multi: true,
        },
      ],
    });

    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
  }

  afterEach(() => {
    if (httpMock) {
      httpMock.verify();
    }
  });

  it('should NOT add Authorization header when token is missing', () => {
    setupWithToken(null);

    http.get('/api/health').subscribe();

    const req = httpMock.expectOne('/api/health');

    expect(req.request.headers.has('Authorization')).toBeFalse();

    req.flush({ status: 'UP' });
  });

  it('should add Authorization header when token exists', () => {
    setupWithToken('TEST_TOKEN');

    http.get('/api/health').subscribe();

    const req = httpMock.expectOne('/api/health');

    expect(req.request.headers.get('Authorization')).toBe('Bearer TEST_TOKEN');

    req.flush({ status: 'UP' });
  });
});

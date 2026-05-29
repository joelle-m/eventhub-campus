import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
    });
    service = TestBed.inject(AuthService);
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should store and read access token', () => {
    expect(service.getAccessToken()).toBeNull();

    service.setAccessToken('TEST_TOKEN');
    expect(service.getAccessToken()).toBe('TEST_TOKEN');
    expect(service.isLoggedIn()).toBeTrue();

    service.clearAccessToken();
    expect(service.getAccessToken()).toBeNull();
    expect(service.isLoggedIn()).toBeFalse();
  });

  it('should store and read role', () => {
    expect(service.getRole()).toBe('STUDENT');

    service.setRole('ADMIN');
    expect(service.getRole()).toBe('ADMIN');
    expect(service.canCreateEvents()).toBeTrue();

    service.setRole('STUDENT');
    expect(service.canCreateEvents()).toBeFalse();
  });
});

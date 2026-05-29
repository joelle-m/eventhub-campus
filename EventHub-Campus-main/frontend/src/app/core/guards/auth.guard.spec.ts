import { TestBed } from '@angular/core/testing';
import { Router, UrlTree } from '@angular/router';
import { authGuard } from './auth.guard';
import { AuthService } from '../services/auth.service';
import { MatDialog } from '@angular/material/dialog';
import { of } from 'rxjs';

describe('authGuard', () => {
  const dialogMock = {
    open: jasmine.createSpy('open').and.returnValue({
      afterClosed: () => of(true)
    })
  };

  it('should allow access when logged in', () => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: AuthService,
          useValue: {
            getAccessToken: () => 'TEST_TOKEN',
            isLoggedIn: () => true,
          },
        },
        { provide: Router, useValue: { createUrlTree: () => ({} as UrlTree), navigateByUrl: jasmine.createSpy('navigateByUrl') } },
        { provide: MatDialog, useValue: dialogMock }
      ],
    });

    const result = TestBed.runInInjectionContext(() =>
      authGuard({} as any, {} as any)
    );

    expect(result).toBeTrue();
  });

  it('should open login modal and return false when not logged in', () => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: AuthService,
          useValue: {
            getAccessToken: () => null,
            isLoggedIn: () => false,
          },
        },
        { provide: Router, useValue: { createUrlTree: () => ({} as UrlTree), navigateByUrl: jasmine.createSpy('navigateByUrl') } },
        { provide: MatDialog, useValue: dialogMock }
      ],
    });

    const result = TestBed.runInInjectionContext(() =>
      authGuard({} as any, {} as any)
    );

    expect(dialogMock.open).toHaveBeenCalled();
    expect(result).toBeFalse();
  });
});



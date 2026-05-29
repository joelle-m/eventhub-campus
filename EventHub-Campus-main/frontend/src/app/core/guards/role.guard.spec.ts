import { TestBed } from '@angular/core/testing';
import { Router, UrlTree } from '@angular/router';
import { roleGuard } from './role.guard';
import { AuthService } from '../services/auth.service';
import { MatDialog } from '@angular/material/dialog';
import { of } from 'rxjs';

describe('roleGuard', () => {
  const dialogMock = {
    open: () => ({
      afterClosed: () => of(true)
    })
  };

  it('should allow access when no roles are required', () => {
    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: { getRole: () => 'STUDENT', isLoggedIn: () => true } },
        { provide: Router, useValue: { createUrlTree: () => ({} as UrlTree), navigateByUrl: jasmine.createSpy('navigateByUrl') } },
        { provide: MatDialog, useValue: dialogMock }
      ],
    });

    const routeMock = { data: {} } as any;

    const result = TestBed.runInInjectionContext(() =>
      roleGuard(routeMock, {} as any)
    );

    expect(result).toBeTrue();
  });

  it('should allow access when user role is allowed', () => {
    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: { getRole: () => 'ORGANIZER', isLoggedIn: () => true } },
        { provide: Router, useValue: { createUrlTree: () => ({} as UrlTree), navigateByUrl: jasmine.createSpy('navigateByUrl') } },
        { provide: MatDialog, useValue: dialogMock }
      ],
    });

    const routeMock = { data: { roles: ['ORGANIZER'] } } as any;

    const result = TestBed.runInInjectionContext(() =>
      roleGuard(routeMock, {} as any)
    );

    expect(result).toBeTrue();
  });

  it('should redirect to /home when user role is NOT allowed', () => {
    const urlTreeMock = {} as UrlTree;

    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: { getRole: () => 'STUDENT', isLoggedIn: () => true } },
        { provide: Router, useValue: { createUrlTree: () => urlTreeMock } },
        { provide: MatDialog, useValue: dialogMock }
      ],
    });

    const routeMock = { data: { roles: ['ORGANIZER', 'ADMIN'] } } as any;

    const result = TestBed.runInInjectionContext(() =>
      roleGuard(routeMock, {} as any)
    );

    expect(result).toBe(urlTreeMock);
  });
});

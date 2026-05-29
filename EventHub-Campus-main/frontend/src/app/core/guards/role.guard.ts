import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService, UserRole } from '../services/auth.service';
import { MatDialog } from '@angular/material/dialog';
import { LoginModalComponent } from '../../shared/components/login-modal/login-modal.component';

export const roleGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const dialog = inject(MatDialog);

  const allowedRoles = route.data?.['roles'] as UserRole[] | undefined;
  const currentRole = auth.getRole();
  const isLoggedIn = auth.isLoggedIn();

  // If not logged in, show modal (AuthGuard handles this usually, but RoleGuard might run independently if not chained)
  if (!isLoggedIn) {
    const dialogRef = dialog.open(LoginModalComponent, {
      width: '400px',
      panelClass: 'auth-modal-panel',
      disableClose: false,
      autoFocus: false
    });

    dialogRef.afterClosed().subscribe(success => {
      if (success) {
        router.navigateByUrl(state.url);
      }
    });
    return false;
  }

  // Si aucun rôle exigé → accès OK
  if (!allowedRoles || allowedRoles.length === 0) {
    return true;
  }

  // Case-insensitive check
  const normalizedAllowed = allowedRoles.map(r => r.toUpperCase());
  const normalizedCurrent = (currentRole as string).toUpperCase();

  if (normalizedAllowed.includes(normalizedCurrent)) {
    return true;
  }

  // Sinon → rediriger vers /home (Forbidden)
  return router.createUrlTree(['/home']);
};

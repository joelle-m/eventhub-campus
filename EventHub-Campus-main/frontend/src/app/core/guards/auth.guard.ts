import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { MatDialog } from '@angular/material/dialog';
import { LoginModalComponent } from '../../shared/components/login-modal/login-modal.component';

export const authGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const dialog = inject(MatDialog);

  if (auth.isLoggedIn()) {
    return true;
  }

  // Open Login Modal
  const dialogRef = dialog.open(LoginModalComponent, {
    width: '400px',
    panelClass: 'auth-modal-panel', // We can add global styles if needed, but component styles should work
    disableClose: false,
    autoFocus: false
  });

  // Optional: Handle success to navigate
  dialogRef.afterClosed().subscribe(success => {
    if (success) {

      router.navigateByUrl(state.url);
    }
  });

  return false; // Block the original navigation
};

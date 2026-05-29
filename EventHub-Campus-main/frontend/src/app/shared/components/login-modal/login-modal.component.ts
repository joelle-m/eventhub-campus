import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, Validators, ReactiveFormsModule, FormGroup } from '@angular/forms';
import { MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { AuthService } from '../../../core/services/auth.service';
import { Router } from '@angular/router';

@Component({
    selector: 'app-login-modal',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, MatDialogModule],
    template: `
    <div class="auth-modal-container">
      <div class="auth-brand">
        <div class="brand-text">
          <span class="brand-top">EventHub</span>
          <span class="brand-bottom">Campus</span>
        </div>
      </div>

      <h2 mat-dialog-title>Willkommen zurück</h2>
      
      <div mat-dialog-content class="modal-content-scrollable">
        <p class="auth-subtitle">
          Melde dich an, um fortzufahren.
        </p>

        <form [formGroup]="form" (ngSubmit)="submit()" class="auth-form">
          <label class="field">
            <span class="field-label">E-Mail-Adresse</span>
            <input type="email" formControlName="email" placeholder="name@hochschule.de"
              [class.field-invalid]="form.get('email')?.invalid && form.get('email')?.touched" />
            <span class="field-error" *ngIf="form.get('email')?.invalid && form.get('email')?.touched">
              Bitte gib eine gültige E-Mail-Adresse ein.
            </span>
          </label>

          <label class="field">
            <span class="field-label">Passwort</span>
            <input type="password" formControlName="password" placeholder="Dein Passwort"
              [class.field-invalid]="form.get('password')?.invalid && form.get('password')?.touched" />
          </label>

          <div class="actions">
            <button type="button" class="btn outline" (click)="close()">Abbrechen</button>
            <button type="submit" class="btn primary" [disabled]="loading() || form.invalid">
              <span *ngIf="!loading()">Weiter</span>
              <span *ngIf="loading()">...</span>
            </button>
          </div>
        </form>

        <div class="divider">
          <span>oder</span>
        </div>

        <p class="auth-footer">
          Noch kein Konto?
          <span class="link" (click)="goRegister()">Kostenlos registrieren</span>
        </p>
      </div>
    </div>
  `,
    styles: [`
    .auth-modal-container {
      padding: 2rem;
      /* Gradient: Light Purple -> Pink -> White */
      background: linear-gradient(135deg, #e9d5ff 0%, #fbcfe8 50%, #ffffff 100%);
      color: #1e293b; /* Slate-800 for text */
      text-align: center;
      /* Ensuring no scrollbar issues */
      max-width: 100%;
      box-sizing: border-box;
      border-radius: 8px; /* Optional, usually handled by dialog */
    }
    
    /* Custom Scrollbar handling if needed, but flex should handle it */
    .modal-content-scrollable {
      max-height: 80vh; 
      overflow-y: auto;
      overflow-x: hidden; /* Fix horizontal scroll */
      padding: 0 0.5rem; /* Space for scrollbar */
    }

    .auth-brand { margin-bottom: 1.5rem; }
    .brand-top { color: #4c1d95; /* Dark Purple */ font-weight: 700; font-size: 1.2rem; display: block; }
    .brand-bottom { color: #db2777; /* Pink-600 */ font-size: 0.9rem; letter-spacing: 2px; text-transform: uppercase; }
    
    .auth-subtitle { color: #475569; /* Slate-600 */ font-size: 0.95rem; margin-bottom: 1.5rem; }
    
    .auth-form { display: flex; flex-direction: column; gap: 1rem; text-align: left; }
    
    .field { display: flex; flex-direction: column; gap: 0.5rem; }
    .field-label { color: #334155; /* Slate-700 */ font-size: 0.85rem; font-weight: 500; }
    
    input {
      background: rgba(255, 255, 255, 0.8);
      border: 1px solid #cbd5e1;
      color: #0f172a;
      padding: 0.75rem;
      border-radius: 8px;
      outline: none;
      transition: all 0.2s;
    }
    input:focus { border-color: #db2777; box-shadow: 0 0 0 2px rgba(219, 39, 119, 0.2); background: #fff; }
    input.field-invalid { border-color: #ef4444; }
    .field-error { color: #dc2626; font-size: 0.75rem; }

    .actions { display: flex; gap: 1rem; margin-top: 1rem; }
    .btn {
      flex: 1;
      padding: 0.75rem;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
      border: none;
      transition: transform 0.1s;
    }
    .btn:active { transform: scale(0.98); }
    .btn.primary { 
      background: #db2777; /* Pink-600 */
      color: #fff; 
      box-shadow: 0 4px 6px -1px rgba(219, 39, 119, 0.3);
    }
    .btn.primary:disabled { background: #f472b6; opacity: 0.7; cursor: not-allowed; box-shadow: none; }
    
    .btn.outline { 
      background: transparent; 
      border: 1px solid #94a3b8; 
      color: #475569; 
    }
    .btn.outline:hover { 
      border-color: #475569; 
      background: rgba(255,255,255,0.5);
    }

    .divider { margin: 1.5rem 0; display: flex; align-items: center; color: #64748b; font-size: 0.8rem; }
    .divider::before, .divider::after {
      content: ""; flex: 1; height: 1px; background: #cbd5e1; margin: 0 0.5rem;
    }

    .auth-footer { font-size: 0.85rem; color: #475569; margin-top: 0.5rem; }
    .link { color: #db2777; font-weight: 600; cursor: pointer; margin-left: 0.4rem; }
    .link:hover { text-decoration: underline; color: #be185d; }
  `]
})
export class LoginModalComponent {
    form: FormGroup;
    loading = signal(false);



    constructor(
        private fb: FormBuilder,
        private auth: AuthService,
        private router: Router,
        private dialogRef: MatDialogRef<LoginModalComponent>
    ) {
        this.form = this.fb.group({
            email: ['', [Validators.required, Validators.email]],
            password: ['', [Validators.required]]
        });
    }

    submit() {
        if (this.form.invalid) return;
        this.loading.set(true);

        const { email, password } = this.form.value;

        this.auth.login({ email, password }).subscribe({
            next: () => {
                this.loading.set(false);
                this.dialogRef.close(true); // Close with true (success)
            },
            error: (err) => {
                this.loading.set(false);
                // Simple alert for now, could be better UI
                alert('Login failed: ' + (err.error?.message || 'Unknown error'));
            }
        });
    }

    close() {
        this.dialogRef.close(false);
    }

    goRegister() {
        this.dialogRef.close(false);
        this.router.navigate(['/register']);
    }
}

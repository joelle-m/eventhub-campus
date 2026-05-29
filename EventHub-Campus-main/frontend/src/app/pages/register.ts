import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './register.html',
  styleUrls: ['./register.css'],
})
export class RegisterComponent {
  form!: FormGroup;

  loading = signal(false);
  status = signal<'VALID' | 'INVALID' | 'PENDING' | 'DISABLED'>('INVALID');
  isValid = computed(() => this.status() === 'VALID');

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private auth: AuthService
  ) {
    this.form = this.fb.group(
      {
        name: ['', [Validators.required, Validators.minLength(2)]],
        email: ['', [Validators.required, Validators.email]],
        password: ['', [Validators.required, Validators.minLength(6)]],
        confirmPassword: ['', [Validators.required]],
        role: ['student', [Validators.required]],
        terms: [true, Validators.requiredTrue],
      },
      {
        validators: [this.passwordsMatchValidator],
      }
    );

    this.status.set(this.form.status as any);
    this.form.statusChanges.subscribe((s) => this.status.set(s as any));
  }

  private passwordsMatchValidator(group: FormGroup) {
    const pass = group.get('password')?.value;
    const confirm = group.get('confirmPassword')?.value;
    return pass === confirm ? null : { passwordMismatch: true };
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    const { name, email, password, role } = this.form.value;

    this.auth.register({ name, email, password, role }).subscribe({
      next: () => {

        this.auth.login({ email, password }).subscribe({
          next: () => {
            this.loading.set(false);
            this.auth.setRole(role.toUpperCase() as any);

            if (role === 'admin') {
              this.router.navigate(['/onboarding/admin']);
            } else {
              this.router.navigate(['/home']);
            }
          },
          
          error: (loginErr) => {
            console.error('Auto-login failed after registration', loginErr);
            this.loading.set(false);
            this.router.navigate(['/login']); // Fallback to manual login
          }
        });
      },
      error: (err) => {
        console.error('Registration failed', err);
        this.loading.set(false);
        alert('Registration failed: ' + (err.error?.message || 'Unknown error'));
      }
    });
  }

  goToLogin() {
    this.router.navigate(['/login']);
  }

  get passwordsDontMatch(): boolean {
    return (
      this.form.hasError('passwordMismatch') &&
      this.form.get('confirmPassword')?.touched === true
    );
  }
}

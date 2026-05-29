import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  Validators,
  ReactiveFormsModule,
  FormGroup,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/services/auth.service';


@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css'],
})
export class LoginComponent {
  form!: FormGroup;

  // UI state (signals)
  loading = signal(false);
  status = signal<'VALID' | 'INVALID' | 'PENDING' | 'DISABLED'>('INVALID');
  isValid = computed(() => this.status() === 'VALID');

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private auth: AuthService
  ) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]],
      terms: [true, Validators.requiredTrue],
    });

    this.status.set(this.form.status as any);
    this.form.statusChanges.subscribe((s) => this.status.set(s as any));
  }

  submit() {
    console.log('[LoginComponent] submit called');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    const { email, password } = this.form.value;

    this.auth.login({ email, password }).subscribe({
      next: () => {
        this.loading.set(false);
        // Navigate to the choice page upon success
        this.router.navigate(['/onboarding/choice']);
      },
      error: (err) => {
        console.error('Login failed', err);
        this.loading.set(false);
        alert('Login failed: ' + (err.error?.message || 'Unknown error'));
      }
    });
  }

  oauth(provider: 'google' | 'facebook') {
    console.log('[LoginComponent] oauth called with', provider);

    if (provider === 'google') {
      // plus tard : vraie URL OAuth de ton backend, ici on montre juste Google
      window.location.href = 'https://accounts.google.com';
    } else {
      window.location.href = 'https://www.facebook.com/login.php';
    }
  }
  goRegister() {
    console.log('[LoginComponent] goRegister called');
    // Pour l’instant on n’a pas encore de vraie page "register".
    // On peut soit :
    // - Naviguer vers une route /register (qu'on créera après)
    // - Soit réutiliser la page login mais en mode "inscription"

    // Option 1: préparer route /register pour plus tard
    this.router.navigate(['/register']);

    // Si tu n'as pas encore de route /register et que tu veux éviter l'erreur,
    // tu peux à la place afficher un simple message :
    // alert('Registrierung folgt später 🧪');
  }

  /*oauth(provider: 'google' | 'facebook') {
    // plus tard: brancher vrai OAuth; pour l’instant on avance dans le flow
    localStorage.setItem('eh_oauth', provider);
    this.auth.setAccessToken('DEV_TOKEN_OAUTH');
    this.router.navigate(['/onboarding/choice']);
  }

  // Helpers pour le template
  /*get f() {
    return this.form.controls;
  }*/
}

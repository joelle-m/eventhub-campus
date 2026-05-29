import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { UserService } from '../../../core/services/user.service';
import { AuthService } from '../../../core/services/auth.service';

type User = {
  id: string;
  name: string;
  email: string;
  role?: string;
  bio?: string;
};

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatSnackBarModule],
  templateUrl: './profile.html',
  styleUrls: ['./profile.css']
})
export class ProfileComponent implements OnInit {
  loading = signal(true);
  loadError: any = null; // DEBUG
  saving = signal(false);
  avatarPreview: string | null = null;
  rawUser: any = null; // DEBUG

  form!: ReturnType<FormBuilder['group']>;

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    public auth: AuthService, // public for template access
    private snackBar: MatSnackBar
  ) {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      role: [''],
      bio: [''],
      interests: ['']
    });
  }

  ngOnInit() {
    this.load();
  }

  // Load user profile
  load() {
    this.loading.set(true);
    console.log('[ProfileComponent] Loading profile...');
    this.userService.getCurrentUser().subscribe({
      next: (u) => {
        console.log('[ProfileComponent] Profile loaded:', u);
        this.rawUser = u; // DEBUG
        this.form.patchValue({
          name: u.name ?? '',
          email: u.email ?? '',
          role: u.role ?? '',
          bio: u.bio ?? '',
          interests: u.interests ?? ''
        });
        if (u.avatarUrl) {
          this.avatarPreview = u.avatarUrl;
        }
        this.loading.set(false);
      },
      error: (err) => {
        console.error('[ProfileComponent] Failed to load profile:', err);
        this.loadError = err; // DEBUG
        this.loading.set(false);
        this.snackBar.open('Failed to load profile', 'Close', { duration: 3000 });
      }
    });
  }

  onAvatarFile(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      const reader = new FileReader();
      reader.onload = (e) => {
        this.avatarPreview = e.target?.result as string;
      };
      reader.readAsDataURL(file);
    }
  }

  // Save profile
  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.snackBar.open('Please fix the errors', 'Close', { duration: 3000 });
      return;
    }
    this.saving.set(true);

    const v = this.form.value as any;
    const payload = {
      name: v.name || '',
      email: v.email || '',
      role: v.role || '',
      bio: v.bio || '',
      interests: v.interests || '',
      avatarUrl: this.avatarPreview || ''
    };

    this.userService.updateProfile(payload).subscribe({
      next: () => {
        this.saving.set(false);
        this.snackBar.open('Profile saved successfully', 'Close', { duration: 3000 });
      },
      error: () => {
        this.saving.set(false);
        this.snackBar.open('Failed to save profile', 'Close', { duration: 3000 });
      }
    });
  }
}

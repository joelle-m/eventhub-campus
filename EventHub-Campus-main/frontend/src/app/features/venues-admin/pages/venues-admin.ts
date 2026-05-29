import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators, FormGroup } from '@angular/forms';
import { VenueService } from '../../../core/services/venue.service';

type Venue = {
  id: string;
  name: string;
  location: string;
  capacity: number;
};

@Component({
  selector: 'app-venues-admin',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  templateUrl: './venues-admin.html',
  styleUrls: ['./venues-admin.css']
})
export class VenuesAdminComponent implements OnInit {
  venues = signal<Venue[]>([]);
  loading = signal(true);
  creating = signal(false);
  error = signal<string | null>(null);

  form!: FormGroup;

  constructor(
    private venueService: VenueService,
    private fb: FormBuilder
  ) {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      location: ['', [Validators.required, Validators.minLength(3)]],
      capacity: [0, [Validators.required, Validators.min(1)]]
    });
  }

  ngOnInit() {
    this.loadVenues();
  }

  loadVenues() {
    this.loading.set(true);
    this.venueService.getAllVenues().subscribe({
      next: (venues) => {
        this.venues.set(venues);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set('Failed to load venues');
        this.loading.set(false);
        console.error('Error loading venues:', err);
      }
    });
  }

  createVenue() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.creating.set(true);
    this.error.set(null);

    const venueData = this.form.value;
    this.venueService.createVenue(venueData).subscribe({
      next: (newVenue) => {
        this.venues.set([...this.venues(), newVenue]);
        this.form.reset({ name: '', location: '', capacity: 0 });
        this.creating.set(false);
      },
      error: (err) => {
        this.error.set('Failed to create venue');
        this.creating.set(false);
        console.error('Error creating venue:', err);
      }
    });
  }
}

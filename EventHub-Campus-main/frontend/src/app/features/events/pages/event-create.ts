import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, Validators, ReactiveFormsModule, FormGroup } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { EventService } from '../event.service';
import { VenueService } from '../../../core/services/venue.service';

@Component({
  selector: 'app-event-create',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './event-create.html',
  styleUrls: ['./event-create.css']
})
export class EventCreateComponent implements OnInit {
  // Image upload keys removed

  // Venues from API
  venues = signal<Array<{ id: string, name: string, location: string }>>([]);
  loadingVenues = signal(true);

  form!: FormGroup;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private eventService: EventService,
    private venueService: VenueService
  ) {
    
    this.form = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      category: ['Technology', Validators.required],
      date: ['', Validators.required],
      time: ['', Validators.required],
      endDate: ['', Validators.required],
      endTime: ['', Validators.required],
      venueId: ['', Validators.required],
      capacity: [50, [Validators.required, Validators.min(1)]],
      requirements: ['None'],
      amenities: ['Snacks & coffee provided'],
      description: ['', [Validators.required, Validators.minLength(10)]],
      tags: [''],     // comma separated
    });
  }

  ngOnInit() {
    this.loadVenues();
  }

  loadVenues() {
    this.loadingVenues.set(true);
    this.venueService.getAllVenues().subscribe({
      next: (venues) => {
        this.venues.set(venues);
        this.loadingVenues.set(false);
      },
      error: (err) => {
        console.error('Error loading venues:', err);
        this.loadingVenues.set(false);
      }
    });
  }

  // Drag & drop handlers removed

  async submit() {
    if (!this.form.valid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.value as any;
    const startDate = this.combineDateTime(v.date, v.time);
    const endDate = this.combineDateTime(v.endDate, v.endTime) ?? new Date(startDate.getTime() + 2 * 3600 * 1000);

    const payload = {
      title: (v.title || '').trim(),
      category: v.category,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      capacity: Number(v.capacity),
      venueId: v.venueId,
      description: (v.description || '').trim(),
      tags: (v.tags || '')
        .split(',')
        .map((t: string) => t.trim())
        .map((t: string) => t.trim())
        .filter(Boolean),
      requirements: v.requirements === 'None' ? null : v.requirements,
      amenities: v.amenities === 'None' ? null : v.amenities,
      imageUrl: null
    };

    try {
      const created = await firstValueFrom(this.eventService.create(payload));
      this.router.navigate(['/events', created.id]);
    } catch (err) {
      console.error('Create failed', err);
      alert('Failed to publish the event. Please try again.');
    }
  }

  isFormValid(): boolean {
    return this.form?.valid ?? false;
  }

  private combineDateTime(date?: string, time?: string): Date {
    if (!date || !time) {
      throw new Error('Date and time are required to compose a Date object');
    }
    return new Date(`${date}T${time}:00`);
  }
}

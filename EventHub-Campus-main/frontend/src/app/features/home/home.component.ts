import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSelectModule } from '@angular/material/select';
import { EventService } from '../events/event.service';
import { AppEvent } from '../../core/models/event.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    FormsModule,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatSelectModule
  ],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit {
  upcomingEvents = signal<AppEvent[]>([]);
  loading = signal(true);

  selectedCategory: string = '';
  selectedDate: Date | null = null;

  constructor(
    private eventService: EventService,
    private router: Router
  ) { }

  onSearch() {
    const queryParams: any = {};
    if (this.selectedCategory) {
      queryParams.category = this.selectedCategory;
    }
    if (this.selectedDate) {
      queryParams.dateFrom = this.selectedDate.toISOString();
    }
    this.router.navigate(['/events'], { queryParams });
  }

  ngOnInit() {
    this.loadUpcomingEvents();
  }

  loadUpcomingEvents() {
    this.loading.set(true);
    this.eventService.list().subscribe({
      next: (events) => {
        // Map to AppEvent format and take first 4
        const mapped = events.slice(0, 4).map(e => ({
          id: e.id,
          title: e.title,
          date: new Date(e.startDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
          location: e.venue?.name || 'TBD',
          description: e.description || '',
          icon: this.getIconForCategory(e.category)
        }));
        this.upcomingEvents.set(mapped);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error loading events:', err);
        this.loading.set(false);
      }
    });
  }

  private getIconForCategory(category?: string): string {
    const iconMap: Record<string, string> = {
      'Technology': 'laptop_mac',
      'Art': 'palette',
      'Business': 'rocket_launch',
      'Culture': 'festival',
      'Sports': 'sports_soccer',
      'Music': 'music_note'
    };
    return iconMap[category || ''] || 'event';
  }
}

import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { EventService, EventItem } from '../event.service';

type EventCard = {
  id: string;
  title: string;
  date: string;
  time?: string;
  place: string;
  tags: string[];
  variant: 'orange' | 'purple' | 'blue' | 'teal';
  desc?: string;
};

@Component({
  selector: 'app-events-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './events-list.html',
  styleUrls: ['./events-list.css']
})
export class EventsListComponent implements OnInit {
  cards = signal<EventCard[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  venues = signal<Array<{ id: string; name: string }>>([]);

  categoryFilter = 'all';
  dateFromFilter = '';
  venueFilter = 'all';

  private variants: Array<'orange' | 'purple' | 'blue' | 'teal'> = ['orange', 'purple', 'blue', 'teal'];
  private allEvents: EventItem[] = [];

  constructor(
    private eventService: EventService,
    private route: ActivatedRoute
  ) { }

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      this.categoryFilter = params['category'] || 'all';
      this.dateFromFilter = params['dateFrom'] || '';
      // We need to wait for events to load before applying filters
      if (this.allEvents.length === 0) {
        this.loadEvents();
      } else {
        this.applyFilters();
      }
    });
  }

  onCategoryChange(value: string) {
    this.categoryFilter = value;
    this.applyFilters();
  }

  onDateFromChange(value: string) {
    this.dateFromFilter = value;
    this.applyFilters();
  }

  onVenueChange(value: string) {
    this.venueFilter = value;
    this.applyFilters();
  }

  loadEvents() {
    this.loading.set(true);
    this.error.set(null);

    this.eventService.list().subscribe({
      next: (events) => {
        this.allEvents = events;
        this.venues.set(this.buildVenueOptions(events));
        this.applyFilters();
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set('Failed to load events. Please try again later.');
        this.loading.set(false);
        console.error('Error loading events:', err);
      }
    });
  }

  applyFilters() {
    let filtered = [...this.allEvents];

    if (this.categoryFilter !== 'all') {
      filtered = filtered.filter(event => (event.category || '').toLowerCase() === this.categoryFilter.toLowerCase());
    }

    if (this.dateFromFilter) {
      const fromDate = new Date(this.dateFromFilter);
      filtered = filtered.filter(event => new Date(event.startDate) >= fromDate);
    }

    if (this.venueFilter !== 'all') {
      filtered = filtered.filter(event => this.getVenueKey(event) === this.venueFilter);
    }

    const cards = filtered.map((event, index) => this.mapEventToCard(event, index));
    this.cards.set(cards);
  }

  private buildVenueOptions(events: EventItem[]): Array<{ id: string; name: string }> {
    const map = new Map<string, string>();
    events.forEach((event) => {
      const id = this.getVenueKey(event);
      const name = this.getVenueLabel(event);
      map.set(id, name);
    });
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }

  private getVenueKey(event: EventItem): string {
    return event.venue?.id || event.venueId || 'unknown';
  }

  private getVenueLabel(event: EventItem): string {
    return event.venue?.name || event.venueId || 'TBD';
  }

  private mapEventToCard(event: EventItem, index: number): EventCard {
    const startDate = new Date(event.startDate);
    return {
      id: event.id,
      title: event.title,
      date: startDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      time: startDate.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
      place: event.venue?.name || event.venueId || 'TBD',
      tags: event.tags || ['Event'],
      variant: this.variants[index % this.variants.length],
      desc: event.description
    };
  }
}

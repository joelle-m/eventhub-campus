import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { UserService } from '../../../core/services/user.service';
import { RegistrationService } from '../../../core/services/registration.service';

type Registration = {
  id: string;
  eventId: string;
  event: {
    id: string;
    title: string;
    startDate: string;
    venue?: {
      name: string;
      location: string;
    };
  };
};

type Toast = {
  id: number;
  msg: string;
  type: 'success' | 'info' | 'error';
  actionLabel?: string;
  actionId?: number;
};

@Component({
  selector: 'app-my-registrations',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './my-registrations.html',
  styleUrls: ['./my-registrations.css']
})
export class MyRegistrationsComponent implements OnInit {
  loading = signal(true);
  regs = signal<Registration[]>([]);
  activeTab: 'all' | 'upcoming' | 'past' = 'all';
  busyIds = new Set<string>();

  // --- Toasts ---
  private toastId = 0;
  toasts = signal<Toast[]>([]);
  private toastActions = new Map<number, () => void>();

  constructor(
    private userService: UserService,
    private registrationService: RegistrationService
  ) { }

  ngOnInit() {
    this.load();
  }

  // Load registrations
  load() {
    this.loading.set(true);
    this.userService.getMyRegistrations().subscribe({
      next: (data) => {
        const sorted = [...data].sort((a, b) =>
          +new Date(a.event.startDate) - +new Date(b.event.startDate)
        );
        this.regs.set(sorted);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.showToast('Failed to load registrations', 'error');
      }
    });
  }

  // Tabs
  setTab(t: 'all' | 'upcoming' | 'past') {
    this.activeTab = t;
  }

  // Helpers
  isPast(r: Registration) {
    return new Date(r.event.startDate) < new Date();
  }

  isSoon(r: Registration) {
    const t = new Date(r.event.startDate).getTime() - Date.now();
    return t > 0 && t <= 7 * 24 * 3600 * 1000; // < 7 days
  }

  filtered() {
    const all = this.regs();
    if (this.activeTab === 'upcoming') return all.filter(r => !this.isPast(r));
    if (this.activeTab === 'past') return all.filter(r => this.isPast(r));
    return all;
  }

  variantFor(i: number) {
    return ['orange', 'purple', 'blue', 'teal'][i % 4];
  }

  trackById(index: number, item: Registration) {
    return item.id;
  }

  unregister(r: Registration) {
    if (!confirm(`Are you sure you want to unregister from "${r.event.title}"?`)) {
      return;
    }

    this.busyIds.add(r.id);
    this.registrationService.unregister(r.eventId).subscribe({
      next: () => {
        this.regs.set(this.regs().filter(item => item.id !== r.id));
        this.busyIds.delete(r.id);
        this.showToast('Unregistered successfully', 'success', 'Undo', () => {
          this.restoreRegistration(r);
        });
      },
      error: () => {
        this.busyIds.delete(r.id);
        this.showToast('Failed to unregister', 'error');
      }
    });
  }

  restoreRegistration(r: Registration) {
    this.registrationService.register(r.eventId).subscribe({
      next: () => {
        this.regs.set([...this.regs(), r].sort((a, b) =>
          +new Date(a.event.startDate) - +new Date(b.event.startDate)
        ));
        this.showToast('Registration restored', 'success');
      },
      error: () => {
        this.showToast('Failed to restore registration', 'error');
      }
    });
  }

  // Add to calendar (.ics)
  addToCalendar(r: Registration) {
    try {
      const dt = new Date(r.event.startDate);
      const end = new Date(dt.getTime() + 2 * 3600 * 1000); // +2h
      const dtStart = dt.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
      const dtEnd = end.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

      const venueName = r.event.venue?.name || 'TBD';
      const ics = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//EventHub Campus//EN',
        'CALSCALE:GREGORIAN',
        'METHOD:PUBLISH',
        'BEGIN:VEVENT',
        `UID:${r.id}@eventhub-campus`,
        `DTSTAMP:${dtStart}`,
        `DTSTART:${dtStart}`,
        `DTEND:${dtEnd}`,
        `SUMMARY:${this.escapeICS(r.event.title)}`,
        `LOCATION:${this.escapeICS(venueName)}`,
        'END:VEVENT',
        'END:VCALENDAR'
      ].join('\r\n');

      const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${r.event.title.replace(/\s+/g, '_')}.ics`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      this.showToast('Added to calendar', 'success');
    } catch {
      this.showToast('Failed to create calendar file', 'error');
    }
  }

  private escapeICS(s: string) {
    return s.replace(/([,;])/g, '\\$1');
  }

  // === Gestion des toasts ===
  showToast(
    msg: string,
    type: Toast['type'] = 'info',
    actionLabel?: string,
    actionFn?: () => void
  ) {
    const id = ++this.toastId;
    const item: Toast = { id, msg, type };

    if (actionLabel && actionFn) {
      item.actionLabel = actionLabel;
      item.actionId = id;
      this.toastActions.set(id, actionFn);
    }

    this.toasts.set([...this.toasts(), item]);

    const ms = actionFn ? 6000 : 2500;
    const timer = setTimeout(() => this.dismissToast(id), ms);

    if (actionFn) {
      this.toastActions.set(id, () => {
        clearTimeout(timer);
        actionFn();
        this.dismissToast(id);
      });
    }
  }

  dismissToast(id: number) {
    this.toasts.set(this.toasts().filter(t => t.id !== id));
    this.toastActions.delete(id);
  }

  runToastAction(id: number) {
    const fn = this.toastActions.get(id);
    if (fn) fn();
  }
}



import { Component, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatTabsModule } from '@angular/material/tabs';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { EventService, EventItem, FeedItem, FeedReply } from '../event.service';
import { RegistrationService } from '../../../core/services/registration.service';
import { AuthService } from '../../../core/services/auth.service';

type FeedItemViewModel = {
  id: string;
  type: 'comment' | 'announcement';
  content: string;
  author: string;
  time: string;
  icon?: string;
  likes: number;
  likedByUser: boolean;
  replies: Array<{
    id: string;
    author: string;
    time: string;
    content: string;
    likes: number;
    likedByUser: boolean;
  }>;
};

@Component({
  selector: 'app-event-details',
  standalone: true,
  imports: [
    CommonModule,
    MatTabsModule,
    MatIconModule,
    MatCardModule,
    MatButtonModule
  ],
  templateUrl: './event-details.html',
  styleUrls: ['./event-details.css']
})
export class EventDetailsComponent implements OnInit {
  event = signal<EventItem | null>(null);
  feedItems = signal<FeedItemViewModel[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  isRegistered = signal(false);
  registering = signal(false);
  deleting = signal(false);
  newComment = signal('');
  replyDrafts = signal<Record<string, string>>({});

  isFull = computed(() => {
    const e = this.event();
    if (!e || !e.capacity) return false;
    const count = e._count?.registrations || 0;
    return count >= e.capacity;
  });

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private eventService: EventService,
    private registrationService: RegistrationService,
    private authService: AuthService
  ) { }

  ngOnInit() {
    const eventId = this.route.snapshot.paramMap.get('id');
    if (eventId) {
      this.loadEvent(eventId);
      this.loadFeed(eventId);
      this.checkRegistrationStatus(eventId);
    }
  }

  canDeleteEvent(): boolean {
    const currentUser = this.authService.currentUser();
    const currentEvent = this.event();
    return !!currentUser && !!currentEvent && currentEvent.creatorId === currentUser.id;
  }

  deleteEvent() {
    const eventId = this.route.snapshot.paramMap.get('id');
    if (!eventId || !this.canDeleteEvent() || this.deleting()) {
      return;
    }

    if (!confirm('Are you sure you want to delete this event? This cannot be undone.')) {
      return;
    }

    this.deleting.set(true);
    this.eventService.delete(eventId).subscribe({
      next: () => {
        this.deleting.set(false);
        alert('Event deleted successfully.');
        this.router.navigate(['/events']);
      },
      error: (err) => {
        console.error('Error deleting event:', err);
        this.deleting.set(false);
        alert('Failed to delete the event. Please try again.');
      }
    });
  }

  loadEvent(eventId: string) {
    this.loading.set(true);
    this.eventService.get(eventId).subscribe({
      next: (event) => {
        this.event.set(event);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set('Failed to load event details');
        this.loading.set(false);
        console.error('Error loading event:', err);
      }
    });
  }

  loadFeed(eventId: string) {
    this.eventService.getFeed(eventId).subscribe({
      next: (feed) => {
        const currentUserId = this.authService.currentUser()?.id;
        const mapped: FeedItemViewModel[] = (feed.posts || []).map((p: FeedItem) => ({
          id: p.postId || Math.random().toString(),
          type: p.type,
          content: p.content,
          author: p.authorName || 'Unknown',
          time: this.timeAgo(p.timestamp),
          icon: p.type === 'announcement' ? 'campaign' : undefined,
          likes: p.likes?.length || 0,
          likedByUser: !!p.likes?.some(like => like.userId === currentUserId),
          replies: (p.replies || []).map((r: FeedReply) => ({
            id: r.replyId,
            author: r.authorName || 'Unknown',
            content: r.content,
            time: this.timeAgo(r.timestamp),
            likes: r.likes?.length || 0,
            likedByUser: !!r.likes?.some(like => like.userId === currentUserId),
          }))
        }));
        this.feedItems.set(mapped);
      },
      error: (err) => {
        console.error('Error loading feed:', err);
      }
    });
  }

  private timeAgo(date: string): string {
    const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000);
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + " years ago";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + " months ago";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + " days ago";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + " hours ago";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + " minutes ago";
    return Math.floor(seconds) + " seconds ago";
  }

  checkRegistrationStatus(eventId: string) {
    if (!this.authService.isAuthenticated()) {
      return;
    }

    this.registrationService.getRegistrationStatus(eventId).subscribe({
      next: (status) => {
        this.isRegistered.set(status.isRegistered);
      },
      error: (err) => {
        console.error('Error checking registration status:', err);
      }
    });
  }

  toggleRegistration() {
    const eventId = this.route.snapshot.paramMap.get('id');
    if (!eventId || !this.authService.isAuthenticated()) {
      return;
    }

    this.registering.set(true);

    if (this.isRegistered()) {
      this.registrationService.unregister(eventId).subscribe({
        next: () => {
          this.isRegistered.set(false);
          this.registering.set(false);
        },
        error: (err) => {
          console.error('Error unregistering:', err);
          this.registering.set(false);
        }
      });
    } else {
      this.registrationService.register(eventId).subscribe({
        next: () => {
          this.isRegistered.set(true);
          this.registering.set(false);
        },
        error: (err) => {
          console.error('Error registering:', err);
          this.registering.set(false);
        }
      });
    }
  }

  getAvatarInitial(author: string): string {
    return author.charAt(0).toUpperCase();
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  }

  formatTime(dateString: string): string {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit'
    });
  }

  canInteract(): boolean {
    return this.authService.isAuthenticated();
  }

  submitComment() {
    const eventId = this.route.snapshot.paramMap.get('id');
    if (!eventId || !this.canInteract()) {
      this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
      return;
    }

    const content = this.newComment().trim();
    if (!content) {
      return;
    }

    this.eventService.postToFeed(eventId, content, 'comment').subscribe({
      next: (post) => {
        this.newComment.set('');
        const currentUserId = this.authService.currentUser()?.id;
        const newFeedEntry: FeedItemViewModel = {
          id: post.postId || Math.random().toString(),
          type: post.type,
          content: post.content,
          author: post.authorName,
          time: 'just now',
          icon: post.type === 'announcement' ? 'campaign' : undefined,
          likes: 0,
          likedByUser: false,
          replies: []
        };
        this.feedItems.set([newFeedEntry, ...this.feedItems()]);
      },
      error: (err) => {
        console.error('Error posting comment:', err);
        alert('Failed to post comment. Please try again.');
      }
    });
  }

  updateReplyDraft(postId: string, value: string) {
    this.replyDrafts.set({ ...this.replyDrafts(), [postId]: value });
  }

  submitReply(postId: string) {
    const eventId = this.route.snapshot.paramMap.get('id');
    if (!eventId || !this.canInteract()) {
      this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
      return;
    }

    const draft = this.replyDrafts()[postId]?.trim();
    if (!draft) {
      return;
    }

    this.eventService.addReply(eventId, postId, draft).subscribe({
      next: (reply) => {
        this.replyDrafts.set({ ...this.replyDrafts(), [postId]: '' });
        this.feedItems.set(this.feedItems().map(item => {
          if (item.id !== postId) return item;
          return {
            ...item,
            replies: [
              ...item.replies,
              {
                id: reply.replyId,
                author: reply.authorName,
                content: reply.content,
                time: 'just now',
                likes: 0,
                likedByUser: false
              }
            ]
          };
        }));
      },
      error: (err) => {
        console.error('Error posting reply:', err);
        alert('Failed to post reply. Please try again.');
      }
    });
  }

  togglePostLike(postId: string) {
    const eventId = this.route.snapshot.paramMap.get('id');
    if (!eventId || !this.canInteract()) {
      this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
      return;
    }

    this.eventService.togglePostLike(eventId, postId).subscribe({
      next: (result) => {
        const currentUserId = this.authService.currentUser()?.id;
        this.feedItems.set(this.feedItems().map(item => {
          if (item.id !== postId) return item;
          return {
            ...item,
            likes: result.likes.length,
            likedByUser: !!result.likes.find(like => like.userId === currentUserId)
          };
        }));
      },
      error: (err) => {
        console.error('Error toggling like:', err);
        alert('Failed to update like. Please check your connection.');
      }
    });
  }

  toggleReplyLike(postId: string, replyId: string) {
    const eventId = this.route.snapshot.paramMap.get('id');
    if (!eventId || !this.canInteract()) {
      this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
      return;
    }

    this.eventService.toggleReplyLike(eventId, postId, replyId).subscribe({
      next: (result) => {
        const currentUserId = this.authService.currentUser()?.id;
        this.feedItems.set(this.feedItems().map(item => {
          if (item.id !== postId) return item;
          return {
            ...item,
            replies: item.replies.map(reply => {
              if (reply.id !== replyId) return reply;
              return {
                ...reply,
                likes: result.likes.length,
                likedByUser: !!result.likes.find(like => like.userId === currentUserId)
              };
            })
          };
        }));
      },
      error: (err) => {
        console.error('Error toggling reply like:', err);
      }
    });
  }

  getRequirementIcon(req: string | undefined): string {
    if (!req) return 'assignment';
    if (req.includes('laptop')) return 'laptop';
    if (req.includes('ID')) return 'badge';
    if (req.includes('Sports')) return 'fitness_center';
    return 'assignment';
  }

  getAmenityIcon(am: string | undefined): string {
    if (!am) return 'celebration';
    if (am.includes('coffee')) return 'local_cafe';
    if (am.includes('Lunch') || am.includes('Dinner')) return 'restaurant';
    if (am.includes('Drinks')) return 'local_bar';
    return 'celebration';
  }
}



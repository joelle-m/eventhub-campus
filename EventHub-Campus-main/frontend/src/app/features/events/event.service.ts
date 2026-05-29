import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export type EventItem = {
  id: string;
  title: string;
  category?: string;
  startDate: string;   // Changed from startAt to match backend
  endDate?: string;    // Changed from endAt to match backend
  venueId?: string;
  description?: string;
  tags?: string[];
  imageUrl?: string | null;
  requirements?: string;
  amenities?: string;
  capacity?: number;
  creatorId?: string;
  venue?: {
    id: string;
    name: string;
    location: string;
    capacity: number;
  };
  creator?: {
    id?: string;
    name: string;
    email?: string;
  };
  _count?: {
    registrations: number;
  };
};

export type FeedReaction = {
  userId: string;
  userName: string;
  timestamp: string;
};

export type FeedReply = {
  replyId: string;
  authorId: string;
  authorName: string;
  content: string;
  timestamp: string;
  likes: FeedReaction[];
};

export type FeedItem = {
  postId: string;
  authorId: string;
  authorName: string;
  content: string;
  timestamp: string;
  type: 'comment' | 'announcement';
  likes: FeedReaction[];
  replies: FeedReply[];
};

export type EventFeed = {
  eventId: string;
  posts: FeedItem[];
};

@Injectable({ providedIn: 'root' })
export class EventService {
  private base = '/api/events';

  constructor(private http: HttpClient) { }

  list(): Observable<EventItem[]> {
    return this.http.get<EventItem[]>(this.base);
  }

  get(id: string): Observable<EventItem> {
    return this.http.get<EventItem>(`${this.base}/${id}`);
  }

  create(payload: Partial<EventItem>): Observable<EventItem> {
    return this.http.post<EventItem>(this.base, payload);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }

  // Get event feed (announcements and comments)
  getFeed(eventId: string): Observable<EventFeed> {
    return this.http.get<EventFeed>(`${this.base}/${eventId}/feed`);
  }

  // Post to event feed
  postToFeed(eventId: string, content: string, type: 'comment' | 'announcement'): Observable<FeedItem> {
    return this.http.post<FeedItem>(`${this.base}/${eventId}/feed`, { content, type });
  }

  addReply(eventId: string, postId: string, content: string): Observable<FeedReply> {
    return this.http.post<FeedReply>(`${this.base}/${eventId}/feed/${postId}/replies`, { content });
  }

  togglePostLike(eventId: string, postId: string): Observable<{ likes: FeedReaction[] }> {
    return this.http.post<{ likes: FeedReaction[] }>(`${this.base}/${eventId}/feed/${postId}/like`, {});
  }

  toggleReplyLike(eventId: string, postId: string, replyId: string): Observable<{ likes: FeedReaction[] }> {
    return this.http.post<{ likes: FeedReaction[] }>(`${this.base}/${eventId}/feed/${postId}/replies/${replyId}/like`, {});
  }
}


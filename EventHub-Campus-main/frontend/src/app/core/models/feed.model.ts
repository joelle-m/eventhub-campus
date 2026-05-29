export interface FeedItem {
  id: string;
  eventId: string;
  type: 'announcement' | 'comment';
  author: string;
  text: string;
  createdAt: string; // ISO
  likes: number;
  replies: number;
}


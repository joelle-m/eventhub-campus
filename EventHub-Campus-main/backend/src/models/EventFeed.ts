import mongoose, { Schema, Document } from 'mongoose';

interface IReaction {
  userId: string;
  userName: string;
  timestamp: Date;
}

interface IReply extends Document {
  replyId: string;
  authorId: string;
  authorName: string;
  content: string;
  timestamp: Date;
  likes: IReaction[];
}

interface IPost extends Document {
  postId: string;
  authorId: string;
  authorName: string;
  content: string;
  timestamp: Date;
  type: 'comment' | 'announcement';
  likes: IReaction[];
  replies: IReply[];
}

interface IEventFeed extends Document {
  eventId: string;
  posts: IPost[];
}

const ReactionSchema = new Schema<IReaction>({
  userId: { type: String, required: true },
  userName: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
}, { _id: false });

const ReplySchema = new Schema<IReply>({
  replyId: { type: String, required: true },
  authorId: { type: String, required: true },
  authorName: { type: String, required: true },
  content: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  likes: { type: [ReactionSchema], default: [] },
}, { _id: false });

const PostSchema: Schema = new Schema({
  postId: { type: String, required: true },
  authorId: { type: String, required: true },
  authorName: { type: String, required: true },
  content: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  type: { type: String, enum: ['comment', 'announcement'], required: true },
  likes: { type: [ReactionSchema], default: [] },
  replies: { type: [ReplySchema], default: [] },
});

const EventFeedSchema: Schema = new Schema({
  eventId: { type: String, required: true, unique: true },
  posts: [PostSchema],
});

export default mongoose.model<IEventFeed>('EventFeed', EventFeedSchema);
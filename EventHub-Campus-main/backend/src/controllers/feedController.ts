import { Request, Response } from 'express';
import { randomUUID } from 'crypto';
import fs from 'fs';
import path from 'path';
import EventFeed from '../models/EventFeed';

interface AuthRequest extends Request {
  user?: { id: string; name: string; role: string };
}

export const getEventFeed = async (req: Request, res: Response) => {
  const { id: eventId } = req.params;

  try {
    const feed = await EventFeed.findOne({ eventId });

    if (!feed) {
      return res.status(200).json({ eventId, posts: [] });
    }

    res.status(200).json(feed);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching event feed' });
  }
};

export const createFeedPost = async (req: AuthRequest, res: Response) => {
  const { id: eventId } = req.params;
  const { content, type } = req.body;
  const userId = req.user?.id;
  const userName = req.user?.name;

  if (!userId || !userName) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  if (!content || !type) {
    return res.status(400).json({ message: 'Content and type are required' });
  }

  if (!['comment', 'announcement'].includes(type)) {
    return res.status(400).json({ message: 'Type must be either "comment" or "announcement"' });
  }

  try {
    const newPost = {
      postId: randomUUID(),
      authorId: userId,
      authorName: userName,
      content,
      timestamp: new Date(),
      type,
      likes: [],
      replies: [],
    };

    let feed = await EventFeed.findOne({ eventId });

    if (!feed) {
      feed = await EventFeed.create({
        eventId,
        posts: [newPost],
      });
    } else {
      if (!feed.posts) feed.posts = [];
      feed.posts.push(newPost as any);
      await feed.save();
    }

    res.status(201).json(newPost);
  } catch (error) {
    console.error('Error in createFeedPost:', error);
    res.status(500).json({ message: 'Server error creating feed post', error: String(error) });
  }
};

export const addFeedReply = async (req: AuthRequest, res: Response) => {
  const { eventId, postId } = req.params as { eventId: string; postId: string };
  const { content } = req.body;
  const userId = req.user?.id;
  const userName = req.user?.name;

  if (!userId || !userName) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  if (!content) {
    return res.status(400).json({ message: 'Content is required' });
  }

  try {
    const feed = await EventFeed.findOne({ eventId });
    if (!feed) {
      return res.status(404).json({ message: 'Feed not found' });
    }

    const post = feed.posts.find((p) => p.postId === postId);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const reply = {
      replyId: randomUUID(),
      authorId: userId,
      authorName: userName,
      content,
      timestamp: new Date(),
      likes: [],
    };

    post.replies.push(reply as any);
    await feed.save();

    res.status(201).json(reply);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error creating reply' });
  }
};

export const togglePostLike = async (req: AuthRequest, res: Response) => {
  const { eventId, postId } = req.params as { eventId: string; postId: string };
  const userId = req.user?.id;
  const userName = req.user?.name;

  if (!userId || !userName) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  try {
    const feed = await EventFeed.findOne({ eventId });
    if (!feed) {
      return res.status(404).json({ message: 'Feed not found' });
    }

    const post = (feed.posts || []).find((p) => p.postId === postId);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const existing = post.likes.find((like) => like.userId === userId);
    if (existing) {
      post.likes = post.likes.filter((like) => like.userId !== userId);
    } else {
      post.likes.push({ userId, userName, timestamp: new Date() } as any);
    }

    feed.markModified('posts');
    await feed.save();
    res.status(200).json({ likes: post.likes });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error toggling like', error: String(error) });
  }
};

export const toggleReplyLike = async (req: AuthRequest, res: Response) => {
  const { eventId, postId, replyId } = req.params as { eventId: string; postId: string; replyId: string };
  const userId = req.user?.id;
  const userName = req.user?.name;

  if (!userId || !userName) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  try {
    const feed = await EventFeed.findOne({ eventId });
    if (!feed) {
      return res.status(404).json({ message: 'Feed not found' });
    }

    const post = (feed.posts || []).find((p) => p.postId === postId);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const reply = post.replies.find((r) => r.replyId === replyId);
    if (!reply) {
      return res.status(404).json({ message: 'Reply not found' });
    }

    const existing = reply.likes.find((like) => like.userId === userId);
    if (existing) {
      reply.likes = reply.likes.filter((like) => like.userId !== userId);
    } else {
      reply.likes.push({ userId, userName, timestamp: new Date() } as any);
    }

    feed.markModified('posts');
    await feed.save();
    res.status(200).json({ likes: reply.likes });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error toggling reply like', error: String(error) });
  }
};

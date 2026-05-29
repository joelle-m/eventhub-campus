import { Request, Response } from 'express';
import EventFeed from '../models/EventFeed';
import { prisma } from '../prisma';
interface AuthRequest extends Request {
  user?: { id: string; name: string; role: string };
}

export const createEvent = async (req: AuthRequest, res: Response) => {
  const { title, description, startDate, endDate, capacity, venueId, category, tags = [], imageUrl, requirements, amenities } = req.body;
  const creatorId = req.user?.id; // Get the user ID from the token payload

  if (!creatorId) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const formattedTags = Array.isArray(tags)
    ? tags.map((t) => (typeof t === 'string' ? t.trim() : '')).filter(Boolean)
    : String(tags || '')
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

  try {
    const event = await prisma.event.create({
      data: {
        title,
        category,
        description,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        capacity,
        venueId,
        creatorId,
        tags: formattedTags,
        imageUrl,
        requirements,
        amenities,
      },
    });
    res.status(201).json(event);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error while creating event' });
  }
};

export const getAllEvents = async (req: Request, res: Response) => {
  try {
    const events = await prisma.event.findMany({
      include: {
        creator: { select: { id: true, name: true } }, // Include creator's name
        venue: { select: { name: true } },   // Include venue name
        _count: { select: { registrations: true } },
      },
      orderBy: {
        startDate: 'asc', // Show upcoming events first
      },
    });
    res.status(200).json(events);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching events' });
  }
};

export const getEventById = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const event = await prisma.event.findUnique({
      where: { id },
      include: {
        creator: { select: { id: true, name: true, email: true } },
        venue: true, // Include all venue details
        _count: { select: { registrations: true } },
      },
    });

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    res.status(200).json(event);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching event' });
  }
};

export const deleteEvent = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.id;
  const { id } = req.params;

  if (!userId) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  try {
    const event = await prisma.event.findUnique({
      where: { id },
      select: { creatorId: true },
    });

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    if (event.creatorId !== userId) {
      return res.status(403).json({ message: 'You can only delete your own events' });
    }

    await prisma.$transaction([
      prisma.registration.deleteMany({ where: { eventId: id } }),
      prisma.event.delete({ where: { id } }),
    ]);

    await EventFeed.deleteOne({ eventId: id }).catch((err) => {
      console.error('Error cleaning up event feed:', err);
    });

    res.status(204).send();
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error deleting event' });
  }
};
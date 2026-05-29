import { Request, Response } from 'express';
// import { PrismaClient } from '@prisma/client';
import { prisma } from '../prisma';

// const prisma = new PrismaClient();

// @desc    Create a new venue
// @route   POST /api/venues
// @access  Private (for now, any logged-in user)
export const createVenue = async (req: Request, res: Response) => {
  const { name, location, capacity } = req.body;

  try {
    const venue = await prisma.venue.create({
      data: {
        name,
        location,
        capacity,
      },
    });
    res.status(201).json(venue);
  } catch (error) {
    res.status(500).json({ message: 'Server error creating venue' });
  }
};

// @desc    Get all venues
// @route   GET /api/venues
// @access  Public
export const getAllVenues = async (req: Request, res: Response) => {
  try {
    const venues = await prisma.venue.findMany();
    res.status(200).json(venues);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching venues' });
  }
};
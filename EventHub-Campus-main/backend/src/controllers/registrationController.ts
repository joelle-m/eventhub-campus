import { Request, Response } from 'express';
// import { PrismaClient } from '@prisma/client';
import { prisma } from '../prisma';

interface AuthRequest extends Request {
    user?: { id: string; name: string; role: string };
}

// const prisma = new PrismaClient();

// @desc    Register user for an event
// @route   POST /api/events/:id/register
// @access  Private
export const registerForEvent = async (req: AuthRequest, res: Response) => {
    const { id: eventId } = req.params;
    const userId = req.user?.id;

    if (!userId) {
        return res.status(401).json({ message: 'Unauthorized' });
    }

    try {
        // Check if event exists
        const event = await prisma.event.findUnique({
            where: { id: eventId },
            include: { registrations: true }
        });

        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        // Check if already registered
        const existingRegistration = await prisma.registration.findFirst({
            where: { userId, eventId }
        });

        if (existingRegistration) {
            return res.status(400).json({ message: 'Already registered for this event' });
        }

        // Check capacity
        if (event.registrations.length >= event.capacity) {
            return res.status(400).json({ message: 'Event is at full capacity' });
        }

        // Create registration
        const registration = await prisma.registration.create({
            data: { userId, eventId }
        });

        res.status(201).json(registration);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error while registering for event' });
    }
};

// @desc    Unregister user from an event
// @route   DELETE /api/events/:id/register
// @access  Private
export const unregisterFromEvent = async (req: AuthRequest, res: Response) => {
    const { id: eventId } = req.params;
    const userId = req.user?.id;

    if (!userId) {
        return res.status(401).json({ message: 'Unauthorized' });
    }

    try {
        // Find the registration
        const registration = await prisma.registration.findFirst({
            where: { userId, eventId }
        });

        if (!registration) {
            return res.status(404).json({ message: 'Registration not found' });
        }

        // Delete the registration
        await prisma.registration.delete({
            where: { id: registration.id }
        });

        res.status(200).json({ message: 'Successfully unregistered from event' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error while unregistering from event' });
    }
};

// @desc    Get all registrations for an event
// @route   GET /api/events/:id/registrations
// @access  Public
export const getEventRegistrations = async (req: Request, res: Response) => {
    const { id: eventId } = req.params;

    try {
        const registrations = await prisma.registration.findMany({
            where: { eventId },
            include: {
                user: {
                    select: { id: true, name: true, email: true }
                }
            }
        });

        res.status(200).json(registrations);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error fetching event registrations' });
    }
};

// @desc    Check if current user is registered for an event
// @route   GET /api/events/:id/registration-status
// @access  Private
export const getRegistrationStatus = async (req: AuthRequest, res: Response) => {
    const { id: eventId } = req.params;
    const userId = req.user?.id;

    if (!userId) {
        return res.status(401).json({ message: 'Unauthorized' });
    }

    try {
        const registration = await prisma.registration.findFirst({
            where: { userId, eventId }
        });

        res.status(200).json({ isRegistered: !!registration });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error checking registration status' });
    }
};

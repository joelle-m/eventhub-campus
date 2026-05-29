import { Request, Response } from 'express';
// import { PrismaClient } from '@prisma/client'; // Removed
import { prisma } from '../prisma'; // Use singleton
import * as bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import * as fs from 'fs';

// const prisma = new PrismaClient(); // Removed

// Extended Request type for authenticated requests
interface AuthRequest extends Request {
  user?: { id: string; name: string; role: string };
}

export const registerUser = async (req: Request, res: Response) => {
  const { email, password, name, bio, role } = req.body;
  const normalizedEmail = email.toLowerCase();

  try {
    // 1. Check if user already exists
    const existingUser = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    // 2. Hash the password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Validate role (demo purposes only - in prod we wouldn't allow self-promotion to admin)
    const assignedRole = (role === 'admin') ? 'admin' : 'student';

    // 3. Create the new user in the database
    const user = await prisma.user.create({
      data: {
        email: normalizedEmail,
        passwordHash,
        name,
        bio,
        role: assignedRole
      },
    });

    // Don't send the password hash back to the client
    const { passwordHash: _, ...userWithoutPassword } = user;

    res.status(201).json(userWithoutPassword);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error during user registration' });
  }
};

export const loginUser = async (req: Request, res: Response) => {
  const { email, password } = req.body;

  try {
    // 1. Find the user by email (case-insensitive)
    const user = await prisma.user.findFirst({
      where: {
        email: {
          equals: email,
          mode: 'insensitive'
        }
      }
    });

    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // 2. Compare the provided password with the stored hash
    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // 3. Generate a JWT
    const payload = {
      id: user.id,
      name: user.name,
      email: user.email, // Added email
      role: user.role,
    };

    // IMPORTANT: Use an environment variable for your JWT secret in a real app!
    const token = jwt.sign(payload, process.env.JWT_SECRET as string, { expiresIn: '1h' });

    res.status(200).json({ accessToken: token });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error during login' });
  }
};

// @desc    Get current user profile
// @route   GET /api/users/me
// @access  Private
export const getCurrentUser = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.id;

  if (!userId) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  try {
    // DEBUG LOG
    fs.appendFileSync('debug.log', `[getCurrentUser] Looking for ID: ${userId}\n`);

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        bio: true,
        interests: true,
        avatarUrl: true,
        role: true,
        createdEvents: {
          select: { id: true, title: true, startDate: true }
        }
      }
    });

    if (!user) {
      fs.appendFileSync('debug.log', `[getCurrentUser] User NOT found for ID: ${userId}\n`);
      return res.status(404).json({ message: 'User not found' });
    }

    fs.appendFileSync('debug.log', `[getCurrentUser] User FOUND: ${user.email}\n`);
    res.status(200).json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching user profile' });
  }
};

// @desc    Get current user's event registrations
// @route   GET /api/users/me/registrations
// @access  Private
export const getUserRegistrations = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.id;

  if (!userId) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  try {
    const registrations = await prisma.registration.findMany({
      where: { userId },
      include: {
        event: {
          include: {
            venue: true,
            creator: {
              select: { name: true }
            }
          }
        }
      },
      orderBy: {
        event: {
          startDate: 'asc'
        }
      }
    });

    res.status(200).json(registrations);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching user registrations' });
  }
};

// @desc    Update user profile
// @route   PUT /api/users/me
// @access  Private
export const updateUserProfile = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.id;
  const { name, email, bio, role, interests, avatarUrl } = req.body;

  if (!userId) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  try {
    // If email is being updated, check if it's already taken
    if (email) {
      const normalizedEmail = email.toLowerCase();
      const existingUser = await prisma.user.findUnique({
        where: { email: normalizedEmail }
      });

      if (existingUser && existingUser.id !== userId) {
        return res.status(400).json({ message: 'Email already in use' });
      }
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        name,
        email: email ? email.toLowerCase() : undefined,
        bio,
        interests,
        avatarUrl,
        role
      },
      select: {
        id: true,
        email: true,
        name: true,
        bio: true,
        interests: true,
        avatarUrl: true,
        role: true,
        createdEvents: {
          select: { id: true, title: true, startDate: true }
        }
      }
    });

    res.status(200).json(updatedUser);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error updating profile' });
  }
};
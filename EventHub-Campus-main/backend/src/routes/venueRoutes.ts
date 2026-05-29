import { Router } from 'express';
import { createVenue, getAllVenues } from '../controllers/venueController';
import { authMiddleware } from '../middleware/authMiddleware';

/**
 * @openapi
 * tags:
 *   - name: Venues
 *     description: Venue browsing and management
 *
 * components:
 *   schemas:
 *     Venue:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         name:
 *           type: string
 *         location:
 *           type: string
 *         capacity:
 *           type: integer
 */

const router = Router();

/**
 * @openapi
 * /venues:
 *   get:
 *     tags: [Venues]
 *     summary: Get all venues
 *     responses:
 *       200:
 *         description: OK
 *   post:
 *     tags: [Venues]
 *     summary: Create a new venue
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Created
 *       401:
 *         description: Unauthorized
 */

router.route('/')
  .post(authMiddleware, createVenue) // Protected
  .get(getAllVenues);               // Public

export default router;
import { Router } from 'express';
import { createEvent, getEventById, getAllEvents, deleteEvent } from '../controllers/eventController';
import {
  registerForEvent,
  unregisterFromEvent,
  getEventRegistrations,
  getRegistrationStatus
} from '../controllers/registrationController';
import {
  getEventFeed,
  createFeedPost,
  addFeedReply,
  togglePostLike,
  toggleReplyLike
} from '../controllers/feedController';
import { authMiddleware } from '../middleware/authMiddleware';

/**
 * @openapi
 * tags:
 *   - name: Events
 *     description: Event browsing and management
 *   - name: Registrations
 *     description: Registering/unregistering for events
 *   - name: Feed
 *     description: Event feed posts, replies, and likes
 *
 * components:
 *   schemas:
 *     Event:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         title:
 *           type: string
 *         description:
 *           type: string
 *         category:
 *           type: string
 *         startDate:
 *           type: string
 *           format: date-time
 *         endDate:
 *           type: string
 *           format: date-time
 *         capacity:
 *           type: integer
 *         venueId:
 *           type: string
 *         creatorId:
 *           type: string
 *
 *     EventCreate:
 *       type: object
 *       required:
 *         - title
 *         - description
 *         - category
 *         - startDate
 *         - endDate
 *         - capacity
 *         - venueId
 *       properties:
 *         title:
 *           type: string
 *           example: "AI Meetup"
 *         description:
 *           type: string
 *           example: "Talk about AI projects on campus"
 *         category:
 *           type: string
 *           example: "Tech"
 *         startDate:
 *           type: string
 *           format: date-time
 *           example: "2026-01-10T18:00:00.000Z"
 *         endDate:
 *           type: string
 *           format: date-time
 *           example: "2026-01-10T20:00:00.000Z"
 *         capacity:
 *           type: integer
 *           example: 100
 *         venueId:
 *           type: string
 *           example: "ckxyz123venueId"
 *
 *     RegistrationStatus:
 *       type: object
 *       properties:
 *         isRegistered:
 *           type: boolean
 *
 *     FeedPostCreate:
 *       type: object
 *       required:
 *         - type
 *         - content
 *       properties:
 *         type:
 *           type: string
 *           enum: [announcement, comment]
 *         content:
 *           type: string
 *
 *     FeedReplyCreate:
 *       type: object
 *       required:
 *         - content
 *       properties:
 *         content:
 *           type: string
 */

const router = Router();

/**
 * @openapi
 * /events:
 *   get:
 *     tags: [Events]
 *     summary: Get all events
 *     responses:
 *       200:
 *         description: List of events
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Event'
 *   post:
 *     tags: [Events]
 *     summary: Create an event
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/EventCreate'
 *     responses:
 *       201:
 *         description: Event created
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.route('/')
  .post(authMiddleware, createEvent)
  .get(getAllEvents);

/**
 * @openapi
 * /events/{id}:
 *   get:
 *     tags: [Events]
 *     summary: Get event by id
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Event found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Event'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *   delete:
 *     tags: [Events]
 *     summary: Delete event by id
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Event deleted
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */
router.route('/:id')
  .get(getEventById)
  .delete(authMiddleware, deleteEvent);

/**
 * @openapi
 * /events/{id}/register:
 *   post:
 *     tags: [Registrations]
 *     summary: Register current user for an event
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Registered successfully
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *   delete:
 *     tags: [Registrations]
 *     summary: Unregister current user from an event
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Unregistered successfully
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */
router.route('/:id/register')
  .post(authMiddleware, registerForEvent)
  .delete(authMiddleware, unregisterFromEvent);

/**
 * @openapi
 * /events/{id}/registration-status:
 *   get:
 *     tags: [Registrations]
 *     summary: Check if current user is registered
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Registration status
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RegistrationStatus'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */
router.get('/:id/registration-status', authMiddleware, getRegistrationStatus);

/**
 * @openapi
 * /events/{id}/registrations:
 *   get:
 *     tags: [Registrations]
 *     summary: Get registrations for an event
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of registrations
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */
router.get('/:id/registrations', getEventRegistrations);

/**
 * @openapi
 * /events/{id}/feed:
 *   get:
 *     tags: [Feed]
 *     summary: Get feed for an event
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Feed items
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       400:
 *         description: Validation error
 *   post:
 *     tags: [Feed]
 *     summary: Create a feed post for an event
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FeedPostCreate'
 *     responses:
 *       201:
 *         description: Feed post created
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       400:
 *         description: Validation error
 */
router.route('/:id/feed')
  .get(getEventFeed)
  .post(authMiddleware, createFeedPost);

/**
 * @openapi
 * /events/{eventId}/feed/{postId}/replies:
 *   post:
 *     tags: [Feed]
 *     summary: Add a reply to a feed post
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: eventId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: postId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FeedReplyCreate'
 *     responses:
 *       201:
 *         description: Reply created
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.post('/:eventId/feed/:postId/replies', authMiddleware, addFeedReply);

/**
 * @openapi
 * /events/{eventId}/feed/{postId}/like:
 *   post:
 *     tags: [Feed]
 *     summary: Toggle like on a feed post
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: eventId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: postId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Like toggled
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.post('/:eventId/feed/:postId/like', authMiddleware, togglePostLike);

/**
 * @openapi
 * /events/{eventId}/feed/{postId}/replies/{replyId}/like:
 *   post:
 *     tags: [Feed]
 *     summary: Toggle like on a feed reply
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: eventId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: postId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: replyId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Like toggled
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.post('/:eventId/feed/:postId/replies/:replyId/like', authMiddleware, toggleReplyLike);

export default router;

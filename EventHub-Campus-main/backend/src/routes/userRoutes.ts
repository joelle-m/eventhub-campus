import { Router } from 'express';
import { registerUser, loginUser, getCurrentUser, getUserRegistrations, updateUserProfile } from '../controllers/userController';
import { validateRegistration, validateLogin } from '../middleware/validators';
import { authMiddleware } from '../middleware/authMiddleware';

/**
 * @openapi
 * tags:
 *   - name: Users
 *     description: Authentication and user profile management
 */

const router = Router();


/**
 * @openapi
 * /users/register:
 *   post:
 *     tags: [Users]
 *     summary: Register a new user
 *     description: Create a new user account
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Alice Student"
 *               email:
 *                 type: string
 *                 example: "student1@campus.de"
 *               password:
 *                 type: string
 *                 example: "secret123"
 *     responses:
 *       201:
 *         description: User registered successfully
 *       400:
 *         description: Validation error
 */


router.post('/register', validateRegistration, registerUser);

/**
 * @openapi
 * /users/login:
 *   post:
 *     tags: [Users]
 *     summary: Login user
 *     description: Authenticate user and return JWT token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 example: student1@campus.de
 *               password:
 *                 type: string
 *                 example: secret123
 *     responses:
 *       200:
 *         description: Login successful (returns JWT)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *       401:
 *         description: Invalid credentials
 *       400:
 *         description: Validation error

 */

router.post('/login', validateLogin, loginUser);


/**
 * @openapi
 * /users/me:
 *   get:
 *     tags: [Users]
 *     summary: Get current user profile
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User profile returned
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */

router.get('/me', authMiddleware, getCurrentUser);



/**
 * @openapi
 * /users/me/registrations:
 *   get:
 *     tags: [Users]
 *     summary: Get current user's event registrations
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of registrations
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */

router.get('/me/registrations', authMiddleware, getUserRegistrations);

/**
 * @openapi
 * /users/me:
 *   put:
 *     tags: [Users]
 *     summary: Update current user profile
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: Joelle Madomchom
 *               bio:
 *                 type: string
 *                 example: Computer science student
 *     responses:
 *       200:
 *         description: Profile updated
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */

router.put('/me', authMiddleware, updateUserProfile);

export default router;
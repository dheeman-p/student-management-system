import { Router } from 'express';
import { login, me } from '../controllers/authController';
import { requireAuth } from '../middleware/auth';

/**
 * @swagger
 * tags:
 *   - name: Auth
 *     description: Authentication and current-user profile
 */
const router = Router();

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Exchange credentials for a JWT via the external auth provider
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string }
 *               password: { type: string }
 *     responses:
 *       200: { description: JWT issued }
 *       400: { description: Missing credentials }
 *       401: { description: Invalid credentials }
 */
router.post('/login', login);

/**
 * @swagger
 * /auth/me:
 *   get:
 *     summary: Resolve the application profile for the authenticated user
 *     tags: [Auth]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: The user profile }
 *       401: { description: Missing or invalid token }
 *       404: { description: Authenticated but no matching profile }
 */
router.get('/me', requireAuth, me);

export default router;

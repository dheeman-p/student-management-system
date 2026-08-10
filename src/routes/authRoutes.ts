// FILE: backend/src/routes/authRoutes.ts
import { Router } from 'express';
import { login, me } from '../controllers/authController';
import { protect } from '../middleware/auth';

/**
 * @swagger
 * tags:
 *   - name: Auth
 *     description: Login and current-session profile
 */
const router = Router();

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Authenticate with email + password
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
 *       200:
 *         description: Bearer token for subsequent requests
 *       401:
 *         description: Invalid email or password
 */
router.post('/login', login);

/**
 * @swagger
 * /auth/me:
 *   get:
 *     summary: Get the authenticated user's profile
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: The caller's profile
 *       401:
 *         description: Missing or invalid token
 *       404:
 *         description: No profile found for this token
 */
router.get('/me', protect, me);

export default router;

import { Router } from 'express';
import { login } from '../controllers/authController';

/**
 * @swagger
 * tags:
 *   - name: Auth
 *     description: Authentication
 */

const router = Router();

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Authenticate with email/password and receive a JWT
 *     tags: [Auth]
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
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Signed JWT for the authenticated user
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 token:
 *                   type: string
 *       401:
 *         description: Invalid email or password
 */
router.post('/login', login);

export default router;

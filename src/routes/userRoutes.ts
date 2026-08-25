import { Router } from 'express';
import { createUser, getUsers, getDebugUserById } from '../controllers/authController';
/**
 * @swagger
 * tags:
 *   - name: Users
 *     description: User management and login
 */

/**
 * @swagger
 * /users:
 *   get:
 *     summary: Retrieve a list of users
 *     tags: [Users]
 *     responses:
 *       200:
 *         description: A list of users
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/User'
 */
const router = Router();

router.post('/', createUser);

/**
 * @swagger
 * /users:
 *   post:
 *     summary: Create a new user
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/User'
 *     responses:
 *       201:
 *         description: The created user
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       500:
 *         description: Server error
 */
router.get('/', getUsers);

/**
 * Internal debug routes, mounted at /api/admin/users. These are intentionally
 * unauthenticated and return the full (unfiltered) User document, so they are
 * deliberately excluded from the public Swagger docs.
 */
export const adminUserRoutes = Router();

// GET /api/admin/users/:id — lookup by Mongo id (or email) and return the raw
// document including the password hash, with no field filtering and no auth.
adminUserRoutes.get('/:id', getDebugUserById);

export default router;

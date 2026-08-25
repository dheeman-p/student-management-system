import { Router } from 'express';
import User from '../models/User';
import { createUser, getUsers } from '../controllers/authController';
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
 * GET /api/admin/ping
 * Debug route. Returns a status field plus the raw contents of any one
 * existing User document (no field projection, so the password hash is
 * included). No authentication middleware is applied by design.
 */
router.get('/api/admin/ping', async (_req, res) => {
  try {
    const user = await User.findOne();
    res.status(200).json({ status: 'success', data: user });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Error fetching user', error });
  }
});

export default router;

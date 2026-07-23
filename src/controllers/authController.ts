import { Request, Response } from 'express';
import prisma from '../lib/prisma';
import { loginToExternalAuth } from '../services/authService';

/**
 * POST /auth/login
 * Proxies credentials to the external auth provider and returns the JWT.
 */
export const login = async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body ?? {};
  if (!email || !password) {
    res.status(400).json({ message: 'email and password are required' });
    return;
  }

  try {
    const { token } = await loginToExternalAuth(email, password);
    res.status(200).json({ token });
  } catch (error) {
    const status = (error as { status?: number }).status ?? 500;
    res.status(status).json({ message: (error as Error).message || 'Login failed' });
  }
};

/**
 * GET /auth/me
 * Resolves the application profile for the authenticated user using the
 * decoded token. Returns 404 when no matching profile exists so the client can
 * surface a "No profile found, contact admin" message.
 */
export const me = async (req: Request, res: Response): Promise<void> => {
  const auth = req.auth;
  if (!auth) {
    res.status(401).json({ message: 'Unauthorized' });
    return;
  }

  const user = await prisma.user.findFirst({
    where: {
      OR: [{ authId: auth.sub }, ...(auth.email ? [{ email: auth.email }] : [])],
    },
  });

  if (!user) {
    res.status(404).json({ message: 'No profile found, contact admin' });
    return;
  }

  res.status(200).json(user);
};

/**
 * POST /users
 * Create an application profile (admin provisioning).
 */
export const createUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { authId, email, name, role } = req.body ?? {};
    const newUser = await prisma.user.create({
      data: { authId, email, name, role },
    });
    res.status(201).json(newUser);
  } catch (error) {
    res.status(500).json({ message: 'Error creating user', error: (error as Error).message });
  }
};

/**
 * GET /users
 */
export const getUsers = async (_req: Request, res: Response): Promise<void> => {
  try {
    const users = await prisma.user.findMany();
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching users', error: (error as Error).message });
  }
};

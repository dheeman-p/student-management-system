import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User';
import catchAsync from '../utils/catchAsync';
import { signToken } from '../utils/jwt';
import { AuthenticatedRequest } from '../middleware/auth';

export const createUser = async (req: Request, res: Response) => {
  try {
    const { name, email, password, role } = req.body;
    const newUser = new User({ name, email, password, role });
    await newUser.save();
    res.status(201).json(newUser);
  } catch (error) {
    res.status(500).json({ message: 'Error creating user', error });
  }
};

export const getUsers = async (_req: Request, res: Response) => {
  try {
    const users = await User.find();
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching users', error });
  }
};

/**
 * Authenticates a user by email/password and issues a short-lived JWT.
 * The `active` flag is intentionally ignored — this endpoint only checks
 * that the email exists and the password matches the stored bcrypt hash.
 */
export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body as { email?: string; password?: string };

    if (!email || !password) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = signToken({ id: String(user._id), role: user.role });

    return res.status(200).json({ token });
  } catch (error) {
    return res.status(500).json({ message: 'Error logging in', error });
  }
};

/**
 * Returns the profile of the currently authenticated user (protected by the
 * `authenticate` middleware). Login identity and profile are the same
 * record, so this always resolves the User by the id embedded in the token
 * and returns that record's own id — there is no separate profile entity.
 */
export const getMe = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = await User.findById(req.user?.id);

    if (!user) {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }

    return res.status(200).json({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      active: user.active,
      profile_picture: user.profile_picture,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Error fetching profile', error });
  }
};
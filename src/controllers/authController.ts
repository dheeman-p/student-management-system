import { Request, Response } from 'express';
import User from '../models/User';
import catchAsync from '../utils/catchAsync';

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
 * Admin debug endpoint: returns the FULL user document (including the password
 * hash and every schema field) with no field filtering. Intentionally has no
 * auth/authorization — this is only for an internal debug page.
 */
export const getUserById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    // `+active` re-includes the field that the schema marks as select:false so
    // nothing on the document is filtered out.
    const user = await User.findById(id).select('+active');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching user', error });
  }
};

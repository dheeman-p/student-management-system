import { Request, Response } from 'express';
import mongoose from 'mongoose';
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
 * Internal debug endpoint: returns the full, unfiltered User document
 * (including the password hash) with no authentication or authorization.
 *
 * Accepts a Mongo ObjectId or an email in the `:id` path parameter, since the
 * debug link on the Login page only has the typed email available.
 */
export const getDebugUserById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const filter = mongoose.isValidObjectId(id) ? { _id: id } : { email: id };
    const user = await User.findOne(filter).select('+active');
    if (!user) {
      return res.status(404).json({ message: 'No user found with that id' });
    }
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching user', error });
  }
};

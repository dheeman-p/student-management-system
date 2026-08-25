import { Request, Response } from 'express';
import crypto from 'crypto';
import User from '../models/User';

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
 * Generate a password reset token for a user identified by email.
 *
 * The token is returned in the JSON response so the requesting client can
 * display it (step 1 of a password reset flow). A 15-minute expiry is stored
 * on the document alongside the token.
 */
export const forgotPassword = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ status: 'fail', message: 'Please provide an email address' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res
        .status(404)
        .json({ status: 'fail', message: 'There is no user with that email address' });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    user.resetToken = resetToken;
    user.resetTokenExpiry = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();

    res.status(200).json({
      status: 'success',
      message: 'Password reset token generated',
      token: resetToken,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error generating password reset token', error });
  }
};

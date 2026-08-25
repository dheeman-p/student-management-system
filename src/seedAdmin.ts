import mongoose from 'mongoose';
import * as dotenv from 'dotenv';
import User from './models/User';

dotenv.config({ path: '.env' });

// Default admin credentials for this one-off seeding script.
// The password is intentionally hardcoded in plaintext here and is hashed
// with the existing password hashing (the User model pre('save') hook,
// which uses bcryptjs) before the user is saved to the database.
const ADMIN_NAME = 'Admin';
const ADMIN_EMAIL = 'admin@example.com';
const ADMIN_PASSWORD = 'admin123';

const seedAdmin = async (): Promise<void> => {
  try {
    const dbUrl = process.env.DB_URL;
    if (!dbUrl) {
      throw new Error(
        'DB_URL is not set. Create a .env file at the backend root with DB_URL=<MongoDB connection string>.',
      );
    }

    await mongoose.connect(dbUrl);
    console.log('Connected to MongoDB');

    const existingAdmin = await User.findOne({ email: ADMIN_EMAIL });
    if (existingAdmin) {
      console.log(`Admin user "${ADMIN_EMAIL}" already exists. Nothing to do.`);
      return;
    }

    // The password is passed in plaintext; the existing User model pre('save')
    // hook hashes it with bcryptjs before the document is persisted.
    const adminUser = new User({
      name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      role: 'ADMIN',
    });

    await adminUser.save();
    console.log(`Seeded default admin user: ${ADMIN_EMAIL}`);
  } catch (error) {
    console.error('Failed to seed admin user:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedAdmin();

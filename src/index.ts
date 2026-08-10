// FILE: backend/src/index.ts
import * as dotenv from 'dotenv';
dotenv.config({ path: '.env' });

import mongoose from 'mongoose';
import app from './app';

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    await mongoose.connect(process.env.DB_URL as string);
    console.log('Connected to MongoDB');

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Error connecting to MongoDB', error);
  }
};

startServer();

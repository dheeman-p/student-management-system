import mongoose from 'mongoose';
import app from './app';
import { setupSwagger } from './swaggerConfig';
import { config } from './config';

// Setup Swagger
setupSwagger(app);

const startServer = async () => {
  try {
    await mongoose.connect(config.dbUrl as string);
    console.log('Connected to MongoDB');

    app.listen(config.port, () => {
      console.log(`Server is running on port ${config.port}`);
    });
  } catch (error) {
    console.error('Error connecting to MongoDB', error);
  }
};

startServer();

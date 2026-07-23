import { setupSwagger } from './swaggerConfig';
import app from './app';
import prisma from './lib/prisma';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env' });

const PORT = process.env.PORT || 3000;

// Setup Swagger on the shared app instance.
setupSwagger(app);

const startServer = async () => {
  try {
    await prisma.$connect();
    console.log('Connected to database via Prisma');

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Error connecting to the database', error);
    process.exit(1);
  }
};

startServer();

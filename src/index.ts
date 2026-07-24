import mongoose from 'mongoose';
import app from './app';
import { setupSwagger } from './swaggerConfig';
import { config } from './config';

// Setup Swagger
setupSwagger(app);

/**
 * Boots the HTTP server and connects to MongoDB.
 *
 * IMPORTANT: `app.listen()` must NOT be gated behind `mongoose.connect()`
 * succeeding. Previously both calls shared a single try/catch, so if the
 * MongoDB connection failed or was slow (wrong DB_URL, Mongo not running,
 * a transient network issue, etc.) the catch block only logged the error —
 * `app.listen()` was never reached and the process kept running with
 * nothing bound to `config.port`. Every HTTP request from that point on,
 * including POST /auth/login, failed at the TCP layer with ECONNREFUSED
 * ("connection refused") even though the Express app and the login logic
 * were completely healthy. Binding the server first means the API is
 * always reachable; requests that genuinely need the database will still
 * fail, but with a real (5xx) response instead of a silent connection
 * refusal, and Mongoose will keep retrying the connection in the
 * background.
 */
export const startServer = async () => {
  const server = app.listen(config.port, () => {
    console.log(`Server is running on port ${config.port}`);
  });

  mongoose.connection.on('connected', () => {
    console.log('Connected to MongoDB');
  });

  mongoose.connection.on('error', (error) => {
    console.error('MongoDB connection error', error);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB disconnected — Mongoose will attempt to reconnect');
  });

  try {
    await mongoose.connect(config.dbUrl as string);
  } catch (error) {
    console.error('Error connecting to MongoDB', error);
  }

  return server;
};

/* istanbul ignore next -- only runs when this file is the actual process entrypoint, not on import */
if (require.main === module) {
  startServer();
}

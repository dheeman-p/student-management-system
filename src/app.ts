import express from 'express';
import cors from 'cors';
import { json } from 'body-parser';
import userRoutes from './routes/userRoutes';
import authRoutes from './routes/auth';
import { config } from './config';

const app = express();

// Allow the frontend app (Vite dev server / deployed SPA) to call this API
// cross-origin. Without this, the browser blocks the login form's preflight
// (OPTIONS) and actual requests, so POST /auth/login never reaches the
// server from the browser even though it works fine via curl/tests.
app.use(cors({ origin: config.frontendUrl }));

app.use(json());
app.use('/users', userRoutes);
app.use('/auth', authRoutes);

export default app;

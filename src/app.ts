import express from 'express';
import { json } from 'body-parser';
import userRoutes from './routes/userRoutes';
import authRoutes from './routes/auth';

const app = express();

app.use(json());
app.use('/users', userRoutes);
app.use('/auth', authRoutes);

export default app;

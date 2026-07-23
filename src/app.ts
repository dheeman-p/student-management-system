import express from 'express';
import { json } from 'body-parser';
import userRoutes from './routes/userRoutes';
import authRoutes from './routes/authRoutes';
import scheduleRoutes from './routes/schedule';

const app = express();

app.use(json());
app.use('/auth', authRoutes);
app.use('/users', userRoutes);
app.use('/schedule', scheduleRoutes);

export default app;

// FILE: backend/src/app.ts
import express from 'express';
import { json } from 'body-parser';
import userRoutes from './routes/userRoutes';
import authRoutes from './routes/authRoutes';
import studentRoutes from './routes/studentRoutes';
import { setupSwagger } from './swaggerConfig';

const app = express();

app.use(json());
app.use('/users', userRoutes);
app.use('/auth', authRoutes);
app.use('/students', studentRoutes);

setupSwagger(app);

export default app;

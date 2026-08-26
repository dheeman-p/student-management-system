import express from 'express';
import { json } from 'body-parser';
import userRoutes from './routes/userRoutes';
import studentRoutes from './routes/studentRoutes';

const app = express();

app.use(json());
app.use('/users', userRoutes);
app.use('/students', studentRoutes);

export default app;
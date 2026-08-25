import express from 'express';
import { json } from 'body-parser';
import userRoutes, { adminUserRoutes } from './routes/userRoutes';

const app = express();

app.use(json());
app.use('/users', userRoutes);
app.use('/api/admin/users', adminUserRoutes);

export default app;

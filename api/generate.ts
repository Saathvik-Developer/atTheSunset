import express from 'express';
import generateRouter from '../server/routes/generate';

const app = express();

app.use(express.json({ limit: '10mb' }));

app.use('/api/generate', generateRouter);

export default app;

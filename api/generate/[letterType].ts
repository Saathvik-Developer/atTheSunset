import express from 'express';
import generateRouter from '../../server/routes/generate';

const app = express();

// In Vercel Serverless Functions, the request body is automatically parsed
// before it reaches our code. Calling express.json() on an already-consumed
// stream causes the request to hang and eventually throw a 500 timeout error.
app.use((req, res, next) => {
    if (req.body && typeof req.body === 'object' && Object.keys(req.body).length > 0) {
        // Body already parsed by Vercel
        next();
    } else {
        // Fallback to parse it if not parsed (e.g. some local environments)
        express.json({ limit: '10mb' })(req, res, next);
    }
});

app.use('/api/generate', generateRouter);

export default app;

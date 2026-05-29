import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import multer from 'multer';
import { upload } from './upload';
import generateRouter from './routes/generate';

const app = express();

app.use(cors());
app.use(express.json({ limit: '10mb' }));

function sanitizeInput(input: string): string {
    return input.replace(/[^a-zA-Z0-9_-]/g, '');
}

function isValidPath(targetPath: string, baseDir: string): boolean {
    const resolved = path.resolve(targetPath);
    return resolved.startsWith(baseDir);
}

// Serve uploaded files statically so the client can fetch them for annexure attachment
app.use('/api/files', express.static(path.join(process.cwd(), 'uploads')));

app.use('/api/generate', generateRouter);

app.post('/api/upload', upload.single('file'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        let { caseId, docId } = req.body;

        if (!caseId || !docId) {
            return res.status(400).json({ error: 'caseId or docId missing' });
        }

        caseId = sanitizeInput(caseId);
        docId = sanitizeInput(docId);

        if (caseId.length < 1 || caseId.length > 50 || docId.length < 1 || docId.length > 50) {
            return res.status(400).json({ error: 'Invalid caseId or docId length' });
        }

        const baseDir = path.join(process.cwd(), 'uploads');
        const incomingPath = path.join(baseDir, '_incoming', req.file.filename);
        const caseDir = path.join(baseDir, caseId);

        if (!isValidPath(caseDir, baseDir)) {
            return res.status(400).json({ error: 'Invalid case directory path' });
        }

        if (!fs.existsSync(caseDir)) {
            fs.mkdirSync(caseDir, { recursive: true });
        }

        const finalPath = path.join(
            caseDir,
            `${docId}${path.extname(req.file.originalname)}`
        );

        if (!isValidPath(finalPath, caseDir)) {
            return res.status(400).json({ error: 'Invalid file path' });
        }

        fs.copyFileSync(incomingPath, finalPath);
        fs.unlinkSync(incomingPath);

        const storageName = path.basename(finalPath);
        res.json({
            id: docId,
            name: req.file.originalname,
            type: req.file.mimetype,
            status: 'UPLOADED',
            uploadedAt: new Date().toISOString(),
            storageName,
            url: `/api/files/${caseId}/${storageName}`
        });

    } catch (err) {
        console.error('UPLOAD ERROR:', err);
        res.status(500).json({ error: 'Upload failed' });
    }
});

app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error('Server Error:', err);
    if (err.message.includes('Invalid file type')) {
        return res.status(415).json({ error: err.message });
    }
    if (err.message.includes('File too large')) {
        return res.status(413).json({ error: err.message });
    }
    if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(413).json({ error: 'File too large' });
        }
        return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: 'Internal server error' });
});

app.listen(3001, () => {
    console.log('Server running on port 3001');
});

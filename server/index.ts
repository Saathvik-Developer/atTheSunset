import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import generateRoutes from './routes/generate';
import { upload } from './upload';

const app = express();

app.use(cors());
app.use(express.json());

// Serve uploads statically for preview


app.use('/generate', generateRoutes);

app.post('/upload', upload.single('file'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const { caseId, docId } = req.body;
        if (!caseId || !docId) {
            return res.status(400).json({ error: 'caseId or docId missing' });
        }

        const baseDir = path.join(process.cwd(), 'uploads');
        const incomingPath = path.join(baseDir, '_incoming', req.file.filename);
        const caseDir = path.join(baseDir, caseId);

        if (!fs.existsSync(caseDir)) {
            fs.mkdirSync(caseDir, { recursive: true });
        }

        const finalPath = path.join(
            caseDir,
            `${docId}${path.extname(req.file.originalname)}`
        );

        // ✅ Windows-safe move
        fs.copyFileSync(incomingPath, finalPath);
        fs.unlinkSync(incomingPath);

        res.json({
            id: docId,
            name: req.file.originalname,
            type: req.file.mimetype,
            status: 'UPLOADED',
            uploadedAt: new Date().toISOString(),
            storageName: path.basename(finalPath)
        });

    } catch (err) {
        console.error('UPLOAD ERROR:', err);
        res.status(500).json({ error: 'Upload failed' });
    }
});


app.listen(3001, () => {
    console.log('Server running on port 3001');
});

import multer from 'multer';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';

const BASE_UPLOAD_DIR = path.join(process.cwd(), 'uploads');
const INCOMING_DIR = path.join(BASE_UPLOAD_DIR, '_incoming');

const ALLOWED_MIME_TYPES = [
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/jpg',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
];

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

if (!fs.existsSync(INCOMING_DIR)) {
    fs.mkdirSync(INCOMING_DIR, { recursive: true });
}

function sanitizeFilename(filename: string): string {
    return filename.replace(/[^a-zA-Z0-9._-]/g, '_');
}

function generateSecureFilename(): string {
    return `${crypto.randomBytes(16).toString('hex')}`;
}

export const upload = multer({
    storage: multer.diskStorage({
        destination: INCOMING_DIR,
        filename: (req, file, cb) => {
            const ext = path.extname(sanitizeFilename(file.originalname));
            cb(null, `${generateSecureFilename()}${ext}`);
        }
    }),
    limits: {
        fileSize: MAX_FILE_SIZE
    },
    fileFilter: (req, file, cb) => {
        if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error(`Invalid file type. Allowed types: ${ALLOWED_MIME_TYPES.join(', ')}`));
        }
    }
});

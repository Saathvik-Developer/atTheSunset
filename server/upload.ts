import multer from 'multer';
import path from 'path';
import fs from 'fs';

const BASE_UPLOAD_DIR = path.join(process.cwd(), 'uploads');
const INCOMING_DIR = path.join(BASE_UPLOAD_DIR, '_incoming');

if (!fs.existsSync(INCOMING_DIR)) {
    fs.mkdirSync(INCOMING_DIR, { recursive: true });
}

export const upload = multer({
    storage: multer.diskStorage({
        destination: INCOMING_DIR,
        filename: (req, file, cb) => {
            const ext = path.extname(file.originalname);
            cb(null, `${Date.now()}${ext}`);
        }
    })
});

import multer from 'multer';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';

// Configuration from environment
const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads');
const MAX_FILE_SIZE = parseInt(process.env.MAX_FILE_SIZE || '10485760'); // 10MB
const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/jpg',
  'image/png'
];

const BASE_UPLOAD_DIR = UPLOAD_DIR;
const INCOMING_DIR = path.join(BASE_UPLOAD_DIR, '_incoming');

// Ensure directories exist
if (!fs.existsSync(BASE_UPLOAD_DIR)) {
  fs.mkdirSync(BASE_UPLOAD_DIR, { recursive: true });
}

if (!fs.existsSync(INCOMING_DIR)) {
  fs.mkdirSync(INCOMING_DIR, { recursive: true });
}

// File filter for security
const fileFilter = (req: any, file: Express.Multer.File, cb: any) => {
  if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    const error = new Error(`Invalid file type: ${file.mimetype}. Only PDF, JPG, and PNG files are allowed.`);
    return cb(error, false);
  }
  cb(null, true);
};

// Generate secure filename
const generateSecureFilename = (originalname: string) => {
  const ext = path.extname(originalname);
  const timestamp = Date.now();
  const random = crypto.randomBytes(8).toString('hex');
  return `${timestamp}_${random}${ext}`;
};

// Storage configuration
const storage = multer.diskStorage({
  destination: INCOMING_DIR,
  filename: (req, file, cb) => {
    const secureFilename = generateSecureFilename(file.originalname);
    cb(null, secureFilename);
  }
});

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 1 // Only one file at a time
  }
});

// Utility function to move file from incoming to permanent storage
export const moveToPermanentStorage = (
  tempFilename: string, 
  caseId: string, 
  docId: string
): Promise<string> => {
  return new Promise((resolve, reject) => {
    const tempPath = path.join(INCOMING_DIR, tempFilename);
    const caseDir = path.join(BASE_UPLOAD_DIR, sanitizeCaseId(caseId));
    
    // Create case directory if it doesn't exist
    if (!fs.existsSync(caseDir)) {
      fs.mkdirSync(caseDir, { recursive: true });
    }
    
    // Generate secure permanent filename
    const ext = path.extname(tempFilename);
    const permanentFilename = `${sanitizeDocId(docId)}${ext}`;
    const permanentPath = path.join(caseDir, permanentFilename);
    
    // Move file
    fs.copyFile(tempPath, permanentPath, (err) => {
      if (err) {
        reject(err);
        return;
      }
      
      // Clean up temp file
      fs.unlink(tempPath, (unlinkErr) => {
        if (unlinkErr) {
          console.error('Failed to clean up temp file:', unlinkErr);
        }
      });
      
      resolve(path.relative(BASE_UPLOAD_DIR, permanentPath));
    });
  });
};

// Sanitize case ID to prevent directory traversal
const sanitizeCaseId = (caseId: string): string => {
  // Remove any path separators and special characters
  return caseId.replace(/[^a-zA-Z0-9_-]/g, '_');
};

// Sanitize document ID
const sanitizeDocId = (docId: string): string => {
  return docId.replace(/[^a-zA-Z0-9_-]/g, '_');
};

// Clean up old temp files (call this periodically)
export const cleanupTempFiles = (): void => {
  const maxAge = 24 * 60 * 60 * 1000; // 24 hours
  
  fs.readdir(INCOMING_DIR, (err, files) => {
    if (err) return;
    
    files.forEach((file) => {
      const filePath = path.join(INCOMING_DIR, file);
      fs.stat(filePath, (statErr, stats) => {
        if (statErr) return;
        
        if (Date.now() - stats.mtime.getTime() > maxAge) {
          fs.unlink(filePath, (unlinkErr) => {
            if (unlinkErr) {
              console.error('Failed to clean up old temp file:', unlinkErr);
            } else {
              console.log('Cleaned up old temp file:', file);
            }
          });
        }
      });
    });
  });
};

// Schedule cleanup every 6 hours
if (process.env.NODE_ENV === 'production') {
  setInterval(cleanupTempFiles, 6 * 60 * 60 * 1000);
}
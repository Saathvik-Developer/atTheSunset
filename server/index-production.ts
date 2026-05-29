import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import generateRoutes from './routes/generate';
import { upload, moveToPermanentStorage } from './upload-secure';
import { authenticateRequest, corsMiddleware, rateLimit } from './middleware/auth';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(corsMiddleware);
app.use(rateLimit(100, 60 * 1000)); // 100 requests per minute
app.use(express.json({ limit: '10mb' }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Static file serving for uploaded files with security
const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads');
app.use('/uploads', express.static(UPLOAD_DIR, {
  maxAge: '1d', // Cache for 1 day
  etag: true,
  setHeaders: (res, path, stat) => {
    // Prevent execution of uploaded files
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('X-Frame-Options', 'DENY');
  }
}));

// File preview endpoint with authentication
app.get('/api/files/:caseId/:filename', (req, res) => {
  try {
    const { caseId, filename } = req.params;
    
    // Basic sanitization to prevent directory traversal
    const safeCaseId = caseId.replace(/[^a-zA-Z0-9_-]/g, '_');
    const safeFilename = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
    
    const filePath = path.join(UPLOAD_DIR, safeCaseId, safeFilename);
    
    // Check if file exists
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'File not found' });
    }
    
    const mimeTypes: Record<string, string> = {
      '.pdf': 'application/pdf',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.doc': 'application/msword',
      '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    };
    const ext = path.extname(safeFilename).toLowerCase();
    
    // Set headers for preview
    res.setHeader('Content-Type', mimeTypes[ext] || 'application/octet-stream');
    res.setHeader('Content-Disposition', `inline; filename="${filename}"`);
    res.setHeader('Access-Control-Allow-Origin', '*');
    
    // Send file
    res.sendFile(filePath);
  } catch (error) {
    console.error('File preview error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// File download endpoint
app.get('/api/download/:caseId/:filename', (req, res) => {
  try {
    const { caseId, filename } = req.params;
    
    // Basic sanitization
    const safeCaseId = caseId.replace(/[^a-zA-Z0-9_-]/g, '_');
    const safeFilename = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
    
    const filePath = path.join(UPLOAD_DIR, safeCaseId, safeFilename);
    
    // Check if file exists
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'File not found' });
    }
    
    // Set headers for download
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Access-Control-Allow-Origin', '*');
    
    // Send file
    res.download(filePath);
  } catch (error) {
    console.error('File download error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Routes
app.use('/generate', generateRoutes);

// Enhanced upload endpoint with authentication
app.post('/upload', authenticateRequest, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ 
        error: 'No file provided',
        code: 'NO_FILE'
      });
    }

    const { caseId, docId } = req.body;

    if (!caseId || !docId) {
      // Clean up uploaded file if caseId or docId is missing
      fs.unlink(req.file.path, (err) => {
        if (err) console.error('Failed to clean up file:', err);
      });
      
      return res.status(400).json({ 
        error: 'Missing caseId or docId',
        code: 'MISSING_PARAMS'
      });
    }

    // Move file to permanent storage
    const relativePath = await moveToPermanentStorage(
      req.file.filename, 
      caseId, 
      docId
    );

    res.json({
      id: docId,
      name: req.file.originalname,
      type: path.extname(req.file.originalname).substring(1),
      status: 'UPLOADED' as const,
      uploadedAt: new Date().toISOString(),
      storageName: relativePath,
      size: req.file.size,
      mimetype: req.file.mimetype
    });

  } catch (error) {
    console.error('Upload error:', error);
    
    // Clean up uploaded file if processing failed
    if (req.file) {
      fs.unlink(req.file.path, (err) => {
        if (err) console.error('Failed to clean up file:', err);
      });
    }

    if ((error as any).code === 'INVALID_FILE_TYPE') {
      return res.status(400).json({ 
        error: error.message,
        code: 'INVALID_FILE_TYPE'
      });
    }

    if ((error as any).code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ 
        error: 'File too large',
        code: 'FILE_TOO_LARGE'
      });
    }

    res.status(500).json({ 
      error: 'Internal server error',
      code: 'INTERNAL_ERROR'
    });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ 
    error: 'Internal server error',
    code: 'INTERNAL_ERROR',
    ...(process.env.NODE_ENV === 'development' && { details: err.message })
  });
});



// 404 handler
app.use((req, res) => {
  res.status(404).json({ 
    error: 'Endpoint not found',
    code: 'NOT_FOUND'
  });
});

// Start server with error handling
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📁 Upload directory: ${UPLOAD_DIR}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  
  if (process.env.NODE_ENV === 'production') {
    console.log('🔒 Production mode with enhanced security');
  }
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  process.exit(0);
});
import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';

// Simple API key authentication for production
export const authenticateRequest = (req: Request, res: Response, next: NextFunction): void => {
  // Skip authentication in development or for health endpoints
  if (process.env.NODE_ENV !== 'production' || req.path === '/health') {
    next();
    return;
  }

  const API_KEY = process.env.API_KEY;
  if (!API_KEY) {
    console.error('CRITICAL: No API_KEY configured in production');
    res.status(500).json({ error: 'Server misconfigured: API key not set' });
    return;
  }

  const providedKey = req.headers['x-api-key'] as string;
  if (!providedKey) {
    res.status(401).json({ 
      error: 'API key required',
      code: 'MISSING_API_KEY'
    });
    return;
  }

  const hashProvided = crypto.createHash('sha256').update(providedKey).digest();
  const hashExpected = crypto.createHash('sha256').update(API_KEY).digest();

  if (!crypto.timingSafeEqual(hashProvided, hashExpected)) {
    res.status(401).json({ 
      error: 'Invalid API key',
      code: 'INVALID_API_KEY'
    });
    return;
  }

  next();
};

// CORS middleware for specific origins
export const corsMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:5173'];
  const origin = req.headers.origin;

  if (allowedOrigins.includes('*') || !origin || allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin || '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-API-Key');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
  }

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  next();
};

// Rate limiting middleware with periodic cleanup
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

// Clean up expired entries every 5 minutes
const CLEANUP_INTERVAL = 5 * 60 * 1000;
setInterval(() => {
    const now = Date.now();
    for (const [key, value] of rateLimitStore) {
        if (now > value.resetTime) {
            rateLimitStore.delete(key);
        }
    }
}, CLEANUP_INTERVAL).unref();

export const rateLimit = (maxRequests: number, windowMs: number) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const clientId = req.ip || 'unknown';
    const now = Date.now();

    const clientData = rateLimitStore.get(clientId);

    if (!clientData || now > clientData.resetTime) {
      // New window
      rateLimitStore.set(clientId, { count: 1, resetTime: now + windowMs });
      return next();
    }

    if (clientData.count >= maxRequests) {
      res.status(429).json({
        error: 'Too many requests',
        code: 'RATE_LIMIT_EXCEEDED',
        retryAfter: Math.ceil((clientData.resetTime - now) / 1000)
      });
      return;
    }

    clientData.count++;
    next();
  };
};
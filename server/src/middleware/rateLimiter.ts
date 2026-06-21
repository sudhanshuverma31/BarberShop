import rateLimit from 'express-rate-limit';
import { Request, Response } from 'express';

const createLimiter = (max: number, windowMs: number) => {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req: Request, res: Response, next, options) => {
      res.status(options.statusCode).json({
        success: false,
        message: 'Too many requests, please try again later.',
        retryAfter: Math.ceil(windowMs / 1000)
      });
    },
  });
};

export const authLimiter = createLimiter(20, 15 * 60 * 1000); // 20 requests per 15 mins
export const apiLimiter = createLimiter(100, 15 * 60 * 1000); // 100 requests per 15 mins
export const bookingLimiter = createLimiter(20, 60 * 60 * 1000); // 10 requests per 1 hour
// For Socket.io, messageLimiter will be handled in-memory within the socket context

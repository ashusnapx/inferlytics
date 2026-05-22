import { Injectable, NestMiddleware, HttpStatus } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { ConfigService } from '../../config/config.service';

interface Bucket {
  tokens: number;
  lastRefill: number;
}

/**
 * Very simple in-memory Token Bucket rate limiter.
 * For production, this should be backed by Redis.
 */
@Injectable()
export class RateLimitMiddleware implements NestMiddleware {
  private ipBuckets = new Map<string, Bucket>();
  
  constructor(private readonly configService: ConfigService) {}

  use(req: Request, res: Response, next: NextFunction) {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const limit = this.configService.get('RATE_LIMIT_PER_IP');
    const now = Date.now();

    let bucket = this.ipBuckets.get(ip);

    if (!bucket) {
      bucket = { tokens: limit, lastRefill: now };
      this.ipBuckets.set(ip, bucket);
    } else {
      // Refill tokens (1 token per min / limit) -> Refill full limit every minute
      const timePassed = now - bucket.lastRefill;
      const tokensToAdd = Math.floor(timePassed * (limit / 60000));
      
      if (tokensToAdd > 0) {
        bucket.tokens = Math.min(limit, bucket.tokens + tokensToAdd);
        bucket.lastRefill = now;
      }
    }

    if (bucket.tokens > 0) {
      bucket.tokens--;
      res.setHeader('X-RateLimit-Remaining', bucket.tokens);
      next();
    } else {
      res.status(HttpStatus.TOO_MANY_REQUESTS).json({
        success: false,
        error: {
          code: 'RATE_LIMIT_EXCEEDED',
          message: 'Too many requests from this IP, please try again later.',
        }
      });
    }
  }
}

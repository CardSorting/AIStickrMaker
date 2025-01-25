import { Request, Response, NextFunction } from 'express';
import { db } from '../../db';
import { commentRateLimits } from '../../db/schema';
import { eq, and, sql } from 'drizzle-orm';
import rateLimit from 'express-rate-limit';

// Export the rate limit middleware creator
export { rateLimit };

const RATE_LIMIT = 5; // Max comments per minute
const COOLDOWN_MS = 60 * 1000; // 1 minute cooldown
const SPAM_WORDS = ['casino', 'viagra', 'cialis', 'buy now', 'free money']; // Basic spam filter

interface RateLimitRequest extends Request {
  clientIp?: string;
}

// Helper to check for spam content
const containsSpam = (content: string): boolean => {
  const lowerContent = content.toLowerCase();
  return SPAM_WORDS.some(word => lowerContent.includes(word.toLowerCase()));
};

// Helper to get client IP
const getClientIp = (req: RateLimitRequest): string => {
  return req.clientIp || 
         req.headers['x-forwarded-for']?.toString() || 
         req.socket.remoteAddress || 
         'unknown';
};

// Comment specific rate limiting middleware
export const commentRateLimit = async (req: RateLimitRequest, res: Response, next: NextFunction) => {
  if (req.method !== 'POST') {
    return next();
  }

  try {
    const ipAddress = getClientIp(req);
    const content = req.body.content;

    // Basic content validation
    if (!content || typeof content !== 'string') {
      return res.status(400).json({ 
        error: 'Invalid comment content',
        type: 'validation_error'
      });
    }

    // Check content length
    if (content.length < 1 || content.length > 1000) {
      return res.status(400).json({
        error: 'Comment must be between 1 and 1000 characters',
        type: 'validation_error'
      });
    }

    // Check for spam content
    if (containsSpam(content)) {
      return res.status(400).json({
        error: 'Comment contains prohibited content',
        type: 'spam_error'
      });
    }

    // Get rate limit info for this IP
    const rateLimit = await db.query.commentRateLimits.findFirst({
      where: eq(commentRateLimits.ipAddress, ipAddress)
    });

    const now = new Date();

    if (rateLimit) {
      const timeSinceLastComment = now.getTime() - rateLimit.lastCommentAt.getTime();

      // If within cooldown period, check rate limit
      if (timeSinceLastComment < COOLDOWN_MS) {
        if (rateLimit.commentCount >= RATE_LIMIT) {
          const remainingCooldown = Math.ceil((COOLDOWN_MS - timeSinceLastComment) / 1000);
          return res.status(429).json({
            error: 'Rate limit exceeded',
            type: 'rate_limit_error',
            retryAfter: remainingCooldown
          });
        }

        // Increment comment count
        await db.update(commentRateLimits)
          .set({
            commentCount: sql`${commentRateLimits.commentCount} + 1`,
            lastCommentAt: now,
            updatedAt: now
          })
          .where(eq(commentRateLimits.id, rateLimit.id));
      } else {
        // Cooldown period expired, reset count
        await db.update(commentRateLimits)
          .set({
            commentCount: 1,
            lastCommentAt: now,
            updatedAt: now
          })
          .where(eq(commentRateLimits.id, rateLimit.id));
      }
    } else {
      // First comment from this IP
      await db.insert(commentRateLimits)
        .values({
          ipAddress,
          lastCommentAt: now,
          commentCount: 1,
          createdAt: now,
          updatedAt: now
        });
    }

    // Store IP in request for the route handler
    req.clientIp = ipAddress;
    next();
  } catch (error) {
    console.error('Rate limit error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      type: 'server_error'
    });
  }
};

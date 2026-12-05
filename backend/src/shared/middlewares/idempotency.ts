import { Request, Response, NextFunction } from 'express';
import { cacheService } from '../services/redis.service';

interface CachedIdempotentResponse {
  statusCode: number;
  body: any;
}

const inFlightKeys = new Set<string>();
const IDEMPOTENCY_TTL_SECONDS = 86400; // 24 hours

/**
 * Middleware that enforces HTTP Idempotency-Key semantics using Redis/in-memory cache.
 * Replays cached 2xx responses for duplicate keys and rejects concurrent in-flight duplicates.
 */
export const checkIdempotency = async (req: Request, res: Response, next: NextFunction) => {
  const rawKey = req.headers['idempotency-key'] || req.headers['x-idempotency-key'];
  const idempotencyKey = Array.isArray(rawKey) ? rawKey[0]?.trim() : rawKey?.trim();

  if (!idempotencyKey) {
    return next();
  }

  const cacheKey = `idempotency:${req.method}:${req.baseUrl}${req.path}:${idempotencyKey}`;

  try {
    const cached = await cacheService.get<CachedIdempotentResponse>(cacheKey);
    if (cached) {
      res.setHeader('X-Idempotent-Replay', 'true');
      return res.status(cached.statusCode).json(cached.body);
    }

    if (inFlightKeys.has(cacheKey)) {
      return res.status(409).json({
        success: false,
        message: 'A request with this Idempotency-Key is already in progress.',
      });
    }

    inFlightKeys.add(cacheKey);
    (req as any).idempotencyKey = idempotencyKey;

    const originalJson = res.json.bind(res);
    res.json = ((body: any) => {
      inFlightKeys.delete(cacheKey);
      if (res.statusCode >= 200 && res.statusCode < 300) {
        cacheService
          .set(cacheKey, { statusCode: res.statusCode, body }, IDEMPOTENCY_TTL_SECONDS)
          .catch(() => {});
      }
      return originalJson(body);
    }) as any;

    res.on('close', () => {
      inFlightKeys.delete(cacheKey);
    });

    next();
  } catch (error) {
    inFlightKeys.delete(cacheKey);
    next(error);
  }
};

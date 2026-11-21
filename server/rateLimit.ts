import type { NextFunction, Response } from 'express';
import type { AuthenticatedRequest } from './auth.ts';

export interface RateLimitDecision {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAtMs: number;
}

export interface RateLimitStore {
  readonly kind: 'upstash-redis' | 'memory' | 'custom';
  consume(key: string, limit: number, windowMs: number): Promise<RateLimitDecision>;
}

interface MemoryEntry {
  count: number;
  resetAtMs: number;
}

export class MemoryRateLimitStore implements RateLimitStore {
  readonly kind = 'memory' as const;
  private readonly entries = new Map<string, MemoryEntry>();
  private readonly maxKeys: number;

  constructor(maxKeys = 5000) {
    this.maxKeys = maxKeys;
  }

  async consume(
    key: string,
    limit: number,
    windowMs: number
  ): Promise<RateLimitDecision> {
    const now = Date.now();
    const existing = this.entries.get(key);

    if (!existing || existing.resetAtMs <= now) {
      if (this.entries.size >= this.maxKeys) {
        this.evictExpired(now);
      }
      const resetAtMs = now + windowMs;
      this.entries.set(key, { count: 1, resetAtMs });
      return {
        allowed: true,
        limit,
        remaining: Math.max(0, limit - 1),
        resetAtMs,
      };
    }

    existing.count += 1;
    const allowed = existing.count <= limit;
    return {
      allowed,
      limit,
      remaining: Math.max(0, limit - existing.count),
      resetAtMs: existing.resetAtMs,
    };
  }

  private evictExpired(now: number) {
    for (const [k, v] of this.entries.entries()) {
      if (v.resetAtMs <= now) {
        this.entries.delete(k);
      }
    }
    if (this.entries.size >= this.maxKeys) {
      const oldestKey = this.entries.keys().next().value;
      if (oldestKey !== undefined) {
        this.entries.delete(oldestKey);
      }
    }
  }
}

/**
 * Distributed fixed-window rate limit store backed by Upstash Redis REST API.
 * Safe across multi-instance Cloud Run / serverless deployments.
 */
export class UpstashRedisRateLimitStore implements RateLimitStore {
  readonly kind = 'upstash-redis' as const;
  private readonly baseUrl: string;
  private readonly token: string;
  private readonly fetchImpl: typeof fetch;

  constructor(
    baseUrl: string,
    token: string,
    fetchImpl: typeof fetch = fetch
  ) {
    this.baseUrl = baseUrl.replace(/\/+$/, '');
    this.token = token;
    this.fetchImpl = fetchImpl;
  }

  async consume(
    key: string,
    limit: number,
    windowMs: number
  ): Promise<RateLimitDecision> {
    const namespacedKey = `ratelimit:${key}`;
    const response = await this.fetchImpl(`${this.baseUrl}/pipeline`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify([
        ['INCR', namespacedKey],
        ['PTTL', namespacedKey],
      ]),
    });

    if (!response.ok) {
      throw new Error(`Upstash Redis responded with status ${response.status}`);
    }

    const results = (await response.json()) as Array<{
      result?: number;
      error?: string;
    }>;

    const count = Number(results?.[0]?.result);
    let ttlMs = Number(results?.[1]?.result);

    if (!Number.isFinite(count)) {
      throw new Error('Unexpected response from distributed rate-limit store');
    }

    if (!Number.isFinite(ttlMs) || ttlMs <= 0) {
      await this.fetchImpl(`${this.baseUrl}/pexpire/${encodeURIComponent(namespacedKey)}/${windowMs}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.token}`,
        },
      });
      ttlMs = windowMs;
    }

    return {
      allowed: count <= limit,
      limit,
      remaining: Math.max(0, limit - count),
      resetAtMs: Date.now() + ttlMs,
    };
  }
}

export function createRateLimitStoreFromEnv(): {
  store: RateLimitStore | null;
  warning?: string;
} {
  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();

  if (upstashUrl && upstashToken) {
    return {
      store: new UpstashRedisRateLimitStore(upstashUrl, upstashToken),
    };
  }

  if (process.env.REQUIRE_DISTRIBUTED_RATE_LIMIT === 'true') {
    return {
      store: null,
      warning:
        'REQUIRE_DISTRIBUTED_RATE_LIMIT=true is set, but UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN are missing.',
    };
  }

  const warning =
    process.env.NODE_ENV === 'production'
      ? 'Distributed rate-limit store (UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN) is not configured; falling back to per-instance memory rate limiting. Configure Upstash Redis or edge rate limiting before scaling across multiple instances.'
      : undefined;

  return {
    store: new MemoryRateLimitStore(),
    warning,
  };
}

export interface RateLimiterConfig {
  store: RateLimitStore | null;
  windowMs?: number;
  maxRequestsPerUser?: number;
  maxRequestsPerIp?: number;
  failOpen?: boolean;
}

export function createRateLimiterMiddleware(config: RateLimiterConfig) {
  const windowMs = config.windowMs ?? 60_000;
  const maxRequestsPerUser = config.maxRequestsPerUser ?? 10;
  const maxRequestsPerIp = config.maxRequestsPerIp ?? 20;
  const failOpen = config.failOpen ?? false;

  return async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) => {
    if (!config.store) {
      return res.status(503).json({
        error: 'Analysis rate limiting is not configured for this environment.',
      });
    }

    try {
      const uid = req.auth?.uid;
      const ip = req.ip || req.socket?.remoteAddress || 'unknown';

      const decisions: RateLimitDecision[] = [];
      if (uid) {
        decisions.push(
          await config.store.consume(`user:${uid}`, maxRequestsPerUser, windowMs)
        );
      }
      decisions.push(
        await config.store.consume(`ip:${ip}`, maxRequestsPerIp, windowMs)
      );

      const blocked = decisions.find((d) => !d.allowed);
      const primary = decisions[0];

      res.setHeader('X-RateLimit-Limit', String(primary.limit));
      res.setHeader('X-RateLimit-Remaining', String(primary.remaining));
      res.setHeader(
        'X-RateLimit-Reset',
        String(Math.ceil(primary.resetAtMs / 1000))
      );

      if (blocked) {
        const retryAfterSec = Math.max(
          1,
          Math.ceil((blocked.resetAtMs - Date.now()) / 1000)
        );
        res.setHeader('Retry-After', String(retryAfterSec));
        return res.status(429).json({
          error: 'Too many analysis requests. Please wait a moment and try again.',
        });
      }

      return next();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      console.error('Rate limiter error:', { message });
      if (failOpen) {
        return next();
      }
      return res.status(503).json({
        error: 'Unable to process request right now. Please try again shortly.',
      });
    }
  };
}

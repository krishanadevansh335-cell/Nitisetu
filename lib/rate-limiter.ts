import { RateLimitConfig, RateLimitResult } from '@/types';

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

export class RateLimiter {
  private store: Map<string, RateLimitEntry>;
  private config: RateLimitConfig;
  private cleanupInterval: NodeJS.Timeout | null;

  constructor(config: RateLimitConfig) {
    this.store = new Map();
    this.config = config;
    this.cleanupInterval = null;
    
    // Start automatic cleanup every minute
    this.startCleanup();
  }

  /**
   * Check if a request is allowed for the given identifier
   * Uses rolling window algorithm
   */
  check(identifier: string): RateLimitResult {
    const now = Date.now();
    const entry = this.store.get(identifier);

    // If no entry exists or the window has expired, create a new one
    if (!entry || now >= entry.resetTime) {
      const resetTime = now + this.config.windowMs;
      this.store.set(identifier, {
        count: 1,
        resetTime,
      });

      return {
        allowed: true,
        limit: this.config.maxRequests,
        remaining: this.config.maxRequests - 1,
        reset: resetTime,
      };
    }

    // Entry exists and is within the window
    if (entry.count < this.config.maxRequests) {
      // Increment count and allow request
      entry.count++;
      this.store.set(identifier, entry);

      return {
        allowed: true,
        limit: this.config.maxRequests,
        remaining: this.config.maxRequests - entry.count,
        reset: entry.resetTime,
      };
    }

    // Rate limit exceeded
    return {
      allowed: false,
      limit: this.config.maxRequests,
      remaining: 0,
      reset: entry.resetTime,
    };
  }

  /**
   * Start automatic cleanup of expired entries
   */
  private startCleanup(): void {
    // Run cleanup every minute
    this.cleanupInterval = setInterval(() => {
      this.cleanup();
    }, 60000);
  }

  /**
   * Remove expired entries from the store
   */
  private cleanup(): void {
    const now = Date.now();
    const keysToDelete: string[] = [];

    this.store.forEach((entry, key) => {
      if (now >= entry.resetTime) {
        keysToDelete.push(key);
      }
    });

    for (const key of keysToDelete) {
      this.store.delete(key);
    }
  }

  /**
   * Stop the cleanup interval (useful for testing and cleanup)
   */
  destroy(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }
  }

  /**
   * Get the current store size (useful for testing)
   */
  getStoreSize(): number {
    return this.store.size;
  }

  /**
   * Clear all entries (useful for testing)
   */
  clear(): void {
    this.store.clear();
  }
}

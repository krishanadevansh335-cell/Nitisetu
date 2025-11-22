import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { RateLimiter } from './rate-limiter';
import { RateLimitConfig } from '@/types';

describe('RateLimiter', () => {
  let rateLimiter: RateLimiter;
  const config: RateLimitConfig = {
    maxRequests: 10,
    windowMs: 3600000, // 1 hour
  };

  beforeEach(() => {
    rateLimiter = new RateLimiter(config);
  });

  afterEach(() => {
    rateLimiter.destroy();
  });

  describe('rate limit enforcement', () => {
    it('should allow requests within the limit', () => {
      const identifier = 'test-ip-1';

      for (let i = 0; i < config.maxRequests; i++) {
        const result = rateLimiter.check(identifier);
        expect(result.allowed).toBe(true);
        expect(result.limit).toBe(config.maxRequests);
        expect(result.remaining).toBe(config.maxRequests - (i + 1));
      }
    });

    it('should block requests exceeding the limit', () => {
      const identifier = 'test-ip-2';

      // Make max allowed requests
      for (let i = 0; i < config.maxRequests; i++) {
        rateLimiter.check(identifier);
      }

      // Next request should be blocked
      const result = rateLimiter.check(identifier);
      expect(result.allowed).toBe(false);
      expect(result.remaining).toBe(0);
    });

    it('should track different identifiers separately', () => {
      const identifier1 = 'test-ip-3';
      const identifier2 = 'test-ip-4';

      // Make requests from first identifier
      for (let i = 0; i < 5; i++) {
        rateLimiter.check(identifier1);
      }

      // Second identifier should have full quota
      const result = rateLimiter.check(identifier2);
      expect(result.allowed).toBe(true);
      expect(result.remaining).toBe(config.maxRequests - 1);
    });

    it('should return correct reset time', () => {
      const identifier = 'test-ip-5';
      const beforeCheck = Date.now();
      
      const result = rateLimiter.check(identifier);
      const afterCheck = Date.now();

      expect(result.reset).toBeGreaterThanOrEqual(beforeCheck + config.windowMs);
      expect(result.reset).toBeLessThanOrEqual(afterCheck + config.windowMs);
    });
  });

  describe('rolling window behavior', () => {
    it('should reset limit after window expires', () => {
      const shortConfig: RateLimitConfig = {
        maxRequests: 3,
        windowMs: 100, // 100ms window
      };
      const shortLimiter = new RateLimiter(shortConfig);
      const identifier = 'test-ip-6';

      // Exhaust the limit
      for (let i = 0; i < shortConfig.maxRequests; i++) {
        shortLimiter.check(identifier);
      }

      // Should be blocked
      let result = shortLimiter.check(identifier);
      expect(result.allowed).toBe(false);

      // Wait for window to expire
      return new Promise<void>((resolve) => {
        setTimeout(() => {
          // Should be allowed again
          result = shortLimiter.check(identifier);
          expect(result.allowed).toBe(true);
          expect(result.remaining).toBe(shortConfig.maxRequests - 1);
          shortLimiter.destroy();
          resolve();
        }, 150);
      });
    });

    it('should create new entry for first request', () => {
      const identifier = 'test-ip-7';
      const initialSize = rateLimiter.getStoreSize();

      rateLimiter.check(identifier);

      expect(rateLimiter.getStoreSize()).toBe(initialSize + 1);
    });

    it('should reuse entry within window', () => {
      const identifier = 'test-ip-8';

      rateLimiter.check(identifier);
      const sizeAfterFirst = rateLimiter.getStoreSize();

      rateLimiter.check(identifier);
      const sizeAfterSecond = rateLimiter.getStoreSize();

      expect(sizeAfterFirst).toBe(sizeAfterSecond);
    });
  });

  describe('cleanup mechanism', () => {
    it('should remove expired entries during cleanup', () => {
      const shortConfig: RateLimitConfig = {
        maxRequests: 5,
        windowMs: 50, // 50ms window
      };
      const shortLimiter = new RateLimiter(shortConfig);

      // Create multiple entries
      shortLimiter.check('ip-1');
      shortLimiter.check('ip-2');
      shortLimiter.check('ip-3');

      expect(shortLimiter.getStoreSize()).toBe(3);

      // Wait for entries to expire and cleanup to run
      return new Promise<void>((resolve) => {
        setTimeout(() => {
          // Trigger cleanup by checking a new identifier
          shortLimiter.check('ip-4');
          
          // Manual cleanup call to ensure expired entries are removed
          shortLimiter['cleanup']();
          
          // Old entries should be cleaned up
          expect(shortLimiter.getStoreSize()).toBeLessThan(4);
          shortLimiter.destroy();
          resolve();
        }, 100);
      });
    });

    it('should not remove active entries during cleanup', () => {
      const identifier = 'test-ip-9';
      
      rateLimiter.check(identifier);
      const sizeBefore = rateLimiter.getStoreSize();

      // Manually trigger cleanup
      rateLimiter['cleanup']();

      // Entry should still exist as it hasn't expired
      expect(rateLimiter.getStoreSize()).toBe(sizeBefore);
    });

    it('should clear all entries when clear is called', () => {
      rateLimiter.check('ip-1');
      rateLimiter.check('ip-2');
      rateLimiter.check('ip-3');

      expect(rateLimiter.getStoreSize()).toBeGreaterThan(0);

      rateLimiter.clear();

      expect(rateLimiter.getStoreSize()).toBe(0);
    });
  });

  describe('concurrent requests', () => {
    it('should handle concurrent requests correctly', () => {
      const identifier = 'test-ip-10';
      const results = [];

      // Simulate concurrent requests
      for (let i = 0; i < 15; i++) {
        results.push(rateLimiter.check(identifier));
      }

      // First 10 should be allowed
      const allowed = results.filter(r => r.allowed);
      const blocked = results.filter(r => !r.allowed);

      expect(allowed.length).toBe(config.maxRequests);
      expect(blocked.length).toBe(5);
    });

    it('should maintain correct remaining count under concurrent load', () => {
      const identifier = 'test-ip-11';

      for (let i = 0; i < config.maxRequests; i++) {
        const result = rateLimiter.check(identifier);
        expect(result.remaining).toBe(config.maxRequests - (i + 1));
      }
    });
  });

  describe('edge cases', () => {
    it('should handle empty identifier', () => {
      const result = rateLimiter.check('');
      expect(result.allowed).toBe(true);
    });

    it('should handle very long identifier', () => {
      const longIdentifier = 'a'.repeat(1000);
      const result = rateLimiter.check(longIdentifier);
      expect(result.allowed).toBe(true);
    });

    it('should handle special characters in identifier', () => {
      const specialIdentifier = '192.168.1.1:8080';
      const result = rateLimiter.check(specialIdentifier);
      expect(result.allowed).toBe(true);
    });
  });
});

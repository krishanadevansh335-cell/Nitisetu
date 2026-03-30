import { NextRequest } from 'next/server';

interface RateLimitOptions {
    interval: number;
    uniqueTokenPerInterval: number;
}

export function rateLimit(options: RateLimitOptions) {
    const tokenCache = new Map();
    let lastCleanup = Date.now();

    return {
        check: (request: NextRequest, limit: number, token: string) =>
            new Promise<void>((resolve, reject) => {
                const now = Date.now();

                // Cleanup cache every interval
                if (now - lastCleanup > options.interval) {
                    tokenCache.clear();
                    lastCleanup = now;
                }

                const tokenCount = (tokenCache.get(token) || [0])[0];
                if (tokenCount >= limit) {
                    reject();
                } else {
                    tokenCache.set(token, [tokenCount + 1]);
                    resolve();
                }
            }),
    };
}

import { ENVIRONMENT_CONFIG_KEY } from '@modules/base/core/domain/constant';
import { Environment } from '@modules/base/core/domain/interface';

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

const WINDOW_MS = 60_000;
/** Old windows are dropped once the map holds this many keys. */
const SWEEP_SIZE = 5_000;

export interface RateDecision {
  isAllowed: boolean;
  limit: number;
  remaining: number;
  resetSeconds: number;
}

/**
 * Requests per API key per minute (16.04), counted in this process. Behind
 * several API processes each one counts on its own, so the real limit is
 * the setting times the number of processes.
 */
@Injectable()
export class ApiKeyRateLimiter {
  private readonly windows = new Map<
    string,
    { start: number; count: number }
  >();
  private readonly limit: number;

  constructor(config: ConfigService) {
    this.limit = config.getOrThrow<Environment>(
      ENVIRONMENT_CONFIG_KEY
    ).app.apiKeyRatePerMinute;
  }

  take(keyId: string, now = Date.now()): RateDecision {
    if (this.windows.size > SWEEP_SIZE) this.sweep(now);
    let window = this.windows.get(keyId);
    if (!window || now - window.start >= WINDOW_MS) {
      window = { start: now, count: 0 };
      this.windows.set(keyId, window);
    }
    window.count += 1;
    return {
      isAllowed: window.count <= this.limit,
      limit: this.limit,
      remaining: Math.max(0, this.limit - window.count),
      resetSeconds: Math.ceil((window.start + WINDOW_MS - now) / 1000),
    };
  }

  private sweep(now: number): void {
    for (const [key, window] of this.windows) {
      if (now - window.start >= WINDOW_MS) this.windows.delete(key);
    }
  }
}

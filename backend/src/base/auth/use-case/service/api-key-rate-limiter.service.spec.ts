import { ConfigService } from '@nestjs/config';

import { ApiKeyRateLimiter } from './api-key-rate-limiter.service';

const limiter = (perMinute: number) =>
  new ApiKeyRateLimiter({
    getOrThrow: () => ({ app: { apiKeyRatePerMinute: perMinute } }),
  } as unknown as ConfigService);

describe('ApiKeyRateLimiter', () => {
  it('allows the limit in one minute, then refuses', () => {
    const rate = limiter(2);
    expect(rate.take('k', 0).isAllowed).toBe(true);
    expect(rate.take('k', 1).remaining).toBe(0);
    expect(rate.take('k', 2).isAllowed).toBe(false);
  });

  it('counts each key on its own and starts over each minute', () => {
    const rate = limiter(1);
    rate.take('a', 0);
    expect(rate.take('b', 0).isAllowed).toBe(true);
    expect(rate.take('a', 60_000).isAllowed).toBe(true);
  });
});

import { Injectable } from '@nestjs/common';

import { DURATION_SAMPLES, PERCENTILES } from '../../domain/constant';
import { percentile } from '../../domain/util';

export interface MetricsSnapshot {
  startedAt: Date;
  requests: number;
  serverErrors: number;
  slowRequests: number;
  p50Ms: number;
  p95Ms: number;
  p99Ms: number;
}

/** Request counts and response times of this API process, in memory (16.17). */
@Injectable()
export class RequestMetricsService {
  private readonly startedAt = new Date();
  private readonly durations: number[] = [];
  private next = 0;
  private requests = 0;
  private serverErrors = 0;
  private slowRequests = 0;

  observe(durationMs: number, isServerError: boolean, isSlow: boolean): void {
    this.requests += 1;
    if (isServerError) this.serverErrors += 1;
    if (isSlow) this.slowRequests += 1;
    this.durations[this.next] = durationMs;
    this.next = (this.next + 1) % DURATION_SAMPLES;
  }

  snapshot(): MetricsSnapshot {
    const sorted = [...this.durations].sort((a, b) => a - b);
    return {
      startedAt: this.startedAt,
      requests: this.requests,
      serverErrors: this.serverErrors,
      slowRequests: this.slowRequests,
      p50Ms: Math.round(percentile(sorted, PERCENTILES.p50)),
      p95Ms: Math.round(percentile(sorted, PERCENTILES.p95)),
      p99Ms: Math.round(percentile(sorted, PERCENTILES.p99)),
    };
  }
}

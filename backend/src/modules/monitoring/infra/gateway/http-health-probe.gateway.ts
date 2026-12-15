import { Injectable } from '@nestjs/common';

import { HEALTH_TIMEOUT_MS } from '../../domain/constant';
import { HealthProbePort, ProbeResult } from '../../use-case/port';

/** A GET that must answer 2xx within the timeout. */
@Injectable()
export class HttpHealthProbeGateway implements HealthProbePort {
  async check(url: string): Promise<ProbeResult> {
    try {
      const response = await fetch(url, {
        signal: AbortSignal.timeout(HEALTH_TIMEOUT_MS),
      });
      return response.ok
        ? { isUp: true, error: null }
        : { isUp: false, error: `HTTP ${String(response.status)}` };
    } catch (error) {
      return {
        isUp: false,
        error: error instanceof Error ? error.message : String(error),
      };
    }
  }
}

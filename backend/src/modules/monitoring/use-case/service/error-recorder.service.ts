import { AppException } from '@modules/base/error-monitoring/domain/exception';

import { Inject, Injectable, Logger } from '@nestjs/common';

import {
  CLIENT_ADDRESSES_MAX,
  CLIENT_ERRORS_PER_MINUTE,
  ERROR_MESSAGE_MAX,
  ERROR_ROUTE_MAX,
  ERROR_STACK_MAX,
  MINUTE_MS,
  MONITORING_MESSAGES as M,
} from '../../domain/constant';
import { ErrorSource } from '../../domain/enum';
import {
  ERROR_EVENT_REPOSITORY_TOKEN,
  ErrorEventRepositoryPort,
  ErrorInput,
  SourceCount,
} from '../../domain/interface';
import { errorFingerprint } from '../../domain/util';
import { ClientErrorRequestDto } from '../dto';

/** Keeps server, browser and slow-request errors (16.17). */
@Injectable()
export class ErrorRecorderService {
  private readonly logger = new Logger(ErrorRecorderService.name);
  private readonly clientHits = new Map<string, number[]>();

  constructor(
    @Inject(ERROR_EVENT_REPOSITORY_TOKEN)
    private readonly events: ErrorEventRepositoryPort
  ) {}

  /** Never throws: monitoring must not break the request it watches. */
  async record(input: ErrorInput): Promise<void> {
    const clean: ErrorInput = {
      ...input,
      message: input.message.slice(0, ERROR_MESSAGE_MAX) || input.source,
      stack: input.stack?.slice(0, ERROR_STACK_MAX) ?? null,
      route: input.route.slice(0, ERROR_ROUTE_MAX),
    };
    try {
      await this.events.record(errorFingerprint(clean), clean);
    } catch (error) {
      this.logger.warn(`Error event not kept: ${String(error)}`);
    }
  }

  countSince(since: Date): Promise<SourceCount[]> {
    return this.events.countSince(since);
  }

  async recordClient(
    input: ClientErrorRequestDto,
    address: string
  ): Promise<void> {
    if (!this.takeClientSlot(address)) {
      throw AppException.tooManyRequests(M.CLIENT_ERRORS_LIMIT);
    }
    await this.record({
      source: ErrorSource.BROWSER,
      message: input.message,
      stack: input.stack ?? null,
      method: '',
      route: input.path,
      appVersion: input.appVersion ?? null,
    });
  }

  private takeClientSlot(address: string, now = Date.now()): boolean {
    const recent = (this.clientHits.get(address) ?? []).filter(
      at => now - at < MINUTE_MS
    );
    if (recent.length >= CLIENT_ERRORS_PER_MINUTE) return false;
    recent.push(now);
    this.clientHits.set(address, recent);
    if (this.clientHits.size > CLIENT_ADDRESSES_MAX) {
      this.clientHits.clear();
    }
    return true;
  }
}

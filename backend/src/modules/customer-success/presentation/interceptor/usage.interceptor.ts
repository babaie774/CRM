import { API_GLOBAL_PREFIX } from '@modules/base/core/domain/constant';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { FastifyRequest } from 'fastify';
import { Observable } from 'rxjs';

import { USAGE_IGNORED_SECTIONS } from '../../domain/constant';
import { UsageBufferService } from '../../use-case/service';

const PREFIX = `/${API_GLOBAL_PREFIX}/`;
const API_KEY_SESSION = 'api-key:';
const SECTION_MAX = 40;

/** Notes which panel section each signed-in business user calls (29.05). */
@Injectable()
export class UsageInterceptor implements NestInterceptor {
  constructor(
    private readonly context: RequestContextService,
    private readonly buffer: UsageBufferService
  ) {}

  intercept(
    execution: ExecutionContext,
    next: CallHandler
  ): Observable<unknown> {
    const actor = this.context.findActor();
    if (
      execution.getType() === 'http' &&
      actor?.tenantId &&
      !actor.sessionId?.startsWith(API_KEY_SESSION)
    ) {
      const url = execution.switchToHttp().getRequest<FastifyRequest>().url;
      const section = url.startsWith(PREFIX)
        ? url.slice(PREFIX.length).split(/[/?]/, 1)[0]
        : undefined;
      if (section && !USAGE_IGNORED_SECTIONS.includes(section)) {
        this.buffer.record(
          actor.tenantId,
          actor.userId,
          section.slice(0, SECTION_MAX)
        );
      }
    }
    return next.handle();
  }
}

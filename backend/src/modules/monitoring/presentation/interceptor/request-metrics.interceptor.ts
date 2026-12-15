import { ENVIRONMENT_CONFIG_KEY } from '@modules/base/core/domain/constant';
import { Environment } from '@modules/base/core/domain/interface';

import {
  CallHandler,
  ExecutionContext,
  HttpException,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { FastifyRequest } from 'fastify';
import { Observable, tap } from 'rxjs';

import { SERVER_ERROR_STATUS } from '../../domain/constant';
import { ErrorSource } from '../../domain/enum';
import {
  ErrorRecorderService,
  RequestMetricsService,
} from '../../use-case/service';

const isServerError = (error: unknown): boolean =>
  !(error instanceof HttpException) || error.getStatus() >= SERVER_ERROR_STATUS;

/** Times every handled request; keeps slow ones as events (16.17). */
@Injectable()
export class RequestMetricsInterceptor implements NestInterceptor {
  private readonly slowMs: number;

  constructor(
    private readonly metrics: RequestMetricsService,
    private readonly recorder: ErrorRecorderService,
    config: ConfigService
  ) {
    this.slowMs = config.getOrThrow<Environment>(
      ENVIRONMENT_CONFIG_KEY
    ).monitoring.slowRequestMs;
  }

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType() !== 'http') return next.handle();
    const request = context.switchToHttp().getRequest<FastifyRequest>();
    const started = performance.now();
    const finish = (isError: boolean) => {
      const ms = performance.now() - started;
      const isSlow = ms > this.slowMs;
      this.metrics.observe(ms, isError, isSlow);
      if (isSlow) {
        void this.recorder.record({
          source: ErrorSource.SLOW,
          message: `${String(Math.round(ms))} ms`,
          stack: null,
          method: request.method,
          route: request.routeOptions.url ?? '',
          appVersion: null,
        });
      }
    };
    return next.handle().pipe(
      tap({
        next: () => finish(false),
        error: (error: unknown) => finish(isServerError(error)),
      })
    );
  }
}

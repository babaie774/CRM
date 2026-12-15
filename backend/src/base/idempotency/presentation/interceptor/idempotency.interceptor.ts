import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import {
  CallHandler,
  ExecutionContext,
  Inject,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { FastifyRequest } from 'fastify';
import { from, Observable, of, switchMap, tap } from 'rxjs';

import {
  IDEMPOTENCY_HEADER,
  IDEMPOTENCY_KEY_MAX,
  IDEMPOTENCY_MESSAGES as M,
  IDEMPOTENCY_PATH_MAX,
  IDEMPOTENT_METHODS,
} from '../../domain/constant';
import {
  IDEMPOTENCY_REPOSITORY_TOKEN,
  IdempotencyRepositoryPort,
  IdempotencyScope,
} from '../../domain/interface';

const KEY_PATTERN = /^[\w-]+$/;

const readKey = (request: FastifyRequest): string | null => {
  const value = request.headers[IDEMPOTENCY_HEADER];
  if (typeof value !== 'string' || !value) return null;
  if (value.length > IDEMPOTENCY_KEY_MAX || !KEY_PATTERN.test(value)) {
    throw AppException.badRequest(M.KEY_INVALID);
  }
  return value;
};

/**
 * A change sent again with the same Idempotency-Key gets the first answer
 * back and is not saved twice (the offline outbox, 15.14).
 */
@Injectable()
export class IdempotencyInterceptor implements NestInterceptor {
  private readonly logger = new Logger(IdempotencyInterceptor.name);

  constructor(
    @Inject(IDEMPOTENCY_REPOSITORY_TOKEN)
    private readonly records: IdempotencyRepositoryPort,
    private readonly context: RequestContextService
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType() !== 'http') return next.handle();
    const request = context.switchToHttp().getRequest<FastifyRequest>();
    const isChange = (IDEMPOTENT_METHODS as readonly string[]).includes(
      request.method
    );
    const actor = this.context.findActor();
    const key = isChange ? readKey(request) : null;
    if (!key || !actor?.tenantId) return next.handle();
    const scope: IdempotencyScope = {
      tenantId: actor.tenantId,
      userId: actor.userId,
      key,
    };
    const path = (request.url.split('?')[0] ?? '').slice(
      0,
      IDEMPOTENCY_PATH_MAX
    );
    return from(this.records.find(scope)).pipe(
      switchMap(stored => {
        if (stored) {
          if (stored.method !== request.method || stored.path !== path) {
            throw AppException.conflict(M.KEY_REUSED);
          }
          return of(stored.body);
        }
        return next.handle().pipe(
          tap(body => {
            this.records
              .save(scope, { method: request.method, path, body })
              .catch((error: unknown) =>
                this.logger.warn(
                  `Idempotency answer not kept: ${String(error)}`
                )
              );
          })
        );
      })
    );
  }
}

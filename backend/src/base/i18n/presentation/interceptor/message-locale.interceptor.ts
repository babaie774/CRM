import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { FastifyRequest } from 'fastify';
import { map, Observable } from 'rxjs';

import { requestLocale, translateMessage } from '../../domain/util';

const hasMessage = (body: unknown): body is { message: string } =>
  typeof body === 'object' &&
  body !== null &&
  typeof (body as { message?: unknown }).message === 'string';

/** Puts the answer message in the panel's language (23.11). */
@Injectable()
export class MessageLocaleInterceptor implements NestInterceptor {
  intercept(
    execution: ExecutionContext,
    next: CallHandler
  ): Observable<unknown> {
    if (execution.getType() !== 'http') return next.handle();
    const request = execution.switchToHttp().getRequest<FastifyRequest>();
    const locale = requestLocale(request.headers);
    if (!locale) return next.handle();
    return next
      .handle()
      .pipe(
        map((body: unknown) =>
          hasMessage(body)
            ? { ...body, message: translateMessage(body.message, locale) }
            : body
        )
      );
  }
}

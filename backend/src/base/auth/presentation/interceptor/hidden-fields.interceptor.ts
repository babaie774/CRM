import { RequestContextService } from '@modules/base/request-context/use-case/service';

import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { map, Observable } from 'rxjs';

import { ACCESS_SECTION_KEY, HIDEABLE_FIELDS } from '../../domain/constant';
import { AccessSection } from '../../domain/enum';

type Row = Record<string, unknown>;

const isRow = (value: unknown): value is Row =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const strip = (value: unknown, hidden: Set<string>): unknown => {
  if (Array.isArray(value)) return value.map(item => strip(item, hidden));
  if (!isRow(value)) return value;
  return Object.fromEntries(
    Object.entries(value)
      .filter(([key]) => !hidden.has(key))
      .map(([key, item]) => [key, strip(item, hidden)])
  );
};

/**
 * Removes the fields a custom role hides (12.05) from the `data` of every
 * answer of the controller's section, at any depth. Only keys listed in
 * HIDEABLE_FIELDS can be hidden.
 */
@Injectable()
export class HiddenFieldsInterceptor implements NestInterceptor {
  constructor(
    private readonly reflector: Reflector,
    private readonly context: RequestContextService
  ) {}

  intercept(
    execution: ExecutionContext,
    next: CallHandler
  ): Observable<unknown> {
    const hidden = this.hiddenFor(execution);
    if (!hidden.size) return next.handle();
    return next
      .handle()
      .pipe(
        map((body: unknown) =>
          isRow(body) && 'data' in body
            ? { ...body, data: strip(body.data, hidden) }
            : body
        )
      );
  }

  private hiddenFor(execution: ExecutionContext): Set<string> {
    const section = this.reflector.getAllAndOverride<AccessSection | undefined>(
      ACCESS_SECTION_KEY,
      [execution.getHandler(), execution.getClass()]
    );
    const access = this.context.findActor()?.access;
    if (!section || !access) return new Set();
    const allowed = HIDEABLE_FIELDS[section] ?? [];
    return new Set(
      (access.hiddenFields[section] ?? []).filter(key => allowed.includes(key))
    );
  }
}

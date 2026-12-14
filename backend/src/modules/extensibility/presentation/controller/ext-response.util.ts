import { Page } from '@modules/base/repository/domain/interface';
import {
  UnifiedGetResponse,
  UnifiedPaginatedResponse,
} from '@modules/base/response/domain/interface';
import {
  GetResponseFactory,
  PaginatedResponseFactory,
} from '@modules/base/response/use-case/factory';

import { HttpStatus } from '@nestjs/common';

export type One<T> = Promise<UnifiedGetResponse<T>>;
export type Many<T> = Promise<UnifiedPaginatedResponse<T>>;

export const ok = <T>(
  data: T,
  message: string,
  isCreated = false
): UnifiedGetResponse<T> =>
  GetResponseFactory.createGetResponse({
    data,
    message,
    status: isCreated ? HttpStatus.CREATED : HttpStatus.OK,
  });

export const okPage = <T>(
  page: Page<T>,
  message: string
): UnifiedPaginatedResponse<T> =>
  PaginatedResponseFactory.createPaginatedResponse({
    ...page,
    data: page.items,
    message,
  });

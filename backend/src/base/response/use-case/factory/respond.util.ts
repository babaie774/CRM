import { Page } from '@modules/base/repository/domain/interface';
import {
  UnifiedGetResponse,
  UnifiedPaginatedResponse,
} from '@modules/base/response/domain/interface';

import { HttpStatus } from '@nestjs/common';

import { GetResponseFactory } from './get-response.factory';
import { PaginatedResponseFactory } from './paginated-response.factory';

/** Short helpers for controllers that answer with one item or a page. */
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

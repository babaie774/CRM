import { Page } from '@modules/base/repository/domain/interface';
import {
  UnifiedGetResponse,
  UnifiedPaginatedResponse,
} from '@modules/base/response/domain/interface';
import {
  GetResponseFactory,
  PaginatedResponseFactory,
} from '@modules/base/response/use-case/factory';

export type Reply<T> = Promise<UnifiedGetResponse<T>>;

export const ok = <T>(data: T, message: string): UnifiedGetResponse<T> =>
  GetResponseFactory.createGetResponse({ data, message });

export const okPage = <T>(
  page: Page<T>,
  message: string
): UnifiedPaginatedResponse<T> =>
  PaginatedResponseFactory.createPaginatedResponse({
    ...page,
    data: page.items,
    message,
  });

import { Page } from '@modules/base/repository/domain/interface';
import {
  UnifiedGetResponse,
  UnifiedPaginatedResponse,
} from '@modules/base/response/domain/interface';
import {
  GetResponseFactory,
  PaginatedResponseFactory,
} from '@modules/base/response/use-case/factory';

/** The response envelope for one payload. */
export const ok = <T>(data: T, message: string): UnifiedGetResponse<T> =>
  GetResponseFactory.createGetResponse({ data, message });

/** The response envelope for a page. */
export const okPage = <T>(
  page: Page<T>,
  message: string
): UnifiedPaginatedResponse<T> =>
  PaginatedResponseFactory.createPaginatedResponse({
    ...page,
    data: page.items,
    message,
  });

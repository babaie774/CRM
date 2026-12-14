import { UnifiedGetResponse } from '@modules/base/response/domain/interface';
import { GetResponseFactory } from '@modules/base/response/use-case/factory';

/** The response envelope for one payload. */
export const ok = <T>(data: T, message: string): UnifiedGetResponse<T> =>
  GetResponseFactory.createGetResponse({ data, message });

/** What every clinic route resolves to. */
export type Reply<T> = Promise<UnifiedGetResponse<T>>;

import { UnifiedGetResponse } from '@modules/base/response/domain/interface';
import { GetResponseFactory } from '@modules/base/response/use-case/factory';

export type Reply<T> = Promise<UnifiedGetResponse<T>>;

export const ok = <T>(data: T, message: string): UnifiedGetResponse<T> =>
  GetResponseFactory.createGetResponse({ data, message });

import {
  Page,
  PageRequest,
  TenantStorePort,
} from '@modules/base/repository/domain/interface';

import { SupportMessage, SupportThread } from '../entity';
import { SupportThreadStatus } from '../enum';

export type SupportStorePort = TenantStorePort;
export const SUPPORT_STORE_PORT = Symbol('SUPPORT_STORE_PORT');

/** The vendor's view across every business (platform staff only). */
export interface SupportDeskRepositoryPort {
  findPage(
    status: SupportThreadStatus | undefined,
    page: PageRequest
  ): Promise<Page<SupportThread>>;
  findThread(id: string): Promise<SupportThread | null>;
  messages(threadId: string, limit: number): Promise<SupportMessage[]>;
  saveThread(thread: SupportThread): Promise<SupportThread>;
  addMessage(values: Partial<SupportMessage>): Promise<SupportMessage>;
  countUnread(): Promise<number>;
}
export const SUPPORT_DESK_REPOSITORY_TOKEN = Symbol(
  'SUPPORT_DESK_REPOSITORY_TOKEN'
);

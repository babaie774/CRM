import { TenantStorePort } from '@modules/base/repository/domain/interface';
import { Page, PageRequest } from '@modules/base/repository/domain/interface';

import { Notification } from '../entity';

export interface NotificationRepositoryPort {
  findPageForUser(
    userId: string,
    isUnreadOnly: boolean,
    page: PageRequest
  ): Promise<Page<Notification>>;
  countUnread(userId: string): Promise<number>;
  createMany(rows: Partial<Notification>[]): Promise<void>;
  markRead(id: string, userId: string): Promise<void>;
  markAllRead(userId: string): Promise<void>;
}

export const NOTIFICATION_REPOSITORY_TOKEN = Symbol(
  'NOTIFICATION_REPOSITORY_TOKEN'
);

export type NotificationStorePort = TenantStorePort;
export const NOTIFICATION_STORE_PORT = Symbol('NOTIFICATION_STORE_PORT');

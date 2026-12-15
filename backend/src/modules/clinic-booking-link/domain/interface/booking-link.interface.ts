import { TenantStorePort } from '@modules/base/repository/domain/interface';

import { BookingLink } from '../entity';

export type BookingLinkStorePort = TenantStorePort;
export const BOOKING_LINK_STORE_PORT = Symbol('BOOKING_LINK_STORE_PORT');

export interface BookingLinkRepositoryPort {
  /** Any business: the public routes know only the token. */
  findByToken(token: string): Promise<BookingLink | null>;
  findSecret(linkId: string): Promise<string | null>;
  saveSecret(linkId: string, secret: string): Promise<void>;
  /** Adds to the count and stamps the time, in one update. */
  markReceived(
    linkId: string,
    booked: number,
    error: string | null
  ): Promise<void>;
  markPulled(linkId: string): Promise<void>;
}
export const BOOKING_LINK_REPOSITORY_TOKEN = Symbol(
  'BOOKING_LINK_REPOSITORY_TOKEN'
);

import { TenantStorePort } from '@modules/base/repository/domain/interface';

import { ResourceBooking, SharedResource } from '../entity';

export type ExtStorePort = TenantStorePort;

export interface BookingWindow {
  from: Date;
  to: Date;
  resourceId?: string;
}

/** Queries that need SQL beyond plain filters. */
export interface ExtQueryPort {
  /** Field keys with a value and states in use, for one object type (24.05). */
  schemaUse(
    typeId: string
  ): Promise<{ usedFields: Set<string>; usedStates: Set<string> }>;
  /** Links a record already has for a relation, on one side. */
  countLinks(
    relationTypeId: string,
    side: 'from' | 'to',
    recordId: string
  ): Promise<number>;
  bookingsIn(window: BookingWindow): Promise<ResourceBooking[]>;
  /**
   * Locks the resources, checks no live booking overlaps and saves the
   * booking, all in one transaction (24.10). Returns the clashing
   * resources instead when there is an overlap.
   */
  bookIfFree(
    booking: Partial<ResourceBooking>
  ): Promise<{ booking: ResourceBooking | null; clashes: SharedResource[] }>;
}

export const EXT_STORE_PORT = Symbol('EXT_STORE_PORT');
export const EXT_QUERY_PORT = Symbol('EXT_QUERY_PORT');

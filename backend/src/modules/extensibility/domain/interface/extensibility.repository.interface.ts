import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';
import { Page, PageRequest } from '@modules/base/repository/domain/interface';
import {
  EntityRef,
  PartialOf,
  WhereOf,
} from '@modules/base/repository/domain/type/repository-orm-bridge.types';

import { ResourceBooking, SharedResource } from '../entity';

/** The tenant-scoped reads and writes every table of this module needs. */
export interface ExtStore<T> {
  findById(id: string): Promise<T | null>;
  findOne(where: WhereOf<T>): Promise<T | null>;
  findAll(
    where: WhereOf<T>,
    order?: Partial<Record<keyof T, 'ASC' | 'DESC'>>,
    take?: number
  ): Promise<T[]>;
  findPage(where: WhereOf<T>, page: PageRequest): Promise<Page<T>>;
  count(where: WhereOf<T>): Promise<number>;
  create(values: PartialOf<T>): Promise<T>;
  save(entity: T): Promise<T>;
  softDelete(id: string): Promise<void>;
}

export interface ExtStorePort {
  of<T extends TenantOwnedEntity>(entity: EntityRef<T>): ExtStore<T>;
}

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

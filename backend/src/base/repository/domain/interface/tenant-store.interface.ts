import { TenantOwnedEntity } from '../entity';
import {
  EntityRef,
  PartialOf,
  WhereOf,
} from '../type/repository-orm-bridge.types';

import { Page, PageRequest } from './page.interface';

/** Tenant-scoped reads and writes of one table, for modules with many small tables. */
export interface TenantStore<T> {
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

export interface TenantStorePort {
  of<T extends TenantOwnedEntity>(entity: EntityRef<T>): TenantStore<T>;
}

import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';
import { Page, PageRequest } from '@modules/base/repository/domain/interface';
import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import {
  DataSource,
  DeepPartial,
  EntityTarget,
  FindOptionsOrder,
  FindOptionsWhere,
} from 'typeorm';

import { ExtStore, ExtStorePort } from '../../domain/interface';

class ScopedStore<T extends TenantOwnedEntity> implements ExtStore<T> {
  constructor(private readonly scoped: TenantScopedRepository<T>) {}

  findById(id: string): Promise<T | null> {
    return this.scoped.findById(id);
  }

  findOne(where: FindOptionsWhere<T>): Promise<T | null> {
    return this.scoped.orm.findOne({ where: this.scoped.scopedWhere(where) });
  }

  findAll(
    where: FindOptionsWhere<T>,
    order?: Partial<Record<keyof T, 'ASC' | 'DESC'>>,
    take?: number
  ): Promise<T[]> {
    return this.scoped.orm.find({
      where: this.scoped.scopedWhere(where),
      order: order as FindOptionsOrder<T> | undefined,
      take,
    });
  }

  findPage(where: FindOptionsWhere<T>, page: PageRequest): Promise<Page<T>> {
    return this.scoped.findPage(where, page);
  }

  count(where: FindOptionsWhere<T>): Promise<number> {
    return this.scoped.orm.count({ where: this.scoped.scopedWhere(where) });
  }

  create(values: DeepPartial<T>): Promise<T> {
    return this.scoped.create(values);
  }

  save(entity: T): Promise<T> {
    return this.scoped.save(entity);
  }

  softDelete(id: string): Promise<void> {
    return this.scoped.softDelete(id);
  }
}

/** One tenant-scoped store per table, made on first use. */
@Injectable()
export class ExtStoreRepository implements ExtStorePort {
  private readonly stores = new Map<
    EntityTarget<TenantOwnedEntity>,
    ExtStore<TenantOwnedEntity>
  >();

  constructor(
    @InjectDataSource() private readonly dataSource: DataSource,
    private readonly context: RequestContextService
  ) {}

  of<T extends TenantOwnedEntity>(entity: EntityTarget<T>): ExtStore<T> {
    const known = this.stores.get(entity as EntityTarget<TenantOwnedEntity>);
    if (known) return known as ExtStore<T>;
    const store = new ScopedStore<T>(
      new TenantScopedRepository<T>(
        this.dataSource.getRepository(entity),
        this.context
      )
    );
    this.stores.set(
      entity as EntityTarget<TenantOwnedEntity>,
      store as unknown as ExtStore<TenantOwnedEntity>
    );
    return store;
  }
}

import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';
import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { DeepPartial, FindOptionsOrder, Repository } from 'typeorm';

/** List, find, create, save and soft delete of one tenant table. */
export abstract class TenantCrudRepository<T extends TenantOwnedEntity> {
  protected readonly scoped: TenantScopedRepository<T>;

  protected constructor(orm: Repository<T>, context: RequestContextService) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  findAll(): Promise<T[]> {
    return this.scoped.orm.find({
      where: this.scoped.scopedWhere(),
      order: { createdAt: 'ASC' } as FindOptionsOrder<T>,
    });
  }

  findById(id: string): Promise<T | null> {
    return this.scoped.findById(id);
  }

  count(): Promise<number> {
    return this.scoped.orm.count({ where: this.scoped.scopedWhere() });
  }

  create(values: Partial<T>): Promise<T> {
    return this.scoped.create(values as DeepPartial<T>);
  }

  save(row: T): Promise<T> {
    return this.scoped.save(row);
  }

  softDelete(id: string): Promise<void> {
    return this.scoped.softDelete(id);
  }
}

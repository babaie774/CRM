import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { OnModuleInit } from '@nestjs/common';
import { FindOptionsWhere, In, Repository } from 'typeorm';

import { TrashPurgeGuard } from '../../domain/interface';
import { TrashRegistryService } from '../../use-case/service';

/**
 * Keeps a binned record that rows of another table still point at, e.g. a
 * contact named on an invoice. Runs in the worker, across tenants.
 */
export abstract class ReferencePurgeGuard<T extends TenantOwnedEntity>
  implements TrashPurgeGuard, OnModuleInit
{
  abstract readonly type: string;
  protected abstract readonly column: keyof T & string;

  protected constructor(
    private readonly registry: TrashRegistryService,
    private readonly orm: Repository<T>
  ) {}

  onModuleInit(): void {
    this.registry.registerGuard(this);
  }

  async keptIds(ids: string[]): Promise<string[]> {
    if (!ids.length) return [];
    const rows = await this.orm.find({
      select: { [this.column]: true } as never,
      where: { [this.column]: In(ids) } as FindOptionsWhere<T>,
      withDeleted: true,
    });
    return [...new Set(rows.map(row => String(row[this.column])))];
  }
}

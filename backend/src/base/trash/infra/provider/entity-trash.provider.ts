import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';
import {
  TenantScopedRepository,
  TenantScopeOptions,
} from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { FindOptionsWhere, Repository } from 'typeorm';

import { TrashItem, TrashParentLink } from '../../domain/interface';
import {
  RegisteredTrashProvider,
  TrashRegistryService,
} from '../../use-case/service';

/**
 * Recycle bin for one entity: list and restore for the request's tenant,
 * purge for the worker. A module subclasses it and says how a row reads.
 */
export abstract class EntityTrashProvider<
  T extends TenantOwnedEntity,
> extends RegisteredTrashProvider {
  protected readonly scoped: TenantScopedRepository<T>;

  protected constructor(
    registry: TrashRegistryService,
    orm: Repository<T>,
    context: RequestContextService,
    options: TenantScopeOptions = {}
  ) {
    super(registry);
    this.scoped = new TenantScopedRepository(orm, context, options);
  }

  /** Deleted rows the bin leaves out, e.g. contacts merged into another. */
  protected readonly listWhere: FindOptionsWhere<T> = {};

  /** Parent types this entity follows into the bin, and how rows point at it. */
  protected readonly parents: Record<
    string,
    (parentId: string) => FindOptionsWhere<T>
  > = {};

  protected abstract toItem(
    row: T
  ): Omit<TrashItem, 'type' | 'id' | 'deletedAt'>;

  async list(
    page: number,
    limit: number
  ): Promise<{ items: TrashItem[]; total: number }> {
    const result = await this.scoped.findDeletedPage(
      { page, limit },
      this.listWhere
    );
    return {
      total: result.total,
      items: result.items.map(row => ({
        type: this.type,
        id: row.id,
        deletedAt: row.deletedAt as Date,
        ...this.toItem(row),
      })),
    };
  }

  async restore(id: string): Promise<boolean> {
    if ((await this.scoped.deletedAt(id)) === null) return false;
    await this.scoped.restore(id);
    return true;
  }

  async followParent(link: TrashParentLink): Promise<void> {
    const toWhere = this.parents[link.parentType];
    if (!toWhere) return;
    const where = toWhere(link.parentId);
    await (link.isBinned
      ? this.scoped.softDeleteWhere(where, link.deletedAt)
      : this.scoped.restoreWhere(where, link.deletedAt));
  }

  findPurgeable(before: Date, limit: number): Promise<string[]> {
    return this.scoped.findPurgeableIds(before, limit);
  }

  purge(ids: string[]): Promise<void> {
    return this.scoped.purge(ids);
  }
}

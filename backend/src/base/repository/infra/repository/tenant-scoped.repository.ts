import { TENANT_WIDE_ROLES } from '@modules/base/auth/domain/constant';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import {
  DeepPartial,
  FindOptionsOrder,
  FindOptionsWhere,
  Repository,
} from 'typeorm';

import { TenantOwnedEntity } from '../../domain/entity';
import { Page, PageRequest } from '../../domain/interface';

export interface TenantScopeOptions {
  /** Column that names the record's owner; AGENT users see only their own rows (12.03). */
  ownerField?: string;
}

/**
 * Every read and write of a tenant-owned table goes through this class, so
 * the tenant filter cannot be forgotten (multi-tenancy.mdc). Business
 * repositories hold one instance per entity and add their own queries with
 * scopedWhere() / scopedQuery().
 */
export class TenantScopedRepository<T extends TenantOwnedEntity> {
  constructor(
    readonly orm: Repository<T>,
    private readonly context: RequestContextService,
    private readonly options: TenantScopeOptions = {}
  ) {}

  tenantId(): string {
    return this.context.getTenantId();
  }

  /** Tenant filter, plus the owner filter for users who see only their own rows. */
  scopedWhere(where: FindOptionsWhere<T> = {}): FindOptionsWhere<T> {
    const scoped: Record<string, unknown> = {
      ...where,
      tenantId: this.tenantId(),
    };
    const ownerField = this.options.ownerField;
    const actor = this.context.getActor();
    if (ownerField && !TENANT_WIDE_ROLES.includes(actor.role)) {
      scoped[ownerField] = actor.userId;
    }
    return scoped as FindOptionsWhere<T>;
  }

  /** A query builder that already filters by tenant (and owner). */
  scopedQuery(alias: string): ReturnType<Repository<T>['createQueryBuilder']> {
    const query = this.orm
      .createQueryBuilder(alias)
      .where(`${alias}.tenantId = :tenantId`, { tenantId: this.tenantId() });
    const ownerField = this.options.ownerField;
    const actor = this.context.getActor();
    if (ownerField && !TENANT_WIDE_ROLES.includes(actor.role)) {
      query.andWhere(`${alias}.${ownerField} = :scopeOwnerId`, {
        scopeOwnerId: actor.userId,
      });
    }
    return query;
  }

  findById(id: string): Promise<T | null> {
    return this.orm.findOne({
      where: this.scopedWhere({ id } as FindOptionsWhere<T>),
    });
  }

  async getById(id: string, notFoundMessage?: string): Promise<T> {
    const entity = await this.findById(id);
    if (!entity) {
      throw AppException.notFound(notFoundMessage);
    }
    return entity;
  }

  async findPage(
    where: FindOptionsWhere<T> | FindOptionsWhere<T>[],
    page: PageRequest,
    order: FindOptionsOrder<T> = { createdAt: 'DESC' } as FindOptionsOrder<T>
  ): Promise<Page<T>> {
    const scoped = Array.isArray(where)
      ? where.map(item => this.scopedWhere(item))
      : this.scopedWhere(where);
    const [items, total] = await this.orm.findAndCount({
      where: scoped,
      order,
      skip: (page.page - 1) * page.limit,
      take: page.limit,
    });
    return { items, total, page: page.page, limit: page.limit };
  }

  create(values: DeepPartial<T>): Promise<T> {
    const entity = this.orm.create({
      ...values,
      tenantId: this.tenantId(),
    } as DeepPartial<T>);
    return this.orm.save(entity);
  }

  save(entity: T): Promise<T> {
    if (entity.tenantId !== this.tenantId()) {
      throw AppException.notFound();
    }
    return this.orm.save(entity);
  }

  /** Points every row of this tenant from one contact to another (contact merge). */
  async moveContact(fromId: string, toId: string): Promise<void> {
    await this.orm.update(
      {
        tenantId: this.tenantId(),
        contactId: fromId,
      } as unknown as FindOptionsWhere<T>,
      { contactId: toId } as unknown as Parameters<Repository<T>['update']>[1]
    );
  }

  async softDelete(id: string): Promise<void> {
    await this.orm.softDelete(this.scopedWhere({ id } as FindOptionsWhere<T>));
  }

  async restore(id: string): Promise<void> {
    await this.orm.restore(this.scopedWhere({ id } as FindOptionsWhere<T>));
  }

  /** Recycle bin: deleted rows of this tenant (12.12). */
  async findDeletedPage(page: PageRequest): Promise<Page<T>> {
    const query = this.scopedQuery('row')
      .withDeleted()
      .andWhere('row.deletedAt IS NOT NULL')
      .orderBy('row.deletedAt', 'DESC')
      .skip((page.page - 1) * page.limit)
      .take(page.limit);
    const [items, total] = await query.getManyAndCount();
    return { items, total, page: page.page, limit: page.limit };
  }
}

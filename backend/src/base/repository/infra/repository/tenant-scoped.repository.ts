import { TENANT_WIDE_ROLES } from '@modules/base/auth/domain/constant';
import { AccessSection, DataScope } from '@modules/base/auth/domain/enum';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import {
  DeepPartial,
  FindOptionsOrder,
  FindOptionsWhere,
  In,
  IsNull,
  LessThan,
  Not,
  Repository,
  UpdateQueryBuilder,
} from 'typeorm';

import { TenantOwnedEntity } from '../../domain/entity';
import { Page, PageRequest } from '../../domain/interface';

/** Matches no row: an owner filter outside the actor's scope finds nothing. */
const NO_OWNER_ID = '00000000-0000-0000-0000-000000000000';

export interface TenantScopeOptions {
  /** Column that names the record's owner; AGENT users see only their own rows (12.03). */
  ownerField?: string;
  /** Matrix section of the table; a custom role's data scope for it applies (12.13). */
  section?: AccessSection;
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

  /**
   * Owners whose rows the actor may see, or null for all of the tenant.
   * A custom role's scope for the table's section wins (12.13, 16.03);
   * otherwise AGENT sees only its own rows (12.03).
   */
  visibleOwnerIds(): string[] | null {
    if (!this.options.ownerField) return null;
    const actor = this.context.getActor();
    const section = this.options.section;
    const scope = section ? actor.access?.sections[section]?.scope : undefined;
    if (!scope) {
      return TENANT_WIDE_ROLES.includes(actor.role) ? null : [actor.userId];
    }
    if (scope === DataScope.ORG) return null;
    if (scope === DataScope.TEAM)
      return actor.access?.teamUserIds ?? [actor.userId];
    if (scope === DataScope.BRANCH)
      return actor.access?.branchUserIds ?? [actor.userId];
    return [actor.userId];
  }

  /** Tenant filter, plus the owner filter for users who see only some rows. */
  scopedWhere(where: FindOptionsWhere<T> = {}): FindOptionsWhere<T> {
    const scoped: Record<string, unknown> = {
      ...where,
      tenantId: this.tenantId(),
    };
    const ownerField = this.options.ownerField;
    const ownerIds = this.visibleOwnerIds();
    if (ownerField && ownerIds) {
      const asked = scoped[ownerField];
      scoped[ownerField] =
        typeof asked === 'string'
          ? ownerIds.includes(asked)
            ? asked
            : NO_OWNER_ID
          : ownerIds.length === 1
            ? ownerIds[0]
            : In(ownerIds);
    }
    return scoped as FindOptionsWhere<T>;
  }

  /** A query builder that already filters by tenant (and owner). */
  scopedQuery(alias: string): ReturnType<Repository<T>['createQueryBuilder']> {
    const query = this.orm
      .createQueryBuilder(alias)
      .where(`${alias}.tenantId = :tenantId`, { tenantId: this.tenantId() });
    const ownerIds = this.visibleOwnerIds();
    if (this.options.ownerField && ownerIds) {
      query.andWhere(
        `${alias}.${this.options.ownerField} IN (:...scopeOwnerIds)`,
        {
          scopeOwnerIds: ownerIds,
        }
      );
    }
    return query;
  }

  /**
   * An UPDATE that already filters by tenant. An UPDATE has no table
   * alias, so scopedQuery(alias).update() cannot be used for this.
   */
  scopedUpdate(): UpdateQueryBuilder<T> {
    return this.orm
      .createQueryBuilder()
      .update()
      .where('tenant_id = :tenantId', { tenantId: this.tenantId() });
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

  /**
   * Inserts a row with the next running number of this tenant (column
   * "number"). An advisory lock per tenant and sequence keeps two inserts
   * from taking the same number; deleted rows keep theirs.
   */
  createNumbered(values: DeepPartial<T>, sequence: string): Promise<T> {
    const tenantId = this.tenantId();
    return this.orm.manager.transaction(async manager => {
      await manager.query(
        `SELECT pg_advisory_xact_lock(hashtext($1 || ':' || $2))`,
        [sequence, tenantId]
      );
      const repository = manager.getRepository(this.orm.target);
      const row = await repository
        .createQueryBuilder('numbered')
        .withDeleted()
        .select('COALESCE(MAX(numbered.number), 0)', 'last')
        .where('numbered.tenantId = :tenantId', { tenantId })
        .getRawOne<{ last: string }>();
      const entity = repository.create({
        ...values,
        tenantId,
        number: Number(row?.last ?? 0) + 1,
      } as DeepPartial<T>);
      return repository.save(entity) as Promise<T>;
    });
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
  async findDeletedPage(
    page: PageRequest,
    where: FindOptionsWhere<T> = {}
  ): Promise<Page<T>> {
    const query = this.scopedQuery('row')
      .withDeleted()
      .andWhere('row.deletedAt IS NOT NULL')
      .andWhere(where)
      .orderBy('row.deletedAt', 'DESC')
      .skip((page.page - 1) * page.limit)
      .take(page.limit);
    const [items, total] = await query.getManyAndCount();
    return { items, total, page: page.page, limit: page.limit };
  }

  /** When this row went to the recycle bin; null when it is live or missing. */
  async deletedAt(id: string): Promise<Date | null> {
    return (await this.findWithDeleted(id))?.deletedAt ?? null;
  }

  /** The row whether it is live or in the bin. */
  findWithDeleted(id: string): Promise<T | null> {
    return this.orm.findOne({
      where: this.scopedWhere({ id } as FindOptionsWhere<T>),
      withDeleted: true,
    });
  }

  /** Worker only, every tenant: binned rows by id, e.g. to clean up files. */
  findBinnedByIds(ids: string[]): Promise<T[]> {
    if (!ids.length) return Promise.resolve([]);
    return this.orm.find({
      where: { id: In(ids), deletedAt: Not(IsNull()) } as FindOptionsWhere<T>,
      withDeleted: true,
    });
  }

  /** Bins the live rows that match, stamped with the parent's delete time. */
  async softDeleteWhere(where: FindOptionsWhere<T>, at: Date): Promise<void> {
    await this.orm.update(
      {
        ...this.scopedWhere(where),
        deletedAt: IsNull(),
      } as FindOptionsWhere<T>,
      { deletedAt: at } as never
    );
  }

  /**
   * Brings back only the rows binned together with the parent. The column
   * keeps microseconds and a JS date only milliseconds, so compare at that.
   */
  async restoreWhere(where: FindOptionsWhere<T>, at: Date): Promise<void> {
    await this.orm
      .createQueryBuilder()
      .update()
      .set({ deletedAt: null } as never)
      .where({ ...this.scopedWhere(where) })
      .andWhere("date_trunc('milliseconds', deleted_at) = :at", { at })
      .execute();
  }

  /**
   * Worker only, every tenant: ids binned before the given time (12.12).
   * Never call it from a request.
   */
  async findPurgeableIds(before: Date, limit: number): Promise<string[]> {
    const rows = await this.orm.find({
      select: { id: true } as never,
      where: { deletedAt: LessThan(before) } as FindOptionsWhere<T>,
      withDeleted: true,
      take: limit,
    });
    return rows.map(row => row.id);
  }

  /** Worker only: permanently removes binned rows; live rows are never touched. */
  async purge(ids: string[]): Promise<void> {
    if (!ids.length) return;
    await this.orm.delete({
      id: In(ids),
      deletedAt: Not(IsNull()),
    } as FindOptionsWhere<T>);
  }
}

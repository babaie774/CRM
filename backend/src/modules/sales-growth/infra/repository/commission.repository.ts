import { Page, PageRequest } from '@modules/base/repository/domain/interface';
import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';

import { CommissionEntry } from '../../domain/entity';
import {
  CommissionFilter,
  CommissionRepositoryPort,
} from '../../domain/interface';

@Injectable()
export class CommissionRepository implements CommissionRepositoryPort {
  private readonly scoped: TenantScopedRepository<CommissionEntry>;

  constructor(
    @InjectRepository(CommissionEntry) orm: Repository<CommissionEntry>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  findPage(
    filter: CommissionFilter,
    page: PageRequest
  ): Promise<Page<CommissionEntry>> {
    const where: FindOptionsWhere<CommissionEntry> = {};
    if (filter.status) where.status = filter.status;
    if (filter.userId) where.userId = filter.userId;
    return this.scoped.findPage(where, page);
  }

  findById(id: string): Promise<CommissionEntry | null> {
    return this.scoped.findById(id);
  }

  create(values: Partial<CommissionEntry>): Promise<CommissionEntry> {
    return this.scoped.create(values);
  }

  /** The partial unique index on (tenant, deal) for owner lines keeps it once. */
  async createOwnerLine(values: Partial<CommissionEntry>): Promise<boolean> {
    const result = await this.scoped.orm
      .createQueryBuilder()
      .insert()
      .values({ ...values, tenantId: this.scoped.tenantId() })
      .orIgnore()
      .execute();
    return (result.raw as unknown[]).length > 0;
  }

  save(row: CommissionEntry): Promise<CommissionEntry> {
    return this.scoped.save(row);
  }
}

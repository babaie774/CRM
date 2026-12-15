import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';

import { AccountingMapping } from '../../domain/entity';
import {
  AccountingMappingFilter,
  AccountingMappingRepositoryPort,
} from '../../domain/interface';

@Injectable()
export class AccountingMappingRepository implements AccountingMappingRepositoryPort {
  private readonly scoped: TenantScopedRepository<AccountingMapping>;

  constructor(
    @InjectRepository(AccountingMapping)
    private readonly orm: Repository<AccountingMapping>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  findAll(filter: AccountingMappingFilter): Promise<AccountingMapping[]> {
    const where: FindOptionsWhere<AccountingMapping> = {};
    if (filter.kind) where.kind = filter.kind;
    return this.orm.find({
      where: this.scoped.scopedWhere(where),
      order: { kind: 'ASC', localKey: 'ASC' },
    });
  }

  findById(id: string): Promise<AccountingMapping | null> {
    return this.scoped.findById(id);
  }

  /** One code per (kind, local key): a second save replaces the code. */
  async upsert(values: Partial<AccountingMapping>): Promise<AccountingMapping> {
    const current = await this.orm.findOne({
      where: this.scoped.scopedWhere({
        kind: values.kind,
        localKey: values.localKey,
      }),
    });
    if (!current) return this.scoped.create(values);
    Object.assign(current, values);
    return this.scoped.save(current);
  }

  softDelete(id: string): Promise<void> {
    return this.scoped.softDelete(id);
  }
}

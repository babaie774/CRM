import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { AccountingConnection } from '../../domain/entity';
import {
  AccountingConnectionRepositoryPort,
  AccountingEndpoint,
} from '../../domain/interface';

@Injectable()
export class AccountingConnectionRepository implements AccountingConnectionRepositoryPort {
  private readonly scoped: TenantScopedRepository<AccountingConnection>;

  constructor(
    @InjectRepository(AccountingConnection)
    private readonly orm: Repository<AccountingConnection>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  find(): Promise<AccountingConnection | null> {
    return this.orm.findOne({ where: this.scoped.scopedWhere() });
  }

  async findEndpoint(): Promise<AccountingEndpoint | null> {
    const row = await this.scoped
      .scopedQuery('connection')
      .addSelect('connection.apiToken')
      .getOne();
    return row ? { baseUrl: row.baseUrl, apiToken: row.apiToken } : null;
  }

  async save(
    values: Partial<AccountingConnection>
  ): Promise<AccountingConnection> {
    const current = await this.find();
    if (!current) return this.scoped.create(values);
    await this.orm.update(
      this.scoped.scopedWhere({ id: current.id }),
      values as never
    );
    return (await this.find()) as AccountingConnection;
  }
}

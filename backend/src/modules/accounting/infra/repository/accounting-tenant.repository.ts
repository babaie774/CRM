import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { AccountingConnection } from '../../domain/entity';
import { AccountingOwner, AccountingProvider } from '../../domain/enum';
import { AccountingTenantRepositoryPort } from '../../domain/interface';

/** Cross-tenant: the audit listener and the worker name the tenant themselves. */
@Injectable()
export class AccountingTenantRepository implements AccountingTenantRepositoryPort {
  constructor(
    @InjectRepository(AccountingConnection)
    private readonly connections: Repository<AccountingConnection>
  ) {}

  isActive(tenantId: string): Promise<boolean> {
    return this.connections.exists({ where: { tenantId, isActive: true } });
  }

  async findPullableTenants(): Promise<string[]> {
    const rows = await this.connections
      .createQueryBuilder('connection')
      .select('connection.tenantId', 'tenantId')
      .where('connection.isActive = true')
      .andWhere('connection.provider = :provider', {
        provider: AccountingProvider.HTTP_JSON,
      })
      .andWhere("connection.ownership ->> 'payment' = :owner", {
        owner: AccountingOwner.ACCOUNTING,
      })
      .getRawMany<{ tenantId: string }>();
    return rows.map(row => row.tenantId);
  }
}

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { RecurringContract, TaxSubmission } from '../../domain/entity';
import { ContractStatus, TaxSubmissionStatus } from '../../domain/enum';
import { FinanceTenantRepositoryPort } from '../../domain/interface';

/** Cross-tenant: the worker names the tenant itself, then works inside it. */
@Injectable()
export class FinanceTenantRepository implements FinanceTenantRepositoryPort {
  constructor(
    @InjectRepository(RecurringContract)
    private readonly contracts: Repository<RecurringContract>,
    @InjectRepository(TaxSubmission)
    private readonly submissions: Repository<TaxSubmission>
  ) {}

  async findTenantsWithDueContracts(today: string): Promise<string[]> {
    const rows = await this.contracts
      .createQueryBuilder('contract')
      .select('DISTINCT contract.tenantId', 'tenantId')
      .where('contract.status = :status', { status: ContractStatus.ACTIVE })
      .andWhere('contract.nextInvoiceDate <= :today', { today })
      .andWhere('contract.deletedAt IS NULL')
      .getRawMany<{ tenantId: string }>();
    return rows.map(row => row.tenantId);
  }

  async findTenantsWithPendingTax(): Promise<string[]> {
    const rows = await this.submissions
      .createQueryBuilder('submission')
      .select('DISTINCT submission.tenantId', 'tenantId')
      .where('submission.status = :status', {
        status: TaxSubmissionStatus.PENDING,
      })
      .andWhere('submission.deletedAt IS NULL')
      .getRawMany<{ tenantId: string }>();
    return rows.map(row => row.tenantId);
  }
}

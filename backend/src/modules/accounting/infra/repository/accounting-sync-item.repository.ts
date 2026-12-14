import { Page, PageRequest } from '@modules/base/repository/domain/interface';
import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, In, Repository } from 'typeorm';

import { AccountingSyncItem } from '../../domain/entity';
import {
  AccountingDirection,
  AccountingDocumentType,
  AccountingSyncStatus,
} from '../../domain/enum';
import {
  AccountingSyncFilter,
  AccountingSyncItemRepositoryPort,
} from '../../domain/interface';

const DELIVERED = [AccountingSyncStatus.SENT, AccountingSyncStatus.EXPORTED];

@Injectable()
export class AccountingSyncItemRepository implements AccountingSyncItemRepositoryPort {
  private readonly scoped: TenantScopedRepository<AccountingSyncItem>;

  constructor(
    @InjectRepository(AccountingSyncItem)
    private readonly orm: Repository<AccountingSyncItem>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  findPage(
    filter: AccountingSyncFilter,
    page: PageRequest
  ): Promise<Page<AccountingSyncItem>> {
    const where: FindOptionsWhere<AccountingSyncItem> = {};
    if (filter.status) where.status = filter.status;
    if (filter.direction) where.direction = filter.direction;
    if (filter.documentType) where.documentType = filter.documentType;
    if (filter.invoiceId) where.invoiceId = filter.invoiceId;
    return this.scoped.findPage(where, page, { createdAt: 'DESC' });
  }

  findById(id: string): Promise<AccountingSyncItem | null> {
    return this.scoped.findById(id);
  }

  findByKey(idempotencyKey: string): Promise<AccountingSyncItem | null> {
    return this.orm.findOne({
      where: this.scoped.scopedWhere({ idempotencyKey }),
    });
  }

  findByExternalRef(
    documentType: AccountingDocumentType,
    externalRef: string
  ): Promise<AccountingSyncItem | null> {
    return this.orm.findOne({
      where: this.scoped.scopedWhere({ documentType, externalRef }),
    });
  }

  findByStatus(
    status: AccountingSyncStatus,
    limit: number
  ): Promise<AccountingSyncItem[]> {
    return this.orm.find({
      where: this.scoped.scopedWhere({ status }),
      order: { createdAt: 'ASC' },
      take: limit,
    });
  }

  findSentInvoices(): Promise<AccountingSyncItem[]> {
    return this.orm.find({
      where: this.scoped.scopedWhere({
        direction: AccountingDirection.OUTBOUND,
        documentType: AccountingDocumentType.INVOICE,
        status: In(DELIVERED),
      }),
    });
  }

  async countByStatus(): Promise<Record<string, number>> {
    const rows: { status: string; count: string }[] = await this.scoped
      .scopedQuery('item')
      .select('item.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('item.status')
      .getRawMany();
    return Object.fromEntries(rows.map(row => [row.status, Number(row.count)]));
  }

  save(item: Partial<AccountingSyncItem>): Promise<AccountingSyncItem> {
    return item.id
      ? this.scoped.save(item as AccountingSyncItem)
      : this.scoped.create(item);
  }

  async markMany(
    ids: string[],
    values: Partial<AccountingSyncItem>
  ): Promise<void> {
    if (!ids.length) return;
    await this.orm.update(
      this.scoped.scopedWhere({ id: In(ids) }),
      values as never
    );
  }
}

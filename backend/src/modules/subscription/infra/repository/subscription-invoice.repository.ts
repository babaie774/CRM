import { Page, PageRequest } from '@modules/base/repository/domain/interface';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { SubscriptionInvoice } from '../../domain/entity';
import { SubscriptionInvoiceStatus } from '../../domain/enum';
import { SubscriptionInvoiceRepositoryPort } from '../../domain/interface';

@Injectable()
export class SubscriptionInvoiceRepository implements SubscriptionInvoiceRepositoryPort {
  constructor(
    @InjectRepository(SubscriptionInvoice)
    private readonly orm: Repository<SubscriptionInvoice>
  ) {}

  findById(id: string): Promise<SubscriptionInvoice | null> {
    return this.orm.findOne({ where: { id } });
  }

  findByToken(token: string): Promise<SubscriptionInvoice | null> {
    return this.orm.findOne({ where: { payToken: token } });
  }

  async findForTenant(
    tenantId: string,
    page: PageRequest
  ): Promise<Page<SubscriptionInvoice>> {
    const [items, total] = await this.orm.findAndCount({
      where: { tenantId },
      order: { createdAt: 'DESC' },
      skip: (page.page - 1) * page.limit,
      take: page.limit,
    });
    return { items, total, page: page.page, limit: page.limit };
  }

  findOpenForSubscription(
    subscriptionId: string
  ): Promise<SubscriptionInvoice | null> {
    return this.orm.findOne({
      where: { subscriptionId, status: SubscriptionInvoiceStatus.OPEN },
      order: { createdAt: 'DESC' },
    });
  }

  save(values: Partial<SubscriptionInvoice>): Promise<SubscriptionInvoice> {
    return this.orm.save(this.orm.create(values));
  }

  async markPaid(
    id: string,
    values: Partial<SubscriptionInvoice>
  ): Promise<boolean> {
    const result = await this.orm.update(
      { id, status: SubscriptionInvoiceStatus.OPEN },
      { ...values, status: SubscriptionInvoiceStatus.PAID }
    );
    return (result.affected ?? 0) > 0;
  }
}

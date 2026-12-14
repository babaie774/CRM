import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { LoyaltyEntry } from '../../domain/entity';
import { LoyaltyReason } from '../../domain/enum';
import { LoyaltyBalance, LoyaltyRepositoryPort } from '../../domain/interface';

@Injectable()
export class LoyaltyRepository implements LoyaltyRepositoryPort {
  private readonly scoped: TenantScopedRepository<LoyaltyEntry>;

  constructor(
    @InjectRepository(LoyaltyEntry) orm: Repository<LoyaltyEntry>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  /** Payment lines are unique per payment and reason, so a replay adds nothing. */
  async add(values: Partial<LoyaltyEntry>): Promise<boolean> {
    const result = await this.scoped.orm
      .createQueryBuilder()
      .insert()
      .values({ ...values, tenantId: this.scoped.tenantId() })
      .orIgnore()
      .execute();
    return (result.raw as unknown[]).length > 0;
  }

  async balance(contactId: string): Promise<number> {
    const row = await this.scoped
      .scopedQuery('entry')
      .select('COALESCE(SUM(entry.points), 0)', 'points')
      .andWhere('entry.contact_id = :contactId', { contactId })
      .getRawOne<{ points: string }>();
    return Number(row?.points ?? 0);
  }

  history(contactId: string, limit: number): Promise<LoyaltyEntry[]> {
    return this.scoped.orm.find({
      where: this.scoped.scopedWhere({ contactId }),
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  async earnedForPayment(paymentId: string): Promise<LoyaltyBalance | null> {
    const row = await this.scoped
      .scopedQuery('entry')
      .select('entry.contact_id', 'contactId')
      .addSelect('entry.points', 'points')
      .andWhere('entry.payment_id = :paymentId', { paymentId })
      .andWhere('entry.reason = :reason', { reason: LoyaltyReason.PAYMENT })
      .getRawOne<{ contactId: string; points: string }>();
    return row
      ? { contactId: row.contactId, points: Number(row.points) }
      : null;
  }

  async top(limit: number): Promise<LoyaltyBalance[]> {
    const rows = await this.scoped
      .scopedQuery('entry')
      .select('entry.contact_id', 'contactId')
      .addSelect('SUM(entry.points)', 'points')
      .groupBy('entry.contact_id')
      .having('SUM(entry.points) > 0')
      .orderBy('points', 'DESC')
      .limit(limit)
      .getRawMany<{ contactId: string; points: string }>();
    return rows.map(row => ({
      contactId: row.contactId,
      points: Number(row.points),
    }));
  }
}

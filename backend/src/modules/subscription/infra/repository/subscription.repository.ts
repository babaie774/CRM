import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Subscription } from '../../domain/entity';
import { SubscriptionStatus } from '../../domain/enum';
import { SubscriptionRepositoryPort } from '../../domain/interface';

/** Platform table: staff routes, the billing job and the tenant's own page use it. */
@Injectable()
export class SubscriptionRepository implements SubscriptionRepositoryPort {
  constructor(
    @InjectRepository(Subscription)
    private readonly orm: Repository<Subscription>
  ) {}

  findByTenant(tenantId: string): Promise<Subscription | null> {
    return this.orm.findOne({ where: { tenantId } });
  }

  findEndingBy(
    statuses: SubscriptionStatus[],
    date: string
  ): Promise<Subscription[]> {
    return this.orm
      .createQueryBuilder('subscription')
      .where('subscription.status IN (:...statuses)', { statuses })
      .andWhere(
        'COALESCE(subscription.current_period_end, subscription.trial_ends_at) <= :date',
        { date }
      )
      .getMany();
  }

  save(values: Partial<Subscription>): Promise<Subscription> {
    return this.orm.save(this.orm.create(values));
  }
}

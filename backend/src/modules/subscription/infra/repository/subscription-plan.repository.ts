import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { SubscriptionPlan } from '../../domain/entity';
import { SubscriptionPlanRepositoryPort } from '../../domain/interface';

@Injectable()
export class SubscriptionPlanRepository implements SubscriptionPlanRepositoryPort {
  constructor(
    @InjectRepository(SubscriptionPlan)
    private readonly orm: Repository<SubscriptionPlan>
  ) {}

  findAll(isActiveOnly: boolean): Promise<SubscriptionPlan[]> {
    return this.orm.find({
      where: isActiveOnly ? { isActive: true } : {},
      order: { monthlyPrice: 'ASC', name: 'ASC' },
    });
  }

  findById(id: string): Promise<SubscriptionPlan | null> {
    return this.orm.findOne({ where: { id } });
  }

  findByCode(code: string): Promise<SubscriptionPlan | null> {
    return this.orm.findOne({ where: { code } });
  }

  save(values: Partial<SubscriptionPlan>): Promise<SubscriptionPlan> {
    return this.orm.save(this.orm.create(values));
  }
}

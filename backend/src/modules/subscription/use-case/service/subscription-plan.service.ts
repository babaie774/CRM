import { PackageKey } from '@modules/base/auth/domain/enum';
import { AppException } from '@modules/base/error-monitoring/domain/exception';

import { Inject, Injectable } from '@nestjs/common';

import { SUBSCRIPTION_MESSAGES } from '../../domain/constant';
import { SubscriptionPlan } from '../../domain/entity';
import {
  SUBSCRIPTION_PLAN_REPOSITORY_TOKEN,
  SubscriptionPlanRepositoryPort,
} from '../../domain/interface';
import { CreatePlanRequestDto, UpdatePlanRequestDto } from '../dto';

const withCore = (packages: PackageKey[]): PackageKey[] =>
  Array.from(new Set([PackageKey.CORE, ...packages]));

/** Plans and prices the vendor sells (29.01). */
@Injectable()
export class SubscriptionPlanService {
  constructor(
    @Inject(SUBSCRIPTION_PLAN_REPOSITORY_TOKEN)
    private readonly plans: SubscriptionPlanRepositoryPort
  ) {}

  findAll(isActiveOnly: boolean): Promise<SubscriptionPlan[]> {
    return this.plans.findAll(isActiveOnly);
  }

  async getById(id: string): Promise<SubscriptionPlan> {
    const plan = await this.plans.findById(id);
    if (!plan)
      throw AppException.notFound(SUBSCRIPTION_MESSAGES.PLAN_NOT_FOUND);
    return plan;
  }

  async create(input: CreatePlanRequestDto): Promise<SubscriptionPlan> {
    if (await this.plans.findByCode(input.code)) {
      throw AppException.conflict(SUBSCRIPTION_MESSAGES.PLAN_CODE_TAKEN);
    }
    return this.plans.save({
      ...input,
      description: input.description?.trim() || null,
      packages: withCore(input.packages),
    });
  }

  async update(
    id: string,
    input: UpdatePlanRequestDto
  ): Promise<SubscriptionPlan> {
    const plan = await this.getById(id);
    if (input.code && input.code !== plan.code) {
      if (await this.plans.findByCode(input.code)) {
        throw AppException.conflict(SUBSCRIPTION_MESSAGES.PLAN_CODE_TAKEN);
      }
    }
    return this.plans.save({
      ...plan,
      ...input,
      description:
        input.description === undefined
          ? plan.description
          : input.description.trim() || null,
      packages: input.packages ? withCore(input.packages) : plan.packages,
    });
  }
}

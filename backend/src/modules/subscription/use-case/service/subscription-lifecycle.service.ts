import { AuditAction } from '@modules/base/audit/domain/enum';
import { AuditService } from '@modules/base/audit/use-case/service';
import { addDaysToDate, todayDateOnly } from '@modules/base/core/domain/util';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { TenantStatus } from '@modules/tenant/domain/enum';
import {
  TENANT_ADMIN_PORT,
  TenantAdminPort,
} from '@modules/tenant/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  DEFAULT_GRACE_DAYS,
  SUBSCRIPTION_AUDIT_ENTITY,
  SUBSCRIPTION_MESSAGES,
} from '../../domain/constant';
import { Subscription, SubscriptionPlan } from '../../domain/entity';
import { BillingPeriod, SubscriptionStatus } from '../../domain/enum';
import {
  SUBSCRIPTION_REPOSITORY_TOKEN,
  SubscriptionRepositoryPort,
} from '../../domain/interface';
import { accessEndOf, CoveredPeriod } from '../../domain/util';
import { UpdateCustomerSubscriptionRequestDto } from '../dto';

import { SubscriptionPlanService } from './subscription-plan.service';

const STOPPED_STATUSES = [
  SubscriptionStatus.SUSPENDED,
  SubscriptionStatus.CANCELLED,
];

/**
 * The state of a tenant's subscription and what it allows (29.02, 29.03,
 * 16.02, 16.12): every change here also updates the tenant's packages,
 * limits and the last day it may log in.
 */
@Injectable()
export class SubscriptionLifecycleService {
  constructor(
    @Inject(SUBSCRIPTION_REPOSITORY_TOKEN)
    private readonly subscriptions: SubscriptionRepositoryPort,
    @Inject(TENANT_ADMIN_PORT) private readonly tenants: TenantAdminPort,
    private readonly plans: SubscriptionPlanService,
    private readonly audit: AuditService
  ) {}

  findByTenant(tenantId: string): Promise<Subscription | null> {
    return this.subscriptions.findByTenant(tenantId);
  }

  findEndingBy(
    statuses: SubscriptionStatus[],
    date: string
  ): Promise<Subscription[]> {
    return this.subscriptions.findEndingBy(statuses, date);
  }

  async getByTenant(tenantId: string): Promise<Subscription> {
    const subscription = await this.subscriptions.findByTenant(tenantId);
    if (!subscription) {
      throw AppException.notFound(SUBSCRIPTION_MESSAGES.NO_SUBSCRIPTION);
    }
    return subscription;
  }

  startTrial(
    tenantId: string,
    plan: SubscriptionPlan,
    trialDays: number
  ): Promise<Subscription> {
    return this.subscriptions.save({
      tenantId,
      planId: plan.id,
      status: SubscriptionStatus.TRIAL,
      period: BillingPeriod.MONTHLY,
      trialEndsAt: addDaysToDate(todayDateOnly(), trialDays),
      currentPeriodEnd: null,
      graceDays: DEFAULT_GRACE_DAYS,
    });
  }

  /** Tenants made before billing get a subscription on their first invoice. */
  async getOrStart(
    tenantId: string,
    plan: SubscriptionPlan,
    period: BillingPeriod
  ): Promise<Subscription> {
    return (
      (await this.subscriptions.findByTenant(tenantId)) ??
      this.subscriptions.save({
        tenantId,
        planId: plan.id,
        status: SubscriptionStatus.ACTIVE,
        period,
        graceDays: DEFAULT_GRACE_DAYS,
      })
    );
  }

  /** A paid invoice: the new plan and period apply at once. */
  async activatePaid(
    subscription: Subscription,
    plan: SubscriptionPlan,
    period: BillingPeriod,
    covered: CoveredPeriod
  ): Promise<Subscription> {
    const saved = await this.subscriptions.save({
      ...subscription,
      planId: plan.id,
      period,
      status: SubscriptionStatus.ACTIVE,
      currentPeriodEnd: covered.end,
    });
    await this.applyPlan(saved.tenantId, plan);
    await this.syncAccess(saved);
    await this.record(saved);
    return saved;
  }

  async markPastDue(subscription: Subscription): Promise<void> {
    await this.subscriptions.save({
      ...subscription,
      status: SubscriptionStatus.PAST_DUE,
    });
  }

  async suspend(subscription: Subscription): Promise<void> {
    const saved = await this.subscriptions.save({
      ...subscription,
      status: SubscriptionStatus.SUSPENDED,
    });
    await this.syncAccess(saved);
  }

  async markReminded(subscription: Subscription, end: string): Promise<void> {
    await this.subscriptions.save({ ...subscription, remindedFor: end });
  }

  async setAutoRenew(
    tenantId: string,
    isAutoRenew: boolean
  ): Promise<Subscription> {
    const subscription = await this.getByTenant(tenantId);
    const saved = await this.subscriptions.save({
      ...subscription,
      isAutoRenew,
    });
    await this.record(saved);
    return saved;
  }

  /** Staff changes by hand (29.05): plan without invoice, dates, suspension. */
  async updateByStaff(
    tenantId: string,
    input: UpdateCustomerSubscriptionRequestDto
  ): Promise<Subscription> {
    const subscription = await this.getByTenant(tenantId);
    const plan = input.planId ? await this.plans.getById(input.planId) : null;
    const saved = await this.subscriptions.save({
      ...subscription,
      ...(plan ? { planId: plan.id } : {}),
      ...(input.period ? { period: input.period } : {}),
      ...(input.status ? { status: input.status } : {}),
      ...(input.currentPeriodEnd
        ? { currentPeriodEnd: input.currentPeriodEnd }
        : {}),
      ...(input.graceDays !== undefined ? { graceDays: input.graceDays } : {}),
      ...(input.isAutoRenew !== undefined
        ? { isAutoRenew: input.isAutoRenew }
        : {}),
    });
    if (plan) await this.applyPlan(tenantId, plan);
    await this.syncAccess(saved);
    await this.record(saved);
    return saved;
  }

  applyPlan(tenantId: string, plan: SubscriptionPlan): Promise<void> {
    return this.tenants.applyLimits(tenantId, {
      packages: plan.packages,
      maxUsers: plan.maxUsers,
      maxStorageMb: plan.maxStorageMb,
      maxSmsPerMonth: plan.maxSmsPerMonth,
    });
  }

  /** Suspended or cancelled tenants cannot log in; others until end plus grace. */
  async syncAccess(subscription: Subscription): Promise<void> {
    const isStopped = STOPPED_STATUSES.includes(subscription.status);
    await this.tenants.setAccess(
      subscription.tenantId,
      isStopped ? TenantStatus.SUSPENDED : TenantStatus.ACTIVE,
      accessEndOf(subscription)
    );
  }

  /** Before the grace days run out. */
  isInGrace(subscription: Subscription, today: string): boolean {
    const end = accessEndOf(subscription);
    return end !== null && end >= today;
  }

  private record(subscription: Subscription): Promise<void> {
    return this.audit.recordEvent({
      entityType: SUBSCRIPTION_AUDIT_ENTITY,
      entityId: subscription.id,
      action: AuditAction.UPDATE,
      tenantId: subscription.tenantId,
    });
  }
}

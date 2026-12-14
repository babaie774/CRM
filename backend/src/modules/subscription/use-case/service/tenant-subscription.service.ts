import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';

import {
  IssueInvoiceRequestDto,
  PlanResponseDto,
  SubscriptionInvoiceResponseDto,
  SubscriptionResponseDto,
  TenantSubscriptionResponseDto,
} from '../dto';

import { CustomerService } from './customer.service';
import { SubscriptionBillingService } from './subscription-billing.service';
import { SubscriptionLifecycleService } from './subscription-lifecycle.service';
import { SubscriptionPlanService } from './subscription-plan.service';
import {
  toInvoiceResponse,
  toSubscriptionResponse,
} from './subscription.mapper';

/** The business's own subscription page: plan, usage, invoices, first steps. */
@Injectable()
export class TenantSubscriptionService {
  constructor(
    private readonly customers: CustomerService,
    private readonly lifecycle: SubscriptionLifecycleService,
    private readonly billing: SubscriptionBillingService,
    private readonly plans: SubscriptionPlanService,
    private readonly context: RequestContextService
  ) {}

  async overview(): Promise<TenantSubscriptionResponseDto> {
    const tenantId = this.context.getTenantId();
    const [subscription, usage, invoices, onboarding, plans] =
      await Promise.all([
        this.lifecycle.findByTenant(tenantId),
        this.customers.usageOf(tenantId),
        this.customers.recentInvoices(tenantId),
        this.customers.onboardingOf(tenantId),
        this.plans.findAll(true),
      ]);
    const plan = subscription
      ? await this.plans.getById(subscription.planId)
      : null;
    return {
      subscription: subscription
        ? toSubscriptionResponse(subscription, plan?.name ?? null)
        : null,
      usage,
      invoices: invoices.items.map(toInvoiceResponse),
      onboarding,
      plans: plans.map(item => PlanResponseDto.fromEntity(item)),
      isOnlinePaymentReady: this.billing.isOnlinePaymentReady,
    };
  }

  async requestInvoice(
    input: IssueInvoiceRequestDto
  ): Promise<SubscriptionInvoiceResponseDto> {
    return toInvoiceResponse(
      await this.billing.issueForTenant(
        this.context.getTenantId(),
        input.planId,
        input.period
      )
    );
  }

  async setAutoRenew(isAutoRenew: boolean): Promise<SubscriptionResponseDto> {
    const subscription = await this.lifecycle.setAutoRenew(
      this.context.getTenantId(),
      isAutoRenew
    );
    const plan = await this.plans.getById(subscription.planId);
    return toSubscriptionResponse(subscription, plan.name);
  }
}

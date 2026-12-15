import { addDaysToDate, todayDateOnly } from '@modules/base/core/domain/util';
import {
  TENANT_ADMIN_PORT,
  TenantAdminPort,
} from '@modules/tenant/use-case/port';

import { Inject, Injectable, Logger } from '@nestjs/common';

import {
  RENEWAL_NOTICE_DAYS,
  SUBSCRIPTION_MESSAGES,
  TRIAL_REMINDER_DAYS,
} from '../../domain/constant';
import { Subscription, SubscriptionInvoice } from '../../domain/entity';
import { SubscriptionStatus } from '../../domain/enum';
import { fillText, priceOf, subscriptionEndOf } from '../../domain/util';

import { SubscriptionBillingService } from './subscription-billing.service';
import { SubscriptionLifecycleService } from './subscription-lifecycle.service';
import { SubscriptionPlanService } from './subscription-plan.service';
import { TenantAlertService } from './tenant-alert.service';

const SUBSCRIPTION_LINK = '/settings/subscription';
const MS_IN_DAY = 86_400_000;

const daysUntil = (date: string, today: string): number =>
  Math.round(
    (new Date(`${date}T12:00:00`).getTime() -
      new Date(`${today}T12:00:00`).getTime()) /
      MS_IN_DAY
  );

/**
 * The daily billing pass (worker): trial reminders (29.02), renewal
 * invoices, past due after the end and suspension after the grace days
 * (29.03).
 */
@Injectable()
export class SubscriptionRunService {
  private readonly logger = new Logger(SubscriptionRunService.name);

  constructor(
    @Inject(TENANT_ADMIN_PORT) private readonly tenants: TenantAdminPort,
    private readonly lifecycle: SubscriptionLifecycleService,
    private readonly billing: SubscriptionBillingService,
    private readonly plans: SubscriptionPlanService,
    private readonly alerts: TenantAlertService
  ) {}

  async runDaily(today: string = todayDateOnly()): Promise<void> {
    await this.remindTrials(today);
    await this.issueRenewals(today);
    await this.markEnded(today);
    await this.suspendAfterGrace(today);
  }

  private async remindTrials(today: string): Promise<void> {
    const ending = await this.lifecycle.findEndingBy(
      [SubscriptionStatus.TRIAL],
      addDaysToDate(today, TRIAL_REMINDER_DAYS)
    );
    for (const subscription of ending) {
      const end = subscription.trialEndsAt;
      if (!end || end < today || subscription.remindedFor === end) continue;
      await this.safely(subscription, async () => {
        const invoice = await this.issueSamePlan(subscription);
        const tenant = await this.tenantName(subscription.tenantId);
        await this.alerts.alert(subscription.tenantId, {
          sms: invoice
            ? fillText(SUBSCRIPTION_MESSAGES.SMS_TRIAL_ENDING, {
                business: tenant,
                days: String(daysUntil(end, today)),
                link: this.billing.payLink(invoice),
              })
            : undefined,
          title: SUBSCRIPTION_MESSAGES.NOTIFY_TRIAL_ENDING,
          link: SUBSCRIPTION_LINK,
        });
        await this.lifecycle.markReminded(subscription, end);
      });
    }
  }

  private async issueRenewals(today: string): Promise<void> {
    const ending = await this.lifecycle.findEndingBy(
      [SubscriptionStatus.ACTIVE],
      addDaysToDate(today, RENEWAL_NOTICE_DAYS)
    );
    for (const subscription of ending) {
      const end = subscription.currentPeriodEnd;
      const isDue =
        subscription.isAutoRenew &&
        end !== null &&
        end >= today &&
        subscription.remindedFor !== end;
      if (!isDue) continue;
      await this.safely(subscription, async () => {
        const invoice = await this.issueSamePlan(subscription);
        if (invoice) {
          const tenant = await this.tenantName(subscription.tenantId);
          await this.alerts.alert(subscription.tenantId, {
            sms: fillText(SUBSCRIPTION_MESSAGES.SMS_RENEWAL, {
              business: tenant,
              amount: invoice.amount.toLocaleString('fa-IR'),
              link: this.billing.payLink(invoice),
            }),
            title: SUBSCRIPTION_MESSAGES.NOTIFY_RENEWAL,
            link: SUBSCRIPTION_LINK,
          });
        }
        await this.lifecycle.markReminded(subscription, end);
      });
    }
  }

  private async markEnded(today: string): Promise<void> {
    const ended = await this.lifecycle.findEndingBy(
      [SubscriptionStatus.TRIAL, SubscriptionStatus.ACTIVE],
      addDaysToDate(today, -1)
    );
    for (const subscription of ended) {
      if (!subscriptionEndOf(subscription)) continue;
      await this.safely(subscription, () =>
        this.lifecycle.markPastDue(subscription)
      );
    }
  }

  private async suspendAfterGrace(today: string): Promise<void> {
    const pastDue = await this.lifecycle.findEndingBy(
      [SubscriptionStatus.PAST_DUE],
      addDaysToDate(today, -1)
    );
    for (const subscription of pastDue) {
      if (this.lifecycle.isInGrace(subscription, today)) continue;
      await this.safely(subscription, async () => {
        await this.lifecycle.suspend(subscription);
        const invoice = await this.issueSamePlan(subscription);
        const tenant = await this.tenantName(subscription.tenantId);
        if (invoice) {
          await this.alerts.alert(subscription.tenantId, {
            sms: fillText(SUBSCRIPTION_MESSAGES.SMS_SUSPENDED, {
              business: tenant,
              link: this.billing.payLink(invoice),
            }),
            title: SUBSCRIPTION_MESSAGES.NOTIFY_SUSPENDED,
            link: SUBSCRIPTION_LINK,
          });
        }
      });
    }
  }

  /** Free plans have no invoice. */
  private async issueSamePlan(
    subscription: Subscription
  ): Promise<SubscriptionInvoice | null> {
    const plan = await this.plans.getById(subscription.planId);
    if (priceOf(plan, subscription.period) <= 0) return null;
    return this.billing.issue(subscription, plan, subscription.period);
  }

  private async tenantName(tenantId: string): Promise<string> {
    return (await this.tenants.findSummary(tenantId))?.name ?? '';
  }

  private async safely(
    subscription: Subscription,
    work: () => Promise<void>
  ): Promise<void> {
    try {
      await work();
    } catch (error) {
      this.logger.error(
        `Billing step failed for tenant ${subscription.tenantId}`,
        error instanceof Error ? error.stack : String(error)
      );
    }
  }
}

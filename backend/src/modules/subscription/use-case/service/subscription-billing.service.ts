import { randomBytes } from 'node:crypto';

import { AuditAction } from '@modules/base/audit/domain/enum';
import { AuditService } from '@modules/base/audit/use-case/service';
import { ENVIRONMENT_CONFIG_KEY } from '@modules/base/core/domain/constant';
import { Environment } from '@modules/base/core/domain/interface';
import { todayDateOnly } from '@modules/base/core/domain/util';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page, PageRequest } from '@modules/base/repository/domain/interface';
import {
  TENANT_ADMIN_PORT,
  TenantAdminPort,
} from '@modules/tenant/use-case/port';

import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import {
  PAY_TOKEN_BYTES,
  PAYMENT_CALLBACK_OK,
  SUBSCRIPTION_AUDIT_ENTITY,
  SUBSCRIPTION_MESSAGES,
} from '../../domain/constant';
import {
  Subscription,
  SubscriptionInvoice,
  SubscriptionPlan,
} from '../../domain/entity';
import {
  BillingPeriod,
  SubscriptionInvoiceStatus,
  SubscriptionPaymentMethod,
} from '../../domain/enum';
import {
  PAYMENT_GATEWAY_PORT,
  PaymentGatewayPort,
  SUBSCRIPTION_INVOICE_REPOSITORY_TOKEN,
  SubscriptionInvoiceRepositoryPort,
} from '../../domain/interface';
import { coveredPeriod, priceOf } from '../../domain/util';
import {
  PaymentStartResponseDto,
  PublicInvoiceResponseDto,
  VerifyPaymentRequestDto,
} from '../dto';

import { SubscriptionLifecycleService } from './subscription-lifecycle.service';
import { SubscriptionPlanService } from './subscription-plan.service';
import { invoiceNumberOf } from './subscription.mapper';

interface Settlement {
  method: SubscriptionPaymentMethod;
  gatewayRef: string | null;
  note: string | null;
}

/**
 * Subscription invoices and their payment (29.03): online through the
 * gateway from a pay link that needs no login, or recorded by staff.
 */
@Injectable()
export class SubscriptionBillingService {
  private readonly webUrl: string;

  constructor(
    @Inject(SUBSCRIPTION_INVOICE_REPOSITORY_TOKEN)
    private readonly invoices: SubscriptionInvoiceRepositoryPort,
    @Inject(PAYMENT_GATEWAY_PORT) private readonly gateway: PaymentGatewayPort,
    @Inject(TENANT_ADMIN_PORT) private readonly tenants: TenantAdminPort,
    private readonly lifecycle: SubscriptionLifecycleService,
    private readonly plans: SubscriptionPlanService,
    private readonly audit: AuditService,
    config: ConfigService
  ) {
    this.webUrl = config
      .getOrThrow<Environment>(ENVIRONMENT_CONFIG_KEY)
      .app.webUrl.replace(/\/+$/, '');
  }

  get isOnlinePaymentReady(): boolean {
    return this.gateway.isConfigured();
  }

  payLink(invoice: SubscriptionInvoice): string {
    return `${this.webUrl}/pay/${invoice.payToken}`;
  }

  findForTenant(
    tenantId: string,
    page: PageRequest
  ): Promise<Page<SubscriptionInvoice>> {
    return this.invoices.findForTenant(tenantId, page);
  }

  /** One open invoice per subscription: a new one replaces an open one for another plan. */
  async issue(
    subscription: Subscription,
    plan: SubscriptionPlan,
    period: BillingPeriod
  ): Promise<SubscriptionInvoice> {
    const amount = priceOf(plan, period);
    if (amount <= 0) {
      throw AppException.badRequest(SUBSCRIPTION_MESSAGES.FREE_PLAN_NO_INVOICE);
    }
    const open = await this.invoices.findOpenForSubscription(subscription.id);
    if (open?.planId === plan.id && open.period === period) return open;
    if (open) {
      await this.invoices.save({
        ...open,
        status: SubscriptionInvoiceStatus.VOID,
      });
    }
    const invoice = await this.invoices.save({
      tenantId: subscription.tenantId,
      subscriptionId: subscription.id,
      planId: plan.id,
      planName: plan.name,
      period,
      amount,
      dueAt: todayDateOnly(),
      payToken: randomBytes(PAY_TOKEN_BYTES).toString('base64url'),
    });
    await this.record(invoice, AuditAction.CREATE);
    return invoice;
  }

  /** The owner picks a plan; tenants made before billing get a subscription here. */
  async issueForTenant(
    tenantId: string,
    planId: string,
    period: BillingPeriod
  ): Promise<SubscriptionInvoice> {
    const plan = await this.plans.getById(planId);
    const subscription = await this.lifecycle.getOrStart(
      tenantId,
      plan,
      period
    );
    return this.issue(subscription, plan, period);
  }

  async getPublic(token: string): Promise<PublicInvoiceResponseDto> {
    const invoice = await this.getByToken(token);
    const tenant = await this.tenants.findSummary(invoice.tenantId);
    return {
      number: invoiceNumberOf(invoice),
      businessName: tenant?.name ?? '',
      planName: invoice.planName,
      period: invoice.period,
      amount: invoice.amount,
      status: invoice.status,
      dueAt: invoice.dueAt,
      gatewayRef: invoice.gatewayRef,
      isOnlinePaymentReady: this.gateway.isConfigured(),
    };
  }

  async startPayment(token: string): Promise<PaymentStartResponseDto> {
    const invoice = await this.getOpenByToken(token);
    const tenant = await this.tenants.findSummary(invoice.tenantId);
    const started = await this.gateway.start({
      amount: invoice.amount,
      description:
        `${SUBSCRIPTION_MESSAGES.PLAN_DESCRIPTION} ${invoice.planName} ${tenant?.name ?? ''}`.trim(),
      callbackUrl: `${this.payLink(invoice)}/result`,
      mobile: tenant?.contactPhone ?? null,
    });
    await this.invoices.save({
      ...invoice,
      gatewayAuthority: started.authority,
    });
    return { redirectUrl: started.redirectUrl };
  }

  /** The gateway sends the payer back with Authority and Status; the server checks it. */
  async verifyPayment(
    token: string,
    input: VerifyPaymentRequestDto
  ): Promise<PublicInvoiceResponseDto> {
    const invoice = await this.getByToken(token);
    const isAttempt =
      invoice.status === SubscriptionInvoiceStatus.OPEN &&
      input.status === PAYMENT_CALLBACK_OK &&
      invoice.gatewayAuthority !== null &&
      invoice.gatewayAuthority === input.authority;
    if (isAttempt) {
      const result = await this.gateway.verify(input.authority, invoice.amount);
      if (result.isPaid) {
        await this.settle(invoice, {
          method: SubscriptionPaymentMethod.ONLINE,
          gatewayRef: result.refId,
          note: null,
        });
      }
    }
    return this.getPublic(token);
  }

  /** Staff record a card transfer or a deal by hand. */
  async settleByStaff(id: string, note: string): Promise<SubscriptionInvoice> {
    const invoice = await this.getOpen(id);
    await this.settle(invoice, {
      method: SubscriptionPaymentMethod.MANUAL,
      gatewayRef: null,
      note: note.trim(),
    });
    return this.getById(id);
  }

  async voidByStaff(id: string): Promise<SubscriptionInvoice> {
    const invoice = await this.getOpen(id);
    const saved = await this.invoices.save({
      ...invoice,
      status: SubscriptionInvoiceStatus.VOID,
    });
    await this.record(saved, AuditAction.DELETE);
    return saved;
  }

  async getById(id: string): Promise<SubscriptionInvoice> {
    const invoice = await this.invoices.findById(id);
    if (!invoice) {
      throw AppException.notFound(SUBSCRIPTION_MESSAGES.INVOICE_NOT_FOUND);
    }
    return invoice;
  }

  private async settle(
    invoice: SubscriptionInvoice,
    settlement: Settlement
  ): Promise<void> {
    const subscription = await this.lifecycle.getByTenant(invoice.tenantId);
    const covered = coveredPeriod(
      subscription,
      invoice.planId,
      invoice.period,
      todayDateOnly()
    );
    const isFirst = await this.invoices.markPaid(invoice.id, {
      ...settlement,
      paidAt: new Date(),
      periodStart: covered.start,
      periodEnd: covered.end,
    });
    if (!isFirst) return;
    const plan = await this.plans.getById(invoice.planId);
    await this.lifecycle.activatePaid(
      subscription,
      plan,
      invoice.period,
      covered
    );
    await this.record(invoice, AuditAction.UPDATE);
  }

  private async getOpen(id: string): Promise<SubscriptionInvoice> {
    const invoice = await this.getById(id);
    if (invoice.status !== SubscriptionInvoiceStatus.OPEN) {
      throw AppException.badRequest(SUBSCRIPTION_MESSAGES.INVOICE_NOT_OPEN);
    }
    return invoice;
  }

  private async getByToken(token: string): Promise<SubscriptionInvoice> {
    const invoice = await this.invoices.findByToken(token);
    if (!invoice) {
      throw AppException.notFound(SUBSCRIPTION_MESSAGES.INVOICE_NOT_FOUND);
    }
    return invoice;
  }

  private async getOpenByToken(token: string): Promise<SubscriptionInvoice> {
    const invoice = await this.getByToken(token);
    if (invoice.status !== SubscriptionInvoiceStatus.OPEN) {
      throw AppException.badRequest(SUBSCRIPTION_MESSAGES.INVOICE_NOT_OPEN);
    }
    return invoice;
  }

  private record(
    invoice: SubscriptionInvoice,
    action: AuditAction
  ): Promise<void> {
    return this.audit.recordEvent({
      entityType: SUBSCRIPTION_AUDIT_ENTITY,
      entityId: invoice.id,
      action,
      tenantId: invoice.tenantId,
    });
  }
}

import {
  BYTES_IN_MEGABYTE,
  INVOICE_NUMBER_PREFIX,
} from '../../domain/constant';
import { Subscription, SubscriptionInvoice } from '../../domain/entity';
import { OnboardingStep } from '../../domain/enum';
import { CustomerRow } from '../../domain/interface';
import { accessEndOf } from '../../domain/util';
import {
  CustomerListItemResponseDto,
  OnboardingStepResponseDto,
  SubscriptionInvoiceResponseDto,
  SubscriptionResponseDto,
  UsageResponseDto,
} from '../dto';

const MEGABYTE_DECIMALS = 10;

export const invoiceNumberOf = (invoice: SubscriptionInvoice): string =>
  `${INVOICE_NUMBER_PREFIX}${invoice.number}`;

export const toSubscriptionResponse = (
  subscription: Subscription,
  planName: string | null
): SubscriptionResponseDto => ({
  id: subscription.id,
  planId: subscription.planId,
  planName,
  status: subscription.status,
  period: subscription.period,
  trialEndsAt: subscription.trialEndsAt,
  currentPeriodEnd: subscription.currentPeriodEnd,
  accessEndsAt: accessEndOf(subscription),
  isAutoRenew: subscription.isAutoRenew,
  graceDays: subscription.graceDays,
});

export const toInvoiceResponse = (
  invoice: SubscriptionInvoice
): SubscriptionInvoiceResponseDto => ({
  id: invoice.id,
  number: invoiceNumberOf(invoice),
  planName: invoice.planName,
  period: invoice.period,
  amount: invoice.amount,
  status: invoice.status,
  dueAt: invoice.dueAt,
  periodStart: invoice.periodStart,
  periodEnd: invoice.periodEnd,
  method: invoice.method,
  paidAt: invoice.paidAt?.toISOString() ?? null,
  gatewayRef: invoice.gatewayRef,
  note: invoice.note,
  payToken: invoice.payToken,
  createdAt: invoice.createdAt.toISOString(),
});

export const toUsageResponse = (row: CustomerRow): UsageResponseDto => ({
  activeUsers: row.activeUsers,
  maxUsers: row.maxUsers,
  storageMb:
    Math.round((row.storageBytes / BYTES_IN_MEGABYTE) * MEGABYTE_DECIMALS) /
    MEGABYTE_DECIMALS,
  maxStorageMb: row.maxStorageMb,
  smsThisMonth: row.smsThisMonth,
  maxSmsPerMonth: row.maxSmsPerMonth,
  lastLoginAt: row.lastLoginAt?.toISOString() ?? null,
});

export const toOnboarding = (
  done: OnboardingStep[]
): OnboardingStepResponseDto[] =>
  Object.values(OnboardingStep).map(step => ({
    step,
    isDone: done.includes(step),
  }));

export const toCustomerItem = (
  row: CustomerRow
): CustomerListItemResponseDto => ({
  tenantId: row.tenantId,
  name: row.name,
  slug: row.slug,
  tenantStatus: row.tenantStatus,
  contactPhone: row.contactPhone,
  createdAt: row.createdAt.toISOString(),
  subscriptionStatus: row.subscriptionStatus,
  planName: row.planName,
  endsAt: row.endsAt,
  openInvoices: row.openInvoices,
  risk: row.risk,
  usage: toUsageResponse(row),
});

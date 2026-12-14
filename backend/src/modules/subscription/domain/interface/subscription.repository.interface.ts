import { Page, PageRequest } from '@modules/base/repository/domain/interface';

import { Subscription, SubscriptionInvoice, SubscriptionPlan } from '../entity';
import { SubscriptionStatus } from '../enum';

export interface SubscriptionPlanRepositoryPort {
  findAll(isActiveOnly: boolean): Promise<SubscriptionPlan[]>;
  findById(id: string): Promise<SubscriptionPlan | null>;
  findByCode(code: string): Promise<SubscriptionPlan | null>;
  save(values: Partial<SubscriptionPlan>): Promise<SubscriptionPlan>;
}

export const SUBSCRIPTION_PLAN_REPOSITORY_TOKEN = Symbol(
  'SUBSCRIPTION_PLAN_REPOSITORY_TOKEN'
);

export interface SubscriptionRepositoryPort {
  findByTenant(tenantId: string): Promise<Subscription | null>;
  /** Subscriptions in these states whose trial or period ends on or before a date. */
  findEndingBy(
    statuses: SubscriptionStatus[],
    date: string
  ): Promise<Subscription[]>;
  save(values: Partial<Subscription>): Promise<Subscription>;
}

export const SUBSCRIPTION_REPOSITORY_TOKEN = Symbol(
  'SUBSCRIPTION_REPOSITORY_TOKEN'
);

export interface SubscriptionInvoiceRepositoryPort {
  findById(id: string): Promise<SubscriptionInvoice | null>;
  findByToken(token: string): Promise<SubscriptionInvoice | null>;
  findForTenant(
    tenantId: string,
    page: PageRequest
  ): Promise<Page<SubscriptionInvoice>>;
  findOpenForSubscription(
    subscriptionId: string
  ): Promise<SubscriptionInvoice | null>;
  save(values: Partial<SubscriptionInvoice>): Promise<SubscriptionInvoice>;
  /** Moves an open invoice to paid once; false when another request was first. */
  markPaid(id: string, values: Partial<SubscriptionInvoice>): Promise<boolean>;
}

export const SUBSCRIPTION_INVOICE_REPOSITORY_TOKEN = Symbol(
  'SUBSCRIPTION_INVOICE_REPOSITORY_TOKEN'
);

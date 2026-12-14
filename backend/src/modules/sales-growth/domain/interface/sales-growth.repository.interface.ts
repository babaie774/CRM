import {
  Page,
  PageRequest,
  TenantStorePort,
} from '@modules/base/repository/domain/interface';

import {
  CommissionEntry,
  DiscountCode,
  DiscountRedemption,
  LoyaltyEntry,
  SalesGrowthSettings,
} from '../entity';
import { CommissionStatus, DiscountStatus } from '../enum';

import {
  DealFacts,
  LoyaltyBalance,
  PaidInvoiceFacts,
  PaymentFacts,
} from './sales-growth.types';

export interface SalesGrowthSettingsRepositoryPort {
  find(): Promise<SalesGrowthSettings | null>;
  upsert(values: Partial<SalesGrowthSettings>): Promise<SalesGrowthSettings>;
}

export interface DiscountCodeRepositoryPort {
  findPage(
    filter: { status?: DiscountStatus },
    page: PageRequest
  ): Promise<Page<DiscountCode>>;
  findById(id: string): Promise<DiscountCode | null>;
  findByCode(code: string): Promise<DiscountCode | null>;
  create(values: Partial<DiscountCode>): Promise<DiscountCode>;
  save(row: DiscountCode): Promise<DiscountCode>;
  /** Adds one use if the quota allows; false when it is used up. */
  takeUse(id: string): Promise<boolean>;
  addRedemption(
    values: Partial<DiscountRedemption>
  ): Promise<DiscountRedemption>;
}

export interface CommissionFilter {
  status?: CommissionStatus;
  userId?: string;
}

export interface CommissionRepositoryPort {
  findPage(
    filter: CommissionFilter,
    page: PageRequest
  ): Promise<Page<CommissionEntry>>;
  findById(id: string): Promise<CommissionEntry | null>;
  create(values: Partial<CommissionEntry>): Promise<CommissionEntry>;
  /** Inserts the owner line once per deal; false when it was there already. */
  createOwnerLine(values: Partial<CommissionEntry>): Promise<boolean>;
  save(row: CommissionEntry): Promise<CommissionEntry>;
}

export interface LoyaltyRepositoryPort {
  /** False when a line for the same payment and reason exists. */
  add(values: Partial<LoyaltyEntry>): Promise<boolean>;
  balance(contactId: string): Promise<number>;
  history(contactId: string, limit: number): Promise<LoyaltyEntry[]>;
  /** Points a receipt earned and whose they are; null when none. */
  earnedForPayment(paymentId: string): Promise<LoyaltyBalance | null>;
  top(limit: number): Promise<LoyaltyBalance[]>;
}

/** Read-only SQL over deal and payment rows of the tenant. */
export interface GrowthQueryRepositoryPort {
  findDeal(dealId: string): Promise<DealFacts | null>;
  findPayment(paymentId: string): Promise<PaymentFacts | null>;
  /** Invoices this payment left fully paid (25.07). */
  findPaidInvoicesOf(paymentId: string): Promise<PaidInvoiceFacts[]>;
}

export type UpsellStorePort = TenantStorePort;
export const UPSELL_STORE_PORT = Symbol('UPSELL_STORE_PORT');

export const SALES_GROWTH_SETTINGS_REPOSITORY_TOKEN = Symbol(
  'SALES_GROWTH_SETTINGS_REPOSITORY_TOKEN'
);
export const DISCOUNT_CODE_REPOSITORY_TOKEN = Symbol(
  'DISCOUNT_CODE_REPOSITORY_TOKEN'
);
export const COMMISSION_REPOSITORY_TOKEN = Symbol(
  'COMMISSION_REPOSITORY_TOKEN'
);
export const LOYALTY_REPOSITORY_TOKEN = Symbol('LOYALTY_REPOSITORY_TOKEN');
export const GROWTH_QUERY_REPOSITORY_TOKEN = Symbol(
  'GROWTH_QUERY_REPOSITORY_TOKEN'
);

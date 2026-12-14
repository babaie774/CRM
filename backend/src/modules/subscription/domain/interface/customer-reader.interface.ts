import { Page, PageRequest } from '@modules/base/repository/domain/interface';

import { ChurnRisk, OnboardingStep, SubscriptionStatus } from '../enum';

export interface TenantUsage {
  activeUsers: number;
  storageBytes: number;
  smsThisMonth: number;
  lastLoginAt: Date | null;
}

export interface CustomerRow extends TenantUsage {
  tenantId: string;
  name: string;
  slug: string;
  tenantStatus: string;
  contactPhone: string | null;
  createdAt: Date;
  maxUsers: number;
  maxStorageMb: number;
  maxSmsPerMonth: number;
  subscriptionStatus: SubscriptionStatus | null;
  planName: string | null;
  endsAt: string | null;
  openInvoices: number;
  risk: ChurnRisk;
}

export interface CustomerFilter {
  search?: string;
  status?: SubscriptionStatus;
  risk?: ChurnRisk;
}

/**
 * Read-only SQL across tenants for the vendor panel (29.04, 29.05). Only
 * platform staff routes and the tenant's own subscription page use it.
 */
export interface CustomerReaderPort {
  findPage(
    filter: CustomerFilter,
    monthStart: Date,
    page: PageRequest
  ): Promise<Page<CustomerRow>>;
  findOne(tenantId: string, monthStart: Date): Promise<CustomerRow | null>;
  findDoneSteps(tenantId: string): Promise<OnboardingStep[]>;
}

export const CUSTOMER_READER_TOKEN = Symbol('CUSTOMER_READER_TOKEN');

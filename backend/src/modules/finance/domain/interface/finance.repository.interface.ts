import { Page, PageRequest } from '@modules/base/repository/domain/interface';

import {
  FinanceSettings,
  PayLink,
  RecurringContract,
  TaxSubmission,
} from '../entity';
import { ContractStatus, TaxSubmissionStatus } from '../enum';

import { TaxBridgeEndpoint } from './tax.interface';

export interface FinanceSettingsRepositoryPort {
  find(): Promise<FinanceSettings | null>;
  /** With the bridge token, for the tax gateway only. */
  findTaxEndpoint(): Promise<TaxBridgeEndpoint | null>;
  save(values: Partial<FinanceSettings>): Promise<FinanceSettings>;
  /** Takes the next tax serial atomically. */
  nextTaxSerial(): Promise<number>;
}

export interface PayLinkRepositoryPort {
  findForInvoice(invoiceId: string): Promise<PayLink[]>;
  findById(id: string): Promise<PayLink | null>;
  create(values: Partial<PayLink>): Promise<PayLink>;
  save(link: PayLink): Promise<PayLink>;
}

/** Public pay pages name no tenant: the token finds the link. */
export interface PublicPayLinkRepositoryPort {
  findByToken(token: string): Promise<PayLink | null>;
  findSettingsOf(tenantId: string): Promise<FinanceSettings | null>;
  /** Marks paid only if still open; false when another request won. */
  markPaid(id: string, values: Partial<PayLink>): Promise<boolean>;
  save(link: PayLink): Promise<PayLink>;
}

export interface ContractFilter {
  status?: ContractStatus;
  contactId?: string;
  search?: string;
}

export interface ContractRepositoryPort {
  findPage(
    filter: ContractFilter,
    page: PageRequest
  ): Promise<Page<RecurringContract>>;
  findById(id: string): Promise<RecurringContract | null>;
  findDue(today: string, limit: number): Promise<RecurringContract[]>;
  create(values: Partial<RecurringContract>): Promise<RecurringContract>;
  save(contract: RecurringContract): Promise<RecurringContract>;
}

export interface TaxSubmissionFilter {
  status?: TaxSubmissionStatus;
  invoiceId?: string;
}

export interface TaxSubmissionRepositoryPort {
  findPage(
    filter: TaxSubmissionFilter,
    page: PageRequest
  ): Promise<Page<TaxSubmission>>;
  findById(id: string): Promise<TaxSubmission | null>;
  findForInvoice(invoiceId: string): Promise<TaxSubmission[]>;
  findPending(limit: number): Promise<TaxSubmission[]>;
  create(values: Partial<TaxSubmission>): Promise<TaxSubmission>;
  save(submission: TaxSubmission): Promise<TaxSubmission>;
}

/** Cross-tenant lookups for the worker. */
export interface FinanceTenantRepositoryPort {
  findTenantsWithDueContracts(today: string): Promise<string[]>;
  findTenantsWithPendingTax(): Promise<string[]>;
}

export const FINANCE_SETTINGS_REPOSITORY_TOKEN = Symbol(
  'FINANCE_SETTINGS_REPOSITORY_TOKEN'
);
export const PAY_LINK_REPOSITORY_TOKEN = Symbol('PAY_LINK_REPOSITORY_TOKEN');
export const PUBLIC_PAY_LINK_REPOSITORY_TOKEN = Symbol(
  'PUBLIC_PAY_LINK_REPOSITORY_TOKEN'
);
export const CONTRACT_REPOSITORY_TOKEN = Symbol('CONTRACT_REPOSITORY_TOKEN');
export const TAX_SUBMISSION_REPOSITORY_TOKEN = Symbol(
  'TAX_SUBMISSION_REPOSITORY_TOKEN'
);
export const FINANCE_TENANT_REPOSITORY_TOKEN = Symbol(
  'FINANCE_TENANT_REPOSITORY_TOKEN'
);

import { Page, PageRequest } from '@modules/base/repository/domain/interface';

import {
  AccountingConnection,
  AccountingMapping,
  AccountingSyncItem,
} from '../entity';
import {
  AccountingDirection,
  AccountingDocumentType,
  AccountingMappingKind,
  AccountingProvider,
  AccountingSyncStatus,
} from '../enum';

import {
  AccountingDocument,
  AccountingEndpoint,
  AccountingSendResult,
  ExternalBalance,
  ExternalSettlement,
} from './accounting-document.interface';

export interface AccountingConnectionRepositoryPort {
  find(): Promise<AccountingConnection | null>;
  /** With the API token, for the connector only. */
  findEndpoint(): Promise<AccountingEndpoint | null>;
  save(
    connection: Partial<AccountingConnection>
  ): Promise<AccountingConnection>;
}

/** Cross-tenant lookups for the audit listener and the worker. */
export interface AccountingTenantRepositoryPort {
  isActive(tenantId: string): Promise<boolean>;
  /** Tenants whose payments the accounting software owns, on an API connection. */
  findPullableTenants(): Promise<string[]>;
}

export interface AccountingMappingFilter {
  kind?: AccountingMappingKind;
}

export interface AccountingMappingRepositoryPort {
  findAll(filter: AccountingMappingFilter): Promise<AccountingMapping[]>;
  findById(id: string): Promise<AccountingMapping | null>;
  upsert(values: Partial<AccountingMapping>): Promise<AccountingMapping>;
  softDelete(id: string): Promise<void>;
}

export interface AccountingSyncFilter {
  status?: AccountingSyncStatus;
  direction?: AccountingDirection;
  documentType?: AccountingDocumentType;
  invoiceId?: string;
}

export interface AccountingSyncItemRepositoryPort {
  findPage(
    filter: AccountingSyncFilter,
    page: PageRequest
  ): Promise<Page<AccountingSyncItem>>;
  findById(id: string): Promise<AccountingSyncItem | null>;
  findByKey(idempotencyKey: string): Promise<AccountingSyncItem | null>;
  findByExternalRef(
    documentType: AccountingDocumentType,
    externalRef: string
  ): Promise<AccountingSyncItem | null>;
  findByStatus(
    status: AccountingSyncStatus,
    limit: number
  ): Promise<AccountingSyncItem[]>;
  /** Sent invoice documents of these invoices, for the reconciliation. */
  findSentInvoices(): Promise<AccountingSyncItem[]>;
  countByStatus(): Promise<Record<string, number>>;
  save(item: Partial<AccountingSyncItem>): Promise<AccountingSyncItem>;
  markMany(ids: string[], values: Partial<AccountingSyncItem>): Promise<void>;
}

/** One adapter per kind of accounting software (26.01). */
export interface AccountingConnectorPort {
  readonly provider: AccountingProvider;
  send(
    endpoint: AccountingEndpoint,
    document: AccountingDocument
  ): Promise<AccountingSendResult>;
  pullSettlements(
    endpoint: AccountingEndpoint,
    since: Date | null
  ): Promise<ExternalSettlement[]>;
  pullBalances(endpoint: AccountingEndpoint): Promise<ExternalBalance[]>;
}

export const ACCOUNTING_CONNECTION_REPOSITORY_TOKEN = Symbol(
  'ACCOUNTING_CONNECTION_REPOSITORY_TOKEN'
);
export const ACCOUNTING_TENANT_REPOSITORY_TOKEN = Symbol(
  'ACCOUNTING_TENANT_REPOSITORY_TOKEN'
);
export const ACCOUNTING_MAPPING_REPOSITORY_TOKEN = Symbol(
  'ACCOUNTING_MAPPING_REPOSITORY_TOKEN'
);
export const ACCOUNTING_SYNC_ITEM_REPOSITORY_TOKEN = Symbol(
  'ACCOUNTING_SYNC_ITEM_REPOSITORY_TOKEN'
);
export const ACCOUNTING_CONNECTORS_TOKEN = Symbol(
  'ACCOUNTING_CONNECTORS_TOKEN'
);

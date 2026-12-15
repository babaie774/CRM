import { useMutation, useQueryClient } from '@tanstack/react-query';

import { ApiError } from '../http/api-error';
import { apiDownload, apiGet, apiPage, apiSend } from '../http/request';
import { INVOICES_AREA } from '../invoices/invoices.api';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';
import { COMMON_TEXT } from '@/shared/constants/common-text';

export type AccountingProvider = 'http_json' | 'file';
export type AccountingCurrency = 'IRR' | 'IRT';
export type AccountingRounding = 'half_up' | 'down' | 'up';
export type AccountingOwner = 'crm' | 'accounting';
export type AccountingMappingKind =
  | 'counterparty'
  | 'product'
  | 'revenue_account'
  | 'cost_center'
  | 'tax_code'
  | 'ledger_account';
/** Ready-made setup and file layout of a known package (26.11). */
export type AccountingPreset = 'generic' | 'sepidar' | 'hamkaran' | 'mahak';
export type AccountingDocumentType =
  'invoice' | 'credit_note' | 'receipt' | 'settlement';
export type AccountingDirection = 'outbound' | 'inbound';
export type AccountingSyncStatus =
  | 'pending'
  | 'sent'
  | 'awaiting_export'
  | 'exported'
  | 'failed'
  | 'applied'
  | 'unmatched'
  | 'ignored';

export interface AccountingOwnership {
  counterparty: AccountingOwner;
  product: AccountingOwner;
  payment: AccountingOwner;
}

export interface AccountingConnection {
  id: string;
  name: string;
  provider: AccountingProvider;
  isActive: boolean;
  baseUrl: string | null;
  hasToken: boolean;
  currency: AccountingCurrency;
  rounding: AccountingRounding;
  preset: AccountingPreset;
  ownership: AccountingOwnership;
  settlementsPulledAt: string | null;
  lastReconciledAt: string | null;
}

export interface SaveAccountingConnectionInput {
  name: string;
  provider: AccountingProvider;
  isActive: boolean;
  baseUrl: string | null;
  /** Left out keeps the saved token; an empty string removes it. */
  apiToken?: string;
  currency: AccountingCurrency;
  rounding: AccountingRounding;
  ownership: AccountingOwnership;
}

export interface AccountingMapping {
  id: string;
  kind: AccountingMappingKind;
  localKey: string;
  externalCode: string;
  label: string | null;
}

export interface SaveAccountingMappingInput {
  kind: AccountingMappingKind;
  localKey: string;
  externalCode: string;
  label?: string;
}

export interface AccountingSyncItem {
  id: string;
  direction: AccountingDirection;
  documentType: AccountingDocumentType;
  idempotencyKey: string;
  status: AccountingSyncStatus;
  recordId: string | null;
  invoiceId: string | null;
  externalRef: string | null;
  payload: Record<string, unknown>;
  error: string | null;
  attempts: number;
  processedAt: string | null;
  createdAt: string;
}

export interface AccountingItemFilter {
  status?: AccountingSyncStatus;
  direction?: AccountingDirection;
  page: number;
}

export interface AccountingImportResult {
  applied: number;
  unmatched: number;
  failed: number;
  duplicates: number;
  invalid: number;
}

export interface ReconcileRow {
  invoiceId: string | null;
  invoiceNumber: number | null;
  externalRef: string | null;
  crmBalance: number | null;
  accountingBalance: number | null;
  difference: number;
}

export interface ReconcileResult {
  checked: number;
  matched: number;
  mismatches: ReconcileRow[];
}

export const ACCOUNTING_AREA = 'accounting';
const PAGE_LIMIT = 20;

const useAccountingMutation = <TInput, TResult>(
  mutationFn: (input: TInput) => Promise<TResult>
) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => invalidateAreas(client, [ACCOUNTING_AREA, INVOICES_AREA]),
  });
};

export const useAccountingConnectionQuery = () =>
  useTenantQuery([ACCOUNTING_AREA, 'connection'], () =>
    apiGet<AccountingConnection | null>('/accounting/connection')
  );

export const useSaveAccountingConnectionMutation = () =>
  useAccountingMutation((input: SaveAccountingConnectionInput) =>
    apiSend<AccountingConnection>('PUT', '/accounting/connection', input)
  );

export const useAccountingMappingsQuery = () =>
  useTenantQuery([ACCOUNTING_AREA, 'mappings'], () =>
    apiGet<AccountingMapping[]>('/accounting/mappings')
  );

export const useSaveAccountingMappingMutation = () =>
  useAccountingMutation((input: SaveAccountingMappingInput) =>
    apiSend<AccountingMapping>('POST', '/accounting/mappings', input)
  );

export const useDeleteAccountingMappingMutation = () =>
  useAccountingMutation((id: string) =>
    apiSend<null>('DELETE', `/accounting/mappings/${id}`)
  );

export const useAccountingItemsQuery = (filter: AccountingItemFilter) =>
  useTenantQuery([ACCOUNTING_AREA, 'items', filter], () =>
    apiPage<AccountingSyncItem>('/accounting/items', {
      ...filter,
      limit: PAGE_LIMIT,
    })
  );

export const useAccountingSummaryQuery = () =>
  useTenantQuery([ACCOUNTING_AREA, 'summary'], () =>
    apiGet<{ counts: Partial<Record<AccountingSyncStatus, number>> }>(
      '/accounting/items/summary'
    )
  );

export const useRetryAccountingItemMutation = () =>
  useAccountingMutation((id: string) =>
    apiSend<AccountingSyncItem>('POST', `/accounting/items/${id}/retry`)
  );

const INVOICE_NOT_FOUND_CODE = 'INVOICE_NOT_FOUND';
const NOT_FOUND = 404;

/** People know the invoice number, so the match looks the invoice up by it. */
const matchSettlement = async (input: {
  id: string;
  invoiceNumber: number;
}): Promise<AccountingSyncItem> => {
  const page = await apiPage<{ id: string }>('/invoices', {
    kind: 'invoice',
    number: input.invoiceNumber,
    limit: 1,
  });
  const invoice = page.items[0];
  if (!invoice)
    throw new ApiError(
      COMMON_TEXT.INVOICE_NUMBER_NOT_FOUND,
      NOT_FOUND,
      INVOICE_NOT_FOUND_CODE
    );
  return apiSend<AccountingSyncItem>(
    'POST',
    `/accounting/items/${input.id}/match`,
    { invoiceId: invoice.id }
  );
};

export const useMatchSettlementMutation = () =>
  useAccountingMutation(matchSettlement);

/** Marks the waiting documents as exported, so the file is the only copy. */
export const useExportAccountingMutation = () =>
  useAccountingMutation((layout: AccountingPreset) =>
    apiDownload(`/accounting/export?layout=${layout}`)
  );

export interface ApplyAccountingPresetResult {
  preset: AccountingPreset;
  addedMappings: number;
}

/** Picks the package's file layout and saves its starting account codes. */
export const useApplyAccountingPresetMutation = () =>
  useAccountingMutation((preset: AccountingPreset) =>
    apiSend<ApplyAccountingPresetResult>('POST', '/accounting/presets', {
      preset,
    })
  );

export const useImportSettlementsMutation = () =>
  useAccountingMutation((csv: string) =>
    apiSend<AccountingImportResult>('POST', '/accounting/settlements/import', {
      csv,
    })
  );

export const usePullSettlementsMutation = () =>
  useAccountingMutation(() =>
    apiSend<null>('POST', '/accounting/settlements/pull')
  );

/** Without a CSV, an API connection pulls the balances itself. */
export const useReconcileMutation = () =>
  useAccountingMutation((csv: string | undefined) =>
    apiSend<ReconcileResult>('POST', '/accounting/reconcile', { csv })
  );

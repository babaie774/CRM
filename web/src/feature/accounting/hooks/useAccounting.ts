'use client';

import { useState } from 'react';

import {
  useAccountingConnectionQuery,
  useAccountingItemsQuery,
  useAccountingMappingsQuery,
  useAccountingSummaryQuery,
  useApplyAccountingPresetMutation,
  useDeleteAccountingMappingMutation,
  useExportAccountingMutation,
  useImportSettlementsMutation,
  useMatchSettlementMutation,
  usePullSettlementsMutation,
  useReconcileMutation,
  useRetryAccountingItemMutation,
  useSaveAccountingConnectionMutation,
  useSaveAccountingMappingMutation,
  type AccountingDirection,
  type AccountingPreset,
  type AccountingSyncStatus,
  type SaveAccountingConnectionInput,
  type SaveAccountingMappingInput,
} from '@/api';

const exportFileName = (layout: string) => `accounting-${layout}.csv`;

export function useAccountingConnection() {
  const query = useAccountingConnectionQuery();
  const save = useSaveAccountingConnectionMutation();
  return {
    connection: query.data ?? null,
    isLoading: query.isPending,
    hasError: query.isError,
    isSaving: save.isPending,
    saveError: save.error?.message,
    isSaved: save.isSuccess,
    save: (input: SaveAccountingConnectionInput) => save.mutate(input),
  };
}

export function useAccountingMappings() {
  const query = useAccountingMappingsQuery();
  const save = useSaveAccountingMappingMutation();
  const remove = useDeleteAccountingMappingMutation();
  return {
    mappings: query.data ?? [],
    isLoading: query.isPending,
    hasError: query.isError,
    isSaving: save.isPending,
    saveError: save.error?.message ?? remove.error?.message,
    save: (input: SaveAccountingMappingInput, onDone: () => void) =>
      save.mutate(input, { onSuccess: onDone }),
    removingId: remove.isPending ? (remove.variables ?? null) : null,
    remove: (id: string) => remove.mutate(id),
  };
}

export function useAccountingItems() {
  const [status, setStatus] = useState<AccountingSyncStatus | undefined>();
  const [direction, setDirection] = useState<AccountingDirection | undefined>();
  const [page, setPage] = useState(1);
  const items = useAccountingItemsQuery({ status, direction, page });
  const summary = useAccountingSummaryQuery();
  const retry = useRetryAccountingItemMutation();
  const match = useMatchSettlementMutation();
  return {
    status,
    setStatus: (next: AccountingSyncStatus | undefined) => {
      setStatus(next);
      setPage(1);
    },
    direction,
    setDirection: (next: AccountingDirection | undefined) => {
      setDirection(next);
      setPage(1);
    },
    page,
    setPage,
    result: items.data,
    counts: summary.data?.counts ?? {},
    isLoading: items.isPending,
    hasError: items.isError,
    retryingId: retry.isPending ? (retry.variables ?? null) : null,
    retryError: retry.error?.message,
    retry: (id: string) => retry.mutate(id),
    isMatching: match.isPending,
    matchError: match.error?.message,
    resetMatch: match.reset,
    match: (id: string, invoiceNumber: number, onDone: () => void) =>
      match.mutate({ id, invoiceNumber }, { onSuccess: onDone }),
  };
}

const saveFile = (blob: Blob, name: string) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
};

export function useAccountingExchange(layout: AccountingPreset) {
  const exporter = useExportAccountingMutation();
  const importer = useImportSettlementsMutation();
  const pull = usePullSettlementsMutation();
  const reconcile = useReconcileMutation();
  return {
    isExporting: exporter.isPending,
    exportError: exporter.error?.message,
    exportFile: () =>
      exporter.mutate(layout, {
        onSuccess: blob => saveFile(blob, exportFileName(layout)),
      }),
    isImporting: importer.isPending,
    importError: importer.error?.message,
    importResult: importer.data,
    importCsv: (csv: string) => importer.mutate(csv),
    isPulling: pull.isPending,
    pullError: pull.error?.message,
    isPullQueued: pull.isSuccess,
    pull: () => pull.mutate(undefined),
    isReconciling: reconcile.isPending,
    reconcileError: reconcile.error?.message,
    reconcileResult: reconcile.data,
    reconcile: (csv?: string) => reconcile.mutate(csv),
  };
}

/** Ready-made setup for Sepidar, Hamkaran or Mahak (26.11). */
export function useAccountingPreset(current: AccountingPreset) {
  const apply = useApplyAccountingPresetMutation();
  const [preset, setPreset] = useState<AccountingPreset>(current);
  return {
    preset,
    setPreset,
    isApplying: apply.isPending,
    error: apply.error?.message,
    result: apply.data ?? null,
    apply: () => apply.mutate(preset),
  };
}

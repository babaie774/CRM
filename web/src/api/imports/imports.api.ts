import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiPage, apiSend } from '../http/request';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

export type ImportSource = 'didar' | 'payamgostar' | 'excel' | 'other';
export type ImportJobStatus = 'uploading' | 'checked' | 'running' | 'done';
export type ImportMoneyUnit = 'toman' | 'rial';
export type ImportFieldKind =
  | 'text'
  | 'phone'
  | 'email'
  | 'money'
  | 'number'
  | 'date';
export type ImportProblemKind =
  | 'required'
  | 'phone'
  | 'email'
  | 'number'
  | 'date'
  | 'too_long';

export interface ImportField {
  key: string;
  kind: ImportFieldKind;
  isRequired: boolean;
  aliases: string[];
}

export interface ImportTarget {
  key: string;
  fields: ImportField[];
}

export interface ImportPresets {
  sources: ImportSource[];
  targets: ImportTarget[];
  maxRows: number;
  uploadChunk: number;
}

export interface ImportRowProblem {
  row: number;
  field: string;
  problem: ImportProblemKind;
}

export interface ImportSkippedRow {
  row: number;
  reason: string;
}

export interface ImportJob {
  id: string;
  source: ImportSource;
  target: string;
  fileName: string;
  status: ImportJobStatus;
  header: string[];
  mapping: Record<string, number | null>;
  moneyUnit: ImportMoneyUnit;
  isDuplicateAllowed: boolean;
  totalRows: number;
  validRows: number;
  doneRows: number;
  problemCount: number;
  problems: ImportRowProblem[];
  createdCount: number;
  skippedCount: number;
  skipped: ImportSkippedRow[];
  preview: { row: number; values: Partial<Record<string, string>> }[];
  createdAt: string;
  finishedAt: string | null;
}

export interface ImportReport {
  problems: ImportRowProblem[];
  skipped: ImportSkippedRow[];
  problemCount: number;
}

export interface CreateImportInput {
  source: ImportSource;
  target: string;
  fileName: string;
  header: string[];
  mapping?: Record<string, number | null>;
  moneyUnit: ImportMoneyUnit;
  isDuplicateAllowed?: boolean;
}

const IMPORTS_AREA = 'imports';
const PAGE_LIMIT = 10;
/** A finished import adds records to these screens. */
const IMPORT_TOUCHES = [
  IMPORTS_AREA,
  'contacts',
  'deals',
  'invoices',
  'activities',
];

export const useImportPresetsQuery = () =>
  useTenantQuery([IMPORTS_AREA, 'presets'], () =>
    apiGet<ImportPresets>('/imports/presets')
  );

export const useImportJobsQuery = (page: number) =>
  useTenantQuery([IMPORTS_AREA, 'list', page], () =>
    apiPage<ImportJob>('/imports', { page, limit: PAGE_LIMIT })
  );

/** Plain calls: the wizard runs them in a loop, one part at a time. */
export const importApi = {
  create: (input: CreateImportInput) =>
    apiSend<ImportJob>('POST', '/imports', input),
  addRows: (id: string, rows: string[][]) =>
    apiSend<ImportJob>('POST', `/imports/${id}/rows`, { rows }),
  check: (id: string) => apiSend<ImportJob>('POST', `/imports/${id}/check`),
  applyNext: (id: string) =>
    apiSend<ImportJob>('POST', `/imports/${id}/apply`),
  report: (id: string) => apiGet<ImportReport>(`/imports/${id}/report`),
};

export const useRefreshImports = () => {
  const client = useQueryClient();
  return () => invalidateAreas(client, IMPORT_TOUCHES);
};

export const useDeleteImportMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiSend<null>('DELETE', `/imports/${id}`),
    onSuccess: () => invalidateAreas(client, [IMPORTS_AREA]),
  });
};

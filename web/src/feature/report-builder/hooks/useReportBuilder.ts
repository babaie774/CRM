'use client';

import {
  type ReportSource,
  useCustomReportQuery,
  useCustomReportsQuery,
  useDeleteMetricMutation,
  useDeleteReportMutation,
  useMetricValueQuery,
  useMetricsQuery,
  usePreviewReportMutation,
  useReportSourcesQuery,
  useRunReportQuery,
  useSaveMetricMutation,
  useSaveReportMutation,
} from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';
import { useUserOptions } from '@/shared/hooks/useUserOptions';
import { formatNumber } from '@/shared/utils/format';
import {
  CSV_TYPE,
  saveFile,
  toCsv,
  toXlsx,
  XLSX_TYPE,
} from '@/shared/utils/table-export';

import { FIELD_LABELS, VALUE_LABELS } from '../constants/report-builder-text';
import { exportTable, fileName } from '../utils/report-table';

export const fieldLabel = (key: string): string => FIELD_LABELS[key] ?? key;

/** Saved reports of the organization (13.14). */
export function useCustomReports() {
  const list = useCustomReportsQuery();
  return {
    reports: list.data ?? [],
    isLoading: list.isPending,
    hasError: list.isError,
    remove: mutationState(useDeleteReportMutation()),
  };
}

/** The builder: sources, the saved report when editing, preview and save. */
export function useReportEditor(id: string | null) {
  const sources = useReportSourcesQuery();
  const report = useCustomReportQuery(id);
  const preview = usePreviewReportMutation();
  return {
    sources: sources.data ?? [],
    report: report.data ?? null,
    isLoading: sources.isPending || (Boolean(id) && report.isPending),
    hasError: sources.isError || report.isError,
    users: useUserOptions(),
    preview: {
      run: preview.data ?? null,
      isBusy: preview.isPending,
      error: preview.error?.message,
      start: preview.mutate,
    },
    save: mutationState(useSaveReportMutation()),
  };
}

export type ReportEditorState = ReturnType<typeof useReportEditor>;

/** Words for the stored codes of each field of a source. */
export const valueLabels = (
  source: ReportSource | undefined
): Record<string, Record<string, string>> =>
  (source ? VALUE_LABELS[source] : undefined) ?? {};

/** One saved report, run now, with its files (13.15). */
export function useReportRun(id: string) {
  const report = useCustomReportQuery(id);
  const run = useRunReportQuery(id);
  const name = report.data?.name ?? '';
  const values = valueLabels(report.data?.source);
  const table = () =>
    run.data ? exportTable(run.data, fieldLabel, values) : [];
  return {
    report: report.data ?? null,
    values,
    run: run.data ?? null,
    isLoading: report.isPending || run.isPending,
    hasError: report.isError || run.isError,
    error: run.error?.message,
    refresh: () => void run.refetch(),
    isRefreshing: run.isFetching,
    rowCount: formatNumber(run.data?.rows.length ?? 0),
    downloadExcel: () =>
      saveFile(fileName(name, 'xlsx'), toXlsx(name, table()), XLSX_TYPE),
    downloadCsv: () =>
      saveFile(fileName(name, 'csv'), toCsv(table()), CSV_TYPE),
    print: () => window.print(),
  };
}

/** Saved metric definitions with their value for a date range (13.16). */
export function useMetricsPage() {
  const sources = useReportSourcesQuery();
  const metrics = useMetricsQuery();
  return {
    sources: sources.data ?? [],
    metrics: metrics.data ?? [],
    isLoading: sources.isPending || metrics.isPending,
    hasError: sources.isError || metrics.isError,
    users: useUserOptions(),
    save: mutationState(useSaveMetricMutation()),
    remove: mutationState(useDeleteMetricMutation()),
  };
}

export type MetricsPageState = ReturnType<typeof useMetricsPage>;

export function useMetricValue(
  id: string,
  range: { from: string | null; to: string | null }
) {
  const value = useMetricValueQuery(id, range);
  return {
    value: value.data?.value ?? null,
    isLoading: value.isPending,
    error: value.error?.message,
  };
}

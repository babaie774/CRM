import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiSend } from '../http/request';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

/** Reports a manager builds without code (13.14–13.16). */
export type ReportSource =
  | 'contacts'
  | 'invoices'
  | 'activities'
  | 'tickets'
  | 'tasks'
  | 'deals'
  | 'leads';
export type FieldKind =
  'text' | 'number' | 'money' | 'date' | 'bool' | 'user' | 'tags';
export type FilterOp =
  | 'eq'
  | 'neq'
  | 'contains'
  | 'gt'
  | 'gte'
  | 'lt'
  | 'lte'
  | 'last_days'
  | 'empty'
  | 'not_empty'
  | 'has';
export type ReportMeasure = 'count' | 'sum' | 'avg';
export type ScheduleFrequency = 'none' | 'daily' | 'weekly' | 'monthly';

export interface SourceField {
  key: string;
  kind: FieldKind;
  ops: FilterOp[];
}

export interface ReportSourceInfo {
  key: ReportSource;
  fields: SourceField[];
}

export interface BuilderFilter {
  field: string;
  op: FilterOp;
  value: string | null;
}

export interface ReportShape {
  source: ReportSource;
  columns: string[];
  filters: BuilderFilter[];
  groupBy: string | null;
  measure: ReportMeasure;
  measureField: string | null;
}

export interface ReportInput extends ReportShape {
  name: string;
  description: string | null;
  frequency: ScheduleFrequency;
  recipientUserIds: string[];
}

export interface CustomReport extends ReportInput {
  id: string;
  lastSentAt: string | null;
  updatedAt: string;
}

export interface ReportRun {
  columns: { key: string; kind: FieldKind }[];
  rows: unknown[][];
  isTruncated: boolean;
}

export interface MetricInput {
  name: string;
  description: string | null;
  source: ReportSource;
  filters: BuilderFilter[];
  measure: ReportMeasure;
  measureField: string | null;
  dateField: string | null;
}

export interface MetricDefinition extends MetricInput {
  id: string;
  updatedAt: string;
}

export const REPORT_BUILDER_AREA = 'report-builder';

export const useReportSourcesQuery = () =>
  useTenantQuery([REPORT_BUILDER_AREA, 'sources'], () =>
    apiGet<ReportSourceInfo[]>('/report-builder/sources')
  );

export const useCustomReportsQuery = () =>
  useTenantQuery([REPORT_BUILDER_AREA, 'reports'], () =>
    apiGet<CustomReport[]>('/report-builder/reports')
  );

export const useCustomReportQuery = (id: string | null) =>
  useTenantQuery(
    [REPORT_BUILDER_AREA, 'report', id ?? ''],
    () => apiGet<CustomReport>(`/report-builder/reports/${id}`),
    { isEnabled: Boolean(id) }
  );

export const useRunReportQuery = (id: string) =>
  useTenantQuery([REPORT_BUILDER_AREA, 'run', id], () =>
    apiGet<ReportRun>(`/report-builder/reports/${id}/run`)
  );

export const useMetricsQuery = () =>
  useTenantQuery([REPORT_BUILDER_AREA, 'metrics'], () =>
    apiGet<MetricDefinition[]>('/report-builder/metrics')
  );

export const useMetricValueQuery = (
  id: string,
  range: { from: string | null; to: string | null }
) =>
  useTenantQuery(
    [REPORT_BUILDER_AREA, 'metric-value', id, range.from ?? '', range.to ?? ''],
    () =>
      apiGet<{ value: number }>(`/report-builder/metrics/${id}/value`, {
        from: range.from ?? undefined,
        to: range.to ?? undefined,
      })
  );

/** A trial run of a shape that is not saved yet. */
export const usePreviewReportMutation = () =>
  useMutation({
    mutationFn: (shape: ReportShape) =>
      apiSend<ReportRun>('POST', '/report-builder/preview', shape),
  });

const useReportMutation = <TInput, TResult>(
  send: (input: TInput) => Promise<TResult>
) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: send,
    onSuccess: () => invalidateAreas(client, [REPORT_BUILDER_AREA]),
  });
};

export const useSaveReportMutation = () =>
  useReportMutation((input: { id: string | null; body: ReportInput }) =>
    input.id
      ? apiSend<CustomReport>(
          'PUT',
          `/report-builder/reports/${input.id}`,
          input.body
        )
      : apiSend<CustomReport>('POST', '/report-builder/reports', input.body)
  );

export const useDeleteReportMutation = () =>
  useReportMutation((id: string) =>
    apiSend<null>('DELETE', `/report-builder/reports/${id}`)
  );

export const useSaveMetricMutation = () =>
  useReportMutation((input: { id: string | null; body: MetricInput }) =>
    input.id
      ? apiSend<MetricDefinition>(
          'PUT',
          `/report-builder/metrics/${input.id}`,
          input.body
        )
      : apiSend<MetricDefinition>('POST', '/report-builder/metrics', input.body)
  );

export const useDeleteMetricMutation = () =>
  useReportMutation((id: string) =>
    apiSend<null>('DELETE', `/report-builder/metrics/${id}`)
  );

'use client';

import { useState } from 'react';

import { NUMERIC_KINDS } from '../constants/report-builder-text';

import type {
  BuilderFilter,
  CustomReport,
  ReportInput,
  ReportMeasure,
  ReportShape,
  ReportSource,
  ReportSourceInfo,
  ScheduleFrequency,
} from './types';

const blank = (source: ReportSource): ReportInput => ({
  name: '',
  description: null,
  source,
  columns: [],
  filters: [],
  groupBy: null,
  measure: 'count',
  measureField: null,
  frequency: 'none',
  recipientUserIds: [],
});

/** The editable shape of one report; a new source starts it over. */
export function useReportForm(
  report: CustomReport | null,
  sources: ReportSourceInfo[]
) {
  const [values, setValues] = useState<ReportInput>(() =>
    report ? { ...report } : blank(sources[0]?.key ?? 'contacts')
  );
  const source = sources.find(item => item.key === values.source);
  const fields = source?.fields ?? [];
  const set = (change: Partial<ReportInput>) =>
    setValues(current => ({ ...current, ...change }));

  const shape: ReportShape = {
    source: values.source,
    columns: values.columns,
    filters: values.filters,
    groupBy: values.groupBy,
    measure: values.measure,
    measureField: values.measure === 'count' ? null : values.measureField,
  };

  return {
    values,
    fields,
    numericFields: fields.filter(field => NUMERIC_KINDS.includes(field.kind)),
    shape,
    isReady: Boolean(values.groupBy) || values.columns.length > 0,
    setName: (name: string) => set({ name }),
    setDescription: (text: string) => set({ description: text || null }),
    setSource: (next: ReportSource) =>
      setValues(current => ({
        ...blank(next),
        name: current.name,
        description: current.description,
      })),
    toggleColumn: (key: string) =>
      set({
        columns: values.columns.includes(key)
          ? values.columns.filter(item => item !== key)
          : [...values.columns, key],
      }),
    setFilters: (filters: BuilderFilter[]) => set({ filters }),
    setGroupBy: (key: string) => set({ groupBy: key || null }),
    setMeasure: (measure: ReportMeasure) =>
      set({
        measure,
        measureField:
          measure === 'count'
            ? null
            : (values.measureField ??
              fields.find(field => NUMERIC_KINDS.includes(field.kind))?.key ??
              null),
      }),
    setMeasureField: (key: string) => set({ measureField: key || null }),
    setFrequency: (frequency: ScheduleFrequency) => set({ frequency }),
    toggleRecipient: (id: string) =>
      set({
        recipientUserIds: values.recipientUserIds.includes(id)
          ? values.recipientUserIds.filter(item => item !== id)
          : [...values.recipientUserIds, id],
      }),
    input: (): ReportInput => ({
      ...values,
      ...shape,
      name: values.name.trim(),
    }),
  };
}

export type ReportFormState = ReturnType<typeof useReportForm>;

'use client';

import { DataTable } from '@/shared/components/base/DataTable';
import { EmptyState } from '@/shared/components/base/StateViews';
import { COMMON_TEXT } from '@/shared/constants/common-text';
import { formatDate, formatNumber, formatTomans } from '@/shared/utils/format';

import {
  BUILDER_TEXT as TEXT,
  ROW_LIMIT,
} from '../constants/report-builder-text';
import { fieldLabel } from '../hooks/useReportBuilder';
import type { ReportRun } from '../hooks/types';
import { cellText, type CellFormat } from '../utils/report-table';

export function ResultTable({
  run,
  caption,
  values,
}: {
  run: ReportRun;
  caption: string;
  values: Record<string, Record<string, string>>;
}) {
  const format: CellFormat = {
    money: formatTomans,
    date: formatDate,
    number: formatNumber,
    yes: TEXT.YES,
    no: TEXT.NO,
    none: TEXT.NONE,
    list: COMMON_TEXT.LIST_SEPARATOR,
  };
  if (run.rows.length === 0) return <EmptyState text={TEXT.NO_ROWS} />;
  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs text-muted">
        {TEXT.ROWS(formatNumber(run.rows.length))}
      </p>
      {run.isTruncated ? (
        <p role="status" className="text-sm text-danger">
          {TEXT.TRUNCATED(formatNumber(ROW_LIMIT))}
        </p>
      ) : null}
      <DataTable
        caption={caption}
        heads={run.columns.map(column => fieldLabel(column.key))}
        rows={run.rows.map((row, index) => ({
          key: String(index),
          cells: row.map((value, at) =>
            cellText(
              value,
              run.columns[at]?.kind ?? 'text',
              format,
              values[run.columns[at]?.key ?? '']
            )
          ),
        }))}
      />
    </div>
  );
}

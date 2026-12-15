'use client';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { DataTable } from '@/shared/components/base/DataTable';
import { Pagination } from '@/shared/components/base/Pagination';
import { Panel } from '@/shared/components/base/Panel';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatDateTime, formatNumber } from '@/shared/utils/format';

import {
  IMPORT_TEXT as TEXT,
  RESULT_TEXT,
  SOURCE_LABELS,
  STATUS_LABELS,
  TARGET_LABELS,
} from '../constants/import-text';
import { useImportHistory } from '../hooks/useImportHistory';

export function ImportHistory() {
  const history = useImportHistory();
  const body = () => {
    if (history.isLoading) return <LoadingRows />;
    if (history.error) return <ErrorNote text={history.error} />;
    if (!history.items.length) return <EmptyState text={TEXT.HISTORY_EMPTY} />;
    return (
      <>
        <DataTable
          caption={TEXT.HISTORY}
          heads={[
            TEXT.FILE_NAME,
            TEXT.SOURCE,
            TEXT.TARGET,
            TEXT.STATUS,
            TEXT.RESULT,
            TEXT.DATE,
            TEXT.REMOVE,
          ]}
          rows={history.items.map(job => ({
            key: job.id,
            cells: [
              job.fileName,
              SOURCE_LABELS[job.source],
              TARGET_LABELS[job.target] ?? job.target,
              <Chip
                key="status"
                label={STATUS_LABELS[job.status]}
                tone={job.status === 'done' ? 'good' : 'warn'}
              />,
              RESULT_TEXT(
                formatNumber(job.createdCount),
                formatNumber(job.skippedCount + job.problemCount)
              ),
              formatDateTime(job.createdAt),
              <Button
                key="remove"
                variant="ghost"
                aria-label={`${TEXT.REMOVE}: ${job.fileName}`}
                isBusy={history.removingId === job.id}
                onClick={() => history.remove(job.id)}
              >
                {TEXT.REMOVE}
              </Button>,
            ],
          }))}
        />
        <Pagination
          page={history.page}
          limit={history.limit}
          total={history.total}
          onChange={history.setPage}
        />
      </>
    );
  };
  return <Panel title={TEXT.HISTORY}>{body()}</Panel>;
}

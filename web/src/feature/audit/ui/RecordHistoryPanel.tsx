'use client';

import { Panel } from '@/shared/components/base/Panel';
import { Pagination } from '@/shared/components/base/Pagination';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';
import { formatDateTime } from '@/shared/utils/format';

import {
  ACTION_LABELS,
  AUDIT_TEXT as TEXT,
  CHANGE_LINE,
  FIELD_LABELS,
} from '../constants/audit-text';
import { useRecordHistory, type AuditEntry } from '../hooks/useRecordHistory';

const VALUE_LIMIT = 80;

const shown = (value: string | null): string => {
  if (value === null || value === '' || value === '[]') return TEXT.EMPTY_VALUE;
  return value.length > VALUE_LIMIT ? `${value.slice(0, VALUE_LIMIT)}…` : value;
};

const describe = (entry: AuditEntry): string =>
  entry.fieldName
    ? CHANGE_LINE(
        FIELD_LABELS[entry.fieldName] ?? entry.fieldName,
        shown(entry.oldValue),
        shown(entry.newValue)
      )
    : ACTION_LABELS[entry.action];

/** Who changed what on this record and when (01.11). */
export function RecordHistoryPanel({
  entityType,
  entityId,
}: {
  entityType: string;
  entityId: string;
}) {
  const history = useRecordHistory(entityType, entityId);
  return (
    <Panel title={TEXT.HISTORY}>
      {history.isLoading ? <LoadingRows /> : null}
      {history.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
      {!history.isLoading && history.entries.length === 0 ? (
        <p className="text-sm text-muted">{TEXT.EMPTY}</p>
      ) : null}
      <ol className="flex flex-col gap-3 text-sm">
        {history.entries.map(entry => (
          <li key={entry.id} className="flex flex-col gap-1">
            <span className="break-words">{describe(entry)}</span>
            <span className="text-xs text-muted">
              {`${history.userName(entry.actorUserId) ?? TEXT.SYSTEM} · ${formatDateTime(entry.createdAt)}`}
            </span>
          </li>
        ))}
      </ol>
      {history.total > history.limit ? (
        <div className="mt-3">
          <Pagination
            page={history.page}
            limit={history.limit}
            total={history.total}
            onChange={history.setPage}
          />
        </div>
      ) : null}
    </Panel>
  );
}

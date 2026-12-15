import { COMMON_TEXT } from '@/shared/constants/common-text';
import type { LeadHistoryEntry, LeadStatus } from '../hooks/types';
import { Panel } from '@/shared/components/base/Panel';
import { EmptyState } from '@/shared/components/base/StateViews';
import { formatDateTime } from '@/shared/utils/format';

import {
  LEAD_DETAIL_TEXT,
  LEAD_HISTORY_LABELS,
  LEAD_STATUS_LABELS,
} from '../constants/leads-text';

const isStatus = (value: string): value is LeadStatus =>
  value in LEAD_STATUS_LABELS;

const show = (value: string | null): string =>
  value === null
    ? LEAD_DETAIL_TEXT.NONE
    : isStatus(value)
      ? LEAD_STATUS_LABELS[value]
      : value;

export function LeadHistory({ entries }: { entries: LeadHistoryEntry[] }) {
  return (
    <Panel title={LEAD_DETAIL_TEXT.HISTORY}>
      {entries.length === 0 ? (
        <EmptyState text={LEAD_DETAIL_TEXT.NO_HISTORY} />
      ) : (
        <ol className="flex flex-col gap-3">
          {entries.map(entry => (
            <li key={entry.id} className="border-s-2 border-line ps-3 text-sm">
              <p className="font-bold">
                {LEAD_HISTORY_LABELS[entry.kind]}
                {entry.kind === 'created'
                  ? ''
                  : `: ${show(entry.fromValue)} ${COMMON_TEXT.ARROW_TO} ${show(entry.toValue)}`}
              </p>
              {entry.note ? <p>{entry.note}</p> : null}
              <p className="text-xs text-muted">
                {`${entry.actorName ?? LEAD_DETAIL_TEXT.SYSTEM} · ${formatDateTime(entry.createdAt)}`}
              </p>
            </li>
          ))}
        </ol>
      )}
    </Panel>
  );
}

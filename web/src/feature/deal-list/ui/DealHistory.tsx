import { Panel } from '@/shared/components/base/Panel';
import { formatDateTime, formatNumber } from '@/shared/utils/format';

import {
  DEAL_TEXT as TEXT,
  HISTORY_ACTION_LABELS,
} from '../constants/deal-list-text';
import type { DealHistoryEntry } from '../hooks/types';

/** Each stage the deal entered, how long it stayed and who moved it (05.08). */
export function DealHistory({ entries }: { entries: DealHistoryEntry[] }) {
  return (
    <Panel title={TEXT.HISTORY}>
      {entries.length === 0 ? (
        <p className="text-sm text-muted">{TEXT.HISTORY_EMPTY}</p>
      ) : (
        <ol className="flex flex-col gap-3 text-sm">
          {entries.map(entry => (
            <li key={entry.id} className="border-s-2 border-line ps-3">
              <p className="font-bold">
                {HISTORY_ACTION_LABELS[entry.action]}
                {entry.toStageName
                  ? ` · ${TEXT.HISTORY_STAGE(entry.fromStageName ?? TEXT.NONE, entry.toStageName)}`
                  : ''}
              </p>
              {entry.daysInStage !== null ? (
                <p className="text-muted">
                  {TEXT.HISTORY_DAYS(formatNumber(entry.daysInStage))}
                </p>
              ) : null}
              {entry.reason ? <p>{entry.reason}</p> : null}
              <p className="text-xs text-muted">
                {[entry.actorName, formatDateTime(entry.createdAt)]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </li>
          ))}
        </ol>
      )}
    </Panel>
  );
}

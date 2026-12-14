import { Panel } from '@/shared/components/base/Panel';
import { COMMON_TEXT } from '@/shared/constants/common-text';
import { formatDateTime } from '@/shared/utils/format';

import { CHEQUE_TEXT as TEXT, STATUS_LABELS } from '../constants/cheque-text';
import type { ChequeEvent } from '../hooks/types';

export function ChequeHistory({ events }: { events: ChequeEvent[] }) {
  return (
    <Panel title={TEXT.HISTORY}>
      <ol className="flex flex-col gap-3 text-sm">
        {events.map(event => (
          <li key={event.id} className="flex flex-col gap-0.5">
            <span className="font-bold">
              {event.fromStatus
                ? `${STATUS_LABELS[event.fromStatus]} ${COMMON_TEXT.ARROW_TO} ${STATUS_LABELS[event.toStatus]}`
                : `${TEXT.REGISTERED}: ${STATUS_LABELS[event.toStatus]}`}
            </span>
            <span className="text-xs text-muted">
              {formatDateTime(event.at)}
            </span>
            {event.note ? <span>{event.note}</span> : null}
          </li>
        ))}
      </ol>
    </Panel>
  );
}

'use client';

import { Chip } from '@/shared/components/base/Chip';
import { Panel } from '@/shared/components/base/Panel';
import { Pagination } from '@/shared/components/base/Pagination';

import { formatDateTime } from '@/shared/utils/format';

import {
  ACCOUNT_TEXT as TEXT,
  SECURITY_ACTION_LABELS,
} from '../constants/security-text';
import type { AuditEntry, PageResult } from '../hooks/types';

interface SecurityLogPanelProps {
  log: PageResult<AuditEntry> | undefined;
  page: number;
  onPage: (page: number) => void;
  userName: (id: string | null) => string | null;
}

/** Sign-ins, failed sign-ins, sign-outs and exports, for managers (12.08). */
export function SecurityLogPanel(props: SecurityLogPanelProps) {
  const items = props.log?.items ?? [];
  return (
    <Panel title={TEXT.LOG}>
      <p className="mb-3 text-xs text-muted">{TEXT.LOG_HINT}</p>
      {props.log && items.length === 0 ? (
        <p className="text-sm text-muted">{TEXT.LOG_EMPTY}</p>
      ) : null}
      <ul className="flex flex-col divide-y divide-line">
        {items.map(entry => (
          <li
            key={entry.id}
            className="flex flex-wrap items-center gap-2 py-2 text-sm"
          >
            <Chip
              label={SECURITY_ACTION_LABELS[entry.action] ?? entry.action}
              tone={entry.action === 'login_failed' ? 'bad' : 'neutral'}
            />
            <span className="font-bold">
              {props.userName(entry.actorUserId) ??
                props.userName(entry.entityId) ??
                TEXT.UNKNOWN_USER}
            </span>
            <span className="text-xs text-muted">
              {[entry.ipAddress, formatDateTime(entry.createdAt)]
                .filter(Boolean)
                .join(' · ')}
            </span>
          </li>
        ))}
      </ul>
      {props.log ? (
        <Pagination
          page={props.page}
          limit={props.log.limit}
          total={props.log.total}
          onChange={props.onPage}
        />
      ) : null}
    </Panel>
  );
}

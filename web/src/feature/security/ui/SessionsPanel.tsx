'use client';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { Panel } from '@/shared/components/base/Panel';
import type { MutationState } from '@/shared/hooks/mutation-state';
import { formatDateTime } from '@/shared/utils/format';

import { ACCOUNT_TEXT as TEXT } from '../constants/security-text';
import type { UserSession } from '../hooks/types';

interface SessionsPanelProps {
  sessions: UserSession[];
  revoke: MutationState<string, null>;
}

/** Where I am signed in, with a way to sign a device out (12.10). */
export function SessionsPanel({ sessions, revoke }: SessionsPanelProps) {
  return (
    <Panel title={TEXT.SESSIONS}>
      <p className="mb-3 text-xs text-muted">{TEXT.SESSIONS_HINT}</p>
      <ul className="flex flex-col divide-y divide-line">
        {sessions.map(item => (
          <li
            key={item.id}
            className="flex flex-wrap items-center justify-between gap-3 py-2 text-sm"
          >
            <span className="flex min-w-0 flex-col gap-1">
              <span className="flex flex-wrap items-center gap-2 break-words">
                {item.userAgent ?? TEXT.UNKNOWN_DEVICE}
                {item.isCurrent ? (
                  <Chip label={TEXT.THIS_DEVICE} tone="good" />
                ) : null}
              </span>
              <span className="text-xs text-muted">
                {[
                  item.ipAddress,
                  TEXT.SIGNED_IN(formatDateTime(item.createdAt)),
                  TEXT.LAST_USED(formatDateTime(item.lastUsedAt)),
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </span>
            </span>
            {item.isCurrent ? null : (
              <Button
                variant="secondary"
                isBusy={revoke.isBusy}
                onClick={() => revoke.run(item.id)}
              >
                {TEXT.REVOKE}
              </Button>
            )}
          </li>
        ))}
      </ul>
      {revoke.error ? (
        <p role="alert" className="mt-2 text-sm text-danger">
          {revoke.error}
        </p>
      ) : null}
    </Panel>
  );
}

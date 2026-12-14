'use client';

import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatDateTime } from '@/shared/utils/format';

import { PORTAL_ACCOUNTS_TEXT } from '../constants/portal-accounts-text';
import { usePortalAccountSessions } from '../hooks/usePortalAccounts';

export function PortalSessionsList({ accountId }: { accountId: string }) {
  const state = usePortalAccountSessions(accountId);
  if (state.isLoading) return <LoadingRows />;
  if (state.hasError)
    return <ErrorNote text={PORTAL_ACCOUNTS_TEXT.LOAD_ERROR} />;
  if (state.sessions.length === 0)
    return <EmptyState text={PORTAL_ACCOUNTS_TEXT.NO_SESSIONS} />;
  return (
    <ul className="divide-y divide-line text-sm">
      {state.sessions.map(session => (
        <li key={session.id} className="py-2">
          <p dir="ltr" className="truncate text-end text-xs">
            {session.userAgent ?? PORTAL_ACCOUNTS_TEXT.UNKNOWN_DEVICE}
          </p>
          <p className="text-xs text-muted">
            {PORTAL_ACCOUNTS_TEXT.LAST_USED}:{' '}
            {formatDateTime(session.lastUsedAt)}
            {session.ipAddress ? ` · ${session.ipAddress}` : ''}
          </p>
        </li>
      ))}
    </ul>
  );
}

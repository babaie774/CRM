'use client';

import { Button } from '@/shared/components/base/Button';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';
import { formatDateTime } from '@/shared/utils/format';

import { PORTAL_TEXT } from '../constants/portal-text';
import { usePortalSessions } from '../hooks/usePortalHome';

export function PortalSessions() {
  const state = usePortalSessions();
  if (state.isLoading) return <LoadingRows />;
  return (
    <>
      {state.error ? <ErrorNote text={state.error} /> : null}
      <ul className="divide-y divide-line text-sm">
        {state.sessions.map(session => {
          const device = session.userAgent ?? PORTAL_TEXT.UNKNOWN_DEVICE;
          return (
            <li
              key={session.id}
              className="flex flex-wrap items-center justify-between gap-2 py-2"
            >
              <div className="min-w-0">
                <p dir="ltr" className="max-w-72 truncate text-end text-xs">
                  {device}
                </p>
                <p className="text-xs text-muted">
                  {session.isCurrent
                    ? PORTAL_TEXT.THIS_DEVICE
                    : `${PORTAL_TEXT.LAST_USED}: ${formatDateTime(session.lastUsedAt)}`}
                </p>
              </div>
              {session.isCurrent ? null : (
                <Button
                  variant="ghost"
                  aria-label={PORTAL_TEXT.SIGN_OUT_DEVICE_LABEL(device)}
                  isBusy={state.revokingId === session.id}
                  onClick={() => state.revoke(session.id)}
                >
                  {PORTAL_TEXT.SIGN_OUT_DEVICE}
                </Button>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}

'use client';

import Link from 'next/link';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { Panel } from '@/shared/components/base/Panel';
import { EmptyState } from '@/shared/components/base/StateViews';
import { formatDateTime, formatNumber } from '@/shared/utils/format';

import { PORTAL_TEXT } from '../constants/portal-text';
import type { usePortalHome } from '../hooks/usePortalHome';

type Home = ReturnType<typeof usePortalHome>;

/** A new plan, a session soon or an answer from the business (21.08). */
export function PortalNotices({ home }: { home: Home }) {
  return (
    <Panel
      title={
        home.unreadNotices > 0
          ? PORTAL_TEXT.NOTICES_UNREAD(formatNumber(home.unreadNotices))
          : PORTAL_TEXT.NOTICES
      }
    >
      {home.notices.length === 0 ? (
        <EmptyState text={PORTAL_TEXT.NOTICES_EMPTY} />
      ) : (
        <div className="flex flex-col gap-3">
          <ul className="flex flex-col divide-y divide-line text-sm">
            {home.notices.map(notice => (
              <li key={notice.id} className="flex flex-col gap-1 py-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={notice.isRead ? '' : 'font-bold'}>
                    {notice.title}
                  </span>
                  {notice.isRead ? null : (
                    <Chip label={PORTAL_TEXT.NOTICE_NEW} tone="info" />
                  )}
                </div>
                {notice.body ? <p>{notice.body}</p> : null}
                <p className="flex flex-wrap gap-3 text-xs text-muted">
                  <span>{formatDateTime(notice.createdAt)}</span>
                  {notice.link ? (
                    <Link
                      href={notice.link}
                      className="text-accent underline-offset-4 hover:underline"
                    >
                      {PORTAL_TEXT.NOTICE_OPEN}
                    </Link>
                  ) : null}
                </p>
              </li>
            ))}
          </ul>
          {home.unreadNotices > 0 ? (
            <Button
              variant="secondary"
              className="self-start"
              isBusy={home.isReadingNotices}
              onClick={home.readNotices}
            >
              {PORTAL_TEXT.NOTICES_READ}
            </Button>
          ) : null}
        </div>
      )}
    </Panel>
  );
}

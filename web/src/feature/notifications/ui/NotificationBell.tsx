'use client';

import Link from 'next/link';

import { formatNumber } from '@/shared/utils/format';

import { NOTIFICATIONS_TEXT as TEXT } from '../constants/notifications-text';
import { useUnreadCount } from '../hooks/useNotifications';

/** Header link to the notices with the unread count. */
export function NotificationBell() {
  const unread = useUnreadCount();
  return (
    <Link
      href="/notifications"
      aria-label={
        unread > 0 ? TEXT.BELL_UNREAD(formatNumber(unread)) : TEXT.BELL
      }
      className="relative inline-flex min-h-9 shrink-0 items-center gap-1 rounded-md border border-line bg-surface px-3 text-sm hover:bg-page focus-visible:outline-2 focus-visible:outline-accent"
    >
      <span aria-hidden="true">{TEXT.BELL}</span>
      {unread > 0 ? (
        <span
          aria-hidden="true"
          className="rounded-full bg-danger px-2 text-xs font-bold text-surface"
        >
          {formatNumber(unread)}
        </span>
      ) : null}
    </Link>
  );
}

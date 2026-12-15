'use client';

import Link from 'next/link';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { CheckboxField } from '@/shared/components/base/Field';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Pagination } from '@/shared/components/base/Pagination';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatDateTime } from '@/shared/utils/format';

import { NOTIFICATIONS_TEXT as TEXT } from '../constants/notifications-text';
import { useNotificationList } from '../hooks/useNotifications';

const PAGE_SIZE = 20;
const linkClass =
  'inline-flex min-h-9 items-center text-sm text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent';

export function NotificationsPage() {
  const list = useNotificationList();
  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={TEXT.TITLE}
        actions={
          <>
            <Link href="/settings/notifications" className={linkClass}>
              {TEXT.SETTINGS}
            </Link>
            <Button
              variant="secondary"
              isBusy={list.readAll.isBusy}
              onClick={() => list.readAll.run(undefined)}
            >
              {TEXT.READ_ALL}
            </Button>
          </>
        }
      />
      <CheckboxField
        label={TEXT.UNREAD_ONLY}
        checked={list.isUnreadOnly}
        onChange={list.setIsUnreadOnly}
      />
      {list.isLoading ? <LoadingRows /> : null}
      {list.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
      {!list.isLoading && list.items.length === 0 ? (
        <EmptyState text={TEXT.EMPTY} />
      ) : null}
      {list.items.length > 0 ? (
        <ul className="flex flex-col divide-y divide-line rounded-lg border border-line bg-surface">
          {list.items.map(item => (
            <li key={item.id} className="flex flex-col gap-1 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <p className={item.isRead ? '' : 'font-bold'}>{item.title}</p>
                {item.isRead ? null : <Chip label={TEXT.NEW} tone="info" />}
              </div>
              {item.body ? <p className="text-sm">{item.body}</p> : null}
              <div className="flex flex-wrap items-center gap-3 text-xs text-muted">
                <span>{formatDateTime(item.createdAt)}</span>
                {item.link ? (
                  <Link
                    href={item.link}
                    className={linkClass}
                    onClick={() => list.read.run(item.id)}
                  >
                    {TEXT.OPEN}
                  </Link>
                ) : null}
                {item.isRead ? null : (
                  <button
                    type="button"
                    className={`${linkClass} min-h-6`}
                    onClick={() => list.read.run(item.id)}
                  >
                    {TEXT.MARK_READ}
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      ) : null}
      <Pagination
        page={list.page}
        total={list.total}
        limit={PAGE_SIZE}
        onChange={list.setPage}
      />
    </div>
  );
}

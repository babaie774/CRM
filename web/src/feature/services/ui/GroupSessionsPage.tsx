'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { CheckboxField } from '@/shared/components/base/Field';
import { Chip } from '@/shared/components/base/Chip';
import { DataTable } from '@/shared/components/base/DataTable';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Pagination } from '@/shared/components/base/Pagination';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatDateTime } from '@/shared/utils/format';

import {
  SERVICE_PATHS,
  SERVICES_TEXT as TEXT,
  SESSION_STATUS_LABELS,
} from '../constants/services-text';
import { useGroupSessionsPage } from '../hooks/useGroupSessions';

import { SessionForm } from './SessionForm';
import { Hint, linkClass } from './services-ui';

const PAGE_LIMIT = 20;

/** Classes and workshops held for many people at once (25.18). */
export function GroupSessionsPage() {
  const page = useGroupSessionsPage();
  const router = useRouter();
  const [isCreating, setCreating] = useState(false);
  const items = page.result?.items ?? [];

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={TEXT.SESSIONS_TITLE}
        actions={
          <Button onClick={() => setCreating(true)}>{TEXT.NEW_SESSION}</Button>
        }
      />
      <Hint>{TEXT.SESSIONS_HINT}</Hint>
      <CheckboxField
        label={TEXT.UPCOMING}
        checked={page.isUpcoming}
        onChange={page.setUpcoming}
      />
      {page.isLoading ? <LoadingRows /> : null}
      {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
      {page.result && items.length === 0 ? (
        <EmptyState text={TEXT.NO_SESSIONS} />
      ) : null}
      {items.length > 0 ? (
        <div className="rounded-lg border border-line bg-surface">
          <DataTable
            caption={TEXT.SESSIONS_TITLE}
            heads={[
              TEXT.TITLE_FIELD,
              TEXT.STARTS,
              TEXT.CAPACITY,
              TEXT.ATTENDANCE,
              TEXT.STATUS,
              TEXT.OWNER,
            ]}
            rows={items.map(item => ({
              key: item.id,
              cells: [
                <Link
                  key="title"
                  href={SERVICE_PATHS.session(item.id)}
                  className={linkClass}
                >
                  {item.title}
                </Link>,
                formatDateTime(item.startsAt),
                TEXT.BOOKED(item.booked, item.capacity),
                TEXT.PRESENT(item.present),
                <Chip
                  key="status"
                  label={SESSION_STATUS_LABELS[item.status]}
                />,
                item.ownerName ?? '',
              ],
            }))}
          />
        </div>
      ) : null}
      {page.result ? (
        <Pagination
          page={page.page}
          limit={PAGE_LIMIT}
          total={page.result.total}
          onChange={page.setPage}
        />
      ) : null}
      <Modal
        title={TEXT.NEW_SESSION}
        isOpen={isCreating}
        onClose={() => setCreating(false)}
      >
        <SessionForm
          session={null}
          save={page.save}
          onDone={session => router.push(SERVICE_PATHS.session(session.id))}
        />
      </Modal>
    </div>
  );
}

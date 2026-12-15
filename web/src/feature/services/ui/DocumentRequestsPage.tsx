'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { DataTable } from '@/shared/components/base/DataTable';
import { SelectField } from '@/shared/components/base/Field';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Pagination } from '@/shared/components/base/Pagination';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatDate } from '@/shared/utils/format';

import {
  DOC_STATUS_LABELS,
  DOC_STATUS_TONES,
  SERVICE_PATHS,
  SERVICES_TEXT as TEXT,
} from '../constants/services-text';
import { useDocumentRequestsPage } from '../hooks/useDocumentRequests';

import { NewDocumentForm } from './NewDocumentForm';
import { Hint, linkClass } from './services-ui';

const PAGE_LIMIT = 20;
const STATUS_OPTIONS = Object.entries(DOC_STATUS_LABELS).map(
  ([value, label]) => ({ value, label })
);

/** Documents a customer must send, item by item (25.29). */
export function DocumentRequestsPage() {
  const page = useDocumentRequestsPage();
  const router = useRouter();
  const [isCreating, setCreating] = useState(false);
  const items = page.result?.items ?? [];

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={TEXT.DOCS_TITLE}
        actions={
          <Button onClick={() => setCreating(true)}>{TEXT.NEW_DOC}</Button>
        }
      />
      <Hint>{TEXT.DOCS_HINT}</Hint>
      <div className="max-w-xs">
        <SelectField
          label={TEXT.STATUS}
          placeholder={TEXT.ALL}
          options={STATUS_OPTIONS}
          value={page.status}
          onChange={event => page.setStatus(event.target.value)}
        />
      </div>
      {page.isLoading ? <LoadingRows /> : null}
      {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
      {page.result && items.length === 0 ? (
        <EmptyState text={TEXT.NO_DOCS} />
      ) : null}
      {items.length > 0 ? (
        <div className="rounded-lg border border-line bg-surface">
          <DataTable
            caption={TEXT.DOCS_TITLE}
            heads={[
              TEXT.TITLE_FIELD,
              TEXT.CONTACT,
              TEXT.ITEMS,
              TEXT.STATUS,
              TEXT.DUE,
            ]}
            rows={items.map(item => ({
              key: item.id,
              cells: [
                <Link
                  key="title"
                  href={SERVICE_PATHS.document(item.id)}
                  className={linkClass}
                >
                  {item.title}
                </Link>,
                item.contactName ?? '',
                TEXT.ITEMS_DONE(
                  item.items.filter(entry => entry.status === 'accepted')
                    .length,
                  item.items.length
                ),
                <Chip
                  key="status"
                  label={DOC_STATUS_LABELS[item.status]}
                  tone={DOC_STATUS_TONES[item.status]}
                />,
                formatDate(item.dueAt),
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
        title={TEXT.NEW_DOC}
        isOpen={isCreating}
        onClose={() => setCreating(false)}
      >
        <NewDocumentForm
          create={page.create}
          onDone={request => router.push(SERVICE_PATHS.document(request.id))}
        />
      </Modal>
    </div>
  );
}

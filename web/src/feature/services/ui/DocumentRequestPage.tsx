'use client';

import Link from 'next/link';
import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { TextField } from '@/shared/components/base/Field';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Panel } from '@/shared/components/base/Panel';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';
import { RecordThreadPanel } from '@/shared/components/record-thread/RecordThreadPanel';
import { formatDateTime } from '@/shared/utils/format';

import {
  DOC_STATUS_LABELS,
  DOC_STATUS_TONES,
  ITEM_KIND_LABELS,
  ITEM_STATUS_LABELS,
  ITEM_STATUS_TONES,
  SERVICE_PATHS,
  SERVICES_TEXT as TEXT,
} from '../constants/services-text';
import { useDocumentRequest } from '../hooks/useDocumentRequests';
import { fileUrl } from '../hooks/useServiceJobs';
import type { DocumentItemInfo } from '../hooks/types';

import { ErrorLine, linkClass } from './services-ui';

type PageState = ReturnType<typeof useDocumentRequest>;

/** Each item the customer sent, with accept or reject (25.29). */
export function DocumentRequestPage({ id }: { id: string }) {
  const page = useDocumentRequest(id);
  const request = page.request;
  if (page.isLoading) return <LoadingRows />;
  if (page.hasError || !request) return <ErrorNote text={TEXT.LOAD_ERROR} />;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={request.title} />
      <p className="flex flex-wrap items-center gap-x-4 text-sm">
        <Chip
          label={DOC_STATUS_LABELS[request.status]}
          tone={DOC_STATUS_TONES[request.status]}
        />
        <Link
          href={SERVICE_PATHS.contact(request.contactId)}
          className={linkClass}
        >
          {TEXT.CONTACT}: {request.contactName ?? ''}
        </Link>
        {request.dueAt ? (
          <span>
            {TEXT.DUE}: {formatDateTime(request.dueAt)}
          </span>
        ) : null}
      </p>
      {request.note ? <p className="text-sm">{request.note}</p> : null}
      <Panel title={TEXT.ITEMS}>
        <ul className="flex flex-col divide-y divide-line">
          {request.items.map(item => (
            <ItemRow key={item.key} id={id} item={item} page={page} />
          ))}
        </ul>
        <ErrorLine text={page.review.error} />
      </Panel>
      <RecordThreadPanel thread={page.thread} />
    </div>
  );
}

function ItemRow({
  id,
  item,
  page,
}: {
  id: string;
  item: DocumentItemInfo;
  page: PageState;
}) {
  const [note, setNote] = useState('');
  const canReview = item.status === 'submitted';
  return (
    <li className="flex flex-col gap-2 py-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-bold">{item.label}</span>
        <span className="text-sm text-muted">
          {ITEM_KIND_LABELS[item.kind]}
          {item.isRequired ? '' : ` · ${TEXT.OPTIONAL}`}
        </span>
        <Chip
          label={ITEM_STATUS_LABELS[item.status]}
          tone={ITEM_STATUS_TONES[item.status]}
        />
      </div>
      {item.textValue ? (
        <p className="text-sm whitespace-pre-wrap">{item.textValue}</p>
      ) : null}
      {item.attachmentId ? (
        <a
          href={fileUrl(item.attachmentId)}
          className={linkClass}
          download={item.fileName ?? undefined}
        >
          {TEXT.DOWNLOAD}: {item.fileName ?? ''}
        </a>
      ) : null}
      {item.sentAt ? (
        <p className="text-xs text-muted">
          {TEXT.SENT_AT}: {formatDateTime(item.sentAt)}
        </p>
      ) : null}
      {item.reviewNote ? (
        <p className="text-sm text-danger">{item.reviewNote}</p>
      ) : null}
      {canReview ? (
        <div className="flex flex-wrap items-end gap-2">
          <Button
            isBusy={page.review.isBusy}
            onClick={() =>
              page.review.run({ id, key: item.key, isAccepted: true })
            }
          >
            {TEXT.ACCEPT}
          </Button>
          <div className="min-w-48 flex-1">
            <TextField
              label={`${TEXT.REJECT_NOTE} (${item.label})`}
              value={note}
              onChange={event => setNote(event.target.value)}
            />
          </div>
          <Button
            variant="danger"
            disabled={!note.trim()}
            onClick={() =>
              page.review.run({
                id,
                key: item.key,
                isAccepted: false,
                note: note.trim(),
              })
            }
          >
            {TEXT.REJECT}
          </Button>
        </div>
      ) : null}
    </li>
  );
}

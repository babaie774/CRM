'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { TextField } from '@/shared/components/base/Field';
import type { MutationState } from '@/shared/hooks/mutation-state';
import { formatDateTime } from '@/shared/utils/format';

import {
  PORTAL_DOC_STATUS,
  PORTAL_ITEM_STATUS,
  PORTAL_SERVICES_TEXT as TEXT,
} from '../constants/portal-services-text';
import type { DocumentItemInfo, PortalDocumentRequest } from '../hooks/types';

import { RecordThreadToggle } from '@/shared/components/record-thread/RecordThreadToggle';

type Send = MutationState<
  { id: string; key: string; text?: string; file?: File },
  PortalDocumentRequest
>;

/** A request for documents: send each item, see its review (25.29). */
export function PortalDocumentCard({
  request,
  send,
}: {
  request: PortalDocumentRequest;
  send: Send;
}) {
  return (
    <section
      aria-label={request.title}
      className="flex flex-col gap-2 rounded-lg border border-line bg-surface p-4"
    >
      <h3 className="font-bold">{request.title}</h3>
      <p className="text-sm text-muted">
        {PORTAL_DOC_STATUS[request.status]}
        {request.dueAt
          ? ` · ${TEXT.DUE}: ${formatDateTime(request.dueAt)}`
          : ''}
      </p>
      {request.note ? <p className="text-sm">{request.note}</p> : null}
      <ul className="flex flex-col divide-y divide-line">
        {request.items.map(item => (
          <ItemRow key={item.key} id={request.id} item={item} send={send} />
        ))}
      </ul>
      {send.error ? (
        <p role="alert" className="text-sm text-danger">
          {send.error}
        </p>
      ) : null}
      <RecordThreadToggle
        side="portal"
        relatedType="document_request"
        relatedId={request.id}
      />
    </section>
  );
}

function ItemRow({
  id,
  item,
  send,
}: {
  id: string;
  item: DocumentItemInfo;
  send: Send;
}) {
  const [text, setText] = useState(item.textValue ?? '');
  const [file, setFile] = useState<File | null>(null);
  const canSend = item.status !== 'accepted';

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (item.kind === 'file') {
      if (file) send.run({ id, key: item.key, file }, () => setFile(null));
      return;
    }
    if (text.trim()) send.run({ id, key: item.key, text: text.trim() });
  };

  return (
    <li className="flex flex-col gap-2 py-3">
      <p className="flex flex-wrap gap-2">
        <span className="font-bold">{item.label}</span>
        <span className="text-sm text-muted">
          {PORTAL_ITEM_STATUS[item.status]}
          {item.isRequired ? '' : ` · ${TEXT.OPTIONAL}`}
        </span>
      </p>
      {item.fileName ? (
        <p className="text-sm">
          {TEXT.SENT_FILE}: {item.fileName}
        </p>
      ) : null}
      {item.status === 'rejected' && item.reviewNote ? (
        <p className="text-sm text-danger">
          {TEXT.FIX_NOTE}: {item.reviewNote}
        </p>
      ) : null}
      {canSend ? (
        <form onSubmit={submit} className="flex flex-wrap items-end gap-2">
          <div className="min-w-48 flex-1">
            {item.kind === 'file' ? (
              <TextField
                label={`${TEXT.FILE} (${item.label})`}
                type="file"
                onChange={event => setFile(event.target.files?.[0] ?? null)}
              />
            ) : (
              <TextField
                label={`${TEXT.TEXT_ANSWER} (${item.label})`}
                value={text}
                onChange={event => setText(event.target.value)}
              />
            )}
          </div>
          <Button
            type="submit"
            variant="secondary"
            isBusy={send.isBusy}
            disabled={item.kind === 'file' ? !file : !text.trim()}
          >
            {TEXT.SEND}
          </Button>
        </form>
      ) : null}
    </li>
  );
}

'use client';

import { useRef, useState, type FormEvent } from 'react';

import type { Attachment, AttachmentVisibility } from '../hooks/types';
import { Button } from '@/shared/components/base/Button';
import { ConfirmModal } from '@/shared/components/base/ConfirmModal';
import { SelectField } from '@/shared/components/base/Field';
import { Panel } from '@/shared/components/base/Panel';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatDateTime, formatNumber } from '@/shared/utils/format';

import {
  ATTACHMENTS_TEXT,
  VISIBILITY_LABELS,
} from '../constants/attachments-text';
import { useAttachments } from '../hooks/useAttachments';

const BYTES_PER_KILOBYTE = 1024;
const VISIBILITY_OPTIONS = Object.entries(VISIBILITY_LABELS).map(
  ([value, label]) => ({ value, label })
);

interface AttachmentsPanelProps {
  relatedType: string;
  relatedId: string;
}

export function AttachmentsPanel({
  relatedType,
  relatedId,
}: AttachmentsPanelProps) {
  const files = useAttachments(relatedType, relatedId);
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [visibility, setVisibility] = useState<AttachmentVisibility>('team');
  const [toDelete, setToDelete] = useState<Attachment | null>(null);
  const isTooBig = file ? files.isTooBig(file) : false;

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!file || isTooBig) return;
    files.upload({ file, visibility }, () => {
      setFile(null);
      if (inputRef.current) inputRef.current.value = '';
    });
  };

  return (
    <Panel title={ATTACHMENTS_TEXT.TITLE}>
      <form
        onSubmit={onSubmit}
        className="mb-4 grid grid-cols-1 gap-3 border-b border-line pb-4 sm:grid-cols-2"
      >
        <div className="flex flex-col gap-1">
          <label
            htmlFor={`file-${relatedId}`}
            className="text-sm font-bold whitespace-nowrap"
          >
            {ATTACHMENTS_TEXT.FILE}
          </label>
          <input
            id={`file-${relatedId}`}
            ref={inputRef}
            type="file"
            aria-describedby={`file-${relatedId}-hint`}
            aria-invalid={isTooBig}
            onChange={event => setFile(event.target.files?.[0] ?? null)}
            className="min-h-9 text-sm file:me-3 file:min-h-9 file:rounded-md file:border file:border-line file:bg-page file:px-3 focus-visible:outline-2 focus-visible:outline-accent"
          />
          <p
            id={`file-${relatedId}-hint`}
            className={`text-xs ${isTooBig ? 'text-danger' : 'text-muted'}`}
          >
            {isTooBig ? ATTACHMENTS_TEXT.TOO_BIG : ATTACHMENTS_TEXT.FILE_HINT}
          </p>
        </div>
        <SelectField
          label={ATTACHMENTS_TEXT.VISIBILITY}
          options={VISIBILITY_OPTIONS}
          value={visibility}
          onChange={event =>
            setVisibility(event.target.value as AttachmentVisibility)
          }
        />
        {files.uploadError ? (
          <p role="alert" className="text-sm text-danger sm:col-span-2">
            {files.uploadError}
          </p>
        ) : null}
        <div className="flex justify-end sm:col-span-2">
          <Button
            type="submit"
            variant="secondary"
            disabled={!file || isTooBig}
            isBusy={files.isUploading}
          >
            {ATTACHMENTS_TEXT.UPLOAD}
          </Button>
        </div>
      </form>
      {files.isLoading ? <LoadingRows /> : null}
      {files.hasError ? <ErrorNote text={ATTACHMENTS_TEXT.LOAD_ERROR} /> : null}
      {files.publishError ? <ErrorNote text={files.publishError} /> : null}
      {!files.isLoading && files.items.length === 0 ? (
        <EmptyState text={ATTACHMENTS_TEXT.EMPTY} />
      ) : null}
      <ul className="divide-y divide-line text-sm">
        {files.items.map(item => (
          <li
            key={item.id}
            className="flex flex-wrap items-center justify-between gap-2 py-2"
          >
            <div className="min-w-0">
              <a
                href={files.downloadUrl(item.id)}
                aria-label={ATTACHMENTS_TEXT.DOWNLOAD(item.fileName)}
                className="inline-flex min-h-6 max-w-full items-center truncate font-bold hover:underline focus-visible:outline-2 focus-visible:outline-accent"
              >
                {item.fileName}
              </a>
              <p className="text-xs text-muted">
                {formatNumber(Math.ceil(item.sizeBytes / BYTES_PER_KILOBYTE))}{' '}
                {ATTACHMENTS_TEXT.KILOBYTES} ·{' '}
                {VISIBILITY_LABELS[item.visibility]} ·{' '}
                {formatDateTime(item.createdAt)}
                {item.uploadedByName
                  ? ` · ${ATTACHMENTS_TEXT.BY} ${item.uploadedByName}`
                  : ''}
                {item.isPortalVisible ? ` · ${ATTACHMENTS_TEXT.IN_PORTAL}` : ''}
              </p>
            </div>
            <div className="flex flex-wrap gap-1">
              {files.canPublish ? (
                <Button
                  variant="ghost"
                  aria-label={
                    item.isPortalVisible
                      ? ATTACHMENTS_TEXT.UNPUBLISH(item.fileName)
                      : ATTACHMENTS_TEXT.PUBLISH(item.fileName)
                  }
                  isBusy={files.publishingId === item.id}
                  onClick={() =>
                    files.setPublished(item.id, !item.isPortalVisible)
                  }
                >
                  {item.isPortalVisible
                    ? ATTACHMENTS_TEXT.UNPUBLISH_SHORT
                    : ATTACHMENTS_TEXT.PUBLISH_SHORT}
                </Button>
              ) : null}
              <Button
                variant="ghost"
                aria-label={ATTACHMENTS_TEXT.DELETE(item.fileName)}
                onClick={() => setToDelete(item)}
              >
                {ATTACHMENTS_TEXT.DELETE_CONFIRM}
              </Button>
            </div>
          </li>
        ))}
      </ul>
      <ConfirmModal
        title={ATTACHMENTS_TEXT.DELETE_TITLE}
        message={ATTACHMENTS_TEXT.DELETE_MESSAGE(toDelete?.fileName ?? '')}
        confirmLabel={ATTACHMENTS_TEXT.DELETE_CONFIRM}
        isOpen={toDelete !== null}
        isBusy={files.isDeleting}
        error={files.deleteError}
        onConfirm={() =>
          toDelete && files.remove(toDelete.id, () => setToDelete(null))
        }
        onClose={() => setToDelete(null)}
      />
    </Panel>
  );
}

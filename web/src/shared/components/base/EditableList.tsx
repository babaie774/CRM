'use client';

import { useState, type ReactNode } from 'react';

import { LIST_TEXT } from '@/shared/constants/list-text';

import { Button } from './Button';
import { ConfirmModal } from './ConfirmModal';
import { Panel } from './Panel';
import { EmptyState } from './StateViews';

export interface EditableRow {
  id: string;
  title: string;
  details: string;
  badges?: ReactNode;
  deleteMessage: string;
}

interface EditableListProps {
  title: string;
  hint?: string;
  emptyText: string;
  rows: EditableRow[];
  isDeleting: boolean;
  deleteError?: string;
  onAdd?: () => void;
  onEdit: (id: string) => void;
  onDelete: (id: string, onDone: () => void) => void;
}

/** A panel of rows with edit and delete. */
export function EditableList(props: EditableListProps) {
  const [deleting, setDeleting] = useState<EditableRow | null>(null);
  const close = () => setDeleting(null);

  return (
    <Panel title={props.title}>
      {props.hint ? (
        <p className="mb-2 text-sm text-muted">{props.hint}</p>
      ) : null}
      {props.rows.length === 0 ? <EmptyState text={props.emptyText} /> : null}
      <ul className="divide-y divide-line">
        {props.rows.map(row => (
          <li
            key={row.id}
            className="flex flex-wrap items-center justify-between gap-2 py-2"
          >
            <div className="flex min-w-0 flex-col gap-1">
              <span className="flex flex-wrap items-center gap-2 text-sm font-bold">
                {row.title}
                {row.badges}
              </span>
              <span className="text-xs text-muted">{row.details}</span>
            </div>
            <span className="flex gap-2">
              <Button
                variant="secondary"
                aria-label={`${LIST_TEXT.DELETE} ${row.title}`}
                onClick={() => setDeleting(row)}
              >
                {LIST_TEXT.DELETE}
              </Button>
              <Button
                variant="secondary"
                aria-label={`${LIST_TEXT.EDIT} ${row.title}`}
                onClick={() => props.onEdit(row.id)}
              >
                {LIST_TEXT.EDIT}
              </Button>
            </span>
          </li>
        ))}
      </ul>
      {props.onAdd ? (
        <div className="mt-3 flex justify-end">
          <Button onClick={props.onAdd}>{LIST_TEXT.NEW}</Button>
        </div>
      ) : null}
      <ConfirmModal
        title={LIST_TEXT.CONFIRM_TITLE}
        message={deleting?.deleteMessage ?? ''}
        confirmLabel={LIST_TEXT.DELETE}
        isOpen={deleting !== null}
        isBusy={props.isDeleting}
        error={props.deleteError}
        onConfirm={() => deleting && props.onDelete(deleting.id, close)}
        onClose={close}
      />
    </Panel>
  );
}

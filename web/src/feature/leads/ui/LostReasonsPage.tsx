'use client';

import { useState, type FormEvent } from 'react';

import type { LostReason } from '../hooks/types';
import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { ConfirmModal } from '@/shared/components/base/ConfirmModal';
import { CheckboxField, TextField } from '@/shared/components/base/Field';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';

import { LOST_REASONS_TEXT } from '../constants/leads-text';
import { useLostReasons, type LostReasonInput } from '../hooks/useLostReasons';

const EMPTY: LostReasonInput = { label: '', sortOrder: 0, isActive: true };

export function LostReasonsPage() {
  const page = useLostReasons();
  const [editing, setEditing] = useState<LostReasonInput | null>(null);
  const [deleting, setDeleting] = useState<LostReason | null>(null);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (editing) page.save(editing, () => setEditing(null));
  };

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={LOST_REASONS_TEXT.TITLE}
        actions={
          <Button onClick={() => setEditing(EMPTY)}>
            {LOST_REASONS_TEXT.NEW}
          </Button>
        }
      />
      <p className="text-sm text-muted">{LOST_REASONS_TEXT.HINT}</p>
      <section
        aria-label={LOST_REASONS_TEXT.TITLE}
        className="rounded-lg border border-line bg-surface"
      >
        {page.isLoading ? <LoadingRows /> : null}
        {page.hasError ? (
          <ErrorNote text={LOST_REASONS_TEXT.LOAD_ERROR} />
        ) : null}
        {!page.isLoading && page.reasons.length === 0 ? (
          <EmptyState text={LOST_REASONS_TEXT.EMPTY} />
        ) : null}
        <ul className="divide-y divide-line">
          {page.reasons.map(reason => (
            <li
              key={reason.id}
              className="flex flex-wrap items-center justify-between gap-2 px-4 py-2"
            >
              <span className="flex items-center gap-2 text-sm">
                {reason.label}
                {reason.isActive ? null : (
                  <Chip label={LOST_REASONS_TEXT.INACTIVE} tone="neutral" />
                )}
              </span>
              <span className="flex gap-2">
                <Button
                  variant="secondary"
                  aria-label={LOST_REASONS_TEXT.EDIT_LABEL(reason.label)}
                  onClick={() => setEditing({ ...reason })}
                >
                  {LOST_REASONS_TEXT.EDIT}
                </Button>
                <Button
                  variant="ghost"
                  aria-label={LOST_REASONS_TEXT.DELETE_LABEL(reason.label)}
                  onClick={() => setDeleting(reason)}
                >
                  {LOST_REASONS_TEXT.DELETE}
                </Button>
              </span>
            </li>
          ))}
        </ul>
      </section>
      <Modal
        title={editing?.id ? LOST_REASONS_TEXT.EDIT : LOST_REASONS_TEXT.NEW}
        isOpen={editing !== null}
        onClose={() => setEditing(null)}
      >
        {editing ? (
          <form onSubmit={submit} className="flex flex-col gap-3">
            <TextField
              label={LOST_REASONS_TEXT.LABEL}
              value={editing.label}
              maxLength={80}
              onChange={event =>
                setEditing({ ...editing, label: event.target.value })
              }
              required
            />
            <TextField
              label={LOST_REASONS_TEXT.ORDER}
              type="number"
              min={0}
              value={editing.sortOrder}
              onChange={event =>
                setEditing({
                  ...editing,
                  sortOrder: Number(event.target.value),
                })
              }
            />
            <CheckboxField
              label={LOST_REASONS_TEXT.IS_ACTIVE}
              checked={editing.isActive}
              onChange={isActive => setEditing({ ...editing, isActive })}
            />
            {page.saveError ? (
              <p role="alert" className="text-sm text-danger">
                {page.saveError}
              </p>
            ) : null}
            <div className="flex justify-end">
              <Button type="submit" isBusy={page.isSaving}>
                {LOST_REASONS_TEXT.SAVE}
              </Button>
            </div>
          </form>
        ) : null}
      </Modal>
      <ConfirmModal
        title={LOST_REASONS_TEXT.DELETE_TITLE}
        message={
          deleting ? LOST_REASONS_TEXT.DELETE_MESSAGE(deleting.label) : ''
        }
        confirmLabel={LOST_REASONS_TEXT.DELETE}
        isOpen={deleting !== null}
        isBusy={page.isDeleting}
        error={page.deleteError}
        onConfirm={() =>
          deleting && page.remove(deleting.id, () => setDeleting(null))
        }
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}

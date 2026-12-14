'use client';

import { useState } from 'react';

import type { LeadForm } from '../hooks/types';
import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { ConfirmModal } from '@/shared/components/base/ConfirmModal';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatNumber } from '@/shared/utils/format';

import { LEAD_FORMS_TEXT } from '../constants/lead-forms-text';
import { useLeadForms } from '../hooks/useLeadForms';
import {
  EMPTY_LEAD_FORM,
  embedCode,
  fromFormValues,
  toFormValues,
  type LeadFormValues,
} from '../utils/lead-form-editor.utils';

import { CopyField } from '@/shared/components/base/CopyField';
import { LeadFormEditor } from './LeadFormEditor';

type Confirm = { kind: 'rotate' | 'delete'; form: LeadForm } | null;

export function LeadFormsPage() {
  const page = useLeadForms();
  const [editing, setEditing] = useState<LeadFormValues | null>(null);
  const [confirm, setConfirm] = useState<Confirm>(null);
  const closeConfirm = () => setConfirm(null);

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={LEAD_FORMS_TEXT.TITLE}
        actions={
          <Button onClick={() => setEditing(EMPTY_LEAD_FORM)}>
            {LEAD_FORMS_TEXT.NEW}
          </Button>
        }
      />
      <p className="text-sm text-muted">{LEAD_FORMS_TEXT.HINT}</p>
      {page.isLoading ? <LoadingRows /> : null}
      {page.hasError ? <ErrorNote text={LEAD_FORMS_TEXT.LOAD_ERROR} /> : null}
      {!page.isLoading && page.forms.length === 0 ? (
        <EmptyState text={LEAD_FORMS_TEXT.EMPTY} />
      ) : null}
      <ul className="flex flex-col gap-3">
        {page.forms.map(form => {
          const url = page.publicUrl(form.token);
          return (
            <li
              key={form.id}
              className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold">{form.name}</h2>
                {form.isMultiStep ? (
                  <Chip label={LEAD_FORMS_TEXT.STEPS_BADGE} tone="neutral" />
                ) : null}
                {form.booking ? (
                  <Chip label={LEAD_FORMS_TEXT.BOOKING_BADGE} tone="neutral" />
                ) : null}
                <Chip
                  label={
                    form.isActive
                      ? LEAD_FORMS_TEXT.ACTIVE
                      : LEAD_FORMS_TEXT.INACTIVE
                  }
                  tone={form.isActive ? 'good' : 'neutral'}
                />
              </div>
              <p className="text-sm text-muted">
                {LEAD_FORMS_TEXT.STATS(
                  formatNumber(form.accepted),
                  formatNumber(form.rejected)
                )}
              </p>
              <CopyField label={LEAD_FORMS_TEXT.LINK} value={url} />
              <CopyField
                label={LEAD_FORMS_TEXT.EMBED}
                value={embedCode(url, form.title)}
              />
              <p className="text-xs text-muted">{LEAD_FORMS_TEXT.EMBED_HINT}</p>
              <div className="flex flex-wrap justify-end gap-2">
                <Button
                  variant="secondary"
                  onClick={() => setConfirm({ kind: 'delete', form })}
                >
                  {LEAD_FORMS_TEXT.DELETE}
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => setConfirm({ kind: 'rotate', form })}
                >
                  {LEAD_FORMS_TEXT.ROTATE}
                </Button>
                <Button onClick={() => setEditing(toFormValues(form))}>
                  {LEAD_FORMS_TEXT.EDIT}
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
      <Modal
        title={editing?.id ? LEAD_FORMS_TEXT.EDIT : LEAD_FORMS_TEXT.NEW}
        isOpen={editing !== null}
        onClose={() => setEditing(null)}
      >
        {editing ? (
          <LeadFormEditor
            initial={editing}
            campaignOptions={page.campaignOptions}
            users={page.users}
            isSaving={page.isSaving}
            error={page.saveError}
            onSubmit={values =>
              page.save(fromFormValues(values), () => setEditing(null))
            }
          />
        ) : null}
      </Modal>
      <ConfirmModal
        title={LEAD_FORMS_TEXT.ROTATE_TITLE}
        message={LEAD_FORMS_TEXT.ROTATE_MESSAGE}
        confirmLabel={LEAD_FORMS_TEXT.ROTATE}
        isOpen={confirm?.kind === 'rotate'}
        isBusy={page.isRotating}
        error={page.rotateError}
        onConfirm={() => confirm && page.rotate(confirm.form.id, closeConfirm)}
        onClose={closeConfirm}
      />
      <ConfirmModal
        title={LEAD_FORMS_TEXT.DELETE_TITLE}
        message={LEAD_FORMS_TEXT.DELETE_MESSAGE(confirm?.form.name ?? '')}
        confirmLabel={LEAD_FORMS_TEXT.DELETE}
        isOpen={confirm?.kind === 'delete'}
        isBusy={page.isDeleting}
        error={page.deleteError}
        onConfirm={() => confirm && page.remove(confirm.form.id, closeConfirm)}
        onClose={closeConfirm}
      />
    </div>
  );
}

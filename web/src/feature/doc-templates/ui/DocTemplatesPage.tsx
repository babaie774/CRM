'use client';

import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { ConfirmModal } from '@/shared/components/base/ConfirmModal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';

import {
  DOC_KIND_LABELS,
  DOC_TEMPLATE_TEXT as TEXT,
} from '../constants/doc-templates-text';
import { useDocTemplatesPage } from '../hooks/useDocTemplates';
import type { DocTemplate } from '../hooks/types';

import { DocTemplateEditor } from './DocTemplateEditor';

const PREVIEW_LENGTH = 160;

/** Printable templates for invoices, contracts and customer letters (25.01). */
export function DocTemplatesPage() {
  const page = useDocTemplatesPage();
  const [editing, setEditing] = useState<DocTemplate | 'new' | null>(null);
  const [removing, setRemoving] = useState<DocTemplate | null>(null);

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={TEXT.TITLE}
        actions={
          page.canEdit ? (
            <Button onClick={() => setEditing('new')}>{TEXT.NEW}</Button>
          ) : null
        }
      />
      <p className="text-sm text-muted">{TEXT.HINT}</p>
      {page.canEdit ? null : (
        <p className="text-sm text-muted">{TEXT.ONLY_MANAGERS}</p>
      )}
      {page.isLoading ? <LoadingRows /> : null}
      {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
      {!page.isLoading && page.templates.length === 0 ? (
        <EmptyState text={TEXT.EMPTY} />
      ) : null}
      {editing ? (
        <DocTemplateEditor
          key={editing === 'new' ? 'new' : editing.id}
          template={editing === 'new' ? null : editing}
          save={page.save}
          onDone={() => setEditing(null)}
        />
      ) : null}
      {page.templates.map(item => (
        <section
          key={item.id}
          aria-label={item.name}
          className="flex flex-col gap-2 rounded-lg border border-line bg-surface p-3"
        >
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-bold">{item.name}</h2>
            <span className="text-sm text-muted">
              {DOC_KIND_LABELS[item.kind]}
            </span>
            {item.isDefault ? (
              <span className="rounded bg-page px-2 text-sm">
                {TEXT.DEFAULT_BADGE}
              </span>
            ) : null}
            {page.canEdit ? (
              <div className="ms-auto flex gap-2">
                <Button variant="secondary" onClick={() => setEditing(item)}>
                  {TEXT.EDIT}
                </Button>
                <Button variant="ghost" onClick={() => setRemoving(item)}>
                  {TEXT.REMOVE}
                </Button>
              </div>
            ) : null}
          </div>
          <p className="text-sm whitespace-pre-line text-muted" dir="auto">
            {item.body.slice(0, PREVIEW_LENGTH)}
          </p>
        </section>
      ))}
      <ConfirmModal
        title={TEXT.REMOVE}
        message={TEXT.REMOVE_CONFIRM}
        confirmLabel={TEXT.REMOVE}
        isOpen={Boolean(removing)}
        isBusy={page.remove.isBusy}
        error={page.remove.error}
        onConfirm={() =>
          removing && page.remove.run(removing.id, () => setRemoving(null))
        }
        onClose={() => setRemoving(null)}
      />
    </div>
  );
}

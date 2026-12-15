'use client';

import { useState } from 'react';

import type { MessageTemplate } from '../hooks/types';
import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { ConfirmModal } from '@/shared/components/base/ConfirmModal';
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
  CHANNEL_LABELS,
  MESSAGES_TEXT,
  STATUS_LABELS,
  STATUS_TONES,
} from '../constants/messages-text';
import { useMessagesPage, type MessagesTab } from '../hooks/useMessagesPage';

import { TemplateForm } from './TemplateForm';

const TABS: { tab: MessagesTab; label: string }[] = [
  { tab: 'templates', label: MESSAGES_TEXT.TEMPLATES_TAB },
  { tab: 'log', label: MESSAGES_TEXT.LOG_TAB },
];

export function MessagesPage() {
  const page = useMessagesPage();
  const [editing, setEditing] = useState<MessageTemplate | 'new' | null>(null);
  const [deleting, setDeleting] = useState<MessageTemplate | null>(null);
  const logItems = page.log?.items ?? [];

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={MESSAGES_TEXT.TITLE}
        actions={
          page.canEdit ? (
            <Button onClick={() => setEditing('new')}>
              {MESSAGES_TEXT.NEW_TEMPLATE}
            </Button>
          ) : null
        }
      />
      {page.hasError ? <ErrorNote text={MESSAGES_TEXT.LOAD_ERROR} /> : null}
      <section className="rounded-lg border border-line bg-surface">
        <div
          role="tablist"
          aria-label={MESSAGES_TEXT.TABS_LABEL}
          className="flex gap-1 border-b border-line px-2"
        >
          {TABS.map(item => (
            <button
              key={item.tab}
              type="button"
              role="tab"
              aria-selected={page.tab === item.tab}
              onClick={() => page.setTab(item.tab)}
              className="min-h-11 border-b-2 border-transparent px-3 text-sm whitespace-nowrap text-muted focus-visible:outline-2 focus-visible:outline-accent aria-selected:border-sidebar aria-selected:font-bold aria-selected:text-ink"
            >
              {item.label}
            </button>
          ))}
        </div>
        <div role="tabpanel" className="p-2">
          {page.tab === 'templates' ? (
            <>
              {page.isTemplatesLoading ? <LoadingRows /> : null}
              {!page.isTemplatesLoading && page.templates.length === 0 ? (
                <EmptyState text={MESSAGES_TEXT.EMPTY_TEMPLATES} />
              ) : null}
              <ul className="divide-y divide-line">
                {page.templates.map(template => (
                  <li
                    key={template.id}
                    className="flex flex-wrap items-start justify-between gap-3 px-2 py-3"
                  >
                    <div className="min-w-0">
                      <p className="flex flex-wrap items-center gap-2 text-sm font-bold">
                        {template.name}
                        <Chip
                          label={CHANNEL_LABELS[template.channel]}
                          tone="info"
                        />
                        {!template.isActive ? (
                          <Chip label={MESSAGES_TEXT.INACTIVE} />
                        ) : null}
                      </p>
                      <p className="mt-1 text-sm whitespace-pre-line">
                        {template.body}
                      </p>
                      {template.placeholders.length ? (
                        <p className="mt-1 text-xs text-muted" dir="ltr">
                          {template.placeholders
                            .map(name => `{{${name}}}`)
                            .join('  ')}
                        </p>
                      ) : null}
                    </div>
                    {page.canEdit ? (
                      <span className="flex gap-2">
                        <Button
                          variant="secondary"
                          onClick={() => setEditing(template)}
                        >
                          {MESSAGES_TEXT.EDIT}
                        </Button>
                        <Button
                          variant="secondary"
                          onClick={() => setDeleting(template)}
                        >
                          {MESSAGES_TEXT.DELETE}
                        </Button>
                      </span>
                    ) : null}
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <>
              {page.isLogLoading ? <LoadingRows /> : null}
              {page.log && logItems.length === 0 ? (
                <EmptyState text={MESSAGES_TEXT.EMPTY_LOG} />
              ) : null}
              <ul className="divide-y divide-line">
                {logItems.map(entry => (
                  <li key={entry.id} className="px-2 py-3">
                    <p className="flex flex-wrap items-center gap-2 text-xs text-muted">
                      <span dir="ltr" className="font-bold text-ink">
                        {entry.recipient}
                      </span>
                      <span>{formatDateTime(entry.createdAt)}</span>
                      <Chip
                        label={STATUS_LABELS[entry.status]}
                        tone={STATUS_TONES[entry.status]}
                      />
                    </p>
                    <p className="mt-1 text-sm">{entry.body}</p>
                    {entry.error ? (
                      <p className="mt-1 text-xs text-danger">{entry.error}</p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </section>
      {page.tab === 'log' && page.log ? (
        <Pagination
          page={page.page}
          limit={page.log.limit}
          total={page.log.total}
          onChange={page.setPage}
        />
      ) : null}
      <Modal
        title={
          editing === 'new'
            ? MESSAGES_TEXT.NEW_TEMPLATE
            : MESSAGES_TEXT.EDIT_TEMPLATE
        }
        isOpen={editing !== null}
        onClose={() => setEditing(null)}
      >
        {editing !== null ? (
          <TemplateForm
            key={editing === 'new' ? 'new' : editing.id}
            template={editing === 'new' ? null : editing}
            isSaving={page.isSaving}
            error={page.saveError}
            onSubmit={input =>
              page.saveTemplate(
                { ...input, id: editing === 'new' ? undefined : editing.id },
                () => setEditing(null)
              )
            }
          />
        ) : null}
      </Modal>
      <ConfirmModal
        title={MESSAGES_TEXT.DELETE}
        message={MESSAGES_TEXT.DELETE_CONFIRM}
        confirmLabel={MESSAGES_TEXT.DELETE}
        isOpen={deleting !== null}
        isBusy={page.isDeleting}
        onClose={() => setDeleting(null)}
        onConfirm={() =>
          deleting && page.deleteTemplate(deleting.id, () => setDeleting(null))
        }
      />
    </div>
  );
}

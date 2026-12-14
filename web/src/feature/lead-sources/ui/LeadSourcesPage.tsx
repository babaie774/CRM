'use client';

import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { ConfirmModal } from '@/shared/components/base/ConfirmModal';
import { CopyField } from '@/shared/components/base/CopyField';
import { PageHeader } from '@/shared/components/base/PageHeader';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatDateTime, formatNumber } from '@/shared/utils/format';

import {
  KIND_LABELS,
  LEAD_SOURCES_TEXT as TEXT,
} from '../constants/lead-sources-text';
import type { LeadSource } from '../hooks/types';
import { useLeadSources } from '../hooks/useLeadSources';

import { LeadSourceEditor } from './LeadSourceEditor';
import { SourceEvents } from './SourceEvents';

/** Instagram lead ads, Divar, Sheypoor and other webhooks (02.13). */
export function LeadSourcesPage() {
  const page = useLeadSources();
  const [editing, setEditing] = useState<LeadSource | 'new' | null>(null);
  const [deleting, setDeleting] = useState<LeadSource | null>(null);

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
      {page.isLoading ? <LoadingRows /> : null}
      {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
      {!page.isLoading && !page.hasError && page.sources.length === 0 ? (
        <EmptyState text={TEXT.EMPTY} />
      ) : null}
      {editing ? (
        <LeadSourceEditor
          key={editing === 'new' ? 'new' : editing.id}
          source={editing === 'new' ? null : editing}
          save={page.save}
          onDone={() => setEditing(null)}
        />
      ) : null}
      {page.sources.map(source => (
        <SourceCard
          key={source.id}
          source={source}
          origin={page.origin}
          canEdit={page.canEdit}
          onEdit={() => setEditing(source)}
          onDelete={() => setDeleting(source)}
        />
      ))}
      <ConfirmModal
        title={TEXT.DELETE}
        message={TEXT.DELETE_CONFIRM}
        confirmLabel={TEXT.DELETE}
        isOpen={Boolean(deleting)}
        isBusy={page.remove.isBusy}
        error={page.remove.error}
        onConfirm={() =>
          deleting && page.remove.run(deleting.id, () => setDeleting(null))
        }
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}

interface CardProps {
  source: LeadSource;
  origin: string;
  canEdit: boolean;
  onEdit: () => void;
  onDelete: () => void;
}

function SourceCard({ source, origin, canEdit, onEdit, onDelete }: CardProps) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <section
      aria-label={source.name}
      className="flex flex-col gap-2 rounded-lg border border-line bg-surface p-3"
    >
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="font-bold">{source.name}</h2>
        <Chip label={KIND_LABELS[source.kind]} />
        <Chip
          label={source.isActive ? TEXT.ACTIVE : TEXT.PAUSED}
          tone={source.isActive ? 'good' : 'neutral'}
        />
        {canEdit ? (
          <div className="ms-auto flex gap-2">
            <Button variant="secondary" onClick={onEdit}>
              {TEXT.EDIT}
            </Button>
            <Button variant="danger" onClick={onDelete}>
              {TEXT.DELETE}
            </Button>
          </div>
        ) : null}
      </div>
      <CopyField label={TEXT.WEBHOOK} value={`${origin}${source.webhookPath}`} />
      <p className="text-sm text-muted">
        {TEXT.LEAD_COUNT(formatNumber(source.leadCount))}
        {source.lastReceivedAt
          ? ` · ${TEXT.LAST_RECEIVED(formatDateTime(source.lastReceivedAt))}`
          : ''}
      </p>
      {source.lastError ? (
        <p className="text-sm text-danger">{TEXT.LAST_ERROR(source.lastError)}</p>
      ) : null}
      <details
        className="text-sm"
        onToggle={event => setIsOpen(event.currentTarget.open)}
      >
        <summary className="min-h-6 cursor-pointer font-bold text-info">
          {TEXT.SHOW_EVENTS}
        </summary>
        {isOpen ? <SourceEvents sourceId={source.id} /> : null}
      </details>
    </section>
  );
}

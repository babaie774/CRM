'use client';

import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip, type ChipTone } from '@/shared/components/base/Chip';
import { ConfirmModal } from '@/shared/components/base/ConfirmModal';
import { DataTable } from '@/shared/components/base/DataTable';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Pagination } from '@/shared/components/base/Pagination';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatDateTime, formatNumber } from '@/shared/utils/format';

import {
  MESSAGE_STATUS_LABELS,
  MESSAGE_TEXT as TEXT,
} from '../constants/automation-text';
import { useCampaignMessages } from '../hooks/useCampaignMessages';
import type {
  CampaignMessage,
  CampaignMessageStatus,
  VariantStats,
} from '../hooks/types';

import { ScheduleMessageForm } from './ScheduleMessageForm';

const STATUS_TONES: Record<CampaignMessageStatus, ChipTone> = {
  scheduled: 'info',
  sending: 'warn',
  sent: 'good',
  cancelled: 'neutral',
};

const stats = (variant: VariantStats | null) =>
  variant
    ? TEXT.STATS(
        formatNumber(variant.sent),
        formatNumber(variant.recipients),
        formatNumber(variant.replied),
        formatNumber(variant.converted)
      )
    : TEXT.NO_VALUE;

export function CampaignMessagesPage() {
  const page = useCampaignMessages();
  const [isCreating, setIsCreating] = useState(false);
  const [cancelling, setCancelling] = useState<CampaignMessage | null>(null);
  const closeCancel = () => setCancelling(null);
  const items = page.result?.items ?? [];

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={TEXT.TITLE}
        actions={
          <Button onClick={() => setIsCreating(true)}>{TEXT.NEW}</Button>
        }
      />
      <p className="text-sm text-muted">{TEXT.HINT}</p>
      <section className="rounded-lg border border-line bg-surface">
        {page.isLoading ? <LoadingRows /> : null}
        {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
        {page.result && items.length === 0 ? (
          <EmptyState text={TEXT.EMPTY} />
        ) : null}
        {items.length > 0 ? (
          <DataTable
            caption={TEXT.LIST}
            heads={[
              TEXT.NAME,
              TEXT.SEGMENT,
              TEXT.WHEN,
              TEXT.STATUS,
              TEXT.RESULT_A,
              TEXT.RESULT_B,
              TEXT.CANCEL,
            ]}
            rows={items.map(message => ({
              key: message.id,
              cells: [
                <span key="name" className="font-bold">
                  {message.name}
                </span>,
                page.options.segmentName(message.segmentId) ?? TEXT.NO_VALUE,
                formatDateTime(message.sentAt ?? message.scheduledAt),
                <Chip
                  key="status"
                  label={MESSAGE_STATUS_LABELS[message.status]}
                  tone={STATUS_TONES[message.status]}
                />,
                stats(message.variantA),
                stats(message.variantB),
                message.status === 'scheduled' ? (
                  <Button
                    key="cancel"
                    variant="secondary"
                    aria-label={`${TEXT.CANCEL} ${message.name}`}
                    onClick={() => setCancelling(message)}
                  >
                    {TEXT.CANCEL}
                  </Button>
                ) : (
                  TEXT.NO_VALUE
                ),
              ],
            }))}
          />
        ) : null}
      </section>
      {page.result ? (
        <Pagination
          page={page.page}
          limit={page.result.limit}
          total={page.result.total}
          onChange={page.setPage}
        />
      ) : null}
      <Modal
        title={TEXT.NEW}
        isOpen={isCreating}
        onClose={() => setIsCreating(false)}
      >
        <ScheduleMessageForm
          segments={page.options.segments}
          templates={page.options.templates}
          campaigns={page.options.campaigns}
          isSaving={page.isSaving}
          error={page.saveError}
          onSubmit={input => page.schedule(input, () => setIsCreating(false))}
        />
      </Modal>
      <ConfirmModal
        title={TEXT.CONFIRM_TITLE}
        message={cancelling ? TEXT.CANCEL_CONFIRM(cancelling.name) : ''}
        confirmLabel={TEXT.CANCEL}
        isOpen={cancelling !== null}
        isBusy={page.isCancelling}
        error={page.cancelError}
        onConfirm={() => cancelling && page.cancel(cancelling.id, closeCancel)}
        onClose={closeCancel}
      />
    </div>
  );
}

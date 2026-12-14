'use client';

import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { ConfirmModal } from '@/shared/components/base/ConfirmModal';
import { DataTable } from '@/shared/components/base/DataTable';
import { Modal } from '@/shared/components/base/Modal';
import { Panel } from '@/shared/components/base/Panel';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatDate, formatNumber, formatTomans } from '@/shared/utils/format';

import { TARGETS_TEXT as TEXT } from '../constants/sales-insights-text';
import { useSalesTargets } from '../hooks/useSalesTargets';
import { percentOf } from '../utils/insight.utils';

import { TargetForm } from './TargetForm';

const progress = (
  done: number,
  goal: number | null,
  show: (value: number) => string
) =>
  goal === null
    ? '—'
    : TEXT.PROGRESS(
        show(done),
        show(goal),
        formatNumber(percentOf(done, goal))
      );

export function TargetsPanel() {
  const targets = useSalesTargets();
  const [isCreating, setIsCreating] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const closeDelete = () => setDeletingId(null);

  return (
    <Panel title={TEXT.TITLE}>
      {targets.isLoading ? <LoadingRows /> : null}
      {targets.hasError ? <ErrorNote text={TEXT.EMPTY} /> : null}
      {!targets.isLoading && targets.items.length === 0 ? (
        <EmptyState text={TEXT.EMPTY} />
      ) : null}
      {targets.items.length > 0 ? (
        <DataTable
          caption={TEXT.TITLE}
          heads={[
            TEXT.WHO,
            TEXT.PERIOD,
            TEXT.AMOUNT,
            TEXT.DEALS,
            TEXT.LEADS,
            TEXT.DELETE,
          ]}
          rows={targets.items.map(target => ({
            key: target.id,
            cells: [
              target.userName ?? TEXT.TEAM,
              `${formatDate(target.startsOn)} – ${formatDate(target.endsOn)}`,
              progress(target.actual.wonAmount, target.wonAmount, formatTomans),
              progress(target.actual.wonDeals, target.wonDeals, formatNumber),
              progress(
                target.actual.convertedLeads,
                target.convertedLeads,
                formatNumber
              ),
              <Button
                key="delete"
                variant="secondary"
                aria-label={`${TEXT.DELETE} ${target.userName ?? TEXT.TEAM}`}
                onClick={() => setDeletingId(target.id)}
              >
                {TEXT.DELETE}
              </Button>,
            ],
          }))}
        />
      ) : null}
      <div className="mt-3 flex justify-end">
        <Button onClick={() => setIsCreating(true)}>{TEXT.NEW}</Button>
      </div>
      <Modal
        title={TEXT.NEW}
        isOpen={isCreating}
        onClose={() => setIsCreating(false)}
      >
        <TargetForm
          users={targets.users}
          isSaving={targets.isSaving}
          error={targets.saveError}
          onSubmit={input => targets.save(input, () => setIsCreating(false))}
        />
      </Modal>
      <ConfirmModal
        title={TEXT.CONFIRM_TITLE}
        message={TEXT.CONFIRM}
        confirmLabel={TEXT.DELETE}
        isOpen={deletingId !== null}
        isBusy={targets.isDeleting}
        error={targets.deleteError}
        onConfirm={() => deletingId && targets.remove(deletingId, closeDelete)}
        onClose={closeDelete}
      />
    </Panel>
  );
}

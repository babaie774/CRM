'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { TextField } from '@/shared/components/base/Field';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatNumber, formatTomansShort } from '@/shared/utils/format';

import { PIPELINE_TEXT } from '../constants/pipeline-text';
import { usePipeline } from '../hooks/usePipeline';

import { DealCard } from './DealCard';
import { DealForm } from './DealForm';

export function PipelineBoard() {
  const pipeline = usePipeline();
  const [isCreating, setIsCreating] = useState(false);
  const [losingId, setLosingId] = useState<string | null>(null);
  const [reason, setReason] = useState('');

  if (pipeline.isSessionLoading) return <LoadingRows />;
  if (!pipeline.hasPackage)
    return <ErrorNote text={PIPELINE_TEXT.NO_PACKAGE} />;

  const submitLost = (event: FormEvent) => {
    event.preventDefault();
    if (losingId)
      pipeline.loseDeal(losingId, reason, () => {
        setLosingId(null);
        setReason('');
      });
  };

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={`${PIPELINE_TEXT.TITLE}${pipeline.pipelineName ? ` · ${pipeline.pipelineName}` : ''}`}
        actions={
          <>
            <label className="flex min-h-9 items-center gap-2 text-sm whitespace-nowrap">
              <input
                type="checkbox"
                checked={pipeline.isNeedsActionOnly}
                onChange={event =>
                  pipeline.setNeedsActionOnly(event.target.checked)
                }
                className="size-6 accent-sidebar"
              />
              {PIPELINE_TEXT.NEEDS_ACTION}
            </label>
            <Button onClick={() => setIsCreating(true)}>
              {PIPELINE_TEXT.NEW}
            </Button>
          </>
        }
      />
      <p className="text-xs text-muted">{PIPELINE_TEXT.DROP_HINT}</p>
      {pipeline.isLoading ? <LoadingRows /> : null}
      {pipeline.hasError ? <ErrorNote text={PIPELINE_TEXT.LOAD_ERROR} /> : null}
      {pipeline.actionError ? <ErrorNote text={pipeline.actionError} /> : null}
      {pipeline.wonDeal ? (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-good-soft bg-good-soft p-3 text-sm"
        >
          <p className="font-bold">
            {PIPELINE_TEXT.WON_NOTE(pipeline.wonDeal.title)}
          </p>
          <div className="flex gap-2">
            <Button
              isBusy={pipeline.isOrdering}
              onClick={() =>
                pipeline.wonDeal && pipeline.createOrder(pipeline.wonDeal.id)
              }
            >
              {PIPELINE_TEXT.CREATE_ORDER}
            </Button>
            <Button variant="ghost" onClick={pipeline.dismissWon}>
              {PIPELINE_TEXT.LATER}
            </Button>
          </div>
        </div>
      ) : null}
      <div
        className="grid grid-cols-1 gap-3 md:grid-cols-[repeat(var(--columns),minmax(0,1fr))]"
        style={{
          ['--columns' as string]: Math.max(pipeline.columns.length, 1),
        }}
      >
        {pipeline.columns.map(column => (
          <section
            key={column.stageId}
            aria-label={column.stageName}
            className="flex min-w-0 flex-col gap-2 rounded-lg border border-line bg-page p-2"
          >
            <header className="rounded-md bg-surface px-2 py-2">
              <h2 className="truncate text-sm font-bold">{column.stageName}</h2>
              <p className="text-xs text-muted">
                {PIPELINE_TEXT.COLUMN_TOTAL(
                  formatNumber(column.count),
                  formatTomansShort(column.value)
                )}
              </p>
            </header>
            {column.deals.length === 0 ? (
              <EmptyState text={PIPELINE_TEXT.EMPTY_COLUMN} />
            ) : null}
            {column.deals.map(deal => (
              <DealCard
                key={deal.id}
                deal={deal}
                columns={pipeline.columns}
                isBusy={pipeline.busyDealId === deal.id}
                onMove={stageId => pipeline.moveDeal(deal.id, stageId)}
                onWin={() => pipeline.winDeal(deal.id, deal.title)}
                isFocused={pipeline.focusedDealId === deal.id}
                onLose={() => setLosingId(deal.id)}
              />
            ))}
          </section>
        ))}
      </div>
      <Modal
        title={PIPELINE_TEXT.NEW}
        isOpen={isCreating}
        onClose={() => setIsCreating(false)}
      >
        <DealForm
          contactOptions={pipeline.contactOptions}
          contact={pipeline.contact}
          isSaving={pipeline.isCreating}
          error={pipeline.createError}
          onContactSearch={pipeline.setContactSearch}
          onContactSelect={pipeline.setContact}
          onSubmit={input =>
            pipeline.createDeal(input, () => setIsCreating(false))
          }
        />
      </Modal>
      <Modal
        title={PIPELINE_TEXT.LOST_TITLE}
        isOpen={losingId !== null}
        onClose={() => setLosingId(null)}
      >
        <form onSubmit={submitLost} className="flex flex-col gap-3">
          <TextField
            label={PIPELINE_TEXT.LOST_REASON}
            value={reason}
            onChange={event => setReason(event.target.value)}
            required
          />
          <div className="flex justify-end">
            <Button type="submit" variant="danger" isBusy={pipeline.isLosing}>
              {PIPELINE_TEXT.LOST}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

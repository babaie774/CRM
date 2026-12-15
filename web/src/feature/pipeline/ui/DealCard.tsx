'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';

import type { BoardColumn, Deal } from '../hooks/types';
import { Button } from '@/shared/components/base/Button';
import { formatNumber, formatTomansShort } from '@/shared/utils/format';

import { PIPELINE_TEXT } from '../constants/pipeline-text';
import { COMMON_TEXT } from '@/shared/constants/common-text';

interface DealCardProps {
  deal: Deal;
  columns: BoardColumn[];
  isBusy: boolean;
  isFocused: boolean;
  onMove: (stageId: string) => void;
  onWin: () => void;
  onLose: () => void;
}

export function DealCard({
  deal,
  columns,
  isBusy,
  isFocused,
  onMove,
  onWin,
  onLose,
}: DealCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (isFocused) cardRef.current?.scrollIntoView({ block: 'center' });
  }, [isFocused]);

  return (
    <article
      ref={cardRef}
      aria-busy={isBusy}
      aria-current={isFocused ? 'true' : undefined}
      className={`rounded-md border bg-surface p-3 text-sm ${deal.isStale ? 'border-danger' : 'border-line'} ${isFocused ? 'ring-2 ring-accent' : ''}`}
    >
      {deal.isStale ? (
        <p className="mb-2 rounded bg-danger-soft px-2 py-1 text-xs font-bold text-danger">
          {PIPELINE_TEXT.STALE(formatNumber(deal.daysIdle))}
        </p>
      ) : null}
      <h3 className="font-bold">
        <Link
          href={`/deals/${deal.id}`}
          className="inline-flex min-h-6 items-center hover:underline focus-visible:outline-2 focus-visible:outline-accent"
        >
          {deal.title}
        </Link>
      </h3>
      <Link
        href={`/contacts/${deal.contactId}`}
        className="inline-flex min-h-6 items-center text-xs text-muted hover:underline"
      >
        {deal.contactName ?? '—'}
      </Link>
      <p className="mt-2 text-xs">
        {deal.value ? formatTomansShort(deal.value) : '—'} ·{' '}
        {COMMON_TEXT.PERCENT(formatNumber(deal.effectiveProbability))}
      </p>
      <p className="text-xs text-muted">
        {PIPELINE_TEXT.IN_STAGE(formatNumber(deal.daysInStage))}
      </p>
      <label className="mt-2 block text-xs">
        <span className="sr-only">{PIPELINE_TEXT.MOVE_TO}</span>
        <select
          value={deal.stageId}
          disabled={isBusy}
          onChange={event => onMove(event.target.value)}
          className="min-h-9 w-full rounded-md border border-line bg-surface px-2 text-xs focus-visible:outline-2 focus-visible:outline-accent"
        >
          {columns.map(column => (
            <option key={column.stageId} value={column.stageId}>
              {column.stageName}
            </option>
          ))}
        </select>
      </label>
      <div className="mt-2 flex gap-2">
        <Button
          variant="secondary"
          className="flex-1 px-2 text-xs"
          disabled={isBusy}
          onClick={onWin}
        >
          {PIPELINE_TEXT.WON}
        </Button>
        <Button
          variant="ghost"
          className="flex-1 px-2 text-xs"
          disabled={isBusy}
          onClick={onLose}
        >
          {PIPELINE_TEXT.LOST}
        </Button>
      </div>
    </article>
  );
}

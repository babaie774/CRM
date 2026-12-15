'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type ReactNode } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { ConfirmModal } from '@/shared/components/base/ConfirmModal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Panel } from '@/shared/components/base/Panel';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';
import { COMMON_TEXT } from '@/shared/constants/common-text';
import {
  formatDate,
  formatDateTime,
  formatNumber,
  formatTomans,
} from '@/shared/utils/format';

import {
  DEAL_LIST_TEXT,
  DEAL_PATHS,
  DEAL_STATUS_LABELS,
  DEAL_STATUS_TONES,
  DEAL_TEXT as TEXT,
} from '../constants/deal-list-text';
import type { DealDetail } from '../hooks/types';
import { useDealDetail } from '../hooks/useDealDetail';

import { DealClosePanel } from './DealClosePanel';
import { DealEditor } from './DealEditor';
import { DealHistory } from './DealHistory';

const linkClass =
  'inline-flex min-h-6 items-center text-info underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent';

function factsOf(deal: DealDetail): [string, ReactNode][] {
  const rows: [string, ReactNode][] = [
    [
      DEAL_LIST_TEXT.STATUS,
      <Chip
        key="status"
        label={DEAL_STATUS_LABELS[deal.status]}
        tone={DEAL_STATUS_TONES[deal.status]}
      />,
    ],
    [
      DEAL_LIST_TEXT.CONTACT,
      <Link
        key="contact"
        href={DEAL_PATHS.contact(deal.contactId)}
        className={linkClass}
      >
        {deal.contactName ?? TEXT.NONE}
      </Link>,
    ],
    [DEAL_LIST_TEXT.STAGE, deal.stageName ?? TEXT.NONE],
    [DEAL_LIST_TEXT.VALUE, deal.value ? formatTomans(deal.value) : TEXT.NONE],
    [
      DEAL_LIST_TEXT.PROBABILITY,
      COMMON_TEXT.PERCENT(formatNumber(deal.effectiveProbability)),
    ],
    [TEXT.WEIGHTED, formatTomans(deal.weightedValue)],
    [DEAL_LIST_TEXT.CLOSE_DATE, formatDate(deal.expectedCloseDate)],
    [TEXT.STAGE_SINCE, formatDate(deal.stageEnteredAt)],
    [DEAL_LIST_TEXT.OWNER, deal.ownerName ?? TEXT.NONE],
    [TEXT.CREATED_AT, formatDateTime(deal.createdAt)],
  ];
  if (deal.closedAt) rows.push([TEXT.CLOSED_AT, formatDateTime(deal.closedAt)]);
  if (deal.lostReason) rows.push([TEXT.LOST_REASON, deal.lostReason]);
  if (deal.competitors.length) {
    rows.push([TEXT.COMPETITORS, deal.competitors.join('، ')]);
  }
  if (deal.notes) {
    rows.push([
      TEXT.NOTES,
      <span key="notes" className="whitespace-pre-line">
        {deal.notes}
      </span>,
    ]);
  }
  return rows;
}

function Facts({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="whitespace-nowrap text-muted">{label}</dt>
          <dd className="min-w-0 break-words">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

interface DealDetailPageProps {
  id: string;
  aside?: ReactNode;
}

/** One deal: facts, edit, win, lose, reopen, stage history (05.06–05.13). */
export function DealDetailPage({ id, aside }: DealDetailPageProps) {
  const router = useRouter();
  const detail = useDealDetail(id);
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const deal = detail.deal;

  if (detail.isLoading) return <LoadingRows />;
  if (detail.hasError || !deal) return <ErrorNote text={TEXT.NOT_FOUND} />;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={deal.title}
        actions={
          <>
            {deal.status === 'won' ? (
              <Button
                variant="secondary"
                isBusy={detail.order.isBusy}
                onClick={() =>
                  detail.order.run(deal.id, created =>
                    router.push(`/orders/${created.id}`)
                  )
                }
              >
                {TEXT.TO_ORDER}
              </Button>
            ) : null}
            <Button
              variant="secondary"
              onClick={() => setIsEditing(!isEditing)}
            >
              {isEditing ? TEXT.CLOSE_EDIT : TEXT.EDIT}
            </Button>
            {detail.canDelete ? (
              <Button variant="danger" onClick={() => setIsDeleting(true)}>
                {TEXT.DELETE}
              </Button>
            ) : null}
          </>
        }
      />
      {detail.order.error ? <ErrorNote text={detail.order.error} /> : null}
      {isEditing ? (
        <DealEditor
          key={deal.id}
          initial={deal}
          onSaved={() => setIsEditing(false)}
        />
      ) : null}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex flex-col gap-4">
          <Panel title={TEXT.DETAILS}>
            <Facts rows={factsOf(deal)} />
          </Panel>
          <DealHistory entries={detail.history} />
        </div>
        <div className="flex flex-col gap-4">
          <DealClosePanel
            key={deal.status}
            deal={deal}
            stages={detail.stages}
            win={detail.win}
            lose={detail.lose}
            reopen={detail.reopen}
          />
          {aside}
        </div>
      </div>
      <ConfirmModal
        title={TEXT.DELETE}
        message={TEXT.DELETE_CONFIRM}
        confirmLabel={TEXT.DELETE}
        isOpen={isDeleting}
        isBusy={detail.remove.isBusy}
        error={detail.remove.error}
        onConfirm={() =>
          detail.remove.run(id, () => router.push(DEAL_PATHS.list))
        }
        onClose={() => setIsDeleting(false)}
      />
    </div>
  );
}

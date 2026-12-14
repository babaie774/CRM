'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type ReactNode } from 'react';

import { Button } from '@/shared/components/base/Button';
import { ConfirmModal } from '@/shared/components/base/ConfirmModal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Panel } from '@/shared/components/base/Panel';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';
import { formatDate, formatTomans } from '@/shared/utils/format';

import {
  CHEQUE_PATHS,
  CHEQUE_TEXT as TEXT,
  DIRECTION_LABELS,
} from '../constants/cheque-text';
import { useChequeDetail } from '../hooks/useChequeDetail';
import type { ChequeDetail as ChequeDetailData } from '../hooks/types';

import { ChequeForm } from './ChequeForm';
import { ChequeHistory } from './ChequeHistory';
import { StatusChangePanel } from './StatusChangePanel';
import { Facts, Hint, linkClass, StatusChip } from './cheque-ui';

const CLOSED = new Set(['cleared', 'returned', 'cancelled']);

function factsOf(cheque: ChequeDetailData): [string, ReactNode][] {
  const rows: [string, ReactNode][] = [
    [TEXT.STATUS, <StatusChip key="status" status={cheque.status} />],
    [TEXT.DIRECTION, DIRECTION_LABELS[cheque.direction]],
    [TEXT.SAYAD, <span key="sayad" dir="ltr">{cheque.sayadNumber}</span>],
    [TEXT.AMOUNT_COLUMN, formatTomans(cheque.amount)],
    [TEXT.PARTY, cheque.partyName],
    [TEXT.BANK, [cheque.bankName, cheque.branchName].filter(Boolean).join(' · ')],
    [TEXT.SERIAL, cheque.serialNumber ?? '—'],
    [TEXT.ISSUE_DATE, formatDate(cheque.issueDate)],
    [TEXT.DUE_DATE, formatDate(cheque.dueDate)],
  ];
  if (cheque.contactId) {
    rows.push([
      TEXT.CONTACT,
      <Link
        key="contact"
        href={CHEQUE_PATHS.contact(cheque.contactId)}
        className={linkClass}
      >
        {cheque.contactName ?? '—'}
      </Link>,
    ]);
  }
  if (cheque.invoiceId) {
    rows.push([
      TEXT.OPEN_INVOICE,
      <Link
        key="invoice"
        href={CHEQUE_PATHS.invoice(cheque.invoiceId)}
        className={linkClass}
      >
        {TEXT.OPEN_INVOICE}
      </Link>,
    ]);
  }
  if (cheque.spentTo) rows.push([TEXT.SPENT_TO, cheque.spentTo]);
  if (cheque.note) rows.push([TEXT.NOTE, cheque.note]);
  return rows;
}

export function ChequeDetail({ id }: { id: string }) {
  const router = useRouter();
  const detail = useChequeDetail(id);
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const cheque = detail.cheque;

  if (detail.isLoading) return <LoadingRows />;
  if (detail.hasError || !cheque) return <ErrorNote text={TEXT.NOT_FOUND} />;
  const isClosed = CLOSED.has(cheque.status);

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={`${TEXT.TITLE}: ${cheque.partyName}`}
        actions={
          isClosed ? null : (
            <>
              <Button
                variant="secondary"
                onClick={() => setIsEditing(!isEditing)}
              >
                {isEditing ? TEXT.CLOSE_EDIT : TEXT.EDIT}
              </Button>
              <Button variant="danger" onClick={() => setIsDeleting(true)}>
                {TEXT.DELETE}
              </Button>
            </>
          )
        }
      />
      {isClosed ? <Hint>{TEXT.LOCKED}</Hint> : null}
      {isEditing && !isClosed ? (
        <ChequeForm
          key={cheque.id}
          initial={cheque}
          onSaved={() => setIsEditing(false)}
        />
      ) : null}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex flex-col gap-4">
          <Panel title={TEXT.DETAILS}>
            <Facts rows={factsOf(cheque)} />
          </Panel>
          <ChequeHistory events={cheque.history} />
        </div>
        <StatusChangePanel
          key={cheque.status}
          cheque={cheque}
          change={detail.changeStatus}
        />
      </div>
      <ConfirmModal
        title={TEXT.DELETE}
        message={TEXT.DELETE_CONFIRM}
        confirmLabel={TEXT.DELETE}
        isOpen={isDeleting}
        isBusy={detail.remove.isBusy}
        error={detail.remove.error}
        onConfirm={() =>
          detail.remove.run(id, () => router.push(CHEQUE_PATHS.list))
        }
        onClose={() => setIsDeleting(false)}
      />
    </div>
  );
}

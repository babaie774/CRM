'use client';

import Link from 'next/link';
import { useState, type ReactNode } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { ConfirmModal } from '@/shared/components/base/ConfirmModal';
import { DataTable } from '@/shared/components/base/DataTable';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Panel } from '@/shared/components/base/Panel';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';
import { formatDate, formatNumber, formatTomans } from '@/shared/utils/format';

import {
  CONTRACT_STATUS_LABELS,
  CONTRACT_STATUS_TONES,
  FINANCE_PATHS,
  FINANCE_TEXT as TEXT,
  PERIOD_LABELS,
} from '../constants/finance-text';
import { useContractDetail } from '../hooks/useContractDetail';

import { ContractForm } from './ContractForm';
import { ErrorLine, Facts, linkClass } from './finance-ui';

export function ContractDetail({
  id,
  aside,
}: {
  id: string;
  aside?: ReactNode;
}) {
  const detail = useContractDetail(id);
  const [isEditing, setIsEditing] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const contract = detail.contract;

  if (detail.isLoading) return <LoadingRows />;
  if (detail.hasError || !contract) return <ErrorNote text={TEXT.NOT_FOUND} />;

  const isOpen = contract.status === 'active' || contract.status === 'paused';
  const facts: [string, ReactNode][] = [
    [
      TEXT.STATUS,
      <Chip
        key="status"
        label={CONTRACT_STATUS_LABELS[contract.status]}
        tone={CONTRACT_STATUS_TONES[contract.status]}
      />,
    ],
    [
      TEXT.PAYER,
      <Link
        key="payer"
        href={`/contacts/${contract.contactId}`}
        className={linkClass}
      >
        {contract.contactName ?? '—'}
      </Link>,
    ],
    [TEXT.SERVICE_CONTACT, contract.serviceContactName ?? '—'],
    [TEXT.PERIOD, PERIOD_LABELS[contract.period]],
    [TEXT.PERIOD_AMOUNT, formatTomans(contract.periodAmount)],
    [TEXT.START_DATE, formatDate(contract.startDate)],
    [TEXT.END_DATE, formatDate(contract.endDate)],
    [
      TEXT.NEXT_INVOICE,
      contract.status === 'active' ? formatDate(contract.nextInvoiceDate) : '—',
    ],
    [TEXT.INVOICE_COUNT, formatNumber(contract.invoiceCount)],
  ];
  if (contract.lastInvoiceId) {
    facts.push([
      TEXT.LAST_INVOICE,
      <Link
        key="last"
        href={FINANCE_PATHS.invoice(contract.lastInvoiceId)}
        className={linkClass}
      >
        {TEXT.OPEN_INVOICE}
      </Link>,
    ]);
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={contract.title}
        actions={
          isOpen ? (
            <>
              <Button
                isBusy={detail.invoiceNow.isBusy}
                onClick={() => detail.invoiceNow.run(id)}
              >
                {TEXT.INVOICE_NOW}
              </Button>
              <Button
                variant="secondary"
                isBusy={detail.setStatus.isBusy}
                onClick={() =>
                  detail.setStatus.run({
                    id,
                    status: contract.status === 'active' ? 'paused' : 'active',
                  })
                }
              >
                {contract.status === 'active' ? TEXT.PAUSE : TEXT.RESUME}
              </Button>
              <Button
                variant="secondary"
                onClick={() => setIsEditing(!isEditing)}
              >
                {isEditing ? TEXT.CLOSE_EDIT : TEXT.EDIT}
              </Button>
              <Button variant="danger" onClick={() => setIsCancelling(true)}>
                {TEXT.CANCEL_CONTRACT}
              </Button>
            </>
          ) : null
        }
      />
      <ErrorLine text={detail.invoiceNow.error ?? detail.setStatus.error} />
      {detail.lastRun ? (
        <p role="status" className="text-sm text-good">
          {TEXT.INVOICED}{' '}
          <Link
            href={FINANCE_PATHS.invoice(detail.lastRun.invoiceId)}
            className={linkClass}
          >
            {`${TEXT.INVOICE} ${formatNumber(detail.lastRun.invoiceNumber)}`}
          </Link>
        </p>
      ) : null}
      {isEditing ? (
        <ContractForm initial={contract} onSaved={() => setIsEditing(false)} />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Panel title={TEXT.CONTRACT}>
            <Facts rows={facts} />
            {contract.notes ? (
              <p className="mt-3 text-sm">{contract.notes}</p>
            ) : null}
          </Panel>
          <div className="lg:col-span-2">
            <Panel title={TEXT.LINES}>
              <DataTable
                caption={TEXT.LINES}
                heads={[
                  TEXT.LINE_DESCRIPTION,
                  TEXT.QUANTITY,
                  TEXT.UNIT_PRICE,
                  TEXT.DISCOUNT,
                  TEXT.TAX_RATE,
                ]}
                rows={contract.lines.map((line, index) => ({
                  key: String(index),
                  cells: [
                    line.description,
                    formatNumber(line.quantity),
                    formatTomans(line.unitPrice),
                    formatTomans(line.discountAmount),
                    line.taxRate === null ? '—' : formatNumber(line.taxRate),
                  ],
                }))}
              />
            </Panel>
          </div>
        </div>
      )}
      {aside}
      <ConfirmModal
        title={TEXT.CANCEL_CONTRACT}
        message={TEXT.CANCEL_CONFIRM}
        confirmLabel={TEXT.CANCEL_CONTRACT}
        isOpen={isCancelling}
        isBusy={detail.setStatus.isBusy}
        error={detail.setStatus.error}
        onConfirm={() =>
          detail.setStatus.run({ id, status: 'cancelled' }, () =>
            setIsCancelling(false)
          )
        }
        onClose={() => setIsCancelling(false)}
      />
    </div>
  );
}
